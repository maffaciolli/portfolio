import { describe, expect, it } from 'vitest';
import { checkLayout, checkText, type LayoutCheck } from '../scripts/lib/cv-rules.ts';
import { loadCv } from '../scripts/lib/load-cv.ts';
import { localize, type Lang, type RenderCv } from '../scripts/lib/localize.ts';

const valid = (lang: Lang) => localize(loadCv('tests/fixtures/cv.valid.yaml'), lang, null);

/** The valid fixture with one bullet replaced, so each test shows a single broken rule. */
function withBullet(text: string, lang: Lang = 'en'): RenderCv {
  const cv = valid(lang);
  cv.experience[0]!.bullets[0]!.text = text;
  return cv;
}

const issuesFor = (text: string, lang: Lang = 'en') => checkText(withBullet(text, lang), lang);

describe('checkText', () => {
  it('accepts the valid fixture in both languages', () => {
    expect(checkText(valid('en'), 'en')).toEqual([]);
    expect(checkText(valid('pt'), 'pt')).toEqual([]);
  });

  it('accepts the real CV in both languages', () => {
    const cv = loadCv('data/cv.yaml');
    expect(checkText(localize(cv, 'en', null), 'en')).toEqual([]);
    expect(checkText(localize(cv, 'pt', null), 'pt')).toEqual([]);
  });

  it('rejects a final period and a second sentence', () => {
    expect(issuesFor('Cut p95 latency on .NET 8 and Django.')).toContain(
      'bullet globex-api-perf: ends with punctuation (bullets are not sentences)',
    );
    expect(issuesFor('Cut p95 latency on .NET 8. Rebuilt Django jobs')).toContain('bullet globex-api-perf: has more than 1 sentence');
  });

  it('rejects personal pronouns, in EN and PT', () => {
    expect(issuesFor('Cut our p95 latency on .NET 8 and Django')).toContain('bullet globex-api-perf: uses a personal pronoun ("our")');
    expect(issuesFor('Reduzi a latência do nosso serviço em .NET 8 e Django', 'pt')).toContain(
      'bullet globex-api-perf: uses a personal pronoun ("nosso")',
    );
    expect(issuesFor('Cut p95 latency for US customers on .NET 8 and Django')).toEqual([]);
  });

  it('requires a strong past-tense verb first (EN)', () => {
    expect(issuesFor('Helped cut p95 latency on .NET 8 and Django')).toContain('bullet globex-api-perf: opens with a weak verb ("helped")');
    expect(issuesFor('Spearheaded a .NET 8 and Django rewrite')).toContain('bullet globex-api-perf: opens with a weak verb ("spearheaded")');
    expect(issuesFor('Responsible for .NET 8 and Django latency')).toContain(
      'bullet globex-api-perf: does not open with a past-tense action verb ("responsible")',
    );
    expect(issuesFor('Built and cut .NET 8 and Django latency')).toEqual([]);
  });

  it('rejects PT bullets that open with a state or a vague share of the work', () => {
    expect(issuesFor('Fui o ponto focal do .NET 8 e Django', 'pt')).toContain('bullet globex-api-perf: opens with a weak verb ("fui")');
    expect(issuesFor('Participei da migração para .NET 8 e Django', 'pt')).toContain(
      'bullet globex-api-perf: opens with a weak verb ("participei")',
    );
    expect(issuesFor('Reduzi a latência em .NET 8 e Django', 'pt')).toEqual([]);
  });

  it('rejects apostrophes, ampersands and slashes, except in names such as PL/SQL', () => {
    const problem = 'bullet globex-api-perf: uses an apostrophe, ampersand or slash';
    expect(issuesFor("Cut the team's .NET 8 and Django latency")).toContain(problem);
    expect(issuesFor('Cut .NET 8 & Django latency')).toContain(problem);
    expect(issuesFor('Cut .NET 8/Django latency')).toContain(problem);
    expect(issuesFor('Cut .NET 8 and Django latency with PL/SQL tuning')).toEqual([]);
  });

  it('rejects filler words, spelled-out numbers and "utilize"', () => {
    expect(issuesFor('Successfully cut .NET 8 and Django latency')).toContain('bullet globex-api-perf: uses filler ("Successfully")');
    expect(issuesFor('Cut .NET 8 and Django latency in three services')).toContain(
      'bullet globex-api-perf: spells out a number ("three"), use digits',
    );
    expect(issuesFor('Cut .NET 8 and Django latency utilizing caches')).toContain('bullet globex-api-perf: uses "utilizing"');
  });

  it('limits the summary to 1 sentence without pronouns', () => {
    const cv = valid('en');
    cv.basics.summary = 'Engineer with .NET and Python. I build systems.';
    const issues = checkText(cv, 'en');
    expect(issues).toContain('summary: 2 sentences (max 1)');
    expect(issues).toContain('summary: uses a personal pronoun ("I")');
  });

  it('requires plain, comma-separated skills that the bullets or summary show', () => {
    const cv = valid('en');
    cv.skills = [{ group: 'Backend', items: ['.NET / C#', 'Django (expert)', 'Oracle (PL/SQL)', 'Python'] }];
    const issues = checkText(cv, 'en');
    expect(issues).toContain('skill ".NET / C#": list one skill per item, separated by commas');
    expect(issues).toContain('skill "Django (expert)": drop the level, the bullets show it');
    expect(issues).toContain('skill "Oracle (PL/SQL)": not in the summary or any bullet');
    expect(issues.some((i) => i.startsWith('skill "Python"'))).toBe(false);
  });
});

describe('checkLayout', () => {
  const check = (kind: LayoutCheck['kind'], id: string, lines: number, shortTail = false): LayoutCheck => ({
    kind,
    id,
    lines,
    'short-tail': shortTail,
  });

  it('accepts bullets of 1 or 2 full lines and skills in 3 lines', () => {
    expect(
      checkLayout([check('summary', 'summary', 3), check('bullet', 'a', 1), check('bullet', 'b', 2), check('skills', 'x', 1), check('skills', 'y', 2)]),
    ).toEqual([]);
  });

  it('rejects bullets over 2 lines and last lines of 1 to 4 words', () => {
    expect(checkLayout([check('bullet', 'a', 3), check('bullet', 'b', 2, true), check('summary', 'summary', 2, true)])).toEqual([
      'bullet a: 3 lines (max 2)',
      'bullet b: last line holds only 1 to 4 words',
      'summary: last line holds only 1 to 4 words',
    ]);
  });

  it('rejects skills over 3 lines in total', () => {
    expect(checkLayout([check('skills', 'x', 2), check('skills', 'y', 2)])).toEqual(['skills: 4 lines (max 3)']);
  });
});
