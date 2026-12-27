import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const PREVIEW_URL = process.env.PREVIEW_URL;

test('Precision slider has subtle depth, responsive sizing and theme-aware styling', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the local server for this checked-out revision');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
    await page.evaluate(() => showCalculator('interpolation'));

    for (const theme of ['light', 'dark']) {
      await page.evaluate(value => document.documentElement.setAttribute('data-theme', value), theme);
      for (const width of [320, 360, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 844 });
        const metrics = await page.locator('#precisionSlider').evaluate(slider => {
          const rect = slider.getBoundingClientRect();
          const rules = Array.from(document.styleSheets).flatMap(sheet => {
            try {
              return Array.from(sheet.cssRules);
            } catch {
              return [];
            }
          });
          const track = rules.find(rule => rule.selectorText === 'input[type="range"]::-webkit-slider-runnable-track');
          const thumb = rules.find(rule => rule.selectorText === 'input[type="range"]::-webkit-slider-thumb');
          return {
            viewport: document.documentElement.clientWidth,
            scrollWidth: document.documentElement.scrollWidth,
            left: rect.left,
            right: rect.right,
            height: rect.height,
            trackHeight: track?.style.height,
            trackShadow: track?.style.boxShadow,
            thumbBackground: thumb?.style.background,
            thumbShadow: thumb?.style.boxShadow,
            progress: slider.style.getPropertyValue('--range-progress')
          };
        });
        assert.ok(metrics.scrollWidth <= metrics.viewport, `Page overflows at ${width}px in ${theme}: ${JSON.stringify(metrics)}`);
        assert.ok(metrics.left >= 0 && metrics.right <= width, `Slider is clipped at ${width}px in ${theme}`);
        assert.ok(Math.round(metrics.height) >= 44, `Slider hit area is too small at ${width}px: ${metrics.height}`);
        assert.ok(metrics.trackHeight.includes('9'), `Track height is unexpected: ${metrics.trackHeight}`);
        assert.notEqual(metrics.trackShadow, 'none', 'Track should retain its soft inset depth');
        assert.match(metrics.thumbBackground, /radial-gradient/);
        assert.notEqual(metrics.thumbShadow, 'none', 'Thumb should retain its subtle elevation');
      }
    }

    const slider = page.locator('#precisionSlider');
    await slider.focus();
    await slider.press('ArrowRight');
    assert.equal(await slider.inputValue(), '7');
    assert.equal(await page.locator('#precisionValue').textContent(), '[7]');
    assert.equal(await slider.evaluate(element => element.style.getPropertyValue('--range-progress')), '70%');
    await page.close();
  } finally {
    await browser.close();
  }
});
