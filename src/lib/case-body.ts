import type { Lang } from '../i18n/paths.ts';
import { ContentError } from './work.ts';

/** Every case study tells its story in these sections, in this order (spec: fixed order). */
export const SECTIONS: Record<Lang, readonly [string, string, string]> = {
  en: ['Context', 'What I did', 'Result'],
  pt: ['Contexto', 'O que eu fiz', 'Resultado'],
};

/** A project page tells its story in these sections, in this order. */
export const PROJECT_SECTIONS: Record<Lang, readonly [string, string, string]> = {
  en: ['Context', 'What I built', 'Current state'],
  pt: ['Contexto', 'O que construí', 'Estado atual'],
};

const textOf = (html: string) => html.replace(/<[^>]+>/g, '').trim();

/**
 * Splits a case's (or project's) rendered Markdown into its three sections, each starting with its <h2>, so
 * the page can place the diagrams before the last one. Throws ContentError when the headings differ.
 */
export function splitSections(
  html: string,
  lang: Lang,
  slug: string,
  sections: Record<Lang, readonly [string, string, string]> = SECTIONS,
): [string, string, string] {
  const where = `${slug}.${lang}`;
  const parts = html.split(/(?=<h2[\s>])/);
  const lead = parts[0]!.startsWith('<h2') ? '' : parts.shift()!;
  const issues: string[] = [];
  if (textOf(lead) !== '') issues.push(`${where}: text before ## ${sections[lang][0]}`);
  const headings = parts.map((part) => textOf(/^<h2[^>]*>([\s\S]*?)<\/h2>/.exec(part)?.[1] ?? ''));
  if (headings.join('|') !== sections[lang].join('|')) {
    issues.push(`${where}: sections must be ${sections[lang].join(', ')} (## headings, in order); found ${headings.join(', ') || 'none'}`);
  }
  if (issues.length > 0) throw new ContentError(issues);
  return parts as [string, string, string];
}

/** Splits one section from splitSections into its <h2> and the rest, so the heading can sit in the margin. */
export function splitHeading(section: string): [string, string] {
  const end = section.indexOf('</h2>') + '</h2>'.length;
  return [section.slice(0, end), section.slice(end)];
}
