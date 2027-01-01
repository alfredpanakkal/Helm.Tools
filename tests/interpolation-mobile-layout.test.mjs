import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const start = html.indexOf('<div class="scrollable-content calc-screen" id="interpolationScreen">');
const end = html.indexOf('<!-- ============================================', start + 80);
assert.ok(start >= 0 && end > start, 'Interpolation screen boundaries exist');
const interpolationMarkup = html.slice(start, end);

test('mobile interpolation keeps the two value columns aligned in compact grids', () => {
  assert.match(html, /#interpolationScreen \.dropdown-row,\s*#interpolationScreen \.input-row\s*\{[\s\S]*?grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(html, /#interpolationScreen \.dropdown-row > div,\s*#interpolationScreen \.input-row > div\s*\{[^}]*min-width:\s*0/);
});

test('mobile interpolation time values use four equal, shrink-safe fields', () => {
  assert.match(html, /#interpolationScreen \.time-row\s*\{[\s\S]*?grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(html, /#interpolationScreen \.time-row input\s*\{[\s\S]*?min-width:\s*0[\s\S]*?font-size:\s*16px/);
  for (const id of ['refInitDays', 'refInitHours', 'refInitMins', 'refInitSecs', 'refFinalDays', 'refFinalHours', 'refFinalMins', 'refFinalSecs', 'refValDays', 'refValHours', 'refValMins', 'refValSecs']) {
    assert.match(interpolationMarkup, new RegExp('id="' + id + '"'));
  }
});

test('interpolation mobile styling is scoped and preserves existing controls and result targets', () => {
  assert.match(html, /@media \(max-width:\s*759px\)\s*\{[\s\S]*?#interpolationScreen > \.card\s*\{[^}]*padding:\s*12px/);
  for (const id of ['precisionSlider', 'refType', 'valueType', 'refInitial', 'refFinal', 'refValue', 'interpResult', 'interpResultTime', 'interpNotice']) {
    assert.match(interpolationMarkup, new RegExp('id="' + id + '"'));
  }
});
