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
  const addressCard = () => {
    const text = el('p', { className: 'address', textContent: address });
    const status = el('p', { hidden: true });
    status.setAttribute('role', 'status');
    return el('div', { className: 'card' }, text,
      button(L('Copiar', 'Copy'), 'main', async () => {
        status.textContent = (await copy(text))
          ? L('Copiado', 'Copied')
          : L('Este navegador não deixa copiar pelo botão. O endereço já está selecionado: copie por ele.', 'This browser blocks the copy button. The address is already selected: copy it from there.');
        status.hidden = false;
      }), status);
  };
  function welcome() {
    const steps = [
      L('Copie o endereço acima.', 'Copy the address above.'),
      L('Na sua IA, abra os conectores, adicione um e cole.', 'In your AI, open connectors, add one and paste it.'),
      L('Entre com a sua conta e escolha o que ela pode fazer.', 'Sign in and choose what it can do.'),
    ];
    message(
      L('Ligue a sua IA ao MyLifestyle', 'Connect your AI to MyLifestyle'),
      L('Ela vê o que você fez, monta relatórios e cria tarefas e protocolos quando você pedir.', 'It sees what you did, writes reports and creates tasks and protocols when you ask.'),
      addressCard(),
      el('ol', { className: 'steps' }, ...steps.map((s) => el('li', { textContent: s }))),
      el('div', { className: 'actions' }, button(L('Ver as que já liguei', 'See the ones I connected'), '', async () => login())),
    );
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
      el('h2', { textContent: L('Conectar outra', 'Connect another') }),
      el('p', { className: 'sees', textContent: L('Na sua IA, adicione um conector com este endereço:', 'In your AI, add a connector with this address:') }),
      addressCard(),
      past.length ? el('h2', { textContent: L('O que ela fez', 'What it did') }) : null,
      ...past.map((c) => el('div', { className: 'card' }, el('b', { textContent: `${LABEL[c.status]} · ${when(c.created_at)}` }), lines(c))),
      account(user.data.session && user.data.session.user.email),
    );
  }

  async function start() {
    try {
      const { data } = await db.auth.getSession();
      if (!data.session) return authorizationId || params.get('change') ? login() : welcome();
      if (authorizationId) return await consent();
      return await home();
    } catch (e) {
      console.error(e);
      message(L('Algo deu errado', 'Something went wrong'), L('Recarregue a página.', 'Reload the page.'));
    }
  }
  start();
})();
