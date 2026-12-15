# CV standard

Every CV built from this repository, the base CV in [`data/cv.yaml`](../data/cv.yaml) and each CV tailored to a
job, follows the [r/EngineeringResumes wiki](https://www.reddit.com/r/EngineeringResumes/wiki/index/)
([archived copy](https://web.archive.org/web/20260627115443/https://old.reddit.com/r/EngineeringResumes/wiki/index)).
The wiki targets resumes for the United States and Canada; the Portuguese CV follows the same rules wherever they
apply. The rules below are a summary in our own words; the wiki is the reference.

## Checked by the build

`npm run cv` stops with the list of problems, and leaves no PDF behind, when a CV breaks any of these.
[`scripts/lib/cv-rules.ts`](../scripts/lib/cv-rules.ts) checks the text; [`cv/template.typ`](../cv/template.typ)
measures the layout.

- **Length**: 1 page. The wiki allows 1 page per decade of experience, and the owner has less than 10 years.
- **Summary**: 1 sentence (the wiki asks seniors for "<2 sentences"), with no personal pronoun and no `'`, `&`
  or `/`.
- **Bullets**:
  - 1 sentence of at most 2 lines, with no final period.
  - The last line never holds only 1 to 4 words.
  - English bullets open with a strong past-tense verb (built, cut, designed, reduced). Weak or inflated verbs
    (helped, worked on, utilized, spearheaded, orchestrated) fail.
  - Portuguese bullets that open with a state or a vague share of the work (fui, era, participei, ajudei, atuei,
    trabalhei) fail too.
  - No personal pronoun (I, we, my, our, their; eu, nós, meu, nosso).
  - No `'`, `&` or `/`, except inside a name such as PL/SQL.
  - No filler (successfully, innovative, expert). Numbers are written as digits.
- **Skills**:
  - At most 3 lines, separated by commas, with one skill per item ("C, C++", not "C/C++").
  - No level ("expert in"). Every item also appears in the summary or a bullet.

## Built into the template

- **Page**: one column, Inter at 10.5pt, black text only, no justification or hyphenation, 0.5 in margins (the
  wiki's minimum is 0.4 in).
- **Spacing**: line spacing of 1.10 inside a bullet (the wiki's minimum is 1.07), and a wider gap between
  bullets, so the eye groups lines by bullet. The room left at the bottom of the page is shared out evenly, 1 share
  before each section and half a share between jobs, so every CV fills the A4 page with equal gaps.
- **Header**: name, title, then e-mail, site, LinkedIn and GitHub as plain text, in 2 balanced lines when 1 is
  not enough. Location and photo stay off the PDF; the phone appears only in the `--private` build. The wiki
  calls LinkedIn unnecessary, not wrong; the owner keeps it.
- **Dates**: right-aligned, with spaced en dashes: "Mar 2019 – June 2021" (June, July and Sept are not
  shortened), and "Present" for the current job.
- **Line breaks**: a number stays on the same line as its unit ("200 ms"), and a name with a slash (PL/SQL) or a
  hyphenated word (e-commerce) never breaks.

## Checked in review

The build cannot judge these, so read the CV for them before sending it:

- **Abbreviations**: explain an obscure abbreviation the first time it appears, such as "SPED ECD (Brazilian
  digital accounting filing)" or "insecure direct object references (IDOR)".
- **Bullet content**: each bullet shows the problem, the action and the result (STAR, XYZ or CAR), with the
  metric as early as possible. A bullet that only lists technologies is a parts list, not an accomplishment.
  Every number is real and defensible in an interview.
- **Wording**: no self-rating adjectives or adverbs ("deep", "unprompted"), in the summary too, and a grammar
  check, not only a spell check.
- **Order**: put the jobs and bullets most relevant to the role first, and keep older jobs short. A bullet never
  depends on the one before it ("these integrations").
- **Skills**: technical skills only, with their proper names ("Azure Blob Storage"); soft skills show in the
  bullets. Every technology named in a bullet is also listed in Skills (the build checks only the other way).
- **Links**: link the site and GitHub only while they are up to date and worth a click.
- **Education**: completed degrees only, with the graduation year.

## Tailored CVs

A CV for one job lives in `private/vagas/<job>/cv.yaml` (git-ignored, same schema as `data/cv.yaml`) and is built
with:

```sh
npm run cv -- --cv private/vagas/<job>/cv.yaml --out private/vagas/<job> --lang en
```

It passes the same checks. It reorders, trims and rewords facts that are already in `data/cv.yaml`, or that the
owner confirmed for that job; it never adds an unconfirmed claim.
