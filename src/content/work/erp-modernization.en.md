---
title: "Redesigning the architecture of an ERP"
summary: "I redesigned the architecture of the whole system: the ERP and its subsystems moved from the .NET Framework to .NET 10 APIs, with a Nuxt frontend, Kafka events and automated tests, which hadn't existed before. The legacy system kept running throughout the migration."
kind: full
order: 1
period: "2024–2026"
stack: [.NET 10, FastEndpoints, .NET Aspire, Kafka, Nuxt, Vue, SQL Server, xUnit, Testcontainers, Vitest, Playwright, Azure DevOps]
experience: conecta
bullets: [conecta-architecture, conecta-legacy, conecta-apis, conecta-frontend, conecta-invoice-perf]
diagram: erp-modernization
---

## Context

At Conecta, the ERP, its subsystems and the unified login ran on different versions of the .NET Framework: 4.8, 4.5 and 4.0. The frontend used jQuery and Vue 2. Vue 2 and .NET Framework 4.5 no longer received updates, and the systems depended on Windows Server and IIS. They exchanged data in two ways: by writing to the same SQL Server database and by calling each other directly.

The code was also hard to work with. Clean Architecture had been misapplied, with poorly divided layers and code split horizontally by layer. A single folder held the interfaces for every module. There were no automated tests, and deploying meant copying files to the server. Maintenance was expensive, and updates often introduced bugs.

An extreme example of what these practices cost was the inbound invoice screen. The backend sent every line item at once, and the screen rendered the entire list. An invoice with over 1,000 items took about a minute to open.

## What I did

As the team's technical reference, I redesigned the architecture of the whole system:

- **Frontend.** I rebuilt the frontend in Nuxt and Vue with shadcn-vue and Tailwind CSS.
- **APIs.** The new backend became three .NET 10 REST APIs built with FastEndpoints: ERP, Reports and Hangfire, which runs the scheduled jobs. What the subsystems did moved to Reports and Hangfire. I split the APIs to spread the load across servers. Login stayed the existing unified login, shared by the new system and the legacy one.
- **Communication.** The frontend calls the login and the ERP API. The ERP publishes report requests to Apache Kafka using the outbox pattern, and the Reports API processes them, reading the data from SQL Server. Hangfire's cron jobs call the ERP and also publish to Kafka.
- **Environment.** .NET Aspire and Docker orchestrate the three APIs and Kafka, in development and in deployment.
- **Code organization.** I combined Clean Architecture with Vertical Slice Architecture to keep each feature's code together. I ruled out Clean Architecture alone because, the way we applied it, the code would have stayed scattered across layers. With domain-driven design (DDD), the code and tests use the business's own terms, and the tests describe the expected behavior.
- **Tests.** There were none before. I set up the foundation: unit tests with xUnit, integration tests with Testcontainers, e2e tests with Playwright and frontend tests with Vitest. The team started writing tests for every new feature. They run on every pull request in Azure DevOps and block the merge when they fail.

Our team of 10 developers adopted the architecture. The legacy system stayed in production throughout the migration. While we moved the screens over gradually, the new and old systems shared the same SQL Server database and the same login.

## Result

- **Quality.** Support tickets went down, and so did fixes after each update. Bugs started showing up in the tests, before they reached production.
- **Delivery.** New screens shipped faster: each feature's code lives in one folder, the components come ready-made, and there is less rework. With Aspire, a developer joining the team starts the three APIs and Kafka with one command and finds their way around each feature's code.
- **Operations.** Heavy reports no longer slow the ERP down, and no report request gets lost: with the outbox, a request is saved even if Kafka goes down and goes out once Kafka is back. A scheduled job that fails shows up in the Hangfire dashboard and retries on its own. With the load split across the APIs, the ERP handles more use. Deploying stopped being a manual file copy: Azure DevOps builds the Docker images, and a release goes out after an approval. The new APIs and frontend run on versions that still get updates, and the APIs don't depend on Windows Server or IIS. No customer was left without the system during the migration.
- **Performance.** Moving to .NET 10 also made the APIs faster. On the invoice screen from the Context, I added server-side pagination: an invoice opens with its first page of items, and the rest load as the user moves through the list. I opened the same invoice, with over 1,000 items, in production before and after the change. The time until the screen was ready to use dropped from about a minute to 200 ms.
