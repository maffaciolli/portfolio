import { describe, expect, it } from 'vitest';
import { loadCv } from '../scripts/lib/load-cv.ts';
import { RESULTS, checkResults, formatResult, type Result } from '../src/data/results.ts';

const cv = loadCv('data/cv.yaml');

describe('checkResults', () => {
  it('finds every number and item of the site in its cited cv.yaml bullet', () => {
    expect(checkResults(RESULTS, cv)).toEqual([]);
  });

  it('catches a number that drifted away from the cv', () => {
    const drifted = { invoice: { ...RESULTS.invoice, after: { en: '~2 s', pt: '200 ms' } } };
    const issues = checkResults(drifted, cv);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toContain('invoice.en');
    expect(issues[0]).toContain('~2 s');
  });

  it('reports a result that cites an unknown bullet', () => {
    const issues = checkResults({ sped: { ...RESULTS.sped, bullet: 'nope' } }, cv);
    expect(issues).toEqual(['sped: unknown bullet "nope"']);
  });
});

describe('formatResult', () => {
  const base = { case: 'sped-ecd', bullet: 'x', label: { en: 'L', pt: 'l' } } as const;

  it('joins a timing as before → after in the requested language', () => {
    const timing: Result = { ...base, kind: 'timing', before: { en: 'A', pt: 'a' }, after: { en: 'B', pt: 'b' } };
    expect(formatResult(timing, 'pt')).toBe('a → b');
  });

  it('joins a list with middle dots', () => {
    const list: Result = { ...base, kind: 'list', items: { en: ['X', 'Y', 'Z'], pt: ['x'] } };
    expect(formatResult(list, 'en')).toBe('X · Y · Z');
  });
});
