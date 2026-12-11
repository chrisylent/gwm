# GWM Jogja: web app (PWA) dealer

Web app sederhana berlatar putih untuk dealer GWM Yogyakarta:

- **Unit & AI search**: 7 unit GWM (ORA 03, HAVAL JOLION Hybrid, WEY G9 Hi4, TANK 300 Hybrid/Diesel, TANK 500 Hybrid/Diesel) dengan jarak tempuh, baterai, garansi, spesifikasi dan fitur dari gwmauto.co.id. Kolom "Tanya AI" + tombol cepat (Jarak tempuh, Baterai, Garansi, 7 penumpang, Off-road) dan pencarian manual + filter jenis mesin.
- **Galeri**: klik foto unit untuk membuka galeri (foto dari gwmauto.co.id, bisa diganti admin).
- **Harga & promo**: customer wajib mengisi nama, email, nomor WhatsApp (media sosial opsional) sebelum melihat harga OTR Yogyakarta dan promo. Datanya masuk ke panel admin.
- **Test drive**: form wajib (unit, nama, telepon, email, alamat lengkap, kota, tanggal, jam, lokasi, SIM A, persetujuan data).
- **Admin** (menu di bottom bar): ubah harga per varian, kelola promo, kelola galeri (URL atau unggah foto), lihat & unduh CSV data customer dan permintaan test drive (dengan status).
- **PWA**: bisa di-"Add to Home Screen", tampilan aplikasi bisa dibuka offline.

## Dua mode

| | Mode demo (bawaan) | Mode online (Supabase) |
|---|---|---|
| Cara aktif | `supabaseUrl` di `config.js` kosong | isi `supabaseUrl` & `supabaseAnonKey` |
| Data customer, harga, promo | tersimpan di browser yang dipakai saja | tersimpan di database, terkumpul ke admin |
| Login admin | email/password di `config.js` (tidak aman, hanya untuk mencoba) | Supabase Auth (password tidak ada di kode) |
| AI search | mesin jawaban lokal dari data spesifikasi | Claude lewat Edge Function, jatuh ke mesin lokal jika gagal |

Mode demo hanya untuk mencoba tampilan. **Untuk dipakai customer, aktifkan mode online.**

## Langkah 1: coba cepat (5 menit)

1. Buka https://app.netlify.com/drop lalu seret folder `gwm-pwa` ke halaman itu.
2. Buka link yang diberikan. Login admin demo: `admin@gwmjogja.com` / `admin123`.

## Langkah 2: database & login admin (Supabase, gratis)

1. Buat akun dan project di https://supabase.com (region Singapore).
2. **SQL Editor > New query**, tempel isi `supabase/schema.sql`, klik **Run**.
3. **Authentication > Sign In / Providers**: matikan "Allow new users to sign up".
4. **Authentication > Users > Add user > Create new user**: email `admin@gwmjogja.com`, password kuat (disarankan bukan `admin123`), centang "Auto confirm".
   Admin lain: tambah user baru, lalu jalankan `insert into admins (email) values ('email@baru.com');`.
5. **Project Settings > API**: salin *Project URL* dan *anon public key* ke `config.js` (`supabaseUrl`, `supabaseAnonKey`). Kosongkan `demoAdmin` jika mau.
6. Upload ulang folder ke hosting (Netlify, Vercel, Cloudflare Pages, atau hosting sendiri dengan HTTPS).

Keamanan data: tabel customer dan test drive hanya bisa dibaca akun admin (Row Level Security). Customer hanya bisa mengirim data. Harga & promo hanya bisa diambil oleh browser yang sudah mengisi data.

## Langkah 3: AI search dengan Claude (opsional)

1. Buat API key di https://console.anthropic.com (Settings > API Keys).
2. Pasang Supabase CLI (https://supabase.com/docs/guides/cli), lalu di folder `gwm-pwa`:
   ```
   supabase login
   supabase link --project-ref <ID-PROJECT>
   supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
   supabase secrets set ALLOWED_ORIGIN=https://domain-anda.com
   supabase functions deploy ai-search --no-verify-jwt
   ```
3. Model bawaan `claude-opus-5-5` (effort rendah). Untuk biaya lebih murah: `supabase secrets set AI_MODEL=claude-haiku-5-5`.

Tanpa langkah ini, AI search tetap berjalan memakai mesin jawaban lokal.

## Langkah 4: artikel & SEO

Website sudah berisi **10 artikel bawaan** (folder `artikel/`, halaman HTML statis yang bisa dibaca Google) dan menu **Artikel** di aplikasi. Admin bisa menulis artikel baru di **Admin > Artikel & AI**:
- **AI pembuat artikel**: isi topik, kata kunci, unit, panjang, dan gaya bahasa, lalu klik "Buat draf artikel". AI menulis judul, slug, meta description, kata kunci, dan isi berdasarkan data resmi unit. Selalu periksa sebelum diterbitkan.
- **Cek SEO** otomatis: panjang judul & meta description, kata kunci di judul/pembuka, subjudul, jumlah kata, tautan internal, gambar sampul.
- Status **Draf** atau **Terbitkan**.

Agar artikel buatan admin punya halaman sendiri (`/artikel/judul-artikel/`) yang bisa dibaca Google, plus `sitemap.xml` dan `robots.txt` otomatis, website perlu di-hosting di **Netlify dengan Edge Functions**:
1. Jalankan SQL `supabase/schema.sql` (sudah termasuk tabel artikel). Jika schema lama sudah pernah dijalankan, cukup jalankan `supabase/articles.sql`.
2. Deploy AI artikel: `supabase functions deploy ai-article` (JWT tetap aktif; hanya admin yang bisa memakai).
3. Di Netlify: **Site configuration > Environment variables**, tambahkan `SUPABASE_URL` dan `SUPABASE_ANON_KEY` (nilai sama dengan `config.js`).
4. Deploy dengan Netlify CLI dari folder `gwm-pwa` (Netlify Drop tidak menjalankan Edge Functions):
   ```
   npm install -g netlify-cli
   netlify login
   netlify deploy --prod --dir .
   ```
5. Isi `siteUrl` di `config.js` dengan domain Anda, lalu daftarkan `https://domain-anda.com/sitemap.xml` di Google Search Console.

Di hosting selain Netlify: 10 artikel bawaan tetap jalan sebagai halaman statis (jalankan `SITE_URL=https://domain-anda.com node tools/build-articles.mjs` untuk membuat `sitemap.xml`), tetapi artikel buatan admin hanya tampil di dalam aplikasi dan kurang optimal untuk SEO. Untuk itu set `articlePages: false` di `config.js`.

Tips SEO: terbitkan 1-2 artikel per minggu, fokus satu kata kunci per artikel (mis. "mobil listrik jogja", "suv hybrid jogja"), dan tautkan artikel ke halaman test drive/harga.

## Mengubah konten

- **Logo**: simpan file logo di `icons/logo.png`, lalu ubah `logoUrl` di `config.js` menjadi `"icons/logo.png"`.
- **Nomor WhatsApp / nama dealer**: `config.js` (`whatsapp` sudah diisi 6285141240784; dipakai tombol WA melayang, aksi cepat, dan footer).
- **Video banner TANK 500 (slide 1)**: isi `heroVideo` di `config.js`.
  - Paling bagus: simpan file video di `media/tank-500.mp4` (MP4 H.264, 1920x1080, tanpa suara, sebaiknya di bawah 15 MB) lalu isi `heroVideo: "media/tank-500.mp4"`.
  - Atau link YouTube: `heroVideo: "https://www.youtube.com/watch?v=..."`, dengan `heroVideoStart` / `heroVideoEnd` (detik) untuk memilih potongan. Saat ini: video Tank 500 menit 1:00-1:10, diputar tanpa suara dan berulang.
  - Jika kosong, slide 1 memakai foto TANK 500 dengan gerakan zoom pelan. Slide video tampil 15 detik, slide gambar 6 detik.
- **Spesifikasi unit / unit baru**: `units.js`, lalu perbarui juga `supabase/functions/ai-search/units.json` dan `lib/units.json` (data yang dibaca AI dan halaman artikel).
- **Artikel bawaan**: `lib/articles-seed.mjs`, lalu jalankan `node tools/build-articles.mjs`.
- **Harga, promo, galeri**: dari panel admin.
- Setelah mengubah file, naikkan versi `CACHE` di `sw.js` (mis. `gwm-jogja-v2`) agar pengguna mendapat versi baru.

## Catatan

- Foto default dimuat langsung dari gwmauto.co.id. Jika suatu saat tidak tampil, unggah foto sendiri dari panel admin > Galeri.
- Beberapa data tidak dicantumkan di situs resmi (mis. garansi ORA 03, spesifikasi mesin diesel); tertulis "Hubungi dealer" atau "Lihat brosur resmi".
- Data customer adalah data pribadi (UU PDP). Form sudah meminta persetujuan; batasi akses admin dan hapus data yang tidak diperlukan.
