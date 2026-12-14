import { z } from 'astro/zod';
import { isCaseSlug, type CaseSlug } from '../data/cases.ts';
import type { Cv } from '../data/cv-schema.ts';
import { RESULT_IDS } from '../data/results.ts';
import { LANGS, type Lang } from '../i18n/paths.ts';

const nonEmpty = z.string().trim().min(1);

/** Frontmatter of a case study file, src/content/work/<slug>.<en|pt>.md. */
export const WorkSchema = z.strictObject({
  title: nonEmpty,
  summary: nonEmpty,
  kind: z.enum(['full', 'short']),
  order: z.number().int().positive(),
  period: nonEmpty,
  stack: z.array(nonEmpty).min(1),
  /** Experience id in data/cv.yaml. */
  experience: nonEmpty,
  /** Bullet ids in data/cv.yaml this case rests on. */
  bullets: z.array(nonEmpty).min(1),
  result: z.enum(RESULT_IDS).optional(),
  /** Diagram id (src/content/diagrams/<id>.yaml). Required for full cases. */
  diagram: nonEmpty.optional(),
});

export type WorkData = z.infer<typeof WorkSchema>;
/** `html` is the Markdown body as the content layer rendered it. */
export type WorkEntry = { id: string; data: WorkData; html?: string };
export type CaseGroup = { slug: CaseSlug; en: WorkEntry; pt: WorkEntry };

export class ContentError extends Error {
  issues: string[];
  constructor(issues: string[]) {
    super(`invalid content:\n  ${issues.join('\n  ')}`);
    this.name = 'ContentError';
    this.issues = issues;
  }
}

/** Fields that describe the case itself, so both languages must agree on them. */
const SHARED_FIELDS = ['kind', 'order', 'result', 'diagram', 'experience'] as const;

/** Pairs the en and pt files of each case and orders the cases. Throws ContentError listing every problem. */
export function groupCases(entries: readonly WorkEntry[]): CaseGroup[] {
  const issues: string[] = [];
  const bySlug = new Map<CaseSlug, Partial<Record<Lang, WorkEntry>>>();
  for (const entry of entries) {
    const match = /^([a-z0-9-]+)\.(en|pt)$/.exec(entry.id);
    if (!match) {
      issues.push(`${entry.id}: file name must be <slug>.<en|pt>.md`);
      continue;
    }
    const [, slug, lang] = match as unknown as [string, string, Lang];
    if (!isCaseSlug(slug)) {
      issues.push(`unknown case slug "${slug}"`);
      continue;
    }
    bySlug.set(slug, { ...bySlug.get(slug), [lang]: entry });
  }

  const groups: CaseGroup[] = [];
  for (const [slug, byLang] of bySlug) {
    const { en, pt } = byLang;
    if (!en || !pt) {
      for (const lang of LANGS) if (!byLang[lang]) issues.push(`${slug}: missing ${lang}`);
      continue;
    }
    for (const field of SHARED_FIELDS) {
      if (en.data[field] !== pt.data[field]) issues.push(`${slug}: en and pt disagree on ${field}`);
    }
    if (en.data.kind === 'full' && !en.data.diagram) issues.push(`${slug}: a full case needs a diagram`);
    groups.push({ slug, en, pt });
  }

  if (issues.length > 0) throw new ContentError(issues);
  return groups.sort((a, b) => a.en.data.order - b.en.data.order);
}

/** References from a case to data/cv.yaml and to the diagrams that do not exist. */
export function checkRefs(group: CaseGroup, cv: Cv, diagramIds: ReadonlySet<string>): string[] {
  const { slug } = group;
  const { experience, diagram } = group.en.data;
  const issues: string[] = [];
  if (!cv.experience.some((e) => e.id === experience)) issues.push(`${slug}: unknown experience "${experience}"`);
  const bulletIds = new Set(cv.experience.flatMap((e) => e.bullets.map((b) => b.id)));
  for (const bullet of new Set([...group.en.data.bullets, ...group.pt.data.bullets])) {
    if (!bulletIds.has(bullet)) issues.push(`${slug}: unknown bullet "${bullet}"`);
  }
  if (diagram && !diagramIds.has(diagram)) issues.push(`${slug}: unknown diagram "${diagram}"`);
  return issues;
}

export function neighbors(groups: readonly CaseGroup[], slug: CaseSlug): { prev?: CaseGroup; next?: CaseGroup } {
  const index = groups.findIndex((g) => g.slug === slug);
  if (index < 0) throw new Error(`unknown case "${slug}"`);
  return { prev: groups[index - 1], next: groups[index + 1] };
}
