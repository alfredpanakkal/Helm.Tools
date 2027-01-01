import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const assets = fs.readFileSync(new URL('../.assetsignore', import.meta.url), 'utf8');
const worker = fs.readFileSync(new URL('../service-worker.js', import.meta.url), 'utf8');
const headers = fs.readFileSync(new URL('../_headers', import.meta.url), 'utf8');
const manifestPath = new URL('../manifest.webmanifest', import.meta.url);
const manifestExists = fs.existsSync(manifestPath);
const manifest = manifestExists ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : null;

const iconSpecs = [
  { path: 'icons/icon-192.png', size: 192 },
  { path: 'icons/icon-512.png', size: 512 },
  { path: 'icons/icon-maskable-512.png', size: 512 },
  { path: 'icons/apple-touch-icon.png', size: 180 }
];

test('PWA manifest declares a stable standalone Helm Tools identity', () => {
  assert.ok(manifest, 'manifest.webmanifest exists and is valid JSON');
  if (!manifest) return;
  assert.equal(manifest.name, 'Helm Tools');
  assert.equal(manifest.short_name, 'Helm Tools');
  assert.equal(manifest.id, '/');
  assert.equal(manifest.start_url, '/');
  assert.equal(manifest.scope, '/');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.theme_color, '#161c1a');
  assert.equal(manifest.background_color, '#161c1a');
});

test('PWA manifest declares standard and maskable icons with correct dimensions', () => {
  assert.ok(manifest, 'manifest.webmanifest exists');
  if (!manifest) return;
  const icons = manifest.icons || [];
  assert.ok(icons.some(icon => icon.src === '/icons/icon-192.png' && icon.sizes === '192x192' && icon.purpose === 'any'));
  assert.ok(icons.some(icon => icon.src === '/icons/icon-512.png' && icon.sizes === '512x512' && icon.purpose === 'any'));
  assert.ok(icons.some(icon => icon.src === '/icons/icon-maskable-512.png' && icon.sizes === '512x512' && icon.purpose === 'maskable'));
});

test('all PWA PNG icons exist and have the declared square dimensions', () => {
  for (const spec of iconSpecs) {
    const path = new URL('../' + spec.path, import.meta.url);
    assert.ok(fs.existsSync(path), spec.path + ' exists');
    if (!fs.existsSync(path)) continue;
    const png = fs.readFileSync(path);
    assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], spec.path + ' is PNG');
    assert.equal(png.readUInt32BE(16), spec.size, spec.path + ' width');
    assert.equal(png.readUInt32BE(20), spec.size, spec.path + ' height');
  }
});

test('HTML links the manifest and iOS home-screen icon metadata', () => {
  assert.match(html, /<link rel="manifest" href="\/manifest\.webmanifest">/);
  assert.match(html, /<meta name="theme-color"[^>]*content="#161c1a"/);
  assert.match(html, /<link rel="apple-touch-icon" href="\/icons\/apple-touch-icon\.png">/);
  assert.match(html, /<meta name="apple-mobile-web-app-capable" content="yes">/);
  assert.match(html, /<meta name="apple-mobile-web-app-title" content="Helm Tools">/);
});

test('service worker precaches the manifest and all PWA install icons', () => {
  for (const path of [
    '/manifest.webmanifest',
    '/navigation-calculators.js',
    '/icons/icon-192.png',
    '/icons/icon-512.png',
    '/icons/icon-maskable-512.png',
    '/icons/apple-touch-icon.png'
  ]) {
    assert.ok(worker.includes("'" + path + "'"), path + ' is included in the offline app shell');
  }
});

test('Cloudflare asset allowlist explicitly includes the manifest and PWA icons', () => {
  for (const path of [
    'manifest.webmanifest',
    'navigation-calculators.js',
    'icons/icon-192.png',
    'icons/icon-512.png',
    'icons/icon-maskable-512.png',
    'icons/apple-touch-icon.png'
  ]) {
    assert.ok(assets.split(/\r?\n/).includes('!' + path), path + ' is publicly served');
  }
});

test('app-shell branding and PWA icons revalidate when a new cache version installs', () => {
  for (const path of ['/favicon.svg', '/share.svg', '/icons/*']) {
    assert.ok(
      headers.includes(path + '\n  Cache-Control: public, max-age=0, must-revalidate'),
      path + ' must revalidate so a new service-worker cache cannot inherit stale branding assets'
    );
  }
});
