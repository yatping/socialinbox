// Building blocks both mail themes use for post content.
import { dateLocale, t } from '../../core/i18n';
import { colorFor, initials, statsOf } from '../../core/email';
import type { Author, Media, Post } from '../../core/model';
import { h, icon, richText } from './dom';
import { ICONS } from './icons';

export function avatar(author: Author, cls = 'avatar'): HTMLElement {
  const base = cls.split(' ')[0];
  const fallback = h(
    'span',
    { class: `${cls} ${base}-fallback`, style: `background:${colorFor(author.handle)}` },
    initials(author.name),
  );
  if (!author.avatarUrl) return fallback;
  const img = h('img', { class: cls, src: author.avatarUrl, alt: '', referrerpolicy: 'no-referrer', loading: 'lazy' });
  img.addEventListener('error', () => img.replaceWith(fallback), { once: true });
  return img;
}

interface BodyClasses {
  text: string;
  quote: string;
  attachments: string;
  stats?: string;
}

/**
 * Post body: text, a forwarded-message block for quotes, attachments and a
 * quiet stats line. With `hidePictures`, attachments are listed by name only.
 */
export function body(post: Post, cls: BodyClasses, hidePictures = false, onOpen?: (m: Media) => void): HTMLElement {
  const stats = cls.stats ? statsOf(post.metrics) : '';
  return h(
    'div',
    null,
    post.text ? h('div', { class: cls.text }, richText(post.text)) : null,
    post.quoted ? quoteBlock(post.quoted, cls, hidePictures, onOpen) : null,
    post.media.length ? attachments(post.media, cls.attachments, hidePictures, onOpen) : null,
    stats ? h('div', { class: cls.stats }, stats) : null,
  );
}

/** True when any post (or a post it quotes) has attachments. */
export function hasPictures(posts: Post[]): boolean {
  return posts.some((p) => p.media.length > 0 || (p.quoted?.media.length ?? 0) > 0);
}

/**
 * The "pictures are hidden" notice mail clients show for remote images.
 * `cls` is the banner's class; its button gets `${cls}-btn`.
 */
export function picturesBanner(cls: string, onShow: () => void): HTMLElement {
  return h(
    'div',
    { class: cls, role: 'status' },
    icon(ICONS.image, 'icon small'),
    h('span', null, t('Pictures in this conversation are hidden.')),
    h('button', { class: `${cls}-btn`, type: 'button', on: { click: onShow } }, t('Show pictures')),
  );
}

function quoteBlock(q: Post, cls: BodyClasses, hidePictures: boolean, onOpen?: (m: Media) => void): HTMLElement {
  return h(
    'div',
    { class: cls.quote },
    h('div', null, t('---------- Forwarded message ---------')),
    h('div', null, t('From: '), h('b', null, q.author.name), ` <@${q.author.handle}>`),
    h('div', null, t('Date: {date}', { date: new Date(q.createdAt).toLocaleString(dateLocale()) })),
    h('br'),
    q.text ? h('div', { class: cls.text }, richText(q.text)) : null,
    q.media.length ? attachments(q.media, cls.attachments, hidePictures, onOpen) : null,
  );
}

/**
 * Attachment tiles. Hidden tiles have no `<img>` at all, so nothing is drawn
 * (or fetched) until the user asks for pictures.
 */
export function attachments(media: Media[], cls: string, hidden = false, onOpen?: (m: Media) => void): HTMLElement {
  return h(
    'div',
    { class: cls },
    media.map((m, i) => {
      const name = h('span', { class: `${cls}-name` }, icon(ICONS.image, 'icon small'), fileName(m, i));
      if (hidden) {
        return h(
          'span',
          { class: `${cls}-item ${cls}-hidden`, title: fileName(m, i) },
          h('span', { class: `${cls}-blank` }, icon(ICONS.image, 'icon big')),
          name,
        );
      }
      return h(
        'a',
        {
          class: `${cls}-item`,
          href: m.url,
          target: '_blank',
          rel: 'noopener noreferrer',
          title: m.alt ?? '',
          // Open in the viewer; the plain link still works for middle-click and "open in new tab".
          on: onOpen
            ? {
                click: (e: Event) => {
                  const me = e as MouseEvent;
                  if (me.button !== 0 || me.ctrlKey || me.metaKey || me.shiftKey) return;
                  e.preventDefault();
                  onOpen(m);
                },
              }
            : undefined,
        },
        h('img', { src: m.url, alt: m.alt ?? '', referrerpolicy: 'no-referrer', loading: 'lazy' }),
        name,
      );
    }),
  );
}

/** A plausible attachment file name, e.g. "IMG_0001.jpg". */
export function fileName(m: Media, i: number): string {
  const n = String(i + 1).padStart(4, '0');
  return m.type === 'video' ? `VID_${n}.mp4` : m.type === 'gif' ? `ANIM_${n}.gif` : `IMG_${n}.jpg`;
}

/**
 * The account circle in a theme's top bar: initials of the account the user
 * set on the settings page, or the theme's placeholder letters.
 */
export class AccountSlot {
  readonly el: HTMLElement;

  constructor(
    cls: string,
    private placeholder: string,
    private letters: 1 | 2,
  ) {
    this.el = h('span', { class: cls }, placeholder);
  }

  set(name: string | undefined, email: string | undefined): void {
    const who = name || email?.split('@')[0];
    const text = who ? initials(who).slice(0, this.letters) : this.placeholder;
    if (this.el.textContent !== text) this.el.textContent = text;
    const label = [name, email].filter(Boolean).join('\n');
    if (label) this.el.title = label;
    else this.el.removeAttribute('title');
  }
}

/**
 * The brand area in a theme's top bar: the theme's default mark, or the
 * user's uploaded logo when there is one.
 */
export class LogoSlot {
  readonly el: HTMLElement;
  private shown: string | undefined | null = null;

  constructor(
    cls: string,
    private fallback: () => Node[],
  ) {
    this.el = h('span', { class: cls });
    this.set(undefined);
  }

  set(url: string | undefined): void {
    if (url === this.shown) return;
    this.shown = url;
    this.el.replaceChildren(
      ...(url ? [h('img', { class: 'custom-logo', src: url, alt: t('Logo') })] : this.fallback()),
    );
  }
}
