import { describe, expect, it } from 'vitest';
import { alternates, localePath } from '../src/i18n/paths.ts';
import { STRINGS } from '../src/i18n/strings.ts';

describe('localePath', () => {
  it.each([
    ['en', '/', '/'],
    ['pt', '/', '/pt/'],
    ['en', '/work/sped-ecd', '/work/sped-ecd'],
    ['pt', '/work/sped-ecd', '/pt/work/sped-ecd'],
  ] as const)('%s %s -> %s', (lang, path, want) => {
    expect(localePath(lang, path)).toBe(want);
  });

  it('rejects a path without the leading slash', () => {
    expect(() => localePath('pt', 'work/x')).toThrow(/start with "\/"/);
  });
});

describe('alternates', () => {
  it('lists en, pt-BR and x-default as absolute urls', () => {
    expect(alternates('/work/sped-ecd')).toEqual([
      { hreflang: 'en', href: 'https://maffaciolli.dev/work/sped-ecd' },
      { hreflang: 'pt-BR', href: 'https://maffaciolli.dev/pt/work/sped-ecd' },
      { hreflang: 'x-default', href: 'https://maffaciolli.dev/work/sped-ecd' },
    ]);
  });
});

describe('home intro', () => {
  it.each(['en', 'pt'] as const)('highlights a phrase that is really in the %s sentence', (lang) => {
    expect(STRINGS['home.intro'][lang]).toContain(STRINGS['home.introMark'][lang]);
  });
});

describe('STRINGS', () => {
  it('has a non-empty en and pt text for every key', () => {
    for (const [key, text] of Object.entries(STRINGS)) {
      expect(text.en.trim(), `${key}.en`).not.toBe('');
      expect(text.pt.trim(), `${key}.pt`).not.toBe('');
    }
  });
});
