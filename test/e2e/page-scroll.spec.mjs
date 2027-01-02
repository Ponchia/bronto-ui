import { test, expect } from '@playwright/test';

// A reader who presses a button the moment it comes into view. While the page
// glides, the press starts on the button and ends on whatever moved under the
// pointer, and no click reaches the button.
test.use({ contextOptions: { reducedMotion: 'no-preference' } });

test.beforeEach(async ({ page }) => {
  await page.goto('/behaviors/index.js');
  await page.setContent(`<!doctype html><html lang="en"><head><title>Page scroll</title>
    <link rel="stylesheet" href="/dist/bronto.css"></head><body><main class="ui-container">
    <a class="ui-link" href="#entry">Go to the entry</a>
    <button class="ui-button" id="show" type="button">Show the entry</button>
    <div style="block-size: 1400px"></div>
    <section id="entry"><h2>Entry</h2>
      <button class="ui-button" id="save" type="button">Save</button></section>
    <div style="block-size: 2000px"></div></main></body></html>`);
  await page.evaluate(() => {
    window.__saved = 0;
    document.querySelector('#save').addEventListener('click', () => window.__saved++);
    document
      .querySelector('#show')
      .addEventListener('click', () => document.querySelector('#entry').scrollIntoView());
  });
});

for (const [way, opener] of [
  ['a script', '#show'],
  ['an in-page link', 'a[href="#entry"]'],
]) {
  test(`a press right after ${way} moved the page reaches its button`, async ({ page }) => {
    const save = page.locator('#save');
    for (let attempt = 1; attempt <= 3; attempt++) {
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await page.locator(opener).click();
      await expect(save).toBeInViewport({ ratio: 1 });
      const box = await save.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(80); // A short human press.
      await page.mouse.up();
      expect(await page.evaluate(() => window.__saved)).toBe(attempt);
    }
  });
}
