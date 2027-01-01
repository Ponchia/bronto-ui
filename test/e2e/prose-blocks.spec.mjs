import { test, expect, devices } from '@playwright/test';

// A task item in `.ui-prose--blocks` is running text with a box in front of it.
// The markup is what Markdown renderers emit: the checkbox, then text and inline
// marks as siblings. Measured, because a wrong layout mode leaves the markup,
// the classes and the text content all correct.
const INLINE =
  ' <strong>Call</strong> before <em>noon</em>, run <code>npm test</code>, see ' +
  '<a href="https://example.org">the list</a>, <del>send</del> keep it 🎉 and mind ' +
  'Donaudampfschifffahrtsgesellschaftskapitaensmuetze<br />second line with <strong>bold</strong> words';
const BOX = '<input type="checkbox" disabled />';
const NESTED = `<ul><li id="child">${BOX} Nested <code>box</code></li><li>Nested bullet</li></ul>`;

async function measure(page, baseURL, { dir = 'ltr', width = 360 } = {}) {
  await page.goto(new URL('/demo/first-steps.html', baseURL).href, {
    waitUntil: 'domcontentloaded',
  });
  await page.setContent(
    `<!doctype html><html data-theme="light" dir="${dir}">
     <meta name="viewport" content="width=device-width" />
     <link rel="stylesheet" href="/dist/bronto.css" />
     <div class="ui-prose ui-prose--blocks" style="inline-size: ${width}px">
       <ul><li id="tight">${BOX}${INLINE}</li><li id="parent">${BOX} Parent with <strong>bold</strong> words${NESTED}</li><li id="bullet">Ordinary bullet</li><li id="one">${BOX} One</li><li id="two">${BOX} Two</li></ul>
       <ul><li id="loose"><p>${BOX}${INLINE}</p><p id="more">More</p></li></ul>
       <p id="plain">${INLINE}</p>
     </div>`,
    { waitUntil: 'load' },
  );
  await page.evaluate(() => document.fonts.ready);
  return page.evaluate(() => {
    const rtl = document.documentElement.dir === 'rtl';
    const root = document.querySelector('.ui-prose').getBoundingClientRect();
    // Inline start and end count from the prose's own start edge, in both directions.
    const place = (r) => ({
      start: rtl ? root.right - r.right : r.left - root.left,
      end: rtl ? root.right - r.left : r.right - root.left,
      top: r.top,
      bottom: r.bottom,
    });
    const words = (el) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const rects = [];
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.data.trim() || node.parentElement.closest('li, p') !== el) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        rects.push(...[...range.getClientRects()].filter((r) => r.width > 1).map(place));
      }
      return rects;
    };
    const item = (id, text = `#${id}`) => ({
      box: place(document.querySelector(`#${id} input`).getBoundingClientRect()),
      words: words(document.querySelector(text)),
    });
    const loose = item('loose', '#loose > p');
    const tight = item('tight');
    // The same words as a paragraph, in the width that the item leaves them.
    const plain = document.querySelector('#plain');
    plain.style.marginInlineStart = `${Math.min(...tight.words.map((w) => w.start))}px`;
    return {
      coarse: matchMedia('(pointer: coarse)').matches,
      tight,
      loose,
      more: words(document.querySelector('#more'))[0],
      parent: item('parent'),
      child: item('child'),
      step: item('two').box.top - item('one').box.top,
      bullet: words(document.querySelector('#bullet'))[0],
      plain: words(plain),
    };
  });
}

// Where the text begins: the start edge that its lines share.
const column = (words) => Math.min(...words.map((w) => w.start));

// Every line and word, relative to the beginning of the text.
const flow = (words) =>
  words.map((w) => [
    Math.round(w.start - column(words)),
    Math.round(w.end - column(words)),
    Math.round(w.top - words[0].top),
  ]);

function expectRunningText(seen) {
  for (const name of ['tight', 'loose']) {
    const { box, words } = seen[name];
    expect(flow(words), `${name}: the words flow as in a paragraph`).toEqual(flow(seen.plain));
    expect(box.end, `${name}: the box stands before every line`).toBeLessThan(column(words));
    const middle = (box.top + box.bottom) / 2;
    expect(middle, `${name}: the box is beside the first line`).toBeGreaterThan(words[0].top);
    expect(middle, `${name}: the box is beside the first line`).toBeLessThan(words[0].bottom);
  }
  const { parent, child, bullet } = seen;
  expect(
    Math.round(child.box.top - parent.box.top),
    'a nested item follows its one-line parent as the next item would',
  ).toBe(Math.round(seen.step));
  // One list column in, as the editor nests it: a bullet's text marks the column.
  expect(Math.round(child.box.start - parent.box.start)).toBe(24);
  expect(Math.round(bullet.start)).toBe(24);
  // A further paragraph is a nested block too, so it takes the same column.
  expect(Math.round(seen.more.start)).toBe(24);
}

for (const dir of ['ltr', 'rtl'])
  test(`a task item flows as one text, ${dir}`, async ({ page, baseURL }) => {
    const seen = await measure(page, baseURL, { dir });
    expectRunningText(seen);
    expect(Math.round(column(seen.tight.words)), 'the text column').toBe(32);
  });

test('a task item flows as one text under a coarse pointer', async ({
  browser,
  browserName,
  baseURL,
}) => {
  test.skip(browserName === 'firefox', 'Firefox rejects isMobile context options');
  const { defaultBrowserType, ...phone } = devices['Pixel 7'];
  const context = await browser.newContext(phone);
  try {
    const seen = await measure(await context.newPage(), baseURL);
    expect(seen.coarse, 'the context reports a coarse pointer').toBe(true);
    expectRunningText(seen);
    expect(Math.round(column(seen.tight.words)), 'the text column').toBe(44);
  } finally {
    await context.close();
  }
});
