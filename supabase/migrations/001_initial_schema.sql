-- Nexus Repository FST initial schema

create type public.user_role as enum ('admin', 'user');
create type public.document_category as enum (
  'Jurnal',
  'Skripsi',
  'Penelitian',
  'Artikel',
  'Laporan'
);
create type public.document_status as enum ('draft', 'published', 'archived');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role public.user_role not null default 'user',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  abstract text,
  authors text[] not null default '{}',
  year integer check (year between 1900 and 2100),
  keywords text[] not null default '{}',
  category public.document_category not null,
  study_program text,
  pdf_path text not null,
  status public.document_status not null default 'draft',
  uploaded_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.bookmarks (
  user_id uuid not null references public.profiles(id) on delete cascade,
  document_id uuid not null references public.documents(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, document_id)
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (document_id, user_id)
);

create table public.access_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  document_id uuid not null references public.documents(id) on delete cascade,
  accessed_at timestamptz not null default timezone('utc', now())
);

-- Wrapper IMMUTABLE agar array_to_string dapat dipakai pada generated column & index GIN
create or replace function public.immutable_array_to_string(text[], text)
returns text
language sql
immutable
parallel safe
as $$ select array_to_string($1, $2) $$;

alter table public.documents
  add column search_vector tsvector generated always as (
    to_tsvector(
      'simple',
      coalesce(title, '') || ' ' ||
      coalesce(public.immutable_array_to_string(authors, ' '), '') || ' ' ||
      coalesce(public.immutable_array_to_string(keywords, ' '), '')
    )
  ) stored;

create index documents_search_idx on public.documents using gin (search_vector);
create index documents_category_idx on public.documents(category);
create index documents_study_program_idx on public.documents(study_program);
create index documents_year_idx on public.documents(year);
create index documents_status_idx on public.documents(status);
create index bookmarks_user_idx on public.bookmarks(user_id);
create index reviews_document_idx on public.reviews(document_id);
create index access_history_user_accessed_idx
  on public.access_history(user_id, accessed_at desc);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'user'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger documents_set_updated_at
  before update on public.documents
  for each row execute function public.set_updated_at();

create trigger reviews_set_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();

create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Only administrators can change a profile role';
  end if;
  return new;
end;
$$;

create trigger protect_profile_role
  before update on public.profiles
  for each row execute function public.prevent_profile_role_escalation();

alter table public.profiles enable row level security;
alter table public.documents enable row level security;
alter table public.bookmarks enable row level security;
alter table public.reviews enable row level security;
alter table public.access_history enable row level security;

create policy "Profiles are viewable by owner or admin"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id or public.is_admin());

create policy "Users can insert their own profile"
  on public.profiles for insert
  to authenticated
  with check (
    (auth.uid() = id and role = 'user')
    or public.is_admin()
  );

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

create policy "Published documents are viewable by authenticated users"
  on public.documents for select
  to authenticated
  using (
    status = 'published'
    or uploaded_by = auth.uid()
    or public.is_admin()
  );

create policy "Admins can create documents"
  on public.documents for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update documents"
  on public.documents for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete documents"
  on public.documents for delete
  to authenticated
  using (public.is_admin());

create policy "Users manage their own bookmarks"
  on public.bookmarks for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users insert their own bookmarks"
  on public.bookmarks for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users delete their own bookmarks"
  on public.bookmarks for delete
  to authenticated
  using (auth.uid() = user_id);

create policy "Reviews are viewable by authenticated users"
  on public.reviews for select
  to authenticated
  using (true);

create policy "Users can create their own reviews"
  on public.reviews for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users and admins can update reviews"
  on public.reviews for update
  to authenticated
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

create policy "Users and admins can delete reviews"
  on public.reviews for delete
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

create policy "Users view their own access history"
  on public.access_history for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Admins view all access history"
  on public.access_history for select
  to authenticated
  using (public.is_admin());

create policy "Users record their own access history"
  on public.access_history for insert
  to authenticated
  with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'pdf-documents',
  'pdf-documents',
  false,
  20971520,
  array['application/pdf']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Authenticated users read available PDF objects"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'pdf-documents'
    and exists (
      select 1
      from public.documents d
      where d.pdf_path = name
        and (
          d.status = 'published'
          or d.uploaded_by = auth.uid()
          or public.is_admin()
        )
    )
  );

create policy "Admins upload PDF objects"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'pdf-documents'
    and public.is_admin()
  );

create policy "Admins update PDF objects"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'pdf-documents'
    and public.is_admin()
  )
  with check (
    bucket_id = 'pdf-documents'
    and public.is_admin()
  );

create policy "Admins delete PDF objects"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'pdf-documents'
    and public.is_admin()
  );
