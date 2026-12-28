-- Access model: visitors read published content, one owner manages everything,
-- and the service role is used only by trusted server code.

-- Start from no access, whatever the project's default privileges are.
revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

revoke all on schema private from public;
revoke all on private.owner_account from public, anon, authenticated;
revoke execute on all functions in schema private from public;
grant usage on schema private to authenticated;
grant execute on function private.is_owner() to authenticated;

grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on all tables in schema public
  to authenticated, service_role;
grant execute on function
  public.redeem_vouch_token(text, text, text, text, text),
  public.increment_project_metric(text, uuid)
  to service_role;

-- Every table: RLS on, full access for the owner only.
do $$
declare
  target text;
begin
  for target in select tablename from pg_tables where schemaname = 'public'
  loop
    execute format('alter table public.%I enable row level security', target);
    execute format(
      'create policy owner_full_access on public.%I for all to authenticated
       using ((select private.is_owner())) with check ((select private.is_owner()))',
      target);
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
    execute format('grant select on public.%I to anon', target);
    execute format(
      'create policy visitors_read_published on public.%I for select to anon
       using (is_published)', target);
  end loop;
end;
$$;

grant select on public.profile to anon;
create policy visitors_read_profile on public.profile
  for select to anon using (true);

-- Column grants keep private settings and token links out of public reads.
grant select (id, availability_label, booking_url, exam_shield_enabled, exam_shield_until)
  on public.site_config to anon;
create policy visitors_read_site_config on public.site_config
  for select to anon using (true);

grant select (id, author_name, author_role, relationship, quote, sort_order, created_at)
  on public.testimonials to anon;
create policy visitors_read_approved on public.testimonials
  for select to anon using (is_approved);

-- Visitors can submit a lead but never read one or set its admin fields.
grant insert (source, intent, name, email, message) on public.leads to anon;
create policy visitors_submit_leads on public.leads
  for insert to anon with check (status = 'new' and analysis is null);
