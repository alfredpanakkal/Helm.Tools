import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(match => match[1]);

test('all inline application JavaScript parses without syntax errors', () => {
  assert.ok(scripts.length > 0, 'inline application script exists');
  for (const source of scripts) assert.doesNotThrow(() => new vm.Script(source));
});
