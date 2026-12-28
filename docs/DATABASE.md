# Database

The project uses [Neon](https://neon.com) for PostgreSQL, the owner's login and file storage. The schema lives in `db/migrations/`. Change tables by adding a migration, not in the Neon Console. Rows can be edited in the console.

## Set up Neon

Run commands from the repository folder, one line at a time.

1. Create a project in the [Neon Console](https://console.neon.tech) in the **AWS Asia Pacific (Singapore)** region. The region cannot be changed later, and some regions do not support login or file storage.
2. Create your local settings file if you do not have one:

   ```powershell
   Copy-Item .env.example .env.local
   ```

3. Sign in, link this folder to the project and preview what `neon.ts` will create:

   ```powershell
   npx neon@latest login
   npx neon@latest link
   npx neon@latest config plan
   ```

4. If the preview shows login with sign-ups disabled and six buckets, apply it. Neon then adds its connection details to `.env.local`:

   ```powershell
   npx neon@latest deploy
   ```

5. Check that `DATABASE_URL` and `DATABASE_URL_UNPOOLED` are filled in. If either is empty, copy it from **Connect** in the Neon Console (the unpooled one has connection pooling turned off).
6. Create the tables, then the two logins the app uses:

   ```powershell
   npm run db:migrate
   npm run db:roles
   ```

The owner account (`OWNER_USER_ID`) and `NEON_AUTH_COOKIE_SECRET` are needed once the login page is built.

## Who can access what

| Login | Used for | Access |
|---|---|---|
| `DATABASE_VISITOR_URL` | Public pages | Reads published content only |
| `DATABASE_ADMIN_URL` | Server code, after it checks the owner's login or validates a public form | Reads and writes every row |
| `DATABASE_URL`, `DATABASE_URL_UNPOOLED` | Migrations on your computer | Everything, including the schema |

Add only the first two to the hosted site. The browser never connects to the database.

If a password leaks, run `npm run db:roles -- --rotate` and update the hosted site.

## Edit figures that change

Figures such as a GWA or member count are rows in `portfolio_facts`. Until the admin console exists, edit them on the **Tables** page in the Neon Console:

| Column | Meaning |
|---|---|
| `value` | The figure as it should appear, for example a number followed by `+` |
| `as_of` | The date on which the figure was correct |
| `is_published` | Whether visitors can see it |

The database refuses to publish a figure that has no value or no date. `gwa` and `msc_intramuros_members` exist already, empty and unpublished. Add a row for any other changing figure, and set `experience_id` if it belongs to one organization.

## Free plan limits

- The database sleeps after 5 minutes without queries and wakes on the next one. It does not need a keep-awake job.
- Each project gets 1 GB of database storage, 5 GB of file storage, 100 compute hours and 5 GB of data transfer a month. Cache public pages and compress images.
- Point-in-time restore covers only 6 hours, so export a backup regularly.

## Test

`npm test` applies every migration to an in-memory PostgreSQL database and checks the access rules. It needs no Docker or Neon account.
