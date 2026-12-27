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


test('Cloudflare preview verification runs for every release PR to main', () => {
  const conditions = workflow.match(/if: \$\{\{ github\.event_name == 'pull_request'[^}]+\}\}/g) ?? [];
  assert.equal(conditions.length, 3, 'resolve, wait and deployed-browser steps share the release PR gate');
  for (const condition of conditions) assert.match(condition, /github\.base_ref == 'main'/);
  assert.doesNotMatch(workflow, /phase\/12-clear-preserve-time-format/);
  assert.match(workflow, /row\.commit_hash !== process\.env\.EXPECTED_COMMIT/);
  assert.match(workflow, /EXPECTED_COMMIT: \$\{\{ github\.event\.pull_request\.head\.sha \}\}/);
  assert.match(workflow, /id="etaEmptyState"/);
  assert.match(workflow, /id="wpEmptyState"/);
});


test('Cloudflare preview may be reused when commits differ only by docs, tests or CI files', () => {
  assert.ok(workflow.includes("execFileSync('git', ['diff', '--name-only'"));
  assert.ok(workflow.includes('runtimeChanges.length'));
  assert.ok(workflow.includes("!path.startsWith('docs/')"));
  assert.ok(workflow.includes("!path.startsWith('tests/')"));
  assert.ok(workflow.includes("!path.startsWith('.github/')"));
  assert.ok(workflow.includes('source is unchanged since deployed commit'));
});

test('stale Cloudflare bot metadata falls back only to byte-verified index.html preview', () => {
  assert.match(workflow, /runtimeChanges\.length !== 1 \|\| runtimeChanges\[0\] !== 'index\.html'/);
  assert.match(workflow, /branchPreviewUrl = 'https:\/\/build-integration-helm-tools\.alfredpanakkal\.workers\.dev'/);
  assert.match(workflow, /fetch\(branchPreviewUrl, \{ cache: 'no-store' \}\)/);
  assert.match(workflow, /readFileSync\('index\.html', 'utf8'\)/);
  assert.match(workflow, /deployedHtml !== sourceHtml/);
});

test('Cloudflare preview resolver reads PR comments with a read-only token', () => {
  assert.ok(workflow.includes('  issues: read'));
  assert.ok(workflow.includes('GITHUB_TOKEN: ${{ github.token }}'));
  assert.ok(workflow.includes('authorization: `Bearer ${process.env.GITHUB_TOKEN}`'));
});

test('Cloudflare preview output uses real newline delimiters', () => {
  assert.ok(workflow.includes(".split('\\n')"));
  assert.ok(workflow.includes("appendFileSync(process.env.GITHUB_OUTPUT, `url=${url}\\n`);"));
  assert.ok(!workflow.includes(".split('\\\\n')"));
  assert.ok(!workflow.includes("appendFileSync(process.env.GITHUB_OUTPUT, `url=${url}\\\\n`);"));
});
