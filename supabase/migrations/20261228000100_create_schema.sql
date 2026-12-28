-- Portfolio schema: 17 public tables plus one private table that names the owner.

create schema if not exists private;

-- Holds the single admin account. Not exposed through the Data API.
create table private.owner_account (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null unique references auth.users (id) on delete cascade
);

create function private.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from private.owner_account where user_id = auth.uid()
  );
$$;

create function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Public portfolio content -------------------------------------------------

create table public.profile (
  id smallint primary key default 1 check (id = 1),
  full_name text not null,
  headline text,
  bio text,
  affiliation text,
  program text,
  location text,
  public_email text,
  github_url text,
  linkedin_url text,
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.site_config (
  id smallint primary key default 1 check (id = 1),
  availability_label text,
  booking_url text,
  exam_shield_enabled boolean not null default false,
  exam_shield_until date,
  -- Private settings: not granted to anon.
  telegram_alerts_enabled boolean not null default false,
  ai_context_refreshed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  category text not null,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  relationship text,
  website_url text,
  logo_path text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  category text not null
    check (category in ('software_ai', 'iot_hardware', 'research_data')),
  stage text not null default 'in_progress'
    check (stage in ('live', 'prototype', 'in_progress', 'archived')),
  is_flagship boolean not null default false,
  summary text,
  problem text,
  architecture text,
  trade_offs text,
  impact text,
  tech_stack text[] not null default '{}',
  hardware_pipeline jsonb,
  media_paths text[] not null default '{}',
  repo_url text,
  live_url text,
  team_size integer check (team_size > 0),
  status_note text,
  is_fork boolean not null default false,
  contribution_note text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Prototype honesty: a forked repo cannot go public without attribution.
  constraint published_fork_has_contribution_note check (
    not (is_published and is_fork)
    or length(trim(coalesce(contribution_note, ''))) > 0
  )
);

create table public.experiences (
  id uuid primary key default gen_random_uuid(),
  track text not null check (track in ('work_engineering', 'leadership_orgs')),
  organization text not null,
  role text,
  description text,
  highlights text[] not null default '{}',
  start_date date,
  end_date date,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date >= start_date),
  constraint published_experience_is_complete check (
    not is_published or (role is not null and start_date is not null)
  )
);

-- Figures that change over time, such as a GWA or a member count.
create table public.portfolio_facts (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (key ~ '^[a-z0-9]+(_[a-z0-9]+)*$'),
  label text not null,
  value text,
  as_of date,
  experience_id uuid references public.experiences (id) on delete cascade,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint published_fact_is_confirmed check (
    not is_published
    or (length(trim(coalesce(value, ''))) > 0 and as_of is not null)
  )
);

create table public.awards (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'award' check (kind in ('award', 'publication')),
  title text not null,
  issuer text,
  description text,
  awarded_on date,
  external_url text,
  certificate_path text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.talks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_name text,
  description text,
  held_on date,
  slides_url text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  deliverables text[] not null default '{}',
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.build_logs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  excerpt text,
  body_markdown text not null default '',
  project_id uuid references public.projects (id) on delete set null,
  published_on date,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Tokens, leads and AI logs ------------------------------------------------

-- Only a hash is stored, so a database leak does not expose usable links.
create table public.vouch_tokens (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  recipient_label text not null,
  expires_at timestamptz not null,
  redeemed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  vouch_token_id uuid unique references public.vouch_tokens (id) on delete set null,
  author_name text not null check (length(author_name) between 1 and 120),
  author_role text check (length(author_role) <= 160),
  relationship text check (length(relationship) <= 160),
  quote text not null check (length(quote) between 1 and 2000),
  is_approved boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  source text not null check (source in ('contact', 'fit_analyzer', 'booking')),
  intent text check (intent in ('hire', 'build', 'collaborate', 'consult')),
  name text not null check (length(name) between 1 and 120),
  email text not null check (length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+$'),
  message text check (length(message) <= 5000),
  analysis jsonb,
  status text not null default 'new'
    check (status in ('new', 'replied', 'closed', 'spam')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.vida_prompt_logs (
  id uuid primary key default gen_random_uuid(),
  redacted_prompt text not null check (length(redacted_prompt) <= 4000),
  provider text not null
    check (provider in ('gemini', 'groq', 'openrouter', 'offline')),
  latency_ms integer check (latency_ms >= 0),
  created_at timestamptz not null default now()
);

-- Proposals and metrics ----------------------------------------------------

create table public.client_proposals (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  client_name text not null,
  title text not null,
  greeting text,
  content jsonb not null default '{}',
  attachment_paths text[] not null default '{}',
  passcode_hash text,
  status text not null default 'draft'
    check (status in ('draft', 'active', 'accepted', 'declined', 'archived')),
  expires_at timestamptz,
  last_viewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint active_proposal_expires check (
    status <> 'active' or expires_at is not null
  )
);

create table public.project_metrics (
  id uuid primary key default gen_random_uuid(),
  metric text not null check (metric ~ '^[a-z0-9]+(_[a-z0-9]+)*$'),
  project_id uuid references public.projects (id) on delete cascade,
  metric_date date not null default current_date,
  total bigint not null default 0 check (total >= 0),
  unique nulls not distinct (metric, project_id, metric_date)
);

-- Indexes on foreign keys and admin list views.
create index portfolio_facts_experience_id_idx on public.portfolio_facts (experience_id);
create index build_logs_project_id_idx on public.build_logs (project_id);
create index project_metrics_project_id_idx on public.project_metrics (project_id);
create index leads_created_at_idx on public.leads (created_at desc);
create index vida_prompt_logs_created_at_idx on public.vida_prompt_logs (created_at desc);

-- Keep updated_at correct on every table that has it.
do $$
declare
  target text;
begin
  for target in
    select table_name from information_schema.columns
    where table_schema = 'public' and column_name = 'updated_at'
  loop
    execute format(
      'create trigger set_updated_at before update on public.%I
       for each row execute function private.set_updated_at()', target);
  end loop;
end;
$$;

-- Server-only operations ---------------------------------------------------

-- Uses a token and stores its testimonial in one transaction.
-- Returns null when the token is unknown, expired or already used.
create function public.redeem_vouch_token(
  p_token_hash text,
  p_author_name text,
  p_quote text,
  p_author_role text default null,
  p_relationship text default null
)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_token_id uuid;
  v_testimonial_id uuid;
begin
  update public.vouch_tokens
  set redeemed_at = now()
  where token_hash = p_token_hash
    and redeemed_at is null
    and expires_at > now()
  returning id into v_token_id;

  if v_token_id is null then
    return null;
  end if;

  insert into public.testimonials
    (vouch_token_id, author_name, author_role, relationship, quote)
  values
    (v_token_id, p_author_name, p_author_role, p_relationship, p_quote)
  returning id into v_testimonial_id;

  return v_testimonial_id;
end;
$$;

create function public.increment_project_metric(
  p_metric text,
  p_project_id uuid default null
)
returns void
language sql
set search_path = ''
as $$
  insert into public.project_metrics as existing (metric, project_id, total)
  values (p_metric, p_project_id, 1)
  on conflict (metric, project_id, metric_date)
  do update set total = existing.total + 1;
$$;
