import { describe, expect, it } from 'vitest';
import { loadCv } from '../scripts/lib/load-cv.ts';
import { ContentError, WorkSchema, checkRefs, groupCases, neighbors, type WorkData } from '../src/lib/work.ts';

const sped: WorkData = WorkSchema.parse({
  title: 'SPED', summary: 'S', kind: 'full', order: 2, period: '2021–2024', stack: ['Oracle'],
  experience: 'prodaly', bullets: ['prodaly-sped-perf'], result: 'sped', diagram: 'sped-ecd',
});
const tef: WorkData = WorkSchema.parse({
  title: 'TEF', summary: 'T', kind: 'short', order: 4, period: '2026', stack: ['Python'],
  experience: 'vendabem', bullets: ['vendabem-tef'],
});

function issuesOf(run: () => unknown): string[] {
  try {
    run();
  } catch (error) {
    if (error instanceof ContentError) return error.issues;
    throw error;
  }
  throw new Error('expected a ContentError');
}

describe('groupCases', () => {
  it('pairs both languages and orders the cases by order', () => {
    const groups = groupCases([
      { id: 'tef-payments.pt', data: tef },
      { id: 'sped-ecd.en', data: sped },
      { id: 'tef-payments.en', data: tef },
      { id: 'sped-ecd.pt', data: sped },
    ]);
    expect(groups.map((g) => g.slug)).toEqual(['sped-ecd', 'tef-payments']);
    expect(groups[0]!.pt.id).toBe('sped-ecd.pt');
  });

  it('fails when a language is missing', () => {
    expect(issuesOf(() => groupCases([{ id: 'sped-ecd.en', data: sped }]))).toContain('sped-ecd: missing pt');
  });

  it('fails on an unknown case slug', () => {
    expect(issuesOf(() => groupCases([{ id: 'foo.en', data: sped }]))).toContain('unknown case slug "foo"');
  });

  it('fails on a file name without the language', () => {
    expect(issuesOf(() => groupCases([{ id: 'sped-ecd', data: sped }]))[0]).toContain('<slug>.<en|pt>');
  });

  it('fails when a full case has no diagram', () => {
    const noDiagram = { ...sped, diagram: undefined };
    const issues = issuesOf(() => groupCases([{ id: 'sped-ecd.en', data: noDiagram }, { id: 'sped-ecd.pt', data: noDiagram }]));
    expect(issues).toContain('sped-ecd: a full case needs a diagram');
  });

  it('fails when en and pt disagree on a shared field', () => {
    const issues = issuesOf(() => groupCases([{ id: 'sped-ecd.en', data: sped }, { id: 'sped-ecd.pt', data: { ...sped, order: 9 } }]));
    expect(issues).toContain('sped-ecd: en and pt disagree on order');
  });
});

describe('checkRefs', () => {
  const cv = loadCv('data/cv.yaml');
  const group = (data: WorkData) => groupCases([{ id: 'sped-ecd.en', data }, { id: 'sped-ecd.pt', data }])[0]!;

  it('accepts references that exist', () => {
    expect(checkRefs(group(sped), cv, new Set(['sped-ecd']))).toEqual([]);
  });

  it('reports unknown experience, bullet and diagram', () => {
    const issues = checkRefs(group({ ...sped, experience: 'acme', bullets: ['nope'] }), cv, new Set());
    expect(issues).toEqual([
      'sped-ecd: unknown experience "acme"',
      'sped-ecd: unknown bullet "nope"',
      'sped-ecd: unknown diagram "sped-ecd"',
    ]);
  });
});

describe('neighbors', () => {
  const groups = groupCases([
    { id: 'sped-ecd.en', data: sped }, { id: 'sped-ecd.pt', data: sped },
    { id: 'tef-payments.en', data: tef }, { id: 'tef-payments.pt', data: tef },
  ]);

  it('links the first case only forward and the last only backward', () => {
    expect(neighbors(groups, 'sped-ecd').prev).toBeUndefined();
    expect(neighbors(groups, 'sped-ecd').next?.slug).toBe('tef-payments');
    expect(neighbors(groups, 'tef-payments').prev?.slug).toBe('sped-ecd');
    expect(neighbors(groups, 'tef-payments').next).toBeUndefined();
  });
});

describe('WorkSchema', () => {
  it('rejects a result that does not exist', () => {
    expect(WorkSchema.safeParse({ ...sped, result: 'nope' }).success).toBe(false);
  });
});
