import { getCollection } from 'astro:content';
import type { DiagramDef } from '../diagrams/schema.ts';
import { getCv } from './cv.ts';
import { groupProjectPages, type ProjectPage } from './projects.ts';
import { ContentError, checkRefs, groupCases, type CaseGroup } from './work.ts';

/** Case diagrams by id. The file name must match the id declared inside it. */
export async function getDiagrams(): Promise<Map<string, DiagramDef>> {
  const entries = await getCollection('diagrams');
  const issues = entries
    .filter((entry) => entry.id !== entry.data.id)
    .map((entry) => `diagram file ${entry.id}.yaml declares id "${entry.data.id}"`);
  if (issues.length > 0) throw new ContentError(issues);
  return new Map(entries.map((entry) => [entry.id, entry.data]));
}

/** Published case studies (both languages, validated against data/cv.yaml), in display order. */
export async function getCaseGroups(): Promise<CaseGroup[]> {
  const entries = await getCollection('work');
  const groups = groupCases(entries.map((entry) => ({ id: entry.id, data: entry.data, html: entry.rendered?.html })));
  const diagramIds = new Set((await getDiagrams()).keys());
  const cv = getCv();
  const issues = groups.flatMap((group) => checkRefs(group, cv, diagramIds));
  if (issues.length > 0) throw new ContentError(issues);
  return groups;
}

/** Project pages (both languages, each tied to a project in data/cv.yaml), in the order of data/cv.yaml. */
export async function getProjectPages(): Promise<ProjectPage[]> {
  const entries = await getCollection('projects');
  return groupProjectPages(
    entries.map((entry) => ({ id: entry.id, data: entry.data, html: entry.rendered?.html })),
    getCv().projects,
    await getDiagrams(),
  );
}
