---
title: "Uma biblioteca TypeScript para o TEF dos PDVs, com 80% menos chamados"
summary: "Na VendaBem, cada PDV tinha a sua própria implementação do pagamento com cartão (TEF), feita pelo backend num loop de requisições. Escrevi uma biblioteca TypeScript que fala com o AgenteCliSiTef na máquina do caixa e serve a qualquer front-end. Os chamados de TEF caíram 80%, e os dois PDVs novos e o totem de autoatendimento só importam a biblioteca."
kind: full
order: 2
period: "2026"
stack: [TypeScript, Vitest, Angular 19, Django 4, jQuery, CliSiTef]
experience: vendabem
bullets: [vendabem-tef]
diagram: tef-payments
---

## Contexto

A VendaBem tinha dois PDVs. O de cinema ficava no monolito do ERP, em jQuery e jQuery Mobile. O de lojas era em Django 4 e Angular 19. Os dois aceitavam cartão por TEF, com a CliSiTef.

Cada projeto tinha a sua própria implementação do TEF. Um sistema novo teria que refazer tudo, e um sistema novo veio: a remodelação dos dois PDVs e do totem de autoatendimento.

No caminho antigo, o front chamava o backend num loop de requisições até a transação terminar, e o backend falava com a CliSiTef no servidor. O pinpad era configurado pela rede, e uma máquina podia acabar usando o pinpad de outra. As transações travavam, viravam chamados e pesavam no servidor.

## O que eu fiz

- **Uma biblioteca para todos os sistemas.** Escrevi uma biblioteca em TypeScript que cuida de toda a comunicação com o AgenteCliSiTef. Ela é distribuída internamente de dois jeitos: como pacote npm, para o PDV de lojas, e como IIFE tipado, para o PDV de cinema, que roda em jQuery. Um sistema novo só importa a biblioteca e usa.
- **O padrão de integração.** A comunicação com o terminal saiu do backend e foi para o front-end, como prevê a integração com a CliSiTef. O navegador chama o AgenteCliSiTef, um serviço local na máquina do caixa, que fala com o pinpad ligado no USB. O backend só registra o resultado da venda.
- **Transações pendentes.** Usei a verificação de transações pendentes do próprio AgenteCliSiTef. Se o navegador fecha no meio da venda, a transação é estornada sozinha. Se fecha enquanto a aprovação é enviada, a confirmação vai depois, nessa verificação.
- **Testes.** Escrevi testes unitários da biblioteca com Vitest, com o agente mockado.

## Resultado

- **Chamados.** Os chamados de TEF caíram 80%. Comparei, na ferramenta de chamados, todo o período anterior com o período depois da mudança. O que sobrou é quase tudo erro de configuração ou falha fora do PDV.
- **Reuso.** A remodelação dos dois PDVs e do totem de autoatendimento já usa a biblioteca. Nenhum deles precisou reimplementar o TEF.
- **Transações.** Menos transações travadas e menos carga no servidor. O navegador fechado no meio da venda não gerou nenhum erro de transação pendente.
