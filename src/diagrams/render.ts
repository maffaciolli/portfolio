import roughModule from 'roughjs';
import type { Drawable, Options } from 'roughjs/bin/core.js';
import type { CaseSlug } from '../data/cases.ts';
import { RESULTS, type Result } from '../data/results.ts';
import { localePath, type Lang } from '../i18n/paths.ts';
import type { DiagramDef } from './schema.ts';

export type Layout = 'wide' | 'narrow';

/**
 * Refs tie strokes to what they draw: a box uses the node id, a frame the group id, an edge and its arrowhead
 * use `edge:<from>:<to>`, a note's leader line and its arrowhead use `note:<note id>`.
 */
export type Stroke = { d: string; kind: 'frame' | 'box' | 'edge' | 'leader' | 'arrowhead'; ref: string; pass?: 2 };
/** `frame` is a group's name, in the top-left corner of its frame. */
export type Label = { x: number; y: number; text: string; kind: 'frame' | 'title' | 'detail'; ref: string; size: number };
export type NoteModel = {
  id: string;
  /** Top-left of the text block. */
  x: number;
  y: number;
  lines: string[];
  baselines: number[];
  size: number;
  href: string | null;
  target: string;
  /** Highlighted: the svg draws the highlighter behind each line from the rendered text box, not from here. */
  mark: boolean;
};
export type DiagramModel = { width: number; height: number; strokes: Stroke[]; labels: Label[]; notes: NoteModel[] };

export type RenderOptions = { layout: Layout; lang: Lang; state?: string; published: ReadonlySet<CaseSlug> };

export class DiagramError extends Error {
  issues: string[];
  constructor(issues: string[]) {
    super(`invalid diagram:\n  ${issues.join('\n  ')}`);
    this.name = 'DiagramError';
    this.issues = issues;
  }
}

/**
 * Sizes in diagram units. The svg scales to its column, so these are proportions of the viewBox. Narrow is
 * sized for the smallest phone: at 320 px a 360-unit drawing shrinks to about 0.78, and the handwriting
 * still lands at 15–17 px there.
 */
const TYPE = {
  wide: { title: 30, detail: 22, note: 24, wrap: 38, pad: 28, gap: 8, head: 12 },
  narrow: { title: 22, detail: 20, note: 21, wrap: 30, pad: 16, gap: 6, head: 9 },
} as const;

/**
 * Average advance of the handwriting face (Kalam), in em, measured on the rendered page: 0.42–0.53
 * depending on the glyphs (arrows and tildes are wide). Fit checks use the generous value so nothing
 * spills; leader anchors use the typical one. Nothing that must hug the text (the highlighter) uses either.
 */
const FIT_EM = 0.5;
export const NOTE_EM = 0.44;
const LINE = 1.25;

// roughjs ships CommonJS (module.exports = rough) with types that declare an ES default export, so under
// NodeNext TypeScript types the default import as the whole module. At runtime (Node and Vite) it is `rough`.
const rough = roughModule as unknown as (typeof roughModule)['default'];

const PEN: Options = { roughness: 0.9, bowing: 0.8, disableMultiStroke: true, preserveVertices: false };
const generator = rough.generator();

type Box = { x: number; y: number; w: number; h: number };
type Point = [number, number];
type Side = 'left' | 'right' | 'top' | 'bottom';
const OPPOSITE: Record<Side, Side> = { left: 'right', right: 'left', top: 'bottom', bottom: 'top' };

/** FNV-1a, 32 bits. rough.js treats seed 0 as "random", so 0 maps to 1. */
function seedOf(key: string): number {
  let hash = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(key)) {
    hash = Math.imul(hash ^ byte, 0x01000193) >>> 0;
  }
  return hash || 1;
}

function pathOf(drawable: Drawable): string {
  return drawable.sets
    .filter((set) => set.type === 'path')
    .map((set) => generator.opsToPath(set, 1))
    .join(' ');
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
const centerOf = (b: Box): Point => [b.x + b.w / 2, b.y + b.h / 2];

/** The side of `from` that faces `to`: across when the boxes are further apart sideways than vertically. */
function facing(from: Box, to: Box): Side {
  const [fx, fy] = centerOf(from);
  const [tx, ty] = centerOf(to);
  const gapX = Math.abs(tx - fx) - (from.w + to.w) / 2;
  const gapY = Math.abs(ty - fy) - (from.h + to.h) / 2;
  if (gapX > gapY) return tx > fx ? 'right' : 'left';
  return ty > fy ? 'bottom' : 'top';
}

/**
 * A point `gap` outside `side` of `box`, as close to `along` as the side allows: its middle 60% by default,
 * or all but the outer 8% at each end for a lane the layout names, so two lanes can run side by side.
 */
function anchor(box: Box, side: Side, along: number, gap: number, inset = 0.2): Point {
  const onX = clamp(along, box.x + box.w * inset, box.x + box.w * (1 - inset));
  const onY = clamp(along, box.y + box.h * inset, box.y + box.h * (1 - inset));
  switch (side) {
    case 'left':
      return [box.x - gap, onY];
    case 'right':
      return [box.x + box.w + gap, onY];
    case 'top':
      return [onX, box.y - gap];
    case 'bottom':
      return [onX, box.y + box.h + gap];
  }
}

const isAcross = (side: Side) => side === 'left' || side === 'right';

/**
 * Where a line from `from` to `to` leaves and arrives: it leaves aiming at the target (or along `lane` when
 * the layout names one) and arrives in line with where it left, so lines stay short and close to straight.
 */
function link(from: Box, to: Box, gapFrom: number, gapTo: number, lane?: number): [Point, Point] {
  const side = facing(from, to);
  const axis = isAcross(side) ? 1 : 0;
  const inset = lane === undefined ? 0.2 : 0.08;
  const start = anchor(from, side, lane ?? centerOf(to)[axis], gapFrom, inset);
  return [start, anchor(to, OPPOSITE[side], start[axis], gapTo, inset)];
}

/** A slightly bowed pen line from `start` to `end`, plus an arrowhead at `end`. */
function arrow(start: Point, end: Point, key: string, head: number): { line: string; head: string } {
  const seed = seedOf(key);
  const [dx, dy] = [end[0] - start[0], end[1] - start[1]];
  const length = Math.hypot(dx, dy) || 1;
  const bow = Math.min(length * 0.03, 10) * (seed % 2 === 0 ? 1 : -1);
  const mid: Point = [start[0] + dx / 2 - (dy / length) * bow, start[1] + dy / 2 + (dx / length) * bow];
  const line = pathOf(generator.curve([start, mid, end], { ...PEN, seed }));

  // The arrowhead follows the last stretch of the curve, from the bow point to the end.
  const tail = Math.hypot(end[0] - mid[0], end[1] - mid[1]) || 1;
  const [ux, uy] = [(end[0] - mid[0]) / tail, (end[1] - mid[1]) / tail];
  const wing = (angle: number): Point => {
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    return [end[0] - head * (ux * cos - uy * sin), end[1] - head * (ux * sin + uy * cos)];
  };
  const headPath = pathOf(generator.linearPath([wing(0.5), end, wing(-0.5)], { ...PEN, roughness: 0.5, seed: seedOf(`${key}:head`) }));
  return { line, head: headPath };
}

/** Note text as wrap tokens: words of the text, then each result item whole, so "~1 h → ~8 min" never breaks. */
function noteTokens(text: string, result: Result | undefined, lang: Lang): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (!result) return words;
  words[words.length - 1] += ':';
  if (result.kind === 'timing') return [...words, `${result.before[lang]} → ${result.after[lang]}`];
  const items = result.items[lang];
  return [...words, ...items.map((item, i) => (i < items.length - 1 ? `${item} ·` : item))];
}

/** Greedy wrap at `max` characters. A token only breaks at its spaces when it alone is longer than `max`. */
function wrap(tokens: readonly string[], max: number): string[] {
  const words = tokens.flatMap((token) => (token.length > max ? token.split(' ') : [token]));
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    if (line && line.length + 1 + word.length > max) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * The narrowest wrap that still takes as few lines as greedy wrapping at `max`, so the lines come out about
 * the same length instead of leaving one word alone at the end. It never goes below the longest token that
 * fits `max`, so no token breaks that greedy wrapping kept whole.
 */
function balancedWrap(tokens: readonly string[], max: number): string[] {
  let best = wrap(tokens, max);
  const floor = Math.max(1, ...tokens.filter((token) => token.length <= max).map((token) => token.length));
  for (let width = max - 1; width >= floor; width--) {
    const next = wrap(tokens, width);
    if (next.length > best.length) break;
    best = next;
  }
  return best;
}

function validate(def: DiagramDef, state: string | undefined): void {
  const issues: string[] = [];
  const states = def.states;
  if (states && !state) issues.push(`${def.id}: pick a state (${states.join(', ')})`);
  if (states && state && !states.includes(state)) issues.push(`${def.id}: unknown state "${state}"`);
  if (!states && state) issues.push(`${def.id}: declares no states, got "${state}"`);
  for (const s of Object.keys(def.size.states ?? {})) {
    if (!states?.includes(s)) issues.push(`${def.id}: size for unknown state "${s}"`);
  }

  const nodeIds = new Set<string>();
  for (const node of def.nodes) {
    if (nodeIds.has(node.id)) issues.push(`${def.id}: duplicate node "${node.id}"`);
    nodeIds.add(node.id);
  }
  // Notes point at nodes or groups by id, so a group id must not repeat any node or group id.
  const targetIds = new Set(nodeIds);
  for (const group of def.groups) {
    if (targetIds.has(group.id)) issues.push(`${def.id}: duplicate id "${group.id}" for a group`);
    targetIds.add(group.id);
  }
  const elements = [
    ...def.groups.map((g) => [`group ${g.id}`, g.in] as const),
    ...def.nodes.map((n) => [`node ${n.id}`, n.in] as const),
    ...def.edges.map((e) => [`edge ${e.from}→${e.to}`, e.in] as const),
    ...def.notes.map((n) => [`note ${n.id}`, n.in] as const),
  ];
  for (const [name, inStates] of elements) {
    for (const s of inStates ?? []) if (!states?.includes(s)) issues.push(`${def.id}: ${name} is in unknown state "${s}"`);
  }
  for (const edge of def.edges) {
    for (const end of [edge.from, edge.to]) {
      if (!nodeIds.has(end)) issues.push(`${def.id}: edge ${edge.from}→${edge.to} points to missing node "${end}"`);
    }
  }
  const noteIds = new Set<string>();
  for (const note of def.notes) {
    if (noteIds.has(note.id)) issues.push(`${def.id}: duplicate note "${note.id}"`);
    noteIds.add(note.id);
    if (!targetIds.has(note.target)) issues.push(`${def.id}: note ${note.id} points to missing node "${note.target}"`);
    if (note.from && !targetIds.has(note.from)) issues.push(`${def.id}: note ${note.id} starts at missing node "${note.from}"`);
  }
  if (issues.length > 0) throw new DiagramError(issues);
}

/** Turns diagram data into hand-drawn svg paths and positioned text, at build time. Same input, same drawing. */
export function renderDiagram(def: DiagramDef, opts: RenderOptions): DiagramModel {
  const { layout, lang, state, published } = opts;
  validate(def, state);
  const type = TYPE[layout];
  const shown = (inStates: string[] | undefined) => !inStates || (state !== undefined && inStates.includes(state));

  const { w: width, h: height } = (state !== undefined ? def.size.states?.[state]?.[layout] : undefined) ?? def.size[layout];
  const boxes = new Map(def.nodes.filter((n) => shown(n.in)).map((n) => [n.id, n[layout]] as const));
  const strokes: Stroke[] = [];
  const labels: Label[] = [];
  /** Text measured with the average glyph width; anything that would spill is an authoring error. */
  const unfit: string[] = [];
  const where = `${def.id} (${layout}, ${lang})`;
  const fitsWidth = (name: string, right: number) => {
    if (right > width) unfit.push(`${where}: ${name} runs past the right edge (${Math.round(right)} > ${width})`);
  };

  // Frames first, so they sit under the boxes. One pass: the svg dashes it, and a second pass would blur the dashes.
  const frames = new Map(def.groups.filter((g) => shown(g.in)).map((g) => [g.id, g[layout]] as const));
  for (const group of def.groups) {
    const box = frames.get(group.id);
    if (!box) continue;
    const d = pathOf(generator.rectangle(box.x, box.y, box.w, box.h, { ...PEN, seed: seedOf(`${def.id}:group:${group.id}`) }));
    strokes.push({ d, kind: 'frame', ref: group.id });
    fitsWidth(`group ${group.id}`, box.x + box.w);
    if (box.y + box.h > height) unfit.push(`${where}: group ${group.id} runs past the bottom edge`);
    // A lone separator ("·") stays with the word before it, so no line of the name starts with one.
    const tokens = group.label[lang].split(/\s+/).reduce<string[]>((acc, word) => {
      if (word === '·' && acc.length > 0) acc[acc.length - 1] += ` ${word}`;
      else acc.push(word);
      return acc;
    }, []);
    const lines = box.wrap ? balancedWrap(tokens, box.wrap) : [tokens.join(' ')];
    lines.forEach((line, i) => {
      if (line.length * type.detail * FIT_EM + type.pad > box.w) {
        unfit.push(`${where}: "${line}" is wider than its frame ${group.id} (${box.w})`);
      }
      const y = box.y + type.detail * (1.3 + i * LINE);
      labels.push({ x: box.x + type.pad / 2, y, text: line, kind: 'frame', ref: group.id, size: type.detail });
    });
  }

  for (const node of def.nodes) {
    const box = boxes.get(node.id);
    if (!box) continue;
    for (const pass of [1, 2] as const) {
      const key = pass === 1 ? `${def.id}:${node.id}` : `${def.id}:${node.id}:2`;
      const d = pathOf(generator.rectangle(box.x, box.y, box.w, box.h, { ...PEN, seed: seedOf(key) }));
      strokes.push(pass === 1 ? { d, kind: 'box', ref: node.id } : { d, kind: 'box', ref: node.id, pass });
    }
    fitsWidth(`node ${node.id}`, box.x + box.w);
    if (box.y + box.h > height) unfit.push(`${where}: node ${node.id} runs past the bottom edge`);
    for (const [text, size] of [[node.label[lang], type.title], [node.detail?.[lang], type.detail]] as const) {
      if (text && text.length * size * FIT_EM + type.pad > box.w) {
        unfit.push(`${where}: "${text}" is wider than its box ${node.id} (${box.w})`);
      }
    }
    const cy = box.y + box.h / 2;
    const x = box.x + type.pad;
    labels.push({
      x,
      y: node.detail ? cy - type.title * 0.4 : cy + type.title * 0.35,
      text: node.label[lang],
      kind: 'title',
      ref: node.id,
      size: type.title,
    });
    if (node.detail) {
      labels.push({ x, y: cy + type.detail * 1.36, text: node.detail[lang], kind: 'detail', ref: node.id, size: type.detail });
    }
  }

  // A box inside a frame keeps at least the layout's padding from every edge, so the dashes never crowd it.
  for (const [groupId, f] of frames) {
    for (const [nodeId, b] of boxes) {
      const overlaps = b.x < f.x + f.w && b.x + b.w > f.x && b.y < f.y + f.h && b.y + b.h > f.y;
      if (!overlaps) continue;
      const gap = Math.min(b.x - f.x, f.x + f.w - (b.x + b.w), b.y - f.y, f.y + f.h - (b.y + b.h));
      if (gap < type.pad) {
        unfit.push(`${where}: node ${nodeId} is too close to the edge of frame ${groupId} (${Math.round(gap)} < ${type.pad})`);
      }
    }
  }

  for (const edge of def.edges) {
    const from = boxes.get(edge.from);
    const to = boxes.get(edge.to);
    if (!shown(edge.in) || !from || !to) continue;
    const [start, end] = link(from, to, type.gap, type.gap, edge[layout]?.along);
    const ref = `edge:${edge.from}:${edge.to}`;
    const { line, head } = arrow(start, end, `${def.id}:${ref}`, type.head);
    strokes.push({ d: line, kind: 'edge', ref }, { d: head, kind: 'arrowhead', ref });
  }

  const notes: NoteModel[] = [];
  for (const note of def.notes) {
    const target = boxes.get(note.target) ?? frames.get(note.target);
    // A move can start at a frame too, e.g. telemetry leaving everything Aspire runs.
    const origin = note.from ? (boxes.get(note.from) ?? frames.get(note.from)) : undefined;
    if (!shown(note.in) || !target || (note.from && !origin)) continue;
    const result = note.result ? RESULTS[note.result] : undefined;
    const { x, y, along, tie, wrap: narrower } = note[layout];
    // A result stays greedy: balancing would pull words onto its line, and the number reads best alone.
    const tokens = noteTokens(note.text[lang], result, lang);
    const max = Math.min(narrower ?? type.wrap, type.wrap);
    const lines = result ? wrap(tokens, max) : balancedWrap(tokens, max);
    const size = type.note;
    const baselines = lines.map((_, i) => y + size * (0.9 + i * LINE));
    const widthOf = (line: string) => line.length * size * NOTE_EM;
    const block: Box = { x, y, w: Math.max(...lines.map(widthOf)), h: size * (1.2 + (lines.length - 1) * LINE) };
    fitsWidth(`note ${note.id}`, x + Math.max(...lines.map((line) => line.length * size * FIT_EM)));
    if (block.y + block.h > height) unfit.push(`${where}: note ${note.id} runs past the bottom edge`);

    // A move is drawn as the pen arrow between the two nodes; any other note points from its text.
    const [start, end] = origin ? link(origin, target, type.gap, type.gap, along) : link(block, target, type.gap / 2, type.gap);
    const ref = `note:${note.id}`;
    const { line, head } = arrow(start, end, `${def.id}:${ref}`, type.head);
    strokes.push({ d: line, kind: 'leader', ref }, { d: head, kind: 'arrowhead', ref });

    // Ties the text of a move to its arrow: from just past the last line (measured generously, so it never
    // starts inside the text) across to the arrow, or from the top of the text up or down to it.
    if (origin && tie) {
      const last = lines.length - 1;
      const vertical = Math.abs(end[1] - start[1]) > Math.abs(end[0] - start[0]);
      const [a, b]: [Point, Point] = vertical
        ? [
            [x + lines[last]!.length * size * FIT_EM + type.gap, baselines[last]! - size * 0.3],
            [start[0] + (start[0] > x ? -type.gap : type.gap), baselines[last]! - size * 0.3],
          ]
        : [
            [x + size, start[1] < y ? y - type.gap / 2 : block.y + block.h + type.gap / 2],
            [x + size, start[1] + (start[1] < y ? type.gap : -type.gap)],
          ];
      strokes.push({ d: pathOf(generator.line(a[0], a[1], b[0], b[1], { ...PEN, seed: seedOf(`${def.id}:${ref}:tie`) })), kind: 'leader', ref });
    }

    const slug = result?.case ?? note.case;
    notes.push({
      id: note.id,
      x,
      y,
      lines,
      baselines,
      size,
      href: slug && published.has(slug) ? localePath(lang, `/work/${slug}`) : null,
      target: note.target,
      mark: note.mark,
    });
  }

  if (unfit.length > 0) throw new DiagramError(unfit);
  return { width, height, strokes, labels, notes };
}
