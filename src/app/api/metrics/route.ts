import { incrementMetric } from "@/lib/database/writes";
import { parseJsonBody, rateLimitResponse } from "@/lib/http";
import { createRateLimiter } from "@/lib/security/rateLimit";
import { metricRequestSchema } from "@/lib/validators/metrics";

const limiter = createRateLimiter({ limit: 60, windowMs: 60_000 });

// Fire-and-forget counter. Always answers 204 once the request is valid, so the
// response never shows whether a project slug exists.
export async function POST(request: Request) {
  const limited = rateLimitResponse(limiter, request, "metrics");
  if (limited) return limited;

  const body = await parseJsonBody(request, metricRequestSchema);
  if (!body.ok) return body.response;

  try {
    await incrementMetric(body.data.metric, body.data.projectSlug);
  } catch {
    // Analytics must never break the page.
  }
  return new Response(null, { status: 204 });
}
