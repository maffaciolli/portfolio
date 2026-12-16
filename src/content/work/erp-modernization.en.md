---
title: "Redesigning the architecture of an ERP"
summary: "I redesigned the architecture of the whole system: the ERP and its subsystems moved from the .NET Framework to .NET 10 APIs, with a Nuxt frontend, Kafka events and automated tests, which hadn't existed before. The legacy system kept running throughout the migration."
kind: full
order: 1
period: "2024–2026"
stack: [.NET 10, FastEndpoints, .NET Aspire, Kafka, Nuxt, Vue, SQL Server, Azure Container Apps, Azure SQL, Azure Functions, Azure Blob Storage, Serilog, OpenTelemetry, Application Insights, xUnit, Testcontainers, Vitest, Playwright, Azure DevOps]
experience: conecta
bullets: [conecta-architecture, conecta-apis, conecta-tests, conecta-frontend]
diagram: erp-modernization
---

## Context

At Conecta, the ERP, its subsystems and the unified login ran on different versions of the .NET Framework: 4.8, 4.5 and 4.0. The frontend used jQuery and Vue 2. Vue 2 and .NET Framework 4.5 no longer received updates, and the systems depended on Windows Server and IIS. They exchanged data in two ways: by writing to the same SQL Server database and by calling each other directly.

The code was also hard to work with. Clean Architecture had been misapplied, with poorly divided layers and code split horizontally by layer. A single folder held the interfaces for every module. There were no automated tests, and every deploy was done by hand: files copied to a server configured by hand, with no Docker. Maintenance was expensive, and updates often introduced bugs.

## What I did

As the team's technical reference, I redesigned the architecture of the whole system:

- **Frontend.** I rebuilt the frontend in Nuxt and Vue with shadcn-vue and Tailwind CSS.
- **APIs.** The new backend became three .NET 10 REST APIs built with FastEndpoints: ERP, Reports and Hangfire, which runs the scheduled jobs. What the subsystems did moved to Reports and Hangfire. I split the APIs to spread the load across servers. Login stayed the existing unified login, shared by the new system and the legacy one.
- **Communication.** The frontend calls the login and the ERP API. The ERP publishes report requests to Apache Kafka using the outbox pattern, and the Reports API processes them, reading the data from SQL Server. Hangfire's cron jobs call the ERP and also publish to Kafka. The consumers are idempotent and retry on failure, so no message is lost or applied twice.
- **Environment.** .NET Aspire and Docker orchestrate the frontend, the three APIs and Kafka, in development and in deployment. In production, the APIs run on Azure Container Apps and use Azure SQL. The ERP sends e-mails through Azure Functions, and the ERP and Reports APIs keep files in Azure Blob Storage.
- **Observability.** The APIs write structured logs with Serilog and traces with OpenTelemetry, which show up in Application Insights, and an audit trail records the changes to the data.
- **Code organization.** I combined Clean Architecture with Vertical Slice Architecture to keep each feature's code together. I ruled out Clean Architecture alone because, the way we applied it, the code would have stayed scattered across layers. With domain-driven design (DDD), the code and tests use the business's own terms, and the tests describe the expected behavior.
- **Tests.** There were none before. I set up the foundation: unit tests with xUnit, integration tests with Testcontainers, e2e tests with Playwright and frontend tests with Vitest. The team started writing tests for every new feature. They run on every pull request in Azure DevOps and block the merge when they fail.

Our team of 10 developers adopted the architecture. The legacy system stayed in production throughout the migration. While we moved the screens over gradually, the new and old systems shared the same SQL Server database and the same login.

## Result

- **Quality.** Support tickets went down, and so did fixes after each update. Bugs started showing up in the tests, before they reached production.
- **Delivery.** New screens shipped 70% faster: each feature's code lives in one folder, the components come ready-made, and there is less rework. With Aspire, a developer joining the team starts the frontend, the three APIs and Kafka with one command and finds their way around each feature's code.
- **Operations.** Heavy reports no longer slow the ERP down, and no report request gets lost or runs twice: with the outbox, a request is saved even if Kafka goes down and goes out once Kafka is back, and the idempotent consumers ignore repeats. A scheduled job that fails shows up in the Hangfire dashboard and retries on its own. With the load split across the APIs, the ERP handles more use. Deploying stopped being a manual file copy: Azure DevOps builds the Docker images, and a release goes out after an approval. The new APIs and frontend run on versions that still get updates, and the APIs don't depend on Windows Server or IIS. No customer was left without the system during the migration.
- **Troubleshooting.** Finding the cause of a production failure went from hours to minutes. Before, the team had to reproduce the problem by hand and debug it.
- **Performance.** The new APIs cut response time by 50% versus the legacy system.
