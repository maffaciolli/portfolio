---
title: "A security audit of 200+ endpoints"
summary: "On my first task at VendaBem I found a SQL injection: no query was parameterized. Nobody had asked, but I audited the API and fixed dozens of flaws in more than 200 endpoints: SQL injection, insecure direct object references (IDOR), plaintext password storage and missing role-based authorization."
kind: full
order: 1
period: "2026"
stack: [Python 2.7, Django 1.3, PostgreSQL]
experience: vendabem
bullets: [vendabem-security]
result: security
diagram: security-audit
---

## Context

VendaBem has a point-of-sale platform for retail and cinemas, plus a self-service kiosk. The team had about 10 developers and no penetration testing or security process. The API was years of legacy code in Python 2.7 and Django 1.3.1, on PostgreSQL, and the team already knew about that technical debt.

On my first task I came across a SQL injection by chance. No query was parameterized. Nobody had asked, but I started auditing the code on my own. Later an incident exploited one of these flaws, and from then on the whole team made security a priority.

## What I did

- **Priorities.** I started with what was exposed without a login, then customer data, then the rest.
- **SQL injection.** I parameterized the queries.
- **Other people's data.** I fixed the endpoints where a user could reach someone else's data just by changing an ID (IDOR).
- **Authorization.** I added role checks to the endpoints and closed the ways around authorization.
- **File paths.** I fixed path traversal flaws, where a path sent in a request could leave the allowed folder.
- **Passwords.** Passwords moved from plain text to hashes. With the update, every user reset their password through password recovery.
- **Database account.** The application's PostgreSQL account kept only the permissions it needs.

## Result

- **Reach.** Dozens of flaws fixed across more than 200 endpoints. The endpoint count comes from counting them in the API.
- **Flaw types.** SQL injection, IDOR, plaintext passwords, missing role-based authorization and path traversal.
