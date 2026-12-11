// Data unit GWM. Sumber: gwmauto.co.id (halaman model & Warranty Coverage), dicek Desember 2026.
// Harga TIDAK disimpan di sini: harga OTR Yogyakarta diatur admin lewat panel admin.
// Angka bertanda "(klaim)" adalah klaim pabrikan.
const M = "https://www.gwmauto.co.id/media/";
window.GWM_UNITS = [
  {
    id: "ora-03", brand: "ORA", name: "ORA 03", type: "BEV", typeLabel: "Listrik (BEV)",
    hero: M + "wwqdy1id/verdant-green-1.png",
    range: "400 km (NEDC, klaim)", rangeKm: 400,
    battery: "47,8 kWh LFP (Lithium Iron Phosphate)",
    charging: "DC fast charging hingga 69 kW (CCS2), 30-80% sekitar 30 menit (klaim)",
    power: "105 kW, torsi 210 Nm (motor PMSM)", drive: "Penggerak roda depan, transmisi tunggal",
    seats: 5, dimensions: "4.235 x 1.825 x 1.596 mm, wheelbase 2.650 mm",
    warranty: { vehicle: "Hubungi dealer", battery: "Hubungi dealer", service: "Hubungi dealer" },
    features: ["Rating keselamatan 5 bintang Euro NCAP", "15 fitur ADAS Level 2", "Panoramic sunroof", "Velg alloy 18 inci", "Desain retro-futuristik dua warna"],
    variants: [{ id: "ora-03", name: "ORA 03 BEV" }],
    gallery: ["24bf2nkv/web-banner.jpg", "wwqdy1id/verdant-green-1.png", "j5eiyhsl/08eksterior.png", "p4mfoocs/gallery-1-1.png", "u1ujpd45/gallery-2-1.png", "p1yczfx4/gallery-3-1.png", "jiuopq1c/09interior.png", "4p1ljm2y/interior_ora_1.png", "hezjkmek/interior_ora_2.png", "synly5ko/banner-feature-ora.jpg"],
    source: "https://www.gwmauto.co.id/id/vehicles/gwm/ora-03-bev/"
  },
  {
    id: "jolion-hev", brand: "HAVAL", name: "HAVAL JOLION Hybrid", type: "HEV", typeLabel: "Hybrid (HEV)",
    hero: M + "hakeanfd/grey.png",
    range: "Tidak perlu dicas; mode EV otomatis di kecepatan rendah", rangeKm: null,
    battery: "Baterai hybrid SVOLT", charging: "Tidak perlu dicas (self-charging hybrid)",
    power: "187 hp, torsi 375 Nm (GW4G15H + HEV)", drive: "Penggerak roda depan, DHT series-parallel",
    seats: 5, dimensions: "4.472 x 1.841 x 1.619 mm, wheelbase 2.700 mm",
    warranty: { vehicle: "7 tahun / 200.000 km", battery: "8 tahun / 200.000 km (baterai hybrid)", service: "3 tahun / 30.000 km perawatan berkala (suku cadang maks. 2 tahun)" },
    features: ["Rating keselamatan 5 bintang ANCAP", "20 fitur ADAS", "Kamera 360 derajat", "Panoramic sunroof", "Bagasi 390 L, hingga 1.133 L"],
    variants: [{ id: "jolion-hev", name: "JOLION HEV" }, { id: "jolion-ultra-hev", name: "JOLION Ultra HEV" }],
    gallery: ["tasijrll/banner-section-jolion.jpg", "hakeanfd/grey.png", "3zoj5hdl/exterior_jol_1.png", "sgdajsbg/exterior_jol_2.png", "wpraefk4/interior_jol_1.png", "hl2dubyi/interior_jol_2.png", "sovn43dh/info-card-1.jpg", "h50mlyl4/info-card-2.jpg", "ncga0qvz/info-card-3.jpg"],
    source: "https://www.gwmauto.co.id/id/vehicles/gwm/haval-jolion-hybrid/"
  },
  {
    id: "wey-g9", brand: "WEY", name: "WEY G9 Hi4", type: "PHEV", typeLabel: "Plug-in Hybrid & Hybrid",
    hero: M + "zfsgxnjg/wey-g9-nebula-black-2.png",
    range: "PHEV: hingga 170 km mode listrik di dalam kota (klaim). HEV: sekitar 15 km/l (klaim)", rangeKm: 170,
    battery: "PHEV: baterai besar untuk dicas, rating 5 bintang C-EVFI. HEV: 1,67 kWh",
    charging: "PHEV: DC hingga 60 kW (30-80% sekitar 26 menit, klaim), AC 6,6 kW, V2L 3,3 kW",
    power: "PHEV 325 kW, HEV 263 kW (tenaga sistem maksimum)", drive: "Hi4 (Hybrid Intelligent 4WD), AWD",
    seats: 7, dimensions: "MPV premium, kursi kapten baris kedua",
    warranty: { vehicle: "6 tahun / 200.000 km", battery: "8 tahun / 200.000 km", service: "Gratis servis & suku cadang 6 tahun / 60.000 km" },
    features: ["Kursi baris kedua zero-gravity dengan pijat & ventilasi", "Audio 21 speaker", "Kulkas dingin & hangat dua arah (PHEV)", "Layar tengah 14,6 inci", "20+ fitur ADAS Level 2"],
    variants: [{ id: "wey-g9-hev", name: "WEY G9 Hi4 HEV" }, { id: "wey-g9-phev", name: "WEY G9 Hi4 PHEV" }],
    gallery: ["fy5evkt0/kv-wey-website-main-kv-1920x720.png", "zfsgxnjg/wey-g9-nebula-black-2.png", "zcnalirj/ext-grille.png", "vr0itpl2/ext3-18-alloy-wheel.png", "rltfl4li/ext-taillights.png", "24ipv433/int2-seatback-folding-tray-table-1.png", "zr5fitvr/int-double-opening-cold-and-warm-refrigerator-1.png", "kx5fxmm5/int3-21-speaker-peak-power-cinema-level-audio-1.png", "wlbmf1mq/hi4-technology-ind-1920-x-810.png", "xsvcgrvb/road-mode.png"],
    source: "https://www.gwmauto.co.id/id/vehicles/gwm/wey-g9-hi4/"
  },
  {
    id: "tank-300-hev", brand: "TANK", name: "TANK 300 Hybrid", type: "HEV", typeLabel: "Hybrid (HEV)",
    hero: M + "3mrjmgc2/grey.png",
    range: "Tidak perlu dicas (hybrid)", rangeKm: null,
    battery: "Baterai hybrid, garansi 8 tahun", charging: "Tidak perlu dicas",
    power: "255 kW (342 hp), torsi 648 Nm (2.0T Turbo Hybrid)", drive: "4WD dengan penguncian diferensial depan & belakang, transmisi 9HAT",
    seats: 5, dimensions: "4.760 x 1.930 x 1.903 mm, wheelbase 2.750 mm",
    warranty: { vehicle: "7 tahun / 200.000 km", battery: "8 tahun / 200.000 km (baterai hybrid)", service: "3 tahun / 30.000 km perawatan berkala" },
    features: ["Triple lock & Crawl Control", "9 mode berkendara", "Sudut serang 33°, sudut lepas 34°", "Jok kulit Nappa", "Ban AT 265/65 R17"],
    variants: [{ id: "tank-300-hev", name: "TANK 300 HEV" }],
    gallery: ["o21igtut/banner-section-tank-300.jpg", "3mrjmgc2/grey.png", "ejdkvtie/exterior_300_1.png", "hmldzckz/exterior_300_2.png", "sxpncyez/interior_300_1.png", "n3bnao02/interior_300_2.png", "fnvjt5d3/banner-feature-tank-300.jpg", "p03paq2q/info-card-1.jpg", "fzmmqtcj/info-card-2.jpg", "rsfhiv23/info-card-3.jpg"],
    source: "https://www.gwmauto.co.id/id/vehicles/gwm/tank-300-hybrid/"
  },
  {
    id: "tank-300-diesel", brand: "TANK", name: "TANK 300 Diesel", type: "Diesel", typeLabel: "Diesel",
    hero: M + "w1tdqrqj/tank-300_web.png",
    range: "Mesin diesel, tidak perlu dicas", rangeKm: null,
    battery: "Tidak ada (mesin diesel)", charging: "Tidak perlu dicas",
    power: "Diesel bertenaga (detail di brosur resmi)", drive: "Pilihan 4x2 dan 4x4",
    seats: 5, dimensions: "Lihat brosur resmi",
    warranty: { vehicle: "7 tahun / 200.000 km", battery: "-", service: "3 tahun / 30.000 km perawatan berkala" },
    features: ["Pilihan 4x2 dan 4x4", "Tampilan mewah", "Teknologi pintar", "Paket GWM Adventure"],
    variants: [{ id: "tank-300-diesel-4x2", name: "TANK 300 Diesel 4x2" }, { id: "tank-300-diesel-4x4", name: "TANK 300 Diesel 4x4" }],
    gallery: ["uysg41zu/home-banner-1920x720-px.jpg", "w1tdqrqj/tank-300_web.png", "niljz4rp/gallery-7.jpg", "lfelaj1k/gallery-4.jpg", "ms5n20kb/gallery-5.jpg", "fb3bmjwm/gallery-2.jpg", "cdqhlav2/power-diesel.jpg", "py3hbgwt/luxury-presence.jpg", "cozif2m0/intelligent-technology-1.jpg"],
    source: "https://www.gwmauto.co.id/id/vehicles/gwm/tank-300-diesel/"
  },
  {
    id: "tank-500-hev", brand: "TANK", name: "TANK 500 Hybrid", type: "HEV", typeLabel: "Hybrid (HEV)",
    hero: M + "aotneou3/grey.png",
    range: "Tidak perlu dicas (hybrid)", rangeKm: null,
    battery: "Baterai hybrid, garansi 8 tahun", charging: "Tidak perlu dicas",
    power: "342 hp, torsi 648 Nm (2.0L Turbo HEV)", drive: "Intelligent 4WD, transmisi 9HAT",
    seats: 7, dimensions: "4.928 x 1.934 x 1.905 mm, wheelbase 2.850 mm",
    warranty: { vehicle: "7 tahun / 200.000 km", battery: "8 tahun / 200.000 km (baterai hybrid)", service: "3 tahun / 30.000 km perawatan berkala" },
    features: ["All Terrain Control 11 mode + mode expert", "Jok Nappa dengan pendingin & pijat", "7 penumpang", "SUV ladder-frame mewah"],
    variants: [{ id: "tank-500-hev", name: "TANK 500 HEV" }],
    gallery: ["jqqdb4n1/banner-section-tank-500.jpg", "aotneou3/grey.png", "pv5pqc1n/exterior_500_1.png", "ibrnthm0/exterior_500_2.png", "l4wok11q/interior_500_1.png", "ncjpoqwj/interior_500_2.png", "10yfy10x/banner-feature-tank-500.jpg", "wn2hwhcn/info-card-1.jpg", "xtpnjtcq/info-card-2.jpg", "n0xlablm/info-card-3.jpg"],
    source: "https://www.gwmauto.co.id/id/vehicles/great-wall-motors/tank-500-hev/"
  },
  {
    id: "tank-500-diesel", brand: "TANK", name: "TANK 500 Diesel", type: "Diesel", typeLabel: "Diesel",
    hero: M + "4svp0mx0/01banner-section-tank-500-diesel.png",
    range: "Mesin diesel, tidak perlu dicas", rangeKm: null,
    battery: "Tidak ada (mesin diesel)", charging: "Tidak perlu dicas",
    power: "Diesel 4x4 off-road (detail di brosur resmi)", drive: "Pilihan 4x2 dan 4x4",
    seats: 7, dimensions: "Lihat brosur resmi",
    warranty: { vehicle: "7 tahun / 200.000 km", battery: "-", service: "3 tahun / 30.000 km perawatan berkala" },
    features: ["Rating keselamatan 5 bintang ANCAP", "Kamera 540 derajat", "Smart parking & ADAS", "Kabin senyap & kontrol kualitas udara"],
    variants: [{ id: "tank-500-diesel-4x2", name: "TANK 500 Diesel 4x2" }, { id: "tank-500-diesel-4x4", name: "TANK 500 Diesel 4x4" }],
    gallery: ["4svp0mx0/01banner-section-tank-500-diesel.png", "qmilr2xc/02model-stats-white.png", "av2hocud/03info-card-stylist.png", "ae3mglzc/04info-card-smart.png", "4i2jeqir/05info-card-superior.png"],
    source: "https://www.gwmauto.co.id/id/vehicles/gwm/tank-500-diesel/"
  }
].map(u => ({ ...u, gallery: u.gallery.map(p => M + p) }));
