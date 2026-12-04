# ALUR PROGRAM: Nexus Repository FST

Dokumen acuan koding dan bahan penyusunan modul tutorial untuk proyek akhir **Pemrograman Berbasis Platform** (Digital Repository Fakultas Sains dan Teknologi).

| | |
|---|---|
| **Tim** | Hafizh, Ridwan, Raldeno |
| **Stack** | Next.js (App Router + TypeScript) + Supabase (Auth, PostgreSQL + RLS, Storage) |
| **Repo** | `h1uterbang/nexus-repository-fst` |
| **Dokumen terkait** | [UI_UX_GUIDELINES.md](./UI_UX_GUIDELINES.md), `supabase/migrations/`, `supabase/seed.sql`, `README.md` |
| **Versi** | 1.1.0 |

---

## Daftar Isi

0. [Cara Memakai Dokumen Ini](#0-cara-memakai-dokumen-ini)
1. [Pemetaan Spesifikasi UAS ke Fitur](#1-pemetaan-spesifikasi-uas-ke-fitur)
2. [Temuan pada Skema Saat Ini dan Keputusan Tim](#2-temuan-pada-skema-saat-ini-dan-keputusan-tim)
3. [Arsitektur Sistem & Hak Akses (Server vs Client Component)](#3-arsitektur-sistem--hak-akses-server-vs-client-component)
4. [Struktur Folder & Peta Halaman](#4-struktur-folder--peta-halaman)
5. [Alur Autentikasi & Hak Akses](#5-alur-autentikasi--hak-akses)
6. [Alur Pengelolaan Dokumen PDF](#6-alur-pengelolaan-dokumen-pdf)
7. [Alur Pencarian, Pengelompokan & Pagination](#7-alur-pencarian-pengelompokan--pagination)
8. [Alur Fitur Tambahan (Bonus)](#8-alur-fitur-tambahan-bonus)
9. [Alur Language Switcher (ID/EN)](#9-alur-language-switcher-iden)
10. [Peta Edge Case](#10-peta-edge-case)
11. [Urutan Pengerjaan & Pembagian Tim](#11-urutan-pengerjaan--pembagian-tim)
12. [Pemetaan ke Modul Tutorial (.doc/.pdf)](#12-pemetaan-ke-modul-tutorial-docpdf)
13. [Skenario Pengujian Manual](#13-skenario-pengujian-manual)
- [Lampiran A: ERD](#lampiran-a-erd)
- [Lampiran B: Perubahan SQL](#lampiran-b-perubahan-sql)
- [Lampiran C: Cuplikan Kode Pendukung](#lampiran-c-cuplikan-kode-pendukung)

---

## 0. Cara Memakai Dokumen Ini

- Bagian bertanda **[ADA]** sudah tersedia di repo (migrasi SQL, seed, struktur folder, konfigurasi dasar). Bagian bertanda **[RANCANGAN]** adalah acuan implementasi fitur yang disepakati tim.
- Dokumen ini disusun dari spesifikasi UAS, `README.md`, `supabase/migrations/001_initial_schema.sql`, `supabase/migrations/002_improvements.sql`, dan arsitektur **Next.js App Router + TypeScript**.
- Temuan pada Bagian 2 telah diverifikasi pada Postgres lokal dan perlu diuji ulang di project Supabase setelah `supabase db push` pertama berhasil.
- **Prinsip utama arsitektur:** aturan akses ditegakkan oleh database (Row Level Security dan policy Storage). Frontend (baik Server Component maupun Client Component) hanya mencerminkan aturan tersebut (menyembunyikan tombol, mengarahkan halaman). Jangan pernah mengandalkan UI untuk keamanan.

---

## 1. Pemetaan Spesifikasi UAS ke Fitur

### Fitur Utama (wajib)

| Butir UAS | Fitur | Modul frontend | Data di backend | PJ (usulan) |
|---|---|---|---|---|
| 4.a.a | Login & Register | `features/auth` | Supabase Auth, `profiles` | Hafizh |
| 4.a.b | Upload PDF, simpan di server | `features/documents` | Storage `pdf-documents`, `documents.pdf_path` | Ridwan |
| 4.a.c | CRUD dokumen | `features/documents` | `documents` | Ridwan |
| 4.a.d | Cari: judul, penulis, tahun, kata kunci | `features/catalog` | `documents.search_vector`, `year` | Raldeno |
| 4.a.e | Kelompok kategori (Jurnal, Skripsi, Penelitian, Artikel, Laporan) | `features/catalog` | enum `document_category` | Raldeno |
| 4.a.f | Kelompok program studi | `features/catalog` | `study_programs`, `documents.study_program` | Raldeno |
| 4.a.g | Preview PDF di browser | `features/documents` | signed URL | Ridwan |
| 4.a.h | Hak akses Admin dan Pengguna | `features/auth` | `profiles.role`, RLS | Hafizh |
| 4.a.i | Language Switcher ID/EN | `lib/i18n`, `components/layout` | berkas terjemahan (`id.json`, `en.json`) | Hafizh |

### Fitur Tambahan (bonus nilai)

| Butir UAS | Fitur | Modul | Data | PJ (usulan) |
|---|---|---|---|---|
| 4.b.a | Dashboard statistik kategori & prodi | `features/dashboard` | view `document_stats` | Hafizh |
| 4.b.b | Download PDF | `features/documents` | signed URL `download` | Ridwan |
| 4.b.c | Bookmark | `features/bookmarks` | `bookmarks` | Raldeno |
| 4.b.d | Rating / komentar | `features/reviews` | `reviews`, view `document_reviews` | Raldeno |
| 4.b.e | Pagination | `features/catalog` | `range()` + `count` | Raldeno |
| 4.b.f | Riwayat akses | `features/history` | `access_history`, RPC `record_document_access` | Raldeno |

### Keluaran yang dikumpulkan

| Keluaran | Bobot | Isi |
|---|---|---|
| Folder proyek lengkap | 50% | Kode sumber Next.js, `supabase/migrations` + `seed.sql`, `.env.example`, README cara menjalankan |
| Modul tutorial `.doc` + `.pdf` | 50% | Dengan daftar isi, dari perancangan database sampai aplikasi berjalan (Bagian 12) |

---

## 2. Temuan pada Skema Saat Ini dan Keputusan Tim

Skema di `001_initial_schema.sql` **[ADA]** sudah mengaktifkan RLS di semua tabel, trigger pembuat profil otomatis, perlindungan eskalasi role, dan bucket privat `pdf-documents`. Perbaikan penting sudah dirangkum ke dalam pembaruan `001_initial_schema.sql` dan `002_improvements.sql`.

### 2.1 Temuan dan Perbaikan

| # | Tingkat | Temuan | Dampak | Perbaikan | Status |
|---|---------|--------|--------|-----------|--------|
| T1 | **Blocker** | Index `documents_search_idx` memakai `array_to_string`, yang bukan fungsi `IMMUTABLE` | `supabase db push` gagal (`functions in index expression must be marked IMMUTABLE`) | Tambah `public.immutable_array_to_string`, kolom generated `search_vector` (`tsvector`), dan index GIN (`documents_search_idx`) di `001_initial_schema.sql` | Diperbaiki |
| T2 | Tinggi | Trigger `protect_profile_role` memblokir perubahan role jika `auth.uid()` kosong | Admin pertama tidak bisa dibuat lewat SQL Editor | Izinkan saat `auth.uid() is null` di `002_improvements.sql` bagian 1 | Diperbaiki |
| T3 | Tinggi | `profiles` hanya terbaca pemilik/admin | Komentar tidak bisa menampilkan nama penulis | View `document_reviews` di `002_improvements.sql` bagian 3 | Diperbaiki |
| T4 | Sedang | `documents.study_program` berupa teks bebas | Salah ketik membuat filter/statistik pecah; nama prodi sulit diterjemahkan | Tabel `study_programs` + foreign key di `002_improvements.sql` bagian 2 | Diperbaiki |
| T5 | Sedang | `access_history` menambah baris setiap kali dibuka, tanpa policy delete | Riwayat duplikat; pengguna tidak bisa menghapus riwayat | Unique `(user_id, document_id)` + RPC `record_document_access` + policy update/delete di `002_improvements.sql` bagian 6 | Diperbaiki |
| T6 | Sedang | Tidak ada agregat untuk dashboard dan rata-rata rating | Frontend harus menarik semua baris lalu menghitung sendiri | View `document_stats` dan `document_rating_summary` di `002_improvements.sql` bagian 4–5 | Diperbaiki |
| T7 | Keputusan | Policy insert dokumen sebelumnya bernama "Authenticated users can create documents" padahal isinya `with check (public.is_admin())` | Nama policy menyesatkan | Selaraskan dengan D1=A (`Admins can create documents` di `001_initial_schema.sql`) | Diperbaiki |
| T8 | Keputusan | Semua policy `select` memakai `to authenticated` | Pengunjung belum login mendapat 0 baris | Lihat keputusan D2=A | Disepakati |
| T9 | Kecil | `.env.example` memakai `SUPABASE_URL` tanpa prefix framework | Variabel `undefined` di browser pada Next.js | Gunakan `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Diperbaiki |

### 2.2 Keputusan yang disepakati tim

**D1. Siapa yang boleh mengunggah dokumen?**

| Opsi | Cara kerja | Plus | Minus |
|------|-----------|------|-------|
| **A. Hanya admin** (aktif saat ini) | Admin mengunggah dan menerbitkan dokumen | Sederhana, selaras dengan RLS saat ini, mudah diuji | Pengguna biasa hanya membaca |
| **B. Pengguna unggah sebagai draf, admin menerbitkan** | `status='draft'` otomatis; admin mengubah ke `published` | Lebih realistis jika mahasiswa/dosen mengunggah mandiri | Perlu ubah 2 policy (documents insert & storage insert) + halaman moderasi |

**Keputusan awal:** **A** untuk memenuhi seluruh butir UAS dengan risiko terendah; service dirancang modular sehingga B dapat ditambahkan lewat perubahan policy jika diperlukan.

**D2. Apakah katalog boleh dilihat tanpa login?**

| Opsi | Cara kerja | Catatan |
|------|-----------|---------|
| A. Wajib login | Semua halaman data butuh sesi | Dokumen dan metadata sepenuhnya tertutup |
| **B. Metadata publik, PDF & aksi lanjutan wajib login** (aktif saat ini) | Migrasi `003_public_catalog_access.sql` membuka `select` untuk `anon` pada `documents` (`published`), `study_programs`, `document_stats`, `document_rating_summary`, dan `document_reviews` | Pengunjung bebas menjelajah & mencari seperti Semantic Scholar; preview penuh/unduh PDF, bookmark, kirim ulasan, riwayat akses, dan admin tetap wajib login |

**Keputusan aktif:** **B** (diimplementasikan di `003_public_catalog_access.sql`).

**D3. Stack Frontend.**
- **Framework:** **Next.js (App Router + TypeScript)**
- **Klien backend:** `@supabase/supabase-js` (anon key saja di klien; `service_role` dilarang keras di kode browser)
- **i18n:** `i18next` + `react-i18next`
- **Validasi form:** `zod`
- **Ikon vektor:** `lucide-react`
- **Pratinjau PDF:** `<iframe>` / `<object>` ke signed URL + fallback tombol buka tab baru / unduh untuk mobile
- **Gaya:** CSS biasa menggunakan sistem token 3 lapis (`src/styles/tokens.css` & `src/styles/base.css`) dari [UI_UX_GUIDELINES.md](./UI_UX_GUIDELINES.md)

### 2.3 Verifikasi migrasi & bootstrap admin pertama

Setelah `001_initial_schema.sql` dan `002_improvements.sql` didorong (`supabase db push`) dan `supabase/seed.sql` dijalankan:

```bash
supabase gen types typescript --project-id YOUR_PROJECT_REF > src/types/database.ts
```

Buat admin pertama melalui **SQL Editor** Supabase setelah akun mendaftar dari aplikasi:

```sql
update public.profiles
set role = 'admin'
where id = '<UUID pengguna dari Authentication > Users>';
```

---

## 3. Arsitektur Sistem & Hak Akses (Server vs Client Component)

### 3.1 Gambaran arsitektur

```mermaid
flowchart LR
    subgraph NextJS["Next.js App Router (TypeScript)"]
        SC["Server Components: app/layout.tsx & route shell"]
        CC["Client Components ('use client'): Pages, features/*, AuthProvider, i18n"]
        LIB["lib/supabase/client.ts (NEXT_PUBLIC_* anon key)"]
        SC --> CC --> LIB
    end

    subgraph Supabase["Supabase"]
        AUTH["Auth: akun dan sesi JWT"]
        API["PostgREST API dan RPC"]
        DB[("PostgreSQL dengan RLS")]
        STO[("Storage: bucket privat pdf-documents")]
        API --> DB
    end

    LIB -- "signUp, signIn" --> AUTH
    LIB -- "query, insert, rpc (membawa JWT)" --> API
    LIB -- "upload, signed URL" --> STO
    AUTH -. "trigger on_auth_user_created" .-> DB
    STO -. "policy memeriksa tabel documents" .-> DB
```

### 3.2 Pembagian Server vs Client Component (`'use client'`)

Pada Next.js App Router, semua file di `src/app/` secara bawaan adalah **Server Component**, sedangkan komponen yang memakai state React, event handler, browser storage, atau sesi klien Supabase harus ditandai `'use client'`. Pembagian praktis untuk proyek ini:

| Lapisan | Jenis Komponen | Tanggung Jawab | Catatan Keamanan RLS |
|---|---|---|---|
| `src/app/layout.tsx`, route `page.tsx` | Server Component (tipis) | Mendefinisikan metadata halaman, membaca `params`/`searchParams`, merender pembungkus fitur | Tidak memegang `service_role` key; tidak membocorkan data privat ke HTML publik |
| `src/components/layout/*`, `AuthProvider`, `RequireAuth`, `RequireAdmin` | Client Component (`'use client'`) | Menjaga sesi JWT Supabase (`getSession` & `onAuthStateChange`), navigasi (`next/link`, `next/navigation`), i18n (`react-i18next`), state UI | Guard hanya mengatur UX/redirect; RLS di PostgreSQL tetap menolak akses tidak sah |
| `src/features/*` & `src/lib/supabase/client.ts` | Client Module / `'use client'` | Memanggil Supabase dengan `NEXT_PUBLIC_SUPABASE_ANON_KEY` dan JWT pengguna aktif (`select`, `insert`, `rpc`, `storage`) | Setiap request membawa JWT pengguna sehingga `auth.uid()` dan `public.is_admin()` dievaluasi langsung oleh PostgreSQL & Storage |
| `src/components/ui/*` | Presentational Component | Komponen UI murni (`Button`, `Input`, `Badge`, `Card`, `Skeleton`, dll.) | Tidak mengenal Supabase maupun `useAuth` |

> **Aturan keamanan mutlak:**
> 1. Hanya gunakan `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` di klien.
> 2. **Jangan pernah** menaruh `SUPABASE_SERVICE_ROLE_KEY` di kode frontend, variabel `NEXT_PUBLIC_*`, atau file yang masuk ke Git.
> 3. File PDF di bucket privat `pdf-documents` hanya diakses melalui **signed URL** sementara setelah Storage policy memverifikasi `auth.uid()` dan status dokumen.

### 3.3 Peran dan hak akses (D1=A, D2=B)

| Kemampuan | Belum login | Pengguna | Admin |
|-----------|:-----------:|:--------:|:-----:|
| Melihat beranda (`/`), `/login`, `/register` | Ya | Ya | Ya |
| Melihat katalog, statistik (`/dashboard`), & metadata detail dokumen terbit | Ya | Ya | Ya |
| Melihat dokumen berstatus draf/arsip | Tidak | Tidak | Ya |
| Preview penuh dan unduh PDF | Tidak (arahkan ke login) | Ya | Ya |
| Bookmark (milik sendiri) | Tidak (arahkan ke login) | Ya | Ya |
| Mengirim rating/komentar | Tidak (arahkan ke login) | Ya | Ya |
| Mengedit/menghapus ulasan | Tidak | Milik sendiri | Semua (moderasi) |
| Riwayat akses (`/history`) | Tidak | Milik sendiri | Milik sendiri |
| Upload, ubah, hapus dokumen (`/admin/*`) | Tidak | Tidak | Ya |
| Mengubah role pengguna (`/admin/users`) | Tidak | Tidak | Ya |

---

## 4. Struktur Folder & Peta Halaman

### 4.1 Struktur folder Next.js App Router

```text
.
├── src/
│   ├── app/                              # Next.js App Router (route & layout)
│   │   ├── layout.tsx                    # Root layout (Server Component) + Providers
│   │   ├── not-found.tsx                 # Halaman 404
│   │   ├── page.tsx                      # Beranda (/)
│   │   ├── login/page.tsx                # Masuk (/login)
│   │   ├── register/page.tsx             # Daftar (/register)
│   │   ├── documents/
│   │   │   ├── page.tsx                  # Katalog (/documents)
│   │   │   └── [id]/page.tsx             # Detail + preview + ulasan (/documents/[id])
│   │   ├── bookmarks/page.tsx            # Favorit saya (/bookmarks)
│   │   ├── history/page.tsx              # Riwayat akses saya (/history)
│   │   ├── dashboard/page.tsx            # Statistik (/dashboard)
│   │   └── admin/
│   │       ├── documents/
│   │       │   ├── page.tsx              # Kelola dokumen (/admin/documents)
│   │       │   ├── new/page.tsx          # Tambah dokumen (/admin/documents/new)
│   │       │   └── [id]/edit/page.tsx    # Ubah dokumen (/admin/documents/[id]/edit)
│   │       └── users/page.tsx            # Kelola role (/admin/users)
│   ├── assets/                           # Logo, ilustrasi SVG
│   ├── styles/
│   │   ├── tokens.css                    # Token 3 lapis + dark mode (UI_UX_GUIDELINES.md)
│   │   └── base.css                      # Reset, tipografi, focus ring, reduced-motion
│   ├── types/
│   │   ├── database.ts                   # Tipe skema Supabase (hasil gen types / manual sinkron)
│   │   └── index.ts                      # Alias tipe domain: Document, Category, Role, StudyProgram
│   ├── lib/
│   │   ├── supabase/
│   │   │   └── client.ts                 # SATU-SATUNYA tempat createClient di browser
│   │   ├── constants.ts                  # CATEGORIES, PAGE_SIZE, MAX_PDF_SIZE, STORAGE_KEYS
│   │   ├── format.ts                     # Format tanggal/angka (Intl) & helper pencarian
│   │   └── i18n/
│   │       ├── index.ts                  # Inisialisasi i18next
│   │       └── locales/
│   │           ├── id.json
│   │           └── en.json
│   ├── components/
│   │   ├── ui/                           # Button, IconButton, Input, Select, Badge, Card,
│   │   │                                 # Skeleton, EmptyState, ErrorState, Pagination,
│   │   │                                 # ConfirmDialog, Toast
│   │   └── layout/                       # Providers, AppShell, Navbar, Footer,
│   │                                     # LanguageSwitcher, SkipLink
│   └── features/                         # Satu folder = satu fitur (logika + komponen khusus)
│       ├── auth/                         # AuthProvider, useAuth, authService, RequireAuth,
│       │                                 # RequireAdmin, LoginForm, RegisterForm
│       ├── documents/                    # documentService, storageService, documentSchema (zod),
│       │                                 # DocumentForm, PdfViewer, DocumentDetail
│       ├── catalog/                      # catalogService, useCatalogParams, SearchBar, FilterBar,
│       │                                 # DocumentCard, DocumentList
│       ├── bookmarks/                    # bookmarkService, BookmarkButton
│       ├── reviews/                      # reviewService, RatingInput, ReviewList, ReviewForm
│       ├── history/                      # historyService, HistoryList
│       └── dashboard/                    # statsService, StatsCharts
├── scripts/
│   ├── check-i18n.mjs                    # Memastikan kunci id.json dan en.json sama
│   └── check-tokens.mjs                  # Memastikan tidak ada var(--...) yang tidak terdefinisi
├── supabase/
│   ├── migrations/
│   │   ├── 001_initial_schema.sql
│   │   └── 002_improvements.sql
│   └── seed.sql                          # Data awal study_programs FST
├── docs/
│   ├── ALUR_PROGRAM.md
│   └── UI_UX_GUIDELINES.md
├── .env.example
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

### 4.2 Aturan dependensi (menjaga kode tetap bersih)

```text
app/*  →  features/*  →  lib/*  →  (Supabase)
  ↓           ↓
components/ui  (tidak boleh tahu Supabase atau Auth)
```

1. **Hanya `features/*/…Service.ts` dan `lib/supabase/client.ts` yang boleh memanggil Supabase.** Komponen dan halaman memanggil service.
2. `components/ui` adalah komponen presentasional: menerima props, tidak mengambil data, tidak memakai `useAuth`.
3. Halaman di `src/app/` dijaga tipis: membaca route params jika perlu, lalu merender komponen fitur/guard.
4. Teks yang terlihat pengguna **tidak** ditulis langsung di komponen; selalu lewat kunci terjemahan (`t('catalog.empty.title')`).
5. Nilai warna, spasi, dan radius hanya dari token CSS ([UI_UX_GUIDELINES.md](./UI_UX_GUIDELINES.md)).

### 4.3 Peta halaman (URL netral bahasa)

URL memakai slug bahasa Inggris dan **tidak berubah ketika bahasa UI diganti**.

| Path | Halaman | Akses |
|------|---------|-------|
| `/` | Beranda | Semua |
| `/login`, `/register` | Masuk, Daftar | Belum login (jika sudah login, alihkan ke `/documents`) |
| `/documents` | Katalog: pencarian, filter, pagination | Login |
| `/documents/[id]` | Detail + preview + ulasan | Login |
| `/bookmarks` | Favorit saya | Login |
| `/history` | Riwayat akses saya | Login |
| `/dashboard` | Statistik | Login |
| `/admin/documents` | Kelola dokumen (termasuk draf) | Admin |
| `/admin/documents/new` | Tambah dokumen | Admin |
| `/admin/documents/[id]/edit` | Ubah dokumen | Admin |
| `/admin/users` | Kelola role | Admin |
| `not-found.tsx` | Tidak ditemukan | Semua |

Parameter katalog ada di query string: `/documents?q=sentimen&category=Jurnal&program=TI&year=2024&page=2`.

---

## 5. Alur Autentikasi & Hak Akses

### 5.1 Register, Login, dan pemulihan sesi

```mermaid
sequenceDiagram
    actor U as Pengguna
    participant FE as Next.js Client
    participant AU as Supabase Auth
    participant DB as PostgreSQL

    Note over U,DB: Register
    U->>FE: Isi nama, email, password
    FE->>FE: Validasi (zod): format email, password min 8, nama wajib
    FE->>AU: signUp(email, password, data: full_name)
    AU->>DB: insert auth.users
    DB->>DB: trigger on_auth_user_created membuat profiles (role user)
    AU-->>FE: user (dan sesi jika konfirmasi email nonaktif)
    alt Konfirmasi email aktif
        FE-->>U: Tampilkan "Periksa email Anda"
    else Konfirmasi email nonaktif
        FE-->>U: Alihkan ke /documents
    end

    Note over U,DB: Login
    U->>FE: Isi email dan password
    FE->>AU: signInWithPassword
    AU-->>FE: sesi (JWT access dan refresh token)
    FE->>DB: select role from profiles where id = auth.uid()
    DB-->>FE: role
    FE-->>U: Alihkan ke tujuan semula (parameter next) atau /documents

    Note over U,DB: Buka ulang aplikasi
    FE->>AU: getSession dan onAuthStateChange
    AU-->>FE: sesi tersimpan atau kosong
    FE->>DB: ambil profil jika ada sesi
```

### 5.2 Penjaga halaman (route guard)

```mermaid
flowchart TD
    A["Pengguna membuka URL"] --> B{"Auth sedang memuat sesi?"}
    B -- "Ya" --> C["Tampilkan skeleton halaman (jangan redirect dulu)"]
    B -- "Tidak" --> D{"Route perlu login?"}
    D -- "Tidak" --> OK["Tampilkan halaman"]
    D -- "Ya" --> E{"Ada sesi?"}
    E -- "Tidak" --> F["Alihkan ke /login?next=URL asal"]
    E -- "Ya" --> G{"Route khusus admin?"}
    G -- "Tidak" --> OK
    G -- "Ya" --> H{"profiles.role = admin?"}
    H -- "Ya" --> OK
    H -- "Tidak" --> I["Tampilkan halaman 'Tidak berwenang' (403), bukan halaman kosong"]
```

### 5.3 Aturan dan catatan teknis

- **`AuthProvider`** (`'use client'`) menyimpan `session`, `user`, `profile` (`id`, `full_name`, `role`), dan `loading`. Gunakan `onAuthStateChange` agar sesi dari tab lain atau token refresh otomatis tersinkron.
- **Jangan redirect sebelum `loading` selesai**, agar pengguna yang sudah login tidak terlempar ke `/login` sesaat saat reload.
- **Role dibaca dari tabel `profiles`**, bukan dari `localStorage` atau parameter URL.
- **Validasi form:** email valid, password minimal 8 karakter (samakan dengan pengaturan *Minimum password length* di dashboard Supabase), nama lengkap wajib.
- **Pesan gagal login** tidak membedakan email/password yang salah ("Email atau password salah").
- **Mapping error:** ubah error Supabase menjadi kode (`auth.invalidCredentials`, `auth.emailTaken`, `auth.weakPassword`, `network`) dan tampilkan lewat `i18n`.
- **Logout:** `signOut()`, bersihkan state profil, alihkan ke `/`.
- **Kelola role (admin):** `/admin/users` memperbarui `profiles.role`; cegah admin menurunkan dirinya sendiri jika ia admin terakhir.

---

## 6. Alur Pengelolaan Dokumen PDF

### 6.1 Upload dokumen baru (Admin)

```mermaid
sequenceDiagram
    actor A as Admin
    participant FE as Next.js Client
    participant ST as Supabase Storage
    participant DB as PostgreSQL

    A->>FE: Pilih berkas PDF dan isi metadata
    FE->>FE: Validasi berkas (ekstensi .pdf, MIME, tanda %PDF-, ukuran maks 20 MB)
    FE->>FE: Validasi metadata (zod): judul, penulis, tahun, kategori, prodi
    alt Tidak valid
        FE-->>A: Pesan error di bawah field terkait (tanpa unggah)
    else Valid
        FE->>FE: id = crypto.randomUUID() dan path = id.pdf
        FE->>ST: upload(path, file, contentType application/pdf)
        alt Unggah gagal
            ST-->>FE: error
            FE-->>A: Pesan error dengan tombol Coba lagi
        else Unggah berhasil
            FE->>DB: insert documents (id, metadata, pdf_path = path, status, uploaded_by)
            alt Insert gagal
                DB-->>FE: error (RLS, constraint)
                FE->>ST: remove(path) sebagai pembersihan
                FE-->>A: Pesan error
            else Insert berhasil
                DB-->>FE: dokumen tersimpan
                FE-->>A: Toast sukses, alihkan ke /admin/documents
            end
        end
    end
```

**Validasi berkas & metadata:**
- Ekstensi `.pdf`, MIME `application/pdf`, 5 byte pertama `%PDF-`, ukuran `> 0` dan `<= 20 MB` (`MAX_PDF_SIZE = 20971520`).
- `title` (3–300 karakter), `authors` (min 1 nama), `year` (1900 sampai tahun berjalan + 1), `keywords` (0–10 kata, huruf kecil, tanpa duplikat), `abstract` (opsional, maks 5000 karakter), `category` (enum 5 nilai), `study_program` (FK ke `study_programs`), `status` (`draft`, `published`, `archived`).
- ID dibuat di klien sebelum upload agar `id` dokumen dan nama berkas konsisten (`{id}.pdf`).

### 6.2 Read, Update, Delete

| Operasi | Panggilan (service) | Siapa | Kontrol di database |
|---|---|---|---|
| **Read (daftar)** | `select` kolom ringkas, `eq status published`, `range()` | Pengguna, Admin | Policy select: terbit, milik sendiri, atau admin |
| **Read (detail)** | `select *` untuk satu `id` | Pengguna, Admin | Sama; draf/arsip tidak terbaca pengguna biasa |
| **Create** | Upload ke Storage → insert `documents` | Admin | Policy insert `is_admin()`; policy Storage insert |
| **Update metadata** | `update documents set ... where id` | Admin | Policy update; trigger mengisi `updated_at` |
| **Ganti file PDF** | Upload file baru → `update pdf_path` → hapus file lama | Admin | Policy Storage insert/delete |
| **Delete** | `delete from documents where id`, lalu `storage.remove([pdf_path])` | Admin | Policy delete; `on delete cascade` ikut menghapus bookmark, ulasan, riwayat |
| **Arsipkan** | `update status = 'archived'` | Admin | Sembunyi dari katalog tanpa kehilangan data |

### 6.3 Preview, download, dan pencatatan riwayat

```mermaid
sequenceDiagram
    actor U as Pengguna
    participant FE as Next.js Client
    participant DB as PostgreSQL
    participant ST as Supabase Storage

    U->>FE: Buka /documents/[id]
    par Muat data halaman
        FE->>DB: select dokumen by id
        FE->>DB: select document_rating_summary
        FE->>DB: select document_reviews
        FE->>DB: select bookmark milik sendiri
    end
    DB-->>FE: data (atau kosong jika tidak berhak / tidak ada)
    alt Dokumen tidak ditemukan
        FE-->>U: Tampilan "Dokumen tidak ditemukan"
    else Ditemukan
        FE->>ST: createSignedUrl(pdf_path, 3600)
        ST-->>FE: URL sementara
        FE-->>U: Tampilkan metadata dan iframe preview
        FE->>DB: rpc record_document_access(id) (fire and forget)
    end

    U->>FE: Klik Unduh
    FE->>ST: createSignedUrl(pdf_path, 60, download: nama-file.pdf)
    ST-->>FE: URL unduh
    FE-->>U: Browser memulai unduhan
```

Catatan teknis:
- Pencatatan riwayat tidak menghambat tampilan dokumen.
- Signed URL yang kedaluwarsa dimuat ulang otomatis jika `iframe` error atau tab kembali aktif (`visibilitychange`). Jangan simpan signed URL di `localStorage`.
- Sediakan fallback untuk browser seluler: teks "Pratinjau tidak tersedia di perangkat ini" dengan tombol **Buka di tab baru** dan **Unduh**.

---

## 7. Alur Pencarian, Pengelompokan & Pagination

Pencarian, filter kategori, filter prodi, dan pagination berada di `/documents` dengan **state di URL** (`useSearchParams` & `useRouter` dari `next/navigation`).

```mermaid
flowchart TD
    A["URL berubah: q, category, program, year, page"] --> B["Baca dan validasi parameter"]
    B --> C["Parameter tidak sah diabaikan"]
    C --> D["Susun query: status = published"]
    D --> E{"q tidak kosong setelah dibersihkan?"}
    E -- "Ya" --> F["textSearch search_vector dengan awalan"]
    E -- "Tidak" --> G["Lewati pencarian teks"]
    F --> H["Tambah filter category, program, year bila ada"]
    G --> H
    H --> I["order created_at desc, id asc; range(from, to); count exact"]
    I --> J{"Hasil"}
    J -- "Memuat" --> K["Skeleton sejumlah PAGE_SIZE"]
    J -- "Error" --> L["ErrorState dengan tombol Coba lagi"]
    J -- "0 baris dan filter aktif" --> M["Empty state 'Tidak ada hasil' dengan tombol Reset filter"]
    J -- "0 baris tanpa filter" --> N["Empty state 'Belum ada dokumen'"]
    J -- "Ada baris" --> O["Daftar kartu, jumlah hasil, Pagination"]
    O --> P{"page > total halaman?"}
    P -- "Ya" --> Q["Alihkan ke halaman terakhir"]
```

### 7.1 Aturan pencarian & pengelompokan
- Input `q` dibersihkan dengan `toPrefixTsQuery` (maks 100 karakter, huruf/angka saja, suffix `:*`, gabung `&`) dan dicari pada `search_vector` (`config: 'simple'`).
- Debounce 300 ms sebelum memperbarui URL; Enter langsung mencari. Gunakan `AbortController` / penanda versi request untuk mencegah race condition.
- Kategori (`Jurnal`, `Skripsi`, `Penelitian`, `Artikel`, `Laporan`) dan Program Studi (`study_programs`) digabungkan dengan logika `AND`.
- `PAGE_SIZE = 12`, urutan stabil `created_at desc, id asc`, dan ubah filter selalu kembali ke `page = 1`.

---

## 8. Alur Fitur Tambahan (Bonus)

### 8.1 Dashboard statistik (`/dashboard`)
1. Memanggil `select * from document_stats` (`category`, `study_program`, `total`).
2. Total per kategori dan per prodi dihitung di klien dari hasil agregat tersebut.
3. Menampilkan grafik batang + tabel alternatif yang aksesibel, serta total keseluruhan.
4. Label prodi menggunakan `name_id` / `name_en` sesuai bahasa aktif; label kategori lewat terjemahan.

### 8.2 Bookmark (`/bookmarks`)
- Optimistic UI toggle dengan `aria-pressed`; primary key `(user_id, document_id)` mencegah duplikat (error `23505` dianggap sukses).
- Daftar `/bookmarks` menyaring baris berelasi `null` (jika dokumen sudah diarsipkan/dihapus).

### 8.3 Rating dan komentar
- Satu ulasan per pengguna per dokumen (`unique(document_id, user_id)`), disimpan dengan `upsert`.
- Dibaca melalui view `document_reviews` (hanya menampilkan `reviewer_name`, tanpa membocorkan email/role) dan `document_rating_summary`.
- Komentar ditampilkan sebagai teks biasa (di-escape React secara bawaan, jangan pernah gunakan `dangerouslySetInnerHTML`).

### 8.4 Riwayat akses (`/history`)
- Dicatat lewat `rpc('record_document_access', { p_document_id })` saat detail dibuka.
- Satu baris per `(user_id, document_id)` dengan `accessed_at` terbaru.
- Pengguna dapat menghapus riwayat miliknya dengan dialog konfirmasi; beri label privasi "Hanya Anda yang dapat melihat riwayat ini".

---

## 9. Alur Language Switcher (ID/EN)

```mermaid
flowchart TD
    A["Aplikasi dimuat"] --> B{"Ada pilihan tersimpan (localStorage nexus.lang)?"}
    B -- "Ya" --> E["Pakai bahasa tersimpan"]
    B -- "Tidak" --> C{"Bahasa browser id atau en?"}
    C -- "Ya" --> E
    C -- "Tidak" --> D["Pakai bahasa default: id"]
    D --> E
    E --> F["i18n.changeLanguage(lang)"]
    F --> G["Set document.documentElement.lang, title, dan format Intl"]
    G --> H["Komponen dirender ulang lewat t(kunci)"]
    I["Pengguna menekan ID atau EN di header"] --> J["Simpan pilihan ke localStorage"]
    J --> F
```

- **Tanpa reload & tanpa ubah URL:** pergantian bahasa menjaga state form, filter, dan halaman aktif.
- **Tanpa bendera:** `LanguageSwitcher` menampilkan "ID | EN" dengan `aria-label` lengkap dan `aria-current` pada bahasa aktif.
- **Paritas kunci:** dijalankan via `npm run check:i18n` (`scripts/check-i18n.mjs`) sebelum merge.

---

## 10. Peta Edge Case

| Situasi | Perilaku yang diharapkan |
|---|---|
| Sesi berakhir saat mengisi form upload | Deteksi `401` / event `SIGNED_OUT`; tampilkan pesan jelas dan tawarkan masuk kembali |
| Berkas bukan PDF yang hanya diganti namanya | Ditolak oleh pemeriksaan magic bytes `%PDF-` |
| Berkas 0 byte atau > 20 MB | Ditolak sebelum upload dengan pesan yang menyebut batas 20 MB |
| Jaringan putus saat upload | Error dengan tombol "Coba lagi"; tidak ada baris dokumen yatim |
| Upload berhasil tetapi insert gagal | Hapus file yang baru diunggah (`storage.remove`) |
| Dokumen dihapus admin saat dibuka pengguna | Memuat ulang signed URL gagal → tampilkan "Dokumen tidak lagi tersedia" |
| Signed URL kedaluwarsa | Muat ulang URL otomatis sekali; jika gagal tampilkan ErrorState |
| Pengguna membuka `/documents/[id]` draf | Query kosong karena RLS → "Dokumen tidak ditemukan" |
| `id` di URL bukan UUID | Diperlakukan sebagai tidak ditemukan |
| Pengguna biasa membuka `/admin/...` | Halaman "Tidak berwenang" (403); RLS tetap menolak operasi di server |
| Bookmark ganda (klik cepat) | Primary key menolak, `23505` dianggap sukses |
| Halaman katalog > total halaman | Alihkan ke halaman terakhir |
| Pencarian berisi simbol (`c++`, `"`, `&`) | Dibersihkan oleh `toPrefixTsQuery`; tidak error |
| Admin ingin menurunkan role dirinya | Dicegah jika ia admin terakhir |

---

## 11. Urutan Pengerjaan & Pembagian Tim

### 11.1 Prinsip kerja untuk 3 orang

1. **Pembagian per fitur vertikal** (UI + service + tes) mengurangi konflik antaranggota.
2. **Satu pemilik per berkas bersama:** `src/lib/supabase/client.ts`, `src/styles/tokens.css`, `src/app/layout.tsx`, dan struktur utama `locales/*` dikoordinasikan oleh **Hafizh**.
3. **Alur Git:** `team/Hafizh`, `team/Ridwan`, `team/Raldeno` → PR ke `dev` → rilis `dev` ke `main` setelah diuji. Jangan commit langsung ke `main`.
4. **Tulis bab tutorial bersamaan dengan fiturnya** (Bagian 12).

### 11.2 Fase pengerjaan

```mermaid
flowchart TD
    F0["Fase 0: Keputusan dan Fondasi Database"]
    F1["Fase 1: Kerangka Next.js, Token, Auth, i18n"]
    F2["Fase 2: Dokumen: upload, CRUD, preview, download"]
    F3["Fase 3: Katalog: cari, filter, pagination"]
    F4["Fase 4: Bonus: bookmark, ulasan, riwayat, dashboard"]
    F5["Fase 5: Penyempurnaan, pengujian, modul tutorial"]

    F0 --> F1
    F1 --> F2
    F1 --> F3
    F2 --> F4
    F3 --> F4
    F4 --> F5
```

| Fase | Isi | Hasil / Definition of Done | Siapa |
|---|---|---|---|
| **0** | Perbaiki `001` + `002` + `seed.sql`; `supabase db push`; buat admin pertama; generate tipe | Migrasi berhasil; admin terbuat; `database.ts` sinkron | Bersama |
| **1** | Inisialisasi Next.js (App Router + TS); `tokens.css`/`base.css`; komponen `ui` & `layout`; i18n; `AuthProvider`, guard, Login/Register; kerangka rute `src/app/*` | `next build` lulus; daftar → login → halaman terlindungi → logout berjalan; bahasa ID/EN tersimpan | **Hafizh** (utama) |
| **2** | `documentService`, `storageService`, validasi `zod`, form tambah/ubah, daftar kelola admin, hapus/arsip, `PdfViewer`, unduh | Admin bisa unggah → terbit → ubah → hapus; pengguna bisa preview & unduh | **Ridwan** |
| **3** | `catalogService`, `useCatalogParams`, `SearchBar`, `FilterBar`, `DocumentCard`/`List`, `Pagination` | Cari judul/penulis/tahun/kata kunci; filter kategori & prodi; pagination via URL | **Raldeno** |
| **4** | Bookmark, ulasan, riwayat, dashboard | Halaman `/bookmarks`, `/history`, `/dashboard` lengkap | Raldeno (bookmark, ulasan, riwayat), **Hafizh** (dashboard) |
| **5** | Uji lintas peran & bahasa; audit checklist `UI_UX_GUIDELINES.md`; selesaikan modul `.doc/.pdf` | Semua skenario Bagian 13 lulus; modul lengkap; repo bersih | Bersama |

### 11.3 Kontrak service

| Modul | Fungsi | Mengembalikan |
|---|---|---|
| `authService` | `signUp(input)`, `signIn(input)`, `signOut()`, `getProfile()` | sesi / profil (`id`, `full_name`, `role`) |
| `documentService` | `getDocument(id)`, `listAdminDocuments(params)`, `createDocument(input, file)`, `updateDocument(id, input, newFile?)`, `deleteDocument(id)`, `setStatus(id, status)` | `Document` |
| `storageService` | `uploadPdf(id, file)`, `getPreviewUrl(path)`, `getDownloadUrl(path, filename)`, `removePdf(path)` | URL / void |
| `catalogService` | `searchDocuments(params)` → `{ items, total }`, `listStudyPrograms()`, `getStats()` | hasil terpaginasi |
| `bookmarkService` | `isBookmarked(docId)`, `toggle(docId)`, `listMyBookmarks(page)` | boolean / daftar |
| `reviewService` | `listReviews(docId)`, `getSummary(docId)`, `saveReview(docId, rating, comment)`, `deleteReview(id)` | daftar / ringkasan |
| `historyService` | `recordAccess(docId)`, `listMyHistory(page)`, `clearHistory()` | daftar |

---

## 12. Pemetaan ke Modul Tutorial (.doc/.pdf)

| Bab | Judul | Isi inti | Penulis (usulan) |
|---|---|---|---|
| 1 | Pendahuluan dan analisis kebutuhan | Latar belakang, tujuan, fitur, aktor | Bersama |
| 2 | Persiapan lingkungan | Node.js, Git, Supabase CLI, clone repo, `.env.local` | Hafizh |
| 3 | Perancangan database | ERD, tabel, enum, `search_vector`, RLS, bucket, migrasi `001` & `002` | Bersama (Ridwan memimpin) |
| 4 | Setup backend Supabase | Project Supabase, push migrasi, `seed.sql`, admin pertama | Ridwan |
| 5 | Kerangka Next.js dan sistem desain | App Router, struktur folder, token CSS 3 lapis, komponen UI | Hafizh |
| 6 | Autentikasi dan hak akses | Register, login, `AuthProvider`, route guard, role | Hafizh |
| 7 | Pengelolaan dokumen PDF | Upload, validasi, CRUD, preview, unduh | Ridwan |
| 8 | Pencarian, filter, dan pagination | Bagian 7 | Raldeno |
| 9 | Fitur tambahan | Dashboard, bookmark, ulasan, riwayat | Raldeno dan Hafizh |
| 10 | Multibahasa | Bagian 9 (`i18next` + `check-i18n`) | Hafizh |
| 11 | Pengujian | Skenario Bagian 13 + tangkapan layar | Bersama |
| 12 | Menjalankan dan men-deploy | `npm run dev`, `npm run build`, deployment | Bersama |

---

## 13. Skenario Pengujian Manual

Uji tiap skenario pada **dua bahasa** (ID dan EN) dan lebar **375 px** serta **1440 px**.

| # | Skenario | Hasil yang diharapkan |
|---|----------|----------------------|
| 1 | Register akun baru | Profil terbuat dengan role `user` |
| 2 | Login dengan password salah | Pesan umum; tidak membocorkan detail |
| 3 | Buka `/documents` tanpa login | Dialihkan ke `/login?next=/documents`; setelah login kembali ke sana |
| 4 | Pengguna biasa membuka `/admin/documents` | Halaman "Tidak berwenang" (403) |
| 5 | Pengguna biasa mencoba menaikkan role (lewat konsol) | Ditolak database oleh trigger & RLS |
| 6 | Admin mengunggah PDF valid dengan metadata lengkap | Dokumen muncul di daftar kelola, lalu terbit di katalog setelah `published` |
| 7 | Unggah `.txt` yang diganti `.pdf`, berkas 0 byte, berkas 25 MB | Ditolak dengan pesan jelas |
| 8 | Ubah metadata dan ganti file PDF | Perubahan tersimpan; file lama dibersihkan |
| 9 | Hapus dokumen | Dialog konfirmasi; baris dan file terhapus |
| 10 | Cari judul, nama penulis, kata kunci, tahun | Hasil sesuai; `c++` tidak error |
| 11 | Filter kategori + prodi + pencarian bersamaan | Hasil memenuhi semua syarat; Reset berfungsi |
| 12 | Pagination: pindah halaman, ubah filter di halaman 3, buka halaman 999 | Kembali ke halaman 1 saat filter berubah; halaman 999 dialihkan |
| 13 | Buka detail dokumen | Preview tampil; unduhan valid; riwayat bertambah satu baris |
| 14 | Buka dokumen yang sama dua kali | Riwayat tetap satu baris dengan waktu terbaru |
| 15 | Bookmark dan hapus bookmark; klik cepat berulang | Konsisten; tanpa error |
| 16 | Beri rating dan komentar, ubah, hapus; komentar berisi `<script>` | Tersimpan sebagai teks biasa; tidak dieksekusi |
| 17 | Pengguna A mencoba membaca bookmark/riwayat pengguna B | Tidak terlihat (RLS) |
| 18 | Dashboard | Angka sama dengan jumlah dokumen terbit per kategori dan prodi |
| 19 | Ganti bahasa di tengah mengisi form dan di katalog berfilter | Form dan filter tidak hilang; `<html lang>` berubah |
| 20 | Muat ulang halaman dalam kondisi login | Tetap login; tidak berkedip ke `/login` |
| 21 | Matikan jaringan lalu buka katalog | ErrorState dengan "Coba lagi" |
| 22 | Preview di ponsel | Fallback "Buka di tab baru" tersedia |

---

## Lampiran A: ERD

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "satu profil per akun"
    PROFILES ||--o{ DOCUMENTS : "mengunggah"
    STUDY_PROGRAMS ||--o{ DOCUMENTS : "mengelompokkan"
    PROFILES ||--o{ BOOKMARKS : "menyimpan"
    DOCUMENTS ||--o{ BOOKMARKS : "difavoritkan"
    PROFILES ||--o{ REVIEWS : "menulis"
    DOCUMENTS ||--o{ REVIEWS : "diulas"
    PROFILES ||--o{ ACCESS_HISTORY : "membuka"
    DOCUMENTS ||--o{ ACCESS_HISTORY : "dibuka"

    AUTH_USERS {
        uuid id PK
    }
    PROFILES {
        uuid id PK "sama dengan auth.users.id"
        text full_name
        user_role role "admin atau user"
        timestamptz created_at
        timestamptz updated_at
    }
    STUDY_PROGRAMS {
        text code PK
        text name_id
        text name_en
        smallint sort_order
    }
    DOCUMENTS {
        uuid id PK
        text title
        text abstract
        text_array authors
        int year "1900 sampai 2100"
        text_array keywords
        document_category category "Jurnal Skripsi Penelitian Artikel Laporan"
        text study_program FK
        text pdf_path "path file di Storage"
        document_status status "draft published archived"
        uuid uploaded_by FK
        tsvector search_vector "generated"
        timestamptz created_at
        timestamptz updated_at
    }
    BOOKMARKS {
        uuid user_id PK
        uuid document_id PK
        timestamptz created_at
    }
    REVIEWS {
        uuid id PK
        uuid document_id FK
        uuid user_id FK
        smallint rating "1 sampai 5"
        text comment
        timestamptz created_at
        timestamptz updated_at
    }
    ACCESS_HISTORY {
        uuid id PK
        uuid user_id FK
        uuid document_id FK
        timestamptz accessed_at
    }
```

---

## Lampiran B: Perubahan SQL

1. Perbaikan index pencarian sudah diterapkan di `supabase/migrations/001_initial_schema.sql`.
2. Perbaikan lanjutan berada di `supabase/migrations/002_improvements.sql`.
3. Contoh data program studi FST berada di `supabase/seed.sql` (sesuaikan dengan daftar resmi kampus):

```sql
insert into public.study_programs (code, name_id, name_en, sort_order) values
  ('TI',  'Teknik Informatika', 'Informatics Engineering', 1),
  ('SI',  'Sistem Informasi',   'Information Systems',     2),
  ('MTK', 'Matematika',         'Mathematics',             3),
  ('BIO', 'Biologi',            'Biology',                 4),
  ('FIS', 'Fisika',             'Physics',                 5),
  ('KIM', 'Kimia',              'Chemistry',               6)
on conflict (code) do update
set name_id = excluded.name_id,
    name_en = excluded.name_en,
    sort_order = excluded.sort_order;
```

---

## Lampiran C: Cuplikan Kode Pendukung

### C.1 Klien Supabase (`src/lib/supabase/client.ts`)

```ts
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error('NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY harus diisi di .env.local');
}

export const supabase = createClient<Database>(url, anonKey);
```

`.env.example`:

```text
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

### C.2 Membersihkan input pencarian (`toPrefixTsQuery`)

```ts
export function toPrefixTsQuery(input: string): string {
  return input
    .slice(0, 100)
    .trim()
    .split(/\s+/)
    .map((word) => word.replace(/[^\p{L}\p{N}]/gu, ''))
    .filter(Boolean)
    .map((word) => `${word}:*`)
    .join(' & ');
}
```

### C.3 Validasi PDF (`validatePdf`)

```ts
export const MAX_PDF_SIZE = 20 * 1024 * 1024; // 20 MB

export async function validatePdf(file: File): Promise<'ok' | 'notPdf' | 'empty' | 'tooLarge'> {
  if (file.size === 0) return 'empty';
  if (file.size > MAX_PDF_SIZE) return 'tooLarge';
  if (!file.name.toLowerCase().endsWith('.pdf')) return 'notPdf';
  if (file.type && file.type !== 'application/pdf') return 'notPdf';
  const head = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  const magic = String.fromCharCode(...head);
  return magic === '%PDF-' ? 'ok' : 'notPdf';
}
```

### C.4 Pemeriksa paritas terjemahan & token CSS

- `npm run check:i18n` → menjalankan `scripts/check-i18n.mjs` untuk memverifikasi kesamaan kunci `id.json` dan `en.json`.
- `npm run check:tokens` → menjalankan `scripts/check-tokens.mjs` untuk memverifikasi seluruh `var(--...)` yang dipakai di `src/styles/` terdefinisi.
