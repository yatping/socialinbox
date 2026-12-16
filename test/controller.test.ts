// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SourceAdapter } from '../src/core/adapter';
import { DEFAULT_SETTINGS } from '../src/core/settings';
import { PostStore } from '../src/core/store';
import { Controller } from '../src/content/controller';
import { makePost } from './helpers';

const frame = () => new Promise((r) => setTimeout(r, 30));

let current: Controller | undefined;
afterEach(() => current?.destroy());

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
    controller.setBranding({ logo, icon, logoAsIcon: true });
    expect(shadow()?.querySelector('.custom-logo')?.getAttribute('src')).toBe(logo);
    expect(document.querySelector<HTMLLinkElement>('link[rel="icon"]')?.href).toBe(icon);
    controller.setBranding({ logo, icon, logoAsIcon: false });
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

  it('turns off when disabled in settings', async () => {
    const { controller, shadow } = setup();
    controller.setSettings({ ...DEFAULT_SETTINGS, enabled: false });
    expect(shadow()).toBeUndefined();
  });
});
