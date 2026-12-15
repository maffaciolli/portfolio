import { execFile } from 'node:child_process';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { checkLayout, checkText, type LayoutCheck } from './cv-rules.ts';
import { loadCv } from './load-cv.ts';
import { localize, type Lang } from './localize.ts';
import { checkPdf } from './pdf-check.ts';
import { loadPrivate } from './private-contact.ts';

const run = promisify(execFile);

/** The r/EngineeringResumes rule of thumb is 1 page per decade of experience; the owner has less than 10 years. */
export const MAX_PAGES = 1;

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

/** The CV breaks rules from scripts/lib/cv-rules.ts; `issues` lists every one found. */
export class CvRulesError extends CvBuildError {
  issues: string[];

  constructor(file: string, lang: Lang, issues: string[]) {
    super(`${file} (${lang}) breaks CV rules:\n${issues.map((issue) => `  - ${issue}`).join('\n')}`);
    this.name = 'CvRulesError';
    this.issues = issues;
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

  const textIssues = checkText(render, opts.lang);
  if (textIssues.length > 0) throw new CvRulesError(opts.cvPath, opts.lang, textIssues);

  // Data with private contact stays under private/ even as an intermediate file.
  const jsonRel = `${isPrivate ? 'private/build' : 'build'}/${name}.json`;
  await mkdir(path.join(ROOT, path.dirname(jsonRel)), { recursive: true });
  await writeFile(path.join(ROOT, jsonRel), JSON.stringify(render));

  const typstArgs = [
    '--root', ROOT,
    '--font-path', path.join(ROOT, 'cv', 'fonts'),
    '--ignore-system-fonts',
    '--input', `data=/${jsonRel}`,
    '--input', `lang=${opts.lang}`,
  ];
  const template = path.join(ROOT, 'cv', 'template.typ');

  await mkdir(outDir, { recursive: true });
  const pdfPath = path.join(outDir, `${name}.pdf`);
  let checks: LayoutCheck[];
  try {
    await run('typst', ['compile', ...typstArgs, template, pdfPath], { cwd: ROOT });
    const { stdout } = await run(
      'typst',
      ['eval', ...typstArgs, '--in', template, 'query(<cv-check>).map(it => it.value)'],
      { cwd: ROOT },
    );
    checks = JSON.parse(stdout) as LayoutCheck[];
  } catch (error) {
    await rm(pdfPath, { force: true });
    const stderr = (error as { stderr?: string }).stderr;
    throw new CvBuildError(`typst failed: ${stderr || String(error)}`);
  }

  // A CV that breaks a rule never stays on disk, so nobody sends it by mistake.
  const { pages } = await checkPdf(pdfPath);
  const layoutIssues = [...(pages > MAX_PAGES ? [`CV has ${pages} pages (max ${MAX_PAGES})`] : []), ...checkLayout(checks)];
  if (layoutIssues.length > 0) {
    await rm(pdfPath, { force: true });
    throw new CvRulesError(opts.cvPath, opts.lang, layoutIssues);
  }
  return { pdfPath, pages };
}
