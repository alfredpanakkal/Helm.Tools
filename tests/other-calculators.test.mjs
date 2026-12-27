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

function contextFor(values, extra = {}) {
  const elements = Object.fromEntries(Object.entries(values).map(([id, value]) => [id, { value, textContent: '', innerHTML: '' }]));
  const sandbox = {
    document: { getElementById(id) { return elements[id] || null; } },
    window: {},
    ...extra
  };
  return { elements, sandbox };
}

function loadSpeedFunctions(sandbox) {
  vm.runInNewContext(
    `${extractFunction('calculateSpeedMode')}\n${extractFunction('calculateSpeed')}`,
    sandbox
  );
}

test('Speed rejects blank distance and clears the result', () => {
  const { elements, sandbox } = contextFor({
    speedDistance: '', speedDays: '5', speedHours: '12', speedMinutes: '0',
    speedResult: '', speedNotice: ''
  });
  loadSpeedFunctions(sandbox);
  sandbox.calculateSpeed();
  assert.equal(elements.speedResult.innerHTML, '—');
  assert.match(elements.speedNotice.textContent, /distance/i);
});

test('Speed rejects negative and out-of-range time fields', () => {
  for (const values of [
    { speedDays: '-1', speedHours: '0', speedMinutes: '0' },
    { speedDays: '0', speedHours: '24', speedMinutes: '0' },
    { speedDays: '0', speedHours: '0', speedMinutes: '60' }
  ]) {
    const { elements, sandbox } = contextFor({
      speedDistance: '100', speedDays: '0', speedHours: '1', speedMinutes: '0',
      speedResult: '', speedNotice: '', ...values
    });
    loadSpeedFunctions(sandbox);
    sandbox.calculateSpeed();
    assert.equal(elements.speedResult.innerHTML, '—');
    assert.match(elements.speedNotice.textContent, /time|day|hour|minute/i);
  }
});

test('Interpolation rejects blank and negative numeric values', () => {
  for (const values of [{ refInitial: '' }, { valFinal: '-4' }]) {
    const { elements, sandbox } = contextFor({
      precisionSlider: '6', refType: 'number', valueType: 'number',
      refInitial: '1', refFinal: '2', valInitial: '2', valFinal: '4', refValue: '0.5',
      interpResult: '', interpResultTime: '', interpNotice: '', ...values
    }, {
      getRefInitial() { return Number(elements.refInitial.value); },
      getRefFinal() { return Number(elements.refFinal.value); },
      getValInitial() { return Number(elements.valInitial.value); },
      getValFinal() { return Number(elements.valFinal.value); },
      getRefValue() { return Number(elements.refValue.value); },
      formatResult(value) { return value.toFixed(2); }
    });
    vm.runInNewContext(extractFunction('calculateInterpolation'), sandbox);
    sandbox.calculateInterpolation();
    assert.equal(elements.interpResult.textContent, '---');
    assert.match(elements.interpNotice.textContent, /enter|valid/i);
  }
});

test('Anchorage rejects a blank or negative ship length', () => {
  for (const shipLength of ['', '-10']) {
    const { elements, sandbox } = contextFor({
      shipLength, shackles: '0', swingMeters: '', swingCables: '', anchorageNotice: ''
    }, { SHACKLE_LENGTH_METERS: 27.5, CABLE_LENGTH_METERS: 185.2 });
    vm.runInNewContext(extractFunction('calculateAnchorage'), sandbox);
    sandbox.calculateAnchorage();
    assert.equal(elements.swingMeters.textContent, '—');
    assert.match(elements.anchorageNotice.textContent, /ship length/i);
  }
});

test('Anchorage accepts zero shackles', () => {
  const { elements, sandbox } = contextFor({
    shipLength: '234.8', shackles: '0', swingMeters: '', swingCables: '', anchorageNotice: ''
  }, { SHACKLE_LENGTH_METERS: 27.5, CABLE_LENGTH_METERS: 185.2 });
  vm.runInNewContext(extractFunction('calculateAnchorage'), sandbox);
  sandbox.calculateAnchorage();
  assert.equal(elements.swingMeters.textContent, '234.8');
  assert.equal(elements.anchorageNotice.textContent, '');
});

test('Wind rejects a blank required apparent-wind speed', () => {
  const { elements, sandbox } = contextFor({
    shipCourse: '0', shipSpeed: '0', appWindDir: '45', appWindSide: 'starboard',
    appWindSpeed: '', resultWindDir: '', resultWindSpeed: '', resultWindForce: '',
    beaufortTerm: '', seaCondition: '', effectOnSea: '', effectOnLand: '', windNotice: ''
  }, {
    windCalcMode: 'relToTrue',
    normalizeAngle(angle) { return ((angle % 360) + 360) % 360; },
    getBeaufortData() { return { force: 0, term: 'Calm', sea: 'Calm', seaEffect: '', landEffect: '' }; },
    degreesToCardinal() { return 'N'; },
    drawOATTriangle() {}
  });
  vm.runInNewContext(extractFunction('calculateWind'), sandbox);
  sandbox.calculateWind();
  assert.equal(elements.resultWindSpeed.textContent, '—');
  assert.match(elements.windNotice.textContent, /apparent wind speed/i);
});

test('Wind accepts course 000 and zero wind speeds', () => {
  const { elements, sandbox } = contextFor({
    shipCourse: '0', shipSpeed: '0', appWindDir: '0', appWindSide: 'starboard',
    appWindSpeed: '0', resultWindDir: '', resultWindSpeed: '', resultWindForce: '',
    beaufortTerm: '', seaCondition: '', effectOnSea: '', effectOnLand: '', windNotice: ''
  }, {
    windCalcMode: 'relToTrue',
    normalizeAngle(angle) { return ((angle % 360) + 360) % 360; },
    getBeaufortData() { return { force: 0, term: 'Calm', sea: 'Calm', seaEffect: '', landEffect: '' }; },
    degreesToCardinal() { return 'N'; },
    drawOATTriangle() {}
  });
  vm.runInNewContext(extractFunction('calculateWind'), sandbox);
  sandbox.calculateWind();
  assert.equal(elements.windNotice.textContent, '');
  assert.equal(elements.resultWindSpeed.textContent, '0.00 kts');
});

test('Speed baseline output remains 10.15 knots', () => {
  const { elements, sandbox } = contextFor({
    speedDistance: '1340', speedDays: '5', speedHours: '12', speedMinutes: '0',
    speedResult: '', speedNotice: ''
  });
  loadSpeedFunctions(sandbox);
  sandbox.calculateSpeed();
  assert.match(elements.speedResult.innerHTML, /10\.15/);
});

test('Interpolation baseline output remains 1.000000', () => {
  const { elements, sandbox } = contextFor({
    precisionSlider: '6', refType: 'number', valueType: 'number',
    refInitial: '1', refFinal: '2', valInitial: '2', valFinal: '4', refValue: '0.5',
    interpResult: '', interpResultTime: '', interpNotice: ''
  }, {
    getRefInitial() { return Number(elements.refInitial.value); },
    getRefFinal() { return Number(elements.refFinal.value); },
    getValInitial() { return Number(elements.valInitial.value); },
    getValFinal() { return Number(elements.valFinal.value); },
    getRefValue() { return Number(elements.refValue.value); },
    formatResult(value) { return value.toFixed(6); }
  });
  vm.runInNewContext(extractFunction('calculateInterpolation'), sandbox);
  sandbox.calculateInterpolation();
  assert.equal(elements.interpResult.textContent, '1.000000');
});

test('Anchorage baseline with zero shackles remains 234.8m / 1.27 cables', () => {
  const { elements, sandbox } = contextFor({
    shipLength: '234.8', shackles: '0', swingMeters: '', swingCables: '', anchorageNotice: ''
  }, { SHACKLE_LENGTH_METERS: 27.5, CABLE_LENGTH_METERS: 185.2 });
  vm.runInNewContext(extractFunction('calculateAnchorage'), sandbox);
  sandbox.calculateAnchorage();
  assert.equal(elements.swingMeters.textContent, '234.8');
  assert.equal(elements.swingCables.textContent, '1.27');
});
