---
version: 1
slug: "src-pages-index-astro"
primary_target: "src/pages/index.astro"
related_targets: ["src/pages/pt/index.astro"]
---

# Home page (EN `/`, PT `/pt/`)

## Scope and mode

Home of maffaciolli.dev, English at `/` and Portuguese at `/pt/` with identical structure. Mode: Persuade. The visitor decides whether to reach out.

## Audience, job, action

- Recruiters (BR and international remote) arriving from LinkedIn, often on a phone: understand who this is in seconds, then download the CV or send an e-mail.
- Tech leads: follow a result into its case study at `/work/<slug>`.
- Primary action: Download CV (PDF, public version without phone). Secondary: e-mail, LinkedIn, GitHub, CV in the other language.

## Proof and content

Everything comes from `data/cv.yaml` and the case study files: the three measured results (invoice screen ~1 min → 200 ms, SPED ECD ~1 h → ~8 min, security audit with four vulnerability classes fixed), the TEF move to the front-end, experience and skills. No invented numbers, logos or quotes.

## Constraints

NDA (generic internals, no code, no internal screens), light and dark themes following the system, bilingual parity, fast on mobile.

## Rejected so far

A plain minimal typographic page read as a template ("too simple"); themed worlds (Swiss poster, fiscal form, data portraits, deep dive) read as exaggerated. The register is familiar and restrained with one strong idea.

## Unresolved

Profile photo (later; layout must not depend on it).

## Direction contract

THESIS: The home page is a page from an engineer's notebook: one hand-drawn system diagram (screens → APIs → database, with Kafka) shows where each result happened, annotated with the real before/after numbers. It refuses the category default of a headline over a grid of project cards.

OWN-WORLD: Smooth near-white paper (#FBFAF7) with near-black ink (#1D1D1F) in light; graphite paper with chalk-white ink in dark. Pen blue (#3A5BD9) for annotations; highlighter yellow (#FFE66D) only under measured results. A clean sans (Figtree) for set text and one handwriting face only inside diagrams. Diagrams are double-pass pen strokes. No cards, no shadows, no gradients.

STORY: In seconds the visitor knows who he is, sees three results placed in a real system, and downloads the CV or writes an e-mail; a tech lead follows an annotation into a case page drawn in the same hand.

FIRST VIEWPORT: Name (56px) top-left; intro sentence (26px) with the highlighted phrase; actions row under it (Download CV primary, other-language CV, e-mail, LinkedIn, GitHub); stacks as a small handwritten note top-right; the lower half is a full-width diagram whose three highlighted annotations each link to their case, plus the TEF arrow. On phones the diagram turns vertical.

FORM: grounded direction "Engineering notebook", position 2 of 3 in the safer hand of re-roll round 1, chosen by the user (assigned index suspended). seed:0519ad876b480341. Signature interaction: the diagram draws itself once on load in system order, then the annotations land; hovering or focusing an annotation lifts its box and highlights the path to it. Motion grammar: pen-stroke reveal only; static under reduced motion.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
