import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { resolveLang, setLang, t, TABLES, tn } from '../src/core/i18n';

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? sources(p) : p.endsWith('.ts') ? [p] : [];
  });
}

/** Every literal passed to t(), tn() or msg() anywhere in src/. */
function usedKeys(): Set<string> {
  const keys = new Set<string>();
  const lit = String.raw`('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")`;
  const call = new RegExp(String.raw`\b(?:t|msg)\(\s*${lit}`, 'g');
  const plural = new RegExp(String.raw`\btn\([^,]+,\s*${lit},\s*${lit}`, 'g');
  const unquote = (s: string) => s.slice(1, -1).replace(/\\(.)/g, '$1');
  for (const file of sources('src').filter((f) => !f.endsWith(path.join('core', 'i18n.ts')))) {
    const code = readFileSync(file, 'utf8');
    for (const m of code.matchAll(call)) keys.add(unquote(m[1]!));
    for (const m of code.matchAll(plural)) {
      keys.add(unquote(m[1]!));
      keys.add(unquote(m[2]!));
    }
  }
  // Plural pairs listed in arrays and passed to tn()/t() indirectly.
  for (const m of readFileSync('src/core/email.ts', 'utf8').matchAll(/'(\{n\} [a-z]+(?: ago)?)'/g)) keys.add(m[1]!);
  return keys;
}

const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

afterEach(() => setLang('en'));

describe('i18n', () => {
  const used = usedKeys();

  it('finds the interface strings', () => {
    expect(used.size).toBeGreaterThan(100);
  });

  describe.each(Object.entries(TABLES))('%s', (_lang, table) => {
    it('translates every interface string, with the same placeholders', () => {
      expect([...used].filter((k) => !table[k])).toEqual([]);
      for (const k of used) expect(vars(table[k] ?? k), k).toEqual(vars(k));
    });

    it('has no unused translations', () => {
      expect(Object.keys(table).filter((k) => !used.has(k))).toEqual([]);
    });
  });

  it('follows the browser when set to auto', () => {
    expect(resolveLang('auto', ['zh-TW', 'en'])).toBe('zh-TW');
    expect(resolveLang('auto', ['zh-HK'])).toBe('zh-TW');
    expect(resolveLang('auto', ['zh-Hant-HK'])).toBe('zh-TW');
    expect(resolveLang('auto', ['zh'])).toBe('zh-CN');
    expect(resolveLang('auto', ['zh-CN'])).toBe('zh-CN');
    expect(resolveLang('auto', ['ja-JP'])).toBe('ja');
    expect(resolveLang('auto', ['pt-PT'])).toBe('pt-BR');
    expect(resolveLang('auto', ['de-AT', 'en'])).toBe('de');
    expect(resolveLang('auto', ['it-IT'])).toBe('en');
    expect(resolveLang('auto', ['en-GB', 'zh-TW'])).toBe('en');
    expect(resolveLang('auto', [])).toBe('en');
    expect(resolveLang('en', ['zh-TW'])).toBe('en');
    expect(resolveLang('zh-TW', ['en-US'])).toBe('zh-TW');
  });

  it('translates and fills placeholders', () => {
    expect(tn(1, '{n} like', '{n} likes')).toBe('1 like');
    expect(tn(3, '{n} like', '{n} likes')).toBe('3 likes');
    setLang('zh-TW');
    expect(t('Inbox ({n}) - Mail', { n: 4 })).toBe('收件匣 (4) - 郵件');
    expect(tn(3, '{n} like', '{n} likes')).toBe('3 個讚');
    expect(t('Not in the table')).toBe('Not in the table');
  });
});
