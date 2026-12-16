# Implementation plan

SocialInbox is a browser extension that shows social media feeds in a
webmail-style interface. This plan tracks how the first version is built.
Each step is one commit.

## Goals

- Read Threads and X (Twitter) feeds in a Gmail-style or Outlook-style UI.
- No backend: everything runs in the browser and nothing leaves it.
- Sources and themes are independent: adding a site or a theme means writing
  one module, never touching the others.
- Themes evoke webmail clients without copying trademarks: no Google or
  Microsoft logos, product names or proprietary assets.

## Non-goals (v0.1)

- Posting, replying or liking from the disguised UI (read-only first; the
  "Open original" action switches back to the real site).
- Mobile browsers.
- A hosted backend, accounts or analytics of any kind.

## Steps

| #   | Step                                                                                 | Status |
| --- | ------------------------------------------------------------------------------------ | ------ |
| 1   | Project docs: `AGENTS.md`, `docs/` (plan, architecture)                              | done   |
| 2   | Tooling: TypeScript, esbuild build, Vitest, MV3 manifest                             | done   |
| 3   | Core: normalized model, post store, adapter/theme contracts, settings, email mapping | done   |
| 4   | Network bridge: main-world `fetch`/XHR interceptor with replay buffer                | done   |
| 5   | X source adapter + fixtures + tests                                                  | done   |
| 6   | Gmail-style theme                                                                    | done   |
| 7   | Content controller (overlay, boss key, tab disguise) + popup settings                | done   |
| 8   | Outlook-style theme                                                                  | done   |
| 9   | Threads source adapter + fixtures + tests                                            | done   |
| 10  | Docs: adding a source, adding a theme, development guide                             | done   |

## Next (v0.2)

Gaps found by comparing with other "social feed as email" extensions and
the requests their users file. Each step is one commit.

| #   | Step                                                                                                                                              | Status |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| 11  | Hide pictures: attachments are not loaded until "Show pictures" (per conversation, or a setting to always show)                                   | done   |
| 12  | Decoy inbox: <kbd>Esc</kbd> swaps the feed for made-up work mail in the same theme, and back                                                      | done   |
| 13  | Keyboard navigation: <kbd>j</kbd>/<kbd>k</kbd>, arrows, <kbd>Enter</kbd>/<kbd>o</kbd>, <kbd>u</kbd>, and site shortcuts blocked under the overlay | done   |
| 14  | Search box filters the loaded posts by author, handle and text; <kbd>/</kbd> focuses it                                                           | done   |
| 15  | Disguise settings: account name/email, custom tab title, an "[External]" subject prefix (in `chrome.storage.local`)                               | done   |
| 16  | Full-size picture viewer with <kbd>←</kbd>/<kbd>→</kbd>                                                                                           | todo   |
| 17  | Interface in Traditional Chinese as well as English, following the browser's language                                                             | todo   |
| 18  | Code-review theme: the feed as a list of pull requests waiting for review (no third-party branding)                                               | todo   |
| 19  | Check whether the real page flashes before the overlay mounts on a hard reload; hide it synchronously if so                                       | done   |

Not planned: sorting the inbox or grouping it by date, since the inbox keeps
the site's order (see `architecture.md`).

## Later

- Actions (like, repost, reply) routed to the site's own controls.
- Direct messages as conversations in their own folder.
- Folder mapping (e.g. "Following" vs "For you" as folders).
- Firefox Add-ons listing (the Chrome Web Store listing is live).
- A userscript build for browsers where extensions cannot be installed.
- More sources (Bluesky, Mastodon, Reddit) and themes.
