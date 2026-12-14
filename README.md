# maffaciolli.dev

Source of the personal site (coming soon) and CV of **Matheus Luis de Oliveira**, Senior Fullstack Engineer
(.NET · Python/Django · Angular · Vue).

## CV

The CV is generated from [`data/cv.yaml`](data/cv.yaml) with [Typst](https://typst.app), in English and Portuguese.
The YAML is validated by a Zod schema (`src/data/cv-schema.ts`), and the tests check what an applicant
tracking system (ATS) would read from the PDF: text extracts cleanly (accents, ligatures, `C#`), contact links
never break across lines, and the CV never exceeds two pages.

Requirements: Node 26+ and Typst 0.15+.

```sh
npm ci
npm test
npm run cv              # dist/cv/cv-en.pdf and dist/cv/cv-pt.pdf
npm run cv -- --private # also private/out/*-private.pdf, with private/contact.yaml
```

## Public vs private

This repository is public, so only publishable data lives here. Phone number and anything else personal go in
`private/contact.yaml`, which is git-ignored and only merged into the PDFs built with `--private`; the build
refuses to write those PDFs anywhere but inside the repository's own `private/` directory, and refuses a contact
file without a phone.

## Layout

| Path | What |
|---|---|
| `data/cv.yaml` | CV content, EN + PT |
| `src/data/cv-schema.ts` | Schema shared by the CV build and (soon) the site |
| `scripts/` | Loader, localization and PDF build |
| `cv/template.typ` | Typst template; fonts in `cv/fonts` (Inter, SIL OFL 1.1) |
| `tests/` | Vitest suite and fixtures |
