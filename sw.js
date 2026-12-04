/* ROTTA.RODEO service worker — offline play, no tracking.
   Cache version is bumped manually on releases; old caches are dropped on activate. */
const CACHE = 'rr-v6';
const ASSETS = [
  '/',
  '/index.html',
  '/404.html',
  '/manifest.webmanifest',
  '/assets/game.css',
  '/assets/game.js',
  '/assets/favicon.svg',
  '/assets/vt323-latin.woff2',
  '/assets/vt323-latin-ext.woff2',
  '/assets/icon-192.png',
  '/assets/icon-512.png',
  '/games/matopeli/index.html',
  '/games/juustokiire/index.html',
  '/games/juustonvartija/index.html',
  '/games/rotankymmenen/index.html',
  '/games/rotanloikka/index.html',
  '/games/varastorotta/index.html',
  '/games/yorotta/index.html'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      const net = fetch(req).then(res => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
