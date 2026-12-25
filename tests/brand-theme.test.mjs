import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const style = html.match(/<style>([\s\S]*?)<\/style>/i)?.[1] || '';

test('header uses the Helm Almanac brand mark at matching dimensions', () => {
  const header = html.match(/<div class="header">([\s\S]*?)<\/div>\s*<main/i)?.[1] || '';
  assert.match(header, /class="brand-mark"[^>]*><svg viewBox="0 0 1008 711\.3"/);
  assert.match(style, /\.brand-mark\s*\{[^}]*width:\s*34px;\s*height:\s*24px;\s*flex:\s*0 0 34px/s);
  assert.match(style, /\.brand-mark svg\s*\{[^}]*width:\s*34px;\s*height:\s*24px/s);
});

function runThemeBootstrap(storedPreference, systemIsDark) {
  const script = html.match(/<script>\s*\/\/ Apply the saved choice[\s\S]*?<\/script>/)?.[0];
  assert.ok(script, 'early theme bootstrap script exists');
  const attributes = {};
  const meta = {
    content: '',
    setAttribute(name, value) { this[name] = value; },
  };
  const context = {
    localStorage: {
      getItem: () => storedPreference,
    },
    window: {
      matchMedia: query => {
        assert.equal(query, '(prefers-color-scheme: dark)');
        return { matches: systemIsDark };
      },
    },
    document: {
      documentElement: {
        setAttribute: (name, value) => { attributes[name] = value; },
      },
      getElementById: id => id === 'themeColor' ? meta : null,
    },
  };
  vm.runInNewContext(script.replace(/^<script>|<\/script>$/g, ''), context);
  return { theme: attributes['data-theme'], themeColor: meta.content };
}

test('initial theme bootstrap respects explicit light and dark preferences', () => {
  assert.deepEqual(runThemeBootstrap('light', true), { theme: 'light', themeColor: '#fafaf7' });
  assert.deepEqual(runThemeBootstrap('dark', false), { theme: 'dark', themeColor: '#0d1210' });
});

test('initial theme bootstrap follows the operating system for system or missing preference', () => {
  assert.deepEqual(runThemeBootstrap('system', true), { theme: 'dark', themeColor: '#0d1210' });
  assert.deepEqual(runThemeBootstrap('system', false), { theme: 'light', themeColor: '#fafaf7' });
  assert.deepEqual(runThemeBootstrap(null, true), { theme: 'dark', themeColor: '#0d1210' });
  assert.deepEqual(runThemeBootstrap(null, false), { theme: 'light', themeColor: '#fafaf7' });
});

test('theme controller persists explicit choices and follows OS changes only in system mode', () => {
  assert.match(html, /let savedTheme = 'system'/);
  assert.match(html, /storedTheme === 'light' \|\| storedTheme === 'dark' \|\| storedTheme === 'system'/);
  assert.match(html, /function setThemePreference\(preference\)/);
  assert.match(html, /localStorage\.setItem\('theme', preference\)/);
  assert.match(html, /if \(savedTheme === 'system'\) applyTheme\(event\.matches \? 'dark' : 'light'\)/);
  assert.match(html, /button\.dataset\.themeChoice === preference/);
  assert.match(html, /button\.setAttribute\('aria-pressed', String\(selected\)\)/);
});

test('dark homepage defaults do not override the explicit light theme palette', () => {
  assert.match(style, /:root:not\(\[data-theme="light"\]\)\s*\{[^}]*color-scheme:dark/s);
  assert.match(style, /\[data-theme="light"\]\s*\{[^}]*color-scheme:\s*light/s);
});

test('About view exposes the shared theme preference controls', () => {
  assert.match(html, /id="aboutBtn"[^>]*onclick="showAbout\(\)"/);
  assert.match(html, /id="themeToggle"[^>]*class="theme-toggle-btn"/);
  assert.match(html, /data-theme-choice="light"/);
  assert.match(html, /data-theme-choice="dark"/);
  assert.match(html, /data-theme-choice="system"/);
  assert.match(html, /function showAbout\(\)[\s\S]*?document\.getElementById\('aboutScreen'\)\.classList\.add\('active'\)/);
});
