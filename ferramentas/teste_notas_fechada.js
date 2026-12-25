#!/usr/bin/env node
/* NOTA FECHADA SÓ PARA VER (25/12/2026, Dr. Victor: "nas notas, quero poder editar ou clicar apenas se a nota estiver aberta;
   se não estiver, não posso alterar nada e nem clicar nos check box"). Com o banco SIMULADO (ferramentas/prints_aparencia.js):
   (1) clique, teclado (Tab/Espaço) e toque na caixa do cartão FECHADO não mudam nada e nada é gravado; o clique abre a nota;
   (1b) o cartão fechado não tem botão nem link (ações rápidas tiradas: Dr. Victor, "Tira"); Fixar, Compartilhar, Arquivar,
   Apagar, Parar de ver, copiar e WhatsApp ficam na nota aberta;
   (2) com a nota ABERTA a caixa muda como antes; (3) vale para a nota compartilhada; computador e iPhone, claro e escuro.
   Uso: node ferramentas/teste_notas_fechada.js [--prints=pasta]  (sai com 1 se falhar) */
'use strict';
const { chromium, devices } = require('playwright');
const P = require('./prints_aparencia.js');
const arg = n => { const a = process.argv.find(x => x.startsWith('--' + n)); return a ? (a.split('=')[1] || true) : null; };
const PRINTS = arg('prints');
const agora = new Date().toISOString();
const NOTAS = [
  { id: 'n1', dono_id: 'p1', tipo: 'lista', titulo: 'Lista de teste', conteudo: '', itens: [{ texto: 'Primeiro item', ok: false }, { texto: 'Segundo item', ok: true }], cor: 'azul', fixada: false, arquivada: false, etiquetas: ['Teste'], ordem: 1, criado_em: agora, atualizado_em: agora, pessoa_id: null, processo_id: null },
  { id: 'n3', dono_id: 'p1', tipo: 'telefones', titulo: 'Números', conteudo: '', itens: [{ numero: '(82) 99999-0000', responsavel_id: null, descricao: 'Inventado' }], cor: 'azul', fixada: false, arquivada: false, etiquetas: [], ordem: 3, criado_em: agora, atualizado_em: agora, pessoa_id: null, processo_id: null },
  { id: 'n2', dono_id: 'p2', tipo: 'lista', titulo: 'Lista compartilhada', conteudo: '', itens: [{ texto: 'Item da colega', ok: false }], cor: 'verde', fixada: false, arquivada: false, etiquetas: [], ordem: 2, criado_em: agora, atualizado_em: agora, pessoa_id: null, processo_id: null }
];
global.TABELA_EXTRA = t => t === 'notas' ? NOTAS : t === 'notas_compartilhadas' ? [{ nota_id: 'n2', usuario_id: 'p1', pode_editar: true }] : null;
let falhas = 0; const linhas = [];
const ok = (c, t) => { if (!c) falhas++; linhas.push((c ? 'OK     ' : 'FALHOU ') + t); };
(async () => {
  const srv = await P.servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/', nav = await chromium.launch();
  for (const [nomeCaso, cel, claro] of [['computador escuro', 0, 0], ['computador claro', 0, 1], ['iPhone escuro', 1, 0]]) {
    const gravou = [], jsErros = [];
    const c = await nav.newContext(cel ? Object.assign({}, devices['iPhone 13'], { deviceScaleFactor: 1 }) : { viewport: { width: 1366, height: 768 } });
    await c.route(/^https:/, r => r.abort());
    await c.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', r => {
      const q = r.request();
      if (/\/rest\/v1\/notas/.test(q.url()) && /PATCH|POST|DELETE/.test(q.method())) gravou.push(q.method() + ' ' + (q.postData() || ''));
      return P.banco(r).catch(() => {});
    });
    await c.addInitScript(P.preparo(), { sessao: P.SESSAO, uid: P.UID, cor: null, claro: !!claro, foto: null, letra: null, agora: Date.now() });
    const p = await c.newPage(); p.on('pageerror', e => jsErros.push(e.message));
    await p.goto(base + 'notas.html');
    await p.waitForSelector('.nota[data-id="n1"] .it input', { timeout: 15000 });
    await p.waitForTimeout(600);
    const aberta = () => p.evaluate(() => document.getElementById('moNota').classList.contains('aberto'));
    const marcada = (id, i) => p.evaluate(([id, i]) => document.querySelector('.nota[data-id="' + id + '"] .it input[data-it="' + i + '"]').checked, [id, i]);
    if (PRINTS) await p.screenshot({ path: PRINTS + '/fechada-' + nomeCaso.replace(/ /g, '-') + '.png' });
    for (const id of ['n1', 'n2', 'n3']) {
      const n = await p.evaluate(id => document.querySelectorAll('.nota[data-id="' + id + '"] button, .nota[data-id="' + id + '"] a, .nota[data-id="' + id + '"] [data-a]').length, id);
      ok(n === 0, nomeCaso + ' ' + id + ': cartão fechado sem botões nem links' + (n ? ' (' + n + ')' : ''));
    }
    // telefones: clicar no número só abre; na nota aberta tem copiar e WhatsApp
    await p.locator('.nota[data-id="n3"] .tel span').first().click();
    await p.waitForTimeout(700);
    ok(await aberta() && await p.locator('#mdNota [data-tcp="0"]').count() === 1 && await p.locator('#mdNota [data-twa="0"]').count() === 1, nomeCaso + ' n3: clicar no número abre a nota, com Copiar e WhatsApp dentro');
    ok(await p.locator('#btFixar').count() === 1, nomeCaso + ' n3: "Fixar no topo" fica na nota aberta (dona)');
    await p.evaluate(() => { if (S.ed) S.ed.sujo = false; }); await p.evaluate(() => fecharNota()); await p.waitForTimeout(500);
    ok(!gravou.length, nomeCaso + ': nada gravado ao abrir e fechar');
    for (const id of ['n1', 'n2']) {
      const cx = p.locator('.nota[data-id="' + id + '"] .it input[data-it="0"]');
      const antes = await marcada(id, 0);
      // teclado: a caixa do cartão fechado não recebe o foco (Tab passa por ela) e Espaço no cartão não muda nada
      ok(await p.evaluate(id => { const e = document.querySelector('.nota[data-id="' + id + '"] .it input'); e.focus(); return document.activeElement !== e; }, id), nomeCaso + ' ' + id + ': caixa do cartão fechado não recebe o foco do teclado');
      await p.focus('.nota[data-id="' + id + '"]'); await p.keyboard.press(' '); await p.waitForTimeout(200);
      ok(await marcada(id, 0) === antes && !gravou.length, nomeCaso + ' ' + id + ': Espaço no cartão fechado não muda a caixa');
      // clique (ou toque) bem em cima da caixa: abre a nota e a caixa do cartão continua igual
      const b = await cx.boundingBox();
      if (cel) await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); else await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
      await p.waitForTimeout(700);
      ok(await aberta(), nomeCaso + ' ' + id + ': ' + (cel ? 'tocar' : 'clicar') + ' na caixa do cartão fechado abre a nota');
      ok(!gravou.length, nomeCaso + ' ' + id + ': nada gravado pelo cartão fechado' + (gravou.length ? ' (' + gravou[0] + ')' : ''));
      // nota aberta: a caixa da janela muda como antes
      const ed = p.locator('#mdNota input[data-ix="0"]');
      const antesEd = await ed.isChecked();
      if (cel) await ed.tap(); else await ed.click();
      ok(await ed.isChecked() !== antesEd, nomeCaso + ' ' + id + ': com a nota aberta a caixa muda');
      ok(await p.locator('#btFixar').count() === (id === 'n1' ? 1 : 0) && await p.locator('#btSair').count() === (id === 'n2' ? 1 : 0), nomeCaso + ' ' + id + ': na nota aberta, ' + (id === 'n1' ? 'Fixar no topo (dona)' : 'Parar de ver (compartilhada)'));
      if (PRINTS && id === 'n1') await p.screenshot({ path: PRINTS + '/aberta-' + nomeCaso.replace(/ /g, '-') + '.png' });
      // fecha sem salvar
      await p.evaluate(() => { S.ed.sujo = false; }); await p.evaluate(() => fecharNota()); await p.waitForTimeout(500);
      ok(!(await aberta()) && await marcada(id, 0) === antes, nomeCaso + ' ' + id + ': fechar sem salvar deixa o cartão como estava');
      // clique no texto do item também só abre
      const tx = p.locator('.nota[data-id="' + id + '"] .it span').first();
      if (cel) await tx.tap(); else await tx.click();
      await p.waitForTimeout(700);
      ok(await aberta(), nomeCaso + ' ' + id + ': clicar no texto do item abre a nota');
      await p.evaluate(() => { if (S.ed) S.ed.sujo = false; }); await p.evaluate(() => fecharNota()); await p.waitForTimeout(500);
    }
    ok(!jsErros.length, nomeCaso + ': sem erro de programa' + (jsErros.length ? ' (' + jsErros[0].slice(0, 140) + ')' : ''));
    await c.close();
  }
  await nav.close(); srv.close();
  console.log(linhas.join('\n')); console.log(falhas ? '\n' + falhas + ' FALHA(S)' : '\nTudo certo.');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
