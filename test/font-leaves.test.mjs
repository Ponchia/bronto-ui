import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

// The opt-in font leaves exist to make `--sans` and `--mono` true: each one
// must declare the family its token names first, point only at files the
// package ships, and ship that family's license beside them.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const firstFamily = (token) => {
  const value = read('css/tokens.css').match(new RegExp(`${token}:\\s*([^;]+);`))?.[1] ?? '';
  return value
    .split(',')[0]
    .trim()
    .replace(/^['"]|['"]$/g, '');
};

const LEAVES = [
  { leaf: 'css/fonts-inter.css', token: '--sans', license: 'fonts/OFL-Inter.txt' },
  { leaf: 'css/fonts-jetbrains-mono.css', token: '--mono', license: 'fonts/OFL-JetBrainsMono.txt' },
];

for (const { leaf, token, license } of LEAVES) {
  test(`${leaf} declares the family ${token} names first, from shipped files`, () => {
    const css = read(leaf).replace(/\/\*[\s\S]*?\*\//g, '');
    const faces = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => m[1]);
    assert.ok(faces.length > 0, 'declares at least one face');
    for (const face of faces) {
      const family = face
        .match(/font-family:\s*([^;]+);/)?.[1]
        .trim()
        .replace(/^['"]|['"]$/g, '');
      assert.equal(family, firstFamily(token));
      assert.match(face, /font-display:\s*swap;/);
      const url = face.match(/url\('([^']+)'\)/)?.[1];
      assert.ok(url?.startsWith('../fonts/') && url.endsWith('.woff2'), url);
      assert.ok(existsSync(resolve(root, 'css', url)), `${url} ships`);
    }
    assert.match(read(license), /SIL Open Font License, Version 1\.1/);
  });
}

// The point of the cut: one small file sets a Western European page, and no
// character asks for two. A slice that grew, or a range that overlaps another,
// would cost every page a second download without looking wrong.
const FIRST_SLICE_BUDGET = {
  'css/fonts-inter.css': 140_000,
  'css/fonts-jetbrains-mono.css': 70_000,
};
const WESTERN = 'AZaz09 ÀÉßçñöü«»–—‘’“”•…€™→←↑↓−≈×✓●';

for (const [leaf, budget] of Object.entries(FIRST_SLICE_BUDGET)) {
  test(`${leaf} sets Western European text from one small file per face`, () => {
    const faces = new Map();
    for (const [, body] of read(leaf).matchAll(/@font-face\s*\{([^}]*)\}/g)) {
      const [, face, slice] = body.match(/fonts\/(.+?)-(latin|latin-ext|other)\.woff2/);
      const ranges = body
        .match(/unicode-range:\s*([^;]+);/)[1]
        .split(',')
        .map((run) => {
          const [first, last = first] = run.trim().slice(2).split('-');
          return [parseInt(first, 16), parseInt(last, 16)];
        });
      faces.set(face, { ...faces.get(face), [slice]: ranges });
    }
    assert.ok(faces.size > 0);
    for (const [face, slices] of faces) {
      assert.deepEqual(Object.keys(slices), ['latin', 'latin-ext', 'other'], face);
      for (const char of WESTERN) {
        const code = char.codePointAt(0);
        assert.ok(
          slices.latin.some(([a, b]) => code >= a && code <= b),
          `${face}: ${char} is in latin`,
        );
      }
      const runs = Object.values(slices)
        .flat()
        .sort(([a], [b]) => a - b);
      for (const [i, [first]] of runs.entries())
        assert.ok(
          i === 0 || first > runs[i - 1][1],
          `${face}: U+${first.toString(16)} is in two files`,
        );
      const size = statSync(resolve(root, `fonts/${face}-latin.woff2`)).size;
      assert.ok(size <= budget, `${face}-latin.woff2 is ${size} bytes`);
    }
  });
}

test('the font leaves stay out of the default bundle', () => {
  const core = read('css/core.css');
  for (const { leaf } of LEAVES) assert.ok(!core.includes(leaf.replace('css/', './')), leaf);
});
