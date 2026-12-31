/* A página do link (/app e /pt/app). O app.js carrega antes e já cuida da lista de espera, do endereço da App Store com a
   origem da pessoa e dos eventos link_page_viewed e link_page_store_clicked. Aqui ficam o Google Play e a folha de ajuda. */
document.addEventListener("DOMContentLoaded", () => {
  const $ = (selector) => document.querySelector(selector);

  // Trocar de língua mantém o utm no endereço: é ele que vai junto quando a pessoa toca em "Abrir no navegador".
  $(".lang").search = location.search;

  // Google Play: só quando playStoreUrl existir. No Android, ele fica no lugar da App Store e da ajuda.
  if (CONFIG.playStoreUrl) {
    const play = $(".js-play");
    play.href = CONFIG.playStoreUrl;
    play.hidden = false;
    $(".js-play-tm").hidden = false;
    $(".js-no-play").hidden = true;
    play.addEventListener("click", () => track("link_page_store_clicked", { store: "play", ...attribution() }));
    if (/android/i.test(navigator.userAgent)) { $(".js-apple").hidden = true; $(".js-help").hidden = true; }
  }
  if (!isStore) return;

  const sheet = $("#help"), message = $(".copy-msg"), field = $(".copy-link");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let closing = 0;

  $(".js-help").addEventListener("click", () => {
    clearTimeout(closing);
    if (!sheet.open) sheet.showModal();
    sheet.getBoundingClientRect(); // desenha a folha embaixo antes de subir
    sheet.classList.add("in");
    track("link_page_help_opened", attribution());
  });
  const close = () => {
    sheet.classList.remove("in");
    clearTimeout(closing);
    closing = setTimeout(() => sheet.close(), still ? 0 : 320);
  };
  $(".sheet-close").addEventListener("click", close);
  sheet.addEventListener("click", (event) => { if (event.target === sheet) close(); }); // toque fora
  sheet.addEventListener("cancel", (event) => { event.preventDefault(); close(); }); // Esc

  $(".js-copy").addEventListener("click", async () => {
    const link = appleUrl();
    let copied = false;
    try { await navigator.clipboard.writeText(link); copied = true; field.hidden = true; } catch (_) { /* navegador sem permissão */ }
    if (!copied) {
      // O jeito antigo; se nem ele der, o link fica na tela para a pessoa segurar e copiar.
      field.value = link;
      field.hidden = false;
      field.focus();
      field.setSelectionRange(0, link.length);
      try { copied = document.execCommand("copy"); } catch (_) { copied = false; }
      field.hidden = copied;
      if (copied) $(".js-copy").focus();
    }
    message.textContent = copied ? message.dataset.ok : message.dataset.bad;
    message.classList.toggle("ok", copied);
    track("link_page_link_copied", { ok: copied, ...attribution() });
  });
});
