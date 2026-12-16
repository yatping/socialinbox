// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import type { ViewActions, ViewModel } from '../src/core/theme';
import { themes } from '../src/themes';
import { makePost } from './helpers';

function vm(over: Partial<ViewModel> = {}): ViewModel {
  const a = makePost({
    id: 'a',
    text: 'Subject A\nbody',
    media: [{ type: 'image', url: 'https://img/1.jpg' }],
    metrics: { likes: 12, replies: 3, reposts: 0 },
  });
  const b = makePost({
    id: 'b',
    text: '<img src=x onerror=alert(1)>',
    author: { id: 'u2', name: 'Bob', handle: 'bob' },
  });
  return {
    sourceName: 'Test',
    view: 'inbox',
    inbox: [
      { post: a, count: 3, unread: true },
      { post: b, count: 1, unread: false },
    ],
    thread: [],
    loading: false,
    unreadCount: 1,
    picturesHidden: false,
    query: '',
    subjectPrefix: '',
    ...over,
  };
}

function actions(): ViewActions {
  return {
    openPost: vi.fn(),
    back: vi.fn(),
    loadMore: vi.fn(),
    showOriginal: vi.fn(),
    refresh: vi.fn(),
    showPictures: vi.fn(),
    search: vi.fn(),
    viewPicture: vi.fn(),
  };
}

describe.each(Object.entries(themes))('theme %s', (_id, { create }) => {
  it('renders inbox rows and opens a post on click', () => {
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    const theme = create();
    const act = actions();
    theme.mount(root, act);
    theme.update(vm());
    expect(root.textContent).toContain('Subject A');
    // The sender, by name or (code review) by handle.
    expect(root.textContent).toMatch(/Ada Lovelace|@ada/);
    // Post text is never parsed as HTML.
    expect(root.querySelector('img[src="x"]')).toBeNull();
    const row = [...root.querySelectorAll('[role="listitem"]')][0] as HTMLElement;
    row.click();
    expect(act.openPost).toHaveBeenCalledOnce();
    // The unread count shows in the tab title.
    expect(theme.documentTitle(vm())).toContain('(1)');
  });

  it("shows the user's logo in place of the default mark, and back again", () => {
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    const theme = create();
    theme.mount(root, actions());
    theme.update(vm());
    expect(root.querySelector('.custom-logo')).toBeNull();
    const original = root.textContent;
    const logo = 'data:image/png;base64,iVBORw0KGgo=';
    theme.update(vm({ logoUrl: logo }));
    expect(root.querySelector('.custom-logo')?.getAttribute('src')).toBe(logo);
    theme.update(vm());
    expect(root.querySelector('.custom-logo')).toBeNull();
    expect(root.textContent).toBe(original);
  });

  it('renders a thread with every message and attachments', () => {
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    const theme = create();
    theme.mount(root, actions());
    const posts = vm().inbox.map((r) => r.post);
    theme.update(vm({ view: 'thread', thread: posts, threadRoot: posts[0] }));
    expect(root.querySelectorAll('article')).toHaveLength(2);
    expect(root.textContent).toContain('IMG_0001.jpg');
    expect(root.querySelector('.stats')?.textContent).toBe('12 likes · 3 replies');
    theme.unmount();
    expect(root.childNodes).toHaveLength(0);
  });

  it('hides pictures behind a banner without creating any <img> for them', () => {
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    const theme = create();
    const act = actions();
    theme.mount(root, act);
    const posts = vm().inbox.map((r) => r.post);
    theme.update(vm({ view: 'thread', thread: posts, threadRoot: posts[0], picturesHidden: true }));
    expect(root.querySelector('img[src="https://img/1.jpg"]')).toBeNull();
    expect(root.textContent).toContain('IMG_0001.jpg');
    (root.querySelector('.pics-btn') as HTMLElement).click();
    expect(act.showPictures).toHaveBeenCalledOnce();
    theme.update(vm({ view: 'thread', thread: posts, threadRoot: posts[0], picturesHidden: false }));
    expect(root.querySelector('img[src="https://img/1.jpg"]')).not.toBeNull();
    expect(root.querySelector('.pics')).toBeNull();
  });
});
