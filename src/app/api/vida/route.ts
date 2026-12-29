import { env } from "@/lib/env";
import { databaseUnavailable } from "@/lib/api/guards";
import { getAiContext } from "@/lib/database/content";
import { logPrompt } from "@/lib/database/writes";
import {
  errorResponse,
  jsonResponse,
  parseJsonBody,
  rateLimitResponse,
} from "@/lib/http";
import { resolveCitations } from "@/lib/ai/context";
import { offlineVidaAnswer } from "@/lib/ai/offline";
import { vidaSystemPrompt, visitorInput } from "@/lib/ai/prompts";
import { createProviders } from "@/lib/ai/providers";
import { extractJson, generateWithFallback } from "@/lib/ai/router";
import { createRateLimiter } from "@/lib/security/rateLimit";
import { redactPrompt } from "@/lib/security/redact";
import { vidaModelOutputSchema, vidaRequestSchema } from "@/lib/validators/vida";

const limiter = createRateLimiter({ limit: 10, windowMs: 60_000 });
const providers = createProviders({
  gemini: env.GEMINI_API_KEY,
  groq: env.GROQ_API_KEY,
  openrouter: env.OPENROUTER_API_KEY,
});

export async function POST(request: Request) {
  const limited = rateLimitResponse(limiter, request, "vida");
  if (limited) return limited;

  const body = await parseJsonBody(request, vidaRequestSchema);
  if (!body.ok) return body.response;

  let context;
  try {
    context = await getAiContext();
  } catch {
    return databaseUnavailable();
  }

  const result = await generateWithFallback({
    providers,
    request: {
      system: vidaSystemPrompt(context),
      user: visitorInput(body.data.message),
    },
    parse: (raw) => {
      const output = vidaModelOutputSchema.parse(extractJson(raw));
      return {
        answer: output.answer,
        citations: resolveCitations(
          output.citations.map((citation) => citation.ref),
          context,
        ),
      };
    },
    offline: () => offlineVidaAnswer(body.data.message, context),
  });

  // Logging is best effort and stores a redacted prompt only.
  void logPrompt({
    redactedPrompt: redactPrompt(body.data.message),
    provider: result.provider,
    latencyMs: result.latencyMs,
  }).catch(() => {});

  return jsonResponse({
    answer: result.value.answer,
    citations: result.value.citations,
    provider: result.provider,
  });
}

export function GET() {
  return errorResponse(405, "method_not_allowed", {}, { Allow: "POST" });
}
