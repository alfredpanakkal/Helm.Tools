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

function makeCPAContext(overrides = {}) {
  const rows = [];
  const targetCount = overrides.targetCount || 1;
  const { targetCount: ignoredTargetCount, targetOrder: ignoredTargetOrder, ...inputOverrides } = overrides;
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
  const targetDivs = Array.from({ length: targetCount }, (_, i) => {
    const classes = new Set();
    const validationMessage = { textContent: '' };
    return {
      id: 'tgt-' + (i + 1),
      classList: {
        toggle(name, enabled) {
          if (enabled) classes.add(name);
          else classes.delete(name);
        },
        contains(name) { return classes.has(name); }
      },
      querySelector(selector) {
        return selector === '.target-validation-message' ? validationMessage : null;
      },
      validationMessage
    };
  });
  elements.targetList = { querySelectorAll: () => targetDivs };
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
  vm.runInNewContext(
    extractFunction('parseTime') + '\n' +
    extractFunction('escapeHtml') + '\n' +
    extractFunction('isHigherPriorityTarget') + '\n' +
    extractFunction('calculateCPA'),
    sandbox
  );
  if (overrides.targetOrder === 'reverse') targetDivs.reverse();
  return { calculateCPA: sandbox.calculateCPA, isHigherPriorityTarget: sandbox.isHigherPriorityTarget, elements, rows, targetDivs };
}

test('parseTime accepts only exact valid four-digit HHMM', () => {
  const sandbox = {};
  vm.runInNewContext(extractFunction('parseTime'), sandbox);
  assert.equal(sandbox.parseTime('0830'), 510);
  assert.equal(sandbox.parseTime('2358'), 1438);
  assert.equal(sandbox.parseTime('0004'), 4);
  for (const invalid of ['', '8:30', '08301', '0875', '2400', '12a0', ' 830']) {
    assert.equal(sandbox.parseTime(invalid), null, 'expected ' + JSON.stringify(invalid) + ' to be rejected');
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
  test('CPA rejects malformed observation time ' + invalidTime, () => {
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

test('CPA measures TCPA from the second observation and excludes CPA already passed', () => {
  const future = makeCPAContext({
    ownSpeed: '0',
    tgtTime1_1: '0900',
    tgtBearing1_1: '90',
    tgtRange1_1: '10',
    tgtTime2_1: '0915',
    tgtBearing2_1: '90',
    tgtRange2_1: '5'
  });
  future.calculateCPA();
  assert.equal(future.rows.length, 1);
  assert.match(future.rows[0].innerHTML, /15\.0 min/);
  assert.match(future.rows[0].innerHTML, /DANGER/);

  const passed = makeCPAContext({
    ownSpeed: '0',
    tgtTime1_1: '0900',
    tgtBearing1_1: '90',
    tgtRange1_1: '10',
    tgtTime2_1: '0915',
    tgtBearing2_1: '270',
    tgtRange2_1: '10'
  });
  passed.calculateCPA();
  assert.equal(passed.rows.length, 1);
  assert.match(passed.rows[0].innerHTML, /TCPA.*---/);
  assert.match(passed.rows[0].innerHTML, /SAFE/);
  assert.equal(passed.elements.maneuverCard.style.display, 'none');

  const atSecondObservation = makeCPAContext({
    ownSpeed: '0',
    tgtTime1_1: '0900',
    tgtBearing1_1: '180',
    tgtRange1_1: '10',
    tgtTime2_1: '0915',
    tgtBearing2_1: '135',
    tgtRange2_1: '7.0710678118654755'
  });
  atSecondObservation.calculateCPA();
  assert.equal(atSecondObservation.rows.length, 1);
  assert.match(atSecondObservation.rows[0].innerHTML, /TCPA.*---/);
  assert.match(atSecondObservation.rows[0].innerHTML, /SAFE/);
  assert.equal(atSecondObservation.elements.maneuverCard.style.display, 'none');
});

test('CPA prioritizes DANGER over WARNING using future encounter data', () => {
  const ctx = makeCPAContext({
    targetCount: 2,
    ownSpeed: '0',
    tgtName1: 'Warning target',
    tgtTime1_1: '0900',
    tgtBearing1_1: '81.4692',
    tgtRange1_1: '10.1119',
    tgtTime2_1: '0945',
    tgtBearing2_1: '73.3008',
    tgtRange2_1: '5.2202',
    tgtName2: 'Danger target',
    tgtTime1_2: '0900',
    tgtBearing1_2: '87.1376',
    tgtRange1_2: '10.0125',
    tgtTime2_2: '0915',
    tgtBearing2_2: '84.2894',
    tgtRange2_2: '5.0249'
  });
  ctx.calculateCPA();
  assert.equal(ctx.rows.length, 2);
  assert.match(ctx.rows[0].innerHTML, /WARNING/);
  assert.match(ctx.rows[1].innerHTML, /DANGER/);
  assert.match(ctx.elements.maneuverContent.innerHTML, /Danger target/);
  assert.match(ctx.elements.maneuverContent.innerHTML, /DANGER — urgent assessment required/);
  assert.doesNotMatch(ctx.elements.maneuverContent.innerHTML, /ACTION REQUIRED|Rule 16|Alter course|reduce speed/i);
});

test('CPA prefers smaller CPA within the same risk status before earlier TCPA', () => {
  const ctx = makeCPAContext({
    targetCount: 2,
    ownSpeed: '0',
    tgtName1: 'Larger CPA, earlier TCPA',
    tgtTime1_1: '0900',
    tgtBearing1_1: '85.4260787401',
    tgtRange1_1: '10.0319489632',
    tgtTime2_1: '0910',
    tgtBearing2_1: '80.9097230792',
    tgtRange2_1: '5.0635955605',
    tgtName2: 'Smaller CPA, later TCPA',
    tgtTime1_2: '0900',
    tgtBearing1_2: '87.1375947739',
    tgtRange1_2: '10.0124921973',
    tgtTime2_2: '0920',
    tgtBearing2_2: '84.2894068625',
    tgtRange2_2: '5.0249378106'
  });
  ctx.calculateCPA();
  assert.equal(ctx.rows.length, 2);
  assert.match(ctx.rows[0].innerHTML, /DANGER/);
  assert.match(ctx.rows[1].innerHTML, /DANGER/);
  assert.match(ctx.elements.maneuverContent.innerHTML, /Smaller CPA, later TCPA/);
});

test('CPA keeps valid target results when another target is incomplete and flags that row', () => {
  const ctx = makeCPAContext({
    targetCount: 2,
    ownSpeed: '0',
    tgtTime1_1: '0900',
    tgtBearing1_1: '87.1376',
    tgtRange1_1: '10.0125',
    tgtTime2_1: '0915',
    tgtBearing2_1: '84.2894',
    tgtRange2_1: '5.0249',
    tgtName2: 'Incomplete target',
    tgtTime1_2: '0900',
    tgtBearing1_2: '90',
    tgtRange1_2: '10'
  });
  ctx.calculateCPA();
  assert.equal(ctx.rows.length, 1);
  assert.match(ctx.rows[0].innerHTML, /DANGER/);
  assert.match(ctx.elements.targetNotice.textContent, /Assessment excludes 1 incomplete or invalid target/i);
  assert.match(ctx.targetDivs[1].validationMessage.textContent, /T2: enter the second observation time/i);
  assert.equal(ctx.targetDivs[1].classList.contains('target-invalid'), true);
  assert.equal(ctx.elements.maneuverCard.style.display, 'block');
});

test('CPA breaks same-status, same-CPA ties by earlier TCPA and stable target ID', () => {
  const ctx = makeCPAContext({
    targetCount: 2,
    targetOrder: 'reverse',
    ownSpeed: '0',
    tgtName1: 'Target one',
    tgtTime1_1: '0900',
    tgtBearing1_1: '87.1376',
    tgtRange1_1: '10.0125',
    tgtTime2_1: '0920',
    tgtBearing2_1: '84.2894',
    tgtRange2_1: '5.0249',
    tgtName2: 'Target two',
    tgtTime1_2: '0900',
    tgtBearing1_2: '87.1376',
    tgtRange1_2: '10.0125',
    tgtTime2_2: '0910',
    tgtBearing2_2: '84.2894',
    tgtRange2_2: '5.0249'
  });
  ctx.calculateCPA();
  assert.match(ctx.elements.maneuverContent.innerHTML, /Target two/);

  const exactTie = makeCPAContext({
    targetCount: 2,
    targetOrder: 'reverse',
    ownSpeed: '0',
    tgtName1: 'Target one',
    tgtTime1_1: '0900',
    tgtBearing1_1: '87.1376',
    tgtRange1_1: '10.0125',
    tgtTime2_1: '0910',
    tgtBearing2_1: '84.2894',
    tgtRange2_1: '5.0249',
    tgtName2: 'Target two',
    tgtTime1_2: '0900',
    tgtBearing1_2: '87.1376',
    tgtRange1_2: '10.0125',
    tgtTime2_2: '0910',
    tgtBearing2_2: '84.2894',
    tgtRange2_2: '5.0249'
  });
  exactTie.calculateCPA();
  assert.match(exactTie.elements.maneuverContent.innerHTML, /Target one/);
});
