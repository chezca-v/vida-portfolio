import { createHmac, timingSafeEqual } from "node:crypto";

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

// Cal.com signs the raw body with HMAC-SHA256 and sends it as hex.
export function verifyHmacSha256(
  rawBody: string,
  signature: string | null,
  secret: string,
): boolean {
  if (!signature) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeEqual(expected, signature.trim().toLowerCase());
}

export function verifySharedSecret(
  received: string | null,
  secret: string,
): boolean {
  return received !== null && safeEqual(received, secret);
}
