import { t } from '../../core/i18n';
import { subjectOf } from '../../core/email';
import type { Theme, ViewActions, ViewModel } from '../../core/theme';
import { PictureViewer, VIEWER_STYLES } from './viewer';

const LOAD_MORE_THRESHOLD_PX = 800;
const RETRY_MS = 2500;

/**
 * Shared plumbing for mail-like themes: styles, the scroll container,
 * keeping scroll position across updates, infinite scroll and restoring the
 * inbox position when coming back from a thread. Subclasses only build DOM.
 */
export abstract class MailTheme implements Theme {
  abstract id: string;
  abstract name: string;
  abstract favicon: string;
  protected abstract styles: string;
  /**
   * True when the inbox list stays on screen while a thread is open (a
   * reading pane). The list then keeps its scroll position and infinite
   * scroll in both views, and the theme renders the thread in updateChrome.
   */
  protected splitView = false;

  protected root!: ShadowRoot;
  protected actions!: ViewActions;
  /** The element whose children are replaced on each update. */
  protected content!: HTMLElement;
  /** The element that scrolls. */
  protected scroller!: HTMLElement;

  private lastView: ViewModel['view'] | undefined;
  private lastThreadKey: string | undefined;
  private lastCursor: string | undefined;
  private viewer?: PictureViewer;
  private inboxScroll = 0;
  private wantMore = true;
  private onScroll = () => {
    const el = this.scroller;
    if (
      (this.splitView || this.lastView === 'inbox') &&
      el.scrollHeight - el.scrollTop - el.clientHeight < LOAD_MORE_THRESHOLD_PX
    ) {
      this.requestMore();
    }
  };

  documentTitle(vm: ViewModel): string {
    if (vm.view === 'thread' && vm.threadRoot) return t('{subject} - Mail', { subject: subjectOf(vm.threadRoot) });
    return vm.unreadCount ? t('Inbox ({n}) - Mail', { n: vm.unreadCount }) : t('Inbox - Mail');
  }

  mount(root: ShadowRoot, actions: ViewActions): void {
    this.root = root;
    this.actions = actions;
    adoptStyles(root, this.styles + VIEWER_STYLES);
    const { shell, content, scroller } = this.buildShell();
    this.content = content;
    this.scroller = scroller;
    scroller.addEventListener('scroll', this.onScroll, { passive: true });
    this.viewer = new PictureViewer(actions);
    root.append(shell, this.viewer.el);
  }

  update(vm: ViewModel): void {
    const threadKey = vm.view === 'thread' ? vm.threadRoot?.conversationId : undefined;
    const switched = !this.splitView && (vm.view !== this.lastView || threadKey !== this.lastThreadKey);
    if (switched && this.lastView === 'inbox') this.inboxScroll = this.scroller.scrollTop;
    const keep = this.scroller.scrollTop;

    const node = vm.view === 'thread' ? this.renderThread(vm) : this.renderInbox(vm);
    this.content.replaceChildren(node);
    this.updateChrome(vm);
    this.viewer?.update(vm.viewer);

    if (!switched) this.scroller.scrollTop = keep;
    else this.scroller.scrollTop = vm.view === 'inbox' ? this.inboxScroll : 0;

    // Follow the keyboard cursor, but only when it moves, so it never fights the user's scrolling.
    if (vm.cursorId !== this.lastCursor || switched) {
      const row = vm.cursorId ? this.content.querySelector('[aria-current="true"]') : null;
      row?.scrollIntoView?.({ block: 'nearest' });
    }

    this.lastView = vm.view;
    this.lastThreadKey = threadKey;
    this.lastCursor = vm.cursorId;
    this.wantMore = true;
    // If the list does not fill the screen yet, ask for more right away.
    // Not while searching: a short list of matches would load the feed forever.
    if ((this.splitView || vm.view === 'inbox') && !vm.loading && !vm.query) queueMicrotask(this.onScroll);
  }

  unmount(): void {
    clearTimeout(this.retry);
    this.scroller?.removeEventListener('scroll', this.onScroll);
    this.root?.replaceChildren();
    if (this.root) this.root.adoptedStyleSheets = [];
  }

  /** Build the persistent frame. `content` is refilled on every update; `scroller` scrolls. */
  protected abstract buildShell(): { shell: HTMLElement; content: HTMLElement; scroller: HTMLElement };
  protected abstract renderInbox(vm: ViewModel): Node;
  protected abstract renderThread(vm: ViewModel): Node;
  /** Update parts of the shell that depend on state, like folder counts. */
  protected updateChrome(_vm: ViewModel): void {}

  private retry = 0;

  private requestMore(): void {
    if (!this.wantMore) return;
    // Re-armed by the next update, or after a pause if the site sent nothing
    // (e.g. it was not ready to load more yet), so a short list keeps filling.
    this.wantMore = false;
    this.actions.loadMore();
    clearTimeout(this.retry);
    this.retry = window.setTimeout(() => {
      this.wantMore = true;
      this.onScroll();
    }, RETRY_MS);
  }
}

function adoptStyles(root: ShadowRoot, css: string): void {
  // Constructable stylesheets are not blocked by the page's style-src CSP.
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    root.adoptedStyleSheets = [sheet];
  } catch {
    const style = document.createElement('style');
    style.textContent = css;
    root.appendChild(style);
  }
}

/** Turn an SVG string into a favicon URL. */
export function svgFavicon(svg: string): string {
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
