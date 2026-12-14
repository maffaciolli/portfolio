import type { Lang } from '../i18n/paths.ts';
import { ContentError } from './work.ts';

/** Every case study tells its story in these sections, in this order (spec: fixed order). */
export const SECTIONS: Record<Lang, readonly [string, string, string]> = {
  en: ['Context', 'What I did', 'Result'],
  pt: ['Contexto', 'O que eu fiz', 'Resultado'],
};

const textOf = (html: string) => html.replace(/<[^>]+>/g, '').trim();

/**
 * Splits a case's rendered Markdown into its three sections, each starting with its <h2>, so the page can
 * place the diagrams between "What I did" and "Result". Throws ContentError when the headings differ.
 */
export function splitSections(html: string, lang: Lang, slug: string): [string, string, string] {
  const where = `${slug}.${lang}`;
  const parts = html.split(/(?=<h2[\s>])/);
  const lead = parts[0]!.startsWith('<h2') ? '' : parts.shift()!;
  const issues: string[] = [];
  if (textOf(lead) !== '') issues.push(`${where}: text before ## ${SECTIONS[lang][0]}`);
  const headings = parts.map((part) => textOf(/^<h2[^>]*>([\s\S]*?)<\/h2>/.exec(part)?.[1] ?? ''));
  if (headings.join('|') !== SECTIONS[lang].join('|')) {
    issues.push(`${where}: sections must be ${SECTIONS[lang].join(', ')} (## headings, in order); found ${headings.join(', ') || 'none'}`);
  }
  if (issues.length > 0) throw new ContentError(issues);
  return parts as [string, string, string];
}
