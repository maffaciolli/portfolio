import { z } from 'astro/zod';
import { CASE_SLUGS } from '../data/cases.ts';
import { RESULT_IDS } from '../data/results.ts';

const nonEmpty = z.string().trim().min(1);
const localized = z.strictObject({ en: nonEmpty, pt: nonEmpty });
const box = z.strictObject({ x: z.number(), y: z.number(), w: z.number().positive(), h: z.number().positive() });
/** A group's frame; `wrap` breaks its name into lines of at most that many characters in this layout. */
const frameBox = box.extend({ wrap: z.number().int().positive().optional() });
/**
 * Where a note's text block starts (its top-left corner). When the note names a `from` node, `along` is the
 * lane of its arrow (the same as an edge's lane) and `tie` draws a short pen line from the end of the text to
 * that arrow, for layouts where the text cannot sit right beside it.
 */
const point = z.strictObject({
  x: z.number(),
  y: z.number(),
  along: z.number().optional(),
  tie: z.boolean().optional(),
  /** Wrap this note narrower than the layout's width, in characters, to fit it between boxes. */
  wrap: z.number().int().positive().optional(),
});
/** Optional lane for an edge in one layout: the x (top/bottom sides) or y (left/right sides) it runs along. */
const lane = z.strictObject({ along: z.number() }).optional();
const size = z.strictObject({ w: z.number().positive(), h: z.number().positive() });
/** States an element belongs to (e.g. ["after"]). Absent means every state. */
const states = z.array(nonEmpty).optional();

/**
 * A hand-drawn diagram as data. Each element has a wide (desktop) and a narrow (phone) position.
 * `states` (e.g. [before, after]) lets one file draw the before and the after on the same grid.
 */
export const DiagramSchema = z.strictObject({
  id: nonEmpty,
  states,
  /** `states` overrides the size of a layout in one state, e.g. an "after" that holds more than the "before". */
  size: z.strictObject({
    wide: size,
    narrow: size,
    states: z.record(nonEmpty, z.strictObject({ wide: size.optional(), narrow: size.optional() })).optional(),
  }),
  nodes: z
    .array(
      z.strictObject({
        id: nonEmpty,
        label: localized,
        detail: localized.optional(),
        in: states,
        wide: box,
        narrow: box,
      }),
    )
    .min(1),
  /**
   * Dashed frames drawn under the boxes, to group what runs together (e.g. ".NET Aspire · Docker"). Their name
   * sits in the top-left corner, so leave that band clear. Notes can point at a group or start at one; edges cannot.
   */
  groups: z
    .array(z.strictObject({ id: nonEmpty, label: localized, in: states, wide: frameBox, narrow: frameBox }))
    .default([]),
  edges: z
    .array(z.strictObject({ from: nonEmpty, to: nonEmpty, in: states, wide: lane, narrow: lane }))
    .default([]),
  notes: z
    .array(
      z.strictObject({
        id: nonEmpty,
        /**
         * A note about a move: its pen arrow runs from this node or group to `target` (along the layout's
         * lane) and the text sits beside the arrow, instead of a leader line from the text to `target`.
         */
        from: nonEmpty.optional(),
        target: nonEmpty,
        text: localized,
        /** Appends the formatted result and links to its case once published. */
        result: z.enum(RESULT_IDS).optional(),
        /** Links to this case once published (for notes without a result). */
        case: z.enum(CASE_SLUGS).optional(),
        mark: z.boolean().default(false),
        in: states,
        wide: point,
        narrow: point,
      }),
    )
    .default([]),
});

export type DiagramDef = z.infer<typeof DiagramSchema>;
