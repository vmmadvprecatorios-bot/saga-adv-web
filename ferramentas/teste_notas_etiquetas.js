#!/usr/bin/env node
/* NOTAS: ETIQUETAS EM MENU SUSPENSO (01/01/2027, Dr. Victor: "colocar as etiquetas em menu suspenso").
   Com o banco SIMULADO (ferramentas/prints_aparencia.js), na janela da nota:
   (1) o campo mostra as etiquetas da nota como selos (× tira) e não há mais fileira de "Já usadas" solta;
   (2) clicar abre o menu com as etiquetas já usadas (com a quantidade), marcadas as da nota;
   (3) marcar e desmarcar no menu; (4) digitar filtra e "+ Criar etiqueta «texto»" cria a nova;
   (5) mesmo nome com maiúscula/acento diferente usa a que existe; (6) Esc fecha só o menu; clique fora fecha;
   (7) Salvar grava as etiquetas; (8) computador escuro/claro e iPhone; (9) nome com HTML aparece como texto.
   Uso: node ferramentas/teste_notas_etiquetas.js [--prints=pasta]  (sai com 1 se falhar) */
'use strict';
const { chromium, devices } = require('playwright');
const P = require('./prints_aparencia.js');
const arg = n => { const a = process.argv.find(x => x.startsWith('--' + n)); return a ? (a.split('=')[1] || true) : null; };
const PRINTS = arg('prints');
const agora = new Date().toISOString();
let NOTAS;
global.TABELA_EXTRA = t => t === 'notas' ? NOTAS : t === 'notas_compartilhadas' ? [] : null;
let falhas = 0; const linhas = [];
const ok = (c, t) => { if (!c) falhas++; linhas.push((c ? 'OK     ' : 'FALHOU ') + t); };
const nota = (id, titulo, etqs) => ({ id, dono_id: 'p1', tipo: 'texto', titulo, conteudo: 'Texto de exemplo', itens: [], cor: 'padrao', fixada: false, arquivada: false, etiquetas: etqs, ordem: 1, criado_em: agora, atualizado_em: agora, pessoa_id: null, processo_id: null });
(async () => {
  const srv = await P.servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/', nav = await chromium.launch();
  const casos = [['computador escuro', 0, 0], ['computador claro', 0, 1], ['iPhone escuro', 1, 0]];
  for (const [nomeCaso, cel, claro] of casos) {
    NOTAS = [nota('n1', 'Links úteis (exemplo)', ['Links', 'Estudo']), nota('n2', 'Modelos (exemplo)', ['Modelos', 'Jurídico']), nota('n3', 'Sistemas (exemplo)', ['Sistemas', 'Links', 'Acessos', '<b>x</b>'])];
    const gravou = [], jsErros = [], arq = nomeCaso.replace(/ /g, '-');
    const c = await nav.newContext(cel ? Object.assign({}, devices['iPhone 13'], { deviceScaleFactor: PRINTS ? 2 : 1 }) : { viewport: { width: 1366, height: 860 }, deviceScaleFactor: PRINTS ? 2 : 1 });
    await c.route(/^https:/, r => r.abort());
    await c.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', r => {
      const q = r.request();
      if (/\/rest\/v1\/notas/.test(q.url()) && /PATCH|POST/.test(q.method())) gravou.push(q.postData() || '');
      return P.banco(r).catch(() => {});
    });
    await c.addInitScript(P.preparo(), { sessao: P.SESSAO, uid: P.UID, cor: null, claro: !!claro, foto: null, letra: null, agora: Date.now() });
    await c.addInitScript(() => { try { localStorage.setItem('saga-movimento', 'normal'); } catch (e) {} });
    const p = await c.newPage(); p.on('pageerror', e => jsErros.push(e.message));
    await p.goto(base + 'notas.html');
    await p.waitForSelector('.nota[data-id="n1"]', { timeout: 15000 });
    await p.waitForTimeout(600);
    await p.locator('.nota[data-id="n1"] .tit').click();
    await p.waitForSelector('#edEtqCampo'); await p.waitForTimeout(500);
    const chips = () => p.evaluate(() => [...document.querySelectorAll('#edEtqChips .chip')].map(c => c.firstChild.textContent));
    ok(JSON.stringify(await chips()) === '["Links","Estudo"]', nomeCaso + ': o campo mostra as etiquetas da nota como selos');
    ok(await p.evaluate(() => !document.querySelector('.sug-etq,#edAddEtq') && document.getElementById('edEtqPainel').hidden), nomeCaso + ': sem fileira solta de "Já usadas" e o menu começa fechado');
    if (PRINTS) await p.locator('#mdNota').screenshot({ path: PRINTS + '/1-fechado-' + arq + '.png' });
    // (2) abrir
    const campo = p.locator('#edEtqCampo .chevron-dd');
    await p.locator('#edEtqCampo').click({ position: { x: 10, y: 10 } }).catch(() => {});
    await p.locator('#edNovaEtq').click();
    await p.waitForTimeout(450);
    const menu = await p.evaluate(() => ({ vis: !document.getElementById('edEtqPainel').hidden && document.getElementById('edEtqPainel').offsetHeight > 40,
      ops: [...document.querySelectorAll('#edEtqLista .etq-op')].map(o => [o.dataset.etq, o.getAttribute('aria-selected'), (o.querySelector('small') || {}).textContent || '']),
      htmlCru: !!document.querySelector('#edEtqLista b:not(.etq-criar b)') }));
    ok(menu.vis, nomeCaso + ': clicar no campo abre o menu');
    const mapa = Object.fromEntries(menu.ops.map(o => [o[0], o]));
    ok(menu.ops.length === 7 && mapa.Links[1] === 'true' && mapa.Links[2] === '2' && mapa.Modelos[1] === 'false', nomeCaso + ': menu lista as 7 já usadas, com a quantidade, marcadas as da nota');
    ok(mapa['<b>x</b>'] && !menu.htmlCru, nomeCaso + ': etiqueta com HTML aparece como texto');
    if (PRINTS) await p.locator('#mdNota').screenshot({ path: PRINTS + '/2-aberto-' + arq + '.png' });
    // (3) marcar e desmarcar
    await p.locator('#edEtqLista .etq-op[data-etq="Modelos"]').click(); await p.waitForTimeout(150);
    await p.locator('#edEtqLista .etq-op[data-etq="Estudo"]').click(); await p.waitForTimeout(150);
    ok(JSON.stringify(await chips()) === '["Links","Modelos"]', nomeCaso + ': marcar põe o selo, desmarcar tira');
    ok(await p.evaluate(() => !document.getElementById('edEtqPainel').hidden), nomeCaso + ': o menu continua aberto para marcar várias');
    // (4) digitar filtra e cria
    await p.locator('#edNovaEtq').fill('hono');
    await p.waitForTimeout(150);
    const f1 = await p.evaluate(() => ({ criar: (document.querySelector('#edEtqLista .etq-criar') || {}).textContent || '', ops: document.querySelectorAll('#edEtqLista .etq-op').length }));
    ok(/Criar etiqueta «hono»/.test(f1.criar) && f1.ops === 0, nomeCaso + ': digitar filtra e oferece "+ Criar etiqueta «hono»"');
    await p.locator('#edNovaEtq').fill('Honorários');
    if (PRINTS) await p.locator('#mdNota').screenshot({ path: PRINTS + '/3-criar-' + arq + '.png' });
    await p.locator('#edNovaEtq').press('Enter'); await p.waitForTimeout(150);
    ok(JSON.stringify(await chips()) === '["Links","Modelos","Honorários"]' && await p.inputValue('#edNovaEtq') === '', nomeCaso + ': Enter cria a etiqueta nova e limpa o campo');
    // (5) mesmo nome de outro jeito
    await p.locator('#edNovaEtq').fill('juridico'); await p.waitForTimeout(120);
    const f2 = await p.evaluate(() => ({ criar: !!document.querySelector('#edEtqLista .etq-criar'), ops: [...document.querySelectorAll('#edEtqLista .etq-op')].map(o => o.dataset.etq) }));
    ok(!f2.criar && f2.ops.join() === 'Jurídico', nomeCaso + ': "juridico" acha "Jurídico" sem oferecer criar outra');
    await p.locator('#edNovaEtq').press('Enter'); await p.waitForTimeout(150);
    ok((await chips()).includes('Jurídico'), nomeCaso + ': Enter escolhe a que existe');
    // (6) Esc fecha só o menu
    await p.locator('#edNovaEtq').press('Escape'); await p.waitForTimeout(650);
    ok(await p.evaluate(() => document.getElementById('edEtqPainel').hidden && document.getElementById('moNota').classList.contains('aberto')), nomeCaso + ': Esc fecha só o menu, a nota continua aberta');
    // tirar pelo ×
    await p.locator('#edEtqChips .chip:nth-child(2) button').click(); await p.waitForTimeout(150);
    ok(JSON.stringify(await chips()) === '["Links","Honorários","Jurídico"]', nomeCaso + ': o × do selo tira a etiqueta');
    // clique fora fecha
    await p.locator('#edNovaEtq').click(); await p.waitForTimeout(400);
    await p.locator('#edTitulo').click(); await p.waitForTimeout(650);
    ok(await p.evaluate(() => document.getElementById('edEtqPainel').hidden), nomeCaso + ': clique fora fecha o menu');
    ok(gravou.length === 0, nomeCaso + ': nada gravado antes de Salvar');
    // (7) salvar
    await p.locator('#btSalvar').click(); await p.waitForTimeout(900);
    const g = gravou.find(x => /etiquetas/.test(x)) || '';
    ok(/"etiquetas":\["Links","Honorários","Jurídico"\]/.test(g), nomeCaso + ': Salvar grava as etiquetas escolhidas');
    const largura = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
    ok(largura, nomeCaso + ': a tela não rola para o lado');
    ok(jsErros.length === 0, nomeCaso + ': sem erro de código' + (jsErros.length ? ' (' + jsErros.join(' | ') + ')' : ''));
    await c.close();
  }
  await nav.close(); srv.close();
  console.log(linhas.join('\n'));
  console.log(falhas ? '\n' + falhas + ' FALHOU' : '\nTudo certo');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
