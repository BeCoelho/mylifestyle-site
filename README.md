# mylifestyle-site

A landing do app MyLifestyle em **mylifestyle.pro**: HTML estático, sem build, hospedado no GitHub Pages.

- `index.html` (inglês) e `pt/index.html` (português) · `styles.css` · `app.js` — a landing do app nativo (dez/2026). Os dois HTML saem de `tools/landing.js` (`node tools/landing.js .`): mude o texto lá e rode de novo, para as duas línguas ficarem iguais. O conteúdo segue a página da loja (`mylifestyle-app/docs/lojas/PAGINA_DA_LOJA.md`): sem preço.
- `assets/app/` — as telas, os widgets e os adesivos do beta 44, sempre em inglês, também na página em português (dono, 22/12/2026). Saem das telas cruas em `mylifestyle-workspace/midia/telas/2026-12-30/` com `scripts/landing-telas-44.py` (lá). `assets/og-en.png` e `og-pt.png` são a imagem de compartilhamento (`scripts/landing-og-44.py`, lá).
- `assets/demo.mp4` (computador, 3:2) e `assets/demo-m.mp4` (celular, em pé), com as capas `.jpg` — o filme de lançamento, sem som e em laço, no topo da página. `demo-loja.mp4` e `demo-loja-m.mp4` são iguais, mas terminam em "Out now on the App Store": o `app.js` só os usa quando `appStoreUrl` estiver preenchido. Saem de `mylifestyle-workspace/scripts/lanca-loja.py`, comprimidos para a web.
- `app/index.html` (inglês) e `pt/app/index.html` (português) — a página do link que o ManyChat manda no direct do Instagram: `mylifestyle.pro/app?utm_source=instagram&utm_campaign=glow`. Usa o `app.js` e o `styles.css` do site, mais `app/link.css` e `app/link.js` (a folha "A App Store não abriu?" e o Google Play). São escritas à mão: mude as duas juntas. No PostHog: `link_page_viewed`, `link_page_store_clicked`, `link_page_help_opened` e `link_page_link_copied`.
- `privacy/` — Termos e Privacidade (o texto do app, `mylifestyle-app/src/app/termos.tsx`, + a seção da lista de espera). É o link de política de privacidade da App Store.
- `support/` — o link de suporte da App Store.
- `book/` e `livro/` — páginas do ebook (vieram do PWA).
- `terms/` e `404.html` — endereços antigos do PWA caem na página certa.

## Antes do lançamento: lista de espera

O "Get notified" grava o e-mail na tabela `waitlist` do Supabase do app (migration
`mylifestyle-app/supabase/migrations/20261130120000_b24_lista_de_espera.sql`). A chave no `app.js` é a
pública: só consegue inserir. Para ver a lista: Supabase → Table Editor → `waitlist`.

## No dia do lançamento

1. Em `app.js`, preencher `CONFIG.appStoreUrl` e `CONFIG.appStoreProvider` (App Store Connect › Análise › Campanhas; sem ele a Apple não conta de onde a pessoa veio).
2. Em `index.html`, descomentar o `<meta name="apple-itunes-app">` com o id do app.
3. Trocar os botões "Download on the App Store" pelo selo oficial da Apple (Apple Marketing Tools).

4. Mudou o `app.js`? Troque o `?v=` dele em `index.html` e `pt/index.html` (pelo `tools/landing.js`) e em `app/index.html` e `pt/app/index.html`, para ninguém ficar com a versão antiga.
5. Abrir o link a partir de um direct do Instagram, num iPhone: o toque na App Store e a folha de ajuda. Conferir se o menu diz mesmo "Abrir no navegador".

## Testar localmente

```
npx serve .
```
