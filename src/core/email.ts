// How a post is presented as an email. Shared by every theme so they agree.
import { dateLocale, t, tn } from './i18n';
import type { Metrics, Post } from './model';

const SUBJECT_MAX = 90;

/** The first line of the post, trimmed to a subject-like length. */
export function subjectOf(post: Post): string {
  return split(post).subject;
}

/** What follows the subject, on one line. A cut-off first line continues here. */
export function snippetOf(post: Post): string {
  return split(post).rest.replace(/\s+/g, ' ').trim();
}

function split(post: Post): { subject: string; rest: string } {
  const text = cleanText(post.text);
  if (!text) {
    return {
      subject: post.media.length
        ? t('{kind} from {name}', { kind: mediaLabel(post), name: post.author.name })
        : t('(no subject)'),
      rest: '',
    };
  }
  const nl = text.indexOf('\n');
  const first = (nl === -1 ? text : text.slice(0, nl)).trim();
  const after = nl === -1 ? '' : text.slice(nl + 1);
  const chars = [...first];
  if (chars.length <= SUBJECT_MAX) return { subject: first, rest: after };
  // Cut at a word boundary when there is one reasonably close to the limit.
  let cut = SUBJECT_MAX - 1;
  const space = chars.lastIndexOf(' ', cut);
  if (space > SUBJECT_MAX * 0.6) cut = space;
  return {
    subject: `${chars.slice(0, cut).join('').trimEnd()}…`,
    rest: `${chars.slice(cut).join('').trimStart()} ${after}`,
  };
}

/** Label for the inbox date column, in the style of webmail clients. */
export function shortDate(ts: number, now: number = Date.now()): string {
  const d = new Date(ts);
  const n = new Date(now);
  if (sameDay(d, n)) return d.toLocaleTimeString(dateLocale(), { hour: 'numeric', minute: '2-digit' });
  if (d.getFullYear() === n.getFullYear()) {
    return d.toLocaleDateString(dateLocale(), { month: 'short', day: 'numeric' });
  }
  return d.toLocaleDateString(dateLocale(), { year: '2-digit', month: 'numeric', day: 'numeric' });
}

/** Full timestamp for the message header, e.g. "Tue, Dec 9, 2026, 3:04 PM (2 hours ago)". */
export function longDate(ts: number, now: number = Date.now()): string {
  const d = new Date(ts);
  const abs = d.toLocaleString(dateLocale(), {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${abs} (${relative(ts, now)})`;
}

export function relative(ts: number, now: number = Date.now()): string {
  const s = Math.max(0, Math.round((now - ts) / 1000));
  if (s < 60) return t('just now');
  const units: [number, string, string][] = [
    [60 * 60 * 24 * 365, '{n} year ago', '{n} years ago'],
    [60 * 60 * 24 * 30, '{n} month ago', '{n} months ago'],
    [60 * 60 * 24 * 7, '{n} week ago', '{n} weeks ago'],
    [60 * 60 * 24, '{n} day ago', '{n} days ago'],
    [60 * 60, '{n} hour ago', '{n} hours ago'],
    [60, '{n} minute ago', '{n} minutes ago'],
  ];
  for (const [size, one, many] of units) {
    if (s >= size) return tn(Math.floor(s / size), one, many);
  }
  return t('just now');
}

/** "@handle" style address shown next to the sender name. */
export function addressOf(post: Post): string {
  return `@${post.author.handle}`;
}

/** Initials for avatar fallbacks. */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const chars = parts.length > 1 ? [parts[0]![0], parts[parts.length - 1]![0]] : [...(parts[0] ?? '?')].slice(0, 1);
  return chars.join('').toUpperCase();
}

/** A stable colour for a sender, for avatar fallbacks. */
export function colorFor(key: string): string {
  let h = 0;
  for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return `hsl(${h % 360} 45% 45%)`;
}

/**
 * Engagement as a quiet metadata line, e.g. "171 likes · 6 reposts · 3 replies · 1.5K views".
 * Zero and unknown counts are left out; returns '' when there is nothing to show.
 */
export function statsOf(m: Metrics): string {
  const parts: string[] = [];
  const add = (n: number | undefined, one: string, many: string) => {
    if (n) parts.push(t(n === 1 ? one : many, { n: compactNumber(n) }));
  };
  add(m.likes, '{n} like', '{n} likes');
  add(m.reposts, '{n} repost', '{n} reposts');
  add(m.replies, '{n} reply', '{n} replies');
  add(m.views, '{n} view', '{n} views');
  return parts.join(' · ');
}

export function compactNumber(n: number | undefined): string {
  if (n === undefined) return '';
  return new Intl.NumberFormat(dateLocale(), { notation: 'compact', maximumFractionDigits: 1 }).format(n);
}

function mediaLabel(post: Post): string {
  const kinds = new Set(post.media.map((m) => m.type));
  if (kinds.has('video')) return t('Video');
  return post.media.length > 1 ? t('Photos') : t('Photo');
}

function cleanText(text: string): string {
  return text.replace(/\r\n?/g, '\n').trim();
}

function sameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
