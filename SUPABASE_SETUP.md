# Setup Database Supabase — Planner Event

## 1. Buat project Supabase
1. Buka https://supabase.com → **Sign in** → **New project**.
2. Isi nama project (misal `planner-event`), buat password database (simpan baik-baik), pilih region **Southeast Asia (Singapore)**.
3. Tunggu ±2 menit sampai project siap.

## 2. Buat tabel
1. Di dashboard project: menu **SQL Editor** → **New query**.
2. Salin seluruh isi file [`supabase/schema.sql`](supabase/schema.sql), tempel, klik **Run**.
3. Cek di **Table Editor**: tabel `events` sudah muncul.

## 3. Hubungkan aplikasi
1. Dashboard: **Project Settings → API** (atau tombol **Connect**).
2. Salin **Project URL** dan kunci **anon / publishable**.
3. Buka file [`config.js`](config.js), ganti:
   ```js
   SUPABASE_URL: 'https://xxxxxxxx.supabase.co',
   SUPABASE_ANON_KEY: 'eyJhbGciOi...'
   ```
   > Kunci **anon** memang aman dipasang di frontend. **Jangan pernah** memakai kunci `service_role` / `secret`.

## 4. Pindahkan data lama dari Google Sheets
1. Buka `migrate.html` di browser (lokal atau `https://<situs-netlify>/migrate.html`).
2. Klik **1. Ambil Data dari GAS** → periksa pratinjau, terutama jamnya.
3. Klik **2. Impor ke Supabase**.
4. Buka aplikasi utama, pastikan semua jadwal muncul.
5. Setelah yakin, hapus `migrate.html` dari repo. Web app GAS lama boleh dinonaktifkan.

## Catatan keamanan
Aplikasi diatur **akses terbuka**: siapa pun yang membuka situs bisa menambah, mengubah, dan menghapus jadwal (sama seperti versi GAS).
Karena kunci anon terlihat di browser, orang yang tahu caranya juga bisa mengubah data langsung lewat API, bukan hanya lewat aplikasi.
Jika suatu saat ingin membatasi edit hanya untuk admin, ubah policy di `schema.sql` (lihat komentarnya) dan tambahkan halaman login.

## Backup
Dashboard → **Table Editor → events → Export to CSV**, atau **Database → Backups** (paket berbayar).
