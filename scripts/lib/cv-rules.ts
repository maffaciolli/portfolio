import type { Lang, RenderCv } from './localize.ts';

/**
 * Checks from the r/EngineeringResumes wiki (https://www.reddit.com/r/EngineeringResumes/wiki/index/)
 * that can be automated. Text rules run on the localized CV before it is compiled; layout rules run on
 * what cv/template.typ measured (see `checked` there). Each function returns readable problems; empty
 * means the CV follows the rule. Formatting rules (black text, font size, dates, contact line) live in
 * the template and localize.ts instead, because they hold for every CV by construction.
 */

/** One measurement recorded by cv/template.typ under the <cv-check> label. */
export type LayoutCheck = {
  kind: 'summary' | 'bullet' | 'skills';
  id: string;
  lines: number;
  'short-tail': boolean;
};

export const MAX_BULLET_LINES = 2;
export const MAX_SKILL_LINES = 3;
// "Consider including a brief summary (<2 sentences)" (Senior Engineers and Above).
export const MAX_SUMMARY_SENTENCES = 1;

// "Don't use personal pronouns i.e. I, we, us, my, our, their". The verb ending already carries the
// person in Portuguese, so only the pronoun words themselves are flagged there.
const PRONOUNS: Record<Lang, RegExp> = {
  en: /\b(I|me|my|mine|myself|[Ww]e|us|[Oo]urs?|[Tt]heirs?)\b/,
  pt: /(?<![\p{L}])([Ee]u|[Nn]ós|[Mm]eus?|[Mm]inhas?|[Nn]ossos?|[Nn]ossas?)(?![\p{L}])/u,
};

// Weak verbs and the superfluous or misused ones the wiki lists.
const WEAK_VERBS = new Set(
  (
    'aided assisted coded collaborated communicated executed exposed gained helped participated programmed ran ' +
    'used utilized worked amplified conceptualized crafted elevated employed engaged engineered enhanced ' +
    'ensured fostered headed honed innovated mastered orchestrated perfected pioneered revolutionized ' +
    'spearheaded transformed leveraged'
  ).split(' '),
);
const WEAK_WORDS = /\b(utiliz\w*|leverag\w*)\b/i;

// Portuguese bullets open with a first-person past verb ("Reduzi", "Projetei"); these openers describe a
// state or a vague share of the work instead of an action, like the weak verbs above.
const WEAK_VERBS_PT = new Set(
  'fui era estive estava fiquei participei ajudei auxiliei colaborei trabalhei atuei utilizei usei responsável'.split(' '),
);

// Past tense, so a bullet opens with an action verb: regular "-ed" verbs plus the irregular ones that fit.
const IRREGULAR_PAST = new Set(
  (
    'built rebuilt cut led kept wrote rewrote made remade set drove took won brought found held put split ' +
    'taught grew began chose overcame oversaw shipped sped spent sent sold understood undertook'
  ).split(' '),
);

const FLUFF =
  /\b(excellent|innovative|expert|revolutionary|disruptive|creatively|diligently|meticulously|strategically|successfully|independently|innovatively|excellently|expertly)\b/i;

const SPELLED_NUMBERS: Record<Lang, RegExp> = {
  en: /\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/i,
  pt: /(?<![\p{L}])(dois|duas|três|quatro|cinco|seis|sete|oito|nove|dez|onze|doze)(?![\p{L}])/iu,
};

// "Avoid using apostrophes, ampersands, and slashes", except inside names that carry them.
const NAMES_WITH_SLASH = /\b(PL\/SQL|CI\/CD|TCP\/IP|I\/O)\b/g;
const AVOIDED_CHARS = /['’&/]/;

const SKILL_SEPARATORS = /\s[|–—-]\s|[&]|\//;
const SKILL_DESCRIPTORS =
  /(?<![\p{L}])(expert|proficient|advanced|familiar|basic|intermediate|especialista|avançado|básico|intermediário)(?![\p{L}])/iu;

function sentences(text: string): number {
  return text.split(/(?<=[.!?])\s+(?=\p{Lu})/u).filter((s) => s.trim() !== '').length;
}

function withoutNames(text: string): string {
  return text.replace(NAMES_WITH_SLASH, '');
}

function firstWord(text: string): string {
  return (text.match(/^[\p{L}-]+/u)?.[0] ?? '').toLowerCase();
}

function bulletProblems(id: string, text: string, lang: Lang): string[] {
  const issues: string[] = [];
  const say = (problem: string) => issues.push(`bullet ${id}: ${problem}`);
  if (/[.;:]\s*$/.test(text)) say('ends with punctuation (bullets are not sentences)');
  if (sentences(text) > 1) say('has more than 1 sentence');
  if (PRONOUNS[lang].test(text)) say(`uses a personal pronoun ("${text.match(PRONOUNS[lang])![0]}")`);
  if (AVOIDED_CHARS.test(withoutNames(text))) say('uses an apostrophe, ampersand or slash');
  if (FLUFF.test(text)) say(`uses filler ("${text.match(FLUFF)![0]}")`);
  if (SPELLED_NUMBERS[lang].test(text)) say(`spells out a number ("${text.match(SPELLED_NUMBERS[lang])![0]}"), use digits`);
  if (WEAK_WORDS.test(text)) say(`uses "${text.match(WEAK_WORDS)![0]}"`);
  if (lang === 'en') {
    const verb = firstWord(text);
    if (WEAK_VERBS.has(verb)) say(`opens with a weak verb ("${verb}")`);
    else if (!verb.endsWith('ed') && !IRREGULAR_PAST.has(verb)) say(`does not open with a past-tense action verb ("${verb}")`);
  } else if (WEAK_VERBS_PT.has(firstWord(text))) {
    say(`opens with a weak verb ("${firstWord(text)}")`);
  }
  return issues;
}

/** Text rules: summary, bullets and skills as they will be printed. */
export function checkText(cv: RenderCv, lang: Lang): string[] {
  const issues: string[] = [];
  const summary = cv.basics.summary;
  if (sentences(summary) > MAX_SUMMARY_SENTENCES) {
    issues.push(`summary: ${sentences(summary)} sentences (max ${MAX_SUMMARY_SENTENCES})`);
  }
  if (PRONOUNS[lang].test(summary)) issues.push(`summary: uses a personal pronoun ("${summary.match(PRONOUNS[lang])![0]}")`);
  if (AVOIDED_CHARS.test(withoutNames(summary))) issues.push('summary: uses an apostrophe, ampersand or slash');
  if (FLUFF.test(summary)) issues.push(`summary: uses filler ("${summary.match(FLUFF)![0]}")`);

  const bullets = cv.experience.flatMap((e) => e.bullets);
  for (const b of bullets) issues.push(...bulletProblems(b.id, b.text, lang));

  // "Repeat things that you use in your bullet points": every skill shows up where the work is described.
  const described = [summary, ...bullets.map((b) => b.text)].join('\n').toLowerCase();
  for (const group of cv.skills) {
    for (const item of group.items) {
      if (SKILL_SEPARATORS.test(withoutNames(item))) issues.push(`skill "${item}": list one skill per item, separated by commas`);
      if (SKILL_DESCRIPTORS.test(item)) issues.push(`skill "${item}": drop the level, the bullets show it`);
      const name = item.replace(/\s*\(.*\)$/, '').toLowerCase();
      if (!described.includes(name)) issues.push(`skill "${item}": not in the summary or any bullet`);
    }
  }
  return issues;
}

/** Layout rules, from the measurements cv/template.typ recorded. */
export function checkLayout(checks: readonly LayoutCheck[]): string[] {
  const issues: string[] = [];
  for (const check of checks) {
    if (check.kind === 'bullet' && check.lines > MAX_BULLET_LINES) {
      issues.push(`bullet ${check.id}: ${check.lines} lines (max ${MAX_BULLET_LINES})`);
    }
    if (check.kind !== 'skills' && check['short-tail']) {
      issues.push(`${check.kind === 'bullet' ? `bullet ${check.id}` : 'summary'}: last line holds only 1 to 4 words`);
    }
  }
  const skillLines = checks.filter((c) => c.kind === 'skills').reduce((sum, c) => sum + c.lines, 0);
  if (skillLines > MAX_SKILL_LINES) issues.push(`skills: ${skillLines} lines (max ${MAX_SKILL_LINES})`);
  return issues;
}
