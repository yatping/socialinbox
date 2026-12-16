import type { Media, Post } from './model';

/** One inbox row: a conversation, shown by the first post the site gave us. */
export interface InboxRow {
  post: Post;
  /** Number of known posts in the conversation (shown like "(3)"). */
  count: number;
  unread: boolean;
}

export interface ViewModel {
  sourceName: string;
  view: 'inbox' | 'thread';
  inbox: InboxRow[];
  /** The open conversation, oldest first, when view === 'thread'. */
  thread: Post[];
  /** The post the user opened, used for the thread's subject line. */
  threadRoot?: Post;
  /** True until the first payload arrives. */
  loading: boolean;
  unreadCount: number;
  /** The user's own logo (PNG data URL), shown in place of the theme's default mark. */
  logoUrl?: string;
  /** The account the user chose to show (settings page); themes fall back to their own placeholder. */
  accountName?: string;
  accountEmail?: string;
  /** Put in front of every subject, e.g. "[External] ", or "". */
  subjectPrefix: string;
  /** True when the open conversation's pictures are hidden behind "Show pictures". */
  picturesHidden: boolean;
  /** The conversation the keyboard cursor is on (j/k), if any. Themes mark that row with aria-current. */
  cursorId?: string;
  /** The picture viewer, when open: every picture in the open conversation and which one shows. */
  viewer?: { media: Media[]; index: number };
  /** The search box's text; `inbox` holds only the matching rows. */
  query: string;
}

export interface ViewActions {
  openPost(post: Post): void;
  back(): void;
  loadMore(): void;
  /** Show the real site (the boss key in reverse), optionally at a post. */
  showOriginal(post?: Post): void;
  refresh(): void;
  /** Show the pictures in the open conversation. */
  showPictures(): void;
  /** Open the picture viewer at this attachment URL, or close it with undefined. */
  viewPicture(url: string | undefined): void;
  /** Filter the inbox. Themes call this as the user types in their search box. */
  search(query: string): void;
}

/** One look. See docs/adding-a-theme.md. */
export interface Theme {
  id: string;
  /** Shown in the popup, e.g. "Gmail-style". */
  name: string;
  /** Title for the browser tab while the disguise is on. */
  documentTitle(vm: ViewModel): string;
  /** A data: URL used as the tab's favicon. */
  favicon: string;
  /** Build the shell inside the shadow root. Called once per theme switch. */
  mount(root: ShadowRoot, actions: ViewActions): void;
  /** Render the current state. Called often; should keep scroll position. */
  update(vm: ViewModel): void;
  /** Tear down anything mount() created. */
  unmount(): void;
}

export type ThemeFactory = () => Theme;
