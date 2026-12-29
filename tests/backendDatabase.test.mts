import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { after, afterEach, before, beforeEach, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { generateVouchToken } from "../src/lib/security/vouchToken.ts";

const migrationsPath = join(import.meta.dirname, "../db/migrations");
let database: PGlite;

before(async () => {
  database = new PGlite();
  for (const file of readdirSync(migrationsPath).sort()) {
    await database.exec(readFileSync(join(migrationsPath, file), "utf8"));
  }
});
after(() => database.close());
beforeEach(async () => void (await database.exec("begin")));
afterEach(async () => void (await database.exec("rollback")));

const bookingSql = `insert into leads (source, name, email, message, external_ref)
  values ('booking', 'A', 'a@b.co', 'm', 'cal-1') on conflict (external_ref) do nothing`;

test("a retried booking webhook is stored once", async () => {
  await database.exec("set local role app_admin");
  const first = await database.query(bookingSql);
  const second = await database.query(bookingSql);
  assert.equal(first.affectedRows, 1);
  assert.equal(second.affectedRows, 0);
});

test("regular leads may share a null external_ref", async () => {
  await database.exec("set local role app_admin");
  const sql = "insert into leads (source, intent, name, email) values ('contact', 'hire', 'A', 'a@b.co')";
  await database.exec(sql);
  await database.exec(sql);
  const { rows } = await database.query("select count(*)::int as n from leads");
  assert.equal((rows[0] as { n: number }).n, 2);
});

test("a vouch link works once and is stored as an unapproved testimonial", async () => {
  const { hash } = generateVouchToken();
  await database.exec("set local role app_admin");
  await database.query(
    "insert into vouch_tokens (token_hash, recipient_label, expires_at) values ($1, 'Ana', now() + interval '1 day')",
    [hash],
  );
  const redeem = () =>
    database.query<{ id: string | null }>(
      "select public.redeem_vouch_token($1, 'Ana', 'Great teammate, very dependable.', 'Lead', 'Teammate') as id",
      [hash],
    );
  assert.ok((await redeem()).rows[0].id);
  assert.equal((await redeem()).rows[0].id, null);

  await database.exec("set local role app_visitor");
  const visible = await database.query("select quote from testimonials");
  assert.equal(visible.rows.length, 0, "unapproved vouches stay hidden");
});

test("the metric counter increments per day and visitors cannot call it", async () => {
  await database.exec("set local role app_admin");
  await database.exec("select public.increment_project_metric('cta_click', null)");
  await database.exec("select public.increment_project_metric('cta_click', null)");
  const { rows } = await database.query("select total from project_metrics where metric = 'cta_click'");
  assert.equal(Number((rows[0] as { total: string }).total), 2);

  await database.exec("set local role app_visitor");
  await assert.rejects(database.query("select public.increment_project_metric('cta_click', null)"), /permission denied/);
});
