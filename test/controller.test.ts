// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SourceAdapter } from '../src/core/adapter';
import { DEFAULT_BRANDING } from '../src/core/branding';
import { DEFAULT_SETTINGS } from '../src/core/settings';
import { PostStore } from '../src/core/store';
import { Controller } from '../src/content/controller';
import { makePost } from './helpers';

const frame = () => new Promise((r) => setTimeout(r, 30));

let current: Controller | undefined;
afterEach(() => {
  current?.destroy();
  sessionStorage.clear();
});

function setup() {
  document.title = 'Home / Site';
  const adapter: SourceAdapter = {
    id: 't',
    name: 'Test',
    matchHost: () => true,
    capture: () => true,
    parse: () => [],
    openThread: vi.fn(),
    closeThread: vi.fn(),
    loadMore: vi.fn(),
  };
  const store = new PostStore();
  const controller = new Controller(adapter, store, { ...DEFAULT_SETTINGS });
  current = controller;
  const shadow = () => document.getElementById('socialinbox-root')?.shadowRoot;
  return { adapter, store, controller, shadow };
}

const bossKey = () =>
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyM', altKey: true, shiftKey: true, bubbles: true }));

const press = (key: string) => {
  const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  document.body.dispatchEvent(e);
  return e;
};
const cursorText = (root: ShadowRoot) => root.querySelector('[aria-current="true"]')?.textContent ?? '';

const escKey = () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

describe('Controller', () => {
  it('shows an inbox grouped by conversation and disguises the tab', async () => {
    const { store, shadow } = setup();
    store.add([
      { post: makePost({ id: '1', text: 'First', conversationId: 'c1' }), origin: 'timeline' },
      { post: makePost({ id: '2', text: 'Second', conversationId: 'c1' }), origin: 'timeline' },
      { post: makePost({ id: '3', text: 'Third', conversationId: 'c3' }), origin: 'timeline' },
    ]);
    await frame();
    expect(shadow()?.querySelectorAll('[role="listitem"]')).toHaveLength(2);
    expect(document.title).toBe('Inbox (2) - Mail');
  });

  it('opens a thread through the adapter and marks it read', async () => {
    const { store, shadow, adapter } = setup();
    store.add([{ post: makePost({ id: '1', text: 'Hello thread', conversationId: 'c1' }), origin: 'timeline' }]);
    await frame();
    (shadow()!.querySelector('[role="listitem"]') as HTMLElement).click();
    expect(adapter.openThread).toHaveBeenCalledOnce();
    expect(shadow()!.querySelectorAll('article')).toHaveLength(1);
    expect(document.title).toBe('Hello thread - Mail');
  });

  it('boss key removes the overlay and restores the title, then brings it back', async () => {
    const { store, shadow } = setup();
    store.add([{ post: makePost({ id: '1' }), origin: 'timeline' }]);
    await frame();
    bossKey();
    expect(shadow()).toBeUndefined();
    expect(document.title).toBe('Home / Site');
    bossKey();
    expect(shadow()?.querySelectorAll('[role="listitem"]')).toHaveLength(1);
  });

  it('says Loading, not empty, while a reloaded page is still settling', async () => {
    const { store, shadow } = setup();
    // Data arrives, but nothing for the inbox yet (e.g. only a thread reply).
    store.add([{ post: makePost({ id: 'r', conversationId: 'c9' }), origin: 'thread' }]);
    await frame();
    expect(shadow()?.textContent).toContain('Loading');
  });

  it('puts the overlay back if the site removes it', async () => {
    const { store, shadow } = setup();
    store.add([{ post: makePost({ id: '1' }), origin: 'timeline' }]);
    await frame();
    document.getElementById('socialinbox-root')!.remove();
    await frame();
    expect(shadow()?.querySelectorAll('[role="listitem"]')).toHaveLength(1);
  });

  it('uses the uploaded logo in the overlay and as the tab icon', async () => {
    const { store, shadow, controller } = setup();
    store.add([{ post: makePost({ id: '1' }), origin: 'timeline' }]);
    await frame();
    const logo = 'data:image/png;base64,TE9HTw==';
    const icon = 'data:image/png;base64,SUNPTg==';
    controller.setBranding({ ...DEFAULT_BRANDING, logo, icon, logoAsIcon: true });
    expect(shadow()?.querySelector('.custom-logo')?.getAttribute('src')).toBe(logo);
    expect(document.querySelector<HTMLLinkElement>('link[rel="icon"]')?.href).toBe(icon);
    controller.setBranding({ ...DEFAULT_BRANDING, logo, icon, logoAsIcon: false });
    expect(document.querySelector<HTMLLinkElement>('link[rel="icon"]')?.href).not.toBe(icon);
  });

  it('hides pictures until asked, then shows them for that conversation', async () => {
    const { store, shadow, controller } = setup();
    const media = [{ type: 'image' as const, url: 'https://img/p.jpg' }];
    store.add([{ post: makePost({ id: '1', conversationId: 'c1', media }), origin: 'timeline' }]);
    await frame();
    (shadow()!.querySelector('[role="listitem"]') as HTMLElement).click();
    expect(shadow()!.querySelector('img[src="https://img/p.jpg"]')).toBeNull();
    (shadow()!.querySelector('.pics-btn') as HTMLElement).click();
    expect(shadow()!.querySelector('img[src="https://img/p.jpg"]')).not.toBeNull();
    controller.setSettings({ ...DEFAULT_SETTINGS, showPictures: true });
    expect(shadow()!.querySelector('.pics-btn')).toBeNull();
  });

  it('Esc swaps the feed for made-up work mail that never leads to the site, and back', async () => {
    const { store, shadow, adapter } = setup();
    store.add([{ post: makePost({ id: '1', text: 'My social post' }), origin: 'timeline' }]);
    await frame();
    escKey();
    expect(shadow()!.textContent).not.toContain('My social post');
    expect(shadow()!.textContent).toContain('IT Service Desk');
    expect(document.title).toBe('Inbox (3) - Mail');
    (shadow()!.querySelector('[role="listitem"]') as HTMLElement).click();
    expect(adapter.openThread).not.toHaveBeenCalled();
    expect(shadow()!.querySelectorAll('article')).toHaveLength(1);
    (shadow()!.querySelector('[title="Open original"]') as HTMLElement).click();
    expect(shadow()).toBeDefined();
    escKey();
    expect(shadow()!.textContent).toContain('My social post');
  });

  it('keeps the decoy up across a page reload', async () => {
    setup();
    escKey();
    current!.destroy();
    const { shadow } = setup();
    await frame();
    expect(shadow()!.textContent).toContain('IT Service Desk');
  });

  it('moves through the inbox with j/k and arrows, opens with Enter and goes back with u', async () => {
    const { store, shadow, adapter } = setup();
    store.add(
      ['One', 'Two', 'Three'].map((text, i) => ({
        post: makePost({ id: `${i}`, text, conversationId: `c${i}` }),
        origin: 'timeline' as const,
      })),
    );
    await frame();
    press('j');
    expect(cursorText(shadow()!)).toContain('One');
    press('ArrowDown');
    press('j');
    press('j'); // stays on the last row
    expect(cursorText(shadow()!)).toContain('Three');
    expect(adapter.loadMore).toHaveBeenCalled();
    press('k');
    expect(cursorText(shadow()!)).toContain('Two');
    press('Enter');
    expect(adapter.openThread).toHaveBeenCalledWith(expect.objectContaining({ id: '1' }));
    expect(document.title).toBe('Two - Mail');
    press('j'); // in a conversation, j opens the next one
    expect(document.title).toBe('Three - Mail');
    press('u');
    expect(shadow()!.querySelectorAll('[role="listitem"]')).toHaveLength(3);
  });

  it('Space shows and hides the pictures of the open conversation', async () => {
    const { store, shadow } = setup();
    const media = [{ type: 'image' as const, url: 'https://img/p.jpg' }];
    store.add([{ post: makePost({ id: '1', media }), origin: 'timeline' }]);
    await frame();
    press('j');
    press('o');
    const img = () => shadow()!.querySelector('img[src="https://img/p.jpg"]');
    expect(img()).toBeNull();
    expect(press(' ').defaultPrevented).toBe(true);
    expect(img()).not.toBeNull();
    press(' ');
    expect(img()).toBeNull();
  });

  it("keeps the hidden site's own shortcuts from firing", async () => {
    const { store } = setup();
    store.add([{ post: makePost({ id: '1' }), origin: 'timeline' }]);
    await frame();
    const site = vi.fn();
    document.addEventListener('keydown', site);
    press('l');
    press('j');
    expect(site).not.toHaveBeenCalled();
    document.removeEventListener('keydown', site);
  });

  it('search filters the inbox, matches replies, and / focuses the box', async () => {
    const { store, shadow, adapter } = setup();
    store.add([
      { post: makePost({ id: '1', text: 'Sunrise hike', conversationId: 'c1' }), origin: 'timeline' },
      { post: makePost({ id: '2', text: 'Budget notes', conversationId: 'c2' }), origin: 'timeline' },
      { post: makePost({ id: '3', text: 'Which trail?', conversationId: 'c1' }), origin: 'thread' },
    ]);
    await frame();
    const input = shadow()!.querySelector<HTMLInputElement>('[role="search"] input')!;
    expect(press('/').defaultPrevented).toBe(true);
    expect(shadow()!.activeElement).toBe(input);
    const type = (v: string) => {
      input.value = v;
      input.dispatchEvent(new Event('input'));
    };
    type('trail');
    let rows = shadow()!.querySelectorAll('[role="listitem"]');
    expect(rows).toHaveLength(1);
    expect(rows[0]!.textContent).toContain('Sunrise hike');
    expect(document.title).toBe('Inbox (2) - Mail');
    vi.mocked(adapter.loadMore).mockClear();
    type('nothing like this');
    expect(shadow()!.textContent).toContain('No messages matched');
    await frame();
    expect(adapter.loadMore).not.toHaveBeenCalled();
    type('');
    rows = shadow()!.querySelectorAll('[role="listitem"]');
    expect(rows).toHaveLength(2);
  });

  it('clears the search when the decoy comes up', async () => {
    const { store, shadow } = setup();
    store.add([{ post: makePost({ id: '1', text: 'Sunrise hike' }), origin: 'timeline' }]);
    await frame();
    const input = shadow()!.querySelector<HTMLInputElement>('[role="search"] input')!;
    input.value = 'hike';
    input.dispatchEvent(new Event('input'));
    escKey();
    expect(input.value).toBe('');
    expect(shadow()!.querySelectorAll('[role="listitem"]').length).toBeGreaterThan(5);
  });

  it('shows the chosen account, tab title and [External] tag, but no tag in the decoy', async () => {
    const { store, shadow, controller } = setup();
    store.add([{ post: makePost({ id: '1', text: 'Sunrise hike' }), origin: 'timeline' }]);
    await frame();
    controller.setBranding({
      ...DEFAULT_BRANDING,
      accountName: 'Alex Morgan',
      accountEmail: 'alex@example.com',
      tabTitle: 'Inbox - Northwind Mail',
      externalTag: true,
    });
    expect(shadow()!.querySelector('.me')?.textContent).toBe('A');
    expect(shadow()!.querySelector('.me')?.getAttribute('title')).toBe('Alex Morgan\nalex@example.com');
    expect(shadow()!.querySelector('.subject')?.textContent).toBe('[External] Sunrise hike');
    expect(document.title).toBe('Inbox - Northwind Mail');
    escKey();
    expect(shadow()!.querySelector('.subject')?.textContent).not.toContain('[External]');
  });

  it('opens pictures in a viewer, steps through the conversation, and closes for the decoy', async () => {
    const { store, shadow, controller } = setup();
    controller.setSettings({ ...DEFAULT_SETTINGS, showPictures: true });
    const img = (n: number) => ({ type: 'image' as const, url: `https://img/${n}.jpg` });
    store.add([
      { post: makePost({ id: '1', conversationId: 'c1', media: [img(1), img(2)] }), origin: 'timeline' },
      {
        post: makePost({ id: '2', conversationId: 'c1', createdAt: Date.UTC(2026, 11, 11), media: [img(3)] }),
        origin: 'thread',
      },
    ]);
    await frame();
    press('j');
    press('o');
    const viewer = () => shadow()!.querySelector<HTMLElement>('.viewer')!;
    expect(viewer().hidden).toBe(true);
    shadow()!.querySelectorAll<HTMLElement>('.atts-item')[1]!.click();
    expect(viewer().hidden).toBe(false);
    expect(viewer().textContent).toContain('2 of 3');
    press('ArrowRight');
    expect(viewer().querySelector('img')?.getAttribute('src')).toBe('https://img/3.jpg');
    press('ArrowRight'); // stays on the last one
    expect(viewer().textContent).toContain('3 of 3');
    press('ArrowLeft');
    expect(viewer().textContent).toContain('2 of 3');
    escKey();
    expect(viewer().hidden).toBe(true);
    escKey();
    expect(viewer().hidden).toBe(true);
    shadow()!.querySelectorAll<HTMLElement>('.atts-item')[0]!.click();
    (viewer().querySelector('[title="Close"]') as HTMLElement).click();
    expect(viewer().hidden).toBe(true);
  });

  it('turns off when disabled in settings', async () => {
    const { controller, shadow } = setup();
    controller.setSettings({ ...DEFAULT_SETTINGS, enabled: false });
    expect(shadow()).toBeUndefined();
  });
});
