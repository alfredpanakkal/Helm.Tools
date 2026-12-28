import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const style = html.match(/<style>([\s\S]*?)<\/style>/i)?.[1] || '';
const homeStart = html.indexOf('<div class="scrollable-content home-screen" id="homeScreen">');
const homeEnd = html.indexOf('<!-- ============================================', homeStart);
assert.notEqual(homeStart, -1, 'homepage exists');
assert.notEqual(homeEnd, -1, 'homepage boundary exists');
const home = html.slice(homeStart, homeEnd);

function sectionFor(headingId) {
  const start = home.indexOf('<section class="tool-section" aria-labelledby="' + headingId + '">');
  assert.notEqual(start, -1, headingId + ' section exists');
  const end = home.indexOf('</section>', start) + '</section>'.length;
  return home.slice(start, end);
}

function toolIds(section) {
  return [...section.matchAll(/<article class="tool-entry" data-tool-id="([^"]+)"/g)].map(match => match[1]);
}

function articleFor(section, id) {
  const start = section.indexOf('<article class="tool-entry" data-tool-id="' + id + '">');
  assert.notEqual(start, -1, id + ' card exists');
  const end = section.indexOf('</article>', start) + '</article>'.length;
  return section.slice(start, end);
}

test('homepage keeps all seven stable tool IDs in the approved category order', () => {
  const passage = sectionFor('passageToolsHeading');
  const watch = sectionFor('watchToolsHeading');
  assert.deepEqual(toolIds(passage), ['eta', 'waypoint', 'speed', 'interpolation']);
  assert.deepEqual(toolIds(watch), ['cpa', 'anchorage', 'wind']);
  assert.equal((home.match(/class="calc-card" role="button"/g) || []).length, 7);
});

test('category headers show the planned tool counts without the old category subcopy', () => {
  const passage = sectionFor('passageToolsHeading');
  const watch = sectionFor('watchToolsHeading');
  assert.match(passage, /<span class="tool-count">4 tools<\/span>/);
  assert.match(watch, /<span class="tool-count">3 tools<\/span>/);
  assert.doesNotMatch(passage + watch, /<p>/);
});

test('homepage introduction does not repeat the calculator catalogue', () => {
  assert.match(home, /<h1 class="home-title">Bridge calculators<\/h1>/);
  assert.doesNotMatch(home, /class="home-subtitle"/);
});

test('calculator cards use a two-column grid and CPA/TCPA spans the watch section', () => {
  assert.match(style, /\.tool-catalogue\s+\.calculator-grid\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/s);
  assert.match(style, /\.tool-catalogue\s+\.tool-entry\[data-tool-id="cpa"\]\s*\{[^}]*grid-column:\s*1\s*\/\s*-1/s);
});

test('card descriptors are concise and match the approved tool meanings', () => {
  const expected = {
    eta: 'Speed intervals',
    waypoint: 'Leg timing',
    speed: 'Conversions',
    interpolation: 'Between values',
    cpa: 'Closest approach',
    anchorage: 'Chain & swing',
    wind: 'True & apparent'
  };
  const passage = sectionFor('passageToolsHeading');
  const watch = sectionFor('watchToolsHeading');
  for (const [id, descriptor] of Object.entries(expected)) {
    const article = articleFor(id === 'cpa' || id === 'anchorage' || id === 'wind' ? watch : passage, id);
    assert.ok(article.includes('<div class="calc-desc">' + descriptor + '</div>'), id + ' descriptor is concise and accurate');
  }
});

test('existing pin and unpin menu actions remain available for every calculator', () => {
  assert.equal((home.match(/class="tool-menu-trigger"[^>]*aria-haspopup="menu"/g) || []).length, 7);
  assert.equal((home.match(/role="menuitem" data-tool-action="pin"/g) || []).length, 7);
});
