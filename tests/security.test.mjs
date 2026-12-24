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

test('HTML escaping prevents calculator names from becoming markup', () => {
  const sandbox = {};
  vm.runInNewContext(extractFunction('escapeHtml'), sandbox);
  assert.equal(
    sandbox.escapeHtml('<img src=x onerror=alert(1)> "target" & more'),
    '&lt;img src=x onerror=alert(1)&gt; &quot;target&quot; &amp; more'
  );
});

test('user-entered waypoint and target names are escaped in all HTML sinks', () => {
  for (const field of ['wpName', 'wpDist', 'wpSpeed', 'tgtName', 't1', 'b1', 'r1', 't2', 'b2', 'r2']) {
    const expected = 'value="${escapeHtml(' + field + ')}"';
    assert.ok(html.includes(expected), `${field} must be escaped before HTML interpolation`);
  }
  assert.match(html, /<strong>\$\{escapeHtml\(name\)\}<\/strong>/);
  assert.ok(html.includes('escapeHtml(criticalTarget.name)'), 'critical target names must be escaped before insertion into the risk card');
});
