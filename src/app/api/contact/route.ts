import { checkBots, databaseUnavailable } from "@/lib/api/guards";
import { insertLead } from "@/lib/database/writes";
import {
  errorResponse,
  jsonResponse,
  parseJsonBody,
  rateLimitResponse,
} from "@/lib/http";
import { notify } from "@/lib/notifications";
import { formatLeadMessage } from "@/lib/notifications/telegram";
import { createRateLimiter } from "@/lib/security/rateLimit";
import { contactRequestSchema } from "@/lib/validators/contact";

const limiter = createRateLimiter({ limit: 3, windowMs: 10 * 60_000 });

export async function POST(request: Request) {
  const limited = rateLimitResponse(limiter, request, "contact");
  if (limited) return limited;

  const body = await parseJsonBody(request, contactRequestSchema);
  if (!body.ok) return body.response;

  const bot = await checkBots(request, body.data);
  if (bot && "response" in bot) return bot.response;
  // Honeypot filled: pretend it worked, store nothing.
  if (bot && "honeypot" in bot) return jsonResponse({ ok: true });

  const { name, email, intent, message, analysis } = body.data;
  try {
    await insertLead({
      source: analysis ? "fit_analyzer" : "contact",
      intent,
      name,
      email,
      message,
      analysis,
    });
  } catch {
    return databaseUnavailable();
  }

  // The lead is saved; a failed alert must not turn this into an error.
  await notify(
    "leads",
    formatLeadMessage({ name, email, intent, message, withAnalysis: !!analysis }),
  );

  return jsonResponse({ ok: true }, { status: 201 });
}

export function GET() {
  return errorResponse(405, "method_not_allowed", {}, { Allow: "POST" });
}
