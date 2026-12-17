---
name: vaga
description: Job applications. Use for a new job posting (a link or the pasted ad) to triage it, record it in the SiYuan kanban and build a tailored CV, and for a status change on a job already recorded (applied, interview, rejected, on hold).
argument-hint: <posting link or text> | <company> <status>
---

# /vaga

The owner's job-application organizer. Talk to the owner in Portuguese, in short plain sentences; everything written
to SiYuan is in Portuguese too.

## Where things live

- **SiYuan, notebook Carreira**, through the `ai-to-siyuan` MCP tools. SiYuan must be open; if the tools fail, ask
  the owner to run `/mcp`.
  - `/Vagas`: one page per job, titled `<Empresa> — <Cargo>`. `/Vagas/DistantJob — Senior .NET Integration Engineer`
    is the model page.
  - The **Candidaturas** database on `/Vagas` (`database.search`, then `database.keys` for field IDs and options): one
    row per job, bound to its page. Status runs Salva → Aplicada → RH → Técnica → Final → Proposta, with Pausada,
    Recusada, Sem resposta and Desisti on the side.
  - `/Experiências/<empresa>` and `/Histórias STAR`: the bank of confirmed facts and interview stories.
- **`private/vagas/<yyyy-mm>-<empresa>-<cargo>/`** (git-ignored): the job's `cv.yaml`, its PDF and any cover letter.
  Job data stays in `private/` and SiYuan, never in a tracked file: the repository is public.

## Authorization

Running `/vaga`, or asking to record or update a job, authorizes the writes below: create the job's page and row,
fill and append to that page, update that row, and append confirmed facts as `docs/siyuan-sync.md` says. Anything
else in SiYuan (the owner's own notes, another job's page, any deletion) waits for the owner's yes.

## New job

1. **Read the posting.** Fetch the link; when it needs a login (LinkedIn) or fails, ask for the text. Look the company
   up in Candidaturas: if it has a row, show it and ask whether this is the same job. Done when you hold the full
   text (role, requirements, work model, location and hours, salary, language) and where the job came from (`Fonte`).
2. **Triage.** Read `data/cv.yaml` and the facts bank, then send a short verdict: each requirement that matches, with
   the fact behind it; what is missing; alerts (on-site or hybrid away from the owner's location, salary, hours and
   time zone, language, seniority); and whether it is worth applying. Stop there. Done when the owner says go on. When
   they say no, write nothing and end.
3. **Record it.** Create the page under `/Vagas` with the sections listed below, the CV parts still empty, then add its
   row bound to the page: Status Salva, Empresa, Cargo, Link, Fonte, Data (today), Ênfase, Faixa salarial, Moeda,
   Modelo, and Próximo passo "Revisar o CV". Done when `database.render` shows the row under Salva.
4. **Fill the gaps.** For each requirement that matters and has no confirmed fact, ask the owner with AskUserQuestion,
   several gaps per call, with plain options ("usei em produção", "só estudei", "nunca usei"). Append each confirmed
   fact to `/Experiências/<empresa>` as `docs/siyuan-sync.md` says, so later jobs reuse it. Done when every gap is
   answered or dropped.
5. **Tailor the CV.** Read `docs/cv-standard.md` first. Copy `data/cv.yaml` into the job folder, head it with a
   comment naming the job, its link and the facts confirmed in step 4, and tailor it in the posting's language. Build
   with `npm run cv -- --cv <folder>/cv.yaml --out <folder> --lang <en|pt>` until it builds clean on 1 page. Done when
   it builds and every claim traces to `data/cv.yaml` or a fact the owner confirmed.
6. **Review.** Give the owner the PDF path and a short list of what changed from the base CV: title, summary, bullets
   moved, cut or reworded, skills reordered. Revise until they approve. Done on their explicit approval.
7. **Finish the page.** Copy the PDF to `<basics.name, words joined by hyphens>-CV.pdf` in the folder, upload it to
   the page (`asset.upload`), set the row's `CV enviado` to it and Próximo passo to "Aplicar", and fill the CV parts
   of the page. Done when every section below is filled and the row shows the PDF.

A cover letter is written only when the owner asks: about 150 words, in the posting's language, saved as
`cover-letter.txt` in the folder and quoted under "O que enviei".

### Job page sections

In this order, like the model page:

- An opening paragraph (what the company does, how the job arrived), then a list: link, contact, work model with
  hours and benefits, salary (the posted range, or "não informada").
- `## Avaliação`: the triage from step 2.
- `## O que enviei`: the PDF link, its source folder in the repository and any cover letter.
- `## Números que posso ter que defender`: every number in the CV, with what backs it and how to explain it.
- `## Comparando com o anúncio`: "Batem" and "Não aparecem no meu CV".
- `## Perguntas prováveis`: 5 to 8 questions the posting invites, each with the fact or story to answer with, linked
  to its `/Histórias STAR` page when one exists.
- `## Próximos passos`: dated lines, newest last.
- `## Descrição da vaga (copiada em DD/MM/AAAA)`: the full posting.

## Status change

For `/vaga <empresa> <status>`, or the owner saying something happened (applied, got an interview, a rejection, the
job went on hold):

1. Find the row by Empresa; when several match, ask which.
2. Update Status and Próximo passo, and Follow-up: 7 days from today for Aplicada and the stages after it, or the date
   the owner gives (an interview date); 30 days for Pausada; cleared for Recusada, Sem resposta and Desisti. Aplicada
   also sets Data to the application date.
3. Append a dated line to the page's `## Próximos passos` saying what happened.

Done when `database.render` shows the row in its new column and the page carries the line.
