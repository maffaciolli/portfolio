import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { DiagramSchema } from './diagrams/schema.ts';
import { ProjectPageSchema } from './lib/projects.ts';
import { WorkSchema } from './lib/work.ts';

// Production reads src/content. The fixture build (npm run test:site) and the draft preview
// (npm run preview:drafts) point CONTENT_DIR somewhere else; drafts never live under src/.
const CONTENT_DIR = process.env.CONTENT_DIR ?? 'src/content';

// Keep "sped-ecd.en" as the id; the default id generator would slugify it to "sped-ecden".
const idFromFileName = ({ entry }: { entry: string }) => entry.replace(/\.(md|yaml)$/, '');

export const collections = {
  work: defineCollection({
    loader: glob({ pattern: '*.md', base: `${CONTENT_DIR}/work`, generateId: idFromFileName }),
    schema: WorkSchema,
  }),
  projects: defineCollection({
    loader: glob({ pattern: '*.md', base: `${CONTENT_DIR}/projects`, generateId: idFromFileName }),
    schema: ProjectPageSchema,
  }),
  diagrams: defineCollection({
    loader: glob({ pattern: '*.yaml', base: `${CONTENT_DIR}/diagrams`, generateId: idFromFileName }),
    schema: DiagramSchema,
  }),
};
