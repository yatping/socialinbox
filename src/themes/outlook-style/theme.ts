import { msg, t } from '../../core/i18n';
import { compactNumber, longDate, shortDate, snippetOf, subjectOf } from '../../core/email';
import type { Post } from '../../core/model';
import type { InboxRow, ViewModel } from '../../core/theme';
import { MailTheme, svgFavicon } from '../shared/base';
import { h, icon } from '../shared/dom';
import { ICONS } from '../shared/icons';
import { AccountSlot, avatar, body, hasPictures, LogoSlot, picturesBanner } from '../shared/parts';
import { styles } from './styles';

const FAVICON = svgFavicon(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="7" width="26" height="18" rx="2" fill="#0f6cbd"/><path d="M3 9l13 9 13-9" fill="none" stroke="#fff" stroke-width="2.2"/></svg>',
);

/**
 * A three-pane, Fluent-flavoured work mail look: folder pane, message list
 * and reading pane side by side. No third-party logos or names.
 */
export class OutlookStyleTheme extends MailTheme {
  id = 'outlook-style';
  name = msg('Outlook-style');
  favicon = FAVICON;
  protected styles = styles;
  protected override splitView = true;
  private inboxCount!: HTMLElement;
  private logo = new LogoSlot('app-name', () => [document.createTextNode(t('Mail'))]);
  private reading!: HTMLElement;
  private account = new AccountSlot('me', 'ME', 2);
  private mailbox = h('div', { class: 'mailbox' });
  private subjectPrefix = '';
  private shownPrefix = '';
  private listHead!: HTMLElement;
  private shownThread?: string;
  private shownCount = 0;
  private shownHidden = true;

  override documentTitle(vm: ViewModel): string {
    return vm.unreadCount ? t('Mail - Inbox ({n})', { n: vm.unreadCount }) : t('Mail - Inbox');
  }

  protected buildShell() {
    this.inboxCount = h('span', { class: 'badge' });
    this.reading = h('section', { class: 'reading' });
    this.listHead = h('div', { class: 'list-head' });
    const content = h('div', { class: 'list' });
    const scroller = h('div', { class: 'list-scroll' }, content);
    const iconBtn = (path: string, title: string) =>
      h('button', { class: 'icon-btn', title, 'aria-label': title }, icon(path));

    const folder = (name: string, path: string, opts: { active?: boolean; count?: HTMLElement } = {}) =>
      h(
        'a',
        {
          class: `folder${opts.active ? ' active' : ''}`,
          on: opts.active ? { click: () => this.actions.back() } : undefined,
        },
        icon(path),
        h('span', { class: 'folder-name' }, name),
        opts.count ?? null,
      );

    const shell = h(
      'div',
      { class: 'app' },
      h(
        'header',
        { class: 'topbar' },
        h('div', { class: 'waffle' }, iconBtn(ICONS.apps, t('App launcher'))),
        this.logo.el,
        h(
          'label',
          { class: 'search', role: 'search' },
          icon(ICONS.search),
          h('input', {
            type: 'text',
            placeholder: t('Search'),
            'aria-label': t('Search'),
            on: { input: (e) => this.actions.search((e.target as HTMLInputElement).value) },
          }),
        ),
        h(
          'div',
          { class: 'top-actions' },
          iconBtn(ICONS.calendar, t('My Day')),
          iconBtn(ICONS.settings, t('Settings')),
          iconBtn(ICONS.help, t('Help')),
          this.account.el,
        ),
      ),
      h(
        'div',
        { class: 'ribbon' },
        h('button', { class: 'new-mail' }, icon(ICONS.mail), t('New mail')),
        h('span', { class: 'sep' }),
        [
          [ICONS.trash, t('Delete')],
          [ICONS.archive, t('Archive')],
          [ICONS.flag, t('Report')],
          [ICONS.filter, t('Sweep')],
          [ICONS.forward, t('Move to')],
        ].map(([p, label]) => h('button', { class: 'rib-btn' }, icon(p!), label!)),
        h('span', { class: 'sep' }),
        h('button', { class: 'rib-btn', on: { click: () => this.actions.refresh() } }, icon(ICONS.refresh), t('Sync')),
      ),
      h(
        'div',
        { class: 'body' },
        h(
          'nav',
          { class: 'rail' },
          [
            [ICONS.mail, t('Mail'), true],
            [ICONS.calendar, t('Calendar'), false],
            [ICONS.people, t('People'), false],
            [ICONS.check, t('To Do'), false],
          ].map(([p, label, on]) =>
            h('button', { class: `rail-btn${on ? ' on' : ''}`, title: label as string }, icon(p as string)),
          ),
        ),
        h(
          'nav',
          { class: 'folders' },
          this.mailbox,
          h('div', { class: 'group' }, icon(ICONS.chevronDown, 'icon small'), t('Favorites')),
          folder(t('Inbox'), ICONS.inbox, { active: true, count: this.inboxCount }),
          folder(t('Sent Items'), ICONS.send),
          folder(t('Drafts'), ICONS.draft),
          h('div', { class: 'group' }, icon(ICONS.chevronDown, 'icon small'), t('Folders')),
          folder(t('Archive'), ICONS.archive),
          folder(t('Deleted Items'), ICONS.trash),
          folder(t('Junk Email'), ICONS.flag),
          folder(t('Notes'), ICONS.pencil),
        ),
        h('div', { class: 'list-pane' }, this.listHead, scroller),
        this.reading,
      ),
    );
    return { shell, content, scroller };
  }

  protected override updateChrome(vm: ViewModel) {
    this.inboxCount.textContent = vm.unreadCount ? compactNumber(vm.unreadCount) : '';
    this.logo.set(vm.logoUrl);
    this.account.set(vm.accountName, vm.accountEmail);
    const box = vm.accountEmail ?? '';
    if (this.mailbox.textContent !== box) this.mailbox.textContent = box;
    this.mailbox.hidden = !box;
    this.listHead.replaceChildren(
      h('div', { class: 'list-title' }, t('Inbox'), h('span', { class: 'star' }, icon(ICONS.star, 'icon small'))),
      h(
        'div',
        { class: 'pivots' },
        h('span', { class: 'pivot on' }, t('Focused')),
        h('span', { class: 'pivot' }, t('Other')),
        h('span', { class: 'spacer' }),
        h('button', { class: 'icon-btn small', title: t('Filter') }, icon(ICONS.filter, 'icon small')),
      ),
    );
    this.renderReading(vm);
  }

  protected renderInbox(vm: ViewModel): Node {
    this.subjectPrefix = vm.subjectPrefix;
    if (vm.loading && !vm.inbox.length) return h('div', { class: 'empty' }, t('Loading…'));
    if (!vm.inbox.length) {
      return h(
        'div',
        { class: 'empty' },
        vm.query ? t('We didn’t find anything. Try other words.') : t("You're all caught up."),
      );
    }
    const selected = vm.view === 'thread' ? vm.threadRoot?.conversationId : undefined;
    return h(
      'div',
      { role: 'list' },
      h('div', { class: 'day' }, t('Today')),
      vm.inbox.map((r) => this.item(r, r.post.conversationId === selected, r.post.conversationId === vm.cursorId)),
      h(
        'div',
        { class: 'more-row' },
        h('button', { class: 'link-btn', on: { click: () => this.actions.loadMore() } }, t('Load more items')),
      ),
    );
  }

  /** The list stays put while a thread is open; the thread goes in the reading pane. */
  protected renderThread(vm: ViewModel): Node {
    return this.renderInbox(vm);
  }

  private item({ post, count, unread }: InboxRow, selected: boolean, cursor: boolean): HTMLElement {
    return h(
      'div',
      {
        class: `item${unread ? ' unread' : ''}${selected ? ' selected' : ''}${cursor ? ' cursor' : ''}`,
        role: 'listitem',
        'aria-current': cursor ? 'true' : undefined,
        tabindex: 0,
        on: {
          click: () => this.actions.openPost(post),
          keydown: (e) => (e as KeyboardEvent).key === 'Enter' && this.actions.openPost(post),
        },
      },
      avatar(post.author, 'avatar'),
      h(
        'div',
        { class: 'item-main' },
        h(
          'div',
          { class: 'item-top' },
          h('span', { class: 'sender' }, post.author.name),
          count > 1 ? h('span', { class: 'n' }, `(${count})`) : null,
          h('span', { class: 'spacer' }),
          post.media.length ? icon(ICONS.attach, 'icon small') : null,
          h('span', { class: 'date' }, shortDate(post.createdAt)),
        ),
        h('div', { class: 'subject' }, this.subjectPrefix + subjectOf(post)),
        h(
          'div',
          { class: 'preview' },
          snippetOf(post) ||
            (post.repostedBy ? t('Forwarded by {name}', { name: post.repostedBy.name }) : `@${post.author.handle}`),
        ),
      ),
    );
  }

  private renderReading(vm: ViewModel): void {
    const root = vm.view === 'thread' ? vm.threadRoot : undefined;
    if (!root && vm.view === 'thread' && vm.loading) {
      this.shownThread = undefined;
      this.reading.replaceChildren(h('div', { class: 'nothing' }, h('div', { class: 'faint' }, t('Loading…'))));
      return;
    }
    if (!root) {
      this.shownThread = undefined;
      this.reading.replaceChildren(
        h(
          'div',
          { class: 'nothing' },
          icon(ICONS.mail, 'icon big'),
          h('div', null, t('Select an item to read')),
          h('div', { class: 'faint' }, t('Nothing is selected')),
        ),
      );
      return;
    }
    const posts = vm.thread.length ? vm.thread : [root];
    // Only rebuild when the thread changes, so the reading pane keeps its scroll.
    if (
      this.shownThread === root.conversationId &&
      this.shownCount === posts.length &&
      this.shownHidden === vm.picturesHidden &&
      this.shownPrefix === vm.subjectPrefix
    )
      return;
    const sameThread = this.shownThread === root.conversationId;
    const keep = this.reading.scrollTop;
    this.shownThread = root.conversationId;
    this.shownCount = posts.length;
    this.shownHidden = vm.picturesHidden;
    this.shownPrefix = vm.subjectPrefix;
    this.reading.replaceChildren(
      h(
        'div',
        { class: 'conv-head' },
        h('h2', null, vm.subjectPrefix + subjectOf(root)),
        h(
          'button',
          { class: 'icon-btn', title: t('Open original'), on: { click: () => this.actions.showOriginal(root) } },
          icon(ICONS.open),
        ),
        h(
          'button',
          { class: 'icon-btn', title: t('Close'), on: { click: () => this.actions.back() } },
          icon(ICONS.back),
        ),
      ),
      ...(vm.picturesHidden && hasPictures(posts) ? [picturesBanner('pics', () => this.actions.showPictures())] : []),
      ...posts.map((p) => this.message(p, root, vm.picturesHidden)),
    );
    this.reading.scrollTop = sameThread ? keep : 0;
  }

  private message(p: Post, root: Post, hidePictures: boolean): HTMLElement {
    return h(
      'article',
      { class: 'card' },
      h(
        'div',
        { class: 'card-head' },
        avatar(p.author, 'avatar big'),
        h(
          'div',
          { class: 'card-who' },
          h(
            'div',
            null,
            h('span', { class: 'from' }, p.author.name),
            h('span', { class: 'addr' }, ` <@${p.author.handle}>`),
          ),
          h(
            'div',
            { class: 'to' },
            p.repostedBy ? t('Forwarded by {name}', { name: p.repostedBy.name }) : t('To: You'),
          ),
        ),
        h(
          'div',
          { class: 'card-actions' },
          h(
            'button',
            { class: 'icon-btn small', title: t('Reply'), on: { click: () => this.actions.showOriginal(root) } },
            icon(ICONS.reply, 'icon small'),
          ),
          h(
            'button',
            { class: 'icon-btn small', title: t('Forward'), on: { click: () => this.actions.showOriginal(root) } },
            icon(ICONS.forward, 'icon small'),
          ),
          h('button', { class: 'icon-btn small', title: t('More actions') }, icon(ICONS.moreH, 'icon small')),
          h('div', { class: 'when' }, longDate(p.createdAt)),
        ),
      ),
      h(
        'div',
        { class: 'card-body' },
        body(p, { text: 'msg-text', quote: 'quote', attachments: 'atts', stats: 'stats' }, hidePictures, (m) =>
          this.actions.viewPicture(m.url),
        ),
      ),
    );
  }
}
