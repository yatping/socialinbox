// Theme preview page for development: renders a theme with sample posts and
// no extension APIs. Query params: ?theme=<id>&thread=<postId>&now=<ISO time>&lang=<BCP 47>&logo=demo
// (`decoy=1` starts in the decoy inbox; `pictures=show` shows attached pictures without asking; `sample=zh` uses Traditional Chinese posts; `logo=demo` shows a made-up company logo, as if the user had uploaded one).
// (`now` pins the clock and `lang` the formatting locale, for stable screenshots).
import type { SourceAdapter } from '../core/adapter';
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
});
store.add(samplePosts(Date.now(), params.get('sample') === 'zh' ? 'zh' : 'en'));
if (params.get('logo') === 'demo') {
  const logo = demoLogo();
  controller.setBranding({ logo, icon: logo, logoAsIcon: false });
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
