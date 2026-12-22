// Gera index.html (en) e pt/index.html (pt-BR) do mylifestyle-site a partir de um molde só.
// Uso, na raiz do repositório: node tools/landing.js .
// Prévia de outra paleta (não vai pro git): node tools/landing.js . <tema> <nome>  → escreve <nome>.html (en) na raiz.
// A página não tem build: este arquivo só escreve os HTML, que vão para o git como estão.
//
// 4ª rodada (dono, 16/12/2026): "gostei desse strip streaks, bem clean, quero algo nesse formato, igual ele faz o
// contraste laranja e branco, pode ser o verde esmeralda do app com branco, algumas seções em preto". O formato do
// streaksapp.com: faixas de cor cheia alternando com branco e um verde bem claro, cada recurso numa faixa com um
// iPhone só ao lado do texto (o lado alterna), os widgets numa faixa preta, uma grade "e tem mais", e o fechamento
// com o ícone e o botão. Pedidos da rodada anterior que continuam: inglês primeiro (a raiz é inglês, /pt/ é a
// segunda língua), 3 iPhones com 3 telas diferentes no topo, as áreas pequenas (só os exemplos de tarefa), 3 ou 4
// recursos, nada de mascote e objeto repetidos.
// As telas são as capturas oficiais do app com os dados de demonstração (22/12/2026: os padrões novos,
// as imagens em grafite e os widgets sem porcentagem). As telas cruas ficam em mylifestyle-workspace,
// midia/telas/2026-12-22/; scripts/landing-telas.py (lá) gera tudo em assets/app/.
// As imagens do app ficam sempre em inglês, também na página em português (dono, 22/12/2026); só o texto traduz.
// 5ª rodada (dono, 16/12, em inglês): "I dont want these pre made protocol images, and I dont want protocol at first,
// I want it in the 3rd-4th at least, widgets should come before them, progress, home page. The one I like the most is
// the 3rd model [o preto], but the "MyLifestyle" text should be like the logo, My in white and Lifestyle in green".
// Por isso: a paleta do site é "preto"; o nome no topo em dois tons como o logo; nada das telas do Explorar com as
// artes dos protocolos; a ordem é o topo → Widgets → Progresso → Início (as tarefas de exemplo) → Protocolos →
// Sequência → Concluídos. No topo: Postar, Início e Hábitos. A tela Protocolos volta inteira em 22/12: o "Explore more"
// agora é a faixa da estrada em grafite, sem a arte colorida que o dono não queria.
// Sem preço. No modo loja o botão vira o selo oficial da App Store (diretrizes de marketing da Apple) e o rodapé
// tem a nota de marca da Apple.
const fs = require('fs');
const path = require('path');
const out = process.argv[2];
const THEME = process.argv[3] || 'preto';
const PREVIEW = process.argv[4] || null;

const LOGO = (ink = '#FAFAFA') => `<svg viewBox="0 0 803 424" aria-hidden="true"><path fill="${ink}" d="M 374 30 L 352 20 L 230 20 L 215 25 L 203 36 L 21 374 L 20 383 L 26 396 L 37 402 L 156 402 L 168 397 L 177 387 L 268 215 L 282 206 L 292 209 L 298 215 L 378 337 L 387 341 L 394 336 L 470 205 L 475 187 L 471 171 Z"/><path fill="#2BD475" d="M 726 24 L 715 20 L 619 20 L 602 26 L 594 34 L 489 205 L 397 365 L 393 384 L 402 398 L 413 403 L 714 403 L 727 399 L 738 389 L 780 312 L 782 302 L 778 291 L 764 282 L 633 282 L 622 271 L 622 262 L 734 50 L 735 38 Z"/></svg>`;
const ICON = {
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z" fill="currentColor"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
};

/* As cores das áreas, as do app (src/theme/tokens.ts: color.area). Só no ponto ao lado de cada tarefa de exemplo. */
const AREA_COLOR = { corpo: '#FB923C', foco: '#818CF8', trabalho: '#22D3EE', estudos: '#B5A3F2', dinheiro: '#60A5FA', rotina: '#F472B6' };

/* As paletas de cada faixa, na ordem da página. "preto" é a do site (dono, 16/12); as outras são prévias.
   widgets vem logo depois do topo; f: as quatro faixas de recurso (progresso, protocolos, sequência, concluídos); intro (Início) fica entre a 1ª e a 2ª. */
const THEMES = {
  preto: { hero: 'black', stuck: 'black', widgets: 'emerald', f: ['white', 'white', 'mint', 'white'], intro: 'mint', post: 'black', more: 'mint', sci: 'emerald', faq: 'white', final: 'black' },
  esmeralda: { hero: 'emerald', stuck: 'white', widgets: 'black', f: ['white', 'white', 'mint', 'white'], intro: 'mint', post: 'white', more: 'mint', sci: 'emerald', faq: 'white', final: 'mint' },
  contraste: { hero: 'white', stuck: 'white', widgets: 'emerald', f: ['black', 'white', 'black', 'white'], intro: 'mint', post: 'white', more: 'black', sci: 'emerald', faq: 'white', final: 'black' },
};
const P = THEMES[THEME];
if (!P) throw new Error('tema desconhecido: ' + THEME);

const shot = (name) => [`tela-${name}.webp`].find((f) => fs.existsSync(path.join(out, 'assets', 'app', f)));

const T = {
  en: {
    lang: 'en', base: '', other: 'pt/', otherLabel: 'PT', otherName: 'Português (Brasil)',
    title: 'MyLifestyle · Every area of your life, finally in one place',
    desc: 'Health, focus, work, studies, money and routine in one app. Check off your day in a few taps, watch each area grow and see it on your Home Screen. Coming to iPhone in January.',
    skip: 'Skip to content',
    nav: ['Features', 'FAQ', 'Support'],
    notify: 'Get notified', download: 'Download',
    heroCta: 'Get notified at launch', badgeAlt: 'Download on the App Store',
    kick: 'Coming to iPhone · January 2027', kickStore: 'Now on iPhone',
    tagline: 'Every area of your life. Finally in one place.',
    lead: 'Body, studies, work, money and routine in one simple app. Check off your day in a few taps, watch each area grow and finally see yourself evolve.',
    heroFine: 'iPhone · English and Português (Brasil)',
    alt: {
      inicio: 'The Home screen: today’s tasks from the Get lean, Deep work and Read every day protocols',
      postar: 'Post progress: a 26-day streak sticker on a photo, ready for a story',
      habitos: 'Habits: the tasks you keep, each with its metal, like Graphite and Steel',
      protocolos: 'Protocols: 3 of 4 active, each with its own rhythm',
      progresso: 'Progress: 119 tasks in the last 30 days, by area, and a pattern: when you do 2h of deep work, your day gets better',
      'progresso-total': 'Progress: a 26-day streak and a total of 223 tasks that only goes up',
      carteira: 'Completed: the Morning routine card in Steel, 61% rhythm',
      widgets: 'The iPhone Home Screen with the Consistency, Streak, Patterns and protocol widgets',
    },

    introKick: 'Home', introH: 'Your whole day. <em>One screen.</em>',
    introLead: 'Body, focus, work, studies, money and routine: today’s tasks from every area in one list, each checked off in a tap.',
    tasks: [['No sugar after 6pm', 'corpo'], ['2h of deep work', 'foco'], ['Read every day', 'estudos'], ['Plan tomorrow tonight', 'rotina'], ['Workout 45 min', 'corpo'], ['Wake up at 6:30', 'rotina'], ['Drink 3L of water', 'corpo'], ['25 min of study', 'estudos']],

    feats: [
      { id: 'progresso', img: 'progresso', kick: 'Progress', h: 'Watch each area <em>grow.</em>',
        p: 'Everything you check adds up. Progress shows each area moving, and the app learns your patterns: which task sets up a good day.',
        li: ['Your tasks by area, last 30 days', 'Patterns from your own days', 'Your rhythm, week after week'] },
      { id: 'protocolos', img: 'protocolos', kick: 'Protocols', h: 'Ready-made or your own. <em>Up to 4 at once.</em>',
        p: 'One protocol per area, with daily tasks, weekly goals and a length. Start from a ready-made one or build your own, and see each one’s rhythm at a glance.',
        li: ['One per area, up to 4 at once', 'Daily tasks and weekly goals', 'Ready-made or your own'] },
      { id: 'sequencia', img: 'progresso-total', kick: 'Streak', h: 'Missed a day? <em>Nothing resets.</em>',
        p: 'Your total only goes up. A weekly shield covers a missed day, so one bad day doesn’t erase your streak.',
        li: ['A total that only grows', 'One shield a week', 'A new mascot as your streak grows'] },
      { id: 'cartoes', img: 'carteira', kick: 'Completed', h: 'Finish a protocol. <em>Keep the card.</em>',
        p: 'Each protocol you finish becomes a metal card with your rhythm on it. The tasks you keep become habits you collect.',
        li: ['A card for every protocol you finish', 'Habits you collect', 'Everything saved to your account'] },
    ],

    darkKick: 'Widgets', darkH: 'Widgets that <em>check it off.</em>',
    darkLead: 'Check off a task, see your streak and find your weakest day right on the Home Screen and the Lock Screen.',
    wAlt: ['The Streak widget: 26 days, done today', 'The Patterns widget: on Sundays, you leave more tasks undone'],
    videoH: 'See the app in a minute.', videoAlt: 'MyLifestyle in 44 seconds, without sound: a protocol, the day, the milestones, the patterns, the widgets and the posts.', videoPlay: 'Play the video', videoPause: 'Pause the video',

    postKick: 'Post progress', postH: 'Share the days <em>you showed up.</em>',
    postLead: 'Your real numbers on your own photo: your streak, your day or your month, ready for a story.',
    posts: [['sequencia', 'The Streak sticker: 26 days'], ['hoje', 'The Today sticker: 3 of 6 tasks done'], ['mes', 'The Month sticker: 22 days in December']],

    moreKick: 'And there’s more', moreH: 'Made for the way <em>you actually live.</em>',
    more: [
      ['Weekly goals', 'Goals for the week, next to your daily tasks.'],
      ['Patterns', 'The day and the time you do your best.'],
      ['Habits', 'The tasks you keep become habits you collect.'],
      ['Mascots', 'A new one shows up as your streak grows.'],
      ['Your own protocols', 'Your tasks, your length, your area.'],
      ['Reminders', 'A nudge at the time you choose.'],
      ['Two languages', 'The whole app in English and Português.'],
      ['Private by default', 'No ads, no selling your data. Export or delete anytime.'],
    ],

    sciKick: 'The ideas behind the app', sciH: 'Small things, <em>every day.</em>',
    sci: [['66 days', 'The typical time for a daily action to become automatic. Missing one day didn’t undo it.', 'Lally et al., 2010'], ['43%', 'Of everyday actions were done out of habit, while people thought about something else.', 'Wood, Quinn & Kashy, 2002'], ['138 studies', 'Tracking your own progress helped people reach their goal, more so when it was recorded.', 'Harkin et al., 2016']],
    sciNote: 'These studies are the ideas behind the app. None of them tested MyLifestyle.',

    faqKick: 'FAQ', faqH: 'Before you <em>decide.</em>',
    faq: [
      ['When does it launch?', 'In January 2027, on iPhone, in English and Brazilian Portuguese, in the US and Brazil. Leave your email and we’ll let you know on launch day.'],
      ['Is it a fitness app?', 'No. The gym is one area among many: health, focus, work, studies, money and routine. Each protocol is built around a goal in one of them.'],
      ['What is a protocol?', 'A set of daily tasks and weekly goals for one area of your life, like body, studies or money, with an aim and a length: 7 days, 30 days or more, or ongoing. You can have up to 4 active at once.'],
      ['How long does it take to start?', 'A few minutes. You answer a few questions, create your account and pick ready-made protocols, or build your own. No templates to set up and no heavy tutorial.'],
      ['Do I need a protocol? Can’t I just add my own tasks?', 'Every task lives inside a protocol: that’s how the app shows your progress by area. But it doesn’t have to be one of ours. Create your own protocol with your own tasks, or start from a ready-made one and change what you want.'],
      ['How does the free trial work?', 'The yearly plan starts with 7 free days and the weekly plan with 3. You pay nothing to start. If you don’t cancel, the plan’s price is charged when the trial ends and it renews every year or every week. With notifications on, we remind you before the trial ends. The App Store gives one free trial per Apple ID.'],
      ['What’s the difference between the plans?', 'Yearly: 7 days free, then billed once a year. Weekly: 3 days free, then billed every week. Lifetime: one payment, no renewal, for as long as MyLifestyle is offered on the App Store. All three unlock the same app.'],
      ['How do I cancel?', 'Anytime: in your iPhone Settings › your name › Subscriptions, or in the app at Menu › Subscription. Cancel at least 24 hours before it renews and you won’t be charged again. You keep access until the end of the period you paid for, or of the trial.'],
      ['What happens to my data?', 'Your protocols and checks are saved to your account, so you don’t lose them when you change phones. No ads, no selling your data, no tracking across other apps. In Menu you can export everything or delete your account; it’s erased right away (backups clear within 30 days).'],
      ['I already paid, or changed phones. Now what?', 'Tap Restore purchase on the plans screen in the app. The purchase belongs to your Apple ID, so it comes back on any iPhone signed in to it.'],
      ['Which phone does it work on?', 'iPhone. The widgets work on the Home Screen and the Lock Screen.'],
    ],
    helpH: 'Still have a question?', helpText: 'Write to us and a person answers.', helpSupport: 'Support center',
    legalLine: 'Subscriptions renew automatically until cancelled. By subscribing you agree to the <a href="terms/">Terms of Use</a> and the <a href="privacy/">Privacy Policy</a>.',

    finalH: 'Get MyLifestyle.', finalLead: 'Coming to iPhone in January. Leave your email and we’ll let you know on launch day. One email, nothing else.',
    finalStore: 'Every area of your life, in one place. On iPhone.',
    finalFine: 'iPhone · English and Português (Brasil) · US and Brazil',
    email: 'Your email',
    foot: [['privacy/', 'Privacy'], ['terms/', 'Terms'], ['support/', 'Support'], ['support/#delete', 'Delete account'], ['mailto:support@mylifestyle.pro', 'Contact']],
    tm: 'Apple, iPhone and App Store are trademarks of Apple Inc., registered in the U.S. and other countries.',
  },
  pt: {
    lang: 'pt-BR', base: '../', other: '../', otherLabel: 'EN', otherName: 'English',
    title: 'MyLifestyle · Todas as áreas da sua vida, enfim num lugar só',
    desc: 'Saúde, foco, trabalho, estudos, dinheiro e rotina num app só. Marque o dia em poucos toques, veja cada área crescer e acompanhe na tela inicial. Chega no iPhone em janeiro.',
    skip: 'Pular para o conteúdo',
    nav: ['Recursos', 'Perguntas', 'Suporte'],
    notify: 'Me avise', download: 'Baixar',
    heroCta: 'Me avise no lançamento', badgeAlt: 'Baixar na App Store',
    kick: 'Chega no iPhone · janeiro de 2027', kickStore: 'Já no iPhone',
    tagline: 'Todas as áreas da sua vida. Enfim num lugar só.',
    lead: 'Corpo, estudos, trabalho, dinheiro e rotina num app só. Marque o dia em poucos toques, veja cada área crescer e, enfim, veja você evoluir.',
    heroFine: 'iPhone · English e Português (Brasil)',
    alt: {
      inicio: 'A tela Início: as tarefas de hoje dos protocolos Get lean, Deep work e Read every day',
      postar: 'Postar progresso: o adesivo da sequência de 26 dias numa foto, pronto pro story',
      habitos: 'Hábitos: as tarefas que você mantém, cada uma com o seu metal, como Grafite e Aço',
      protocolos: 'Protocolos: 3 de 4 ativos, cada um com o seu ritmo',
      progresso: 'Progresso: 119 tarefas nos últimos 30 dias, por área, e um padrão: quando você faz 2h de trabalho focado, seu dia melhora',
      'progresso-total': 'Progresso: uma sequência de 26 dias e um total de 223 tarefas que só sobe',
      carteira: 'Concluídos: o cartão Morning routine em Aço, 61% de ritmo',
      widgets: 'A tela inicial do iPhone com os widgets Constância, Sequência, Padrões e do protocolo',
    },

    introKick: 'Início', introH: 'O seu dia inteiro. <em>Numa tela só.</em>',
    introLead: 'Corpo, foco, trabalho, estudos, dinheiro e rotina: as tarefas de hoje de todas as áreas numa lista só, cada uma marcada num toque.',
    tasks: [['Sem açúcar depois das 18h', 'corpo'], ['2h de trabalho focado', 'foco'], ['Ler todo dia', 'estudos'], ['Planejar o amanhã à noite', 'rotina'], ['Treino de 45 min', 'corpo'], ['Acordar às 6h30', 'rotina'], ['Beber 3L de água', 'corpo'], ['25 min de estudo', 'estudos']],

    feats: [
      { id: 'progresso', img: 'progresso', kick: 'Progresso', h: 'Veja cada área <em>crescer.</em>',
        p: 'Tudo o que você marca se soma. O Progresso mostra cada área andando, e o app aprende os seus padrões: qual tarefa puxa um dia bom.',
        li: ['As suas tarefas por área, nos últimos 30 dias', 'Padrões dos seus próprios dias', 'O seu ritmo, semana a semana'] },
      { id: 'protocolos', img: 'protocolos', kick: 'Protocolos', h: 'Prontos ou seus. <em>Até 4 ao mesmo tempo.</em>',
        p: 'Um protocolo por área, com tarefas do dia, metas da semana e uma duração. Comece de um pronto ou monte o seu, e veja o ritmo de cada um num relance.',
        li: ['Um por área, até 4 ao mesmo tempo', 'Tarefas do dia e metas da semana', 'Prontos ou seus'] },
      { id: 'sequencia', img: 'progresso-total', kick: 'Sequência', h: 'Perdeu um dia? <em>Nada zera.</em>',
        p: 'O seu total só sobe. O escudo da semana cobre um dia perdido, e um dia ruim não apaga a sua sequência.',
        li: ['Um total que só cresce', 'Um escudo por semana', 'Um mascote novo conforme a sequência cresce'] },
      { id: 'cartoes', img: 'carteira', kick: 'Concluídos', h: 'Terminou um protocolo? <em>O cartão é seu.</em>',
        p: 'Cada protocolo concluído vira um cartão de metal com o seu ritmo. As tarefas que você mantém viram hábitos que você coleciona.',
        li: ['Um cartão pra cada protocolo concluído', 'Hábitos que você coleciona', 'Tudo guardado na sua conta'] },
    ],

    darkKick: 'Widgets', darkH: 'Widgets que <em>marcam por você.</em>',
    darkLead: 'Marque uma tarefa, veja a sua sequência e descubra o seu dia mais fraco direto na tela inicial e na tela bloqueada.',
    wAlt: ['O widget Sequência: 26 dias, feito hoje', 'O widget Padrões: aos domingos, você deixa mais tarefas sem fazer'],
    videoH: 'Veja o app em 1 minuto.', videoAlt: 'O MyLifestyle em 44 segundos, sem som: um protocolo, o dia, os marcos, os padrões, os widgets e os posts.', videoPlay: 'Tocar o vídeo', videoPause: 'Pausar o vídeo',

    postKick: 'Postar progresso', postH: 'Mostre os dias <em>em que você apareceu.</em>',
    postLead: 'Os seus números de verdade na sua própria foto: a sequência, o dia ou o mês, prontos pro story.',
    posts: [['sequencia', 'O adesivo Sequência: 26 dias'], ['hoje', 'O adesivo Hoje: 3 de 6 tarefas feitas'], ['mes', 'O adesivo Mês: 22 dias em dezembro']],

    moreKick: 'E tem mais', moreH: 'Feito pro jeito que <em>você vive de verdade.</em>',
    more: [
      ['Metas da semana', 'Metas da semana, junto das tarefas do dia.'],
      ['Padrões', 'O dia e a hora em que você rende mais.'],
      ['Hábitos', 'As tarefas que você mantém viram hábitos que você coleciona.'],
      ['Mascotes', 'Um novo aparece conforme a sequência cresce.'],
      ['Os seus protocolos', 'As suas tarefas, a sua duração, a sua área.'],
      ['Lembretes', 'Um toque na hora que você escolher.'],
      ['Duas línguas', 'O app inteiro em português e em inglês.'],
      ['Privado por padrão', 'Sem anúncios, sem vender seus dados. Exporte ou exclua quando quiser.'],
    ],

    sciKick: 'As ideias por trás do app', sciH: 'Coisas pequenas, <em>todo dia.</em>',
    sci: [['66 dias', 'O tempo típico para uma ação diária ficar automática. Perder um dia não desfez nada.', 'Lally et al., 2010'], ['43%', 'Das ações do dia a dia eram feitas por hábito, enquanto a pessoa pensava em outra coisa.', 'Wood, Quinn & Kashy, 2002'], ['138 estudos', 'Acompanhar o próprio progresso ajudou a chegar ao objetivo, mais ainda quando ficava registrado.', 'Harkin et al., 2016']],
    sciNote: 'Estes estudos são as ideias por trás do app. Nenhum deles testou o MyLifestyle.',

    faqKick: 'Perguntas frequentes', faqH: 'Antes de <em>decidir.</em>',
    faq: [
      ['Quando lança?', 'Em janeiro de 2027, no iPhone, em inglês e em português, nos EUA e no Brasil. Deixe o seu e-mail e a gente avisa no dia do lançamento.'],
      ['É um app de treino?', 'Não. A academia é uma área entre várias: saúde, foco, trabalho, estudos, dinheiro e rotina. Cada protocolo é feito em volta de uma meta numa delas.'],
      ['O que é um protocolo?', 'Um conjunto de tarefas do dia e metas da semana para uma área da sua vida, como corpo, estudos ou dinheiro, com um objetivo e uma duração: 7 dias, 30 dias ou mais, ou contínuo. Dá pra ter até 4 ativos ao mesmo tempo.'],
      ['Quanto tempo leva pra começar?', 'Poucos minutos. Você responde algumas perguntas, cria a conta e escolhe protocolos prontos, ou monta os seus. Nada pra configurar e sem tutorial pesado.'],
      ['Preciso de um protocolo? Não dá pra só pôr as minhas tarefas?', 'Toda tarefa mora dentro de um protocolo: é assim que o app mostra o seu progresso por área. Mas ele não precisa ser um dos nossos. Crie o seu protocolo com as suas tarefas, ou comece de um pronto e mude o que quiser.'],
      ['Como funciona o teste grátis?', 'O plano anual começa com 7 dias grátis e o semanal com 3. Pra começar você não paga nada. Se não cancelar, o valor do plano é cobrado quando o teste acaba e renova todo ano ou toda semana. Com as notificações ligadas, a gente avisa antes do teste acabar. A App Store dá um teste grátis por Apple ID.'],
      ['Qual a diferença entre os planos?', 'Anual: 7 dias grátis, depois uma cobrança por ano. Semanal: 3 dias grátis, depois uma cobrança por semana. Vitalício: um pagamento só, sem renovação, enquanto o MyLifestyle estiver na App Store. Os três liberam o mesmo app.'],
      ['Como eu cancelo?', 'Quando quiser: nos Ajustes do iPhone › seu nome › Assinaturas, ou no app em Menu › Assinatura. Cancele até 24 horas antes da renovação e não há nova cobrança. O acesso continua até o fim do período pago, ou do teste.'],
      ['O que acontece com os meus dados?', 'Seus protocolos e checks ficam guardados na sua conta, para você não perder nada ao trocar de celular. Sem anúncios, sem vender seus dados, sem rastrear você em outros apps. No Menu dá pra exportar tudo ou excluir a conta; ela é apagada na hora (as cópias de segurança somem em até 30 dias).'],
      ['Já paguei ou troquei de celular. E agora?', 'Na tela de planos do app, toque em Restaurar compra. A compra é do seu Apple ID, então volta em qualquer iPhone com ele.'],
      ['Funciona em qual celular?', 'No iPhone. Os widgets funcionam na tela inicial e na tela bloqueada.'],
    ],
    helpH: 'Ficou alguma dúvida?', helpText: 'Escreva pra gente e uma pessoa responde.', helpSupport: 'Central de suporte',
    legalLine: 'A assinatura renova sozinha até ser cancelada. Ao assinar, você aceita os <a href="../termos/">Termos de Uso</a> e a <a href="../privacidade/">Política de Privacidade</a>.',

    finalH: 'Baixe o MyLifestyle.', finalLead: 'Chega no iPhone em janeiro. Deixe o seu e-mail e a gente avisa no dia do lançamento. Um e-mail só, mais nada.',
    finalStore: 'Todas as áreas da sua vida, num lugar só. No iPhone.',
    finalFine: 'iPhone · English e Português (Brasil) · EUA e Brasil',
    email: 'Seu e-mail',
    foot: [['../privacidade/', 'Privacidade'], ['../termos/', 'Termos'], ['../support/', 'Suporte'], ['../support/#delete', 'Excluir conta'], ['mailto:support@mylifestyle.pro', 'Contato']],
    tm: 'Apple, iPhone e App Store são marcas da Apple Inc., registradas nos EUA e em outros países.',
  },
};

function page(t) {
  const b = t.base;
  const en = t.lang === 'en';
  const art = (name) => `${b}assets/app/${name}.webp`;
  const phone = (name, cls = '', lazy = true) => {
    const f = shot(name);
    if (!f) throw new Error('falta a tela ' + name);
    return `<figure class="phone ${cls}"><img src="${b}assets/app/${f}" alt="${t.alt[name]}" width="750" height="1631"${lazy ? ' loading="lazy"' : ''}></figure>`;
  };
  const featBand = (f, i) => `<section class="band feat pal-${P.f[i]}${i % 2 ? ' flip' : ''}" id="${f.id}">
  <div class="wrap feat-in">
    <div class="feat-art reveal">${phone(f.img, 'tilt')}</div>
    <div class="feat-copy reveal stagger">
      <p class="kick">${f.kick}</p>
      <h2>${f.h}</h2>
      <p class="lead">${f.p}</p>
      <ul class="ticks">
${f.li.map((x) => `        <li><i>${ICON.check}</i>${x}</li>`).join('\n')}
      </ul>
    </div>
  </div>
</section>
`;
  const head = (kick, h, lead, cls = '') => `<div class="head ${cls} reveal stagger"><p class="kick">${kick}</p><h2>${h}</h2>${lead ? `<p class="lead">${lead}</p>` : ''}</div>`;
  const badge = `<a class="store-badge js-store only-store" href="#"><img src="https://tools.applemediaservices.com/api/badges/download-on-the-app-store/black/${en ? 'en-us' : 'pt-br'}" alt="${t.badgeAlt}" width="168" height="56"></a>`;
  const cta = (label, place, extra = '') => `<a class="btn btn-primary magnetic js-cta only-waitlist${extra}" href="#lista" data-place="${place}"><span>${label}</span></a>${badge}`;
  const form = (place) => `<form class="waitlist only-waitlist" data-place="${place}" novalidate>
      <label class="sr-only" for="email-${place}">${t.email}</label>
      <input id="email-${place}" type="email" name="email" autocomplete="email" inputmode="email" placeholder="${t.email}" required>
      <button class="btn btn-primary magnetic" type="submit"><span>${t.notify}</span></button>
      <p class="form-msg" role="status" aria-live="polite"></p>
    </form>`;

  return `<!doctype html>
<html lang="${t.lang}" data-theme="${THEME}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="${{ emerald: '#2BD475', black: '#09090B', white: '#FFFFFF' }[P.hero]}">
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

<!-- Gerado por tools/landing.js nas duas línguas (en na raiz, pt-BR em /pt/). Não edite este arquivo: mude o
     molde e rode "node tools/landing.js .". As telas em assets/app/tela-*.webp são capturas do app (repo do app,
     midia/landing/). -->
<header class="nav pal-${P.hero}" data-top="${P.hero}" data-stuck="${P.stuck}">
  <div class="read-bar" aria-hidden="true"></div>
  <div class="wrap nav-in">
    <a class="brand" href="#topo" aria-label="MyLifestyle"><span class="mark">${LOGO()}</span><span class="wordmark"><span class="w-my">My</span><span class="w-life">Lifestyle</span></span></a>
    <nav class="nav-links" aria-label="${en ? 'Sections' : 'Seções'}">
      <a href="#recursos">${t.nav[0]}</a>
      <a href="#perguntas">${t.nav[1]}</a>
      <a href="${b}support/">${t.nav[2]}</a>
    </nav>
    <a class="lang" href="${t.other}" hreflang="${en ? 'pt-BR' : 'en'}" lang="${en ? 'pt-BR' : 'en'}" aria-label="${t.otherName}">${t.otherLabel}</a>
    <a class="btn btn-primary btn-sm magnetic js-cta only-waitlist" href="#lista" data-place="nav"><span>${t.notify}</span></a>
    <a class="btn btn-primary btn-sm magnetic js-store only-store" href="#"><span>${t.download}</span></a>
  </div>
</header>

<main id="topo">

<section class="band hero pal-${P.hero}">
  <div class="hero-fx" aria-hidden="true"><span class="glow g1"></span><span class="glow g2"></span><span class="dots"></span></div>
  <div class="wrap hero-in">
    <div class="hero-copy">
      <p class="kick ld" style="--d:0"><span class="only-waitlist">${t.kick}</span><span class="only-store">${t.kickStore}</span></p>
      <h1 class="wordmark"><span class="w-my ld" style="--d:1">My</span><span class="w-life ld" style="--d:2">Lifestyle</span></h1>
      <p class="tagline ld" style="--d:3">${t.tagline.replace('. ', '.<br>')}</p>
      <p class="lead ld" style="--d:4">${t.lead}</p>
      <div class="cta-row left ld" style="--d:5">${cta(t.heroCta, 'hero', ' btn-lg')}</div>
      <p class="fine ld" style="--d:6">${t.heroFine}</p>
    </div>
    <div class="hero-phones">
      ${phone('postar', 'side left', false)}
      ${phone('inicio', 'front', false)}
      ${phone('habitos', 'side right', false)}
    </div>
  </div>
</section>

<section class="band dark pal-${P.widgets}" id="recursos">
  <div class="wrap">
    ${head(t.darkKick, t.darkH, t.darkLead)}
    <div class="widget-stage reveal">
      <img class="widget-img w-left" src="${art('widget-sequencia-pequeno')}" alt="${t.wAlt[0]}" width="488" height="488" loading="lazy">
      ${phone('widgets', 'tilt')}
      <img class="widget-img w-right" src="${art('widget-padroes-medio')}" alt="${t.wAlt[1]}" width="1045" height="488" loading="lazy">
    </div>
  </div>
</section>

${featBand(t.feats[0], 0)}

<section class="band intro pal-${P.intro}" id="inicio">
  <div class="wrap">
    ${head(t.introKick, t.introH, t.introLead)}
    <ul class="tasks reveal stagger">
${t.tasks.map(([task, a]) => `      <li><i style="background:${AREA_COLOR[a]}"></i>${task}</li>`).join('\n')}
    </ul>
  </div>
</section>


${t.feats.slice(1).map((f, i) => featBand(f, i + 1)).join('\n')}

<section class="band post pal-${P.post}" id="postar">
  <div class="wrap">
    ${head(t.postKick, t.postH, t.postLead)}
    <div class="posts reveal stagger">
${t.posts.map(([img, alt]) => `      <figure class="tilt"><img src="${art(img)}" alt="${alt}" width="600" height="992" loading="lazy"></figure>`).join('\n')}
    </div>
    <div class="video reveal">
      <h3>${t.videoH}</h3>
      <div class="video-slot">
        <video id="ad" aria-label="${t.videoAlt}" data-src="${b}assets/demo.mp4" data-poster="${b}assets/demo.jpg" data-src-m="${b}assets/demo-m.mp4" data-poster-m="${b}assets/demo-m.jpg" playsinline muted loop preload="none"></video>
        <button id="pause" class="vbtn" type="button" aria-label="${t.videoPause}" data-play="${t.videoPlay}" data-pause="${t.videoPause}">${ICON.pause}${ICON.play}</button>
      </div>
    </div>
  </div>
</section>

<section class="band more pal-${P.more}">
  <div class="wrap">
    ${head(t.moreKick, t.moreH)}
    <ul class="more-grid reveal stagger">
${t.more.map(([h, p]) => `      <li><h3>${h}</h3><p>${p}</p></li>`).join('\n')}
    </ul>
  </div>
</section>

<section class="band sci pal-${P.sci}">
  <div class="wrap">
    ${head(t.sciKick, t.sciH)}
    <div class="sci-grid reveal stagger">
${t.sci.map(([fig, say, cite]) => `      <div class="sci-card"><p class="fig">${fig}</p><p>${say}</p><cite>${cite}</cite></div>`).join('\n')}
    </div>
    <p class="fine center">${t.sciNote}</p>
  </div>
</section>

<section class="band faq-band pal-${P.faq}" id="perguntas">
  <div class="wrap narrow">
    ${head(t.faqKick, t.faqH)}
    <div class="faq reveal stagger">
${t.faq.map(([q, a]) => `      <details><summary>${q}<i>${ICON.plus}</i></summary><p>${a}</p></details>`).join('\n')}
    </div>
    <div class="help reveal">
      <div><h3>${t.helpH}</h3><p>${t.helpText}</p></div>
      <div class="help-links">
        <a class="btn btn-ghost" href="mailto:support@mylifestyle.pro">support@mylifestyle.pro</a>
        <a class="btn btn-ghost" href="${b}support/">${t.helpSupport} ${ICON.arrow}</a>
      </div>
    </div>
    <p class="fine legal">${t.legalLine}</p>
  </div>
</section>

<section class="band final pal-${P.final}" id="lista">
  <div class="wrap reveal stagger">
    <span class="app-icon" aria-hidden="true">${LOGO()}</span>
    <h2>${t.finalH}</h2>
    <p class="lead only-waitlist">${t.finalLead}</p>
    <p class="lead only-store">${t.finalStore}</p>
    ${form('final')}
    <div class="cta-row only-store">${badge}</div>
    <p class="fine">${t.finalFine}</p>
  </div>
</section>

</main>

<footer class="pal-black">
  <div class="wrap">
    <nav aria-label="${en ? 'Footer' : 'Rodapé'}">
${t.foot.map(([h, l]) => `      <a href="${h}">${l}</a>`).join('\n')}
    </nav>
    <p class="copy-line"><span class="logo" aria-hidden="true">${LOGO()}</span>© 2026 MyLifestyle</p>
    <p class="langs"><a href="${b}"${en ? ' aria-current="page"' : ''} lang="en" hreflang="en">English</a><a href="${b}pt/"${en ? '' : ' aria-current="page"'} lang="pt-BR" hreflang="pt-BR">Português (Brasil)</a></p>
    <p class="tm">${t.tm}</p>
  </div>
</footer>

</body>
</html>
`.replace(/\n{3,}/g, '\n\n');
}

if (PREVIEW) {
  fs.writeFileSync(path.join(out, `${PREVIEW}.html`), page(T.en));
  fs.mkdirSync(path.join(out, 'pt'), { recursive: true });
  fs.writeFileSync(path.join(out, 'pt', `${PREVIEW}.html`), page(T.pt).replaceAll('href="../"', `href="../${PREVIEW}.html"`));
} else {
  fs.writeFileSync(path.join(out, 'index.html'), page(T.en));
  fs.mkdirSync(path.join(out, 'pt'), { recursive: true });
  fs.writeFileSync(path.join(out, 'pt', 'index.html'), page(T.pt));
}
console.log('ok', THEME, PREVIEW || '');
