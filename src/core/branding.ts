// How the disguise looks for this user: their own logo in place of the
// generic "Mail" mark, the account shown in the corner, the tab title and an
// "[External]" subject tag. Kept in chrome.storage.local: images are too big
// for sync storage, and names and addresses should not sync to other devices.

export interface Branding {
  /** PNG data URL, at most LOGO_MAX in size. */
  logo?: string;
  /** Square PNG data URL for the tab icon. */
  icon?: string;
  /** Use `icon` as the tab's favicon while the inbox is showing. */
  logoAsIcon: boolean;
  /** Shown as the signed-in account, e.g. "Alex Chen". */
  accountName?: string;
  /** Shown under the account name, e.g. "alex@example.com". */
  accountEmail?: string;
  /** Replaces the theme's tab title when set. */
  tabTitle?: string;
  /** Prefix subjects with "[External]", as company mail systems do. */
  externalTag: boolean;
}

export const DEFAULT_BRANDING: Branding = { logoAsIcon: true, externalTag: false };
/** Longest name, address or title kept. */
export const TEXT_MAX = 80;
export const EXTERNAL_TAG = '[External] ';
export const LOGO_MAX = { width: 480, height: 96 };
export const ICON_SIZE = 64;

const KEY = 'branding';
const PNG_DATA_URL = /^data:image\/png;base64,[A-Za-z0-9+/=]+$/;

export async function loadBranding(): Promise<Branding> {
  const raw = await chrome.storage.local.get(KEY);
  return normalizeBranding(raw[KEY]);
}

export async function saveBranding(branding: Branding): Promise<void> {
  await chrome.storage.local.set({ [KEY]: branding });
}

export function onBrandingChanged(cb: (b: Branding) => void): void {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[KEY]) cb(normalizeBranding(changes[KEY].newValue));
  });
}

/** Accept only PNG data URLs (what the popup produces), so nothing else can reach the page. */
export function normalizeBranding(raw: unknown): Branding {
  const v = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const png = (x: unknown) => (typeof x === 'string' && PNG_DATA_URL.test(x) ? x : undefined);
  return {
    logo: png(v.logo),
    icon: png(v.icon),
    logoAsIcon: typeof v.logoAsIcon === 'boolean' ? v.logoAsIcon : DEFAULT_BRANDING.logoAsIcon,
    accountName: text(v.accountName),
    accountEmail: text(v.accountEmail),
    tabTitle: text(v.tabTitle),
    externalTag: v.externalTag === true,
  };
}

/** A short single line of plain text, or undefined when empty. */
function text(x: unknown): string | undefined {
  if (typeof x !== 'string') return undefined;
  const s = [...x.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim()].slice(0, TEXT_MAX).join('');
  return s || undefined;
}

/** Scale (width, height) down to fit inside (maxW, maxH), keeping the aspect ratio. Never scales up. */
export function fitWithin(
  width: number,
  height: number,
  maxW: number,
  maxH: number,
): { width: number; height: number } {
  if (width <= 0 || height <= 0) return { width: maxW, height: maxH };
  const scale = Math.min(1, maxW / width, maxH / height);
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}
