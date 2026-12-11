'use strict';

// A publisher-only bridge for the exact, separately audited npm/pacote source.
// This is not a tar 7 API replacement and is never loaded for npm install/exec.
const assert = require('node:assert/strict');
const { gunzipSync } = require('node:zlib');
const { Readable, Writable } = require('node:stream');
const { isAbsolute } = require('node:path');

const LIMITS = Object.freeze({
  compressed: 32 * 1024 * 1024,
  expanded: 128 * 1024 * 1024,
  entries: 10000,
  file: 32 * 1024 * 1024,
});
const ownKeys = (value, permitted) => {
  assert.ok(
    value && typeof value === 'object' && !Array.isArray(value),
    'Expected publisher options',
  );
  for (const key of Object.keys(value))
    assert.ok(permitted.includes(key), `Unsupported publisher tar option: ${key}`);
};
const safePath = (path, directory = false) => {
  assert.equal(typeof path, 'string', 'Expected package path');
  assert.ok(
    path.length > 0 && path.length <= 4096 && !/[\\:\x00-\x1f\x7f]/.test(path),
    'Unsafe package path',
  );
  const parts = (directory && path.endsWith('/') ? path.slice(0, -1) : path).split('/');
  assert.ok(
    parts.length <= 64 && parts.every((part) => part && part !== '.' && part !== '..'),
    'Unsafe package path',
  );
};

function createPublisherTar(tar) {
  function inspect(input, onEntry = () => {}) {
    assert.ok(input instanceof Uint8Array, 'Publisher archives must be buffered bytes');
    assert.ok(
      input.byteLength > 0 && input.byteLength <= LIMITS.compressed,
      'Publisher archive size exceeds bound',
    );
    // Bound the expanded buffer before parsing. No brotli/zstd or external codec.
    const bytes =
      input[0] === 0x1f && input[1] === 0x8b
        ? gunzipSync(input, { maxOutputLength: LIMITS.expanded })
        : input;
    assert.ok(
      bytes.byteLength <= LIMITS.expanded && bytes.byteLength % 512 === 0,
      'Invalid publisher tar length',
    );
    assert.ok(
      bytes.byteLength >= 1024 && bytes.subarray(-1024).every((byte) => byte === 0),
      'Missing publisher tar terminator',
    );
    const paths = new Set();
    let expanded = 0;
    let manifest = false;
    tar.listSync({
      input: bytes,
      strict: true,
      maxMetaEntrySize: 64 * 1024,
      onEntry(entry) {
        assert.ok(
          entry.type === 'File' || entry.type === 'Directory',
          'Publisher archives contain only files and directories',
        );
        safePath(entry.path, entry.type === 'Directory');
        assert.ok(entry.path.startsWith('package/'), 'Publisher archive has a different root');
        const path = entry.path.replace(/\/$/, '');
        assert.ok(!paths.has(path.toLowerCase()), 'Duplicate publisher archive path');
        paths.add(path.toLowerCase());
        assert.ok(paths.size <= LIMITS.entries, 'Publisher archive entry bound exceeded');
        assert.ok(
          Number.isSafeInteger(entry.size) && entry.size >= 0 && entry.size <= LIMITS.file,
          'Publisher file size exceeds bound',
        );
        expanded += entry.size;
        assert.ok(expanded <= LIMITS.expanded, 'Publisher expanded size exceeds bound');
        if (entry.path === 'package/package.json' && entry.type === 'File') manifest = true;
        onEntry(entry);
      },
    });
    assert.ok(manifest, 'Publisher archive has no package manifest');
    return bytes;
  }
  function c(options, files) {
    ownKeys(options, ['cwd', 'prefix', 'portable', 'gzip', 'filter', 'mtime']);
    assert.ok(
      isAbsolute(options.cwd) && options.prefix === 'package/' && options.portable === true,
      'Unsupported publisher creation mode',
    );
    assert.ok(
      options.gzip && options.gzip.level === 9 && Object.keys(options.gzip).length === 1,
      'Unsupported publisher compression',
    );
    assert.ok(
      options.mtime instanceof Date && typeof options.filter === 'function',
      'Unsupported publisher creation callbacks',
    );
    assert.ok(
      Array.isArray(files) && files.length <= LIMITS.entries,
      'Publisher entry bound exceeded',
    );
    files.forEach((path) => safePath(path));
    let expanded = 0;
    const stream = Readable.fromWeb(
      tar.create(
        {
          ...options,
          strict: true,
          follow: false,
          preservePaths: false,
          noDirRecurse: true,
          filter(path, stat) {
            assert.ok(
              stat.isFile() || stat.isDirectory(),
              'Publisher input links and special files are refused',
            );
            assert.ok(stat.size <= LIMITS.file, 'Publisher file size exceeds bound');
            expanded += stat.size;
            assert.ok(expanded <= LIMITS.expanded, 'Publisher expanded size exceeds bound');
            return options.filter(path, stat);
          },
        },
        files,
      ),
    );
    return Readable.from(
      (async function* () {
        let bytes = 0;
        for await (const chunk of stream) {
          bytes += chunk.length;
          assert.ok(bytes <= LIMITS.compressed, 'Publisher archive size exceeds bound');
          yield chunk;
        }
      })(),
    );
  }
  function t(options) {
    ownKeys(options, ['onentry']);
    assert.equal(typeof options.onentry, 'function', 'Expected synchronous publisher listing');
    return {
      end(input) {
        inspect(input, options.onentry);
      },
    };
  }
  function x(options) {
    ownKeys(options, [
      'cwd',
      'noChmod',
      'noMtime',
      'filter',
      'strip',
      'onwarn',
      'umask',
      'preserveOwner',
    ]);
    assert.ok(
      isAbsolute(options.cwd) &&
        options.strip === 1 &&
        options.noChmod === true &&
        options.noMtime === true &&
        options.preserveOwner === false,
      'Unsupported publisher extraction mode',
    );
    assert.equal(typeof options.filter, 'function', 'Expected publisher extraction filter');
    let chunks = [];
    let length = 0;
    return new Writable({
      write(chunk, encoding, callback) {
        length += chunk.length;
        if (length > LIMITS.compressed)
          return callback(new Error('Publisher archive size exceeds bound'));
        chunks.push(Buffer.from(chunk));
        callback();
      },
      final(callback) {
        try {
          const bytes = inspect(Buffer.concat(chunks));
          chunks = [];
          // Validate the entire bounded archive before any filesystem write.
          tar.extractSync({
            input: bytes,
            cwd: options.cwd,
            strip: 1,
            strict: true,
            filter: options.filter,
            noMtime: true,
            chmod: false,
            preserveOwner: false,
            preservePaths: false,
            umask: options.umask,
            maxDepth: 64,
            maxMetaEntrySize: 64 * 1024,
          });
          callback();
          // The pinned pacote consumer waits for Minipass's end, not finish.
          queueMicrotask(() => this.emit('end'));
        } catch (error) {
          chunks = [];
          callback(error);
        }
      },
      destroy(error, callback) {
        chunks = [];
        callback(error);
      },
    });
  }
  // Refuse unreviewed archive APIs rather than silently exposing incompatible v8 calls.
  return Object.freeze({ c, t, x });
}

function admitLocalArchive(command, archive, arg) {
  assert.ok(
    command === 'publish' &&
      !archive &&
      !arg.startsWith('-') &&
      !arg.includes(':') &&
      arg.endsWith('.tgz'),
    'Publisher accepts only one local package archive',
  );
}

function admitArguments(args) {
  if (args.length === 1 && args[0] === '--version') return;
  const [command, ...rest] = args;
  assert.ok(
    command === 'pack' || command === 'publish',
    'Publisher supports only --version, pack and publish',
  );
  assert.ok(rest.includes('--ignore-scripts'), 'Publisher requires --ignore-scripts');
  const booleans =
    command === 'pack'
      ? ['--ignore-scripts', '--dry-run', '--json']
      : ['--ignore-scripts', '--dry-run', '--json', '--provenance', '--provenance=false'];
  const values = command === 'pack' ? ['--pack-destination'] : ['--access', '--tag', '--registry'];
  const seen = new Set();
  let archive;
  const selected = {};
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i];
    if (booleans.includes(arg)) {
      assert.ok(!seen.has(arg), 'Duplicate publisher option');
      seen.add(arg);
    } else if (values.includes(arg)) {
      assert.ok(!seen.has(arg), 'Duplicate publisher option');
      seen.add(arg);
      const value = rest[++i];
      assert.ok(value && !value.startsWith('-'), 'Missing publisher option value');
      selected[arg] = value;
    } else {
      admitLocalArchive(command, archive, arg);
      archive = arg;
    }
  }
  if (command === 'publish') {
    assert.ok(archive, 'Publisher requires a local .tgz archive');
    assert.equal(selected['--registry'], 'https://registry.npmjs.org');
    assert.equal(selected['--access'], 'public');
    assert.match(selected['--tag'] ?? '', /^(?:beta|next|latest|maint-[0-9]+\.[0-9]+)$/);
  }
}

module.exports = { createPublisherTar, admitArguments, LIMITS };
