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

function calculate(mode, values) {
  const sandbox = {};
  vm.runInNewContext(extractFunction('calculateSpeedMode'), sandbox);
  return sandbox.calculateSpeedMode(mode, values);
}

test('Speed mode preserves the existing 1,340 NM / 5d 12h baseline', () => {
  const result = calculate('speed', {
    distance: '1340', speed: '', days: '5', hours: '12', minutes: '0'
  });
  assert.equal(result.valid, true);
  assert.equal(result.value.toFixed(2), '10.15');
  assert.equal(result.unit, 'knots');
});

test('Speed mode rejects blank distance and zero elapsed time', () => {
  for (const values of [
    { distance: '', days: '1', hours: '0', minutes: '0' },
    { distance: '100', days: '0', hours: '0', minutes: '0' }
  ]) {
    const result = calculate('speed', { speed: '', ...values });
    assert.equal(result.valid, false);
    assert.ok(result.error);
  }
});

test('Speed mode rejects negative distance and invalid time components', () => {
  for (const values of [
    { distance: '-1', days: '1', hours: '0', minutes: '0' },
    { distance: '100', days: '-1', hours: '0', minutes: '0' },
    { distance: '100', days: '1', hours: '24', minutes: '0' },
    { distance: '100', days: '1', hours: '0', minutes: '60' }
  ]) {
    const result = calculate('speed', { speed: '', ...values });
    assert.equal(result.valid, false);
  }
});

test('Time mode converts distance and speed into multi-day elapsed time', () => {
  const result = calculate('time', {
    distance: '275', speed: '10', days: '', hours: '', minutes: ''
  });
  assert.equal(result.valid, true);
  assert.equal(result.totalMinutes, 1650);
  assert.deepEqual(
    { days: result.days, hours: result.hours, minutes: result.minutes },
    { days: 1, hours: 3, minutes: 30 }
  );
});

test('Time mode rounds to the nearest whole minute without losing day carry', () => {
  const result = calculate('time', {
    distance: '100', speed: '7', days: '', hours: '', minutes: ''
  });
  assert.equal(result.valid, true);
  assert.equal(result.totalMinutes, 857);
  assert.deepEqual(
    { days: result.days, hours: result.hours, minutes: result.minutes },
    { days: 0, hours: 14, minutes: 17 }
  );
});

test('Time mode accepts zero distance as zero duration', () => {
  const result = calculate('time', {
    distance: '0', speed: '10', days: '', hours: '', minutes: ''
  });
  assert.equal(result.valid, true);
  assert.equal(result.totalMinutes, 0);
  assert.deepEqual(
    { days: result.days, hours: result.hours, minutes: result.minutes },
    { days: 0, hours: 0, minutes: 0 }
  );
});

test('Time mode rejects missing, negative and zero speed inputs', () => {
  for (const values of [
    { distance: '', speed: '10' },
    { distance: '100', speed: '' },
    { distance: '-1', speed: '10' },
    { distance: '100', speed: '-1' },
    { distance: '100', speed: '0' }
  ]) {
    const result = calculate('time', { days: '', hours: '', minutes: '', ...values });
    assert.equal(result.valid, false);
  }
});

test('Distance mode calculates nautical miles from speed and elapsed time', () => {
  const result = calculate('distance', {
    distance: '', speed: '12', days: '1', hours: '2', minutes: '30'
  });
  assert.equal(result.valid, true);
  assert.equal(result.value, 306);
  assert.equal(result.unit, 'NM');
});

test('Distance mode accepts zero speed and zero elapsed time', () => {
  for (const values of [
    { speed: '0', days: '1', hours: '2', minutes: '30' },
    { speed: '12', days: '0', hours: '0', minutes: '0' }
  ]) {
    const result = calculate('distance', { distance: '', ...values });
    assert.equal(result.valid, true);
    assert.equal(result.value, 0);
    assert.equal(result.unit, 'NM');
  }
});

test('Distance mode rejects missing, negative and invalid inputs', () => {
  for (const values of [
    { speed: '', days: '1', hours: '0', minutes: '0' },
    { speed: '12', days: '', hours: '0', minutes: '0' },
    { speed: '-1', days: '1', hours: '0', minutes: '0' },
    { speed: '12', days: '-1', hours: '0', minutes: '0' },
    { speed: '12', days: '1', hours: '24', minutes: '0' },
    { speed: '12', days: '1', hours: '0', minutes: '60' }
  ]) {
    const result = calculate('distance', { distance: '', ...values });
    assert.equal(result.valid, false);
  }
});

test('all modes reject unsupported mode names and non-finite values', () => {
  assert.equal(calculate('unknown', {}).valid, false);
  assert.equal(calculate('time', {
    distance: '100', speed: 'Infinity', days: '', hours: '', minutes: ''
  }).valid, false);
});
