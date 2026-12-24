import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const start = html.indexOf('<div class="scrollable-content calc-screen" id="etaScreen">');
const end = html.indexOf('<!-- ============================================\n         WAYPOINT ETA CALCULATOR', start);
assert.ok(start >= 0 && end > start, 'ETA screen boundaries exist');
const etaMarkup = html.slice(start, end);

test('ETA compact inputs preserve every existing field ID and expand by default', () => {
  for (const id of [
    'etaTimeFormat', 'etaCurrentDate', 'etaLocalTz', 'etaArrivalTz',
    'etaDistance', 'etaMinSpeed', 'etaMaxSpeed', 'etaInterval'
  ]) {
    assert.equal((etaMarkup.match(new RegExp('id="' + id + '"', 'g')) || []).length, 1, id + ' remains unique');
  }
  assert.equal((etaMarkup.match(/<details class="eta-section" open>/g) || []).length, 2);
  assert.match(etaMarkup, /class="eta-voyage-grid"/);
  assert.match(etaMarkup, /data-time-format="24h"[\s\S]*?setEtaTimeFormat\('24h'\)/);
  assert.match(etaMarkup, /data-time-format="12h"[\s\S]*?setEtaTimeFormat\('12h'\)/);
  assert.match(etaMarkup, /class="eta-speed-grid"/);
  assert.match(etaMarkup, /class="input-group eta-current-time"/);
  assert.match(etaMarkup, /class="input-group eta-speed-interval"/);
});

test('ETA results retain one semantic three-column header', () => {
  assert.match(etaMarkup, /<table class="eta-results-table" aria-label="ETA results">/);
  assert.match(etaMarkup, /<th scope="col">Speed<\/th>/);
  assert.match(etaMarkup, /<th scope="col">ETA<\/th>/);
  assert.match(etaMarkup, /<th scope="col">Steaming time<\/th>/);
  assert.match(etaMarkup, /<tbody id="etaResultsBody"><\/tbody>/);
});

test('mobile ETA CSS restores a visible table header and compact table rows', () => {
  assert.match(html, /#etaScreen \.eta-results-table thead\s*\{[\s\S]*?display:\s*table-header-group/);
  assert.match(html, /#etaScreen \.eta-results-table tbody\s*\{\s*display:\s*table-row-group/);
  assert.match(html, /#etaScreen \.eta-results-table tbody tr\s*\{\s*display:\s*table-row/);
  assert.match(html, /#etaScreen \.eta-results-table tbody td::before\s*\{\s*display:\s*none/);
});

test('ETA voyage and speed grids use two columns with full-width date and interval fields', () => {
  assert.match(html, /#etaScreen \.eta-voyage-grid\s*\{[\s\S]*?grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(html, /#etaScreen \.eta-section \.btn-now\s*\{[^}]*min-height:\s*48px/);
  assert.match(html, /#etaScreen \.eta-current-time,\s*#etaScreen \.eta-timezone,\s*#etaScreen \.eta-speed-interval\s*\{\s*grid-column:\s*1\s*\/\s*-1/);
  assert.match(html, /#etaScreen \.eta-timezone-fields,\s*#etaScreen \.eta-speed-grid\s*\{[\s\S]*?grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
});


test('ETA time format toggle supports 12h and 24h display and persistence', () => {
  assert.match(html, /function setEtaTimeFormat\(format\)/);
  assert.match(html, /localStorage\.setItem\('helmEtaTimeFormat', format\)/);
  assert.match(html, /localStorage\.getItem\('helmEtaTimeFormat'\)/);
  assert.match(html, /timeFormat === '12h' \? \(\(hour24 \+ 11\) % 12\) \+ 1 : hour24/);
  assert.match(html, /hour24 < 12 \? ' AM' : ' PM'/);
});


test('Waypoint ETA exposes the shared compact 12H / 24H format control', () => {
  const start = html.indexOf('<div class="scrollable-content calc-screen" id="waypointScreen">');
  const end = html.indexOf('<!-- ============================================\n         SPEED CALCULATOR', start);
  assert.ok(start >= 0 && end > start, 'Waypoint ETA screen boundaries exist');
  const waypointMarkup = html.slice(start, end);
  assert.match(waypointMarkup, /class="waypoint-time-format"/);
  assert.match(waypointMarkup, /data-time-format="24h"/);
  assert.match(waypointMarkup, /data-time-format="12h"/);
  assert.match(html, /const timeFormat = document\.getElementById\('etaTimeFormat'\)\?\.value \|\| '24h';/);
  assert.match(html, /function setEtaTimeFormat\(format\)[\s\S]*?waypointScreen \.eta-format-option/);
});
