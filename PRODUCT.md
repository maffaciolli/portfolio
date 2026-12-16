# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro with Vue islands, static output deployed to Cloudflare Workers (static assets) on the root domain `maffaciolli.dev`, `www` redirecting to the root. Build on every push to `main`, preview per PR. Decided by the owner during planning.

## Users

- **Recruiters** in Brazil and in international remote hiring, screening a senior fullstack engineer. They arrive from LinkedIn, a CV link or an e-mail signature, often on a phone, and decide in well under a minute whether to reach out.
- **Tech leads and hiring managers** who come back before or after a first call and read a case study end to end to judge depth: architecture decisions, trade-offs, how results were measured.

## Product Purpose

The personal site of Matheus Luis de Oliveira, Senior Fullstack Engineer (.NET · Python/Django · Angular · Vue). It exists to turn a visit into contact: an e-mail, a LinkedIn message or a CV download. Success is a recruiter understanding who this is and what he is good at within seconds, and a tech lead finding enough concrete evidence in the case studies to skip the "can he actually do it" doubt.

## Positioning

Eight years building ERP, point-of-sale and fiscal software for retail, cinema and enterprise clients in Brazil. The claim a neighbouring portfolio cannot copy: he modernizes legacy business systems without stopping the business, and he has the before/after numbers to show it (SPED ECD fiscal filing generation from ~1 h to ~8 min), plus a self-initiated security audit that closed SQL injection, IDOR, plaintext password and missing-authorization gaps.

## Operating Context

- Visitors compare this site against many other candidates in between LinkedIn tabs; attention is short and mobile is common.
- Most past work is under NDA: company names may appear, internal details stay generic, numbers appear as measured before/after values, percentages or orders of magnitude, and there is no source code and no screenshot of internal screens.
- Content is bilingual. English is the primary language at `/`; Portuguese lives at `/pt/`. No automatic redirect by browser language.

## Capabilities and Constraints

- Home: identity (name, title, stacks, short summary), case studies, experience and skills sourced from `data/cv.yaml`, contact (mailto, LinkedIn, GitHub), CV download in EN and PT (public version without phone).
- Projects (home section, from `projects` in `data/cv.yaml`, site only): personal projects, starting with ArchitectureGuard. A project with a page in `src/content/projects` gets `/projects/<id>`: context, what he built, current state, one code sample and one diagram, linking the repository.
- Case study pages at `/work/<slug>`: context, what he did (decisions and trade-offs), result and how it was measured. Three full case studies carry a generic before/after architecture diagram with no internal names; two short ones are text only.
- Case studies: ERP modernization (Conecta Softwares), SPED ECD 1 h → 8 min (CIGAM), security audit (VendaBem), card-payment (TEF) integration moved from backend to front-end (VendaBem), keeping modules stable through an acquisition (Prodaly → CIGAM).
- Cloudflare Web Analytics. No contact form, no blog in v1.
- Light and dark theme, following the system setting by default.
- Undecided: profile photo (planned later; the layout reserves room for it without depending on it).

## Brand Commitments

- Name: Matheus Luis de Oliveira. Domain and handle: `maffaciolli`.
- Fixed title everywhere: "Senior Fullstack Engineer" / "Desenvolvedor Fullstack Sênior", with the stacks `.NET · Python/Django · Angular · Vue`.
- Contact e-mail: `matheus@maffaciolli.dev`. Location line: Caxias do Sul, RS, Brazil · open to remote.
- Register (owner's stated preference, 2026-12-14): familiar and restrained with one strong idea that shows the work. A plain minimal page read as a template ("too simple"); themed, costume-like worlds read as exaggerated.

## Evidence on Hand

- `data/cv.yaml`: reviewed bilingual content for every role, achievement, skill group and education entry. It is the single source of truth for the site and the PDF CV.
- Real, user-provided metrics: ~1 h → ~8 min (SPED ECD generation), 10-developer teams, an ERP serving 10,000+ client companies (CIGAM, public source), four classes of vulnerability fixed.
- Absent and never to be fabricated: testimonials, client logos, screenshots, code samples, user counts or revenue figures beyond the above, awards, press.

## Product Principles

1. Proof over claims: every statement on the site traces back to a real number or a concrete action in `data/cv.yaml` or a case study.
2. NDA-safe specificity: specific about the problem, the decision and the result; generic about internals.
3. Skimmable first, deep on demand: the essentials land in seconds on a phone; the reasoning lives one click away.
4. One source of truth: site and CV are generated from the same data and never diverge.
5. Bilingual parity: English first, Portuguese complete, neither a machine-translated afterthought.
