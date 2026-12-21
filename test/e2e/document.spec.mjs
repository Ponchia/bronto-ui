import { test, expect } from '@playwright/test';
import { applyTheme } from './_theme.mjs';

/**
 * css/document.css dresses plain HTML. demo/document.html links that one file
 * and has no class attribute, so whatever looks right here comes from it alone.
 */
const open = (page) => page.goto('/demo/document.html', { waitUntil: 'networkidle' });
const overflow = (page) =>
  page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth - root.clientWidth;
  });

test('plain HTML needs one stylesheet and no classes', async ({ page }) => {
  await open(page);
  expect(await page.locator('[class]').count()).toBe(0);
  expect(await page.locator('link[rel="stylesheet"]').count()).toBe(1);
  await expect(page.locator('td').first()).toHaveCSS('border-bottom-style', 'solid');
  // The text keeps its measure while the table uses the page.
  const widths = await page.evaluate(() =>
    ['main > p', 'table'].map((s) => document.querySelector(s).getBoundingClientRect().width),
  );
  expect(widths[0]).toBeLessThan(widths[1]);
});

test('the page follows the system theme, and data-theme overrides it', async ({ page }) => {
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.emulateMedia({ colorScheme: 'light' });
  await open(page);
  const light = await background();
  await page.emulateMedia({ colorScheme: 'dark' });
  const dark = await background();
  expect(dark).not.toBe(light);
  await applyTheme(page, 'light');
  expect(await background()).toBe(light);
});

test('on a phone the table scrolls and the page does not', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  expect(await overflow(page)).toBeLessThanOrEqual(0);
  const table = await page
    .locator('table')
    .evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
  expect(table.scroll).toBeGreaterThan(table.client);
});

test('two pictures in a figure share a row, and stack on a phone', async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    const picture = '<svg viewBox="0 0 40 30"><rect width="40" height="30" /></svg>';
    document.querySelector('figure').innerHTML =
      `${picture}${picture}<figcaption>Before and after</figcaption>`;
  });
  const boxes = () =>
    page.locator('figure').evaluate((figure) => {
      const own = figure.getBoundingClientRect();
      const pictures = [...figure.querySelectorAll('svg')].map((el) => el.getBoundingClientRect());
      return { right: own.right, tops: pictures.map((b) => b.top), last: pictures[1].right };
    });
  const wide = await boxes();
  expect(wide.tops[0]).toBe(wide.tops[1]);
  expect(Math.abs(wide.last - wide.right)).toBeLessThan(1);
  await page.setViewportSize({ width: 390, height: 844 });
  const phone = await boxes();
  expect(phone.tops[1]).toBeGreaterThan(phone.tops[0]);
});

test("a page's own style wins over the document rules", async ({ page }) => {
  await open(page);
  await page.addStyleTag({ content: 'h2 { font-size: 40px } body { max-width: 500px }' });
  await expect(page.locator('h2').first()).toHaveCSS('font-size', '40px');
  await expect(page.locator('body')).toHaveCSS('max-width', '500px');
});

test('print is ink on white at full width, from the dark theme too', async ({ page }) => {
  await open(page);
  await applyTheme(page, 'dark');
  await page.emulateMedia({ media: 'print' });
  const printed = await page.evaluate(() => {
    const body = getComputedStyle(document.body);
    const table = getComputedStyle(document.querySelector('table'));
    return [body.backgroundColor, body.maxWidth, body.paddingLeft, table.display];
  });
  expect(printed).toEqual(['rgb(255, 255, 255)', 'none', '0px', 'table']);
});
