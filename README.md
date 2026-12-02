# RepoDigital
Aplikasi katalog FST menggunakan Next.js dan MongoDB Atlas. Gunakan Node.js 22 LTS atau lebih baru, jalankan npm ci, isi MONGODB_URI di .env.local, lalu jalankan npm run dev. Database aplikasi bernama repodigital. Gunakan npm run build dan npm start untuk produksi dengan HTTPS.

Registrasi email dan kata sandi langsung membuat sesi login selama tujuh hari. Akun baru mendapat peran user. Kata sandi menggunakan scrypt dan sesi disimpan sebagai hash token dengan cookie HttpOnly. Akun Supabase lama perlu mendaftar kembali.
Pengelola Atlas dapat menetapkan role admin pada akun tim terpilih di koleksi accounts setelah registrasi. Unggahan PDF maksimal 20 MB disimpan di GridFS dan masuk moderasi. Artikel impor UIN menggunakan tautan PDF penerbit.
