import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createServer } from 'node:http';
import { chromium } from 'playwright';

const PREVIEW_URL = process.env.PREVIEW_URL;
const CALCULATOR_IDS = ['eta', 'waypoint', 'speed', 'interpolation', 'anchorage', 'wind', 'cpa'];

async function waitForServiceWorker(page) {
  await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) throw new Error('Service workers are unavailable in this browser context.');
    await Promise.race([
      navigator.serviceWorker.ready,
      new Promise((_, reject) => setTimeout(() => reject(new Error('Service worker did not become ready within 10 seconds.')), 10000))
    ]);
  });
}

test('the app shell reloads offline and all eleven calculators remain navigable', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the local or Cloudflare preview');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  try {
    await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
    if (new URL(PREVIEW_URL).hostname.endsWith('.workers.dev')) {
      const indexResponse = await page.goto(new URL('/index.html', PREVIEW_URL).toString(), { waitUntil: 'networkidle' });
      assert.equal(indexResponse?.status(), 200);
      assert.match(await page.title(), /Helm Tools/i);
      assert.ok(['/', '/index.html'].includes(new URL(page.url()).pathname), 'Cloudflare serves the app at the root or index document path');
    }
    await waitForServiceWorker(page);
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));

    await context.setOffline(true);
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 10000 });

    assert.match(await page.title(), /Helm Tools/i);
    assert.equal(await page.locator('#toolCatalogue .tool-entry').count(), 11);

    for (const id of CALCULATOR_IDS) {
      const card = page.locator('#toolCatalogue .tool-entry[data-tool-id="' + id + '"] .calc-card');
      assert.equal(await card.count(), 1, id + ' calculator card is present offline');
      await card.click();
      assert.notEqual((await page.locator('#headerTitle').innerText()).trim(), '', id + ' screen opens offline');
      await page.locator('#backBtn').click();
    }

    for (const name of ['Route Calculator', 'Course to Steer', 'Wheel-Over Point', 'Distance Off']) {
      const card = page.locator('#helmNavGrid .calc-card[aria-label="Open ' + name + '"]');
      assert.equal(await card.count(), 1, name + ' calculator card is present offline');
      await card.click();
      assert.equal((await page.locator('#headerTitle').innerText()).trim(), name);
      await page.locator('.nav-back').click();
    }

    assert.deepEqual(pageErrors, [], 'offline app shell has no uncaught browser errors');
  } finally {
    await context.setOffline(false);
    await context.close();
    await browser.close();
  }
});


test('a successful reconnect refreshes the cached HTML for the next offline visit', async () => {
  const originalHtml = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const updatedHtml = originalHtml.replace(/<title>[^<]*<\/title>/i, '<title>Helm Tools Cached Update</title>');
  const serviceWorker = fs.readFileSync(new URL('../service-worker.js', import.meta.url));
  const navigationCalculator = fs.readFileSync(new URL('../navigation-calculators.js', import.meta.url));
  const favicon = fs.readFileSync(new URL('../favicon.svg', import.meta.url));
  const shareIcon = fs.readFileSync(new URL('../share.svg', import.meta.url));
  const manifest = fs.readFileSync(new URL('../manifest.webmanifest', import.meta.url));
  const iconFiles = new Map([
    ['/icons/icon-192.png', fs.readFileSync(new URL('../icons/icon-192.png', import.meta.url))],
    ['/icons/icon-512.png', fs.readFileSync(new URL('../icons/icon-512.png', import.meta.url))],
    ['/icons/icon-maskable-512.png', fs.readFileSync(new URL('../icons/icon-maskable-512.png', import.meta.url))],
    ['/icons/apple-touch-icon.png', fs.readFileSync(new URL('../icons/apple-touch-icon.png', import.meta.url))]
  ]);
  let currentHtml = originalHtml;

  const server = createServer((request, response) => {
    if (request.url === '/' || request.url === '/index.html') {
      response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      response.end(currentHtml);
      return;
    }
    if (request.url === '/service-worker.js') {
      response.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' });
      response.end(serviceWorker);
      return;
    }
    if (request.url === '/navigation-calculators.js') {
      response.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' });
      response.end(navigationCalculator);
      return;
    }
    if (request.url === '/manifest.webmanifest') {
      response.writeHead(200, { 'content-type': 'application/manifest+json' });
      response.end(manifest);
      return;
    }
    const icon = iconFiles.get(request.url);
    if (icon) {
      response.writeHead(200, { 'content-type': 'image/png' });
      response.end(icon);
      return;
    }
    if (request.url === '/favicon.svg') {
      response.writeHead(200, { 'content-type': 'image/svg+xml' });
      response.end(favicon);
      return;
    }
    if (request.url === '/share.svg') {
      response.writeHead(200, { 'content-type': 'image/svg+xml' });
      response.end(shareIcon);
      return;
    }
    response.writeHead(404);
    response.end();
  });

  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    await page.goto('http://127.0.0.1:' + address.port + '/', { waitUntil: 'networkidle' });
    await waitForServiceWorker(page);
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));

    await context.setOffline(true);
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 10000 });
    assert.match(await page.title(), /Helm Tools/i);

    await context.setOffline(false);
    currentHtml = updatedHtml;
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 10000 });
    assert.equal(await page.title(), 'Helm Tools Cached Update');

    await context.setOffline(true);
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 10000 });
    assert.equal(await page.title(), 'Helm Tools Cached Update');
  } finally {
    await context.setOffline(false);
    await context.close();
    await browser.close();
    const serverClosed = new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
    server.closeAllConnections();
    await serverClosed;
  }
});


test('PWA manifest and all install icons remain available offline', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the local or Cloudflare preview');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
    await waitForServiceWorker(page);
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));

    const onlineAssets = await page.evaluate(async () => {
      const manifestResponse = await fetch('/manifest.webmanifest');
      const manifest = manifestResponse.ok ? await manifestResponse.json() : null;
      const paths = [
        '/icons/icon-192.png',
        '/icons/icon-512.png',
        '/icons/icon-maskable-512.png',
        '/icons/apple-touch-icon.png'
      ];
      const iconStatuses = await Promise.all(paths.map(async path => {
        const response = await fetch(path);
        return { path, status: response.status, contentType: response.headers.get('content-type') };
      }));
      const revalidationPaths = [
        '/favicon.svg',
        '/share.svg',
        '/manifest.webmanifest',
        ...paths
      ];
      const revalidationHeaders = await Promise.all(revalidationPaths.map(async path => {
        const response = await fetch(path);
        return { path, cacheControl: response.headers.get('cache-control') };
      }));
      return {
        manifestStatus: manifestResponse.status,
        manifestContentType: manifestResponse.headers.get('content-type'),
        manifest,
        iconStatuses,
        revalidationHeaders,
        manifestLink: document.querySelector('link[rel="manifest"]')?.getAttribute('href'),
        appleIcon: document.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href')
      };
    });

    assert.equal(onlineAssets.manifestStatus, 200);
    assert.match(onlineAssets.manifestContentType || '', /application\/manifest\+json/i);
    assert.equal(onlineAssets.manifest.name, 'Helm Tools');
    assert.equal(onlineAssets.manifest.display, 'standalone');
    assert.equal(onlineAssets.manifestLink, '/manifest.webmanifest');
    assert.equal(onlineAssets.appleIcon, '/icons/apple-touch-icon.png');
    assert.deepEqual(onlineAssets.iconStatuses.map(icon => icon.status), [200, 200, 200, 200]);
    assert.deepEqual(onlineAssets.iconStatuses.map(icon => (icon.contentType || '').split(';')[0]), ['image/png', 'image/png', 'image/png', 'image/png']);
    if (new URL(PREVIEW_URL).hostname.endsWith('.workers.dev')) {
      assert.deepEqual(
        onlineAssets.revalidationHeaders.map(asset => asset.cacheControl),
        [
          'public, max-age=0, must-revalidate',
          'public, max-age=0, must-revalidate',
          'no-cache, must-revalidate',
          'public, max-age=0, must-revalidate',
          'public, max-age=0, must-revalidate',
          'public, max-age=0, must-revalidate',
          'public, max-age=0, must-revalidate'
        ]
      );
    }

    await context.setOffline(true);
    const offlineAssets = await page.evaluate(async () => {
      const manifest = await fetch('/manifest.webmanifest');
      const icons = await Promise.all([
        '/icons/icon-192.png',
        '/icons/icon-512.png',
        '/icons/icon-maskable-512.png',
        '/icons/apple-touch-icon.png'
      ].map(path => fetch(path).then(response => response.status)));
      return { manifestStatus: manifest.status, iconStatuses: icons };
    });
    assert.equal(offlineAssets.manifestStatus, 200);
    assert.deepEqual(offlineAssets.iconStatuses, [200, 200, 200, 200]);
  } finally {
    await context.setOffline(false);
    await context.close();
    await browser.close();
  }
});
