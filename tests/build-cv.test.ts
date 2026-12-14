import { existsSync } from 'node:fs';
import { mkdtemp } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { buildCv, type BuildOptions } from '../scripts/lib/build.ts';
import { checkPdf } from '../scripts/lib/pdf-check.ts';

let tmp: string;

beforeAll(async () => {
  tmp = await mkdtemp(path.join(os.tmpdir(), 'cv-build-'));
});

async function build(opts: BuildOptions) {
  const { pdfPath, pages } = await buildCv(opts);
  const { text } = await checkPdf(pdfPath);
  return { pages, text };
}

describe('buildCv', { timeout: 60_000 }, () => {
  it('public EN build is ATS-readable', async () => {
    const { pages, text } = await build({ cvPath: 'tests/fixtures/cv.valid.yaml', lang: 'en', outDir: path.join(tmp, 'en') });
    expect(pages).toBeLessThanOrEqual(2);
    for (const expected of ['Ana Exemplo', 'Senior Fullstack Engineer', 'Experience', 'Skills', 'Globex Seguros']) {
      expect(text).toContain(expected);
    }
  });

  it('PT build keeps accents intact', async () => {
    const { text } = await build({ cvPath: 'tests/fixtures/cv.valid.yaml', lang: 'pt', outDir: path.join(tmp, 'pt') });
    for (const expected of ['Experiência', 'Competências', 'Formação', 'migração']) {
      expect(text).toContain(expected);
    }
  });

  it('special characters render literally', async () => {
    const { text } = await build({ cvPath: 'tests/fixtures/cv.special-chars.yaml', lang: 'en', outDir: path.join(tmp, 'special') });
    for (const expected of ['C#', '30%', '$12k', '*core*', '<api>', '@ scale', '#1', '_fast_', '[debugger]']) {
      expect(text).toContain(expected);
    }
  });

  it('ligatures extract as plain letters (ft, fk, fi, ffi)', async () => {
    const { text } = await build({ cvPath: 'tests/fixtures/cv.special-chars.yaml', lang: 'en', outDir: path.join(tmp, 'ligatures') });
    for (const expected of ['Microsoft', 'software', 'Kafka', 'fine-tuned', 'affinity']) {
      expect(text).toContain(expected);
    }
  });

  it('contact links never break across lines', async () => {
    const { text } = await build({ cvPath: 'tests/fixtures/cv.special-chars.yaml', lang: 'en', outDir: path.join(tmp, 'wrap') });
    for (const expected of [
      'ana@example.dev',
      'linkedin.com/in/ana-exemplo',
      'github.com/ana-exemplo-with-a-deliberately-long-handle-to-force-a-wrap',
    ]) {
      expect(text).toContain(expected);
    }
  });

  it('public build never contains the phone', async () => {
    expect(existsSync('tests/fixtures/contact.yaml')).toBe(true);
    const { text } = await build({ cvPath: 'tests/fixtures/cv.valid.yaml', lang: 'en', outDir: path.join(tmp, 'public') });
    expect(text).not.toContain('90000-1234');
  });

  it('private build includes the phone', async () => {
    const { text } = await build({
      cvPath: 'tests/fixtures/cv.valid.yaml',
      lang: 'en',
      outDir: path.join(tmp, 'private', 'out'),
      privatePath: 'tests/fixtures/contact.yaml',
    });
    expect(text).toContain('90000-1234');
  });

  it('private build refuses a non-private outDir', async () => {
    const outDir = path.join(tmp, 'dist');
    await expect(
      buildCv({ cvPath: 'tests/fixtures/cv.valid.yaml', lang: 'en', outDir, privatePath: 'tests/fixtures/contact.yaml' }),
    ).rejects.toThrow(/inside a private\/ directory/);
    expect(existsSync(path.join(outDir, 'cv-en-private.pdf'))).toBe(false);
  });

  it('private build fails when the contact file is missing', async () => {
    await expect(
      buildCv({
        cvPath: 'tests/fixtures/cv.valid.yaml',
        lang: 'en',
        outDir: path.join(tmp, 'private', 'missing'),
        privatePath: 'tests/fixtures/nao-existe.yaml',
      }),
    ).rejects.toThrow(/nao-existe\.yaml not found/);
  });

  it('fails when the CV exceeds 2 pages and leaves no PDF behind', async () => {
    const outDir = path.join(tmp, 'long');
    await expect(buildCv({ cvPath: 'tests/fixtures/cv.too-long.yaml', lang: 'en', outDir })).rejects.toThrow(
      /CV has \d+ pages \(max 2\)/,
    );
    expect(existsSync(path.join(outDir, 'cv-en.pdf'))).toBe(false);
  });
});
