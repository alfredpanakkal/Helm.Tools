import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const PREVIEW_URL = process.env.PREVIEW_URL;

test('Bento catalogue keeps responsive CPA sizing, two-column cards and theme-aware accents', { timeout: 90000 }, async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the local server for this checked-out revision');
  const browser = await chromium.launch({ headless: true });
  try {
    for (const theme of ['light', 'dark']) {
      for (const width of [360, 390, 412, 430, 768, 1440]) {
        const page = await browser.newPage({ viewport: { width, height: 915 } });
        const pageErrors = [];
        page.on('pageerror', error => pageErrors.push(error.message));
        await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
        await page.locator('#aboutBtn').click();
        await page.locator('[data-theme-choice="' + theme + '"]').click();
        await page.locator('#backBtn').click();

        const passage = page.locator('#toolCatalogue .tool-section[aria-labelledby="passageToolsHeading"]');
        const watch = page.locator('#toolCatalogue .tool-section[aria-labelledby="watchToolsHeading"]');
        assert.equal(await passage.locator('.tool-entry').count(), 4);
        assert.equal(await watch.locator('.tool-entry').count(), 3);
        assert.match(await passage.locator('.tool-section-header').innerText(), /4 tools/);
        assert.match(await watch.locator('.tool-section-header').innerText(), /3 tools/);

        const layout = await page.evaluate(() => {
          const passageGrid = document.querySelector('#passageToolsHeading').closest('.tool-section').querySelector('.calculator-grid');
          const watchGrid = document.querySelector('#watchToolsHeading').closest('.tool-section').querySelector('.calculator-grid');
          const cpa = watchGrid.querySelector('[data-tool-id="cpa"]').getBoundingClientRect();
          const anchorage = watchGrid.querySelector('[data-tool-id="anchorage"]').getBoundingClientRect();
          const wind = watchGrid.querySelector('[data-tool-id="wind"]').getBoundingClientRect();
          const passageColumns = getComputedStyle(passageGrid).gridTemplateColumns.split(' ').length;
          const watchColumns = getComputedStyle(watchGrid).gridTemplateColumns.split(' ').length;
          const passageIcon = getComputedStyle(passageGrid.querySelector('.calc-icon'));
          const watchIcon = getComputedStyle(watchGrid.querySelector('[data-tool-id="anchorage"] .calc-icon'));
          const cpaIcon = getComputedStyle(watchGrid.querySelector('[data-tool-id="cpa"] .calc-icon'));
          const menuTarget = watchGrid.querySelector('[data-tool-id="anchorage"] .tool-menu-trigger').getBoundingClientRect();
          const cardNamesFit = [...document.querySelectorAll('#toolCatalogue .calc-name')].every(el => el.scrollWidth <= el.clientWidth + 1);
          return {
            viewport: innerWidth,
            documentWidth: document.documentElement.scrollWidth,
            passageColumns,
            watchColumns,
            cpaWidth: cpa.width,
            watchWidth: watchGrid.getBoundingClientRect().width,
            cpaSharesMobileRowWithAnchorage: Math.abs(cpa.top - anchorage.top) < 2 && cpa.left < anchorage.left,
            windFollowsMobileRow: wind.top > cpa.top + 2 && wind.top > anchorage.top + 2,
            cpaPrecedesDesktopRow: cpa.top < anchorage.top && cpa.top < wind.top,
            anchorageSharesDesktopRowWithWind: anchorage.left < wind.left && Math.abs(anchorage.top - wind.top) < 2,
            passageColor: passageIcon.color,
            watchColor: watchIcon.color,
            cpaColor: cpaIcon.color,
            passageBadge: passageIcon.backgroundColor,
            watchBadge: watchIcon.backgroundColor,
            cpaBadge: cpaIcon.backgroundColor,
            menuWidth: menuTarget.width,
            menuHeight: menuTarget.height,
            cardNamesFit
          };
        });

        assert.ok(layout.documentWidth <= width, 'Homepage overflows at ' + width + 'px: ' + JSON.stringify(layout));
        assert.equal(layout.passageColumns, 2, 'Passage must remain two columns at ' + width + 'px');
        assert.equal(layout.watchColumns, 2, 'Watch and anchor must remain two columns at ' + width + 'px');
        if (width <= 759) {
          assert.ok(layout.cpaWidth < layout.watchWidth - 1, 'CPA/TCPA must share the two-column mobile grid at ' + width + 'px');
        } else {
          assert.ok(layout.cpaWidth >= layout.watchWidth - 1, 'CPA/TCPA must span the watch grid at ' + width + 'px');
        }
        if (width <= 759) {
          assert.ok(layout.cpaSharesMobileRowWithAnchorage, 'CPA/TCPA and Anchorage must share the first mobile row in that order');
          assert.ok(layout.windFollowsMobileRow, 'Wind must follow the first mobile row');
        } else {
          assert.ok(layout.cpaPrecedesDesktopRow, 'CPA/TCPA must occupy the row above Anchorage and Wind');
          assert.ok(layout.anchorageSharesDesktopRowWithWind, 'Anchorage and Wind must share the second desktop row in the intended order');
        }
        assert.notEqual(layout.passageColor, layout.watchColor, 'Passage and Watch accents must differ');
        assert.notEqual(layout.cpaColor, layout.watchColor, 'CPA accent must differ from other Watch tools');
        assert.notEqual(layout.passageBadge, 'rgba(0, 0, 0, 0)', 'Passage badge has a tinted surface');
        assert.notEqual(layout.watchBadge, 'rgba(0, 0, 0, 0)', 'Watch badge has a tinted surface');
        assert.notEqual(layout.cpaBadge, 'rgba(0, 0, 0, 0)', 'CPA badge has a tinted surface');
        assert.ok(layout.menuWidth >= 44 && layout.menuHeight >= 44, 'Pin menu hit target must be at least 44px at ' + width + 'px');
        assert.ok(layout.cardNamesFit, 'Calculator titles must fit their card text area');
        assert.deepEqual(pageErrors, [], 'No browser errors at ' + width + 'px in ' + theme);
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
});
