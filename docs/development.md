# Development

## Setup

Requires Node 20 or newer.

```sh
npm install
npm run build        # dist/chrome and dist/firefox
npm run watch        # rebuild on change (restart it after editing static/)
npm test             # unit tests (Vitest)
npm run typecheck    # tsc --noEmit
npm run format       # format everything with Prettier
npm run check        # typecheck + format check + tests
npm run preview      # dist/preview/index.html: themes with sample data
node scripts/make-icons.mjs   # icons from assets/brand/*.svg (needs rsvg-convert)
```

## Loading the extension

- **Chrome / Edge:** `chrome://extensions` → Developer mode → Load unpacked →
  `dist/chrome`. After a rebuild, press the reload icon on the extension's
  card, then reload the site's tab.
- **Firefox 140+:** `about:debugging#/runtime/this-firefox` → Load Temporary
  Add-on → `dist/firefox/manifest.json`.

## Debugging

- The overlay is `<div id="socialinbox-root">` with an open shadow root;
  inspect it in the Elements panel.
- Press **Alt+Shift+M** to hide the overlay and see the real page.
- Parse errors are logged with `console.debug('[socialinbox] …')`. Turn on
  the "Verbose" level in the console to see them. Content script logs show
  in the page's console under the extension's context.
- To see what the interceptor captured, run this in the page console:

  ```js
  addEventListener(
    'message',
    (e) => e.data?.type === 'socialinbox:payload' && console.log(e.data.url, JSON.parse(e.data.body)),
  );
  ```

## When a site changes

Usually the parser stops finding posts and the inbox stays on "Loading…".

1. Capture a fresh response from DevTools → Network.
2. Trim and anonymize it into a new fixture (see `adding-a-source.md`).
3. Write a failing test, fix the parser, and keep the old fixture if the old
   shape may still be served to some users.

## Releasing

1. Bump `version` in `package.json` (the build copies it into the manifest)
   and add a section to `CHANGELOG.md`.
2. `npm run check && npm run package` writes
   `dist/socialinbox-<version>-chrome.zip` and `-firefox.zip`.
3. Tag `v<version>` and push the tag. The Release workflow runs the checks,
   builds both zips and attaches them to the GitHub release.
