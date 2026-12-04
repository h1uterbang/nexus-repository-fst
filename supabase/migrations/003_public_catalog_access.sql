-- Nexus Repository FST: 003_public_catalog_access.sql
-- Membuka akses baca publik (anon) untuk katalog, statistik, dan ringkasan ulasan dokumen terbit,
-- sementara file PDF privat, bookmark, riwayat akses, penulisan ulasan, dan admin tetap wajib login.

-- 1) Dokumen berstatus 'published' dapat dibaca oleh anon
create policy "Published documents are viewable by anon"
  on public.documents for select
  to anon
  using (status = 'published');

-- 2) Ulasan pada dokumen berstatus 'published' dapat dibaca oleh anon
--    (diperlukan juga karena view document_rating_summary memakai security_invoker = true)
create policy "Published document reviews are viewable by anon"
  on public.reviews for select
  to anon
  using (
    exists (
      select 1
      from public.documents d
      where d.id = reviews.document_id
        and d.status = 'published'
    )
  );

-- 3) Izinkan anon membaca view publik (hanya nama tampilan/agregat, tanpa data pribadi)
grant select on public.document_reviews to anon;
grant select on public.document_rating_summary to anon;
grant select on public.document_stats to anon;
