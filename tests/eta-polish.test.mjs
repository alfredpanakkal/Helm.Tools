import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const start = html.indexOf('<div class="scrollable-content calc-screen" id="etaScreen">');
const end = html.indexOf('<!-- ============================================\n         WAYPOINT ETA CALCULATOR', start);
assert.ok(start >= 0 && end > start, 'ETA screen boundaries exist');
const etaMarkup = html.slice(start, end);
const wpStart = html.indexOf('<div class="scrollable-content calc-screen" id="waypointScreen">');
const wpEnd = html.indexOf('<!-- ============================================\n         SPEED CALCULATOR', wpStart);
assert.ok(wpStart >= 0 && wpEnd > wpStart, 'Waypoint screen boundaries exist');
const wpMarkup = html.slice(wpStart, wpEnd);
const etaCssStart = html.indexOf('/* Helm ETA compact layout');
const etaCssEnd = html.indexOf('/* Waypoint ETA compact layout', etaCssStart);
assert.ok(etaCssStart >= 0 && etaCssEnd > etaCssStart, 'ETA CSS boundaries exist');
const etaCss = html.slice(etaCssStart, etaCssEnd);

test('ETA numeric fields expose compact unit tokens without losing descriptive labels', () => {
  const labels = [
    /<label for="etaDistance">Distance to go <span class="eta-unit">NM<\/span><\/label>/,
    /<label for="etaMinSpeed">Minimum speed <span class="eta-unit">KTS<\/span><\/label>/,
    /<label for="etaMaxSpeed">Maximum speed <span class="eta-unit">KTS<\/span><\/label>/,
    /<label for="etaInterval">Speed interval <span class="eta-unit">KTS<\/span><\/label>/,
    /<label for="etaLocalTz">Local <span class="eta-unit">UTC<\/span><\/label>/,
    /<label for="etaArrivalTz">Arrival <span class="eta-unit">UTC<\/span><\/label>/
  ];
  for (const label of labels) assert.match(etaMarkup, label);
});

test('ETA input grids align field groups consistently at their top edges', () => {
  assert.match(etaCss, /#etaScreen \.eta-voyage-grid\s*\{[^}]*align-items:\s*start/);
  assert.match(etaCss, /#etaScreen \.eta-speed-grid\s*\{[^}]*align-items:\s*start/);
});

test('ETA inputs have explicit visible keyboard focus styling', () => {
  assert.match(etaCss, /#etaScreen \.eta-section input:focus-visible,\s*#waypointScreen \.wp-section input:focus-visible,\s*#waypointScreen \.wp-leg input:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--accent-light\)[^}]*outline-offset:\s*2px[^}]*border-color:\s*var\(--accent-color\)/);
});


test('ETA results expose an empty state and accessible update status', () => {
  assert.match(etaMarkup, /id="etaEmptyState" class="eta-empty-state"/);
  assert.match(etaMarkup, /id="etaUpdateStatus" class="eta-update-status" role="status" aria-live="polite"/);
});

test('ETA arrival values have primary hierarchy over supporting speed and duration', () => {
  assert.match(etaCss, /#etaScreen \.eta-results-table td:nth-child\(2\)\s*\{(?=[^}]*font-weight:\s*700)(?=[^}]*color:\s*var\(--text-bright\))[^}]*\}/);
  assert.match(etaCss, /#etaScreen \.eta-results-table td:last-child\s*\{[^}]*color:\s*var\(--text-muted\)/);
});


test('Waypoint timezone labels identify UTC offsets consistently with ETA', () => {
  assert.ok(wpMarkup.includes('<label for="wpLocalTz">Local <span class="wp-unit">UTC</span></label>'));
  assert.ok(wpMarkup.includes('<label for="wpArrivalTz">Arrival <span class="wp-unit">UTC</span></label>'));
});

test('both ETA screens define explicit keyboard focus treatment for shared inputs', () => {
  for (const selector of [
    '#etaScreen .eta-section input:focus-visible',
    '#waypointScreen .wp-section input:focus-visible',
    '#waypointScreen .wp-leg input:focus-visible'
  ]) assert.ok(html.includes(selector), selector + ' has explicit focus styling');
});

test('shared time-format controls expose synchronized selected states', () => {
  assert.match(etaMarkup, /data-time-format="24h" aria-pressed="true"/);
  assert.match(etaMarkup, /data-time-format="12h" aria-pressed="false"/);
  assert.match(wpMarkup, /data-time-format="24h" aria-pressed="true"/);
  assert.match(wpMarkup, /data-time-format="12h" aria-pressed="false"/);
  assert.match(html, /querySelectorAll\('#etaScreen \.eta-format-option, #waypointScreen \.eta-format-option'\)/);
});
