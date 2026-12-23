import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const style = html.match(/<style>([\s\S]*?)<\/style>/i)?.[1] || '';

test('buttons have a 49px safety margin and form controls remain at least 48px high', () => {
  assert.match(style, /button\s*\{[^}]*min-height:\s*49px/s);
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

function cssVariable(block, name) {
  const match = block.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`));
  assert.ok(match, `CSS variable --${name} exists`);
  return match[1];
}

function luminance(hex) {
  const rgb = hex.match(/[0-9a-f]{2}/gi).map(part => parseInt(part, 16) / 255);
  const linear = rgb.map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrast(foreground, background) {
  const a = luminance(foreground), b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

test('input borders meet 3:1 non-text contrast in both themes', () => {
  const dark = style.match(/:root\s*\{([\s\S]*?)\}/)?.[1] || '';
  const light = style.match(/\[data-theme="light"\]\s*\{([\s\S]*?)\}/)?.[1] || '';
  assert.ok(contrast(cssVariable(dark, 'input-border'), cssVariable(dark, 'input-bg')) >= 3);
  assert.ok(contrast(cssVariable(light, 'input-border'), cssVariable(light, 'input-bg')) >= 3);
  assert.ok(contrast(cssVariable(dark, 'text-muted'), cssVariable(dark, 'bg-card')) >= 4.5);
  assert.ok(contrast(cssVariable(light, 'text-muted'), cssVariable(light, 'bg-card')) >= 4.5);
});

test('HHMM uses a numeric mobile keypad and timezone fields accept signed quarter-hour values', () => {
  assert.match(html, /inputmode="numeric" id="tgtTime1_\$\{tgtNum\}"/);
  assert.match(html, /inputmode="numeric" id="tgtTime2_\$\{tgtNum\}"/);
  for (const id of ['etaLocalTz', 'etaArrivalTz', 'wpLocalTz', 'wpArrivalTz']) {
    const tag = html.match(new RegExp(`<input\\b(?=[^>]*\\bid="${id}")[^>]*>`));
    assert.ok(tag, `timezone input ${id} exists`);
    assert.match(tag[0], /min="-12"/);
    assert.match(tag[0], /step="0\.25"/);
  }
});

test('every button receives a 49px CSS minimum, including class-based controls', () => {
  assert.match(style, /button\s*\{[^}]*min-height:\s*49px/s);
  assert.match(style, /button\[class\]\s*\{[^}]*min-height:\s*49px/s);
});

test('Starboard/Port selector has sufficient room at 360px', () => {
  assert.match(style, /@media\s*\(max-width:\s*380px\)/);
  assert.match(style, /#inputApparentCard\s+\.input-row\s*\{[^}]*flex-direction:\s*column/s);
  assert.match(style, /#inputApparentCard\s+\.time-row\s+select\[aria-label="Apparent wind side"\]\s*\{[^}]*width:\s*112px\s*!important/s);
});
