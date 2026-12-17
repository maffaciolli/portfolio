---
title: "Cutting SPED ECD generation from ~1 h to ~8 min"
summary: "Generating the SPED ECD, Brazil's digital accounting filing, took about an hour on a test database and 48 hours at the customer with the most data. I moved the calculations from loops in the .NET application into the database and added indexes: it dropped to ~8 min on the test database and to about 10 hours at that customer, and the file stayed the same."
kind: full
order: 5
period: "2018–2019"
stack: [.NET, WinForms, Oracle, PL/SQL, SQL Server, T-SQL]
experience: prodaly
bullets: [prodaly-sped-perf]
result: sped
diagram: sped-ecd
---

## Context

I worked on this ERP at Prodaly, from the internship on, and then at CIGAM, which bought it from Prodaly and where it served more than 10,000 companies. This work came during the internship. Once a year, accountants use the ERP to generate the SPED ECD, the digital accounting filing that Brazil's federal tax authority (Receita Federal) requires, and they do it close to the deadline.

A .NET WinForms application assembled the file. It went through the journal entries in loops, sent the database many small queries and did the calculations in memory. The journal entry and balance tables had no indexes for those queries. On a test database with hundreds of thousands of journal entries, generation took about an hour. At the customer with the most data, it took 48 hours.

## What I did

- **Calculations in the database.** I moved the calculations out of the application's loops into procedures and functions in Oracle PL/SQL and SQL Server T-SQL. The application now only writes the file.
- **Indexes and queries.** I created indexes on the journal entry and balance tables and tuned the queries.
- **Balances.** The balance tables were already precomputed, and I denormalized them.
- **The same file.** I generated the file in the previous version and in the new one, with the same filters, and compared the two. Then I ran the new file through the PVA, the government's official validator.

## Result

- **Time.** On the test database, generation went from ~1 h to ~8 min, measured by the application log with the same filters. At the customer with the most data, it went from 48 hours to about 10 hours, also by the log.
- **Compliance.** The file came out the same as the previous version's and passed the PVA.
