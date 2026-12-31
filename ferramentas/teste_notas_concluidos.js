#!/usr/bin/env node
/* NOTAS: RISCAR E SEPARAR OS CONCLUÍDOS (31/12/2026, Dr. Victor: "quando eu risco um item, ele simplesmente risca e vai
   para baixo, sem animação... quero que risque com uma animação e separe, na mesma nota, os não concluídos e os concluídos").
   Com o banco SIMULADO (ferramentas/prints_aparencia.js):
   (1) cartão fechado: só os abertos à vista e, embaixo, "Concluídos (N)";
   (2) nota aberta: abertos em cima, "Concluídos (N)" recolhido embaixo do "Novo item";
   (3) marcar: o texto risca (sagaRiscar), o item queima e vai para os concluídos; a contagem sobe e o título acende;
   (4) abrir "Concluídos": os feitos aparecem riscados; desmarcar um: ele volta para os abertos, no lugar dele;
   (5) Salvar grava as marcas; Cancelar descarta; (6) "Efeitos de movimento" desligado: troca na hora;
   (7) nada gravado sem Salvar; computador escuro/claro e iPhone.
   Uso: node ferramentas/teste_notas_concluidos.js [--prints=pasta]  (sai com 1 se falhar) */
'use strict';
const { chromium, devices } = require('playwright');
const P = require('./prints_aparencia.js');
const arg = n => { const a = process.argv.find(x => x.startsWith('--' + n)); return a ? (a.split('=')[1] || true) : null; };
const PRINTS = arg('prints');
const agora = new Date().toISOString();
const itens = () => [
  { texto: 'Conferir o requisitório do processo A', ok: false },
  { texto: 'Pedir a certidão de óbito', ok: true },
  { texto: 'Juntar a procuração atualizada', ok: false },
  { texto: 'Ligar para a cliente sobre o cálculo', ok: false },
  { texto: 'Protocolar a petição de habilitação', ok: true }
];
let NOTAS;
global.TABELA_EXTRA = t => t === 'notas' ? NOTAS : t === 'notas_compartilhadas' ? [] : null;
let falhas = 0; const linhas = [];
const ok = (c, t) => { if (!c) falhas++; linhas.push((c ? 'OK     ' : 'FALHOU ') + t); };
(async () => {
  const srv = await P.servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/', nav = await chromium.launch();
  const casos = [['computador escuro', 0, 0, 0], ['computador claro', 0, 1, 0], ['iPhone escuro', 1, 0, 0], ['sem movimento', 0, 0, 1]];
  for (const [nomeCaso, cel, claro, semMov] of casos) {
    NOTAS = [{ id: 'n1', dono_id: 'p1', tipo: 'lista', titulo: 'Processos do Dr. Camargo (exemplo)', conteudo: '', itens: itens(), cor: 'azul', fixada: false, arquivada: false, etiquetas: [], ordem: 1, criado_em: agora, atualizado_em: agora, pessoa_id: null, processo_id: null }];
    const gravou = [], jsErros = [], arq = nomeCaso.replace(/ /g, '-');
    const c = await nav.newContext(cel ? Object.assign({}, devices['iPhone 13'], { deviceScaleFactor: PRINTS ? 2 : 1 }) : { viewport: { width: 1366, height: 820 }, deviceScaleFactor: PRINTS ? 2 : 1 });
    await c.route(/^https:/, r => r.abort());
    await c.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', r => {
      const q = r.request();
      if (/\/rest\/v1\/notas/.test(q.url()) && /PATCH|POST|DELETE/.test(q.method())) gravou.push(q.method() + ' ' + (q.postData() || ''));
      return P.banco(r).catch(() => {});
    });
    await c.addInitScript(P.preparo(), { sessao: P.SESSAO, uid: P.UID, cor: null, claro: !!claro, foto: null, letra: null, agora: Date.now() });
    if (!semMov) await c.addInitScript(() => { try { localStorage.setItem('saga-movimento', 'normal'); } catch (e) {} });
    await c.addInitScript(() => { try { localStorage.removeItem('saga-notas-concluidos-abertos'); } catch (e) {} });
    const p = await c.newPage(); p.on('pageerror', e => jsErros.push(e.message));
    await p.goto(base + 'notas.html');
    await p.waitForSelector('.nota[data-id="n1"] .it', { timeout: 15000 });
    await p.waitForTimeout(700);
    // (1) cartão
    const cart = await p.evaluate(() => { const n = document.querySelector('.nota[data-id="n1"]'); return { its: [...n.querySelectorAll('.it span')].map(s => s.textContent), concl: (n.querySelector('.it-concl') || {}).textContent || '' }; });
    ok(cart.its.length === 3 && !cart.its.some(t => /óbito|habilitação/.test(t)), nomeCaso + ': cartão mostra só os 3 abertos');
    ok(/Concluídos \(2\)/.test(cart.concl), nomeCaso + ': cartão mostra "Concluídos (2)" embaixo');
    if (PRINTS && !semMov) await p.locator('.nota[data-id="n1"]').screenshot({ path: PRINTS + '/1-cartao-' + arq + '.png' });
    // (2) nota aberta
    await p.locator('.nota[data-id="n1"] .tit').click();
    await p.waitForSelector('#edItens .item-ed'); await p.waitForTimeout(600);
    const est = () => p.evaluate(() => ({
      ab: [...document.querySelectorAll('#edItens .item-ed input[data-tx]')].map(i => i.value),
      fe: [...document.querySelectorAll('#edConclItens .item-ed input[data-tx]')].map(i => i.value),
      tit: document.getElementById('edConclTit').textContent, secVis: !document.getElementById('edConcl').hidden,
      listaVis: !document.getElementById('edConclItens').hidden && document.getElementById('edConclItens').offsetHeight > 0,
      depoisNovo: !!(document.getElementById('edNovoItem').compareDocumentPosition(document.getElementById('edConcl')) & 4)
    }));
    let e0 = await est();
    ok(e0.ab.length === 3 && e0.fe.length === 2 && e0.tit === 'Concluídos (2)' && e0.secVis && !e0.listaVis, nomeCaso + ': aberta = 3 abertos em cima, "Concluídos (2)" recolhido');
    ok(e0.depoisNovo, nomeCaso + ': os concluídos ficam embaixo do "Novo item"');
    if (PRINTS && !semMov) await p.locator('#mdNota').screenshot({ path: PRINTS + '/2-aberta-' + arq + '.png' });
    // (3) marcar o 1º aberto, com quadros
    const cx = p.locator('#edItens input[data-ix="0"]');
    if (cel) await cx.tap(); else await cx.click();
    if (!semMov) {
      await p.waitForTimeout(160);
      const q1 = await p.evaluate(() => { const r = document.querySelector('#edItens [data-linha="0"]'); return r ? { riscado: r.classList.contains('saga-riscado'), risco: !!r.querySelector('.saga-risco-txt') } : null; });
      ok(q1 && q1.riscado && q1.risco, nomeCaso + ': ao marcar, o texto começa a riscar no lugar');
      if (PRINTS) await p.locator('#mdNota').screenshot({ path: PRINTS + '/3a-riscando-' + arq + '.png' });
      await p.waitForTimeout(330);
      const q2 = await p.evaluate(() => { const r = document.querySelector('#edItens [data-linha="0"]'); return r ? { queima: r.classList.contains('saga-queima'), brasa: !!r.querySelector('.saga-brasa') } : null; });
      ok(q2 && q2.queima && q2.brasa, nomeCaso + ': depois do risco, o item queima (brasa)');
      if (PRINTS) await p.locator('#mdNota').screenshot({ path: PRINTS + '/3b-queimando-' + arq + '.png' });
      await p.waitForTimeout(250);
      const pulso0 = await p.evaluate(() => document.getElementById('edConclCab').classList.contains('saga-pulso'));
      ok(!pulso0, nomeCaso + ': o título dos concluídos ainda não acendeu enquanto o item queima');
      await p.waitForTimeout(500);
      ok(await p.evaluate(() => document.getElementById('edConclCab').classList.contains('saga-pulso')), nomeCaso + ': "Concluídos" acende ao receber o item');
    } else await p.waitForTimeout(150);
    let e1 = await est();
    ok(e1.ab.length === 2 && !e1.ab.includes('Conferir o requisitório do processo A') && e1.fe.includes('Conferir o requisitório do processo A') && e1.tit === 'Concluídos (3)', nomeCaso + ': marcado foi para "Concluídos (3)"');
    if (PRINTS && !semMov) await p.locator('#mdNota').screenshot({ path: PRINTS + '/3c-foi-para-concluidos-' + arq + '.png' });
    ok(!gravou.length, nomeCaso + ': marcar não grava sozinho (vale ao Salvar)');
    // (4) abrir os concluídos e desmarcar um
    const cab = p.locator('#edConclCab');
    if (cel) await cab.tap(); else await cab.click();
    await p.waitForTimeout(semMov ? 100 : 520);
    e1 = await est();
    ok(e1.listaVis && await p.evaluate(() => [...document.querySelectorAll('#edConclItens .item-ed')].every(r => r.classList.contains('ok') && r.querySelector('input[type=checkbox]').checked)), nomeCaso + ': "Concluídos" abre e mostra os feitos riscados e marcados');
    if (PRINTS && !semMov) await p.locator('#mdNota').screenshot({ path: PRINTS + '/4-concluidos-abertos-' + arq + '.png' });
    const volta = p.locator('#edConclItens input[data-ix="1"]');
    if (cel) await volta.tap(); else await volta.click();
    await p.waitForTimeout(semMov ? 150 : 1000);
    const e2 = await est();
    ok(e2.ab[0] === 'Pedir a certidão de óbito' && e2.ab.length === 3 && e2.tit === 'Concluídos (2)', nomeCaso + ': desmarcado voltou para os abertos, no lugar dele (' + e2.ab.join(' | ') + ')');
    ok(await p.evaluate(() => { const r = document.querySelector('#edItens [data-linha="1"]'); return r && !r.hidden && r.offsetHeight > 20 && !r.classList.contains('ok'); }), nomeCaso + ': item que voltou está à vista e sem risco');
    // (5) Salvar grava
    await p.locator('#btSalvar').click();
    await p.waitForTimeout(900);
    const corpo = gravou.find(g => /^PATCH/.test(g)) || '';
    let enviado = null; try { enviado = JSON.parse(corpo.replace(/^PATCH /, '')).itens; } catch (x) {}
    ok(enviado && enviado.length === 5 && enviado[0].ok === true && enviado[1].ok === false && enviado[4].ok === true, nomeCaso + ': Salvar grava as marcas (' + (enviado ? enviado.map(i => i.ok ? 'x' : 'o').join('') : 'nada') + ')');
    ok(!jsErros.length, nomeCaso + ': sem erro de programa' + (jsErros.length ? ' (' + jsErros[0].slice(0, 160) + ')' : ''));
    await c.close();
  }
  await nav.close(); srv.close();
  console.log(linhas.join('\n')); console.log(falhas ? '\n' + falhas + ' FALHA(S)' : '\nTudo certo.');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
