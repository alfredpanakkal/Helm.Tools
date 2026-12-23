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

function loadParseTime() {
  const sandbox = {};
  vm.runInNewContext(extractFunction('parseTime'), sandbox);
  return sandbox.parseTime;
}

function makeCPAContext(overrides = {}) {
  const rows = [];
  const targetCount = overrides.targetCount || 1;
  const { targetCount: ignoredTargetCount, ...inputOverrides } = overrides;
  const values = {
    ownCourse: '345',
    ownSpeed: '15',
    tgtName1: 'Target 1',
    tgtTime1_1: '2358',
    tgtBearing1_1: '45',
    tgtRange1_1: '10',
    tgtTime2_1: '0004',
    tgtBearing2_1: '46',
    tgtRange2_1: '9',
    ...inputOverrides
  };
  const elements = Object.fromEntries(Object.entries(values).map(([id, value]) => [id, { value }]));
  elements.cpaResultsBody = {
    innerHTML: 'stale result',
    appendChild(row) { rows.push(row); }
  };
  elements.targetList = { querySelectorAll: () => Array.from({ length: targetCount }, (_, i) => ({ id: 'tgt-' + (i + 1) })) };
  elements.targetNotice = { textContent: '' };
  elements.maneuverCard = { style: { display: 'none' } };
  elements.maneuverContent = { innerHTML: '' };

  const sandbox = {
    document: {
      getElementById(id) { return elements[id] || null; },
      createElement() { return { innerHTML: '' }; }
    },
    PLOT_INTERVAL: 6,
    normalizeAngle(angle) { return ((angle % 360) + 360) % 360; },
    drawOAWPlot() {}
  };
  vm.runInNewContext(extractFunction('parseTime') + '\n' + extractFunction('escapeHtml') + '\n' + extractFunction('calculateCPA'), sandbox);
  return { calculateCPA: sandbox.calculateCPA, elements, rows };
}

test('parseTime accepts only exact valid four-digit HHMM', () => {
  const parseTime = loadParseTime();
  assert.equal(parseTime('0830'), 510);
  assert.equal(parseTime('2358'), 1438);
  assert.equal(parseTime('0004'), 4);
  for (const invalid of ['', '8:30', '08301', '0875', '2400', '12a0', ' 830']) {
    assert.equal(parseTime(invalid), null, `expected ${JSON.stringify(invalid)} to be rejected`);
  }
});

test('CPA rejects a blank bearing and clears stale results', () => {
  const ctx = makeCPAContext({ tgtBearing1_1: '' });
  ctx.calculateCPA();
  assert.equal(ctx.rows.length, 0);
  assert.match(ctx.elements.targetNotice.textContent, /T1.*bearing/i);
  assert.equal(ctx.elements.cpaResultsBody.innerHTML, '');
});

for (const invalidTime of ['8:30', '08301', '0875']) {
  test(`CPA rejects malformed observation time ${invalidTime}`, () => {
    const ctx = makeCPAContext({ tgtTime1_1: invalidTime });
    ctx.calculateCPA();
    assert.equal(ctx.rows.length, 0);
    assert.match(ctx.elements.targetNotice.textContent, /T1.*time/i);
  });
}

test('CPA rejects blank own-ship course or speed', () => {
  for (const field of ['ownCourse', 'ownSpeed']) {
    const ctx = makeCPAContext({ [field]: '' });
    ctx.calculateCPA();
    assert.equal(ctx.rows.length, 0);
    assert.match(ctx.elements.targetNotice.textContent, /own ship/i);
  }
});

test('CPA accepts observations crossing midnight', () => {
  const ctx = makeCPAContext();
  ctx.calculateCPA();
  assert.equal(ctx.rows.length, 1);
  assert.equal(ctx.elements.targetNotice.textContent, '');
});

test('CPA rejects observation gaps over 60 minutes while preserving midnight rollover', () => {
  const ctx = makeCPAContext({ tgtTime1_1: '0836', tgtTime2_1: '0830' });
  ctx.calculateCPA();
  assert.equal(ctx.rows.length, 0);
  assert.equal(ctx.elements.cpaResultsBody.innerHTML, '');
  assert.match(ctx.elements.targetNotice.textContent, /no more than 60 minutes/i);
});

test('CPA maneuver recommendation prioritizes danger over warning without mixing units', () => {
  const ctx = makeCPAContext({
    targetCount: 2,
    ownSpeed: '0',
    tgtName1: 'Warning target',
    tgtTime1_1: '0900',
    tgtBearing1_1: '90',
    tgtRange1_1: '10',
    tgtTime2_1: '0945',
    tgtBearing2_1: '0',
    tgtRange2_1: '0.2',
    tgtName2: 'Danger target',
    tgtTime1_2: '0900',
    tgtBearing1_2: '90',
    tgtRange1_2: '10',
    tgtTime2_2: '0930',
    tgtBearing2_2: '0',
    tgtRange2_2: '0.5'
  });
  ctx.calculateCPA();
  assert.equal(ctx.rows.length, 2);
  assert.match(ctx.elements.maneuverContent.innerHTML, /Danger target/);
  assert.match(ctx.elements.maneuverContent.innerHTML, /ACTION REQUIRED/);
});
