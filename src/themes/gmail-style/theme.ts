import { compactNumber, longDate, shortDate, snippetOf, subjectOf } from '../../core/email';
import type { Post } from '../../core/model';
import type { InboxRow, ViewModel } from '../../core/theme';
import { MailTheme, svgFavicon } from '../shared/base';
import { h, icon } from '../shared/dom';
import { ICONS } from '../shared/icons';
import { AccountSlot, avatar, body, hasPictures, LogoSlot, picturesBanner } from '../shared/parts';
import { styles } from './styles';

const FAVICON = svgFavicon(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="2" y="6" width="28" height="20" rx="3" fill="#1a73e8"/><path d="M4 9l12 9 12-9" fill="none" stroke="#fff" stroke-width="2.5"/></svg>',
);

const FOLDERS: [string, string][] = [
  ['Inbox', ICONS.inbox],
  ['Starred', ICONS.star],
  ['Snoozed', ICONS.clock],
  ['Sent', ICONS.send],
  ['Drafts', ICONS.draft],
  ['More', ICONS.chevronDown],
];

/** A clean, Material-flavoured webmail look. No third-party logos or names. */
export class GmailStyleTheme extends MailTheme {
  id = 'gmail-style';
  name = 'Gmail-style';
  favicon = FAVICON;
  protected styles = styles;
  private inboxCount!: HTMLElement;
  private account = new AccountSlot('me', 'M', 1);
  private subjectPrefix = '';
  private logo = new LogoSlot('logo', () => [icon(ICONS.mail, 'logo-icon'), h('span', null, 'Mail')]);

  protected buildShell() {
    this.inboxCount = h('span', { class: 'count' });
    const content = h('div', { class: 'content' });
    const scroller = h('main', { class: 'panel' }, content);
    const iconBtn = (path: string, title: string, onClick?: () => void) =>
      h(
        'button',
        { class: 'icon-btn', title, 'aria-label': title, on: onClick ? { click: onClick } : undefined },
        icon(path),
      );

    const shell = h(
      'div',
      { class: 'app' },
      h(
        'header',
        { class: 'topbar' },
        h('div', { class: 'brand' }, iconBtn(ICONS.menu, 'Main menu'), this.logo.el),
        h(
          'label',
          { class: 'search', role: 'search' },
          icon(ICONS.search),
          h('input', {
            type: 'text',
            placeholder: 'Search mail',
            'aria-label': 'Search mail',
            on: { input: (e) => this.actions.search((e.target as HTMLInputElement).value) },
          }),
          icon(ICONS.tune),
        ),
        h(
          'div',
          { class: 'top-actions' },
          iconBtn(ICONS.help, 'Support'),
          iconBtn(ICONS.settings, 'Settings'),
          iconBtn(ICONS.apps, 'Apps'),
          this.account.el,
        ),
      ),
      h(
        'div',
        { class: 'body' },
        h(
          'nav',
          { class: 'sidebar' },
          h('button', { class: 'compose' }, icon(ICONS.pencil), 'Compose'),
          FOLDERS.map(([name, path], i) =>
            h(
              'a',
              {
                class: `folder${i === 0 ? ' active' : ''}`,
                on: i === 0 ? { click: () => this.actions.back() } : undefined,
              },
              icon(path),
              h('span', { class: 'folder-name' }, name),
              i === 0 ? this.inboxCount : null,
            ),
          ),
          h('div', { class: 'labels-head' }, 'Labels'),
          ['Work', 'Personal'].map((l) =>
            h('a', { class: 'folder' }, icon(ICONS.label), h('span', { class: 'folder-name' }, l)),
          ),
        ),
        scroller,
      ),
    );
    return { shell, content, scroller };
  }

  protected override updateChrome(vm: ViewModel) {
    this.inboxCount.textContent = vm.unreadCount ? compactNumber(vm.unreadCount) : '';
    this.logo.set(vm.logoUrl);
    this.account.set(vm.accountName, vm.accountEmail);
  }

  protected renderInbox(vm: ViewModel): Node {
    this.subjectPrefix = vm.subjectPrefix;
    const toolbar = h(
      'div',
      { class: 'toolbar' },
      h('span', { class: 'checkbox' }),
      h(
        'button',
        { class: 'icon-btn', title: 'Refresh', on: { click: () => this.actions.refresh() } },
        icon(ICONS.refresh),
      ),
      h('button', { class: 'icon-btn', title: 'More' }, icon(ICONS.more)),
      h('span', { class: 'spacer' }),
      h('span', { class: 'range' }, vm.inbox.length ? `1–${vm.inbox.length} of many` : ''),
    );
    const tabs = h(
      'div',
      { class: 'tabs' },
      [
        ['Primary', ICONS.inbox],
        ['Promotions', ICONS.label],
        ['Social', ICONS.people],
        ['Updates', ICONS.flag],
      ].map(([name, path], i) => h('div', { class: `tab${i === 0 ? ' active' : ''}` }, icon(path!), name!)),
    );
    if (vm.loading && !vm.inbox.length) return h('div', null, toolbar, tabs, h('div', { class: 'empty' }, 'Loading…'));
    if (!vm.inbox.length) {
      const empty = vm.query ? 'No messages matched your search.' : 'Your Primary tab is empty.';
      return h('div', null, toolbar, tabs, h('div', { class: 'empty' }, empty));
    }
    return h(
      'div',
      null,
      toolbar,
      tabs,
      h(
        'div',
        { class: 'rows', role: 'list' },
        vm.inbox.map((r) => this.row(r, r.post.conversationId === vm.cursorId)),
      ),
      h(
        'div',
        { class: 'more-row' },
        h('button', { class: 'text-btn', on: { click: () => this.actions.loadMore() } }, 'Load older messages'),
      ),
    );
  }

  private row({ post, count, unread }: InboxRow, cursor: boolean): HTMLElement {
    const sender = post.repostedBy ? `${post.repostedBy.name}, ${post.author.name}` : post.author.name;
    return h(
      'div',
      {
        class: `row${unread ? ' unread' : ''}${cursor ? ' cursor' : ''}`,
        role: 'listitem',
        'aria-current': cursor ? 'true' : undefined,
        tabindex: 0,
        on: {
          click: () => this.actions.openPost(post),
          keydown: (e) => (e as KeyboardEvent).key === 'Enter' && this.actions.openPost(post),
        },
      },
      h('span', { class: 'checkbox' }),
      icon(ICONS.star, 'icon star'),
      h('span', { class: 'sender' }, sender, count > 1 ? h('span', { class: 'n' }, ` ${count}`) : null),
      h(
        'span',
        { class: 'line' },
        h('span', { class: 'subject' }, this.subjectPrefix + subjectOf(post)),
        h('span', { class: 'snippet' }, `\u00a0-\u00a0${snippetOf(post) || `@${post.author.handle}`}`),
        post.media.length
          ? h(
              'span',
              { class: 'chips' },
              h(
                'span',
                { class: 'chip' },
                icon(ICONS.image, 'icon small'),
                `${post.media.length} attachment${post.media.length > 1 ? 's' : ''}`,
              ),
            )
          : null,
      ),
      post.media.length ? icon(ICONS.attach, 'icon clip') : h('span'),
      h('span', { class: 'date' }, shortDate(post.createdAt)),
    );
  }

  protected renderThread(vm: ViewModel): Node {
    const root = vm.threadRoot;
    const posts = vm.thread.length ? vm.thread : root ? [root] : [];
    if (!posts.length && vm.loading) {
      const back = h(
        'button',
        { class: 'icon-btn', title: 'Back to Inbox', on: { click: () => this.actions.back() } },
        icon(ICONS.back),
      );
      return h('div', null, h('div', { class: 'toolbar' }, back), h('div', { class: 'empty' }, 'Loading…'));
    }
    return h(
      'div',
      null,
      h(
        'div',
        { class: 'toolbar' },
        h(
          'button',
          { class: 'icon-btn', title: 'Back to Inbox', on: { click: () => this.actions.back() } },
          icon(ICONS.back),
        ),
        h('button', { class: 'icon-btn', title: 'Archive' }, icon(ICONS.archive)),
        h('button', { class: 'icon-btn', title: 'Delete' }, icon(ICONS.trash)),
        h('button', { class: 'icon-btn', title: 'Snooze' }, icon(ICONS.clock)),
        h('span', { class: 'spacer' }),
        h(
          'button',
          { class: 'icon-btn', title: 'Open original', on: { click: () => this.actions.showOriginal(root) } },
          icon(ICONS.open),
        ),
      ),
      h(
        'div',
        { class: 'thread' },
        h(
          'h2',
          { class: 'thread-subject' },
          root ? vm.subjectPrefix + subjectOf(root) : '',
          h('span', { class: 'tag' }, 'Inbox'),
        ),
        vm.picturesHidden && hasPictures(posts) ? picturesBanner('pics', () => this.actions.showPictures()) : null,
        posts.map((p) => this.message(p, vm.picturesHidden)),
        h(
          'div',
          { class: 'reply-bar' },
          h(
            'button',
            { class: 'pill', on: { click: () => this.actions.showOriginal(root) } },
            icon(ICONS.reply),
            'Reply',
          ),
          h(
            'button',
            { class: 'pill', on: { click: () => this.actions.showOriginal(root) } },
            icon(ICONS.forward),
            'Forward',
          ),
        ),
      ),
    );
  }

  private message(p: Post, hidePictures: boolean): HTMLElement {
    return h(
      'article',
      { class: 'msg' },
      avatar(p.author),
      h(
        'div',
        { class: 'msg-main' },
        h(
          'div',
          { class: 'msg-head' },
          h('span', { class: 'from' }, p.author.name),
          h('span', { class: 'addr' }, `<@${p.author.handle}>`),
          h('span', { class: 'spacer' }),
          h('span', { class: 'when' }, longDate(p.createdAt)),
          icon(ICONS.star, 'icon star'),
          icon(ICONS.reply, 'icon'),
          icon(ICONS.more, 'icon'),
        ),
        h(
          'div',
          { class: 'to' },
          p.repostedBy ? `via ${p.repostedBy.name}` : 'to me',
          icon(ICONS.chevronDown, 'icon small'),
        ),
        body(p, { text: 'msg-text', quote: 'quote', attachments: 'atts', stats: 'stats' }, hidePictures, (m) =>
          this.actions.viewPicture(m.url),
        ),
      ),
    );
  }
}
