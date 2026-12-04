# MyFinance — starter website keuangan pribadi

Template awal PWA responsif dengan login Google, kantong pemasukan/pengeluaran, transaksi, ringkasan saldo, dan grafik. Backend menggunakan Supabase.

## Yang dibutuhkan
- Akun GitHub
- Akun Supabase
- Akun Google untuk membuat OAuth Client ID
- Semua bisa dimulai dengan paket gratis. Paket gratis memiliki batas kuota dan ketentuan masing-masing.

## Langkah 1 — Buat database Supabase
1. Buat project di https://supabase.com.
2. Buka SQL Editor.
3. Salin seluruh isi `schema.sql`, lalu jalankan.
4. Buka Project Settings > API. Salin Project URL dan anon/public key.

## Langkah 2 — Hubungkan aplikasi
1. Buka `app.js`.
2. Ganti `ISI_SUPABASE_PROJECT_URL` dengan Project URL.
3. Ganti `ISI_SUPABASE_ANON_OR_PUBLISHABLE_KEY` dengan anon/public key.
4. Jangan pernah memasukkan `service_role` key ke file frontend.

## Langkah 3 — Aktifkan login Google
1. Di Supabase buka Authentication > Providers > Google, aktifkan.
2. Buat OAuth Client ID tipe Web di Google Cloud Console / Google Auth Platform.
3. Tambahkan URL website sebagai Authorized JavaScript origin.
4. Tambahkan Callback URL yang ditampilkan Supabase sebagai Authorized redirect URI.
5. Masukkan Client ID dan Client Secret ke pengaturan provider Google di Supabase.
6. Atur Site URL dan Redirect URLs di Supabase Authentication URL Configuration.
7. Simpan perubahan. Detail resmi: https://supabase.com/docs/guides/auth/social-login/auth-google

## Langkah 4 — Hosting gratis
Untuk penggunaan pribadi/nonkomersial, kamu bisa menerbitkan file statis melalui GitHub Pages:
1. Buat repository baru di GitHub.
2. Unggah semua file dalam folder ini ke root repository.
3. Buka Settings > Pages.
4. Pilih Deploy from a branch, pilih `main` dan folder `/root`, lalu Save.
5. Tunggu URL GitHub Pages muncul.
6. Tambahkan URL tersebut ke Supabase Site URL/Redirect URLs dan Google OAuth origins.
Catatan: ketentuan penggunaan platform hosting gratis dapat berubah. Periksa aturan terbaru sebelum dipakai untuk kegiatan komersial.

## Langkah 5 — Pakai di HP
Buka URL website melalui Chrome Android, pilih menu browser, lalu "Tambahkan ke layar utama" atau "Install app" jika tersedia.

## Keamanan dan batasan template
- Tabel `pockets` dan `transactions` memiliki RLS; pengguna biasa hanya dapat mengakses baris dengan `user_id` miliknya.
- RLS adalah kontrol akses pada aplikasi/database. Pemilik proyek Supabase tetap merupakan administrator dan secara teknis dapat mengakses database melalui dashboard. Untuk kerahasiaan bahkan dari administrator, perlu rancangan enkripsi sisi-klien tambahan.
- Jangan menyimpan data sangat sensitif sebelum memahami backup, keamanan akun, dan batasan paket gratis.
- Ini starter MVP, belum mencakup ekspor laporan, edit transaksi, transfer antar kantong, paginasi, backup otomatis, atau audit log.
- Supabase Free dapat menjeda project yang tidak aktif selama periode tertentu. Cek halaman harga terbaru.
