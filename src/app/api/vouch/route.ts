import { databaseUnavailable } from "@/lib/api/guards";
import { isVouchLinkUsable, redeemVouch } from "@/lib/database/writes";
import {
  errorResponse,
  jsonResponse,
  parseJsonBody,
  rateLimitResponse,
} from "@/lib/http";
import { notify } from "@/lib/notifications";
import { formatVouchMessage } from "@/lib/notifications/telegram";
import { createRateLimiter } from "@/lib/security/rateLimit";
import { vouchSubmissionSchema, vouchTokenSchema } from "@/lib/validators/vouch";

const limiter = createRateLimiter({ limit: 10, windowMs: 10 * 60_000 });

// Unknown, expired and used links all give the same answer, so nobody can
// probe which links exist.
const unavailable = () => errorResponse(404, "link_unavailable");

// Lets the vouch page check the link before showing the form.
export async function GET(request: Request) {
  const limited = rateLimitResponse(limiter, request, "vouch");
  if (limited) return limited;

  const token = vouchTokenSchema.safeParse(
    new URL(request.url).searchParams.get("token"),
  );
  if (!token.success) return unavailable();

  try {
    return (await isVouchLinkUsable(token.data))
      ? jsonResponse({ ok: true })
      : unavailable();
  } catch {
    return databaseUnavailable();
  }
}

export async function POST(request: Request) {
  const limited = rateLimitResponse(limiter, request, "vouch");
  if (limited) return limited;

  const body = await parseJsonBody(request, vouchSubmissionSchema);
  if (!body.ok) return body.response;

  let id: string | null;
  try {
    id = await redeemVouch(body.data);
  } catch {
    return databaseUnavailable();
  }
  if (!id) return unavailable();

  await notify(
    "leads",
    formatVouchMessage({
      name: body.data.authorName,
      relationship: body.data.relationship,
    }),
  );
  return jsonResponse({ ok: true }, { status: 201 });
}
