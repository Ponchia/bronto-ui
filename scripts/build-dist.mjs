/**
 * Flatten the runtime @import graph into one prebuilt single-file bundle
 * so consumers don't pay an @import waterfall at load time.
 *
 *   dist/bronto.css  ← css/core.css  (the single bundle)
 *
 * Each leaf's contents are concatenated in @import order and wrapped in
 * a single `@layer bronto { … }`, reproducing the cascade-layer
 * behaviour the entrypoints get from `@import … layer(bronto)`.
 *
 * Minification retains the conservative, proven whitespace pass and uses
 * PostCSS only to remove unnecessary whitespace after parsed declaration
 * colons. Public custom-property values and CSS animation longhands must
 * retain their exact serialized meaning: aggressive shorthand/color
 * optimizers can change both (see the 0.18.2 browser regression).
 *
 * `buildBundles()` is pure (returns name → content) so check-dist can
 * diff it against the committed files without writing. Run directly to
 * (re)write dist/.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import postcss from 'postcss';
import { cssImports, stripCssComments } from './lib/patterns.mjs';
import { log } from './lib/stdio.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cssDir = resolve(root, 'css');

/** Ordered list of leaf css files an entrypoint pulls in (recursing
 *  through nested entrypoints like core.css). */
function leaves(entry, acc = []) {
  const src = stripCssComments(readFileSync(resolve(cssDir, entry), 'utf8'));
  for (const href of cssImports(src)) {
    const dep = href.replace(/^\.\//, '');
    if (/(?:^|\/)(core|index)\.css$/.test(dep)) leaves(dep, acc);
    // Dedupe: a leaf reachable from two entrypoints must be emitted
    // once, or the published bundle ships its rules (and the layered
    // per-leaf file) twice.
    else if (!acc.includes(dep)) acc.push(dep);
  }
  return acc;
}

function minify(css) {
  const compact = stripCssComments(css)
    .replace(/\s+/g, ' ') // Keep combinator and value spacing.
    .replace(/\s*([{};,])\s*/g, '$1') // Structural tokens only.
    .replace(/;}/g, '}')
    .trim();
  // Parse declaration boundaries instead of regex-rewriting ':' in selectors,
  // @supports, strings, function arguments or custom-property payloads.
  const root = postcss.parse(compact, { from: 'bronto.css' });
  root.walkDecls((decl) => {
    decl.raws.between = ':';
  });
  return root.toString();
}

/** Depth fix: source leaves live at `css/` and reference assets as
 *  `../fonts/*` (→ package root). A generated file under `dist/css/` sits one
 *  level deeper, so the relative asset path must gain one `../` or it 404s
 *  (`dist/css/../fonts` = `dist/fonts`, which is not shipped). */
function deepenAssets(css) {
  return css.replace(/url\((['"]?)\.\.\/fonts\//g, 'url($1../../fonts/');
}

/** A flattened roll-up of an entrypoint. `dist/bronto.css` sits at `dist/`,
 *  where the original `../fonts/*` already resolves; a roll-up written under
 *  `dist/css/` passes `nested`. */
function bundle(entry, { nested = false } = {}) {
  const body = minify(
    leaves(entry)
      .map((f) => readFileSync(resolve(cssDir, f), 'utf8'))
      .join('\n'),
  );
  return `@layer bronto{${nested ? deepenAssets(body) : body}}\n`;
}

/** One self-layered file per leaf, so a *direct* leaf import is layered
 *  by default (safe to mix with the bundle). The raw, unlayered source
 *  stays the explicit escape hatch, exported under `./css/unlayered/*`.
 *  These copies live at `dist/css/`, so their asset paths are deepened. */
function layeredCss(files) {
  const css = files.map((f) => readFileSync(resolve(cssDir, f), 'utf8')).join('\n');
  return `@layer bronto{${deepenAssets(minify(css))}}\n`;
}
const layeredLeaf = (f) => layeredCss([f]);

/** The leaves a direct import can target (core.css's import order). */
export function leafFiles() {
  return leaves('core.css');
}

/** Opt-in leaves that ship as their own layered entrypoint but are
 *  deliberately NOT in the default bundle (ADR-0001: colorways + data-viz are
 *  opt-in; ADR-0007: so is scope identity). They still get a `dist/css/*` layered file so a direct import is safe. */
export const EXTRA_LEAVES = [
  'skins.css',
  'dataviz.css',
  'identity.css',
  'blocknote.css',
  'fonts-inter.css',
  'fonts-jetbrains-mono.css',
  'report.css',
  'figure.css',
  'annotations.css',
  'discussion.css',
  'legend.css',
  'sources.css',
  'diff.css',
  'code.css',
  'term.css',
  'tree.css',
  'state.css',
  'generated.css',
  'workbench.css',
  'command.css',
  'document.css',
];

export function buildBundles() {
  const out = { 'dist/bronto.css': bundle('core.css') };
  for (const f of leafFiles()) out[`dist/css/${f}`] = layeredLeaf(f);
  for (const f of EXTRA_LEAVES) out[`dist/css/${f}`] = layeredLeaf(f);
  // A plain HTML page links one file, so this leaf ships with what it stands on.
  out['dist/css/document.css'] = layeredCss(['tokens.css', 'base.css', 'document.css']);
  // Convenience roll-up of the analytical leaves into one flattened bundle.
  out['dist/css/analytical.css'] = bundle('analytical.css', { nested: true });
  // Convenience roll-up for static reports: default bundle + one opt-in leaf.
  out['dist/css/report-kit.css'] = bundle('report-kit.css', { nested: true });
  // The default bundle for a tool, without site and app chrome.
  out['dist/css/tool.css'] = bundle('tool.css', { nested: true });
  return out;
}

/** Raw + gzip ceiling, enforced by check-dist on *every* emitted file
 *  (the bundle and each layered leaf — leaves are far smaller, so the
 *  bundle is the binding one). Recalibrated at 0.3.5 to the then-bundle
 *  (~68.1 kB raw / ~11.9 kB gzip) after the six-primitive adoption pass,
 *  keeping ~10% raw / ~7% gzip headroom for ordinary growth: a few new
 *  components is fine, a runaway @import or an inlined asset trips it.
 *  Bump deliberately (and note it in the CHANGELOG) when real growth
 *  justifies it — this is the consumer-facing payload contract. The gzip
 *  ceiling was nudged 13.0→13.5 kB at 0.4.1 for the native-`<dialog>`
 *  enter+exit motion (`@starting-style` + `allow-discrete`); the raw ceiling
 *  was then nudged 76→77 kB for the popover/toast/accordion motion plus the
 *  scroll-driven + view-transition enhancements, then 77→78 kB for the
 *  `data-surface="oled"` dark-surface preset (ADR-0003). Gzip held — these are
 *  repetitive grayscale tokens that compress well, sitting ~13.2 kB. At 0.5.0
 *  the headroom had eroded to ~21 bytes gzip / ~0.7 kB raw (the live bundle is
 *  ~77.3 kB raw / ~13.5 kB gzip — the analytical primitives are opt-in leaves
 *  that stay out of the default bundle, so this is residual prior growth);
 *  raised to 80 kB raw / 14.5 kB gzip to restore a real ~3% raw / ~7% gzip
 *  margin so an ordinary token addition no longer trips an unrelated PR. At
 *  0.5.1 the raw ceiling was nudged 80→81 kB for the accessibility hardening
 *  pass (coarse-pointer 2.9 kB tap-target floors on nav, forced-colors status
 *  dots, menu/segmented focus-visible affordances, flat reduced-motion
 *  skeleton); the deleted dead keyframes clawed some back. Gzip held (~14.0 kB)
 *  — the additions are repetitive media-query blocks that compress well. At
 *  0.6.0 the raw ceiling was nudged 82→83 kB for the accessibility/contract
 *  pass (forced-colors meter + modal backdrop scrim, coarse-pointer floors on
 *  tabs/pagination/switch/check, stat-delta direction glyph, app-nav aria-current
 *  parity, dotspinner overflow fail-safe); gzip held (more repetitive media-query
 *  + forced-colors blocks). A follow-up accessibility/contract pass nudged it 83→84 kB:
 *  the forced-colors error-family + spinner/scroll-progress blocks, the `--value`
 *  @property, scripting-gated `.ui-matrix`, RTL link-arrow mirror, pagination
 *  aria-current, disabled-link + read-only cues, and logical container queries —
 *  all repetitive blocks, so gzip stayed well under ceiling. The next
 *  accessibility/contract pass nudged it 84→85 kB (raw) / 14.5→14.7 kB (gzip): the
 *  forced-colors icon/skeleton/dot-accent/combobox-option blocks, the modal-close
 *  tap-target + coarse bump, overflow-wrap on stat/key-value/property, the
 *  reduced-motion indeterminate-progress hatch, the stagger cap, and the legend
 *  symbol fallback — again repetitive media-query/FC blocks that gzip well. The
 *  following accessibility/contract pass nudged it 85→86 kB (raw) / 14.7→14.85 kB (gzip):
 *  the modal scroll-lock, the wrapper-control + forced-colors invalid cues, the
 *  forced-colors app-nav active channel + menu hover/focus parity, the
 *  uiScrollReveal keyframe + entry-bounded range, the coarse CTA-link floor, and
 *  the static busy-button ring — once more repetitive FC/media-query blocks.
 *  The dot-matrix expansion nudged it 86→90 kB (raw) / 14.85→15.5 kB (gzip):
 *  the reporting dot family (waffle, activity, level, dotgauge, halftone,
 *  readout, dotfit) + their forced-colors/print blocks, all in the core dots
 *  leaf — small base rules plus the usual repetitive FC/print blocks. The
 *  theme-runtime/print-token cleanup nudged it 90→91 kB (raw) / 15.5→15.65 kB
 *  (gzip): system dark-mode theme-toggle parity plus the print remap of derived
 *  accent, status-soft, code, and dot tokens. Gzip was effectively flat (1 byte
 *  over the old ceiling); the new cap restores intentional headroom. The 0.7
 *  contract repair moves the already-public meter row/label/value grammar from
 *  the opt-in report leaf into core feedback and adds explicit 24×24px coarse-
 *  pointer floors for compact breadcrumb/footer links (+1,121 B raw / +164 B
 *  gzip total versus 0.6.12). The 92,200 B / 15,850 B cap admits those two
 *  universal contracts while retaining only 171 B raw / 108 B gzip of
 *  deliberate headroom.
 *
 *  0.8.0 spends +1,331 B raw / +152 B gzip on four consumer-driven contracts,
 *  every one of them universal application chrome rather than catalog surface:
 *  the tap-target and safe-area token declarations, the eight viewport-anchored
 *  surfaces that now read the insets, the `.ui-button__label` slot, and the
 *  `--dense` tier. The gzip cost is small because the additions are highly
 *  repetitive `max(…, var(--safe-area-*))` calls. The 94,000 B / 16,200 B cap
 *  admits them and restores ~470 B raw / ~200 B gzip of deliberate headroom —
 *  the point of the budget is that the NEXT addition has to argue for itself
 *  too, so keep the headroom small on purpose.
 *
 *  0.9.0 spends +1,234 B raw / +83 B gzip on `.ui-row`, and this one is a CORE
 *  addition rather than a leaf, which needs the stronger argument the roadmap
 *  asks for. It has two of the three: it is universal application chrome — every
 *  workbench grows a list of dense selectable rows — and it REDUCES duplicated
 *  core markup, because `.ui-menu__item` was already that shape and now composes
 *  it instead of restating it. The evidence is a downstream workbench carrying
 *  SIXTY-THREE families of the same row, about 1,200 lines, each re-deciding the
 *  selected state, the hover, the ellipsis and the coarse floor. The gzip cost is
 *  small precisely because the new rules compress against the menu rules they
 *  replaced. 95,600 B / 16,400 B leaves ~370 B raw / ~120 B gzip of headroom.
 *  0.18.2 maintenance: grammar-aware declaration-colon whitespace
 *  compaction restores raw headroom while preserving custom-property
 *  serialization, animation timeline longhands, authored selectors, and
 *  existing browser behavior. The raw and gzip ceilings remain unchanged. */
export const BUDGET = { raw: 100_000, gzip: 18_000 };

export function sizes(content) {
  return { raw: Buffer.byteLength(content), gzip: gzipSync(content).length };
}

const isMain = resolve(process.argv[1] || '') === fileURLToPath(import.meta.url);
if (isMain) {
  mkdirSync(resolve(root, 'dist/css'), { recursive: true });
  for (const [rel, content] of Object.entries(buildBundles())) {
    writeFileSync(resolve(root, rel), content);
    const s = sizes(content);
    log(`✓ ${rel} — ${(s.raw / 1024).toFixed(1)}kB raw, ${(s.gzip / 1024).toFixed(1)}kB gzip`);
  }
}
