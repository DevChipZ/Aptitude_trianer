const CACHE_NAME = 'aptiforge-academy-v6';
const ASSETS = [
  './', './index.html', './style.css', './manifest.json',
  './assets/icon-192.png', './assets/icon-512.png', './assets/webby-spider.png',
  './js/app.js', './js/coach.js', './js/cheats.js', './js/store.js', './js/timer.js', './js/scratchpad.js',
  './js/generators/index.js', './js/generators/percentages.js', './js/generators/profitLoss.js',
  './js/generators/timeWork.js', './js/generators/ratioAges.js', './js/generators/numberSeries.js',
  './js/generators/codingDecoding.js'
];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then((c) => c || fetch(e.request).then((r) => {
    if (r && r.status === 200 && e.request.url.startsWith(self.location.origin)) {
      const cl = r.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(e.request, cl));
    }
    return r;
  }).catch(() => caches.match('./index.html'))));
});
