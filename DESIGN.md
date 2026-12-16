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
  code-keyword: "#0000ff"
  code-type: "#1a7590"
  code-function: "#74531f"
  code-string: "#a31515"
  code-keyword-dark: "#569cd6"
  code-type-dark: "#4ec9b0"
  code-function-dark: "#dcdcaa"
  code-string-dark: "#d69d85"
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
  code:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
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

<!-- impeccable:design-map -->
Name: maffaciolli.dev
Colors: primary: pen #3a5bd9; secondary: mark #ffe66d; neutral: paper #fbfaf7; primary: pen-dark #9db0ff; secondary: mark-dark #e9cf5c; neutral: ink #1d1d1f; neutral: muted #5f5f66 (+6 more in the sidecar); code-keyword, code-type, code-function, code-string (C# syntax, code blocks only)
Fonts: Figtree (display, headline, lead, title, title-sm, body, label, caption); Kalam (hand-note, hand-label, hand-display); JetBrains Mono (code)
Spacing: xs 0.25rem, sm 0.5rem, md 0.75rem, lg 1.25rem, xl 1.5rem, 2xl 1.75rem, 3xl 2.75rem, page-pad clamp(1.25rem, 6.67vw, 6rem), section-block clamp(3rem, 6vw, 5rem) (+3 more in the frontmatter)
Radius: focus 3px, sm 8px, md 10px, pill 999px
North Star: "The Engineer's Notebook"
Rules:
- The Highlighter Rule. Yellow goes only under a measured result (or a text selection).
- The Pen Rule. Blue is the hand that annotates and the cue that something responds.
- The Two Papers Rule. Light and dark each carry their own pen and highlighter values (#3a5bd9 / #9db0ff, #ffe66d / #e9cf5c, band 55% / 8%).
- The One Hand Rule. Kalam is only for words written by the pen: diagram content, jotted stacks, Before/After labels, the 404 scribble.
- The Set Text Rule. Hierarchy comes from Figtree's weight and negative tracking at large sizes, not from extra families, uppercase labels or color.
- The Margin Heading Rule. A section's heading lives in the left margin, beside its content, under a hairline rule.
- The Flat Paper Rule. No box-shadows, no blurred glows, no layered panels.
- The Pen Line Rule. Hand-drawn shapes are generated strokes from the diagram renderer, never hand-placed SVG decoration, borders made to look sketchy, or rounded boxes.
Don't:
- Don't use cards, tiles or boxed panels for content; list items under rules are the container.
- Don't add box-shadows, glows or blurred elevation.
- Don't use gradients as decoration; the highlighter's hard-stop band is the only gradient in the system.
- Don't use Kalam for headings, nav, buttons or data, or set it in any color other than pen blue outside diagrams.
- Don't highlight claims without a number or concrete outcome behind them.
- Don't add a second entrance animation, scroll-triggered reveals or looping motion; the diagram drawing itself is the one authored moment.
- Don't hand-place sketchy SVG ornaments or round the corners of hand-drawn boxes.
Full: .impeccable/design-full.md (read a section when you need its detail)
