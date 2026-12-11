'use strict';

// Runs only against the prepared, audited runtime, including its real tar v8.
const assert = require('node:assert/strict');
const { execFile } = require('node:child_process');
const { createHash } = require('node:crypto');
const { mkdir, mkdtemp, readFile, readdir, rm, writeFile } = require('node:fs/promises');
const { createRequire } = require('node:module');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');
const { promisify } = require('node:util');
const { gzipSync } = require('node:zlib');
const test = require('node:test');
const runtime = process.env.PULSE_PUBLISHER_TEST_RUNTIME;
assert.ok(runtime, 'An explicitly prepared publisher runtime is required');
const runtimeRequire = createRequire(join(resolve(runtime), 'package.json'));
const { createPublisherTar, admitArguments } = runtimeRequire('./archive-compat.cjs');
const tar = createPublisherTar(runtimeRequire('tar'));
const run = promisify(execFile);

async function directory(t) {
  const dir = await mkdtemp(join(tmpdir(), 'pulse-publisher-archive-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return dir;
}
function archive(entries) {
  const chunks = [];
  for (const { path, body = '', type = '0', target = '', size } of entries) {
    const data = Buffer.from(body);
    const header = Buffer.alloc(512);
    header.write(path, 0, 100);
    header.write('0000644\0', 100);
    header.write('0000000\0', 108);
    header.write('0000000\0', 116);
    header.write((size ?? data.length).toString(8).padStart(11, '0') + '\0', 124);
    header.write('00000000000\0', 136);
    header.fill(32, 148, 156);
    header.write(type, 156);
    header.write(target, 157, 100);
    header.write('ustar\0', 257);
    header.write('00', 263);
    header.write(
      header
        .reduce((sum, byte) => sum + byte, 0)
        .toString(8)
        .padStart(6, '0') + '\0 ',
      148,
    );
    chunks.push(header, data, Buffer.alloc((512 - (data.length % 512)) % 512));
  }
  return Buffer.concat([...chunks, Buffer.alloc(1024)]);
}
const manifest = { path: 'package/package.json', body: '{"name":"fixture","version":"1.0.0"}' };
const extractOptions = (cwd) => ({
  cwd,
  noChmod: true,
  noMtime: true,
  strip: 1,
  preserveOwner: false,
  filter: () => true,
  umask: 0o22,
  onwarn() {},
});
async function extract(input, cwd) {
  const stream = tar.x(extractOptions(cwd));
  await new Promise((resolve, reject) => {
    stream.once('end', resolve);
    stream.once('error', reject);
    stream.end(input);
  });
}

test('real pinned npm packs a package and dry-runs publishing that exact archive without scripts or credentials', async (t) => {
  const dir = await directory(t);
  const pkg = {
    name: '@ponchia/publisher-compat-fixture',
    version: '0.0.0-beta.0',
    files: ['index.js', 'cli.js'],
    bin: { fixture: 'cli.js' },
    scripts: {
      prepack: 'exit 99',
      prepare: 'exit 99',
      prepublishOnly: 'exit 99',
      publish: 'exit 99',
      postpublish: 'exit 99',
    },
  };
  await writeFile(join(dir, 'package.json'), JSON.stringify(pkg));
  await writeFile(join(dir, 'index.js'), 'module.exports = "synthetic";\n', { mode: 0o644 });
  await writeFile(join(dir, 'cli.js'), '#!/usr/bin/env node\nconsole.log("synthetic");\n', {
    mode: 0o644,
  });
  await writeFile(join(dir, 'user.npmrc'), '');
  await writeFile(join(dir, 'global.npmrc'), '');
  const options = {
    cwd: dir,
    encoding: 'utf8',
    timeout: 30000,
    maxBuffer: 1024 * 1024,
    env: {
      PATH: process.env.PATH,
      npm_config_userconfig: join(dir, 'user.npmrc'),
      npm_config_globalconfig: join(dir, 'global.npmrc'),
      npm_config_cache: join(dir, 'cache'),
      npm_config_offline: 'true',
      npm_config_update_notifier: 'false',
    },
  };
  const cli = join(resolve(runtime), 'publisher-cli.cjs');
  const version = await run(process.execPath, [cli, '--version'], options);
  assert.equal(version.stdout.trim(), '11.21.1');
  const pack = JSON.parse(
    (await run(process.execPath, [cli, 'pack', '--ignore-scripts', '--json'], options)).stdout,
  )[0];
  assert.equal(pack.name, pkg.name);
  assert.deepEqual(pack.files.map((file) => file.path).sort(), [
    'cli.js',
    'index.js',
    'package.json',
  ]);
  assert.equal(pack.files.find((file) => file.path === 'cli.js').mode & 0o111, 0o111);
  const bytes = await readFile(join(dir, pack.filename));
  assert.equal(pack.integrity, 'sha512-' + createHash('sha512').update(bytes).digest('base64'));
  const published = JSON.parse(
    (
      await run(
        process.execPath,
        [
          cli,
          'publish',
          './' + pack.filename,
          '--dry-run',
          '--ignore-scripts',
          '--json',
          '--access',
          'public',
          '--tag',
          'beta',
          '--registry',
          'https://registry.npmjs.org',
        ],
        options,
      )
    ).stdout,
  )[pkg.name];
  assert.equal(published.integrity, pack.integrity);
  assert.deepEqual(published.files, pack.files);
  assert.equal(published.entryCount, 3);
  const destination = join(dir, 'extracted');
  await mkdir(destination);
  await extract(bytes, destination);
  assert.equal(
    await readFile(join(destination, 'index.js'), 'utf8'),
    'module.exports = "synthetic";\n',
  );
});

test('synchronous listing is complete when npm returns from end(buffer)', () => {
  const names = [];
  tar
    .t({ onentry: (entry) => names.push(entry.path) })
    .end(gzipSync(archive([manifest, { path: 'package/file.js', body: 'ok' }])));
  assert.deepEqual(names, ['package/package.json', 'package/file.js']);
});
for (const [name, bytes] of Object.entries({
  traversal: archive([manifest, { path: 'package/../../escape', body: 'bad' }]),
  absolute: archive([manifest, { path: '/package/escape', body: 'bad' }]),
  backslash: archive([manifest, { path: 'package/..\\escape', body: 'bad' }]),
  symlink: archive([manifest, { path: 'package/link', type: '2', target: '/tmp/outside' }]),
  hardlink: archive([
    manifest,
    { path: 'package/link', type: '1', target: 'package/package.json' },
  ]),
  duplicate: archive([manifest, manifest]),
  wrongRoot: archive([{ ...manifest, path: 'other/package.json' }]),
  missingManifest: archive([{ path: 'package/file.js', body: 'ok' }]),
  oversizedFile: archive([manifest, { path: 'package/large', size: 33 * 1024 * 1024 }]),
  truncated: gzipSync(archive([manifest])).subarray(0, -5),
  malformed: Buffer.from('not a tar archive'),
  missingTerminator: archive([manifest]).subarray(0, -512),
})) {
  test(`malformed or unsafe ${name} archive fails before extraction writes`, async (t) => {
    const dir = await directory(t);
    assert.throws(() => tar.t({ onentry() {} }).end(bytes));
    await assert.rejects(extract(bytes, dir));
    assert.deepEqual(await readdir(dir), []);
  });
}

test('the entry point admits only reviewed operations and refuses alternate scripts, registries and remote specs', () => {
  for (const args of [
    ['--version'],
    ['pack', '--ignore-scripts'],
    [
      'publish',
      './package.tgz',
      '--ignore-scripts',
      '--tag',
      'beta',
      '--access',
      'public',
      '--registry',
      'https://registry.npmjs.org',
    ],
  ])
    assert.doesNotThrow(() => admitArguments(args));
  for (const args of [
    ['install'],
    ['exec', 'evil'],
    ['pack'],
    ['pack', '--ignore-scripts', 'remote-package'],
    ['pack', '--ignore-scripts', '--workspace', 'other'],
    ['pack', '--ignore-scripts', '--ignore-scripts=false'],
    ['publish', 'https://evil.invalid/package.tgz', '--ignore-scripts'],
    ['publish', './one.tgz', './two.tgz', '--ignore-scripts'],
    ['publish', './one.tgz', '--ignore-scripts', '--registry', 'https://evil.invalid'],
    ['publish', './one.tgz', '--ignore-scripts', '--tag', 'unreviewed-tag'],
  ])
    assert.throws(() => admitArguments(args));
  for (const tag of ['beta', 'next', 'latest', 'maint-1.2'])
    assert.doesNotThrow(() =>
      admitArguments([
        'publish',
        './package.tgz',
        '--ignore-scripts',
        '--access',
        'public',
        '--tag',
        tag,
        '--registry',
        'https://registry.npmjs.org',
      ]),
    );
  assert.throws(() => tar.t({ onentry() {}, strict: false }));
  assert.throws(() => tar.x({ ...extractOptions('/tmp'), preservePaths: true }));
  assert.throws(() => tar.x({ ...extractOptions('/tmp'), strip: 0 }));
  assert.deepEqual(Object.keys(tar).sort(), ['c', 't', 'x']);
});
