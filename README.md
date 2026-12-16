<div align="center">

<img src="static/icons/icon128.png" width="72" height="72" alt="">

# SocialInbox

**Read X and Threads in a tab that looks like your work email.**

A browser extension that shows your social feeds as a webmail inbox.
Nothing leaves your browser.

**[Add to Chrome](https://chromewebstore.google.com/detail/socialinbox/fpeaegipegfhcloaemiedcjdfmjheoac)** · [Firefox and other browsers](#install)

[![CI](https://github.com/yatping/socialinbox/actions/workflows/ci.yml/badge.svg)](https://github.com/yatping/socialinbox/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/fpeaegipegfhcloaemiedcjdfmjheoac?label=Chrome%20Web%20Store)](https://chromewebstore.google.com/detail/socialinbox/fpeaegipegfhcloaemiedcjdfmjheoac)
[![Latest release](https://img.shields.io/github/v/release/yatping/socialinbox)](https://github.com/yatping/socialinbox/releases/latest)
![Chrome](https://img.shields.io/badge/Chrome-MV3-4285F4)
![Firefox](https://img.shields.io/badge/Firefox-128%2B-FF7139)

<img src="docs/images/gmail-style-inbox.png" alt="The X home feed shown as a Gmail-style inbox" width="900">

</div>

## Features

- **Your feed as an inbox.** Each conversation becomes one row: the author is
  the sender, the first line is the subject, the rest is the preview.
- **Conversations as email threads.** Open a row to read the post and its
  replies as messages. Quoted posts appear as forwarded messages, and photos
  and videos as attachments.
- **Three looks.** A Gmail-style layout, an Outlook-style layout with a
  folder pane, message list and reading pane, and a code review queue where
  each conversation is a pull request waiting for your review.
- **Pictures stay hidden** until you click **Show pictures**, like images in
  an email from an unknown sender. You can turn this off in the settings.
- **Decoy inbox.** Press <kbd>Esc</kbd> and the feed is replaced by made-up
  work mail (IT notices, meeting updates) in the same look. Press it again to
  come back.
- **Search.** The search box filters the loaded posts by words, people
  (`@handle`) and replies. Press <kbd>/</kbd> to jump to it.
- **Picture viewer.** Click a picture to see it full size, and use
  <kbd>←</kbd>/<kbd>→</kbd> to go through every picture in the conversation.
- **Boss key.** Press <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd> to switch
  between the inbox and the real site.
- **Tab disguise.** While the inbox is showing, the tab's title and icon look
  like a mail client.
- **Your own logo.** Upload a logo in the settings to show it in place of the
  "Mail" mark, and as the tab icon if you like. It stays on your device.
- **Your own account.** Set the name and address shown in the corner, your
  own tab title, and an "[External]" tag on subjects, on the settings page.
  These stay on your device.
- **Nine languages.** English, 繁體中文, 简体中文, 日本語, 한국어, Español,
  Português (Brasil), Français and Deutsch. The interface follows your
  browser's language, or pick one in the settings. Posts are never
  translated.
- **Infinite scroll.** Scroll to the bottom and older posts load, just as on
  the site.
- **Private by design.** No servers, no accounts, no analytics. See the
  [privacy policy](PRIVACY.md).

|              Gmail-style conversation              |           Outlook-style reading pane            |
| :------------------------------------------------: | :---------------------------------------------: |
| ![Gmail-style](docs/images/gmail-style-thread.png) | ![Outlook-style](docs/images/outlook-style.png) |

<p align="center"><img src="docs/images/code-review.png" alt="The same feed in the code review look, as a list of pull requests" width="700"><br><sub>Code review look</sub></p>

<sub>Screenshots use made-up sample posts.</sub>

## Supported sites

| Site        | Gmail-style | Outlook-style | Code review |
| ----------- | :---------: | :-----------: | :---------: |
| X (Twitter) |     ✅      |      ✅       |     ✅      |
| Threads     |     ✅      |      ✅       |     ✅      |

More sites and themes can be added without touching the existing ones; see
[Contributing](#contributing).

## Install

### Chrome, Edge, Brave (recommended)

Install SocialInbox from the
[Chrome Web Store](https://chromewebstore.google.com/detail/socialinbox/fpeaegipegfhcloaemiedcjdfmjheoac). It updates
automatically. Edge and Brave can install from the Chrome Web Store too.

### From a release (no build needed)

1. Download the zip for your browser from the
   [latest release](https://github.com/yatping/socialinbox/releases/latest).
2. **Chrome, Edge, Brave:** unzip it, open `chrome://extensions`, turn on
   **Developer mode**, click **Load unpacked** and choose the unzipped folder.
3. **Firefox 128+:** open `about:debugging#/runtime/this-firefox`, click
   **Load Temporary Add-on** and choose the zip (or its `manifest.json`).

### From source

```sh
git clone https://github.com/yatping/socialinbox.git
cd socialinbox
npm install
npm run build   # outputs dist/chrome and dist/firefox
```

Then load `dist/chrome` or `dist/firefox` as above.

## Usage

Open [x.com](https://x.com) or [threads.com](https://www.threads.com) as
usual. The page opens as an inbox.

- Click a row to open the conversation, and the back arrow to return.
- Press <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>
  (<kbd>⌥</kbd>+<kbd>⇧</kbd>+<kbd>M</kbd> on macOS) to show the real site, and
  again to go back to the inbox.
- Press <kbd>Esc</kbd> to show made-up work mail instead of your feed, and
  again to bring the feed back. It stays up if the page reloads.
- Keyboard: <kbd>j</kbd>/<kbd>k</kbd> (or <kbd>↓</kbd>/<kbd>↑</kbd>) move
  between conversations, <kbd>Enter</kbd> or <kbd>o</kbd> opens one,
  <kbd>u</kbd> goes back to the inbox, <kbd>/</kbd> searches and <kbd>Space</kbd> shows or hides a
  conversation's pictures. Inside a conversation, <kbd>j</kbd>/<kbd>k</kbd>
  open the next or previous one. The site's own shortcuts are off while the
  inbox is showing.
- **Reply**, **Forward** and the open-in-new icon switch to the real site, so
  you can act on the post there.
- Click the toolbar icon to pick a theme for each site or turn SocialInbox off.
- Choose **Upload…** next to Logo (or open the extension's options) to use your
  own logo.

## How it works

The real site keeps running underneath a full-screen overlay drawn in a
Shadow DOM. A small script reads the feed data the site already downloads,
turns it into a common post format, and a theme draws it as mail. Opening a
conversation or loading older posts drives the real site, so it fetches
exactly what it normally would.

The parts are independent: **sources** know a site and **themes** know a
look. Any source works with any theme. Details are in
[docs/architecture.md](docs/architecture.md).

## FAQ

**Is my data sent anywhere?**
No. The extension makes no network requests of its own. It only reads what
the site already sent to your browser. See [PRIVACY.md](PRIVACY.md).

**Can I post, like or reply from the inbox?**
Not yet. Reply and Forward take you to the real site. Native actions are on
the [roadmap](docs/plan.md).

**The inbox is stuck on "Loading…".**
The site probably changed its internal data format. Please open a
[Site changed](https://github.com/yatping/socialinbox/issues/new?template=site_changed.yml)
issue. Press the boss key to keep using the real site in the meantime.

**Does it work on mobile?**
No, it targets desktop Chrome, Edge, Brave and Firefox.

## Contributing

Contributions are welcome, especially fixes for sites that changed, new
sites and new themes. Start with [CONTRIBUTING.md](CONTRIBUTING.md), then:

- [Adding a source](docs/adding-a-source.md) (a new site)
- [Adding a theme](docs/adding-a-theme.md) (a new look)
- [Development](docs/development.md) (building, debugging, previewing themes)

Please follow the [Code of Conduct](CODE_OF_CONDUCT.md), and report security
issues privately as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © Patrick Ng

SocialInbox is an independent project. It is not affiliated with, endorsed
by or sponsored by Google, Microsoft, Meta or X Corp. Gmail and Outlook are
trademarks of their respective owners and are named only to describe the
style of each theme.
