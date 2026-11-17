const CACHE_NAME = 'dps-pwa-v2';
const PRECACHE_URLS = [
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key.startsWith('dps-pwa-') && key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

// Only the install assets belong to this cache. HTML, RSC, API, models and
// versioned JS use their normal HTTP caching and never a stale PWA response.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || !PRECACHE_URLS.includes(url.pathname) || url.search) return;
  event.respondWith(caches.open(CACHE_NAME).then(async (cache) =>
    (await cache.match(event.request)) || fetch(event.request)
  ));
});
