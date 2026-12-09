/* GP Kangra Notes — service worker
   Caches the app shell and catalog so notes stay browsable on a bad connection.
   Bump CACHE when shell files change; old caches are pruned on activate. */

const CACHE = 'gpk-notes-v3';

/** How long to wait for fresh data before serving the cached catalog. */
const NETWORK_GRACE_MS = 1200;

const SHELL = [
  './',
  './index.html',
  './browse.html',
  './subject.html',
  './about.html',
  './contribute.html',
  './404.html',
  './data/catalog.json',
  './assets/css/app.css',
  './assets/js/app.js',
  './assets/img/favicon.svg',
  './assets/img/icon-192.png',
  './manifest.webmanifest'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Sequential, not Promise.all: firing every request at once makes modest
    // servers drop connections, and addAll would reject the whole install on a
    // single failure. One slow install beats a half-populated cache.
    for (const url of SHELL) {
      try {
        await cache.add(url);
      } catch (err) {
        console.warn('[sw] could not precache', url, err);
      }
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Only handle same-origin GETs. MEGA downloads and the map iframe pass through.
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  // Catalog: network first, so new notes appear as soon as they are published —
  // but bounded, because a dead or crawling connection would otherwise hold the
  // page blank until the request finally gives up (measured at ~2.4s offline).
  if (request.url.includes('catalog.json')) {
    event.respondWith((async () => {
      const cached = await caches.match(request);

      const network = fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(() => null);

      // First ever visit: nothing to fall back to, so the network is all we have.
      if (!cached) return (await network) || Response.error();

      const fresh = await Promise.race([
        network,
        new Promise((resolve) => setTimeout(() => resolve(null), NETWORK_GRACE_MS))
      ]);
      return fresh || cached;
    })());
    return;
  }

  // Pages are addressed by query string (browse.html?dept=ce&sem=3), but the
  // cache is keyed on the full URL — so a document lookup must ignore the
  // search params or every deep link would miss and fall through to the 404.
  const isDocument = request.mode === 'navigate' || request.destination === 'document';
  const matchOptions = isDocument ? { ignoreSearch: true } : undefined;

  // Everything else: cache first, refreshing in the background.
  event.respondWith(
    caches.match(request, matchOptions).then((cached) => {
      const network = fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(() => cached || caches.match('./404.html'));
      return cached || network;
    })
  );
});
