import { execFile } from 'node:child_process';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { loadCv } from './load-cv.ts';
import { localize, type Lang } from './localize.ts';
import { checkPdf } from './pdf-check.ts';
import { loadPrivate } from './private-contact.ts';

const run = promisify(execFile);

export const MAX_PAGES = 2;

const ROOT = path.resolve(import.meta.dirname, '../..');
const PRIVATE_DIR = path.join(ROOT, 'private');

function isInside(child: string, parent: string): boolean {
  const rel = path.relative(parent, child);
  return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel);
}

export class CvBuildError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CvBuildError';
  }
}

export type BuildOptions = { cvPath: string; lang: Lang; outDir: string; privatePath?: string };

export async function buildCv(opts: BuildOptions): Promise<{ pdfPath: string; pages: number }> {
  const isPrivate = opts.privatePath !== undefined;
  const outDir = path.resolve(opts.outDir);

  // Only <repo>/private is git-ignored and never published; a folder merely named "private" elsewhere is not.
  if (isPrivate && !isInside(outDir, PRIVATE_DIR)) {
    throw new CvBuildError("private build must write inside the repo's private/ directory");
  }
  const contact = isPrivate ? loadPrivate(opts.privatePath!) : null;
  if (isPrivate && contact === null) {
    throw new CvBuildError(`${opts.privatePath} not found`);
  }
  if (isPrivate && !contact?.phone) {
    throw new CvBuildError(`${opts.privatePath} has no phone`);
  }

  const name = `cv-${opts.lang}${isPrivate ? '-private' : ''}`;
  const render = localize(loadCv(opts.cvPath), opts.lang, contact);

  // Data with private contact stays under private/ even as an intermediate file.
  const jsonRel = `${isPrivate ? 'private/build' : 'build'}/${name}.json`;
  await mkdir(path.join(ROOT, path.dirname(jsonRel)), { recursive: true });
  await writeFile(path.join(ROOT, jsonRel), JSON.stringify(render));

  await mkdir(outDir, { recursive: true });
  const pdfPath = path.join(outDir, `${name}.pdf`);
  try {
    await run(
      'typst',
      [
        'compile',
        '--root', ROOT,
        '--font-path', path.join(ROOT, 'cv', 'fonts'),
        '--ignore-system-fonts',
        '--input', `data=/${jsonRel}`,
        '--input', `lang=${opts.lang}`,
        path.join(ROOT, 'cv', 'template.typ'),
        pdfPath,
      ],
      { cwd: ROOT },
    );
  } catch (error) {
    const stderr = (error as { stderr?: string }).stderr;
    throw new CvBuildError(`typst failed: ${stderr || String(error)}`);
  }

  const { pages } = await checkPdf(pdfPath);
  if (pages > MAX_PAGES) {
    await rm(pdfPath, { force: true });
    throw new CvBuildError(`CV has ${pages} pages (max ${MAX_PAGES})`);
  }
  return { pdfPath, pages };
}
