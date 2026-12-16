import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { HTMLElement } from 'node-html-parser';
import { describe, expect, it } from 'vitest';
import { OUT, page } from './helpers.ts';

const PAGES = [
  ['index.html', ''],
  ['pt/index.html', '/pt'],
] as const;

/** Every stylesheet the page ships: inline <style> blocks and linked files from the build. */
function cssOf(doc: HTMLElement): string {
  const inline = doc.querySelectorAll('style').map((s) => s.text);
  const linked = doc
    .querySelectorAll('link[rel="stylesheet"]')
    .map((l) => readFileSync(path.join(OUT, l.getAttribute('href')!), 'utf8'));
  return [...inline, ...linked].join('\n');
}

/** The css with every @media block whose condition matches cut out, found by brace counting. */
function withoutMedia(css: string, condition: RegExp): string {
  let rest = css;
  for (let match = new RegExp(`@media\\s*${condition.source}\\s*\\{`).exec(rest); match; ) {
    let depth = 1;
    let i = match.index + match[0].length;
    while (i < rest.length && depth > 0) {
      if (rest[i] === '{') depth++;
      if (rest[i] === '}') depth--;
      i++;
    }
    rest = rest.slice(0, match.index) + rest.slice(i);
    match = new RegExp(`@media\\s*${condition.source}\\s*\\{`).exec(rest);
  }
  return rest;
}

/** The bodies of every @media block whose condition matches, found by brace counting, joined. */
function mediaBlock(css: string, condition: RegExp): string {
  const bodies: string[] = [];
  for (const match of css.matchAll(new RegExp(`@media\\s*${condition.source}\\s*\\{`, 'g'))) {
    let depth = 1;
    let i = match.index + match[0].length;
    const start = i;
    while (i < css.length && depth > 0) {
      if (css[i] === '{') depth++;
      if (css[i] === '}') depth--;
      i++;
    }
    bodies.push(css.slice(start, i - 1));
  }
  return bodies.join('\n');
}

describe('home', () => {
  it.each(PAGES)('%s names him, offers both CVs and the e-mail', (file) => {
    const doc = page(file);
    expect(doc.querySelector('h1')?.text.trim()).toBe('Matheus Luis de Oliveira');
    const hrefs = doc.querySelectorAll('a').map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('/cv/cv-en.pdf');
    expect(hrefs).toContain('/cv/cv-pt.pdf');
    expect(hrefs).toContain('mailto:matheus@maffaciolli.dev');
  });

  it('shows the results in English', () => {
    const text = page('index.html').text;
    expect(text).toContain('~1 h → ~8 min');
    expect(text).toContain('SQL injection · IDOR');
  });

  it('shows the results in Portuguese', () => {
    const text = page('pt/index.html').text;
    expect(text).toContain('~1 h → ~8 min');
    expect(text).toContain('autorização por perfil');
  });

  it.each(PAGES)('%s draws the diagram twice, links published cases only', (file, prefix) => {
    const doc = page(file);
    const figure = doc.querySelector('figure.diagram')!;
    expect(figure.querySelectorAll('svg')).toHaveLength(2);
    expect(figure.querySelector(`a[href="${prefix}/work/sped-ecd"]`)).not.toBeNull();
    expect(doc.querySelector(`a[href="${prefix}/work/erp-modernization"]`)).toBeNull();
    // The note can wrap onto several lines, so compare without whitespace.
    const squash = (s: string) => s.replace(/\s+/g, '');
    const architecture = prefix ? 'redesenho da arquitetura de um ERP inteiro' : 'redesigned the architecture of a whole ERP';
    expect(squash(figure.text)).toContain(squash(architecture));
    expect(figure.text).not.toContain('200 ms');
  });

  it('ships the drawing in the HTML and stops it under reduced motion', () => {
    const doc = page('index.html');
    expect(doc.querySelectorAll('figure.diagram svg path').length).toBeGreaterThan(10);
    const reduced = mediaBlock(cssOf(doc), /\(prefers-reduced-motion:\s*reduce\)/);
    expect(reduced.replace(/\s+/g, '')).toContain('animation:none');
  });

  // An override inside `reduce` can lose on specificity; starting the motion only under `no-preference` cannot.
  it('starts the drawing motion only when the visitor has not asked for reduced motion', () => {
    const css = cssOf(page('index.html'));
    const motion = /animation(?:-name)?\s*:[^;}]*\b(?:draw|write)\b/;
    expect(mediaBlock(css, /\(prefers-reduced-motion:\s*no-preference\)/)).toMatch(motion);
    expect(withoutMedia(css, /\(prefers-reduced-motion:\s*no-preference\)/)).not.toMatch(motion);
  });

  // The vertical drawing scales with its column, so without a cap a small tablet would set its handwriting at 35 px.
  it('swaps to the vertical drawing at 720px and below, capped in width', () => {
    const phone = mediaBlock(cssOf(page('index.html')), /\((?:max-width:\s*720px|width\s*<=\s*720px)\)/).replace(/\s+/g, '');
    expect(phone).toMatch(/\.wide[^{]*\{[^}]*display:none/);
    expect(phone).toMatch(/\.narrow[^{]*\{[^}]*display:block/);
    expect(phone).toMatch(/\.narrow[^{]*\{[^}]*max-width:26rem/);
  });

  // A line's highlighter painted after the line above it covers that line's descenders ("entry" read "entru").
  it.each(PAGES)('%s paints every highlighter of a note before any of its text', (file) => {
    const marked = page(file).querySelectorAll('figure.diagram g.note.marked');
    expect(marked.length).toBeGreaterThan(0);
    for (const note of marked) {
      const texts = note.querySelectorAll('text');
      const lastFlood = texts.findLastIndex((t) => t.hasAttribute('filter'));
      const firstPlain = texts.findIndex((t) => !t.hasAttribute('filter'));
      expect(lastFlood).toBeGreaterThanOrEqual(0);
      expect(firstPlain).toBeGreaterThan(lastFlood);
    }
  });

  it.each(PAGES)('%s lists the projects from data/cv.yaml, between the case studies and the experience', (file, prefix) => {
    const doc = page(file);
    const project = doc.querySelector('#projects h3 a');
    expect(project?.text.trim()).toBe('ArchitectureGuard');
    // The fixture content has a page for it, so the name opens the page rather than the repository.
    expect(project?.getAttribute('href')).toBe(`${prefix}/projects/architecture-guard`);
    const ids = doc.querySelectorAll('main > section').map((s) => s.id);
    expect(ids.indexOf('projects')).toBe(ids.indexOf('work') + 1);
    expect(ids.indexOf('experience')).toBe(ids.indexOf('projects') + 1);
  });

  it.each(PAGES)('%s lists the published case studies', (file, prefix) => {
    const work = page(file).querySelector('#work');
    const links = work?.querySelectorAll('a').map((a) => a.getAttribute('href')) ?? [];
    expect(links).toContain(`${prefix}/work/sped-ecd`);
    expect(links).toContain(`${prefix}/work/tef-payments`);
  });
});
