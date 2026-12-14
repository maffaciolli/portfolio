import { describe, expect, it } from 'vitest';
import { splitSections } from '../src/lib/case-body.ts';
import { ContentError } from '../src/lib/work.ts';

const html = (...headings: string[]) =>
  headings.map((h, i) => `<h2 id="h${i}">${h}</h2>\n<p>text ${i}</p>`).join('\n');

function issuesOf(run: () => unknown): string[] {
  try {
    run();
  } catch (error) {
    if (error instanceof ContentError) return error.issues;
    throw error;
  }
  throw new Error('expected a ContentError');
}

describe('splitSections', () => {
  it('splits the three sections in order, each starting with its heading', () => {
    const [context, work, result] = splitSections(html('Context', 'What I did', 'Result'), 'en', 'sped-ecd');
    expect(context).toBe('<h2 id="h0">Context</h2>\n<p>text 0</p>\n');
    expect(work).toContain('What I did</h2>');
    expect(result).toBe('<h2 id="h2">Result</h2>\n<p>text 2</p>');
  });

  it('expects the Portuguese headings on Portuguese pages', () => {
    expect(splitSections(html('Contexto', 'O que eu fiz', 'Resultado'), 'pt', 'sped-ecd')).toHaveLength(3);
    expect(issuesOf(() => splitSections(html('Context', 'What I did', 'Result'), 'pt', 'sped-ecd'))[0]).toContain(
      'Contexto, O que eu fiz, Resultado',
    );
  });

  it('names the case when a section is missing or out of order', () => {
    const missing = issuesOf(() => splitSections(html('Context', 'Result'), 'en', 'tef-payments'));
    expect(missing[0]).toMatch(/^tef-payments\.en: /);
    expect(issuesOf(() => splitSections(html('What I did', 'Context', 'Result'), 'en', 'x'))).toHaveLength(1);
  });

  it('rejects text before the first section', () => {
    const issues = issuesOf(() => splitSections(`<p>intro</p>\n${html('Context', 'What I did', 'Result')}`, 'en', 'x'));
    expect(issues[0]).toContain('before ## Context');
  });
});
