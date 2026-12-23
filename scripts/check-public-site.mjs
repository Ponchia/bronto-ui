import { audienceConfig } from '../site/audience-config.js';
/** Verify the *assembled* Pages artifact, not only files in the repo. */
import { mkdtemp, rm, readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join, dirname, extname, relative } from 'node:path';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { components } from '../site/components.mjs';
import { examples } from '../site/examples.mjs';

const repo = resolve(import.meta.dirname, '..');
const temp = await mkdtemp(join(tmpdir(), 'brontoui-pages-check-'));
const built = join(temp, 'public');
const checked = new Set();
const required = [
  'index.html',
  'examples/index.html',
  ...examples.map((example) => `examples/${example.key}/index.html`),
  ...examples.map((example) => `demo/${example.demo}`),
  'components/index.html',
  'docs/index.html',
  'docs/getting-started/vanilla.html',
  'docs/getting-started/first-component.html',
  'docs/getting-started/upgrade.html',
  'docs/reporting.html',
  'docs/reference.html',
  'lab/index.html',
  'demo/index.html',
  'demo/first-steps.html',
  'demo/index.js',
  'glyphs/glyphs.js',
  'annotations/index.js',
  'connectors/index.js',
  'behaviors/index.js',
  'site/site.js',
  'site/audience.js',
  'site/catalog.js',
  'site/site.css',
  ...examples.map((example) => `site/assets/${example.image}`),
  'site/assets/social.jpg',
  'docs/search-index.json',
  'robots.txt',
  'sitemap.xml',
  'privacy/index.html',
  'llms.txt',
];

async function checkModule(path) {
  if (checked.has(path)) return;
  checked.add(path);
  assert(existsSync(join(built, path)), `Unpublished JavaScript module: ${path}`);
  const src = await readFile(join(built, path), 'utf8');
  const pattern = /(?:\bfrom\s*|\bimport\s*)['"]([^'"]+)['"]/g;
  let match;
  while ((match = pattern.exec(src))) {
    if (!match[1].startsWith('.')) continue;
    let child = resolve(dirname(join(built, path)), match[1]);
    if (!extname(child)) child += '.js';
    const rel = relative(built, child).replaceAll('\\', '/');
    assert(!rel.startsWith('..'), `Unexpected module escaping published site: ${rel}`);
    await checkModule(rel);
  }
}
const anchorCache = new Map();
let verifiedFragments = 0;
async function checkFragment(target, hash, path, source) {
  if (!hash || !/\.html?$/.test(target)) return;
  let ids = anchorCache.get(target);
  if (!ids) {
    const parsed = new JSDOM(await readFile(target, 'utf8'));
    ids = new Set(
      [...parsed.window.document.querySelectorAll('[id], a[name]')].map(
        (element) => element.id || element.getAttribute('name'),
      ),
    );
    parsed.window.close();
    anchorCache.set(target, ids);
  }
  assert(ids.has(decodeURIComponent(hash)), `Broken section link in ${path}: ${source}`);
  verifiedFragments += 1;
}
async function checkLocalResource(path, source) {
  if (/^(?:https?:|data:|mailto:|tel:)/i.test(source)) return;
  assert(!/^(?:javascript:|vbscript:)/i.test(source), `Executable URL in ${path}: ${source}`);
  const [withoutHash, hash] = source.split('#');
  const target = withoutHash.split('?')[0];
  assert(
    !target.startsWith('/'),
    `Origin-absolute resource breaks Pages subpaths in ${path}: ${source}`,
  );
  let resolved = target
    ? resolve(dirname(join(built, path)), decodeURIComponent(target))
    : join(built, path);
  const suffix = relative(built, resolved).replaceAll('\\', '/');
  assert(!suffix.startsWith('..'), `Resource escapes Pages root in ${path}: ${source}`);
  assert(existsSync(resolved), `Broken HTML asset/link in ${path}: ${source}`);
  if ((await stat(resolved)).isDirectory()) resolved = join(resolved, 'index.html');
  assert(existsSync(resolved), `Missing index for ${path}: ${source}`);
  await checkFragment(resolved, hash, path, source);
}

async function checkStarterDemo(example) {
  const path = `demo/${example.demo}`;
  const page = new JSDOM(await readFile(join(built, path), 'utf8'));
  const doc = page.window.document;
  const styles = [...doc.querySelectorAll('head link[rel="stylesheet"]')];
  const scripts = [...doc.querySelectorAll('script[type="module"][src]')];
  assert(styles.length && scripts.length, `Starter demo needs CSS and a module: ${path}`);
  for (const style of styles) {
    assert(
      style.compareDocumentPosition(scripts[0]) & page.window.Node.DOCUMENT_POSITION_FOLLOWING,
      `Starter demo must load its CSS before JavaScript: ${path}`,
    );
  }
  for (const el of doc.querySelectorAll('[href],[src]')) {
    await checkLocalResource(path, el.getAttribute('href') || el.getAttribute('src'));
  }
  const assetPath = (source) =>
    relative(built, resolve(dirname(join(built, path)), source)).replaceAll('\\', '/');
  for (const script of scripts) {
    const module = assetPath(script.getAttribute('src'));
    const src = await readFile(join(built, module), 'utf8');
    assert(!src.includes('@ponchia/ui'), `Unresolved package import in starter demo: ${module}`);
    await checkModule(module);
  }
  for (const style of styles) {
    const cssPath = assetPath(style.getAttribute('href'));
    const css = await readFile(join(built, cssPath), 'utf8');
    assert(!css.includes('@ponchia/ui'), `Unresolved package CSS in ${cssPath}`);
    const imports = [...css.matchAll(/@import ['"]([^'"]+)['"]/g)];
    assert(imports.length, `Starter demo must load its public CSS exports: ${cssPath}`);
    for (const [, source] of imports) await checkLocalResource(cssPath, source);
  }
  page.window.close();
}

try {
  const build = spawnSync(process.execPath, ['scripts/build-public-site.mjs', built], {
    cwd: repo,
    encoding: 'utf8',
    timeout: 60000,
  });
  assert.equal(build.status, 0, `site:build failed: ${build.stderr || build.stdout}`);
  for (const file of required)
    assert(existsSync(join(built, file)), `Pages output is missing ${file}`);

  for (const module of [
    'demo/index.js',
    'demo/service.js',
    'demo/discussion.js',
    'site/site.js',
    'site/audience.js',
    'site/catalog.js',
  ])
    await checkModule(module);
  for (const example of examples.filter((entry) => entry.starter)) {
    await checkStarterDemo(example);
  }

  const pages = [
    'index.html',
    'examples/index.html',
    'components/index.html',
    'privacy/index.html',
    'docs/index.html',
    'lab/index.html',
    ...examples.map((example) => `examples/${example.key}/index.html`),
    'docs/getting-started/vanilla.html',
    'docs/getting-started/first-component.html',
    'docs/getting-started/upgrade.html',
    'docs/reporting.html',
  ];
  for (const path of pages) {
    const html = await readFile(join(built, path), 'utf8');
    assert(html.includes('<main id="main"'), `Missing main landmark in ${path}`);
    assert(html.includes('name="description"'), `Missing description in ${path}`);
    assert(html.includes('rel="canonical"'), `Missing canonical in ${path}`);
    assert(html.includes('site/audience.js'), `Missing inactive audience module in ${path}`);
    assert(html.includes('privacy/">Privacy</a>'), `Missing footer privacy link in ${path}`);
    assert.equal(
      (html.match(/static\.cloudflareinsights\.com\/beacon\.min\.js/g) || []).length,
      Number(!audienceConfig.enabled),
      `The current and replacement collectors must never run together: ${path}`,
    );
    if (!audienceConfig.enabled) {
      assert(
        html.includes("window.location.hostname === 'docs.zeno.observer'") &&
          html.includes("window.location.pathname.startsWith('/bronto-ui/')"),
        `Only the public Bronto UI GitHub Pages hostname/path may load the Cloudflare beacon: ${path}`,
      );
    }

    assert(
      !html.includes('{{root}}') && !html.includes('{{docsSidebar}}'),
      `Unrendered template in ${path}`,
    );
    const page = new JSDOM(html);
    for (const el of page.window.document.querySelectorAll('[href],[src]')) {
      await checkLocalResource(path, el.getAttribute('href') || el.getAttribute('src'));
    }
    page.window.close();
  }
  const catalog = await readFile(join(built, 'components/index.html'), 'utf8');
  assert(
    (catalog.match(/data-component-card/g) || []).length >= 12,
    'Component explorer unexpectedly small',
  );
  assert(catalog.includes('data-component-query'), 'Component search missing');
  // Each specimen must declare its own optional leaves. Loading a leaf for
  // another card must never make an incomplete copy/paste recipe pass.
  const coreCSS = await readFile(join(built, 'dist/bronto.css'), 'utf8');
  const packageExports = JSON.parse(await readFile(join(repo, 'package.json'), 'utf8')).exports;
  for (const component of components) {
    let bundledCSS = coreCSS;
    for (const leaf of component.styles || []) {
      assert(
        /^[a-z-]+$/.test(leaf) && packageExports['./css/' + leaf + '.css'],
        'Unknown optional CSS leaf in ' + component.name + ': ' + leaf,
      );
      const href = '../dist/css/' + leaf + '.css';
      assert(catalog.includes('href="' + href + '"'), 'Unloaded gallery CSS: ' + leaf);
      bundledCSS += await readFile(join(built, 'dist/css/' + leaf + '.css'), 'utf8');
    }
    const availableClasses = new Set(
      [...bundledCSS.matchAll(/\.(ui-[a-zA-Z0-9_-]+)/g)].map((match) => match[1]),
    );
    const snippet = new JSDOM(component.markup);
    for (const node of snippet.window.document.querySelectorAll('[class]')) {
      for (const cls of node.classList) {
        if (cls.startsWith('ui-')) {
          assert(
            availableClasses.has(cls),
            'Copyable component ' + component.name + ' references an undeclared CSS class ' + cls,
          );
        }
      }
    }
    snippet.window.close();
  }

  // Public copyable snippets need their own accessible navigation and table
  // names: the website cannot supply missing context after copy/paste.
  for (const component of components) {
    const snippet = new JSDOM(component.markup);
    for (const breadcrumb of snippet.window.document.querySelectorAll('.ui-breadcrumb')) {
      assert(
        breadcrumb.closest('nav[aria-label], nav[aria-labelledby]'),
        'Copyable component ' + component.name + ' has an unnamed breadcrumb navigation',
      );
    }
    for (const table of snippet.window.document.querySelectorAll('table')) {
      assert(
        table.querySelector('caption')?.textContent.trim() ||
          table.hasAttribute('aria-label') ||
          table.hasAttribute('aria-labelledby'),
        'Copyable component ' + component.name + ' contains an unnamed table',
      );
    }
    snippet.window.close();
  }

  for (const example of examples) {
    const path = `examples/${example.key}/index.html`;
    const html = new JSDOM(await readFile(join(built, path), 'utf8'));
    assert.ok(example.pageTitle?.trim(), path);
    assert.equal(html.window.document.title, `${example.pageTitle} — Bronto UI`, path);
    if (example.starter) {
      const { directory, entry } = example.starter;
      assert(
        example.source.includes(`${directory}/${entry}`),
        'Starter entry must be canonical example source: ' + example.key,
      );
      assert(existsSync(join(repo, directory, 'README.md')), 'Missing starter run instructions');
      assert(
        html.window.document.querySelector(
          `a[href="https://github.com/Ponchia/bronto-ui/blob/main/${directory}/README.md"]`,
        ),
        'Example must link to its starter run instructions: ' + example.key,
      );
    }
    const sourceLinks = [
      ...html.window.document.querySelectorAll(
        '.example-source li a[href^="https://github.com/Ponchia/bronto-ui/blob/main/"]',
      ),
    ];
    assert.deepEqual(
      sourceLinks.map((link) => link.href.split('/blob/main/')[1]),
      example.source,
      'Example ' + example.key + ' must link to every canonical source file',
    );
    for (const link of sourceLinks) {
      const rel = link.href.split('/blob/main/')[1];
      assert(
        !rel.startsWith('/') && !rel.includes('..') && existsSync(join(repo, rel)),
        'Example ' + example.key + ' has missing/unsafe source file ' + rel,
      );
    }
    const preview = html.window.document.querySelector('.example-mobile-preview');
    assert(
      preview?.querySelector('img[alt]') && preview.getAttribute('href')?.includes('demo/'),
      'Mobile example ' +
        example.key +
        ' requires a real screenshot linked to its interactive demo',
    );
    html.window.close();
  }
  const docs = JSON.parse(await readFile(join(built, 'docs/search-index.json'), 'utf8'));
  assert(docs.length >= 60, `Missing reference docs: ${docs.length}`);
  assert(
    docs.every((d) => existsSync(join(built, d.url))),
    'Search results point to unavailable docs',
  );
  // Verify the complete generated documentation link graph, not just the
  // homepage and one guide. Regression coverage for root Markdown links,
  // directory index pages and linked data assets.
  let verifiedDocLinks = 0;
  for (const doc of docs) {
    const html = await readFile(join(built, doc.url), 'utf8');
    const parsed = new JSDOM(html);
    const active = parsed.window.document.querySelector('.docs-sidebar a[aria-current="page"]');
    assert(active, 'Current documentation page is not identified in sidebar: ' + doc.url);
    const activeGroup = active.closest('details.docs-nav-group');
    assert(activeGroup?.open, 'Current documentation category is collapsed: ' + doc.url);
    const headings = [
      ...parsed.window.document.querySelectorAll('.doc-prose :is(h1,h2,h3,h4,h5,h6)'),
    ];
    assert(
      headings.every((heading) => heading.id),
      'Documentation headings need shareable IDs: ' + doc.url,
    );
    assert.equal(
      new Set(headings.map((heading) => heading.id)).size,
      headings.length,
      'Duplicate heading IDs: ' + doc.url,
    );
    for (const link of parsed.window.document.querySelectorAll('[href],[src]')) {
      await checkLocalResource(doc.url, link.getAttribute('href') || link.getAttribute('src'));
      verifiedDocLinks += 1;
    }
    parsed.window.close();
  }
  for (const route of [
    'docs/adr/index.html',
    'docs/migrations/index.html',
    'shiki/nothing.json',
    'CONTRIBUTING.md',
  ]) {
    assert(existsSync(join(built, route)), 'Missing referenced artifact: ' + route);
  }
  assert(
    !existsSync(join(built, 'site/pages/home.html')),
    'Unrendered public-site templates must not be published',
  );
  assert(
    !existsSync(join(built, 'site/components.mjs')),
    'Authoring-only component metadata must not be published',
  );
  // A zero-JS first example must be served in the Pages artifact and use
  // only the default Bronto stylesheet, like an actual minimal consumer.
  const firstPage = new JSDOM(await readFile(join(built, 'demo/first-steps.html'), 'utf8'));
  assert(
    firstPage.window.document.querySelector('link[href="../dist/bronto.css"]'),
    'First example must load the shipped default CSS',
  );
  assert(
    firstPage.window.document.querySelector('main .ui-card .ui-badge--success'),
    'First example is missing its card and status',
  );
  assert(
    !firstPage.window.document.querySelector('script'),
    'First example must remain a no-JS HTML specimen',
  );
  for (const node of firstPage.window.document.querySelectorAll('[href],[src]'))
    await checkLocalResource(
      'demo/first-steps.html',
      node.getAttribute('href') || node.getAttribute('src'),
    );
  firstPage.window.close();
  const intro = new JSDOM(
    await readFile(join(built, 'docs/getting-started/first-component.html'), 'utf8'),
  );
  assert(
    intro.window.document.querySelector('.doc-prose pre code'),
    'First component walkthrough needs a copyable code sample',
  );
  intro.window.close();
  const privacyNotice = await readFile(join(built, 'privacy/index.html'), 'utf8');
  assert.equal(
    privacyNotice.includes('Intermediate observations are removed after daily aggregation'),
    audienceConfig.enabled,
  );
  assert.equal(
    privacyNotice.includes('currently uses Cloudflare Web Analytics'),
    !audienceConfig.enabled,
  );
  const sitemap = await readFile(join(built, 'sitemap.xml'), 'utf8');
  const measuredPaths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((match) => new URL(match[1]).pathname)
    .filter((path) => path !== '/bronto-ui/privacy/');
  assert.deepEqual(
    [...audienceConfig.paths].sort(),
    measuredPaths.sort(),
    'Measurement paths must match canonical public pages; privacy is excluded',
  );
  assert(
    sitemap.includes('docs/getting-started/vanilla.html'),
    'Static documentation missing from sitemap',
  );
  assert(sitemap.includes('examples/operations/'), 'Examples missing from sitemap');
  console.log(
    `✓ Public Pages: ${pages.length} critical HTML pages, ${checked.size} JS modules, ${docs.length} searchable docs, ${verifiedFragments} section links, component catalog and assets present`,
  );
} finally {
  await rm(temp, { recursive: true, force: true });
}
