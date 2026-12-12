# Nexus Repository FST dengan MongoDB

Gunakan Node.js 22 atau 24 dan MongoDB lokal yang sudah berjalan atau MongoDB Atlas. Ekstrak ZIP dan buka PowerShell di folder yang berisi package.json.

```powershell
npm.cmd ci
Copy-Item .env.example .env.local
npm.cmd run dev
```

Buka http://localhost:3000. Konfigurasi awal menggunakan mongodb://127.0.0.1:27017 dan database nexus_fst. Untuk Atlas, sebelum menjalankan server isi MONGODB_URI di .env.local dengan URI driver Atlas, izinkan IP server, dan gunakan akun database yang dapat membaca, menulis dan membuat indeks di database tersebut. MONGODB_DB menentukan nama database. Restart setelah perubahan. Jangan unggah .env.local ke Git.

## Admin pertama

Daftar melalui aplikasi dengan email sendiri. Pendaftaran langsung aktif tanpa verifikasi email. Pastikan akun dibuat oleh Anda sebelum memberi hak admin. Di terminal kedua jalankan perintah berikut dengan email yang benar lalu masuk ulang.

```powershell
node --env-file=.env.local scripts/admin.mjs nama@contoh.id
```

## Cara kerja

Server Actions di src/app/actions/mongo.ts menggunakan driver MongoDB. Saat koneksi pertama, aplikasi membuat indeks dan mengisi tujuh program studi dari daftar bawaan. Koleksi users, sessions, documents, study_programs, reviews, bookmarks dan history menyimpan data aplikasi. Kata sandi menggunakan scrypt dan sesi memakai cookie HttpOnly selama tujuh hari. Semua pengajuan masuk antrean pending. Admin dapat menyetujui atau menolak. Pemilik dapat merevisi pengajuan yang ditolak.

API /api/pdf menggunakan GridFS (fs.files dan fs.chunks) untuk PDF hingga 20 MB. Atur batas request hosting agar cukup untuk multipart. Dokumen yang belum terbit hanya tersedia bagi pemilik dan admin. Unggahan yang batal sebelum metadata tersimpan bisa menyisakan file di GridFS.

## Batasan dan pengujian

Database baru mulai kosong selain program studi. Data dan akun Supabase lama belum diimpor. Google OAuth dan mode demo tidak aktif. Dokumen lama dalam docs serta src/README.md merupakan referensi versi awal.

Jalankan npm.cmd run typecheck dan npm.cmd run build untuk memeriksa proyek. Build membutuhkan akses Google Fonts. Untuk produksi gunakan HTTPS, tambahkan pembatasan permintaan login dan unggahan, verifikasi email, dan pemindaian PDF. Validasi PDF saat ini memeriksa ukuran dan penanda awal berkas.
