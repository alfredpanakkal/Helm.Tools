import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const worker = fs.readFileSync(new URL('../service-worker.js', import.meta.url), 'utf8');
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const assets = fs.readFileSync(new URL('../.assetsignore', import.meta.url), 'utf8');
const headers = fs.readFileSync(new URL('../_headers', import.meta.url), 'utf8');

test('service worker precaches the complete static app shell', () => {
  for (const path of ['/', '/index.html', '/favicon.svg', '/share.svg']) {
    assert.ok(worker.includes(`'${path}'`), `${path} is precached`);
  }
  assert.match(worker, /cache\.addAll\(APP_SHELL\)/);
});

test('service worker provides an offline navigation fallback', () => {
  assert.match(worker, /request\.mode === 'navigate'/);
  assert.match(worker, /fetch\(request\)\.catch/);
  assert.match(worker, /cache\.match\('\/index\.html'\)/);
});

test('service worker limits interception to same-origin GET requests', () => {
  assert.match(worker, /request\.method !== 'GET'/);
  assert.match(worker, /url\.origin !== self\.location\.origin/);
});

test('application registers the service worker only in secure contexts', () => {
  assert.match(html, /'serviceWorker' in navigator && window\.isSecureContext/);
  assert.match(html, /navigator\.serviceWorker\.register\('\/service-worker\.js'\)/);
});

test('Cloudflare static assets include the service worker with revalidation headers', () => {
  assert.match(assets, /^!service-worker\.js$/m);
  assert.match(headers, /\/service-worker\.js\n  Cache-Control: no-cache, must-revalidate/);
});
