---
title: "Geração do SPED ECD de ~1 h para ~8 min"
summary: "Gerar o SPED ECD, a escrituração contábil digital, levava cerca de uma hora numa base de teste e 48 horas no cliente com o maior volume de dados. Levei os cálculos dos loops da aplicação .NET para o banco e criei índices: caiu para ~8 min na base de teste e para cerca de 10 horas nesse cliente, e o arquivo continuou o mesmo."
kind: full
order: 5
period: "2018–2019"
stack: [.NET, WinForms, Oracle, PL/SQL, SQL Server, T-SQL]
experience: prodaly
bullets: [prodaly-sped-perf]
result: sped
diagram: sped-ecd
---

## Contexto

Trabalhei nesse ERP na Prodaly, desde o estágio, e depois na CIGAM, que o comprou da Prodaly e onde ele atendia mais de 10 mil empresas. Este trabalho foi no estágio. Uma vez por ano, os contadores geram no ERP o SPED ECD, a escrituração contábil digital que a Receita Federal exige, e fazem isso perto do prazo.

Uma aplicação .NET em WinForms montava o arquivo. Ela percorria os lançamentos em loops, mandava muitas consultas pequenas ao banco e fazia os cálculos em memória. As tabelas de lançamentos e de saldos não tinham índices para essas consultas. Numa base de teste com centenas de milhares de lançamentos, a geração levava cerca de uma hora. No cliente com o maior volume de dados, levava 48 horas.

## O que eu fiz

- **Cálculos no banco.** Tirei os cálculos dos loops da aplicação e levei para procedures e functions em Oracle PL/SQL e SQL Server T-SQL. A aplicação passou a só gravar o arquivo.
- **Índices e consultas.** Criei índices nas tabelas de lançamentos e de saldos e otimizei as consultas.
- **Saldos.** As tabelas de saldo já eram pré-calculadas, e eu as denormalizei.
- **O mesmo arquivo.** Gerei o arquivo na versão anterior e na nova, com os mesmos filtros, e comparei os dois. Depois passei o arquivo novo pelo PVA, o validador oficial do governo.

## Resultado

- **Tempo.** Na base de teste, a geração caiu de ~1 h para ~8 min, medida pelo log da aplicação com os mesmos filtros. No cliente com o maior volume de dados, caiu de 48 horas para cerca de 10 horas, também pelo log.
- **Conformidade.** O arquivo saiu igual ao da versão anterior e passou no PVA.
