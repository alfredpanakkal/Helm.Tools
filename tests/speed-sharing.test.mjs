import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');

function extractShareFunction() {
  const start = html.indexOf('async function shareResult(');
  assert.notEqual(start, -1, 'async function shareResult exists');
  const end = html.indexOf('\n    function ', start + 1);
  assert.notEqual(end, -1, 'shareResult has a following function boundary');
  return html.slice(start, end);
}

async function runShare(result, label) {
  let payload = null;
  const activeScreen = {
    id: 'speedScreen',
    querySelector() { return { innerText: 'Speed' }; }
  };
  const elements = {
    speedResult: { innerText: result },
    speedResultLabel: { innerText: label }
  };
  const sandbox = {
    document: {
      querySelector() { return activeScreen; },
      getElementById(id) { return elements[id] || null; }
    },
    navigator: {
      async share(value) { payload = value; }
    },
    window: { setTimeout() {} }
  };
  vm.runInNewContext(extractShareFunction(), sandbox);
  await sandbox.shareResult();
  return payload;
}

test('Speed sharing uses the active mode label and result', async () => {
  const cases = [
    ['10.15 knots', 'Required Speed'],
    ['1d 3h 30m', 'Required Time'],
    ['318.00 NM', 'Calculated Distance']
  ];

  for (const [result, label] of cases) {
    const payload = await runShare(result, label);
    assert.ok(payload);
    assert.match(payload.text, new RegExp(label));
    assert.ok(payload.text.includes(result));
  }
});

test('Speed sharing suppresses invalid or empty results', async () => {
  assert.equal(await runShare('—', 'Required Time'), null);
  assert.equal(await runShare('', 'Calculated Distance'), null);
});
