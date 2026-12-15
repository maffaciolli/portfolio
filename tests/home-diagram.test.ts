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
    expect(model.notes.map((n) => n.id)).toEqual(['invoice', 'security', 'sped', 'tef']);
    expect(model.notes.find((n) => n.id === 'invoice')).toMatchObject({
      target: 'apis',
      href: lang === 'pt' ? '/pt/work/erp-modernization' : '/work/erp-modernization',
    });
  });

  it('shows the invoice number without a link while its case is unpublished', () => {
    const invoice = renderDiagram(home, { layout: 'wide', lang: 'en', published: none }).notes.find((n) => n.id === 'invoice')!;
    expect(invoice.lines.join(' ')).toContain('~1 min → 200 ms');
    expect(invoice.href).toBeNull();
  });

  it('links the TEF note to its case once published', () => {
    const tef = renderDiagram(home, { layout: 'wide', lang: 'pt', published: all }).notes.find((n) => n.id === 'tef')!;
    expect(tef.href).toBe('/pt/work/tef-payments');
  });
});
