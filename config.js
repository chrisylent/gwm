// Pengaturan aplikasi. Isi supabaseUrl & supabaseAnonKey setelah membuat project Supabase
// (lihat README.md). Selama dua nilai ini kosong, aplikasi berjalan dalam MODE DEMO:
// data hanya tersimpan di browser yang sedang dipakai dan tidak terkumpul ke admin lain.
window.GWM_CONFIG = {
  dealerName: "GWM Jogja",
  siteUrl: "",
  articlePages: true,      // true jika hosting Netlify (artikel admin punya halaman SEO sendiri)             // alamat website, mis. "https://gwmjogja.com" (untuk sitemap & SEO artikel)
  // Ganti dengan file logo Anda, mis. "icons/logo.png". Jika gagal dimuat, nama dealer yang tampil.
  logoUrl: "https://www.gwmauto.co.id/media/mj5j30z5/standard-color-logo-horizontal-combination.png",
  whatsapp: "6285141240784", // nomor WA dealer (format 62...), dipakai tombol WhatsApp
  // Video sinematik TANK 500 untuk slide pertama banner. Isi salah satu:
  //  - file video sendiri (paling bagus & cepat), mis. "media/tank-500.mp4" (MP4 H.264, 1920x1080, < 15 MB, tanpa suara)
  //  - link YouTube, mis. "https://www.youtube.com/watch?v=XXXXXXXXXXX" (diputar tanpa suara & berulang)
  // Jika kosong, slide pertama memakai foto TANK 500 dengan gerakan zoom pelan.
  heroVideo: "https://www.youtube.com/watch?v=8n9Potg0wyw",
  heroVideoStart: 60,      // detik mulai (1:00), khusus link YouTube
  heroVideoEnd: 70,        // detik selesai (1:10), lalu diulang dari heroVideoStart
  supabaseUrl: "",         // contoh: https://abcdefgh.supabase.co
  supabaseAnonKey: "",     // "anon public" key dari Supabase > Project Settings > API
  // Hanya dipakai di MODE DEMO. Di mode Supabase, login admin memakai Supabase Auth
  // sehingga password tidak tersimpan di kode.
  demoAdmin: { email: "admin@gwmjogja.com", password: "admin123" }
};
