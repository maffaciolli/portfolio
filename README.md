# maffaciolli.dev

Source of the personal site [maffaciolli.dev](https://maffaciolli.dev) and CV of **Matheus Luis de Oliveira**, Senior Fullstack Engineer
(.NET · Python/Django · Angular · Vue).

## CV

The CV is generated from [`data/cv.yaml`](data/cv.yaml) with [Typst](https://typst.app), in English and Portuguese.
It follows the [CV standard](docs/cv-standard.md), based on the r/EngineeringResumes wiki: 1 page, short
bullets that open with a strong verb, and skills that the bullets back up. The build checks those rules and
refuses a CV that breaks them. The YAML is validated by a Zod schema (`src/data/cv-schema.ts`), and the tests
check what an applicant tracking system (ATS) would read from the PDF: text extracts cleanly (accents, ligatures,
`C#`) and contact links never break across lines.

Requirements: Node 26+ and Typst 0.15+.

```sh
npm ci
npm test
npm run cv              # dist/cv/cv-en.pdf and dist/cv/cv-pt.pdf
npm run cv -- --private # also private/out/*-private.pdf, with private/contact.yaml
npm run cv -- --cv private/vagas/<job>/cv.yaml --out private/vagas/<job> --lang en  # a CV tailored to one job
```

## Public vs private

This repository is public, so only publishable data lives here. Phone number and anything else personal go in
`private/contact.yaml`, which is git-ignored and only merged into the PDFs built with `--private`; the build
refuses to write those PDFs anywhere but inside the repository's own `private/` directory, and refuses a contact
file without a phone.

## Deploy

The site deploys only from CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)). Never run `wrangler deploy` or
`wrangler versions upload` locally.

- `site` runs on pushes to `main` and on pull requests: typecheck, tests, build, `npm run verify` (no private files,
  no internal link to nowhere) and the site tests on fixture content. It uploads `dist/site/` and `dist/cv/` as
  artifacts. The phone check in `npm run verify` needs `private/contact.yaml`, so it runs only locally.
- `deploy` runs on pushes to `main` and publishes that artifact with `wrangler deploy`: the Worker
  `maffaciolli-site` on `maffaciolli.dev`, with `www.maffaciolli.dev` redirecting to it.
- `preview` runs on pull requests from this repository and uploads a preview version at
  `pr-<number>-maffaciolli-site.<subdomain>.workers.dev`, with the URL in the job summary. Before the first deploy
  creates the Worker there is nothing to preview against, and the summary says so.

It needs two repository secrets (Settings → Secrets and variables → Actions):

| Secret | Value |
|---|---|
| `CLOUDFLARE_API_TOKEN` | Account API token that can edit Workers on the account and Workers Routes on the `maffaciolli.dev` zone |
| `CLOUDFLARE_ACCOUNT_ID` | The Cloudflare account ID |

## Layout

| Path | What |
|---|---|
| `data/cv.yaml` | CV content, EN + PT |
| `src/data/cv-schema.ts` | Schema shared by the CV build and (soon) the site |
| `scripts/` | Loader, localization, PDF build and CV rules (`scripts/lib/cv-rules.ts`) |
| `cv/template.typ` | Typst template; fonts in `cv/fonts` (Inter, SIL OFL 1.1) |
| `docs/cv-standard.md` | The CV standard: what the build checks and what review checks |
| `tests/` | Vitest suite and fixtures |
| `worker/`, `wrangler.jsonc` | Cloudflare Worker (www redirect) and its static assets config |
