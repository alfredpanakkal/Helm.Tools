import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const config = JSON.parse(fs.readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8'));
const assetsIgnore = fs.readFileSync(new URL('../.assetsignore', import.meta.url), 'utf8')
  .trim()
  .split(/\r?\n/);
const packageJson = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const workflow = fs.readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');

test('Cloudflare Preview config uses the existing static app and an explicit previews block', () => {
  assert.equal(config.name, 'helm-tools');
  assert.equal(config.assets.directory, '.');
  assert.deepEqual(config.previews, {});
});

test('Worker asset upload is restricted to the public app files', () => {
  assert.deepEqual(assetsIgnore, ['*', '!index.html', '!favicon.svg', '!share.svg', '!_headers', '!service-worker.js']);
});

test('Cloudflare preview resolver fetches the current PR branch before comparing newer preview commits', () => {
  assert.match(workflow, /HEAD_BRANCH: \\$\\{\\{ github\\.event\\.pull_request\\.head\\.ref \\}\\}/);
  assert.match(workflow, /git fetch origin [^\\n]*HEAD_BRANCH/);
});

test('Wrangler is pinned as a development-only dependency', () => {
  assert.equal(packageJson.devDependencies.wrangler, '4.177.0');
});
