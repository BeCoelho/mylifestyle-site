# mylifestyle-site

A landing do app MyLifestyle em **mylifestyle.pro**: HTML estático, sem build, hospedado no GitHub Pages.

- `index.html` · `styles.css` · `app.js` — a landing (veio da landing do PWA, `daily-command/src/pages/landing`, em 30/11/2026).
- `privacy/` — Termos e Privacidade (o texto do app, `mylifestyle-app/src/app/termos.tsx`, + a seção da lista de espera). É o link de política de privacidade da App Store.
- `support/` — o link de suporte da App Store.
- `book/` e `livro/` — páginas do ebook (vieram do PWA).
- `terms/` e `404.html` — endereços antigos do PWA caem na página certa.

## Antes do lançamento: lista de espera

O "Get notified" grava o e-mail na tabela `waitlist` do Supabase do app (migration
`mylifestyle-app/supabase/migrations/20261130120000_b24_lista_de_espera.sql`). A chave no `app.js` é a
pública: só consegue inserir. Para ver a lista: Supabase → Table Editor → `waitlist`.

## No dia do lançamento

1. Em `app.js`, preencher `CONFIG.appStoreUrl` (e `playStoreUrl`, se houver Android).
2. Em `index.html`, descomentar o `<meta name="apple-itunes-app">` com o id do app.
3. Trocar os botões "Download on the App Store" pelo selo oficial da Apple (Apple Marketing Tools).

## Testar localmente

```
npx serve .
```
