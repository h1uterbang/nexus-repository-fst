-- Nexus Repository FST: perbaikan skema setelah 001_initial_schema.sql
-- Catatan: perbaikan index pencarian (immutable_array_to_string + search_vector + GIN)
-- sudah diterapkan langsung pada 001_initial_schema.sql.

-- 1) Bootstrap admin pertama: izinkan perubahan role dari SQL Editor / service role
--    (ketika auth.uid() bernilai null). Permintaan dari klien API selalu membawa auth.uid(),
--    sehingga perlindungan terhadap eskalasi role oleh pengguna biasa tetap berlaku.
create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role
     and auth.uid() is not null
     and not public.is_admin() then
    raise exception 'Only administrators can change a profile role';
  end if;
  return new;
end;
$$;

-- 2) Program studi sebagai tabel rujukan agar filter, statistik, dan terjemahan ID/EN konsisten
create table public.study_programs (
  code       text primary key,
  name_id    text not null,
  name_en    text not null,
  sort_order smallint not null default 0
);

alter table public.study_programs enable row level security;

create policy "Study programs are readable"
  on public.study_programs for select
  to anon, authenticated
  using (true);

create policy "Admins manage study programs"
  on public.study_programs for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

alter table public.documents
  add constraint documents_study_program_fk
  foreign key (study_program) references public.study_programs(code)
  on update cascade on delete restrict;

-- 3) View ulasan + nama tampilan penulis.
--    Sengaja TIDAK menggunakan security_invoker = true karena tabel profiles hanya terbuka
--    untuk pemilik/admin. View ini hanya mengekspos nama tampilan (bukan email/role)
--    untuk dokumen berstatus 'published'.
create view public.document_reviews as
select r.id,
       r.document_id,
       r.user_id,
       r.rating,
       r.comment,
       r.created_at,
       r.updated_at,
       coalesce(nullif(p.full_name, ''), 'Pengguna') as reviewer_name
from public.reviews r
join public.profiles p on p.id = r.user_id
where exists (
  select 1
  from public.documents d
  where d.id = r.document_id
    and d.status = 'published'
);

revoke all on public.document_reviews from anon;
grant select on public.document_reviews to authenticated;

-- 4) Ringkasan rata-rata rating per dokumen
create view public.document_rating_summary
with (security_invoker = true) as
select document_id,
       round(avg(rating)::numeric, 1) as avg_rating,
       count(*)::int as review_count
from public.reviews
group by document_id;

revoke all on public.document_rating_summary from anon;
grant select on public.document_rating_summary to authenticated;

-- 5) Statistik dashboard (jumlah dokumen terbit per kategori dan program studi)
create view public.document_stats
with (security_invoker = true) as
select category,
       study_program,
       count(*)::int as total
from public.documents
where status = 'published'
group by category, study_program;

revoke all on public.document_stats from anon;
grant select on public.document_stats to authenticated;

-- 6) Riwayat akses: satu baris per (pengguna, dokumen) dengan waktu akses terbaru;
--    pengguna dapat memperbarui dan menghapus riwayat miliknya sendiri.
alter table public.access_history
  add constraint access_history_user_document_key unique (user_id, document_id);

create policy "Users update their own access history"
  on public.access_history for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users delete their own access history"
  on public.access_history for delete
  to authenticated
  using (auth.uid() = user_id);

create or replace function public.record_document_access(p_document_id uuid)
returns void
language sql
security invoker
set search_path = public
as $$
  insert into public.access_history (user_id, document_id, accessed_at)
  values (auth.uid(), p_document_id, timezone('utc', now()))
  on conflict (user_id, document_id)
  do update set accessed_at = excluded.accessed_at;
$$;

revoke all on function public.record_document_access(uuid) from public, anon;
grant execute on function public.record_document_access(uuid) to authenticated;
