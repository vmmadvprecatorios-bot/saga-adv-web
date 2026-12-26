#!/usr/bin/env node
/* Teste das datas do cliente na planilha (bloco 706, 26/12/2026), no Chromium com o Supabase SIMULADO e dados INVENTADOS.
     node ferramentas/teste_datas_cliente.js [--prints pasta]
   Confere no Jurídico e na Captação: colunas Aposentadoria (data) e Falecimento (data), data da ficha antes da do Portal,
   "(Portal)" à vista, ano sozinho sem inventar dia, só leitura, filtro por período, Órgão à vista no Jurídico. */
'use strict';
const fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const B = require('./prints_aparencia.js');
const PR = process.argv.includes('--prints') ? process.argv[process.argv.indexOf('--prints') + 1] : null;
const ST = [{ id: 's1', nome: 'Protocolada', cor: '#16a34a', fase: 'juridico', ordem: 1, ativo: true }, { id: 's2', nome: 'Não iniciado', cor: '#888888', fase: 'captacao', ordem: 1, etapa: 'Iniciado', ativo: true }];
let fase = 'juridico';
const P = (i, nome, x) => ({ id: 'pr' + i, codigo: 'VMM-0000' + i, pessoa_id: 'c' + i, status_id: fase === 'juridico' ? 's1' : 's2', campos: {}, criado_em: '2026-01-0' + i, atualizado_em: '2026-01-0' + i, sigilo: false,
  pessoa: Object.assign({ id: 'c' + i, nome_completo: nome, situacao_vital: 'vivo', codigo: 'VMM-0000' + i }, x), status: ST[fase === 'juridico' ? 0 : 1] });
const procs = () => [P(1, 'Ana Inventada', { perfil_apos: '05/03/2015', perfil_orgao: 'Polícia Federal', perfil_situacao: 'Aposentado' }),
  P(2, 'Bruno Inventado', { perfil_apos: '1998', situacao_vital: 'falecido', data_falecimento: '2024-02-10', perfil_fal: '15/02/2024' }),
  P(3, 'Carla Inventada', { situacao_vital: 'falecido', perfil_fal: '20/06/2025' }), P(4, 'Davi Inventado', { perfil_apos: '<b>x</b>' })];
const COL = [['k1', 'Nome do cliente', 'texto', 'pessoa.nome', 7], ['k2', 'Órgão (perfil)', 'texto', 'pessoa.orgao', 9], ['k3', 'Aposentadoria (data)', 'data', 'pessoa.data_aposentadoria', 13], ['k4', 'Falecimento (data)', 'data', 'pessoa.falecimento', 17]]
  .map(c => ({ id: c[0], nome: c[1], tipo: c[2], campo_sistema: c[3], ordem: c[4], ordem_captacao: c[0] === 'k1' ? 1 : null, escopo: 'ambos', ativo: true }));
global.RPC_EXTRA = n => n === 'pode_gerenciar_colunas' || n === 'verificar_permissao' || n === 'juridico_edicao_livre' ? true : null;
global.TABELA_EXTRA = t => t === 'lista_colunas' ? COL : t === 'status_funil' ? ST : t === 'processos' ? procs() : ['teses', 'etiquetas_catalogo', 'vw_processos_andamento', 'processos_obsidian'].includes(t) ? [] : null;
let falhas = 0; const ok = (c, m) => { console.log((c ? '  ok  ' : '  FALHOU  ') + m); if (!c) falhas++; };
(async () => {
  const srv = await B.servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/', nav = await chromium.launch();
  for (const [f, cel] of [['juridico', false], ['juridico', true], ['captacao', false]]) {
    fase = f; console.log(f + (cel ? ' (iPhone)' : ' (computador)'));
    const ctx = await nav.newContext(cel ? Object.assign({}, devices['iPhone 13']) : { viewport: { width: 1500, height: 850 } });
    await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', B.banco);
    await ctx.addInitScript(B.preparo(), { sessao: B.SESSAO, uid: B.UID, cor: null, claro: true, foto: null, letra: null, agora: Date.now() });
    // quem já tinha o Órgão escondido volta a vê-lo no Jurídico (uma vez)
    const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message));
    await pg.goto(base + 'lista_processos_padrao_metalico.html?fase=' + f, { waitUntil: 'load' }); await pg.waitForTimeout(2600);
    const ler = () => pg.evaluate(() => { const o = {}; document.querySelectorAll('#tbodyPrincipal tr[data-sp-proc]').forEach(tr => { o[tr.dataset.spProc] = {}; tr.querySelectorAll('td[data-sp-cel]').forEach(td => { o[tr.dataset.spProc][td.dataset.spCel] = { t: td.textContent.trim(), e: td.classList.contains('sp-editavel') }; }); }); return o; });
    const l = await ler(), t = (p, k) => ((l[p] || {})[k] || {}).t;
    ok(Object.keys(l).length === 4, 'mostra os 4 processos');
    if (f === 'captacao') { ok(t('pr1', 'k3') === undefined && t('pr3', 'k4') === undefined, 'datas começam escondidas na Captação'); }
    else {
      ok(/05\/03\/2015/.test(t('pr1', 'k3')), 'aposentadoria com a data: ' + t('pr1', 'k3'));
      ok(/1998/.test(t('pr2', 'k3')) && !/01\/01/.test(t('pr2', 'k3')), 'só o ano fica só o ano: ' + t('pr2', 'k3'));
      ok(/10\/02\/2024/.test(t('pr2', 'k4')) && !/Portal/.test(t('pr2', 'k4')), 'falecimento da ficha vale antes do Portal: ' + t('pr2', 'k4'));
      ok(/20\/06\/2025 \(Portal\)/.test(t('pr3', 'k4')), 'sem data na ficha, a do Portal com a marca: ' + t('pr3', 'k4'));
      ok(!/<b>|x/.test(t('pr4', 'k3') || ''), 'texto estranho não vira data');
      ok(/Polícia Federal/.test(t('pr1', 'k2') || ''), 'Órgão à vista no Jurídico');
      ok(!l.pr1.k3.e && !l.pr1.k4.e, 'só leitura');
      if (!cel) {
        await pg.click('th[data-sp-col="k4"] [data-sp-menu]'); await pg.waitForTimeout(400);
        ok(await pg.evaluate(() => /Período/.test(document.querySelector('.sp-menu').textContent)), 'filtro por período');
        await pg.keyboard.press('Escape');
        if (PR) { fs.mkdirSync(PR, { recursive: true }); await pg.screenshot({ path: path.join(PR, 'planilha_datas.png') }); }
      }
    }
    ok(!erros.length, 'sem erro de JavaScript ' + erros.join(' | '));
    await ctx.close();
  }
  await nav.close(); srv.close(); console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
})();
