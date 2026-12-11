-- Tender Register v6: private tender document storage
-- Run this migration ONCE in the existing Supabase project's SQL Editor.
-- Does not alter tender_register_state or existing tender records.

create table if not exists public.tender_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  tender_id text not null,
  tender_ref text not null default '',
  tender_name text not null default '',
  category text not null default 'Other',
  original_name text not null,
  storage_path text not null unique,
  mime_type text not null default 'application/octet-stream',
  size_bytes bigint not null default 0 check (size_bytes >= 0),
  notes text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists tender_documents_user_tender_created_idx
  on public.tender_documents(user_id, tender_id, created_at desc);

alter table public.tender_documents enable row level security;

drop policy if exists "owner reads tender documents" on public.tender_documents;
create policy "owner reads tender documents" on public.tender_documents
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "owner adds tender documents" on public.tender_documents;
create policy "owner adds tender documents" on public.tender_documents
  for insert to authenticated with check (user_id = (select auth.uid()));

drop policy if exists "owner deletes tender documents" on public.tender_documents;
create policy "owner deletes tender documents" on public.tender_documents
  for delete to authenticated using (user_id = (select auth.uid()));

grant select, insert, delete on public.tender_documents to authenticated;

-- Private bucket. Objects are never publicly readable.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'tender-files',
  'tender-files',
  false,
  26214400,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/csv',
    'image/jpeg',
    'image/png',
    'text/plain',
    'application/octet-stream'
  ]
)
on conflict (id) do update
set public = false,
    file_size_limit = 26214400,
    allowed_mime_types = excluded.allowed_mime_types;

-- File paths are stored as: <authenticated-user-uuid>/<tender-id>/<unique-file-name>
drop policy if exists "owner reads tender file objects" on storage.objects;
create policy "owner reads tender file objects" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'tender-files'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "owner uploads tender file objects" on storage.objects;
create policy "owner uploads tender file objects" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'tender-files'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "owner deletes tender file objects" on storage.objects;
create policy "owner deletes tender file objects" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'tender-files'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- No anonymous/public policies are created. Existing owner sign-in remains required.
