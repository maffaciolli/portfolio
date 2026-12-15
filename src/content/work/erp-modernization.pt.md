---
title: "Modernização de um ERP para lojas e cinemas"
summary: "Mantive o ERP em operação enquanto reorganizávamos o código por funcionalidade. Na entrada de notas fiscais, passei a carregar só a primeira página de itens na abertura."
kind: full
order: 1
period: "2024–2026"
stack: [.NET 10, FastEndpoints, Nuxt, Vue, SQL Server]
experience: conecta
bullets: [conecta-architecture, conecta-legacy, conecta-apis, conecta-frontend, conecta-invoice-perf]
result: invoice
diagram: erp-modernization
---

## Contexto

Na Conecta, o ERP e seus subsistemas usavam várias versões do .NET Framework. A manutenção custava caro e as atualizações traziam muitos erros.

Uma única pasta reunia as interfaces de todos os módulos. Para entender uma funcionalidade, era preciso procurar as partes dela em várias pastas, separadas por camada técnica.

## O que eu fiz

Como referência técnica do time, considerei manter apenas a Clean Architecture. Descartei essa opção porque, da forma como a aplicávamos, o código de cada funcionalidade continuaria espalhado pelas camadas.

Combinei Clean Architecture com **Vertical Slice** para reunir o código de cada funcionalidade. Com Domain-Driven Design (DDD), usei os termos do negócio para representar os processos no código e descrever nos testes o comportamento esperado.

O time de 10 desenvolvedores adotou a arquitetura. Durante a migração, mantive o legado em operação, projetei APIs em .NET com FastEndpoints e reconstruí o front-end em Nuxt e Vue.

Na entrada de notas fiscais, o backend enviava todos os itens de uma vez. Quem abria a nota esperava o navegador exibir a lista inteira para começar a trabalhar.

Implementei **paginação na API**. A tela passou a abrir com a primeira página de itens. Cada avanço na lista fazia uma nova requisição, e só então a API enviava a página seguinte.

## Resultado

Abri a mesma nota em produção antes e depois da mudança. Comparei quanto tempo levava desde o pedido de abertura até a tela ficar pronta para uso.
