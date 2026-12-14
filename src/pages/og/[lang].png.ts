/*
 * Open Graph image, one per language: a 1200×630 PNG generated at build time.
 * Provenance: drawn entirely by this file. satori lays the text out as SVG and @resvg/resvg-js rasterizes it.
 * The words come from data/cv.yaml (name, localized title, stacks) plus the domain name. The font is
 * Figtree 400 and 700 (latin, WOFF) from the @fontsource/figtree package, SIL Open Font License 1.1.
 * No photos, stock art or generated imagery.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import type { APIRoute, GetStaticPaths } from 'astro';
import satori from 'satori';
import { LANGS, type Lang } from '../../i18n/paths.ts';
import { getCv } from '../../lib/cv.ts';

const WIDTH = 1200;
const HEIGHT = 630;
const PAPER = '#FBFAF7';
const INK = '#1D1D1F';
const MUTED = '#5F5F66';
const PEN = '#3A5BD9';

// Resolved from the project root: this module runs from a bundled chunk during the build.
const require = createRequire(path.resolve('package.json'));
const figtree = (weight: 400 | 700) => readFileSync(require.resolve(`@fontsource/figtree/files/figtree-latin-${weight}-normal.woff`));

type Node = { type: string; props: { style?: Record<string, string | number>; children?: Node | Node[] | string } };
const el = (type: string, style: Record<string, string | number>, children: Node['props']['children']): Node => ({
  type,
  props: { style, children },
});

export const getStaticPaths = (() => LANGS.map((lang) => ({ params: { lang } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) => {
  const lang = params.lang as Lang;
  const { basics } = getCv();
  // satori adds padding to width and height, so the root keeps the exact size and the margin sits on a
  // child that stretches to fill it.
  const card = el('div', { width: WIDTH, height: HEIGHT, display: 'flex', background: PAPER, color: INK, fontFamily: 'Figtree' }, [
    el('div', { flexGrow: 1, margin: '72px 88px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }, [
      el('div', { fontSize: 30, fontWeight: 700, color: MUTED }, 'maffaciolli.dev'),
      el('div', { display: 'flex', flexDirection: 'column' }, [
        el('div', { fontSize: 82, fontWeight: 700, letterSpacing: -2.5, lineHeight: 1.05 }, basics.name),
        el('div', { marginTop: 20, fontSize: 44, fontWeight: 400 }, basics.title[lang]),
        el('div', { marginTop: 36, fontSize: 34, fontWeight: 700, color: PEN }, basics.stacks.join(' · ')),
      ]),
    ]),
  ]);

  const svg = await satori(card as never, {
    width: WIDTH,
    height: HEIGHT,
    fonts: [
      { name: 'Figtree', data: figtree(400), weight: 400, style: 'normal' },
      { name: 'Figtree', data: figtree(700), weight: 700, style: 'normal' },
    ],
  });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: WIDTH } }).render().asPng();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
