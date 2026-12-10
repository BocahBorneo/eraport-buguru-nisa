/* Service worker: cangkang aplikasi tersedia offline & cepat. Panggilan API TIDAK pernah di-cache. */
const VERSI = 'eraport-v1.1.0';
const INTI = ['./', './index.html', './ortu.html', './css/base.css?v=1.1.0', './css/admin.css?v=1.1.0', './css/ortu.css?v=1.1.0', './icons/icon.svg', './icons/icon-192.png', './manifest.json', './manifest-ortu.json',
  './js/config.js?v=1.1.0', './js/ikon.js?v=1.1.0', './js/ilustrasi.js?v=1.1.0', './js/lebah.js?v=1.1.0', './js/api.js?v=1.1.0', './js/chart.js?v=1.1.0', './js/xlsx.js?v=1.1.0', './js/app.js?v=1.1.0', './js/ortu.js?v=1.1.0',
  './js/hal-beranda.js?v=1.1.0', './js/hal-master.js?v=1.1.0', './js/hal-nilai.js?v=1.1.0', './js/hal-rekap.js?v=1.1.0', './js/hal-raport.js?v=1.1.0', './js/hal-atur.js?v=1.1.0'];

self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSI).then((c) => Promise.all(INTI.map((u) => c.add(u).catch(() => null)))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSI).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('message', (e) => { if (e.data === 'skipWaiting') self.skipWaiting(); });

self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;                                   // POST (API) langsung ke jaringan
  if (u.hostname.endsWith('script.google.com') || u.hostname.endsWith('googleusercontent.com') || u.hostname.includes('accounts.google')) return;
  if (u.origin !== location.origin) {                                // font Google: cache-first
    if (u.hostname.includes('fonts.g')) e.respondWith(caches.open(VERSI).then((c) => c.match(r).then((h) => h || fetch(r).then((n) => { c.put(r, n.clone()); return n; }).catch(() => h))));
    return;
  }
  if (r.mode === 'navigate') {                                       // halaman: jaringan dulu, cadangan cache
    e.respondWith(fetch(r).then((n) => { const k = n.clone(); caches.open(VERSI).then((c) => c.put(r, k)); return n; }).catch(() => caches.match(r, { ignoreSearch: true }).then((h) => h || caches.match(u.pathname.endsWith('ortu.html') ? './ortu.html' : './index.html'))));
    return;
  }
  e.respondWith(caches.match(r).then((h) => {                        // aset: stale-while-revalidate
    const net = fetch(r).then((n) => { if (n.ok) { const k = n.clone(); caches.open(VERSI).then((c) => c.put(r, k)); } return n; }).catch(() => h);
    return h || net;
  }));
});
