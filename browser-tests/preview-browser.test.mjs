import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const PREVIEW_URL = process.env.PREVIEW_URL;
const CALCULATORS = [
  { card: 'ETA', title: 'ETA' },
  { card: 'Waypoint ETA', title: 'Waypoint ETA' },
  { card: 'Speed', title: 'Speed' },
  { card: 'Interpolation', title: 'Interpolation' },
  { card: 'Anchorage', title: 'Anchorage' },
  { card: 'Wind', title: 'Wind' },
  { card: 'CPA / TCPA', title: 'CPA / TCPA' }
];

test('all calculator screens fit the supported viewports and themes', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the isolated preview Worker');
  const browser = await chromium.launch({ headless: true });

  try {
    for (const theme of ['light', 'dark']) {
      for (const width of [360, 390, 768, 1440]) {
        const page = await browser.newPage({ viewport: { width, height: 900 } });
        const pageErrors = [];
        page.on('pageerror', error => pageErrors.push(error.message));

        await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
        assert.match(await page.title(), /Helm Tools/i);

        const currentTheme = await page.locator('html').getAttribute('data-theme');
        if (currentTheme !== theme) await page.locator('#themeToggle').click();
        assert.equal(await page.locator('html').getAttribute('data-theme'), theme);

        for (let index = 0; index < CALCULATORS.length; index++) {
          const calculator = CALCULATORS[index];
          await page.locator('.calc-card').nth(index).click();
          assert.equal((await page.locator('#headerTitle').innerText()).trim(), calculator.title);

          const layout = await page.evaluate(() => ({
            viewport: window.innerWidth,
            document: document.documentElement.scrollWidth,
            body: document.body.scrollWidth
          }));
          assert.ok(
            layout.document <= layout.viewport && layout.body <= layout.viewport,
            `${calculator.title} overflows at ${width}px in ${theme}: ${JSON.stringify(layout)}`
          );

          const buttonHeights = await page.locator('button:visible').evaluateAll(
            buttons => buttons.map(button => ({
              text: button.innerText.trim(),
              height: button.getBoundingClientRect().height
            }))
          );
          assert.ok(buttonHeights.length > 0, `${calculator.title} has no visible buttons`);
          assert.ok(
            buttonHeights.every(button => button.height >= 48),
            `${calculator.title} has a button below 48px at ${width}px in ${theme}: ${JSON.stringify(buttonHeights)}`
          );

          if (calculator.card === 'Wind' && width === 360) {
            const side = page.locator('#appWindSide');
            assert.ok(await side.isVisible(), 'Apparent wind side selector must be visible at 360px');
            const metrics = await side.evaluate(element => {
              const style = getComputedStyle(element);
              const rect = element.getBoundingClientRect();
              const canvas = document.createElement('canvas');
              const context = canvas.getContext('2d');
              context.font = style.font;
              const text = element.options[element.selectedIndex].text;
              return {
                width: rect.width,
                available: rect.width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
                text,
                textWidth: context.measureText(text).width
              };
            });
            assert.equal(metrics.text, 'Starboard');
            assert.ok(metrics.width >= 112, `Starboard selector is too narrow: ${JSON.stringify(metrics)}`);
            assert.ok(
              metrics.textWidth <= metrics.available,
              `Starboard label does not fit: ${JSON.stringify(metrics)}`
            );
          }

          await page.locator('#backBtn').click();
        }

        assert.deepEqual(pageErrors, [], `Browser errors at ${width}px in ${theme}`);
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
});

test('CPA accepts midnight rollover and rejects a same-day backwards observation pair', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the isolated preview Worker');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
    await page.locator('.calc-card').nth(6).click();
    await page.locator('#cpaScreen button.btn-add').click();

    await page.locator('#ownCourse').fill('345');
    await page.locator('#ownSpeed').fill('15');
    await page.locator('#tgtTime1_1').fill('2358');
    await page.locator('#tgtBearing1_1').fill('45');
    await page.locator('#tgtRange1_1').fill('10');
    await page.locator('#tgtTime2_1').fill('0004');
    await page.locator('#tgtBearing2_1').fill('46');
    await page.locator('#tgtRange2_1').fill('9');

    assert.equal(await page.locator('#cpaResultsBody tr').count(), 1, '2358 to 0004 must remain valid');

    await page.locator('#tgtTime1_1').fill('0836');
    await page.locator('#tgtTime2_1').fill('0830');
    assert.equal(await page.locator('#cpaResultsBody tr').count(), 0, '0836 to 0830 must not produce a CPA result');
    assert.match(await page.locator('#targetNotice').innerText(), /no more than 60 minutes/i);
    await page.close();
  } finally {
    await browser.close();
  }
});

test('ETA rejects more than 200 rows and permits exactly 200 rows', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the isolated preview Worker');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
    await page.locator('.calc-card').nth(0).click();

    await page.locator('#etaCurrentDate').fill(new Date().toISOString().slice(0, 16));
    await page.locator('#etaLocalTz').fill('0');
    await page.locator('#etaArrivalTz').fill('0');
    await page.locator('#etaDistance').fill('100');
    await page.locator('#etaMinSpeed').fill('10');
    await page.locator('#etaMaxSpeed').fill('10.2');
    await page.locator('#etaInterval').fill('0.000001');

    assert.equal(await page.locator('#etaResultsBody tr').count(), 0, 'over-limit ETA must render no partial rows');
    assert.match(await page.locator('#etaNotice').innerText(), /no more than 200 rows/i);

    await page.locator('#etaMaxSpeed').fill('209');
    await page.locator('#etaInterval').fill('1');
    assert.equal(await page.locator('#etaResultsBody tr').count(), 200, 'exactly 200 ETA rows must be accepted');
    await page.close();
  } finally {
    await browser.close();
  }
});
