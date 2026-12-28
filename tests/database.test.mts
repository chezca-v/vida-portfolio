import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { after, before, beforeEach, afterEach, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";

const migrationsPath = join(import.meta.dirname, "../supabase/migrations");
const ownerId = "00000000-0000-0000-0000-000000000001";
const strangerId = "00000000-0000-0000-0000-000000000002";

// The parts of Supabase that the migrations depend on.
const supabaseStub = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated, service_role;
  create schema storage;
  create table storage.buckets (
    id text primary key, name text, public boolean,
    file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid default gen_random_uuid(), bucket_id text);
  alter table storage.objects enable row level security;
  grant usage on schema storage to anon, authenticated;
  grant all on storage.objects to anon, authenticated;
  -- Hosted projects may grant everything by default. Migrations must undo it.
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant execute on functions to anon, authenticated;
`;

let database: PGlite;

async function actAs(role: string, userId = "") {
  await database.query("select set_config('request.jwt.claim.sub', $1, true)", [userId]);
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
  await database.exec(supabaseStub);
  for (const file of readdirSync(migrationsPath).sort()) {
    await database.exec(readFileSync(join(migrationsPath, file), "utf8"));
  }
  await database.exec(`
    insert into auth.users values ('${ownerId}'), ('${strangerId}');
    insert into private.owner_account (user_id) values ('${ownerId}');
  `);
});

after(() => database.close());
beforeEach(async () => void (await database.exec("begin")));
afterEach(async () => void (await database.exec("rollback")));

test("every public table has row level security", async () => {
  const { rows } = await database.query<{ rowsecurity: boolean }>(
    "select rowsecurity from pg_tables where schemaname = 'public'",
  );
  assert.equal(rows.length, 17);
  assert.ok(rows.every((row) => row.rowsecurity));
});

test("the owner can edit and publish a changing figure", async () => {
  await actAs("anon");
  assert.equal(await countRows("select * from portfolio_facts"), 0);

  await actAs("authenticated", ownerId);
  await assertRejected(
    "update portfolio_facts set is_published = true where key = 'gwa'",
    /published_fact_is_confirmed/,
  );
  await database.exec(
    "update portfolio_facts set value = 'example', as_of = '2026-01-01', is_published = true where key = 'gwa'",
  );

  await actAs("anon");
  assert.equal(await countRows("select * from portfolio_facts"), 1);
});

test("visitors cannot read private tables", async () => {
  await actAs("anon");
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
  assert.equal(await countRows("select exam_shield_enabled from site_config"), 1);
});

test("visitors cannot change content or call server functions", async () => {
  await actAs("anon");
  await assertRejected("update profile set full_name = 'x'", /permission denied/);
  await assertRejected("insert into skills (name, category) values ('x', 'x')", /permission denied/);
  await assertRejected("select increment_project_metric('views')", /permission denied/);
  await assertRejected("select redeem_vouch_token('a', 'b', 'c')", /permission denied/);
});

test("visitors can submit a lead but not set its status", async () => {
  await actAs("anon");
  await database.exec(
    "insert into leads (source, name, email) values ('contact', 'Test', 'test@example.com')",
  );
  await assertRejected(
    "insert into leads (source, name, email, status) values ('contact', 'Test', 'test@example.com', 'closed')",
    /permission denied/,
  );
});

test("a signed-in account that is not the owner has no access", async () => {
  await actAs("authenticated", strangerId);
  assert.equal(await countRows("select * from profile"), 0);
  assert.equal(await countRows("update profile set full_name = 'x' returning id"), 0);
  await assertRejected("select * from private.owner_account", /permission denied/);
  await assertRejected(
    "insert into storage.objects (bucket_id) values ('logos')",
    /row-level security/,
  );
});

test("the owner can manage content and files", async () => {
  await actAs("authenticated", ownerId);
  assert.equal(await countRows("update profile set headline = 'x' returning id"), 1);
  await database.exec("insert into storage.objects (bucket_id) values ('proposal-assets')");
  assert.equal(await countRows("select * from storage.objects"), 1);
});

test("a vouch token works once and waits for approval", async () => {
  await actAs("service_role");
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

  await actAs("anon");
  assert.equal(await countRows("select id from testimonials"), 0);
});

test("metrics add up to one row per day", async () => {
  await actAs("service_role");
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
