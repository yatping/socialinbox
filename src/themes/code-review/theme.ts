import { compactNumber, relative, subjectOf } from '../../core/email';
import { msg, t, tn } from '../../core/i18n';
import type { Post } from '../../core/model';
import type { InboxRow, ViewModel } from '../../core/theme';
import { MailTheme, svgFavicon } from '../shared/base';
import { h, icon } from '../shared/dom';
import { ICONS } from '../shared/icons';
import { AccountSlot, avatar, body, hasPictures, LogoSlot, picturesBanner } from '../shared/parts';
import { styles } from './styles';

// Our own drawings: a pull-request glyph and a speech bubble.
const PR =
  'M6 3a3 3 0 0 1 1 5.83v6.34A3 3 0 1 1 5 15.17V8.83A3 3 0 0 1 6 3zm0 2a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm0 12a1 1 0 1 0 0 2 1 1 0 0 0 0-2zM19 15.17A3 3 0 1 1 17 15.17V9a2 2 0 0 0-2-2h-2v2l-3-3 3-3v2h2a4 4 0 0 1 4 4zM18 17a1 1 0 1 0 0 2 1 1 0 0 0 0-2z';
const COMMENT =
  'M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-4 4v-4H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm1 2v9h2v1.6L8.6 15H19V6z';

const FAVICON = svgFavicon(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="5" fill="#2f6f4f"/><path fill="#fff" fill-rule="evenodd" transform="translate(3 3) scale(.75)" d="${PR}"/></svg>`,
);

// Label names, like branch names, stay in English: that is how code hosts show them.
const LABELS: [string, string][] = [
  ['enhancement', '#a2eeef'],
  ['bug', '#f9c0c0'],
  ['documentation', '#c5def5'],
  ['refactor', '#e4d4f9'],
  ['dependencies', '#d4f0d4'],
  ['performance', '#fde5b4'],
];

/** A stable small number from a post id, so the same post keeps its PR number and label. */
function hash(id: string): number {
  let n = 7;
  for (const c of id) n = (n * 31 + c.charCodeAt(0)) >>> 0;
  return n;
}

const prNumber = (p: Post) => 1000 + (hash(p.conversationId) % 9000);
const label = (p: Post) => LABELS[hash(p.conversationId) % LABELS.length]!;

/** A branch name from the author and the first words of the subject, e.g. "ada/sunrise-hike-before". */
function branchOf(p: Post): string {
  const words = subjectOf(p)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9\s-]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3);
  return `${p.author.handle}/${words.join('-') || `change-${prNumber(p)}`}`;
}

/**
 * A code review queue: each conversation is a pull request waiting for your
 * review, and opening one shows its discussion. No third-party logos or names.
 */
export class CodeReviewTheme extends MailTheme {
  id = 'code-review';
  name = msg('Code review');
  favicon = FAVICON;
  protected styles = styles;
  private account = new AccountSlot('me', 'U', 2);
  private logo = new LogoSlot('logo', () => [icon(PR, 'logo-icon'), h('span', null, t('Reviews'))]);
  private openCount!: HTMLElement;

  override documentTitle(vm: ViewModel): string {
    if (vm.view === 'thread' && vm.threadRoot) {
      return t('{subject} · Pull request #{num}', { subject: subjectOf(vm.threadRoot), num: prNumber(vm.threadRoot) });
    }
    return vm.unreadCount ? t('Review requests ({n})', { n: vm.unreadCount }) : t('Review requests');
  }

  protected buildShell() {
    this.openCount = h('span', { class: 'count' });
    const content = h('div', { class: 'content' });
    const scroller = h('main', { class: 'page' }, content);
    const shell = h(
      'div',
      { class: 'app' },
      h(
        'header',
        { class: 'topbar' },
        this.logo.el,
        h(
          'nav',
          { class: 'top-nav' },
          h('a', { class: 'on', on: { click: () => this.actions.back() } }, t('Pull requests'), this.openCount),
          h('a', null, t('Issues')),
          h('a', null, t('Discussions')),
        ),
        h(
          'label',
          { class: 'search', role: 'search' },
          icon(ICONS.search, 'icon small'),
          h('input', {
            type: 'text',
            placeholder: t('Filter pull requests'),
            'aria-label': t('Filter pull requests'),
            on: { input: (e) => this.actions.search((e.target as HTMLInputElement).value) },
          }),
        ),
        h('button', { class: 'icon-btn', title: t('Settings'), 'aria-label': t('Settings') }, icon(ICONS.settings)),
        this.account.el,
      ),
      scroller,
    );
    return { shell, content, scroller };
  }

  protected override updateChrome(vm: ViewModel) {
    this.openCount.textContent = vm.unreadCount ? compactNumber(vm.unreadCount) : '';
    this.logo.set(vm.logoUrl);
    this.account.set(vm.accountName, vm.accountEmail);
  }

  protected renderInbox(vm: ViewModel): Node {
    const head = h(
      'div',
      { class: 'list-head' },
      h('span', { class: 'state on' }, icon(PR, 'icon small'), t('{n} Open', { n: vm.inbox.length })),
      h('span', { class: 'state' }, icon(ICONS.check, 'icon small'), t('{n} Closed', { n: 0 })),
      h('span', { class: 'spacer' }),
      h('button', { class: 'text-btn', on: { click: () => this.actions.refresh() } }, t('Refresh')),
    );
    const box = (...children: Node[]) =>
      h(
        'div',
        { class: 'wrap' },
        h('h1', { class: 'page-title' }, t('Review requests')),
        h('div', { class: 'box' }, head, ...children),
      );
    if (vm.loading && !vm.inbox.length) return box(h('div', { class: 'empty' }, t('Loading…')));
    if (!vm.inbox.length) {
      return box(
        h(
          'div',
          { class: 'empty' },
          vm.query ? t('No pull requests matched your search.') : t('No review requests right now.'),
        ),
      );
    }
    return box(
      h(
        'div',
        { role: 'list' },
        vm.inbox.map((r) => this.row(r, vm)),
      ),
      h(
        'div',
        { class: 'more-row' },
        h('button', { class: 'text-btn', on: { click: () => this.actions.loadMore() } }, t('Load more')),
      ),
    );
  }

  private row({ post, count, unread }: InboxRow, vm: ViewModel): HTMLElement {
    const cursor = post.conversationId === vm.cursorId;
    const [name, color] = label(post);
    const replies = Math.max(count - 1, post.metrics.replies ?? 0);
    return h(
      'div',
      {
        class: `pr${unread ? ' unread' : ''}${cursor ? ' cursor' : ''}`,
        role: 'listitem',
        tabindex: 0,
        'aria-current': cursor ? 'true' : undefined,
        on: {
          click: () => this.actions.openPost(post),
          keydown: (e) => (e as KeyboardEvent).key === 'Enter' && this.actions.openPost(post),
        },
      },
      icon(PR, 'icon pr-icon'),
      h(
        'div',
        { class: 'pr-main' },
        h(
          'div',
          { class: 'pr-title' },
          h('span', { class: 'subject' }, vm.subjectPrefix + subjectOf(post)),
          h('span', { class: 'label', style: `background:${color}` }, name),
          post.media.length
            ? h('span', { class: 'label files' }, tn(post.media.length, '{n} file', '{n} files'))
            : null,
        ),
        h(
          'div',
          { class: 'pr-meta' },
          t('#{num} opened {when} by {who}', {
            num: prNumber(post),
            when: relative(post.createdAt),
            who: `@${post.author.handle}`,
          }),
          unread ? h('span', { class: 'review-required' }, ` · ${t('Review required')}`) : null,
        ),
      ),
      replies ? h('span', { class: 'comments' }, icon(COMMENT, 'icon small'), compactNumber(replies)) : h('span'),
      avatar(post.author, 'avatar small'),
    );
  }

  protected renderThread(vm: ViewModel): Node {
    const root = vm.threadRoot;
    const posts = vm.thread.length ? vm.thread : root ? [root] : [];
    const back = h(
      'button',
      { class: 'text-btn back', on: { click: () => this.actions.back() } },
      icon(ICONS.back, 'icon small'),
      t('Back to pull requests'),
    );
    if (!root || (!posts.length && vm.loading)) {
      return h('div', { class: 'wrap' }, back, h('div', { class: 'empty' }, t('Loading…')));
    }
    const commits = Math.max(1, posts.length);
    return h(
      'div',
      { class: 'wrap' },
      back,
      h(
        'div',
        { class: 'pr-head' },
        h(
          'h1',
          { class: 'pr-heading' },
          vm.subjectPrefix + subjectOf(root),
          h('span', { class: 'num' }, ` #${prNumber(root)}`),
        ),
        h(
          'button',
          { class: 'btn', title: t('Open original'), on: { click: () => this.actions.showOriginal(root) } },
          icon(ICONS.open, 'icon small'),
        ),
      ),
      h(
        'div',
        { class: 'pr-sub' },
        h('span', { class: 'badge-open' }, icon(PR, 'icon small'), t('Open')),
        h(
          'span',
          null,
          tn(
            commits,
            '{who} wants to merge {n} commit into main from {branch}',
            '{who} wants to merge {n} commits into main from {branch}',
            {
              who: `@${root.author.handle}`,
              branch: branchOf(root),
            },
          ),
        ),
      ),
      h(
        'div',
        { class: 'pr-tabs' },
        h('span', { class: 'tab on' }, t('Conversation'), h('span', { class: 'count' }, String(posts.length))),
        h('span', { class: 'tab' }, t('Commits'), h('span', { class: 'count' }, String(commits))),
        h(
          'span',
          { class: 'tab' },
          t('Files changed'),
          h('span', { class: 'count' }, String(Math.max(1, root.media.length))),
        ),
      ),
      h(
        'div',
        { class: 'pr-body' },
        h(
          'div',
          { class: 'timeline' },
          vm.picturesHidden && hasPictures(posts) ? picturesBanner('pics', () => this.actions.showPictures()) : null,
          posts.map((p) => this.comment(p, vm.picturesHidden)),
          h(
            'div',
            { class: 'merge-box' },
            h('div', { class: 'merge-title' }, t('Review required')),
            h('div', { class: 'merge-text' }, t('At least 1 approving review is required to merge.')),
            h(
              'div',
              { class: 'merge-actions' },
              h(
                'button',
                { class: 'btn primary', on: { click: () => this.actions.showOriginal(root) } },
                t('Review changes'),
              ),
              h('button', { class: 'btn', on: { click: () => this.actions.showOriginal(root) } }, t('Comment')),
            ),
          ),
        ),
        h(
          'aside',
          { class: 'sidebar' },
          h('div', { class: 'side-title' }, t('Reviewers')),
          h(
            'div',
            { class: 'side-text' },
            vm.accountName || t('You'),
            h('span', { class: 'pending' }, ' • ', t('Awaiting review')),
          ),
          h('div', { class: 'side-title' }, t('Labels')),
          h('div', null, h('span', { class: 'label', style: `background:${label(root)[1]}` }, label(root)[0])),
          h('div', { class: 'side-title' }, t('Assignees')),
          h('div', { class: 'side-text faint' }, t('No one assigned')),
        ),
      ),
    );
  }

  private comment(p: Post, hidePictures: boolean): HTMLElement {
    return h(
      'article',
      { class: 'comment' },
      avatar(p.author, 'avatar'),
      h(
        'div',
        { class: 'comment-box' },
        h(
          'div',
          { class: 'comment-head' },
          h('b', null, p.author.handle),
          ' ',
          t('commented {when}', { when: relative(p.createdAt) }),
          p.repostedBy ? h('span', { class: 'faint' }, ` · ${t('via {name}', { name: p.repostedBy.name })}`) : null,
        ),
        h(
          'div',
          { class: 'comment-body' },
          body(p, { text: 'msg-text', quote: 'quote', attachments: 'atts', stats: 'stats' }, hidePictures, (m) =>
            this.actions.viewPicture(m.url),
          ),
        ),
      ),
    );
  }
}
