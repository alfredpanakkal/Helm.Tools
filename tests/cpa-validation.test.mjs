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
  const plot = { targets: [] };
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
  const makeInput = (value = '') => {
    const attributes = {};
    return {
      value,
      attributes,
      setAttribute(name, attributeValue) { attributes[name] = attributeValue; },
      removeAttribute(name) { delete attributes[name]; },
      getAttribute(name) { return attributes[name] ?? null; }
    };
  };
  const elements = Object.fromEntries(Object.entries(values).map(([id, value]) => [id, makeInput(value)]));
  for (let index = 1; index <= targetCount; index++) {
    for (const prefix of ['tgtTime1_', 'tgtBearing1_', 'tgtRange1_', 'tgtTime2_', 'tgtBearing2_', 'tgtRange2_']) {
      const id = prefix + index;
      if (!elements[id]) elements[id] = makeInput('');
    }
    if (!elements['tgtName' + index]) elements['tgtName' + index] = makeInput('Target ' + index);
  }
  elements.cpaResultsBody = {
    innerHTML: 'stale result',
    appendChild(row) { rows.push(row); }
  };
  const targetDivs = Array.from({ length: targetCount }, (_, i) => {
    const classes = new Set();
    const validationMessage = { id: '', textContent: '' };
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
  elements.targetValidationLive = { textContent: '' };
  elements.cpaRiskLive = {
    textContent: '',
    attributes: {},
    setAttribute(name, value) { this.attributes[name] = value; },
    getAttribute(name) { return this.attributes[name] ?? null; }
  };
  elements.maneuverCard = { style: { display: 'none' } };
  elements.maneuverContent = { innerHTML: '' };

  const sandbox = {
    document: {
      getElementById(id) { return elements[id] || null; },
      createElement() { return { innerHTML: '' }; }
    },
    normalizeAngle(angle) { return ((angle % 360) + 360) % 360; },
    drawOAWPlot(targets) { plot.targets = targets; }
  };
  vm.runInNewContext(
    extractFunction('parseTime') + '\n' +
    extractFunction('escapeHtml') + '\n' +
    extractFunction('isHigherPriorityTarget') + '\n' +
    extractFunction('isHigherPriorityCurrentContact') + '\n' +
    extractFunction('setTargetRowValidation') + '\n' +
    extractFunction('updateCpaRiskAnnouncement') + '\n' +
    extractFunction('calculateCPA'),
    sandbox
  );
  if (overrides.targetOrder === 'reverse') targetDivs.reverse();
  return {
    calculateCPA: sandbox.calculateCPA,
    isHigherPriorityTarget: sandbox.isHigherPriorityTarget,
    elements,
    rows,
    targetDivs,
    plot
  };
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

test('CPA flags a blank bearing on its own field and clears stale results', () => {
  const ctx = makeCPAContext({ tgtBearing1_1: '' });
  ctx.calculateCPA();
  assert.equal(ctx.rows.length, 0);
  assert.match(ctx.elements.targetNotice.textContent, /Assessment excludes 1/);
  assert.match(ctx.targetDivs[0].validationMessage.textContent, /T1: enter the first observation bearing/i);
  assert.match(ctx.elements.targetValidationLive.textContent, /T1: enter the first observation bearing/i);
  assert.equal(ctx.elements.tgtBearing1_1.attributes['aria-invalid'], 'true');
  assert.equal(ctx.elements.tgtBearing1_1.attributes['aria-describedby'], 'target-error-1');
  assert.equal(ctx.elements.cpaResultsBody.innerHTML, '');
});

for (const invalidTime of ['8:30', '08301', '0875']) {
  test('CPA flags malformed observation time ' + invalidTime + ' on its own field', () => {
    const ctx = makeCPAContext({ tgtTime1_1: invalidTime });
    ctx.calculateCPA();
    assert.equal(ctx.rows.length, 0);
    assert.match(ctx.targetDivs[0].validationMessage.textContent, /T1: enter the first observation time/i);
    assert.equal(ctx.elements.tgtTime1_1.attributes['aria-invalid'], 'true');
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

test('target row errors are refreshed even while own-ship inputs are invalid', () => {
  const ctx = makeCPAContext({ tgtBearing1_1: '' });
  ctx.calculateCPA();
  assert.equal(ctx.targetDivs[0].classList.contains('target-invalid'), true);
  assert.equal(ctx.elements.tgtBearing1_1.attributes['aria-invalid'], 'true');

  ctx.elements.tgtBearing1_1.value = '90';
  ctx.elements.ownSpeed.value = '';
  ctx.calculateCPA();

  assert.equal(ctx.targetDivs[0].classList.contains('target-invalid'), false);
  assert.equal(ctx.targetDivs[0].validationMessage.textContent, '');
  assert.equal(ctx.elements.tgtBearing1_1.attributes['aria-invalid'], undefined);
  assert.doesNotMatch(ctx.elements.targetValidationLive.textContent, /T1:/);
  assert.match(ctx.elements.targetNotice.textContent, /own ship/i);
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
  assert.match(ctx.targetDivs[0].validationMessage.textContent, /no more than 60 minutes/i);
  assert.equal(ctx.elements.tgtTime1_1.attributes['aria-invalid'], 'true');
  assert.equal(ctx.elements.tgtTime2_1.attributes['aria-invalid'], 'true');
});

test('CPA measures future, passed and at-observation TCPA from the second observation', () => {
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
  assert.match(future.rows[0].innerHTML, /5\.00 Nm/);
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
  assert.match(passed.rows[0].innerHTML, /CPA passed 7\.5 min before 2nd observation/);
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
  assert.match(atSecondObservation.rows[0].innerHTML, /At 2nd observation/);
  assert.match(atSecondObservation.rows[0].innerHTML, /7\.07 Nm/);
  assert.match(atSecondObservation.rows[0].innerHTML, /SAFE/);
  assert.equal(atSecondObservation.elements.maneuverCard.style.display, 'none');
});

test('CPA keeps close contacts at or just past CPA visible and alerted', () => {
  const at = makeCPAContext({
    ownSpeed: '0',
    tgtTime1_1: '0900',
    tgtBearing1_1: '180',
    tgtRange1_1: '1',
    tgtTime2_1: '0915',
    tgtBearing2_1: '135',
    tgtRange2_1: '0.7071067811865476'
  });
  at.calculateCPA();
  assert.match(at.rows[0].innerHTML, /At 2nd observation/);
  assert.match(at.rows[0].innerHTML, /0\.71 Nm/);
  assert.match(at.rows[0].innerHTML, /DANGER/);
  assert.match(at.elements.maneuverContent.innerHTML, /Current close contact/);

  const passed = makeCPAContext({
    ownSpeed: '0',
    tgtTime1_1: '0900',
    tgtBearing1_1: '90',
    tgtRange1_1: '10',
    tgtTime2_1: '0915',
    tgtBearing2_1: '270',
    tgtRange2_1: '0.1'
  });
  passed.calculateCPA();
  assert.match(passed.rows[0].innerHTML, /CPA passed 0\.1 min before 2nd observation/);
  assert.match(passed.rows[0].innerHTML, /0\.10 Nm/);
  assert.match(passed.rows[0].innerHTML, /DANGER/);
  assert.match(passed.elements.maneuverContent.innerHTML, /Current close contact/);
  assert.match(passed.elements.maneuverContent.innerHTML, /excluded from future-encounter ranking/);
});

test('CPA retains close contacts with no measurable relative motion', () => {
  const ctx = makeCPAContext({
    ownSpeed: '0',
    tgtTime1_1: '0900',
    tgtBearing1_1: '90',
    tgtRange1_1: '0.5',
    tgtTime2_1: '0915',
    tgtBearing2_1: '90',
    tgtRange2_1: '0.5'
  });
  ctx.calculateCPA();
  assert.equal(ctx.rows.length, 1);
  assert.match(ctx.rows[0].innerHTML, /Indeterminate/);
  assert.match(ctx.rows[0].innerHTML, /0\.50 Nm/);
  assert.match(ctx.rows[0].innerHTML, /DANGER/);
  assert.match(ctx.elements.maneuverContent.innerHTML, /No measurable relative motion; TCPA is indeterminate/);
  assert.equal(ctx.plot.targets[0].noRelativeMotion, true);
});

test('CPA accepts zero range as a valid immediate close-contact observation', () => {
  const ctx = makeCPAContext({
    ownSpeed: '0',
    tgtTime1_1: '0900',
    tgtBearing1_1: '90',
    tgtRange1_1: '0',
    tgtTime2_1: '0915',
    tgtBearing2_1: '90',
    tgtRange2_1: '0'
  });
  ctx.calculateCPA();
  assert.equal(ctx.rows.length, 1);
  assert.match(ctx.rows[0].innerHTML, /0\.00 Nm/);
  assert.match(ctx.rows[0].innerHTML, /DANGER/);
  assert.match(ctx.elements.maneuverContent.innerHTML, /Current close contact/);
});

test('CPA rejects negative target ranges while allowing zero', () => {
  const ctx = makeCPAContext({ tgtRange2_1: '-0.1' });
  ctx.calculateCPA();
  assert.equal(ctx.rows.length, 0);
  assert.match(ctx.targetDivs[0].validationMessage.textContent, /zero or greater/i);
  assert.equal(ctx.elements.tgtRange2_1.attributes['aria-invalid'], 'true');
});

test('non-finite calculations flag only the affected target and preserve valid contacts', () => {
  const ctx = makeCPAContext({
    targetCount: 2,
    ownSpeed: '0',
    tgtTime1_1: '0900',
    tgtBearing1_1: '90',
    tgtRange1_1: '1e200',
    tgtTime2_1: '0915',
    tgtBearing2_1: '91',
    tgtRange2_1: '1e200',
    tgtName2: 'Valid target',
    tgtTime1_2: '0900',
    tgtBearing1_2: '90',
    tgtRange1_2: '10',
    tgtTime2_2: '0915',
    tgtBearing2_2: '90',
    tgtRange2_2: '5'
  });
  ctx.calculateCPA();
  assert.equal(ctx.rows.length, 1);
  assert.match(ctx.rows[0].innerHTML, /Valid target/);
  assert.match(ctx.rows[0].innerHTML, /DANGER/);
  assert.match(ctx.targetDivs[0].validationMessage.textContent, /calculation is not finite/i);
  assert.equal(ctx.targetDivs[0].classList.contains('target-invalid'), true);
  assert.match(ctx.elements.targetNotice.textContent, /Assessment excludes 1/);
});


test('CPA alerts on close current range even when future CPA is beyond the forecast window', () => {
  const ctx = makeCPAContext({
    ownSpeed: '0',
    tgtTime1_1: '0900',
    tgtBearing1_1: '90',
    tgtRange1_1: '0.6',
    tgtTime2_1: '0915',
    tgtBearing2_1: '90',
    tgtRange2_1: '0.5'
  });
  ctx.calculateCPA();
  assert.equal(ctx.rows.length, 1);
  assert.match(ctx.rows[0].innerHTML, /75\.0 min after 2nd observation/);
  assert.match(ctx.rows[0].innerHTML, /0\.50 Nm/);
  assert.match(ctx.rows[0].innerHTML, /DANGER/);
  assert.match(ctx.elements.maneuverContent.innerHTML, /Current close contact/);
  assert.doesNotMatch(ctx.elements.maneuverContent.innerHTML, /Future encounter/);
});


test('CPA risk live region announces contact or severity changes and clears resolved alerts', () => {
  const liveRegion = {
    textContent: '',
    attributes: {},
    setAttribute(name, value) { this.attributes[name] = value; },
    getAttribute(name) { return this.attributes[name] ?? null; }
  };
  const sandbox = { document: { getElementById: () => liveRegion } };
  vm.runInNewContext(extractFunction('updateCpaRiskAnnouncement'), sandbox);

  sandbox.updateCpaRiskAnnouncement('Current contact T1 DANGER', 'current:1:DANGER');
  assert.equal(liveRegion.textContent, 'Current contact T1 DANGER');
  sandbox.updateCpaRiskAnnouncement('Current contact T1 DANGER, range changed', 'current:1:DANGER');
  assert.equal(liveRegion.textContent, 'Current contact T1 DANGER');
  sandbox.updateCpaRiskAnnouncement('Current contact T1 WARNING', 'current:1:WARNING');
  assert.equal(liveRegion.textContent, 'Current contact T1 WARNING');
  sandbox.updateCpaRiskAnnouncement('', '');
  assert.equal(liveRegion.textContent, 'CPA risk alerts cleared.');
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
  assert.match(ctx.elements.targetNotice.textContent, /Assessment excludes 1 incomplete, invalid/i);
  assert.match(ctx.elements.targetValidationLive.textContent, /T2: enter the second observation time/i);
  assert.match(ctx.targetDivs[1].validationMessage.textContent, /T2: enter the second observation time/i);
  assert.equal(ctx.targetDivs[1].classList.contains('target-invalid'), true);
  assert.equal(ctx.elements.tgtTime2_2.attributes['aria-invalid'], 'true');
  assert.equal(ctx.elements.tgtTime2_2.attributes['aria-describedby'], 'target-error-2');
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

test('CPA priority comparator is transitive for near-equal CPA values in any row order', () => {
  const sandbox = {};
  vm.runInNewContext(extractFunction('isHigherPriorityTarget'), sandbox);
  const a = { name: 'smallest CPA', status: 'WARNING', cpa: 1.0, tcpa: 20, tgtNum: '3' };
  const b = { name: 'middle CPA', status: 'WARNING', cpa: 1.00000000075, tcpa: 20, tgtNum: '2' };
  const c = { name: 'largest CPA', status: 'WARNING', cpa: 1.0000000015, tcpa: 20, tgtNum: '1' };
  const permutations = [[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]];
  for (const order of permutations) {
    const winner = order.reduce((best, candidate) =>
      sandbox.isHigherPriorityTarget(candidate, best) ? candidate : best, null);
    assert.equal(winner.name, 'smallest CPA');
  }
});


test('CPA aspect uses the latest observed bearing and reports Green/Red sides', () => {
  const cases = [
    { bearing1: '354.2894', range1: '5.0249', bearing2: '000', range2: '5', expected: 'G90' },
    { bearing1: '312.2737', range1: '7.4330', bearing2: '315', range2: '7.0711', expected: 'G45' },
    { bearing1: '000', range1: '5.5', bearing2: '000', range2: '5', expected: 'G0' },
    { bearing1: '5.7106', range1: '5.0249', bearing2: '000', range2: '5', expected: 'R90' },
    { bearing1: '47.7263', range1: '7.4330', bearing2: '045', range2: '7.0711', expected: 'R45' }
  ];
  for (const fixture of cases) {
    const ctx = makeCPAContext({
      ownSpeed: '0', tgtTime1_1: '1200',
      tgtBearing1_1: fixture.bearing1, tgtRange1_1: fixture.range1,
      tgtTime2_1: '1206', tgtBearing2_1: fixture.bearing2, tgtRange2_1: fixture.range2
    });
    ctx.calculateCPA();
    assert.equal(ctx.rows.length, 1);
    assert.match(ctx.rows[0].innerHTML, new RegExp('data-label="Aspect">' + fixture.expected + '<'));
  }
});

test('CPA aspect rounds correctly at the 0 and 180 degree boundaries', () => {
  const fixtures = [
    { bearing1: '359.9918368051', range1: '4.9000024867', expected: 'G180' },
    { bearing1: '0.0078430772', range1: '5.0999976109', expected: 'R0' }
  ];
  for (const fixture of fixtures) {
    const ctx = makeCPAContext({
      ownSpeed: '0', tgtTime1_1: '1200',
      tgtBearing1_1: fixture.bearing1, tgtRange1_1: fixture.range1,
      tgtTime2_1: '1206', tgtBearing2_1: '000', tgtRange2_1: '5'
    });
    ctx.calculateCPA();
    assert.equal(ctx.rows.length, 1);
    assert.match(ctx.rows[0].innerHTML, new RegExp('data-label="Aspect">' + fixture.expected + '<'));
  }
});
