import type { SourceAdapter } from '../core/adapter';
import { DEFAULT_BRANDING, EXTERNAL_TAG, type Branding } from '../core/branding';
import { DECOY_UNREAD, decoyPosts } from '../core/decoy';
import { useLangSetting } from '../core/i18n';
import type { Media, Post } from '../core/model';
import { matches } from '../core/search';
import { themeFor, type Settings } from '../core/settings';
import type { PostStore } from '../core/store';
import type { InboxRow, Theme, ViewActions, ViewModel } from '../core/theme';
import { themes } from '../themes';

const HOST_ID = 'socialinbox-root';
/**
 * After a page load, how long an empty inbox (or a conversation whose post has
 * not arrived) still counts as loading. Sites like Threads reload the page when
 * a conversation is opened or closed, and their data lands a second or two later.
 */
export const SETTLE_MS = 6000;

/** Owns the overlay: which theme is mounted, inbox vs thread, the boss key and the tab disguise. */
export class Controller {
  private host?: HTMLElement;
  private shadow?: ShadowRoot;
  private theme?: Theme;
  /** Theme id plus language: a new language rebuilds the theme, since its frame is built once. */
  private themeKey?: string;
  private visible = true;
  private view: ViewModel['view'] = 'inbox';
  private threadPostId?: string;
  private read = loadRead();
  /** Conversations whose pictures the user chose to show, for this page's lifetime. */
  private revealed = new Set<string>();
  /** The decoy inbox (Esc), when it is showing. */
  private decoy?: Decoy;
  /** Conversation id under the keyboard cursor. */
  private cursor?: string;
  /** Search box text. */
  private query = '';
  /** URL of the picture open in the viewer. */
  private viewing?: string;
  private frame = 0;
  private disguise: TabDisguise;
  private gotData = false;
  private readonly started = Date.now();
  private settleTimer = 0;
  /** Puts the overlay back if the site removes it (e.g. React re-rendering the document). */
  private keeper = new MutationObserver(() => {
    if (this.host && this.theme && !this.host.isConnected) document.documentElement.appendChild(this.host);
  });
  private unsubscribe: () => void;

  constructor(
    private adapter: SourceAdapter,
    private store: PostStore,
    private settings: Settings,
    private branding: Branding = DEFAULT_BRANDING,
  ) {
    this.disguise = new TabDisguise();
    this.unsubscribe = store.subscribe(() => {
      this.gotData = true;
      this.schedule();
    });
    const initial = adapter.currentPostId?.(location);
    if (initial) {
      this.view = 'thread';
      this.threadPostId = initial;
    }
    if (loadFlag(DECOY_KEY)) this.decoy = newDecoy();
    window.addEventListener('keydown', this.onKey, true);
    window.addEventListener('popstate', this.onPopState);
    // Re-render once settling ends, so a truly empty view stops saying "Loading".
    this.settleTimer = window.setTimeout(() => this.schedule(), SETTLE_MS);
    this.apply();
  }

  /** Remove the overlay and every listener. */
  destroy(): void {
    this.unsubscribe();
    window.removeEventListener('keydown', this.onKey, true);
    window.removeEventListener('popstate', this.onPopState);
    cancelAnimationFrame(this.frame);
    clearTimeout(this.settleTimer);
    this.teardown();
  }

  setBranding(branding: Branding): void {
    this.branding = branding;
    this.render();
  }

  setSettings(settings: Settings): void {
    this.settings = settings;
    this.apply();
    this.render();
  }

  /** Mount, unmount or swap the theme to match settings and the boss key. */
  private apply(): void {
    const show = this.settings.enabled && this.visible;
    if (!show) {
      this.teardown();
      return;
    }
    const wanted = themeFor(this.settings, this.adapter.id);
    const id = themes[wanted] ? wanted : Object.keys(themes)[0]!;
    const key = `${id}:${useLangSetting(this.settings.language, navigator.languages ?? [navigator.language])}`;
    if (this.theme && this.themeKey === key) return;
    this.theme?.unmount();
    this.ensureHost();
    this.theme = themes[id]!.create();
    this.themeKey = key;
    this.query = '';
    this.theme.mount(this.shadow!, this.actions);
    this.render();
  }

  private ensureHost(): void {
    if (!this.host) {
      this.host = document.createElement('div');
      this.host.id = HOST_ID;
      this.host.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:block;';
      this.shadow = this.host.attachShadow({ mode: 'open' });
      // Keep the site's keyboard shortcuts from reacting to typing in the overlay.
      for (const type of ['keydown', 'keyup', 'keypress'] as const) {
        this.host.addEventListener(type, (e) => {
          if (!isBossKey(e as KeyboardEvent)) e.stopPropagation();
        });
      }
    }
    if (!this.host.isConnected) document.documentElement.appendChild(this.host);
    // Only direct children of <html>: cheap, and enough to see the overlay removed.
    this.keeper.observe(document.documentElement, { childList: true });
    document.documentElement.style.setProperty('scrollbar-width', 'none');
    this.disguise.start(this.favicon());
  }

  private teardown(): void {
    this.theme?.unmount();
    this.theme = undefined;
    this.themeKey = undefined;
    this.keeper.disconnect();
    this.host?.remove();
    document.documentElement.style.removeProperty('scrollbar-width');
    this.disguise.stop();
  }

  private schedule(): void {
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.render();
    });
  }

  private render(): void {
    if (!this.theme) return;
    // A site can remove nodes it does not know about; put the overlay back.
    if (this.host && !this.host.isConnected) document.documentElement.appendChild(this.host);
    const vm = this.viewModel();
    this.theme.update(vm);
    this.disguise.start(this.favicon(), this.branding.tabTitle || this.theme.documentTitle(vm));
  }

  /** The user's logo as the tab icon when they chose that, otherwise the theme's. */
  private favicon(): string | undefined {
    const { icon, logoAsIcon } = this.branding;
    return (logoAsIcon && icon) || this.theme?.favicon;
  }

  private viewModel(): ViewModel {
    if (this.decoy) return this.decoyViewModel(this.decoy);
    const all = this.rows();
    const q = this.query;
    const inbox = q
      ? all.filter((r) => this.store.conversation(r.post.conversationId).some((p) => matches(p, q)))
      : all;
    const root = this.threadPostId ? this.store.get(this.threadPostId) : undefined;
    const thread = root ? this.store.conversation(root.conversationId) : [];
    const picturesHidden = !this.settings.showPictures && !(root && this.revealed.has(root.conversationId));
    return {
      sourceName: this.adapter.name,
      view: this.view,
      inbox,
      thread,
      threadRoot: root,
      loading: !this.gotData || (this.settling() && (this.view === 'thread' ? !root : !all.length)),
      unreadCount: all.filter((r) => r.unread).length,
      logoUrl: this.branding.logo,
      accountName: this.branding.accountName,
      accountEmail: this.branding.accountEmail,
      subjectPrefix: this.branding.externalTag ? EXTERNAL_TAG : '',
      picturesHidden,
      viewer:
        this.view === 'thread' && root && !picturesHidden
          ? viewerAt(thread.length ? thread : [root], this.viewing)
          : undefined,
      cursorId: this.cursor,
      query: q,
    };
  }

  private decoyViewModel(d: Decoy): ViewModel {
    const all = d.posts.map((post, i) => ({
      post,
      count: 1,
      unread: i < DECOY_UNREAD && !d.read.has(post.id),
    }));
    const root = d.posts.find((p) => p.id === d.openId);
    return {
      sourceName: 'Mail',
      view: root ? 'thread' : 'inbox',
      inbox: all.filter((r) => matches(r.post, this.query)),
      thread: root ? [root] : [],
      threadRoot: root,
      loading: false,
      unreadCount: all.filter((r) => r.unread).length,
      logoUrl: this.branding.logo,
      accountName: this.branding.accountName,
      accountEmail: this.branding.accountEmail,
      // Decoy mail is internal: no external tag.
      subjectPrefix: '',
      picturesHidden: true,
      cursorId: this.cursor,
      query: this.query,
    };
  }

  /** Swap the feed for made-up work mail, or back. */
  private toggleDecoy(): void {
    this.decoy = this.decoy ? undefined : newDecoy();
    this.cursor = undefined;
    this.viewing = undefined;
    // What was typed in the search box would give the game away.
    this.query = '';
    const input = this.searchInput();
    if (input) {
      input.value = '';
      input.blur();
    }
    saveFlag(DECOY_KEY, !!this.decoy);
    this.render();
  }

  /** The theme's search box: by convention, the input inside its `role="search"` element. */
  private searchInput(): HTMLInputElement | null {
    return this.shadow?.querySelector<HTMLInputElement>('[role="search"] input') ?? null;
  }

  private settling(): boolean {
    return Date.now() - this.started < SETTLE_MS;
  }

  /** One row per conversation, in the order the site showed them. */
  private rows(): InboxRow[] {
    const seen = new Set<string>();
    const rows: InboxRow[] = [];
    for (const post of this.store.inbox()) {
      if (seen.has(post.conversationId)) continue;
      seen.add(post.conversationId);
      rows.push({
        post,
        count: this.store.conversation(post.conversationId).length,
        unread: !this.read.has(post.conversationId),
      });
    }
    return rows;
  }

  private actions: ViewActions = {
    openPost: (post: Post) => {
      this.cursor = post.conversationId;
      this.viewing = undefined;
      if (this.decoy) {
        this.decoy.openId = post.id;
        this.decoy.read.add(post.id);
        this.render();
        return;
      }
      this.read.add(post.conversationId);
      saveRead(this.read);
      this.view = 'thread';
      this.threadPostId = post.id;
      this.adapter.openThread(post);
      this.render();
    },
    back: () => {
      this.viewing = undefined;
      if (this.decoy) {
        this.decoy.openId = undefined;
        this.render();
        return;
      }
      if (this.view === 'thread' && this.adapter.currentPostId?.(location)) this.adapter.closeThread();
      this.view = 'inbox';
      this.threadPostId = undefined;
      this.render();
    },
    // In the decoy, nothing may lead back to the site.
    loadMore: () => {
      if (!this.decoy) this.adapter.loadMore();
    },
    showOriginal: () => {
      if (!this.decoy) this.setVisible(false);
    },
    refresh: () => {
      if (!this.decoy) location.reload();
    },
    showPictures: () => {
      const root = this.threadPostId ? this.store.get(this.threadPostId) : undefined;
      if (!root || this.decoy) return;
      this.revealed.add(root.conversationId);
      this.render();
    },
    viewPicture: (url: string | undefined) => {
      if (this.decoy) return;
      this.viewing = url;
      this.render();
    },
    search: (query: string) => {
      const q = query.trim();
      if (q === this.query) return;
      this.query = q;
      this.viewing = undefined;
      this.cursor = undefined;
      // Results show in the inbox; leave an open conversation to see them.
      const open = this.decoy ? !!this.decoy.openId : this.view === 'thread';
      if (q && open) this.actions.back();
      else this.render();
    },
  };

  private setVisible(v: boolean): void {
    this.visible = v;
    this.apply();
  }

  private onKey = (e: KeyboardEvent) => {
    if (!this.settings.enabled) return;
    if (isBossKey(e)) {
      e.preventDefault();
      e.stopPropagation();
      this.setVisible(!this.visible);
    } else if (this.theme && isDecoyKey(e)) {
      e.preventDefault();
      e.stopPropagation();
      this.toggleDecoy();
    } else if (this.theme) {
      const inOverlay = e.target === this.host;
      if (this.navigate(e, inOverlay)) {
        e.preventDefault();
        e.stopPropagation();
      } else if (!inOverlay) {
        // The real page is hidden underneath: keep its shortcuts (like, reply) from firing.
        e.stopPropagation();
      }
    }
  };

  /** Gmail-like keyboard navigation. Returns true when the key was used. */
  private navigate(e: KeyboardEvent, inOverlay: boolean): boolean {
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    const target = inOverlay ? (e.composedPath()[0] as Element | undefined) : undefined;
    if (target && isEditable(target)) return false;
    // A focused row or button handles its own Enter and Space.
    const ownKeys = !!target?.closest?.('a, button, [tabindex]');
    const vm = this.viewModel();
    const thread = vm.view === 'thread';
    if (vm.viewer) {
      const { media, index } = vm.viewer;
      const to = (i: number) => {
        if (media[i]) this.actions.viewPicture(media[i]!.url);
        return true;
      };
      if (e.key === 'ArrowRight') return to(index + 1);
      if (e.key === 'ArrowLeft') return to(index - 1);
      if (e.key === 'u' || e.key === ' ') {
        this.actions.viewPicture(undefined);
        return true;
      }
    }
    switch (e.key) {
      case 'j':
        return this.step(vm, 1);
      case 'k':
        return this.step(vm, -1);
      case 'ArrowDown':
        return !thread && this.step(vm, 1);
      case 'ArrowUp':
        return !thread && this.step(vm, -1);
      case 'Enter':
      case 'o': {
        if (thread || (ownKeys && e.key === 'Enter')) return false;
        const row = vm.inbox.find((r) => r.post.conversationId === this.cursor);
        if (row) this.actions.openPost(row.post);
        return !!row;
      }
      case '/': {
        const input = this.searchInput();
        input?.focus();
        input?.select();
        return !!input;
      }
      case 'u':
        if (!thread) return false;
        this.actions.back();
        return true;
      case ' ':
        return thread && !ownKeys && this.togglePictures(vm);
      default:
        return false;
    }
  }

  /** Move the cursor; in a thread, open the next or previous conversation. */
  private step(vm: ViewModel, delta: 1 | -1): boolean {
    const rows = vm.inbox;
    if (!rows.length) return false;
    const at = rows.findIndex((r) => r.post.conversationId === this.cursor);
    const next = at === -1 ? 0 : Math.min(rows.length - 1, Math.max(0, at + delta));
    const row = rows[next]!;
    if (vm.view === 'thread') {
      if (next !== at) this.actions.openPost(row.post);
    } else {
      this.cursor = row.post.conversationId;
      this.render();
    }
    if (rows.length - next <= 5) this.actions.loadMore();
    return true;
  }

  /** Space in a conversation: show its pictures, or hide them again. */
  private togglePictures(vm: ViewModel): boolean {
    const root = vm.threadRoot;
    if (!root || this.decoy || this.settings.showPictures) return false;
    if (![root, ...vm.thread].some((p) => p.media.length || p.quoted?.media.length)) return false;
    this.viewing = undefined;
    if (this.revealed.has(root.conversationId)) this.revealed.delete(root.conversationId);
    else this.revealed.add(root.conversationId);
    this.render();
    return true;
  }

  /** Follow the site when the user uses the browser's back/forward buttons. */
  private onPopState = () => {
    const id = this.adapter.currentPostId?.(location);
    if (id) {
      this.view = 'thread';
      this.threadPostId = id;
    } else {
      this.view = 'inbox';
      this.threadPostId = undefined;
    }
    this.schedule();
  };
}

/** Every picture in a conversation, quoted posts included, and where `url` is among them. */
function viewerAt(posts: Post[], url: string | undefined): ViewModel['viewer'] {
  if (!url) return undefined;
  const media: Media[] = posts.flatMap((p) => [...p.media, ...(p.quoted?.media ?? [])]);
  const index = media.findIndex((m) => m.url === url);
  return index === -1 ? undefined : { media, index };
}

interface Decoy {
  posts: Post[];
  openId?: string;
  read: Set<string>;
}

function newDecoy(): Decoy {
  return { posts: decoyPosts(), read: new Set() };
}

// The decoy stays up across the page reloads some sites do on navigation.
const DECOY_KEY = 'socialinbox:decoy';

function loadFlag(key: string): boolean {
  try {
    return sessionStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function saveFlag(key: string, on: boolean): void {
  try {
    if (on) sessionStorage.setItem(key, '1');
    else sessionStorage.removeItem(key);
  } catch {
    // Blocked storage: the decoy just won't survive a reload.
  }
}

// Read state lives in the tab's sessionStorage so it survives the page
// reloads some sources use to open a thread, and is gone when the tab closes.
const READ_KEY = 'socialinbox:read';

function loadRead(): Set<string> {
  try {
    return new Set(JSON.parse(sessionStorage.getItem(READ_KEY) ?? '[]') as string[]);
  } catch {
    return new Set();
  }
}

function saveRead(read: Set<string>): void {
  try {
    sessionStorage.setItem(READ_KEY, JSON.stringify([...read].slice(-500)));
  } catch {
    // Storage full or blocked; read state just won't persist.
  }
}

/** Alt+Shift+M (Option+Shift+M on macOS). */
export function isBossKey(e: KeyboardEvent): boolean {
  return e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyM';
}

function isEditable(el: Element): boolean {
  return (
    el instanceof HTMLInputElement ||
    el instanceof HTMLTextAreaElement ||
    el instanceof HTMLSelectElement ||
    (el instanceof HTMLElement && el.isContentEditable)
  );
}

/** Esc with no modifiers: the decoy inbox. */
export function isDecoyKey(e: KeyboardEvent): boolean {
  return e.key === 'Escape' && !e.altKey && !e.shiftKey && !e.ctrlKey && !e.metaKey;
}

/** Keeps the tab's title and favicon looking like a mail client, and restores them after. */
class TabDisguise {
  private title?: string;
  private observer?: MutationObserver;
  private link?: HTMLLinkElement;
  private originalTitle?: string;
  private applying = false;

  start(favicon?: string, title?: string): void {
    if (this.originalTitle === undefined) this.originalTitle = document.title;
    if (title) this.title = title;
    if (favicon) this.setFavicon(favicon);
    this.applyTitle();
    if (!this.observer) {
      // Sites rewrite the title and favicon on navigation; put ours back.
      this.observer = new MutationObserver(() => {
        if (this.applying) return;
        // Remember the site's own latest title so hiding the overlay restores it.
        if (document.title !== this.title) this.originalTitle = document.title;
        this.applyTitle();
        if (this.link && (this.link.parentNode !== document.head || document.head.lastElementChild !== this.link)) {
          document.head?.appendChild(this.link);
        }
      });
      // Watch <head> only: watching the whole page would fire on every feed update.
      this.observer.observe(document.head ?? document.documentElement, {
        subtree: true,
        childList: true,
        characterData: true,
      });
    }
  }

  stop(): void {
    this.observer?.disconnect();
    this.observer = undefined;
    this.link?.remove();
    this.link = undefined;
    if (this.originalTitle) document.title = this.originalTitle;
    this.originalTitle = undefined;
    this.title = undefined;
  }

  private applyTitle(): void {
    if (!this.title || document.title === this.title) return;
    this.applying = true;
    document.title = this.title;
    queueMicrotask(() => (this.applying = false));
  }

  private setFavicon(href: string): void {
    if (!this.link) {
      this.link = document.createElement('link');
      this.link.rel = 'icon';
    }
    if (this.link.href !== href) this.link.href = href;
    if (document.head && this.link.parentNode !== document.head) document.head.appendChild(this.link);
  }
}
