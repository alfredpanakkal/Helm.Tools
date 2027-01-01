const CACHE_PREFIX = 'helm-tools-shell-';
const CACHE_NAME = 'helm-tools-shell-v6';
const NAVIGATION_TIMEOUT_MS = 3000;
const NAVIGATION_HARD_TIMEOUT_MS = 30000;
const APP_SHELL = [
  '/',
  '/favicon.svg',
  '/share.svg',
  '/navigation-calculators.js',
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
    const isAppEntry = url.pathname === '/' || url.pathname === '/index.html';
    const controller = new AbortController();
    let hardTimeoutId;
    let navigationTimeoutId;

    const updatePromise = (async () => {
      const response = await fetch(request, { signal: controller.signal });
      const contentType = response.headers.get('content-type') || '';
      const isHtml = contentType.toLowerCase().includes('text/html');

      if (
        url.pathname === '/' &&
        !response.redirected &&
        response.ok &&
        response.status === 200 &&
        isHtml
      ) {
        // Read the complete body before caching; a partial response is never a shell update.
        await response.clone().arrayBuffer();
        try {
          const cache = await caches.open(CACHE_NAME);
          await cache.put('/', response.clone());
        } catch (_cacheError) {
          // Cache storage failure must not hide a successful network response.
        }
      }

      return response;
    })();

    const hardTimeout = new Promise((_resolve, reject) => {
      hardTimeoutId = setTimeout(() => {
        controller.abort();
        reject(new Error('Navigation update exceeded the 30-second hard limit'));
      }, NAVIGATION_HARD_TIMEOUT_MS);
    });

    const boundedUpdate = Promise.race([updatePromise, hardTimeout])
      .catch(() => null)
      .finally(() => clearTimeout(hardTimeoutId));

    // Keep the background fetch alive after the page has received its quick cached response.
    event.waitUntil(boundedUpdate.then(() => undefined));

    event.respondWith((async () => {
      const quickResponse = await Promise.race([
        boundedUpdate,
        new Promise(resolve => {
          navigationTimeoutId = setTimeout(() => resolve(null), NAVIGATION_TIMEOUT_MS);
        })
      ]);
      clearTimeout(navigationTimeoutId);

      if (quickResponse) {
        const contentType = quickResponse.headers.get('content-type') || '';
        const isHtml = contentType.toLowerCase().includes('text/html');
        if (!quickResponse.ok || quickResponse.status !== 200 || !isHtml) {
          if (isAppEntry) {
            try {
              const cache = await caches.open(CACHE_NAME);
              return (await cache.match('/')) || quickResponse;
            } catch (_cacheError) {
              return quickResponse;
            }
          }
          return quickResponse;
        }
        return quickResponse;
      }

      if (isAppEntry) {
        try {
          const cache = await caches.open(CACHE_NAME);
          return (await cache.match('/')) || Response.error();
        } catch (_cacheError) {
          return Response.error();
        }
      }
      return Response.error();
    })());
    return;
  }

  if (!APP_SHELL.includes(url.pathname)) return;

  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request))
  );
});
