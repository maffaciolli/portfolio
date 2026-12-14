import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { CvSchema, type Cv } from '../../src/data/cv-schema.ts';

export class CvValidationError extends Error {
  issues: string[];

  constructor(file: string, issues: string[]) {
    super(`${file} is invalid:\n${issues.map((issue) => `  - ${issue}`).join('\n')}`);
    this.name = 'CvValidationError';
    this.issues = issues;
  }
}

export function loadCv(path: string): Cv {
  const raw: unknown = parse(readFileSync(path, 'utf8'));
  const result = CvSchema.safeParse(raw);
  if (!result.success) {
    throw new CvValidationError(
      path,
      result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`),
    );
  }
  return result.data;
}
