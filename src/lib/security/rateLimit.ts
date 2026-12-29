// Fixed-window limiter kept in memory. Each serverless instance counts on its
// own, so this slows abuse down but is not an exact global limit. That is the
// accepted trade-off for a $0 setup without Redis.
export type RateLimitResult = { allowed: boolean; retryAfterSeconds: number };

const SWEEP_THRESHOLD = 5000;

export function createRateLimiter(options: { limit: number; windowMs: number }) {
  const windows = new Map<string, { count: number; resetAt: number }>();

  return {
    check(key: string, now = Date.now()): RateLimitResult {
      if (windows.size > SWEEP_THRESHOLD) {
        for (const [entryKey, entry] of windows) {
          if (entry.resetAt <= now) windows.delete(entryKey);
        }
      }

      let entry = windows.get(key);
      if (!entry || entry.resetAt <= now) {
        entry = { count: 0, resetAt: now + options.windowMs };
        windows.set(key, entry);
      }
      entry.count += 1;

      return {
        allowed: entry.count <= options.limit,
        retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
      };
    },
  };
}
export type RateLimiter = ReturnType<typeof createRateLimiter>;
