/**
 * @ponchia/ui — design tokens as data.
 *
 * For consumers that need token values in JS rather than CSS: charting,
 * canvas, inline styles, theme-aware logic, Style Dictionary / Figma sync.
 *
 * `cssVars` is the SINGLE SOURCE of truth for token values — keyed by the
 * real custom-property name, values are the verbatim CSS strings. The four
 * :root palette blocks of css/tokens.css are GENERATED from it
 * (scripts/gen-tokens-css.mjs), so the dark palette is authored once here
 * rather than in three places (the two CSS dark blocks + a JS mirror).
 * Drift-checked by `npm run check:fresh` (scripts/check-fresh.mjs).
 *
 * `tokens` is an ergonomic view derived programmatically from `cssVars`
 * (no second hand-maintained copy, so nothing to keep in sync).
 */

/** Single source for token values; the css/tokens.css palette blocks are
 *  generated from this (scripts/gen-tokens-css.mjs). Edit values here, then run
 *  `npm run tokens:css:build`. Do not reshape — the generators consume it literally. */
export const cssVars = {
  // Global :root — scales, shared with both themes.
  global: {
    '--radius-xl': '8px',
    '--radius-lg': '6px',
    '--radius-md': '4px',
    '--radius-sm': '2px',
    '--radius-pill': '999px',
    '--space-2xs': '0.25rem',
    '--space-xs': '0.5rem',
    '--space-sm': '0.75rem',
    '--space-md': '1rem',
    '--space-lg': '1.35rem',
    '--space-xl': '1.75rem',
    '--space-2xl': '2.5rem',
    // Half steps on the 0.25rem unit, for dense tool chrome: 2, 3, 6 and 10px
    // at a 16px root, the gaps a toolbar, a row or a node header needs and the
    // t-shirt scale skips. Named by units, so --space-1-5 is 1.5 x --space-2xs.
    '--space-0-5': '0.125rem',
    '--space-0-75': '0.1875rem',
    '--space-1-5': '0.375rem',
    '--space-2-5': '0.625rem',
    // Tap targets. Both floors are clamped in px against the rem so they cannot
    // shrink below the standard when a host re-points the root font size.
    // `--tap-target` is the WCAG 2.5.5 (AAA) / iOS-HIG / Material 44px target
    // every coarse-pointer control floats to. `--tap-target-min` is the WCAG
    // 2.5.8 (AA) 24px minimum, for controls that only have to clear the smaller
    // bar (standalone CTA links, disclosure carets).
    '--tap-target': 'max(44px, 2.75rem)',
    '--tap-target-min': 'max(24px, 1.6rem)',
    // Display cutouts and system gesture areas. Every viewport-anchored surface
    // Bronto ships — a sticky site header, the skip
    // link, the toast stacks, the drawer and the lightbox — reads these instead
    // of calling env() at the point of use. The indirection is the point: env()
    // cannot be emulated by a desktop browser runner, so routing every inset
    // through an overrideable custom property is what makes full-bleed framing
    // testable, and what lets a host running inside its own chrome (an embedded
    // webview, a kiosk frame) declare the real insets. They resolve to 0px off
    // a notched device, so every consuming rule is a no-op on desktop.
    '--safe-area-top': 'env(safe-area-inset-top, 0px)',
    '--safe-area-right': 'env(safe-area-inset-right, 0px)',
    '--safe-area-bottom': 'env(safe-area-inset-bottom, 0px)',
    '--safe-area-left': 'env(safe-area-inset-left, 0px)',
    '--mono': "'JetBrains Mono', 'Fira Code', 'Cascadia Code', 'SF Mono', ui-monospace, monospace",
    '--sans':
      "'Inter', 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif",
    '--dot-font': "'Doto', var(--mono)",
    '--display': 'var(--dot-font)',
    '--display-weight': '700',
    '--display-weight-strong': '800',
    '--text-2xs': '0.75rem',
    '--text-xs': '0.8125rem',
    '--text-sm': '0.875rem',
    '--text-base': '1rem',
    '--text-lg': '1.125rem',
    '--text-xl': '1.5rem',
    // Line height and weight, named by what the text is for. A control on one
    // line keeps a plain `line-height: 1`; report prose keeps its own measure.
    '--leading-tight': '1.2', // headings, titles, figures
    '--leading-snug': '1.4', // rows, captions and labels that may wrap
    '--leading-normal': '1.5', // interface text in sentences
    '--leading-relaxed': '1.6', // reading text and code blocks
    '--weight-regular': '400', // body, and undoing an inherited emphasis
    '--weight-strong': '600', // controls, keys, names in a list
    '--weight-heading': '650', // titles in the sans face
    '--weight-bold': '700', // emphasis, and labels too small for 600
    '--tracking-wide': '0.14em',
    '--tracking-wider': '0.22em',
    '--ease-standard': 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    '--ease-spring': 'cubic-bezier(0.16, 1, 0.3, 1)',
    '--ease-out': 'cubic-bezier(0.33, 1, 0.68, 1)',
    '--duration-fast': '130ms',
    '--duration-base': '200ms',
    '--duration-slow': '360ms',
    '--dot-size': '2px',
    '--dot-gap': '14px',
    '--z-base': '0',
    '--z-raised': '10',
    '--z-sticky': '20',
    '--z-overlay': '30',
    '--z-popover': '50',
    '--z-toast': '60',
    // A workspace's named layers: a tool drawn over a canvas stacks chrome,
    // panels, dialogs, menus, toasts, tooltips and presentation chrome. Where a
    // page layer already means the same thing the workspace name aliases it,
    // so the two scales cannot disagree. A menu sits above a dialog because a
    // dialog opens menus; presentation chrome sits above everything it drives.
    '--z-canvas': 'var(--z-base)',
    '--z-chrome': 'var(--z-sticky)',
    '--z-panel': '25',
    '--z-modal': 'var(--z-overlay)',
    '--z-menu': 'var(--z-popover)',
    '--z-tooltip': '70',
    '--z-navigation': '80',
    // Zoom. --ui-px is one screen pixel. On a page these are plain px; inside
    // a scaled surface marked [data-ui-zoom] (css/tokens.css) they are
    // re-declared in --ui-px, 1px divided by the host's --ui-zoom, so hairlines
    // and focus rings stay visible zoomed out and crisp zoomed in.
    '--ui-zoom': '1',
    '--ui-px': '1px',
    '--hairline': '1px',
    '--focus-ring-width': '2px',
    '--focus-ring-offset': '2px',
    '--accent-1': 'color-mix(in oklch, var(--accent) 8%, var(--accent-ramp-end))',
    '--accent-2': 'color-mix(in oklch, var(--accent) 16%, var(--accent-ramp-end))',
    '--accent-3': 'color-mix(in oklch, var(--accent) 32%, var(--accent-ramp-end))',
    '--accent-4': 'color-mix(in oklch, var(--accent) 60%, var(--accent-ramp-end))',
    '--accent-5': 'var(--accent)',
    '--accent-6': 'var(--accent-strong)',
    '--surface-1': 'var(--bg)',
    '--surface-2': 'var(--bg-elevated)',
    '--surface-3': 'var(--panel)',
    '--surface-4': 'var(--panel-soft)',
    '--surface-5': 'var(--line)',
    '--surface-6': 'var(--line-strong)',
    '--bronto-color-bg': 'var(--bg)',
    '--bronto-color-surface': 'var(--panel)',
    '--bronto-color-surface-raised': 'var(--panel-strong)',
    '--bronto-color-border': 'var(--line)',
    '--bronto-color-border-strong': 'var(--line-strong)',
    '--bronto-color-text': 'var(--text)',
    '--bronto-color-text-muted': 'var(--text-dim)',
    '--bronto-color-action': 'var(--accent)',
    '--bronto-color-on-action': 'var(--button-text)',
    '--bronto-color-focus': 'var(--focus-ring)',
    '--bronto-color-success': 'var(--success)',
    '--bronto-color-warning': 'var(--warning)',
    '--bronto-color-danger': 'var(--danger)',
    '--bronto-color-info': 'var(--info)',
    '--surface': 'var(--panel)',
    '--surface-raised': 'var(--panel-strong)',
    '--surface-muted': 'var(--panel-soft)',
    '--border': 'var(--line)',
    '--border-strong': 'var(--line-strong)',
    // The border of a surface that floats above the page: a menu, popover,
    // dialog, toast or selection bar. It is the strong hairline, so the flat
    // default is unchanged. The soft elevation preset ([data-elevation='soft']
    // in css/tokens.css) thins it, because its shadow then carries the lift.
    '--line-raised': 'var(--line-strong)',
    // A line that carries meaning: a relationship between nodes, a connector
    // or annotation leader, a bracket mark. The hairlines (--line,
    // --line-strong) are decorative borders that WCAG 1.4.11 exempts; this is
    // a graphical object it holds to 3:1, so it rides the dim-text ink, which
    // clears that on every surface and takes the high-contrast step with it.
    '--edge': 'var(--text-dim)',
  },
  // Light palette — :root, :root[data-theme='light'].
  light: {
    '--bg': '#f4f4f2',
    '--bg-elevated': '#fbfbfa',
    '--bg-accent': 'color-mix(in srgb, var(--accent) 6%, transparent)',
    '--panel': '#ffffff',
    '--panel-strong': '#ffffff',
    '--panel-soft': '#ececea',
    '--line': '#d8d8d4',
    '--line-strong': '#a8a8a2',
    '--text': '#0a0a0a',
    '--text-soft': '#353533',
    '--text-dim': '#686863',
    '--accent': '#d71921',
    '--accent-ramp-end': '#ffffff',
    '--accent-strong': 'color-mix(in srgb, var(--accent) 83%, #000)',
    '--accent-text': 'var(--accent-strong)',
    // Read-only export: the resolved on-accent ink for FOREIGN renderers
    // (D2/Mermaid/Vega labels on an accent fill — see tokens/*.json). In-DOM
    // components paint their own on-accent ink from `--button-text`; overriding
    // `--on-accent` in CSS does NOT change a button/chip. To re-ink in-DOM
    // accent fills, set `--button-text`.
    '--on-accent': 'var(--button-text)',
    '--accent-soft': 'color-mix(in srgb, var(--accent) 10%, transparent)',
    '--success': '#2f7d4f',
    '--success-soft': 'rgb(47, 125, 79, 0.12)',
    '--warning': '#806414',
    '--warning-soft': 'rgb(128, 100, 20, 0.13)',
    '--danger': '#c01622',
    '--danger-soft': 'rgb(192, 22, 34, 0.1)',
    '--info': '#1f63c4',
    '--info-soft': 'rgb(31, 99, 196, 0.12)',
    '--code-bg': 'rgb(10, 10, 10, 0.05)',
    '--button-text': '#ffffff',
    '--field-dot': 'rgb(10, 10, 10, 0.16)',
    '--field-dot-hot': 'rgb(10, 10, 10, 0.4)',
    '--field-dot-accent': 'color-mix(in srgb, var(--accent) 78%, transparent)',
    '--focus-ring': 'var(--accent)',
    '--shadow': 'none',
    '--shadow-raised': '0 0 0 1px var(--line-strong)',
  },
  // Dark palette — both the prefers-color-scheme and [data-theme='dark'] blocks.
  dark: {
    '--bg': '#121212',
    '--bg-elevated': '#181818',
    '--bg-accent': 'color-mix(in srgb, var(--accent) 8%, transparent)',
    '--panel': '#1c1c1c',
    '--panel-strong': '#222222',
    '--panel-soft': '#242424',
    '--line': '#383838',
    '--line-strong': '#555555',
    '--text': '#e6e6e6',
    '--text-soft': '#c8c8c8',
    '--text-dim': '#a0a0a0',
    '--accent': '#ff3b41',
    '--accent-ramp-end': '#000000',
    '--accent-strong': 'color-mix(in srgb, var(--accent) 80%, #fff)',
    '--accent-text': 'var(--accent-strong)',
    // Read-only export: the resolved on-accent ink for FOREIGN renderers
    // (D2/Mermaid/Vega labels on an accent fill — see tokens/*.json). In-DOM
    // components paint their own on-accent ink from `--button-text`; overriding
    // `--on-accent` in CSS does NOT change a button/chip. To re-ink in-DOM
    // accent fills, set `--button-text`.
    '--on-accent': 'var(--button-text)',
    '--accent-soft': 'color-mix(in srgb, var(--accent) 14%, transparent)',
    '--success': '#4ec27e',
    '--success-soft': 'rgb(78, 194, 126, 0.14)',
    '--warning': '#d8bd72',
    '--warning-soft': 'rgb(216, 189, 114, 0.14)',
    '--danger': '#ff4d54',
    '--danger-soft': 'rgb(255, 77, 84, 0.15)',
    '--info': '#6fb0e6',
    '--info-soft': 'rgb(111, 176, 230, 0.14)',
    '--code-bg': 'rgb(255, 255, 255, 0.05)',
    '--button-text': '#000000',
    '--field-dot': 'rgb(242, 242, 242, 0.14)',
    '--field-dot-hot': 'rgb(242, 242, 242, 0.36)',
    '--field-dot-accent': 'color-mix(in srgb, var(--accent) 82%, transparent)',
    '--focus-ring': 'var(--accent)',
    '--shadow': 'none',
    '--shadow-raised': '0 0 0 1px var(--line-strong)',
  },
};

const strip = (obj) =>
  Object.fromEntries(Object.entries(obj).map(([k, v]) => [k.replace(/^--/, ''), v]));

/** Ergonomic view, derived from cssVars (single source — never edit directly). */
export const tokens = {
  scale: strip(cssVars.global),
  color: { light: strip(cssVars.light), dark: strip(cssVars.dark) },
};

/** Resolve the palette for a theme: themeColor('dark').accent === '#ff3b41'. */
export function themeColor(theme = 'light') {
  return tokens.color[theme === 'dark' ? 'dark' : 'light'];
}

export default tokens;
