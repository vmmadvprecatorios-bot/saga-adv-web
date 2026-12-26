#!/usr/bin/env node
/* CELULAR E TABLET (25/12/2026, polimento, rodada 2): com o banco SIMULADO (ferramentas/prints_aparencia.js), confere que
   nenhuma tela da lista passa da largura (360, 390, 768, 820 e 900 px), que no celular a barra de cima tem só menu, busca, sino e
   foto com 40 px de toque, que o menu da foto traz e aciona os outros botões, e que a lista do Chat ocupa a tela inteira.
   Desde 26/12/2026 confere também o iPhone 17 Pro Max como aplicativo (barrinha de baixo, Chat e janela de formulário).
   Uso: node ferramentas/teste_celular.js   (cerca de 1 minuto; sai com 1 se algo falhar) */
'use strict';
const { chromium, devices } = require('playwright');
const P = require('./prints_aparencia.js');
const TELAS = ['login_padrao_metalico.html', 'dashboard_padrao_metalico.html', 'lista_processos_padrao_metalico.html?fase=juridico',
  'lista_processos_padrao_metalico.html?fase=captacao', 'ficha_cliente_padrao_metalico_FINAL.html?pessoa_id=c1', 'chat_interno_padrao_metalico.html',
  'biblioteca_padrao_metalico_FINAL.html', 'notas.html', 'ponto_eletronico_padrao_metalico.html?aba=cadastro', 'manual.html'];
let falhas = 0;
const ok = (c, t) => { if (!c) falhas++; console.log((c ? 'OK     ' : 'FALHOU ') + t); };
(async () => {
  const srv = await P.servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/', nav = await chromium.launch();
  P.PERFIL.tema = 'light'; P.PERFIL.preferencias = {};
  const abrir = async w => {
    const cel = w <= 760;
    const c = await nav.newContext(Object.assign({ viewport: { width: w, height: cel ? 844 : 1180 }, hasTouch: true }, cel ? { isMobile: true, userAgent: devices['iPhone 13'].userAgent } : {}));
    await c.route(/^https:/, r => r.abort());
    await c.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', r => P.banco(r).catch(() => {}));
    await c.addInitScript(P.preparo(), { sessao: P.SESSAO, uid: P.UID, cor: null, claro: true, foto: null, letra: null, agora: Date.now() });
    return c;
  };
  const ir = async (c, t) => { const p = await c.newPage(); await p.goto(base + t); await p.waitForSelector('#topbarSaga #avatarTop', { state: 'attached', timeout: 20000 }).catch(() => {}); await p.waitForTimeout(2000); return p; };
  const larguras = async w => {
    const c = await abrir(w), ruins = [];
    for (let i = 0; i < TELAS.length; i += 3) await Promise.all(TELAS.slice(i, i + 3).map(async t => {
      const p = await ir(c, t);
      const m = await p.evaluate(() => { const W = document.documentElement.clientWidth; const b = document.querySelector('#topbarSaga'); const f = b ? [...b.querySelectorAll('.top-right *')].filter(e => e.offsetWidth && !e.closest('.popover') && e.getBoundingClientRect().right > W + 1).length : 0; return { W, s: document.documentElement.scrollWidth, f }; });
      if (m.s > w + 1 || m.f) ruins.push(t + ' (' + m.s + ' px)');
      await p.close();
    }));
    ok(!ruins.length, w + ' px: ' + TELAS.length + ' telas sem passar da largura' + (ruins.length ? ': ' + ruins.join(', ') : ''));
    await c.close();
  };
  const novaTarefa = async w => {
    const c = await abrir(w), p = await ir(c, 'minhas_tarefas.html');
    const m = await p.evaluate(() => { const b = [...document.querySelectorAll('.acoes-header-tarefas>*')].filter(e => e.offsetWidth); return { ok: b.some(e => e.id === 'btnNovaTarefa') && b.every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= document.documentElement.clientWidth; }), d: Math.round(document.getElementById('btnNovaTarefa').getBoundingClientRect().right) }; });
    ok(m.ok, w + ' px: em Minhas Tarefas os botões do alto aparecem inteiros ("Nova tarefa" termina em ' + m.d + ' px)');
    await c.close();
  };
  const barra = async () => {
    const c = await abrir(390), p = await ir(c, 'lista_processos_padrao_metalico.html?fase=juridico');
    const b = await p.evaluate(() => [...document.querySelectorAll('#topbarSaga .top-right :is(button,a.icon-btn,.avatar)')].filter(e => e.offsetWidth && !e.closest('.popover')).map(e => { const a = getComputedStyle(e, '::after'); return { id: e.id, h: Math.max(e.offsetHeight, a.content !== 'none' ? parseFloat(a.height) || 0 : 0) }; }));
    ok(b.map(x => x.id).join() === 'buscaCelBtn,notifBtn,avatarTop' && b.every(x => x.h >= 40), 'barra do celular: ' + b.map(x => x.id + ' ' + x.h).join(', '));
    ok(await p.evaluate(() => document.getElementById('graficosProcessos').hidden && document.getElementById('btnGraficosProcessos').textContent === 'Mostrar gráficos'), 'Jurídico no celular: gráficos começam recolhidos');
    await p.tap('#btnGraficosProcessos'); await p.waitForTimeout(900);
    ok(await p.evaluate(() => { const x = document.querySelector('.saga-pontos'); return !!x && x.children.length > 1 && x.querySelectorAll('.agora').length === 1; }), 'gráficos que correm para o lado têm os pontinhos');
    const menu = async () => { await p.tap('#avatarTop'); await p.waitForTimeout(350); };
    const linha = id => p.evaluate(i => { const l = document.querySelector('#avatarPop [data-cel="' + i + '"]'); return l && l.offsetHeight >= 40 ? l.innerText.trim() : ''; }, id);
    await menu();
    for (const id of ['ajudaBtn', 'refreshBtn', 'themeToggle', 'privBtn', 'cadeadoBtn']) ok(!!(await linha(id)), 'menu da foto traz ' + id + ' com 40 px');
    await p.tap('#avatarPop [data-cel=themeToggle]'); await p.waitForTimeout(500);
    ok(await p.evaluate(() => document.body.getAttribute('data-theme')) === 'dark', 'menu da foto muda o tema');
    await menu(); await p.tap('#avatarPop [data-cel=privBtn]'); await menu();
    ok(/^Mostrar/.test(await linha('privBtn')), 'menu da foto oculta os dados e passa a oferecer mostrar');
    await p.tap('#avatarPop [data-cel=cadeadoBtn]'); await menu();
    ok(/^Destravar/.test(await linha('cadeadoBtn')), 'menu da foto trava a tela e passa a oferecer destravar');
    const q = await ir(c, 'chat_interno_padrao_metalico.html');
    const L = () => q.evaluate(() => { const l = document.getElementById('listaConversas'), j = document.getElementById('janelaConversa'); return [l.offsetWidth, j.offsetWidth]; });
    ok((await L())[0] >= 389, 'Chat no celular: a lista ocupa a tela inteira');
    await q.evaluate(() => document.getElementById('listaConversas').classList.add('escondida'));
    const d = await L(); ok(d[0] === 0 && d[1] >= 389, 'Chat no celular: a conversa aberta ocupa a tela inteira');
    ok(await q.evaluate(() => { const a = [...document.querySelectorAll('.aba-chat')]; document.getElementById('listaConversas').classList.remove('escondida'); const um = new Set(a.map(x => x.offsetTop)).size === 1; a[3].click(); return um && a[3].classList.contains('active') && document.querySelectorAll('.aba-chat.active').length === 1; }), 'Chat: as cinco abas numa faixa só e uma escolhida');
    await c.close();
  };
  /* iPhone 17 Pro Max como APLICATIVO (26/12/2026, rodada 1): 440 x 894 (sem a barra de status preta), barrinha de baixo de
     34 px (área segura simulada pelo navegador). A caixa do Chat e os botões da janela de formulário ficam acima da barrinha,
     o campo tem letra 16 (sem o zoom do iPhone ao tocar) e o computador fica igual (sem a marca nem o espaço da barrinha). */
  const iphone = async () => {
    const c = await nav.newContext({ viewport: { width: 440, height: 894 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, userAgent: devices['iPhone 17 Pro Max'].userAgent });
    await c.route(/^https:/, r => r.abort());
    await c.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', r => P.banco(r).catch(() => {}));
    await c.addInitScript(P.preparo(), { sessao: P.SESSAO, uid: P.UID, cor: null, claro: true, foto: null, letra: null, agora: Date.now() });
    const pg = async t => { const p = await c.newPage(); const cdp = await c.newCDPSession(p);
      await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 0, bottom: 34, left: 0, right: 0 } });
      await p.goto(base + t); await p.waitForSelector('#topbarSaga #avatarTop', { state: 'attached', timeout: 20000 }).catch(() => {}); await p.waitForTimeout(2000); return p; };
    const H = 894, LIM = H - 34;
    const q = await pg('chat_interno_padrao_metalico.html');
    const m = await q.evaluate(() => { document.getElementById('listaConversas').classList.add('escondida'); const b = document.getElementById('barraEnvio'); b.style.display = 'flex'; document.getElementById('mensagensScroll').style.display = 'flex';
      const r = document.getElementById('linhaEnvio').getBoundingClientRect(), t = document.getElementById('campoMensagem');
      return { marca: document.documentElement.classList.contains('saga-barrinha'), fim: Math.round(r.bottom), letra: parseFloat(getComputedStyle(t).fontSize), ph: t.placeholder, alto: document.documentElement.scrollHeight }; });
    ok(m.marca, 'iPhone 17 Pro Max: o sistema reconhece a barrinha de baixo (html.saga-barrinha)');
    ok(m.fim <= LIM, 'iPhone 17 Pro Max: a caixa de mensagem do Chat termina em ' + m.fim + ' px, acima da barrinha (' + LIM + ' px)');
    ok(m.letra >= 16 && m.ph === 'Mensagem', 'iPhone 17 Pro Max: caixa do Chat com letra ' + m.letra + ' px (sem zoom) e o texto curto "' + m.ph + '"');
    ok(m.alto <= H + 1, 'iPhone 17 Pro Max: a tela do Chat não rola inteira (altura ' + m.alto + ' px), a barra de cima fica no lugar');
    const t = await pg('minhas_tarefas.html');
    await t.tap('#btnNovaTarefa'); await t.waitForTimeout(1200);
    const j = await t.evaluate(() => { const jan = document.querySelector('[data-saga-janela-ativa]'); if (!jan) return null; return [...jan.querySelectorAll('button')].filter(b => b.offsetParent && /Salvar|Cancelar/.test(b.innerText)).map(b => Math.round(b.getBoundingClientRect().bottom)); });
    ok(j && j.length >= 2 && j.every(y => y <= LIM), 'iPhone 17 Pro Max: Cancelar e Salvar da Nova tarefa acima da barrinha (' + JSON.stringify(j) + ')');
    // rodada 3: faixa de abas que corre para o lado ganha o esmaecido na ponta (Financeiro)
    const fi = await pg('financeiro.html'); await fi.waitForTimeout(3500);
    const fx = await fi.evaluate(() => [...document.querySelectorAll('[data-saga-faixa]')].filter(e => e.classList.contains('saga-faixa-dir')).length);
    ok(fx >= 1, 'iPhone 17 Pro Max: abas do Financeiro que correm para o lado mostram que há mais (' + fx + ' faixa)');
    // deitado (rodada 2): 956 x 440, entalhe de 62 px dos lados e barrinha de 21 px: desenho do celular, nada sob o entalhe
    const dp = await c.newPage(); await dp.setViewportSize({ width: 956, height: 440 });
    await (await c.newCDPSession(dp)).send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 0, bottom: 21, left: 62, right: 62 } });
    await dp.goto(base + 'dashboard_padrao_metalico.html'); await dp.waitForSelector('#topbarSaga #avatarTop', { state: 'attached', timeout: 20000 }).catch(() => {}); await dp.waitForTimeout(2000);
    const dd = await dp.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(); return { menu: Math.round(r('#sidebarSaga').right), ham: Math.round(r('#topbarSaga .hamburger').left), foto: Math.round(r('#avatarTop').right), barra: [Math.round(r('#topbarSaga').left), Math.round(r('#topbarSaga').right)], sw: document.documentElement.scrollWidth }; });
    ok(dd.menu <= 0 && dd.ham >= 62 && dd.foto <= 956 - 62 && dd.barra[0] <= 0 && dd.barra[1] >= 956 && dd.sw <= 957, 'iPhone deitado: menu escondido (desliza), barra de ponta a ponta e botões fora do entalhe (' + JSON.stringify(dd) + ')');
    await dp.tap('#topbarSaga .hamburger'); await dp.waitForTimeout(600);
    const dm = await dp.evaluate(() => { const s = document.getElementById('sidebarSaga'); return { aberto: s.classList.contains('open'), item: Math.round(s.querySelector('.nav-item').getBoundingClientRect().left) }; });
    ok(dm.aberto && dm.item >= 62, 'iPhone deitado: o menu abre pelo botão e os itens começam depois do entalhe (' + JSON.stringify(dm) + ')');
    await c.close();
    const d = await nav.newContext({ viewport: { width: 1280, height: 800 } });
    await d.route(/^https:/, r => r.abort());
    await d.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', r => P.banco(r).catch(() => {}));
    await d.addInitScript(P.preparo(), { sessao: P.SESSAO, uid: P.UID, cor: null, claro: true, foto: null, letra: null, agora: Date.now() });
    const pc = await d.newPage(); await pc.goto(base + 'minhas_tarefas.html'); await pc.waitForTimeout(2500);
    const k = await pc.evaluate(() => ({ marca: document.documentElement.classList.contains('saga-barrinha') || document.documentElement.classList.contains('saga-entalhe'), pb: getComputedStyle(document.body).paddingBottom, pl: getComputedStyle(document.body).paddingLeft }));
    ok(!k.marca && k.pb === '0px' && k.pl === '0px', 'computador: sem a marca da barrinha e sem espaço a mais na tela (' + k.pb + ', ' + k.pl + ')');
    await d.close();
  };
  await Promise.all([larguras(360).then(() => larguras(900)), larguras(390).then(() => larguras(820)), larguras(768), barra(), novaTarefa(360).then(() => novaTarefa(390)), iphone()]);
  await nav.close(); srv.close();
  console.log(falhas ? 'FALHOU: ' + falhas : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
})();
