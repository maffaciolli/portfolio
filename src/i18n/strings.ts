import type { Lang } from './paths.ts';

/** Interface text. Facts (name, roles, numbers) come from data/cv.yaml and src/data/results.ts, not from here. */
export const STRINGS = {
  'a11y.skip': { en: 'Skip to content', pt: 'Pular para o conteúdo' },
  // Read after the name of every link that opens in a new tab (aria-describedby="new-tab").
  'a11y.newTab': { en: 'Opens in a new tab', pt: 'Abre em uma nova aba' },
  'nav.label': { en: 'Main', pt: 'Principal' },
  'nav.work': { en: 'Work', pt: 'Casos' },
  'nav.experience': { en: 'Experience', pt: 'Experiência' },
  'nav.cv': { en: 'CV', pt: 'CV' },
  'nav.contact': { en: 'Contact', pt: 'Contato' },
  'lang.label': { en: 'Language', pt: 'Idioma' },
  'theme.dark': { en: 'Dark theme', pt: 'Tema escuro' },
  // Shown beside the wordmark while the site is unfinished; remove with the tag in SiteHeader.astro.
  'site.wip': { en: 'Work in progress', pt: 'Em construção' },

  // The user approves the intro before the first deploy (plan Task 11).
  'home.intro': {
    en: "Senior fullstack engineer. For eight years I've been making ERP, point-of-sale and fiscal systems faster, safer and easier to change, without stopping the business.",
    pt: 'Desenvolvedor fullstack sênior. Há oito anos deixo ERPs, sistemas de PDV e fiscais mais rápidos, mais seguros e mais fáceis de mudar, sem parar o negócio.',
  },
  'home.introMark': {
    en: 'faster, safer and easier to change',
    pt: 'mais rápidos, mais seguros e mais fáceis de mudar',
  },
  'home.downloadCv': { en: 'Download CV', pt: 'Baixar CV' },
  // Names the other language's CV in that language.
  'home.otherCv': { en: 'CV em português', pt: 'CV in English' },
  'home.stacks': { en: 'Main stacks', pt: 'Stacks principais' },
  'home.diagramCaption': {
    en: 'The kind of system I work on, and where each result happened.',
    pt: 'O tipo de sistema em que trabalho, e onde cada resultado aconteceu.',
  },

  'section.work': { en: 'Case studies', pt: 'Estudos de caso' },
  'section.projects': { en: 'Projects', pt: 'Projetos' },
  'section.experience': { en: 'Experience', pt: 'Experiência' },
  'section.skills': { en: 'Skills', pt: 'Competências' },
  'section.contact': { en: 'Contact', pt: 'Contato' },
  'footer.source': { en: 'Source on GitHub', pt: 'Código no GitHub' },

  'case.stack': { en: 'Stack', pt: 'Stack' },
  'project.personal': { en: 'Personal project', pt: 'Projeto pessoal' },
  // Follows the project's name ("ArchitectureGuard on GitHub"), so it never reads like the footer's link to this site's source.
  'project.onGitHub': { en: 'on GitHub', pt: 'no GitHub' },
  'case.more': { en: 'More case studies', pt: 'Mais estudos de caso' },
  'case.prev': { en: 'Previous', pt: 'Anterior' },
  'case.next': { en: 'Next', pt: 'Próximo' },
  'diagram.before': { en: 'Before', pt: 'Antes' },
  'diagram.after': { en: 'After', pt: 'Depois' },

  'notFound.title': { en: 'Page not found', pt: 'Página não encontrada' },
  'notFound.text': {
    en: 'This page is not in the notebook. The address may be mistyped, or the page has moved.',
    pt: 'Esta página não está no caderno. O endereço pode estar errado, ou a página mudou de lugar.',
  },
  'notFound.home': { en: 'Go to the home page', pt: 'Ir para o início' },
} as const satisfies Record<string, { en: string; pt: string }>;

export type StringKey = keyof typeof STRINGS;

export function t(lang: Lang, key: StringKey): string {
  return STRINGS[key][lang];
}
