// Gives the two app roles a random password and saves their connection strings
// in .env.local. Run with "npm run db:roles" after the migrations.
import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { Client } from "pg";

const envPath = ".env.local";
const roles = {
  DATABASE_VISITOR_URL: "app_visitor",
  DATABASE_ADMIN_URL: "app_admin",
};

const migrationUrl = process.env.DATABASE_URL_UNPOOLED;
if (!migrationUrl) {
  throw new Error(`Set DATABASE_URL_UNPOOLED in ${envPath} first.`);
}

const isRotating = process.argv.includes("--rotate");
if (!isRotating && Object.keys(roles).some((name) => process.env[name])) {
  throw new Error(
    "The app logins already exist. To replace their passwords, run " +
      '"npm run db:roles -- --rotate", then update the hosted site too.',
  );
}

// The app uses the pooled address when there is one.
const appUrl = process.env.DATABASE_URL || migrationUrl;
let envFile = readFileSync(envPath, "utf8");

const client = new Client({ connectionString: migrationUrl });
await client.connect();
try {
  await client.query("begin");
  for (const [variable, role] of Object.entries(roles)) {
    const password = randomBytes(32).toString("base64url");
    await client.query(
      `alter role ${role} with login password ${client.escapeLiteral(password)}`,
    );

    const url = new URL(appUrl);
    url.username = role;
    url.password = password;
    const line = `${variable}=${url}`;
    const existingLine = new RegExp(`^${variable}=.*$`, "m");
    envFile = existingLine.test(envFile)
      ? envFile.replace(existingLine, () => line)
      : `${envFile.trimEnd()}\n${line}\n`;
  }
  await client.query("commit");
} finally {
  await client.end();
}

writeFileSync(envPath, envFile);
console.log(`Saved ${Object.keys(roles).join(" and ")} in ${envPath}.`);
