{
const CFG = window.GWM_CONFIG || {};
const UNITS = window.GWM_UNITS || [];
const byId = Object.fromEntries(UNITS.map(u => [u.id, u]));
const variants = UNITS.flatMap(u => u.variants.map(v => ({ ...v, unit_id: u.id })));
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const safeUrl = u => /^(https:\/\/|data:image\/)/.test(String(u || "")) ? String(u) : "";
const rupiah = n => n == null || n === "" ? "Hubungi sales" : "Rp " + Number(n).toLocaleString("id-ID");
const fmtDate = d => d ? new Date(d).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: d.length > 10 ? "short" : undefined }) : "-";
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
let toastT;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 3200); }
const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const normPhone = p => { let d = String(p).replace(/[^\d+]/g, ""); if (d.startsWith("+62")) d = "0" + d.slice(3); else if (d.startsWith("62")) d = "0" + d.slice(2); return d; };
const validPhone = p => /^08\d{7,12}$/.test(normPhone(p));

/* ---------------- STORE: Supabase atau mode demo (localStorage) ---------------- */
const useSupa = !!(CFG.supabaseUrl && CFG.supabaseAnonKey);
let sb = null;
async function supa() {
  if (sb) return sb;
  for (let i = 0; i < 50 && !window.supabase; i++) await new Promise(r => setTimeout(r, 100));
  if (!window.supabase) throw new Error("Library Supabase gagal dimuat. Periksa koneksi internet.");
  sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey);
  return sb;
}
const chk = ({ data, error }) => { if (error) throw new Error(error.message); return data; };

const Local = {
  db: k => ls.get("gwm_demo_" + k, []), put: (k, v) => ls.set("gwm_demo_" + k, v),
  async registerLead(d) { const id = uid(); this.put("leads", [{ id, created_at: new Date().toISOString(), ...d }, ...this.db("leads")]); return id; },
  async getOffers(leadId) {
    if (!this.db("leads").some(l => l.id === leadId)) throw new Error("not_registered");
    const t = todayStr();
    return { prices: this.db("prices"), promos: this.db("promos").filter(p => p.active && (!p.valid_until || p.valid_until >= t)) };
  },
  async gallery() { return this.db("gallery"); },
  async addTestDrive(d) { this.put("test_drives", [{ id: uid(), created_at: new Date().toISOString(), status: "baru", ...d }, ...this.db("test_drives")]); },
  async login(email, pw) { if (email.trim().toLowerCase() === CFG.demoAdmin?.email && pw === CFG.demoAdmin?.password) { sessionStorage.setItem("gwm_admin", "1"); return; } throw new Error("Email atau password salah."); },
  async logout() { sessionStorage.removeItem("gwm_admin"); },
  async isAdmin() { return sessionStorage.getItem("gwm_admin") === "1"; },
  async listLeads() { return this.db("leads"); },
  async deleteLead(id) { this.put("leads", this.db("leads").filter(x => x.id !== id)); },
  async listTestDrives() { return this.db("test_drives"); },
  async setTdStatus(id, status) { this.put("test_drives", this.db("test_drives").map(x => x.id === id ? { ...x, status } : x)); },
  async deleteTd(id) { this.put("test_drives", this.db("test_drives").filter(x => x.id !== id)); },
  async listPrices() { return this.db("prices"); },
  async savePrice(p) { const all = this.db("prices").filter(x => x.variant_id !== p.variant_id); this.put("prices", [...all, { ...p, updated_at: new Date().toISOString() }]); },
  async listPromos() { return this.db("promos"); },
  async savePromo(p) { const all = this.db("promos"); if (p.id) this.put("promos", all.map(x => x.id === p.id ? { ...x, ...p } : x)); else this.put("promos", [{ ...p, id: uid(), created_at: new Date().toISOString() }, ...all]); },
  async deletePromo(id) { this.put("promos", this.db("promos").filter(x => x.id !== id)); },
  async addImage(unit_id, url) { this.put("gallery", [...this.db("gallery"), { id: uid(), unit_id, url, sort: Date.now() }]); },
  async uploadImage(unit_id, file) {
    if (file.size > 1.5e6) throw new Error("Di mode demo, ukuran foto maksimal 1,5 MB.");
    const url = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
    await this.addImage(unit_id, url);
  },
  async deleteImage(id) { this.put("gallery", this.db("gallery").filter(x => x.id !== id)); },
  async resetGallery(unit_id) { this.put("gallery", this.db("gallery").filter(x => x.unit_id !== unit_id)); },
  async ai() { return null; },
  async listArticles() { return this.db("articles").filter(a => a.status === "published"); },
  async adminArticles() { return [...this.db("articles")].sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at))); },
  async saveArticle(a) {
    const now = new Date().toISOString(), all = this.db("articles"), old = all.find(x => x.id === a.id);
    const row = { ...old, ...a, id: a.id || uid(), updated_at: now, published_at: old?.published_at || (a.status === "published" ? now : null) };
    this.put("articles", old ? all.map(x => x.id === row.id ? row : x) : [row, ...all]);
  },
  async deleteArticle(id) { this.put("articles", this.db("articles").filter(x => x.id !== id)); },
  async aiArticle() { return null; }
};

const Supa = {
  async registerLead(d) { const c = await supa(); return chk(await c.rpc("register_lead", { p_name: d.name, p_email: d.email, p_whatsapp: d.whatsapp, p_instagram: d.instagram || null, p_facebook: d.facebook || null, p_tiktok: d.tiktok || null, p_consent: !!d.consent })); },
  async getOffers(leadId) { const c = await supa(); return chk(await c.rpc("get_offers", { p_lead: leadId })) || { prices: [], promos: [] }; },
  async gallery() { const c = await supa(); return chk(await c.from("gallery").select("*").order("sort")); },
  async addTestDrive(d) { const c = await supa(); chk(await c.from("test_drives").insert(d)); },
  async login(email, pw) {
    const c = await supa(); const { error } = await c.auth.signInWithPassword({ email: email.trim(), password: pw });
    if (error) throw new Error("Email atau password salah.");
    if (!(await this.isAdmin())) { await c.auth.signOut(); throw new Error("Akun ini bukan admin."); }
  },
  async logout() { const c = await supa(); await c.auth.signOut(); },
  async isAdmin() { const c = await supa(); const { data } = await c.auth.getSession(); if (!data.session) return false; const r = await c.rpc("is_admin"); return r.data === true; },
  async listLeads() { const c = await supa(); return chk(await c.from("leads").select("*").order("created_at", { ascending: false })); },
  async deleteLead(id) { const c = await supa(); chk(await c.from("leads").delete().eq("id", id)); },
  async listTestDrives() { const c = await supa(); return chk(await c.from("test_drives").select("*").order("created_at", { ascending: false })); },
  async setTdStatus(id, status) { const c = await supa(); chk(await c.from("test_drives").update({ status }).eq("id", id)); },
  async deleteTd(id) { const c = await supa(); chk(await c.from("test_drives").delete().eq("id", id)); },
  async listPrices() { const c = await supa(); return chk(await c.from("prices").select("*")); },
  async savePrice(p) { const c = await supa(); chk(await c.from("prices").upsert({ ...p, updated_at: new Date().toISOString() })); },
  async listPromos() { const c = await supa(); return chk(await c.from("promos").select("*").order("created_at", { ascending: false })); },
  async savePromo(p) { const c = await supa(); const { id, ...rest } = p; chk(id ? await c.from("promos").update(rest).eq("id", id) : await c.from("promos").insert(rest)); },
  async deletePromo(id) { const c = await supa(); chk(await c.from("promos").delete().eq("id", id)); },
  async addImage(unit_id, url) { const c = await supa(); chk(await c.from("gallery").insert({ unit_id, url, sort: Date.now() % 2e9 })); },
  async uploadImage(unit_id, file) {
    const c = await supa(); const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `${unit_id}/${Date.now()}.${ext}`;
    chk(await c.storage.from("gallery").upload(path, file, { contentType: file.type, upsert: false }));
    const { data } = c.storage.from("gallery").getPublicUrl(path);
    await this.addImage(unit_id, data.publicUrl);
  },
  async deleteImage(id) { const c = await supa(); chk(await c.from("gallery").delete().eq("id", id)); },
  async resetGallery(unit_id) { const c = await supa(); chk(await c.from("gallery").delete().eq("unit_id", unit_id)); },
  async listArticles() { const c = await supa(); return chk(await c.from("articles").select("slug,title,description,cover,unit_id,body,keywords,published_at,updated_at,status").eq("status", "published").order("published_at", { ascending: false }).limit(200)); },
  async adminArticles() { const c = await supa(); return chk(await c.from("articles").select("*").order("updated_at", { ascending: false })); },
  async saveArticle(a) { const c = await supa(); const { id, ...rest } = a; rest.unit_id = rest.unit_id || null; rest.cover = rest.cover || null; chk(id ? await c.from("articles").update(rest).eq("id", id) : await c.from("articles").insert(rest)); },
  async deleteArticle(id) { const c = await supa(); chk(await c.from("articles").delete().eq("id", id)); },
  async aiArticle(params) {
    const c = await supa(); const { data, error } = await c.functions.invoke("ai-article", { body: params });
    if (error) throw new Error("AI belum aktif atau gagal (" + (error.context?.status || error.message) + "). Lihat README langkah 3.");
    if (data?.error) throw new Error("AI: " + data.error);
    return data;
  },
  async ai(question) {
    const r = await fetch(CFG.supabaseUrl + "/functions/v1/ai-search", { method: "POST", headers: { "Content-Type": "application/json", apikey: CFG.supabaseAnonKey, Authorization: "Bearer " + CFG.supabaseAnonKey }, body: JSON.stringify({ question }) });
    if (!r.ok) throw new Error("AI tidak tersedia (" + r.status + ")");
    return r.json();
  }
};
const store = useSupa ? Supa : Local;

/* ---------------- HEADER ---------------- */
{
  const img = $("#logo"), txt = $("#brandText");
  txt.textContent = CFG.dealerName || "GWM Jogja";
  if (CFG.logoUrl) { img.onload = () => { img.hidden = false; txt.hidden = true; img.alt = CFG.dealerName || "GWM"; }; img.src = CFG.logoUrl; }
  $("#modeBadge").hidden = useSupa;
}

/* ---------------- GALERI ---------------- */
let galleryRows = [];
const galleryFor = id => { const own = galleryRows.filter(g => g.unit_id === id).map(g => g.url); return own.length ? own : byId[id].gallery; };
async function loadGallery() { try { galleryRows = await store.gallery() || []; } catch (e) { galleryRows = []; } renderGrid(); }

function openGallery(id) {
  const u = byId[id], imgs = galleryFor(id).map(safeUrl).filter(Boolean);
  $("#galTitle").textContent = u.name;
  $("#galTrack").innerHTML = imgs.map((s, i) => `<figure><img src="${esc(s)}" alt="${esc(u.name)} foto ${i + 1}" loading="${i < 2 ? "eager" : "lazy"}" onerror="this.replaceWith(Object.assign(document.createElement('figcaption'),{textContent:'Foto tidak dapat dimuat'}))"></figure>`).join("");
  $("#galCount").textContent = `1 / ${imgs.length}`;
  showModal("#galleryModal"); $("#galTrack").scrollLeft = 0; $("#galTrack").focus();
}
function galStep(d) { const t = $("#galTrack"); t.scrollBy({ left: d * t.clientWidth, behavior: "smooth" }); }
$("#galPrev").onclick = () => galStep(-1);
$("#galNext").onclick = () => galStep(1);
$("#galTrack").addEventListener("keydown", e => { if (e.key === "ArrowLeft") galStep(-1); if (e.key === "ArrowRight") galStep(1); });
$("#galTrack").addEventListener("scroll", () => { const t = $("#galTrack"); const n = t.children.length; $("#galCount").textContent = `${Math.min(n, Math.round(t.scrollLeft / Math.max(1, t.clientWidth)) + 1)} / ${n}`; }, { passive: true });

let lastFocus = null;
function showModal(sel) { lastFocus = document.activeElement; $(sel).hidden = false; document.body.style.overflow = "hidden"; }
function hideModal(m) { m.hidden = true; document.body.style.overflow = ""; lastFocus?.focus?.(); }
$$(".modal").forEach(m => { m.addEventListener("click", e => { if (e.target === m || e.target.closest("[data-close]")) hideModal(m); }); });
document.addEventListener("keydown", e => { if (e.key === "Escape") $$(".modal:not([hidden])").forEach(hideModal); });

/* ---------------- GRID UNIT ---------------- */
let filterType = "", filterText = "", aiIds = null;
const short = s => String(s).split(/[(;]/)[0].trim();
function statVals(u) {
  return [
    ["Jarak tempuh", u.rangeKm ? `${u.rangeKm} km${u.type === "PHEV" ? " (listrik)" : ""}` : (u.type === "Diesel" ? "Diesel" : "Hybrid")],
    ["Baterai", u.type === "Diesel" ? "-" : (u.id === "ora-03" ? "47,8 kWh" : u.type === "PHEV" ? "Plug-in" : "Hybrid")],
    ["Garansi", short(u.warranty.vehicle)]
  ];
}
const hayOf = u => [u.name, u.brand, u.typeLabel, u.range, u.battery, u.charging, u.power, u.drive, u.seats + " penumpang", ...u.features].join(" ").toLowerCase();
function matchesText(u, q, phrase) {
  if (!q) return true;
  q = q.toLowerCase();
  return phrase ? hayOf(u).includes(q) : q.split(/\s+/).every(w => hayOf(u).includes(w));
}
function renderGrid() {
  const phrase = !!filterText && UNITS.some(u => hayOf(u).includes(filterText.toLowerCase()));
  const list = UNITS.filter(u => (!filterType || u.type === filterType || (filterType === "HEV" && u.type === "PHEV")) && matchesText(u, filterText, phrase) && (!aiIds || aiIds.includes(u.id)));
  $("#grid").innerHTML = list.map(u => {
    const n = galleryFor(u.id).length;
    return `<article class="card" id="u-${u.id}">
      <button class="photo" data-gal="${u.id}" aria-label="Buka galeri foto ${esc(u.name)}">
        <span class="ph">${esc(u.name)}</span>
        <img src="${esc(safeUrl(galleryRows.find(g => g.unit_id === u.id)?.url) || u.hero)}" alt="${esc(u.name)}" loading="lazy" onload="this.previousElementSibling.hidden=true" onerror="this.remove()">
        <span class="count">${n} foto</span>
      </button>
      <div class="body">
        <div class="kicker">${esc(u.brand)} · ${esc(u.typeLabel)} · ${u.seats} penumpang</div>
        <h3>${esc(u.name)}</h3>
        <div class="stats">${statVals(u).map(([k, v]) => `<div class="stat"><b>${k}</b><span>${esc(v)}</span></div>`).join("")}</div>
        <div class="actions"><button class="link" data-detail="${u.id}">Jelajahi</button><button class="btn dark" data-td="${u.id}">Test drive</button></div>
      </div></article>`;
  }).join("");
  $("#empty").hidden = list.length > 0;
}
function goTestDrive(id) { $("#tdUnit").value = id || ""; location.hash = "test-drive"; }
function openDetail(id) {
  const u = byId[id], imgs = galleryFor(id).map(safeUrl).filter(Boolean);
  $("#detailBody").innerHTML = `<div class="sheethead"><div><p class="eyebrow" style="margin:0">${esc(u.brand)} · ${esc(u.typeLabel)}</p><h3 id="detTitle">${esc(u.name)}</h3></div><button class="x" data-close aria-label="Tutup">✕</button></div>
    <div class="detGrid">
      <div>
        <button class="photo" data-gal="${u.id}" aria-label="Buka galeri foto"><span class="ph">${esc(u.name)}</span><img src="${esc(imgs[0] || u.hero)}" alt="${esc(u.name)}" onload="this.previousElementSibling.hidden=true" onerror="this.style.display='none'"><span class="count">${imgs.length} foto</span></button>
        <div class="detStrip">${imgs.slice(1, 5).map(src => `<button data-gal="${u.id}" aria-label="Buka galeri" style="background-image:url('${esc(src).replace(/'/g, "%27")}')"></button>`).join("")}</div>
        <ul class="feat">${u.features.map(f => `<li>${esc(f)}</li>`).join("")}</ul>
      </div>
      <div>
        <dl><dt>Jarak tempuh</dt><dd>${esc(u.range)}</dd><dt>Baterai</dt><dd>${esc(u.battery)}</dd><dt>Pengisian</dt><dd>${esc(u.charging)}</dd><dt>Tenaga</dt><dd>${esc(u.power)}</dd><dt>Penggerak</dt><dd>${esc(u.drive)}</dd><dt>Kapasitas</dt><dd>${u.seats} penumpang</dd><dt>Dimensi</dt><dd>${esc(u.dimensions)}</dd>
        <dt>Garansi</dt><dd>Kendaraan: ${esc(u.warranty.vehicle)}<br>Baterai: ${esc(u.warranty.battery)}<br>Servis: ${esc(u.warranty.service)}</dd></dl>
        <div class="actions" style="margin-top:22px"><button class="btn dark" data-td="${u.id}">Test drive</button><button class="btn" data-price="${u.id}">Lihat harga</button></div>
        <p class="small muted"><a class="muted" href="${esc(u.source)}" target="_blank" rel="noopener">Sumber spesifikasi: gwmauto.co.id</a></p>
      </div>
    </div>`;
  showModal("#detailModal");
}
function unitClicks(e) {
  const g = e.target.closest("[data-gal]"); if (g) return openGallery(g.dataset.gal);
  const d = e.target.closest("[data-detail]"); if (d) return openDetail(d.dataset.detail);
  const p = e.target.closest("[data-price]"); if (p) { $$(".modal:not([hidden])").forEach(hideModal); location.hash = "harga"; return; }
  const t = e.target.closest("[data-td]"); if (t) { $$(".modal:not([hidden])").forEach(hideModal); goTestDrive(t.dataset.td); }
}
$("#grid").addEventListener("click", unitClicks);
$("#detailModal").addEventListener("click", unitClicks);
$("#heroTrack").addEventListener("click", unitClicks);

/* ---------------- HERO CAROUSEL ---------------- */
// Slide 1: video sinematik TANK 500 (config.heroVideo). Slide 2 dst: gambar.
const SLIDES = [
  ["tank-500-hev", "Petualangan bertemu kemewahan.", "SUV 7 penumpang, 342 hp, jok Nappa dengan pijat.", "video"],
  ["ora-03", "Listrik. Retro. Cerdas.", "Jarak tempuh hingga 400 km (NEDC) dengan baterai LFP 47,8 kWh."],
  ["wey-g9", "MPV premium Hi4.", "Hingga 170 km mode listrik (PHEV) dan kabin kelas eksekutif."],
  ["jolion-hev", "Hybrid untuk setiap hari.", "187 hp, 20 fitur ADAS, garansi baterai 8 tahun."],
  ["tank-300-hev", "Siap segala medan.", "342 hp, 4WD dengan triple lock dan 9 mode berkendara."]
];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
function youtubeId(v) {
  const m = String(v || "").match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{11})/) || String(v || "").match(/^([\w-]{11})$/);
  return m ? m[1] : "";
}
function heroMedia(u, kind, i) {
  const poster = esc(u.gallery[0]);
  const img = `<img src="${poster}" alt="" ${i ? 'loading="lazy"' : ""} onerror="this.style.display='none'">`;
  if (kind !== "video") return img;
  const src = String(CFG.heroVideo || "").trim(), yt = youtubeId(src);
  if (yt && !reduced) return img + `<div class="ytWrap"><div id="ytPlayer"></div></div>`;
  if (/^(https:\/\/|[\w./-]+\.(mp4|webm)$)/i.test(src) && !/^javascript:/i.test(src)) return `<video class="heroVideo" src="${esc(src)}" poster="${poster}" ${reduced ? "" : "autoplay"} muted loop playsinline preload="metadata" aria-hidden="true"></video>`;
  return img.replace("<img ", '<img class="kenburns" '); // belum ada video: gambar dengan gerak sinematik pelan
}
$("#heroTrack").innerHTML = SLIDES.map(([id, title, sub, kind], i) => { const u = byId[id]; return `<div class="slide${kind === "video" ? " cine" : ""}" role="group" aria-roledescription="slide" aria-label="${i + 1} dari ${SLIDES.length}">
  <div class="media">${heroMedia(u, kind, i)}</div>
  <div class="slideText"><p class="eyebrow">${esc(u.brand)} · ${esc(u.typeLabel)}</p><h1>${esc(u.name)}</h1><p>${esc(title)} ${esc(sub)}</p>
  <div class="row"><button class="btn solidlight" data-detail="${id}">Jelajahi</button><button class="btn light" data-td="${id}">Test drive</button></div></div></div>`; }).join("");
$("#heroDots").innerHTML = SLIDES.map((_, i) => `<button aria-label="Slide ${i + 1}" data-i="${i}"></button>`).join("");
const heroTrack = $("#heroTrack");
const heroVideoEl = $(".heroVideo");
let ytPlayer = null;
const heroIdx = () => Math.round(heroTrack.scrollLeft / Math.max(1, heroTrack.clientWidth));
const heroGo = i => { const n = SLIDES.length; heroTrack.scrollTo({ left: ((i + n) % n) * heroTrack.clientWidth }); };
let heroLast = -1;
const heroMark = () => {
  const k = heroIdx(); if (k === heroLast) return; heroLast = k;
  $$("#heroDots button").forEach((b, i) => b.classList.toggle("on", i === k));
  if (heroVideoEl && !reduced) { if (k === 0) heroVideoEl.play().catch(() => {}); else heroVideoEl.pause(); }
  if (ytPlayer && ytPlayer.playVideo) { try { k === 0 ? ytPlayer.playVideo() : ytPlayer.pauseVideo(); } catch {} }
};
heroTrack.addEventListener("scroll", heroMark, { passive: true }); heroMark();

// YouTube: putar potongan detik heroVideoStart s.d. heroVideoEnd, tanpa suara, berulang.
if ($("#ytPlayer")) {
  const yt = youtubeId(CFG.heroVideo), vs = Number(CFG.heroVideoStart) || 0, ve = Number(CFG.heroVideoEnd) || 0;
  window.onYouTubeIframeAPIReady = () => {
    ytPlayer = new YT.Player("ytPlayer", {
      videoId: yt, host: "https://www.youtube-nocookie.com",
      playerVars: { autoplay: 1, mute: 1, controls: 0, playsinline: 1, rel: 0, modestbranding: 1, iv_load_policy: 3, disablekb: 1, start: vs, ...(ve > vs ? { end: ve } : {}) },
      events: {
        onReady: e => { e.target.mute(); e.target.seekTo(vs, true); if (heroIdx() === 0) e.target.playVideo(); e.target.getIframe().closest(".slide").classList.add("ytReady"); },
        onStateChange: e => { if (e.data === YT.PlayerState.ENDED) { e.target.seekTo(vs, true); e.target.playVideo(); } }
      }
    });
    if (ve > vs) setInterval(() => { try { if (ytPlayer.getCurrentTime && ytPlayer.getCurrentTime() >= ve - 0.15) ytPlayer.seekTo(vs, true); } catch {} }, 200);
  };
  const tag = document.createElement("script"); tag.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(tag);
}
let heroHeld = false, heroTick = 0;
const heroPause = () => { heroHeld = true; };
$("#heroDots").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { heroGo(+b.dataset.i); heroPause(); } });
$("#heroPrev").onclick = () => { heroGo(heroIdx() - 1); heroPause(); };
$("#heroNext").onclick = () => { heroGo(heroIdx() + 1); heroPause(); };
// Slide video tampil 15 detik, slide gambar 6 detik.
if (!reduced) setInterval(() => {
  const v = location.hash.slice(1);
  if (heroHeld || document.hidden || !(v === "" || v === "unit")) { heroTick = 0; return; }
  heroTick++;
  if (heroTick >= (heroIdx() === 0 ? 15 : 6)) { heroTick = 0; heroGo(heroIdx() + 1); }
}, 1000);
heroTrack.addEventListener("pointerdown", heroPause);

/* ---------------- WHATSAPP, AKSI CEPAT & FOOTER ---------------- */
const waNum = String(CFG.whatsapp || "").replace(/\D/g, "");
const waHref = /^62\d{8,13}$/.test(waNum) ? "https://wa.me/" + waNum + "?text=" + encodeURIComponent(`Halo ${CFG.dealerName || "GWM Jogja"}, saya ingin bertanya tentang unit GWM.`) : "";
if (waHref) {
  for (const a of $$("#quickWa, #waFloat, #footWa")) { a.href = waHref; a.target = "_blank"; a.rel = "noopener"; a.hidden = false; }
  const shown = "+" + waNum.replace(/^(\d{2})(\d{3})(\d{4})(\d+)$/, "$1 $2-$3-$4");
  $("#footWaNum").textContent = shown;
  $("#quickWa span").textContent = "WhatsApp " + shown;
}
$("#quickAsk").onclick = () => { $("#aiInput").focus(); $(".ask").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" }); };
{ const w = safeUrl(byId["tank-500-hev"].gallery[6]); if (w) $("#whyImg").style.backgroundImage = `url("${w}")`; }
$("#footName").textContent = CFG.dealerName || "GWM Jogja";
$("#year").textContent = new Date().getFullYear();
$("#q").addEventListener("input", e => { filterText = e.target.value.trim(); renderGrid(); });
$("#typeSeg").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; $$("#typeSeg button").forEach(x => x.classList.toggle("on", x === b)); filterType = b.dataset.t; renderGrid(); });

/* ---------------- AI SEARCH ---------------- */
// Mesin jawaban lokal (dipakai di mode demo, atau jika AI server tidak tersedia).
function localAnswer(qRaw) {
  const q = qRaw.toLowerCase();
  const has = (...w) => w.some(x => q.includes(x));
  let units = UNITS.filter(u => {
    const n = u.name.toLowerCase();
    return q.includes(n) || (u.id === "ora-03" && has("ora")) || (u.id === "jolion-hev" && has("jolion")) || (u.id === "wey-g9" && has("g9", "wey")) ||
      (u.id.startsWith("tank-300") && has("tank 300", "tank300")) || (u.id.startsWith("tank-500") && has("tank 500", "tank500"));
  });
  if (units.length > 1 && has("diesel")) units = units.filter(u => u.type === "Diesel");
  if (units.length > 1 && has("hybrid", "hev")) units = units.filter(u => u.type !== "Diesel");
  if (!units.length) {
    if (has("listrik", " ev", "bev", "mobil listrik", "baterai penuh")) units = UNITS.filter(u => u.type === "BEV");
    else if (has("phev", "plug")) units = UNITS.filter(u => u.type === "PHEV");
    else if (has("hybrid", "hev")) units = UNITS.filter(u => u.type === "HEV" || u.type === "PHEV");
    else if (has("diesel", "solar")) units = UNITS.filter(u => u.type === "Diesel");
    else if (has("7 ", "tujuh", "keluarga besar", "mpv", "7-seater", "7 penumpang", "7 kursi")) units = UNITS.filter(u => u.seats >= 7);
    else if (has("off", "4x4", "4wd", "awd", "petualang", "gunung")) units = UNITS.filter(u => /4wd|4x4|awd/i.test(u.drive));
    else if (has("irit", "murah", "kota", "harian")) units = UNITS.filter(u => ["ora-03", "jolion-hev"].includes(u.id));
    else units = UNITS;
  }
  const topics = [];
  if (has("jarak", "range", "km", "jauh", "tempuh")) topics.push(["Jarak tempuh", u => u.range]);
  if (has("baterai", "battery", "kwh")) topics.push(["Baterai", u => u.battery]);
  if (has("cas", "charg", "ngecas", "spklu")) topics.push(["Pengisian", u => u.charging]);
  if (has("garansi", "warranty", "jaminan")) topics.push(["Garansi", u => `kendaraan ${u.warranty.vehicle}; baterai ${u.warranty.battery}; servis ${u.warranty.service}`]);
  if (has("tenaga", "hp", "torsi", "torque", "power", "mesin", "performa")) topics.push(["Tenaga", u => u.power]);
  if (has("kursi", "penumpang", "seat", "kapasitas", "keluarga")) topics.push(["Kapasitas", u => u.seats + " penumpang"]);
  if (has("off", "4x4", "4wd", "awd", "penggerak")) topics.push(["Penggerak", u => u.drive]);
  if (has("fitur", "adas", "aman", "keselamatan", "teknologi", "kelebihan", "keunggulan")) topics.push(["Fitur", u => u.features.join(", ")]);
  if (has("dimensi", "ukuran", "panjang")) topics.push(["Dimensi", u => u.dimensions]);
  if (!topics.length) topics.push(["Ringkasan", u => `${u.typeLabel}, ${u.seats} penumpang. ${u.range}. Garansi kendaraan ${u.warranty.vehicle}. Unggulan: ${u.features.slice(0, 3).join(", ")}`]);
  let intro = "";
  if (has("paling jauh", "terjauh")) { const best = [...units].filter(u => u.rangeKm).sort((a, b) => b.rangeKm - a.rangeKm)[0]; if (best) intro = `Jarak tempuh listrik terjauh: ${best.name}, ${best.range}.`; }
  const lines = units.map(u => `<li><b>${esc(u.name)}</b>: ${topics.map(([k, f]) => (topics.length > 1 ? k + ": " : "") + esc(f(u))).join(". ")}</li>`).join("");
  return { html: (intro ? `<p>${esc(intro)}</p>` : "") + `<ul>${lines}</ul>`, unitIds: units.length === UNITS.length ? null : units.map(u => u.id) };
}
async function askAI(q) {
  q = q.trim(); if (!q) return;
  const box = $("#aiAnswer"); box.hidden = false; box.innerHTML = `<p><span class="spin"></span> Mencari jawaban…</p>`;
  $("#aiBtn").disabled = true;
  let res = null, viaAI = false;
  try { const r = await store.ai(q); if (r && r.answer) { viaAI = true; res = { html: r.answer.split(/\n+/).map(p => `<p>${esc(p)}</p>`).join(""), unitIds: Array.isArray(r.unitIds) && r.unitIds.length ? r.unitIds.filter(id => byId[id]) : null }; } } catch (e) { /* jatuh ke mesin lokal */ }
  if (!res) res = localAnswer(q);
  aiIds = res.unitIds && res.unitIds.length ? res.unitIds : null;
  box.innerHTML = res.html + `<p class="src">${viaAI ? "Dijawab AI berdasarkan spesifikasi resmi gwmauto.co.id." : "Jawaban dari data spesifikasi resmi gwmauto.co.id."} Untuk harga, buka menu Harga &amp; promo.</p>` + (aiIds ? `<button class="btn ghost sm reset" id="aiReset">Tampilkan semua unit</button>` : "");
  $("#aiBtn").disabled = false;
  renderGrid();
}
$("#aiForm").addEventListener("submit", e => { e.preventDefault(); askAI($("#aiInput").value); });
$("#quickChips").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; $("#aiInput").value = b.dataset.q; askAI(b.dataset.q); });
$("#aiAnswer").addEventListener("click", e => { if (e.target.id === "aiReset") { aiIds = null; $("#aiAnswer").hidden = true; $("#aiInput").value = ""; renderGrid(); } });

/* ---------------- DATA CUSTOMER (LEAD) & HARGA ---------------- */
const getLead = () => ls.get("gwm_lead", null);
$("#leadForm").innerHTML = `
  <label>Nama<input name="name" required autocomplete="name"></label>
  <label>Email<input name="email" type="email" required autocomplete="email"></label>
  <label>Nomor WhatsApp<input name="whatsapp" type="tel" required inputmode="tel" placeholder="08xxxxxxxxxx" autocomplete="tel"></label>
  <label>Instagram <span class="opt">(opsional)</span><input name="instagram" placeholder="@username"></label>
  <div class="two"><label>Facebook <span class="opt">(opsional)</span><input name="facebook"></label><label>TikTok <span class="opt">(opsional)</span><input name="tiktok" placeholder="@username"></label></div>
  <label class="check"><input type="checkbox" name="consent" required> Saya setuju data saya disimpan dan dipakai GWM Jogja untuk mengirim penawaran. Data tidak dibagikan ke pihak lain.</label>
  <p class="err" id="leadErr" hidden></p>
  <button class="btn dark wide">Lihat harga &amp; promo</button>`;
$("#leadForm").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target, d = Object.fromEntries(new FormData(f)), err = $("#leadErr");
  d.consent = !!f.elements.consent.checked; d.name = d.name.trim(); d.email = d.email.trim().toLowerCase(); d.whatsapp = normPhone(d.whatsapp);
  const msg = !d.name ? "Nama wajib diisi." : !validEmail(d.email) ? "Format email tidak valid." : !validPhone(d.whatsapp) ? "Nomor WhatsApp tidak valid (contoh 081234567890)." : !d.consent ? "Mohon centang persetujuan data." : "";
  err.hidden = !msg; err.textContent = msg; if (msg) return;
  const btn = f.querySelector("button"); btn.disabled = true;
  try {
    const id = await store.registerLead(d);
    ls.set("gwm_lead", { id, name: d.name, email: d.email, whatsapp: d.whatsapp });
    hideModal($("#leadModal")); f.reset(); toast("Terima kasih, " + d.name + "!");
    renderOffers();
  } catch (x) { err.hidden = false; err.textContent = "Gagal menyimpan data: " + x.message; }
  btn.disabled = false;
});
async function renderOffers() {
  const lead = getLead();
  $("#offers").hidden = !lead;
  $("#offerGate").innerHTML = lead ? "" : `<div class="gate"><p>Untuk melihat harga OTR Yogyakarta dan promo, isi data singkat (email dan nomor WhatsApp).</p><button class="btn dark" id="openLead">Isi data</button></div>`;
  if (!lead) return;
  $("#offerHello").textContent = `Halo ${lead.name}, berikut harga dan promo terbaru dari ${CFG.dealerName || "GWM Jogja"}.`;
  $("#priceRows").innerHTML = `<tr><td colspan="2"><span class="spin"></span> Memuat…</td></tr>`;
  let o;
  try { o = await store.getOffers(lead.id); }
  catch (x) {
    if (/not_registered/.test(x.message)) { localStorage.removeItem("gwm_lead"); return renderOffers(); }
    $("#priceRows").innerHTML = `<tr><td colspan="2" class="err">Gagal memuat harga: ${esc(x.message)}</td></tr>`; return;
  }
  const pm = Object.fromEntries((o.prices || []).map(p => [p.variant_id, p]));
  $("#priceRows").innerHTML = variants.map(v => { const p = pm[v.variant_id || v.id]; return `<tr><td>${esc(v.name)}${p?.note ? `<br><span class="small muted">${esc(p.note)}</span>` : ""}</td><td class="r">${esc(rupiah(p?.price))}</td></tr>`; }).join("");
  const promos = o.promos || [];
  $("#promoList").innerHTML = promos.length ? promos.map(p => `<div class="promo"><h4>${esc(p.title)}</h4><p>${esc(p.body)}</p><small>${p.unit_id && byId[p.unit_id] ? esc(byId[p.unit_id].name) + " · " : "Semua unit · "}${p.valid_until ? "Berlaku s.d. " + esc(fmtDate(p.valid_until)) : "Selama persediaan"}</small></div>`).join("") : `<p class="muted">Belum ada promo saat ini.</p>`;
}
$("#offerGate").addEventListener("click", e => { if (e.target.id === "openLead") { showModal("#leadModal"); $("#leadForm [name=name]").focus(); } });

/* ---------------- TEST DRIVE ---------------- */
$("#tdUnit").innerHTML = `<option value="">Pilih unit</option>` + UNITS.map(u => `<option value="${u.id}">${esc(u.name)}</option>`).join("");
$("#tdForm [name=preferred_date]").min = todayStr();
function prefillTd() { const l = getLead(), f = $("#tdForm"); if (!l) return; if (!f.elements.name.value) f.elements.name.value = l.name; if (!f.elements.phone.value) f.elements.phone.value = l.whatsapp; if (!f.elements.email.value) f.elements.email.value = l.email; }
$("#tdForm").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target, d = Object.fromEntries(new FormData(f)), err = $("#tdErr");
  ["name", "address", "city", "notes", "email"].forEach(k => d[k] = (d[k] || "").trim());
  d.phone = normPhone(d.phone); d.email = d.email.toLowerCase();
  const msg = !d.unit_id ? "Pilih unit." : !d.name ? "Nama wajib diisi." : !validPhone(d.phone) ? "Nomor telepon tidak valid." : !validEmail(d.email) ? "Email tidak valid." : d.address.length < 10 ? "Alamat lengkap wajib diisi." : !d.city ? "Kota wajib diisi." : !d.preferred_date || d.preferred_date < todayStr() ? "Pilih tanggal mulai hari ini." : !d.preferred_time ? "Pilih jam." : !f.elements.has_license.checked ? "Test drive memerlukan SIM A yang berlaku." : !f.elements.consent.checked ? "Mohon centang persetujuan data." : "";
  err.hidden = !msg; err.textContent = msg; if (msg) return;
  const row = { unit_id: d.unit_id, name: d.name, phone: d.phone, email: d.email, address: d.address, city: d.city, preferred_date: d.preferred_date, preferred_time: d.preferred_time, location: d.location, notes: d.notes || null, has_license: true, lead_id: getLead()?.id || null };
  const btn = f.querySelector("button[type=submit]"); btn.disabled = true;
  try {
    await store.addTestDrive(row);
    f.hidden = true; const done = $("#tdDone"); done.hidden = false;
    done.innerHTML = `<b>Permintaan terkirim.</b><p>Terima kasih ${esc(d.name)}. Tim kami akan menghubungi ${esc(d.phone)} untuk konfirmasi test drive ${esc(byId[d.unit_id].name)} pada ${esc(fmtDate(d.preferred_date))}, ${esc(d.preferred_time)}.</p><button class="btn ghost" id="tdAgain">Buat permintaan lain</button>`;
  } catch (x) { err.hidden = false; err.textContent = "Gagal mengirim: " + x.message; }
  btn.disabled = false;
});
$("#tdDone").addEventListener("click", e => { if (e.target.id === "tdAgain") { $("#tdForm").reset(); $("#tdForm").hidden = false; $("#tdDone").hidden = true; prefillTd(); } });

/* ---------------- ADMIN ---------------- */
let adminTab = "harga";
async function renderAdmin() {
  let ok = false; try { ok = await store.isAdmin(); } catch {}
  $("#adminLogin").hidden = ok; $("#adminPanel").hidden = !ok;
  if (ok) showTab(adminTab);
}
$("#loginForm").addEventListener("submit", async e => {
  e.preventDefault(); const f = e.target, err = $("#loginErr"); err.hidden = true;
  const btn = f.querySelector("button"); btn.disabled = true;
  try { await store.login(f.elements.email.value, f.elements.password.value); f.reset(); renderAdmin(); }
  catch (x) { err.hidden = false; err.textContent = x.message; }
  btn.disabled = false;
});
$("#logoutBtn").onclick = async () => { await store.logout(); renderAdmin(); };
$(".tabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) showTab(b.dataset.tab); });
function showTab(t) {
  adminTab = t;
  $$(".tabs button").forEach(b => b.classList.toggle("on", b.dataset.tab === t));
  $$(".tab").forEach(x => x.hidden = x.id !== "tab-" + t);
  const el = $("#tab-" + t); el.innerHTML = `<p><span class="spin"></span> Memuat…</p>`;
  ({ harga: tabHarga, promo: tabPromo, galeri: tabGaleri, leads: tabLeads, td: tabTd, artikel: tabArtikel })[t](el).catch(x => el.innerHTML = `<p class="err">Gagal memuat: ${esc(x.message)}</p>`);
}
async function tabHarga(el) {
  const pm = Object.fromEntries((await store.listPrices()).map(p => [p.variant_id, p]));
  el.innerHTML = `<p class="muted">Isi harga OTR Yogyakarta per varian (angka saja). Kosongkan untuk menampilkan "Hubungi sales".</p>
  <div class="scroll"><table class="stack"><thead><tr><th>Varian</th><th>Harga OTR Yogyakarta (Rp)</th><th>Catatan</th><th></th></tr></thead><tbody>
  ${variants.map(v => { const p = pm[v.id] || {}; return `<tr data-v="${v.id}" data-u="${v.unit_id}"><td>${esc(v.name)}</td><td><input class="priceIn" inputmode="numeric" value="${p.price ?? ""}" placeholder="mis. 389000000"></td><td><input class="noteIn" value="${esc(p.note || "")}" placeholder="mis. warna premium +Rp 5 jt"></td><td><button class="btn sm dark" data-save>Simpan</button></td></tr>`; }).join("")}
  </tbody></table></div>`;
  el.onclick = async e => {
    if (!e.target.matches("[data-save]")) return;
    const tr = e.target.closest("tr"), raw = $(".priceIn", tr).value.replace(/\D/g, "");
    e.target.disabled = true;
    try { await store.savePrice({ variant_id: tr.dataset.v, unit_id: tr.dataset.u, price: raw ? Number(raw) : null, note: $(".noteIn", tr).value.trim() || null }); toast("Harga disimpan"); $(".priceIn", tr).value = raw; }
    catch (x) { toast("Gagal: " + x.message); }
    e.target.disabled = false;
  };
}
async function tabPromo(el) {
  const list = await store.listPromos();
  const unitOpts = sel => `<option value="">Semua unit</option>` + UNITS.map(u => `<option value="${u.id}" ${u.id === sel ? "selected" : ""}>${esc(u.name)}</option>`).join("");
  el.innerHTML = `<form id="promoForm" class="form"><input type="hidden" name="id">
    <label>Judul promo<input name="title" required maxlength="120" placeholder="mis. DP 10% + gratis wallcharger"></label>
    <label>Detail<textarea name="body" rows="3" maxlength="1000"></textarea></label>
    <div class="two"><label>Unit<select name="unit_id">${unitOpts("")}</select></label><label>Berlaku sampai<input name="valid_until" type="date"></label></div>
    <label class="check"><input type="checkbox" name="active" checked> Tampilkan ke customer</label>
    <div class="row"><button class="btn dark">Simpan promo</button><button type="button" class="btn ghost" id="promoNew">Kosongkan</button></div></form>
    <h3>Daftar promo</h3>
    ${list.length ? `<div class="promos">${list.map(p => `<div class="promo" data-id="${esc(p.id)}"><h4>${esc(p.title)}</h4><p>${esc(p.body)}</p><small>${p.unit_id && byId[p.unit_id] ? esc(byId[p.unit_id].name) : "Semua unit"} · ${p.valid_until ? "s.d. " + esc(fmtDate(p.valid_until)) : "tanpa batas"} · ${p.active ? "Aktif" : "Disembunyikan"}</small><div class="row"><button class="btn sm ghost" data-edit>Ubah</button><button class="btn sm danger" data-del>Hapus</button></div></div>`).join("")}</div>` : `<p class="muted">Belum ada promo.</p>`}`;
  const f = $("#promoForm", el);
  f.onsubmit = async e => {
    e.preventDefault();
    const p = { title: f.elements.title.value.trim(), body: f.elements.body.value.trim(), unit_id: f.elements.unit_id.value || null, valid_until: f.elements.valid_until.value || null, active: f.elements.active.checked };
    if (!p.title) return toast("Judul wajib diisi");
    if (f.elements.id.value) p.id = f.elements.id.value;
    try { await store.savePromo(p); toast("Promo disimpan"); showTab("promo"); } catch (x) { toast("Gagal: " + x.message); }
  };
  $("#promoNew", el).onclick = () => { f.reset(); f.elements.id.value = ""; };
  el.onclick = async e => {
    const card = e.target.closest(".promo"); if (!card) return;
    const p = list.find(x => String(x.id) === card.dataset.id);
    if (e.target.matches("[data-edit]")) { f.elements.id.value = p.id; f.elements.title.value = p.title; f.elements.body.value = p.body || ""; f.elements.unit_id.value = p.unit_id || ""; f.elements.valid_until.value = p.valid_until || ""; f.elements.active.checked = !!p.active; f.scrollIntoView({ behavior: "smooth" }); }
    if (e.target.matches("[data-del]")) { if (e.target.dataset.sure) { await store.deletePromo(p.id); toast("Promo dihapus"); showTab("promo"); } else { e.target.dataset.sure = 1; e.target.textContent = "Yakin hapus?"; } }
  };
}
async function tabGaleri(el) {
  await loadGallery();
  el.innerHTML = `<p class="muted">Foto default diambil dari gwmauto.co.id. Setelah Anda menambah foto sendiri untuk sebuah unit, galeri unit itu memakai foto Anda. "Kembalikan default" menghapus foto tambahan.</p>
    <div class="row"><select id="galUnit">${UNITS.map(u => `<option value="${u.id}">${esc(u.name)}</option>`).join("")}</select></div>
    <div id="galBody"></div>`;
  const draw = () => {
    const id = $("#galUnit", el).value, own = galleryRows.filter(g => g.unit_id === id);
    $("#galBody", el).innerHTML = `
      <div class="row"><input id="galUrl" type="url" placeholder="Tempel URL foto (https://…)" style="flex:1 1 260px"><button class="btn sm dark" id="galAddUrl">Tambah URL</button>
      <label class="btn sm ghost">Unggah foto<input id="galFile" type="file" accept="image/jpeg,image/png,image/webp" multiple hidden></label>
      ${own.length ? `<button class="btn sm danger" id="galReset">Kembalikan default</button>` : ""}</div>
      <p class="small muted">${own.length ? `${own.length} foto milik dealer.` : `Memakai ${byId[id].gallery.length} foto default.`}</p>
      <div class="thumbs">${(own.length ? own : byId[id].gallery.map(url => ({ url }))).map(g => `<div class="thumb"><img src="${esc(safeUrl(g.url))}" alt="" loading="lazy"><div><span>${g.id ? "Dealer" : "Default"}</span>${g.id ? `<button class="btn sm danger" data-delimg="${esc(g.id)}">Hapus</button>` : ""}</div></div>`).join("")}</div>`;
  };
  draw();
  $("#galUnit", el).onchange = draw;
  el.onclick = async e => {
    const id = $("#galUnit", el).value;
    try {
      if (e.target.id === "galAddUrl") { const u = $("#galUrl", el).value.trim(); if (!/^https:\/\//.test(u)) return toast("URL harus diawali https://"); await store.addImage(id, u); }
      else if (e.target.dataset.delimg) await store.deleteImage(e.target.dataset.delimg);
      else if (e.target.id === "galReset") { if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = "Yakin? Klik lagi"; return; } await store.resetGallery(id); }
      else return;
      await loadGallery(); draw(); toast("Galeri diperbarui");
    } catch (x) { toast("Gagal: " + x.message); }
  };
  el.onchange = async e => {
    if (e.target.id !== "galFile") return;
    const id = $("#galUnit", el).value;
    try { for (const f of e.target.files) await store.uploadImage(id, f); await loadGallery(); draw(); toast("Foto diunggah"); } catch (x) { toast("Gagal: " + x.message); }
  };
}
const csvCell = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
function downloadCsv(name, rows, cols) {
  const csv = "﻿" + [cols.map(c => c[1]).join(","), ...rows.map(r => cols.map(c => csvCell(typeof c[0] === "function" ? c[0](r) : r[c[0]])).join(","))].join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
}
const waLink = p => { const d = normPhone(p); return /^08/.test(d) ? "https://wa.me/62" + d.slice(1) : ""; };
async function tabLeads(el) {
  const rows = await store.listLeads();
  el.innerHTML = `<div class="row"><b>${rows.length} customer</b><input id="leadQ" type="search" placeholder="Cari nama, email, nomor…" style="flex:1 1 200px"><button class="btn sm ghost" id="leadCsv">Unduh CSV</button></div>
  <p class="small muted">Data pribadi customer. Hanya untuk keperluan follow-up dealer.</p>
  <div class="scroll"><table class="stack"><thead><tr><th>Tanggal</th><th>Nama</th><th>Email</th><th>WhatsApp</th><th>Media sosial</th><th></th></tr></thead><tbody id="leadRows"></tbody></table></div>`;
  const draw = () => {
    const q = $("#leadQ", el).value.toLowerCase();
    $("#leadRows", el).innerHTML = rows.filter(r => !q || [r.name, r.email, r.whatsapp, r.instagram, r.facebook, r.tiktok].join(" ").toLowerCase().includes(q)).map(r => {
      const wa = waLink(r.whatsapp);
      return `<tr data-id="${esc(r.id)}"><td>${esc(fmtDate(r.created_at))}</td><td>${esc(r.name)}</td><td>${esc(r.email)}</td><td>${wa ? `<a href="${wa}" target="_blank" rel="noopener">${esc(r.whatsapp)}</a>` : esc(r.whatsapp)}</td><td>${[r.instagram && "IG " + r.instagram, r.facebook && "FB " + r.facebook, r.tiktok && "TikTok " + r.tiktok].filter(Boolean).map(esc).join("<br>")}</td><td><button class="btn sm danger" data-del>Hapus</button></td></tr>`;
    }).join("") || `<tr><td colspan="6" class="muted">Belum ada data.</td></tr>`;
  };
  draw(); $("#leadQ", el).oninput = draw;
  $("#leadCsv", el).onclick = () => downloadCsv(`customer-gwm-${todayStr()}.csv`, rows, [["created_at", "Tanggal"], ["name", "Nama"], ["email", "Email"], ["whatsapp", "WhatsApp"], ["instagram", "Instagram"], ["facebook", "Facebook"], ["tiktok", "TikTok"]]);
  el.onclick = async e => {
    if (!e.target.matches("[data-del]")) return;
    if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = "Yakin?"; return; }
    try { await store.deleteLead(e.target.closest("tr").dataset.id); showTab("leads"); } catch (x) { toast("Gagal: " + x.message); }
  };
}
async function tabTd(el) {
  const rows = await store.listTestDrives();
  const st = ["baru", "dihubungi", "terjadwal", "selesai", "batal"];
  el.innerHTML = `<div class="row"><b>${rows.length} permintaan</b><button class="btn sm ghost" id="tdCsv">Unduh CSV</button></div>
  <div class="scroll"><table class="stack"><thead><tr><th>Diajukan</th><th>Unit</th><th>Jadwal</th><th>Customer</th><th>Alamat</th><th>Status</th></tr></thead><tbody>
  ${rows.map(r => { const wa = waLink(r.phone); return `<tr data-id="${esc(r.id)}"><td>${esc(fmtDate(r.created_at))}</td><td>${esc(byId[r.unit_id]?.name || r.unit_id)}</td><td>${esc(fmtDate(r.preferred_date))}, ${esc(r.preferred_time)}<br><span class="small muted">${r.location === "rumah" ? "Di rumah/kantor" : "Di showroom"}</span></td><td>${esc(r.name)}<br>${wa ? `<a href="${wa}" target="_blank" rel="noopener">${esc(r.phone)}</a>` : esc(r.phone)}<br><span class="small">${esc(r.email)}</span></td><td>${esc(r.address)}, ${esc(r.city)}${r.notes ? `<br><span class="small muted">Catatan: ${esc(r.notes)}</span>` : ""}</td><td><select class="status">${st.map(s => `<option ${s === r.status ? "selected" : ""}>${s}</option>`).join("")}</select></td></tr>`; }).join("") || `<tr><td colspan="6" class="muted">Belum ada permintaan.</td></tr>`}
  </tbody></table></div>`;
  $("#tdCsv", el).onclick = () => downloadCsv(`test-drive-${todayStr()}.csv`, rows, [["created_at", "Diajukan"], [r => byId[r.unit_id]?.name || r.unit_id, "Unit"], ["preferred_date", "Tanggal"], ["preferred_time", "Jam"], ["location", "Lokasi"], ["name", "Nama"], ["phone", "Telepon"], ["email", "Email"], ["address", "Alamat"], ["city", "Kota"], ["notes", "Catatan"], ["status", "Status"]]);
  el.onchange = async e => {
    if (!e.target.matches(".status")) return;
    try { await store.setTdStatus(e.target.closest("tr").dataset.id, e.target.value); toast("Status diperbarui"); } catch (x) { toast("Gagal: " + x.message); }
  };
}

/* ---------------- ARTIKEL ---------------- */
const ART = window.GWM_ARTLIB || { md: t => `<p>${esc(t)}</p>`, slugify: t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), readMinutes: () => 1, fmtDateID: d => fmtDate(d), plain: t => String(t) };
const SEEDS = (window.GWM_ARTICLES || []).map(a => ({ ...a, seed: true, status: "published" }));
let pubArticles = [];
const mergedArticles = () => { const own = new Set(pubArticles.map(a => a.slug)); return [...pubArticles, ...SEEDS.filter(a => !own.has(a.slug))].sort((a, b) => String(b.published_at).localeCompare(String(a.published_at))); };
// Halaman artikel asli (/artikel/slug/) ada untuk artikel bawaan, dan untuk artikel database jika hosting Netlify (lihat README).
const hasPage = a => a.seed || (useSupa && CFG.articlePages !== false);
function artCard(a) {
  const img = safeUrl(a.cover);
  const inner = `<span class="artImg">${img ? `<img src="${esc(img)}" alt="" loading="lazy" onerror="this.remove()">` : ""}</span><span class="artDate">${esc(ART.fmtDateID(a.published_at))} · ${ART.readMinutes(a.body)} menit baca</span><b>${esc(a.title)}</b><span class="artDesc">${esc(a.description || "")}</span><span class="link">Baca</span>`;
  return hasPage(a) ? `<a class="artCard" href="artikel/${esc(a.slug)}/">${inner}</a>` : `<button type="button" class="artCard" data-read="${esc(a.slug)}">${inner}</button>`;
}
function renderArticles() {
  const all = mergedArticles();
  $("#homeArticles").innerHTML = all.slice(0, 3).map(artCard).join("");
  const q = ($("#artQ").value || "").toLowerCase().trim();
  const list = all.filter(a => !q || [a.title, a.description, a.keywords].join(" ").toLowerCase().includes(q));
  $("#artList").innerHTML = list.map(artCard).join("");
  $("#artEmpty").hidden = list.length > 0;
}
async function loadArticles() { try { pubArticles = (await store.listArticles()) || []; } catch { pubArticles = []; } renderArticles(); }
function readArticle(a) {
  const img = safeUrl(a.cover);
  $("#articleBody").innerHTML = `<div class="sheethead"><p class="eyebrow" style="margin:0">${a.status === "published" ? "Artikel" : "Pratinjau draf"}</p><button class="x" data-close aria-label="Tutup">✕</button></div>
    <article class="art inModal"><h1>${esc(a.title)}</h1><p class="artMeta">${esc(ART.fmtDateID(a.published_at || new Date()))} · ${ART.readMinutes(a.body)} menit baca</p>
    ${img ? `<figure class="artCover"><img src="${esc(img)}" alt="" onerror="this.parentNode.remove()"></figure>` : ""}<div class="artBody">${ART.md(a.body)}</div></article>`;
  showModal("#articleModal");
}
$("#artQ").addEventListener("input", renderArticles);
for (const el of [$("#artList"), $("#homeArticles")]) el.addEventListener("click", e => {
  const b = e.target.closest("[data-read]"); if (!b) return;
  const a = mergedArticles().find(x => x.slug === b.dataset.read); if (a) readArticle(a);
});
$("#articleBody").addEventListener("click", e => {
  const a = e.target.closest("a[href^='#']"); if (a) hideModal($("#articleModal"));
});

// Draf otomatis tanpa AI (mode demo / AI belum aktif): disusun dari data spesifikasi.
function localDraft({ topic, keyword, unit_id }) {
  const u = byId[unit_id] || null, kw = keyword || topic || (u ? u.name : "mobil GWM");
  const title = (topic || (u ? `${u.name}: Spesifikasi, Fitur, dan Garansi` : `Panduan ${kw} di Yogyakarta`)).slice(0, 90);
  const units = u ? [u] : UNITS;
  const body = [
    `Mencari informasi tentang **${kw}**? Artikel ini merangkum hal penting yang perlu Anda ketahui berdasarkan data resmi GWM Indonesia, supaya Anda bisa memilih dengan lebih yakin.`,
    ...units.flatMap(x => [`## ${x.name}`, `${x.name} adalah ${x.typeLabel.toLowerCase()} untuk ${x.seats} penumpang. ${x.range}.`,
      `- **Baterai:** ${x.battery}`, `- **Tenaga:** ${x.power}`, `- **Penggerak:** ${x.drive}`, `- **Garansi kendaraan:** ${x.warranty.vehicle}`, `- **Garansi baterai:** ${x.warranty.battery}`, "",
      `Fitur unggulan: ${x.features.join(", ")}.`]),
    `## Kesimpulan`,
    `Setiap unit GWM punya karakter berbeda. Cara terbaik untuk memastikan pilihan Anda adalah mencobanya langsung. [Jadwalkan test drive](/#test-drive) atau [cek harga OTR Yogyakarta](/#harga).`
  ].join("\n\n").replace(/\n\n- /g, "\n- ");
  return { title, slug: ART.slugify(title), description: `${title}. Rangkuman spesifikasi, fitur, dan garansi dari GWM Jogja.`.slice(0, 158), keywords: [kw, u ? u.name : "mobil gwm", "gwm jogja", "gwm yogyakarta"].join(", "), body, unit_id: unit_id || "", cover: u ? u.gallery[0] : "" };
}

function seoChecks(a) {
  const kw = (a.keywords || "").split(",")[0].trim().toLowerCase();
  const words = ART.plain(a.body).split(" ").filter(Boolean).length;
  const first = (a.body || "").split(/\n\s*\n/)[0].toLowerCase();
  return [
    [a.title.length >= 30 && a.title.length <= 65, `Panjang judul ${a.title.length} karakter (ideal 30-65)`],
    [a.description.length >= 120 && a.description.length <= 160, `Meta description ${a.description.length} karakter (ideal 120-160)`],
    [!!kw && a.title.toLowerCase().includes(kw), kw ? `Kata kunci "${kw}" ada di judul` : "Isi kata kunci (pertama = utama)"],
    [!!kw && first.includes(kw), "Kata kunci ada di paragraf pembuka"],
    [/^##\s/m.test(a.body), "Ada subjudul (##)"],
    [words >= 400, `${words} kata (disarankan minimal 400)`],
    [/\]\(\/#(test-drive|harga)\)/.test(a.body), "Ada tautan ke test drive / harga"],
    [!!safeUrl(a.cover), "Ada gambar sampul"]
  ];
}

async function tabArtikel(el) {
  const rows = await store.adminArticles();
  const unitOpts = `<option value="">Umum (semua unit)</option>` + UNITS.map(u => `<option value="${u.id}">${esc(u.name)}</option>`).join("");
  el.innerHTML = `
  <div class="aiGen">
    <p class="eyebrow">AI pembuat artikel</p>
    <p class="small muted">${useSupa ? "AI menulis draf SEO dari data resmi unit. Periksa dulu sebelum diterbitkan." : "Mode demo: draf disusun otomatis dari data spesifikasi. AI Claude aktif setelah Supabase dan API key dipasang (lihat README)."}</p>
    <form id="aiArtForm" class="form">
      <label>Topik atau judul yang diinginkan<input name="topic" maxlength="300" placeholder="mis. Keunggulan ORA 03 untuk mahasiswa dan pekerja di Jogja"></label>
      <div class="two"><label>Kata kunci utama<input name="keyword" maxlength="120" placeholder="mis. mobil listrik jogja"></label><label>Unit<select name="unit_id">${unitOpts}</select></label></div>
      <div class="two"><label>Panjang<select name="length"><option value="pendek">Pendek (±450 kata)</option><option value="sedang" selected>Sedang (±800 kata)</option><option value="panjang">Panjang (±1.200 kata)</option></select></label>
      <label>Gaya bahasa<select name="tone"><option>informatif dan ramah</option><option>santai dan akrab</option><option>formal dan profesional</option><option>persuasif untuk penjualan</option></select></label></div>
      <div class="chips left" id="artIdeas">${["Mobil listrik untuk harian di Jogja", "Perbandingan hybrid vs diesel untuk keluarga", "Tips mudik dengan SUV hybrid", "Fitur ADAS yang membantu di jalan kota", "Mobil 7 penumpang untuk wisata keluarga"].map(t => `<button type="button">${t}</button>`).join("")}</div>
      <button class="btn dark" id="aiArtBtn">Buat draf artikel</button>
    </form>
  </div>

  <form id="artForm" class="form artEditor"><input type="hidden" name="id">
    <h3>Editor artikel</h3>
    <label>Judul<input name="title" required maxlength="160"></label>
    <label>Slug (alamat halaman)<input name="slug" required maxlength="90" pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="otomatis dari judul"></label>
    <label>Meta description <span class="opt" id="descCount"></span><textarea name="description" rows="2" maxlength="300"></textarea></label>
    <div class="two"><label>Kata kunci (pisahkan koma; pertama = utama)<input name="keywords" maxlength="300"></label><label>Unit terkait<select name="unit_id">${unitOpts}</select></label></div>
    <label>Gambar sampul (URL https)<input name="cover" type="url" placeholder="otomatis memakai foto unit jika kosong"></label>
    <label>Isi artikel (## subjudul, - daftar, **tebal**, [teks](/#test-drive))<textarea name="body" rows="16" required></textarea></label>
    <div class="seo" id="seoBox"></div>
    <div class="row"><select name="status"><option value="draft">Draf</option><option value="published">Terbitkan</option></select>
    <button class="btn dark">Simpan</button><button type="button" class="btn ghost" id="artPreview">Pratinjau</button><button type="button" class="btn ghost" id="artNew">Artikel baru</button></div>
  </form>

  <h3>Daftar artikel</h3>
  <div class="scroll"><table class="stack"><thead><tr><th>Judul</th><th>Status</th><th>Diperbarui</th><th></th></tr></thead><tbody>
  ${rows.map(a => `<tr data-id="${esc(a.id)}"><td>${esc(a.title)}<br><span class="small muted">/artikel/${esc(a.slug)}/</span></td><td>${a.status === "published" ? "Terbit" : "Draf"}</td><td>${esc(fmtDate(a.updated_at))}</td><td><button class="btn sm ghost" data-edit>Ubah</button> <button class="btn sm danger" data-del>Hapus</button></td></tr>`).join("")}
  ${SEEDS.map(a => `<tr><td>${esc(a.title)}<br><span class="small muted">/artikel/${esc(a.slug)}/</span></td><td>Bawaan</td><td>${esc(fmtDate(a.published_at))}</td><td><a class="btn sm ghost" href="artikel/${esc(a.slug)}/" target="_blank" rel="noopener">Lihat</a></td></tr>`).join("")}
  </tbody></table></div>`;

  const f = $("#artForm", el), F = n => f.elements[n], g = $("#aiArtForm", el);
  let slugTouched = false;
  const current = () => ({ title: F("title").value.trim(), slug: F("slug").value.trim(), description: F("description").value.trim(), keywords: F("keywords").value.trim(), unit_id: F("unit_id").value, cover: F("cover").value.trim(), body: F("body").value.trim(), status: F("status").value });
  const refresh = () => {
    const a = current(); $("#descCount", el).textContent = `(${a.description.length}/160)`;
    $("#seoBox", el).innerHTML = `<b>Cek SEO</b><ul>${seoChecks(a).map(([ok, t]) => `<li class="${ok ? "ok" : "no"}">${ok ? "✓" : "•"} ${esc(t)}</li>`).join("")}</ul>`;
  };
  const fill = a => { for (const k of ["title", "slug", "description", "keywords", "unit_id", "cover", "body"]) F(k).value = a[k] || ""; F("id").value = a.id || ""; F("status").value = a.status || "draft"; slugTouched = !!a.id; refresh(); f.scrollIntoView({ behavior: "smooth", block: "start" }); };
  f.addEventListener("input", e => { if (e.target.name === "slug") slugTouched = true; if (e.target.name === "title" && !slugTouched) F("slug").value = ART.slugify(F("title").value); refresh(); });
  F("unit_id").addEventListener("change", () => { if (!F("cover").value && byId[F("unit_id").value]) F("cover").value = byId[F("unit_id").value].gallery[0]; refresh(); });
  refresh();
  $("#artIdeas", el).onclick = e => { const b = e.target.closest("button"); if (b) g.elements.topic.value = b.textContent; };
  g.onsubmit = async e => {
    e.preventDefault();
    const p = { topic: g.elements.topic.value.trim(), keyword: g.elements.keyword.value.trim(), unit_id: g.elements.unit_id.value, length: g.elements.length.value, tone: g.elements.tone.value, existing: mergedArticles().map(a => a.title) };
    if (!p.topic && !p.keyword) return toast("Isi topik atau kata kunci");
    const btn = $("#aiArtBtn", el); btn.disabled = true; btn.innerHTML = `<span class="spin"></span> AI sedang menulis…`;
    try {
      let d = await store.aiArticle(p);
      if (!d) d = localDraft(p);
      const slug = ART.slugify(d.slug || d.title);
      const taken = new Set([...rows.map(r => r.slug), ...SEEDS.map(s => s.slug)]);
      fill({ ...d, slug: taken.has(slug) ? slug + "-" + Date.now().toString(36).slice(-4) : slug, unit_id: p.unit_id, cover: d.cover || (byId[p.unit_id] ? byId[p.unit_id].gallery[0] : ""), status: "draft" });
      toast("Draf siap. Periksa lalu simpan.");
    } catch (x) { toast("Gagal membuat draf: " + x.message); }
    btn.disabled = false; btn.textContent = "Buat draf artikel";
  };
  f.onsubmit = async e => {
    e.preventDefault();
    const a = current();
    if (!a.cover && byId[a.unit_id]) a.cover = byId[a.unit_id].gallery[0];
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug) || a.slug.length < 3) return toast("Slug hanya huruf kecil, angka, dan tanda hubung");
    if (SEEDS.some(s => s.slug === a.slug) || rows.some(r => r.slug === a.slug && r.id !== F("id").value)) return toast("Slug sudah dipakai artikel lain");
    if (a.title.length < 5 || a.body.length < 50) return toast("Judul dan isi artikel wajib diisi");
    if (a.cover && !safeUrl(a.cover)) return toast("URL gambar harus https://");
    if (F("id").value) a.id = F("id").value;
    try { await store.saveArticle(a); toast(a.status === "published" ? "Artikel diterbitkan" : "Draf disimpan"); await loadArticles(); showTab("artikel"); }
    catch (x) { toast("Gagal: " + x.message); }
  };
  $("#artPreview", el).onclick = () => readArticle({ ...current(), published_at: new Date().toISOString() });
  $("#artNew", el).onclick = () => fill({});
  el.onclick = async e => {
    const tr = e.target.closest("tr[data-id]"); if (!tr) return;
    const a = rows.find(r => String(r.id) === tr.dataset.id);
    if (e.target.matches("[data-edit]")) fill(a);
    if (e.target.matches("[data-del]")) {
      if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = "Yakin?"; return; }
      try { await store.deleteArticle(a.id); await loadArticles(); showTab("artikel"); toast("Artikel dihapus"); } catch (x) { toast("Gagal: " + x.message); }
    }
  };
}

/* ---------------- ROUTER ---------------- */
const VIEWS = ["unit", "harga", "test-drive", "artikel", "admin"];
function route() {
  const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "unit";
  VIEWS.forEach(x => $("#view-" + x).hidden = x !== v);
  $$(".bottom a, .topnav a").forEach(a => a.classList.toggle("on", a.dataset.v === v));
  if (v === "harga") renderOffers();
  if (v === "test-drive") prefillTd();
  if (v === "admin") renderAdmin();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
renderGrid(); route(); loadGallery(); loadArticles();

if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
}
