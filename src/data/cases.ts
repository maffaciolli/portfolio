/** Case study slugs, shared by both languages. Order here is not display order (that is `order` in each case file). */
export const CASE_SLUGS = [
  'erp-modernization',
  'sped-ecd',
  'security-audit',
  'tef-payments',
  'acquisition-transition',
] as const;

export type CaseSlug = (typeof CASE_SLUGS)[number];

export function isCaseSlug(value: string): value is CaseSlug {
  return (CASE_SLUGS as readonly string[]).includes(value);
}
