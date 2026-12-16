import { describe, expect, it } from 'vitest';
import { PROJECT_SECTIONS, splitSections } from '../src/lib/case-body.ts';
import { groupProjectPages, type Project, type ProjectPageEntry } from '../src/lib/projects.ts';
import { ContentError } from '../src/lib/work.ts';

const project = (id: string): Project => ({
  id,
  name: id,
  url: `https://github.com/example/${id}`,
  summary: { en: 'A thing.', pt: 'Uma coisa.' },
  stack: ['C#'],
});

const entry = (id: string, data: Partial<ProjectPageEntry['data']> = {}): ProjectPageEntry => ({
  id,
  data: { status: 'in development', ...data },
});

const pair = (id: string, data: Partial<ProjectPageEntry['data']> = {}) => [entry(`${id}.en`, data), entry(`${id}.pt`, data)];

const DIAGRAMS = new Map<string, { states?: string[] }>([
  ['pipeline', {}],
  ['before-after', { states: ['before', 'after'] }],
]);

function issuesOf(run: () => unknown): string[] {
  try {
    run();
  } catch (error) {
    if (error instanceof ContentError) return error.issues;
    throw error;
  }
  throw new Error('expected a ContentError');
}

describe('groupProjectPages', () => {
  it('pairs each page with its project, in the order of data/cv.yaml, and skips projects without a page', () => {
    const pages = groupProjectPages([...pair('b'), ...pair('a')], [project('a'), project('none'), project('b')], DIAGRAMS);
    expect(pages.map((p) => p.project.id)).toEqual(['a', 'b']);
    expect(pages[0]!.pt.id).toBe('a.pt');
  });

  it('rejects a page whose project is not in data/cv.yaml, or a page in one language only', () => {
    const issues = issuesOf(() => groupProjectPages([...pair('ghost'), entry('a.en')], [project('a')], DIAGRAMS));
    expect(issues).toEqual(['ghost: no project with this id in data/cv.yaml', 'a: missing pt']);
  });

  it('draws only a known diagram without states, with a caption in both languages', () => {
    const projects = [project('a'), project('b'), project('c')];
    const issues = issuesOf(() =>
      groupProjectPages(
        [
          ...pair('a', { diagram: 'missing', caption: 'x' }),
          ...pair('b', { diagram: 'before-after', caption: 'x' }),
          ...pair('c', { diagram: 'pipeline' }),
        ],
        projects,
        DIAGRAMS,
      ),
    );
    expect(issues).toEqual([
      'a: unknown diagram "missing"',
      'b: diagram "before-after" has states; a project draws one',
      'c.en: a diagram needs a caption',
      'c.pt: a diagram needs a caption',
    ]);
  });
});

describe('project sections', () => {
  it('splits a project page at its own headings', () => {
    const html = ['What I built', 'Context', 'Current state'].map((h) => `<h2>${h}</h2><p>x</p>`);
    const ordered = [html[1], html[0], html[2]].join('\n');
    expect(splitSections(ordered, 'en', 'a', PROJECT_SECTIONS)).toHaveLength(3);
    expect(issuesOf(() => splitSections(html.join('\n'), 'en', 'a', PROJECT_SECTIONS))[0]).toContain(
      'sections must be Context, What I built, Current state',
    );
  });
});
