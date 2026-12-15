---
title: "Redesenho da arquitetura de um ERP"
summary: "Redesenhei a arquitetura do sistema inteiro: o ERP e os subsistemas saíram do .NET Framework para APIs em .NET 10, com frontend em Nuxt e eventos no Kafka. O legado continuou em operação durante toda a migração."
kind: full
order: 1
period: "2024–2026"
stack: [.NET 10, FastEndpoints, .NET Aspire, Kafka, Nuxt, Vue, SQL Server]
experience: conecta
bullets: [conecta-architecture, conecta-legacy, conecta-apis, conecta-frontend, conecta-invoice-perf]
diagram: erp-modernization
---

## Contexto

Na Conecta, o ERP, os subsistemas e o login unificado rodavam em versões diferentes do .NET Framework: 4.8, 4.5 e 4.0. O frontend usava jQuery e Vue 2. Os sistemas trocavam dados de duas formas: gravando no mesmo banco SQL Server e chamando uns aos outros diretamente.

O código também estava desorganizado. A Clean Architecture tinha sido mal aplicada, com camadas mal distribuídas e o código dividido na horizontal. Uma única pasta reunia as interfaces de todos os módulos. A manutenção custava caro e as atualizações traziam muitos erros.

## O que eu fiz

Como referência técnica do time, redesenhei a arquitetura do sistema inteiro:

- **Frontend.** Reconstruí o frontend em Nuxt e Vue, com shadcn-vue e Tailwind CSS.
- **APIs.** O backend novo virou três APIs REST em .NET 10 com FastEndpoints: ERP, Relatórios e Hangfire, que roda as tarefas agendadas. O que os subsistemas faziam passou para Relatórios e Hangfire. Separei as APIs para dividir a carga entre servidores. O login continuou sendo o login unificado que já existia, usado pelo sistema novo e pelo legado.
- **Comunicação.** O frontend chama o login e a API do ERP. O ERP publica os pedidos de relatório no Apache Kafka com o padrão outbox, e a API de Relatórios os processa lendo os dados do SQL Server. Os crons do Hangfire chamam o ERP e também publicam no Kafka.
- **Ambiente.** .NET Aspire e Docker orquestram as três APIs e o Kafka, no desenvolvimento e no deploy.
- **Organização do código.** Combinei Clean Architecture com Vertical Slice para manter junto o código de cada funcionalidade. Descartei manter só a Clean Architecture porque, da forma como a aplicávamos, o código continuaria espalhado pelas camadas. Com Domain-Driven Design (DDD), passei a usar os termos do negócio no código e nos testes, que descrevem o comportamento esperado.

O time de 10 desenvolvedores adotou a arquitetura. O legado continuou em operação durante toda a migração. Enquanto as telas eram migradas aos poucos, o sistema novo e o antigo usavam o mesmo SQL Server e o mesmo login.

## Resultado

Com a nova arquitetura, os bugs diminuíram muito e as novas telas começaram a sair mais rápido. A experiência de desenvolvimento também melhorou muito.

Um ganho que eu medi foi na tela de entrada de notas fiscais. Antes, o backend enviava todos os itens de uma vez, e a tela exibia a lista inteira. Com a paginação no servidor, a nota passou a abrir com a primeira página, e as seguintes vinham conforme a navegação. Abri em produção a mesma nota, com mais de 1.000 itens, antes e depois da mudança. O tempo até a tela ficar pronta para uso caiu de cerca de 1 minuto para 200 ms.
