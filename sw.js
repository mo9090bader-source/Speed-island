// Serves the game's files from the phone, with no network. index.html fetches and keeps them (files.json: path, size, hash).
const STORE = 'speed-island', HOME = new URL('./', self.location.href);
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== HOME.origin || !u.pathname.startsWith(HOME.pathname) || u.search) return; // (with a hash behind it: the page's own download)
  const p = u.pathname.slice(HOME.pathname.length) || 'index.html'; if (p === 'files.json' || p === 'sw.js') return;
  e.respondWith((async () => {
    const C = await caches.open(STORE), l = await C.match(new URL('files.json', HOME).href);
    if (l) { const f = (await l.json()).files.find(f => f.p === p), r = f && await C.match(new URL(f.p + '?' + f.h, HOME).href); if (r) return r; }
    return fetch(e.request);
  })());
});
