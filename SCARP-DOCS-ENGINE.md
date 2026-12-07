# Scarp Docs Engine — migration from VitePress

Scarp Docs now uses an independently authored **TypeScript static documentation system**, tracked in [Issue #70](https://github.com/scarp-lang/scarp-docs/issues/70). This changes the documentation website, not the Scarp compiler.

## Architecture

The new engine lives in scripts/scarp-site/ and loads no VitePress or Vue website runtime.

| Component | Role |
| --- | --- |
| routes.ts | Existing public URLs, English/Hindi pairs, safe internal links |
| markdown.ts | Markdown rendering, YAML frontmatter, Unicode heading anchors, safe code blocks, callouts and widgets |
| build.ts | Generates HTML, bilingual full-text search, reciprocal SEO tags, sitemap and local assets |
| site.css | Independent responsive typography, navigation, code/table scrolling, homepage and themes |
| client.ts | Independent TypeScript search, dark mode, menus, language switching, published-command selection and deployment history |
| test.ts | Static route, Unicode, SEO, markup, search and release-evidence tests |
| browser-test.ts | Real Chromium keyboard, mobile, search, Command Finder and axe WCAG A/AA tests |

The build uses focused Markdown (markdown-it 15 with its own TypeScript declarations) and YAML (yaml) parsers, not a website framework. The obsolete `@types/markdown-it` 14.x package is intentionally excluded and rejected by toolchain policy to prevent split parser types. The browser code is standalone TypeScript compiled with TypeScript itself, without a JavaScript UI framework or bundler. Release command data now lives in the framework-neutral `scripts/lib/command-finder.ts` module used directly by the Scarp-owned renderer, browser tests and release validators. Historical conformance checks now use inert TypeScript navigation evidence rather than the deleted framework source.

## Commands

~~~sh
npm install --no-audit --no-fund
npm run scarp:build
npm run scarp:test
npx playwright install chromium
npm run scarp:browser-test
~~~

The engine's test build is generated under artifacts/scarp-engine-preview/scarp-docs/. Its assets use the existing /scarp-docs/ URL prefix; the browser test starts its own safe loopback HTTP server.

**Production build:** npm run docs:build now generates docs/.scarp/dist/ using the Scarp-owned renderer. npm run docs:dev starts its loopback-only watched Markdown server, and npm run docs:preview serves that production output. npm run scarp:build still creates an isolated comparison preview. Official GitHub Pages and the offline archive consume only the Scarp-owned output. Source retirement is accepted only after fresh CI, offline-browser, and Pages smoke checks pass.

## Acceptance gates for replacing production

1. **142 pages**: preserve at least 71 English and 71 Hindi source routes; new paired release pages may increase the count, local links, home features, heading anchors, code samples, callouts and both embedded interactive widgets.
2. **Search and releases**: use a full local index with no external provider; verify correct pinned compiler versions and do not invent unshipped commands.
3. **Accessible UI**: test keyboard search-result cycling, release selection, clipboard success/permission denial, focus return, language switching, appearance persistence, 320px reflow, reduced motion, mobile navigation and code/table scrolling. Run axe WCAG A/AA on representative states. Automated tests are not manual screen-reader certification; see Issue #65.
4. **Deploy and offline**: change production build, archive generation, Pages upload, sitemap/live smoke and downloaded offline browser checks together. Confirm complete URL continuity.
5. **Remove VitePress**: only after actual production and offline verification, migrate pure release data out of the old theme, remove its Vue/VitePress files and dependencies, and update older conformance and toolchain tests without weakening them.
6. **Release policy**: no stable documentation version is created by this migration. Keep the existing prerelease release gates.

## Renderer URL and trusted-directive safety

The independent renderer treats documentation Markdown and frontmatter as
untrusted content for navigation and markup. The Scarp-owned localLink route
contract allows ordinary HTTPS/HTTP, mailto and tel links,
hash anchors and internal documentation routes. It rejects unapproved schemes,
protocol-relative URLs, raw backslashes, ASCII whitespace/control characters,
and malformed HTTPS/HTTP destinations before writing HTML attributes.
Use percent encoding (%20) for intentional URL spaces. This matters because
browsers may interpret backslash-prefixed paths as protocol-relative links,
even when they look local in source review.
For Markdown destinations such as `./पाठ%201.md#शुरू`, the renderer
decodes filename segments once before generating the canonical route.
It does not decode the link's query or fragment during route rewriting.

Only standalone ScarpCommandFinder, PagesDeployments and supported callout
directives can create trusted HTML. The renderer chooses source-unique temporary
placeholders and requires exactly one rendered placeholder occurrence before
substitution. If Markdown entity decoding creates an ambiguous token, the build
fails rather than generating duplicate interactive markup. Fenced and inline
examples stay escaped. These guarantees are covered by npm run scarp:test and
production build/CI checks.

## Content security and provenance

The renderer escapes unreviewed raw Markdown HTML. It explicitly recognizes only the project's callouts and named widgets; future embedded content must be implemented and tested rather than bypassing HTML safety. The historical core language reference remains pinned to v0.0.5-alpha.1; it is not active documentation. The published compiler at migration start was v0.0.6-alpha.1; v0.0.6-alpha.2 was published November 6, 2026; v0.0.6-alpha.3 followed November 7 with Top-K and temperature softmax. These are pinned published tags, not the moving compiler main branch.

Source validators now resolve every Markdown link, English/Hindi partner, frontmatter action and published release from the **independent Scarp route and release contracts**; they do not read the obsolete VitePress navigation configuration. Full generated-site, sitemap and browser checks remain separate gates. This is one more prerequisite for deleting the unused legacy website sources.

The independently authored SEO module is now the single source of canonical/hreflang/Open Graph tags for generated pages and legacy compatibility. Sitemap, live Pages smoke tests and build checks resolve all URLs through the Scarp-owned route contract; smoke tests also cover the latest published compiler release in both languages. The obsolete VitePress site-meta helper is no longer used.

The Scarp-owned renderer is the production build. VitePress and vue-tsc dependencies and the retired theme/config source tree are removed in this migration branch. Historical navigation assertions are preserved as an inert TypeScript snapshot, independent of current navigation. Track final acceptance in Issue #70.

## Native bilingual search release gate

The `check:hindi-search` and `test:hindi-search` scripts now inspect the production Scarp-owned `scripts/scarp-site/build.ts` and `client.ts` directly instead of the obsolete VitePress local-search configuration and theme. The gate checks localized labels, generated search-index routing, same-language search filtering, offline-only index fetches, keyboard commands, focus restoration, accessible dialog/live status and current compiler release links. The production search trigger advertises `Control+K Meta+K /` via `aria-keyshortcuts` in both locales; Chromium verifies the HTML attribute. Mutations cover loss of language isolation, local routing, ARIA, and published-release navigation. The retired search/theme files have been removed; production behavior is checked against the owned renderer and browser code.

## Production Pages deployment counter

The previous Vue-only `pages-api.ts` logic was copied into `scripts/scarp-site/pages-api.ts` and is now **used by the production browser** through an independently compiled ES module. `scripts/scarp-site/client.ts` imports `./pages-api.js`; the owned build emits both assets under `/scarp-docs/assets/` without a bundler or framework. The obsolete compatibility re-export has been removed.

A successful count requires a real nonnegative safe integer in the GitHub Actions response; HTTP failures, invalid payloads, timeouts and offline errors show translated retry text instead of fabricated counts. `test:pages-api` exercises that exact shared module, while Chromium independently checks its live browser invocation with mocked success, negative/fractional counts, rate limits and offline failures. No token, analytics endpoint or postback is required.
