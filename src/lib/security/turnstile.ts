const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export async function verifyTurnstile(options: {
  token: string;
  secret: string;
  ip?: string;
  fetchImpl?: typeof fetch;
}): Promise<boolean> {
  const body = new URLSearchParams({
    secret: options.secret,
    response: options.token,
  });
  if (options.ip && options.ip !== "unknown") body.set("remoteip", options.ip);

  try {
    const response = await (options.fetchImpl ?? fetch)(VERIFY_URL, {
      method: "POST",
      body,
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return false;
    const result = (await response.json()) as { success?: unknown };
    return result.success === true;
  } catch {
    return false;
  }
}
