// Pengaturan aplikasi. Isi supabaseUrl & supabaseAnonKey setelah membuat project Supabase
// (lihat README.md). Selama dua nilai ini kosong, aplikasi berjalan dalam MODE DEMO:
// data hanya tersimpan di browser yang sedang dipakai dan tidak terkumpul ke admin lain.
window.GWM_CONFIG = {
  dealerName: "GWM Jogja",
  // Ganti dengan file logo Anda, mis. "icons/logo.png". Jika gagal dimuat, nama dealer yang tampil.
  logoUrl: "https://www.gwmauto.co.id/media/mj5j30z5/standard-color-logo-horizontal-combination.png",
  whatsapp: "",            // nomor WA dealer, format 628xxxxxxxxxx (opsional, untuk tombol chat)
  supabaseUrl: "",         // contoh: https://abcdefgh.supabase.co
  supabaseAnonKey: "",     // "anon public" key dari Supabase > Project Settings > API
  // Hanya dipakai di MODE DEMO. Di mode Supabase, login admin memakai Supabase Auth
  // sehingga password tidak tersimpan di kode.
  demoAdmin: { email: "admin@gwmjogja.com", password: "admin123" }
};
