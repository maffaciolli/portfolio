import type { Lang } from './paths.ts';

/** Interface text. Facts (name, roles, numbers) come from data/cv.yaml and src/data/results.ts, not from here. */
export const STRINGS = {
  'a11y.skip': { en: 'Skip to content', pt: 'Pular para o conteúdo' },
} as const satisfies Record<string, { en: string; pt: string }>;

export type StringKey = keyof typeof STRINGS;

export function t(lang: Lang, key: StringKey): string {
  return STRINGS[key][lang];
}
