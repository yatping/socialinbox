# Architecture

```
            page (main world)                     content script (isolated world)
 ┌───────────────────────────────┐      ┌─────────────────────────────────────────────┐
 │ interceptor.ts                │      │ content.ts                                  │
 │  patches fetch + XHR          │ post │  bridge  ──▶ SourceAdapter.parse() ──▶ Store │
 │  captures JSON responses      │─────▶│                                    │        │
 │  whose URL matches the source │ msg  │              Controller ◀──────────┘        │
 └───────────────────────────────┘      │                  │                           │
                                        │                  ▼                           │
                                        │  Theme.mount(shadowRoot) / Theme.update(vm)  │
                                        └─────────────────────────────────────────────┘
```

## Layers

**Source adapters** (`src/sources/<id>/`) know one website. The cheap
part that runs in the page (`capture.ts`: hostnames and which URLs to
capture) is kept apart from the parser so the main-world script stays
small. An adapter:

- declares which hostnames it runs on and which network requests carry feed
  data (`matchHost`, `capture`);
- turns a captured JSON payload into normalized `Post` objects (`parse`);
- can read data the page embedded at load time (`scanDocument`, optional);
- maps UI intents back onto the real site (`openThread`, `closeThread`,
  `loadMore`) and reads which post the site is showing (`currentPostId`).

Parsers are pure functions of JSON and are unit tested against fixtures.

**The normalized model** (`src/core/model.ts`) is the only thing themes see:
`Post`, `Author`, `Media`, grouped by `conversationId`.

**The store** (`src/core/store.ts`) deduplicates posts by id, remembers
which posts belong in the inbox (timeline posts) and notifies subscribers.

The inbox keeps **the site's own order**, not newest-first. This is a
deliberate product decision: the feed's ranking is what the user expects to
read, and older posts loaded by infinite scroll always appear at the bottom
instead of being inserted mid-list. Do not sort the inbox by date.

**Themes** (`src/themes/<id>/`) know one look. A theme gets a `ShadowRoot`
and a set of `ViewActions` on `mount`, and a `ViewModel` on every `update`.
Themes never talk to adapters or the page directly. Most themes extend
`MailTheme` (`src/themes/shared/base.ts`), which handles styles, scroll
position and infinite scroll; a theme with a reading pane sets
`splitView`. Shared mapping from posts
to email-like fields (subject, snippet, date label) lives in
`src/core/email.ts` so all themes present a post the same way.

**The controller** (`src/content/controller.ts`) ties everything together:
it owns the overlay host element, view state (inbox or thread), read state,
settings, the boss key (Alt+Shift+M), the decoy key (Esc) and the tab disguise (title and
favicon). It groups inbox posts into one row per conversation and follows
the site's back/forward navigation.

**Registries**: `src/sources/index.ts` lists adapters,
`src/sources/captures.ts` lists capture specs, `src/themes/index.ts` lists
themes. The popup builds its menus from them.

## No flash of the real page

Settings live in extension storage, which can only be read asynchronously,
and Threads sends server-rendered HTML that can paint before the read
finishes. So `content.ts` puts up a blank cover (`src/content/cover.ts`)
synchronously at `document_start` and removes it once the controller has
mounted (or found the disguise turned off), and always on failure. The cover
holds no content, and nothing about the user is written to the site's own
storage to decide it.

## Interface language

`src/core/i18n.ts` holds the interface text: `t('English text')` looks the
English up in the current language's table (`src/core/locales/<lang>.ts`),
`tn()` picks an English plural first, and `msg()` marks text defined in
constants. Languages: English, Traditional and Simplified Chinese, Japanese,
Korean, Spanish, Brazilian Portuguese, French and German. The `language`
setting is `auto` or one of those. `auto` matches the browser's first
language: Chinese by region or script (TW, HK, MO and Hant get Traditional),
Portuguese as Brazilian, anything unknown as English. The controller applies it before mounting a
theme and rebuilds the theme when it changes, since a theme builds its frame
once. Dates and numbers use the browser's locale on `auto`, or the chosen
language's. Only our own words are translated: post text, names and the
decoy mail stay as they are. `test/i18n.test.ts` scans `src/` for every
`t()`, `tn()` and `msg()` string and fails when one has no translation, a
translation has different placeholders, or a translation is unused.

To add a language: copy a table in `src/core/locales/`, translate it, and
add it to `LANGS`, `LANG_NAMES` and `TABLES` in `i18n.ts` (and to
`resolveLang` if its browser codes need mapping). Every table is bundled
into the content script, about 9 KB (2 KB compressed) each.

## Keyboard

The controller listens for keys on `window` in the capture phase, before the
site does. It owns the keyboard cursor (`ViewModel.cursorId`, a conversation
id); themes mark that row with `aria-current="true"` and `MailTheme` scrolls
it into view when it moves. While the overlay is up, keys aimed at the hidden
page never reach the site's own handlers, so a stray key cannot like or reply
to a post underneath.

## Search

Themes call `ViewActions.search(text)` from their search box; the controller
keeps the query and puts only matching rows in `ViewModel.inbox`
(`src/core/search.ts`: every word must appear in a post of the conversation,
its author or a quoted post). The unread count ignores the filter, and
`MailTheme` does not load more posts on its own while a search is active.
<kbd>/</kbd> focuses the input inside the theme's `role="search"` element,
so a theme's search box must use that role.

## Picture viewer

Clicking an attachment calls `ViewActions.viewPicture(url)`. The controller
keeps that URL and, while the conversation's pictures are shown, puts
`ViewModel.viewer` (every picture in the conversation, quoted posts
included, and the current index) in the view model. `MailTheme` draws it
with `PictureViewer` from `shared/viewer.ts`, so themes need no code for
it. <kbd>←</kbd>/<kbd>→</kbd> step through, <kbd>u</kbd> or
<kbd>Space</kbd> close it, and opening another conversation, searching or
the decoy (<kbd>Esc</kbd>) close it too.

## Decoy inbox

<kbd>Esc</kbd> makes the controller build its `ViewModel` from
`src/core/decoy.ts` (made-up work mail) instead of the store, so every theme
shows it with no extra code. While the decoy is up, `loadMore`,
`showOriginal` and `refresh` do nothing, so no click leads back to the site.
The flag lives in `sessionStorage` so the decoy survives the page reloads
some sites do on navigation.

## Pictures

Attachments are hidden by default, like remote images in a mail client.
`ViewModel.picturesHidden` tells the theme to draw attachment tiles without
an `<img>` (so nothing is drawn or fetched) and to show the
`picturesBanner` from `shared/parts.ts`. Its button calls
`ViewActions.showPictures()`, which reveals the open conversation's pictures
until the page reloads. The "Show pictures without asking" setting turns
hiding off.

## Why an overlay instead of restyling the site

Social sites ship obfuscated, frequently changing class names. Restyling
their DOM would break constantly. Instead the real page keeps running
underneath a full-screen overlay rendered in a Shadow DOM, and data comes
from the page's own API responses. When a site changes, only its adapter's
parser needs fixing, and fixtures show exactly what changed.

The page underneath still does the work of fetching: `loadMore` scrolls the
real page so its infinite scroll fires, and `openThread` navigates the
site's own router so it fetches replies.

## Why two content scripts

`fetch` and `XMLHttpRequest` can only be patched in the page's own JavaScript
world, so `interceptor.ts` runs with `"world": "MAIN"` at `document_start`.
It cannot use extension APIs, so it forwards payloads with
`window.postMessage`. Because the two scripts start in no guaranteed order,
the interceptor buffers payloads and replays them when the content script
announces it is ready.

## Settings

Stored in `chrome.storage.sync`: whether the disguise is enabled, which
theme each source uses, and whether attached pictures show without asking. The popup edits them; the controller listens for
changes and swaps themes live.

The user's own logo (`src/core/branding.ts`) is kept in `chrome.storage.local`,
since images are too big for sync storage. The settings page (`options.html`,
the same script as the popup) re-draws an upload through a canvas into small
PNGs, so only plain pixels reach the page: an SVG cannot carry script. The
content script accepts only `data:image/png` URLs and passes the logo to themes
as `ViewModel.logoUrl`; themes show it with `LogoSlot` from `shared/parts.ts`.
The controller uses the square version as the tab icon when that option is on.

The same local record holds the account name and address, a custom tab title
and the "[External]" subject tag, so they never sync to other devices.
`normalizeBranding` keeps them as short single lines of plain text. Themes
get `accountName`/`accountEmail` (shown with `AccountSlot`) and
`subjectPrefix`; the controller uses the custom title in place of the
theme's. The decoy inbox never gets the tag.
