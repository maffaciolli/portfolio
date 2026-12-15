import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import type { CaseSlug } from '../src/data/cases.ts';
import { DiagramError, renderDiagram } from '../src/diagrams/render.ts';
import { DiagramSchema, type DiagramDef } from '../src/diagrams/schema.ts';

const sped = DiagramSchema.parse(parse(readFileSync('tests/fixtures/content/diagrams/sped-ecd.yaml', 'utf8')));
const none: ReadonlySet<CaseSlug> = new Set();

/** One box and one note per test, so each test changes only what it is about. */
function minimal(extra: Partial<Record<'notes' | 'edges', unknown[]>> = {}): DiagramDef {
  return DiagramSchema.parse({
    id: 'mini',
    size: { wide: { w: 960, h: 400 }, narrow: { w: 360, h: 600 } },
    nodes: [
      {
        id: 'apis',
        label: { en: 'APIs', pt: 'APIs' },
        wide: { x: 360, y: 200, w: 240, h: 120 },
        narrow: { x: 60, y: 300, w: 240, h: 100 },
      },
    ],
    ...extra,
  });
}

const securityNote = {
  id: 'security',
  target: 'apis',
  text: { en: 'security audit, unprompted', pt: 'auditoria de segurança por iniciativa própria' },
  result: 'security',
  wide: { x: 300, y: 40 },
  narrow: { x: 20, y: 20 },
};

describe('renderDiagram', () => {
  it('is deterministic', () => {
    const opts = { layout: 'wide', lang: 'en', state: 'after', published: none } as const;
    const first = renderDiagram(sped, opts);
    expect(first.strokes.length).toBeGreaterThan(0);
    expect(renderDiagram(sped, opts).strokes).toEqual(first.strokes);
  });

  it('draws each box in two passes with different strokes', () => {
    const boxes = renderDiagram(sped, { layout: 'wide', lang: 'en', state: 'after', published: none }).strokes.filter(
      (s) => s.kind === 'box' && s.ref === 'report',
    );
    expect(boxes).toHaveLength(2);
    expect(boxes[0]!.d).not.toBe(boxes[1]!.d);
  });

  it('unpublished note has no link', () => {
    const model = renderDiagram(sped, { layout: 'wide', lang: 'en', state: 'after', published: none });
    expect(model.notes.find((n) => n.id === 'sped')?.href).toBeNull();
  });

  it('published note links in its language', () => {
    const published: ReadonlySet<CaseSlug> = new Set(['sped-ecd']);
    const model = renderDiagram(sped, { layout: 'wide', lang: 'pt', state: 'after', published });
    expect(model.notes.find((n) => n.id === 'sped')?.href).toBe('/pt/work/sped-ecd');
  });

  it('note text carries the result', () => {
    const model = renderDiagram(sped, { layout: 'wide', lang: 'en', state: 'after', published: none });
    expect(model.notes.find((n) => n.id === 'sped')?.lines.join(' ')).toContain('~1 h → ~8 min');
  });

  it.each([
    ['wide', 38],
    ['narrow', 30],
  ] as const)('wraps %s notes at %i characters without splitting a result item', (layout, max) => {
    const model = renderDiagram(minimal({ notes: [securityNote] }), { layout, lang: 'en', published: none });
    const lines = model.notes[0]!.lines;
    expect(lines.length).toBeGreaterThan(1);
    for (const line of lines) expect(line.length).toBeLessThanOrEqual(max);
    expect(lines.some((line) => line.includes('SQL injection · IDOR'))).toBe(true);
    expect(lines.some((line) => line.includes('plaintext password storage'))).toBe(true);
  });

  // Greedy wrapping left one word alone on the last line ("… of a whole / ERP").
  it.each([
    ['wide', ['redesigned the architecture', 'of a whole ERP']],
    ['narrow', ['redesigned the architecture', 'of a whole ERP']],
  ] as const)('balances the lines of a %s note without a result', (layout, expected) => {
    const note = { ...securityNote, id: 'plain', result: undefined, text: { en: 'redesigned the architecture of a whole ERP', pt: 'x' } };
    const model = renderDiagram(minimal({ notes: [note] }), { layout, lang: 'en', published: none });
    expect(model.notes[0]!.lines).toEqual(expected);
  });

  it('keeps a result on its own line rather than balancing it', () => {
    const note = { ...securityNote, id: 'timing', text: { en: 'SPED ECD fiscal filing', pt: 'x' }, result: 'sped' };
    const model = renderDiagram(minimal({ notes: [note] }), { layout: 'narrow', lang: 'en', published: none });
    expect(model.notes[0]!.lines).toEqual(['SPED ECD fiscal filing:', '~1 h → ~8 min']);
  });

  it('runs an edge along the lane its layout names', () => {
    const def = DiagramSchema.parse({
      id: 'lane',
      size: { wide: { w: 960, h: 400 }, narrow: { w: 360, h: 400 } },
      nodes: ['top', 'bottom'].map((id, i) => ({
        id,
        label: { en: id, pt: id },
        wide: { x: 40 + i * 600, y: 100, w: 240, h: 100 },
        narrow: { x: 16, y: 20 + i * 240, w: 328, h: 80 },
      })),
      edges: [{ from: 'top', to: 'bottom', narrow: { along: 278 } }],
    });
    const edge = renderDiagram(def, { layout: 'narrow', lang: 'en', published: none }).strokes.find((s) => s.kind === 'edge')!;
    const [x] = /^M\s*(-?[\d.]+)/.exec(edge.d)!.slice(1).map(Number);
    // Without the lane the edge would leave from the middle (x = 180); rough.js jitters a few units.
    expect(Math.abs(x! - 278)).toBeLessThan(8);
  });

  it('filters by state', () => {
    const before = renderDiagram(sped, { layout: 'wide', lang: 'en', state: 'before', published: none });
    expect(before.strokes.some((s) => s.ref === 'batch')).toBe(false);
    expect(before.labels.some((l) => l.ref === 'batch')).toBe(false);
    expect(before.strokes.some((s) => s.kind === 'edge' && s.ref.includes('batch'))).toBe(false);
    expect(before.notes).toEqual([]);
    const after = renderDiagram(sped, { layout: 'wide', lang: 'en', state: 'after', published: none });
    expect(after.strokes.some((s) => s.kind === 'box' && s.ref === 'batch')).toBe(true);
  });

  it('rejects a state the diagram does not declare', () => {
    expect(() => renderDiagram(sped, { layout: 'wide', lang: 'en', published: none })).toThrow(DiagramError);
    expect(() => renderDiagram(sped, { layout: 'wide', lang: 'en', state: 'during', published: none })).toThrow(/during/);
  });

  it('rejects dangling refs', () => {
    const def = minimal({ edges: [{ from: 'apis', to: 'ghost' }] });
    expect(() => renderDiagram(def, { layout: 'wide', lang: 'en', published: none })).toThrow(DiagramError);
    expect(() => renderDiagram(def, { layout: 'wide', lang: 'en', published: none })).toThrow(/ghost/);
  });

  it('rejects text that cannot fit', () => {
    const def = minimal();
    const wideLabel = { ...def, nodes: [{ ...def.nodes[0]!, label: { en: 'Application programming interfaces', pt: 'APIs' } }] };
    expect(() => renderDiagram(wideLabel, { layout: 'wide', lang: 'en', published: none })).toThrow(/wider than its box/);
    expect(() => renderDiagram(wideLabel, { layout: 'wide', lang: 'pt', published: none })).not.toThrow();
    const offEdge = minimal({ notes: [{ ...securityNote, wide: { x: 700, y: 40 } }] });
    expect(() => renderDiagram(offEdge, { layout: 'wide', lang: 'en', published: none })).toThrow(/past the right edge/);
  });

  it('lets a named lane reach the outer part of a side', () => {
    const def = DiagramSchema.parse({
      id: 'outer',
      size: { wide: { w: 960, h: 400 }, narrow: { w: 360, h: 400 } },
      nodes: ['top', 'bottom'].map((id, i) => ({
        id,
        label: { en: id, pt: id },
        wide: { x: 40 + i * 600, y: 100, w: 240, h: 100 },
        narrow: { x: 16, y: 20 + i * 240, w: 328, h: 80 },
      })),
      edges: [{ from: 'top', to: 'bottom', narrow: { along: 304 } }],
    });
    const edge = renderDiagram(def, { layout: 'narrow', lang: 'en', published: none }).strokes.find((s) => s.kind === 'edge')!;
    const [x] = /^M\s*(-?[\d.]+)/.exec(edge.d)!.slice(1).map(Number);
    expect(Math.abs(x! - 304)).toBeLessThan(8);
  });

  it("draws a note's arrow from the node it names, along its lane", () => {
    const def = DiagramSchema.parse({
      id: 'move',
      size: { wide: { w: 960, h: 400 }, narrow: { w: 360, h: 600 } },
      nodes: [
        { id: 'left', label: { en: 'L', pt: 'L' }, wide: { x: 40, y: 100, w: 240, h: 100 }, narrow: { x: 16, y: 20, w: 328, h: 80 } },
        { id: 'right', label: { en: 'R', pt: 'R' }, wide: { x: 600, y: 100, w: 240, h: 100 }, narrow: { x: 16, y: 400, w: 328, h: 80 } },
      ],
      notes: [
        {
          id: 'moved',
          from: 'right',
          target: 'left',
          text: { en: 'moved left', pt: 'movido' },
          wide: { x: 300, y: 240, along: 180 },
          narrow: { x: 16, y: 200 },
        },
      ],
    });
    const leader = renderDiagram(def, { layout: 'wide', lang: 'en', published: none }).strokes.find(
      (s) => s.kind === 'leader' && s.ref === 'note:moved',
    )!;
    const [x, y] = /^M\s*(-?[\d.]+)[\s,]+(-?[\d.]+)/.exec(leader.d)!.slice(1).map(Number);
    // Leaves the left side of `right` (x = 600 minus the gap) at the lane, not the note's text block.
    expect(Math.abs(x! - 592)).toBeLessThan(8);
    expect(Math.abs(y! - 180)).toBeLessThan(8);
  });

  it('ties a move note to its arrow where the layout asks', () => {
    const def = DiagramSchema.parse({
      id: 'tie',
      size: { wide: { w: 960, h: 400 }, narrow: { w: 360, h: 600 } },
      nodes: [
        { id: 'top', label: { en: 'T', pt: 'T' }, wide: { x: 40, y: 100, w: 240, h: 100 }, narrow: { x: 16, y: 20, w: 328, h: 80 } },
        { id: 'low', label: { en: 'L', pt: 'L' }, wide: { x: 600, y: 100, w: 240, h: 100 }, narrow: { x: 16, y: 400, w: 328, h: 80 } },
      ],
      notes: [
        {
          id: 'moved',
          from: 'low',
          target: 'top',
          text: { en: 'moved up', pt: 'subiu' },
          wide: { x: 300, y: 240, along: 180 },
          narrow: { x: 16, y: 200, along: 280, tie: true },
        },
      ],
    });
    const leaders = (layout: 'wide' | 'narrow') =>
      renderDiagram(def, { layout, lang: 'en', published: none }).strokes.filter((s) => s.kind === 'leader' && s.ref === 'note:moved');
    expect(leaders('wide')).toHaveLength(1);
    const narrow = leaders('narrow');
    expect(narrow).toHaveLength(2);
    // The tie leaves just past the end of the text ("moved up", 8 characters) and stops short of the lane.
    const [x, y] = /^M\s*(-?[\d.]+)[\s,]+(-?[\d.]+)/.exec(narrow[1]!.d)!.slice(1).map(Number);
    expect(x!).toBeGreaterThan(16 + 8 * 18 * 0.44);
    expect(x!).toBeLessThan(200);
    expect(y!).toBeGreaterThan(200);
    expect(y!).toBeLessThan(200 + 18 * 1.2);
  });

  it('rejects a note whose from node does not exist', () => {
    const def = minimal({ notes: [{ ...securityNote, from: 'ghost' }] });
    expect(() => renderDiagram(def, { layout: 'wide', lang: 'en', published: none })).toThrow(/ghost/);
  });

  it('rejects a note whose target does not exist', () => {
    const def = minimal({ notes: [{ ...securityNote, target: 'ghost' }] });
    expect(() => renderDiagram(def, { layout: 'wide', lang: 'en', published: none })).toThrow(/ghost/);
  });
});
