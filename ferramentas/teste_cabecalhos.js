/* Cabeçalhos, abas, listas vazias, gráficos sem dados e filtros (25/12/2026, polimento, rodada 5). Chromium + banco SIMULADO.
   node ferramentas/teste_cabecalhos.js [--cel] [--escuro] */
'use strict';
const { chromium, devices } = require('playwright'); const P = require('./prints_aparencia.js');
const CEL = process.argv.includes('--cel'), ESC = process.argv.includes('--escuro');
let ruim = 0; const ok = (c, n, x) => { console.log((c ? 'OK     ' : 'FALHOU ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) ruim++; };
const CAB = ['autos_baixar', 'cartas', 'clientes_perfil', 'relatorios_clientes', 'disparos_email', 'sugestoes', 'pedidos_busca', 'pedidos_claude', 'registro_atividades', 'precatorios', 'manual', 'financeiro', 'marketing_campanhas_padrao_metalico', 'teses', 'gestao_colaboradores_padrao_metalico', 'parceiros'];
const TAREFA = [{ id: '00000000-0000-4000-8000-0000000000a1', titulo: 'Tarefa inventada', status: 'pendente', prioridade: 'media', responsavel_id: P.UID, criado_por_id: P.UID, coluna_id: null, criado_em: '2026-12-20T12:00:00Z', atualizado_em: '2026-12-20T12:00:00Z' }];
(async () => {
  const srv = await P.servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/', nav = await chromium.launch();
  P.PERFIL.tema = ESC ? 'dark' : 'light';
  async function abrir(url, dados) {
    const ctx = await nav.newContext(CEL ? Object.assign({}, devices['iPhone 13'], { deviceScaleFactor: 1 }) : { viewport: { width: 1366, height: 800 } });
    await ctx.route(/^https:\/\/(?!fmoskdxgjulagedzjxxk)/, r => r.abort());
    await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', r => {
      const t = new URL(r.request().url()).pathname;
      if (r.request().method() === 'GET' && dados && dados[t]) return r.fulfill({ status: 200, headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' }, body: JSON.stringify(dados[t]) });
      return P.banco(r);
    });
    await ctx.addInitScript(P.preparo(), { sessao: P.SESSAO, uid: P.UID, cor: null, claro: !ESC, foto: null, letra: null, agora: Date.now() });
    const p = await ctx.newPage(); p.erros = []; p.on('pageerror', e => p.erros.push(e.message));
    await p.goto(base + url, { waitUntil: 'load' });
    await p.waitForFunction(() => !document.documentElement.classList.contains('saga-carregando') && [...document.querySelectorAll('h1')].some(h => h.offsetWidth), null, { timeout: 15000 }).catch(() => 0);
    await p.waitForTimeout(700); return p;
  }
  const tarefas = [];
  CAB.forEach(t => tarefas.push(async () => {
    const p = await abrir(t + '.html');
    const m = await p.evaluate(() => {
      const c = document.querySelector('.page-head'), r = e => e.getBoundingClientRect(), vis = e => e.offsetWidth > 0;
      const caixa = r(c), h = r(c.querySelector('h1')), ac = [...c.children].filter(vis).slice(1), u = ac.length ? r(ac[ac.length - 1]) : null, pp = c.querySelector('p');
      const vz = [...document.querySelectorAll('.vazio,.si-vazio,.tb-vazio,.coluna-vazia')].filter(vis).map(e => getComputedStyle(e)).filter(s => s.fontStyle === 'italic' || s.borderTopStyle === 'dashed').length;
      return { esq: Math.abs(h.left - caixa.left), dir: u ? Math.abs(caixa.right - u.right) : 0, linha: !u || u.top < h.bottom + 60, lado: document.documentElement.scrollWidth - innerWidth, vz, txt: pp ? Math.round(r(pp).height / (parseFloat(getComputedStyle(pp).lineHeight) || 16)) : 0 };
    });
    ok(m.esq < 20, t + ': título à esquerda', m); ok(m.lado <= 1, t + ': não rola para o lado', m.lado); ok(!m.vz, t + ': lista vazia no desenho único', m.vz);
    if (!CEL) { ok(m.dir < 20 && m.linha, t + ': ações à direita, na linha do título', m); if (/^(autos|cartas|clientes)/.test(t)) ok(m.txt <= 2, t + ': texto em até 2 linhas', m.txt); }
    ok(!p.erros.length, t + ': sem erro na tela', p.erros); await p.context().close();
  }));
  // gráficos sem nenhum dado: recolhidos sozinhos, abrem e fecham no botão, sem mudar a escolha guardada
  [['financeiro.html', '#graficosFinanceiro .sr-toggle', '#graficosFinanceiro .sr-graficos'], ['monitoramento_multi_oab.html', '#btnGraficosIntim', '#intimGraficos'], ['calendario_padrao_metalico.html', '#roscasAgenda .sr-toggle', '#roscasAgenda .sr-graficos'],
    ['lista_processos_padrao_metalico.html?fase=juridico', '#btnGraficosProcessos', '#graficosProcessos'], ['lista_processos_padrao_metalico.html?fase=juridico', '.pn-tog', '#pnCorpo']].forEach(([u, b, g]) => tarefas.push(async () => {
    const p = await abrir(u), n = u.split('.')[0] + ' ' + b, st = () => p.evaluate(([b, g]) => [document.querySelector(b).textContent, document.querySelector(g).offsetHeight > 10, JSON.stringify(Object.keys(localStorage).filter(k => /ocult/.test(k)).map(k => k + localStorage[k]))], [b, g]);
    const a = await st(); ok(/^Mostrar/.test(a[0]) && !a[1], n + ': sem dados, recolhido sozinho', a);
    await p.click(b); await p.waitForTimeout(700); const x = await st(); ok(/^Ocultar/.test(x[0]) && x[1], n + ': o botão abre', x);
    await p.click(b); await p.waitForTimeout(700); const y = await st(); ok(/^Mostrar/.test(y[0]) && !y[1], n + ': o botão fecha', y);
    if (!CEL) ok(y[2] === a[2], n + ': a escolha guardada não muda', [a[2], y[2]]);
    ok(!p.erros.length, n + ': sem erro na tela', p.erros); await p.context().close();
  }));
  tarefas.push(async () => { // com dado, o gráfico continua aberto e a escolha é guardada
    const p = await abrir('gestao_colaboradores_padrao_metalico.html'), b = '#roscasColaboradores .sr-toggle';
    ok(await p.textContent(b) === 'Ocultar gráficos', 'com dados, o gráfico fica aberto'); await p.click(b); await p.waitForTimeout(500);
    ok(await p.evaluate(() => localStorage.getItem('saga-colaboradores-roscas-ocultas')) === '1', 'com dados, a escolha é guardada');
    await p.context().close();
  });
  tarefas.push(async () => {
    const p = await abrir('teses.html'), nomes = () => p.evaluate(() => [...document.querySelectorAll('#abas .pill')].filter(b => b.offsetWidth).map(b => b.textContent));
    ok((await nomes()).length === 4, 'Teses: três abas e o menu Bases', await nomes());
    await p.click('#btnBases'); await p.waitForTimeout(350);
    const m = await p.evaluate(() => { const r = document.getElementById('menuBases').getBoundingClientRect(); return [r.left >= 0 && r.right <= innerWidth && getComputedStyle(document.getElementById('menuBases')).visibility === 'visible', document.querySelectorAll('.base-op:not([hidden])').length]; });
    ok(m[0] && m[1] === 7, 'Teses: o menu abre dentro da tela com as 7 bases', m);
    await p.keyboard.press('Escape'); await p.waitForTimeout(350); ok(await p.evaluate(() => getComputedStyle(document.getElementById('menuBases')).visibility) === 'hidden', 'Teses: Esc fecha o menu');
    await p.click('#btnBases'); await p.click('#abaMapa'); await p.waitForTimeout(500);
    ok(await p.evaluate(() => document.getElementById('aba-mapa').classList.contains('ativo') && /Mapa dos servidores/.test(document.getElementById('btnBases').textContent)), 'Teses: escolher a base abre a aba e mostra o nome dela');
    await p.goto(base + 'teses.html', { waitUntil: 'load' }); await p.waitForTimeout(2500);
    ok(await p.evaluate(() => document.getElementById('aba-mapa').classList.contains('ativo')), 'Teses: ao voltar, a base lembrada abre de novo');
    ok(!p.erros.length, 'Teses: sem erro na tela', p.erros); await p.context().close();
  });
  tarefas.push(async () => {
    const p = await abrir('monitoramento_multi_oab.html'), v = () => p.evaluate(() => document.getElementById('siMaisFiltros').offsetHeight > 10);
    ok(!(await v()), 'Intimações: "Mais filtros" começa fechado'); await p.click('[data-acao="mais-filtros"]'); await p.waitForTimeout(600); ok(await v(), 'Intimações: "Mais filtros" abre');
    ok(await p.evaluate(() => document.querySelectorAll('#intimFiltros [data-f]').length) === 10, 'Intimações: os 10 filtros continuam lá');
    ok(await p.locator('.si-acoes [data-re-abrir]').count() === 1, 'Intimações: "Radar do e-mail" na linha das ações');
    await p.reload({ waitUntil: 'load' }); await p.waitForTimeout(2500); ok(await v(), 'Intimações: a escolha fica lembrada');
    ok(!p.erros.length, 'Intimações: sem erro na tela', p.erros); await p.context().close();
  });
  tarefas.push(async () => {
    const p = await abrir('minhas_tarefas.html'); ok(await p.isVisible('#tarefasVazio'), 'Tarefas: quadro vazio diz que não há tarefa');
    await p.click('#tarefasVazio [data-vazio="nova"]'); await p.waitForTimeout(700); ok(await p.isVisible('#modalTarefa .modal-tf'), 'Tarefas: "+ Nova tarefa" abre a janela'); await p.context().close();
    const q = await abrir('minhas_tarefas.html', { '/rest/v1/tarefas': TAREFA }), n = await q.evaluate(() => window.SAGA_TASKS.length);
    ok(n === 1 && !(await q.isVisible('#tarefasVazio')), 'Tarefas: com tarefa, a frase não aparece', n);
    await q.context().close();
  });
  ['financeiro', 'marketing_campanhas_padrao_metalico'].forEach(t => tarefas.push(async () => {
    const p = await abrir(t + '.html'), d = await p.evaluate(() => document.getElementById('abas').getBoundingClientRect().top - document.querySelector('.page-head').getBoundingClientRect().bottom);
    ok(d >= 0 && d < 40, t + ': as abas ficam logo abaixo do título', d); await p.context().close();
  }));
  tarefas.push(async () => {
    const p = await abrir('lista_processos_padrao_metalico.html?fase=captacao'), s = await p.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetWidth && /^Limpar filtros/.test(b.textContent.trim())).map(b => getComputedStyle(b).textDecorationLine));
    ok(s.length > 0 && s.every(x => x === 'none'), '"Limpar filtros" sem sublinhado', s); await p.context().close();
  });
  await Promise.all([0, 1, 2].map(async () => { while (tarefas.length) { const f = tarefas.shift(); try { await f(); } catch (e) { ok(false, 'erro no teste', String(e.message).slice(0, 300)); } } }));
  await nav.close(); srv.close(); console.log(ruim ? ruim + ' FALHA(S)' : 'TUDO CERTO'); process.exit(ruim ? 1 : 0);
})();
