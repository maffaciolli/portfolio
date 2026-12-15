// CV template. Data comes pre-localized from scripts/lib/localize.ts (RenderCv).
// Every value from the YAML is inserted as a string, never evaluated as markup.
// Layout follows the r/EngineeringResumes wiki: one column, black text of 10.5pt or more, no justification,
// no grey, plain-text links, right-aligned dates. scripts/lib/cv-rules.ts checks the rest.

#let cv = json(sys.inputs.data)
#let lang = sys.inputs.at("lang", default: "en")

#let ink = black
#let rule = rgb("#9ca3af")

#set document(title: cv.basics.name + " — CV", author: cv.basics.name)
// 0.5 in on every side: above the wiki's 0.4 in minimum, with the most room for text.
#set page(paper: "a4", margin: 0.5in)
#set text(lang: lang, font: "Inter", size: 10.5pt, fill: ink, hyphenate: false)
// Line spacing: the wiki asks for at least 1.07. Lines inside a bullet sit 0.6em apart (1.10 in Word terms);
// the gap between bullets, and below a job title, is never smaller, so the eye groups lines by bullet.
#let line-gap = 0.6em
#let bullet-gap = 0.7em
#assert(bullet-gap >= line-gap, message: "bullets must sit at least as far apart as lines in a bullet")
#set par(justify: false, leading: line-gap, spacing: 0.8em)
#set list(marker: [•], indent: 0pt, body-indent: 0.5em, spacing: bullet-gap)
// Names with a slash (PL/SQL, CI/CD) never break at the slash, and hyphenated words (e-commerce,
// role-based) never break at the hyphen.
#show regex("[\p{L}\p{N}]+/[\p{L}\p{N}]+"): box
#show regex("[\p{L}\p{N}]+(-[\p{L}\p{N}]+)+"): box
// Two-word .NET names (.NET Aspire, .NET Core, .NET 10) stay on one line.
#show regex("\.NET (Aspire|Core|Framework|\d+)"): box

// Lines `body` takes at `width` with the current text settings.
#let count-lines(body, width) = {
  let one = measure(block(width: width, [X])).height
  let two = measure(block(width: width, [X \ X])).height
  let height = measure(block(width: width, body)).height
  int(calc.round((height - one) / (two - one))) + 1
}

// Shows `body` and records, for scripts/lib/cv-rules.ts (typst query "<cv-check>"), how many lines it
// takes and whether its last line holds only 1 to 4 words.
#let checked(kind, id, body, words: none) = layout(size => {
  let lines = count-lines(body, size.width)
  let short-tail = false
  if words != none and words.len() > 4 {
    short-tail = count-lines(words.slice(0, -4).join(" "), size.width) < lines
  }
  [#metadata((kind: kind, id: id, lines: lines, short-tail: short-tail)) <cv-check>]
  body
})

#let checked-text(kind, id, text) = checked(kind, id, text, words: text.split(" "))

// The page is always exactly 1 page, so the room left at the bottom is shared out as elastic space: 1 share
// before each section and half a share between jobs. Every CV fills the A4 page with even gaps.
#let section-gap = v(1fr)
#let entry-gap = v(0.5fr)

#let section(title) = {
  section-gap
  block(sticky: true, above: 1.15em, below: 0.6em)[
    #text(size: 11.5pt, weight: "bold", title)
    #v(-0.5em)
    #line(length: 100%, stroke: 0.6pt + rule)
  ]
}

#let entry(left, right) = block(sticky: true, above: 0.85em, below: line-gap, grid(
  columns: (1fr, auto),
  column-gutter: 1em,
  left,
  right,
))

#let bare-url(url) = url.replace(regex("^https?://(www\.)?"), "").trim("/", at: end)

// Header: name, title and the contact as plain text (no location, per the wiki).
#let url-item(key) = {
  let url = cv.basics.links.at(key, default: none)
  if url != none { (link(url, bare-url(url)),) } else { () }
}
// E-mail, phone and site first; LinkedIn and GitHub take a second line when everything does not fit in one,
// so no line ends up holding a single stray item.
#let contact-first = (link("mailto:" + cv.basics.email, cv.basics.email),) + (
  if "phone" in cv.basics { (cv.basics.phone,) } else { () }
) + url-item("site")
#let contact-second = url-item("linkedin") + url-item("github")
// Each item is a box so a line never breaks inside a URL or e-mail.
// Single spaces around the dot keep e-mail, site, LinkedIn and GitHub on 1 line at 10.5pt.
#let contact-line(items) = items.map(box).join(" · ")

#block(below: 0.9em)[
  #text(size: 20pt, weight: "bold", cv.basics.name)
  #v(-0.55em)
  #text(size: 11.5pt, cv.basics.title)
  #v(-0.2em)
  #layout(size => {
    let one = contact-line(contact-first + contact-second)
    if measure(one).width <= size.width { one } else {
      contact-line(contact-first)
      linebreak()
      contact-line(contact-second)
    }
  })
]

#section(cv.labels.summary)
#checked-text("summary", "summary", cv.basics.summary)

#if cv.experience.len() > 0 {
  section(cv.labels.experience)
  for (i, e) in cv.experience.enumerate() {
    if i > 0 { entry-gap }
    entry([#strong(e.company) — #e.role], e.period)
    if e.bullets.len() > 0 { list(..e.bullets.map(b => checked-text("bullet", b.id, b.text))) }
  }
}

#if cv.skills.len() > 0 {
  section(cv.labels.skills)
  for s in cv.skills {
    checked("skills", s.group, par[#strong(s.group + ":") #s.items.join(", ")])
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
  cv.languages.map(l => l.name + " (" + l.level + ")").join(", ")
}
