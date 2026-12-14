import { describe, expect, it } from 'vitest';
import { page } from './helpers.ts';

describe('base layout', () => {
  it.each([
    ['index.html', 'en'],
    ['pt/index.html', 'pt-BR'],
  ])('%s declares html lang %s', (file, lang) => {
    expect(page(file).querySelector('html')?.getAttribute('lang')).toBe(lang);
  });

  it.each(['index.html', 'pt/index.html'])('%s links the Portuguese home with hreflang', (file) => {
    const link = page(file).querySelector('link[rel="alternate"][hreflang="pt-BR"]');
    expect(link?.getAttribute('href')).toBe('https://maffaciolli.dev/pt/');
  });

  it.each(['index.html', 'pt/index.html'])('%s shows the name as the only h1', (file) => {
    const h1s = page(file).querySelectorAll('h1');
    expect(h1s).toHaveLength(1);
    expect(h1s[0]!.text.trim()).toBe('Matheus Luis de Oliveira');
  });
});
