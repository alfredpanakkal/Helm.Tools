import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');

function extractFunction(name) {
  const start = html.indexOf(`function ${name}(`);
  assert.notEqual(start, -1, `function ${name} exists`);
  const end = html.indexOf('\n    function ', start + 1);
  const fallback = html.indexOf('\n\n    // Populate date/time defaults', start + 1);
  return html.slice(start, end === -1 ? fallback : end);
}

test('Clear inputs asks for confirmation and leaves values untouched when cancelled', () => {
  const input = { value: '123', hasAttribute: () => false, type: 'number', readOnly: false };
  let recalculated = false;
  const active = { id: 'speedScreen', querySelectorAll: () => [input] };
  const sandbox = {
    document: { querySelector: () => active },
    confirm: () => false,
    calculateSpeed() { recalculated = true; }
  };
  vm.runInNewContext(extractFunction('clearAll'), sandbox);
  sandbox.clearAll();
  assert.equal(input.value, '123');
  assert.equal(recalculated, false);
});

test('Clear inputs empties all editable fields after confirmation', () => {
  const fields = [
    { value: '123', type: 'number', readOnly: false },
    { value: '08:30', type: 'text', readOnly: false },
    { value: '24h', type: 'text', readOnly: true },
    { value: '6', type: 'range', readOnly: false }
  ];
  const active = {
    id: 'speedScreen',
    querySelectorAll(selector) {
      if (selector === 'textarea') return [];
      assert.equal(selector, 'input:not([readonly]):not([type="range"]):not([type="hidden"])');
      return fields.filter(f => !f.readOnly && f.type !== 'range' && f.type !== 'hidden');
    }
  };
  let recalculated = false;
  const sandbox = {
    document: { querySelector: () => active },
    confirm: message => message === 'Clear this calculator?',
    calculateSpeed() { recalculated = true; }
  };
  vm.runInNewContext(extractFunction('clearAll'), sandbox);
  sandbox.clearAll();
  assert.equal(fields[0].value, '');
  assert.equal(fields[1].value, '');
  assert.equal(fields[2].value, '24h');
  assert.equal(fields[3].value, '6');
  assert.equal(recalculated, true);
});

test('Waypoint and CPA initialisers do not insert sample rows', () => {
  let waypointAdds = 0, targetAdds = 0;
  const waypointList = { children: [] };
  const targetList = { children: [] };
  const sandbox = {
    document: { getElementById(id) { return id === 'waypointList' ? waypointList : targetList; } },
    addWaypoint() { waypointAdds++; },
    addTarget() { targetAdds++; },
    calculateWaypointETA() {},
    calculateCPA() {}
  };
  vm.runInNewContext(extractFunction('initWaypointETA') + '\n' + extractFunction('initCPA'), sandbox);
  sandbox.initWaypointETA();
  sandbox.initCPA();
  assert.equal(waypointAdds, 0);
  assert.equal(targetAdds, 0);
});

test('Removed waypoint can be restored in its previous position', () => {
  let removed = false, inserted = null, calculated = 0;
  const el = { id: 'wp-1', nextSibling: null, parentNode: null, remove() { removed = true; this.parentNode = null; } };
  const list = {
    appendChild(node) { inserted = node; node.parentNode = this; },
    insertBefore(node, before) { inserted = node; node.parentNode = this; this.before = before; }
  };
  const notice = { innerHTML: '', textContent: '' };
  const sandbox = {
    lastRemovedWaypoint: null,
    document: { getElementById(id) { return id === 'wp-1' ? el : id === 'waypointList' ? list : notice; } },
    calculateWaypointETA() { calculated++; notice.textContent = ''; }
  };
  vm.runInNewContext(
    'let lastRemovedWaypoint = null;\n' + extractFunction('removeWaypoint') + '\n' + extractFunction('undoRemoveWaypoint'),
    sandbox
  );
  sandbox.removeWaypoint(1);
  assert.equal(removed, true);
  assert.match(notice.innerHTML, /Undo/);
  sandbox.undoRemoveWaypoint();
  assert.equal(inserted, el);
  assert.equal(el.parentNode, list);
  assert.equal(calculated, 2);
});

test('Removed target can be restored', () => {
  let removed = false, inserted = null;
  const el = { id: 'tgt-1', nextSibling: null, parentNode: null, remove() { removed = true; this.parentNode = null; } };
  const list = { appendChild(node) { inserted = node; node.parentNode = this; } };
  const notice = { innerHTML: '', textContent: '' };
  const sandbox = {
    document: { getElementById(id) { return id === 'tgt-1' ? el : id === 'targetList' ? list : notice; } },
    calculateCPA() { notice.textContent = ''; }
  };
  vm.runInNewContext(
    'let lastRemovedTarget = null;\n' + extractFunction('removeTarget') + '\n' + extractFunction('undoRemoveTarget'),
    sandbox
  );
  sandbox.removeTarget(1);
  assert.equal(removed, true);
  assert.match(notice.innerHTML, /Undo/);
  sandbox.undoRemoveTarget();
  assert.equal(inserted, el);
  assert.equal(el.parentNode, list);
});

test('Static operational sample values are removed from calculator inputs', () => {
  const ids = ['etaDistance','etaMinSpeed','etaMaxSpeed','etaInterval','speedDistance','speedDays',
    'speedHours','speedMinutes','refInitial','valInitial','refFinal','valFinal','refValue',
    'shipLength','shackles','shipCourse','shipSpeed','appWindDir','appWindSpeed',
    'trueWindInputDir','trueWindInputSpeed','ownCourse','ownSpeed'];
  for (const id of ids) {
    const tag = html.match(new RegExp(`<input\\b(?=[^>]*\\bid="${id}")[^>]*>`));
    assert.ok(tag, `input ${id} exists`);
    assert.doesNotMatch(tag[0], /\bvalue="/, `input ${id} has no prefilled operational sample`);
  }
});


test('Clear inputs preserves the selected 12H/24H display preference', () => {
  const fields = [
    { value: '12h', type: 'hidden', readOnly: false },
    { value: '123', type: 'number', readOnly: false }
  ];
  const active = {
    id: 'etaScreen',
    querySelectorAll(selector) {
      if (selector === 'textarea') return [];
      assert.equal(selector, 'input:not([readonly]):not([type="range"]):not([type="hidden"])');
      return fields.filter(field => !field.readOnly && field.type !== 'range' && field.type !== 'hidden');
    }
  };
  let recalculated = false;
  const sandbox = {
    document: { querySelector: () => active },
    confirm: () => true,
    calculateETA() { recalculated = true; }
  };
  vm.runInNewContext(extractFunction('clearAll'), sandbox);
  sandbox.clearAll();
  assert.equal(fields[0].value, '12h');
  assert.equal(fields[1].value, '');
  assert.equal(recalculated, true);
});
