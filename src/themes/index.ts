import type { ThemeFactory } from '../core/theme';
import { CodeReviewTheme } from './code-review/theme';
import { GmailStyleTheme } from './gmail-style/theme';
import { OutlookStyleTheme } from './outlook-style/theme';

/** Every theme, keyed by id. The first one is the default. */
export const themes: Record<string, { name: string; create: ThemeFactory }> = {
  'gmail-style': { name: 'Gmail-style', create: () => new GmailStyleTheme() },
  'outlook-style': { name: 'Outlook-style', create: () => new OutlookStyleTheme() },
  'code-review': { name: 'Code review', create: () => new CodeReviewTheme() },
};
