import { createHash, randomBytes } from "node:crypto";

// The link carries the token. Only its hash is stored, so a database leak does
// not expose usable links.
export function generateVouchToken(): { token: string; hash: string } {
  const token = randomBytes(32).toString("base64url");
  return { token, hash: hashVouchToken(token) };
}

export function hashVouchToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
