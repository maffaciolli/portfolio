---
title: "Redesigning the architecture of an ERP"
summary: "I redesigned the architecture of the whole system: the ERP and its subsystems moved from the .NET Framework to .NET 10 APIs, with a Nuxt frontend and Kafka events. The legacy system kept running throughout the migration."
kind: full
order: 1
period: "2024–2026"
stack: [.NET 10, FastEndpoints, .NET Aspire, Kafka, Nuxt, Vue, SQL Server]
experience: conecta
bullets: [conecta-architecture, conecta-legacy, conecta-apis, conecta-frontend, conecta-invoice-perf]
diagram: erp-modernization
---

## Context

At Conecta, the ERP, its subsystems and the unified login ran on different versions of the .NET Framework: 4.8, 4.5 and 4.0. The frontend used jQuery and Vue 2. The systems exchanged data in two ways: by writing to the same SQL Server database and by calling each other directly.

The code was also hard to work with. Clean Architecture had been misapplied, with poorly divided layers and code split horizontally by layer. A single folder held the interfaces for every module. Maintenance was expensive, and updates often introduced bugs.

## What I did

As the team's technical reference, I redesigned the architecture of the whole system:

- **Frontend.** I rebuilt the frontend in Nuxt and Vue with shadcn-vue and Tailwind CSS.
- **APIs.** The new backend became three .NET 10 REST APIs built with FastEndpoints: ERP, Reports and Hangfire, which runs the scheduled jobs. What the subsystems did moved to Reports and Hangfire. I split the APIs to spread the load across servers. Login stayed the existing unified login, shared by the new system and the legacy one.
- **Communication.** The frontend calls the login and the ERP API. The ERP publishes report requests to Apache Kafka using the outbox pattern, and the Reports API processes them, reading the data from SQL Server. Hangfire's cron jobs call the ERP and also publish to Kafka.
- **Environment.** .NET Aspire and Docker orchestrate the three APIs and Kafka, in development and in deployment.
- **Code organization.** I combined Clean Architecture with Vertical Slice Architecture to keep each feature's code together. I ruled out Clean Architecture alone because, the way we applied it, the code would have stayed scattered across layers. With domain-driven design (DDD), the code and tests use the business's own terms, and the tests describe the expected behavior.

Our team of 10 developers adopted the architecture. The legacy system stayed in production throughout the migration. While we moved the screens over gradually, the new and old systems shared the same SQL Server database and the same login.

## Result

With the new architecture, we had far fewer bugs and could build new screens faster. Day-to-day development also got much better.

One gain I did measure was on the inbound invoice screen. Before the change, the backend sent every line item at once, and the screen rendered the entire list. With server-side pagination, an invoice opened with its first page of items, and the rest loaded as the user moved through the list. I opened the same invoice, which had over 1,000 items, in production before and after the change. The time until the screen was ready to use dropped from about a minute to 200 ms.
