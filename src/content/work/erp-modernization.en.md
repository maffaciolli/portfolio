---
title: "Modernizing an ERP for retailers and cinemas"
summary: "I kept the ERP running while we reorganized the code by feature. I changed the invoice entry screen to load only the first page of items when it opened."
kind: full
order: 1
period: "2024–2026"
stack: [.NET 10, FastEndpoints, Nuxt, Vue, SQL Server]
experience: conecta
bullets: [conecta-architecture, conecta-legacy, conecta-apis, conecta-frontend, conecta-invoice-perf]
result: invoice
diagram: erp-modernization
---

## Context

At Conecta, the ERP and its supporting systems ran on several versions of the .NET Framework. Maintenance was expensive, and updates often introduced bugs.

One folder held the interfaces for every module. To understand a single feature, we had to piece it together from folders organized by technical layer.

## What I did

I defined the architecture for the migration. I considered sticking with Clean Architecture alone, but the way we applied it would have kept the code for each feature scattered across layers.

I combined Clean Architecture with **Vertical Slice Architecture** to keep the code for each feature together. I applied domain-driven design (DDD) by using the same business terms to model processes in code and describe expected behavior in tests.

Our team of 10 developers adopted the architecture. Throughout the migration, I kept the legacy system running, designed .NET APIs with FastEndpoints and rebuilt the front end in Nuxt and Vue.

When someone opened an inbound invoice, the backend sent every line item at once. They had to wait for the browser to render the entire list before they could start working.

I added **server-side pagination** to the API. The screen opened with the first page of items. Moving to the next page took another request, so the API only sent those items when the user needed them.

## Result

I opened the same invoice in production before and after the change. I compared the time from the initial request until the screen was ready to use.
