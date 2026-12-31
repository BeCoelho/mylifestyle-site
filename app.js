/* MyLifestyle · landing (mylifestyle.pro)
 *
 * Antes do lançamento, os botões levam ao campo de e-mail ("Get notified") e o e-mail vai para a
 * tabela `waitlist` do Supabase do app (migration B24 no repo mylifestyle-app). No dia do lançamento,
 * basta preencher `appStoreUrl` abaixo: a página troca a lista de espera pelos botões da App Store.
 */
const CONFIG = {
  // No lançamento: "https://apps.apple.com/app/idXXXXXXXXXX". Enquanto for null, a página é lista de espera.
  appStoreUrl: null,
  // O número do provedor (pt) dos links de campanha: App Store Connect > Análise > Aquisição > Campanhas. Com ele, cada
  // origem (?utm_source=tiktok|instagram|youtube|reddit|waitlist, e o utm_campaign) aparece separada na Apple.
  appStoreProvider: null,
  // Se um dia sair no Android: "https://play.google.com/store/apps/details?id=...".
  playStoreUrl: null,
  // Supabase do app nativo. A chave é a pública (publishable): só consegue inserir na lista.
  supabaseUrl: "https://anigilofkelhclltbdgq.supabase.co",
  supabaseKey: "sb_publishable_3b7Ce_BBNUm1gb6FS26tBg_IWMfCEjJ",
  // PostHog: o projeto do app nativo ("MyLifestyle App", 772785), só para contar visitas e inscrições (nunca manda o e-mail).
  posthogKey: "phc_m5cDyyeiATz9abtxbst9QKcgx6yHfVsg9rHNjaBhjRCu",
  pageVersion: "site_2026_12_b44",
};

const isStore = Boolean(CONFIG.appStoreUrl);

/* A página de download (/app e /pt/app) põe data-page="link_page" no <html>: usa este mesmo arquivo, e os eventos dela
   saem com outro nome, para a conta de visitas da landing não mudar. */
const PAGE = document.documentElement.dataset.page || "landing";

/* As frases do formulário nas duas línguas da página (o <html lang> decide). */
const PT = (document.documentElement.lang || "").toLowerCase().startsWith("pt");
const MSG = PT ? {
  bad: "Confira o seu e-mail.", saving: "Salvando…",
  already: "Você já está na lista. Até o dia do lançamento.", ok: "Pronto, você está na lista. Mandamos um e-mail no dia do lançamento.",
  fail: "Não deu certo. Tente de novo daqui a pouco.", soundOn: "Ligar o som", soundOff: "Desligar o som",
} : {
  bad: "Check your email address.", saving: "Saving…",
  already: "You're already on the list. See you on launch day.", ok: "You're on the list. We'll email you on launch day.",
  fail: "Something went wrong. Try again in a moment.", soundOn: "Sound on", soundOff: "Sound off",
};
document.documentElement.dataset.mode = isStore ? "store" : "waitlist";
document.documentElement.classList.add("js-ready");

/* ---------- PostHog (carrega depois da página, sem travar a pintura) ---------- */
function loadPostHog() {
  if (!CONFIG.posthogKey) return;
  // Snippet oficial do posthog-js (versão curta).
  !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once identify reset opt_out_capturing opt_in_capturing get_distinct_id".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
  window.posthog.init(CONFIG.posthogKey, { api_host: "https://us.i.posthog.com", person_profiles: "identified_only" });
  window.posthog.register({ landing_page_version: CONFIG.pageVersion });
}
function track(event, props) {
  try { window.posthog && window.posthog.capture(event, Object.assign({ page_version: CONFIG.pageVersion }, props || {})); } catch (_) { /* sem analytics, segue */ }
}

/* ---------- De onde a pessoa veio (utm do anúncio), guardado na sessão ---------- */
function referrerHost() {
  try {
    const host = document.referrer ? new URL(document.referrer).hostname : "";
    return host && host !== location.hostname ? host : null;
  } catch (_) { return null; }
}

function attribution() {
  let saved = {};
  try { saved = JSON.parse(sessionStorage.getItem("ml_attr") || "{}"); } catch (_) { saved = {}; }
  const params = new URLSearchParams(location.search);
  const next = {
    source: params.get("utm_source") || saved.source || referrerHost() || null,
    campaign: params.get("utm_campaign") || saved.campaign || null,
  };
  try { sessionStorage.setItem("ml_attr", JSON.stringify(next)); } catch (_) { /* armazenamento bloqueado */ }
  return next;
}

/* ---------- Lista de espera ---------- */
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

async function joinWaitlist(email, place) {
  const attr = attribution();
  const headers = { "Content-Type": "application/json", apikey: CONFIG.supabaseKey, Prefer: "return=minimal" };
  if (!CONFIG.supabaseKey.startsWith("sb_")) headers.Authorization = "Bearer " + CONFIG.supabaseKey;
  const res = await fetch(CONFIG.supabaseUrl + "/rest/v1/waitlist", {
    method: "POST",
    headers,
    body: JSON.stringify({
      email,
      language: (navigator.language || "").slice(0, 10) || null,
      source: attr.source ? String(attr.source).slice(0, 100) : null,
      campaign: attr.campaign ? String(attr.campaign).slice(0, 100) : null,
      page: (location.pathname + "#" + place).slice(0, 200),
    }),
  });
  if (res.status === 201 || res.status === 204) return "new";
  if (res.status === 409) return "already";
  throw new Error("waitlist " + res.status);
}

function setupWaitlist(form) {
  const input = form.querySelector("input[type=email]");
  const button = form.querySelector("button[type=submit]");
  const msg = form.querySelector(".form-msg");
  const place = form.dataset.place || "form";
  const say = (text, kind) => { msg.textContent = text; msg.className = "form-msg" + (kind ? " " + kind : ""); };

  input.addEventListener("input", () => { input.removeAttribute("aria-invalid"); if (msg.classList.contains("err")) say(""); });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = input.value.trim();
    if (!EMAIL_RE.test(email)) {
      input.setAttribute("aria-invalid", "true");
      say(MSG.bad, "err");
      input.focus();
      return;
    }
    button.disabled = true;
    say(MSG.saving);
    try {
      const result = await joinWaitlist(email, place);
      form.classList.add("done");
      say(result === "already" ? MSG.already : MSG.ok, "ok");
      track("waitlist_joined", { place, already: result === "already" });
      // As duas caixas (topo e fim) ficam com a mesma resposta.
      document.querySelectorAll("form.waitlist").forEach((other) => {
        if (other === form) return;
        other.classList.add("done");
        const m = other.querySelector(".form-msg");
        m.textContent = msg.textContent; m.className = msg.className;
      });
    } catch (_) {
      say(MSG.fail, "err");
      track("waitlist_failed", { place });
    } finally {
      button.disabled = false;
    }
  });
}

/* ---------- Efeitos de mouse ----------
 * 1. Botão magnético: perto do botão, ele e o texto andam um pouco na direção do cursor e voltam com mola.
 * 2. A luz do cursor: um círculo de luz segue o mouse; os cartões .spot perto dele acendem a borda e o fundo
 *    no ponto do cursor (--mx/--my), o que dá profundidade.
 * 3. Inclinação: os .tilt giram alguns graus seguindo o cursor e voltam ao sair.
 * Tudo num requestAnimationFrame só, lendo a posição do último movimento. */
function setupPointerEffects(root) {
  document.documentElement.classList.add("has-pointer");
  const light = root.querySelector(".cursor-light");
  const magnets = Array.from(root.querySelectorAll(".magnetic"));
  const spots = Array.from(root.querySelectorAll(".spot"));
  const tilts = Array.from(root.querySelectorAll(".tilt"));
  const MAGNET_REACH = 70; // px além da borda do botão
  const MAGNET_PULL = 0.32; // quanto o botão anda (o texto anda o dobro disso)
  const TILT_MAX = 7; // graus
  const SPOT_REACH = 260; // px: a borda acende quando o cursor está a essa distância
  let x = -9999, y = -9999, queued = false;

  const frame = () => {
    queued = false;
    if (light) light.style.transform = `translate3d(${x}px, ${y}px, 0)`;

    magnets.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (!r.width) return;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = x - cx, dy = y - cy;
      const near = Math.abs(dx) < r.width / 2 + MAGNET_REACH && Math.abs(dy) < r.height / 2 + MAGNET_REACH;
      const label = el.firstElementChild;
      if (near) {
        el.classList.add("is-moving");
        el.style.transform = `translate3d(${dx * MAGNET_PULL}px, ${dy * MAGNET_PULL}px, 0)`;
        if (label) label.style.transform = `translate3d(${dx * MAGNET_PULL * 0.5}px, ${dy * MAGNET_PULL * 0.5}px, 0)`;
      } else if (el.classList.contains("is-moving")) {
        el.classList.remove("is-moving");
        el.style.transform = "";
        if (label) label.style.transform = "";
      }
    });

    spots.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -SPOT_REACH || r.top > innerHeight + SPOT_REACH) return;
      const lit = x > r.left - SPOT_REACH && x < r.right + SPOT_REACH && y > r.top - SPOT_REACH && y < r.bottom + SPOT_REACH;
      el.classList.toggle("lit", lit);
      if (lit) {
        el.style.setProperty("--mx", `${x - r.left}px`);
        el.style.setProperty("--my", `${y - r.top}px`);
      }
    });

    tilts.forEach((el) => {
      const r = el.getBoundingClientRect();
      const inside = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      if (inside) {
        const px = (x - r.left) / r.width - 0.5, py = (y - r.top) / r.height - 0.5;
        el.classList.add("is-tilting");
        el.style.setProperty("--rx", `${(-py * TILT_MAX).toFixed(2)}deg`);
        // Os telefones do lado do topo já vêm girados: a inclinação soma ao giro deles.
        const base = parseFloat(el.dataset.ry || "0");
        el.style.setProperty("--ry", `${(base + px * TILT_MAX).toFixed(2)}deg`);
      } else if (el.classList.contains("is-tilting")) {
        el.classList.remove("is-tilting");
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", `${el.dataset.ry || 0}deg`);
      }
    });
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };

  tilts.forEach((el) => { el.dataset.ry = getComputedStyle(el).getPropertyValue("--ry").trim().replace("deg", "") || "0"; });
  addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    x = event.clientX; y = event.clientY;
    if (light) light.classList.add("on");
    queue();
  }, { passive: true });
  addEventListener("scroll", queue, { passive: true });
  document.addEventListener("pointerleave", () => { x = y = -9999; if (light) light.classList.remove("on"); queue(); });
}

/* ---------- Botões da loja (depois do lançamento) ---------- */
function storeUrl() {
  const ua = navigator.userAgent || "";
  if (/android/i.test(ua) && CONFIG.playStoreUrl) return CONFIG.playStoreUrl;
  return appleUrl();
}

function appleUrl() {
  if (!CONFIG.appStoreProvider) return CONFIG.appStoreUrl;
  // Repassa a origem para a Apple: ct aceita até 30 caracteres; aqui só letras, números, ponto, hífen e sublinhado.
  const attr = attribution();
  const ct = [attr.source || "site", attr.campaign].filter(Boolean).join("_").replace(/[^A-Za-z0-9._-]/g, "-").slice(0, 30);
  const url = new URL(CONFIG.appStoreUrl);
  url.searchParams.set("pt", CONFIG.appStoreProvider);
  url.searchParams.set("ct", ct);
  url.searchParams.set("mt", "8");
  return url.toString();
}

document.addEventListener("DOMContentLoaded", () => {
  const root = document.body;
  attribution();

  if (isStore) {
    const url = storeUrl();
    document.querySelectorAll(".js-store").forEach((a) => {
      a.href = url;
      a.rel = "noopener";
      a.addEventListener("click", () => track(PAGE + "_store_clicked", { store: url.includes("apple.com") ? "app_store" : "play", ...attribution() }));
    });
    document.querySelectorAll(".js-cta").forEach((a) => { a.href = url; });
  } else {
    document.querySelectorAll("form.waitlist").forEach(setupWaitlist);
    // "Get notified" do topo da página: rola até a caixa de e-mail mais próxima e põe o cursor nela.
    document.querySelectorAll(".js-cta").forEach((a) => {
      a.addEventListener("click", (event) => {
        event.preventDefault();
        track("landing_cta_clicked", { from: a.closest("header") ? "nav" : "section" });
        const target = document.getElementById("email-final");
        target.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
        setTimeout(() => target.focus({ preventScroll: true }), 400);
      });
    });
  }

  /* Vídeo do topo: o pôster pinta primeiro e o arquivo só baixa quando o vídeo aparece na tela. Com
     "Reduzir movimento" ou economia de dados, não toca sozinho: mostra os controles. Começa mudo (regra
     do navegador); a pessoa liga o som. No celular toca a versão em pé (data-src-m). O botão pausa, e quem
     pausou não vê o vídeo voltar sozinho ao rolar a página. */
  const video = root.querySelector("#ad");
  const sound = root.querySelector("#sound");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  const loadVideo = () => {
    if (!video || video.getAttribute("src") || !video.dataset.src) return;
    const d = video.dataset; // depois do lançamento, o vídeo que termina em "Out now on the App Store"
    video.src = upright ? (isStore && d.srcStoreM) || d.srcM || d.src : (isStore && d.srcStore) || d.src;
  };
  const upright = matchMedia("(max-width: 520px)").matches; // o mesmo corte do .video-slot no styles.css
  const pause = root.querySelector("#pause");
  let stopped = false;
  if (video && video.dataset.poster) video.poster = upright && video.dataset.posterM ? video.dataset.posterM : video.dataset.poster;
  if (pause && video) {
    const paint = () => {
      pause.classList.toggle("paused", video.paused);
      pause.setAttribute("aria-label", video.paused ? pause.dataset.play : pause.dataset.pause);
    };
    video.addEventListener("play", paint);
    video.addEventListener("pause", paint);
    pause.addEventListener("click", () => {
      loadVideo();
      stopped = !video.paused;
      if (stopped) video.pause();
      else { const p = video.play(); if (p) p.catch(() => undefined); }
    });
    paint();
  }
  if (sound && video) {
    sound.addEventListener("click", () => {
      loadVideo();
      video.muted = !video.muted;
      if (!video.muted) {
        video.currentTime = 0;
        const p = video.play(); if (p) p.catch(() => undefined);
        track("landing_sound_on");
      }
      sound.textContent = video.muted ? MSG.soundOn : MSG.soundOff;
      sound.setAttribute("aria-pressed", String(!video.muted));
    });
  }
  if (video) {
    video.muted = true;
    if (reduceMotion || saveData || !("IntersectionObserver" in window)) {
      video.controls = true;
      if (pause) pause.hidden = true;
      loadVideo();
    } else {
      new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          loadVideo();
          if (stopped) return;
          const p = video.play(); if (p) p.catch(() => undefined);
        } else if (video.getAttribute("src")) {
          video.pause();
        }
      }, { threshold: 0.25 }).observe(video);
    }
  }

  /* A nav: transparente sobre o topo; depois de rolar, ganha fundo e troca para a paleta das faixas (data-stuck). */
  const nav = root.querySelector(".nav");
  if (nav) {
    const top = nav.dataset.top, stuck = nav.dataset.stuck;
    const onScroll = () => {
      const s = scrollY > 24;
      document.documentElement.classList.toggle("scrolled", s);
      if (top !== stuck) { nav.classList.toggle("pal-" + stuck, s); nav.classList.toggle("pal-" + top, !s); }
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* As seções aparecem uma vez, ao rolar. Nos .stagger os filhos entram um depois do outro (--i, os 8 primeiros);
     nas listas de ✓ cada linha tem o seu --j. */
  root.querySelectorAll(".reveal.stagger").forEach((box) => Array.from(box.children).forEach((c, i) => c.style.setProperty("--i", Math.min(i, 7))));
  root.querySelectorAll(".ticks").forEach((ul) => Array.from(ul.children).forEach((li, j) => li.style.setProperty("--j", j)));
  const reveals = root.querySelectorAll(".reveal");
  const countUp = (box) => box.querySelectorAll(".fig").forEach((el) => {
    // "66 days", "43%", "138 studies": o número sobe de 0 até ele, o resto do texto fica.
    const m = el.textContent.match(/^(\D*)(\d+)(.*)$/);
    if (!m || reduceMotion) return;
    const [, pre, num, post] = m, end = +num, t0 = performance.now(), dur = 1400;
    el.setAttribute("aria-label", el.textContent);
    const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4); el.textContent = pre + Math.round(end * e) + post; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((n) => n.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in"); io.unobserve(e.target);
        if (e.target.classList.contains("sci-grid")) countUp(e.target);
      });
    }, { rootMargin: "0px 0px -12% 0px" });
    reveals.forEach((n) => io.observe(n));
  }

  /* Profundidade ao rolar: o topo põe --s (quanto rolou, até a altura dele) e as camadas andam em velocidades
     diferentes no CSS; os iPhones dos recursos e os widgets andam um pouco mais devagar que a página (data-par);
     a barra da nav enche com --sp. Um quadro por vez, só quando rola. */
  const hero = root.querySelector(".hero");
  const par = Array.from(root.querySelectorAll(".feat-art, .w-left, .w-right")).map((el) => ({ el, k: el.classList.contains("w-left") ? .1 : el.classList.contains("w-right") ? -.06 : .07 }));
  let ticking = false;
  const paint = () => {
    ticking = false;
    const y = scrollY, vh = innerHeight, max = document.documentElement.scrollHeight - vh;
    document.documentElement.style.setProperty("--sp", max > 0 ? (y / max).toFixed(4) : 0);
    if (reduceMotion) return;
    if (hero) hero.style.setProperty("--s", Math.min(y, hero.offsetHeight));
    par.forEach(({ el, k }) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      el.style.setProperty("--py", ((r.top + r.height / 2 - vh / 2) * -k).toFixed(1) + "px");
    });
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
  addEventListener("resize", paint, { passive: true });
  paint();

  /* Os três efeitos de mouse (dono, 16/12): só com mouse fino e sem "Reduzir movimento". No toque, nada se mexe. */
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (finePointer && !reduceMotion) setupPointerEffects(root);

  // PostHog depois do resto, pra não disputar a primeira pintura.
  const start = () => { loadPostHog(); track(PAGE + "_viewed", { mode: isStore ? "store" : "waitlist" }); };
  // Na página de download a pessoa toca no botão em menos de um segundo: conta logo.
  if (PAGE === "link_page") start();
  else if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 2500 }); else setTimeout(start, 1200);
});
