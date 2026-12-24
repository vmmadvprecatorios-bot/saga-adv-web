#!/usr/bin/env node
/* Teste do PASSO A PASSO DA TESE na PLANILHA e no PAINEL GERAL (bloco 675, 24/12/2026), no Chromium com o Supabase
   SIMULADO e dados INVENTADOS (nada sai para a internet).
     node ferramentas/teste_passo_painel.js [--prints pasta]
   Confere (computador e iPhone):
   - Planilha do Jurídico: coluna "Passo atual" com o nome do passo, "há N dias" (amarelo a partir de 60) e "N de M";
     "Todos os passos feitos"; só leitura; nome com HTML aparece como texto; erro da leitura fica à vista.
   - Link do Painel geral (?tese&passo&parado&ativos): a planilha abre só com os processos daquele passo e parados.
   - Painel geral: quadro "Passo a passo das teses" com cada tese, os passos, os parados e por responsável; os links
     levam à planilha filtrada; trocar Jurídico/Captação e 30/60/90 dias pede de novo; erro em vermelho; quem não vê
     processos não vê o quadro; sem rolar para o lado no iPhone; sem erro de JavaScript. */
'use strict';
const fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const B = require('./prints_aparencia.js');
const ARGS = process.argv.slice(2);
const PRINTS = ARGS.includes('--prints') ? ARGS[ARGS.indexOf('--prints') + 1] : null;
const DIA = 864e5, agora = Date.now(), iso = d => new Date(agora - d * DIA).toISOString();

const XSS = 'Passo <img src=x onerror="window.__xss=1"> estranho';
const TESES = [{ id: 't1', nome: 'PSS', sigla: 'PSS', area_direito_id: 'a2', ativo: true, ordem: 1, cor: '#3b82f6' }, { id: 't2', nome: 'IR sobre RRA', sigla: 'IRRRA', area_direito_id: 'a2', ativo: true, ordem: 2 }];
const ST = [{ id: 's1', nome: 'Documentação Recebida', cor: '#16a34a', fase: 'juridico', ordem: 1, etapa: null, ativo: true }, { id: 's2', nome: 'Não iniciado', cor: '#888888', fase: 'captacao', ordem: 1, etapa: 'Iniciado', ativo: true }];
const pessoa = (i, nome) => ({ id: 'c' + i, nome_completo: nome, cpf: null, uf: 'AL', telefone_whatsapp: null, email: null, situacao_vital: 'vivo', codigo: 'VMM-0000' + i });
const proc = (i, tese, nome) => ({ id: 'pr' + i, codigo: 'VMM-0000' + i + '-PSS', pessoa_id: 'c' + i, tese_id: tese, status_id: 's1', responsavel_id: 'p1', numero_processo_cnj: null, campos: {}, criado_em: iso(200), atualizado_em: iso(1), sigilo: false,
  pessoa: pessoa(i, nome), tese: TESES.find(t => t.id === tese), status: ST[0], responsavel: { id: 'p1', nome_completo: 'Victor Teste' } });
const PROCS = [proc(1, 't1', 'Ana Inventada'), proc(2, 't1', 'Bruno Inventado'), proc(3, 't1', 'Carla Inventada'), proc(4, 't2', 'Davi Inventado')];
const COLUNAS = [
  { id: 'k1', nome: 'Nome do cliente', tipo: 'texto', escopo: 'ambos', campo_sistema: 'pessoa.nome', ordem: 7, ordem_captacao: 12, ativo: true },
  { id: 'k2', nome: 'Tipo de ação', tipo: 'opcao', escopo: 'ambos', campo_sistema: 'processo.tese', ordem: 5, ordem_captacao: 6, ativo: true },
  { id: 'k3', nome: 'Responsável (Jurídico)', tipo: 'usuario', escopo: 'ambos', campo_sistema: 'processo.responsavel', ordem: 31, ativo: true },
  { id: 'k8', nome: 'Passo atual', tipo: 'texto', escopo: 'ambos', campo_sistema: 'processo.passo', ordem: 112, ordem_captacao: null, ativo: true },
  { id: 'k9', nome: 'Dias no passo atual', tipo: 'numero', escopo: 'ambos', campo_sistema: 'processo.passo_dias', ordem: 112, ordem_captacao: null, ativo: true }
];
let modo = 'ok', chamadas = [];
const LISTA = { ok: true, passos: { ps1: ['Contato com o cliente', 10], ps2: [XSS, 20] },
  itens: [['pr1', 'ps1', 0, 9, iso(70)], ['pr2', 'ps1', 0, 9, iso(5)], ['pr3', null, 9, 9, iso(3)], ['pr4', 'ps2', 1, 9, iso(40)]] };
const PAINEL = fase => ({ ok: true, fase, dias: 30, total: 4, parados: 2, teses: [
  { tese_id: 't1', nome: 'PSS', sigla: 'PSS', cor: '#3b82f6', roteiro: 'tese', total: 3, concluidos: 1, parados: 1, passos: [{ id: 'ps1', nome: 'Contato com o cliente', n: 2, parados: 1 }, { id: 'ps5', nome: 'Petição protocolada', n: 0, parados: 0 }], responsaveis: [{ id: 'p1', nome: 'Victor Teste', n: 2, parados: 1 }] },
  { tese_id: 't2', nome: 'IR sobre <b>RRA</b>', sigla: 'IRRRA', cor: null, roteiro: 'geral', total: 1, concluidos: 0, parados: 1, passos: [{ id: 'ps2', nome: XSS, n: 1, parados: 1 }], responsaveis: [{ id: null, nome: 'Sem responsável', n: 1, parados: 1 }] }] });
global.RPC_EXTRA = nome => {
  chamadas.push(nome);
  if (nome === 'roteiro_atual_lista') return modo === 'erro' ? { ok: false } : LISTA;
  if (nome === 'roteiro_painel_geral') return modo === 'semperm' ? { ok: false, sem_permissao: true } : PAINEL(global.__fase || 'juridico');
  if (nome === 'painel_geral') return modo === 'semperm' ? { tarefas: {} } : { tarefas: {}, juridico: { ativos: 3 }, captacao: { funil: [] } };
  if (nome === 'pode_gerenciar_colunas' || nome === 'verificar_permissao') return true;
  if (nome === 'exportacao_posso') return global.PODE_EXP !== false;
  if (nome === 'exportacao_registrar') return { ok: true, registro: 1 };
  return null;
};
global.TABELA_EXTRA = t => {
  if (t === 'lista_colunas') return COLUNAS;
  if (t === 'teses') return TESES;
  if (t === 'status_funil') return ST;
  if (t === 'processos') return PROCS;
  if (t === 'etiquetas_catalogo' || t === 'vw_processos_andamento' || t === 'processos_obsidian') return [];
  return null;
};

let falhas = 0;
const ok = (c, m) => { console.log((c ? '  ok  ' : '  FALHOU  ') + m); if (!c) falhas++; };
(async () => {
  const srv = await B.servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/';
  const nav = await chromium.launch();
  async function abrir(tela, celular) {
    const ctx = await nav.newContext(celular ? Object.assign({}, devices['iPhone 13']) : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', B.banco);
    // (a rota registrada por último vale primeiro) a função do banco recebe o corpo: o simulado lê a fase pedida
    await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/rest/v1/rpc/roteiro_painel_geral', r => { try { global.__fase = (r.request().postDataJSON() || {}).p_fase; } catch (e) {} return B.banco(r); });
    await ctx.addInitScript(B.preparo(), { sessao: B.SESSAO, uid: B.UID, cor: null, claro: false, foto: null, letra: null, agora: Date.now() });
    const pg = await ctx.newPage(), erros = [];
    pg.on('pageerror', e => erros.push(e.message));
    await pg.goto(base + tela, { waitUntil: 'load' });
    await pg.waitForTimeout(2600);
    return { ctx, pg, erros };
  }
  for (const cel of [false, true]) {
    const onde = cel ? ' (iPhone)' : ' (computador)';
    console.log('Planilha do Jurídico' + onde);
    modo = 'ok';
    let { ctx, pg, erros } = await abrir('lista_processos_padrao_metalico.html?fase=juridico', cel);
    if (cel) { await pg.evaluate(() => { try { localStorage.setItem('saga-planilha-celular2-p1', 'tabela'); } catch (e) {} }); }
    const lin = await pg.evaluate(() => Array.from(document.querySelectorAll('#tbodyPrincipal tr[data-sp-proc]')).map(tr => ({ id: tr.dataset.spProc, passo: (tr.querySelector('td[data-sp-cel="k8"]') || {}).textContent || '' })));
    ok(lin.length === 4, 'mostra os 4 processos: ' + lin.length);
    const p1 = lin.find(x => x.id === 'pr1') || {}, p3 = lin.find(x => x.id === 'pr3') || {}, p4 = lin.find(x => x.id === 'pr4') || {};
    ok(/Contato com o cliente/.test(p1.passo) && /há 70 dias/.test(p1.passo) && /0 de 9/.test(p1.passo), 'passo, dias e progresso: ' + p1.passo);
    ok(/Todos os passos feitos/.test(p3.passo), 'todos os passos feitos: ' + p3.passo);
    ok(/<img/.test(p4.passo) && !(await pg.evaluate(() => window.__xss)), 'nome com HTML como texto');
    ok(await pg.evaluate(() => !!document.querySelector('td[data-sp-cel="k8"] .sp-passo-par')), 'parado há 60+ dias em amarelo');
    ok(await pg.evaluate(() => !document.querySelector('th[data-sp-col="k9"]')), '"Dias no passo atual" começa escondida');
    ok(await pg.evaluate(() => !document.querySelector('td[data-sp-cel="k8"].sp-editavel')), 'coluna só de leitura');
    if (!cel) {
      // LGPD (bloco 678): exportar só quem pode, registrado antes do arquivo sair
      ok(await pg.isVisible('[data-exportar]'), 'LGPD: Exportar Excel à vista para quem exporta');
      chamadas = [];
      const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 15000 }), pg.click('[data-exportar]')]);
      ok(/\.xlsx$/.test(dl.suggestedFilename()) && chamadas.includes('exportacao_registrar'), 'LGPD: Excel baixado e registrado: ' + dl.suggestedFilename());
      // menu de filtro da coluna: nome do passo sem os dias
      await pg.click('th[data-sp-col="k8"] [data-sp-menu]');
      const itens = await pg.evaluate(() => Array.from(document.querySelectorAll('.sp-menu .sp-lista .sp-item span')).map(s => s.textContent));
      ok(itens.includes('Contato com o cliente') && itens.includes('Todos os passos feitos') && !itens.some(t => /há \d/.test(t)), 'filtro lista os passos: ' + itens.join(' | '));
      await pg.keyboard.press('Escape');
      const ord = await pg.evaluate(() => { const c = { id: 'k8' }; return SagaPlanilha.ordenar(state.baseProcessos).map(p => p.id).join(','); });
      ok(!!ord, 'ordenar não quebra: ' + ord);
      // Kanban "Organizar por" Passo atual: uma coluna por passo, na ordem do roteiro
      await pg.evaluate(() => { localStorage.setItem('saga-planilha-kanban-juridico-' + (state.meuInternoId || ''), JSON.stringify({ por: 'k8', filtros: {} })); });
      await pg.reload(); await pg.waitForTimeout(2600);
      await pg.evaluate(() => { if (typeof toggleView === 'function') toggleView('kanban'); });
      await pg.waitForTimeout(900);
      const kcols = await pg.evaluate(() => Array.from(document.querySelectorAll('.sp-kb .coluna-kanban .coluna-titulo')).map(x => x.textContent));
      ok(kcols[0] === 'Contato com o cliente' && kcols.includes('Todos os passos feitos') && kcols.some(t => /<img/.test(t)), 'Kanban por passo: ' + kcols.join(' | '));
      ok(await pg.evaluate(() => !document.querySelector('.sp-kb [data-kb-novo]') && !document.querySelector('.sp-kb .card-kanban[draggable="true"]')), 'Kanban por passo não arrasta nem cria');
      await pg.evaluate(() => { localStorage.removeItem('saga-planilha-kanban-juridico-' + (state.meuInternoId || '')); if (typeof toggleView === 'function') toggleView('lista'); });
    }
    ok(erros.length === 0, 'sem erro de JavaScript ' + erros.join(' | '));
    if (PRINTS) { fs.mkdirSync(PRINTS, { recursive: true }); await pg.screenshot({ path: path.join(PRINTS, 'planilha' + (cel ? '-iphone' : '') + '.png') }); }
    await ctx.close();

    if (!cel) {
      console.log('Planilha sem a permissão de exportar');
      global.PODE_EXP = false;
      ({ ctx, pg, erros } = await abrir('lista_processos_padrao_metalico.html?fase=juridico', cel));
      ok(!(await pg.isVisible('[data-exportar]')), 'LGPD: sem a permissão o Exportar Excel some');
      global.PODE_EXP = true; await ctx.close();
    }
    console.log('Planilha aberta pelo Painel geral' + onde);
    ({ ctx, pg, erros } = await abrir('lista_processos_padrao_metalico.html?fase=juridico&tese=t1&passo=' + encodeURIComponent('Contato com o cliente') + '&parado=30&ativos=1', cel));
    const so = await pg.evaluate(() => Array.from(document.querySelectorAll('#tbodyPrincipal tr[data-sp-proc]')).map(tr => tr.dataset.spProc));
    ok(so.length === 1 && so[0] === 'pr1', 'só o processo parado no passo: ' + so.join(','));
    ok(await pg.evaluate(() => !/[?&](passo|parado|tese)=/.test(location.search)), 'tira os filtros do endereço (F5 não repete)');
    ok(erros.length === 0, 'sem erro de JavaScript ' + erros.join(' | '));
    await ctx.close();

    console.log('Planilha com erro na leitura' + onde);
    modo = 'erro';
    ({ ctx, pg, erros } = await abrir('lista_processos_padrao_metalico.html?fase=juridico', cel));
    ok(await pg.evaluate(() => !!document.querySelector('td[data-sp-cel="k8"] .sp-passo-erro')), 'erro à vista na coluna');
    await ctx.close();

    console.log('Painel geral' + onde);
    modo = 'ok'; chamadas = [];
    ({ ctx, pg, erros } = await abrir('dashboard_padrao_metalico.html', cel));
    ok(await pg.evaluate(() => { const s = document.getElementById('pgPassos'); return s && !s.hidden && s.offsetHeight > 0; }), 'quadro aparece');
    const cards = await pg.evaluate(() => Array.from(document.querySelectorAll('.pg-pp')).map(a => a.textContent));
    ok(cards.length === 2 && /PSS/.test(cards[0]) && /Contato com o cliente/.test(cards[0]) && /1 parado(?!s)/.test(cards[0]), 'tese com os passos e parados');
    ok(/<b>RRA<\/b>/.test(cards[1] || '') && /roteiro geral/.test(cards[1] || '') && !(await pg.evaluate(() => window.__xss)), 'HTML como texto e aviso do roteiro geral');
    const links = await pg.evaluate(() => Array.from(document.querySelectorAll('.pg-pp a')).map(a => a.getAttribute('href')));
    ok(links.some(h => /fase=juridico&tese=t1&ativos=1&passo=Contato%20com%20o%20cliente&parado=30$/.test(h)), 'link dos parados do passo');
    ok(links.some(h => /resp=p1$/.test(h)) && links.some(h => /resp=sem$/.test(h)), 'links por responsável');
    await pg.click('[data-pp-fase="captacao"]'); await pg.waitForTimeout(500);
    ok(global.__fase === 'captacao' && await pg.evaluate(() => /Captação/.test(document.getElementById('pgPassosExpl').textContent)), 'troca para a Captação');
    await pg.click('[data-pp-dias="60"]'); await pg.waitForTimeout(400);
    ok(await pg.evaluate(() => document.querySelector('[data-pp-dias="60"]').classList.contains('active') && JSON.parse(localStorage.getItem('saga-painel-passos')).dias === 60), 'escolha de dias lembrada');
    if (cel) ok(await pg.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'sem rolar para o lado');
    ok(erros.length === 0, 'sem erro de JavaScript ' + erros.join(' | '));
    if (PRINTS) await pg.evaluate(() => { localStorage.setItem('saga-painel-passos', '{"fase":"juridico","dias":30}'); });
    if (PRINTS) { await pg.reload(); await pg.waitForTimeout(2600); const el = await pg.$('#pgPassos'); if (el) await el.screenshot({ path: path.join(PRINTS, 'painel' + (cel ? '-iphone' : '') + '.png') }); }
    await ctx.close();
  }
  console.log('Painel geral sem permissão de ver processos');
  modo = 'semperm';
  const r = await (async () => { const x = await (async () => { const ctx = await nav.newContext({ viewport: { width: 1280, height: 800 } }); await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', B.banco); await ctx.addInitScript(B.preparo(), { sessao: B.SESSAO, uid: B.UID, cor: null, claro: false, foto: null, letra: null, agora: Date.now() }); const pg = await ctx.newPage(); await pg.goto(base + 'dashboard_padrao_metalico.html'); await pg.waitForTimeout(2500); const v = await pg.evaluate(() => { const s = document.getElementById('pgPassos'); return !s || s.hidden || s.offsetHeight === 0; }); await ctx.close(); return v; })(); return x; })();
  ok(r, 'quadro escondido');
  await nav.close(); srv.close();
  console.log(falhas ? '\nFALHOU: ' + falhas : '\nTudo certo.');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
