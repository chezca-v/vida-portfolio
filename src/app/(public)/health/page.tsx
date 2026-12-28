import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { runHealthCheck } from "@/lib/health";
import { noIndex } from "@/lib/seo";

export const metadata: Metadata = { title: "Health", robots: noIndex };

const reasonText = {
  "database-reachable": "The database answered.",
  "database-not-configured": "No database is configured, so mock data is shown.",
  "database-timeout": "The database did not answer in time. Mock data is shown.",
  "database-unreachable": "The database could not be reached. Mock data is shown.",
} as const;

// Reading the clock and the database must happen per request.
async function HealthStatus() {
  await connection();
  const health = await runHealthCheck();

  const rows: [string, string][] = [
    ["App", health.app],
    ["Checked at", health.checkedAt],
    ["Mode", health.mode],
    ["Status", health.status],
    [
      "Database latency",
      health.latencyMs === null ? "not measured" : `${health.latencyMs} ms`,
    ],
  ];

  return (
    <>
      <dl className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="break-all font-mono">{value}</dd>
          </div>
        ))}
      </dl>
      <p
        role="status"
        className={
          health.status === "ok" ? "text-foreground" : "text-destructive"
        }
      >
        {reasonText[health.reason]}
      </p>
    </>
  );
}

export default function HealthPage() {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-16 sm:px-6 sm:py-24">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        Health
      </h1>
      <Suspense
        fallback={<p className="text-muted-foreground">Checking…</p>}
      >
        <HealthStatus />
      </Suspense>
    </section>
  );
}
