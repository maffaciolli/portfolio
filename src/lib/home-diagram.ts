import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { DiagramSchema, type DiagramDef } from '../diagrams/schema.ts';

let cached: DiagramDef | undefined;

/**
 * The home page diagram. It is site content, not a case study, so it lives in src/diagrams and is read
 * the same way in every build (production, fixture tests, draft preview), unlike src/content.
 */
export function getHomeDiagram(): DiagramDef {
  cached ??= DiagramSchema.parse(parse(readFileSync(path.resolve('src/diagrams/home.yaml'), 'utf8')));
  return cached;
}
