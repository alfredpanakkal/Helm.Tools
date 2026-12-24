import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const workflow = fs.readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');

test('browser screenshot baseline resolves for pull requests, pushes and manual runs', () => {
  const baselineEnv = workflow.match(/^\s*BASE_SHA:\s*(.+)$/m)?.[1] ?? '';

  assert.match(baselineEnv, /github\.event\.pull_request\.base\.sha/);
  assert.match(baselineEnv, /github\.event\.before/);
  assert.match(baselineEnv, /github\.event\.repository\.default_branch/);
});

test('browser screenshot baseline replaces the all-zero initial-push SHA', () => {
  assert.match(workflow, /if \[\[ "\$BASE_SHA" =~ \^0\+\$ \]\]; then/);
});
