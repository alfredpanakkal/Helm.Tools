import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const PREVIEW_URL = process.env.PREVIEW_URL;
const CALCULATOR_IDS = ['eta', 'waypoint', 'speed', 'interpolation', 'anchorage', 'wind', 'cpa'];

test('the app shell reloads offline and all seven calculators remain navigable', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the local or Cloudflare preview');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  try {
    await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));

    await context.setOffline(true);
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 10000 });

    assert.match(await page.title(), /Helm Tools/i);
    assert.equal(await page.locator('#toolCatalogue .tool-entry').count(), 7);

    for (const id of CALCULATOR_IDS) {
      const card = page.locator('#toolCatalogue .tool-entry[data-tool-id="' + id + '"] .calc-card');
      assert.equal(await card.count(), 1, id + ' calculator card is present offline');
      await card.click();
      assert.notEqual((await page.locator('#headerTitle').innerText()).trim(), '', id + ' screen opens offline');
      await page.locator('#backBtn').click();
    }

    assert.deepEqual(pageErrors, [], 'offline app shell has no uncaught browser errors');
  } finally {
    await context.setOffline(false);
    await context.close();
    await browser.close();
  }
});
