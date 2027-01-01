import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const PREVIEW_URL = process.env.PREVIEW_URL;

test('Desktop catalogue stays detailed while mobile uses a minimal single-column launcher', { timeout: 90000 }, async () => {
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
        if (width > 759) {
          assert.match(await passage.locator('.tool-section-header').innerText(), /4 tools/);
          assert.match(await watch.locator('.tool-section-header').innerText(), /3 tools/);
        }

        const layout = await page.evaluate(() => {
          const passageGrid = document.querySelector('#passageToolsHeading').closest('.tool-section').querySelector('.calculator-grid');
          const watchGrid = document.querySelector('#watchToolsHeading').closest('.tool-section').querySelector('.calculator-grid');
          const navigationGrid = document.querySelector('#navigationToolsHeading').closest('.tool-section').querySelector('.calculator-grid');
          const cpa = watchGrid.querySelector('[data-tool-id="cpa"]').getBoundingClientRect();
          const anchorage = watchGrid.querySelector('[data-tool-id="anchorage"]').getBoundingClientRect();
          const wind = watchGrid.querySelector('[data-tool-id="wind"]').getBoundingClientRect();
          const passageColumns = getComputedStyle(passageGrid).gridTemplateColumns.split(' ').length;
          const watchColumns = getComputedStyle(watchGrid).gridTemplateColumns.split(' ').length;
          const navigationColumns = getComputedStyle(navigationGrid).gridTemplateColumns.split(' ').length;
          const passageIcon = getComputedStyle(passageGrid.querySelector('.calc-icon'));
          const watchIcon = getComputedStyle(watchGrid.querySelector('[data-tool-id="anchorage"] .calc-icon'));
          const cpaIcon = getComputedStyle(watchGrid.querySelector('[data-tool-id="cpa"] .calc-icon'));
          const menuTarget = watchGrid.querySelector('[data-tool-id="anchorage"] .tool-menu-trigger').getBoundingClientRect();
          const cardNamesFit = [...document.querySelectorAll('#toolCatalogue .calc-name')].every(el => el.scrollWidth <= el.clientWidth + 1);
          const descriptionsHidden = [...document.querySelectorAll('#toolCatalogue .calc-desc')].every(el => getComputedStyle(el).display === 'none');
          const descriptionsVisible = [...document.querySelectorAll('#toolCatalogue .calc-desc')].every(el => getComputedStyle(el).display !== 'none');
          const cardHeights = [...document.querySelectorAll('#toolCatalogue .calc-card')].map(el => el.getBoundingClientRect().height);
          return {
            viewport: innerWidth,
            documentWidth: document.documentElement.scrollWidth,
            passageColumns,
            watchColumns,
            navigationColumns,
            calculatorCount: document.querySelectorAll('#toolCatalogue .tool-entry').length,
            descriptionsHidden,
            descriptionsVisible,
            maxCardHeight: Math.max(...cardHeights),
            cpaTop: cpa.top,
            anchorageTop: anchorage.top,
            windTop: wind.top,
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
        assert.equal(layout.calculatorCount, 11, 'All eleven calculators must remain in the catalogue');
        if (width <= 759) {
          assert.equal(layout.passageColumns, 1, 'Passage must use one mobile column at ' + width + 'px');
          assert.equal(layout.watchColumns, 1, 'Watch tools must use one mobile column at ' + width + 'px');
          assert.equal(layout.navigationColumns, 1, 'Navigation tools must use one mobile column at ' + width + 'px');
          assert.ok(layout.descriptionsHidden, 'Secondary descriptions must be hidden on mobile');
          assert.ok(layout.maxCardHeight <= 60, 'Mobile catalogue rows must stay compact: ' + JSON.stringify(layout));
          assert.ok(layout.cpaWidth >= layout.watchWidth - 1, 'CPA/TCPA must use the full mobile row width at ' + width + 'px');
          assert.ok(layout.cpaTop < layout.anchorageTop && layout.anchorageTop < layout.windTop, 'Watch tools remain in their intended vertical order');
        } else {
          assert.equal(layout.passageColumns, 2, 'Passage must remain two columns on desktop at ' + width + 'px');
          assert.equal(layout.watchColumns, 2, 'Watch and anchor must remain two columns on desktop at ' + width + 'px');
          assert.equal(layout.navigationColumns, 2, 'Navigation must remain two columns on desktop at ' + width + 'px');
          assert.ok(layout.descriptionsVisible, 'Desktop keeps secondary calculator descriptions');
          assert.ok(layout.maxCardHeight >= 126, 'Desktop cards retain their richer layout');
          assert.ok(layout.cpaWidth >= layout.watchWidth - 1, 'CPA/TCPA must span the watch grid at ' + width + 'px');
        }
        if (width > 759) {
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
