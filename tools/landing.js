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

/* As cores das áreas na página (uma por área, como os pontos de categoria do app). */
const AREA_COLOR = { corpo: '#f97316', foco: '#a78bfa', trabalho: '#38bdf8', estudos: '#facc15', dinheiro: '#2bd475', rotina: '#f472b6' };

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
    alt: ['The Today screen: the streak, the week and today\'s tasks', 'The Protocols screen: three active protocols from different areas', 'The Progress screen: tasks from the last 30 days by area'],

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
    m1: [['Get lean', '30 days', 'Day 12 of 30', 40, 'corpo'], ['Deep work', 'ongoing', 'Day 76', 72, 'trabalho']],
    m2: [['Protein at 2 meals', true], ['8,000 steps', true], ['25 min of study', false]], m2s: 'day streak',
    m3: ['tasks', 'last 30 days'], m3a: [['Health', 38, 'corpo'], ['Studies', 24, 'estudos'], ['Work', 21, 'trabalho'], ['Focus', 13, 'foco']],

    feelKick: 'How it feels', feelH: 'Your life, <em>under control.</em>',
    feels: [
      ['A sense of control', 'Every area on one screen, so you know what matters today.'],
      ['No more feeling stuck', 'You see what changed, week by week, area by area.'],
      ['Planning without stress', 'The protocol already says what to do. You just do it.'],
      ['Fun to come back to', 'Milestones, cards and patterns make your progress satisfying to see.'],
    ],
    startCta: 'I want to start in January',

    screensKick: 'Inside the app', screensH: 'Meet <em>the app.</em>',
    screensNote: 'Screens from the current version.',
    screens: [
      ['inicio.jpg', 'Today', 'Every active protocol on one screen.'],
      ['protocolos.jpg', 'Protocols', 'Up to 4 at once, one per area.'],
      ['protocolo.jpg', 'A protocol', 'Your rhythm, day by day.'],
      ['progresso.jpg', 'Progress', 'The last 30 days, by area.'],
      ['concluidos.jpg', 'Completed', 'A metal card for each one you finish.'],
      ['estudio.jpg', 'Studio', 'Your real numbers, ready to post.'],
    ],

    featKick: 'Features', featH: 'Not another <em>habit tracker.</em>',
    featLead: 'It’s built around your goals in each area of life. And it isn’t a fitness app: the gym is one area among many.',
    vs: [
      ['Planners you build yourself', 'Hours setting up pages before you do anything.'],
      ['Habit trackers', 'Brush your teeth, drink water. Not your goals.'],
      ['Fitness apps', 'Great for the gym. Your life is more than the gym.'],
    ],
    vsMine: ['MyLifestyle', 'Ready-made protocols for every area, built around your goals, ready in minutes.'],
    areas: [['tema-health', 'Health', 'corpo'], ['tema-mind', 'Focus', 'foco'], ['tema-work', 'Work', 'trabalho'], ['tema-study', 'Studies', 'estudos'], ['tema-money', 'Money', 'dinheiro'], ['tema-grooming', 'Routine', 'rotina']],
    srcTitle: 'Ready-made, with sources', srcText: 'Start today with nothing to build. Every task says how to do it and where the idea comes from.',
    srcTask: 'Protein at 2 meals', srcHow: 'How to do it', srcHowText: 'Add a palm of protein to lunch and dinner.', srcWhy: 'Why it works', srcWhyText: '“When X happens, I do Y” plans helped more than just wanting to.', srcCite: 'Gollwitzer & Sheeran, 2006',
    shieldTitle: 'A bad day resets nothing', shieldText: 'Missed a day? One shield a week covers it, and your streak keeps going.', week: ['M', 'T', 'W', 'T', 'F', 'S', 'S'], shieldTag: 'Shield used',
    patTitle: 'Patterns the app finds for you', patText: 'The app learns from what you check and when: which task sets up a good day, and your weakest day of the week.',
    patHead: 'On days with a workout', patWith: 'With', patWithout: 'Without', patOf: 'of tasks done',
    medTitle: 'A milestone for today', medText: 'Small wins from the first day: your first flame, a day fully done, 7 days in a row.',
    meds: [['medalha-primeira-chama', 'First flame'], ['medalha-dia-fechado', 'Day done'], ['medalha-sete-dias-seguidos', '7 in a row']],
    cardTitle: 'Finish it. Keep it.', cardText: 'Each protocol you finish becomes a metal card in Completed, from Graphite to Black.',
    cardName: 'Get lean', cardMeta: '30 days · 100% rhythm', cardTier: 'Graphite',
    postTitle: 'Post your real numbers', postText: 'The Studio turns your own numbers into a sticker for a photo or a story.',
    wTitle: 'Widgets', wText: 'Check off tasks and see your streak on the Home Screen and the Lock Screen.',
    w1: 'Consistency', w2: 'Streak', w2n: 'days', w3: ['Protein at 2 meals', '6,000 steps'],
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
    alt: ['A tela Início: a sequência, a semana e as tarefas de hoje', 'A tela Protocolos: três protocolos ativos de áreas diferentes', 'A tela Progresso: as tarefas dos últimos 30 dias por área'],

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
    m1: [['Secar', '30 dias', 'Dia 12 de 30', 40, 'corpo'], ['Trabalho focado', 'contínuo', 'Dia 76', 72, 'trabalho']],
    m2: [['Proteína em 2 refeições', true], ['8.000 passos', true], ['25 min de estudo', false]], m2s: 'dias seguidos',
    m3: ['tarefas', 'últimos 30 dias'], m3a: [['Saúde', 38, 'corpo'], ['Estudos', 24, 'estudos'], ['Trabalho', 21, 'trabalho'], ['Foco', 13, 'foco']],

    feelKick: 'Como é usar', feelH: 'A sua vida, <em>sob controle.</em>',
    feels: [
      ['Sensação de controle', 'Todas as áreas numa tela só, e você sabe o que importa hoje.'],
      ['Chega de se sentir parado', 'Você vê o que mudou, semana a semana, área por área.'],
      ['Planejar sem estresse', 'O protocolo já diz o que fazer. Você só faz.'],
      ['Dá vontade de voltar', 'Marcos, cartões e padrões deixam o seu progresso gostoso de ver.'],
    ],
    startCta: 'Quero começar em janeiro',

    screensKick: 'Por dentro', screensH: 'Conheça <em>o app.</em>',
    screensNote: 'Telas da versão atual.',
    screens: [
      ['inicio.jpg', 'Início', 'Todos os protocolos ativos numa tela só.'],
      ['protocolos.jpg', 'Protocolos', 'Até 4 ao mesmo tempo, um por área.'],
      ['protocolo.jpg', 'Um protocolo', 'O seu ritmo, dia a dia.'],
      ['progresso.jpg', 'Progresso', 'Os últimos 30 dias, por área.'],
      ['concluidos.jpg', 'Concluídos', 'Um cartão de metal pra cada um que você termina.'],
      ['estudio.jpg', 'Estúdio', 'Os seus números de verdade, prontos pra postar.'],
    ],

    featKick: 'Recursos', featH: 'Não é mais um <em>app de hábitos.</em>',
    featLead: 'Ele é feito em volta das suas metas em cada área da vida. E não é um app de treino: a academia é uma área entre várias.',
    vs: [
      ['Planners que você monta', 'Horas montando páginas antes de fazer qualquer coisa.'],
      ['Apps de hábitos', 'Escovar os dentes, beber água. Não as suas metas.'],
      ['Apps de treino', 'Ótimos pra academia. A sua vida é mais que a academia.'],
    ],
    vsMine: ['MyLifestyle', 'Protocolos prontos pra cada área, feitos em volta das suas metas, prontos em minutos.'],
    areas: [['tema-health', 'Saúde', 'corpo'], ['tema-mind', 'Foco', 'foco'], ['tema-work', 'Trabalho', 'trabalho'], ['tema-study', 'Estudos', 'estudos'], ['tema-money', 'Dinheiro', 'dinheiro'], ['tema-grooming', 'Rotina', 'rotina']],
    srcTitle: 'Pronto, e com a fonte', srcText: 'Comece hoje sem montar nada. Cada tarefa diz como fazer e de onde vem a ideia.',
    srcTask: 'Proteína em 2 refeições', srcHow: 'Como fazer', srcHowText: 'Ponha uma palma de proteína no almoço e no jantar.', srcWhy: 'Por que funciona', srcWhyText: 'Planos do tipo “quando X acontecer, eu faço Y” ajudaram mais do que só querer.', srcCite: 'Gollwitzer & Sheeran, 2006',
    shieldTitle: 'Um dia ruim não zera nada', shieldText: 'Perdeu um dia? O escudo da semana cobre, e a sua sequência continua.', week: ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'], shieldTag: 'Escudo usado',
    patTitle: 'Padrões que o app acha pra você', patText: 'O app aprende com o que você marca e quando: qual tarefa puxa um dia bom e qual o seu dia mais fraco da semana.',
    patHead: 'Nos dias com treino', patWith: 'Com', patWithout: 'Sem', patOf: 'das tarefas feitas',
    medTitle: 'Um marco pra hoje', medText: 'Pequenas vitórias desde o 1º dia: a primeira chama, um dia fechado, 7 dias seguidos.',
    meds: [['medalha-primeira-chama', 'Primeira chama'], ['medalha-dia-fechado', 'Dia fechado'], ['medalha-sete-dias-seguidos', '7 seguidos']],
    cardTitle: 'Terminou? É seu.', cardText: 'Cada protocolo concluído vira um cartão de metal em Concluídos, do Grafite ao Preto.',
    cardName: 'Secar', cardMeta: '30 dias · 100% de ritmo', cardTier: 'Grafite',
    postTitle: 'Poste seus números de verdade', postText: 'O Estúdio transforma os seus números num adesivo pra foto ou pro story.',
    wTitle: 'Widgets', wText: 'Marque tarefas e veja a sequência na tela inicial e na tela bloqueada.',
    w1: 'Constância', w2: 'Sequência', w2n: 'dias', w3: ['Proteína em 2 refeições', '6.000 passos'],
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
  const bar = (pct, area) => `<i class="bar"><i style="width:${pct}%;background:${AREA_COLOR[area]}"></i></i>`;
  const total = t.m3a.reduce((s, a) => s + a[1], 0);
  // Constância do widget: 5 semanas × 7 dias, com alguns vazios (fixos, pra página não mudar a cada carga).
  const days = Array.from({ length: 35 }, (_, i) => `<i class="${[3, 9, 10, 17, 24, 30].includes(i) ? '' : 'on'}"></i>`).join('');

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
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..700&family=JetBrains+Mono:wght@500&display=swap">
  <link rel="stylesheet" href="${b}styles.css">
  <script defer src="${b}app.js"></script>
</head>
<body>
<a class="skip" href="#topo">${t.skip}</a>
<div class="cursor-light" aria-hidden="true"></div>

<!-- Gerado por tools/landing.js nas duas línguas (en na raiz, pt-BR em /pt/). Não edite este arquivo: mude o
     molde e rode "node tools/landing.js .". As telas em assets/app/ são provisórias: trocar pelas da conta de
     demonstração, as mesmas das capturas da loja. -->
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
  <div class="hero-phones">
    <figure class="phone side left tilt"><img src="${b}assets/app/inicio.jpg" alt="${t.alt[0]}" width="390" height="844"></figure>
    <figure class="phone center tilt"><img src="${b}assets/app/protocolos.jpg" alt="${t.alt[1]}" width="390" height="844"></figure>
    <figure class="phone side right tilt"><img src="${b}assets/app/progresso.jpg" alt="${t.alt[2]}" width="390" height="844"></figure>
  </div>
</section>

<section class="block" id="o-app">
  <div class="wrap">
    ${head(t.appKick, t.appH, t.appLead)}
    <div class="card spot areas-card reveal">
      <div class="mock m-areas" aria-hidden="true">
${t.areas.map(([img, name, a]) => `        <div class="area tilt" style="--c:${AREA_COLOR[a]}"><img src="${b}assets/${img}.webp" alt="" width="96" height="96" loading="lazy"><span>${name}</span></div>`).join('\n')}
      </div>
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
        <div class="mock m-protos" aria-hidden="true">
${t.m1.map(([n, len, day, pct, area]) => `          <div class="mrow"><div class="mrow-top"><b>${n}</b><span class="tag" style="--c:${AREA_COLOR[area]}">${len}</span></div>${bar(pct, area)}<small>${day}</small></div>`).join('\n')}
        </div>
      </article>
      <article class="card spot tilt step reveal">
        <p class="step-n">${t.step} 2</p><h3>${t.steps[1][0]}</h3><p>${t.steps[1][1]}</p>
        <div class="mock m-day" aria-hidden="true">
          <div class="streak"><img src="${b}assets/chama-1.webp" alt="" width="56" height="56" loading="lazy"><b>5</b><span>${t.m2s}</span></div>
${t.m2.map(([n, on]) => `          <p class="task${on ? ' on' : ''}"><i>${ICON.check}</i>${n}</p>`).join('\n')}
        </div>
      </article>
      <article class="card spot tilt step reveal">
        <p class="step-n">${t.step} 3</p><h3>${t.steps[2][0]}</h3><p>${t.steps[2][1]}</p>
        <div class="mock m-prog" aria-hidden="true">
          <p class="big">${total}<span> ${t.m3[0]}</span></p><small>${t.m3[1]}</small>
          <div class="stack">${t.m3a.map(([, n, a]) => `<i style="flex:${n};background:${AREA_COLOR[a]}"></i>`).join('')}</div>
          <ul>${t.m3a.map(([name, n, a]) => `<li><i style="background:${AREA_COLOR[a]}"></i>${name}<b>${n}</b></li>`).join('')}</ul>
        </div>
      </article>
    </div>
  </div>
</section>

<section class="block" id="telas">
  <div class="wrap">
    ${head(t.screensKick, t.screensH)}
  </div>
  <div class="gallery" tabindex="0" role="region" aria-label="${t.screensKick}">
${t.screens.map(([img, name, line]) => `    <figure class="shot">
      <div class="phone tilt"><img src="${b}assets/app/${img}" alt="${name}: ${line}" width="390" height="844" loading="lazy"></div>
      <figcaption><b>${name}</b><span>${line}</span></figcaption>
    </figure>`).join('\n')}
  </div>
  <div class="wrap"><p class="fine center">${t.screensNote}</p></div>
</section>

<section class="block" id="recursos">
  <div class="wrap">
    ${head(t.featKick, t.featH, t.featLead)}
    <div class="vs reveal">
${t.vs.map(([h, p]) => `      <div class="card vs-other"><h3>${h}</h3><p>${p}</p></div>`).join('\n')}
      <div class="card spot vs-mine"><span class="brand" aria-hidden="true">${LOGO}</span><h3>${t.vsMine[0]}</h3><p>${t.vsMine[1]}</p></div>
    </div>
    <div class="bento">
      <article class="card spot reveal">
        <div class="mock m-src" aria-hidden="true">
          <p class="task on"><i>${ICON.check}</i>${t.srcTask}</p>
          <div class="note-box"><small>${t.srcHow}</small><p>${t.srcHowText}</p></div>
          <div class="note-box"><small>${t.srcWhy}</small><p>${t.srcWhyText}</p><cite>${t.srcCite}</cite></div>
        </div>
        <div class="copy"><h3>${t.srcTitle}</h3><p>${t.srcText}</p></div>
      </article>
      <article class="card spot reveal">
        <div class="mock m-shield" aria-hidden="true">
          <div class="week">${t.week.map((d, i) => `<div class="day${i === 3 ? ' sh' : i < 6 ? ' on' : ' today'}"><i>${i === 3 ? ICON.shield : i < 6 ? ICON.check : ''}</i><span>${d}</span></div>`).join('')}</div>
          <p class="pill-tag"><i>${ICON.shield}</i>${t.shieldTag}</p>
        </div>
        <div class="copy"><h3>${t.shieldTitle}</h3><p>${t.shieldText}</p></div>
      </article>
      <article class="card spot reveal">
        <div class="mock m-pat" aria-hidden="true">
          <p class="mhead">${t.patHead}</p>
          <div class="cmp"><span>${t.patWith}</span><i class="bar"><i style="width:82%"></i></i><b>82%</b></div>
          <div class="cmp dim"><span>${t.patWithout}</span><i class="bar"><i style="width:61%"></i></i><b>61%</b></div>
          <small>${t.patOf}</small>
        </div>
        <div class="copy"><h3>${t.patTitle}</h3><p>${t.patText}</p></div>
      </article>
      <article class="card spot reveal">
        <div class="mock m-meds" aria-hidden="true">
${t.meds.map(([img, name]) => `          <figure><img src="${b}assets/${img}.webp" alt="" width="88" height="88" loading="lazy"><figcaption>${name}</figcaption></figure>`).join('\n')}
        </div>
        <div class="copy"><h3>${t.medTitle}</h3><p>${t.medText}</p></div>
      </article>
      <article class="card spot reveal">
        <div class="mock m-metal" aria-hidden="true">
          <div class="metal tilt"><span class="tier">${t.cardTier}</span>${LOGO}<b>${t.cardName}</b><small>${t.cardMeta}</small></div>
        </div>
        <div class="copy"><h3>${t.cardTitle}</h3><p>${t.cardText}</p></div>
      </article>
      <article class="card spot reveal">
        <div class="mock m-post" aria-hidden="true">
          <img src="${b}assets/sticker-semana.webp" alt="" width="160" height="160" loading="lazy">
          <img src="${b}assets/sticker-hoje.webp" alt="" width="160" height="160" loading="lazy">
        </div>
        <div class="copy"><h3>${t.postTitle}</h3><p>${t.postText}</p></div>
      </article>
      <article class="card spot wide reveal">
        <div class="copy"><h3>${t.wTitle}</h3><p>${t.wText}</p></div>
        <div class="mock m-widgets" aria-hidden="true">
          <div class="widget tilt"><p class="w-title">${t.w1}</p><div class="grid-days">${days}</div></div>
          <div class="widget tilt"><p class="w-title">${t.w2}</p><p class="streak-n">23<small>${t.w2n}</small></p>
            <p class="w-check on"><i>${ICON.check}</i>${t.w3[0]}</p><p class="w-check"><i></i>${t.w3[1]}</p></div>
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
${t.feels.map(([h, p]) => `      <div class="card spot feel reveal"><i>${ICON.check}</i><h3>${h}</h3><p>${p}</p></div>`).join('\n')}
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
