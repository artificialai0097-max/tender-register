-- Tender Register Online Portal — Supabase schema v2
-- Run once in Supabase SQL Editor for a NEW project.
-- Browser code uses only the publishable/anon key. Never put service_role keys in HTML.

create table if not exists public.tender_register_state (
  user_id uuid primary key references auth.users(id) on delete restrict,
  payload jsonb not null,
  revision bigint not null default 1 check (revision >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tender_register_backups (
  backup_id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  payload jsonb not null,
  label text not null default 'Automatic backup',
  source_revision bigint,
  created_at timestamptz not null default now()
);

create table if not exists public.tender_register_audit (
  event_id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete restrict,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.tender_register_state enable row level security;
alter table public.tender_register_backups enable row level security;
alter table public.tender_register_audit enable row level security;

drop policy if exists "read own tender state" on public.tender_register_state;
create policy "read own tender state" on public.tender_register_state
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "insert own tender state" on public.tender_register_state;
create policy "insert own tender state" on public.tender_register_state
  for insert to authenticated with check (user_id = (select auth.uid()));

drop policy if exists "update own tender state" on public.tender_register_state;
create policy "update own tender state" on public.tender_register_state
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "read own tender backups" on public.tender_register_backups;
create policy "read own tender backups" on public.tender_register_backups
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "create own tender backups" on public.tender_register_backups;
create policy "create own tender backups" on public.tender_register_backups
  for insert to authenticated with check (user_id = (select auth.uid()));

drop policy if exists "read own tender audit" on public.tender_register_audit;
create policy "read own tender audit" on public.tender_register_audit
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "insert own tender audit" on public.tender_register_audit;
create policy "insert own tender audit" on public.tender_register_audit
  for insert to authenticated with check (user_id = (select auth.uid()));

-- Explicit grants are required in addition to RLS policies.
grant select, insert, update on public.tender_register_state to authenticated;
grant select, insert on public.tender_register_backups to authenticated;
grant select, insert on public.tender_register_audit to authenticated;

-- Atomic optimistic-lock save. First save uses expected revision 0.
create or replace function public.save_tender_register(
  p_payload jsonb,
  p_expected_revision bigint
)
returns bigint
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_revision bigint;
begin
  if v_user_id is null then raise exception 'AUTH_REQUIRED'; end if;
  if p_payload is null or jsonb_typeof(p_payload) not in ('array', 'object') then
    raise exception 'INVALID_PAYLOAD';
  end if;

  insert into public.tender_register_state
    (user_id, payload, revision, created_at, updated_at)
  values (v_user_id, p_payload, 1, now(), now())
  on conflict (user_id) do update
    set payload = excluded.payload,
        revision = public.tender_register_state.revision + 1,
        updated_at = now()
    where public.tender_register_state.revision = p_expected_revision
  returning revision into v_revision;

  if v_revision is null then raise exception 'REVISION_CONFLICT'; end if;
  return v_revision;
end;
$$;

revoke all on function public.save_tender_register(jsonb, bigint) from public;
grant execute on function public.save_tender_register(jsonb, bigint) to authenticated;

create or replace function public.create_tender_register_backup(
  p_label text default 'Manual backup'
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_backup_id uuid;
begin
  if v_user_id is null then raise exception 'AUTH_REQUIRED'; end if;

  insert into public.tender_register_backups
    (user_id, payload, label, source_revision)
  select user_id, payload,
         coalesce(nullif(trim(p_label), ''), 'Manual backup'), revision
  from public.tender_register_state
  where user_id = v_user_id
  returning backup_id into v_backup_id;

  if v_backup_id is null then raise exception 'NO_CLOUD_DATA_TO_BACKUP'; end if;
  return v_backup_id;
end;
$$;

revoke all on function public.create_tender_register_backup(text) from public;
grant execute on function public.create_tender_register_backup(text) to authenticated;

-- SINGLE-OWNER SETUP REQUIRED IN SUPABASE DASHBOARD:
-- Authentication -> Providers / Sign-in: disable public sign-ups.
-- Create only the owner's account from the dashboard.
-- Enable email confirmation and MFA if available.
-- Do not create any anon/public RLS policies.
