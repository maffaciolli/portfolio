import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { parse, type HTMLElement } from 'node-html-parser';

/** Output of `npm run test:site`: the site built from tests/fixtures/content. */
export const OUT = 'build/site-test';

export function exists(file: string): boolean {
  return existsSync(path.join(OUT, file));
}

export function page(file: string): HTMLElement {
  return parse(readFileSync(path.join(OUT, file), 'utf8'));
}

export function text(file: string): string {
  return readFileSync(path.join(OUT, file), 'utf8');
}
