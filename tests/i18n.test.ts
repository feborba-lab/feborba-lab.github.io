import { describe, expect, it } from 'vitest';
import { en, pickLang, pt } from '../src/content/i18n.ts';

describe('i18n', () => {
  it('has the same keys in both languages and no empty text', () => {
    expect(Object.keys(pt).sort()).toEqual(Object.keys(en).sort());
    for (const [k, v] of [...Object.entries(en), ...Object.entries(pt)]) {
      expect(v.trim(), k).not.toBe('');
    }
  });

  it('defaults to English and only switches when asked', () => {
    expect(pickLang('', null)).toBe('en');
    expect(pickLang('?lang=pt', null)).toBe('pt');
    expect(pickLang('?lang=en', 'pt')).toBe('en');
    expect(pickLang('', 'pt')).toBe('pt');
    expect(pickLang('?lang=xx', 'zz')).toBe('en');
  });

  it('never mentions job hunting', () => {
    const text = JSON.stringify([en, pt]).toLowerCase();
    for (const word of ['job search', 'busca de emprego', 'procuro posições', 'open to work', 'candidat']) {
      expect(text).not.toContain(word);
    }
  });
});
