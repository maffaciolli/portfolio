# SiYuan sync

The owner keeps career notes in the SiYuan notebook **Carreira**, in Portuguese. This repository is the source of
truth; the notebook mirrors it, plus the facts and the reasons behind them that only live in conversation. Write to
it with the SiYuan MCP tools (`ai-to-siyuan` plugin).

## What goes where

| Change | Notebook page |
| --- | --- |
| Experience bullets in `data/cv.yaml` | `/Experiências/<empresa>`, section "Do CV atual": replace it with the current PT bullets and date the heading |
| A fact or number the owner confirms (scale, result, stack, correction) | `/Experiências/<empresa>`, section "Fatos confirmados (<date>)" |
| A case study in `src/content/work` | `/Experiências/<empresa>`: the facts the case states, and a link to it on the site |
| A result behind an interview story | `/Histórias STAR/<story>`: Situação, Tarefa, Ação, Resultado, and a dated note on what changed |
| `projects` in `data/cv.yaml`, a project page or its repository | `/Projetos`; a story worth telling in an interview also gets a page under `/Histórias STAR` |
| Summary, bullets or projects in `data/cv.yaml` | `/Perfis/LinkedIn`: regenerate the EN and PT drafts from the YAML |
| `docs/cv-standard.md` | `/Padrão de CV` |
| A number or claim the owner withdraws | Every page above that cites it: mark it withdrawn, with the date and the reason |

`/Vagas/<vaga>` pages are records of what was sent for one job: they keep the text that went out.

## Gotchas

- `block.update` replaces one block. Given several paragraphs, it keeps the first and drops the rest: put the extra
  blocks in with `block.insert` after it.
- Read a page with `block.get_kramdown` before you edit it, and keep the owner's own notes (interview answers,
  "Completar" prompts). Correct a wrong fact in place with strikethrough and the date, rather than deleting it.

## Done when

A query over the notebook for the changed fact (`sql.query` with `content LIKE`) finds the new version on every page
that should cite it, and the old version only where it is marked withdrawn or corrected.
