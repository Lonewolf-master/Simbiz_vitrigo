const SHELL_CACHE = 'simbiz-shell-v3';
const RUNTIME_CACHE = 'simbiz-static-v3';
const SHELL_URLS = ['/', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png'];
const MAX_RUNTIME_ENTRIES = 80;
const CACHEABLE_DESTINATIONS = new Set(['script', 'style', 'image', 'font', 'manifest', 'worker', 'sharedworker']);

async function cacheRuntimeAsset(request, response) {
  const cache = await caches.open(RUNTIME_CACHE);
  await cache.put(request, response);
  const keys = await cache.keys();
  const expired = keys.slice(0, Math.max(0, keys.length - MAX_RUNTIME_ENTRIES));
  await Promise.all(expired.map((key) => cache.delete(key)));
}

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL_CACHE)
    .then((cache) => cache.addAll(SHELL_URLS))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys
      .filter((key) => (key.startsWith('simbiz-shell-') && key !== SHELL_CACHE)
        || (key.startsWith('simbiz-static-') && key !== RUNTIME_CACHE))
      .map((key) => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    const networkResponse = fetch(request).then(async (response) => {
      if (response.ok) {
        try {
          const cache = await caches.open(SHELL_CACHE);
          await cache.put('/', response.clone());
        } catch {
          // Navigation must still succeed if browser storage is unavailable or full.
        }
      }
      return response;
    });
    event.waitUntil(networkResponse.then(() => undefined, () => undefined));
    event.respondWith(networkResponse.catch(async () => (await caches.match('/')) || Response.error()));
    return;
  }

  if (!CACHEABLE_DESTINATIONS.has(request.destination)) return;
  const networkResponse = fetch(request);
  event.waitUntil(networkResponse.then((response) => {
    if (response.ok && response.type === 'basic') return cacheRuntimeAsset(request, response.clone());
    return undefined;
  }, () => undefined).catch(() => undefined));
  event.respondWith(caches.match(request).then((cached) => cached || networkResponse));
});
