#!/usr/bin/env node
/* TESTE DO PONTO (14/12/2026, Dr. Victor pelo Diário 6), com o banco SIMULADO (dados inventados):
   (1) contador "N atividades" por dia: vem da relatorio_atividades_dias (bloco 633), inclusive nos
       dias do fim do mês (antes só chegavam as 1.000 primeiras linhas);
   (2) relatório do dia aberto do painel do mês (Ponto > Equipe) abre NA FRENTE do painel e, ao
       fechar, o painel do mês continua aberto; menu e barra não mudam de lugar;
   (3) a linha do tempo do dia busca em partes de 1.000 (range) sem repetir linha;
   (4) erro da contagem aparece à vista;
   (5) colaboradora FORA DA FOLHA (bloco 634, batidas do sistema): aparece na Equipe numa linha à parte,
       com entrada, almoço e saída, e fica fora das contas da equipe (banco de horas, folha, gráficos).
     node ferramentas/teste_ponto_janelas.js [pasta-dos-prints]
   Computador e iPhone. Nada sai para a internet. */
'use strict';
const path = require('path'), fs = require('fs');
const { chromium, devices } = require('playwright');
const P = require('./prints_aparencia.js');
const PASTA = process.argv[2] || path.join(__dirname, '.prints');
fs.mkdirSync(PASTA, { recursive: true });

const HOJE = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Maceio', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const [ANO, MES] = HOJE.split('-');
const ULTIMO = HOJE; // o último dia do mês com atividade = hoje
const COLABS = [
  { id: 'c1', codigo: 'C010', nome: 'Victor Teste', regime: 'Diretoria', usuario_id: 'p1', ativo: true, data_admissao: '2025-01-01', usuarios: { auth_user_id: P.UID } },
  { id: 'c2', codigo: 'C002', nome: 'Ana <b>Inventada</b>', regime: 'CLT', usuario_id: 'p2', ativo: true, data_admissao: '2025-01-01', cargo: 'Assistente', usuarios: { auth_user_id: 'u2' } },
  { id: 'c3', codigo: 'C011', nome: 'Rita Inventada', regime: 'Diretoria', usuario_id: 'p3', cargo: 'Assistente jurídica', fora_da_folha: true, agente: 'x', usuarios: { auth_user_id: 'u3' } }
];
const MARCAS_C3 = [['08:14', 0], ['12:07', 1], ['13:12', 2], ['18:02', 3]].map(([h, slot]) => ({ colaborador_id: 'c3', data: HOJE, slot, momento: HOJE + 'T' + h + ':00-03:00', origem: 'agente', modalidade: null }));
let ERRO_CONTAGEM = false;
const pedidosRange = [];
// 1.500 atividades no dia de hoje (para conferir as partes de 1.000)
function eventosDoDia(dia) {
  const l = [];
  for (let i = 0; i < 1500; i++) l.push({ momento: dia + 'T' + String(9 + Math.floor(i / 200)).padStart(2, '0') + ':' + String(i % 60).padStart(2, '0') + ':00-03:00', origem: 'Tarefa', descricao: 'Atividade inventada nº ' + i, pessoa_id: null, cliente: null, processo_id: null });
  return l;
}
global.RPC_EXTRA = nome => {
  switch (nome) {
    case 'ponto_meu_colaborador': return 'c1';
    case 'ponto_ve_equipe': case 'ponto_aprova': case 'ponto_gerencia': case 'ponto_exporta': return true;
    default: return null;
  }
};
global.TABELA_EXTRA = t => {
  if (t === 'ponto_colaboradores') return COLABS;
  if (t === 'ponto_regimes') return [{ nome: 'Diretoria', livre: true }, { nome: 'CLT', livre: false }];
  if (t === 'ponto_jornadas') return [{ id: 'j2', colaborador_id: 'c2', vigente_desde: null, entrada_min: 480, saida_min: 1080, carga_min: 480 }];
  if (t === 'ponto_config') return [{ id: true, tolerancia_min: 10, limite_alerta: 3, inicio_contagem: null, dia_fechamento: 25 }];
  return null;
};
async function rota(route) {
  const req = route.request(), u = new URL(req.url()), p = u.pathname;
  const cab = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Access-Control-Expose-Headers': 'Content-Range', 'Content-Type': 'application/json' };
  if (req.method() !== 'OPTIONS' && p === '/rest/v1/ponto_marcacoes') {
    const col = (u.searchParams.get('colaborador_id') || '').replace('eq.', '');
    const l = MARCAS_C3.filter(m => !col || m.colaborador_id === col);
    return route.fulfill({ status: 200, headers: Object.assign({ 'Content-Range': '0-' + Math.max(0, l.length - 1) + '/' + l.length }, cab), body: JSON.stringify(l) });
  }
  if (req.method() !== 'OPTIONS' && p === '/rest/v1/rpc/relatorio_atividades_dias') {
    if (ERRO_CONTAGEM) return route.fulfill({ status: 500, headers: cab, body: JSON.stringify({ code: '57014', message: 'canceling statement due to statement timeout' }) });
    const dias = []; for (let d = 1; d <= +HOJE.slice(8); d++) dias.push({ dia: ANO + '-' + MES + '-' + String(d).padStart(2, '0'), n: 600 + d });
    return route.fulfill({ status: 200, headers: cab, body: JSON.stringify(dias) });
  }
  if (req.method() !== 'OPTIONS' && p === '/rest/v1/rpc/relatorio_atividades') {
    const corpo = JSON.parse(req.postData() || '{}');
    const tudo = eventosDoDia(corpo.p_ini);
    // supabase-js manda o range como offset/limit na URL; sem eles, o banco real corta em 1.000
    const off = +(u.searchParams.get('offset') || 0), lim = Math.min(+(u.searchParams.get('limit') || 1000), 1000);
    pedidosRange.push(off + '+' + lim);
    return route.fulfill({ status: 200, headers: cab, body: JSON.stringify(tudo.slice(off, off + lim)) });
  }
  return P.banco(route);
}
const resultados = []; const ok = (c, m) => { resultados.push((c ? 'OK   ' : 'FALHA') + ' ' + m); };
(async () => {
  const srv = await P.servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/';
  const nav = await chromium.launch();
  for (const caso of [{ id: 'computador' }, { id: 'iphone', celular: true }]) {
    P.PERFIL.preferencias = { cor: 'vidro-azul' }; P.PERFIL.tema = 'dark';
    const ctx = await nav.newContext(caso.celular ? Object.assign({}, devices['iPhone 13']) : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', rota);
    await ctx.addInitScript(P.preparo(), { sessao: P.SESSAO, uid: P.UID, cor: 'vidro-azul', claro: false, foto: null, letra: null, agora: Date.now() });
    const pg = await ctx.newPage(); const erros = []; pg.on('pageerror', e => erros.push(e.message));
    await pg.goto(base + 'ponto_eletronico_padrao_metalico.html', { waitUntil: 'load' });
    await pg.waitForTimeout(2500);
    // (1) contador no Meu ponto: o dia de hoje (fim do mês) tem o número
    const txtHoje = await pg.evaluate(k => { const b = document.querySelector('#tbMes [data-rel="' + k + '"]'); return b ? b.textContent : null; }, ULTIMO);
    ok(txtHoje && /\d+ atividades/.test(txtHoje), caso.id + ': Meu ponto, dia ' + ULTIMO + ' mostra "' + txtHoje + '"');
    // (2) Equipe > linha da Ana > painel do mês > relatório do dia
    await pg.evaluate(() => { const b = document.getElementById('abaEquipeBtn'); if (b) { b.style.display = ''; b.click(); } });
    await pg.waitForTimeout(800);
    // (5) fora da folha: linha à parte na Equipe e fora das contas
    await pg.waitForTimeout(800);
    const ap = await pg.evaluate(() => { const tr = document.querySelector('#tbEquipe tr.eq-aparte'); return { txt: tr ? tr.textContent : null, tit: !!document.querySelector('#tbEquipe tr.eq-aparte-tit'), conta: state.colabsPonto.some(c => c.id === 'c3'), aparte: (state.colabsAParte || []).map(c => c.id).join(',') }; });
    ok(ap.txt && /Rita Inventada/.test(ap.txt) && /08:14/.test(ap.txt) && /18:02/.test(ap.txt) && /12:07–13:12/.test(ap.txt), caso.id + ': fora da folha aparece na Equipe com entrada, almoço e saída (' + (ap.txt || '').replace(/\s+/g, ' ').slice(0, 90) + ')');
    ok(ap.tit && !ap.conta && ap.aparte === 'c3', caso.id + ': fora da folha fica fora das contas da equipe (folha, banco, gráficos)');
    await pg.screenshot({ path: path.join(PASTA, 'ponto-' + caso.id + '-0-equipe-a-parte.png'), fullPage: false });
    await pg.evaluate(() => { if (typeof abrirMesColab === 'function') abrirMesColab('c2'); });
    await pg.waitForTimeout(1200);
    const menuAntes = await pg.evaluate(() => { const s = document.getElementById('sidebarSaga'), t = document.querySelector('.topbar,#sagaTopbar,header'); const r = e => e ? (b => [Math.round(b.left), Math.round(b.top), Math.round(b.width)])(e.getBoundingClientRect()) : null; return JSON.stringify([r(s), r(t)]); });
    const txtMc = await pg.evaluate(k => { const b = document.querySelector('#mcTb [data-rel="' + k + '"]'); return b ? b.textContent : null; }, ULTIMO);
    ok(txtMc && /\d+ atividades/.test(txtMc), caso.id + ': painel do mês da Ana, dia ' + ULTIMO + ' mostra "' + txtMc + '"');
    await pg.screenshot({ path: path.join(PASTA, 'ponto-' + caso.id + '-1-painel-mes.png') });
    // 31/12/2026 (Dr. Victor: "em cima da tabela do mês a roda não rola a janela"): a roda vertical em cima da tabela (que só corre para o lado) rola a janela
    const rodaAntes = await pg.evaluate(() => document.getElementById('modalColab').scrollTop);
    const bx = await (await pg.$('#mcTb')).boundingBox(); await pg.mouse.move(bx.x + 150, Math.min(bx.y + 40, 600)); await pg.mouse.wheel(0, 300); await pg.waitForTimeout(400);
    const rodaDepois = await pg.evaluate(() => { const o = document.getElementById('modalColab'); return { top: o.scrollTop, max: o.scrollHeight - o.clientHeight }; });
    ok(rodaDepois.max <= 0 || rodaDepois.top > rodaAntes, caso.id + ': roda em cima da tabela do mês rola a janela (' + rodaAntes + ' → ' + rodaDepois.top + ' de ' + rodaDepois.max + ')');
    await pg.evaluate(() => { document.getElementById('modalColab').scrollTop = 0; });
    await pg.evaluate(k => { const b = document.querySelector('#mcTb [data-rel="' + k + '"]'); b.scrollIntoView({ block: 'center' }); b.click(); }, ULTIMO);
    await pg.waitForTimeout(1500);
    const frente = await pg.evaluate(() => {
      const m = document.querySelector('#modalRel .modal'); const b = m.getBoundingClientRect();
      const el = document.elementFromPoint(b.left + b.width / 2, b.top + Math.min(40, b.height / 2));
      return { naFrente: !!(el && el.closest('#modalRel')), colabAberto: document.getElementById('modalColab').classList.contains('open'), ativa: (document.querySelector('[data-saga-janela-ativa]') || {}).id || null };
    });
    ok(frente.naFrente, caso.id + ': relatório do dia aparece NA FRENTE do painel do mês');
    ok(frente.colabAberto, caso.id + ': painel do mês continua aberto por trás');
    ok(frente.ativa === 'modalRel' || frente.ativa === null, caso.id + ': janela da frente para a rolagem = ' + frente.ativa);
    const linhas = await pg.evaluate(() => document.querySelectorAll('#relLinha .lt-item:not(.lt-gap)').length);
    ok(linhas >= 1500 || /1\.?500/.test(await pg.evaluate(() => document.getElementById('relResumo').textContent)), caso.id + ': linha do tempo com as 1.500 atividades do dia (itens: ' + linhas + '; pedidos ' + pedidosRange.slice(-2).join(', ') + ')');
    await pg.screenshot({ path: path.join(PASTA, 'ponto-' + caso.id + '-2-relatorio-na-frente.png') });
    await pg.evaluate(() => fecharModal('modalRel'));
    await pg.waitForTimeout(600);
    const depois = await pg.evaluate(() => ({ colab: document.getElementById('modalColab').classList.contains('open'), rel: document.getElementById('modalRel').classList.contains('open'), trava: document.documentElement.classList.contains('saga-janela-aberta') }));
    ok(depois.colab && !depois.rel, caso.id + ': ao fechar o relatório, volta ao painel do mês da Ana');
    ok(depois.trava, caso.id + ': tela de trás continua parada (ainda há janela aberta)');
    const menuDepois = await pg.evaluate(() => { const s = document.getElementById('sidebarSaga'), t = document.querySelector('.topbar,#sagaTopbar,header'); const r = e => e ? (b => [Math.round(b.left), Math.round(b.top), Math.round(b.width)])(e.getBoundingClientRect()) : null; return JSON.stringify([r(s), r(t)]); });
    ok(menuAntes === menuDepois, caso.id + ': menu e barra no mesmo lugar ' + menuDepois);
    await pg.evaluate(() => fecharModal('modalColab'));
    await pg.waitForTimeout(400);
    ok(!(await pg.evaluate(() => document.documentElement.classList.contains('saga-janela-aberta'))), caso.id + ': fechou todas, a tela de trás solta');
    // (4) erro da contagem à vista
    ERRO_CONTAGEM = true;
    await pg.evaluate(() => abrirMesColab('c2')); await pg.waitForTimeout(1200);
    const errTxt = await pg.evaluate(() => document.getElementById('mcResumo').textContent);
    ok(/Não foi possível contar as atividades/.test(errTxt) && /57014/.test(errTxt), caso.id + ': erro da contagem à vista no painel');
    await pg.screenshot({ path: path.join(PASTA, 'ponto-' + caso.id + '-3-erro-a-vista.png') });
    ERRO_CONTAGEM = false;
    ok(!erros.length, caso.id + ': sem erro de JavaScript' + (erros.length ? ' (' + erros.join(' | ') + ')' : ''));
    ok(!(await pg.evaluate(() => !!document.querySelector('#mcNome b'))), caso.id + ': nome com HTML aparece como texto');
    await ctx.close();
  }
  await nav.close(); srv.close();
  console.log(resultados.join('\n'));
  const f = resultados.filter(r => r.startsWith('FALHA')).length;
  console.log(f ? '\n' + f + ' FALHA(S)' : '\nTUDO CERTO (' + resultados.length + ')');
  process.exit(f ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
