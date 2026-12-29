import "server-only";
import { env } from "@/lib/env";
import { clientIp, errorResponse } from "@/lib/http";
import { verifyTurnstile } from "@/lib/security/turnstile";

// Bot checks for forms that store data. A filled honeypot gets a normal-looking
// success so bots learn nothing. Turnstile is skipped only outside production
// when no secret is set; in production a missing secret fails closed.
export async function checkBots(
  request: Request,
  fields: { website?: string; turnstileToken?: string },
): Promise<{ response: Response } | { honeypot: true } | null> {
  if (fields.website?.trim()) return { honeypot: true };

  const secret = env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    return process.env.NODE_ENV === "production"
      ? { response: errorResponse(503, "captcha_not_configured") }
      : null;
  }
  if (!fields.turnstileToken) {
    return { response: errorResponse(400, "captcha_required") };
  }
  const ok = await verifyTurnstile({
    token: fields.turnstileToken,
    secret,
    ip: clientIp(request.headers),
  });
  return ok ? null : { response: errorResponse(403, "captcha_failed") };
}

export function databaseUnavailable(): Response {
  return errorResponse(503, "service_unavailable");
}
