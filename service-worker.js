const CACHE_PREFIX = 'helm-tools-shell-';
const CACHE_NAME = 'helm-tools-shell-v4';
const NAVIGATION_TIMEOUT_MS = 3000;
const APP_SHELL = [
  '/',
  '/favicon.svg',
  '/share.svg',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/icons/apple-touch-icon.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const controller = new AbortController();
      let timeoutId;

      const timeout = new Promise((_resolve, reject) => {
        timeoutId = setTimeout(() => {
          controller.abort();
          reject(new Error('Navigation request timed out'));
        }, NAVIGATION_TIMEOUT_MS);
      });

      try {
        const response = await Promise.race([
          (async () => {
            const response = await fetch(request, { signal: controller.signal });
            // fetch() resolves at headers; consume a clone so the timeout also bounds the body.
            await response.clone().arrayBuffer();
            return response;
          })(),
          timeout
        ]);

        const contentType = response.headers.get('content-type') || '';
        const isHtml = contentType.toLowerCase().includes('text/html');
        if (!response.ok || response.status !== 200 || !isHtml) {
          return (await cache.match('/')) || response;
        }

        // Only a direct, canonical root response may replace the known-good app shell.
        if (url.pathname === '/' && !response.redirected) {
          try {
            await cache.put('/', response.clone());
          } catch (_cacheError) {
            // A storage failure must not hide a successful online response.
          }
        }

        return response;
      } catch (_error) {
        return (await cache.match('/')) || Response.error();
      } finally {
        clearTimeout(timeoutId);
      }
    })());
    return;
  }

  if (!APP_SHELL.includes(url.pathname)) return;

  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request))
  );
});
