import { z } from "zod";
import type { RateLimiter } from "./security/rateLimit.ts";

const MAX_BODY_BYTES = 16 * 1024;

export function jsonResponse(body: unknown, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers);
  headers.set("Cache-Control", "no-store");
  return Response.json(body, { ...init, headers });
}

// Error bodies carry only a fixed code, never internal details.
export function errorResponse(
  status: number,
  code: string,
  extra: Record<string, unknown> = {},
  headers?: HeadersInit,
): Response {
  return jsonResponse({ error: code, ...extra }, { status, headers });
}

export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip")?.trim() || "unknown";
}

export function rateLimitResponse(
  limiter: RateLimiter,
  request: Request,
  route: string,
): Response | null {
  const result = limiter.check(`${route}:${clientIp(request.headers)}`);
  if (result.allowed) return null;
  return errorResponse(429, "rate_limited", {}, {
    "Retry-After": String(result.retryAfterSeconds),
  });
}

export type ParsedBody<T> =
  | { ok: true; data: T }
  | { ok: false; response: Response };

export async function parseJsonBody<T>(
  request: Request,
  schema: z.ZodType<T>,
): Promise<ParsedBody<T>> {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return { ok: false, response: errorResponse(415, "json_required") };
  }
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY_BYTES) {
    return { ok: false, response: errorResponse(413, "body_too_large") };
  }
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) {
    return { ok: false, response: errorResponse(413, "body_too_large") };
  }

  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, response: errorResponse(400, "invalid_json") };
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      response: errorResponse(400, "invalid_request", {
        fields: z.flattenError(parsed.error).fieldErrors,
      }),
    };
  }
  return { ok: true, data: parsed.data };
}
