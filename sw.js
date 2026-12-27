// Сначала сеть, потом сохранённая копия. Заметки остаются в localStorage телефона.
const CACHE = 'karta-1';
const LIB = 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl';
const SHELL = ['./', 'manifest.json', 'icon.svg?v=2', 'pin.svg?v=3', 'pin-plan.svg', 'rabbits.jpg', 'icon-192.png', LIB + '.js', LIB + '.css'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('karta-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !u.href.startsWith(LIB))) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(async () => await caches.match(e.request) || (e.request.mode === 'navigate' ? caches.match('./') : Response.error())));
});
