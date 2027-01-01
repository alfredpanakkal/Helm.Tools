import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const PREVIEW_URL = process.env.PREVIEW_URL;

test('tools can be pinned, survive reload, and be unpinned from either catalogue copy', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the local server for this checked-out revision');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 900 } });
    await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });

    const source = page.locator('#toolCatalogue .tool-entry[data-tool-id="eta"]');
    assert.equal(await page.locator('#pinnedToolsSection').isVisible(), false);
    await source.locator('.tool-menu-trigger').click();
    assert.equal(await source.locator('.tool-menu').isVisible(), true);
    assert.equal(await source.locator('.tool-menu-trigger').getAttribute('aria-expanded'), 'true');
    await source.locator('.tool-menu [data-tool-action="pin"]').click();

    assert.equal(await page.locator('#pinnedToolsSection').isVisible(), true);
    assert.equal(await page.locator('#pinnedToolsGrid .tool-entry').count(), 1);
    const pinnedLayout = await page.locator('#pinnedToolsGrid .calc-card').evaluate(card => ({
      height: card.getBoundingClientRect().height,
      columns: getComputedStyle(card.parentElement.parentElement.parentElement).gridTemplateColumns.split(' ').length,
      descriptionDisplay: getComputedStyle(card.querySelector('.calc-desc')).display
    }));
    assert.ok(pinnedLayout.height <= 60, 'Pinned mobile card must stay compact: ' + JSON.stringify(pinnedLayout));
    assert.equal(pinnedLayout.descriptionDisplay, 'none', 'Pinned mobile card hides its description');
    assert.equal(await page.locator('#toolCatalogue .tool-entry').count(), 11);
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('helm-tools-pinned'))), ['eta']);
    assert.equal(await source.locator('.tool-menu [data-tool-action]').innerText(), 'Unpin from top');

    const secondSource = page.locator('#toolCatalogue .tool-entry[data-tool-id="wind"]');
    await secondSource.locator('.tool-menu-trigger').click();
    await secondSource.locator('.tool-menu [data-tool-action="pin"]').click();
    assert.deepEqual(
      await page.locator('#pinnedToolsGrid .tool-entry').evaluateAll(entries => entries.map(entry => entry.dataset.toolId)),
      ['eta', 'wind']
    );
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('helm-tools-pinned'))), ['eta', 'wind']);

    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.locator('#pinnedToolsSection').isVisible(), true);
    const pinned = page.locator('#pinnedToolsGrid .tool-entry[data-tool-id="eta"]');
    assert.equal(await pinned.locator('.calc-name').innerText(), 'ETA');

    await pinned.locator('.tool-menu-trigger').click();
    await pinned.locator('.tool-menu [data-tool-action="unpin"]').click();
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('helm-tools-pinned'))), ['wind']);
    const remainingPinned = page.locator('#pinnedToolsGrid .tool-entry[data-tool-id="wind"]');
    await remainingPinned.locator('.tool-menu-trigger').click();
    await remainingPinned.locator('.tool-menu [data-tool-action="unpin"]').click();
    assert.equal(await page.locator('#pinnedToolsSection').isVisible(), false);
    assert.equal(await page.locator('#pinnedToolsGrid .tool-entry').count(), 0);
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('helm-tools-pinned'))), []);
    assert.equal(await page.locator('#toolCatalogue .tool-entry').count(), 11);
    await page.close();
  } finally {
    await browser.close();
  }
});

test('pinned cards open their original calculator and menus are keyboard dismissible', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the local server for this checked-out revision');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 360, height: 900 } });
    await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });

    const source = page.locator('#toolCatalogue .tool-entry[data-tool-id="cpa"]');
    await source.locator('.tool-menu-trigger').click();
    await source.locator('.tool-menu [data-tool-action="pin"]').click();

    const pinned = page.locator('#pinnedToolsGrid .tool-entry[data-tool-id="cpa"]');
    await pinned.locator('.tool-menu-trigger').click();
    const pinnedMenuBounds = await pinned.locator('.tool-menu').boundingBox();
    assert.ok(pinnedMenuBounds.x >= 0 && pinnedMenuBounds.x + pinnedMenuBounds.width <= 360,
      `Pinned menu exceeds the 360px viewport: ${JSON.stringify(pinnedMenuBounds)}`);
    await page.keyboard.press('Escape');
    assert.equal(await pinned.locator('.tool-menu').isVisible(), false);
    await pinned.locator('.calc-card').click();
    assert.equal((await page.locator('#headerTitle').innerText()).trim(), 'CPA / TCPA');

    await page.locator('#backBtn').click();
    const trigger = page.locator('#toolCatalogue .tool-entry[data-tool-id="eta"] .tool-menu-trigger');
    await trigger.focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#toolCatalogue .tool-entry[data-tool-id="eta"] .tool-menu').isVisible(), true);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#toolCatalogue .tool-entry[data-tool-id="eta"] .tool-menu').isVisible(), false);
    assert.equal(await trigger.evaluate(element => element === document.activeElement), true);
    await page.close();
  } finally {
    await browser.close();
  }
});
