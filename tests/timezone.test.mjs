import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');

function extractFunction(name) {
  const start = html.indexOf(`function ${name}(`);
  assert.notEqual(start, -1, `function ${name} exists`);
  const end = html.indexOf('\n    function ', start + 1);
  assert.notEqual(end, -1, `function ${name} has a following function boundary`);
  return html.slice(start, end);
}

function makeEtaContext(overrides = {}) {
  const rows = [];
  const values = {
    etaCurrentDate: '2026-12-23T16:21',
    etaLocalTz: '6',
    etaArrivalTz: '10',
    etaDistance: '1340',
    etaMinSpeed: '10.5',
    etaMaxSpeed: '10.5',
    etaInterval: '0.5',
    ...overrides
  };
  const elements = Object.fromEntries(Object.entries(values).map(([id, value]) => [id, { value }]));
  elements.etaResultsBody = { innerHTML: 'stale', appendChild(row) { rows.push(row); } };
  elements.etaNotice = { textContent: '' };
  const sandbox = {
    document: {
      getElementById(id) { return elements[id] || null; },
      querySelectorAll() { return []; },
      createElement() { return { innerHTML: '' }; }
    },
    Date
  };
  vm.runInNewContext(extractFunction('parseDateTimeInput') + '\n' + extractFunction('getRoundedDurationParts') + '\n' + extractFunction('isValidUtcOffset') + '\n' + extractFunction('formatUtcOffset') + '\n' + extractFunction('escapeHtml') + '\n' + extractFunction('calculateETA'), sandbox);
  return { calculateETA: sandbox.calculateETA, elements, rows };
}

function makeWaypointContext(overrides = {}) {
  const rows = [];
  const values = {
    wpCurrentDate: '2026-12-23T16:21',
    wpLocalTz: '-1',
    wpArrivalTz: '10',
    wpName1: 'Pilot Station',
    wpDist1: '50',
    wpSpeed1: '12',
    ...overrides
  };
  const elements = Object.fromEntries(Object.entries(values).map(([id, value]) => [id, { value }]));
  elements.wpResultsBody = { innerHTML: 'stale', appendChild(row) { rows.push(row); } };
  elements.waypointList = { querySelectorAll: () => [{ id: 'wp-1' }] };
  elements.waypointNotice = { textContent: '' };
  const sandbox = {
    document: {
      getElementById(id) { return elements[id] || null; },
      querySelectorAll() { return []; },
      createElement() { return { innerHTML: '', className: '' }; }
    },
    Date
  };
  vm.runInNewContext(extractFunction('parseDateTimeInput') + '\n' + extractFunction('getRoundedDurationParts') + '\n' + extractFunction('isValidUtcOffset') + '\n' + extractFunction('formatUtcOffset') + '\n' + extractFunction('escapeHtml') + '\n' + extractFunction('calculateWaypointETA'), sandbox);
  return { calculateWaypointETA: sandbox.calculateWaypointETA, elements, rows };
}

test('device timezone offset is expressed as signed UTC hours', () => {
  const source = extractFunction('getDeviceUtcOffset');
  const FakeDate = class extends Date {
    getTimezoneOffset() { return -345; }
  };
  const sandbox = { Date: FakeDate };
  vm.runInNewContext(source, sandbox);
  assert.equal(sandbox.getDeviceUtcOffset(), 5.75);
});

test('formats quarter-hour UTC offsets', () => {
  const sandbox = {};
  vm.runInNewContext(extractFunction('formatUtcOffset'), sandbox);
  assert.equal(sandbox.formatUtcOffset(5.75), 'UTC+05:45');
  assert.equal(sandbox.formatUtcOffset(-3.5), 'UTC-03:30');
  assert.equal(sandbox.formatUtcOffset(0), 'UTC+00:00');
});

test('ETA uses local and arrival zones and displays the arrival UTC offset', () => {
  const ctx = makeEtaContext();
  ctx.calculateETA();
  assert.equal(ctx.rows.length, 1);
  assert.match(ctx.rows[0].innerHTML, /03:58 29 Dec 2026/);
  assert.match(ctx.rows[0].innerHTML, /UTC\+10:00/);
});

test('ETA accepts a quarter-hour arrival zone', () => {
  const ctx = makeEtaContext({ etaArrivalTz: '5.75' });
  ctx.calculateETA();
  assert.equal(ctx.rows.length, 1);
  assert.match(ctx.rows[0].innerHTML, /UTC\+05:45/);
});

test('ETA does not calculate with a blank arrival zone', () => {
  const ctx = makeEtaContext({ etaArrivalTz: '' });
  ctx.calculateETA();
  assert.equal(ctx.rows.length, 0);
  assert.match(ctx.elements.etaNotice.textContent, /arrival.*time ?zone/i);
});

test('Waypoint ETA displays its arrival UTC offset', () => {
  const ctx = makeWaypointContext();
  ctx.calculateWaypointETA();
  assert.equal(ctx.rows.length, 2);
  assert.match(ctx.rows[0].innerHTML, /07:31 24 Dec 2026/);
  assert.match(ctx.rows[0].innerHTML, /UTC\+10:00/);
});
