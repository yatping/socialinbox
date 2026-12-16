// Interface language. Only our own words are translated: post text, names and
// the decoy mail stay in their original language.
//
// t('English text') looks the English up in the table for the current
// language. Placeholders are written {name} and filled from `vars`.
// Each language's table is in ./locales/. test/i18n.test.ts fails when a
// t() string has no translation in any of them.

import de from './locales/de';
import es from './locales/es';
import fr from './locales/fr';
import ja from './locales/ja';
import ko from './locales/ko';
import ptBR from './locales/pt-BR';
import zhCN from './locales/zh-CN';
import zhTW from './locales/zh-TW';

export const LANGS = ['en', 'zh-TW', 'zh-CN', 'ja', 'ko', 'es', 'pt-BR', 'fr', 'de'] as const;
export type Lang = (typeof LANGS)[number];
/** What the user picked in the settings; 'auto' follows the browser. */
export type LangSetting = 'auto' | Lang;

export const LANG_SETTINGS: LangSetting[] = ['auto', ...LANGS];

/** Each language's name in itself, for the language menu. */
export const LANG_NAMES: Record<Lang, string> = {
  en: 'English',
  'zh-TW': '繁體中文',
  'zh-CN': '简体中文',
  ja: '日本語',
  ko: '한국어',
  es: 'Español',
  'pt-BR': 'Português (Brasil)',
  fr: 'Français',
  de: 'Deutsch',
};

/** Translations, keyed by the English text. English needs none. */
export const TABLES: Record<Exclude<Lang, 'en'>, Record<string, string>> = {
  'zh-TW': zhTW,
  'zh-CN': zhCN,
  ja,
  ko,
  es,
  'pt-BR': ptBR,
  fr,
  de,
};

/** Languages written without spaces between sentences. */
export function joinsSentences(l: Lang): boolean {
  return l === 'zh-TW' || l === 'zh-CN' || l === 'ja';
}

let current: Lang = 'en';
let locale: string | undefined;

/**
 * Set the interface language. `dateLocale` is what dates and numbers use:
 * undefined (the browser's own) when following the browser, so an en-GB
 * browser keeps its date order.
 */
export function setLang(lang: Lang, dateLocale?: string): void {
  current = lang;
  locale = dateLocale;
}

export function lang(): Lang {
  return current;
}

/** Locale for Intl and toLocale* calls: undefined means the browser's. */
export function dateLocale(): string | undefined {
  return locale;
}

/**
 * The browser's first language, matched to one we have: Chinese by script or
 * region (Traditional for TW, HK, MO and Hant, otherwise Simplified),
 * Portuguese as Brazilian, the others by language. Anything else is English.
 */
export function resolveLang(setting: LangSetting, browser: readonly string[]): Lang {
  if (setting !== 'auto') return setting;
  const tag = (browser[0] ?? '').toLowerCase();
  const base = tag.split('-')[0];
  if (base === 'zh') return /-(tw|hk|mo|hant)\b/.test(tag) ? 'zh-TW' : 'zh-CN';
  if (base === 'pt') return 'pt-BR';
  return (['ja', 'ko', 'es', 'fr', 'de'] as const).find((l) => l === base) ?? 'en';
}

/** Apply a setting: the language, and an explicit date locale only when the user chose one. */
export function useLangSetting(setting: LangSetting, browser: readonly string[]): Lang {
  const l = resolveLang(setting, browser);
  setLang(l, setting === 'auto' ? undefined : l === 'en' ? 'en-US' : l);
  return l;
}

export function t(en: string, vars?: Record<string, string | number>): string {
  const text = (current !== 'en' && TABLES[current][en]) || en;
  return vars ? text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : text;
}

/** Marks text for translation where it is defined; translate it with t() where it is shown. */
export function msg(en: string): string {
  return en;
}

/** English singular/plural, then translated: tn(n, '{n} like', '{n} likes'). */
export function tn(n: number, one: string, many: string, vars?: Record<string, string | number>): string {
  return t(n === 1 ? one : many, { n, ...vars });
}
