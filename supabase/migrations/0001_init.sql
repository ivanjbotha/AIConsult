-- AIConsult workspace schema with Row Level Security.
--
-- Written to match what the app reads and writes (platform/lib/supabase.ts and
-- the pages under platform/app). Safe to run on a fresh project and on the
-- existing AIConsult project: every statement checks before it creates.
--
-- Each row carries owner_id, filled from the signed-in user, and every policy
-- checks it. A user only ever sees and changes their own rows.

create extension if not exists pgcrypto;

-- Clients ------------------------------------------------------------------
create table if not exists public.clients (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  business_name text not null,
  contact_name  text,
  email         text,
  phone         text,
  business_type text,
  employees     integer,
  hourly_rate   numeric,
  status        text not null default 'lead'
                check (status in ('lead', 'discovery', 'analysis', 'report', 'review', 'client')),
  notes         text,
  created_at    timestamptz not null default now()
);

-- Calls (discovery call transcripts) ---------------------------------------
create table if not exists public.calls (
  id               uuid primary key default gen_random_uuid(),
  owner_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  client_id        uuid not null references public.clients (id) on delete cascade,
  call_type        text not null default 'discovery',
  source           text not null default 'manual',
  consent_recorded boolean not null default false,
  transcript       text,
  duration_seconds integer,
  created_at       timestamptz not null default now()
);

-- Reports --------------------------------------------------------------------
create table if not exists public.reports (
  id              uuid primary key default gen_random_uuid(),
  owner_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  client_id       uuid not null references public.clients (id) on delete cascade,
  report_data     jsonb not null,
  hours_per_week  numeric,
  monthly_net_roi numeric,
  status          text not null default 'draft',
  created_at      timestamptz not null default now()
);

-- Columns the first version of the live project may not have. Harmless when
-- present. On an older table owner_id stays nullable so existing rows survive;
-- verify_rls.sql counts any rows left without an owner.
alter table public.clients add column if not exists owner_id uuid default auth.uid() references auth.users (id) on delete cascade;
alter table public.calls   add column if not exists owner_id uuid default auth.uid() references auth.users (id) on delete cascade;
alter table public.reports add column if not exists owner_id uuid default auth.uid() references auth.users (id) on delete cascade;
alter table public.calls   add column if not exists consent_recorded boolean not null default false;

create index if not exists clients_owner_idx on public.clients (owner_id);
create index if not exists calls_client_idx  on public.calls (client_id);
create index if not exists reports_client_idx on public.reports (client_id);

-- Row Level Security ---------------------------------------------------------
alter table public.clients enable row level security;
alter table public.calls   enable row level security;
alter table public.reports enable row level security;

-- The anon role gets nothing. Only signed-in users reach these tables.
revoke all on public.clients, public.calls, public.reports from anon;
grant select, insert, update, delete on public.clients, public.calls, public.reports to authenticated;

drop policy if exists "own clients" on public.clients;
create policy "own clients" on public.clients
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

-- Calls and reports must belong to the user AND point at one of the user's
-- own clients, so nobody can attach a row to someone else's client.
drop policy if exists "own calls" on public.calls;
create policy "own calls" on public.calls
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (
    owner_id = (select auth.uid())
    and exists (select 1 from public.clients c
                where c.id = client_id and c.owner_id = (select auth.uid()))
  );

drop policy if exists "own reports" on public.reports;
create policy "own reports" on public.reports
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (
    owner_id = (select auth.uid())
    and exists (select 1 from public.clients c
                where c.id = client_id and c.owner_id = (select auth.uid()))
  );

-- Client share links ---------------------------------------------------------
-- A consultant can create an unguessable link for one report so the client
-- can read it without an account. Clearing share_token switches the link off.
-- The client side never touches the tables: it calls this one function, which
-- returns that single report's content and nothing else.
alter table public.reports add column if not exists share_token uuid unique;

create or replace function public.get_shared_report(token uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select r.report_data
  from public.reports r
  where token is not null and r.share_token = token
  limit 1;
$$;

revoke all on function public.get_shared_report(uuid) from public;
grant execute on function public.get_shared_report(uuid) to anon, authenticated;
