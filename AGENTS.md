# AGENTS.md

Guidance for AI coding agents (and humans) working on SocialInbox.

## What this is

A Manifest V3 browser extension (Chrome and Firefox) that shows social media
feeds (Threads, X) in a webmail-style UI (Gmail-style, Outlook-style).
There is no backend. Read `docs/architecture.md` before changing anything
structural, and `docs/plan.md` for what is done and what is next.

## Commands

```sh
npm install
npm run build       # bundles to dist/chrome and dist/firefox
npm run watch       # rebuild on change
npm test            # vitest
npm run typecheck   # tsc --noEmit
npm run format      # prettier --write .
npm run check       # typecheck + format check + tests (what CI runs)
npm run package     # build and zip dist/ for a release
npm run preview     # dist/preview/index.html?theme=<id>[&thread=p0]
```

Run `npm run check` before every commit.

## Layout

```
src/core/         model, store, contracts (SourceAdapter, Theme, CaptureSpec),
                  settings, email mapping, JSON and SPA helpers
src/content/      interceptor (main world), bridge, content entry, controller
src/sources/<id>/ one folder per website: capture spec, pure parser, adapter
src/sources/      index.ts (adapters) and captures.ts (main-world specs)
src/themes/<id>/  one folder per look: theme class + styles
src/themes/shared MailTheme base class, h() DOM helper, icons, post parts
src/themes/index  theme registry
src/popup/        settings popup
src/preview/      theme preview page with made-up sample posts
assets/brand/     icon SVG sources (scripts/make-icons.mjs renders them)
static/           manifest template, icons, popup html/css
scripts/          build, preview and icon scripts
test/             vitest specs and JSON fixtures
docs/             architecture, plan, how-to guides
```

## Rules

- **Keep sources and themes independent.** A theme imports only from
  `src/core` and `src/themes/shared`. A source imports only from `src/core`.
  Neither imports the other.
- **Parsers are pure.** `parse(url, json)` takes captured JSON and returns
  `Post[]` with no DOM or network access, so it can be tested with fixtures.
  Walk JSON defensively: sites change shapes often, and a missing field must
  never throw.
- **New hosts go in `static/manifest.json`** (both content script entries)
  as well as the source's `matchHost`.
- **Every parser change needs a fixture.** Put a trimmed, anonymized response
  in `test/fixtures/<source>/` and a spec next to the others.
- **No trademarks.** Themes may evoke a webmail layout but must not use
  Google or Microsoft logos, product names or proprietary assets in the UI.
  Icons are our own inline SVG.
- **Privacy.** Nothing may leave the browser. Do not add network calls,
  analytics, remote code or new host permissions without discussing it.
- **Render through the Shadow DOM** so page CSS cannot leak in and ours
  cannot leak out. Do not modify the real site's DOM beyond the overlay host,
  the blank start-up cover (`src/content/cover.ts`) and the tab disguise
  (title, one favicon `<link>`, hidden root scrollbar), and undo all of it
  when the overlay is hidden.
- **No frameworks in the content script.** Use the `h()` helper in
  `src/themes/shared/dom.ts`; bundle size matters for content scripts.
- **Interface text goes through `t()`** from `src/core/i18n.ts`, with an
  entry in every table in `src/core/locales/`; `test/i18n.test.ts` fails on
  a missing one. Content (post text, names, the decoy mail) is never
  translated.
- Keep `docs/` current when behavior or structure changes.

## Adding things

- New website: `docs/adding-a-source.md`.
- New look: `docs/adding-a-theme.md`.
- Running and debugging: `docs/development.md`.

Verify UI changes visually with `npm run preview`, not only with tests.
