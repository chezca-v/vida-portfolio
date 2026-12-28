-- Access model, enforced by the database:
--   app_visitor  reads published content. Used for every public page.
--   app_admin    reads and writes all rows. Used by server code only, after it
--                has checked the owner's login or validated a public form.
-- Neither can change the schema. Passwords are set by "npm run db:roles".

do $$
begin
  if not exists (select from pg_roles where rolname = 'app_visitor') then
    create role app_visitor nologin;
  end if;
  if not exists (select from pg_roles where rolname = 'app_admin') then
    create role app_admin nologin;
  end if;
end;
$$;

revoke create on schema public from public;
grant usage on schema public to app_visitor, app_admin;

revoke execute on function
  private.set_updated_at(),
  public.redeem_vouch_token(text, text, text, text, text),
  public.increment_project_metric(text, uuid)
  from public;
grant execute on function
  public.redeem_vouch_token(text, text, text, text, text),
  public.increment_project_metric(text, uuid)
  to app_admin;

-- Every table: row level security on, full row access for the admin role.
do $$
declare
  target text;
begin
  for target in select tablename from pg_tables where schemaname = 'public'
  loop
    execute format('alter table public.%I enable row level security', target);
    execute format('grant select, insert, update, delete on public.%I to app_admin', target);
    execute format(
      'create policy admin_full_access on public.%I for all to app_admin
       using (true) with check (true)', target);
  end loop;
end;
$$;

-- Tables with a publish switch: visitors read published rows.
do $$
declare
  target text;
begin
  foreach target in array array[
    'skills', 'partners', 'projects', 'experiences', 'portfolio_facts',
    'awards', 'talks', 'services', 'build_logs'
  ]
  loop
    execute format('grant select on public.%I to app_visitor', target);
    execute format(
      'create policy visitors_read_published on public.%I for select to app_visitor
       using (is_published)', target);
  end loop;
end;
$$;

grant select on public.profile to app_visitor;
create policy visitors_read_profile on public.profile
  for select to app_visitor using (true);

-- Column grants keep private settings and token links out of public reads.
grant select (id, availability_label, booking_url, exam_shield_enabled, exam_shield_until)
  on public.site_config to app_visitor;
create policy visitors_read_site_config on public.site_config
  for select to app_visitor using (true);

grant select (id, author_name, author_role, relationship, quote, sort_order, created_at)
  on public.testimonials to app_visitor;
create policy visitors_read_approved on public.testimonials
  for select to app_visitor using (is_approved);
