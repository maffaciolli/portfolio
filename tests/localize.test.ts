import { describe, expect, it } from 'vitest';
import { formatPeriod, keepUnits, localize } from '../scripts/lib/localize.ts';
import { loadCv } from '../scripts/lib/load-cv.ts';

const cv = loadCv('tests/fixtures/cv.valid.yaml');

describe('formatPeriod', () => {
  it('formats periods in EN', () => {
    expect(formatPeriod('2022-01', null, 'en')).toBe('Jan 2022 – Present');
    expect(formatPeriod('2019-03', '2021-12', 'en')).toBe('Mar 2019 – Dec 2021');
  });

  it('abbreviates EN months the way the r/EngineeringResumes wiki asks (June, July, Sept)', () => {
    expect(formatPeriod('2018-06', '2019-07', 'en')).toBe('June 2018 – July 2019');
    expect(formatPeriod('2020-09', '2021-05', 'en')).toBe('Sept 2020 – May 2021');
  });

  it('formats periods in PT', () => {
    expect(formatPeriod('2022-01', null, 'pt')).toBe('jan 2022 – atual');
    expect(formatPeriod('2019-03', '2021-12', 'pt')).toBe('mar 2019 – dez 2021');
  });
});

describe('keepUnits', () => {
  it('uses a no-break space only between a number and a time unit', () => {
    expect(keepUnits('from ~1 min to 200 ms, 3 s or 2 h')).toBe('from ~1 min to 200 ms, 3 s or 2 h');
    expect(keepUnits('10 developers, 1,000+ items, 2 hours')).toBe('10 developers, 1,000+ items, 2 hours');
  });
});

describe('localize', () => {
  it('localizes labels', () => {
    expect(localize(cv, 'en', null).labels.experience).toBe('Experience');
    const pt = localize(cv, 'pt', null).labels;
    expect(pt.experience).toBe('Experiência');
    expect(pt.skills).toBe('Competências');
    expect(pt.education).toBe('Formação');
  });

  it('picks the language for every Localized field', () => {
    const pt = localize(cv, 'pt', null);
    expect(pt.basics.title).toBe('Engenheira de Software Fullstack Sênior');
    expect(pt.experience[0]!.bullets[0]!.text).toBe('Reduziu em 40% a latência p95 da API de cotação em .NET 8');
    expect(pt.experience[0]!.period).toBe('jan 2022 – atual');
  });

  it('sorts experience by start desc', () => {
    expect(localize(cv, 'en', null).experience.map((e) => e.id)).toEqual(['globex', 'acme']);
  });

  it('sorts education by completion year desc and shows the year as its period', () => {
    const twoDegrees = structuredClone(cv);
    twoDegrees.education.push({ institution: 'Escola Mais Nova', degree: { en: 'MBA', pt: 'MBA' }, year: 2020 });
    const education = localize(twoDegrees, 'en', null).education;
    expect(education.map((e) => e.institution)).toEqual(['Escola Mais Nova', 'Universidade Exemplo']);
    expect(education.map((e) => e.period)).toEqual(['2020', '2014']);
  });

  it('glues numbers to time units in the summary and bullets', () => {
    const timed = structuredClone(cv);
    timed.basics.summary.en = 'Cut a report from ~1 h to 8 min';
    timed.experience[1]!.bullets[0]!.text.en = 'Cut p95 latency from 900 ms to 200 ms, version 2 of 3';
    const render = localize(timed, 'en', null);
    expect(render.basics.summary).toBe('Cut a report from ~1 h to 8 min');
    expect(render.experience[0]!.bullets[0]!.text).toBe('Cut p95 latency from 900 ms to 200 ms, version 2 of 3');
  });

  it('adds phone only when a contact is given', () => {
    expect(localize(cv, 'en', null).basics.phone).toBeUndefined();
    expect(localize(cv, 'en', { phone: '+55 11 90000-1234' }).basics.phone).toBe('+55 11 90000-1234');
  });
});
