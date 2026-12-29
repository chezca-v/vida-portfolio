import { env } from "@/lib/env";
import { errorResponse, rateLimitResponse } from "@/lib/http";
import { fetchGithubStats, type GithubStats } from "@/lib/github";
import { createRateLimiter } from "@/lib/security/rateLimit";

const FRESH_MS = 60 * 60 * 1000;
const limiter = createRateLimiter({ limit: 30, windowMs: 60_000 });
let last: { stats: GithubStats; at: number } | null = null;

// Public stats for @chezca-v, cached for an hour. If GitHub fails or rate
// limits us, the last good copy is served and marked stale.
export async function GET(request: Request) {
  const limited = rateLimitResponse(limiter, request, "github");
  if (limited) return limited;

  const headers = {
    "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
  };
  if (last && Date.now() - last.at < FRESH_MS) {
    return Response.json({ ...last.stats, stale: false }, { headers });
  }
  try {
    const stats = await fetchGithubStats({ token: env.GITHUB_TOKEN });
    last = { stats, at: Date.now() };
    return Response.json({ ...stats, stale: false }, { headers });
  } catch {
    if (last) return Response.json({ ...last.stats, stale: true }, { headers });
    return errorResponse(502, "github_unavailable");
  }
}
