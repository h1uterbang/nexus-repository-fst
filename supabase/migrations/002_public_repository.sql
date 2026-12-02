create policy "Guests browse published documents" on public.documents for select to anon using (status='published');
create policy "Members submit drafts" on public.documents for insert to authenticated with check (uploaded_by=auth.uid() and status='draft' and split_part(pdf_path,'/',1)=auth.uid()::text);
create policy "Members upload own files" on storage.objects for insert to authenticated with check (bucket_id='pdf-documents' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "Guests preview published files" on storage.objects for select to anon using (bucket_id='pdf-documents' and exists(select 1 from public.documents d where d.pdf_path=storage.objects.name and d.status='published'));
