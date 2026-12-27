import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('Speed calculator exposes one accessible three-mode control', () => {
  assert.match(html, /class="speed-mode-switch"[^>]*role="group"[^>]*aria-label="Calculation mode"/);
  for (const mode of ['speed', 'time', 'distance']) {
    assert.match(html, new RegExp(`data-speed-mode="${mode}"`));
  }
  assert.match(html, /data-speed-mode="speed"[^>]*aria-pressed="true"/);
  assert.match(html, /data-speed-mode="time"[^>]*aria-pressed="false"/);
  assert.match(html, /data-speed-mode="distance"[^>]*aria-pressed="false"/);
});

test('Speed calculator keeps its existing field IDs and adds a separate speed input', () => {
  for (const id of ['speedDistance', 'speedDays', 'speedHours', 'speedMinutes']) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  assert.match(html, /id="speedRate"/);
  assert.match(html, /for="speedRate"/);
});

test('Speed calculator groups shared inputs without discarding their values', () => {
  assert.match(html, /id="speedDistanceGroup"/);
  assert.match(html, /id="speedRateGroup"[^>]*hidden/);
  assert.match(html, /id="speedTimeGroup"/);
});

test('Speed calculator has a mode-aware result label and live validation status', () => {
  assert.match(html, /id="speedResultLabel"/);
  assert.match(html, /id="speedResult"[^>]*aria-live="polite"/);
  assert.match(html, /id="speedNotice"[^>]*role="status"[^>]*aria-live="polite"/);
});

test('Speed mode switch handler is defined and calculator IDs remain stable', () => {
  assert.match(html, /function setSpeedMode\(mode\)/);
  assert.match(html, /id="speedScreen"/);
  assert.match(html, /id="speedResult"/);
});

test('Speed share summary follows the active mode and suppresses invalid results', () => {
  assert.match(html, /const speedValue = readText\('speedResult'\)/);
  assert.match(html, /speedScreen: speedValue && speedValue !== '—' \? `\$\{readText\('speedResultLabel'\)\}: \$\{speedValue\}` : ''/);
});

test('Speed tool is consistently named Speed - Time - Distance', () => {
  assert.match(html, /<div class="calc-name">Speed - Time - Distance<\/div>/);
  assert.match(html, /aria-label="Options for Speed - Time - Distance"/);
  assert.match(html, /aria-label="Speed - Time - Distance options"/);
  assert.match(html, /<h2 class="screen-heading">Speed - Time - Distance<\/h2>/);
});
