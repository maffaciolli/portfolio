import { z } from 'astro/zod';
import type { Cv } from '../data/cv-schema.ts';
import { LANGS, type Lang } from '../i18n/paths.ts';
import { ContentError } from './work.ts';

const nonEmpty = z.string().trim().min(1);

/**
 * Frontmatter of a project page, src/content/projects/<id>.<en|pt>.md. Name, summary, stack and link come
 * from the project with that id in data/cv.yaml, so the home page and the project page never disagree.
 */
export const ProjectPageSchema = z.strictObject({
  /** Follows "Personal project" in the meta line, e.g. "in development". */
  status: nonEmpty,
  /** Diagram id (src/content/diagrams/<id>.yaml), drawn once: it must declare no states. */
  diagram: nonEmpty.optional(),
  /** Names the diagram. Required with it. */
  caption: nonEmpty.optional(),
});

export type ProjectPageData = z.infer<typeof ProjectPageSchema>;
export type ProjectPageEntry = { id: string; data: ProjectPageData; html?: string };
export type Project = Cv['projects'][number];
export type ProjectPage = { project: Project; en: ProjectPageEntry; pt: ProjectPageEntry };

/**
 * Pairs the en and pt files of each project page with its project in data/cv.yaml, in the order of
 * data/cv.yaml. Throws ContentError listing every problem.
 */
export function groupProjectPages(
  entries: readonly ProjectPageEntry[],
  projects: readonly Project[],
  diagrams: ReadonlyMap<string, { states?: string[] }>,
): ProjectPage[] {
  const issues: string[] = [];
  const byId = new Map<string, Partial<Record<Lang, ProjectPageEntry>>>();
  for (const entry of entries) {
    const match = /^([a-z0-9-]+)\.(en|pt)$/.exec(entry.id);
    if (!match) {
      issues.push(`${entry.id}: file name must be <project id>.<en|pt>.md`);
      continue;
    }
    const [, id, lang] = match as unknown as [string, string, Lang];
    if (!projects.some((p) => p.id === id)) {
      const issue = `${id}: no project with this id in data/cv.yaml`;
      if (!issues.includes(issue)) issues.push(issue);
      continue;
    }
    byId.set(id, { ...byId.get(id), [lang]: entry });
  }

  const pages: ProjectPage[] = [];
  for (const project of projects) {
    const byLang = byId.get(project.id);
    if (!byLang) continue;
    const { en, pt } = byLang;
    if (!en || !pt) {
      for (const lang of LANGS) if (!byLang[lang]) issues.push(`${project.id}: missing ${lang}`);
      continue;
    }
    if (en.data.diagram !== pt.data.diagram) issues.push(`${project.id}: en and pt disagree on diagram`);
    for (const entry of [en, pt]) {
      const { diagram, caption } = entry.data;
      if (diagram && !caption) issues.push(`${entry.id}: a diagram needs a caption`);
      if (caption && !diagram) issues.push(`${entry.id}: a caption without a diagram`);
    }
    const diagram = en.data.diagram ? diagrams.get(en.data.diagram) : undefined;
    if (en.data.diagram && !diagram) issues.push(`${project.id}: unknown diagram "${en.data.diagram}"`);
    if (diagram?.states) issues.push(`${project.id}: diagram "${en.data.diagram}" has states; a project draws one`);
    pages.push({ project, en, pt });
  }

  if (issues.length > 0) throw new ContentError(issues);
  return pages;
}
