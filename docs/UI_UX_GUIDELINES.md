# UI/UX GUIDELINES

> Panduan desain antarmuka yang universal dan netral. Dapat diterapkan pada proyek web atau aplikasi apa pun (sistem informasi, katalog, dashboard, repositori, aplikasi internal). Bagian yang spesifik untuk satu proyek hanya ada di **Lampiran A** sehingga isi utama tetap bisa dipakai ulang.

**Versi:** 1.1.0

---

## Daftar Isi

0. [Cara Memakai Dokumen Ini](#0-cara-memakai-dokumen-ini)
1. [Sistem Token Desain (Tiga Lapis)](#1-sistem-token-desain-tiga-lapis)
2. [Skala Spasi & Ritme Layout](#2-skala-spasi--ritme-layout)
3. [Tipografi & Keterbacaan](#3-tipografi--keterbacaan)
4. [Warna & Kontras](#4-warna--kontras)
5. [Ikon & Aset Visual](#5-ikon--aset-visual)
6. [Anti-Pattern: Desain Generik & Hiasan Tanpa Fungsi](#6-anti-pattern-desain-generik--hiasan-tanpa-fungsi)
7. [Layout & Responsivitas](#7-layout--responsivitas)
8. [Komponen, States & Hierarki Aksi](#8-komponen-states--hierarki-aksi)
9. [Formulir & Umpan Balik](#9-formulir--umpan-balik)
10. [Status Data: Loading, Empty, Error](#10-status-data-loading-empty-error)
11. [Daftar, Pencarian, Filter & Pagination](#11-daftar-pencarian-filter--pagination)
12. [Animasi & Transisi](#12-animasi--transisi)
13. [Navigasi](#13-navigasi)
14. [Multibahasa & Language Switcher](#14-multibahasa--language-switcher)
15. [Aksesibilitas (A11y)](#15-aksesibilitas-a11y)
16. [Mode Gelap (Dark Mode)](#16-mode-gelap-dark-mode)
17. [Data Publik vs Privat, Privasi & Keamanan UI](#17-data-publik-vs-privat-privasi--keamanan-ui)
18. [Checklist Pra-Rilis](#18-checklist-pra-rilis)
- [Lampiran A: Catatan Penerapan Digital Repository FST](#lampiran-a-catatan-penerapan-digital-repository-fst)
- [Riwayat Revisi](#riwayat-revisi)

---

## 0. Cara Memakai Dokumen Ini

- **Wajib** berarti aturan yang tidak boleh dilanggar tanpa alasan tertulis (aksesibilitas, token, keamanan).
- **Disarankan** berarti default yang baik; boleh disimpangi jika ada alasan yang jelas dan konsisten.
- Contoh teks di dokumen ini sengaja netral (Simpan, Kirim, Unduh, Lihat detail). Ganti dengan istilah domain proyek Anda.
- Hal yang hanya berlaku untuk satu proyek ditaruh di lampiran, bukan di aturan utama.
- Nilai warna di dokumen ini adalah **contoh palet yang sudah divalidasi kontrasnya**. Proyek boleh mengganti palet, tetapi pasangan token tetap harus lolos tabel kontras di [Bagian 4](#4-warna--kontras).

---

## 1. Sistem Token Desain (Tiga Lapis)

Gunakan arsitektur **tiga lapis** agar konsisten, mudah dipelihara, dan mudah di-theme:

```text
Primitive (nilai mentah)
       ↓
Semantic (alias berdasarkan tujuan)
       ↓
Component (token khusus komponen)
```

> **Aturan wajib:** Komponen tidak boleh memakai nilai mentah (`#2563EB`, `16px`, `white`) secara langsung. Komponen hanya membaca token semantic atau component (`var(--color-primary)`).
>
> **Aturan wajib:** Setiap `var(--x)` yang dipanggil di Layer 2 dan 3 harus terdefinisi di layer di bawahnya. Variabel CSS yang tidak terdefinisi gagal diam-diam (nilai menjadi kosong), jadi periksa sebelum merge.

### Layer 1: Primitive Tokens

Nilai dasar mentah tanpa makna semantik. Jarang diubah.

```css
:root {
  /* ---------- Warna: netral slate bersih ---------- */
  --color-white:    #FFFFFF;
  --color-black:    #000000;
  --color-gray-50:  #F8FAFC;
  --color-gray-100: #F1F5F9;
  --color-gray-200: #E2E8F0;
  --color-gray-300: #CBD5E1;
  --color-gray-400: #94A3B8;
  --color-gray-500: #64748B;
  --color-gray-600: #475569;
  --color-gray-700: #334155;
  --color-gray-800: #1E293B;
  --color-gray-900: #0F172A;
  --color-gray-950: #020617;

  /* ---------- Warna: aksen & status ---------- */
  --color-blue-300:   #93C5FD;
  --color-blue-400:   #60A5FA;
  --color-blue-500:   #2B74B8;
  --color-blue-600:   #1B5E9E;
  --color-blue-700:   #14487A;

  --color-red-300:    #FCA5A5;
  --color-red-400:    #F87171;
  --color-red-600:    #DC2626;
  --color-red-700:    #B91C1C;

  --color-green-400:  #4ADE80;
  --color-green-700:  #0E7A43;
  --color-green-800:  #0B5E34;

  --color-gold-400:   #E5C13B;
  --color-gold-600:   #B59410;

  --color-scrim: rgb(15 23 42 / 0.5);

  /* ---------- Spasi (basis 4px) ---------- */
  --space-1:  0.25rem;  /*  4px */
  --space-2:  0.5rem;   /*  8px */
  --space-3:  0.75rem;  /* 12px */
  --space-4:  1rem;     /* 16px */
  --space-5:  1.25rem;  /* 20px */
  --space-6:  1.5rem;   /* 24px */
  --space-8:  2rem;     /* 32px */
  --space-10: 2.5rem;   /* 40px */
  --space-12: 3rem;     /* 48px */
  --space-16: 4rem;     /* 64px */
  --space-20: 5rem;     /* 80px */

  /* ---------- Tipografi ---------- */
  --font-sans: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;

  --font-size-xs:   0.75rem;    /* 12px */
  --font-size-sm:   0.875rem;   /* 14px */
  --font-size-base: 1rem;       /* 16px */
  --font-size-lg:   1.125rem;   /* 18px */
  --font-size-xl:   1.25rem;    /* 20px */
  --font-size-2xl:  1.5rem;     /* 24px */
  --font-size-3xl:  1.875rem;   /* 30px */
  --font-size-4xl:  2.25rem;    /* 36px */
  --font-size-5xl:  3rem;       /* 48px */

  --font-weight-normal:   400;
  --font-weight-medium:   500;
  --font-weight-semibold: 600;
  --font-weight-bold:     700;

  --leading-tight:   1.25;
  --leading-normal:  1.5;
  --leading-relaxed: 1.625;

  /* ---------- Radius ---------- */
  --radius-sm:      0.125rem;  /*  2px */
  --radius-default: 0.25rem;   /*  4px */
  --radius-md:      0.375rem;  /*  6px */
  --radius-lg:      0.5rem;    /*  8px */
  --radius-xl:      0.75rem;   /* 12px */
  --radius-2xl:     1rem;      /* 16px */
  --radius-full:    9999px;

  /* ---------- Shadow ---------- */
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);

  /* ---------- Ukuran kontrol & ikon ---------- */
  --control-height-sm: 2rem;      /* 32px */
  --control-height-md: 2.5rem;    /* 40px */
  --control-height-lg: 3rem;      /* 48px */
  --control-height-touch: 2.75rem;/* 44px, minimum area sentuh */

  --icon-sm: 1rem;     /* 16px */
  --icon-md: 1.5rem;   /* 24px */
  --icon-lg: 2rem;     /* 32px */
  --icon-stroke: 1.5;  /* satu nilai untuk seluruh produk */

  /* ---------- Layout ---------- */
  --container-max: 72rem;   /* 1152px */
  --measure: 65ch;          /* lebar baris teks panjang */

  /* ---------- Animasi ---------- */
  --duration-fast:   150ms;
  --duration-normal: 200ms;
  --duration-slow:   300ms;
  --ease-out: cubic-bezier(0, 0, 0.2, 1);
  --ease-in:  cubic-bezier(0.4, 0, 1, 1);

  /* ---------- Z-index ---------- */
  --z-dropdown: 1000;
  --z-sticky:   1100;
  --z-modal:    1200;
  --z-popover:  1300;
  --z-tooltip:  1400;
}
```

### Layer 2: Semantic Tokens

Alias berdasarkan tujuan atau fungsi. Layer inilah yang diganti saat theme switching (terang/gelap).

```css
:root {
  color-scheme: light;

  /* Permukaan & teks */
  --color-background:           var(--color-gray-50);
  --color-foreground:           var(--color-gray-900);
  --color-card:                 var(--color-white);
  --color-card-foreground:      var(--color-gray-900);
  --color-muted:                var(--color-gray-100);
  --color-muted-foreground:     var(--color-gray-600);  /* gray-500 gagal 4.5:1 di atas muted */
  --color-secondary:            var(--color-gray-100);
  --color-secondary-foreground: var(--color-gray-900);
  --color-border:               var(--color-gray-200);  /* pemisah dekoratif */
  --color-input-border:         var(--color-gray-500);  /* batas kontrol, wajib >= 3:1 */

  /* Aksi & fokus */
  --color-primary:              var(--color-blue-600);
  --color-primary-hover:        var(--color-blue-700);
  --color-primary-foreground:   var(--color-white);
  --color-ring:                 var(--color-blue-500);

  /* Status */
  --color-destructive:            var(--color-red-600);   /* warna AKSI berbahaya */
  --color-destructive-hover:      var(--color-red-700);
  --color-destructive-foreground: var(--color-white);
  --color-error:                  var(--color-red-600);   /* warna UMPAN BALIK/validasi */
  --color-success:                var(--color-green-700);
  --color-success-foreground:     var(--color-white);
  --color-warning:                var(--color-gold-600);
  --color-warning-foreground:     var(--color-gray-900);  /* putih di atas emas gagal kontras */
  --color-rating:                 var(--color-gold-600);
  --color-info:                   var(--color-blue-600);

  --color-scrim-bg:             var(--color-scrim);

  /* Spasi semantik */
  --spacing-component:    var(--space-4);   /* 16px: padding internal komponen */
  --spacing-section-sm:   var(--space-8);   /* 32px: antar bagian kecil */
  --spacing-section:      var(--space-12);  /* 48px: antar bagian utama */
  --spacing-section-lg:   var(--space-16);  /* 64px: antar bagian besar */

  /* Padding halaman (diperbesar per breakpoint, lihat Bagian 7) */
  --page-padding-x:       var(--space-4);
}

@media (min-width: 768px)  { :root { --page-padding-x: var(--space-6); } }
@media (min-width: 1024px) { :root { --page-padding-x: var(--space-8); } }
```

> `--color-destructive` dan `--color-error` sama-sama merah tetapi berbeda peran. `destructive` untuk **tombol aksi** (hapus), `error` untuk **pesan validasi** dan status gagal. Memisahkannya memudahkan penyesuaian di masa depan.

### Layer 3: Component Tokens

Token khusus per komponen. Hanya merujuk Layer 2.

```css
:root {
  /* Tombol */
  --button-bg:         var(--color-primary);
  --button-fg:         var(--color-primary-foreground);
  --button-hover-bg:   var(--color-primary-hover);
  --button-padding-x:  var(--space-4);
  --button-padding-y:  var(--space-2);
  --button-height:     var(--control-height-md);
  --button-radius:     var(--radius-default);

  --button-secondary-bg:         var(--color-secondary);
  --button-secondary-fg:         var(--color-secondary-foreground);
  --button-destructive-bg:       var(--color-destructive);
  --button-destructive-fg:       var(--color-destructive-foreground);
  --button-destructive-hover-bg: var(--color-destructive-hover);

  /* Input */
  --input-bg:           var(--color-card);
  --input-fg:           var(--color-foreground);
  --input-border:       var(--color-input-border);
  --input-focus-ring:   var(--color-ring);
  --input-error-border: var(--color-error);
  --input-height:       var(--control-height-md);
  --input-radius:       var(--radius-default);

  /* Card */
  --card-bg:           var(--color-card);
  --card-fg:           var(--color-card-foreground);
  --card-border:       var(--color-border);
  --card-padding:      var(--space-6);
  --card-radius:       var(--radius-xl);
  --card-shadow:       var(--shadow-sm);

  /* Badge */
  --badge-bg:          var(--color-muted);
  --badge-fg:          var(--color-foreground);
  --badge-radius:      var(--radius-full);

  /* Skeleton */
  --skeleton-bg:       var(--color-muted);
  --skeleton-radius:   var(--radius-md);

  /* Overlay */
  --scrim:             var(--color-scrim-bg);
}
```

### Cara memeriksa token tidak ada yang hilang

Jalankan skrip pemeriksa token proyek (`npm run check:tokens`) sebelum merge untuk memastikan seluruh `var(--...)` yang dipanggil sudah terdefinisi di `src/styles/`.

---

## 2. Skala Spasi & Ritme Layout

### Sistem Spasi Berbasis 4px/8px

Gunakan kelipatan **4px** sebagai unit dasar; nilai utama adalah kelipatan **8px**.

| Tingkat | Token | Nilai | Penggunaan |
|---------|-------|-------|------------|
| XS | `--space-1` | 4px | Gap dalam elemen, jarak ikon kecil |
| SM | `--space-2` | 8px | Padding komponen kecil, gap ikon-teks, jarak antar target sentuh |
| MD | `--space-4` | 16px | Padding komponen standar, gap item daftar |
| LG | `--space-6` | 24px | Padding card/container, gap antar kolom |
| XL | `--space-8` | 32px | Jarak antar bagian kecil |
| 2XL | `--space-12` | 48px | Jarak antar section utama |
| 3XL | `--space-16`, `--space-20` | 64–80px | Jarak antar section besar |

### Hierarki Ritme Vertikal

- **Tier 1 (komponen):** 8–16px, antar elemen dalam satu komponen
- **Tier 2 (seksi):** 24–32px, antar komponen dalam satu seksi
- **Tier 3 (halaman):** 48–80px, antar seksi utama

### Larangan Spasi

- ❌ Nilai spasi sembarang (7px, 13px, 22px)
- ❌ Mencampur satuan (rem dan px) untuk spasi sejenis
- ❌ Elemen menimpa safe area (notch, gesture bar). Gunakan `env(safe-area-inset-*)` untuk elemen yang menempel di tepi layar
- ✅ Selalu gunakan token (`var(--space-4)`), bukan angka literal

---

## 3. Tipografi & Keterbacaan

### Skala Tipografi

| Peran | Ukuran | Bobot | Line Height | Penggunaan |
|-------|--------|-------|-------------|------------|
| Display / Hero | 48–60px | 700–800 | 1.1–1.2 | Judul utama halaman (jarang) |
| Heading H1 | 36px | 700 | 1.2 | Judul halaman |
| Heading H2 | 30px | 600–700 | 1.25 | Judul seksi |
| Heading H3 | 24px | 600 | 1.3 | Judul kartu/grup |
| Heading H4 | 20px | 600 | 1.4 | Label subgrup |
| Body Large | 18px | 400 | 1.6 | Paragraf pembuka |
| Body | 16px | 400 | 1.5 | Teks konten utama |
| Body Small | 14px | 400 | 1.5 | Deskripsi pendukung |
| Label | 14px | 500 | 1.4 | Label form, tag |
| Caption | 12px | 400 | 1.4 | Keterangan, metadata |

> Ukuran 14px dan 12px hanya untuk teks non-input. **Teks di dalam input, select, dan textarea minimal 16px** agar iOS tidak melakukan auto-zoom saat fokus.

### Hierarki Visual Judul

- Judul **harus tegas** (font-weight ≥ 600) dan tidak boleh tampak sama dengan teks biasa
- Selisih ukuran antar level cukup besar (minimal 4–6px)
- Urutan heading berurutan: `h1 → h2 → h3`, jangan melompat level
- Satu halaman hanya memiliki **satu `<h1>`**
- Pilih level heading berdasarkan struktur dokumen, bukan ukuran tampilan. Atur ukuran lewat kelas/token

### Aturan Kontras Teks

- ❌ Dilarang: teks abu-abu pudar di latar terang (contoh buruk: `#AAA` di atas `#F5F5F5`)
- ✅ Teks body utama: `gray-700` atau lebih gelap
- ✅ Teks sekunder/label: `gray-600` atau lebih gelap
- ✅ Teks tersier/caption: `gray-500` hanya di atas latar putih/`gray-50`. **Jangan di atas `gray-100`** (4,39:1, gagal)

> **Prinsip:** Jika teks sulit dibaca tanpa memicingkan mata, warnanya terlalu pudar.

### Panjang Baris & Wrapping

- **Mobile:** 35–60 karakter per baris
- **Desktop:** 60–75 karakter per baris
- Pakai `max-width: var(--measure)` pada teks panjang
- Utamakan **word-wrap** daripada truncation. Jika harus dipotong, gunakan `text-overflow: ellipsis` **dan** sediakan cara membaca teks penuh (tooltip/halaman detail)
- Cuplikan multibaris (mis. ringkasan) boleh dibatasi 2–3 baris dengan `line-clamp`, dengan teks lengkap tersedia di halaman detail

### Pasangan Font

- Gunakan **satu keluarga font sans-serif utama yang terpadu** untuk seluruh heading dan teks body (`--font-display` / `--font-sans`: `Bricolage Grotesque` & `Inter`, atau `Plus Jakarta Sans` & `Inter`) dengan `font-style: normal` dan bobot konsisten (`semibold`/`bold` untuk heading, `normal`/`medium` untuk body).
- **Dilarang** mencampur font serif atau italic (`--font-serif`, `<em>`, `font-style: italic`) pada kata aksen di judul maupun subjudul halaman; gunakan warna aksen (seperti UIN Gold atau UIN Blue) tanpa mengganti jenis huruf.
- Muat dari bundel lokal atau penyedia font dengan `font-display: swap`
- Pilih font yang mendukung seluruh karakter bahasa produk (termasuk tanda diakritik jika ada bahasa lain)

---

## 4. Warna & Kontras

### Rasio Kontras Minimum (WCAG AA)

| Elemen | Rasio Minimum |
|--------|---------------|
| Teks normal (< 18px, atau < 14px bold) | 4.5:1 |
| Teks besar (≥ 18px, atau ≥ 14px bold) | 3:1 |
| Batas komponen UI (border input, tombol outline) | 3:1 |
| Indikator fokus | 3:1 |
| Ikon fungsional | 3:1 |

### Pasangan Token yang Sudah Divalidasi (palet contoh)

| Pasangan | Rasio | Status |
|----------|-------|--------|
| `foreground` (gray-900) di atas `background` (gray-50) | 16.98:1 | Lolos |
| `muted-foreground` (gray-600) di atas `muted` (gray-100) | 6.87:1 | Lolos |
| `muted-foreground` (gray-600) di atas `background` (gray-50) | 7.23:1 | Lolos |
| `primary-foreground` (white) di atas `primary` (blue-600) | 5.17:1 | Lolos |
| `primary` (blue-600) sebagai teks/tautan di atas `background` | 4.95:1 | Lolos |
| `destructive-foreground` (white) di atas `destructive` (red-600) | 4.83:1 | Lolos |
| `success-foreground` (white) di atas `success` (green-700) | 5.02:1 | Lolos |
| `warning-foreground` (gray-900) di atas `warning` (yellow-500) | 9.25:1 | Lolos |
| `input-border` (gray-500) di atas `card` (white) | 4.83:1 | Lolos (≥ 3:1) |
| `ring` (blue-500) di atas putih | 3.68:1 | Lolos (≥ 3:1) |

Pasangan yang **gagal** dan harus dihindari:

| Pasangan | Rasio | Alasan |
|----------|-------|--------|
| gray-500 di atas gray-100 | 4.39:1 | Di bawah 4.5:1 untuk teks normal |
| gray-300 sebagai border input di atas putih | 1.47:1 | Batas kontrol tidak terlihat |
| gray-400 sebagai border input di atas putih | 2.54:1 | Di bawah 3:1 |
| green-600 sebagai teks di atas putih | 3.30:1 | Pakai green-700 |
| white di atas yellow-500 | 1.92:1 | Pakai teks gelap di atas kuning |

### Warna Semantik Wajib

| Token | Fungsi |
|-------|--------|
| `--color-primary` | Aksi utama |
| `--color-secondary` | Aksi sekunder, latar alternatif |
| `--color-destructive` | Aksi berbahaya (hapus) |
| `--color-success` | Berhasil, konfirmasi |
| `--color-warning` | Peringatan |
| `--color-error` | Kesalahan, validasi gagal |
| `--color-info` | Informasi netral |
| `--color-muted` | Elemen non-aktif, latar halus |

### Larangan Penggunaan Warna

- ❌ Warna sebagai **satu-satunya** penyampai informasi. Sertakan ikon atau teks
- ❌ Pasangan merah-hijau tanpa pembeda lain (buta warna)
- ❌ Hex hardcode di komponen
- ✅ Setiap makna warna didukung bentuk, ikon, atau teks
- ✅ Pada grafik, bedakan seri dengan label langsung, pola, atau bentuk penanda, tidak hanya warna

---

## 5. Ikon & Aset Visual

### Wajib: Ikon Vektor, Bukan Emoji

| Aspek | ✅ Lakukan | ❌ Hindari |
|-------|-----------|-----------|
| Jenis ikon | SVG vektor (Lucide, Heroicons, Phosphor) | Emoji Unicode |
| Format aset | SVG atau icon font yang terkelola | PNG bitmap yang blur saat di-scale |
| Kontrol gaya | Lewat `color`, `stroke-width`, token | Tidak dapat dikontrol via CSS |
| Konsistensi | Sama di semua OS | Berbeda tiap OS/font |

### Konsistensi Ikon

- Satu **keluarga ikon** untuk seluruh produk (satu stroke weight, satu corner radius)
- Jangan mencampur ikon filled dan outline di level hierarki yang sama. Pengecualian yang disengaja: **state toggle** (outline = belum aktif, filled = aktif), dan state harus diumumkan lewat `aria-pressed`
- Ukuran ikon memakai token: `--icon-sm` (16px), `--icon-md` (24px), `--icon-lg` (32px)
- Stroke width satu nilai (`--icon-stroke`)
- Ikon yang membawa makna wajib punya teks atau `aria-label`. Ikon murni dekoratif diberi `aria-hidden="true"`

### Ukuran & Touch Target Ikon

- Area tap ikon interaktif **minimal 44×44px** (iOS) / **48×48px** (Android)
- Jika ikon lebih kecil secara visual, perluas area klik dengan padding tanpa mengubah ukuran visual
- Jarak antar target sentuh minimal **8px**
- Ikon sejajar baseline teks dengan padding konsisten

### Aset Brand

- Gunakan aset brand resmi dengan proporsi dan clear space yang benar
- Jangan recolor atau mengubah proporsi logo
- Simpan versi SVG dan PNG

---

## 6. Anti-Pattern: Desain Generik & Hiasan Tanpa Fungsi

Hindari elemen dekoratif tanpa fungsi yang membuat desain terlihat seperti template generik.

- **Fungsional** (memengaruhi keterbacaan, kejujuran informasi, atau performa): pola 1, 7, 9, 10, 11, 17, 19, 20. Perlakukan sebagai **wajib**.
- **Gaya/selera**: pola 2–6, 8, 12–16, 18. Perlakukan sebagai **disarankan**.

| No | Pola | Masalah | Gantinya |
|:---|:-----|:--------|:---------|
| 1 | **Panah di setiap tombol** | UI bising dan redundan | Panah hanya untuk langkah maju yang jelas; aksi biasa memakai teks lugas |
| 2 | **Titik pemisah `A • B • C`** berlebihan | Sulit dibaca layar kecil dan screen reader | Gunakan label bernama atau daftar atribut |
| 3 | **Label eyebrow di atas setiap judul** | Teks uppercase berulang di atas tiap `h2` | Biarkan judul menjelaskan dirinya sendiri |
| 4 | **Latar krem kekuningan** berlebihan | Menurunkan kontras | Netral bersih (putih, gray) dengan kontras terukur |
| 5 | **Satu kata miring di headline** | Trik tipografi klise | Penekanan lewat bobot atau warna aksen |
| 6 | **Ikon kilau/bintang generik** | Tanpa makna fungsional | Ikon semantik nyata atau tanpa ikon |
| 7 | **Semua dibungkus card bertingkat** | Card di dalam card | Card hanya untuk item mandiri yang dapat ditindak |
| 8 | **Kata klise** ("quiet", "seamless", "elevate") | Copy tidak konkret | Tulis manfaat nyata secara spesifik |
| 9 | **Penomoran buatan `01`, `02`, `03`** | Angka besar hanya mengisi ruang | Penomoran hanya untuk langkah berurutan yang nyata |
| 10 | **Titik hijau berdenyut** | Animasi `ping`/`pulse` demi urgensi semu | Indikator status statis (badge solid + teks) |
| 11 | **Efek glow/blur kabur di belakang hero** | Latar terkesan kotor, memakan performa | Latar bersih atau visual nyata |
| 12 | **Font serif tren yang overused** | Dipakai karena populer | Pilih tipografi yang terbaca di layar dan mendukung semua bahasa produk |
| 13 | **Border kiri berwarna tebal** di setiap callout | Visual berat pada setiap catatan | Latar netral dengan border seragam, atau ikon status semantik |
| 14 | **Tiga card berikon sejajar generik** | Kalimat umum tanpa informasi spesifik | Narasi kontekstual, tabel, alur kerja nyata |
| 15 | **Pill kecil di atas headline** | Slogan dalam pill tanpa fungsi | Biarkan headline jadi fokus |
| 16 | **Kata penguat yang dipaksakan** | Klaim terdengar dibuat-buat | Fakta konkret yang bisa diverifikasi |
| 17 | **Statistik karangan** | Angka tanpa sumber | Hanya tampilkan angka dari data nyata sistem |
| 18 | **Kalimat dua kata terpotong-potong** | Terkesan kaku | Kalimat utuh yang mengalir |
| 19 | **Seksi memudar saat di-scroll** | Konten terlambat muncul | Konten langsung tersedia tanpa animasi scroll |
| 20 | **Efek dithering/noise** | Gambar dan latar sulit dibaca | Render tajam dan bersih |

---

## 7. Layout & Responsivitas

- Desain mobile-first dari lebar **375px** ke atas, media query `min-width`
- Jangan pernah mematikan zoom: `<meta name="viewport" content="width=device-width, initial-scale=1">`
- Konten utama tersedia di mobile tanpa scroll horizontal
- Lebar maksimum konten konsisten: `--container-max` (1152px), padding horizontal halaman `--page-padding-x` (16px mobile, 24px tablet, 32px desktop)
- Teks panjang dibatasi `--measure` (65ch)

### Z-Index Terstruktur

| Layer | Nilai | Penggunaan |
|-------|-------|-----------|
| Konten default | 0–9 | Elemen biasa |
| Elemen elevated | 10–99 | Card hover, sticky kecil |
| Dropdown | 1000 | Menu dropdown, autocomplete |
| Sticky/Fixed | 1100 | Header tetap, bottom bar |
| Modal | 1200 | Dialog, sheet, drawer |
| Popover | 1300 | Popover info |
| Tooltip | 1400 | Tooltip kecil |

---

## 8. Komponen, States & Hierarki Aksi

### States Komponen

Prioritas state: `disabled > loading > active > focus > hover > default`. Indikator fokus keyboard (`:focus-visible`) tidak boleh hilang.

```css
.focusable:focus-visible {
  outline: none;
  box-shadow:
    0 0 0 2px var(--color-background),
    0 0 0 4px var(--color-ring);
}
```

### Tombol & Target Sentuh

- Tombol tidak memiliki lebar tetap (`min-width` + padding) agar label di bahasa lain tidak terpotong
- Target sentuh pada `@media (pointer: coarse)` minimal **44×44px** (`--control-height-touch`)
- Tombol destruktif memakai warna bahaya dan dipisahkan secara visual dari aksi utama

### Hierarki Aksi per Konteks

Satu aksi utama per konteks (halaman, dialog, atau satu kartu/baris item):
1. **Utama:** maksimal 1 tombol solid atau tautan judul kartu
2. **Sekunder:** tombol outline/ghost atau maksimal 2 tombol ikon terlihat
3. **Toggle ikon:** `aria-pressed` (mis. Simpan ke favorit)
4. **Overflow:** menu opsi lain untuk aksi jarang atau destruktif
5. Jangan menaruh elemen interaktif di dalam elemen interaktif (gunakan pola tautan judul yang diperluas bila seluruh kartu dapat diklik)
6. Aksi yang tidak berhak **disembunyikan**; penegakan sebenarnya tetap di backend

---

## 9. Formulir & Umpan Balik

- Selalu tampilkan `<label>` yang terlihat untuk setiap input (placeholder bukan pengganti label)
- Validasi on-blur, pesan error di bawah field terkait dengan `role="alert"` atau `aria-live="assertive"`
- Pesan error menyebut **penyebab** dan **cara memperbaiki**
- Input file menampilkan batasan format dan ukuran maksimum sebelum memilih berkas
- Toast sukses/info auto-dismiss 3–5 detik (`aria-live="polite"`); **toast error tidak hilang otomatis**
- Konfirmasi eksplisit sebelum aksi destruktif

---

## 10. Status Data: Loading, Empty, Error

Setiap tampilan data wajib mendefinisikan empat status: **loading, berisi data, kosong, error**.
- **Loading:** tampilkan skeleton (`--skeleton-bg`, `aria-busy="true"`) meniru proporsi konten jika > 300ms; shimmer mati pada `prefers-reduced-motion`
- **Empty:** bedakan antara *Belum ada data*, *Tidak ada hasil* (dengan tombol Reset filter), dan *Tanpa akses*
- **Error:** jelaskan kegagalan dalam bahasa awam tanpa stack trace, sediakan tombol **Coba lagi**

---

## 11. Daftar, Pencarian, Filter & Pagination

- Pencarian memiliki label (`aria-label` atau visible), tombol hapus, dukungan Enter, dan debounce ±300ms
- Filter aktif terlihat sebagai chip dengan tombol hapus dan tombol **Reset semua**
- Pagination menampilkan halaman aktif (`aria-current="page"`), total halaman/item, ukuran halaman tetap
- Simpan `q`, filter, urutan, dan `page` di **query string URL**; ubah filter mengembalikan halaman ke 1

---

## 12. Animasi & Transisi

- Micro-interaction 150ms, transisi komponen 200–300ms; animasikan hanya `transform` dan `opacity`
- Wajib mengimplementasikan `@media (prefers-reduced-motion: reduce)`

---

## 13. Navigasi

- Konsisten di semua halaman; lokasi aktif ditandai dengan `aria-current="page"`
- Item navigasi berbasis peran hanya ditampilkan bagi peran yang berhak
- Deep linking: halaman butuh login mengarahkan ke Masuk lalu mengembalikan pengguna ke URL tujuan (`?next=...`)

---

## 14. Multibahasa & Language Switcher

- Letakkan Language Switcher di lokasi tetap (Navbar), tanpa bendera, dengan `aria-label` lengkap dan penanda aktif (`aria-current="true"`)
- Pergantian bahasa **tanpa memuat ulang halaman** dan tanpa menghilangkan state (form, filter, halaman)
- Simpan pilihan bahasa di penyimpanan lokal, perbarui `<html lang="...">` dan `document.title`
- Rancang untuk teks terpanjang (uji di 375px), tanpa lebar tetap pada tombol/badge/tab
- Format tanggal dan angka menggunakan `Intl.DateTimeFormat` / `Intl.NumberFormat`
- Kunci terjemahan harus sinkron antar bahasa (`check:i18n`)

---

## 15. Aksesibilitas (A11y)

- Kontras teks ≥ 4.5:1 (normal), ≥ 3:1 (besar & batas kontrol/fokus)
- Skip link ("Lompat ke konten utama") wajib ada
- Gunakan HTML semantik (`button`, `a`, `nav`, `main`, `label`) terlebih dahulu
- Tombol ikon wajib punya `aria-label`; toggle memakai `aria-pressed`
- Teks input minimal 16px di mobile

---

## 16. Mode Gelap (Dark Mode)

```css
.dark {
  color-scheme: dark;

  --color-background:           var(--color-gray-950);
  --color-foreground:           var(--color-gray-50);
  --color-card:                 var(--color-gray-900);
  --color-card-foreground:      var(--color-gray-50);
  --color-muted:                var(--color-gray-800);
  --color-muted-foreground:     var(--color-gray-400);
  --color-secondary:            var(--color-gray-800);
  --color-secondary-foreground: var(--color-gray-50);
  --color-border:               var(--color-gray-800);
  --color-input-border:         var(--color-gray-500);

  --color-primary:              var(--color-blue-400);
  --color-primary-hover:        var(--color-blue-300);
  --color-primary-foreground:   var(--color-gray-950);
  --color-ring:                 var(--color-blue-400);

  --color-destructive:            var(--color-red-400);
  --color-destructive-hover:      var(--color-red-300);
  --color-destructive-foreground: var(--color-gray-950);
  --color-error:                  var(--color-red-400);
  --color-success:                var(--color-green-400);
  --color-success-foreground:     var(--color-gray-950);
  --color-warning:                var(--color-gold-400);
  --color-warning-foreground:     var(--color-gray-950);
  --color-rating:                 var(--color-gold-400);
  --color-info:                   var(--color-blue-400);

  --color-scrim-bg:             rgb(2 6 23 / 0.65);
}
```

---

## 17. Data Publik vs Privat, Privasi & Keamanan UI

- Penegakan akses ada di backend (RLS & Storage policy), bukan di UI
- Data pengguna lain tidak diekspos (tampilkan hanya nama tampilan dari sumber data khusus)
- Area privat diberi label jelas dan menyediakan opsi hapus dengan konfirmasi
- Tidak ada kunci rahasia (`service_role`) di kode klien
- Konten buatan pengguna di-escape saat dirender

---

## 18. Checklist Pra-Rilis

- [ ] Tidak ada emoji sebagai ikon struktural; semua ikon vektor konsisten
- [ ] Tidak ada hex hardcode di komponen; `npm run check:tokens` lulus
- [ ] Target sentuh ≥ 44×44px; focus ring terlihat di mode terang & gelap
- [ ] Semua tampilan data memiliki state loading (skeleton), empty (3 varian), dan error
- [ ] Pencarian, filter, dan pagination tersimpan di URL
- [ ] Language switcher ID/EN di lokasi tetap, tanpa bendera, `<html lang>` terbarui, `npm run check:i18n` lulus
- [ ] Layout responsif di 375px dan 1440px tanpa horizontal scroll
- [ ] Penegakan akses ada di RLS/Storage; tidak ada `service_role` di kode klien

---

## Lampiran A: Catatan Penerapan Digital Repository FST

Lampiran ini **hanya berlaku** untuk proyek **Nexus Repository FST** dan diselaraskan dengan [ALUR_PROGRAM.md](./ALUR_PROGRAM.md).

### A.1 Katalog & Kartu Dokumen (`/documents`)

- **Palet identitas UIN yang tenang:** dominasi netral slate bersih untuk latar/kartu/border, Biru UIN (`#1B5E9E` / `#14487A`) sebagai satu warna utama, Hijau UIN (`#0E7A43`) hanya untuk indikator status terbit/sukses, dan Emas (`#B59410`) hanya untuk ikon rating bintang (`--color-rating`). Hindari mencampur banyak warna cerah dalam satu kartu atau halaman.

- **Isi kartu:** judul (tautan utama ke `/documents/[id]`), penulis, tahun, badge kategori (`Jurnal`, `Skripsi`, `Penelitian`, `Artikel`, `Laporan`), nama program studi (`name_id` / `name_en`), cuplikan abstrak (maks 3 baris).
- **Aksi utama:** membuka halaman detail/preview lewat tautan judul.
- **Aturan Tipografi Terpadu (Unified Sans-Serif Rule — Wajib):** Seluruh heading (`<h1>`–`<h3>`, hero title, header halaman dalam, dan judul modal) serta teks body wajib menggunakan keluarga font sans-serif utama yang seragam (`Bricolage Grotesque` / `Inter`) dengan `font-style: normal` dan bobot konsisten (`600`–`700`). Kata aksen pada judul hanya dibedakan melalui warna token (`--color-gold-accent` atau `--color-royal-600`), bukan dengan font serif atau gaya miring (`italic` / `<em>`).
- **Aturan Mikrokopi Tombol & Proporsi Ikon (Button Clarity & Icon-Button Proportion Rule — Wajib):**
  1. Tombol aksi berteks (`<Button>`, `<button>`, CTA link) di seluruh aplikasi—baik Bahasa Indonesia maupun Bahasa Inggris—wajib menyebutkan **kata kerja + objek** secara jelas dalam maksimal **2 kata** (contoh: *Download PDF / Unduh PDF*, *Copy Citation / Salin Sitasi*, *Preview PDF / Pratinjau PDF*, *Open PDF / Buka PDF*, *Browse Works / Jelajahi Karya*, *Submit Work / Kirim Karya*, *Create Account / Buat Akun*, *Save Changes / Simpan Perubahan*), serta menjaga teks tetap satu baris (`white-space: nowrap`) tanpa membungkus ke dua baris.
  2. Kontrol utilitas ringkas di toolbar sempit (seperti tombol Filter bundar di sebelah kolom pencarian, ikon Bookmark, menu `⋮`, dan toggle kata sandi) wajib tetap **icon-only** dengan atribut `aria-label` dan `title` tooltip agar tidak mempersempit input di sebelahnya.
- **Aksi sekunder pengguna:** tombol ikon Simpan ke favorit (`aria-pressed`) dan tombol ikon Unduh (maks 2 tombol ikon terlihat).
- **Aksi admin:** Edit (`/admin/documents/[id]/edit`) dan Hapus/Arsipkan masuk menu overflow pada `/admin/documents` atau detail. Hapus selalu memakai dialog konfirmasi menyebut judul dokumen.
- **Wrapping:** judul dan nama penulis yang panjang wrap; badge kategori dan prodi tidak memakai lebar tetap.

### A.2 Pencarian, Filter, dan Pagination (`/documents`)

- Satu kolom pencarian dengan label & teks bantu untuk judul, penulis, atau kata kunci, serta filter terpisah untuk tahun, kategori, dan program studi.
- Filter aktif tampil sebagai chip dengan tombol hapus dan tombol **Reset semua**.
- Ukuran halaman tetap `PAGE_SIZE = 12`; parameter `q`, `category`, `program`, `year`, dan `page` disimpan di URL.
- Nilai enum kategori dan kode prodi tetap netral di database; label tampilan diterjemahkan via `i18n` dan `study_programs`.

### A.3 Pratinjau & Unduh PDF (`/documents/[id]`)

- Halaman detail memuat metadata lengkap, pratinjau `<iframe>` dari signed URL sementara, tombol **Unduh**, dan tombol **Buka di tab baru**.
- Sediakan fallback mobile: "Pratinjau tidak tersedia di perangkat ini" dengan tombol Buka di tab baru / Unduh.
- Tampilkan skeleton saat memuat; jika signed URL kedaluwarsa, muat ulang otomatis atau tampilkan `ErrorState` dengan tombol "Coba lagi".
- Beri `title` bermakna pada elemen `<iframe>` (judul dokumen).

### A.4 Form Unggah & Kelola Dokumen Admin (`/admin/documents/*`)

- Tampilkan batasan format **PDF** (`.pdf`, magic bytes `%PDF-`) dan ukuran maksimum **20 MB** sebelum pengguna memilih berkas.
- Field metadata: judul, penulis, tahun, abstrak, kata kunci, kategori, program studi (dari `study_programs`), status (`draft`, `published`, `archived`).
- Tombol simpan masuk ke loading state dan mencegah kirim ganda; tawarkan **Arsipkan** sebagai alternatif hapus permanen.

### A.5 Dashboard Statistik (`/dashboard`)

- Menampilkan ringkasan jumlah dokumen terbit per kategori dan per program studi dari view `document_stats`.
- Setiap grafik wajib disertai label langsung atau tabel data alternatif agar tidak bergantung pada warna saja.
- Hanya menampilkan angka nyata dari database; sediakan skeleton saat memuat dan empty state jika belum ada dokumen terbit.

### A.6 Bookmark, Rating & Komentar, Riwayat Akses

- **Bookmark (`/bookmarks`):** toggle `aria-pressed` dengan ikon outline/filled; empty state "Belum ada dokumen favorit" dengan tautan ke `/documents`.
- **Rating & Komentar (`/documents/[id]`):** input bintang sebagai radio group yang dapat diakses keyboard dengan label teks; rata-rata ditampilkan sebagai teks dan angka dari `document_rating_summary`; daftar komentar dari `document_reviews` hanya menampilkan nama tampilan (`reviewer_name`), di-escape React.
- **Riwayat Akses (`/history`):** area privat berlabel "Hanya Anda yang dapat melihat riwayat ini", terurut `accessed_at desc`, tanpa duplikat per dokumen, dilengkapi tombol **Hapus riwayat** berkonfirmasi dan empty state.

### A.7 Language Switcher Indonesia/Inggris

- Toggle `ID | EN` di Navbar dengan `aria-label` lengkap dan tanpa bendera.
- Uji label berbahasa Indonesia ("Program Studi", "Riwayat Akses", "Kelola Dokumen") pada lebar 375px.
- Konten buatan pengguna (judul, abstrak, penulis, komentar) tidak diterjemahkan otomatis.

### A.8 Klasifikasi Data Repositori

| Data | Kelas | Catatan UI |
|------|-------|-----------|
| Metadata dokumen terbit | Terbatas (login) | Draf dan arsip hanya untuk admin |
| Berkas PDF | Terbatas (login) | Diakses lewat signed URL sementara dari bucket privat `pdf-documents` |
| Ulasan dan rating | Terbatas (login) | Hanya nama tampilan (`reviewer_name`) |
| Bookmark dan riwayat akses | Privat pengguna | Hanya terlihat oleh pemiliknya |
| Daftar pengguna dan peran | Admin | Hanya di `/admin/users` |
| Statistik agregat | Terbatas (login) | Hanya angka gabungan dari `document_stats` |

---

## Riwayat Revisi

**v1.1.0**
- Menyelaraskan Lampiran A dengan Next.js App Router (`ALUR_PROGRAM.md`) dan pemeriksaan token via `npm run check:tokens`
- Memastikan seluruh variabel CSS Layer 1, Layer 2, dan Layer 3 konsisten dan terdefinisi
