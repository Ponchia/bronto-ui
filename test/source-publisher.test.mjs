import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import {
  verifyDependencies,
  verifyCompatibility,
  verifySource,
  verifyReviewedPublisherDependencies,
} from '../scripts/source-publisher.mjs';

async function fixture(t) {
  const dir = await mkdtemp(join(tmpdir(), 'source-publisher-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const files = {
    'package.json': JSON.stringify({ name: 'npm', version: '11.21.1' }),
    'bin/npm-cli.js': '// reviewed source\n',
  };
  const policy = { version: '11.21.1', files: {} };
  for (const [path, contents] of Object.entries(files)) {
    await mkdir(join(dir, 'source', path, '..'), { recursive: true });
    await writeFile(join(dir, 'source', path), contents);
    policy.files[path] = createHash('sha256').update(contents).digest('hex');
  }
  return { dir, policy };
}

test('unmodified upstream source is completely inventoried', async (t) => {
  const f = await fixture(t);
  assert.equal((await verifySource(join(f.dir, 'source'), f.policy)).version, '11.21.1');
});
for (const mutation of ['tamper', 'extra', 'missing', 'symlink']) {
  test(`source verification refuses ${mutation}`, async (t) => {
    const f = await fixture(t);
    const path = join(f.dir, 'source/bin/npm-cli.js');
    if (mutation === 'tamper') await writeFile(path, '// changed\n');
    if (mutation === 'extra') await writeFile(join(f.dir, 'source/extra.js'), '// not reviewed\n');
    if (mutation === 'missing' || mutation === 'symlink') await rm(path);
    if (mutation === 'symlink') await symlink(join(f.dir, 'source/package.json'), path);
    await assert.rejects(verifySource(join(f.dir, 'source'), f.policy));
  });
}

async function graph(t) {
  const { dir } = await fixture(t);
  const manifest = { dependencies: { example: '1.0.0' } };
  const lock = {
    lockfileVersion: 3,
    packages: {
      '': manifest,
      'node_modules/example': {
        version: '1.0.0',
        resolved: 'https://registry.npmjs.org/example/-/example-1.0.0.tgz',
        integrity: 'sha512-' + Buffer.alloc(64).toString('base64'),
      },
    },
  };
  await mkdir(join(dir, 'node_modules/example'), { recursive: true });
  await writeFile(
    join(dir, 'node_modules/example/package.json'),
    JSON.stringify({ name: 'example', version: '1.0.0' }),
  );
  return { dir, manifest, lock };
}
test('separate dependency inventory retains every installed package', async (t) => {
  const f = await graph(t);
  assert.equal((await verifyDependencies(f.dir, f.manifest, f.lock)).size, 1);
});
for (const field of ['version', 'resolved', 'integrity', 'inBundle', 'dependencies']) {
  test(`dependency verification refuses changed ${field}`, async (t) => {
    const f = await graph(t);
    const entry = f.lock.packages['node_modules/example'];
    entry[field] = {
      version: '9.0.0',
      resolved: 'https://unreviewed.invalid/pkg.tgz',
      integrity: 'sha512-unpinned',
      inBundle: true,
      dependencies: { hidden: '1.0.0' },
    }[field];
    await assert.rejects(verifyDependencies(f.dir, f.manifest, f.lock));
  });
}
test('metadata cannot hide an installed vulnerable package', async (t) => {
  const f = await graph(t);
  delete f.lock.packages['node_modules/example'];
  await assert.rejects(verifyDependencies(f.dir, f.manifest, f.lock));
});
test('missing declared dependencies cannot pass', async (t) => {
  const f = await graph(t);
  f.lock.packages['node_modules/missing'] = { version: '1.0.0' };
  await assert.rejects(verifyDependencies(f.dir, f.manifest, f.lock));
});
test('a linked dependency cannot redirect the checked runtime', async (t) => {
  const f = await graph(t);
  await symlink(f.dir, join(f.dir, 'node_modules/linked'));
  await assert.rejects(verifyDependencies(f.dir, f.manifest, f.lock));
});
test('the reviewed policy retains original npm identity and patched dependency versions', async () => {
  const manifest = JSON.parse(await readFile('tooling/publisher/package.json'));
  const policy = JSON.parse(await readFile('tooling/publisher/source.json'));
  assert.equal(manifest.private, true);
  assert.equal(policy.version, '11.21.1');
  assert.match(policy.commit, /^[a-f0-9]{40}$/);
  assert.equal(policy.url, `https://codeload.github.com/npm/cli/tar.gz/${policy.commit}`);
  assert.deepEqual(manifest.overrides, {
    undici: '6.29.1',
    'ip-address': '10.7.4',
    glob: '14.0.9',
    minimatch: '11.0.12',
    tar: '8.1.7',
  });
  assert.deepEqual(manifest.overrides, policy.overrides);
  for (const path of ['bin/npm-cli.js', 'lib/commands/publish.js', 'lib/utils/oidc.js', 'LICENSE'])
    assert.ok(policy.files[path]);
});

test('the policy pins fixed direct and nested glob/minimatch/tar in the complete lock', async () => {
  const manifest = JSON.parse(await readFile('tooling/publisher/package.json'));
  const policy = JSON.parse(await readFile('tooling/publisher/source.json'));
  const lock = JSON.parse(await readFile('tooling/publisher/package-lock.json'));
  assert.deepEqual(policy.reviewedDirectReplacements, {
    glob: { sourceRange: '^13.0.6', version: '14.0.9', advisory: 'GHSA-3g3m-2fjr-6pw4' },
    minimatch: { sourceRange: '^10.2.5', version: '11.0.12', advisory: 'GHSA-g3hv-75wg-m249' },
    tar: { sourceRange: '^7.5.22', version: '8.1.7', advisory: 'GHSA-mhqm-9wj8-w7r4' },
  });
  assert.equal(manifest.dependencies.glob, '14.0.9');
  assert.equal(manifest.dependencies.minimatch, '11.0.12');
  assert.equal(manifest.dependencies.tar, '8.1.7');
  for (const [name, replacement] of Object.entries(policy.reviewedDirectReplacements)) {
    const installed = Object.entries(lock.packages).filter(
      ([path]) => path === `node_modules/${name}` || path.endsWith(`/node_modules/${name}`),
    );
    assert.ok(installed.length > 0, `Missing ${name} from the reviewed complete graph`);
    for (const [path, pkg] of installed)
      assert.equal(pkg.version, replacement.version, `Nested vulnerable ${path}`);
  }
});

test('source dependency upgrades require exact reviewed security replacements', async () => {
  const source = { dependencies: { glob: '^13.0.6', minimatch: '^10.2.5', other: '^1.0.0' } };
  const policy = {
    overrides: { undici: '6.29.1', glob: '14.0.9', minimatch: '11.0.12' },
    reviewedDirectReplacements: {
      glob: { sourceRange: '^13.0.6', version: '14.0.9', advisory: 'GHSA-3g3m-2fjr-6pw4' },
      minimatch: { sourceRange: '^10.2.5', version: '11.0.12', advisory: 'GHSA-g3hv-75wg-m249' },
    },
  };
  const manifest = {
    dependencies: { glob: '14.0.9', minimatch: '11.0.12', other: '^1.0.0' },
    overrides: { ...policy.overrides },
  };
  assert.doesNotThrow(() => verifyReviewedPublisherDependencies(source, manifest, policy));
  assert.throws(() =>
    verifyReviewedPublisherDependencies(
      source,
      { ...manifest, dependencies: { ...manifest.dependencies, other: '^2.0.0' } },
      policy,
    ),
  );
  assert.throws(() =>
    verifyReviewedPublisherDependencies(source, manifest, {
      ...policy,
      reviewedDirectReplacements: {
        ...policy.reviewedDirectReplacements,
        other: { sourceRange: '^1.0.0', version: '2.0.0', advisory: 'GHSA-aaaa-bbbb-cccc' },
      },
    }),
  );
  assert.throws(() =>
    verifyReviewedPublisherDependencies(source, manifest, {
      ...policy,
      reviewedDirectReplacements: {
        ...policy.reviewedDirectReplacements,
        bad: { sourceRange: '^1.0.0', version: '2.0.0', advisory: 'GHSA-aaaa-bbbb-cccc' },
      },
    }),
  );
  assert.throws(() =>
    verifyReviewedPublisherDependencies(source, manifest, {
      ...policy,
      overrides: { undici: '6.29.1', glob: '14.0.9' },
    }),
  );
  assert.throws(() =>
    verifyReviewedPublisherDependencies(source, manifest, {
      ...policy,
      reviewedDirectReplacements: {
        ...policy.reviewedDirectReplacements,
        minimatch: { sourceRange: '^10.2.4', version: '11.0.12', advisory: 'GHSA-g3hv-75wg-m249' },
      },
    }),
  );
  assert.throws(() =>
    verifyReviewedPublisherDependencies(source, manifest, {
      ...policy,
      reviewedDirectReplacements: {
        ...policy.reviewedDirectReplacements,
        minimatch: { sourceRange: '^10.2.5', version: '^11.0.12', advisory: 'GHSA-g3hv-75wg-m249' },
      },
    }),
  );
  assert.deepEqual(source.dependencies, { glob: '^13.0.6', minimatch: '^10.2.5', other: '^1.0.0' });
});

test('a reviewed removal is exact, absent from the lock and loaded by one source file', async (t) => {
  const { createAuditGraph, verifyRemovedDependencies } =
    await import('../scripts/source-publisher.mjs');
  const shipped = JSON.parse(await readFile('tooling/publisher/source.json'));
  const lock = JSON.parse(await readFile('tooling/publisher/package-lock.json'));
  assert.deepEqual(shipped.reviewedDirectRemovals, {
    'init-package-json': {
      sourceRange: '^8.2.5',
      advisory: 'GHSA-fc4x-77cm-c82f',
      requiredBy: 'lib/commands/init.js',
    },
  });
  for (const path of Object.keys(lock.packages))
    assert.doesNotMatch(path, /(^|\/)node_modules\/(init-package-json|promzard)$/);

  const removal = {
    sourceRange: '^1.0.0',
    advisory: 'GHSA-aaaa-bbbb-cccc',
    requiredBy: 'lib/init.js',
  };
  const source = { version: '1.0.0', dependencies: { gone: '^1.0.0', kept: '^1.0.0' } };
  const policy = {
    overrides: {},
    files: { 'lib/init.js': '', 'lib/pack.js': '', 'package.json': '' },
    reviewedDirectRemovals: { gone: removal },
  };
  const manifest = { dependencies: { kept: '^1.0.0' }, overrides: {} };
  assert.doesNotThrow(() => verifyReviewedPublisherDependencies(source, manifest, policy));
  const refused = [
    [source, { ...manifest, dependencies: source.dependencies }, policy],
    [source, manifest, { ...policy, reviewedDirectRemovals: {} }],
    [{ dependencies: { gone: '^1.1.0', kept: '^1.0.0' } }, manifest, policy],
    [source, manifest, { ...policy, reviewedDirectRemovals: { gone: removal, other: removal } }],
    [
      source,
      manifest,
      { ...policy, reviewedDirectRemovals: { gone: { ...removal, advisory: 'none' } } },
    ],
  ];
  for (const args of refused) assert.throws(() => verifyReviewedPublisherDependencies(...args));

  const graph = createAuditGraph(manifest, { packages: { '': {} } }, source, policy);
  assert.deepEqual(graph.lock.packages['node_modules/npm'].dependencies, { kept: '^1.0.0' });

  const directory = await mkdtemp(join(tmpdir(), 'publisher-removal-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  await mkdir(join(directory, 'lib'));
  await writeFile(join(directory, 'package.json'), JSON.stringify(source));
  await writeFile(join(directory, 'lib/init.js'), "require('gone')");
  await writeFile(join(directory, 'lib/pack.js'), "require('kept')");
  const kept = new Map([['node_modules/kept', { name: 'kept', version: '1.0.0' }]]);
  await verifyRemovedDependencies(directory, kept, policy);
  const nested = new Map([['node_modules/kept/node_modules/gone', { name: 'gone' }]]);
  await assert.rejects(verifyRemovedDependencies(directory, nested, policy), /is installed/);
  await writeFile(join(directory, 'lib/pack.js'), "require('gone')");
  await assert.rejects(verifyRemovedDependencies(directory, kept, policy), /Unreviewed use/);
});

test('audit graph includes unchanged CLI identity plus every dependency', async (t) => {
  const { createAuditGraph } = await import('../scripts/source-publisher.mjs');
  const f = await graph(t);
  const policy = {
    url: 'https://codeload.github.com/npm/cli/tar.gz/' + 'a'.repeat(40),
    integrity: 'sha512-review',
  };
  const source = { version: '11.21.1', dependencies: f.manifest.dependencies };
  const g = createAuditGraph(f.manifest, f.lock, source, policy);
  assert.deepEqual(
    g.lock.packages['node_modules/example'],
    f.lock.packages['node_modules/example'],
  );
  assert.deepEqual(g.lock.packages['node_modules/npm'].dependencies, source.dependencies);
  assert.equal(g.lock.packages['node_modules/npm'].version, source.version);
  assert.equal(g.manifest.dependencies.npm, policy.url);
  assert.equal(Object.keys(g.lock.packages).length, Object.keys(f.lock.packages).length + 1);
  assert.equal(f.lock.packages['node_modules/npm'], undefined);
});

for (const failure of [undefined, 'install', 'audit', 'compatibility', 'version', 'assembly']) {
  test(`source readiness ${failure ?? 'success'} retains evidence and never publishes`, async (t) => {
    const { qualifySourcePublisher } = await import('../scripts/source-publisher.mjs');
    const parent = await mkdtemp(join(tmpdir(), 'source-readiness-'));
    t.after(() => rm(parent, { recursive: true, force: true }));
    const calls = [];
    const prepare = async (prefix) => {
      calls.push('install');
      await mkdir(join(prefix, 'node_modules'), { recursive: true });
      await mkdir(join(prefix, 'source'), { recursive: true });
      if (failure === 'install') throw Error('Installation unavailable');
    };
    const audit = async (prefix, path) => {
      calls.push('audit');
      await writeFile(path, '{}');
      if (failure === 'audit') throw Error('High advisory');
      return { version: '11.21.1', packages: 147, counts: {} };
    };
    const exercise = async () => {
      assert.deepEqual(calls, ['install', 'audit']);
      calls.push('compatibility');
      if (failure === 'compatibility') throw Error('Archive incompatibility');
      return { tests: 15, pack: true, publishDryRun: true, published: false };
    };
    const execute = async (command, args) => {
      assert.ok(calls.includes('audit'), 'Candidate executed before audit');
      assert.equal(command, process.execPath);
      if (args.includes('--version')) {
        calls.push('version');
        return { stdout: failure === 'version' ? 'bad' : '11.21.1' };
      }
      calls.push('assembly');
      assert.deepEqual(args.slice(1), ['pack', '--dry-run', '--ignore-scripts', '--json']);
      if (failure === 'assembly') throw Error('Invalid package');
      const pkg = JSON.parse(await readFile('package.json'));
      return {
        stdout: JSON.stringify([
          { name: pkg.name, version: pkg.version, files: [{ path: 'package.json' }] },
        ]),
      };
    };
    const result = await qualifySourcePublisher(parent, { prepare, audit, exercise, run: execute });
    assert.equal(result.status, failure ? 'blocked' : 'publisher-qualified');
    assert.equal(result.published, false);
    assert.equal(result.oidcVerified, false);
    assert.equal(result.releaseGatesRequired, true);
    assert.equal(
      JSON.parse(await readFile(join(result.directory, 'readiness.json'))).status,
      result.status,
    );
    await assert.rejects(readFile(join(result.directory, 'runtime/source/package.json')));
    if (failure === 'audit') assert.deepEqual(calls, ['install', 'audit']);
    if (failure === 'install') assert.deepEqual(calls, ['install']);
  });
}

test('archive extraction rejects unsafe or incomplete source members', async (t) => {
  const { execFileSync } = await import('node:child_process');
  const directory = await mkdtemp(join(tmpdir(), 'publisher-extraction-test-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const code = `
import hashlib, io, json, pathlib, subprocess, sys, tarfile
root=pathlib.Path(sys.argv[1]); script=sys.argv[2]
commit='a'*40; body=b'reviewed source\\n'
policy={'commit':commit,'files':{'bin/npm-cli.js':hashlib.sha256(body).hexdigest()}}
policy_path=root/'policy.json'; policy_path.write_text(json.dumps(policy))
for case in ['valid','tamper','symlink','duplicate','missing','wrong-root']:
    archive_path=root/(case+'.tgz')
    with tarfile.open(archive_path,'w:gz') as archive:
        if case != 'missing':
            payload=b'changed' if case=='tamper' else body
            name=('wrong' if case=='wrong-root' else 'cli-'+commit)+'/bin/npm-cli.js'
            member=tarfile.TarInfo(name); member.size=len(payload)
            if case=='symlink': member.type=tarfile.SYMTYPE; member.linkname='/tmp/outside'; member.size=0
            archive.addfile(member,io.BytesIO(payload) if member.isfile() else None)
            if case=='duplicate': archive.addfile(member,io.BytesIO(payload))
    result=subprocess.run([sys.executable,script,str(archive_path),str(policy_path),str(root/case)],capture_output=True)
    assert (result.returncode==0)==(case=='valid'),case
    if case=='valid': assert (root/case/'bin/npm-cli.js').read_bytes()==body
print('six archive cases passed')
`;
  const output = execFileSync(
    'python3',
    ['-B', '-c', code, directory, 'scripts/extract-publisher-source.py'],
    { encoding: 'utf8' },
  );
  assert.match(output, /six archive cases passed/);
});

test('publisher compatibility is separately pinned without changing upstream source inventory', async (t) => {
  const policy = JSON.parse(await readFile('tooling/publisher/source.json'));
  await verifyCompatibility('tooling/publisher', policy);
  assert.equal(policy.files['publisher-cli.cjs'], undefined);
  assert.equal(policy.files['archive-compat.cjs'], undefined);
  const dir = await mkdtemp(join(tmpdir(), 'publisher-compatibility-pin-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  for (const path of Object.keys(policy.compatibility.files))
    await writeFile(join(dir, path), await readFile(join('tooling/publisher', path)));
  await verifyCompatibility(dir, policy);
  await writeFile(join(dir, 'archive-compat.cjs'), '// changed');
  await assert.rejects(verifyCompatibility(dir, policy), /Unreviewed compatibility/);
});
