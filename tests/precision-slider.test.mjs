import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('Precision slider keeps its native range semantics and accessible label', () => {
  assert.match(html, /<label for="precisionSlider">Precision<\/label>/);
  assert.match(html, /<input type="range" id="precisionSlider" min="0" max="10" value="6"/);
  assert.match(html, /style="--range-progress: 60%"/);
});

test('Precision slider uses a softly recessed track and raised thumb in both engines', () => {
  assert.match(html, /input\[type="range"\]::-webkit-slider-runnable-track\s*\{/);
  assert.match(html, /input\[type="range"\]::-moz-range-track\s*\{/);
  assert.match(html, /input\[type="range"\]::-moz-range-progress\s*\{/);
  assert.match(html, /inset 0 1px 2px rgba\(15, 23, 42, \.10\)/);
  assert.match(html, /radial-gradient\(circle at 50% 50%, var\(--accent-color\) 0 5px/);
  assert.match(html, /input\[type="range"\]:focus-visible/);
  assert.match(html, /height: 44px;/);
});

test('Precision slider progress follows its current value without changing precision output', () => {
  const start = html.indexOf('function updatePrecision()');
  assert.notEqual(start, -1);
  const end = html.indexOf('\n    function ', start + 1);
  assert.notEqual(end, -1);
  const fn = html.slice(start, end);
  const values = { value: '6', min: '0', max: '10', style: { values: {}, setProperty(name, value) { this.values[name] = value; } } };
  const label = { textContent: '' };
  const sandbox = { document: { getElementById(id) { return id === 'precisionSlider' ? values : label; } } };
  vm.runInNewContext(fn, sandbox);

  sandbox.updatePrecision();
  assert.equal(values.style.values['--range-progress'], '60%');
  assert.equal(label.textContent, '[6]');

  values.value = '10';
  sandbox.updatePrecision();
  assert.equal(values.style.values['--range-progress'], '100%');
  assert.equal(label.textContent, '[10]');

  values.value = '0';
  sandbox.updatePrecision();
  assert.equal(values.style.values['--range-progress'], '0%');
  assert.equal(label.textContent, '[0]');
});
