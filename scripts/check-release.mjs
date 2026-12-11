/**
 * Release-hygiene gate. Enforce both halves of the release contract:
 *
 * 1. The version in package.json must NOT map to a CHANGELOG heading still
 *    marked "unreleased". A published version that is still labelled
 *    unreleased (the 0.3.0 defect) is now a hard CI failure.
 * 2. .github/workflows/release.yml must keep publishing gated on the checks
 *    the release documentation promises: tag ancestry/version validation,
 *    e2e, packed examples, preflight, protected npm publish, and release notes
 *    only after npm succeeds.
 *
 * The in-development next version may live under an "## Unreleased — x.y.z"
 * heading; that is allowed *until* package.json is bumped to that version, at
 * which point the heading must be dated.
 *
 * Run: node scripts/check-release.mjs
 */
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { reportAndExit } from './lib/gate-report.mjs';
import { distTagFor } from './release-dist-tag.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const changelog = readFileSync(resolve(root, 'CHANGELOG.md'), 'utf8');
const releaseWorkflow = readFileSync(resolve(root, '.github/workflows/release.yml'), 'utf8');
const releaseTooling = JSON.parse(
  readFileSync(resolve(root, 'tooling/publisher/package.json'), 'utf8'),
);
const releaseToolingLock = JSON.parse(
  readFileSync(resolve(root, 'tooling/publisher/package-lock.json'), 'utf8'),
);
const publisherSource = JSON.parse(
  readFileSync(resolve(root, 'tooling/publisher/source.json'), 'utf8'),
);
const errors = [];

const version = pkg.version;
// A prerelease (e.g. 0.4.0-rc.1 — any SemVer prerelease identifier) is
// cut against the in-development stable target (0.4.0) and maps to that
// base version's CHANGELOG section, which is allowed to still be
// "## Unreleased — 0.4.0". Only the final stable release must carry a
// dated heading. So for a prerelease we require the base section to
// exist but do NOT demand it be dated/non-"unreleased".
const prerelease = version.includes('-');
const target = prerelease ? version.split('-')[0] : version;
const headings = [...changelog.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1].trim());

// A heading owns the version only when the target appears as a complete SemVer token.
const targetHeadingPattern = semverTokenPattern(target);
const owning = headings.filter((h) => targetHeadingPattern.test(h));

if (owning.length === 0) {
  errors.push(
    `package.json version ${version} has no CHANGELOG section ` +
      (prerelease
        ? `(expected "## ${target} — <date>" or "## Unreleased — ${target}" for the prerelease's base version)`
        : `(expected a "## ${target} — <date>" heading)`),
  );
} else if (!prerelease) {
  for (const h of owning) {
    if (/unreleased/i.test(h)) {
      errors.push(
        `CHANGELOG heading "## ${h}" still says "unreleased" but ` +
          `package.json is already at ${version} — date it before release`,
      );
    } else if (!/\d{4}-\d{2}-\d{2}/.test(h)) {
      errors.push(
        `CHANGELOG heading "## ${h}" for the released version ${version} ` +
          `must carry an ISO date (## ${version} — YYYY-MM-DD)`,
      );
    }
  }
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function semverTokenPattern(value) {
  return new RegExp(`(^|[^0-9A-Za-z.+-])${escapeRegExp(value)}($|[^0-9A-Za-z.+-])`);
}

function jobBlock(name) {
  const match = new RegExp(
    `\\n  ${escapeRegExp(name)}:\\n([\\s\\S]*?)(?=\\n  [a-zA-Z0-9_-]+:\\n|\\n*$)`,
  ).exec(`\n${releaseWorkflow}`);
  if (!match) errors.push(`release workflow is missing ${name} job`);
  return match?.[1] ?? '';
}

function requireWorkflowMatch(label, regex) {
  if (!regex.test(releaseWorkflow)) errors.push(`release workflow ${label}`);
}

function requireWorkflowNotIncludes(label, needle) {
  if (releaseWorkflow.includes(needle)) errors.push(`release workflow ${label}`);
}

function requireJobIncludes(jobName, job, label, needle) {
  if (!job.includes(needle)) errors.push(`release workflow ${jobName} job ${label}`);
}

function requireJobNotIncludes(jobName, job, label, needle) {
  if (job.includes(needle)) errors.push(`release workflow ${jobName} job ${label}`);
}

function requireJobMatch(jobName, job, label, regex) {
  if (!regex.test(job)) errors.push(`release workflow ${jobName} job ${label}`);
}

requireWorkflowMatch(
  'must trigger only from pushed v* tags',
  /^on:\s*\n\s+push:\s*\n\s+tags:\s*\[\s*['"]v\*['"]\s*\]/m,
);
requireWorkflowNotIncludes('must not add a pull_request trigger', 'pull_request:');
requireWorkflowNotIncludes('must not add a manual workflow_dispatch trigger', 'workflow_dispatch:');
requireWorkflowNotIncludes('must not add branch push triggers', 'branches:');
requireWorkflowMatch(
  'must default to read-only contents permissions',
  /\npermissions:\s*\n\s+contents:\s*read\b/,
);

const validateJob = jobBlock('validate');
requireJobIncludes('validate', validateJob, 'must check out full history', 'fetch-depth: 0');
requireJobIncludes(
  'validate',
  validateJob,
  'must verify the tag commit is reachable from origin/main',
  'git merge-base --is-ancestor "$GITHUB_SHA" refs/remotes/origin/main',
);
requireJobIncludes(
  'validate',
  validateJob,
  'must run npm run check, which includes check:unit',
  '- run: npm run check',
);
if (pkg.scripts?.check !== 'node scripts/run-checks.mjs' || !pkg.scripts?.['check:unit']) {
  errors.push(
    'package.json check must be scripts/run-checks.mjs with a check:unit script, because release validate relies on it running the unit suite',
  );
}
requireJobNotIncludes(
  'validate',
  validateJob,
  'must not duplicate npm test outside npm run check',
  '- run: npm test',
);
requireJobIncludes(
  'validate',
  validateJob,
  'must derive the package version from the v-prefixed tag',
  'tag="${GITHUB_REF_NAME#v}"',
);
requireJobIncludes(
  'validate',
  validateJob,
  'must compare the tag to package.json version',
  `require('./package.json').version`,
);

const e2eJob = jobBlock('e2e');
requireJobIncludes('e2e', e2eJob, 'must wait for validate', 'needs: validate');
requireJobIncludes(
  'e2e',
  e2eJob,
  'must reuse the shared e2e workflow',
  'uses: ./.github/workflows/e2e.yml',
);
requireJobMatch('e2e', e2eJob, 'must enable cross-engine coverage', /cross_engine:\s*true/);

const examplesJob = jobBlock('examples');
requireJobIncludes('examples', examplesJob, 'must wait for validate', 'needs: validate');
requireJobIncludes(
  'examples',
  examplesJob,
  'must reuse the shared examples workflow',
  'uses: ./.github/workflows/examples.yml',
);
requireJobMatch(
  'examples',
  examplesJob,
  'must enable cross-browser packed-example smoke',
  /cross_browser:\s*true/,
);
requireJobMatch(
  'examples',
  examplesJob,
  'must enable desktop and mobile packed-example visual smoke',
  /visual_smoke:\s*true/,
);

const preflightJob = jobBlock('publish-preflight');
requireJobIncludes(
  'publish-preflight',
  preflightJob,
  'must wait for validate, e2e, and examples',
  'needs: [validate, e2e, examples]',
);
requireJobIncludes(
  'publish-preflight',
  preflightJob,
  'must install without lifecycle scripts',
  'npm ci --ignore-scripts',
);
requireJobIncludes(
  'publish-preflight',
  preflightJob,
  'must dry-run the exact package without lifecycle scripts',
  'node "${RUNNER_TEMP}/bronto-publisher/publisher-cli.cjs" pack --dry-run --ignore-scripts --json',
);
requireJobIncludes(
  'publish-preflight',
  preflightJob,
  'must record the package size report',
  'npm run size:report',
);

const publishJob = jobBlock('publish-npm');
requireJobIncludes(
  'publish-npm',
  publishJob,
  'must wait for publish-preflight',
  'needs: publish-preflight',
);
requireJobIncludes(
  'publish-npm',
  publishJob,
  'must use the protected npm-publish environment',
  'environment: npm-publish',
);
requireJobIncludes(
  'publish-npm',
  publishJob,
  'must keep npm provenance id-token permission',
  'id-token: write',
);
requireJobIncludes(
  'publish-npm',
  publishJob,
  'must publish with scripts disabled and an explicit dist-tag',
  'node "${RUNNER_TEMP}/bronto-publisher/publisher-cli.cjs" publish --ignore-scripts --tag "$dist_tag"',
);
requireJobIncludes(
  'publish-npm',
  publishJob,
  'must derive the npm version from the v-prefixed tag',
  'version="${GITHUB_REF_NAME#v}"',
);
// Dist-tag routing lives in scripts/release-dist-tag.mjs, fed the registry's
// current `latest`, so an older stable never takes `latest` (backports and
// re-runs go to maint-<major>.<minor>).
requireJobIncludes(
  'publish-npm',
  publishJob,
  'must read the registry latest before routing the dist-tag',
  'node "${RUNNER_TEMP}/bronto-publisher/source/bin/npm-cli.js" view @ponchia/ui dist-tags.latest',
);
requireJobIncludes(
  'publish-npm',
  publishJob,
  'must route the dist-tag through scripts/release-dist-tag.mjs',
  'node scripts/release-dist-tag.mjs "$version" "$current_latest"',
);
requireJobIncludes(
  'publish-npm',
  publishJob,
  'must expose the routed dist-tag to release-notes',
  'dist_tag: ${{ steps.dist-tag.outputs.dist_tag }}',
);
for (const [label, release, latest, expected] of [
  ['must route prereleases to the next dist-tag', '0.4.0-rc.1', '0.3.0', 'next'],
  ['must route a newer stable to the latest dist-tag', '0.4.0', '0.3.0', 'latest'],
  ['must route an older stable to its maintenance dist-tag', '0.2.9', '0.3.0', 'maint-0.2'],
]) {
  let actual;
  try {
    actual = distTagFor(release, latest);
  } catch (error) {
    actual = error.message;
  }
  if (actual !== expected) errors.push(`release dist-tag router ${label} (got ${actual})`);
}
// Trusted publishing (OIDC) replaced the long-lived NPM_TOKEN. Two things
// have to stay true for it to work, and both fail *at publish time* — the
// most expensive moment to find out — so they are gated here instead.
const lockedInstall = 'node scripts/source-publisher.mjs prepare "${RUNNER_TEMP}/bronto-publisher"';
requireJobIncludes(
  'publish-npm',
  publishJob,
  'must install only the integrity-locked release CLI with lifecycle scripts disabled',
  lockedInstall,
);
requireJobIncludes(
  'validate',
  validateJob,
  'must prove the locked release CLI installs before protected approval',
  lockedInstall,
);
requireJobIncludes(
  'validate',
  validateJob,
  'must prove package assembly with the same locked CLI that publishes',
  'node "${RUNNER_TEMP}/bronto-publisher/publisher-cli.cjs" pack --dry-run --ignore-scripts --json',
);
requireJobIncludes(
  'publish-preflight',
  preflightJob,
  'must install the same locked CLI used to produce the reviewed pack manifest',
  lockedInstall,
);
requireJobIncludes(
  'publish-npm',
  publishJob,
  'must disable automatic package manager caches in the OIDC job',
  'package-manager-cache: false',
);
requireJobIncludes(
  'publish-npm',
  publishJob,
  'must not retain the checkout credential',
  'persist-credentials: false',
);
requireJobNotIncludes(
  'publish-npm',
  publishJob,
  'must not install a floating global npm CLI',
  'npm install -g',
);

// Audit the complete installed publishing bundle before approval and again
// immediately before publication. An unavailable audit must block both jobs.
for (const [name, body] of [
  ['publish-preflight', preflightJob],
  ['publish-npm', publishJob],
]) {
  requireJobIncludes(
    name,
    body,
    'must audit actual installed publishing tooling without advisory waivers',
    'node scripts/source-publisher.mjs audit "${RUNNER_TEMP}/bronto-publisher" "${RUNNER_TEMP}/publishing-tooling-audit.json"',
  );
}

function versionAtLeast(value, floor) {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(value);
  if (!match) return false;
  const parts = match.slice(1).map(Number);
  for (let i = 0; i < floor.length; i++) {
    if (parts[i] !== floor[i]) return parts[i] > floor[i];
  }
  return true;
}

const cliVersion = publisherSource.version;
if (releaseTooling.private !== true || !versionAtLeast(cliVersion, [11, 5, 1])) {
  errors.push('release tooling must stay private with reviewed npm source >=11.5.1');
}
if (
  releaseToolingLock.lockfileVersion !== 3 ||
  JSON.stringify(releaseToolingLock.packages?.['']?.dependencies) !==
    JSON.stringify(releaseTooling.dependencies) ||
  !/^[a-f0-9]{40}$/.test(publisherSource.commit) ||
  publisherSource.url !== `https://codeload.github.com/npm/cli/tar.gz/${publisherSource.commit}` ||
  !/^sha512-[A-Za-z0-9+/]{86}==$/.test(publisherSource.integrity ?? '') ||
  !publisherSource.files?.['lib/utils/oidc.js'] ||
  !publisherSource.files?.['lib/commands/publish.js']
) {
  errors.push(
    'source publisher must retain the complete dependency lock and reviewed upstream source identity',
  );
}

// A reintroduced token would add a long-lived fallback credential, so the
// credential-free property is asserted rather than assumed. The 0.10.0
// release failed here: the stored token had expired and npm reported it
// as an E404 on an existing package.
requireJobNotIncludes(
  'publish-npm',
  publishJob,
  'must not reintroduce a stored npm credential (NODE_AUTH_TOKEN)',
  'NODE_AUTH_TOKEN',
);
requireJobNotIncludes(
  'publish-npm',
  publishJob,
  'must not reintroduce a stored npm credential (secrets.NPM_TOKEN)',
  'secrets.NPM_TOKEN',
);

const releaseNotesJob = jobBlock('release-notes');
requireJobIncludes(
  'release-notes',
  releaseNotesJob,
  'must mark the GitHub Release Latest only when npm latest moved',
  "make_latest: ${{ needs.publish-npm.outputs.dist_tag == 'latest' }}",
);
requireJobIncludes(
  'release-notes',
  releaseNotesJob,
  'must wait for successful npm publish',
  'needs: publish-npm',
);
requireJobIncludes(
  'release-notes',
  releaseNotesJob,
  'must use the curated CHANGELOG section',
  'node scripts/changelog-section.mjs "$REF_NAME"',
);
requireJobIncludes(
  'release-notes',
  releaseNotesJob,
  'must publish GitHub Release notes',
  'softprops/action-gh-release',
);
requireJobIncludes(
  'release-notes',
  releaseNotesJob,
  'must flag hyphenated SemVer tags as prereleases',
  "prerelease: ${{ contains(github.ref_name, '-') }}",
);

// The dist-tag job has OIDC but never publishes and checks out no package code.
const syncJob = jobBlock('sync-dist-tags');
for (const [label, needle] of [
  ['must follow the accepted publication', 'needs: publish-npm'],
  ['must use the protected npm-publish environment', 'environment: npm-publish'],
  ['must exchange OIDC only for the policy', 'id-token: write'],
  [
    'must check out only publisher tooling and the policy script',
    'sparse-checkout-cone-mode: false',
  ],
  [
    'must audit the publisher it runs',
    'node scripts/source-publisher.mjs audit "${RUNNER_TEMP}/bronto-publisher"',
  ],
  [
    'must apply the dist-tag policy with the audited publisher',
    'node scripts/sync-dist-tags.mjs --package @ponchia/ui --version "${GITHUB_REF_NAME#v}"',
  ],
]) {
  requireJobIncludes('sync-dist-tags', syncJob, label, needle);
}
for (const needle of [
  'npm-cli.js" publish',
  'publisher-cli.cjs" publish',
  'npm ci',
  'npm install',
  'continue-on-error',
  'contents: write',
  'secrets.',
]) {
  requireJobNotIncludes('sync-dist-tags', syncJob, `must not run ${needle}`, needle);
}
if (
  syncJob.indexOf('source-publisher.mjs audit') > syncJob.indexOf('sync-dist-tags.mjs --package')
) {
  errors.push('sync-dist-tags must audit the publisher before OIDC');
}

reportAndExit(errors, {
  label: 'release-hygiene',
  ok: prerelease
    ? `release hygiene: prerelease v${version} maps to the "${target}" CHANGELOG section and release workflow gates are intact`
    : `release hygiene: v${version} maps to a dated CHANGELOG section and release workflow gates are intact`,
});

requireJobIncludes(
  'publish-npm',
  publishJob,
  'must qualify archive compatibility before publication',
  'source-publisher.mjs compatibility',
);
