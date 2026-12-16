// Full-size picture viewer shared by every mail theme. The controller owns
// which picture is open (ViewModel.viewer); this only draws it.
import { t } from '../../core/i18n';
import type { ViewActions, ViewModel } from '../../core/theme';
import { h, icon } from './dom';
import { ICONS } from './icons';

export const VIEWER_STYLES = `
.viewer { position: fixed; inset: 0; z-index: 10; background: rgba(20,20,20,.97); display: flex; flex-direction: column; color: #fff; font: 14px system-ui, sans-serif; }
.viewer[hidden] { display: none; }
.viewer-bar { display: flex; align-items: center; gap: 12px; height: 56px; padding: 0 12px 0 20px; flex: none; }
.viewer-bar .spacer { flex: 1; }
.viewer-btn { width: 40px; height: 40px; border-radius: 50%; display: inline-grid; place-items: center; background: none; border: 0; cursor: pointer; }
.viewer-btn:hover { background: rgba(255,255,255,.12); }
.viewer-btn .icon { fill: #fff; width: 24px; height: 24px; }
.viewer-btn[disabled] { opacity: .3; cursor: default; background: none; }
.viewer-stage { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 0 12px 24px; }
.viewer-frame { flex: 1; min-width: 0; height: 100%; display: grid; place-items: center; }
.viewer-frame img { max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 2px; }
.viewer-alt { opacity: .75; max-width: 50%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
`;

export class PictureViewer {
  readonly el: HTMLElement;
  private shown?: string;

  constructor(private actions: ViewActions) {
    this.el = h('div', {
      class: 'viewer',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': t('Picture'),
      hidden: true,
    });
    // A click on the dark backdrop, not on the picture or a button, closes it.
    this.el.addEventListener('click', (e) => {
      const t = e.target as Element;
      if (t === this.el || t.classList.contains('viewer-frame') || t.classList.contains('viewer-stage')) {
        this.actions.viewPicture(undefined);
      }
    });
  }

  update(viewer: ViewModel['viewer']): void {
    const m = viewer?.media[viewer.index];
    if (!viewer || !m) {
      this.el.hidden = true;
      this.el.replaceChildren();
      this.shown = undefined;
      return;
    }
    const key = `${viewer.index}/${viewer.media.length}/${m.url}`;
    if (this.shown === key) return;
    this.shown = key;
    const go = (i: number) => () => this.actions.viewPicture(viewer.media[i]?.url);
    const nav = (path: string, label: string, i: number) =>
      h(
        'button',
        {
          class: 'viewer-btn',
          type: 'button',
          title: label,
          'aria-label': label,
          disabled: i < 0 || i >= viewer.media.length,
          on: { click: go(i) },
        },
        icon(path),
      );
    this.el.replaceChildren(
      h(
        'div',
        { class: 'viewer-bar' },
        h('span', null, t('{i} of {n}', { i: viewer.index + 1, n: viewer.media.length })),
        m.alt ? h('span', { class: 'viewer-alt' }, m.alt) : null,
        m.type === 'video' ? h('span', { class: 'viewer-alt' }, t('Video: open the original to play it')) : null,
        h('span', { class: 'spacer' }),
        h(
          'button',
          {
            class: 'viewer-btn',
            type: 'button',
            title: t('Close'),
            'aria-label': t('Close'),
            on: { click: () => this.actions.viewPicture(undefined) },
          },
          icon(ICONS.close),
        ),
      ),
      h(
        'div',
        { class: 'viewer-stage' },
        nav(ICONS.chevronLeft, t('Previous'), viewer.index - 1),
        h('div', { class: 'viewer-frame' }, h('img', { src: m.url, alt: m.alt ?? '', referrerpolicy: 'no-referrer' })),
        nav(ICONS.chevronRight, t('Next'), viewer.index + 1),
      ),
    );
    this.el.hidden = false;
  }
}
