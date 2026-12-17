---
title: "Redesenho da arquitetura de um ERP"
summary: "Redesenhei a arquitetura do sistema inteiro: o ERP e os subsistemas saíram do .NET Framework para APIs em .NET 10, com frontend em Nuxt, eventos no Kafka e testes automatizados, que antes não existiam. O legado continuou em operação durante toda a migração."
kind: full
order: 3
period: "2024–2026"
stack: [.NET 10, FastEndpoints, .NET Aspire, Kafka, Nuxt, Vue, SQL Server, Azure Container Apps, Azure SQL, Azure Functions, Azure Blob Storage, Serilog, OpenTelemetry, Application Insights, xUnit, Testcontainers, Vitest, Playwright, Azure DevOps]
experience: conecta
bullets: [conecta-architecture, conecta-apis, conecta-tests, conecta-frontend]
diagram: erp-modernization
---

## Contexto

Na Conecta, o ERP, os subsistemas e o login unificado rodavam em versões diferentes do .NET Framework: 4.8, 4.5 e 4.0. O frontend usava jQuery e Vue 2. O Vue 2 e o .NET Framework 4.5 já não recebiam atualizações, e os sistemas dependiam de Windows Server e IIS. Eles trocavam dados de duas formas: gravando no mesmo banco SQL Server e chamando uns aos outros diretamente.

O código também estava desorganizado. A Clean Architecture tinha sido mal aplicada, com camadas mal distribuídas e o código dividido na horizontal. Uma única pasta reunia as interfaces de todos os módulos. Não havia nenhum teste automatizado, e o deploy era 100% manual: arquivos copiados para um servidor configurado à mão, sem Docker. A manutenção custava caro e as atualizações traziam muitos erros.

## O que eu fiz

Como referência técnica do time, redesenhei a arquitetura do sistema inteiro:

- **Frontend.** Reconstruí o frontend em Nuxt e Vue, com shadcn-vue e Tailwind CSS.
- **APIs.** O backend novo virou três APIs REST em .NET 10 com FastEndpoints: ERP, Relatórios e Hangfire, que roda as tarefas agendadas. O que os subsistemas faziam passou para Relatórios e Hangfire. Separei as APIs para dividir a carga entre servidores. O login continuou sendo o login unificado que já existia, usado pelo sistema novo e pelo legado.
- **Comunicação.** O frontend chama o login e a API do ERP. O ERP publica os pedidos de relatório no Apache Kafka com o padrão outbox, e a API de Relatórios os processa lendo os dados do SQL Server. Os crons do Hangfire chamam o ERP e também publicam no Kafka. Os consumidores são idempotentes e tentam de novo quando falham, então nenhuma mensagem se perde nem é aplicada duas vezes.
- **Ambiente.** .NET Aspire e Docker orquestram o frontend, as três APIs e o Kafka, no desenvolvimento e no deploy. Em produção, as APIs rodam no Azure Container Apps e usam o Azure SQL. O ERP envia e-mails pelas Azure Functions, e as APIs do ERP e de Relatórios guardam arquivos no Azure Blob Storage.
- **Observabilidade.** As APIs gravam logs estruturados com o Serilog e traces com o OpenTelemetry, que aparecem no Application Insights, e uma trilha de auditoria registra as mudanças nos dados.
- **Organização do código.** Combinei Clean Architecture com Vertical Slice para manter junto o código de cada funcionalidade. Descartei manter só a Clean Architecture porque, da forma como a aplicávamos, o código continuaria espalhado pelas camadas. Com Domain-Driven Design (DDD), passei a usar os termos do negócio no código e nos testes, que descrevem o comportamento esperado.
- **Testes.** Antes não havia nenhum. Montei a base de testes unitários com xUnit, de integração com Testcontainers, e2e com Playwright e do frontend com Vitest. O time passou a escrever testes em toda funcionalidade nova. Eles rodam a cada pull request no Azure DevOps e bloqueiam o merge quando falham.

O time de 10 desenvolvedores adotou a arquitetura. O legado continuou em operação durante toda a migração. Enquanto as telas eram migradas aos poucos, o sistema novo e o antigo usavam o mesmo SQL Server e o mesmo login.

## Resultado

- **Qualidade.** Os chamados de suporte e as correções depois de cada atualização diminuíram. Os erros passaram a aparecer nos testes, antes de chegar à produção.
- **Entrega.** As telas novas passaram a sair 70% mais rápido: o código de cada funcionalidade fica numa pasta só, os componentes já vêm prontos e há menos retrabalho. Com o Aspire, quem chega ao time sobe o frontend, as três APIs e o Kafka com um comando e entende o código de cada funcionalidade sem se perder.
- **Operação.** Relatórios pesados não travam mais o ERP, e nenhum pedido de relatório se perde nem roda duas vezes: com o outbox, ele fica salvo mesmo se o Kafka cair e sai quando o Kafka volta, e os consumidores idempotentes ignoram repetições. Uma tarefa agendada que falha aparece no painel do Hangfire e roda de novo sozinha. Com a carga dividida entre as APIs, o ERP aguenta mais uso. O deploy deixou de ser cópia manual de arquivos: o Azure DevOps gera as imagens Docker, e a publicação sai depois de uma aprovação. As APIs e o frontend novos usam versões que recebem atualizações, e as APIs não dependem de Windows Server nem de IIS. Nenhum cliente ficou sem sistema durante a migração.
- **Diagnóstico.** Achar a causa de uma falha em produção passou de horas para minutos. Antes, era preciso reproduzir o problema na mão e depurar.
- **Performance.** As APIs novas reduziram em 50% o tempo de resposta em relação ao legado.
