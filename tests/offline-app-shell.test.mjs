import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const workerSource = fs.readFileSync(new URL('../service-worker.js', import.meta.url), 'utf8');
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const assets = fs.readFileSync(new URL('../.assetsignore', import.meta.url), 'utf8');
const headers = fs.readFileSync(new URL('../_headers', import.meta.url), 'utf8');

class MemoryCache {
  constructor(options = {}) {
    this.entries = new Map();
    this.failPut = options.failCachePut === true;
  }

  async addAll(paths) {
    for (const path of paths) {
      this.entries.set(path, new Response('cached ' + path, { status: 200 }));
    }
  }

  async match(request) {
    const key = typeof request === 'string' ? request : new URL(request.url).pathname;
    const response = this.entries.get(key);
    return response ? response.clone() : undefined;
  }

  async put(request, response) {
    if (this.failPut) throw new Error('Cache storage quota exceeded');
    const key = typeof request === 'string' ? request : new URL(request.url).pathname;
    this.entries.set(key, response.clone());
  }
}

class MemoryCacheStorage {
  constructor(options = {}) {
    this.entries = new Map();
    this.options = options;
  }

  async open(name) {
    if (!this.entries.has(name)) this.entries.set(name, new MemoryCache(this.options));
    return this.entries.get(name);
  }

  async keys() {
    return [...this.entries.keys()];
  }

  async delete(name) {
    return this.entries.delete(name);
  }
}

function createWorker(fetchImpl, options = {}) {
  const listeners = new Map();
  const caches = new MemoryCacheStorage(options);
  const timers = [];
  let nextTimerId = 2;
  let skipWaitingCalled = false;
  let claimCalled = false;
  const self = {
    location: new URL('https://helm.test/'),
    addEventListener(type, callback) {
      listeners.set(type, callback);
    },
    async skipWaiting() {
      skipWaitingCalled = true;
    },
    clients: {
      async claim() {
        claimCalled = true;
      }
    }
  };
  const sandbox = {
    self,
    caches,
    fetch: fetchImpl,
    URL,
    Response,
    AbortController,
    setTimeout(callback, delay) {
      timers.push(delay);
      if (options.fireNavigationTimeout && delay === 3000) {
        queueMicrotask(callback);
        return 1;
      }
      if (options.immediateTimeout) {
        queueMicrotask(callback);
        return 1;
      }
      if (options.delayedTimeout) return setTimeout(callback, 0);
      return setTimeout(callback, delay);
    },
    clearTimeout(id) {
      if (id !== 1) clearTimeout(id);
    }
  };

  vm.runInNewContext(workerSource, sandbox, { filename: 'service-worker.js' });

  return {
    caches,
    timers,
    get skipWaitingCalled() {
      return skipWaitingCalled;
    },
    get claimCalled() {
      return claimCalled;
    },
    async lifecycle(type) {
      let pending;
      listeners.get(type)({ waitUntil(promise) { pending = promise; } });
      await pending;
    },
    navigationWithLifetime(path = '/') {
      let responsePromise;
      let lifetimePromise;
      listeners.get('fetch')({
        request: { method: 'GET', mode: 'navigate', url: 'https://helm.test' + path },
        respondWith(promise) { responsePromise = promise; },
        waitUntil(promise) { lifetimePromise = promise; }
      });
      assert.ok(responsePromise, 'navigation request is intercepted');
      assert.ok(lifetimePromise, 'background navigation work extends the fetch event lifetime');
      return { responsePromise, lifetimePromise };
    },
    async navigation(path = '/') {
      return this.navigationWithLifetime(path).responsePromise;
    },
    fetchEvent(request) {
      let responsePromise;
      listeners.get('fetch')({
        request,
        respondWith(promise) { responsePromise = promise; }
      });
      return responsePromise;
    }
  };
}

test('service worker precaches the canonical root and public shell assets only', async () => {
  const worker = createWorker(async () => new Response('network'));
  await worker.lifecycle('install');
  const cache = await worker.caches.open('helm-tools-shell-v6');
  assert.deepEqual([...cache.entries.keys()], [
    '/', '/favicon.svg', '/share.svg', '/navigation-calculators.js', '/manifest.webmanifest',
    '/icons/icon-192.png', '/icons/icon-512.png',
    '/icons/icon-maskable-512.png', '/icons/apple-touch-icon.png'
  ]);
  assert.equal(worker.skipWaitingCalled, true);
});

test('offline navigation falls back to the cached canonical root', async () => {
  const worker = createWorker(async () => { throw new Error('offline'); });
  await worker.lifecycle('install');
  const response = await worker.navigation('/');
  assert.equal(await response.text(), 'cached /');
});

test('navigation hard limit aborts a stalled request after the cached response deadline', async () => {
  const worker = createWorker(
    (_request, options) => new Promise((_resolve, reject) => {
      options.signal.addEventListener('abort', () => reject(new Error('aborted')));
    }),
    { delayedTimeout: true }
  );
  await worker.lifecycle('install');
  const navigation = worker.navigationWithLifetime('/');
  const response = await navigation.responsePromise;
  assert.equal(await response.text(), 'cached /');
  await navigation.lifetimePromise;
  assert.ok(worker.timers.includes(3000));
  assert.ok(worker.timers.includes(30000));
});

test('navigation timeout also bounds a response body that stalls after headers', async () => {
  const worker = createWorker(
    async (_request, options) => new Response(new ReadableStream({
      start(controller) {
        options.signal.addEventListener('abort', () => controller.error(new Error('aborted')));
      }
    }), {
      status: 200,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'x-response-source': 'network'
      }
    }),
    { delayedTimeout: true }
  );
  await worker.lifecycle('install');

  const response = await worker.navigation('/');
  assert.equal(response.headers.get('x-response-source'), null);
  assert.equal(await response.text(), 'cached /');
  assert.ok(worker.timers.includes(3000));
});

test('successful root navigation refreshes the cached app shell', async () => {
  const worker = createWorker(async () => new Response('fresh app shell', { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } }));
  await worker.lifecycle('install');
  const response = await worker.navigation('/');
  assert.equal(await response.text(), 'fresh app shell');
  const cache = await worker.caches.open('helm-tools-shell-v6');
  assert.equal(await (await cache.match('/')).text(), 'fresh app shell');
});

test('a cache write failure does not hide a successful online app shell', async () => {
  const worker = createWorker(
    async () => new Response('fresh app shell', {
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8' }
    }),
    { failCachePut: true }
  );
  await worker.lifecycle('install');

  const response = await worker.navigation('/');
  assert.equal(await response.text(), 'fresh app shell');

  const cache = await worker.caches.open('helm-tools-shell-v6');
  assert.equal(await (await cache.match('/')).text(), 'cached /');
});

test('non-successful navigation preserves and serves the last known-good shell', async () => {
  const worker = createWorker(async () => new Response('server error', { status: 503 }));
  await worker.lifecycle('install');
  const response = await worker.navigation('/');
  assert.equal(await response.text(), 'cached /');
  const cache = await worker.caches.open('helm-tools-shell-v6');
  assert.equal(await (await cache.match('/')).text(), 'cached /');
});

test('a non-HTML HTTP 200 response does not replace the cached app shell', async () => {
  const worker = createWorker(async () => new Response('not an app shell', {
    status: 200,
    headers: { 'content-type': 'application/json' }
  }));
  await worker.lifecycle('install');
  const response = await worker.navigation('/');
  assert.equal(await response.text(), 'cached /');
  const cache = await worker.caches.open('helm-tools-shell-v6');
  assert.equal(await (await cache.match('/')).text(), 'cached /');
});

test('redirected navigation does not replace the cached canonical shell', async () => {
  const redirected = {
    status: 200,
    ok: true,
    redirected: true,
    headers: { get() { return 'text/html; charset=utf-8'; } },
    clone() { return new Response('redirected shell', { status: 200, headers: { 'content-type': 'text/html' } }); }
  };
  const worker = createWorker(async () => redirected);
  await worker.lifecycle('install');
  const response = await worker.navigation('/');
  assert.equal(response.redirected, true);
  const cache = await worker.caches.open('helm-tools-shell-v6');
  assert.equal(await (await cache.match('/')).text(), 'cached /');
});

test('a new shell cache is installed before older versions are deleted', async () => {
  const worker = createWorker(async () => new Response('network'));
  await worker.caches.open('helm-tools-shell-v1');
  await worker.caches.open('helm-tools-shell-v2');
  await worker.lifecycle('install');
  assert.ok((await worker.caches.keys()).includes('helm-tools-shell-v1'));
  assert.ok((await worker.caches.keys()).includes('helm-tools-shell-v2'));
  await worker.lifecycle('activate');
  assert.deepEqual(await worker.caches.keys(), ['helm-tools-shell-v6']);
  assert.equal(worker.claimCalled, true);
});

test('service worker ignores cross-origin and non-GET requests', () => {
  let fetchCalls = 0;
  const worker = createWorker(async () => {
    fetchCalls += 1;
    return new Response('network');
  });
  const crossOrigin = worker.fetchEvent({
    method: 'GET', mode: 'navigate', url: 'https://elsewhere.test/'
  });
  const nonGet = worker.fetchEvent({
    method: 'POST', mode: 'navigate', url: 'https://helm.test/'
  });
  assert.equal(crossOrigin, undefined);
  assert.equal(nonGet, undefined);
  assert.equal(fetchCalls, 0);
});

test('application registers the service worker only in secure contexts', () => {
  assert.match(html, /'serviceWorker' in navigator && window\.isSecureContext/);
  assert.match(html, /navigator\.serviceWorker\.register\('\/service-worker\.js'\)/);
});

test('Cloudflare static assets include the service worker with revalidation headers', () => {
  assert.match(assets, /^!service-worker\.js$/m);
  assert.match(assets, /^!navigation-calculators\.js$/m);
  assert.match(headers, /\/service-worker\.js\n  Cache-Control: no-cache, must-revalidate/);
  assert.match(headers, /\/navigation-calculators\.js\n  Cache-Control: no-cache, must-revalidate/);
});


test('a response slower than three seconds serves cache first and refreshes it in the background', async () => {
  let resolveNetwork;
  const worker = createWorker(
    () => new Promise(resolve => { resolveNetwork = resolve; }),
    { fireNavigationTimeout: true }
  );
  await worker.lifecycle('install');
  const navigation = worker.navigationWithLifetime('/');
  await Promise.resolve();
  await Promise.resolve();

  const firstResponse = await navigation.responsePromise;
  assert.equal(await firstResponse.text(), 'cached /');
  assert.equal(typeof resolveNetwork, 'function');

  resolveNetwork(new Response('late but complete app shell', {
    status: 200,
    headers: { 'content-type': 'text/html; charset=utf-8' }
  }));
  await navigation.lifetimePromise;

  const cache = await worker.caches.open('helm-tools-shell-v6');
  assert.equal(await (await cache.match('/')).text(), 'late but complete app shell');
  assert.ok(worker.timers.includes(3000));
  assert.ok(worker.timers.includes(30000));
});

test('a stalled response body never replaces the cached app shell', async () => {
  const worker = createWorker(
    async (_request, options) => new Response(new ReadableStream({
      start(controller) {
        options.signal.addEventListener('abort', () => controller.error(new Error('aborted')));
      }
    }), {
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8' }
    }),
    { delayedTimeout: true }
  );
  await worker.lifecycle('install');
  const navigation = worker.navigationWithLifetime('/');
  const response = await navigation.responsePromise;
  assert.equal(await response.text(), 'cached /');
  await navigation.lifetimePromise;

  const cache = await worker.caches.open('helm-tools-shell-v6');
  assert.equal(await (await cache.match('/')).text(), 'cached /');
  assert.ok(worker.timers.includes(30000));
});

test('bad navigation responses outside the app entry points are returned unchanged', async () => {
  const worker = createWorker(async () => new Response('missing page', { status: 404 }));
  await worker.lifecycle('install');
  const response = await worker.navigation('/missing-page');
  assert.equal(response.status, 404);
  assert.equal(await response.text(), 'missing page');
});

test('bad index navigation may use the cached app shell fallback', async () => {
  const worker = createWorker(async () => new Response('missing index', { status: 404 }));
  await worker.lifecycle('install');
  const response = await worker.navigation('/index.html');
  assert.equal(await response.text(), 'cached /');
});

test('service worker cache version is bumped when app-shell behaviour changes', () => {
  assert.match(workerSource, /const CACHE_NAME = 'helm-tools-shell-v6';/);
});
