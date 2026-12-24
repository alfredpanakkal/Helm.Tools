import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const style = html.match(/<style>([\s\S]*?)<\/style>/i)?.[1] || '';

test('header uses the Helm Almanac brand mark at matching dimensions', () => {
  const header = html.match(/<div class="header">([\s\S]*?)<\/div>\s*<main/i)?.[1] || '';
  assert.match(header, /class="brand-mark"[^>]*><svg viewBox="0 0 1008 711\.3"/);
  assert.match(style, /\.brand-mark\s*\{[^}]*width:\s*34px;\s*height:\s*24px;\s*flex:\s*0 0 34px/s);
  assert.match(style, /\.brand-mark svg\s*\{[^}]*width:\s*34px;\s*height:\s*24px/s);
});

test('theme defaults to the system preference and only follows system changes until manually overridden', () => {
  assert.match(html, /localStorage\.getItem\('theme'\)/);
  assert.match(html, /window\.matchMedia\('\(prefers-color-scheme: dark\)'\)/);
  assert.match(html, /savedTheme \|\| \(systemTheme\.matches \? 'dark' : 'light'\)/);
  assert.match(html, /if \(savedTheme === null\) applyTheme\(event\.matches \? 'dark' : 'light'\)/);
  assert.match(html, /localStorage\.setItem\('theme', newTheme\)/);
});

test('About view retains access to the shared light and dark theme control', () => {
  assert.match(html, /id="aboutBtn"[^>]*onclick="showAbout\(\)"/);
  assert.match(html, /id="themeToggle"[^>]*class="theme-toggle-btn"/);
  assert.match(html, /function showAbout\(\)[\s\S]*?document\.getElementById\('aboutScreen'\)\.classList\.add\('active'\)/);
});
