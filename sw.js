const CACHE_PREFIX = 'cwp-3d-v';
const CACHE = CACHE_PREFIX + '3';
const CORE = [
  './', 'index.html', 'manifest.json', 'firebase-app-compat.js',
  'firebase-auth-compat.js', 'firebase-firestore-compat.js',
  'icon-192.png', 'icon-512.png'
];
const scopedUrl = path => new URL(path, self.registration.scope).href;
const coreUrls = new Set(CORE.map(scopedUrl));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE)
    .map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const key = url.origin + url.pathname;
  if (!coreUrls.has(key)) return;

  event.respondWith((async () => {
    try {
      // Keep the version check on the network and cache only successful app files.
      const response = await fetch(request, {cache: 'no-cache'});
      if (response.ok) {
        try {
          const cache = await caches.open(CACHE);
          await cache.put(key, response.clone());
        } catch {}
      }
      return response;
    } catch {
      const cache = await caches.open(CACHE);
      return await cache.match(key) || Response.error();
    }
  })());
});
