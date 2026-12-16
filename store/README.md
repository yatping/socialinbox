# Store publishing

Live listing: [Chrome Web Store](https://chromewebstore.google.com/detail/socialinbox/fpeaegipegfhcloaemiedcjdfmjheoac)

- [`listing.md`](listing.md): every field for the Chrome Web Store dashboard,
  ready to paste.
- [`assets/`](assets): store icon, screenshots and promo tiles.

Regenerate the images after UI changes with `npm run store` (macOS; needs
Google Chrome). They are rendered from the preview page with made-up sample
posts, so no real accounts appear in them.

## Releasing a new version

1. Bump `version` in `package.json` and update `CHANGELOG.md`.
2. Tag and push (`git tag v<version> && git push --tags`); the Release
   workflow attaches the zips to the GitHub release.
3. In the dashboard, open the item, choose **Package → Upload new package**,
   upload the Chrome zip and submit for review.

## Firefox Add-ons

Listing: https://addons.mozilla.org/en-US/developers/addon/socialinbox/edit
(submitted with 1.2.1). Firefox needs two uploads per version, because the
package is bundled and minified:

1. In the Developer Hub, choose **Upload New Version** and upload
   `socialinbox-<version>-firefox.zip`. Desktop Firefox only.
2. When asked whether source code is needed, answer **Yes** and upload a
   source archive:
   `git archive --format=zip -o dist/socialinbox-<version>-source.zip v<version>`.
3. The reviewer notes from 1.2.1 explain how to build it: `npm ci`, then
   `npm run package`.

The listing text, screenshots and privacy policy are the same as the Chrome
Web Store's (`listing.md`, `assets/`, `PRIVACY.md`).
