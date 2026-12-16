import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parse, type HTMLElement } from 'node-html-parser';
import { describe, expect, it } from 'vitest';
import { OUT, page } from './helpers.ts';

const REPO = 'https://github.com/maffaciolli/ArchitectureGuard';
const PAGES = [
  ['projects/architecture-guard/index.html', 'en'],
  ['pt/projects/architecture-guard/index.html', 'pt'],
] as const;

/** Every stylesheet the page ships: inline <style> blocks and linked files from the build. */
function cssOf(doc: HTMLElement): string {
  const inline = doc.querySelectorAll('style').map((s) => s.text);
  const linked = doc
    .querySelectorAll('link[rel="stylesheet"]')
    .map((l) => readFileSync(path.join(OUT, l.getAttribute('href')!), 'utf8'));
  return [...inline, ...linked].join('\n');
}

describe('project page', () => {
  it.each([
    [PAGES[0][0], ['Context', 'What I built', 'Current state']],
    [PAGES[1][0], ['Contexto', 'O que construí', 'Estado atual']],
  ])('%s has the sections in the fixed order', (file, headings) => {
    expect(page(file).querySelectorAll('main h2').map((h) => h.text.trim())).toEqual(headings);
  });

  it.each(PAGES)('%s takes its name, summary and stack from data/cv.yaml, and says it is personal', (file, lang) => {
    const doc = page(file);
    expect(doc.querySelector('h1')?.text.trim()).toBe('ArchitectureGuard');
    expect(doc.querySelector('.lead')?.text).toContain(lang === 'en' ? 'A library for writing architecture tests' : 'Uma biblioteca');
    expect(doc.querySelector('.meta')?.text.trim()).toBe(
      lang === 'en' ? 'Personal project · FIXTURE in development' : 'Projeto pessoal · FIXTURE em desenvolvimento',
    );
    expect(doc.querySelector('.stack')?.text).toContain('Roslyn');
  });

  // The footer's "Source on GitHub" points at this site's own repository, so the project's link names the project.
  it.each(PAGES)('%s links the repository at the top and at the end, by the project name', (file, lang) => {
    const links = page(file).querySelectorAll(`a[href="${REPO}"]`);
    expect(links).toHaveLength(2);
    for (const link of links) expect(link.text.trim()).toBe(`ArchitectureGuard ${lang === 'en' ? 'on' : 'no'} GitHub`);
  });

  it.each(PAGES)('%s draws its diagram once, captioned', (file, lang) => {
    const figures = page(file).querySelectorAll('figure.diagram');
    expect(figures).toHaveLength(1);
    expect(figures[0]!.querySelector('figcaption')?.text.trim()).toBe(
      lang === 'en' ? 'FIXTURE pipeline caption' : 'FIXTURE legenda do pipeline',
    );
  });

  // The Shiki theme writes the site's own custom properties, so the dark theme follows without a second theme.
  it('colors C# with the --code-* tokens and leaves names in ink', () => {
    const code = parse(page(PAGES[0][0]).querySelector('main pre')!.innerHTML);
    const colorOf = (text: string) => code.querySelectorAll('span[style]').find((s) => s.text.trim() === text)?.getAttribute('style');
    expect(colorOf('public')).toBe('color:var(--code-keyword)');
    expect(colorOf('var')).toBe('color:var(--code-keyword)');
    expect(colorOf('FromSolution')).toBe('color:var(--code-function)');
    expect(colorOf('"Fixture.slnx"')).toBe('color:var(--code-string)');
    // Shiki merges neighbors of the same color, so the local, the operator and the receiver share one span.
    expect(colorOf('types = Types.')).toBe('color:var(--ink)');
  });

  it('sets code in ink, with the comments muted, in the mono face', () => {
    const doc = page(PAGES[0][0]);
    const pre = doc.querySelector('main pre')!;
    expect(pre.getAttribute('style')).toContain('color:var(--ink)');
    // node-html-parser keeps a <pre> as raw text, so parse its inside on its own. Shiki may give the "//" its
    // own span, so check every span of the comment line.
    const code = parse(pre.innerHTML);
    const comment = code.querySelectorAll('span.line').find((l) => l.text.includes('// Arrange'))!;
    const tokens = comment.querySelectorAll('span[style]').filter((s) => s.text.trim() !== '');
    expect(tokens.map((s) => s.getAttribute('style'))).toEqual(tokens.map(() => 'color:var(--muted)'));
    expect(tokens.length).toBeGreaterThan(0);
    const css = cssOf(doc).replace(/\s+/g, '');
    // The minifier writes transparent as #0000.
    expect(css).toMatch(/pre[^{]*\{[^}]*background-color:(?:transparent|#0000)!important/);
    expect(css).toContain('font-family:var(--font-mono)');
    expect(css).toContain('JetBrainsMono');
  });

  // A <slot> inside <head> once stopped Astro from injecting any page's CSS; the pages shipped unstyled.
  it.each(['index.html', PAGES[0][0]])('%s ships the site stylesheet', (file) => {
    expect(cssOf(page(file))).toContain('--paper');
  });

  it('loads the mono face only where there is code', () => {
    expect(cssOf(page('index.html'))).not.toContain('JetBrains');
  });
});
