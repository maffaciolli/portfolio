export const SITE = 'https://maffaciolli.dev';

export const LANGS = ['en', 'pt'] as const;
export type Lang = (typeof LANGS)[number];

/** Value of <html lang> and of hreflang for each language. */
export const HTML_LANG: Record<Lang, string> = { en: 'en', pt: 'pt-BR' };

/**
 * English lives at the root, Portuguese under /pt. `path` is language-neutral and starts with "/".
 * No URL ends in "/" except the root: the Worker serves pages without the trailing slash.
 */
export function localePath(lang: Lang, path: string): string {
  if (!path.startsWith('/')) throw new Error(`path must start with "/": ${path}`);
  if (lang === 'en') return path;
  return path === '/' ? '/pt' : `/pt${path}`;
}

export function alternates(path: string): { hreflang: string; href: string }[] {
  return [
    { hreflang: HTML_LANG.en, href: SITE + localePath('en', path) },
    { hreflang: HTML_LANG.pt, href: SITE + localePath('pt', path) },
    { hreflang: 'x-default', href: SITE + localePath('en', path) },
  ];
}
