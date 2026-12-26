import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const home = html.slice(
  html.indexOf('<div class="scrollable-content home-screen" id="homeScreen">'),
  html.indexOf('<!-- ============================================\n         ETA CALCULATOR')
);

test('homepage keeps all seven calculators in stable catalogue groups', () => {
  const ids = [...home.matchAll(/<article class="tool-entry" data-tool-id="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(ids, ['eta', 'waypoint', 'speed', 'interpolation', 'anchorage', 'wind', 'cpa']);
  assert.match(home, /id="passageToolsHeading">Passage/);
  assert.match(home, /id="watchToolsHeading">Watch and anchor/);
  assert.equal((home.match(/class="calc-card" role="button"/g) || []).length, 7);
});

test('pinned section starts hidden and each tool has an accessible options menu', () => {
  assert.match(home, /id="pinnedToolsSection"[^>]*hidden/);
  assert.equal((home.match(/class="tool-menu-trigger"[^>]*aria-haspopup="menu"/g) || []).length, 7);
  assert.equal((home.match(/role="menuitem" data-tool-action="pin"/g) || []).length, 7);
});

test('pinned tool state is validated, deduplicated, persisted locally and rendered as copies', () => {
  assert.match(html, /const PINNED_TOOLS_STORAGE_KEY = 'helm-tools-pinned'/);
  assert.match(html, /stored\.filter\(id => availableToolIds\.has\(id\)\)/);
  assert.match(html, /\[\.\.\.new Set\(stored\.filter/);
  assert.match(html, /localStorage\.setItem\(PINNED_TOOLS_STORAGE_KEY, JSON\.stringify\(pinnedToolIds\)\)/);
  assert.match(html, /source\.cloneNode\(true\)/);
  assert.match(html, /pinnedToolsSection\.hidden = pinnedToolIds\.length === 0/);
});

test('tool menus support keyboard dismissal and preserve calculator keyboard access', () => {
  assert.match(html, /event\.key === 'Escape'/);
  assert.match(html, /closeToolMenus\(openMenu\.closest\('\.tool-entry'\)\?\.querySelector\('\.tool-menu-trigger'\)\)/);
  assert.match(html, /event\.key === 'Enter' \|\| event\.key === ' '/);
});
