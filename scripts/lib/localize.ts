import type { Cv, Localized, YearMonth } from '../../src/data/cv-schema.ts';
import type { Lang } from '../../src/i18n/paths.ts';
import type { PrivateContact } from './private-contact.ts';

export type { Lang };

export type RenderCv = {
  basics: {
    name: string;
    title: string;
    stacks: string[];
    location: string;
    email: string;
    phone?: string;
    links: { linkedin: string; github: string; site?: string };
    summary: string;
  };
  experience: {
    id: string;
    company: string;
    role: string;
    period: string;
    bullets: { id: string; text: string; tags: string[] }[];
  }[];
  skills: { group: string; items: string[] }[];
  education: { institution: string; degree: string; period: string }[];
  languages: { name: string; level: string }[];
  labels: { summary: string; experience: string; skills: string; education: string; languages: string };
};

const MONTHS: Record<Lang, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  pt: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
};

const PRESENT: Record<Lang, string> = { en: 'Present', pt: 'atual' };

const LABELS: Record<Lang, RenderCv['labels']> = {
  en: { summary: 'Summary', experience: 'Experience', skills: 'Skills', education: 'Education', languages: 'Languages' },
  pt: { summary: 'Resumo', experience: 'Experiência', skills: 'Competências', education: 'Formação', languages: 'Idiomas' },
};

export function formatPeriod(start: YearMonth, end: YearMonth | null, lang: Lang): string {
  const month = (value: YearMonth) => {
    const [year, m] = value.split('-');
    return `${MONTHS[lang][Number(m) - 1]} ${year}`;
  };
  return `${month(start)} – ${end === null ? PRESENT[lang] : month(end)}`;
}

const byStartDesc = (a: { start: string }, b: { start: string }) => b.start.localeCompare(a.start);

export function localize(cv: Cv, lang: Lang, contact: PrivateContact | null): RenderCv {
  const t = (value: Localized) => value[lang];
  const { basics } = cv;
  return {
    basics: {
      name: basics.name,
      title: t(basics.title),
      stacks: basics.stacks,
      location: t(basics.location),
      email: basics.email,
      ...(contact?.phone ? { phone: contact.phone } : {}),
      links: basics.links,
      summary: t(basics.summary),
    },
    experience: cv.experience.toSorted(byStartDesc).map((e) => ({
      id: e.id,
      company: e.company,
      role: t(e.role),
      period: formatPeriod(e.start, e.end, lang),
      bullets: e.bullets.map((b) => ({ id: b.id, text: t(b.text), tags: b.tags })),
    })),
    skills: cv.skills.map((s) => ({ group: t(s.group), items: s.items })),
    education: cv.education.toSorted((a, b) => b.year - a.year).map((e) => ({
      institution: e.institution,
      degree: t(e.degree),
      period: String(e.year),
    })),
    languages: cv.languages.map((l) => ({ name: t(l.name), level: t(l.level) })),
    labels: LABELS[lang],
  };
}
