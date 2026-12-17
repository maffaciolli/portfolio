---
name: maffaciolli.dev
description: An engineer's notebook page. Ink on smooth paper, one hand-drawn system diagram, a blue pen for annotations and a highlighter only under measured results.
colors:
  paper: "#fbfaf7"
  ink: "#1d1d1f"
  muted: "#5f5f66"
  pen: "#3a5bd9"
  mark: "#ffe66d"
  on-mark: "#1d1d1f"
  rule: "color-mix(in srgb, #1d1d1f 14%, transparent)"
  paper-dark: "#1e1f22"
  ink-dark: "#ecebe6"
  muted-dark: "#a3a29c"
  pen-dark: "#9db0ff"
  mark-dark: "#e9cf5c"
  rule-dark: "color-mix(in srgb, #ecebe6 14%, transparent)"
typography:
  display:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 1.6rem + 2.4vw, 3.5rem)"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "clamp(2rem, 1.4rem + 2.2vw, 3rem)"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.03em"
  lead:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "clamp(1.25rem, 1.05rem + 0.75vw, 1.625rem)"
    fontWeight: 400
    lineHeight: 1.45
  title:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.015em"
  title-sm:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    fontFeature: "tnum"
  caption:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
  hand-note:
    fontFamily: "Kalam, cursive"
    fontSize: "1.5rem"
    fontWeight: 400
    lineHeight: 1.3
  hand-label:
    fontFamily: "Kalam, cursive"
    fontWeight: 700
  hand-display:
    fontFamily: "Kalam, cursive"
    fontSize: "clamp(4.5rem, 3rem + 6vw, 8rem)"
    fontWeight: 400
    lineHeight: 1
rounded:
  focus: "3px"
  sm: "8px"
  md: "10px"
  pill: "999px"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "0.75rem"
  lg: "1.25rem"
  xl: "1.5rem"
  2xl: "1.75rem"
  3xl: "2.75rem"
  page-pad: "clamp(1.25rem, 6.67vw, 6rem)"
  section-block: "clamp(3rem, 6vw, 5rem)"
  section-gutter: "clamp(2rem, 5vw, 5rem)"
  page: "90rem"
  measure: "33em"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.md}"
    padding: "0.625rem 1.25rem"
    height: "2.75rem"
  button-primary-hover:
    backgroundColor: "{colors.pen}"
    textColor: "{colors.paper}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0.625rem 1.25rem"
    height: "2.75rem"
  button-ghost-hover:
    backgroundColor: "transparent"
    textColor: "{colors.pen}"
  nav-link:
    textColor: "{colors.muted}"
    typography: "{typography.label}"
  nav-link-hover:
    textColor: "{colors.ink}"
  lang-current:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
  theme-toggle:
    backgroundColor: "transparent"
    textColor: "{colors.muted}"
    rounded: "{rounded.pill}"
    size: "2.75rem"
  skip-link:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.sm}"
    padding: "0.5rem 0.875rem"
  highlight:
    backgroundColor: "{colors.mark}"
    textColor: "{colors.on-mark}"
    padding: "0 0.1em"
  hand-annotation:
    textColor: "{colors.pen}"
    typography: "{typography.hand-note}"
  section-heading:
    textColor: "{colors.ink}"
    typography: "{typography.title}"
  contact-email:
    textColor: "{colors.ink}"
---

# Design System: maffaciolli.dev

## Overview

**Creative North Star: "The Engineer's Notebook"**

The site is a page torn from a working engineer's notebook. Smooth near-white paper, near-black ink, set text in a clean humanist sans, and one hand-drawn system diagram in which the real before/after numbers are written in blue pen and run over with a yellow highlighter. The register is familiar and restrained with one strong idea: everything set is quiet and orderly, so the one thing drawn by hand carries the story. Dark mode is the same notebook on graphite paper with chalk-white ink; the theme follows the system until the visitor picks the other theme with the toggle (the choice is stored and applied before first paint), and picking the system's theme again clears the choice.

Density is calm and editorial. Sections read like notebook pages: a hairline rule across the page, the section heading in the left margin, the content beside it at a reading measure. There are no cards, no shadows and no decorative fills; structure comes from rules, the margin column, weight and the muted ink. Motion is a single authored moment: the pen draws the diagram once on load, in system order, and the annotations are written in after it. Everything else only changes state, quickly.

The build extends one point of the direction contract: the handwriting face is not confined to diagrams. It appears wherever something is "written in pen" (the stacks jotted in the hero corner, the stack line on a case page, the Before/After labels above case diagrams, the 404 numeral), always in pen blue. That extension is now the rule.

**Key Characteristics:**
- Two inks on paper (ink and muted), plus a blue pen and a yellow highlighter with strictly separate jobs.
- Figtree for every set word; Kalam only for what is written by hand.
- Hand-drawn strokes are generated (rough.js, seeded, double-pass boxes), never decorative clip-art.
- Margin-heading sections divided by hairline rules; no cards, no shadows.
- One entrance animation, the diagram drawing itself; fully static under reduced motion.
- Light and dark are equal citizens with their own tuned pen and highlighter values.

## Colors

A paper-and-ink palette: two neutrals do almost all the work, a blue pen annotates and a yellow highlighter marks proof.

### Primary
- **Ballpoint Blue** (pen; pen-dark on graphite): the annotator's voice. Handwritten notes and leader arrows in diagrams, the jotted stacks, Before/After labels, the 404 numeral, the hover state of buttons and of the contact address, the contact address underline, the focus ring and the text caret. It never fills a surface or sets body text.

### Secondary
- **Highlighter Yellow** (mark; mark-dark on graphite): the proof marker. It sits only under measured results: the highlighted phrase of the intro, the result line of each case, the highlighted diagram notes, and text selection. In light it is a band under the lower part of the line (the band starts at 55% of the line box); in dark it fills almost the whole line (band from 8%) and the text on it switches to dark ink (on-mark) for contrast.

### Neutral
- **Notebook Paper** (paper) / **Graphite Paper** (paper-dark): the page background, and the text color of filled buttons and the skip link.
- **Drafting Ink** (ink) / **Chalk Ink** (ink-dark): headings, body text, diagram boxes and system arrows, filled button background.
- **Pencil Grey** (muted / muted-dark): secondary text. Nav links, periods and roles, meta lines, captions, the location line, footer, theme toggle at rest.
- **Hairline Rule** (rule / rule-dark): ink at 14% over the paper. Section dividers, experience row separators, footer and pager top borders; dashed before the short-case list.
- **On-Mark Ink** (on-mark): dark ink used on the highlighter wherever the band sits behind the full glyph (diagram notes in both themes, every highlight in dark).

### Code
- **Syntax colors** (code-keyword #0000ff / #569cd6, code-type #1a7590 / #4ec9b0, code-function #74531f / #dcdcaa, code-string #a31515 / #d69d85, light / dark): Visual Studio's C# colors, darkened where needed to reach 4.5:1 on each paper. They live only inside code blocks; prose, links and drawings never use them, so the pen keeps its blue to itself.

### Named Rules
**The Highlighter Rule.** Yellow goes only under a measured result (or a text selection). If the phrase has no number or concrete outcome behind it, it does not get highlighted.

**The Pen Rule.** Blue is the hand that annotates and the cue that something responds. It marks handwriting, leader lines, hover, focus and the caret; it never becomes a background, a section color or body text.

**The Two Papers Rule.** Light and dark each carry their own pen and highlighter values (#3a5bd9 / #9db0ff, #ffe66d / #e9cf5c, band 55% / 8%). Never reuse a light value on graphite paper.

## Typography

**Body Font:** Figtree (with system-ui, sans-serif), weights 400, 500, 600, 700, exposed as `--font-text`.
**Hand Font:** Kalam (with cursive), weights 400 and 700, exposed as `--font-hand`.
**Code Font:** JetBrains Mono (with monospace), weight 400, exposed as `--font-mono`. Loaded only on pages that show code (`Base` prop `mono`), so the home page never pays for it.

**Character:** A friendly, open grotesque does all the setting with weight and tight tracking for hierarchy; a felt-pen handwriting face supplies the notebook's human layer. The pairing reads as typed notes with a pen in the margin.

### Hierarchy
- **Display** (700, clamp 2.25rem to 3.5rem, line-height 1.05, tracking -0.03em): the name on the home page, once.
- **Headline** (700, clamp 2rem to 3rem, line-height 1.08, tracking -0.03em): a case study's title.
- **Lead** (400, clamp 1.25rem to 1.625rem on the home intro, line-height 1.45, max about 33em; the case lead runs clamp 1.25rem to 1.375rem, also max 33em): the one-sentence introduction or case summary.
- **Title** (700, 1.5rem, line-height 1.1, tracking -0.015em): section headings in the margin and case-prose subheads; the 404 headings use the same size.
- **Title Small** (700, 1.375rem, tracking -0.01em): case titles in the Work list.
- **Body** (400, 1.0625rem, line-height 1.55, measure 33em, about 68 characters a line): prose, lists, skill items. Weight 600 marks result lines and link rows; 700 marks names in lists.
- **Label** (500 to 700, 0.9375rem): nav, meta lines, periods, footer, action row. Dates and periods use tabular figures.
- **Caption** (400, 0.875rem, muted): diagram captions on the home page. The work-in-progress note beside the header wordmark uses the same size at 500.
- **Hand Note** (Kalam 400, 1.5rem, line-height 1.3; 1.25rem on narrower screens and on case pages): things jotted in pen.
- **Hand Label** (Kalam 700): diagram node titles; node details and notes use Kalam 400. Diagram text sizes are viewBox units that scale with the drawing: wide title 30, detail and frame label 22, note 24 (out of a 1248- or 1120-wide viewBox); narrow title 22, detail and frame label 20, note 21 (out of a 360-wide viewBox). The narrow drawing is capped at 26rem wide, so its handwriting lands at about 15 to 17 px on a 320 px phone and stops growing at about 23 to 25 px from 480 px up, near the wide layout's 22 to 30 px on a desktop.
- **Code** (JetBrains Mono 400, 0.875rem in blocks and 0.85em inline, line-height 1.6): code on project pages. No box and no fill, a hairline on the left of a block. C# is colored like Visual Studio, from code-only tokens (`--code-keyword`, `--code-type`, `--code-function`, `--code-string`, each at least 4.5:1 on both papers); comments are muted and names, operators and punctuation stay ink. The Shiki theme `paper` in astro.config.mjs writes those custom properties, so the dark theme follows on its own. A long line scrolls inside its block.
- **Hand Display** (Kalam 400, clamp 4.5rem to 8rem, line-height 1): the 404 numeral, rotated -4deg.

### Named Rules
**The One Hand Rule.** Kalam is only for words written by the pen: diagram content, jotted stacks, Before/After labels, the 404 scribble. Never for nav, buttons, headings, body or data.

**The Set Text Rule.** Hierarchy comes from Figtree's weight and negative tracking at large sizes, not from extra families, uppercase labels or color.

## Layout

A single centered page up to 90rem wide with fluid side padding (clamp 1.25rem to 6rem). Headings balance their lines; paragraphs, list items, definitions and figure captions use pretty wrapping, so none ends on a lone word.

Content sections use the notebook-page grid: a margin column (minmax 9rem to 15rem) holding the heading, and a content column capped at the 33em measure (em, not ch: Figtree's "0" is wide, so 68ch ran to about 90 real characters), separated by a fluid gutter (clamp 2rem to 5rem) with vertical padding of clamp 3rem to 5rem and a hairline rule on top. Inside sections, label/value rows (experience, skills) use a fixed 11.5rem first column with a 1.5rem gap, and the measure applies to the text column beside it.

The home hero stacks the name, the lead, the actions row and the full-width diagram; the jotted stacks note hangs in the top-right corner, rotated -3deg. Case pages set Context, What I did and Result on the notebook-page grid, closer together than the home's (2.75rem apart, 1.75rem from the rule to the heading), and give the header a wider box (44em) for the title while the lead caps itself at 33em. At 1200px and up each drawing takes the content column with its Before/After label in the margin; below that it runs the full width, up to 60rem, under its label, so the handwriting keeps its size. Project pages (`/projects/<id>`) use the same head and sections, with "Personal project · status" as the meta line, a link to the repository named after the project under the stack and again at the end, one captioned drawing before "Current state", and no pager.

Spacing steps in use: 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75 and 2.75rem, plus the fluid section and gutter values. Interactive targets are at least 2.75rem tall.

Responsive behavior:
- Below 1200px, case and project drawings leave the content column and run the full width (a case's Before/After label moves above its drawing).
- At 1180px and below, the stacks note drops into the flow above the name, left-aligned and rotated -1.5deg.
- At 720px and below, sections collapse to one column, the header's section links hide (language switch and theme toggle stay), and every diagram swaps to its vertical narrow layout, at most 26rem wide and left-aligned with the text (on case pages, under its Before/After label).
- At 560px and below, the header's padding drops to 1rem and the hero tightens (no top padding, 0.5rem between the stacks, the name and the intro, the actions 1rem under the intro, the drawing 0.5rem under the links) so at least half of the vertical diagram shows in the first viewport at 390×844; label/value rows stack, and the case pager stacks.
- When the header runs out of room (a phone, or large text) the work-in-progress note drops under the wordmark, and under very large text the nav wraps onto its own line instead of pushing the page sideways.

**The Margin Heading Rule.** A section's heading lives in the left margin, beside its content, under a hairline rule. Don't center section headings or put them above full-width content on wide screens.

## Elevation & Depth

The system is flat paper. There are no shadows anywhere; depth is conveyed by ink weight, the muted ink and hairline rules. The only "lift" is drawn by the pen: when an annotation in a diagram is hovered or focused, a pen-blue copy of its target box's outline (stroke 3) fades in and offsets up-left by 5px, and its leader line thickens to 3, like a box retraced harder.

**The Flat Paper Rule.** No box-shadows, no blurred glows, no layered panels. If something must respond, it is redrawn in pen, recolored or underlined.

## Shapes

Two form languages that never mix. Set UI is clean geometry with gentle corners: buttons at 10px, the skip link at 8px, the focus ring at 3px, the theme toggle a full circle. Everything hand-drawn is generated pen work: rough.js rectangles drawn in two passes (a firm 2.2 stroke and a lighter 1.2 pass at 40% opacity), slightly bowed edges and leader lines with open two-stroke arrowheads, round caps and joins, and the same seed giving the same drawing on every build. Underlines are thin (1px at 40% of the text color, offset 0.22em), thickening to 2px in pen on the contact address.

**The Pen Line Rule.** Hand-drawn shapes are generated strokes from the diagram renderer, never hand-placed SVG decoration, borders made to look sketchy, or rounded boxes.

## Components

### Buttons
Ink on paper, compact and confident.
- **Shape:** gently rounded (10px), 1.5px border, minimum height 2.75rem, padding 0.625rem 1.25rem, weight 600.
- **Primary:** ink fill with paper text. Used once per view for the main action (Download CV).
- **Ghost:** transparent with an ink border and ink text, beside the primary (the CV in the other language).
- **Hover / Focus:** the primary turns pen blue (fill and border); the ghost keeps its transparent fill and turns its border and text pen blue. Transitions 0.15s ease-out. Active nudges down 1px. Focus is the global 2px pen outline at a 3px offset.

### Links
- Inherit the text color with a thin underline at 40% opacity; hover brings the underline to full color. Case titles soften the resting underline to 30%. Section nav links and the language switch drop the underline until hover.

### Highlight
- A highlighter stroke, not a chip: hard-stop band of mark behind the text with 0.1em inline padding, cloned across line breaks. Lower band in light, near-full in dark with on-mark text. Inside diagrams the band is an SVG flood sized to each rendered line.
- A before → after timing inside a highlighted result never breaks across lines (`~1 h → ~8 min` stays whole on a phone); the label before it wraps freely.

### Navigation
- Header: the domain wordmark at weight 700 on the left, with a quiet work-in-progress note beside it: muted ink at 0.875rem/500, no pill, fill, border or dot. Section links in muted ink at 0.9375rem/500, 1.75rem apart, turning ink and underlined on hover; then the EN / PT switch (current language ink and 700, the other muted) and the theme toggle.
- Language switch: each code's hit area reaches past its letters by 0.4375rem above and below and 0.5rem to each side (about 37 × 45 px), stopping short of the other code's. It is an invisible pseudo-element, so neither the look nor the focus ring changes.
- Theme toggle: a 2.75rem circular hit area with a 20px half-filled circle icon in muted ink, turning ink on hover; the icon rotates 180deg when dark is on (0.3s, out-expo). It follows the system, including a system change while the page is open, until the visitor picks the other theme; that choice is stored and pins the theme. Picking the theme the system already uses clears the stored choice and hands control back to the system. Its pressed state means dark.
- Mobile (720px and below): section links hide; wordmark, language switch and toggle remain.
- Case pager: previous and next titles in two columns under a rule, direction label in muted, title underlined on hover.

### Lists and rows
- Experience: ruled rows (hairline under each), period in muted tabular figures, company in 700 and role in muted.
- Skills: definition rows, group in 700, items joined with middle dots.
- Work: full cases as an ordered list 2.75rem apart (title, muted meta, summary, highlighted result); short cases below a dashed rule as title-plus-meta lines.
- Projects: set like the full cases (title, muted stack line, summary). The title opens the project page when there is one, the repository otherwise.

### Contact address
- The e-mail set large (700, clamp 1.5rem to 3rem, tracking -0.025em) with a 2px pen-blue underline; the text turns pen blue on hover.

### Hand Annotation
- Kalam in pen blue, jotted at a slight angle (-3deg in the hero corner, -1.5deg when it drops into the flow, -4deg for the 404 numeral). It annotates; it never labels controls.

### System Diagram (signature)
- Data-driven (YAML) diagram rendered at build time into SVG paths: ink double-pass boxes with Kalam titles and details, ink system arrows, pen-blue notes with leader arrows pointing at the box where the result happened. A note about a move (the TEF payments moving to the front-end) is drawn as the move itself: a pen-blue arrow from one box back to the other along its own lane, with the text beside it, and on a phone, where the text cannot sit next to the arrow, a short pen line ties the end of the text to it. The highlighter is painted under all of a note's lines before its text, so no line's band covers the descenders above. Highlighted notes carry the result; notes for published cases link to the case page. Each diagram ships a wide and a narrow (vertical) layout.
- **Draw-on motion:** strokes reveal with a dash offset over 0.8s (arrowheads 0.4s) on the out-expo curve, in system order: boxes staggered 120ms (second pass +200ms, titles written in +350ms), then edges from 700ms, then notes from 1200ms staggered 150ms, note text written in by a left-to-right clip over 0.7s. Plays once.
- **Hover / Focus on a linked note:** the target box retraces in pen and lifts 5px up-left, the leader thickens (0.2s, out-expo). No JavaScript.
- **Reduced motion:** every animation and transition in the diagram is off; the drawing is simply there.
- On case pages, a diagram with Before/After states is drawn once per state, each labeled from above in Kalam pen blue.
- **Accessible name:** each layout's svg is a group named by the figure's caption through aria-labelledby, so the caption names the drawing once and the linked annotations inside stay reachable by keyboard and screen reader. It is not role="img", which would hide those links.

## Do's and Don'ts

### Do:
- **Do** keep the page to paper, ink and muted ink; reserve pen blue (#3a5bd9 / #9db0ff) for annotations and interactive response.
- **Do** put highlighter yellow (#ffe66d / #e9cf5c) only under measured results, as a hard-stop band, never as a block fill.
- **Do** set every word in Figtree and let weight (400 to 700) and negative tracking (down to -0.03em) carry hierarchy.
- **Do** write in Kalam, in pen blue, only what reads as handwritten annotation.
- **Do** lay sections out as margin heading plus content at the 33em measure, divided by a 14% ink hairline.
- **Do** draw any new diagram through the diagram renderer (seeded, double-pass boxes, wide and narrow layouts) so it matches the existing hand.
- **Do** keep interactive targets at least 2.75rem and use the 2px pen focus outline at a 3px offset.
- **Do** make motion state-only (0.15s ease-out) outside the diagram's draw-on, and remove it under reduced motion.

### Don't:
- **Don't** use cards, tiles or boxed panels for content; list items under rules are the container.
- **Don't** add box-shadows, glows or blurred elevation.
- **Don't** use gradients as decoration; the highlighter's hard-stop band is the only gradient in the system.
- **Don't** use Kalam for headings, nav, buttons or data, or set it in any color other than pen blue outside diagrams.
- **Don't** highlight claims without a number or concrete outcome behind them.
- **Don't** add a second entrance animation, scroll-triggered reveals or looping motion; the diagram drawing itself is the one authored moment.
- **Don't** hand-place sketchy SVG ornaments or round the corners of hand-drawn boxes.
