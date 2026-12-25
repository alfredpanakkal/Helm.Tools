import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const PREVIEW_URL = process.env.PREVIEW_URL;

test('theme choices persist and system mode tracks OS changes until overridden', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the local server for this checked-out revision');
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'light' });
    const page = await context.newPage();
    await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });

    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
    assert.equal(await page.locator('html').evaluate(element => getComputedStyle(element).colorScheme), 'light');

    await page.emulateMedia({ colorScheme: 'dark' });
    await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark');
    assert.equal(await page.locator('html').evaluate(element => getComputedStyle(element).colorScheme), 'dark');

    await page.locator('#aboutBtn').click();
    await page.locator('[data-theme-choice="system"]').click();
    assert.equal(await page.evaluate(() => localStorage.getItem('theme')), 'system');
    assert.equal(await page.locator('[data-theme-choice="system"]').getAttribute('aria-pressed'), 'true');

    await page.emulateMedia({ colorScheme: 'light' });
    await page.waitForFunction(() => document.documentElement.dataset.theme === 'light');
    assert.equal(await page.locator('[data-theme-choice="system"]').getAttribute('aria-pressed'), 'true');

    await page.locator('[data-theme-choice="dark"]').click();
    assert.equal(await page.evaluate(() => localStorage.getItem('theme')), 'dark');
    await page.emulateMedia({ colorScheme: 'light' });
    await page.waitForTimeout(50);
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    assert.equal(await page.locator('[data-theme-choice="dark"]').getAttribute('aria-pressed'), 'true');

    await page.locator('[data-theme-choice="light"]').click();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
    assert.equal(await page.locator('html').evaluate(element => getComputedStyle(element).colorScheme), 'light');
    await context.close();
  } finally {
    await browser.close();
  }
});

test('homepage and About screen fit the supported mobile, tablet and desktop widths', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the local server for this checked-out revision');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });

    for (const width of [360, 390, 412, 430, 768, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      await page.waitForTimeout(30);
      const homeMetrics = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }));
      assert.ok(homeMetrics.content <= homeMetrics.viewport,
        `Homepage overflows at ${width}px: ${JSON.stringify(homeMetrics)}`);

      await page.locator('#aboutBtn').click();
      const aboutMetrics = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
        choices: document.querySelector('.theme-choices').getBoundingClientRect().toJSON(),
      }));
      assert.ok(aboutMetrics.content <= aboutMetrics.viewport,
        `About screen overflows at ${width}px: ${JSON.stringify(aboutMetrics)}`);
      assert.ok(aboutMetrics.choices.width > 0, `Theme controls are not visible at ${width}px`);
      await page.locator('#backBtn').click();
    }
    await page.close();
  } finally {
    await browser.close();
  }
});
