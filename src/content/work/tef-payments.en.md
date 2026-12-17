---
title: "One TypeScript library for card payments (TEF) across POS systems, with 80% fewer tickets"
summary: "At VendaBem, each point-of-sale system had its own card-payment (TEF) code, run by the backend in a loop of requests. I wrote a TypeScript library that talks to the AgenteCliSiTef on the cashier's machine and works in any front-end. TEF support tickets dropped 80%, and the two new POS systems and the self-service kiosk just import the library."
kind: full
order: 2
period: "2026"
stack: [TypeScript, Vitest, Angular 19, Django 4, jQuery, CliSiTef]
experience: vendabem
bullets: [vendabem-tef]
diagram: tef-payments
---

## Context

VendaBem had two point-of-sale (POS) systems. The cinema POS lived in the ERP monolith, in jQuery and jQuery Mobile. The store POS ran on Django 4 and Angular 19. Both took cards through TEF, Brazil's electronic funds transfer for card payments, with the CliSiTef library.

Each project had its own TEF code. A new system would have to build it all again, and a new system came: the redesign of both POS systems and the self-service kiosk.

On the old path, the front-end called the backend in a loop of requests until the transaction ended, and the backend talked to CliSiTef on the server. The PIN pad was set up over the network, and one machine could end up using another's PIN pad. Transactions got stuck, turned into support tickets and weighed on the server.

## What I did

- **One library for every system.** I wrote a TypeScript library that handles all communication with the AgenteCliSiTef. It is distributed internally in two forms: as an npm package, for the store POS, and as a typed IIFE, for the cinema POS, which runs on jQuery. A new system just imports the library and uses it.
- **The integration pattern.** Terminal communication left the backend for the front-end, as the CliSiTef integration intends. The browser calls the AgenteCliSiTef, a local service on the cashier's machine, which talks to the PIN pad over USB. The backend only records the sale's result.
- **Pending transactions.** I relied on the AgenteCliSiTef's own check for pending transactions. If the browser closes mid-sale, the transaction is reversed automatically. If it closes while the approval is being sent, the confirmation goes out later, in that check.
- **Tests.** I wrote unit tests for the library with Vitest, with the agent mocked.

## Result

- **Tickets.** TEF support tickets dropped 80%. I compared, in the ticketing tool, the whole period before with the period after the change. What remains is almost all configuration errors or failures outside the POS.
- **Reuse.** The redesign of both POS systems and the self-service kiosk already uses the library. None of them had to build TEF again.
- **Transactions.** Fewer stuck transactions and less load on the server. A browser closed mid-sale caused no pending-transaction errors.
