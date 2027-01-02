create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  name text not null,
  role text not null check (role in ('Super Admin', 'Operations', 'Marketing & AI Analyst', 'Finance')),
  division text not null check (division in ('software', 'marketing', 'b2b')),
  status text not null default 'Aktif' check (status in ('Aktif', 'Nonaktif')),
  is_owner boolean not null default false,
  created_at timestamptz not null default now()
);

create unique index if not exists user_profiles_one_owner
  on public.user_profiles (is_owner) where is_owner;

create table if not exists public.market_research_runs (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  keyword text not null,
  marketplaces text[] not null,
  estimated_max_usd numeric(10, 3) not null,
  results jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.market_trending_snapshots (
  id smallint primary key default 1 check (id = 1),
  results jsonb not null default '[]'::jsonb,
  sources jsonb not null default '[]'::jsonb,
  scraped_at timestamptz not null,
  estimated_max_usd numeric(10, 3) not null,
  refreshed_by uuid not null references auth.users(id),
  updated_at timestamptz not null default now()
);

alter table public.user_profiles enable row level security;
alter table public.market_research_runs enable row level security;
alter table public.market_trending_snapshots enable row level security;

revoke all on public.user_profiles from anon, authenticated;
revoke all on public.market_research_runs from anon, authenticated;
revoke all on public.market_trending_snapshots from anon, authenticated;
grant all on public.user_profiles to service_role;
grant all on public.market_research_runs to service_role;
grant all on public.market_trending_snapshots to service_role;

create table if not exists public.app_secrets (
  key text primary key,
  value text not null default '',
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);

alter table public.app_secrets enable row level security;
revoke all on public.app_secrets from anon, authenticated;
grant all on public.app_secrets to service_role;

-- After inviting the owner in Supabase Auth, run:
-- insert into public.user_profiles (user_id, email, name, role, division, status, is_owner)
-- select id, 'kalajeda25@gmail.com', 'hifzhi', 'Super Admin', 'software', 'Aktif', true
-- from auth.users where lower(email) = 'kalajeda25@gmail.com'
-- on conflict (user_id) do update set
--   email = excluded.email, name = excluded.name, role = excluded.role,
--   division = excluded.division, status = 'Aktif', is_owner = true;
