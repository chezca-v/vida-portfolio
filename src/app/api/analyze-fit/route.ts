import { env } from "@/lib/env";
import { checkBots, databaseUnavailable } from "@/lib/api/guards";
import { getAiContext } from "@/lib/database/content";
import { logPrompt } from "@/lib/database/writes";
import {
  jsonResponse,
  parseJsonBody,
  rateLimitResponse,
} from "@/lib/http";
import { offlineFitAnalysis } from "@/lib/ai/offline";
import { fitSystemPrompt, visitorInput } from "@/lib/ai/prompts";
import { createProviders } from "@/lib/ai/providers";
import { extractJson, generateWithFallback } from "@/lib/ai/router";
import { createRateLimiter } from "@/lib/security/rateLimit";
import { redactPrompt } from "@/lib/security/redact";
import {
  analyzeFitRequestSchema,
  fitAnalysisSchema,
} from "@/lib/validators/contact";

const limiter = createRateLimiter({ limit: 5, windowMs: 60_000 });
const providers = createProviders({
  gemini: env.GEMINI_API_KEY,
  groq: env.GROQ_API_KEY,
  openrouter: env.OPENROUTER_API_KEY,
});

// Analysis only. Nothing is stored until the visitor sends the brief to
// /api/contact, so the visitor decides what the owner receives.
export async function POST(request: Request) {
  const limited = rateLimitResponse(limiter, request, "analyze-fit");
  if (limited) return limited;

  const body = await parseJsonBody(request, analyzeFitRequestSchema);
  if (!body.ok) return body.response;

  const bot = await checkBots(request, body.data);
  if (bot && "response" in bot) return bot.response;

  let context;
  try {
    context = await getAiContext();
  } catch {
    return databaseUnavailable();
  }

  const result = await generateWithFallback({
    providers,
    request: {
      system: fitSystemPrompt(context, body.data.intent),
      user: visitorInput(body.data.brief),
    },
    parse: (raw) => {
      const analysis = fitAnalysisSchema.parse(extractJson(raw));
      // Drop slugs the model made up. A hallucinated link must never ship.
      const known = new Set(context.projects.map((p) => p.slug));
      return {
        ...analysis,
        projectSlugs: analysis.projectSlugs.filter((slug) => known.has(slug)),
      };
    },
    offline: () => offlineFitAnalysis(body.data.brief, context),
  });

  void logPrompt({
    redactedPrompt: redactPrompt(body.data.brief),
    provider: result.provider,
    latencyMs: result.latencyMs,
  }).catch(() => {});

  return jsonResponse({ analysis: result.value, provider: result.provider });
}
