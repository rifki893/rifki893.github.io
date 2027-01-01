// Tampilan dibuka dari simpanan di HP (cepat), lalu diperbarui diam-diam. Data selalu dari Google.
const CACHE = 'catat-bahan-2027.01.01-11';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) {
    const key = e.request.mode === 'navigate' ? 'index.html' : e.request;
    const fresh = fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); return caches.open(CACHE).then(x => x.put(key, c)).then(() => r); } return r; });
    e.waitUntil(fresh.catch(() => {}));
    e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(hit => hit || fresh));
  } else if (u.host === 'cdn.jsdelivr.net' || u.host.endsWith('gstatic.com') || u.host === 'fonts.googleapis.com') {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return res; })));
  }
});
