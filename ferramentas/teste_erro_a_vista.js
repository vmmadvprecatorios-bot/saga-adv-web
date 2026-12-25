#!/usr/bin/env node
/* ERRO E CARREGANDO À VISTA (25/12/2026, polimento, rodada 3): com o banco SIMULADO (ferramentas/prints_aparencia.js), abre 11 telas
   (1) com o banco DEMORANDO: aparece "Carregando"; (2) com o banco FALHANDO: aparece o aviso com o motivo e o código, e nenhuma
   frase de lista vazia nem R$ 0,00; (3) toca em "Tentar de novo" com o banco bom: o aviso some; (4) falha DEPOIS de ler uma vez:
   o aviso aparece e os dados de antes continuam. Uso: node ferramentas/teste_erro_a_vista.js [--prints=pasta] [--cel]  (~1 min; sai com 1 se falhar) */
'use strict';
const { chromium, devices } = require('playwright');
const P = require('./prints_aparencia.js');
const arg = n => { const a = process.argv.find(x => x.startsWith('--' + n)); return a ? (a.split('=')[1] || true) : null; };
const PRINTS = arg('prints'), CEL = arg('cel');
const FICHA = 'ficha_cliente_padrao_metalico_FINAL.html?pessoa_id=c1';
// nome, endereço, frases que não podem aparecer com a falha, espera o "Carregando" próprio, testa a falha depois de ler
const SO = arg('so'); // --so=ficha,chat: só essas telas
const TELAS = [
  ['financeiro', 'financeiro.html', /R\$\s*0,00|Nenhum (processo|lançamento)/, 1, 1],
  ['teses', 'teses.html', /ainda\./, 1, 1],
  ['chat', 'chat_interno_padrao_metalico.html', /Nenhuma conversa encontrada/, 1, 0],
  ['agenda', 'calendario_padrao_metalico.html', /Nenhum evento/, 1, 0],
  ['tarefas', 'minhas_tarefas.html', /Carregando perfil|Nenhuma tarefa/, 1, 1],
  ['intimacoes', 'monitoramento_multi_oab.html', /Nenhuma intimação/, 1, 1],
  ['notas', 'notas.html', /ainda não tem notas/, 1, 1],
  ['ficha', FICHA, /Carregando…|Nenhum (telefone|e-mail|endereço|processo)/, 0, 0],
  ['aprovar', 'agentes_aprovar.html', /Nada esperando|Nada aqui/, 0, 0],
  ['juridico', 'lista_processos_padrao_metalico.html?fase=juridico', /Nenhum (processo|resultado)/, 0, 0],
  ['captacao', 'lista_processos_padrao_metalico.html?fase=captacao', /Nenhum (processo|resultado|retorno)/, 0, 0]
];
const LIVRES = /saga_inicio|login_regras|ponto_trava|entrada_conferir|acesso_|minhas_permissoes|teses_minhas_permissoes|verificar_permissao|eh_admin_sistema|temas_regra|auth\/v1|v1\/usuarios$/;
let falhas = 0; const linhas = [];
const ok = (c, t) => { if (!c) falhas++; linhas.push((c ? 'OK     ' : 'FALHOU ') + t); };
(async () => {
  const srv = await P.servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/', nav = await chromium.launch();
  P.PERFIL.tema = 'light'; P.PERFIL.preferencias = {};
  const abrir = async est => {
    const c = await nav.newContext(CEL ? Object.assign({}, devices['iPhone 13'], { deviceScaleFactor: 1 }) : { viewport: { width: 1366, height: 768 } });
    await c.route(/^https:/, r => r.abort());
    await c.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', async r => {
      const u = new URL(r.request().url());
      if (r.request().method() !== 'OPTIONS' && !LIVRES.test(u.pathname)) {
        if (est.modo === 'lento') await new Promise(f => setTimeout(f, 6000));
        if (est.modo === 'erro') return r.fulfill({ status: 500, headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' }, body: '{"code":"57014","message":"canceling statement due to statement timeout"}' }).catch(() => {});
      }
      if (est.modo === 'contatos' && /pessoas_telefones$/.test(u.pathname)) return r.fulfill({ status: 500, headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' }, body: '{"code":"57014","message":"canceling statement due to statement timeout"}' }).catch(() => {});
      if (/v1\/pessoas$/.test(u.pathname) && u.searchParams.get('id') === 'eq.c1' && r.request().method() === 'GET') return r.fulfill({ status: 200, headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' }, body: JSON.stringify({ id: 'c1', nome_completo: 'Cliente de Teste', codigo: 'VMM-00001', dados_extra: {} }) }).catch(() => {});
      return P.banco(r).catch(() => {});
    });
    await c.addInitScript(P.preparo(), { sessao: P.SESSAO, uid: P.UID, cor: null, claro: true, foto: null, letra: null, agora: Date.now() });
    return c;
  };
  const foto = (p, n) => PRINTS ? p.screenshot({ path: PRINTS + '/' + n + '.png' }).catch(() => {}) : null;
  const texto = p => p.evaluate(() => { const r = document.body; let t = ''; const w = document.createTreeWalker(r, 4); while (w.nextNode()) { const e = w.currentNode.parentElement; if (e && !e.closest('#sidebarSaga,#topbarSaga,script,style,select,.toast-wrap,#toast-container') && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden') t += w.currentNode.data + '\n'; } return t; });
  const avisos = p => p.evaluate(() => [...document.querySelectorAll('.saga-sit.erro,.cx-erro')].filter(e => e.getClientRects().length).map(e => e.innerText));
  const uma = async ([nome, end, proibido, carr, depois]) => {
    const jsErros = [];
    const est = { modo: 'erro' }, c = await abrir(est), p = await c.newPage(); p.on('pageerror', e => jsErros.push(e.message));
    await p.goto(base + end); await p.waitForFunction(() => [...document.querySelectorAll('.saga-sit.erro,.cx-erro')].some(e => e.getClientRects().length), null, { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(700); await foto(p, 'erro-' + nome);
    const a = await avisos(p), t = await texto(p), m = t.match(proibido);
    ok(a.length && a.some(x => /57014/.test(x)), nome + ': a falha aparece com o motivo e o código');
    ok(/57014/.test(t) && !m, nome + ': nada que pareça lista vazia ou zero' + (m ? ' (apareceu "' + m[0] + '")' : ''));
    est.modo = 'bom';
    const b = p.locator('.saga-sit-de-novo:visible,.cx-erro button:visible').first();
    if (await b.count()) await b.click();
    await p.waitForTimeout(3500);
    const a2 = await avisos(p); ok(!a2.length && !(await p.locator('.saga-sit:visible').count()), nome + ': "Tentar de novo" traz a tela de volta' + (a2.length ? ' (' + a2[0].slice(0, 120) + ')' : '')); await foto(p, 'volta-' + nome);
    if (depois) {
      const antes = await texto(p); est.modo = 'erro';
      await p.evaluate(() => document.dispatchEvent(new Event(/notas/.test(location.pathname) ? 'visibilitychange' : 'saga-atualizar'))); await p.waitForTimeout(1500);
      const d = await texto(p);
      ok((await avisos(p)).some(x => /última leitura/.test(x)) && antes.split('\n').filter(x => x.trim().length > 3).every(x => d.includes(x)), nome + ': falha ao atualizar mantém os dados de antes, com o aviso');
      await foto(p, 'depois-' + nome);
    }
    ok(!jsErros.length, nome + ': sem erro de programa' + (jsErros.length ? ' (' + jsErros[0].slice(0, 140) + ')' : ''));
    await c.close();
    if (carr) {
      const c2 = await abrir({ modo: 'lento' }), q = await c2.newPage(); await q.goto(base + end); await q.waitForTimeout(3000); await foto(q, 'lento-' + nome);
      ok(await q.evaluate(() => [...document.querySelectorAll('.saga-sit.carregando,.estado-vazio-lista')].some(e => e.getClientRects().length && /Carregando/.test(e.innerText) && getComputedStyle(e).opacity > .9)), nome + ': banco lento mostra "Carregando"');
      await c2.close();
    }
  };
  const contatos = async () => {
    const est = { modo: 'contatos' }, c = await abrir(est), p = await c.newPage(); await p.goto(base + FICHA); await p.waitForSelector('.cc-falha', { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1500); await foto(p, 'erro-ficha-telefones');
    const t = await texto(p); ok(/57014/.test(t) && !/Nenhum telefone/.test(t) && /Nenhum e-mail/.test(t), 'ficha: só os telefones falham: o motivo aparece no lugar deles e o resto continua');
    est.modo = 'bom'; await p.click('[data-cc-de-novo]').catch(() => {}); await p.waitForTimeout(1200); ok(/Nenhum telefone/.test(await texto(p)), 'ficha: "Tentar de novo" lê só os telefones'); await c.close();
  };
  const fila = TELAS.filter(t => !SO || SO.split(',').includes(t[0])); await Promise.all([1, 2, 3, 4].map(async () => { while (fila.length) await uma(fila.shift()); }).concat(contatos()));
  await nav.close(); srv.close();
  console.log(linhas.sort((a, b) => a.slice(7) < b.slice(7) ? -1 : 1).join('\n')); console.log(falhas ? 'FALHOU: ' + falhas : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
})();
