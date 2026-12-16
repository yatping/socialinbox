# Chrome Web Store listing

Copy each field into the [developer dashboard](https://chrome.google.com/webstore/devconsole).
Images are in [`assets/`](assets); regenerate them with `npm run store`.

## Package

Upload `dist/socialinbox-<version>-chrome.zip` (from `npm run package`, or
the GitHub release).

## Store listing tab

**Name** (from the manifest): SocialInbox

**Summary** (from the manifest, max 132 characters):

> Read X and Threads as a mail inbox or a code review, with keys to hide it. Runs entirely in your browser; nothing is sent anywhere.

**Description:**

```
Your social feed, disguised as email.

SocialInbox shows your X (Twitter) and Threads feeds as a webmail inbox, so you can catch up on posts in a tab that looks like work.

★ YOUR FEED AS AN INBOX
Each conversation becomes one row: the author is the sender, the first line is the subject and the rest is the preview. Posts you have opened show as read.

★ CONVERSATIONS AS EMAIL THREADS
Open a row to read the post and its replies as messages. Quoted posts appear as forwarded messages, and photos and videos as attachments.

★ THREE LOOKS
• Gmail-style: a clean inbox with tabs and a conversation view.
• Outlook-style: folder pane, message list and reading pane side by side.
• Code review: every conversation is a pull request waiting for your review, and replies are review comments.
Pick a look for each site from the toolbar.

★ PICTURES STAY HIDDEN
Photos show as blank attachments until you choose to show them, one conversation at a time, or turn them on for good in the settings. Click a picture to see it full size.

★ PRESS ESC FOR A DECOY
Someone walking by? Press Esc and a decoy inbox of ordinary work mail (IT notices, meeting updates) takes its place. Press Esc again to come back.

★ ONE SHORTCUT BACK
Press Alt+Shift+M (Option+Shift+M on Mac) to switch between the inbox and the real site. Press it again to go back.

★ KEYBOARD AND SEARCH
Move with j and k, open with Enter, go back with u, and press / to search your feed. The site's own shortcuts are blocked while the inbox shows, so a stray key never likes or posts anything.

★ EVEN THE TAB IS IN DISGUISE
While the inbox is showing, the tab's title and icon look like a mail client. Set your own account name, email address and tab title, and add an [External] tag to subjects if you like.

★ YOUR OWN LOGO
Upload your company's logo in the settings and the inbox shows it in place of the "Mail" mark, and as the tab icon if you like. It stays on your device.

★ NINE LANGUAGES
English, 繁體中文, 简体中文, 日本語, 한국어, Español, Português (Brasil), Français and Deutsch. Posts are never translated.

★ PRIVATE BY DESIGN
• No servers, no accounts, no analytics.
• Your feed is read locally from the page you are already viewing.
• Nothing is ever sent anywhere.
• Open source under the MIT license: https://github.com/yatping/socialinbox

HOW IT WORKS
SocialInbox draws a mail-style view on top of x.com or threads.com and fills it with the posts the site has already loaded in your browser. Opening a conversation or scrolling for older posts uses the site itself, so you see exactly what you would normally see.

Reply and Forward take you to the real site to act on a post.

SocialInbox is an independent project and is not affiliated with, endorsed by or sponsored by Google, Microsoft, Meta or X Corp. Gmail and Outlook are trademarks of their respective owners and are named only to describe the style of each theme.
```

**Category:** Social Networking (under Lifestyle)

**Language:** English

**Graphic assets:**

| Field                         | File                        |
| ----------------------------- | --------------------------- |
| Store icon (128×128)          | `assets/icon-128.png`       |
| Screenshots (1280×800)        | `assets/screenshot-1…5.jpg` |
| Small promo tile (440×280)    | `assets/promo-small.jpg`    |
| Marquee promo tile (1400×560) | `assets/promo-marquee.jpg`  |

**Official URL:** none
**Homepage URL:** https://github.com/yatping/socialinbox
**Support URL:** https://github.com/yatping/socialinbox/issues
**Mature content:** No

## Privacy practices tab

**Single purpose:**

> Shows the user's X (Twitter) and Threads feeds in a webmail-style layout on those sites, with a shortcut to switch back to the original site.

**Permission justification — `storage`:**

> Saves the user's settings: whether the extension is on, which look (Gmail-style, Outlook-style or code review) to use for each site, whether pictures show without asking, the interface language, and an optional logo, account name, email address and tab title the user types in. Everything stays in the browser.

**Permission justification — host permissions (x.com, twitter.com, threads.com, threads.net):**

> The extension runs only on these sites. It reads the feed data the site has already loaded in the page and draws it in a mail-style layout on top of the page. Nothing is sent anywhere.

**Are you using remote code?** No, I am not using remote code.

> All JavaScript is bundled in the package. The extension loads no external scripts and uses no eval.

**Data usage — what user data do you collect?**

Tick **Website content**, and nothing else.

> SocialInbox reads post text, names and images from the supported sites in order to display them. This happens only on the user's device; the data is never transmitted, stored on a server or shared.

Then tick all three certifications:

- I do not sell or transfer user data to third parties, outside of the approved use cases
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- I do not use or transfer user data to determine creditworthiness or for lending purposes

**Privacy policy URL:** https://github.com/yatping/socialinbox/blob/main/PRIVACY.md

## Account tab

**Contact email:** support@orangolabs.com (must be verified in the dashboard)

## Distribution tab

- **Payments:** Free of charge
- **Visibility:** Public
- **Regions:** All regions
