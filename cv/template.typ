// CV template. Data comes pre-localized from scripts/lib/localize.ts (RenderCv).
// Every value from the YAML is inserted as a string, never evaluated as markup.

#let cv = json(sys.inputs.data)
#let lang = sys.inputs.at("lang", default: "en")

#let ink = rgb("#111827")
#let muted = rgb("#6b7280")
#let rule = rgb("#d1d5db")

#set document(title: cv.basics.name + " — CV", author: cv.basics.name)
#set page(paper: "a4", margin: 1.6cm)
#set text(lang: lang, font: "Inter", size: 10pt, fill: ink, hyphenate: false)
#set par(justify: false, leading: 0.62em, spacing: 0.9em)
#set list(marker: [•], indent: 0.1em, body-indent: 0.55em, spacing: 0.5em)

#let section(title) = block(sticky: true, above: 1.5em, below: 0.75em)[
  #text(size: 11pt, weight: "semibold", title)
  #v(-0.45em)
  #line(length: 100%, stroke: 0.5pt + rule)
]

#let entry(left, right) = block(sticky: true, above: 1.05em, below: 0.55em, grid(
  columns: (1fr, auto),
  column-gutter: 1em,
  left,
  text(fill: muted, right),
))

#let bare-url(url) = url.replace(regex("^https?://(www\.)?"), "").trim("/", at: end)

// Header
#block(below: 1.2em)[
  #text(size: 22pt, weight: "bold", cv.basics.name)
  #v(-0.6em)
  #text(size: 12pt, cv.basics.title)
  #v(-0.4em)
  #text(fill: muted, cv.basics.stacks.join(" · "))
  #v(-0.2em)
  #let contact = (cv.basics.location, link("mailto:" + cv.basics.email, cv.basics.email))
  #if "phone" in cv.basics { contact.push(cv.basics.phone) }
  #for key in ("linkedin", "github", "site") {
    if key in cv.basics.links { contact.push(link(cv.basics.links.at(key), bare-url(cv.basics.links.at(key)))) }
  }
  // Each item is a box so a line never breaks inside a URL or e-mail.
  #text(size: 9pt, contact.map(box).join("  ·  "))
]

#section(cv.labels.summary)
#cv.basics.summary

#if cv.experience.len() > 0 {
  section(cv.labels.experience)
  for e in cv.experience {
    entry([#strong(e.company) — #e.role], e.period)
    if e.bullets.len() > 0 { list(..e.bullets.map(b => b.text)) }
  }
}

#if cv.skills.len() > 0 {
  section(cv.labels.skills)
  for s in cv.skills {
    par[#strong(s.group + ":") #s.items.join(", ")]
  }
}

#if cv.education.len() > 0 {
  section(cv.labels.education)
  for e in cv.education {
    entry([#strong(e.institution) — #e.degree], e.period)
  }
}

#if cv.languages.len() > 0 {
  section(cv.labels.languages)
  cv.languages.map(l => l.name + " (" + l.level + ")").join("  ·  ")
}
