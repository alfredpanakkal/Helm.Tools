import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const start = html.indexOf('<div class="scrollable-content calc-screen" id="etaScreen">');
const end = html.indexOf('<!-- ============================================\\n         WAYPOINT ETA CALCULATOR', start);
assert.ok(start >= 0 && end > start, 'ETA screen boundaries exist');
const etaMarkup = html.slice(start, end);

test('ETA numeric inputs expose compact, visible unit suffixes', () => {
  for (const [id, unit] of [
    ['etaDistance', 'Nm'],
    ['etaMinSpeed', 'kts'],
    ['etaMaxSpeed', 'kts'],
    ['etaInterval', 'kts']
  ]) {
    const escapedId = id.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&');
    const field = new RegExp('<div class="eta-unit-field">\\s*<input[^>]*id="' + escapedId + '"[^>]*>\\s*<span class="eta-unit" aria-hidden="true">' + unit + '<\\/span>\\s*<\\/div>');
    assert.match(etaMarkup, field, id + ' has an adjacent visible unit');
  }
});

test('ETA inputs have calculator-scoped keyboard focus treatment in both themes', () => {
  assert.match(html, /#etaScreen \\.eta-section input:focus-visible\\s*\\{[^}]*outline:\\s*2px/);
  assert.match(html, /#etaScreen \\.eta-section input:focus-visible\\s*\\{[^}]*outline-offset:\\s*2px/);
});

test('ETA unit suffixes remain readable and do not shrink the input below its usable width', () => {
  assert.match(html, /#etaScreen \\.eta-unit-field\\s*\\{[^}]*display:\\s*flex/);
  assert.match(html, /#etaScreen \\.eta-unit\\s*\\{[^}]*flex:\\s*0\\s+0\\s+auto/);
  assert.match(html, /#etaScreen \\.eta-unit-field input\\s*\\{[^}]*min-width:\\s*0/);
});
