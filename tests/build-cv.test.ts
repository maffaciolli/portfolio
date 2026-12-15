import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { mkdtemp } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildCv, CvRulesError, type BuildOptions } from '../scripts/lib/build.ts';
import { checkPdf } from '../scripts/lib/pdf-check.ts';
import { loadPrivate } from '../scripts/lib/private-contact.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
// Private builds may only write under <repo>/private, so their test output goes there (git-ignored).
const privateTestDir = path.join(ROOT, 'private', `test-${randomUUID()}`);

let tmp: string;

beforeAll(async () => {
  tmp = await mkdtemp(path.join(os.tmpdir(), 'cv-build-'));
});

afterAll(() => {
  rmSync(privateTestDir, { recursive: true, force: true });
});

async function build(opts: BuildOptions) {
  const { pdfPath, pages } = await buildCv(opts);
  const { text } = await checkPdf(pdfPath);
  return { pages, text };
}

describe('buildCv', { timeout: 60_000 }, () => {
  it('public EN build is ATS-readable', async () => {
    const { pages, text } = await build({ cvPath: 'tests/fixtures/cv.valid.yaml', lang: 'en', outDir: path.join(tmp, 'en') });
    expect(pages).toBe(1);
    for (const expected of ['Ana Exemplo', 'Senior Fullstack Engineer', 'Experience', 'Skills', 'Globex Seguros']) {
      expect(text).toContain(expected);
    }
  });

  it('shows e-mail, LinkedIn and GitHub as plain text and leaves the location out', async () => {
    const { text } = await build({ cvPath: 'tests/fixtures/cv.valid.yaml', lang: 'en', outDir: path.join(tmp, 'contact') });
    for (const expected of ['ana@example.dev', 'linkedin.com/in/ana-exemplo', 'github.com/ana-exemplo']) {
      expect(text).toContain(expected);
    }
    expect(text).not.toContain('https://');
    expect(text).not.toContain('São Paulo');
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
    for (const expected of ['ana@example.dev', 'github.com/ana-exemplo-with-a-deliberately-long-handle-to-force-a-wrap']) {
      expect(text).toContain(expected);
    }
  });

  it('public build never reads the default private contact file', async () => {
    // The real private/contact.yaml when it exists (local), a fake one otherwise (CI).
    const contactPath = path.join(ROOT, 'private', 'contact.yaml');
    const created = !existsSync(contactPath);
    if (created) {
      mkdirSync(path.dirname(contactPath), { recursive: true });
      writeFileSync(contactPath, 'phone: "+55 11 90000-1234"\n');
    }
    try {
      const phone = loadPrivate(contactPath)!.phone!;
      const { text } = await build({ cvPath: 'tests/fixtures/cv.valid.yaml', lang: 'en', outDir: path.join(tmp, 'public') });
      const json = JSON.parse(readFileSync(path.join(ROOT, 'build', 'cv-en.json'), 'utf8'));
      // Booleans, so a failure never prints the real phone.
      expect(text.includes(phone)).toBe(false);
      expect('phone' in json.basics).toBe(false);
    } finally {
      if (created) rmSync(contactPath);
    }
  });

  it('private build includes the phone', async () => {
    const { text } = await build({
      cvPath: 'tests/fixtures/cv.valid.yaml',
      lang: 'en',
      outDir: path.join(privateTestDir, 'out'),
      privatePath: 'tests/fixtures/contact.yaml',
    });
    expect(text).toContain('90000-1234');
  });

  const refused = /inside the repo's private\/ directory/;

  it('private build refuses a non-private outDir', async () => {
    const outDir = path.join(tmp, 'dist');
    await expect(
      buildCv({ cvPath: 'tests/fixtures/cv.valid.yaml', lang: 'en', outDir, privatePath: 'tests/fixtures/contact.yaml' }),
    ).rejects.toThrow(refused);
    expect(existsSync(path.join(outDir, 'cv-en-private.pdf'))).toBe(false);
  });

  it('private build refuses a "private" folder outside the repo', async () => {
    const outDir = path.join(tmp, 'private', 'out');
    await expect(
      buildCv({ cvPath: 'tests/fixtures/cv.valid.yaml', lang: 'en', outDir, privatePath: 'tests/fixtures/contact.yaml' }),
    ).rejects.toThrow(refused);
    expect(existsSync(path.join(outDir, 'cv-en-private.pdf'))).toBe(false);
  });

  it('private build refuses dist/private inside the repo', async () => {
    const outDir = path.join(ROOT, 'dist', `private-${randomUUID()}`, 'private');
    await expect(
      buildCv({ cvPath: 'tests/fixtures/cv.valid.yaml', lang: 'en', outDir, privatePath: 'tests/fixtures/contact.yaml' }),
    ).rejects.toThrow(refused);
    expect(existsSync(path.join(outDir, 'cv-en-private.pdf'))).toBe(false);
  });

  it('private build fails when the contact file is missing', async () => {
    await expect(
      buildCv({
        cvPath: 'tests/fixtures/cv.valid.yaml',
        lang: 'en',
        outDir: path.join(privateTestDir, 'missing'),
        privatePath: 'tests/fixtures/nao-existe.yaml',
      }),
    ).rejects.toThrow(/nao-existe\.yaml not found/);
  });

  it('private build fails when the contact file has no phone', async () => {
    await expect(
      buildCv({
        cvPath: 'tests/fixtures/cv.valid.yaml',
        lang: 'en',
        outDir: path.join(privateTestDir, 'empty'),
        privatePath: 'tests/fixtures/contact.empty.yaml',
      }),
    ).rejects.toThrow(/contact\.empty\.yaml has no phone/);
  });

  it('fails when the CV exceeds 1 page and leaves no PDF behind', async () => {
    const outDir = path.join(tmp, 'long');
    await expect(buildCv({ cvPath: 'tests/fixtures/cv.too-long.yaml', lang: 'en', outDir })).rejects.toThrow(
      /CV has \d+ pages \(max 1\)/,
    );
    expect(existsSync(path.join(outDir, 'cv-en.pdf'))).toBe(false);
  });

  it('refuses text that breaks a rule before compiling', async () => {
    const outDir = path.join(tmp, 'rules-text');
    const error = await buildCv({ cvPath: 'tests/fixtures/cv.rules.yaml', lang: 'en', outDir }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(CvRulesError);
    expect((error as CvRulesError).issues).toContain('bullet weak-verb: opens with a weak verb ("helped")');
    expect(existsSync(path.join(outDir, 'cv-en.pdf'))).toBe(false);
  });

  it('measures bullets in the real layout: more than 2 lines or a 1-to-4-word last line fails', async () => {
    const outDir = path.join(tmp, 'rules-layout');
    const error = await buildCv({ cvPath: 'tests/fixtures/cv.rules.yaml', lang: 'pt', outDir }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(CvRulesError);
    const issues = (error as CvRulesError).issues;
    expect(issues.some((i) => /^bullet weak-verb: [3-9] lines \(max 2\)$/.test(i))).toBe(true);
    expect(issues).toContain('bullet short-tail: last line holds only 1 to 4 words');
    expect(issues.some((i) => i.startsWith('bullet one-line:'))).toBe(false);
    expect(existsSync(path.join(outDir, 'cv-pt.pdf'))).toBe(false);
  });
});
