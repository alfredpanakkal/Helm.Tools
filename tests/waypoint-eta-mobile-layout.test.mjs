import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const start = html.indexOf('<div class="scrollable-content calc-screen" id="waypointScreen">');
const end = html.indexOf('<!-- ============================================\n         SPEED CALCULATOR', start);
assert.ok(start >= 0 && end > start, 'Waypoint ETA screen boundaries exist');
const waypointMarkup = html.slice(start, end);

test('Waypoint ETA compact voyage details preserve existing field IDs', () => {
  for (const id of ['wpCurrentDate', 'wpLocalTz', 'wpArrivalTz']) {
    assert.equal((waypointMarkup.match(new RegExp('id="' + id + '"', 'g')) || []).length, 1, id + ' remains unique');
  }
  assert.match(waypointMarkup, /<details class="wp-section" open>/);
  assert.match(waypointMarkup, /class="wp-voyage-grid"/);
  assert.match(waypointMarkup, /data-time-format="24h"/);
  assert.match(waypointMarkup, /data-time-format="12h"/);
  assert.match(waypointMarkup, /setEtaTimeFormat\('24h'\)/);
  assert.match(waypointMarkup, /setEtaTimeFormat\('12h'\)/);
});

test('Waypoint ETA route legs and results use scoped compact classes', () => {
  assert.match(html, /div\.className = 'input-group wp-leg'/);
  assert.match(waypointMarkup, /class="card wp-route-card"/);
  assert.match(waypointMarkup, /class="wp-results-table" aria-label="Waypoint ETA results"/);
  assert.match(waypointMarkup, /<tbody id="wpResultsBody">/);
});

test('Waypoint ETA shares the persisted time format and refreshes both calculators', () => {
  assert.match(html, /querySelectorAll\('#etaScreen \.eta-format-option, #waypointScreen \.eta-format-option'\)/);
  assert.match(html, /localStorage\.getItem\('helmEtaTimeFormat'\)/);
  assert.match(html, /calculateETA\(\);\s*calculateWaypointETA\(\);/);
  assert.match(html, /const meridiem = timeFormat === '12h' \? \(hour24 < 12 \? ' AM' : ' PM'\) : ''/);
});

test('Waypoint ETA compact CSS keeps mobile fields and results within the viewport', () => {
  assert.match(html, /#waypointScreen \.wp-voyage-grid\s*\{[\s\S]*?grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(html, /#waypointScreen \.wp-timezone-fields\s*\{[\s\S]*?grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(html, /#waypointScreen \.wp-results-table tbody tr\s*\{[\s\S]*?grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(html, /#waypointScreen \.wp-results-table tbody td:nth-child\(4\)\s*\{\s*grid-column:\s*1\s*\/\s*-1/);
});


test('Waypoint ETA dynamic legs show compact distance and speed unit tokens', () => {
  assert.match(html, /<label for="wpDist\$\{wpNum\}">Distance <span class="wp-unit">NM<\/span><\/label>/);
  assert.match(html, /<label for="wpSpeed\$\{wpNum\}">Speed <span class="wp-unit">KTS<\/span><\/label>/);
});

test('Waypoint ETA dynamic leg header reserves a flexible name column between fixed controls', () => {
  assert.match(html, /#waypointScreen \.wp-leg \.dynamic-row-header\s*\{[^}]*display:\s*grid[^}]*grid-template-columns:\s*auto minmax\(0,\s*1fr\)\s*44px/);
  assert.match(html, /#waypointScreen \.wp-leg \.input-row > div\s*\{\s*min-width:\s*0/);
});

test('Waypoint ETA labels keep unit tokens aligned without squeezing the field text', () => {
  assert.match(html, /#waypointScreen \.wp-leg label\s*\{[^}]*display:\s*flex[^}]*justify-content:\s*space-between/);
  assert.match(html, /#waypointScreen \.wp-unit\s*\{[^}]*flex:\s*0 0 auto/);
});


test('Waypoint ETA results expose an empty state and accessible update status', () => {
  assert.match(waypointMarkup, /id="wpEmptyState" class="wp-empty-state"/);
  assert.match(waypointMarkup, /id="wpUpdateStatus" class="wp-update-status" role="status" aria-live="polite"/);
});

test('Waypoint ETA makes each leg arrival the primary result value', () => {
  assert.match(html, /#waypointScreen \.wp-results-table td\[data-label="ETA"\]\s*\{(?=[^}]*font-weight:\s*700)(?=[^}]*color:\s*var\(--text-bright\))[^}]*\}/);
});
