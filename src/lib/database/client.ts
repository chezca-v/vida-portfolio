import "server-only";
import { Pool, type QueryResultRow } from "pg";
import { env } from "@/lib/env";

export class DatabaseNotConfiguredError extends Error {
  constructor(role: string) {
    super(`${role} database login is not configured`);
  }
}

type Role = "visitor" | "admin";
const globalPools = globalThis as unknown as {
  __pools?: Partial<Record<Role, Pool>>;
};

function pool(role: Role): Pool {
  const url =
    role === "visitor" ? env.DATABASE_VISITOR_URL : env.DATABASE_ADMIN_URL;
  if (!url) throw new DatabaseNotConfiguredError(role);

  // Reused across hot reloads and warm serverless invocations.
  const pools = (globalPools.__pools ??= {});
  let existing = pools[role];
  if (!existing) {
    existing = new Pool({
      connectionString: url,
      max: 5,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 5_000,
    });
    existing.on("error", () => {});
    pools[role] = existing;
  }
  return existing;
}

// Public pages: reads published rows only.
export function visitorQuery<T extends QueryResultRow>(
  text: string,
  params: unknown[] = [],
) {
  return pool("visitor").query<T>(text, params);
}

// Server code only, after an owner check or validation of a public form.
export function adminQuery<T extends QueryResultRow>(
  text: string,
  params: unknown[] = [],
) {
  return pool("admin").query<T>(text, params);
}
