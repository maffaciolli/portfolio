---
title: "Redesenho da arquitetura de um ERP para lojas"
summary: "Redesenhei a arquitetura do sistema inteiro, que saiu de várias versões do .NET Framework para APIs em .NET 10, telas em Nuxt e eventos no Kafka. O legado continuou em operação durante toda a migração."
kind: full
order: 1
period: "2024–2026"
stack: [.NET 10, FastEndpoints, .NET Aspire, Kafka, Nuxt, Vue, SQL Server]
experience: conecta
bullets: [conecta-architecture, conecta-legacy, conecta-apis, conecta-frontend, conecta-invoice-perf]
diagram: erp-modernization
---

## Contexto

Na Conecta, o ERP para lojas, os subsistemas e o login unificado rodavam em versões diferentes do .NET Framework: 4.8, 4.5 e 4.0. As telas usavam jQuery e Vue 2. Os sistemas trocavam dados de duas formas: gravando no mesmo banco SQL Server e chamando uns aos outros diretamente.

O código também estava desorganizado. A Clean Architecture tinha sido mal aplicada, com camadas mal distribuídas e o código dividido na horizontal. Uma única pasta reunia as interfaces de todos os módulos. A manutenção custava caro e as atualizações traziam muitos erros.

## O que eu fiz

Como referência técnica do time, redesenhei a arquitetura do sistema inteiro:

- **Telas.** Reconstruí o front-end em Nuxt e Vue, com shadcn-vue e Tailwind CSS.
- **APIs.** O backend virou um conjunto de APIs REST em .NET 10 com FastEndpoints: ERP, login, relatórios e Hangfire, para tarefas em segundo plano. O login ficou numa API própria para centralizar a autenticação num só lugar. As outras separações distribuem a carga entre servidores.
- **Comunicação.** As APIs conversam por chamadas diretas e por eventos no Apache Kafka, que também cuida das integrações.
- **Ambiente.** A arquitetura distribuída roda orquestrada com .NET Aspire e Docker, no desenvolvimento e no deploy.
- **Organização do código.** Combinei Clean Architecture com Vertical Slice para manter junto o código de cada funcionalidade. Descartei manter só a Clean Architecture porque, da forma como a aplicávamos, o código continuaria espalhado pelas camadas. Com Domain-Driven Design (DDD), passei a usar os termos do negócio no código e nos testes, que descrevem o comportamento esperado.

O time de 10 desenvolvedores adotou a arquitetura. O legado continuou em operação durante toda a migração. Enquanto as telas eram migradas aos poucos, o sistema novo e o antigo usavam o mesmo SQL Server.

## Resultado

Com a nova arquitetura, os bugs diminuíram muito e as novas telas começaram a sair mais rápido. A experiência de desenvolvimento também melhorou muito.

Um ganho que eu medi foi na tela de entrada de notas fiscais. Antes, o backend enviava todos os itens de uma vez, e a tela exibia a lista inteira. Com a paginação no servidor, a nota passou a abrir com a primeira página, e as seguintes vinham conforme a navegação. Abri em produção a mesma nota, com mais de 1.000 itens, antes e depois da mudança. O tempo até a tela ficar pronta para uso caiu de cerca de 1 minuto para 200 ms.
