-- Nexus Repository FST: 004_moderation_rbac.sql
-- Adds publication moderation workflow (pending -> published/rejected),
-- audit metadata (rejection_reason, verified_by, verified_at),
-- and hardened RBAC / anti-escalation RLS policies.

-- 1) Extend document_status enum (idempotent)
do $$
begin
  if not exists (
    select 1 from pg_enum e
    join pg_type t on t.oid = e.enumtypid
    where t.typname = 'document_status' and e.enumlabel = 'pending'
  ) then
    alter type public.document_status add value 'pending';
  end if;

  if not exists (
    select 1 from pg_enum e
    join pg_type t on t.oid = e.enumtypid
    where t.typname = 'document_status' and e.enumlabel = 'rejected'
  ) then
    alter type public.document_status add value 'rejected';
  end if;
end $$;

-- 2) Moderation audit columns on public.documents
alter table public.documents
  add column if not exists rejection_reason text,
  add column if not exists verified_by uuid references auth.users(id) on delete set null,
  add column if not exists verified_at timestamptz;

alter table public.documents
  drop constraint if exists documents_title_len_check,
  add constraint documents_title_len_check check (char_length(title) between 1 and 200),
  drop constraint if exists documents_abstract_len_check,
  add constraint documents_abstract_len_check check (abstract is null or char_length(abstract) <= 2000),
  drop constraint if exists documents_rejection_reason_len_check,
  add constraint documents_rejection_reason_len_check check (rejection_reason is null or char_length(rejection_reason) <= 500);

create index if not exists idx_documents_status_created_at
  on public.documents (status, created_at desc);

-- 3) Prevent privilege escalation on public.profiles
drop policy if exists "Users can update own profile without changing role" on public.profiles;
create policy "Users can update own profile without changing role"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (
    id = auth.uid()
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

-- 4) Enforce moderation RBAC on public.documents
drop policy if exists "Users can insert own pending documents" on public.documents;
create policy "Users can insert own pending documents"
  on public.documents for insert
  to authenticated
  with check (
    uploaded_by = auth.uid()
    and (
      public.is_admin()
      or status = 'pending'
    )
  );

drop policy if exists "Users can read own submissions" on public.documents;
create policy "Users can read own submissions"
  on public.documents for select
  to authenticated
  using (
    status = 'published'
    or uploaded_by = auth.uid()
    or public.is_admin()
  );

drop policy if exists "Users can edit own pending or rejected submissions" on public.documents;
create policy "Users can edit own pending or rejected submissions"
  on public.documents for update
  to authenticated
  using (
    public.is_admin()
    or (
      uploaded_by = auth.uid()
      and status in ('pending', 'rejected')
    )
  )
  with check (
    public.is_admin()
    or (
      uploaded_by = auth.uid()
      and status = 'pending'
      and verified_by is null
      and verified_at is null
    )
  );
