// Service worker: app shell bisa dibuka offline; data (harga, promo, leads) selalu dari server.
const CACHE = "gwm-jogja-v6";
const SHELL = ["./", "index.html", "styles.css", "app.js", "config.js", "units.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "lib/articles-lib.mjs", "lib/articles-seed.mjs"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname.endsWith("supabase.co")) return; // jangan cache data API
  if (url.origin === location.origin) {
    // network-first untuk file aplikasi agar update cepat terlihat
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); return r; }).catch(() => caches.match(req).then(r => r || caches.match("index.html"))));
  } else if (req.destination === "image") {
    // foto unit: cache-first
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put(req, c)); return res; })));
  }
});
