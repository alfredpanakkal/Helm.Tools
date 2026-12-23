import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const style = html.match(/<style>([\s\S]*?)<\/style>/i)?.[1] || '';

test('interactive controls meet the 48px minimum touch height', () => {
  assert.match(style, /button\s*\{[^}]*min-height:\s*48px/s);
  assert.match(style, /input:not\(\[type="range"\]\),\s*select,\s*textarea\s*\{[^}]*min-height:\s*48px/s);
});

test('small icon controls have at least 48px width', () => {
  assert.match(style, /\.remove-row-btn\s*\{[^}]*width:\s*48px/s);
  assert.match(style, /\.wind-details-toggle\s*\{[^}]*width:\s*48px/s);
});

test('input rows can shrink within narrow mobile cards', () => {
  assert.match(style, /\.input-row\s*>\s*div\s*\{[^}]*min-width:\s*0/s);
});

test('viewport metadata remains device-width and all requested media breakpoints remain present', () => {
  assert.match(html, /name="viewport"[^>]*width=device-width/);
  assert.match(style, /@media\s*\(max-width:\s*360px\)/);
  assert.match(style, /@media\s*\(max-width:\s*759px\)/);
  assert.match(style, /@media\s*\(min-width:\s*760px\)/);
  assert.match(style, /@media\s*\(min-width:\s*1024px\)/);
});
