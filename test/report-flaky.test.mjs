import { test } from 'node:test';
import assert from 'node:assert/strict';
import { annotation, flakyTests, summary } from '../scripts/report-flaky.mjs';

const spec = (title, status, error) => ({
  title,
  file: 'menu.spec.mjs',
  line: 12,
  tests: [{ projectName: 'webkit', status, results: [{ error: error && { message: error } }, {}] }],
});
const report = (flaky) => ({
  stats: { flaky },
  suites: [
    {
      specs: [spec('opens', 'expected')],
      suites: [{ specs: [spec('closes', 'flaky', '\u001b[31mTimeout: 50%\u001b[39m\nstack')] }],
    },
  ],
});

test('a test that passed on a retry is named with its first failure', () => {
  const [found, ...rest] = flakyTests(report(1));
  assert.equal(rest.length, 0);
  assert.deepEqual(found, {
    title: 'closes',
    file: 'test/e2e/menu.spec.mjs',
    line: 12,
    project: 'webkit',
    error: 'Timeout: 50%',
  });
  assert.equal(
    annotation(found),
    '::warning file=test/e2e/menu.spec.mjs,line=12,title=Passed only on a retry (webkit)::closes: Timeout: 50%25',
  );
  assert.match(summary([found]), /1 passed only on a retry[\s\S]*closes[\s\S]*Timeout: 50%/);
});

test('a report whose shape changed fails instead of reporting nothing', () => {
  assert.throws(() => flakyTests({ suites: [] }), /valid flaky count/);
  assert.throws(() => flakyTests(report(2)), /Found 1 flaky tests, the report counts 2/);
});
