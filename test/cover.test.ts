// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { showCover } from '../src/content/cover';

describe('showCover', () => {
  it('covers the page synchronously and removes itself', () => {
    const remove = showCover();
    const cover = document.getElementById('socialinbox-cover');
    expect(cover?.parentNode).toBe(document.documentElement);
    expect(cover?.style.position).toBe('fixed');
    expect(cover?.childNodes).toHaveLength(0);
    remove();
    expect(document.getElementById('socialinbox-cover')).toBeNull();
  });
});
