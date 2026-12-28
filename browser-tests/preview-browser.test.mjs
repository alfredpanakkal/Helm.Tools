import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright';

const PREVIEW_URL = process.env.PREVIEW_URL;
const BASELINE_URL = process.env.BASELINE_URL;
const CALCULATORS = [
  { card: 'ETA', title: 'ETA' },
  { card: 'Waypoint ETA', title: 'Waypoint ETA' },
  { card: 'Speed', title: 'Speed' },
  { card: 'Interpolation', title: 'Interpolation' },
  { card: 'CPA / TCPA', title: 'CPA / TCPA' },
  { card: 'Anchorage', title: 'Anchorage' },
  { card: 'Wind', title: 'Wind' }
];

test('all calculator screens fit the supported viewports and themes', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the local server for this checked-out revision');
  const browser = await chromium.launch({ headless: true });

  try {
    for (const theme of ['light', 'dark']) {
      for (const width of [360, 390, 412, 430, 768, 1440]) {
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

          if (calculator.card === 'Speed') {
            for (const mode of ['speed', 'time', 'distance']) {
              const modeButton = page.locator(`[data-speed-mode="${mode}"]`);
              await modeButton.click();
              assert.equal(await modeButton.getAttribute('aria-pressed'), 'true');

              const modeLayout = await page.evaluate(() => {
                const screen = document.querySelector('#speedScreen');
                const fields = [...screen.querySelectorAll('.input-group:not([hidden]) input')].map(input => {
                  const rect = input.getBoundingClientRect();
                  return { left: rect.left, right: rect.right };
                });
                const buttons = [...screen.querySelectorAll('.speed-mode-option')].map(button => {
                  const rect = button.getBoundingClientRect();
                  return { left: rect.left, right: rect.right, height: rect.height };
                });
                return {
                  viewport: innerWidth,
                  document: document.documentElement.scrollWidth,
                  screen: screen.scrollWidth,
                  client: screen.clientWidth,
                  fields,
                  buttons
                };
              });
              assert.ok(
                modeLayout.document <= width && modeLayout.screen <= modeLayout.client + 1,
                `Speed ${mode} mode overflows at ${width}px in ${theme}: ${JSON.stringify(modeLayout)}`
              );
              assert.ok(
                modeLayout.fields.every(field => field.left >= 0 && field.right <= width + 1),
                `Speed ${mode} inputs are clipped at ${width}px in ${theme}: ${JSON.stringify(modeLayout)}`
              );
              assert.ok(
                modeLayout.buttons.every(button => button.left >= 0 && button.right <= width + 1 && button.height >= 48),
                `Speed ${mode} selector is clipped or too small at ${width}px in ${theme}: ${JSON.stringify(modeLayout)}`
              );
            }
          }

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
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the local server for this checked-out revision');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
    await page.locator('#toolCatalogue .tool-entry[data-tool-id="cpa"] .calc-card').click();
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
    assert.match(await page.locator('#targetNotice').innerText(), /Assessment excludes 1/);
    assert.match(await page.locator('#tgt-1 .target-validation-message').innerText(), /no more than 60 minutes/i);
    assert.match(await page.locator('#targetValidationLive').textContent(), /no more than 60 minutes/i);
    await page.close();
  } finally {
    await browser.close();
  }
});

test('ETA time format toggle updates ETA display and persists selection', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the local server for this checked-out revision');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 412, height: 915 } });
    await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
    await page.locator('.calc-card').nth(0).click();
    await page.locator('#etaCurrentDate').fill('2026-01-01T12:00');
    await page.locator('#etaLocalTz').fill('0');
    await page.locator('#etaArrivalTz').fill('0');
    await page.locator('#etaDistance').fill('10');
    await page.locator('#etaMinSpeed').fill('10');
    await page.locator('#etaMaxSpeed').fill('10');
    await page.locator('#etaInterval').fill('1');

    const eta = page.locator('#etaResultsBody tr').first().locator('td').nth(1);
    assert.match(await eta.innerText(), /^13:00 /);
    await page.locator('#etaScreen [data-time-format="12h"]').click();
    assert.match(await eta.innerText(), /^01:00 PM /);
    assert.equal(await page.locator('#etaScreen [data-time-format="12h"]').getAttribute('aria-pressed'), 'true');
    assert.equal(await page.evaluate(() => localStorage.getItem('helmEtaTimeFormat')), '12h');

    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('.calc-card').nth(0).click();
    assert.equal(await page.locator('#etaTimeFormat').inputValue(), '12h');
    assert.equal(await page.locator('#etaScreen [data-time-format="12h"]').getAttribute('aria-pressed'), 'true');
    await page.close();
  } finally {
    await browser.close();
  }
});

test('ETA rejects more than 200 rows and permits exactly 200 rows', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the local server for this checked-out revision');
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


test('CPA uses second-observation TCPA, keeps valid targets visible, and avoids prescriptive manoeuvre advice', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the local server for this checked-out revision');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
    await page.locator('#toolCatalogue .tool-entry[data-tool-id="cpa"] .calc-card').click();
    await page.locator('#cpaScreen button.btn-add').click();

    await page.locator('#ownCourse').fill('345');
    await page.locator('#ownSpeed').fill('0');
    await page.locator('#tgtName1').fill('Warning target');
    await page.locator('#tgtTime1_1').fill('0900');
    await page.locator('#tgtBearing1_1').fill('81.4692');
    await page.locator('#tgtRange1_1').fill('10.1119');
    await page.locator('#tgtTime2_1').fill('0945');
    await page.locator('#tgtBearing2_1').fill('73.3008');
    await page.locator('#tgtRange2_1').fill('5.2202');

    assert.equal(await page.locator('#cpaResultsBody tr').count(), 1);
    assert.match(await page.locator('#cpaResultsBody tr').nth(0).innerText(), /45\.0 min/);
    assert.match(await page.locator('#cpaResultsBody tr').nth(0).innerText(), /WARNING/);
    let cardText = await page.locator('#maneuverContent').innerText();
    assert.match(cardText, /WARNING — monitor closely/);
    assert.doesNotMatch(cardText, /ACTION REQUIRED|Rule 16|Alter course|reduce speed/i);

    await page.locator('#cpaScreen button.btn-add').click();
    await page.locator('#tgtTime1_2').fill('0900');
    await page.locator('#tgtBearing1_2').fill('90');
    await page.locator('#tgtRange1_2').fill('10');
    assert.equal(await page.locator('#cpaResultsBody tr').count(), 1, 'incomplete target must not hide the valid warning target');
    assert.match(await page.locator('#targetNotice').innerText(), /Assessment excludes 1 incomplete, invalid/i);
    assert.ok(await page.locator('#tgt-2 .target-validation-message').isVisible());
    assert.equal(await page.locator('#tgtTime2_2').getAttribute('aria-invalid'), 'true');
    assert.equal(await page.locator('#tgtTime2_2').getAttribute('aria-describedby'), 'target-error-2');
    assert.match(await page.locator('#targetValidationLive').textContent(), /T2: enter the second observation time/i);

    const dangerName = 'Danger <img src=x onerror=alert(1)>';
    await page.locator('#tgtName2').fill(dangerName);
    await page.locator('#tgtTime1_2').fill('0900');
    await page.locator('#tgtBearing1_2').fill('87.1376');
    await page.locator('#tgtRange1_2').fill('10.0125');
    await page.locator('#tgtTime2_2').fill('0915');
    await page.locator('#tgtBearing2_2').fill('84.2894');
    await page.locator('#tgtRange2_2').fill('5.0249');

    assert.equal(await page.locator('#cpaResultsBody tr').count(), 2);
    assert.match(await page.locator('#cpaResultsBody tr').nth(1).innerText(), /15\.0 min/);
    assert.match(await page.locator('#cpaResultsBody tr').nth(1).innerText(), /DANGER/);
    cardText = await page.locator('#maneuverContent').innerText();
    assert.ok(cardText.includes(dangerName), 'critical target name must render as literal text');
    assert.equal(await page.locator('#cpaResultsBody img').count(), 0, 'target name must not create HTML elements');
    assert.equal(await page.locator('#maneuverContent img').count(), 0, 'target name must remain escaped in the risk card');
    assert.equal(await page.locator('#tgtTime2_2').getAttribute('aria-invalid'), null, 'valid target fields must clear their error state');
    assert.match(cardText, /DANGER — urgent assessment required/);
    assert.doesNotMatch(cardText, /ACTION REQUIRED|Rule 16|Alter course|reduce speed/i);
    await page.close();
  } finally {
    await browser.close();
  }
});


test('CPA keeps close at/past-CPA and zero-relative-motion contacts visible', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the local server for this checked-out revision');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
    await page.locator('#toolCatalogue .tool-entry[data-tool-id="cpa"] .calc-card').click();
    await page.locator('#cpaScreen button.btn-add').click();

    await page.locator('#ownCourse').fill('345');
    await page.locator('#ownSpeed').fill('0');
    await page.locator('#tgtName1').fill('At CPA close contact');
    await page.locator('#tgtTime1_1').fill('0900');
    await page.locator('#tgtBearing1_1').fill('180');
    await page.locator('#tgtRange1_1').fill('1');
    await page.locator('#tgtTime2_1').fill('0915');
    await page.locator('#tgtBearing2_1').fill('135');
    await page.locator('#tgtRange2_1').fill('0.7071067811865476');

    let rowText = await page.locator('#cpaResultsBody tr').nth(0).innerText();
    assert.match(rowText, /At 2nd observation/);
    assert.match(rowText, /0\.71 Nm/);
    assert.match(rowText, /DANGER/);
    assert.match(await page.locator('#maneuverContent').innerText(), /Current close contact/);

    await page.locator('#tgtBearing1_1').fill('90');
    await page.locator('#tgtRange1_1').fill('0.5');
    await page.locator('#tgtBearing2_1').fill('90');
    await page.locator('#tgtRange2_1').fill('0.5');

    rowText = await page.locator('#cpaResultsBody tr').nth(0).innerText();
    assert.match(rowText, /Indeterminate/);
    assert.match(rowText, /0\.50 Nm/);
    assert.match(rowText, /DANGER/);
    assert.match(await page.locator('#maneuverContent').innerText(), /No measurable relative motion; TCPA is indeterminate/);

    await page.locator('#tgtRange1_1').fill('0.6');
    await page.locator('#tgtRange2_1').fill('0.5');
    rowText = await page.locator('#cpaResultsBody tr').nth(0).innerText();
    assert.match(rowText, /75\.0 min after 2nd observation/);
    assert.match(rowText, /0\.50 Nm/);
    assert.match(rowText, /DANGER/);
    const riskText = await page.locator('#maneuverContent').innerText();
    assert.match(riskText, /Current close contact/);
    assert.doesNotMatch(riskText, /Future encounter/);
    assert.match(await page.locator('#cpaRiskLive').textContent(), /Current close contact At CPA close contact: DANGER/);

    await page.locator('#cpaScreen button.btn-add').click();
    await page.locator('#tgtName2').fill('Future warning target');
    await page.locator('#tgtTime1_2').fill('0900');
    await page.locator('#tgtBearing1_2').fill('81.4692');
    await page.locator('#tgtRange1_2').fill('10.1119');
    await page.locator('#tgtTime2_2').fill('0945');
    await page.locator('#tgtBearing2_2').fill('73.3008');
    await page.locator('#tgtRange2_2').fill('5.2202');

    let combinedRiskText = await page.locator('#maneuverContent').innerText();
    assert.match(combinedRiskText, /Current close contact: At CPA close contact/);
    assert.match(combinedRiskText, /Future encounter: Future warning target/);
    assert.match(combinedRiskText, /DANGER/);
    assert.match(combinedRiskText, /WARNING/);
    let announcement = await page.locator('#cpaRiskLive').textContent();
    assert.match(announcement, /At CPA close contact: DANGER/);
    assert.match(announcement, /Future warning target: WARNING/);

    await page.locator('#cpaScreen button.btn-add').click();
    await page.locator('#tgtName3').fill('Past close contact');
    await page.locator('#tgtTime1_3').fill('0900');
    await page.locator('#tgtBearing1_3').fill('90');
    await page.locator('#tgtRange1_3').fill('10');
    await page.locator('#tgtTime2_3').fill('0915');
    await page.locator('#tgtBearing2_3').fill('270');
    await page.locator('#tgtRange2_3').fill('0.1');

    const pastRowText = await page.locator('#cpaResultsBody tr').nth(2).innerText();
    assert.match(pastRowText, /CPA passed 0.1 min before 2nd observation/);
    assert.match(pastRowText, /0.10 Nm/);
    assert.match(pastRowText, /DANGER/);
    combinedRiskText = await page.locator('#maneuverContent').innerText();
    assert.match(combinedRiskText, /Current close contact: Past close contact/);
    assert.match(combinedRiskText, /Future encounter: Future warning target/);
    announcement = await page.locator('#cpaRiskLive').textContent();
    assert.match(announcement, /Past close contact: DANGER/);
    assert.match(announcement, /Future warning target: WARNING/);
    await page.close();
  } finally {
    await browser.close();
  }
});


test('ETA compact layout keeps its fields and results usable across mobile and desktop widths', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the local server for this checked-out revision');
  const browser = await chromium.launch({ headless: true });
  try {
    for (const theme of ['light', 'dark']) {
      for (const width of [360, 390, 412, 430, 768, 1440]) {
        const page = await browser.newPage({ viewport: { width, height: 915 } });
        await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
        const currentTheme = await page.locator('html').getAttribute('data-theme');
        if (currentTheme !== theme) await page.locator('#themeToggle').click();
        await page.locator('.calc-card').nth(0).click();

        const voyage = page.locator('#etaScreen details').nth(0);
        const speed = page.locator('#etaScreen details').nth(1);
        assert.equal(await voyage.getAttribute('open'), '', 'voyage details start expanded');
        assert.equal(await speed.getAttribute('open'), '', 'speed settings start expanded');

        await page.locator('#etaCurrentDate').fill('2026-12-24T12:30');
        await page.locator('#etaLocalTz').fill('0');
        await page.locator('#etaArrivalTz').fill('10');
        await page.locator('#etaDistance').fill('1340');
        await page.locator('#etaMinSpeed').fill('10.5');
        await page.locator('#etaMaxSpeed').fill('12');
        await page.locator('#etaInterval').fill('0.5');

        assert.equal(await page.locator('#etaResultsBody tr').count(), 4);
        assert.deepEqual(
          await page.locator('#etaScreen .eta-results-table thead th').allInnerTexts(),
          ['Speed', 'ETA', 'Steaming time']
        );

        await voyage.locator('summary').click();
        assert.equal(await voyage.getAttribute('open'), null, 'voyage section collapses');
        assert.equal(await page.locator('#etaCurrentDate').inputValue(), '2026-12-24T12:30');
        await voyage.locator('summary').click();
        assert.equal(await voyage.getAttribute('open'), '', 'voyage section reopens without resetting values');

        const metrics = await page.evaluate(() => {
          const table = document.querySelector('#etaScreen .eta-results-table');
          const header = table.querySelector('thead');
          const firstRow = table.querySelector('tbody tr');
          const rect = table.getBoundingClientRect();
          return {
            viewport: window.innerWidth,
            document: document.documentElement.scrollWidth,
            body: document.body.scrollWidth,
            tableWidth: rect.width,
            headerDisplay: getComputedStyle(header).display,
            rowDisplay: firstRow ? getComputedStyle(firstRow).display : 'none',
            cellDisplays: firstRow ? [...firstRow.cells].map(cell => getComputedStyle(cell).display) : []
          };
        });
        assert.ok(metrics.document <= width && metrics.body <= width, `ETA overflows at ${width}px in ${theme}: ${JSON.stringify(metrics)}`);
        assert.ok(metrics.tableWidth <= width, `ETA table exceeds viewport at ${width}px: ${JSON.stringify(metrics)}`);
        assert.equal(metrics.headerDisplay, 'table-header-group');
        if (metrics.rowDisplay !== 'none') {
          assert.equal(metrics.rowDisplay, 'table-row');
          assert.deepEqual(metrics.cellDisplays, ['table-cell', 'table-cell', 'table-cell']);
        }
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
});


test('captures before-and-after ETA screenshots at the 412px mobile reference width', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the current checked-out revision');
  assert.ok(process.env.BASELINE_URL, 'BASELINE_URL must point to the integration baseline');
  const screenshotDir = 'test-results/eta-mobile';
  fs.mkdirSync(screenshotDir, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    for (const theme of ['light', 'dark']) {
      for (const [stage, url] of [['before', process.env.BASELINE_URL], ['after', PREVIEW_URL]]) {
        const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1 });
        await page.goto(url, { waitUntil: 'networkidle' });
        const currentTheme = await page.locator('html').getAttribute('data-theme');
        if (currentTheme !== theme) await page.locator('#themeToggle').click();
        await page.locator('.calc-card').nth(0).click();

        await page.locator('#etaCurrentDate').fill('2026-12-24T12:30');
        await page.locator('#etaLocalTz').fill('0');
        await page.locator('#etaArrivalTz').fill('10');
        await page.locator('#etaDistance').fill('1340');
        await page.locator('#etaMinSpeed').fill('10.5');
        await page.locator('#etaMaxSpeed').fill('12');
        await page.locator('#etaInterval').fill('0.5');
        assert.equal(await page.locator('#etaResultsBody tr').count(), 4);

        await page.screenshot({
          path: `${screenshotDir}/${stage}-${theme}-412x915.png`,
          fullPage: true
        });
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
});


test('Waypoint ETA compact layout, collapsible voyage details and shared time format work on mobile', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the local server for this checked-out revision');
  const browser = await chromium.launch({ headless: true });
  try {
    for (const width of [360, 412, 768, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 915 } });
      const pageErrors = [];
      page.on('pageerror', error => pageErrors.push(error.message));
      await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
      await page.locator('.calc-card').nth(1).click();

      const details = page.locator('#waypointScreen details.wp-section');
      assert.equal(await details.getAttribute('open'), '', 'voyage details start expanded');
      await page.locator('#wpCurrentDate').fill('2026-01-01T12:00');
      await page.locator('#wpLocalTz').fill('0');
      await page.locator('#wpArrivalTz').fill('0');
      await page.locator('#waypointScreen .btn-add').click();
      await page.locator('#wpName1').fill('Pilot Station');
      await page.locator('#wpDist1').fill('10');
      await page.locator('#wpSpeed1').fill('10');
      assert.equal(await page.locator('#wpResultsBody tr').count(), 2);
      assert.match(await page.locator('#wpResultsBody tr').first().innerText(), /13:00/);

      await page.locator('#waypointScreen [data-time-format="12h"]').click();
      assert.match(await page.locator('#wpResultsBody tr').first().innerText(), /01:00 PM/);
      assert.equal(await page.locator('#waypointScreen [data-time-format="12h"]').getAttribute('aria-pressed'), 'true');
      assert.equal(await page.locator('#etaScreen [data-time-format="12h"]').getAttribute('aria-pressed'), 'true');
      assert.equal(await page.evaluate(() => localStorage.getItem('helmEtaTimeFormat')), '12h');

      await details.locator('summary').click();
      assert.equal(await details.getAttribute('open'), null, 'voyage details collapse');
      assert.equal(await page.locator('#wpCurrentDate').inputValue(), '2026-01-01T12:00');
      await details.locator('summary').click();
      assert.equal(await details.getAttribute('open'), '', 'voyage details reopen without resetting values');

      const metrics = await page.evaluate(() => ({
        viewport: window.innerWidth,
        document: document.documentElement.scrollWidth,
        body: document.body.scrollWidth,
        table: document.querySelector('#waypointScreen .wp-results-table').getBoundingClientRect().width
      }));
      assert.ok(metrics.document <= width && metrics.body <= width, `Waypoint ETA overflows at ${width}px: ${JSON.stringify(metrics)}`);
      assert.ok(metrics.table <= width, `Waypoint results exceed ${width}px: ${JSON.stringify(metrics)}`);
      assert.deepEqual(pageErrors, []);
      await page.close();
    }
  } finally {
    await browser.close();
  }
});


test('Clear preserves the selected ETA 12H display preference', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the browser target');
  const browser = await chromium.launch({ headless: true });

  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
    await page.locator('.calc-card').first().click();
    await page.locator('#etaScreen .eta-format-option[data-time-format="12h"]').click();
    page.once('dialog', dialog => dialog.accept());
    await page.locator('#clearBtn').click();

    assert.equal(await page.locator('#etaTimeFormat').inputValue(), '12h');
    assert.equal(
      await page.locator('#etaScreen .eta-format-option[data-time-format="12h"]').getAttribute('aria-pressed'),
      'true'
    );
    await page.close();
  } finally {
    await browser.close();
  }
});


test('Waypoint ETA long names keep leg controls inside narrow mobile viewports', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the local server for this checked-out revision');
  const browser = await chromium.launch({ headless: true });
  try {
    for (const width of [360, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 915 } });
      const pageErrors = [];
      page.on('pageerror', error => pageErrors.push(error.message));
      await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
      await page.locator('.calc-card').nth(1).click();
      await page.locator('#waypointScreen .btn-add').click();
      await page.locator('#wpName1').fill('Outer Harbour Pilot Boarding Ground — North Approach');
      await page.locator('#wpDist1').fill('12345.6');
      await page.locator('#wpSpeed1').fill('18.5');

      const metrics = await page.locator('#wp-1').evaluate(leg => {
        const header = leg.querySelector('.dynamic-row-header');
        const name = leg.querySelector('#wpName1');
        const remove = leg.querySelector('.remove-row-btn');
        return {
          viewport: window.innerWidth,
          document: document.documentElement.scrollWidth,
          headerDisplay: getComputedStyle(header).display,
          nameRight: name.getBoundingClientRect().right,
          removeRight: remove.getBoundingClientRect().right,
          removeVisible: remove.getBoundingClientRect().width > 0
        };
      });
      assert.ok(metrics.document <= width, 'Waypoint leg overflows at ' + width + 'px: ' + JSON.stringify(metrics));
      assert.equal(metrics.headerDisplay, 'grid', 'fixed controls and flexible name field use a grid header');
      assert.ok(metrics.nameRight <= width, 'Waypoint name field exceeds viewport at ' + width + 'px');
      assert.ok(metrics.removeRight <= width, 'Waypoint remove action exceeds viewport at ' + width + 'px');
      assert.ok(metrics.removeVisible, 'remove action remains visible');
      assert.deepEqual(pageErrors, []);
      await page.close();
    }
  } finally {
    await browser.close();
  }
});


test('ETA and Waypoint ETA show useful empty states and live result updates', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the local server for this checked-out revision');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });

    await page.locator('.calc-card').nth(0).click();
    await page.locator('#etaCurrentDate').fill('2026-12-24T12:30');
    await page.locator('#etaLocalTz').fill('0');
    await page.locator('#etaArrivalTz').fill('0');
    await page.locator('#etaDistance').fill('100');
    await page.locator('#etaMinSpeed').fill('10');
    await page.locator('#etaMaxSpeed').fill('10');
    await page.locator('#etaInterval').fill('1');

    assert.equal(await page.locator('#etaResultsBody tr').count(), 1);
    assert.equal(await page.locator('#etaEmptyState').isVisible(), false);
    assert.match(await page.locator('#etaUpdateStatus').innerText(), /1 estimate updated/i);
    assert.ok(await page.locator('#etaResultsBody tr td:nth-child(2) strong').count() === 1);
    const firstEta = await page.locator('#etaResultsBody tr td:nth-child(2)').innerText();
    await page.locator('#etaDistance').fill('200');
    const secondEta = await page.locator('#etaResultsBody tr td:nth-child(2)').innerText();
    assert.notEqual(secondEta, firstEta, 'ETA visibly refreshes when distance changes');
    await page.locator('#etaCurrentDate').fill('');
    assert.equal(await page.locator('#etaResultsBody tr').count(), 0);
    assert.equal(await page.locator('#etaEmptyState').isVisible(), true);
    assert.equal(await page.locator('#etaUpdateStatus').innerText(), '');

    await page.locator('#backBtn').click();
    await page.locator('.calc-card').nth(1).click();
    await page.locator('#wpCurrentDate').fill('2026-12-24T12:30');
    await page.locator('#wpLocalTz').fill('0');
    await page.locator('#wpArrivalTz').fill('0');
    await page.locator('#waypointScreen .btn-add').click();
    await page.locator('#wpName1').fill('Pilot Station');
    await page.locator('#wpDist1').fill('10');
    await page.locator('#wpSpeed1').fill('10');

    assert.equal(await page.locator('#wpResultsBody tr').count(), 2);
    assert.equal(await page.locator('#wpEmptyState').isVisible(), false);
    assert.match(await page.locator('#wpUpdateStatus').innerText(), /1 leg updated/i);
    assert.ok(await page.locator('#wpResultsBody tr:first-child td[data-label="ETA"] strong').count() === 1);
    const firstWaypointEta = await page.locator('#wpResultsBody tr:first-child td[data-label="ETA"]').innerText();
    await page.locator('#wpDist1').fill('20');
    const secondWaypointEta = await page.locator('#wpResultsBody tr:first-child td[data-label="ETA"]').innerText();
    assert.notEqual(secondWaypointEta, firstWaypointEta, 'Waypoint ETA visibly refreshes when leg distance changes');
    await page.locator('#wpDist1').fill('');
    assert.equal(await page.locator('#wpResultsBody tr').count(), 0);
    assert.equal(await page.locator('#wpEmptyState').isVisible(), true);
    assert.equal(await page.locator('#wpUpdateStatus').innerText(), '');
    assert.deepEqual(pageErrors, []);
    await page.close();
  } finally {
    await browser.close();
  }
});


test('ETA shared controls remain consistent across both calculators and themes', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the local server for this checked-out revision');
  const browser = await chromium.launch({ headless: true });
  try {
    for (const theme of ['light', 'dark']) {
      const page = await browser.newPage({ viewport: { width: 390, height: 900 } });
      await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
      if (await page.locator('html').getAttribute('data-theme') !== theme) await page.locator('#themeToggle').click();
      for (const calculator of [{ index: 0, screen: '#etaScreen', date: '#etaCurrentDate' }, { index: 1, screen: '#waypointScreen', date: '#wpCurrentDate' }]) {
        await page.locator('.calc-card').nth(calculator.index).click();
        const toggle12 = page.locator(calculator.screen + ' [data-time-format="12h"]');
        await toggle12.click();
        assert.equal(await toggle12.getAttribute('aria-pressed'), 'true');
        assert.equal(await page.locator(calculator.screen + ' [data-time-format="24h"]').getAttribute('aria-pressed'), 'false');
        const focus = page.locator(calculator.date);
        await focus.focus();
        const focusStyle = await focus.evaluate(el => {
          const style = getComputedStyle(el);
          return { outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth, outlineOffset: style.outlineOffset, outlineColor: style.outlineColor, backgroundColor: style.backgroundColor };
        });
        assert.equal(focusStyle.outlineStyle, 'solid');
        assert.equal(focusStyle.outlineWidth, '2px');
        assert.equal(focusStyle.outlineOffset, '2px');
        assert.notEqual(focusStyle.outlineColor, focusStyle.backgroundColor, 'focus ring remains distinguishable from the input surface');
        const timezone = page.locator(calculator.screen + ' input[type="number"]').first();
        await timezone.focus();
        const timezoneFocus = await timezone.evaluate(el => getComputedStyle(el).outlineWidth);
        assert.equal(timezoneFocus, '2px');
        const activeStyle = await toggle12.evaluate(el => {
          const style = getComputedStyle(el);
          return { foreground: style.color, background: style.backgroundColor };
        });
        const rgb = value => value.match(/\d+(?:\.\d+)?/g).slice(0, 3).map(Number);
        const luminance = color => {
          const channels = rgb(color).map(channel => channel / 255).map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
          return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
        };
        const values = [luminance(activeStyle.foreground), luminance(activeStyle.background)].sort((a, b) => b - a);
        assert.ok((values[0] + 0.05) / (values[1] + 0.05) >= 4.5, 'selected time-format text meets WCAG AA contrast');
        await page.locator('#backBtn').click();
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
});


test('ETA and Waypoint ETA calculation outputs exactly match the pre-change baseline', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the current checked-out revision');
  assert.ok(BASELINE_URL, 'BASELINE_URL must point to the base revision');
  const browser = await chromium.launch({ headless: true });
  try {
    const collectEta = async url => {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.locator('.calc-card').nth(0).click();
      await page.locator('#etaCurrentDate').fill('2026-12-24T12:30');
      await page.locator('#etaLocalTz').fill('0');
      await page.locator('#etaArrivalTz').fill('10');
      await page.locator('#etaDistance').fill('1340');
      await page.locator('#etaMinSpeed').fill('10.5');
      await page.locator('#etaMaxSpeed').fill('11.5');
      await page.locator('#etaInterval').fill('0.5');
      const rows = await page.locator('#etaResultsBody tr').allInnerTexts();
      assert.equal(rows.length, 3);
      await page.close();
      return rows;
    };
    const collectWaypoint = async url => {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.locator('.calc-card').nth(1).click();
      await page.locator('#wpCurrentDate').fill('2026-12-24T12:30');
      await page.locator('#wpLocalTz').fill('5.75');
      await page.locator('#wpArrivalTz').fill('-3.5');
      await page.locator('#waypointScreen .btn-add').click();
      await page.locator('#wpName1').fill('Pilot Station');
      await page.locator('#wpDist1').fill('50');
      await page.locator('#wpSpeed1').fill('12');
      await page.locator('#waypointScreen .btn-add').click();
      await page.locator('#wpName2').fill('Port Entry');
      await page.locator('#wpDist2').fill('20');
      await page.locator('#wpSpeed2').fill('8');
      const rows = await page.locator('#wpResultsBody tr').allInnerTexts();
      assert.equal(rows.length, 3);
      await page.close();
      return rows;
    };

    assert.deepEqual(await collectEta(PREVIEW_URL), await collectEta(BASELINE_URL), 'ETA rows must remain exactly equal as visible text');
    assert.deepEqual(await collectWaypoint(PREVIEW_URL), await collectWaypoint(BASELINE_URL), 'Waypoint ETA rows and total must remain exactly equal as visible text');
  } finally {
    await browser.close();
  }
});


test('ETA and Waypoint ETA results remain readable across all supported viewports and themes', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the current checked-out revision');
  const browser = await chromium.launch({ headless: true });
  try {
    for (const theme of ['light', 'dark']) {
      for (const width of [360, 390, 412, 430, 768, 1440]) {
        const page = await browser.newPage({ viewport: { width, height: 915 } });
        const pageErrors = [];
        page.on('pageerror', error => pageErrors.push(error.message));
        await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
        if (await page.locator('html').getAttribute('data-theme') !== theme) await page.locator('#themeToggle').click();
        assert.equal(await page.locator('html').getAttribute('data-theme'), theme);

        await page.locator('.calc-card').nth(0).click();
        await page.locator('#etaCurrentDate').fill('2026-12-24T12:30');
        await page.locator('#etaLocalTz').fill('0');
        await page.locator('#etaArrivalTz').fill('10');
        await page.locator('#etaDistance').fill('1340');
        await page.locator('#etaMinSpeed').fill('10.5');
        await page.locator('#etaMaxSpeed').fill('11.5');
        await page.locator('#etaInterval').fill('0.5');
        assert.equal(await page.locator('#etaResultsBody tr').count(), 3);
        const etaMetrics = await page.evaluate(() => {
          const table = document.querySelector('#etaScreen .eta-results-table');
          const rect = table.getBoundingClientRect();
          const cells = [...table.querySelectorAll('th, td')].map(cell => {
            const cellRect = cell.getBoundingClientRect();
            return { left: cellRect.left, right: cellRect.right };
          });
          return { viewport: innerWidth, document: document.documentElement.scrollWidth, body: document.body.scrollWidth, left: rect.left, right: rect.right, cells };
        });
        assert.ok(etaMetrics.document <= width && etaMetrics.body <= width, 'ETA document overflows: ' + JSON.stringify(etaMetrics));
        assert.ok(etaMetrics.left >= 0 && etaMetrics.right <= width + 1, 'ETA results are clipped: ' + JSON.stringify(etaMetrics));
        assert.ok(etaMetrics.cells.every(cell => cell.left >= 0 && cell.right <= width + 1), 'ETA result cells are clipped: ' + JSON.stringify(etaMetrics));
        await page.locator('#etaCurrentDate').focus();
        assert.equal(await page.locator('#etaCurrentDate').evaluate(el => getComputedStyle(el).outlineWidth), '2px');
        await page.locator('#backBtn').click();

        await page.locator('.calc-card').nth(1).click();
        await page.locator('#wpCurrentDate').fill('2026-12-24T12:30');
        await page.locator('#wpLocalTz').fill('5.75');
        await page.locator('#wpArrivalTz').fill('-3.5');
        await page.locator('#waypointScreen .btn-add').click();
        await page.locator('#wpName1').fill('Outer Harbour Pilot Boarding Ground — North Approach');
        await page.locator('#wpDist1').fill('12345.6');
        await page.locator('#wpSpeed1').fill('18.5');
        assert.equal(await page.locator('#wpResultsBody tr').count(), 2);
        const wpMetrics = await page.evaluate(() => {
          const table = document.querySelector('#waypointScreen .wp-results-table');
          const rect = table.getBoundingClientRect();
          const remove = document.querySelector('#wp-1 .remove-row-btn').getBoundingClientRect();
          const cells = [...table.querySelectorAll('td')].map(cell => {
            const cellRect = cell.getBoundingClientRect();
            return { left: cellRect.left, right: cellRect.right };
          });
          return { viewport: innerWidth, document: document.documentElement.scrollWidth, body: document.body.scrollWidth, left: rect.left, right: rect.right, removeRight: remove.right, cells };
        });
        assert.ok(wpMetrics.document <= width && wpMetrics.body <= width, 'Waypoint document overflows: ' + JSON.stringify(wpMetrics));
        assert.ok(wpMetrics.left >= 0 && wpMetrics.right <= width + 1, 'Waypoint results are clipped: ' + JSON.stringify(wpMetrics));
        assert.ok(wpMetrics.removeRight <= width + 1, 'Waypoint remove control is clipped: ' + JSON.stringify(wpMetrics));
        assert.ok(wpMetrics.cells.every(cell => cell.left >= 0 && cell.right <= width + 1), 'Waypoint result cells are clipped: ' + JSON.stringify(wpMetrics));
        await page.locator('#wpCurrentDate').focus();
        assert.equal(await page.locator('#wpCurrentDate').evaluate(el => getComputedStyle(el).outlineWidth), '2px');
        assert.deepEqual(pageErrors, [], 'Browser errors at ' + width + 'px in ' + theme);
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
});


test('Speed mode selector switches the visible inputs and retains entered values', async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the local server for this checked-out revision');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
    await page.locator('.calc-card').nth(2).click();

    await page.locator('#speedDistance').fill('1340');
    await page.locator('#speedDays').fill('5');
    await page.locator('#speedHours').fill('12');
    await page.locator('#speedMinutes').fill('0');
    assert.match(await page.locator('#speedResult').innerText(), /10\.15/);

    const timeMode = page.locator('[data-speed-mode="time"]');
    await timeMode.focus();
    await page.keyboard.press('Enter');
    assert.equal(await timeMode.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('#speedDistanceGroup').isVisible(), true);
    assert.equal(await page.locator('#speedRateGroup').isVisible(), true);
    assert.equal(await page.locator('#speedTimeGroup').isVisible(), false);
    assert.equal((await page.locator('#speedResultLabel').innerText()).trim(), 'Required Time');
    await page.locator('#speedRate').fill('10');
    assert.equal(await page.locator('#speedDistance').inputValue(), '1340');

    await page.locator('[data-speed-mode="distance"]').click();
    assert.equal(await page.locator('#speedDistanceGroup').isVisible(), false);
    assert.equal(await page.locator('#speedRateGroup').isVisible(), true);
    assert.equal(await page.locator('#speedTimeGroup').isVisible(), true);
    assert.equal((await page.locator('#speedResultLabel').innerText()).trim(), 'Calculated Distance');
    assert.equal(await page.locator('#speedRate').inputValue(), '10');
    assert.equal(await page.locator('#speedDays').inputValue(), '5');
    assert.equal(await page.locator('#speedHours').inputValue(), '12');
    assert.equal(await page.locator('#speedMinutes').inputValue(), '0');

    await page.locator('[data-speed-mode="speed"]').click();
    assert.equal(await page.locator('#speedDistanceGroup').isVisible(), true);
    assert.equal(await page.locator('#speedRateGroup').isVisible(), false);
    assert.equal(await page.locator('#speedTimeGroup').isVisible(), true);
    assert.equal((await page.locator('#speedResultLabel').innerText()).trim(), 'Required Speed');
    assert.match(await page.locator('#speedResult').innerText(), /10\.15/);
    assert.deepEqual(pageErrors, []);
    await page.close();
  } finally {
    await browser.close();
  }
});


test('Speed modes clear invalid results, recover on valid input, and handle zero values', { timeout: 60000 }, async () => {
  assert.ok(PREVIEW_URL, 'PREVIEW_URL must point to the local server for this checked-out revision');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
    await page.locator('.calc-card').nth(2).click();

    await page.locator('#speedDistance').fill('1340');
    await page.locator('#speedDays').fill('5');
    await page.locator('#speedHours').fill('12');
    await page.locator('#speedMinutes').fill('0');
    assert.ok((await page.locator('#speedResult').innerText()).includes('10.15'));

    await page.locator('[data-speed-mode="time"]').click();
    await page.locator('#speedDistance').fill('275');
    await page.locator('#speedRate').fill('10');
    assert.equal((await page.locator('#speedResult').innerText()).trim(), '1d 3h 30m');
    await page.locator('#speedRate').fill('');
    assert.equal((await page.locator('#speedResult').innerText()).trim(), '—');
    assert.notEqual((await page.locator('#speedNotice').innerText()).trim(), '');
    await page.locator('#speedRate').fill('10');
    assert.equal((await page.locator('#speedResult').innerText()).trim(), '1d 3h 30m');

    await page.locator('[data-speed-mode="distance"]').click();
    await page.locator('#speedRate').fill('12');
    await page.locator('#speedDays').fill('1');
    await page.locator('#speedHours').fill('2');
    await page.locator('#speedMinutes').fill('30');
    assert.ok((await page.locator('#speedResult').innerText()).includes('318.00'));
    assert.ok((await page.locator('#speedResult').innerText()).includes('NM'));
    await page.locator('#speedDays').fill('');
    assert.equal((await page.locator('#speedResult').innerText()).trim(), '—');
    assert.notEqual((await page.locator('#speedNotice').innerText()).trim(), '');
    await page.locator('#speedDays').fill('1');
    assert.ok((await page.locator('#speedResult').innerText()).includes('318.00'));

    await page.locator('#speedRate').fill('0');
    assert.ok((await page.locator('#speedResult').innerText()).includes('0.00'));
    assert.ok((await page.locator('#speedResult').innerText()).includes('NM'));
    await page.locator('[data-speed-mode="time"]').click();
    await page.locator('#speedDistance').fill('0');
    await page.locator('#speedRate').fill('10');
    assert.equal((await page.locator('#speedResult').innerText()).trim(), '0d 0h 0m');
    await page.close();
  } finally {
    await browser.close();
  }
});
