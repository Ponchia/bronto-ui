import { test, expect } from '@playwright/test';
import { applyTheme } from './_theme.mjs';

function expectVisibleColor(color, background) {
  expect(color).not.toBe('rgba(0, 0, 0, 0)');
  expect(color).not.toBe('transparent');
  expect(color).not.toBe(background);
}

async function openDemo(page, name, theme = 'light') {
  await page.goto(`/demo/${name}.html`, { waitUntil: 'networkidle' });
  await applyTheme(page, theme);
}

test('ui-figure lays out a stable stage, overlay, key, and fallback data', async ({ page }) => {
  await openDemo(page, 'figure');

  await expect(page.locator('.ui-figure')).toHaveCount(1);
  await expect(page.locator('.ui-figure__caption')).toBeVisible();
  await expect(page.locator('.ui-figure__media')).toBeVisible();
  await expect(page.locator('.ui-figure__overlay')).toBeVisible();
  await expect(page.locator('.ui-figure__key .ui-legend')).toHaveCount(1);
  await expect(page.locator('.ui-figure__data table')).toHaveCount(1);

  const geometry = await page.evaluate(() => {
    const body = document.querySelector('.ui-figure__body--key-right');
    const stage = document.querySelector('.ui-figure__stage');
    const overlay = document.querySelector('.ui-figure__overlay');
    const media = document.querySelector('.ui-figure__media');
    const stageBox = stage.getBoundingClientRect();
    const overlayBox = overlay.getBoundingClientRect();
    const mediaBox = media.getBoundingClientRect();
    return {
      bodyDisplay: getComputedStyle(body).display,
      bodyColumns: getComputedStyle(body).gridTemplateColumns,
      stagePosition: getComputedStyle(stage).position,
      overlayPosition: getComputedStyle(overlay).position,
      overlayPointerEvents: getComputedStyle(overlay).pointerEvents,
      overlayMatchesStage:
        Math.abs(overlayBox.width - stageBox.width) <= 1 &&
        Math.abs(overlayBox.height - stageBox.height) <= 1,
      mediaInsideStage: mediaBox.width <= stageBox.width + 1,
      fallbackRows: document.querySelectorAll('.ui-figure__data tbody tr').length,
    };
  });

  expect(geometry.bodyDisplay).toBe('grid');
  expect(geometry.bodyColumns).toContain(' ');
  expect(geometry.stagePosition).toBe('relative');
  expect(geometry.overlayPosition).toBe('absolute');
  expect(geometry.overlayPointerEvents).toBe('none');
  expect(geometry.overlayMatchesStage).toBe(true);
  expect(geometry.mediaInsideStage).toBe(true);
  expect(geometry.fallbackRows).toBe(3);
});

test('ui-figure collapses without horizontal page overflow on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openDemo(page, 'figure');

  const result = await page.evaluate(() => {
    const body = document.querySelector('.ui-figure__body--key-right');
    return {
      columns: getComputedStyle(body).gridTemplateColumns,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  });

  expect(result.columns.trim().split(/\s+/)).toHaveLength(1);
  expect(result.overflow, `page overflowed by ${result.overflow}px`).toBeLessThanOrEqual(0);
});

test('source trust marks stay visible in forced-colors', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await openDemo(page, 'sources');

  const colors = await page.evaluate(() => {
    const canvasBackground = getComputedStyle(document.body).backgroundColor;
    return {
      canvasBackground,
      srcDot: getComputedStyle(document.querySelector('.ui-src'), '::before').backgroundColor,
      chipDot: getComputedStyle(document.querySelector('.ui-citation--chip'), '::before')
        .backgroundColor,
      provenanceDot: getComputedStyle(document.querySelector('.ui-provenance__item'), '::before')
        .backgroundColor,
      sourceBorder: getComputedStyle(document.querySelector('.ui-source-card'))
        .borderInlineStartColor,
    };
  });
  expectVisibleColor(colors.srcDot, colors.canvasBackground);
  expectVisibleColor(colors.chipDot, colors.canvasBackground);
  expectVisibleColor(colors.provenanceDot, colors.canvasBackground);
  expectVisibleColor(colors.sourceBorder, colors.canvasBackground);
});

for (const report of ['report', 'report-standalone']) {
  test(`${report} fixture composes the report primitive batch`, async ({ page }) => {
    await openDemo(page, report);

    await expect(page.locator('figure.ui-report__figure.ui-figure')).toHaveCount(1);
    await expect(page.locator('.ui-figure__stage')).toHaveCount(1);
    await expect(page.locator('.ui-figure__data table')).toHaveCount(1);
  });
}
