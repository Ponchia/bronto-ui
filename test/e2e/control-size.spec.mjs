import { test, expect, devices } from '@playwright/test';

// `--control-size` is the one height a container gives the controls inside it.
// Measured, not read from the stylesheet: the promise is the rendered box.
const CONTROLS = `
  <button class="ui-button" data-c>Save</button>
  <button class="ui-button ui-button--sm" data-c>Save</button>
  <button class="ui-button ui-button--lg" data-c>Save</button>
  <button class="ui-button ui-button--dense" data-c>Save</button>
  <button class="ui-button ui-button--wrap" data-c>Save</button>
  <button class="ui-button ui-button--icon" data-c>+</button>
  <input class="ui-input" data-c />
  <select class="ui-select" data-c><option>One</option></select>
  <select class="ui-select ui-select--sm" data-c><option>One</option></select>
  <div class="ui-search" data-c><input type="search" /></div>
  <button class="ui-chip" data-c>Filter</button>
  <button class="ui-chip ui-chip--dense" data-c>Filter</button>
  <button class="ui-row" data-c><span class="ui-row__title">Row</span></button>
  <div class="ui-menu" style="position: static"><button class="ui-row ui-menu__item" data-c>Item</button></div>
  <div class="ui-tabs__list"><button class="ui-tab" data-c>Tab</button></div>
  <div class="ui-segmented"><label class="ui-segmented__option" data-c><input type="radio" />Day</label></div>
  <div class="ui-segmented-buttons"><button class="ui-segmented-buttons__button" data-c>Day</button></div>
  <label class="ui-switch" data-c><input type="checkbox" /><span class="ui-switch__track"></span>On</label>
  <label class="ui-check" data-c><input type="checkbox" />Yes</label>
  <span class="ui-chip" data-static>Label</span>`;

async function heights(page, baseURL, size) {
  await page.goto(new URL('/demo/first-steps.html', baseURL).href, {
    waitUntil: 'domcontentloaded',
  });
  await page.setContent(
    `<!doctype html><html data-theme="light">
     <link rel="stylesheet" href="/dist/bronto.css" />
     <link rel="stylesheet" href="/dist/css/workbench.css" />
     <div style="${size ? `--control-size: ${size}` : ''}">${CONTROLS}</div>`,
    { waitUntil: 'load' },
  );
  return page.evaluate(() => ({
    controls: [...document.querySelectorAll('[data-c]')].map((el) => ({
      name: el.className,
      height: Math.round(el.getBoundingClientRect().height * 10) / 10,
    })),
    label: document.querySelector('[data-static]').getBoundingClientRect().height,
  }));
}

for (const size of [28, 36, 52]) {
  test(`every control takes a ${size}px --control-size`, async ({ page, baseURL }) => {
    const { controls, label } = await heights(page, baseURL, `${size}px`);
    for (const { name, height } of controls) {
      expect(Math.abs(height - size), `${name} is ${height}px`).toBeLessThanOrEqual(1);
    }
    expect(label, 'a chip that is only a label keeps its height').toBeLessThan(28);
  });
}

test('a coarse pointer keeps the touch floor under a smaller --control-size', async ({
  browserName,
  baseURL,
}) => {
  test.skip(browserName === 'firefox', 'Firefox rejects isMobile context options');
  const { defaultBrowserType, ...phone } = devices['Pixel 7'];
  const playwright = await import('@playwright/test');
  const browser = await playwright[browserName].launch();
  try {
    const page = await (await browser.newContext(phone)).newPage();
    for (const [size, expected] of [
      ['28px', 44],
      ['', 44],
      ['60px', 60],
    ]) {
      const { controls } = await heights(page, baseURL, size);
      for (const { name, height } of controls) {
        expect(height, `${name} at "${size}"`).toBeGreaterThanOrEqual(expected - 0.5);
      }
    }
  } finally {
    await browser.close();
  }
});

test('ui-truncate shrinks inside a flex row instead of widening it', async ({ page }) => {
  await page.goto('/demo/first-steps.html', { waitUntil: 'domcontentloaded' });
  await page.setContent(
    `<!doctype html><link rel="stylesheet" href="/dist/bronto.css" />
     <div id="row" style="display: flex; inline-size: 200px">
       <span class="ui-truncate" id="t">A name that is far too long for the space it has here</span>
       <span id="end">12</span>
     </div>`,
    { waitUntil: 'load' },
  );
  const seen = await page.evaluate(() => {
    const box = (id) => document.getElementById(id).getBoundingClientRect();
    const t = document.getElementById('t');
    return { cut: t.scrollWidth > t.clientWidth, end: box('end').right, row: box('row').right };
  });
  expect(seen.cut).toBe(true);
  expect(seen.end).toBeLessThanOrEqual(seen.row + 0.5);
});

test('a disabled row or menu item does not light up, and a live one does', async ({
  page,
  baseURL,
}) => {
  await heights(page, baseURL, '');
  const background = (selector) =>
    page.locator(selector).evaluate((el) => getComputedStyle(el).backgroundColor);
  for (const selector of ['.ui-row:not(.ui-menu__item)', '.ui-menu__item']) {
    const row = page.locator(selector);
    const rest = await background(selector);
    await row.hover();
    expect(await background(selector), `${selector} on hover`).not.toBe(rest);
    const hovered = await background(selector);
    await page.mouse.down();
    expect(await background(selector), `${selector} pressed`).not.toBe(hovered);
    await page.mouse.up();
    await page.mouse.move(0, 0);
    await row.evaluate((el) => {
      el.disabled = true;
      el.blur();
    });
    await row.hover({ force: true });
    expect(await background(selector), `${selector} disabled`).toBe(rest);
  }
});

test('ui-button--wrap grows by whole lines and keeps the one-line height', async ({
  page,
  baseURL,
}) => {
  await page.goto(new URL('/demo/first-steps.html', baseURL).href, {
    waitUntil: 'domcontentloaded',
  });
  const long = 'Keep both versions and ask me again tomorrow';
  await page.setContent(
    `<!doctype html><html data-theme="light">
     <link rel="stylesheet" href="/dist/bronto.css" />
     <div style="display: grid; justify-items: start; inline-size: 180px">
       <button class="ui-button">Save</button>
       <button class="ui-button ui-button--wrap">Save</button>
       <button class="ui-button ui-button--wrap">${long}</button>
       <button class="ui-button ui-button--wrap"><span class="ui-button__label">${long}</span></button>
     </div>`,
    { waitUntil: 'load' },
  );
  const [plain, short, wrapped, slotted] = await page.locator('.ui-button').evaluateAll((all) =>
    all.map((el) => ({
      h: el.offsetHeight,
      w: el.offsetWidth,
      over: el.scrollWidth - el.clientWidth,
    })),
  );
  expect(short.h).toBe(plain.h);
  expect(wrapped.h).toBeGreaterThan(plain.h);
  expect(wrapped.w).toBeLessThanOrEqual(180);
  expect(wrapped.over).toBe(0);
  expect(slotted).toEqual(wrapped);
});
