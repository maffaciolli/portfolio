import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import type { CaseSlug } from '../src/data/cases.ts';
import { DiagramError, renderDiagram } from '../src/diagrams/render.ts';
import { DiagramSchema, type DiagramDef } from '../src/diagrams/schema.ts';

const sped = DiagramSchema.parse(parse(readFileSync('tests/fixtures/content/diagrams/sped-ecd.yaml', 'utf8')));
const none: ReadonlySet<CaseSlug> = new Set();

/** One box and one note per test, so each test changes only what it is about. */
function minimal(extra: Partial<Record<'notes' | 'edges' | 'groups', unknown[]>> = {}): DiagramDef {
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

/** A frame around the one box of `minimal`, for what runs it (e.g. ".NET Aspire · Docker"). */
const frame = {
  id: 'stack',
  label: { en: '.NET Aspire · Docker', pt: '.NET Aspire · Docker' },
  wide: { x: 320, y: 150, w: 320, h: 220 },
  narrow: { x: 30, y: 250, w: 300, h: 200 },
};
const lastPoint = (d: string) => /(-?[\d.]+)[\s,]+(-?[\d.]+)\s*$/.exec(d)!.slice(1).map(Number) as [number, number];

describe('renderDiagram sizing', () => {
  // The "after" of a redesign can hold far more than the "before"; one shared height left the before half empty.
  it('lets a state set its own size in a layout', () => {
    const def = DiagramSchema.parse({
      ...minimal(),
      states: ['before', 'after'],
      size: { wide: { w: 960, h: 400 }, narrow: { w: 360, h: 600 }, states: { after: { narrow: { w: 360, h: 800 } } } },
    });
    const size = (layout: 'wide' | 'narrow', state: string) => {
      const m = renderDiagram(def, { layout, lang: 'en', state, published: none });
      return [m.width, m.height];
    };
    expect(size('narrow', 'before')).toEqual([360, 600]);
    expect(size('narrow', 'after')).toEqual([360, 800]);
    expect(size('wide', 'after')).toEqual([960, 400]);
  });

  it('rejects a size for a state the diagram does not declare', () => {
    const def = DiagramSchema.parse({
      ...minimal(),
      states: ['before', 'after'],
      size: { wide: { w: 960, h: 400 }, narrow: { w: 360, h: 600 }, states: { during: { wide: { w: 960, h: 500 } } } },
    });
    expect(() => renderDiagram(def, { layout: 'wide', lang: 'en', state: 'after', published: none })).toThrow(/during/);
  });

  // A short note squeezed between boxes: greedy wrapping at the layout width kept it on one long line.
  it("lets a note narrow its own wrap in one layout", () => {
    const note = {
      id: 'outbox',
      target: 'apis',
      text: { en: 'report requests via outbox', pt: 'x' },
      wide: { x: 20, y: 20, wrap: 16 },
      narrow: { x: 20, y: 20 },
    };
    const lines = (layout: 'wide' | 'narrow') =>
      renderDiagram(minimal({ notes: [note] }), { layout, lang: 'en', published: none }).notes[0]!.lines;
    expect(lines('wide')).toEqual(['report requests', 'via outbox']);
    expect(lines('narrow')).toEqual(['report requests via outbox']);
  });
});

describe('renderDiagram groups', () => {
  it('draws a group as a frame with its name in the top-left corner, under the boxes', () => {
    const model = renderDiagram(minimal({ groups: [frame] }), { layout: 'wide', lang: 'en', published: none });
    expect(model.strokes.filter((s) => s.kind === 'frame' && s.ref === 'stack')).toHaveLength(1);
    const kinds = model.strokes.map((s) => s.kind);
    expect(kinds.indexOf('frame')).toBeLessThan(kinds.indexOf('box'));
    const name = model.labels.find((l) => l.kind === 'frame')!;
    expect(name).toMatchObject({ text: '.NET Aspire · Docker', ref: 'stack' });
    expect(name.x).toBeGreaterThan(320);
    expect(name.x).toBeLessThan(320 + 40);
    expect(name.y).toBeGreaterThan(150);
    expect(name.y).toBeLessThan(150 + 40);
  });

  it('lets a note point at a group, arriving at its edge', () => {
    const note = { id: 'load', target: 'stack', text: { en: 'split load', pt: 'carga' }, wide: { x: 700, y: 20 }, narrow: { x: 20, y: 20 } };
    const model = renderDiagram(minimal({ groups: [frame], notes: [note] }), { layout: 'wide', lang: 'en', published: none });
    expect(model.notes[0]!.target).toBe('stack');
    const leader = model.strokes.find((s) => s.kind === 'leader' && s.ref === 'note:load')!;
    const [x, y] = lastPoint(leader.d);
    // The note sits above and to the right, so the line lands on the frame's top edge (y = 150 minus the gap).
    expect(Math.abs(y - 142)).toBeLessThan(8);
    expect(x).toBeGreaterThan(320);
    expect(x).toBeLessThan(640);
  });

  // Telemetry leaves everything Aspire runs, not one API, so its arrow starts at the frame.
  it('starts a move note at a group, leaving its edge along the lane', () => {
    const base = minimal();
    const sink = {
      id: 'sink',
      label: { en: 'Logs', pt: 'Logs' },
      wide: { x: 380, y: 20, w: 200, h: 80 },
      narrow: { x: 60, y: 20, w: 240, h: 80 },
    };
    const note = {
      id: 'telemetry',
      from: 'stack',
      target: 'sink',
      text: { en: 'logs', pt: 'logs' },
      wide: { x: 600, y: 110, along: 480 },
      narrow: { x: 20, y: 150 },
    };
    const def = DiagramSchema.parse({ ...base, nodes: [...base.nodes, sink], groups: [frame], notes: [note] });
    const leader = renderDiagram(def, { layout: 'wide', lang: 'en', published: none }).strokes.find(
      (s) => s.kind === 'leader' && s.ref === 'note:telemetry',
    )!;
    const [x0, y0] = /^M\s*(-?[\d.]+)[\s,]+(-?[\d.]+)/.exec(leader.d)!.slice(1).map(Number);
    // Leaves the frame's top edge (y = 150 minus the gap) at the lane and lands under the box (y = 100 plus the gap).
    expect(Math.abs(x0! - 480)).toBeLessThan(8);
    expect(Math.abs(y0! - 142)).toBeLessThan(8);
    expect(Math.abs(lastPoint(leader.d)[1] - 108)).toBeLessThan(8);
  });

  it('shows a group only in its states', () => {
    const def = DiagramSchema.parse({ ...minimal(), states: ['before', 'after'], groups: [{ ...frame, in: ['after'] }] });
    const frames = (state: string) =>
      renderDiagram(def, { layout: 'narrow', lang: 'pt', state, published: none }).strokes.filter((s) => s.kind === 'frame');
    expect(frames('before')).toHaveLength(0);
    expect(frames('after')).toHaveLength(1);
  });

  // On a phone the one-line name ran into the arrows that cross the frame's top edge.
  it('wraps a group name where its layout asks, keeping a separator with the word before it', () => {
    const narrow = { ...frame.narrow, wrap: 13 };
    const model = renderDiagram(minimal({ groups: [{ ...frame, narrow }] }), { layout: 'narrow', lang: 'en', published: none });
    const names = model.labels.filter((l) => l.kind === 'frame');
    expect(names.map((l) => l.text)).toEqual(['.NET Aspire ·', 'Docker']);
    expect(names[1]!.y).toBeGreaterThan(names[0]!.y);
    expect(names[1]!.x).toBe(names[0]!.x);
  });

  // The dashed line ran 5 units from the boxes on the right of the erp-modernization frame.
  it('keeps the boxes inside a frame clear of its edges', () => {
    const tight = { ...frame, wide: { x: 350, y: 150, w: 290, h: 220 } }; // 10 units left of the box
    expect(() => renderDiagram(minimal({ groups: [tight] }), { layout: 'wide', lang: 'en', published: none })).toThrow(
      /node apis is too close to the edge of frame stack/,
    );
    expect(() => renderDiagram(minimal({ groups: [frame] }), { layout: 'wide', lang: 'en', published: none })).not.toThrow();
  });

  it('rejects a group that repeats a node id, spills or cannot fit its name', () => {
    const render = (groups: unknown[]) => () => renderDiagram(minimal({ groups }), { layout: 'wide', lang: 'en', published: none });
    expect(render([{ ...frame, id: 'apis' }])).toThrow(/duplicate/);
    expect(render([{ ...frame, wide: { x: 800, y: 150, w: 320, h: 220 } }])).toThrow(/past the right edge/);
    expect(render([{ ...frame, wide: { x: 320, y: 300, w: 320, h: 220 } }])).toThrow(/past the bottom edge/);
    expect(render([{ ...frame, wide: { x: 320, y: 150, w: 120, h: 220 } }])).toThrow(/wider than its frame/);
  });
});
