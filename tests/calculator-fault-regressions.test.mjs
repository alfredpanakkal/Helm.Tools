import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');

function extractFunction(name) {
  const start = html.indexOf('function ' + name + '(');
  assert.notEqual(start, -1, 'function ' + name + ' exists');
  const end = html.indexOf('\n    function ', start + 1);
  assert.notEqual(end, -1, 'function ' + name + ' has a following function boundary');
  return html.slice(start, end);
}

test('Beaufort lookup rounds knots without changing the supplied speed', () => {
  const start = html.indexOf('const BEAUFORT_SCALE = [');
  const end = html.indexOf('\n    ];', start) + '\n    ];'.length;
  const sandbox = {};
  vm.runInNewContext(html.slice(start, end) + '\n' + extractFunction('getBeaufortData'), sandbox);
  for (const [speed, expectedForce] of [
    [0, 0], [1, 1], [3.49, 1], [3.5, 2], [6.5, 3],
    [10.5, 4], [33.5, 8], [63.5, 12]
  ]) {
    assert.equal(sandbox.getBeaufortData(speed).force, expectedForce, speed + ' knots');
  }
});

function interpolationContext(overrides = {}) {
  const values = {
    precisionSlider: '0', refType: 'angle', valueType: 'angle',
    refInitial: '350', refFinal: '10', refValue: '355',
    valInitial: '350', valFinal: '10',
    interpResult: '', interpResultTime: '', interpNotice: '', ...overrides
  };
  const elements = Object.fromEntries(Object.entries(values).map(([id, value]) => [id, {
    value: String(value), textContent: ''
  }]));
  const sandbox = {
    document: { getElementById(id) { return elements[id] || null; } },
    normalizeAngle(angle) { return ((angle % 360) + 360) % 360; },
    getRefInitial() { return Number(elements.refInitial.value); },
    getRefFinal() { return Number(elements.refFinal.value); },
    getValInitial() { return Number(elements.valInitial.value); },
    getValFinal() { return Number(elements.valFinal.value); },
    getRefValue() { return Number(elements.refValue.value); },
    formatResult(value, type, precision) {
      return type === 'angle' ? value.toFixed(precision) + '°' : String(value);
    }
  };
  vm.runInNewContext(extractFunction('calculateInterpolation'), sandbox);
  return { elements, calculate: sandbox.calculateInterpolation };
}

test('angle interpolation unwraps both reference and value across north using the shorter arc', () => {
  const ctx = interpolationContext();
  ctx.calculate();
  assert.equal(ctx.elements.interpResult.textContent, '355°');
  assert.equal(ctx.elements.interpResultTime.textContent, '355°');
  assert.equal(ctx.elements.interpNotice.textContent, '');
});


test('angle interpolation reproduces the north-crossing midpoint as 000 degrees', () => {
  const ctx = interpolationContext({
    refInitial: '0', refFinal: '10', refValue: '5',
    valInitial: '350', valFinal: '10'
  });
  ctx.calculate();
  assert.equal(ctx.elements.interpResult.textContent, '0°');
});

test('angle interpolation rejects an exactly 180-degree reference interval', () => {
  const ctx = interpolationContext({ refInitial: '0', refFinal: '180', refValue: '90' });
  ctx.calculate();
  assert.equal(ctx.elements.interpResult.textContent, '---');
  assert.match(ctx.elements.interpNotice.textContent, /180.*ambiguous|ambiguous.*180/i);
});

test('angle interpolation rejects an exactly 180-degree value interval', () => {
  const ctx = interpolationContext({ valInitial: '0', valFinal: '180' });
  ctx.calculate();
  assert.equal(ctx.elements.interpResult.textContent, '---');
  assert.match(ctx.elements.interpNotice.textContent, /180.*ambiguous|ambiguous.*180/i);
});

test('decimalToTime preserves negative values but never emits negative zero', () => {
  const sandbox = {};
  vm.runInNewContext(extractFunction('decimalToTime'), sandbox);
  assert.equal(sandbox.decimalToTime(-1), '-1h 0m 0s');
  assert.equal(sandbox.decimalToTime(-0.5 / 3600), '0s');
  assert.equal(sandbox.decimalToTime(0), '0s');
});
