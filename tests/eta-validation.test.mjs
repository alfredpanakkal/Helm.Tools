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

function makeEta(overrides = {}) {
  const rows = [];
  const values = {
    etaCurrentDate: '2026-12-23T16:21',
    etaLocalTz: '6',
    etaArrivalTz: '10',
    etaDistance: '119.99',
    etaMinSpeed: '10',
    etaMaxSpeed: '10',
    etaInterval: '0.5',
    ...overrides
  };
  const elements = Object.fromEntries(Object.entries(values).map(([id, value]) => [id, { value }]));
  elements.etaResultsBody = { innerHTML: 'stale result', appendChild(row) { rows.push(row); } };
  elements.etaNotice = { textContent: '' };
  const sandbox = {
    document: {
      getElementById(id) { return elements[id] || null; },
      querySelectorAll() { return []; },
      createElement() { return { innerHTML: '' }; }
    },
    Date
  };
  vm.runInNewContext(
    extractFunction('parseDateTimeInput') + '\n' +
    extractFunction('getRoundedDurationParts') + '\n' +
    extractFunction('isValidUtcOffset') + '\n' +
    extractFunction('formatUtcOffset') + '\n' +
    extractFunction('escapeHtml') + '\n' + extractFunction('calculateETA'),
    sandbox
  );
  return { calculateETA: sandbox.calculateETA, elements, rows };
}

function makeWaypoint(overrides = {}, legs = [
  { id: 'wp-1', name: 'Pilot Station', distance: '50', speed: '12' },
  { id: 'wp-2', name: 'Port Entry', distance: '20', speed: '8' }
]) {
  const rows = [];
  const values = {
    wpCurrentDate: '2026-12-23T16:21',
    wpLocalTz: '-1',
    wpArrivalTz: '10',
    ...overrides
  };
  const elements = Object.fromEntries(Object.entries(values).map(([id, value]) => [id, { value }]));
  legs.forEach((leg, i) => {
    const n = i + 1;
    elements['wpName' + n] = { value: leg.name };
    elements['wpDist' + n] = { value: leg.distance };
    elements['wpSpeed' + n] = { value: leg.speed };
  });
  elements.wpResultsBody = { innerHTML: 'stale result', appendChild(row) { rows.push(row); } };
  elements.waypointList = { querySelectorAll: () => legs.map(leg => ({ id: leg.id })) };
  elements.waypointNotice = { textContent: '' };
  const sandbox = {
    document: {
      getElementById(id) { return elements[id] || null; },
      querySelectorAll() { return []; },
      createElement() { return { innerHTML: '', className: '' }; }
    },
    Date
  };
  vm.runInNewContext(
    extractFunction('parseDateTimeInput') + '\n' +
    extractFunction('getRoundedDurationParts') + '\n' +
    extractFunction('isValidUtcOffset') + '\n' +
    extractFunction('formatUtcOffset') + '\n' +
    extractFunction('escapeHtml') + '\n' + extractFunction('calculateWaypointETA'),
    sandbox
  );
  return { calculateWaypointETA: sandbox.calculateWaypointETA, elements, rows };
}

test('ETA clears stale results when the date is empty', () => {
  const ctx = makeEta({ etaCurrentDate: '' });
  ctx.calculateETA();
  assert.equal(ctx.rows.length, 0);
  assert.equal(ctx.elements.etaResultsBody.innerHTML, '');
  assert.match(ctx.elements.etaNotice.textContent, /date and time/i);
});

test('ETA rejects a blank speed interval instead of defaulting to one', () => {
  const ctx = makeEta({ etaInterval: '' });
  ctx.calculateETA();
  assert.equal(ctx.rows.length, 0);
  assert.match(ctx.elements.etaNotice.textContent, /interval/i);
});

test('ETA normalises rounded 60 minutes into the next hour', () => {
  const ctx = makeEta();
  ctx.calculateETA();
  assert.equal(ctx.rows.length, 1);
  assert.match(ctx.rows[0].innerHTML, /12 h, 0 m/);
});

test('Waypoint ETA clears stale results when the date is empty', () => {
  const ctx = makeWaypoint({ wpCurrentDate: '' });
  ctx.calculateWaypointETA();
  assert.equal(ctx.rows.length, 0);
  assert.equal(ctx.elements.wpResultsBody.innerHTML, '');
  assert.match(ctx.elements.waypointNotice.textContent, /date and time/i);
});

test('Waypoint ETA rejects an incomplete leg and suppresses the route total', () => {
  const ctx = makeWaypoint({}, [
    { id: 'wp-1', name: 'Pilot Station', distance: '50', speed: '12' },
    { id: 'wp-2', name: 'Port Entry', distance: '', speed: '8' }
  ]);
  ctx.calculateWaypointETA();
  assert.equal(ctx.rows.length, 0);
  assert.match(ctx.elements.waypointNotice.textContent, /WP2.*distance/i);
});

test('Waypoint ETA normalises rounded 60 minutes in leg and total durations', () => {
  const ctx = makeWaypoint({}, [
    { id: 'wp-1', name: 'Pilot Station', distance: '119.99', speed: '10' }
  ]);
  ctx.calculateWaypointETA();
  assert.equal(ctx.rows.length, 2);
  assert.match(ctx.rows[0].innerHTML, /0d 12h 0m/);
  assert.match(ctx.rows[1].innerHTML, /0d 12h 0m/);
});

test('ETA rejects intervals producing over 200 rows and accepts exactly 200', () => {
  const tooMany = makeEta({ etaMinSpeed: '10', etaMaxSpeed: '10.2', etaInterval: '0.000001' });
  tooMany.calculateETA();
  assert.equal(tooMany.rows.length, 0);
  assert.equal(tooMany.elements.etaResultsBody.innerHTML, '');
  assert.match(tooMany.elements.etaNotice.textContent, /no more than 200 rows/i);

  const atLimit = makeEta({ etaMinSpeed: '10', etaMaxSpeed: '10.199', etaInterval: '0.001' });
  atLimit.calculateETA();
  assert.equal(atLimit.rows.length, 200);
  assert.equal(atLimit.elements.etaNotice.textContent, '');
});
