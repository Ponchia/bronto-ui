import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { audienceConfig } from '../site/audience-config.js';
import { createAudienceMeasurement } from '../site/audience-client.js';

function fixture(overrides = {}) {
  const values = new Map();
  const requests = [];
  const handlers = new Map();
  const location = {
    origin: 'https://example.test',
    hostname: 'example.test',
    pathname: '/public/',
    search: '?email=private@example.test',
    hash: '#journal-private',
  };
  const environment = {
    location,
    navigator: {},
    document: { referrer: 'https://www.google.com/search?q=private-medical-query' },
    localStorage: {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
      removeItem: (key) => values.delete(key),
    },
    addEventListener: (name, fn) => handlers.set(name, fn),
    removeEventListener: (name) => handlers.delete(name),
    fetch: (url, options) => {
      requests.push({ url, options });
      return new Promise(() => {});
    },
    ...overrides,
  };
  const config = {
    enabled: true,
    site: 'test-site',
    origins: ['https://example.test'],
    paths: ['/public/', '/second/'],
    referrers: ['www.google.com'],
  };
  const client = createAudienceMeasurement(config, environment);
  return { client, config, environment, requests, values, handlers };
}

test('payload contains only the approved path and referrer host', () => {
  const f = fixture();
  assert.equal(f.client.pageview('/public/'), true);
  assert.equal(f.requests.length, 1);
  const { url, options } = f.requests[0];
  assert.equal(url, 'https://audience.brontolotto.observer/collect');
  assert.deepEqual(
    [...options.body],
    [
      ['site', 'test-site'],
      ['path', '/public/'],
      ['referrer', 'www.google.com'],
    ],
  );
  assert.equal(options.credentials, 'omit');
  assert.equal(options.referrerPolicy, 'no-referrer');
  assert.equal(options.cache, 'no-store');
  assert.equal(options.keepalive, true);
  assert.equal(f.values.size, 0);
});

test('one committed page counts once; a later return counts a new view', () => {
  const f = fixture();
  f.client.pageview('/public/');
  f.client.pageview('/public/');
  f.environment.location.pathname = '/second/';
  f.client.pageview('/second/');
  f.environment.location.pathname = '/public/';
  f.client.pageview('/public/');
  assert.equal(f.requests.length, 3);
});

test('private paths and caller/current URL mismatches send nothing', () => {
  const f = fixture();
  f.client.pageview('/journal/private-entry');
  f.client.pageview('/second/');
  f.client.pageview('/public/?private=1');
  f.client.pageview('/public/#private');
  assert.equal(f.requests.length, 0);
});

for (const [label, overrides] of [
  ['DNT', { navigator: { doNotTrack: '1' } }],
  ['window DNT', { doNotTrack: '1' }],
  ['GPC', { navigator: { globalPrivacyControl: true } }],
  [
    'unavailable storage',
    {
      localStorage: {
        getItem() {
          throw new Error('blocked');
        },
      },
    },
  ],
  [
    'preview origin',
    { location: { origin: 'https://preview.example.test', pathname: '/public/' } },
  ],
])
  test(`${label} prevents collection`, () => {
    const f = fixture(overrides);
    assert.equal(f.client.pageview('/public/'), false);
    assert.equal(f.requests.length, 0);
  });

test('disabled release and explicit inspection mode send nothing', () => {
  const f = fixture();
  for (const patch of [{ enabled: false }, { suppressed: () => true }]) {
    const client = createAudienceMeasurement({ ...f.config, ...patch }, f.environment);
    assert.equal(client.pageview('/public/'), false);
  }
  assert.equal(f.requests.length, 0);
});

test('unknown referrer URLs are omitted completely', () => {
  const f = fixture({ document: { referrer: 'https://private.example.test/path?secret=1' } });
  f.client.pageview('/public/');
  assert.deepEqual(
    [...f.requests[0].options.body],
    [
      ['site', 'test-site'],
      ['path', '/public/'],
    ],
  );
});

test('opt-out persists one preference and cancels pending requests', () => {
  const f = fixture();
  f.client.pageview('/public/');
  f.client.setDisabled(true);
  assert.equal(f.requests[0].options.signal.aborted, true);
  assert.deepEqual([...f.values], [['audience:test-site:disabled', '1']]);
  f.environment.location.pathname = '/second/';
  assert.equal(f.client.pageview('/second/'), false);
  f.client.setDisabled(false);
  assert.equal(f.values.size, 0);
  assert.equal(f.requests.length, 1, 'enabling never backfills earlier views');
});

test('cross-tab opt-out and clearing storage cancel pending requests', () => {
  const f = fixture();
  f.client.pageview('/public/');
  f.values.set('audience:test-site:disabled', '1');
  f.handlers.get('storage')({ key: 'audience:test-site:disabled' });
  assert.equal(f.requests[0].options.signal.aborted, true);
});

test('failed opt-out writes cancel requests and remain off for this document', () => {
  const f = fixture();
  f.client.pageview('/public/');
  f.environment.localStorage.setItem = () => {
    throw new Error('quota');
  };
  f.client.setDisabled(true);
  assert.equal(f.client.state(), 'storage');
  assert.equal(f.requests[0].options.signal.aborted, true);
  f.environment.location.pathname = '/second/';
  assert.equal(f.client.pageview('/second/'), false);
});

test('failed requests are omitted without a retry and destroy cancels pending work', async () => {
  let calls = 0;
  const f = fixture({
    fetch() {
      calls++;
      return Promise.reject(new Error('offline'));
    },
  });
  f.client.pageview('/public/');
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(calls, 1);
  f.client.destroy();
  assert.equal(f.client.state(), 'inactive');
  assert.equal(f.handlers.size, 0);
});

test('shipped client preserves reviewed bytes and only counts eligible project pages', () => {
  const bytes = readFileSync(new URL('../site/audience-client.js', import.meta.url));
  assert.equal(
    createHash('sha256').update(bytes).digest('hex'),
    'c619357d0aca700c77f21797b3df8986666992e94f99e8f5682a776ca5eec891',
  );
  assert.equal(audienceConfig.enabled, true);
  assert.equal(audienceConfig.site, 'bronto-ui');
  assert.deepEqual(audienceConfig.origins, ['https://docs.zeno.observer']);
  assert.equal(audienceConfig.paths.length, 76);
  assert(Array.isArray(audienceConfig.referrers));
  assert(
    audienceConfig.referrers.every((host) => typeof host === 'string' && !/[/:?#]/.test(host)),
  );
  assert.equal(new Set(audienceConfig.referrers).size, audienceConfig.referrers.length);
  assert(
    audienceConfig.paths.every(
      (path) => path.startsWith('/bronto-ui/') && !path.includes('?') && !path.includes('#'),
    ),
  );
  assert(!audienceConfig.paths.includes('/bronto-ui/privacy/'));
  const f = fixture({
    location: {
      origin: 'https://docs.zeno.observer',
      hostname: 'docs.zeno.observer',
      pathname: '/bronto-ui/',
    },
  });
  const client = createAudienceMeasurement(audienceConfig, f.environment);
  assert.equal(client.pageview('/bronto-ui/'), true);
  assert.equal(f.requests[0].options.body.get('site'), 'bronto-ui');
  for (const path of ['/bronto-ui/privacy/', '/bronto-annotations/']) {
    f.environment.location.pathname = path;
    assert.equal(client.pageview(path), false);
  }
  client.setDisabled(true);
  f.environment.location.pathname = '/bronto-ui/docs/';
  assert.equal(client.pageview('/bronto-ui/docs/'), false);
  assert.equal(f.requests.length, 1);
  client.destroy();
});
