#!/usr/bin/env node
/* Teste do resumo "Por responsável" no alto das planilhas do Jurídico e da Captação (02/01/2027),
   no Chromium com o Supabase SIMULADO e dados INVENTADOS.
     node ferramentas/teste_por_responsavel.js [--prints pasta]
   Confere: contas por pessoa e situação, "Meus" em cima, "Sem ninguém", "(saiu)" só com processos,
   clicar filtra (pessoa + situação) e clicar de novo tira, recolher lembrado, "Atribuir a mim" com "Sem ninguém",
   claro, escuro e iPhone. */
'use strict';
const fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const B = require('./prints_aparencia.js');
const PERMS = (() => { const t = fs.readFileSync(path.join(__dirname, '..', 'saga_ui.js'), 'utf8'); return [...new Set((t.match(/'[a-z_]+\.[a-z_]+'/g) || []).map(x => x.slice(1, -1)))]; })();
const PR = process.argv.includes('--prints') ? process.argv[process.argv.indexOf('--prints') + 1] : null;
const EQ = [['p1', 'Victor Teste', true], ['u2', 'Hevelyn Inventada', true], ['u3', 'Tamires Inventada', true], ['u4', 'Társila Inventada', true], ['u5', 'Marcos Inventado', false], ['u6', 'Lucas Inventado', true]];
const ST = [
  { id: 'c1', nome: 'Não iniciado', fase: 'captacao', ordem: 1, etapa: 'Iniciado' }, { id: 'c2', nome: 'Localizando', fase: 'captacao', ordem: 2, etapa: 'Iniciado' },
  { id: 'c3', nome: 'Em contato', fase: 'captacao', ordem: 3, etapa: 'Contactado' }, { id: 'c4', nome: 'Conversando', fase: 'captacao', ordem: 4, etapa: 'Contactado' },
  { id: 'c5', nome: 'Documentação pedida', fase: 'captacao', ordem: 5, etapa: 'Contactado' }, { id: 'c6', nome: 'Documentos em mãos', fase: 'captacao', ordem: 6, etapa: 'Contactado' },
  { id: 'c7', nome: 'Sem sucesso', fase: 'captacao', ordem: 7, etapa: 'Sem sucesso' }, { id: 'j1', nome: 'Documentação Recebida', fase: 'juridico', ordem: 1 }
].map(s => Object.assign({ cor: '#7da0ca', ativo: true }, s));
const SIT = [{ id: 'sp', nome: 'Protocolada', conta_protocolada: true, ativo: true, ordem: 1 }, { id: 'sn', nome: 'Aguardando documentos', ativo: true, ordem: 2 }, { id: 'se', nome: 'Encerrada', conta_encerrada: true, ativo: true, ordem: 3 }];
let fase = 'juridico';
const NOMES = ['Ana', 'Bruno', 'Carla', 'Davi', 'Elisa', 'Fábio', 'Gabi', 'Heitor', 'Iara', 'João', 'Kátia', 'Luís', 'Marta', 'Nuno', 'Olga', 'Paulo', 'Quésia', 'Rui', 'Sara', 'Téo'];
// [pessoa, situação] para o Jurídico; [pessoa, status] para a Captação
const J = [].concat(
  Array(9).fill(['p1', 'sp']), Array(4).fill(['p1', 'sn']), Array(2).fill(['p1', 'se']), Array(1).fill(['p1', 'sac']),
  Array(14).fill(['u2', 'sp']), Array(3).fill(['u2', 'sn']), Array(5).fill(['u2', 'se']), Array(2).fill(['u2', 'sac']),
  Array(3).fill(['u3', 'sp']), Array(2).fill(['u3', 'sn']), Array(2).fill(['u5', 'sp']), Array(1).fill(['u5', 'se']),
  Array(6).fill([null, 'sp']), Array(8).fill([null, 'sn']), Array(3).fill([null, 'se']));
const C = [].concat(
  Array(5).fill(['p1', 'c1']), Array(3).fill(['p1', 'c3']), Array(2).fill(['p1', 'c5']),
  Array(12).fill(['u3', 'c1']), Array(6).fill(['u3', 'c2']), Array(4).fill(['u3', 'c4']), Array(3).fill(['u3', 'c6']), Array(2).fill(['u3', 'c7']),
  Array(8).fill(['u4', 'c1']), Array(5).fill(['u4', 'c3']), Array(2).fill(['u4', 'c5']), Array(1).fill(['u5', 'c2']),
  Array(21).fill([null, 'c1']), Array(4).fill([null, 'c2']), Array(2).fill([null, 'c7']));
// --medir N: só a Captação com N cartões (CPU 4x), mede o tempo das contas e do desenho do quadro
const MEDIR = process.argv.includes('--medir') ? +process.argv[process.argv.indexOf('--medir') + 1] || 18000 : 0;
if (MEDIR) { const base = C.slice(); C.length = 0; for (let i = 0; i < MEDIR; i++) C.push(base[i % base.length]); }
const procs = () => (fase === 'juridico' ? J : C).map((x, i) => {
  const nome = NOMES[i % 20] + ' Inventad' + (i % 2 ? 'o' : 'a') + ' ' + (i + 1);
  const p = { id: 'pr' + i, codigo: 'VMM-' + String(100 + i).padStart(5, '0') + (fase === 'juridico' ? '-PSS' : ''), pessoa_id: 'c' + i, fase, campos: {}, criado_em: '2026-01-01', atualizado_em: '2026-01-01', sigilo: false,
    pessoa: { id: 'c' + i, nome_completo: nome, codigo: 'VMM-' + String(100 + i).padStart(5, '0'), situacao_vital: 'vivo' } };
  if (fase === 'juridico') { p.responsavel_id = x[0]; p.status_id = 'j1'; p.situacao_acao_id = x[1] === 'sac' ? 'sp' : x[1]; p.numero_processo_cnj = '0800' + String(i).padStart(3, '0') + '1220264058000'; }
  else { p.captador_id = x[0]; p.status_id = x[1]; }
  p.status = ST.find(s => s.id === p.status_id); return p;
});
const sacados = () => J.map((x, i) => x[1] === 'sac' ? { processo_id: 'pr' + i } : null).filter(Boolean);
const COL = [['k1', 'Nome do cliente', 'texto', 'pessoa.nome', 1], ['k2', 'Código', 'texto', 'processo.codigo', 2], ['k3', 'Responsável', 'usuario', 'processo.responsavel', 3], ['k4', 'Captador', 'usuario', 'processo.captador', 4], ['k5', 'Situação da ação', 'opcao', 'processo.situacao_acao', 5]]
  .map(c => ({ id: c[0], nome: c[1], tipo: c[2], campo_sistema: c[3], ordem: c[4], ordem_captacao: c[4], escopo: 'ambos', ativo: true }));
let regraTodos = false;
global.RPC_EXTRA = n => n === 'pode_gerenciar_colunas' || n === 'verificar_permissao' || n === 'juridico_edicao_livre' ? true : n === 'tela_nova_regra' ? { por_responsavel: regraTodos } : null;
global.TABELA_EXTRA = t => t === 'lista_colunas' ? COL : t === 'status_funil' ? ST : t === 'processos' ? procs() : t === 'etiquetas_catalogo' ? SIT
  : t === 'vw_processos_andamento' ? (fase === 'juridico' ? sacados() : []) : t === 'usuarios' ? EQ.filter(e => e[2]).map(e => ({ id: e[0], nome_completo: e[1], ativo: true, eh_administrador: e[0] === 'p1', auth_user_id: e[0] === 'p1' ? B.UID : 'x' + e[0] })) : ['teses', 'processos_obsidian'].includes(t) ? [] : null;
async function banco(route) {
  const u = new URL(route.request().url());
  if (u.pathname === '/rest/v1/rpc/saga_inicio') {
    return route.fulfill({ status: 200, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ perfil: B.PERFIL, permissoes: PERMS, equipe: EQ.map(e => ({ id: e[0], nome_completo: e[1], ativo: e[2], tem_login: true })), cores: null, marca: null }) });
  }
  if (u.pathname === '/rest/v1/rpc/processos_atribuir') {
    const b = JSON.parse(route.request().postData() || '{}'); global.ATRIB = b;
    return route.fulfill({ status: 200, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ ok: true, feitos: b.p_ids.length - 1, pulados: [{ id: b.p_ids[0], motivo: 'já tem responsável' }] }) });
  }
  return B.banco(route);
}
let falhas = 0; const ok = (c, m) => { console.log((c ? '  ok  ' : '  FALHOU  ') + m); if (!c) falhas++; };
(async () => {
  const srv = await B.servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/', nav = await chromium.launch();
  const casos = [['juridico', 'escuro', false], ['juridico', 'claro', false], ['juridico', 'escuro', true], ['captacao', 'escuro', false], ['captacao', 'claro', false], ['captacao', 'claro', true]];
  if (MEDIR) {
    fase = 'captacao'; const ctx = await nav.newContext({ viewport: { width: 1500, height: 950 } });
    await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', banco);
    await ctx.addInitScript(B.preparo(), { sessao: B.SESSAO, uid: B.UID, cor: null, claro: false, foto: null, letra: null, agora: Date.now() });
    const pg = await ctx.newPage(), cdp = await ctx.newCDPSession(pg); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await pg.goto(base + 'lista_processos_padrao_metalico.html?fase=captacao', { waitUntil: 'load' });
    await pg.waitForFunction(() => document.querySelectorAll('#prResp tbody tr').length > 0, null, { timeout: 120000 });
    const r = await pg.evaluate(() => { const m = []; for (let i = 0; i < 5; i++) { const a = performance.now(); SagaPorResponsavel.contar(); const b = performance.now(); SagaPorResponsavel.desenhar(); const c = performance.now(); m.push([b - a, c - b]); } return { n: state.baseProcessos.length, m }; });
    console.log('cartões na base:', r.n); r.m.forEach((x, i) => console.log('  rodada ' + (i + 1) + ': contas ' + x[0].toFixed(1) + ' ms, desenho inteiro ' + x[1].toFixed(1) + ' ms'));
    await ctx.close(); await nav.close(); srv.close(); process.exit(0);
  }
  for (const [f, modo, cel] of casos) {
    fase = f; console.log(f + ' · ' + modo + (cel ? ' · iPhone' : ' · computador'));
    const ctx = await nav.newContext(cel ? Object.assign({}, devices['iPhone 13']) : { viewport: { width: 1500, height: 950 }, deviceScaleFactor: PR ? 2 : 1 });
    await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', banco);
    await ctx.addInitScript(B.preparo(), { sessao: B.SESSAO, uid: B.UID, cor: null, claro: modo === 'claro', foto: null, letra: null, agora: Date.now() });
    await ctx.addInitScript(() => { try { localStorage.setItem('saga-processos-graficos-ocultos-juridico', '1'); localStorage.setItem('saga-processos-graficos-ocultos-captacao', '1'); localStorage.setItem('saga-processos-graficos-ocultos-juridico-cel', '1'); localStorage.setItem('saga-processos-graficos-ocultos-captacao-cel', '1'); } catch (e) {} });
    const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message));
    await pg.goto(base + 'lista_processos_padrao_metalico.html?fase=' + f, { waitUntil: 'load' }); await pg.waitForTimeout(3000);
    const ler = () => pg.evaluate(() => [...document.querySelectorAll('#prResp tbody tr')].map(tr => [...tr.querySelectorAll('td')].map(td => td.textContent.replace(/\s+/g, ' ').trim())));
    const linhas = await ler();
    ok(linhas.length > 0, 'quadro aparece para o administrador (' + linhas.length + ' linhas)');
    ok(/^Meus/.test((linhas[0] || [])[0] || ''), 'Meus em cima: ' + (linhas[0] || []).join(' | '));
    const sem = linhas.find(l => /^Sem ninguém/.test(l[0]));
    ok(!!sem, 'linha Sem ninguém: ' + (sem || []).join(' | '));
    const saiu = linhas.find(l => /Marcos/.test(l[0]));
    ok(saiu && /\(saiu\)/.test(saiu[0]), 'quem saiu aparece com (saiu) porque tem processos');
    ok(!linhas.some(l => /Lucas/.test(l[0])), 'colega sem processos não aparece');
    if (f === 'juridico') {
      ok(linhas[0].slice(1).join(' ') === '16 9 4 2 1', 'Meus: total 16 = 9 protocolados, 4 não, 2 encerrados, 1 sacado (' + linhas[0].slice(1).join(' ') + ')');
      ok(sem.slice(1).join(' ') === '17 6 8 3 –', 'Sem ninguém: 17 = 6, 8, 3, – (' + sem.slice(1).join(' ') + ')');
    } else {
      ok(linhas[0][1] === '10', 'Meus na Captação: 10 (' + linhas[0].slice(1).join(' ') + ')');
      ok(sem[1] === '27', 'Sem ninguém na Captação: 27');
    }
    if (PR) { fs.mkdirSync(PR, { recursive: true }); const el = await pg.$('#prResp'); await pg.evaluate(() => { scrollTo(0, 0); document.querySelectorAll('main.content').forEach(m => m.scrollTop = 0); }); await pg.waitForTimeout(300);
      await pg.screenshot({ path: path.join(PR, f + '_' + modo + (cel ? '_iphone' : '') + '.png'), fullPage: !!cel && false }); }
    // clicar em "Sem ninguém · não protocolados" (ou "Sem ninguém · Não iniciado")
    const alvo = f === 'juridico' ? 'nao' : 'c1';
    await pg.click('#prResp tr.pr-resp-sem button[data-pr-col="' + alvo + '"]'); await pg.waitForTimeout(900);
    const n = await pg.evaluate(() => document.querySelectorAll('#tbodyPrincipal tr[data-sp-proc]').length);
    ok(n === (f === 'juridico' ? 8 : 21), 'clicar filtra a planilha (' + n + ' linhas)');
    ok(await pg.evaluate(() => !!document.querySelector('#prResp button.pr-rn.active')), 'o número escolhido fica marcado');
    if (!cel) {
      await pg.click('#chkTodos'); await pg.waitForTimeout(500);
      ok(await pg.evaluate(() => !!document.querySelector('#spLote [data-pr-pegar]')), 'com "Sem ninguém", a barra dos marcados tem "Atribuir a mim"');
      ok(await pg.evaluate(() => !!document.querySelector('#spLote [data-pr-atribuir]')), 'e, para o administrador, "Atribuir a…"');
      if (PR && modo === 'escuro') await pg.screenshot({ path: path.join(PR, f + '_filtrado_sem_ninguem.png') });
      if (modo === 'escuro') {
        global.ATRIB = null;
        await pg.click('#spLote [data-pr-pegar]'); await pg.waitForTimeout(300);
        await pg.click('#sagaConfirma [data-r="1"]'); await pg.waitForTimeout(1200);
        const esperado = f === 'juridico' ? 8 : 21;
        ok(global.ATRIB && global.ATRIB.p_ids.length === esperado && global.ATRIB.p_para === null && global.ATRIB.p_devolver === false, 'Atribuir a mim chama processos_atribuir com os ' + esperado + ' marcados');
        const l2 = await ler(), meus2 = l2[0][1], sem2 = (l2.find(l => /^Sem ninguém/.test(l[0])) || [])[1];
        ok(meus2 === String((f === 'juridico' ? 16 : 10) + esperado - 1), 'o quadro conta de novo: Meus ' + meus2 + ', Sem ninguém ' + sem2 + ' (1 ficou como estava)');
        await pg.click('#prResp button.pr-rn.active').catch(() => {}); await pg.waitForTimeout(600);
        // admin com uma pessoa filtrada: Atribuir a… e Devolver
        await pg.click('#prResp tr.pr-resp-eu button[data-pr-col=""]'); await pg.waitForTimeout(800);
        await pg.click('#chkTodos'); await pg.waitForTimeout(400);
        ok(await pg.evaluate(() => !!document.querySelector('#spLote [data-pr-devolver]') && !document.querySelector('#spLote [data-pr-pegar]')), 'com uma pessoa filtrada, o administrador vê "Devolver para sem ninguém"');
        await pg.click('#spLote [data-pr-atribuir]'); await pg.waitForTimeout(300);
        ok(await pg.evaluate(() => document.querySelectorAll('.saga-perg select option').length > 2), 'Atribuir a… abre a escolha da pessoa');
        if (PR) await pg.screenshot({ path: path.join(PR, f + '_atribuir_a.png') });
        await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
      }
      await pg.click('#chkTodos').catch(() => {}); await pg.waitForTimeout(300);
    }
    await pg.click('#prResp button.pr-rn.active'); await pg.waitForTimeout(900);
    const n2 = await pg.evaluate(() => document.querySelectorAll('#tbodyPrincipal tr[data-sp-proc]').length);
    ok(n2 > n, 'clicar de novo tira o filtro (' + n2 + ' linhas)');
    await pg.click('#prRespToggle'); await pg.waitForTimeout(600);
    ok(await pg.evaluate(() => localStorage.getItem('saga-processos-resp-oculto-' + FASE_FIXA) === '1'), 'recolher fica lembrado');
    await pg.click('#prRespToggle'); await pg.waitForTimeout(300);
    ok(!erros.length, 'sem erro de JavaScript ' + erros.join(' | '));
    await ctx.close();
  }
  await nav.close(); srv.close(); console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
})();
