-- Tender Register cloud backup retention migration
-- Run ONCE in the existing Supabase project's SQL Editor.
-- Keeps the newest 20 backups per owner and enforces the limit on every new backup.

-- Allow an authenticated owner to delete only their own expired backup rows.
drop policy if exists "delete own expired tender backups" on public.tender_register_backups;
create policy "delete own expired tender backups" on public.tender_register_backups
  for delete to authenticated using (user_id = (select auth.uid()));

grant delete on public.tender_register_backups to authenticated;

-- Speed up newest-first backup history queries.
create index if not exists tender_register_backups_owner_created_idx
  on public.tender_register_backups (user_id, created_at desc, backup_id desc);

-- One-time cleanup: retain only the newest 20 backups for each owner.
with ranked_backups as (
  select backup_id,
         row_number() over (
           partition by user_id
           order by created_at desc, backup_id desc
         ) as backup_rank
  from public.tender_register_backups
)
delete from public.tender_register_backups b
using ranked_backups r
where b.backup_id = r.backup_id
  and r.backup_rank > 20;

-- Serialize backup creation per owner, create the snapshot, then prune older rows.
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

  -- The state row lock serializes backup creation for this single-owner register.
  perform 1
    from public.tender_register_state
    where user_id = v_user_id
    for update;

  insert into public.tender_register_backups
    (user_id, payload, label, source_revision)
  select user_id, payload,
         coalesce(nullif(trim(p_label), ''), 'Manual backup'), revision
  from public.tender_register_state
  where user_id = v_user_id
  returning backup_id into v_backup_id;

  if v_backup_id is null then raise exception 'NO_CLOUD_DATA_TO_BACKUP'; end if;

  delete from public.tender_register_backups
  where user_id = v_user_id
    and backup_id not in (
      select backup_id
      from public.tender_register_backups
      where user_id = v_user_id
      order by created_at desc, backup_id desc
      limit 20
    );

  return v_backup_id;
end;
$$;

revoke all on function public.create_tender_register_backup(text) from public;
grant execute on function public.create_tender_register_backup(text) to authenticated;
