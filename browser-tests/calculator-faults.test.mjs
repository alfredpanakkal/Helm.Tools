import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const PREVIEW_URL = process.env.PREVIEW_URL;

async function openCalculator(page, index) {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the local server or deployed PR preview');
  await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
  await page.locator('.calc-card').nth(index).click();
}

test('F1 wind UI keeps 3.50 kt displayed and looks up Beaufort Force 2', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 412, height: 915 } });
    await openCalculator(page, 6);
    await page.locator('#shipCourse').fill('0');
    await page.locator('#shipSpeed').fill('0');
    await page.locator('#appWindDir').fill('0');
    await page.locator('#appWindSide').selectOption('starboard');
    await page.locator('#appWindSpeed').fill('3.5');

    assert.equal((await page.locator('#resultWindSpeed').innerText()).trim(), '3.50 kts');
    assert.equal((await page.locator('#resultWindForce').innerText()).trim(), '2');
    assert.equal((await page.locator('#beaufortTerm').innerText()).trim(), 'Light breeze');
    await page.close();
  } finally {
    await browser.close();
  }
});

test('F2 CPA aspect uses the second observed bearing for both Green and Red cases', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await openCalculator(page, 4);
    await page.locator('#cpaScreen button.btn-add').click();
    await page.locator('#ownCourse').fill('0');
    await page.locator('#ownSpeed').fill('0');

    const cases = [
      { bearing1: '312.2737', range1: '7.4330', bearing2: '315', range2: '7.0711', expected: 'G45' },
      { bearing1: '47.7263', range1: '7.4330', bearing2: '45', range2: '7.0711', expected: 'R45' }
    ];

    for (const fixture of cases) {
      await page.locator('#tgtTime1_1').fill('1200');
      await page.locator('#tgtBearing1_1').fill(fixture.bearing1);
      await page.locator('#tgtRange1_1').fill(fixture.range1);
      await page.locator('#tgtTime2_1').fill('1206');
      await page.locator('#tgtBearing2_1').fill(fixture.bearing2);
      await page.locator('#tgtRange2_1').fill(fixture.range2);
      const aspect = page.locator('#cpaResultsBody tr').first().locator('[data-label="Aspect"]');
      await assertEventuallyText(aspect, fixture.expected);
    }
    await page.close();
  } finally {
    await browser.close();
  }
});

async function assertEventuallyText(locator, expected) {
  await locator.waitFor({ state: 'visible' });
  await assert.equal((await locator.innerText()).trim(), expected);
}

test('F3 angle interpolation crosses north on the shorter arc and rejects 180-degree ambiguity', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 412, height: 915 } });
    await openCalculator(page, 3);
    await page.locator('#refType').selectOption('angle');
    await page.locator('#valueType').selectOption('angle');
    await page.locator('#precisionSlider').fill('0');
    await page.locator('#refInitial').fill('0');
    await page.locator('#refFinal').fill('10');
    await page.locator('#refValue').fill('5');
    await page.locator('#valInitial').fill('350');
    await page.locator('#valFinal').fill('10');
    assert.equal((await page.locator('#interpResult').innerText()).trim(), '0°');
    assert.equal((await page.locator('#interpNotice').innerText()).trim(), '');

    await page.locator('#refInitial').fill('0');
    await page.locator('#refFinal').fill('180');
    await page.locator('#refValue').fill('90');
    assert.equal((await page.locator('#interpResult').innerText()).trim(), '---');
    assert.match(await page.locator('#interpNotice').innerText(), /180°.*ambiguous/i);

    await page.locator('#refInitial').fill('0');
    await page.locator('#refFinal').fill('10');
    await page.locator('#refValue').fill('5');
    await page.locator('#valInitial').fill('0');
    await page.locator('#valFinal').fill('180');
    assert.equal((await page.locator('#interpResult').innerText()).trim(), '---');
    assert.match(await page.locator('#interpNotice').innerText(), /180°.*ambiguous/i);
    await page.close();
  } finally {
    await browser.close();
  }
});

test('F4 negative time interpolation retains its sign and never displays negative zero', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 412, height: 915 } });
    await openCalculator(page, 3);
    await page.locator('#refType').selectOption('time');
    await page.locator('#valueType').selectOption('time');

    const fillTime = async (prefix, days, hours, minutes, seconds) => {
      await page.locator(`#${prefix}Days`).fill(String(days));
      await page.locator(`#${prefix}Hours`).fill(String(hours));
      await page.locator(`#${prefix}Mins`).fill(String(minutes));
      await page.locator(`#${prefix}Secs`).fill(String(seconds));
    };

    await fillTime('refInit', 0, 0, 0, 0);
    await fillTime('refFinal', 0, 1, 0, 0);
    await fillTime('refVal', 0, 2, 0, 0);
    await fillTime('valInit', 0, 1, 0, 0);
    await fillTime('valFinal', 0, 0, 0, 0);

    assert.equal((await page.locator('#interpResultTime').innerText()).trim(), '-1h 0m 0s');
    assert.doesNotMatch(await page.locator('#interpResultTime').innerText(), /-0(?:s|m|h|d)/);

    await fillTime('refVal', 0, 1, 0, 0);
    assert.equal((await page.locator('#interpResultTime').innerText()).trim(), '0s');
    await page.close();
  } finally {
    await browser.close();
  }
});
