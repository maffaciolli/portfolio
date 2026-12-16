import { z } from 'zod';

const text = z.string().trim().min(1, 'must not be empty');

/** Links end up as href on the site and in the PDF, so only https is allowed (no javascript:, no http:). */
const httpsUrl = z.url({ protocol: /^https$/ });

const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'must be YYYY-MM');

const localized = z.strictObject({ en: text, pt: text });

const bullet = z.strictObject({
  id: text,
  text: localized,
  tags: z.array(text).default([]),
});

const experience = z.strictObject({
  id: text,
  company: text,
  role: localized,
  start: yearMonth,
  end: yearMonth.nullable(),
  bullets: z.array(bullet),
});

/** A personal project, shown on the site under Projects (not in the PDF CV). */
const project = z.strictObject({
  /** Slug of its page, when src/content/projects has one (/projects/<id>). */
  id: z.string().regex(/^[a-z0-9-]+$/, 'must be a lowercase slug'),
  name: text,
  url: httpsUrl,
  summary: localized,
  stack: z.array(text).min(1),
});

const education = z.strictObject({
  institution: text,
  degree: localized,
  /** Year of completion. */
  year: z.number().int().min(1950).max(2100),
});

export const CvSchema = z
  .strictObject({
    basics: z.strictObject({
      name: text,
      title: localized,
      stacks: z.array(text),
      location: localized,
      email: z.email(),
      links: z.strictObject({
        linkedin: httpsUrl,
        github: httpsUrl,
        site: httpsUrl.optional(),
      }),
      summary: localized,
    }),
    experience: z.array(experience),
    /** In display order. Optional, so a tailored CV can leave it out. */
    projects: z.array(project).default([]),
    skills: z.array(z.strictObject({ group: localized, items: z.array(text) })),
    education: z.array(education),
    languages: z.array(z.strictObject({ name: localized, level: localized })),
  })
  .superRefine((cv, ctx) => {
    const checkPeriod = (section: string, index: number, start: string, end: string | null) => {
      if (end !== null && end < start) {
        ctx.addIssue({ code: 'custom', path: [section, index, 'end'], message: `end ${end} is before start ${start}` });
      }
    };
    cv.experience.forEach((e, i) => checkPeriod('experience', i, e.start, e.end));

    const experienceIds = new Set<string>();
    const bulletIds = new Set<string>();
    cv.experience.forEach((e, i) => {
      if (experienceIds.has(e.id)) {
        ctx.addIssue({ code: 'custom', path: ['experience', i, 'id'], message: `duplicate experience id "${e.id}"` });
      }
      experienceIds.add(e.id);
      e.bullets.forEach((b, j) => {
        if (bulletIds.has(b.id)) {
          ctx.addIssue({
            code: 'custom',
            path: ['experience', i, 'bullets', j, 'id'],
            message: `duplicate bullet id "${b.id}"`,
          });
        }
        bulletIds.add(b.id);
      });
    });

    const projectIds = new Set<string>();
    cv.projects.forEach((p, i) => {
      if (projectIds.has(p.id)) {
        ctx.addIssue({ code: 'custom', path: ['projects', i, 'id'], message: `duplicate project id "${p.id}"` });
      }
      projectIds.add(p.id);
    });
  });

export type Cv = z.infer<typeof CvSchema>;
export type Localized = z.infer<typeof localized>;
export type YearMonth = z.infer<typeof yearMonth>;
