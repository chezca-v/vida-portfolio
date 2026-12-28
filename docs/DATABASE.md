# Database

The schema lives in `supabase/migrations/`. Change it by adding a migration, not by editing tables' structure in the dashboard. Content (rows) can be edited in the dashboard.

## Set up the hosted project

1. Create a project at [supabase.com](https://supabase.com/dashboard).
2. From the repository folder, link it and preview the migrations. The project ref is in the project's dashboard URL.

   ```powershell
   npx supabase login
   npx supabase link --project-ref YOUR_PROJECT_REF
   npx supabase db push --dry-run
   ```

3. If the preview lists only the expected migrations, apply them:

   ```powershell
   npx supabase db push
   ```

4. In the dashboard's Authentication settings, turn off new sign-ups. Then add your own user under Authentication > Users.
5. Make that user the owner. Run this in the SQL Editor with your own email, and check that it reports one inserted row:

   ```sql
   insert into private.owner_account (user_id)
   select id from auth.users where email = 'YOUR_EMAIL';
   ```

6. Copy the project URL, publishable key and secret key into `.env.local`. The secret key goes in `SUPABASE_SERVICE_ROLE_KEY`.

## Edit figures that change

Figures such as a GWA or member count are rows in `portfolio_facts`. Until the admin console exists, edit them in the dashboard's Table Editor:

| Column | Meaning |
|---|---|
| `value` | The figure as it should appear, for example a number followed by `+` |
| `as_of` | The date on which the figure was correct |
| `is_published` | Whether visitors can see it |

The database refuses to publish a figure that has no value or no date. `gwa` and `msc_intramuros_members` exist already, empty and unpublished. Add a row for any other changing figure, and set `experience_id` if it belongs to one organization.

## Test

`npm test` applies every migration to an in-memory PostgreSQL database and checks the access rules. It needs no Docker or Supabase account.
