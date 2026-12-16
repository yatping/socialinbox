// Renders Chrome Web Store assets into store/assets/:
//   screenshot-1..5.jpg (1280x800), promo-small.jpg (440x280),
//   promo-marquee.jpg (1400x560) and icon-128.png.
// UI captures come from the preview page (made-up sample posts) via headless
// Chrome, then get laid into designed slides.
// Usage: node scripts/store-assets.mjs   (macOS: uses Google Chrome and sips)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const out = path.join(root, 'store/assets');
const work = path.join(root, 'dist/store-work');

// build.mjs empties dist/, so it must run before anything else writes there.
execFileSync('node', ['scripts/build.mjs'], { stdio: 'ignore' });
execFileSync('node', ['scripts/preview.mjs'], { stdio: 'ignore' });
rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
mkdirSync(out, { recursive: true });

// Headless Chrome sometimes renders a viewport shorter than --window-size,
// leaving a blank strip at the bottom. Fixed-size pages are therefore drawn in
// an iframe with PAD/2 of space above and below, and sips (which always crops
// from the centre) cuts back to exactly width x height.
const PAD = 200;
let frames = 0;
function framed(url, width, height) {
  const wrapper = path.join(work, `frame-${frames++}.html`);
  writeFileSync(
    wrapper,
    `<!DOCTYPE html><html><body style="margin:0;padding-top:${PAD / 2}px">` +
      `<iframe src="${url}" width="${width}" height="${height}" style="border:0;display:block"></iframe></body></html>`,
  );
  return `file://${wrapper}`;
}
function cropTo(png, width, height) {
  execFileSync('sips', ['--cropToHeightWidth', String(height), String(width), png], { stdio: 'ignore' });
}

let shots = 0;
function shoot(url, file, width, height, scale = 1, transparent = false, fixed = false) {
  // A fresh profile per capture, so no window state carries over between captures.
  const profile = path.join(work, `profile-${shots++}`);
  const args = [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    `--window-size=${width},${fixed ? height + PAD : height}`,
    `--force-device-scale-factor=${scale}`,
    '--virtual-time-budget=2500',
    '--allow-file-access-from-files',
    '--lang=en-US',
    `--user-data-dir=${profile}`,
    `--screenshot=${file}`,
  ];
  if (transparent) args.push('--default-background-color=00000000');
  execFileSync(CHROME, [...args, fixed ? framed(url, width, height) : url], { stdio: 'ignore' });
  if (!existsSync(file)) throw new Error(`Chrome did not write ${file}`);
  if (fixed) cropTo(file, width * scale, height * scale);
}

// A fixed weekday afternoon, so rows show times like a busy inbox.
const NOW = '2026-12-09T15:30:00';
// Store visitors are mostly US English: "5.4K views", US-style dates.
const preview = (q) => `file://${root}/dist/preview/index.html?${q}&now=${NOW}&lang=en-US`;
const file = (p) => `file://${p}`;

// 1. Raw UI captures at 2x for crisp downscaling.
const ui = {
  inbox: path.join(work, 'ui-inbox.png'),
  thread: path.join(work, 'ui-thread.png'),
  outlook: path.join(work, 'ui-outlook.png'),
  review: path.join(work, 'ui-review.png'),
  decoy: path.join(work, 'ui-decoy.png'),
};
shoot(preview('theme=gmail-style'), ui.inbox, 1440, 900, 2);
shoot(preview('theme=gmail-style&thread=p0'), ui.thread, 1440, 900, 2);
shoot(preview('theme=outlook-style&thread=p0'), ui.outlook, 1440, 900, 2);
shoot(preview('theme=code-review'), ui.review, 1440, 900, 2);
shoot(preview('theme=gmail-style&decoy=1'), ui.decoy, 1440, 900, 2);

// 2. Slides.
const ICON = file(path.join(root, 'static/icons/icon128.png'));
const FONT = `-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif`;

const base = (w, h, bg, body) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
* { box-sizing: border-box; margin: 0; }
html, body { width: ${w}px; height: ${h}px; overflow: hidden; }
body { font-family: ${FONT}; background: ${bg}; color: #fff; -webkit-font-smoothing: antialiased; position: relative; }
.glow { position: absolute; border-radius: 50%; filter: blur(90px); opacity: .55; }
h1 { font-size: 50px; line-height: 1.08; font-weight: 800; letter-spacing: -1.2px; }
p.sub { font-size: 22px; line-height: 1.4; color: rgba(255,255,255,.82); font-weight: 450; }
.window { position: absolute; border-radius: 14px; overflow: hidden; background: #fff;
  box-shadow: 0 40px 80px rgba(8, 12, 40, .45), 0 0 0 1px rgba(255,255,255,.12); }
.chrome { height: 46px; background: #dfe3ea; display: flex; align-items: flex-end; padding: 0 14px; gap: 12px; }
.dots { display: flex; gap: 8px; align-self: center; }
.dots i { width: 12px; height: 12px; border-radius: 50%; display: block; }
.tab { height: 36px; background: #fff; border-radius: 10px 10px 0 0; padding: 0 16px; display: flex; align-items: center; gap: 9px;
  font-size: 13px; color: #333; min-width: 230px; }
.tab img { width: 16px; height: 16px; }
.shot { display: block; width: 100%; }
.badge { align-self: flex-start; display: inline-flex; align-items: center; gap: 10px; font-size: 17px; font-weight: 650; color: rgba(255,255,255,.9);
  background: rgba(255,255,255,.12); border: 1px solid rgba(255,255,255,.18); padding: 7px 14px; border-radius: 999px; margin-bottom: 22px; }
.badge img { width: 22px; height: 22px; border-radius: 5px; }
kbd { display: inline-grid; place-items: center; min-width: 74px; height: 74px; padding: 0 20px; border-radius: 16px; font: 700 30px ${FONT};
  color: #1d2340; background: linear-gradient(#fff, #e9ecf5); box-shadow: 0 6px 0 #b8bfd6, 0 14px 30px rgba(0,0,0,.3); }
.plus { font-size: 34px; font-weight: 700; color: rgba(255,255,255,.75); margin: 0 14px; }
</style></head><body>${body}</body></html>`;

const MAIL_FAVICON = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="2" y="6" width="28" height="20" rx="3" fill="#1a73e8"/><path d="M4 9l12 9 12-9" fill="none" stroke="#fff" stroke-width="2.5"/></svg>',
)}`;
const OUTLOOK_FAVICON = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="7" width="26" height="18" rx="2" fill="#0f6cbd"/><path d="M3 9l13 9 13-9" fill="none" stroke="#fff" stroke-width="2.2"/></svg>',
)}`;
const REVIEW_FAVICON = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#24292f"/><circle cx="10" cy="9" r="3" fill="none" stroke="#3fb950" stroke-width="2.4"/><circle cx="10" cy="23" r="3" fill="none" stroke="#3fb950" stroke-width="2.4"/><circle cx="22" cy="23" r="3" fill="none" stroke="#3fb950" stroke-width="2.4"/><path d="M10 12v8M22 20v-7a3 3 0 0 0-3-3h-4" fill="none" stroke="#3fb950" stroke-width="2.4"/></svg>',
)}`;

const browser = (img, tabTitle, favicon, style) => `<div class="window" style="${style}">
  <div class="chrome"><div class="dots"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i></div>
  <div class="tab"><img src="${favicon}">${tabTitle}</div></div>
  <img class="shot" src="${file(img)}"></div>`;

const badge = `<div class="badge"><img src="${ICON}">SocialInbox</div>`;
const BG = {
  blue: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 55%, #38bdf8 100%)',
  indigo: 'linear-gradient(135deg, #312e81 0%, #4f46e5 60%, #818cf8 100%)',
  teal: 'linear-gradient(135deg, #0f3d5e 0%, #0f6cbd 55%, #2dd4bf 100%)',
  night: 'linear-gradient(135deg, #0b1023 0%, #1b2559 60%, #3b4cca 100%)',
  violet: 'linear-gradient(135deg, #2e1065 0%, #6d28d9 55%, #c084fc 100%)',
};
const glows = (a, b) =>
  `<div class="glow" style="width:520px;height:520px;left:-160px;top:-200px;background:${a}"></div>
   <div class="glow" style="width:620px;height:620px;right:-220px;bottom:-260px;background:${b}"></div>`;

const headline = (title, sub, extra = '') =>
  `<div style="position:absolute;left:0;right:0;top:58px;text-align:center;padding:0 90px">${badge}<h1>${title}</h1>
   <p class="sub" style="margin-top:14px">${sub}</p>${extra}</div>`;

const slides = [
  [
    'screenshot-1',
    base(
      1280,
      800,
      BG.blue,
      glows('#60a5fa', '#22d3ee') +
        headline(
          'Your social feed, disguised as email',
          'Read X and Threads in a Gmail-style inbox. Nothing leaves your browser.',
        ) +
        browser(ui.inbox, 'Inbox (22) - Mail', MAIL_FAVICON, 'left:120px;top:330px;width:1040px'),
    ),
  ],
  [
    'screenshot-2',
    base(
      1280,
      800,
      BG.indigo,
      glows('#a5b4fc', '#f0abfc') +
        headline(
          'Conversations read like email threads',
          'Replies become messages. Pictures stay hidden until you choose to show them.',
        ) +
        browser(ui.thread, 'Sunrise hike before work - Mail', MAIL_FAVICON, 'left:120px;top:330px;width:1040px'),
    ),
  ],
  [
    'screenshot-3',
    base(
      1280,
      800,
      BG.teal,
      glows('#7dd3fc', '#5eead4') +
        headline('Three looks to choose from', 'Gmail-style, Outlook-style, or every conversation as a pull request.') +
        browser(ui.outlook, 'Mail - Inbox (21)', OUTLOOK_FAVICON, 'left:60px;top:320px;width:780px') +
        browser(ui.review, 'Review requests (22)', REVIEW_FAVICON, 'left:440px;top:400px;width:780px'),
    ),
  ],
  [
    'screenshot-4',
    base(
      1280,
      800,
      BG.night,
      glows('#6366f1', '#0ea5e9') +
        `<div style="position:absolute;left:84px;top:0;bottom:0;width:470px;display:flex;flex-direction:column;justify-content:center">
          ${badge}
          <h1>Someone walking by? Press Esc</h1>
          <p class="sub" style="margin:18px 0 40px">A decoy inbox of ordinary work mail takes its place. Press it again to come back.</p>
          <div style="display:flex;align-items:center;gap:22px"><kbd>Esc</kbd><span class="sub" style="font-size:20px">Decoy inbox</span></div>
          <div style="display:flex;align-items:center;margin-top:30px"><kbd>Alt</kbd><span class="plus">+</span><kbd>Shift</kbd><span class="plus">+</span><kbd>M</kbd></div>
          <p class="sub" style="font-size:20px;margin-top:14px">Switch to the real site and back</p>
        </div>` +
        browser(ui.decoy, 'Inbox (3) - Mail', MAIL_FAVICON, 'left:610px;top:150px;width:860px'),
    ),
  ],
  [
    'screenshot-5',
    base(
      1280,
      800,
      BG.violet,
      glows('#c4b5fd', '#f9a8d4') +
        headline(
          'Private by design',
          'Everything happens on your device, in the page you are already viewing.',
        ).replace('top:58px', 'top:110px') +
        `<div style="position:absolute;left:0;right:0;bottom:64px;text-align:center;font-size:20px;color:rgba(255,255,255,.75);letter-spacing:.2px">github.com/yatping/socialinbox</div>
        <div style="position:absolute;left:110px;right:110px;top:400px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
          ${[
            [
              'M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z',
              'No servers',
              'No accounts, no backend. Your feed is read locally from the page.',
            ],
            [
              'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM3 3l18 18',
              'No tracking',
              'No analytics, no ads and no data ever sent anywhere.',
            ],
            [
              'M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16',
              'Open source',
              'MIT licensed. Read every line of code on GitHub.',
            ],
          ]
            .map(
              ([
                d,
                t,
                s,
              ]) => `<div style="background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);border-radius:22px;padding:34px 30px;backdrop-filter:blur(8px)">
              <svg viewBox="0 0 24 24" width="46" height="46" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>
              <div style="font-size:28px;font-weight:750;margin:18px 0 10px">${t}</div>
              <div style="font-size:19px;line-height:1.45;color:rgba(255,255,255,.82)">${s}</div></div>`,
            )
            .join('')}
        </div>`,
    ),
  ],
  [
    'promo-small',
    base(
      440,
      280,
      BG.blue,
      `<div class="glow" style="width:300px;height:300px;right:-120px;top:-120px;background:#22d3ee;filter:blur(60px)"></div>
      <div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:0 34px">
        <img src="${ICON}" style="width:58px;height:58px;border-radius:14px;box-shadow:0 10px 24px rgba(0,0,0,.25)">
        <div style="font-size:36px;font-weight:800;letter-spacing:-.8px;margin-top:16px">SocialInbox</div>
        <div style="font-size:18px;color:rgba(255,255,255,.85);margin-top:6px;line-height:1.35">Your social feed,<br>disguised as email.</div>
      </div>`,
    ),
  ],
  [
    'promo-marquee',
    base(
      1400,
      560,
      BG.blue,
      glows('#60a5fa', '#22d3ee') +
        `<div style="position:absolute;left:90px;top:0;bottom:0;width:470px;display:flex;flex-direction:column;justify-content:center">
          ${badge}<h1 style="font-size:54px">Your social feed, disguised as email</h1>
          <p class="sub" style="margin-top:16px">X and Threads as a mail inbox or a code review. One key to hide it.</p></div>` +
        browser(ui.inbox, 'Inbox (22) - Mail', MAIL_FAVICON, 'left:610px;top:80px;width:900px'),
    ),
  ],
];

for (const [name, html] of slides) {
  const htmlPath = path.join(work, `${name}.html`);
  writeFileSync(htmlPath, html);
  const [w, h] = name === 'promo-small' ? [440, 280] : name === 'promo-marquee' ? [1400, 560] : [1280, 800];
  const png = path.join(work, `${name}.png`);
  shoot(file(htmlPath), png, w, h, 1, false, true);
  // The store wants opaque images; JPEG has no alpha channel.
  execFileSync(
    'sips',
    ['-s', 'format', 'jpeg', '-s', 'formatOptions', '92', png, '--out', path.join(out, `${name}.jpg`)],
    {
      stdio: 'ignore',
    },
  );
}

// 3. Store icon: 96px artwork centred in a transparent 128px canvas.
const iconHtml = path.join(work, 'icon.html');
writeFileSync(
  iconHtml,
  `<!DOCTYPE html><html><body style="margin:0;width:128px;height:128px;display:grid;place-items:center;background:transparent">
  <img src="${ICON}" style="width:96px;height:96px"></body></html>`,
);
shoot(file(iconHtml), path.join(out, 'icon-128.png'), 128, 128, 1, true);

console.log(`Wrote store assets to ${path.relative(root, out)}/`);
