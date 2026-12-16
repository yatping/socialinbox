import { LANG_SETTINGS, type LangSetting } from './i18n';

export interface Settings {
  enabled: boolean;
  /** Theme id per source id. */
  themes: Record<string, string>;
  /** Show attached pictures without asking. Off by default, so nothing eye-catching appears by surprise. */
  showPictures: boolean;
  /** Interface language; 'auto' follows the browser. Posts are never translated. */
  language: LangSetting;
}

export const DEFAULT_THEME = 'gmail-style';

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  themes: {},
  showPictures: false,
  language: 'auto',
};

export function themeFor(settings: Settings, sourceId: string): string {
  return settings.themes[sourceId] ?? DEFAULT_THEME;
}

export async function loadSettings(): Promise<Settings> {
  const raw = await chrome.storage.sync.get(DEFAULT_SETTINGS as unknown as Record<string, unknown>);
  return normalize(raw);
}

export async function saveSettings(patch: Partial<Settings>): Promise<void> {
  await chrome.storage.sync.set(patch);
}

export function onSettingsChanged(cb: (s: Settings) => void): void {
  chrome.storage.onChanged.addListener((_changes, area) => {
    if (area === 'sync') void loadSettings().then(cb);
  });
}

export function normalize(raw: Record<string, unknown>): Settings {
  return {
    enabled: typeof raw.enabled === 'boolean' ? raw.enabled : DEFAULT_SETTINGS.enabled,
    themes: typeof raw.themes === 'object' && raw.themes !== null ? (raw.themes as Record<string, string>) : {},
    showPictures: typeof raw.showPictures === 'boolean' ? raw.showPictures : DEFAULT_SETTINGS.showPictures,
    language: LANG_SETTINGS.includes(raw.language as LangSetting) ? (raw.language as LangSetting) : 'auto',
  };
}
