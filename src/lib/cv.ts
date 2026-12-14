import path from 'node:path';
import { loadCv } from '../../scripts/lib/load-cv.ts';
import type { Cv } from '../data/cv-schema.ts';

let cached: Cv | undefined;

/** The public CV data, read once per build. */
export function getCv(): Cv {
  cached ??= loadCv(path.resolve('data/cv.yaml'));
  return cached;
}
