// Name every browser test that passed only on a retry, where a person will see
// it: a warning on the check and a line in the job summary. A retry keeps the
// job green, so without this the first sign is the release that fails.
//
// Run in CI after Playwright: node scripts/report-flaky.mjs test-results/results.json
import { appendFileSync, readFileSync } from 'node:fs';
import { isMain } from './lib/emit.mjs';
import { log } from './lib/stdio.mjs';

/** The flaky tests of one Playwright JSON report. */
export function flakyTests(report) {
  if (!Number.isInteger(report.stats?.flaky) || report.stats.flaky < 0)
    throw new Error('Playwright JSON report is missing a valid flaky count');
  const found = [];
  const walk = (suite) => {
    for (const spec of suite.specs ?? [])
      for (const test of spec.tests ?? [])
        if (test.status === 'flaky')
          found.push({
            title: spec.title,
            file: `test/e2e/${spec.file}`,
            line: spec.line,
            project: test.projectName,
            error: firstLine(test.results?.find((result) => result.error)?.error?.message),
          });
    for (const child of suite.suites ?? []) walk(child);
  };
  for (const suite of report.suites ?? []) walk(suite);
  if (found.length !== report.stats.flaky)
    throw new Error(`Found ${found.length} flaky tests, the report counts ${report.stats.flaky}`);
  return found;
}

const ANSI = /\u001b\[[0-9;]*m/g; // eslint-disable-line no-control-regex
function firstLine(message = 'no error recorded') {
  return message.replace(ANSI, '').split('\n')[0].trim();
}

const escapeData = (value) =>
  value.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A');
const escapeProperty = (value) => escapeData(value).replaceAll(':', '%3A').replaceAll(',', '%2C');

/** The GitHub workflow command that puts one flaky test on the check. */
export function annotation({ title, file, line, project, error }) {
  const heading = escapeProperty(`Passed only on a retry (${project})`);
  return `::warning file=${escapeProperty(file)},line=${line},title=${heading}::${escapeData(`${title}: ${error}`)}`;
}

/** The job summary section for a list of flaky tests. */
export function summary(tests) {
  const rows = tests.map(
    ({ title, file, line, project, error }) =>
      `- **${title}** (${project}, \`${file}:${line}\`)\n  First failure: ${error}`,
  );
  return `### ${tests.length} passed only on a retry\n\n${rows.join('\n')}\n`;
}

if (isMain(import.meta.url)) {
  const tests = flakyTests(JSON.parse(readFileSync(process.argv[2], 'utf8')));
  for (const test of tests) log(annotation(test));
  if (tests.length && process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary(tests));
  if (process.env.GITHUB_OUTPUT)
    appendFileSync(process.env.GITHUB_OUTPUT, `flaky=${tests.length > 0}\n`);
  log(`${tests.length} test(s) passed only on a retry`);
}
