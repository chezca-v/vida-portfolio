import "server-only";
import { Client } from "pg";
import { env } from "@/lib/env";

const CHECK_TIMEOUT_MS = 3000;

export type HealthReason =
  | "database-reachable"
  | "database-not-configured"
  | "database-timeout"
  | "database-unreachable";

export type HealthReport = {
  app: string;
  checkedAt: string;
  // "live" = the database answered. "mock" = fallback, nothing was verified.
  mode: "live" | "mock";
  status: "ok" | "degraded";
  latencyMs: number | null;
  reason: HealthReason;
};

function report(
  mode: HealthReport["mode"],
  reason: HealthReason,
  latencyMs: number | null,
): HealthReport {
  return {
    app: "vida-portfolio",
    checkedAt: new Date().toISOString(),
    mode,
    status: mode === "live" ? "ok" : "degraded",
    latencyMs,
    reason,
  };
}

// Returns only fixed codes. Error messages, URLs and env values never leave
// this function, so the page cannot leak them.
export async function runHealthCheck(): Promise<HealthReport> {
  const connectionString = env.DATABASE_VISITOR_URL;
  if (!connectionString) {
    return report("mock", "database-not-configured", null);
  }

  const client = new Client({
    connectionString,
    connectionTimeoutMillis: CHECK_TIMEOUT_MS,
    query_timeout: CHECK_TIMEOUT_MS,
  });
  // A dropped connection emits an event that would crash the server if unhandled.
  client.on("error", () => {});

  const started = performance.now();
  try {
    await client.connect();
    await client.query("select 1");
    return report(
      "live",
      "database-reachable",
      Math.round(performance.now() - started),
    );
  } catch (error) {
    const timedOut =
      error instanceof Error && /timeout|timed out/i.test(error.message);
    return report(
      "mock",
      timedOut ? "database-timeout" : "database-unreachable",
      Math.round(performance.now() - started),
    );
  } finally {
    await client.end().catch(() => {});
  }
}
