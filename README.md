# Nexus Repository FST

Nexus Repository FST adalah aplikasi web repositori digital untuk Fakultas Sains dan Teknologi. Aplikasi ini menyediakan pengelolaan dokumen akademik, pencarian terstruktur, akses PDF, serta fitur komunitas dalam satu platform.

## Teknologi

- **Frontend:** Framework web modern (akan dipilih saat implementasi fitur)
- **Backend:** Supabase
- **Database:** PostgreSQL
- **Autentikasi:** Supabase Auth
- **Storage:** Supabase Storage
- **Bahasa UI:** Indonesia dan Inggris

## Fitur Utama

- Login dan registrasi pengguna
- Peran Admin dan Pengguna
- Upload dan CRUD dokumen PDF
- Kategori Jurnal, Skripsi, Penelitian, Artikel, dan Laporan
- Pencarian berdasarkan judul, penulis, tahun, dan kata kunci
- Filter kategori dan program studi FST
- Preview PDF langsung di browser
- Dashboard statistik per kategori dan program studi
- Download PDF
- Bookmark dokumen favorit
- Rating dan komentar
- Pagination
- Riwayat dokumen yang pernah diakses
- Language switcher Indonesia/Inggris

## Struktur Folder

```text
.
├── src/                         # Kode aplikasi
│   ├── assets/
│   ├── components/
│   ├── features/
│   ├── lib/
│   ├── pages/
│   ├── styles/
│   └── types/
├── supabase/
│   └── migrations/              # Migrasi database dan RLS
├── docs/                        # Modul tutorial, dokumentasi .doc/.pdf
├── .env.example
├── .gitignore
└── README.md
```

## Setup Lokal

1. Instal Git dan Node.js versi LTS jika frontend akan dijalankan dari workspace ini.
2. Kloning repository:

   ```bash
   git clone https://github.com/h1uterbang/nexus-repository-fst.git
   cd nexus-repository-fst
   ```

3. Buat project Supabase dan ambil **Project URL** serta **anon/public key** dari
   **Project Settings > API**.
4. Salin environment example ke `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

5. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` pada `.env.local`.
   - **Mode Uji UI Lokal (tanpa server Supabase aktif):** set `NEXT_PUBLIC_MOCK_UI=true` di `.env.local`, lalu jalankan ulang `npm run dev` agar Next.js memuat variabel baru. Untuk kembali ke Supabase asli, ubah menjadi `NEXT_PUBLIC_MOCK_UI=false`.
6. Jalankan migrasi awal menggunakan Supabase CLI:

   ```bash
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   supabase db push
   ```

7. Jangan pernah menyimpan `service_role key` pada frontend atau `.env` yang
   dapat masuk ke Git. Gunakan hanya anon key pada aplikasi browser.

## Skema Awal

Migrasi `supabase/migrations/001_initial_schema.sql` membuat:

- `profiles` untuk role `admin` atau `user`
- `documents` untuk metadata dokumen
- `bookmarks`
- `reviews`
- `access_history`
- Row Level Security untuk akses berbasis autentikasi dan role
- Bucket private `pdf-documents`
- Policy Storage untuk upload, baca, update, dan hapus PDF

Dokumen PDF disimpan menggunakan signed URL agar bucket tetap private.
Jangan mengaktifkan `public` pada bucket `pdf-documents`.

## Alur Git Tim

Gunakan satu basis kerja yang stabil dan branch fitur terpisah:

- `main`: rilis stabil
- `dev`: integrasi pengembangan
- `team/Hafizh`, `team/Ridwan`, `team/Raldeno`: branch masing-masing anggota

> Nama branch `dev/Hafizh`, `dev/Ridwan`, dan `dev/Raldeno` tidak dapat
> digunakan bersamaan dengan branch `dev` pada Git standar. Ketiga nama tersebut
> membentuk namespace yang sama dengan `dev`, sehingga Git akan menolak
> pembuatan branch tersebut jika ref `dev` sudah ada.

Jangan melakukan commit langsung ke `main`. Kerjakan perubahan pada branch
anggota, lalu buka Pull Request ke `dev`, dan lakukan rilis `dev` ke `main`
setelah pengujian selesai.

### Perintah Git Awal

**Branch saat ini pada setup awal adalah branch kerja Copilot. Untuk membuat
branch atau commit awal secara normal, jalankan perintah berikut dari clone
lokal bersih:**

```bash
# Pastikan clone baru memiliki identitas Git yang benar
git switch main
git pull origin main

# Commit awal
git add .
git commit -m "chore: initialize Nexus Repository FST project structure"

# Buat dan publikasikan branch dev
git switch -c dev
git push -u origin dev

# Buat branch kerja masing-masing anggota
git switch -c team/Hafizh
git push -u origin team/Hafizh

git switch dev
git switch -c team/Ridwan
git push -u origin team/Ridwan

git switch dev
git switch -c team/Raldeno
git push -u origin team/Raldeno

# Kembali ke branch integrasi
git switch dev
```

Perintah di atas sengaja tidak dieksekusi pada setup ini. Tidak ada commit,
push, atau perubahan remote yang dilakukan.
