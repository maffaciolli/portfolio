---
title: "Auditoria de segurança em mais de 200 endpoints"
summary: "Na minha primeira task na VendaBem, achei um SQL injection: nenhuma query era parametrizada. Ninguém tinha pedido, mas auditei a API e corrigi dezenas de falhas em mais de 200 endpoints: SQL injection, acesso a dados alheios por ID (IDOR), senhas armazenadas em texto puro e falta de autorização por perfil."
kind: full
order: 1
period: "2026"
stack: [Python 2.7, Django 1.3, PostgreSQL]
experience: vendabem
bullets: [vendabem-security]
result: security
diagram: security-audit
---

## Contexto

A VendaBem tem uma plataforma de PDV para varejo e cinema e um totem de autoatendimento. O time tinha uns 10 devs e não tinha pentest nem processo de segurança. A API era um legado de anos em Python 2.7 e Django 1.3.1, sobre PostgreSQL, e o time já conhecia esse débito técnico.

Na minha primeira task, achei um SQL injection por acaso. Nenhuma query era parametrizada. Ninguém tinha pedido, mas comecei a auditar o código por conta própria. Depois, um incidente explorou uma dessas falhas, e o time todo passou a priorizar a segurança.

## O que eu fiz

- **Prioridade.** Comecei pelo que ficava exposto sem login, depois pelos dados de cliente, depois pelo resto.
- **SQL injection.** Parametrizei as queries.
- **Dados alheios.** Corrigi os endpoints em que um usuário chegava aos dados de outro só trocando um ID (IDOR).
- **Autorização.** Pus checagem de perfil nos endpoints e fechei os jeitos de contornar a autorização.
- **Caminhos de arquivo.** Corrigi falhas de path traversal, em que um caminho enviado na requisição saía da pasta permitida.
- **Senhas.** As senhas saíram do texto puro e passaram a ser guardadas com hash. Na atualização, todo usuário redefiniu a senha pela recuperação de senha.
- **Conta do banco.** A conta da aplicação no PostgreSQL ficou só com as permissões de que precisa.

## Resultado

- **Alcance.** Dezenas de falhas corrigidas em mais de 200 endpoints. O número de endpoints veio da contagem na API.
- **Tipos de falha.** SQL injection, IDOR, senhas em texto puro, falta de autorização por perfil e path traversal.
