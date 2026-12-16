// Gera index.html (en) e pt/index.html (pt-BR) do mylifestyle-site a partir de um molde só.
// Uso, na raiz do repositório: node tools/landing.js .
// A página não tem build: este arquivo só escreve os dois HTML, que vão para o git como estão.
const fs = require('fs');
const path = require('path');
const out = process.argv[2];

const LOGO = '<svg viewBox="0 0 803 424" aria-hidden="true"><path fill="#FAFAFA" d="M 374 30 L 352 20 L 230 20 L 215 25 L 203 36 L 21 374 L 20 383 L 26 396 L 37 402 L 156 402 L 168 397 L 177 387 L 268 215 L 282 206 L 292 209 L 298 215 L 378 337 L 387 341 L 394 336 L 470 205 L 475 187 L 471 171 Z"/><path fill="#2BD475" d="M 726 24 L 715 20 L 619 20 L 602 26 L 594 34 L 489 205 L 397 365 L 393 384 L 402 398 L 413 403 L 714 403 L 727 399 L 738 389 L 780 312 L 782 302 L 778 291 L 764 282 L 633 282 L 622 271 L 622 262 L 734 50 L 735 38 Z"/></svg>';

const T = {
  en: {
    lang: 'en', base: '', other: 'pt/', otherLabel: 'PT', otherName: 'Português',
    title: 'MyLifestyle · Every area of your life, finally in one place',
    desc: 'Ready-made protocols for health, focus, work, studies, money and routine. Check off your day in a few taps and see the progress you couldn\'t see. Coming soon to iPhone.',
    skip: 'Skip to content',
    nav: ['How it works', 'Areas', 'Widgets', 'FAQ'],
    notify: 'Get notified', download: 'Download', downloadLong: 'Download on the App Store',
    email: 'Your email',
    h1: 'Every area of your life. <em>Finally in one place.</em>',
    lead: 'Pick a ready-made protocol, check off your day in a few taps and let the app show you what you couldn\'t see on your own.',
    note: 'Coming soon to iPhone. We\'ll email you once, on launch day.',
    altHome: 'The Protocols screen: three active protocols from different areas, each with its days',
    altSideL: '', altSideR: '',
    painH: 'The mirror takes weeks to change. <em>Your progress doesn\'t have to wait.</em>',
    painLead: 'Most people quit right before it shows. MyLifestyle keeps every area on one screen and shows you, day by day, that it\'s working.',
    howH: 'Pick. Check off. <em>See it add up.</em>',
    howLead: 'Easy to start, quick to check off, clear about whether you\'re improving.',
    rows: [
      { k: 'Ready-made protocols', h: 'Start today. <em>Nothing to build.</em>', p: 'A protocol for each area, from an easy 7 days to 30-day challenges. Every task says how to do it and where the idea comes from.',
        t: ['<b>With sources:</b> the study or guideline behind each habit.', '<b>A few at once:</b> one per area, or build your own.', '<b>Not everything is daily:</b> weekly goals, like the gym 3 times a week.'], img: 'protocolo.jpg', alt: 'A protocol open: day 27 of 30, its rhythm and each task' },
      { k: 'Your day', h: 'A few taps. <em>A bad day doesn\'t reset you.</em>', p: 'Today puts every active protocol on one screen. Check your first task and your streak lights up.',
        t: ['<b>Weekly shield:</b> missed a day? It covers it.', '<b>Reminder</b> at the time you choose.', '<b>Milestones</b> from your first week.'], img: 'inicio.jpg', alt: 'The Today screen: the streak, the week and today\'s tasks' },
      { k: 'Progress', h: 'See the progress <em>you couldn\'t see.</em>', p: 'Everything you do over the last 30 days adds up, area by area. And the app learns from what you check and when.',
        t: ['<b>Patterns:</b> which task sets up a good day, how many fit, your weakest day of the week.', '<b>Rhythm:</b> a calendar of what you did, by week, month and year.'], img: 'progresso.jpg', alt: 'The Progress screen: tasks from the last 30 days by area and a pattern the app found' },
      { k: 'Completed', h: 'Finish a protocol. <em>Keep it.</em>', p: 'Finished protocols stay in Completed as metal cards, from Graphite to Black. Proof of what you did, not just a checkbox.',
        t: [], img: 'concluidos.jpg', alt: 'The Completed screen: a finished protocol as a Graphite card, 100% rhythm' },
      { k: 'Studio', h: 'Post your progress. <em>Real numbers.</em>', p: 'The Studio turns your own numbers into a sticker for a photo or a story: your day, your week or your challenge.',
        t: [], img: 'estudio.jpg', alt: 'The Studio: a sticker with the day\'s numbers on a photo' },
    ],
    areasH: 'Six areas. <em>One screen.</em>',
    areasLead: 'The areas people try to fix all at once. Pick one to start, add the others when you\'re ready.',
    areas: [
      ['tema-health', 'Health and wellbeing', 'Workouts, protein, steps, skin care.'],
      ['tema-mind', 'Focus', 'Less phone, a clearer head.'],
      ['tema-work', 'Work and projects', 'Time on the project, the next step written down.'],
      ['tema-study', 'Studies', 'Study blocks, mixed questions, review.'],
      ['tema-money', 'Money', 'Save part of what comes in, wait before buying.'],
      ['tema-grooming', 'Routine', 'Plan tomorrow, mornings in order, always put-together.'],
    ],
    wH: 'Your day, <em>without opening the app.</em>',
    wLead: 'Check off tasks and see your streak from the Home Screen and the Lock Screen.',
    w1: 'Consistency. <span>Every day you show up.</span>', w2: 'Streak', w2n: 'days',
    w3: ['Protein at 2 meals', '6,000 steps or 20 min'],
    faqH: 'Before you start',
    faq: [
      ['Is it free?', 'No. MyLifestyle is a subscription: annual, which starts with a 7-day free trial, or monthly. There is also a one-time Lifetime purchase. You cancel anytime in your Apple Account settings.'],
      ['Do I have to follow a ready-made protocol?', 'No. Start from a ready-made one, build your own from scratch or mix the two. The protocol is a shortcut, not a rule.'],
      ['Which phone does it work on?', 'iPhone. The widgets work on the Home Screen and the Lock Screen.'],
      ['Do I need an account?', 'Yes, you create it in the app right after you start: with email, Apple or Google. Leaving your email here only puts you on the launch list.'],
      ['What happens to my data?', 'No ads and no tracking. You can export or delete everything in the app, in Menu › Account and privacy.'],
    ],
    finalH: 'Every area of your life. <em>One place.</em>',
    finalLead: 'Coming soon to iPhone. Be the first to know.',
    foot: [['#como-funciona', 'How it works'], ['terms/', 'Terms'], ['privacy/', 'Privacy'], ['support/', 'Support']],
  },
  pt: {
    lang: 'pt-BR', base: '../', other: '../', otherLabel: 'EN', otherName: 'English',
    title: 'MyLifestyle · Todas as áreas da sua vida, enfim num lugar só',
    desc: 'Protocolos prontos pra saúde, foco, trabalho, estudos, dinheiro e rotina. Marque o dia em poucos toques e veja o progresso que você não via. Em breve no iPhone.',
    skip: 'Pular para o conteúdo',
    nav: ['Como funciona', 'Áreas', 'Widgets', 'Perguntas'],
    notify: 'Me avise', download: 'Baixar', downloadLong: 'Baixar na App Store',
    email: 'Seu e-mail',
    h1: 'Todas as áreas da sua vida. <em>Enfim num lugar só.</em>',
    lead: 'Escolha um protocolo pronto, marque o seu dia em poucos toques e deixe o app mostrar o que você não via sozinho.',
    note: 'Em breve no iPhone. Mandamos um e-mail só, no dia do lançamento.',
    altHome: 'A tela Protocolos: três protocolos ativos de áreas diferentes, cada um com os seus dias',
    painH: 'O espelho demora pra mudar. <em>O seu progresso não precisa esperar.</em>',
    painLead: 'A maioria desiste logo antes de aparecer. O MyLifestyle põe todas as áreas numa tela só e mostra, dia a dia, que está funcionando.',
    howH: 'Escolha. Marque. <em>Veja somar.</em>',
    howLead: 'Fácil de começar, rápido de marcar e claro sobre se você está melhorando.',
    rows: [
      { k: 'Protocolos prontos', h: 'Comece hoje. <em>Nada pra montar.</em>', p: 'Um protocolo pra cada área, de 7 dias fáceis a desafios de 30 dias. Cada tarefa diz como fazer e de onde vem a ideia.',
        t: ['<b>Com as fontes:</b> o estudo ou a diretriz por trás de cada hábito.', '<b>Vários ao mesmo tempo:</b> um por área, ou monte o seu.', '<b>Nem tudo é diário:</b> metas da semana, como academia 3 vezes.'], img: 'protocolo.jpg', alt: 'Um protocolo aberto: dia 27 de 30, o ritmo e cada tarefa' },
      { k: 'O seu dia', h: 'Poucos toques. <em>Um dia ruim não zera nada.</em>', p: 'A Início mostra todos os protocolos ativos numa tela só. Marque a primeira tarefa e a sequência acende.',
        t: ['<b>Escudo da semana:</b> perdeu um dia? Ele cobre.', '<b>Lembrete</b> na hora que você escolher.', '<b>Marcos</b> desde a primeira semana.'], img: 'inicio.jpg', alt: 'A tela Início: a sequência, a semana e as tarefas de hoje' },
      { k: 'Progresso', h: 'Veja o progresso <em>que você não via.</em>', p: 'Tudo o que você faz nos últimos 30 dias se soma, área por área. E o app aprende com o que você marca e quando.',
        t: ['<b>Padrões:</b> qual tarefa puxa um dia bom, quantas cabem, o seu dia mais fraco da semana.', '<b>Ritmo:</b> o calendário do que você fez, por semana, mês e ano.'], img: 'progresso.jpg', alt: 'A tela Progresso: as tarefas dos últimos 30 dias por área e um padrão que o app achou' },
      { k: 'Concluídos', h: 'Terminou o protocolo? <em>Fica na coleção.</em>', p: 'Os protocolos concluídos ficam em Concluídos, em cartões de metal, do Grafite ao Black. A prova do que você fez, não só um check.',
        t: [], img: 'concluidos.jpg', alt: 'A tela Concluídos: um protocolo terminado num cartão Grafite, 100% de ritmo' },
      { k: 'Estúdio', h: 'Poste o seu progresso. <em>Com os seus números.</em>', p: 'O Estúdio transforma os seus números reais num adesivo pra foto ou pro story: o seu dia, a sua semana ou o seu desafio.',
        t: [], img: 'estudio.jpg', alt: 'O Estúdio: um adesivo com os números do dia numa foto' },
    ],
    areasH: 'Seis áreas. <em>Uma tela.</em>',
    areasLead: 'As áreas que a gente tenta arrumar todas de uma vez. Escolha uma pra começar e some as outras quando quiser.',
    areas: [
      ['tema-health', 'Saúde e bem-estar', 'Treino, proteína, passos, cuidado com a pele.'],
      ['tema-mind', 'Foco', 'Menos celular, cabeça mais leve.'],
      ['tema-work', 'Trabalho e projetos', 'Tempo no projeto, a próxima ação escrita.'],
      ['tema-study', 'Estudos', 'Blocos de estudo, questões misturadas, revisão.'],
      ['tema-money', 'Dinheiro', 'Guardar parte do que entra, esperar antes de comprar.'],
      ['tema-grooming', 'Rotina', 'Planejar o amanhã, manhã em ordem, sempre apresentável.'],
    ],
    wH: 'O seu dia, <em>sem abrir o app.</em>',
    wLead: 'Marque tarefas e veja a sua sequência direto da tela de início e da tela bloqueada.',
    w1: 'Constância. <span>Cada dia que você aparece.</span>', w2: 'Sequência', w2n: 'dias',
    w3: ['Proteína em 2 refeições', '6 mil passos ou 20 min'],
    faqH: 'Antes de começar',
    faq: [
      ['É grátis?', 'Não. O MyLifestyle é por assinatura: anual, que começa com 7 dias grátis, ou mensal. Também tem a compra única Vitalício. Você cancela quando quiser, nos ajustes da sua Conta Apple.'],
      ['Preciso seguir um protocolo pronto?', 'Não. Comece de um pronto, monte o seu do zero ou misture os dois. O protocolo é um atalho, não uma regra.'],
      ['Funciona em qual celular?', 'iPhone. Os widgets funcionam na tela de início e na tela bloqueada.'],
      ['Preciso de conta?', 'Sim, você cria no app logo depois de começar: com e-mail, Apple ou Google. Deixar o e-mail aqui só põe você na lista do lançamento.'],
      ['E os meus dados?', 'Sem propaganda e sem rastreio. Você exporta ou apaga tudo no app, em Menu › Conta e privacidade.'],
    ],
    finalH: 'Todas as áreas da sua vida. <em>Num lugar só.</em>',
    finalLead: 'Em breve no iPhone. Seja o primeiro a saber.',
    foot: [['#como-funciona', 'Como funciona'], ['../termos/', 'Termos'], ['../privacidade/', 'Privacidade'], ['../support/', 'Suporte']],
  },
};

// As artes dos temas espalhadas no herói (as mesmas do cabeçalho da página da loja).
const ART = [
  ['assets/tema-health.webp', 'left:3%;top:150px;transform:rotate(-8deg)'],
  ['assets/tema-study.webp', 'left:9%;top:380px;transform:rotate(6deg)'],
  ['assets/app/tema-cutting.png', 'left:1%;top:610px;transform:rotate(-4deg)'],
  ['assets/tema-money.webp', 'right:3%;top:160px;transform:rotate(7deg)'],
  ['assets/tema-mind.webp', 'right:10%;top:390px;transform:rotate(-6deg)'],
  ['assets/app/tema-aesthetic.png', 'right:1%;top:620px;transform:rotate(5deg)'],
];

function page(t) {
  const b = t.base;
  const cta = (cls = '') => `<a class="btn btn-primary ${cls} js-cta only-waitlist" href="#lista">${t.notify}</a><a class="btn btn-primary ${cls} js-store only-store" href="#">${t.downloadLong}</a>`;
  const form = (place) => `<form class="waitlist only-waitlist" data-place="${place}" novalidate>
      <label class="sr-only" for="email-${place}">${t.email}</label>
      <input id="email-${place}" type="email" name="email" placeholder="${t.email}" autocomplete="email" inputmode="email" required>
      <button class="btn btn-primary" type="submit">${t.notify}</button>
      <p class="form-msg" role="status" aria-live="polite"></p>
    </form>`;
  const rows = t.rows.map((r) => `
      <article class="row reveal">
        <div class="copy">
          <p class="kicker">${r.k}</p>
          <h2>${r.h}</h2>
          <p class="lead">${r.p}</p>${r.t.length ? `
          <ul class="ticks">${r.t.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}
        </div>
        <div class="media"><div class="phone"><img src="${b}assets/app/${r.img}" alt="${r.alt}" loading="lazy"></div></div>
      </article>`).join('');
  const days = Array.from({ length: 28 }, (_, i) => `<i${[3, 11, 19].includes(i) ? ' class="off"' : ''}></i>`).join('');
  return `<!doctype html>
<html lang="${t.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${t.title}</title>
  <meta name="description" content="${t.desc}">
  <meta name="theme-color" content="#09090B">
  <link rel="canonical" href="https://mylifestyle.pro/${t.lang === 'en' ? '' : 'pt/'}">
  <link rel="alternate" hreflang="en" href="https://mylifestyle.pro/">
  <link rel="alternate" hreflang="pt-BR" href="https://mylifestyle.pro/pt/">
  <link rel="alternate" hreflang="x-default" href="https://mylifestyle.pro/">
  <link rel="icon" href="${b}favicon.ico">
  <link rel="apple-touch-icon" href="${b}apple-touch-icon.png">
  <!-- No lançamento: descomentar e trocar o id pelo da App Store (6845577481 no App Store Connect; conferir o id público).
  <meta name="apple-itunes-app" content="app-id=0000000000">
  -->
  <meta property="og:title" content="${t.title}">
  <meta property="og:description" content="${t.desc}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://mylifestyle.pro/${t.lang === 'en' ? '' : 'pt/'}">
  <meta property="og:image" content="https://mylifestyle.pro/assets/og-${t.lang === 'en' ? 'en' : 'pt'}.png">
  <meta property="og:site_name" content="MyLifestyle">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700..800&family=Inter:wght@400;500;600;700&display=swap">
  <link rel="stylesheet" href="${b}styles.css">
  <script defer src="${b}app.js"></script>
</head>
<body>
<a class="skip" href="#topo">${t.skip}</a>

<!-- Gerado por um molde só nas duas línguas (en na raiz, pt-BR em /pt/). Mudou um, mude o outro.
     Dez/2026: a página conta o app nativo como a página da loja (docs/lojas/PAGINA_DA_LOJA_2026-12.md no
     repositório do app): as 6 áreas, protocolos com fonte, escudo, Progresso e Padrões, Concluídos, Estúdio
     e widgets. Sem preço. As telas em assets/app/ são provisórias: trocar pelas da conta de demonstração. -->
<header class="nav">
  <div class="pill">
    <a class="brand" href="#topo" aria-label="MyLifestyle">${LOGO}<span>MyLifestyle</span></a>
    <nav class="nav-links" aria-label="${t.lang === 'en' ? 'Sections' : 'Seções'}">
      <a href="#como-funciona">${t.nav[0]}</a>
      <a href="#areas">${t.nav[1]}</a>
      <a href="#widgets">${t.nav[2]}</a>
      <a href="#perguntas">${t.nav[3]}</a>
    </nav>
    <a class="lang" href="${t.other}" hreflang="${t.lang === 'en' ? 'pt-BR' : 'en'}" lang="${t.lang === 'en' ? 'pt-BR' : 'en'}" aria-label="${t.otherName}">${t.otherLabel}</a>
    <a class="btn btn-primary btn-sm js-cta only-waitlist" href="#lista">${t.notify}</a>
    <a class="btn btn-primary btn-sm js-store only-store" href="#">${t.download}</a>
  </div>
</header>

<main id="topo">

<section class="hero">
  <div class="art" aria-hidden="true">${ART.map(([src, st]) => `<img src="${b}${src}" alt="" style="${st}">`).join('')}</div>
  <div class="wrap">
    <h1>${t.h1}</h1>
    <p class="lead">${t.lead}</p>
    ${form('hero')}
    <div class="cta-row only-store"><a class="btn btn-primary btn-lg js-store" href="#">${t.downloadLong}</a></div>
    <p class="note only-waitlist">${t.note}</p>
    <div class="hero-phones">
      <div class="phone top side" aria-hidden="true"><img src="${b}assets/app/progresso.jpg" alt=""></div>
      <div class="phone top"><img src="${b}assets/app/protocolos.jpg" alt="${t.altHome}"></div>
      <div class="phone top side" aria-hidden="true"><img src="${b}assets/app/protocolo.jpg" alt=""></div>
    </div>
  </div>
</section>

<section class="pain">
  <div class="wrap reveal">
    <h2>${t.painH}</h2>
    <p class="lead">${t.painLead}</p>
  </div>
</section>

<section class="block" id="como-funciona">
  <div class="wrap">
    <div class="head reveal">
      <h2>${t.howH}</h2>
      <p class="lead">${t.howLead}</p>
    </div>
    <div class="rows">${rows}
    </div>
  </div>
</section>

<section class="block" id="areas">
  <div class="wrap">
    <div class="head reveal">
      <h2>${t.areasH}</h2>
      <p class="lead">${t.areasLead}</p>
    </div>
    <div class="areas">
${t.areas.map(([img, name, line]) => `      <div class="area reveal"><img src="${b}assets/${img}.webp" alt="" loading="lazy"><div><h3>${name}</h3><p>${line}</p></div></div>`).join('\n')}
    </div>
  </div>
</section>

<section class="block" id="widgets">
  <div class="wrap">
    <div class="head reveal">
      <h2>${t.wH}</h2>
      <p class="lead">${t.wLead}</p>
    </div>
    <div class="widgets reveal" aria-hidden="true">
      <div class="widget"><p class="w-title">${t.w1}</p><div class="grid-days">${days}</div></div>
      <div class="widget"><p class="w-title">${t.w2}</p><p class="streak-n">23<small>${t.w2n}</small></p>
        <div><p class="w-check"><i class="on"></i>${t.w3[0]}</p><p class="w-check"><i></i>${t.w3[1]}</p></div></div>
    </div>
  </div>
</section>

<section class="block" id="perguntas">
  <div class="wrap">
    <div class="head reveal"><h2><em>${t.faqH}</em></h2></div>
    <div class="faq reveal">
${t.faq.map(([q, a]) => `      <details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}
    </div>
  </div>
</section>

<section class="final" id="lista">
  <div class="wrap reveal">
    <h2>${t.finalH}</h2>
    <p class="lead only-waitlist">${t.finalLead}</p>
    ${form('final')}
    <div class="cta-row only-store"><a class="btn btn-primary btn-lg js-store" href="#">${t.downloadLong}</a></div>
  </div>
</section>

</main>

<footer>
  <div class="wrap">
    <nav aria-label="${t.lang === 'en' ? 'Footer' : 'Rodapé'}">
${t.foot.map(([h, l]) => `      <a href="${h}">${l}</a>`).join('\n')}
      <a href="${t.other}" lang="${t.lang === 'en' ? 'pt-BR' : 'en'}">${t.otherName}</a>
    </nav>
    <span>© 2026 MyLifestyle</span>
  </div>
</footer>

</body>
</html>
`;
}

fs.writeFileSync(path.join(out, 'index.html'), page(T.en));
fs.mkdirSync(path.join(out, 'pt'), { recursive: true });
fs.writeFileSync(path.join(out, 'pt', 'index.html'), page(T.pt));
console.log('ok');
