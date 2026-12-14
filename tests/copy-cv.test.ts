import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { copyCv } from '../scripts/lib/copy-cv.ts';

function tempDir(): string {
  return mkdtempSync(path.join(tmpdir(), 'copy-cv-'));
}

describe('copyCv', () => {
  it('copies both public PDFs into the site', () => {
    const from = tempDir();
    const to = path.join(tempDir(), 'cv');
    writeFileSync(path.join(from, 'cv-en.pdf'), 'en');
    writeFileSync(path.join(from, 'cv-pt.pdf'), 'pt');
    const copied = copyCv(from, to);
    expect(copied.map((p) => path.basename(p))).toEqual(['cv-en.pdf', 'cv-pt.pdf']);
    expect(existsSync(path.join(to, 'cv-pt.pdf'))).toBe(true);
  });

  it('names the missing PDF', () => {
    const from = tempDir();
    writeFileSync(path.join(from, 'cv-en.pdf'), 'en');
    expect(() => copyCv(from, path.join(tempDir(), 'cv'))).toThrow(/cv-pt\.pdf/);
  });
});
