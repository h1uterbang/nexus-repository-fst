# RepoDigital

Katalog akademik Fakultas Sains dan Teknologi menggunakan Next.js App Router, Supabase Auth, PostgreSQL dan Storage.

## Menjalankan

Gunakan Node.js 22 LTS atau lebih baru. Jalankan `npm ci` lalu `npm run dev` dan buka http://localhost:3000. Untuk build produksi gunakan `npm run build` lalu `npm start`.

Tanpa konfigurasi Supabase, katalog memakai sepuluh contoh metadata dan satu PDF demonstrasi bersama. Nama prodi dalam demo adalah contoh.

## Menghubungkan Supabase

Salin .env.example ke .env.local dan isi URL serta anon key proyek. Jalankan migrasi SQL dalam supabase/migrations sesuai urutan pada proyek Supabase, lalu mulai ulang Next.js. Gunakan kunci publik untuk aplikasi browser. Bucket pdf-documents menggunakan akses berbasis kebijakan dan URL sementara. PDF terbit dapat dibaca publik. Tombol unduh dalam aplikasi memerlukan login. Pengguna dapat menyimpan salinan PDF yang sudah dikirim ke browser.

Akun baru memiliki peran user. Pengguna mengirim PDF untuk ditinjau, admin menerbitkan, mengarsipkan, menyunting metadata dan menghapus dokumen. Penetapan admin awal dilakukan oleh pengelola database tepercaya. Fitur akun memerlukan proyek Supabase aktif.
