import { LANGS, type Lang } from '../i18n/paths.ts';
import type { CaseSlug } from './cases.ts';
import type { Cv, Localized } from './cv-schema.ts';

/**
 * The measured results shown on the site. Every string below must appear in the text of the cited
 * data/cv.yaml bullet (checkResults, tested), so the site can never claim more than the CV does.
 * They live here and not in the case files because the home shows them before any case is published.
 */
export const RESULT_IDS = ['invoice', 'sped', 'security'] as const;
export type ResultId = (typeof RESULT_IDS)[number];

type ResultBase = { case: CaseSlug; bullet: string; label: Localized };
export type Result = ResultBase &
  (
    | { kind: 'timing'; before: Localized; after: Localized }
    | { kind: 'list'; items: { en: string[]; pt: string[] } }
  );

export const RESULTS: Record<ResultId, Result> = {
  invoice: {
    case: 'erp-modernization',
    bullet: 'conecta-invoice-perf',
    label: { en: 'invoice entry screen, 1,000+ items', pt: 'tela de nota de entrada, 1.000+ itens' },
    kind: 'timing',
    before: { en: '~1 min', pt: '~1 min' },
    after: { en: '200 ms', pt: '200 ms' },
  },
  sped: {
    case: 'sped-ecd',
    bullet: 'cigam-sped-perf',
    label: { en: 'SPED ECD fiscal filing', pt: 'geração do SPED ECD' },
    kind: 'timing',
    before: { en: '~1 h', pt: '~1 h' },
    after: { en: '~8 min', pt: '~8 min' },
  },
  security: {
    case: 'security-audit',
    bullet: 'vendabem-security',
    label: { en: 'security audit, unprompted', pt: 'auditoria de segurança por iniciativa própria' },
    kind: 'list',
    items: {
      en: ['SQL injection', 'IDOR', 'plaintext password storage', 'missing role-based authorization'],
      pt: ['SQL injection', 'IDOR', 'senhas armazenadas em texto puro', 'falta de autorização por perfil'],
    },
  },
};

function claimedStrings(result: Result, lang: Lang): string[] {
  return result.kind === 'timing' ? [result.before[lang], result.after[lang]] : result.items[lang];
}

/** Problems where a result says something its cited cv.yaml bullet does not. Empty means consistent. */
export function checkResults(results: Readonly<Record<string, Result>>, cv: Cv): string[] {
  const bullets = new Map(cv.experience.flatMap((e) => e.bullets.map((b) => [b.id, b.text] as const)));
  const issues: string[] = [];
  for (const [id, result] of Object.entries(results)) {
    const text = bullets.get(result.bullet);
    if (!text) {
      issues.push(`${id}: unknown bullet "${result.bullet}"`);
      continue;
    }
    for (const lang of LANGS) {
      const haystack = text[lang].toLowerCase();
      for (const claim of claimedStrings(result, lang)) {
        if (!haystack.includes(claim.toLowerCase())) {
          issues.push(`${id}.${lang}: "${claim}" is not in bullet ${result.bullet}`);
        }
      }
    }
  }
  return issues;
}

export function formatResult(result: Result, lang: Lang): string {
  return result.kind === 'timing' ? `${result.before[lang]} → ${result.after[lang]}` : result.items[lang].join(' · ');
}
