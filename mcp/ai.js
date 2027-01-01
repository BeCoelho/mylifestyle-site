/* A página da IA conectada (mylifestyle.pro/mcp/): docs/engenharia/MCP.md.
   Três usos: permitir uma IA nova (?authorization_id=…), responder a uma mudança (?change=…) e ver ou desligar as que
   estão ligadas. Todo texto entra por textContent: o nome da IA e as mudanças vêm de fora. */
(function () {
  'use strict';
  const app = document.getElementById('app');
  // Dentro de outro site (um quadro escondido por cima), ninguém permite nada.
  if (window.top !== window.self) return;

  const params = new URLSearchParams(location.search);
  const authorizationId = params.get('authorization_id');
  const lang = (params.get('lang') || navigator.language || 'en').toLowerCase().startsWith('pt') ? 'pt' : 'en';
  const L = (pt, en) => (lang === 'pt' ? pt : en);
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  document.title = L('Conectar a sua IA · MyLifestyle', 'Connect your AI · MyLifestyle');

  const config = window.MYLS;
  const db = window.supabase.createClient(config.url, config.key, { auth: { flowType: 'pkce' } });

  const MODES = [
    ['ask', L('Perguntar antes', 'Ask first'), L('Ela sugere a mudança e você aprova aqui.', 'It suggests a change and you approve it here.')],
    ['direct', L('Fazer direto', 'Make changes'), L('Ela cria e muda tarefas e protocolos quando você pedir.', 'It creates and changes tasks and protocols when you ask.')],
    ['read', L('Só ler', 'Read only'), L('Ela lê e faz relatórios. Não muda nada.', 'It reads and writes reports. It changes nothing.')],
  ];
  const GENERIC = L('Não deu certo. Tente de novo.', 'That did not work. Try again.');

  // ── Montar a tela ──────────────────────────────────────────────────────────
  function el(tag, props, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (k === 'on') node.addEventListener(tag === 'form' ? 'submit' : tag === 'input' ? 'change' : 'click', v);
      else if (v !== undefined) node[k] = v;
    }
    node.append(...children.filter((c) => c !== null && c !== undefined));
    return node;
  }
  function show(...nodes) {
    app.classList.remove('wide');
    app.setAttribute('aria-live', 'polite');
    app.replaceChildren(...nodes.filter(Boolean));
    window.scrollTo(0, 0);
  }
  const message = (title, text, ...more) => show(el('h1', { textContent: title }), text && el('p', { className: 'sub', textContent: text }), ...more);
  /** Um botão que espera a resposta: trava enquanto grava e mostra o erro embaixo. */
  function button(text, className, run) {
    const error = el('p', { className: 'error', hidden: true });
    error.setAttribute('role', 'alert');
    const b = el('button', { type: 'button', className, textContent: text, on: async () => {
      b.disabled = true;
      error.hidden = true;
      try {
        await run();
      } catch (e) {
        error.textContent = (e && e.friendly) || GENERIC;
        error.hidden = false;
      }
      b.disabled = false;
    } });
    return el('div', {}, b, error);
  }
  const friendly = (text) => Object.assign(new Error(text), { friendly: text });
  const must = ({ data, error }) => {
    if (error) throw error;
    return data;
  };

  // ── Entrar ─────────────────────────────────────────────────────────────────
  function login() {
    const here = location.origin + location.pathname + location.search;
    const social = (provider, text) => button(text, '', async () => must(await db.auth.signInWithOAuth({ provider, options: { redirectTo: here } })));
    const email = el('input', { type: 'email', autocomplete: 'email', required: true });
    const password = el('input', { type: 'password', autocomplete: 'current-password', required: true });
    const error = el('p', { className: 'error', hidden: true });
    error.setAttribute('role', 'alert');
    const submit = el('button', { type: 'submit', className: 'main', textContent: L('Entrar', 'Sign in') });
    const form = el('form', { on: async (event) => {
      event.preventDefault();
      submit.disabled = true;
      error.hidden = true;
      const res = await db.auth.signInWithPassword({ email: email.value.trim().toLowerCase(), password: password.value });
      submit.disabled = false;
      if (!res.error) return start();
      error.textContent = res.error.code === 'invalid_credentials' ? L('E-mail ou senha errados.', 'Wrong email or password.') : GENERIC;
      error.hidden = false;
    } },
      el('label', { className: 'field' }, 'E-mail', email),
      el('label', { className: 'field' }, L('Senha', 'Password'), password),
      submit, error);
    message(
      L('Entre na sua conta', 'Sign in'),
      L('A mesma conta que você usa no app.', 'The same account you use in the app.'),
      el('div', { className: 'login' },
        config.apple ? social('apple', L('Continuar com a Apple', 'Continue with Apple')) : null,
        social('google', L('Continuar com o Google', 'Continue with Google')),
        config.apple ? null : el('p', { className: 'sees', textContent: L('Conta criada com a Apple ainda não entra por aqui.', 'Accounts created with Apple cannot sign in here yet.') }),
        el('p', { className: 'or', textContent: L('ou com e-mail', 'or with email') }),
        form),
    );
  }

  // ── Chegar sem pedido nenhum (mylifestyle.pro/mcp) ──────────────────────────
  const address = `${config.url}/functions/v1/mcp`;
  /** Alguns navegadores (o de dentro de outro app, por exemplo) recusam `navigator.clipboard`: aí vale a cópia antiga. */
  async function copy(node) {
    try {
      await navigator.clipboard.writeText(node.textContent);
      return true;
    } catch {
      const selection = getSelection();
      selection.selectAllChildren(node);
      let done = false;
      try { done = document.execCommand('copy'); } catch { /* fica selecionado para copiar à mão */ }
      if (done) selection.removeAllRanges();
      return done;
    }
  }
  /** Um botão que copia o texto de `node` e diz o que aconteceu logo abaixo. */
  function copyButton(text, className, node) {
    const status = el('p', { className: 'status', hidden: true });
    status.setAttribute('role', 'status');
    return el('div', {}, button(text, className, async () => {
      status.textContent = (await copy(node))
        ? L('Copiado', 'Copied')
        : L('Este navegador não deixa copiar pelo botão. O texto já está selecionado: copie por ele.', 'This browser blocks the copy button. The text is already selected: copy it from there.');
      status.hidden = false;
    }), status);
  }

  // ── O passo a passo ────────────────────────────────────────────────────────
  // Os nomes dos botões vêm da ajuda oficial (docs/engenharia/MCP.md, §4): confira lá antes de mudar.
  /** Texto com **negrito**, sem HTML. */
  const rich = (text, className) => el('p', { className }, ...text.split('**').map((t, i) => (i % 2 ? el('b', { textContent: t }) : t)));
  const div = (className, ...children) => el('div', { className }, ...children);
  const t = (className, textContent) => el('span', { className, textContent });
  /** Um pedaço da tela da IA, desenhado. É só ilustração: o texto do passo já diz tudo. */
  const mock = (...children) => {
    const node = div('mock', ...children);
    node.setAttribute('aria-hidden', 'true');
    return node;
  };
  const openLink = (text, href) => el('a', { className: 'btn main', href, target: '_blank', rel: 'noopener', textContent: text });
  const addressBlock = () => {
    const text = el('p', { className: 'address', textContent: address });
    return div('copybox', text, copyButton(L('Copiar endereço', 'Copy address'), 'main', text));
  };
  const allowMock = () => mock(
    t('bar', L('O que ela pode fazer', 'What it can do')),
    ...MODES.map(([, title, text], i) => div(i ? 'choice' : 'choice on', t('dot', ''), el('span', {}, t('strong', title), t('soft', text)))),
    t('tap', L('Permitir', 'Allow')));
  const signIn = (title, text) => ({ title, text, art: allowMock });

  const GUIDES = {
    claude: {
      name: 'Claude',
      note: L('Faça pelo navegador. O plano grátis aceita um conector. Os botões estão com o nome em inglês; na sua tela podem aparecer traduzidos.', 'Do it in the browser. The free plan takes one connector.'),
      steps: [
        {
          title: L('Abra os conectores', 'Open connectors'),
          text: L('Toque em **+ Add** e depois em **Add custom connector**.', 'Tap **+ Add**, then **Add custom connector**.'),
          action: () => openLink(L('Abrir o Claude', 'Open Claude'), 'https://claude.ai/customize/connectors'),
          art: () => mock(div('head', t('bar', 'Connectors'), t('chip', '+ Add')), div('menu', t('pick', 'Add custom connector')), t('line', ''), t('line short', '')),
        },
        {
          title: L('Cole o endereço', 'Paste the address'),
          text: L('Toque em **Continue** e, na tela seguinte, em **Add**.', 'Tap **Continue**, then **Add** on the next screen.'),
          action: addressBlock,
          art: () => mock(t('bar', 'Add custom connector'), t('input', address), t('tap', 'Continue')),
        },
        signIn(L('Entre e escolha', 'Sign in and choose'), L('Toque em **Connect**, entre com a conta do app e diga o que ela pode fazer.', 'Tap **Connect**, sign in with your app account and say what it can do.')),
      ],
    },
    chatgpt: {
      name: 'ChatGPT',
      note: L('Por enquanto, o ChatGPT só aceita isso nas contas Business, Enterprise e Edu, pelo navegador. Os botões estão com o nome em inglês; na sua tela podem aparecer traduzidos.', 'For now, ChatGPT only allows this on Business, Enterprise and Edu accounts, in the browser.'),
      steps: [
        {
          title: L('Abra os plugins', 'Open plugins'),
          text: L('Toque em **+** e depois em **Add custom MCP server**.', 'Tap **+**, then **Add custom MCP server**.'),
          action: () => openLink(L('Abrir o ChatGPT', 'Open ChatGPT'), 'https://chatgpt.com/plugins'),
          art: () => mock(div('head', t('bar', 'Plugins'), t('chip', '+')), div('menu', t('pick', 'Add custom MCP server')), t('line', ''), t('line short', '')),
        },
        {
          title: L('Cole o endereço', 'Paste the address'),
          text: L('Ele vai em **Connection**. Escolha **OAuth**, marque que entendeu e toque em **Create as a plugin**.', 'It goes in **Connection**. Pick **OAuth**, check that you understand and tap **Create as a plugin**.'),
          action: addressBlock,
          art: () => mock(t('bar', 'Connection'), t('input', address), t('input', 'OAuth'), t('tap', 'Create as a plugin')),
        },
        signIn(L('Entre e escolha', 'Sign in and choose'), L('Instale o plugin, entre com a conta do app e diga o que ele pode fazer. Na conversa, digite **@** para chamar.', 'Install the plugin, sign in with your app account and say what it can do. In a chat, type **@** to call it.')),
      ],
    },
    other: {
      name: L('Outra', 'Other'),
      note: L('Serve para qualquer IA que aceite conectores MCP por endereço, com login.', 'Works with any AI that takes MCP connectors by address, with sign-in.'),
      steps: [
        {
          title: L('Ache os conectores', 'Find connectors'),
          text: L('Nas configurações da sua IA, procure por **conectores** ou **MCP** e adicione um.', 'In your AI settings, look for **connectors** or **MCP** and add one.'),
          art: () => mock(t('bar', L('Configurações', 'Settings')), t('line', ''), div('menu still', t('pick', L('Conectores', 'Connectors'))), t('line short', '')),
        },
        {
          title: L('Cole o endereço', 'Paste the address'),
          text: L('Se ela perguntar o tipo de login, escolha **OAuth**.', 'If it asks for the sign-in type, pick **OAuth**.'),
          action: addressBlock,
          art: () => mock(t('bar', L('Novo conector', 'New connector')), t('input', address), t('input', 'OAuth'), t('tap', L('Adicionar', 'Add'))),
        },
        signIn(L('Entre e escolha', 'Sign in and choose'), L('Use a conta do app e diga o que ela pode fazer.', 'Use your app account and say what it can do.')),
      ],
      extra: () => {
        const command = el('p', { className: 'address code', textContent: `claude mcp add --transport http mylifestyle ${address}` });
        return div('extra', el('h3', { textContent: L('No Claude Code', 'In Claude Code') }), rich(L('Rode este comando. Depois, digite **/mcp** para entrar.', 'Run this command. Then type **/mcp** to sign in.')),
          div('copybox', command, copyButton(L('Copiar comando', 'Copy command'), '', command)));
      },
    },
  };
  /** A barra do topo e do fim: o endereço numa linha e o botão verde ao lado. */
  function copyBar() {
    const text = el('p', { textContent: address });
    const status = el('p', { className: 'after', textContent: L('Depois é só colar nos conectores da sua IA.', 'Then paste it into your AI connectors.') });
    status.setAttribute('role', 'status');
    const b = el('button', { type: 'button', className: 'go', textContent: L('Copiar link', 'Copy link'), on: async () => {
      const ok = await copy(text);
      b.textContent = ok ? L('Copiado', 'Copied') : L('Copiar link', 'Copy link');
      status.textContent = ok
        ? L('Agora cole nos conectores da sua IA.', 'Now paste it into your AI connectors.')
        : L('Este navegador não deixa copiar pelo botão. O link já está selecionado: copie por ele.', 'This browser blocks the copy button. The link is already selected: copy it from there.');
      if (ok) setTimeout(() => { b.textContent = L('Copiar link', 'Copy link'); }, 2500);
    } });
    return div('copyarea', div('copybar', text, b), status);
  }
  /** Uma tela real do app (em inglês nas duas línguas, como no resto do site). */
  const phone = (file, alt) => div('phone', el('img', { src: `../assets/app/${file}.webp`, alt, width: 750, height: 1631, loading: 'lazy' }));
  const band = (palette, ...children) => el('section', { className: `band ${palette}` }, div('wrap', ...children));
  const title = (dim, full) => el('h2', {}, t('dim', `${dim} `), full);

  /** O guia inteiro. `back` só existe para quem já entrou e quer conectar outra. */
  function guide(back) {
    const steps = div('steps-box');
    const radios = {};
    const draw = (key) => {
      const g = GUIDES[key];
      steps.replaceChildren(
        el('p', { className: 'note', textContent: g.note }),
        el('ol', { className: 'guide' }, ...g.steps.map((s, i) => el('li', {},
          div('say', el('h3', {}, t('num', `${i + 1} `), s.title), rich(s.text), s.action ? s.action() : null),
          s.art()))),
        ...(g.extra ? [g.extra()] : []));
    };
    const tabs = el('fieldset', { className: 'tabs' }, el('legend', {}, t('dim', L('Três passos. ', 'Three steps. ')), L('Qual IA você usa?', 'Which AI do you use?')),
      div('pills', ...Object.entries(GUIDES).map(([key, g]) => el('label', {},
        radios[key] = el('input', { type: 'radio', name: 'ai', value: key, checked: key === 'claude', on: () => draw(key) }), t('', g.name)))));
    draw('claude');
    const jump = (key, name) => el('button', { type: 'button', className: 'text', textContent: name, on: () => {
      radios[key].checked = true;
      draw(key);
      tabs.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      radios[key].focus({ preventScroll: true });
    } });
    const other = new URLSearchParams(location.search);
    other.set('lang', lang === 'pt' ? 'en' : 'pt');
    const ask = (text) => el('p', { className: 'me', textContent: text });
    const report = ask(L('Como foi o meu mês?', 'How was my month?'));
    const change = ask(L('Como doce toda noite. Me ajuda?', 'I eat sweets every night. Can you help?'));

    show(
      el('header', { className: 'top pal-black' }, div('wrap',
        el('a', { className: 'brand', href: L('/pt/', '/'), ariaLabel: 'MyLifestyle' }, t('mark', ''), el('span', {}, 'My', t('life', 'Lifestyle'))),
        el('a', { className: 'lang', href: `?${other}`, textContent: lang === 'pt' ? 'EN' : 'PT', ariaLabel: lang === 'pt' ? 'English' : 'Português' }),
        el('button', { type: 'button', className: 'mine', textContent: back ? L('Voltar', 'Back') : L('Minhas IAs', 'My AIs'), on: back || login }))),
      el('section', { className: 'band first pal-black' }, div('wrap',
        el('h1', { textContent: L('Ligue a sua IA ao MyLifestyle.', 'Connect your AI to MyLifestyle.') }),
        el('p', { className: 'lead', textContent: L('Ela lê os seus dias, explica a sua semana e cria as suas tarefas.', 'It reads your days, explains your week and creates your tasks.') }),
        copyBar(),
        div('where', t('', L('Veja como no', 'See how in')), jump('claude', 'Claude'), jump('chatgpt', 'ChatGPT'), jump('other', L('Outra IA', 'Another AI'))))),
      band('pal-emerald', div('show',
        div('', title(L('Pergunte do seu mês.', 'Ask about your month.'), L('Ela responde com os seus dias.', 'It answers with your days.')),
          div('talk', report,
            el('p', { className: 'ai', textContent: L('Você apareceu em 23 dias. Saúde puxou o mês, com 61 tarefas. Estudos ficou para trás, com 14.', 'You showed up on 23 days. Health led the month, with 61 tasks. Study fell behind, with 14.') })),
          copyButton(L('Copiar essa pergunta', 'Copy this question'), 'text', report)),
        phone('tela-progresso', L('A aba Progresso do app: 23 dias ativos e 121 tarefas em 30 dias', 'The Progress tab: 23 active days and 121 tasks in 30 days')))),
      band('pal-white', div('show flip',
        div('', title(L('Conte o que te trava.', 'Say what holds you back.'), L('A tarefa aparece no app.', 'The task shows up in the app.')),
          div('talk', change,
            el('p', { className: 'ai', textContent: L('Sugeri uma tarefa no seu protocolo. Só entra se você aprovar.', 'I suggested a task in your protocol. It only goes in if you approve.') }),
            div('offer', t('soft', L('Claude sugere', 'Claude suggests')), t('strong', L('Nada de açúcar depois das 18h', 'No sugar after 6pm')), t('tap', L('Aplicar', 'Apply')))),
          copyButton(L('Copiar esse pedido', 'Copy this request'), 'text', change)),
        phone('tela-inicio', L('A Início do app, com a tarefa nova no protocolo Get lean', 'The app Home, with the new task in the Get lean protocol')))),
      band('pal-mint', tabs, steps),
      band('pal-black', title(L('Ela ajuda.', 'It helps.'), L('Quem manda é você.', 'You are in charge.')),
        el('dl', { className: 'modes' }, ...MODES.map(([, name, text]) => el('div', {}, el('dt', { textContent: name }), el('dd', { textContent: text })))),
        el('p', { className: 'limits', textContent: L('Ela não vê suas fotos do app, idade, peso nem pagamento. Não marca tarefas por você e não apaga o seu histórico. Você desliga quando quiser.', 'It does not see your app photos, age, weight or billing. It cannot check tasks off for you or delete your history. Turn it off anytime.') }),
        copyBar(),
        el('a', { className: 'quiet', href: L('/privacidade/', '/privacy/'), target: '_blank', rel: 'noopener', textContent: L('Política de Privacidade', 'Privacy Policy') })),
    );
    app.classList.add('wide');
    app.setAttribute('aria-live', 'off'); // trocar de IA não relê a página inteira
  }

  // ── Permitir ───────────────────────────────────────────────────────────────
  function modePicker(current, name, onChange) {
    return MODES.map(([value, title, text]) => el('label', { className: 'option' },
      el('input', { type: 'radio', name, value, checked: value === current, on: () => onChange(value) }),
      el('span', {}, el('b', { textContent: title }), el('span', { textContent: text }))));
  }
  /** Só endereços de volta de verdade: nunca um que rode código nesta página. */
  function go(url) {
    if (/^(javascript|data|vbscript|blob|file):/i.test(url.trim())) throw new Error('redirect');
    location.assign(url);
  }
  async function saveConnection(client, mode) {
    const row = { client_name: (client.name || 'IA').slice(0, 120), mode, lang, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC' };
    const { error } = await db.from('ai_connections').insert({ client_id: client.id, ...row });
    if (!error) return true;
    if (error.code !== '23505') throw error;
    must(await db.from('ai_connections').update(row).eq('client_id', client.id));
    return false;
  }
  async function consent() {
    const { data, error } = await db.auth.oauth.getAuthorizationDetails(authorizationId);
    if (error) {
      return message(L('Esse pedido venceu', 'This request expired'), L('Volte para a sua IA e conecte de novo.', 'Go back to your AI and connect again.'));
    }
    if (!('authorization_id' in data)) return go(data.redirect_url);
    const client = data.client;
    const name = client.name || L('Uma IA', 'An AI');
    let host = '';
    try {
      host = new URL(data.redirect_uri).host;
    } catch { /* um app do computador pode não ter endereço */ }
    let mode = 'ask';
    message(
      L(`Conectar ${name} ao MyLifestyle?`, `Connect ${name} to MyLifestyle?`),
      host ? L(`Depois você volta para ${host}. Se não foi você que pediu, não permita.`, `You will go back to ${host}. If you did not ask for this, do not allow it.`) : L('Se não foi você que pediu, não permita.', 'If you did not ask for this, do not allow it.'),
      el('fieldset', {}, el('legend', { textContent: L('O que ela pode fazer', 'What it can do') }), ...modePicker(mode, 'mode', (v) => { mode = v; })),
      el('p', { className: 'sees', textContent: L(
        'Ela vê seus protocolos, tarefas e marcações, e recebe os dados da sua conta: e-mail e, se tiver, nome e foto de perfil. Não vê suas outras fotos, idade, peso nem pagamento. Não marca tarefas por você e não apaga seu histórico.',
        'It sees your protocols, tasks and check-ins, and receives your account details: email and, if you have them, name and profile picture. It does not see your other photos, age, weight or billing. It cannot check tasks off for you or delete your history.') }),
      el('p', { className: 'sees' }, el('a', { href: L('/privacidade/', '/privacy/'), target: '_blank', rel: 'noopener', textContent: L('Política de Privacidade', 'Privacy Policy') })),
      el('div', { className: 'actions' },
        button(L('Permitir', 'Allow'), 'main', async () => {
          const isNew = await saveConnection(client, mode);
          const res = await db.auth.oauth.approveAuthorization(authorizationId, { skipBrowserRedirect: true });
          if (res.error) {
            if (isNew) await db.from('ai_connections').delete().eq('client_id', client.id);
            throw res.error;
          }
          go(res.data.redirect_url);
        }),
        button(L('Não permitir', 'Do not allow'), '', async () => go(must(await db.auth.oauth.denyAuthorization(authorizationId, { skipBrowserRedirect: true })).redirect_url))),
      el('p', { className: 'sees', textContent: L('Você muda ou desliga quando quiser em mylifestyle.pro/mcp', 'Change it or turn it off anytime at mylifestyle.pro/mcp') }),
      account(data.user.email),
    );
  }

  // ── Ver, responder e desligar ──────────────────────────────────────────────
  const ERRORS = {
    not_waiting: L('Essa mudança já foi respondida ou venceu.', 'This change was already answered or expired.'),
    subscription: L('Sua assinatura não está ativa. Confira no app.', 'Your subscription is not active. Check it in the app.'),
    session: L('Sua sessão venceu. Entre de novo.', 'Your session expired. Sign in again.'),
  };
  async function answer(id, apply) {
    const { data } = await db.auth.getSession();
    const res = await fetch(`${config.url}/functions/v1/mcp/decision`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session ? data.session.access_token : ''}`, apikey: config.key },
      body: JSON.stringify({ id, apply }),
    });
    const body = await res.json().catch(() => ({}));
    if (!body.ok) throw friendly(ERRORS[body.error] || L('Não deu para aplicar. Peça uma nova sugestão à sua IA.', 'Could not apply it. Ask your AI for a new suggestion.'));
  }
  const WEEK = 7 * 86400000;
  const waiting = (c) => c.status === 'proposed' && Date.now() - Date.parse(c.created_at) < WEEK;
  const LABEL = {
    applied: L('Feito', 'Done'), dismissed: L('Você não aplicou', 'You declined'), failed: L('Não deu certo', 'Did not work'),
    applying: L('Aplicando', 'Applying'), proposed: L('Venceu', 'Expired'),
  };
  const when = (iso) => new Date(iso).toLocaleDateString(lang === 'pt' ? 'pt-BR' : 'en-US', { day: 'numeric', month: 'short' });
  const lines = (c) => el('ul', {}, ...(Array.isArray(c.summary) ? c.summary : []).map((s) => el('li', { textContent: String(s) })));
  const proposal = (c, who) => el('div', { className: 'card' }, el('b', { textContent: L(`${who} sugere`, `${who} suggests`) }), lines(c),
    button(L('Aplicar', 'Apply'), 'main', async () => { await answer(c.id, true); await home(L('Feito. Abra o app de novo para ver.', 'Done. Reopen the app to see it.')); }),
    button(L('Agora não', 'Not now'), '', async () => { await answer(c.id, false); await home(); }));

  function connectionCard(c) {
    const box = el('div', { className: 'card' });
    const mode = MODES.find((m) => m[0] === c.mode);
    const off = el('button', { type: 'button', className: 'text', textContent: L('Desligar', 'Disconnect'), on: () => {
      box.replaceChildren(el('b', { textContent: L(`Desligar ${c.client_name}?`, `Disconnect ${c.client_name}?`) }),
        el('p', { textContent: L('Ela para de ver e mudar seus protocolos agora. O que já foi feito fica.', 'It stops seeing and changing your protocols now. What was done stays.') }),
        button(L('Desligar', 'Disconnect'), 'main', async () => {
          // Primeiro a permissão (vale na hora), depois a autorização, para o próximo pedido passar por aqui de novo.
          must(await db.from('ai_connections').delete().eq('client_id', c.client_id));
          const revoked = await db.auth.oauth.revokeGrant({ clientId: c.client_id });
          if (revoked.error && revoked.error.status !== 404) throw revoked.error;
          await home();
        }),
        button(L('Cancelar', 'Cancel'), '', home));
    } });
    const change = c.mode ? el('button', { type: 'button', className: 'text', textContent: L('Mudar', 'Change'), on: () => {
      let next = c.mode;
      box.replaceChildren(el('fieldset', {}, el('legend', { textContent: c.client_name }), ...modePicker(c.mode, 'mode', (v) => { next = v; })),
        button(L('Salvar', 'Save'), 'main', async () => { must(await db.from('ai_connections').update({ mode: next }).eq('client_id', c.client_id)); await home(); }),
        button(L('Cancelar', 'Cancel'), '', home));
    } }) : null;
    box.append(el('b', { textContent: c.client_name }),
      el('p', { textContent: mode ? mode[1] + (c.last_used_at ? L(` · usada em ${when(c.last_used_at)}`, ` · last used ${when(c.last_used_at)}`) : '') : L('Sem permissão. Desligue e conecte de novo.', 'No permission. Disconnect it and connect again.') }),
      el('div', { className: 'small' }, change, off));
    return box;
  }
  const account = (email) => el('div', { className: 'small' }, el('span', { className: 'sees', textContent: email || '' }),
    el('button', { type: 'button', className: 'text', textContent: L('Sair', 'Sign out'), on: async () => { await db.auth.signOut({ scope: 'local' }); login(); } }));

  async function home(note) {
    const [connections, changes, grants, user] = await Promise.all([
      db.from('ai_connections').select('*').order('created_at'),
      db.from('ai_changes').select('*').order('created_at', { ascending: false }).limit(40),
      db.auth.oauth.listGrants(),
      db.auth.getSession(),
    ]);
    if (connections.error || changes.error) {
      return message(L('Não deu para carregar', 'Could not load'), L('Confira a internet e tente de novo.', 'Check your connection and try again.'), button(L('Tentar de novo', 'Try again'), 'main', () => home()));
    }
    const list = connections.data.slice();
    for (const g of grants.data || []) {
      if (g.client && !list.some((c) => c.client_id === g.client.id)) list.push({ client_id: g.client.id, client_name: g.client.name || 'IA' });
    }
    const nameOf = (id) => (list.find((c) => c.client_id === id) || {}).client_name || L('Sua IA', 'Your AI');
    const known = (c) => connections.data.some((x) => x.client_id === c.client_id);
    const wanted = params.get('change');
    const open = changes.data.filter((c) => waiting(c) && known(c)).sort((a, b) => (b.id === wanted) - (a.id === wanted));
    const past = changes.data.filter((c) => !open.includes(c)).slice(0, 10);
    message(
      L('A sua IA no MyLifestyle', 'Your AI in MyLifestyle'),
      typeof note === 'string' ? note : open.length ? L('Ela espera a sua resposta.', 'It is waiting for your answer.') : list.length ? '' : L('Nenhuma IA conectada.', 'No AI connected.'),
      ...open.map((c) => proposal(c, nameOf(c.client_id))),
      list.length ? el('h2', { textContent: L('Conectadas', 'Connected') }) : null,
      ...list.map(connectionCard),
      el('div', { className: 'actions' }, button(list.length ? L('Conectar outra', 'Connect another') : L('Conectar uma IA', 'Connect an AI'), list.length ? '' : 'main', async () => guide(() => home()))),
      past.length ? el('h2', { textContent: L('O que ela fez', 'What it did') }) : null,
      ...past.map((c) => el('div', { className: 'card' }, el('b', { textContent: `${LABEL[c.status]} · ${when(c.created_at)}` }), lines(c))),
      account(user.data.session && user.data.session.user.email),
    );
  }

  async function start() {
    try {
      const { data } = await db.auth.getSession();
      if (!data.session) return authorizationId || params.get('change') ? login() : guide();
      if (authorizationId) return await consent();
      return await home();
    } catch (e) {
      console.error(e);
      message(L('Algo deu errado', 'Something went wrong'), L('Recarregue a página.', 'Reload the page.'));
    }
  }
  start();
})();
