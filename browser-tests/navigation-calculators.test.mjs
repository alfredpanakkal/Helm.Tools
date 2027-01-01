import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const PREVIEW_URL = process.env.PREVIEW_URL;
const navigationNames = ['Route Calculator', 'Course to Steer', 'Wheel-Over Point', 'Distance Off'];

async function openNavigation(page, name) {
  await page.locator('#helmNavGrid .calc-card[aria-label="Open ' + name + '"]').click();
  assert.equal((await page.locator('#headerTitle').innerText()).trim(), name);
}

async function backToHome(page) {
  await page.locator('.nav-back').click();
}

test('navigation catalogue and all four calculator screens work with structured disclosures', { timeout: 90000 }, async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the served app');
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('#toolCatalogue .tool-entry[data-tool-id]').count(), 7);
    assert.equal(await page.locator('#helmNavGrid .tool-entry').count(), 4);

    await openNavigation(page, 'Route Calculator');
    assert.equal(await page.locator('#navResult').getAttribute('aria-live'), 'polite');
    await page.locator('#navCalculate').click();
    assert.match(await page.locator('#navResult').innerText(), /NM/);
    assert.equal(await page.locator('.nav-detail').getAttribute('open'), null);
    await page.locator('.nav-detail summary').click();
    assert.notEqual(await page.locator('.nav-detail').getAttribute('open'), null);
    assert.match(await page.locator('.nav-trace').innerText(), /Given:/);
    assert.match(await page.locator('.nav-trace').innerText(), /References:/);
    for (const mode of ['rhumb', 'gc']) {
      await page.locator('#navRouteMode').selectOption(mode);
      await page.locator('#navCalculate').click();
      assert.match(await page.locator('#navResult').innerText(), /NM/);
    }
    await backToHome(page);

    await openNavigation(page, 'Course to Steer');
    await page.locator('#navCurrentMode').selectOption('cmg');
    await page.locator('#navCalculate').click();
    assert.match(await page.locator('#navResult').innerText(), /speed over ground/);
    await backToHome(page);

    await openNavigation(page, 'Wheel-Over Point');
    await page.locator('#navCalculate').click();
    await page.locator('.nav-detail summary').click();
    assert.match(await page.locator('.nav-trace').innerText(), /Approximate estimate — not vessel-specific/);
    await page.locator('#navWheelMode').selectOption('ship');
    assert.equal(await page.locator('#navRadiusFields').isHidden(), true);
    assert.equal(await page.locator('#navShipFields').isVisible(), true);
    await page.locator('#navCalculate').click();
    assert.match(await page.locator('#navResult').innerText(), /NM/);
    await backToHome(page);

    await openNavigation(page, 'Distance Off');
    for (const mode of ['twoBearings', 'doubling', 'bowBeam', 'abeam', 'runningFix']) {
      await page.locator('#navDistanceMode').selectOption(mode);
      assert.equal(await page.locator('#navDistanceAngles').isHidden(), mode === 'bowBeam');
      await page.locator('#navCalculate').click();
      assert.match(await page.locator('#navResult').innerText(), /NM/);
    }
    await page.locator('#navRun').fill('0');
    await page.locator('#navCalculate').click();
    assert.match(await page.locator('#navNotice').innerText(), /run/i);
    await backToHome(page);

    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});


test('global About/Back navigation and keyboard focus stay synchronized with calculator screens', { timeout: 90000 }, async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the served app');
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  try {
    await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
    const card = page.locator('#helmNavGrid .calc-card[aria-label="Open Route Calculator"]');
    await card.click();
    assert.equal(await page.evaluate(() => document.activeElement?.classList.contains('screen-heading')), true);

    await page.locator('#aboutBtn').click();
    assert.equal(await page.locator('#aboutScreen').evaluate(element => element.classList.contains('active')), true);
    await page.locator('#backBtn').click();
    assert.equal(await page.locator('#homeScreen').isVisible(), true);

    await openNavigation(page, 'Route Calculator');
    assert.equal(await page.locator('#homeScreen').isHidden(), true);
    assert.equal(await page.locator('#homeScreen').evaluate(element => getComputedStyle(element).display), 'none');
    assert.equal(await page.locator('.calc-screen.active').count(), 1);
    assert.equal(await page.evaluate(() => document.activeElement?.classList.contains('screen-heading')), true);

    await backToHome(page);
    assert.equal(await page.locator('#homeScreen').isVisible(), true);
    assert.equal(await card.evaluate(element => element === document.activeElement), true);
  } finally {
    await browser.close();
  }
});

test('navigation screens preserve mobile layout and themes', { timeout: 90000 }, async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the served app');
  const browser = await chromium.launch({ headless: true });
  try {
    for (const theme of ['light', 'dark']) {
      for (const width of [360, 390]) {
        const page = await browser.newPage({ viewport: { width, height: 844 } });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
        await page.locator('#aboutBtn').click();
        await page.locator('[data-theme-choice="' + theme + '"]').click();
        await page.locator('#backBtn').click();
        for (const name of navigationNames) {
          await openNavigation(page, name);
          const dimensions = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth }));
          assert.ok(dimensions.document <= width, name + ' overflows at ' + width + 'px in ' + theme + ': ' + JSON.stringify(dimensions));
          await backToHome(page);
        }
        assert.deepEqual(errors, []);
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
});


test('homepage badges are consistent and the catalogue remains scrollable on an S23-sized viewport', { timeout: 90000 }, async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the served app');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 412, height: 882 } });
    await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('#toolCatalogue .tool-entry[data-tool-id]').count(), 7);
    assert.equal(await page.locator('#helmNavGrid .tool-entry').count(), 4);
    assert.equal(await page.locator('#helmNavGrid .calc-icon > svg.tabler-icon').count(), 4);
    assert.equal(await page.locator('#toolCatalogue .calc-icon > svg.tabler-icon').count(), 11);

    const layout = await page.evaluate(() => {
      const home = document.querySelector('#homeScreen').getBoundingClientRect();
      const header = document.querySelector('.header').getBoundingClientRect();
      const bottomNav = document.querySelector('.bottom-nav')?.getBoundingClientRect();
      const visibleBottom = bottomNav && bottomNav.height > 0 ? bottomNav.top : innerHeight;
      const cards = [...document.querySelectorAll('#homeScreen .tool-catalogue .calc-card')];
      const bounds = cards.map(card => {
        const rect = card.getBoundingClientRect();
        return { top: rect.top, bottom: rect.bottom, height: rect.height };
      });
      return {
        viewportWidth: innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        homeTop: home.top,
        headerBottom: header.bottom,
        visibleBottom,
        cards: bounds,
        allCardsVisible: bounds.every(rect => rect.top >= header.bottom && rect.bottom <= visibleBottom)
      };
    });
    assert.ok(layout.documentWidth <= 412, 'homepage must not overflow horizontally: ' + JSON.stringify(layout));
    assert.equal(layout.cards.length, 11);
    assert.ok(layout.cards.every(rect => rect.height >= 44), 'all calculator cards should retain usable touch height: ' + JSON.stringify(layout));
    for (const card of await page.locator('#homeScreen .tool-catalogue .calc-card').all()) {
      await card.scrollIntoViewIfNeeded();
      assert.equal(await card.isVisible(), true, 'each calculator must remain reachable by scrolling');
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('#aboutBtn').click();
    const aboutCopy = await page.locator('#aboutScreen .about-copy').innerText();
    assert.match(aboutCopy, /eleven browser-based calculators/i);
    assert.doesNotMatch(aboutCopy, /seven browser-based calculators/i);
    await page.locator('[data-theme-choice="light"]').click();
    await page.locator('#backBtn').click();
    assert.equal(await page.locator('#helmNavGrid .calc-icon').first().evaluate(el => getComputedStyle(el).backgroundColor !== 'rgba(0, 0, 0, 0)'), true);
  } finally {
    await browser.close();
  }
});


test('core calculator navigation moves and restores keyboard focus', { timeout: 90000 }, async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the served app');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
    const card = page.locator('#toolCatalogue .tool-entry[data-tool-id="eta"] .calc-card');
    await card.click();
    const heading = page.locator('#etaScreen h2').first();
    assert.equal(await heading.getAttribute('role'), 'heading');
    assert.equal(await heading.getAttribute('aria-level'), '1');
    assert.equal(await heading.evaluate(element => element === document.activeElement), true);
    await page.locator('#backBtn').click();
    assert.equal(await card.evaluate(element => element === document.activeElement), true);
    // The skip link is intentionally off-screen until it receives keyboard focus.
    // Test the real keyboard path instead of trying to click the hidden link.
    await page.reload({ waitUntil: 'networkidle' });
    const skipLink = page.locator('.skip-link');
    await page.keyboard.press('Tab');
    assert.equal(await skipLink.evaluate(element => element === document.activeElement), true);
    assert.equal(await skipLink.isVisible(), true);
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#top').evaluate(element => element === document.activeElement), true);
    await page.close();
  } finally {
    await browser.close();
  }
});
