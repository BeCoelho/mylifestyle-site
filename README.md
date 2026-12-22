# mylifestyle-site

A landing do app MyLifestyle em **mylifestyle.pro**: HTML estático, sem build, hospedado no GitHub Pages.

- `index.html` (inglês) e `pt/index.html` (português) · `styles.css` · `app.js` — a landing do app nativo (dez/2026). Os dois HTML saem de `tools/landing.js` (`node tools/landing.js .`): mude o texto lá e rode de novo, para as duas línguas ficarem iguais. O conteúdo segue a página da loja (`mylifestyle-app/docs/lojas/PAGINA_DA_LOJA_2026-12.md`): sem preço.
- `assets/app/` — as telas, os widgets e os adesivos do app na landing (22/12/2026), sempre em inglês, também na página em português (dono, 22/12/2026). Saem das telas cruas em `mylifestyle-workspace/midia/telas/2026-12-22/` com `scripts/landing-telas.py` (lá). `assets/og-en.png` e `og-pt.png` são a imagem de compartilhamento (`scripts/landing-og.py`, lá).
- `assets/demo.mp4` (computador) e `assets/demo-m.mp4` (celular, em pé), com as capas `.jpg` — o vídeo de lançamento, sem som, na faixa dos posts. Saem de `mylifestyle-workspace/midia/video/mylifestyle-lancamento-*.mp4`, comprimidos para a web.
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
