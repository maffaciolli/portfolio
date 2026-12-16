import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { CvValidationError, loadCv } from '../scripts/lib/load-cv.ts';
import { CvSchema } from '../src/data/cv-schema.ts';

function issuesOf(path: string): string[] {
  try {
    loadCv(path);
  } catch (error) {
    if (error instanceof CvValidationError) return error.issues;
    throw error;
  }
  throw new Error(`expected ${path} to fail validation`);
}

describe('loadCv', () => {
  it('loads the valid fixture', () => {
    const cv = loadCv('tests/fixtures/cv.valid.yaml');
    expect(cv.basics.title.en).toBe('Senior Fullstack Engineer');
    expect(cv.experience).toHaveLength(2);
    const untagged = cv.experience[1]!.bullets.find((b) => b.id === 'globex-angular');
    expect(untagged?.tags).toEqual([]);
  });

  it('reports a missing pt translation with its exact path', () => {
    const issues = issuesOf('tests/fixtures/cv.missing-pt.yaml');
    expect(issues.some((i) => i.startsWith('experience.0.bullets.1.text.pt:'))).toBe(true);
  });

  it('rejects end before start', () => {
    const issues = issuesOf('tests/fixtures/cv.bad-dates.yaml');
    expect(issues.some((i) => i.startsWith('experience.0.end:'))).toBe(true);
  });

  it('rejects a malformed month', () => {
    const issues = issuesOf('tests/fixtures/cv.bad-dates.yaml');
    expect(issues.some((i) => i.startsWith('experience.1.start:'))).toBe(true);
  });

  it('rejects duplicate bullet ids across experiences', () => {
    const issues = issuesOf('tests/fixtures/cv.dup-ids.yaml');
    expect(issues.some((i) => i.includes('duplicate bullet id "api-perf"'))).toBe(true);
  });

  it('rejects duplicate experience ids', () => {
    const issues = issuesOf('tests/fixtures/cv.dup-exp-ids.yaml');
    expect(issues.some((i) => i.startsWith('experience.1.id:') && i.includes('duplicate experience id "one"'))).toBe(true);
  });

  it('reads education as a completion year', () => {
    expect(loadCv('tests/fixtures/cv.valid.yaml').education[0]).toMatchObject({ institution: 'Universidade Exemplo', year: 2014 });
  });

  it('rejects non-https links', () => {
    const issues = issuesOf('tests/fixtures/cv.bad-links.yaml');
    expect(issues.some((i) => i.startsWith('basics.links.linkedin:'))).toBe(true);
    expect(issues.some((i) => i.startsWith('basics.links.github:'))).toBe(true);
  });

  it('rejects empty strings', () => {
    const issues = issuesOf('tests/fixtures/cv.missing-pt.yaml');
    expect(issues.some((i) => i.startsWith('basics.summary.pt:'))).toBe(true);
  });

  // A tailored CV copied from an older cv.yaml has no projects key.
  it('reads a CV without projects as having none', () => {
    expect(loadCv('tests/fixtures/cv.valid.yaml').projects).toEqual([]);
  });

  it('reads projects and holds their links to https', () => {
    const raw = parse(readFileSync('tests/fixtures/cv.valid.yaml', 'utf8'));
    const project = {
      id: 'widget',
      name: 'Widget',
      url: 'https://github.com/example/widget',
      summary: { en: 'A widget.', pt: 'Um widget.' },
      stack: ['C#'],
    };
    const ok = CvSchema.safeParse({ ...raw, projects: [project] });
    expect(ok.success && ok.data.projects).toEqual([project]);

    const bad = CvSchema.safeParse({ ...raw, projects: [{ ...project, url: 'http://example.com', stack: [] }] });
    const paths = bad.success ? [] : bad.error.issues.map((i) => i.path.join('.'));
    expect(paths).toEqual(expect.arrayContaining(['projects.0.url', 'projects.0.stack']));

    const twice = CvSchema.safeParse({ ...raw, projects: [project, { ...project, name: 'Other' }] });
    expect(twice.success ? [] : twice.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`)).toContain(
      'projects.1.id: duplicate project id "widget"',
    );
  });
});
