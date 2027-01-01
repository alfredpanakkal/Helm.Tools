import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('mobile Speed - Time - Distance keeps the three time fields in equal columns', () => {
  assert.match(
    html,
    /#speedScreen #speedTimeGroup \.input-row\s*\{[^}]*display:\s*grid;[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/s
  );
  for (const id of ['speedDays', 'speedHours', 'speedMinutes']) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
});

test('mobile speed input styling remains scoped and keeps readable input text', () => {
  assert.match(html, /#speedScreen #speedTimeGroup input\s*\{[^}]*font-size:\s*16px/s);
  assert.match(html, /#speedScreen > \.card\s*\{[^}]*padding:\s*12px/s);
});

test('mobile speed layout does not replace the existing mode or result controls', () => {
  for (const mode of ['speed', 'time', 'distance']) {
    assert.match(html, new RegExp(`data-speed-mode="${mode}"`));
  }
  assert.match(html, /id="speedResult"/);
  assert.match(html, /id="speedNotice"/);
});
