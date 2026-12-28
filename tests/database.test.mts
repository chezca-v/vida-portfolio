import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { after, afterEach, before, beforeEach, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";

const migrationsPath = join(import.meta.dirname, "../db/migrations");

let database: PGlite;

async function actAs(role: "app_visitor" | "app_admin") {
  await database.exec(`set local role ${role}`);
}

// A failed statement aborts the transaction, so contain it in a savepoint.
async function assertRejected(sql: string, expected: RegExp) {
  await database.exec("savepoint attempt");
  await assert.rejects(database.query(sql), expected);
  await database.exec("rollback to savepoint attempt");
}

async function countRows(sql: string) {
  return (await database.query(sql)).rows.length;
}

before(async () => {
  database = new PGlite();
  for (const file of readdirSync(migrationsPath).sort()) {
    await database.exec(readFileSync(join(migrationsPath, file), "utf8"));
  }
});

after(() => database.close());
beforeEach(async () => void (await database.exec("begin")));
afterEach(async () => void (await database.exec("rollback")));

test("every table has row level security", async () => {
  const { rows } = await database.query<{ rowsecurity: boolean }>(
    "select rowsecurity from pg_tables where schemaname = 'public'",
  );
  assert.equal(rows.length, 17);
  assert.ok(rows.every((row) => row.rowsecurity));
});

test("app roles cannot bypass row level security or change the schema", async () => {
  const { rows } = await database.query(
    `select 1 from pg_roles where rolname in ('app_visitor', 'app_admin')
     and not (rolsuper or rolbypassrls or rolcreaterole or rolcreatedb)`,
  );
  assert.equal(rows.length, 2);
  await actAs("app_admin");
  await assertRejected("create table extra (id int)", /permission denied/);
  await assertRejected("drop table leads", /must be owner/);
});

test("the admin can edit and publish a changing figure", async () => {
  await actAs("app_visitor");
  assert.equal(await countRows("select * from portfolio_facts"), 0);

  await actAs("app_admin");
  await assertRejected(
    "update portfolio_facts set is_published = true where key = 'gwa'",
    /published_fact_is_confirmed/,
  );
  await database.exec(
    "update portfolio_facts set value = 'example', as_of = '2026-01-01', is_published = true where key = 'gwa'",
  );

  await actAs("app_visitor");
  assert.equal(await countRows("select * from portfolio_facts"), 1);
});

test("visitors cannot read private data", async () => {
  await actAs("app_visitor");
  for (const table of [
    "leads",
    "vouch_tokens",
    "vida_prompt_logs",
    "client_proposals",
    "project_metrics",
  ]) {
    await assertRejected(`select * from ${table}`, /permission denied/);
  }
  await assertRejected("select telegram_alerts_enabled from site_config", /permission denied/);
  await assertRejected("select vouch_token_id from testimonials", /permission denied/);
  assert.equal(await countRows("select availability_label from site_config"), 1);
});

test("the exam shield columns are gone", async () => {
  const { rows } = await database.query(
    `select 1 from information_schema.columns
     where table_name = 'site_config' and column_name like 'exam_shield%'`,
  );
  assert.equal(rows.length, 0);
});

test("visitors cannot write to any table or call admin functions", async () => {
  const { rows } = await database.query(
    `select 1 from pg_class
     where relnamespace = 'public'::regnamespace and relkind = 'r' and (
       has_table_privilege('app_visitor', oid, 'insert, update, delete, truncate')
       or has_any_column_privilege('app_visitor', oid, 'insert, update'))`,
  );
  assert.equal(rows.length, 0);
  await actAs("app_visitor");
  await assertRejected("select increment_project_metric('views')", /permission denied/);
  await assertRejected("select redeem_vouch_token('a', 'b', 'c')", /permission denied/);
});

test("a vouch token works once and waits for approval", async () => {
  await actAs("app_admin");
  await database.exec(`
    insert into vouch_tokens (token_hash, recipient_label, expires_at) values
      ('valid', 'Test', now() + interval '1 day'),
      ('expired', 'Test', now() - interval '1 day')
  `);
  const redeem = async (token: string) =>
    (
      await database.query<{ id: string | null }>(
        "select redeem_vouch_token($1, 'Author', 'Quote') as id",
        [token],
      )
    ).rows[0].id;
  assert.ok(await redeem("valid"));
  assert.equal(await redeem("valid"), null);
  assert.equal(await redeem("expired"), null);

  await actAs("app_visitor");
  assert.equal(await countRows("select id from testimonials"), 0);
  await actAs("app_admin");
  await database.exec("update testimonials set is_approved = true");
  await actAs("app_visitor");
  assert.equal(await countRows("select id from testimonials"), 1);
});

test("metrics add up to one row per day", async () => {
  await actAs("app_admin");
  await database.exec("select increment_project_metric('views'); select increment_project_metric('views')");
  const { rows } = await database.query<{ total: number }>("select total from project_metrics");
  assert.deepEqual(rows.map((row) => Number(row.total)), [2]);
});

test("a forked project needs a contribution note before publishing", async () => {
  await assertRejected(
    "insert into projects (slug, title, category, is_fork, is_published) values ('x', 'X', 'software_ai', true, true)",
    /published_fork_has_contribution_note/,
  );
});
