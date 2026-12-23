# Bronto UI public website

The public site is generated static HTML built with Bronto UI. Its editorial
shell and technical documentation are maintained separately from the regression
fixtures, which remain accessible under their original `demo/` URLs.

## Authoring map

| Source | Owns |
| --- | --- |
| `site/pages/*.html` | Product pages; use `{{root}}` for paths that work beneath GitHub Pages' repository prefix. |
| `site/site.css`, `site/site.js` | Website layout, theme control, responsive navigation, search, and code-copy enhancements. |
| `site/components.mjs` | Curated specimens with copyable markup, explicit optional CSS leaves and behavior setup. |
| `site/catalog.js` | Live splitter and command-palette behavior for those specimens; no application command registry. |
| `site/examples.mjs` | Shared example descriptions, real demo/source routes, and screenshot filenames. |
| `docs/**/*.md` | Canonical technical documents, rendered as individual pages with stable heading IDs. |
| `demo/` | Runnable application/report examples and focused regression specimens. |

## Build and verify

```sh
npm run site:build
npm run check:site
node scripts/serve.mjs 8123
```

Open `http://127.0.0.1:8123/_site/`. `_site/` is generated and ignored by Git.
The builder resets that directory on each run. A custom destination must be new,
empty, or a previously marked Bronto UI site output; it refuses repository source
and unrelated nonempty folders.

`check:site` creates a fresh temporary build and verifies the published module
imports, assets, documentation links and section anchors, source links, search
index, and copyable component contracts. Repository-level Markdown links open
on GitHub; technical documents have standalone HTML routes. The complete authored
document content is searchable, including sections near the end of long references.

Playwright tests use the generated `/_site/` artifact and exercise desktop/mobile
navigation, documentation deep links, search recovery, code copying, examples,
and navigation without JavaScript. Use the repository browser commands in
[CONTRIBUTING.md](../CONTRIBUTING.md); the Pages workflow publishes only a main
commit with successful CI, including manual dispatches.

## Refresh example screenshots

```sh
npm run site:screenshots
```

This captures the actual routes listed in `site/examples.mjs` in Chromium at
1200 × 720, waits for fonts, and writes each example's JPEG preview in `site/assets/`.
The capture server uses an ephemeral port and closes along with the browser.
Review the images before committing them. For a disposable review, pass an output
directory: `npm run site:screenshots -- /tmp/bronto-ui-previews`.

These are website preview images. The regression PNG baselines under
`test/e2e/__screenshots__/` follow the pinned-container workflow documented in
CONTRIBUTING. `social.jpg` is the separately maintained sharing image.

## What the examples prove

The shell imports the committed default Bronto UI bundle. The component gallery
also loads the union of the optional `styles` leaves declared in its registry.
Each card shows its own complete CSS imports; `check:site` validates each card
against only those imports, so another card cannot accidentally supply a missing
dependency. Interactive cards include explicit initialization and cleanup
instructions. The live behavior in `site/catalog.js` is checked through the
built page, including keyboard selection, focus restoration, non-drag resizing,
narrow screens, both themes and readable print fallback data.

Component specimens and application demos use the public `ui-*` classes. `site/site.css` supplies
website-specific layout, spacing, and colors; it is not part of the npm package.
Use the runnable specimens to evaluate the reusable contract, and expect an
application to supply its own content, state, logic, and composition CSS.


Web Analytics is an optional, production-only Cloudflare beacon in the
*published site shell* (not in the npm library). Cloudflare Web Analytics is
registered manually for `docs.zeno.observer` in the personal Cloudflare account.
The loader only runs on `https://docs.zeno.observer/bronto-ui/` pages, and must
not be enabled via automatic injection or added to the package runtime. It
reports aggregate site traffic/performance without analytics cookies.


## Privacy and staged audience measurement

The shared footer links to `privacy/`, generated from `site/pages/privacy.html`.
The current Cloudflare beacon remains in the published shell during the staged
replacement. The notice describes that current state; no new collection is enabled.

`site/audience-client.js` is the exact reviewed shared client (SHA-256
`c619357d0aca700c77f21797b3df8986666992e94f99e8f5682a776ca5eec891`). Its byte identity
and privacy behavior are checked in `test/audience-client.test.mjs`, including
allowlisted payloads, privacy preferences, cancellation and fail-closed storage.
Formatting preserves these shared bytes; complexity and security checks still apply.
The website-only `site/audience.js` imports it with `enabled: true` and an exact
87-path project allowlist in `site/audience-config.js`. Other GitHub Pages projects,
private/unlisted paths, and the privacy page are excluded. None of these files are
part of the npm package. Activation requires a qualified collector and controller
authorization. The same configuration flag selects `site/pages/privacy-active.html`
and omits the Cloudflare loader during the build, keeping the initial notice and
collector aligned and preventing dual collection. The privacy page provides the
local preference control without adding a pageview.
