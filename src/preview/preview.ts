// Theme preview page for development: renders a theme with sample posts and
// no extension APIs. Query params:
//   theme=<id>        which theme (default: the first)
//   thread=<postId>   open a conversation, e.g. p0
//   now=<ISO time>    pin the clock, and lang=<BCP 47> the locale, for stable screenshots
//   sample=zh         Traditional Chinese sample posts
//   ui=<lang>         interface language, e.g. zh-TW, ja, de (default: follow the browser)
//   pictures=show     show attached pictures without asking
//   decoy=1           start in the decoy inbox
//   logo=demo         a made-up company logo, as if the user had uploaded one
//   account=demo      a made-up account name and address, and the [External] tag
import type { SourceAdapter } from '../core/adapter';
import { DEFAULT_BRANDING } from '../core/branding';
import { LANG_SETTINGS, type LangSetting } from '../core/i18n';
import { PostStore } from '../core/store';
import { Controller } from '../content/controller';
import { themes } from '../themes';
import { samplePosts } from './sample';

const params = new URLSearchParams(location.search);
const pinned = Date.parse(params.get('now') ?? '');
if (Number.isFinite(pinned)) Date.now = () => pinned;
const lang = params.get('lang');
if (lang) useLocale(lang);
const themeId = params.get('theme') ?? Object.keys(themes)[0]!;
const thread = params.get('thread') ?? undefined;

const adapter: SourceAdapter = {
  id: 'preview',
  name: 'Preview',
  matchHost: () => true,
  capture: () => false,
  parse: () => [],
  openThread: () => {},
  closeThread: () => {},
  loadMore: () => {},
  currentPostId: () => thread,
};

if (params.get('decoy') === '1') sessionStorage.setItem('socialinbox:decoy', '1');
else sessionStorage.removeItem('socialinbox:decoy');
const store = new PostStore();
const controller = new Controller(adapter, store, {
  enabled: true,
  themes: { preview: themeId },
  showPictures: params.get('pictures') === 'show',
  language: LANG_SETTINGS.includes(params.get('ui') as LangSetting) ? (params.get('ui') as LangSetting) : 'auto',
});
store.add(samplePosts(Date.now(), params.get('sample') === 'zh' ? 'zh' : 'en'));
const logo = params.get('logo') === 'demo' ? demoLogo() : undefined;
const account = params.get('account') === 'demo';
if (logo || account) {
  controller.setBranding({
    ...DEFAULT_BRANDING,
    ...(logo ? { logo, icon: logo, logoAsIcon: false } : {}),
    ...(account ? { accountName: 'Alex Morgan', accountEmail: 'alex.morgan@example.com', externalTag: true } : {}),
  });
}

/** A made-up wordmark ("Northwind"), drawn on a canvas like an uploaded logo would be. */
function demoLogo(): string {
  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 80;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f766e';
  ctx.beginPath();
  ctx.moveTo(8, 72);
  ctx.lineTo(40, 8);
  ctx.lineTo(72, 72);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#14b8a6';
  ctx.beginPath();
  ctx.moveTo(40, 72);
  ctx.lineTo(60, 32);
  ctx.lineTo(80, 72);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#134e4a';
  ctx.font = '600 44px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('Northwind', 96, 44);
  return canvas.toDataURL('image/png');
}

/** Make number and date formatting default to `lang` instead of the machine's locale. */
function useLocale(lang: string): void {
  const NumberFormat = Intl.NumberFormat;
  Intl.NumberFormat = function (locales?: string | string[], options?: Intl.NumberFormatOptions) {
    return new NumberFormat(locales ?? lang, options);
  } as typeof Intl.NumberFormat;
  for (const name of ['toLocaleString', 'toLocaleDateString', 'toLocaleTimeString'] as const) {
    const original = Date.prototype[name];
    Date.prototype[name] = function (this: Date, locales?: string | string[], options?: Intl.DateTimeFormatOptions) {
      return original.call(this, locales ?? lang, options);
    };
  }
}
