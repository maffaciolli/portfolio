import { describe, expect, it } from 'vitest';
import { CASE_SLUGS, type CaseSlug } from '../src/data/cases.ts';
import { renderDiagram } from '../src/diagrams/render.ts';
import { getHomeDiagram } from '../src/lib/home-diagram.ts';

const home = getHomeDiagram();
const all: ReadonlySet<CaseSlug> = new Set(CASE_SLUGS);
const none: ReadonlySet<CaseSlug> = new Set();

describe('home diagram', () => {
  it.each([
    ['wide', 'en'],
    ['wide', 'pt'],
    ['narrow', 'en'],
    ['narrow', 'pt'],
  ] as const)('fits its %s layout in %s with every note', (layout, lang) => {
    const model = renderDiagram(home, { layout, lang, published: all });
    expect(model.notes.map((n) => n.id)).toEqual(['architecture', 'security', 'sped', 'tef']);
    expect(model.notes.find((n) => n.id === 'architecture')).toMatchObject({
      target: 'apis',
      href: lang === 'pt' ? '/pt/work/erp-modernization' : '/work/erp-modernization',
    });
  });

  // The Conecta work was a redesign of the whole system, so the home names that and shows no timing for it.
  it.each([
    ['en', 'redesigned the architecture of a whole ERP'],
    ['pt', 'redesenho da arquitetura de um ERP inteiro'],
  ] as const)('names the architecture redesign in %s, unlinked while its case is unpublished', (lang, text) => {
    const note = renderDiagram(home, { layout: 'wide', lang, published: none }).notes.find((n) => n.id === 'architecture')!;
    expect(note.lines.join(' ')).toBe(text);
    expect(note.href).toBeNull();
  });

  it('links the TEF note to its case once published', () => {
    const tef = renderDiagram(home, { layout: 'wide', lang: 'pt', published: all }).notes.find((n) => n.id === 'tef')!;
    expect(tef.href).toBe('/pt/work/tef-payments');
  });
});
