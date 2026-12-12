-- Nexus Repository FST: data awal program studi Fakultas Sains dan Teknologi
-- Sesuaikan kode dan nama program studi di bawah ini dengan daftar resmi FST kampus.

insert into public.study_programs (code, name_id, name_en, sort_order) values
  ('TI',  'Teknik Informatika',  'Informatics Engineering', 1),
  ('SI',  'Sistem Informasi',    'Information Systems',     2),
  ('MTK', 'Matematika',          'Mathematics',             3),
  ('BIO', 'Biologi',             'Biology',                 4),
  ('FIS', 'Fisika',              'Physics',                 5),
  ('KIM', 'Kimia',               'Chemistry',               6),
  ('TP',  'Teknik Pertambangan', 'Mining Engineering',      7)
on conflict (code) do update
set name_id    = excluded.name_id,
    name_en    = excluded.name_en,
    sort_order = excluded.sort_order;
