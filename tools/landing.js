// Gera index.html (en) e pt/index.html (pt-BR) do mylifestyle-site a partir de um molde só.
// Uso, na raiz do repositório: node tools/landing.js .
// A página não tem build: este arquivo só escreve os dois HTML, que vão para o git como estão.
//
// Dez/2026 (dono, 16/12): a estrutura segue a do pattrn.io (nav flutuante fixa, título em dois tons, três telas
// do app, passos, grade de cartões, CTA final, rodapé de links) e a ordem conta a história do onboarding do app:
// o que é o app (as áreas, até 4 protocolos) → como funciona em 3 passos → as telas → o que o diferencia de um app
// de hábitos → como é usar → o vídeo → as perguntas → suporte. Rodada 2 (dono, 16/12): "cancela esse negócio das
// dores, fala mais sobre o app", alinhado ao texto de posicionamento (jovens adultos, as "4 bocas do fogão", não é
// app de treino, lançamento em janeiro). As perguntas vêm da paywall (src/components/onboarding/PaywallMore.tsx,
// com o inglês do dicionário do app) mais três do posicionamento. Sem preço. No modo loja o botão vira o selo oficial
// da App Store, sem mudar (diretrizes de marketing da Apple), e o rodapé tem a nota de marca da Apple.
// Rodada 3 (dono, 16/12: "use as fontes do app", "só os elementos visuais e widgets diretos do app, os oficiais"):
// Bricolage Display nos títulos, Inter no texto, Geist Mono nos rótulos, as cores de src/theme/tokens.ts, e só
// artes do app (assets/art/mistura, assets/streak, assets/mascote, assets/moments, assets/welcome) e widgets
// recortados de capturas reais do iPhone. Nada de tela inventada em HTML. As telas do app entram quando existirem as
// capturas oficiais: assets/app/tela-<id>-<en|pt>.webp (ou tela-<id>.webp); enquanto não houver, o topo mostra as
// artes do "Pra você" e a seção das telas não aparece.
const fs = require('fs');
const path = require('path');
const out = process.argv[2];

const LOGO = '<svg viewBox="0 0 803 424" aria-hidden="true"><path fill="#FAFAFA" d="M 374 30 L 352 20 L 230 20 L 215 25 L 203 36 L 21 374 L 20 383 L 26 396 L 37 402 L 156 402 L 168 397 L 177 387 L 268 215 L 282 206 L 292 209 L 298 215 L 378 337 L 387 341 L 394 336 L 470 205 L 475 187 L 471 171 Z"/><path fill="#2BD475" d="M 726 24 L 715 20 L 619 20 L 602 26 L 594 34 L 489 205 L 397 365 L 393 384 L 402 398 L 413 403 L 714 403 L 727 399 L 738 389 L 780 312 L 782 302 L 778 291 L 764 282 L 633 282 L 622 271 L 622 262 L 734 50 L 735 38 Z"/></svg>';

const ICON = {
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5.5c0 4.4-3 8.2-7 9.5-4-1.3-7-5.1-7-9.5V6l7-3z" fill="currentColor"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14.5" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 10h16M9 3.5v4M15 3.5v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9z" fill="currentColor"/></svg>',
  bars: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 19V11M12 19V5M18 19v-6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
};

/* As cores das áreas, as do app (src/theme/tokens.ts: color.area e color.areaTone). */
const AREA_COLOR = { corpo: '#FB923C', foco: '#818CF8', trabalho: '#22D3EE', estudos: '#B5A3F2', dinheiro: '#60A5FA', rotina: '#F472B6' };
const AREA_TONE = { corpo: '#FED7AA', foco: '#C7D2FE', trabalho: '#A5F3FC', estudos: '#DDD6FE', dinheiro: '#BFDBFE', rotina: '#FBCFE8' };
const AREAS = ['corpo', 'foco', 'trabalho', 'estudos', 'dinheiro', 'rotina'];
/* As telas do app, na ordem da galeria (as três primeiras vão no topo). Só entram as que têm captura. */
const SCREEN_IDS = ['inicio', 'explorar', 'progresso', 'protocolo', 'padroes', 'concluidos', 'estudio'];
const shotFile = (id, lang) => [`tela-${id}-${lang}.webp`, `tela-${id}.webp`].find((f) => fs.existsSync(path.join(out, 'assets', 'app', f)));

const T = {
  en: {
    lang: 'en', base: '', other: 'pt/', otherLabel: 'PT', otherName: 'Português (Brasil)',
    title: 'MyLifestyle · Every area of your life, finally in one place',
    desc: 'Ready-made protocols for health, focus, work, studies, money and routine. Check off your day in a few taps and see the progress you couldn\'t see. Coming soon to iPhone.',
    skip: 'Skip to content',
    nav: ['How it works', 'Features', 'FAQ', 'Support'],
    notify: 'Get notified', download: 'Download',
    heroCta: 'Get notified at launch', badgeAlt: 'Download on the App Store',
    chip: 'Coming to iPhone in January', chipStore: 'Now on iPhone',
    h1: 'Every area of your life. <em>Finally in one place.</em>',
    lead: 'For young adults with a lot going on: body, studies, work, money and routine in one simple app. Pick ready-made protocols, check off your day in a few taps and finally see yourself evolve.',
    note: 'One email, on launch day. Nothing else.',

    appKick: 'What it is', appH: 'One app for <em>every area of your life.</em>',
    appLead: 'Training, studying, a first job or a side project, saving money, a routine that works. Life asks for everything at once, and keeping every burner on means something gets left behind. MyLifestyle puts it all on one screen.',
    facts: [
      ['Up to 4 at once', 'One protocol per area. You choose where your energy goes right now.'],
      ['Set up in minutes', 'A few questions and you start. No templates to build, no heavy tutorial.'],
      ['Goals, not chores', 'Each protocol has an aim, a length and weekly goals. The point is to move forward, not just keep a streak.'],
    ],

    howKick: 'How it works', howH: 'Pick. Check off. <em>See it add up.</em>',
    step: 'Step',
    steps: [
      ['Pick a protocol', 'Ready-made, with where each task comes from, or your own. One per area, up to 4 at once.'],
      ['Check off your day', 'Every area on one screen. A few taps and your streak lights up.'],
      ['See what changed', 'Progress adds it all up, and the app finds your patterns.'],
    ],
    objAlt: 'Three 7-day protocols in the app: a kettlebell for Health, books for Studies, a wallet for Money',
    w2Alt: 'The Today widget on the iPhone Home Screen: two tasks, one checked',
    w3Alt: 'The Streak widget: 6 days, done today',

    feelKick: 'How it feels', feelH: 'Your life, <em>under control.</em>',
    feels: [
      ['A sense of control', 'Every area on one screen, so you know what matters today.'],
      ['No more feeling stuck', 'You see what changed, week by week, area by area.'],
      ['Planning without stress', 'The protocol already says what to do. You just do it.'],
      ['Fun to come back to', 'Milestones, cards and patterns make your progress satisfying to see.'],
    ],
    startCta: 'I want to start in January',

    screensKick: 'Inside the app', screensH: 'Meet <em>the app.</em>',
    screensNote: 'Screens from the current version, on an iPhone.',
    screens: {
      inicio: ['Today', 'Every active protocol on one screen.'],
      explorar: ['Explore', 'Ready-made protocols for each area.'],
      progresso: ['Progress', 'Everything you do adds up.'],
      protocolo: ['A protocol', 'Your rhythm, day by day.'],
      padroes: ['Patterns', 'What the app learns about you.'],
      concluidos: ['Completed', 'A metal card for each one you finish.'],
      estudio: ['Studio', 'Your real numbers, ready to post.'],
    },
    heroArt: [['corpo', 'Health'], ['estudos', 'Studies'], ['dinheiro', 'Money']],

    featKick: 'Features', featH: 'Not another <em>habit tracker.</em>',
    featLead: 'It’s built around your goals in each area of life. And it isn’t a fitness app: the gym is one area among many.',
    vs: [
      ['Planners you build yourself', 'Hours setting up pages before you do anything.'],
      ['Habit trackers', 'Brush your teeth, drink water. Not your goals.'],
      ['Fitness apps', 'Great for the gym. Your life is more than the gym.'],
    ],
    vsMine: ['MyLifestyle', 'Ready-made protocols for every area, built around your goals, ready in minutes.'],
    areas: ['Health', 'Focus', 'Work', 'Studies', 'Money', 'Routine'],
    srcTitle: 'Ready-made, with sources', srcText: 'Start today with nothing to build. Every task says how to do it and where the idea comes from.',
    shieldTitle: 'A bad day resets nothing', shieldText: 'Missed a day? One shield a week covers it, and your streak keeps going.',
    patTitle: 'Patterns the app finds for you', patText: 'The app learns from what you check and when: which task sets up a good day, and your weakest day of the week.',
    mascTitle: 'A mascot that grows with you', mascText: 'Keep your streak and a new mascot shows up every few days. Nine of them, from a tiny flame to a rocket.',
    masc: [['streak-1', 'Day 1'], ['streak-5', 'Day 12'], ['streak-9', 'Day 27']],
    cardTitle: 'Finish it. Keep it.', cardText: 'Each protocol you finish becomes a metal card in Completed, from Graphite to Black.',
    postTitle: 'Post your real numbers', postText: 'The Studio turns your own numbers into a sticker for a photo or a story.', postAlt: 'A study photo with the This week sticker from the Studio',
    wTitle: 'Widgets', wText: 'Check off tasks and see your streak on the Home Screen and the Lock Screen. These are real widgets on an iPhone.',
    wAlt: ['The Deep Focus protocol widget: 2 of 2 tasks', 'The Streak widget: 5 days and the next task'],
    sciKick: 'The ideas behind the app',
    sci: [['66 days', 'The typical time for a daily action to become automatic. Missing one day didn’t undo it.', 'Lally et al., 2010'], ['43%', 'Of everyday actions were done out of habit, while people thought about something else.', 'Wood, Quinn & Kashy, 2002'], ['138 studies', 'Tracking your own progress helped people reach their goal, more so when it was recorded.', 'Harkin et al., 2016']],
    sciNote: 'These studies are the ideas behind the app. None of them tested MyLifestyle.',

    videoKick: 'Video', videoH: 'See the app <em>in a minute.</em>', videoSoon: 'The demo video is coming soon.',

    faqKick: 'Frequently asked questions', faqH: 'Before you <em>decide.</em>',
    faq: [
      ['When does it launch?', 'In January 2027, on iPhone, in English and Brazilian Portuguese, in the US and Brazil. Leave your email and we’ll let you know on launch day.'],
      ['Is it a fitness app?', 'No. The gym is one area among many: health, focus, work, studies, money and routine. Each protocol is built around a goal in one of them.'],
      ['How long does it take to start?', 'A few minutes. You answer a few questions, create your account and pick ready-made protocols, or build your own. No templates to set up and no heavy tutorial.'],
      ['How does the free trial work?', 'The 7 free days come with the yearly plan. You pay nothing to start. If you don’t cancel, the yearly price is charged on day 7 and it renews every year. With notifications on, we remind you on day 5. The App Store gives one free trial per Apple ID.'],
      ['How do I cancel?', 'Anytime: in your iPhone Settings › your name › Subscriptions, or in the app at Menu › Subscription. Cancel at least 24 hours before it renews and you won’t be charged again. You keep access until the end of the period you paid for, or of the trial.'],
      ['What is a protocol?', 'A set of daily tasks and weekly goals for one area of your life, like body, studies or money, with an aim and a length: 7 days, 30 days or more, or ongoing. You can have up to 4 active at once.'],
      ['Do I need a protocol? Can’t I just add my own tasks?', 'Every task lives inside a protocol: that’s how the app shows your progress by area. But it doesn’t have to be one of ours. Create your own protocol with your own tasks, or start from a ready-made one and change what you want.'],
      ['What’s the difference between the plans?', 'Yearly: 7 days free, then billed once a year. Monthly: billed from the start and every month, no trial. Lifetime: one payment, no renewal, for as long as MyLifestyle is offered on the App Store. All three unlock the same app.'],
      ['What happens to my data?', 'Your protocols and checks are saved to your account, so you don’t lose them when you change phones. No ads, no selling your data, no tracking across other apps. In Menu you can export everything or delete your account; it’s erased right away (backups clear within 30 days).'],
      ['I already paid, or changed phones. Now what?', 'Tap Restore purchase on the plans screen in the app. The purchase belongs to your Apple ID, so it comes back on any iPhone signed in to it.'],
      ['Which phone does it work on?', 'iPhone. The widgets work on the Home Screen and the Lock Screen.'],
    ],
    helpH: 'Still have a question?', helpText: 'Write to us and a person answers.', helpSupport: 'Support center',
    legalLine: 'Subscriptions renew automatically until cancelled. By subscribing you agree to the <a href="terms/">Terms of Use</a> and the <a href="privacy/">Privacy Policy</a>.',

    finalH: 'This is the year. <em>Every area, one place.</em>',
    finalLead: 'Coming to iPhone in January. Leave your email and we’ll let you know on launch day.',
    email: 'Your email',
    foot: [['privacy/', 'Privacy'], ['terms/', 'Terms'], ['support/', 'Support'], ['support/#delete', 'Delete account'], ['mailto:support@mylifestyle.pro', 'Contact']],
    tm: 'Apple, iPhone and App Store are trademarks of Apple Inc., registered in the U.S. and other countries.',
  },
  pt: {
    lang: 'pt-BR', base: '../', other: '../', otherLabel: 'EN', otherName: 'English',
    title: 'MyLifestyle · Todas as áreas da sua vida, enfim num lugar só',
    desc: 'Protocolos prontos pra saúde, foco, trabalho, estudos, dinheiro e rotina. Marque o dia em poucos toques e veja o progresso que você não via. Em breve no iPhone.',
    skip: 'Pular para o conteúdo',
    nav: ['Como funciona', 'Recursos', 'Perguntas', 'Suporte'],
    notify: 'Me avise', download: 'Baixar',
    heroCta: 'Me avise no lançamento', badgeAlt: 'Baixar na App Store',
    chip: 'Chega no iPhone em janeiro', chipStore: 'Já no iPhone',
    h1: 'Todas as áreas da sua vida. <em>Enfim num lugar só.</em>',
    lead: 'Pra quem tem muita coisa acontecendo ao mesmo tempo: corpo, estudos, trabalho, dinheiro e rotina num app só. Escolha protocolos prontos, marque o dia em poucos toques e, enfim, veja você evoluir.',
    note: 'Um e-mail só, no dia do lançamento. Mais nada.',

    appKick: 'O que é', appH: 'Um app pra <em>todas as áreas da sua vida.</em>',
    appLead: 'Treinar, estudar, o primeiro emprego ou um projeto paralelo, guardar dinheiro, uma rotina que funciona. A vida pede tudo ao mesmo tempo, e manter todas as bocas do fogão acesas faz alguma coisa ficar pra trás. O MyLifestyle põe tudo numa tela só.',
    facts: [
      ['Até 4 ao mesmo tempo', 'Um protocolo por área. Você escolhe pra onde vai a sua energia agora.'],
      ['Pronto em minutos', 'Algumas perguntas e você começa. Nada pra montar, sem tutorial pesado.'],
      ['Metas, não tarefinhas', 'Cada protocolo tem um objetivo, uma duração e metas da semana. A ideia é avançar, não só manter a sequência.'],
    ],

    howKick: 'Como funciona', howH: 'Escolha. Marque. <em>Veja somar.</em>',
    step: 'Passo',
    steps: [
      ['Escolha um protocolo', 'Pronto, com a origem de cada tarefa, ou o seu. Um por área, até 4 ao mesmo tempo.'],
      ['Marque o seu dia', 'Todas as áreas numa tela só. Poucos toques e a sequência acende.'],
      ['Veja o que mudou', 'O Progresso soma tudo, e o app acha os seus padrões.'],
    ],
    objAlt: 'Três protocolos de 7 dias no app: um kettlebell pra Saúde, livros pra Estudos, uma carteira pra Dinheiro',
    w2Alt: 'O widget Hoje na tela inicial do iPhone: duas tarefas, uma marcada',
    w3Alt: 'O widget Sequência: 6 dias, feito hoje',

    feelKick: 'Como é usar', feelH: 'A sua vida, <em>sob controle.</em>',
    feels: [
      ['Sensação de controle', 'Todas as áreas numa tela só, e você sabe o que importa hoje.'],
      ['Chega de se sentir parado', 'Você vê o que mudou, semana a semana, área por área.'],
      ['Planejar sem estresse', 'O protocolo já diz o que fazer. Você só faz.'],
      ['Dá vontade de voltar', 'Marcos, cartões e padrões deixam o seu progresso gostoso de ver.'],
    ],
    startCta: 'Quero começar em janeiro',

    screensKick: 'Por dentro', screensH: 'Conheça <em>o app.</em>',
    screensNote: 'Telas da versão atual, num iPhone.',
    screens: {
      inicio: ['Início', 'Todos os protocolos ativos numa tela só.'],
      explorar: ['Explorar', 'Protocolos prontos pra cada área.'],
      progresso: ['Progresso', 'Tudo o que você faz se soma.'],
      protocolo: ['Um protocolo', 'O seu ritmo, dia a dia.'],
      padroes: ['Padrões', 'O que o app aprende sobre você.'],
      concluidos: ['Concluídos', 'Um cartão de metal pra cada um que você termina.'],
      estudio: ['Estúdio', 'Os seus números de verdade, prontos pra postar.'],
    },
    heroArt: [['corpo', 'Saúde'], ['estudos', 'Estudos'], ['dinheiro', 'Dinheiro']],

    featKick: 'Recursos', featH: 'Não é mais um <em>app de hábitos.</em>',
    featLead: 'Ele é feito em volta das suas metas em cada área da vida. E não é um app de treino: a academia é uma área entre várias.',
    vs: [
      ['Planners que você monta', 'Horas montando páginas antes de fazer qualquer coisa.'],
      ['Apps de hábitos', 'Escovar os dentes, beber água. Não as suas metas.'],
      ['Apps de treino', 'Ótimos pra academia. A sua vida é mais que a academia.'],
    ],
    vsMine: ['MyLifestyle', 'Protocolos prontos pra cada área, feitos em volta das suas metas, prontos em minutos.'],
    areas: ['Saúde', 'Foco', 'Trabalho', 'Estudos', 'Dinheiro', 'Rotina'],
    srcTitle: 'Pronto, e com a fonte', srcText: 'Comece hoje sem montar nada. Cada tarefa diz como fazer e de onde vem a ideia.',
    shieldTitle: 'Um dia ruim não zera nada', shieldText: 'Perdeu um dia? O escudo da semana cobre, e a sua sequência continua.',
    patTitle: 'Padrões que o app acha pra você', patText: 'O app aprende com o que você marca e quando: qual tarefa puxa um dia bom e qual o seu dia mais fraco da semana.',
    mascTitle: 'Um mascote que cresce com você', mascText: 'Mantenha a sequência e um mascote novo aparece a cada poucos dias. São nove, de uma chaminha até o foguete.',
    masc: [['streak-1', 'Dia 1'], ['streak-5', 'Dia 12'], ['streak-9', 'Dia 27']],
    cardTitle: 'Terminou? É seu.', cardText: 'Cada protocolo concluído vira um cartão de metal em Concluídos, do Grafite ao Preto.',
    postTitle: 'Poste seus números de verdade', postText: 'O Estúdio transforma os seus números num adesivo pra foto ou pro story.', postAlt: 'Uma foto de estudo com o adesivo Semana do Estúdio',
    wTitle: 'Widgets', wText: 'Marque tarefas e veja a sequência na tela inicial e na tela bloqueada. Estes são os widgets de verdade, num iPhone.',
    wAlt: ['O widget do protocolo Deep Focus: 2 de 2 tarefas', 'O widget Sequência: 5 dias e a próxima tarefa'],
    sciKick: 'As ideias por trás do app',
    sci: [['66 dias', 'O tempo típico para uma ação diária ficar automática. Perder um dia não desfez nada.', 'Lally et al., 2010'], ['43%', 'Das ações do dia a dia eram feitas por hábito, enquanto a pessoa pensava em outra coisa.', 'Wood, Quinn & Kashy, 2002'], ['138 estudos', 'Acompanhar o próprio progresso ajudou a chegar ao objetivo, mais ainda quando ficava registrado.', 'Harkin et al., 2016']],
    sciNote: 'Estes estudos são as ideias por trás do app. Nenhum deles testou o MyLifestyle.',

    videoKick: 'Vídeo', videoH: 'Veja o app <em>em 1 minuto.</em>', videoSoon: 'O vídeo de demonstração chega em breve.',

    faqKick: 'Perguntas frequentes', faqH: 'Antes de <em>decidir.</em>',
    faq: [
      ['Quando lança?', 'Em janeiro de 2027, no iPhone, em inglês e em português, nos EUA e no Brasil. Deixe o seu e-mail e a gente avisa no dia do lançamento.'],
      ['É um app de treino?', 'Não. A academia é uma área entre várias: saúde, foco, trabalho, estudos, dinheiro e rotina. Cada protocolo é feito em volta de uma meta numa delas.'],
      ['Quanto tempo leva pra começar?', 'Poucos minutos. Você responde algumas perguntas, cria a conta e escolhe protocolos prontos, ou monta os seus. Nada pra configurar e sem tutorial pesado.'],
      ['Como funciona o teste grátis?', 'Os 7 dias grátis vêm no plano anual. Pra começar você não paga nada. Se não cancelar, o valor do anual é cobrado no 7º dia e renova todo ano. Com as notificações ligadas, a gente avisa no 5º dia. A App Store dá um teste grátis por Apple ID.'],
      ['Como eu cancelo?', 'Quando quiser: nos Ajustes do iPhone › seu nome › Assinaturas, ou no app em Menu › Assinatura. Cancele até 24 horas antes da renovação e não há nova cobrança. O acesso continua até o fim do período pago, ou do teste.'],
      ['O que é um protocolo?', 'Um conjunto de tarefas do dia e metas da semana para uma área da sua vida, como corpo, estudos ou dinheiro, com um objetivo e uma duração: 7 dias, 30 dias ou mais, ou contínuo. Dá pra ter até 4 ativos ao mesmo tempo.'],
      ['Preciso de um protocolo? Não dá pra só pôr as minhas tarefas?', 'Toda tarefa mora dentro de um protocolo: é assim que o app mostra o seu progresso por área. Mas ele não precisa ser um dos nossos. Crie o seu protocolo com as suas tarefas, ou comece de um pronto e mude o que quiser.'],
      ['Qual a diferença entre os planos?', 'Anual: 7 dias grátis, depois uma cobrança por ano. Mensal: cobrado desde o início e todo mês, sem teste. Vitalício: um pagamento só, sem renovação, enquanto o MyLifestyle estiver na App Store. Os três liberam o mesmo app.'],
      ['O que acontece com os meus dados?', 'Seus protocolos e checks ficam guardados na sua conta, para você não perder nada ao trocar de celular. Sem anúncios, sem vender seus dados, sem rastrear você em outros apps. No Menu dá pra exportar tudo ou excluir a conta; ela é apagada na hora (as cópias de segurança somem em até 30 dias).'],
      ['Já paguei ou troquei de celular. E agora?', 'Na tela de planos do app, toque em Restaurar compra. A compra é do seu Apple ID, então volta em qualquer iPhone com ele.'],
      ['Funciona em qual celular?', 'No iPhone. Os widgets funcionam na tela inicial e na tela bloqueada.'],
    ],
    helpH: 'Ficou alguma dúvida?', helpText: 'Escreva pra gente e uma pessoa responde.', helpSupport: 'Central de suporte',
    legalLine: 'A assinatura renova sozinha até ser cancelada. Ao assinar, você aceita os <a href="../termos/">Termos de Uso</a> e a <a href="../privacidade/">Política de Privacidade</a>.',

    finalH: 'Este é o ano. <em>Todas as áreas, num lugar só.</em>',
    finalLead: 'Chega no iPhone em janeiro. Deixe o seu e-mail e a gente avisa no dia do lançamento.',
    email: 'Seu e-mail',
    foot: [['../privacidade/', 'Privacidade'], ['../termos/', 'Termos'], ['../support/', 'Suporte'], ['../support/#delete', 'Excluir conta'], ['mailto:support@mylifestyle.pro', 'Contato']],
    tm: 'Apple, iPhone e App Store são marcas da Apple Inc., registradas nos EUA e em outros países.',
  },
};

function page(t) {
  const b = t.base;
  const en = t.lang === 'en';
  const head = (kick, h, lead) => `<div class="head reveal"><p class="kick">${kick}</p><h2>${h}</h2>${lead ? `<p class="lead">${lead}</p>` : ''}</div>`;
  const badge = `<a class="store-badge js-store only-store" href="#"><img src="https://tools.applemediaservices.com/api/badges/download-on-the-app-store/black/${en ? 'en-us' : 'pt-br'}" alt="${t.badgeAlt}" width="168" height="56"></a>`;
  const cta = (label, place, extra = '') => `<a class="btn btn-primary magnetic js-cta only-waitlist${extra}" href="#lista" data-place="${place}"><span>${label}</span></a>${badge}`;
  const form = (place) => `<form class="waitlist only-waitlist" data-place="${place}" novalidate>
      <label class="sr-only" for="email-${place}">${t.email}</label>
      <input id="email-${place}" type="email" name="email" autocomplete="email" inputmode="email" placeholder="${t.email}" required>
      <button class="btn btn-primary magnetic" type="submit"><span>${t.notify}</span></button>
      <p class="form-msg" role="status" aria-live="polite"></p>
    </form>`;
  const L = en ? 'en' : 'pt';
  const art = (name) => `${b}assets/app/${name}.webp`;
  const shots = SCREEN_IDS.map((id) => [id, shotFile(id, L)]).filter(([, f]) => f);
  const heroShots = ['inicio', 'explorar', 'progresso'].map((id) => shots.find(([k]) => k === id)).filter(Boolean);
  const phone = ([id, f], cls, lazy) => `<figure class="phone ${cls} tilt"><img src="${b}assets/app/${f}" alt="${t.screens[id][0]}: ${t.screens[id][1]}" width="390" height="844"${lazy ? ' loading="lazy"' : ''}></figure>`;
  // O topo: três telas do app quando houver as capturas oficiais; até lá, as artes do "Pra você" do Explorar.
  const heroVisual = heroShots.length === 3
    ? `<div class="hero-phones">
    ${phone(heroShots[0], 'side left')}
    ${phone(heroShots[1], 'center')}
    ${phone(heroShots[2], 'side right')}
  </div>`
    : `<div class="hero-art">
${t.heroArt.map(([a, name], i) => `    <figure class="art-card tilt ${['left', 'center', 'right'][i]}"><img src="${art('heroi-' + a)}" alt="" width="960" height="537"><figcaption><i style="background:${AREA_COLOR[a]}"></i>${name}</figcaption></figure>`).join('\n')}
  </div>`;

  return `<!doctype html>
<html lang="${t.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#000000">
  <title>${t.title}</title>
  <meta name="description" content="${t.desc}">
  <link rel="canonical" href="https://mylifestyle.pro/${en ? '' : 'pt/'}">
  <link rel="alternate" hreflang="en" href="https://mylifestyle.pro/">
  <link rel="alternate" hreflang="pt-BR" href="https://mylifestyle.pro/pt/">
  <link rel="alternate" hreflang="x-default" href="https://mylifestyle.pro/">
  <link rel="icon" href="${b}favicon.ico">
  <link rel="apple-touch-icon" href="${b}apple-touch-icon.png">
  <!-- No lançamento: descomentar e trocar o id pelo público da App Store (o do App Store Connect é 6845577481; conferir).
  <meta name="apple-itunes-app" content="app-id=0000000000">
  -->
  <meta property="og:title" content="${t.title}">
  <meta property="og:description" content="${t.desc}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://mylifestyle.pro/${en ? '' : 'pt/'}">
  <meta property="og:image" content="https://mylifestyle.pro/assets/og-${en ? 'en' : 'pt'}.png">
  <meta property="og:site_name" content="MyLifestyle">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" href="${b}assets/fonts/BricolageDisplay_800ExtraBold.ttf" as="font" type="font/ttf" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap">
  <link rel="stylesheet" href="${b}styles.css">
  <script defer src="${b}app.js"></script>
</head>
<body>
<a class="skip" href="#topo">${t.skip}</a>
<div class="cursor-light" aria-hidden="true"></div>

<!-- Gerado por tools/landing.js nas duas línguas (en na raiz, pt-BR em /pt/). Não edite este arquivo: mude o
     molde e rode "node tools/landing.js .". As imagens em assets/app/ são do app (as artes e widgets
     recortados de capturas reais do iPhone). As telas entram como assets/app/tela-<id>-<en|pt>.webp. -->
<header class="nav">
  <div class="pill">
    <a class="brand" href="#topo" aria-label="MyLifestyle">${LOGO}<span>MyLifestyle</span></a>
    <nav class="nav-links" aria-label="${en ? 'Sections' : 'Seções'}">
      <a href="#como-funciona">${t.nav[0]}</a>
      <a href="#recursos">${t.nav[1]}</a>
      <a href="#perguntas">${t.nav[2]}</a>
      <a href="${b}support/">${t.nav[3]}</a>
    </nav>
    <a class="lang" href="${t.other}" hreflang="${en ? 'pt-BR' : 'en'}" lang="${en ? 'pt-BR' : 'en'}" aria-label="${t.otherName}">${t.otherLabel}</a>
    <a class="btn btn-primary btn-sm magnetic js-cta only-waitlist" href="#lista" data-place="nav"><span>${t.notify}</span></a>
    <a class="btn btn-primary btn-sm magnetic js-store only-store" href="#"><span>${t.download}</span></a>
  </div>
</header>

<main id="topo">

<section class="hero">
  <div class="wrap">
    <p class="chip"><span class="dot"></span><span class="only-waitlist">${t.chip}</span><span class="only-store">${t.chipStore}</span></p>
    <h1>${t.h1}</h1>
    <p class="lead">${t.lead}</p>
    <div class="cta-row">${cta(t.heroCta, 'hero', ' btn-lg')}</div>
    <p class="note only-waitlist">${t.note}</p>
  </div>
  ${heroVisual}
</section>

<section class="block" id="o-app">
  <div class="wrap">
    ${head(t.appKick, t.appH, t.appLead)}
    <div class="areas reveal">
${AREAS.map((a, i) => `      <figure class="area tilt"><img src="${art('pessoa-' + a)}" alt="" width="720" height="484" loading="lazy"><figcaption><i style="background:${AREA_COLOR[a]}"></i>${t.areas[i]}</figcaption></figure>`).join('\n')}
    </div>
    <div class="facts">
${t.facts.map(([h, p], i) => `      <div class="card spot fact reveal"><p class="fact-n">0${i + 1}</p><h3>${h}</h3><p>${p}</p></div>`).join('\n')}
    </div>
  </div>
</section>

<section class="block" id="como-funciona">
  <div class="wrap">
    ${head(t.howKick, t.howH)}
    <ol class="steps-rail reveal" aria-hidden="true">
${t.steps.map((_, i) => `      <li>${t.step} ${i + 1}</li>`).join('\n')}
    </ol>
    <div class="steps">
      <article class="card spot tilt step reveal">
        <p class="step-n">${t.step} 1</p><h3>${t.steps[0][0]}</h3><p>${t.steps[0][1]}</p>
        <div class="visual objs" role="img" aria-label="${t.objAlt}">
${[['kettlebell', 'corpo'], ['livros', 'estudos'], ['carteira', 'dinheiro']].map(([o, a]) => `          <span style="background:${AREA_TONE[a]}"><img src="${art(o)}" alt="" width="440" height="440" loading="lazy"></span>`).join('\n')}
        </div>
      </article>
      <article class="card spot tilt step reveal">
        <p class="step-n">${t.step} 2</p><h3>${t.steps[1][0]}</h3><p>${t.steps[1][1]}</p>
        <div class="visual"><img class="widget-img" src="${art('w-hoje')}" alt="${t.w2Alt}" width="492" height="490" loading="lazy"></div>
      </article>
      <article class="card spot tilt step reveal">
        <p class="step-n">${t.step} 3</p><h3>${t.steps[2][0]}</h3><p>${t.steps[2][1]}</p>
        <div class="visual"><img class="widget-img" src="${art('w-sequencia')}" alt="${t.w3Alt}" width="492" height="490" loading="lazy"></div>
      </article>
    </div>
  </div>
</section>

${shots.length ? `<section class="block" id="telas">
  <div class="wrap">
    ${head(t.screensKick, t.screensH)}
  </div>
  <div class="gallery" tabindex="0" role="region" aria-label="${t.screensKick}">
${shots.map(([id, f]) => `    <figure class="shot">
      <div class="phone tilt"><img src="${b}assets/app/${f}" alt="${t.screens[id][0]}: ${t.screens[id][1]}" width="390" height="844" loading="lazy"></div>
      <figcaption><b>${t.screens[id][0]}</b><span>${t.screens[id][1]}</span></figcaption>
    </figure>`).join('\n')}
  </div>
  <div class="wrap"><p class="fine center">${t.screensNote}</p></div>
</section>

` : ''}<section class="block" id="recursos">
  <div class="wrap">
    ${head(t.featKick, t.featH, t.featLead)}
    <div class="vs reveal">
${t.vs.map(([h, p]) => `      <div class="card vs-other"><h3>${h}</h3><p>${p}</p></div>`).join('\n')}
      <div class="card spot vs-mine"><span class="brand" aria-hidden="true">${LOGO}</span><h3>${t.vsMine[0]}</h3><p>${t.vsMine[1]}</p></div>
    </div>
    <div class="bento">
      <article class="card spot reveal">
        <div class="visual"><img class="art-wide" src="${art('lockin30')}" alt="" width="960" height="537" loading="lazy"></div>
        <div class="copy"><h3>${t.srcTitle}</h3><p>${t.srcText}</p></div>
      </article>
      <article class="card spot reveal">
        <div class="visual"><img class="mascot" src="${art('estado-escudo')}" alt="" width="360" height="549" loading="lazy"></div>
        <div class="copy"><h3>${t.shieldTitle}</h3><p>${t.shieldText}</p></div>
      </article>
      <article class="card spot reveal">
        <div class="visual"><img class="mascot" src="${art('pose-lupa')}" alt="" width="360" height="360" loading="lazy"></div>
        <div class="copy"><h3>${t.patTitle}</h3><p>${t.patText}</p></div>
      </article>
      <article class="card spot reveal">
        <div class="visual levels">
${t.masc.map(([img, d]) => `          <figure><img src="${art(img)}" alt="" width="360" height="360" loading="lazy"><figcaption>${d}</figcaption></figure>`).join('\n')}
        </div>
        <div class="copy"><h3>${t.mascTitle}</h3><p>${t.mascText}</p></div>
      </article>
      <article class="card spot reveal">
        <div class="visual"><img class="mascot" src="${art('protocolo-concluido')}" alt="" width="560" height="560" loading="lazy"></div>
        <div class="copy"><h3>${t.cardTitle}</h3><p>${t.cardText}</p></div>
      </article>
      <article class="card spot reveal">
        <div class="visual post" role="img" aria-label="${t.postAlt}">
          <img src="${art('foto-estudo')}" alt="" width="540" height="960" loading="lazy">
          <img class="sticker" src="${art(en ? 'sticker-semana-en' : 'sticker-semana')}" alt="" width="420" height="288" loading="lazy">
        </div>
        <div class="copy"><h3>${t.postTitle}</h3><p>${t.postText}</p></div>
      </article>
      <article class="card spot wide reveal">
        <div class="copy"><h3>${t.wTitle}</h3><p>${t.wText}</p></div>
        <div class="visual widgets">
          <img class="widget-img tilt" src="${art('w-protocolo')}" alt="${t.wAlt[0]}" width="492" height="490" loading="lazy">
          <img class="widget-img tilt" src="${art('w-sequencia-5')}" alt="${t.wAlt[1]}" width="492" height="490" loading="lazy">
        </div>
      </article>
    </div>
    <div class="science reveal">
      <p class="kick center">${t.sciKick}</p>
      <div class="sci">
${t.sci.map(([fig, say, cite]) => `        <div class="card spot"><p class="fig">${fig}</p><p>${say}</p><cite>${cite}</cite></div>`).join('\n')}
      </div>
      <p class="fine center">${t.sciNote}</p>
    </div>
  </div>
</section>

<section class="block" id="como-e">
  <div class="wrap">
    ${head(t.feelKick, t.feelH)}
    <div class="feels">
${t.feels.map(([h, p]) => `      <div class="card spot feel reveal"><h3>${h}</h3><p>${p}</p></div>`).join('\n')}
    </div>
    <div class="cta-row reveal">${cta(t.startCta, 'feel', ' btn-lg')}</div>
  </div>
</section>

<section class="block" id="video">
  <div class="wrap">
    ${head(t.videoKick, t.videoH)}
    <!-- O VÍDEO DE DEMONSTRAÇÃO. Quando estiver pronto: salve em assets/demo.mp4 (e um pôster em assets/demo.jpg) e troque o
         <div class="video-slot"> abaixo por:
         <div class="video-slot card"><video id="ad" data-src="${b}assets/demo.mp4" poster="${b}assets/demo.jpg" playsinline muted loop preload="none"></video>
         <button id="sound" class="btn btn-ghost btn-sm" type="button" aria-pressed="false">${en ? 'Sound on' : 'Ligar o som'}</button></div>
         O app.js já toca o vídeo quando ele aparece na tela e cuida do botão de som. Vídeo em pé (9:16)? Some "vertical" à classe. -->
    <div class="video-slot card spot reveal" role="img" aria-label="${t.videoSoon}">
      <span class="play">${ICON.play}</span>
      <p>${t.videoSoon}</p>
    </div>
  </div>
</section>

<section class="block" id="perguntas">
  <div class="wrap narrow">
    ${head(t.faqKick, t.faqH)}
    <div class="faq reveal">
${t.faq.map(([q, a]) => `      <details><summary>${q}<i>${ICON.plus}</i></summary><p>${a}</p></details>`).join('\n')}
    </div>
    <div class="card spot help reveal">
      <div><h3>${t.helpH}</h3><p>${t.helpText}</p></div>
      <div class="help-links">
        <a class="btn btn-ghost" href="mailto:support@mylifestyle.pro">support@mylifestyle.pro</a>
        <a class="btn btn-ghost" href="${b}support/">${t.helpSupport} ${ICON.arrow}</a>
      </div>
    </div>
    <p class="fine legal">${t.legalLine}</p>
  </div>
</section>

<section class="final" id="lista">
  <div class="wrap reveal">
    <h2>${t.finalH}</h2>
    <p class="lead only-waitlist">${t.finalLead}</p>
    ${form('final')}
    <div class="cta-row only-store">${badge}</div>
  </div>
</section>

</main>

<footer>
  <div class="wrap">
    <nav aria-label="${en ? 'Footer' : 'Rodapé'}">
${t.foot.map(([h, l]) => `      <a href="${h}">${l}</a>`).join('\n')}
    </nav>
    <p class="copy-line"><span class="brand" aria-hidden="true">${LOGO}</span>© 2026 MyLifestyle</p>
    <p class="langs"><a href="${b}"${en ? ' aria-current="page"' : ''} lang="en" hreflang="en">English</a><a href="${b}pt/"${en ? '' : ' aria-current="page"'} lang="pt-BR" hreflang="pt-BR">Português (Brasil)</a></p>
    <p class="tm">${t.tm}</p>
  </div>
</footer>

</body>
</html>
`;
}

fs.writeFileSync(path.join(out, 'index.html'), page(T.en));
fs.mkdirSync(path.join(out, 'pt', ''), { recursive: true });
fs.writeFileSync(path.join(out, 'pt', 'index.html'), page(T.pt));
console.log('ok');
