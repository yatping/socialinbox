import { describe, expect, it } from 'vitest';
import { matches } from '../src/core/search';
import { makePost } from './helpers';

describe('matches', () => {
  const post = makePost({
    text: 'Sunrise hike before work',
    quoted: makePost({ id: 'q', text: 'Trail map', author: { id: 'u9', name: 'Ranger Ruth', handle: 'ruth' } }),
  });

  it('matches every word, in any order and case, across text and people', () => {
    expect(matches(post, '')).toBe(true);
    expect(matches(post, 'HIKE sunrise')).toBe(true);
    expect(matches(post, 'ada hike')).toBe(true);
    expect(matches(post, '@ada')).toBe(true);
    expect(matches(post, 'trail ruth')).toBe(true);
    expect(matches(post, 'hike beach')).toBe(false);
  });

  it('folds full-width characters', () => {
    expect(matches(makePost({ text: 'ＡＢＣ 早安' }), 'abc 早安')).toBe(true);
  });
});
