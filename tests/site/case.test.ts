import { describe, expect, it } from 'vitest';
import { exists, page, text } from './helpers.ts';

describe('case page', () => {
  it.each([
    ['work/sped-ecd/index.html', ['Context', 'What I did', 'Result']],
    ['pt/work/sped-ecd/index.html', ['Contexto', 'O que eu fiz', 'Resultado']],
  ])('%s has the sections in the fixed order', (file, headings) => {
    expect(page(file).querySelectorAll('main h2').map((h) => h.text.trim())).toEqual(headings);
  });

  it('draws the before and after diagrams and shows the result', () => {
    const doc = page('work/sped-ecd/index.html');
    expect(doc.querySelectorAll('figure.diagram')).toHaveLength(2);
    expect(doc.querySelector('main')!.text).toContain('~1 h → ~8 min');
  });

  // On a phone "~1 h" ended one line and "→ ~8 min" started the next, splitting the comparison.
  it.each(['work/sped-ecd/index.html', 'index.html'])('%s keeps a timing result on one line', (file) => {
    const doc = page(file);
    expect(doc.querySelector('p.result mark .timing')?.text.trim()).toBe('~1 h → ~8 min');
    const css = doc.querySelectorAll('style').map((s) => s.text).join('\n');
    const linked = doc
      .querySelectorAll('link[rel="stylesheet"]')
      .map((l) => text(l.getAttribute('href')!.replace(/^\//, '')))
      .join('\n');
    expect(`${css}\n${linked}`.replace(/\s+/g, '')).toMatch(/\.timing[^{]*\{[^}]*white-space:nowrap/);
  });

  // A frame groups boxes (e.g. what one orchestrator runs). Dashed so it never reads as one more system.
  it('draws a group as a dashed frame, not traced by the pen', () => {
    const doc = page('work/sped-ecd/index.html');
    const [before, after] = doc.querySelectorAll('figure.diagram');
    expect(before!.querySelectorAll('.frames path')).toHaveLength(0);
    const frames = after!.querySelectorAll('.frames path');
    expect(frames).toHaveLength(2); // wide and narrow
    // The pen's draw-in normalises every path to length 1, which would turn the dashes into one solid line.
    expect(frames.some((p) => p.hasAttribute('pathLength'))).toBe(false);
    expect(after!.querySelector('.frames text')?.text.trim()).toBe('FIXTURE runtime');
    const css = doc.querySelectorAll('style').map((s) => s.text).join('\n');
    const linked = doc
      .querySelectorAll('link[rel="stylesheet"]')
      .map((l) => text(l.getAttribute('href')!.replace(/^\//, '')))
      .join('\n');
    expect(`${css}\n${linked}`.replace(/\s+/g, '')).toMatch(/\.frames[^{]*path[^{]*\{[^}]*stroke-dasharray:\d+(px)?,?\d/);
  });

  it('puts the diagrams between What I did and Result', () => {
    const main = page('work/sped-ecd/index.html').querySelector('main')!.innerHTML;
    const did = main.indexOf('What I did</h2>');
    const figure = main.indexOf('<figure class="diagram');
    expect(did).toBeGreaterThan(-1);
    expect(figure).toBeGreaterThan(did);
    expect(main.indexOf('Result</h2>')).toBeGreaterThan(figure);
  });

  it.each([
    ['work/sped-ecd/index.html', 'pt-BR', 'https://maffaciolli.dev/pt/work/sped-ecd'],
    ['pt/work/sped-ecd/index.html', 'en', 'https://maffaciolli.dev/work/sped-ecd'],
  ])('%s points hreflang %s at its pair', (file, hreflang, href) => {
    expect(page(file).querySelector(`link[rel="alternate"][hreflang="${hreflang}"]`)?.getAttribute('href')).toBe(href);
  });

  it('links the cases in order', () => {
    const sped = page('work/sped-ecd/index.html');
    expect(sped.querySelector('a[rel="prev"]')).toBeNull();
    expect(sped.querySelector('a[rel="next"]')?.getAttribute('href')).toBe('/work/tef-payments');
    const tef = page('pt/work/tef-payments/index.html');
    expect(tef.querySelector('a[rel="prev"]')?.getAttribute('href')).toBe('/pt/work/sped-ecd');
    expect(tef.querySelector('a[rel="next"]')).toBeNull();
  });

  it('does not build pages for unpublished cases', () => {
    expect(exists('work/erp-modernization/index.html')).toBe(false);
    expect(exists('pt/work/erp-modernization/index.html')).toBe(false);
  });
});
