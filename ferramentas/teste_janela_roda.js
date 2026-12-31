#!/usr/bin/env node
/* =====================================================================
   TESTE: JANELA ABERTA E A RODA DO MOUSE (02/12/2026, Dr. Victor: "com a janela aberta, a roda com o mouse EM CIMA
   da parte da janela que tem barra de rolagem NÃO rola; só rola com o mouse fora").
   Regra: com qualquer janela aberta, a roda rola SÓ a área rolável (naquela direção) que está sob o mouse DENTRO da
   janela; área que só rola para o lado (tabela larga) deixa a janela rolar; lista que chegou ao fim PARA ali (como o
   menu lateral: não passa para a janela nem para trás); fora da caixa da janela nada rola.
   Usa o MESMO bloco "Janela aberta = tela de trás parada" do saga_guard.js (copiado daqui na hora), numa página com
   janelas de vários jeitos: tabela que rola só para o lado (o caso do Ponto), lista que rola por dentro, caixa
   rolável dentro de caixa rolável, janela que não rola e duas janelas empilhadas.
   Uso: node ferramentas/teste_janela_roda.js        (sai com 1 se alguma regra quebrar)
   ===================================================================== */
const fs = require('fs'), path = require('path');
let playwright; try { playwright = require('playwright'); } catch (e) { console.log('Playwright ausente: teste não rodou.'); process.exit(2); }
const RAIZ = path.join(__dirname, '..');
const guard = fs.readFileSync(process.env.GUARD || path.join(RAIZ, 'saga_guard.js'), 'utf8'); // GUARD=<arquivo>: testar uma cópia
const ini = guard.indexOf('// ===== Janela aberta = tela de trás parada'), fim = guard.indexOf('// Transicao entre paginas', ini);
if (ini < 0 || fim < 0) { console.log('FALHOU: não achei o bloco "Janela aberta" no saga_guard.js'); process.exit(1); }
const BLOCO = guard.slice(ini, fim);
// 02/12 (Dr. Victor: "quando faço o scroll do mouse lateral, ele não vai para o lado"): o outro bloco que mexe na roda
// (janela/menu do celular: "a rodinha do mouse e o dedo rolam só a janela") também entra, para o caso SEM janela.
const ini2 = guard.indexOf('  // Janela aberta (cadastro, cartão, aviso, menu do celular)'), fim2 = guard.indexOf('  // Listas dentro de janelas e menus suspensos', ini2);
if (ini2 < 0 || fim2 < 0) { console.log('FALHOU: não achei o bloco da rodinha (janela/menu do celular) no saga_guard.js'); process.exit(1); }
const BLOCO2 = guard.slice(ini2, fim2);
// 31/12/2026 (Dr. Victor: no Ponto > Equipe a tabela do mês travava a roda da janela): o teste de 02/12 não carregava a
// REGRA DE CSS do fim desse bloco ("Listas dentro de janelas e menus suspensos"), que punha overscroll-behavior:contain em
// TUDO dentro de [class*=modal]; era ela que segurava a roda. Agora a página carrega o bloco inteiro, até o fim (com a
// regra de CSS e a "roda no eixo certo"), e as janelas usam as classes de verdade (modal, modal-overlay, mo, si-ov...).
const fim3 = guard.indexOf('\n})();', fim2);
if (fim3 < 0) { console.log('FALHOU: não achei o fim do bloco da rodinha no saga_guard.js'); process.exit(1); }
const BLOCO3 = guard.slice(ini2, fim3);
// Quadro de colunas (Kanban de Minhas Tarefas, Intimações e planilha): corre para o LADO pela roda inclinada
// (deltaX) e por Shift + roda; a roda comum rola a página. Com uma janela aberta, o quadro de trás não se move.
const CARTOES = '<div class="cartao">cartão</div>'.repeat(30);
const PAGINA2 = `<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;font:14px sans-serif;background:#123;color:#fff}
.kanban-wrapper{display:flex;gap:14px;overflow-x:auto;padding:10px;align-items:flex-start}
.coluna-kanban{flex:0 0 300px;background:#234;border-radius:10px;padding:8px}.cartao{height:90px;margin:8px 0;background:#456;border-radius:8px}
.fundo{position:fixed;inset:0;z-index:1700;display:flex;align-items:flex-start;justify-content:center;padding:40px 14px;background:rgba(0,0,0,.6);overflow-y:auto}
.caixa{width:700px;background:#fff;color:#000;border-radius:12px;padding:16px}.larga{overflow-x:auto;border:1px solid #999}.larga table{width:2000px}
</style></head><body><h3>Quadro</h3><div class="kanban-wrapper" id="kanban">${('<div class="coluna-kanban">' + CARTOES + '</div>').repeat(10)}</div>
<script>(function(){var html=document.documentElement;${BLOCO}})();(function(){var html=document.documentElement;${BLOCO3}})();</script></body></html>`;

const PAGINA = `<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;font:14px sans-serif;background:#123}
#tras{height:4000px;background:linear-gradient(#234,#456)}
.fundo{position:fixed;inset:0;z-index:1700;display:flex;align-items:flex-start;justify-content:center;padding:40px 14px;background:rgba(0,0,0,.6);overflow-y:auto}
.caixa{width:900px;background:#fff;color:#000;border-radius:12px;padding:16px}
.larga{overflow-x:auto;border:1px solid #999}.larga table{width:2000px}.larga td{padding:6px;border:1px solid #ccc}
.lista{max-height:200px;overflow:auto;border:1px solid #999}.lista div{height:40px;border-bottom:1px solid #ddd}
.dentro{max-height:300px;overflow:auto;border:2px solid #c00}.dentro .lista{margin:10px}
</style></head><body><div id="tras"></div>
<div class="fundo modal-overlay" id="j1"><div class="caixa modal" id="c1">
  <h3>Janela como a do Ponto</h3>
  <div class="larga" id="larga"><table>${'<tr>' + '<td>dia</td>'.repeat(20) + '</tr>'}${('<tr>' + '<td>x</td>'.repeat(20) + '</tr>').repeat(40)}</table></div>
  <div class="lista" id="lista">${'<div>item</div>'.repeat(30)}</div>
  <div class="dentro" id="dentro"><div class="lista" id="lista2">${'<div>sub</div>'.repeat(20)}</div>${'<p>texto</p>'.repeat(20)}</div>
  ${'<p>mais conteúdo da janela</p>'.repeat(30)}
</div></div>
<script>(function(){var html=document.documentElement;${BLOCO}})();(function(){var html=document.documentElement;${BLOCO3}})();</script></body></html>`;

(async () => {
  const nav = await playwright.chromium.launch();
  const pg = await nav.newPage({ viewport: { width: 1280, height: 800 } });
  await pg.setContent(PAGINA);
  await pg.waitForTimeout(600);
  const falhas = [];
  // 31/12: o ponto fica na parte VISÍVEL da área (a tabela alta centralizada começava acima da tela e o mouse ia para fora)
  const pos = sel => pg.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); const t = Math.max(r.top, 0), b = Math.min(r.bottom, innerHeight); return { x: r.left + Math.min(60, r.width / 2), y: t + Math.min(40, (b - t) / 2) }; }, sel);
  let st = null; st = () => pg.evaluate(() => ({ tras: scrollY, j1: document.getElementById('j1').scrollTop, lista: document.getElementById('lista').scrollTop, lista2: document.getElementById('lista2').scrollTop, dentro: document.getElementById('dentro').scrollTop, larga: document.getElementById('larga').scrollTop }));
  // a área vai para o meio da tela antes (a janela rola até ela) e o que conta é o quanto andou DEPOIS disso
  let base = null;
  async function roda(sel, vezes, dy) { await pg.evaluate(x => document.querySelector(x).scrollIntoView({ block: 'center' }), sel); await pg.waitForTimeout(150); base = await st(); const p = await pos(sel); await pg.mouse.move(p.x, p.y); for (let i = 0; i < vezes; i++) { await pg.mouse.wheel(0, dy || 300); await pg.waitForTimeout(40); } await pg.waitForTimeout(300); }
  async function zerar() { await pg.evaluate(() => { ['j1', 'lista', 'lista2', 'dentro', 'larga'].forEach(i => { document.getElementById(i).scrollTop = 0; }); scrollTo(0, 0); }); await pg.waitForTimeout(100); }

  // 1) o caso do Ponto: mouse em cima da tabela que rola só para o lado -> a JANELA rola
  await zerar(); await roda('#larga', 3);
  let s = await st();
  if (s.j1 <= base.j1) falhas.push('mouse em cima da tabela larga (rola só para o lado): a janela NÃO rolou (o erro do Ponto)'); // 31/12: conta só o que a RODA fez (o scrollIntoView já rolava a janela e escondia o erro)
  if (s.tras !== 0) falhas.push('mouse em cima da tabela larga: a tela de TRÁS rolou');
  // 2) lista que rola por dentro: rola a lista primeiro
  await zerar(); await roda('#lista', 1, 120);
  s = await st();
  if (s.lista <= base.lista) falhas.push('mouse em cima da lista: a lista NÃO rolou');
  // 3) lista no fim: a janela continua (rolagem dentro da janela)
  await zerar(); await roda('#lista', 12);
  s = await st();
  if (s.lista <= base.lista) falhas.push('lista: não rolou até o fim');
  if (s.j1 !== base.j1) falhas.push('lista chegou ao fim: a JANELA rolou junto (a roda devia parar na lista)');
  if (s.tras !== 0) falhas.push('lista chegou ao fim: a tela de TRÁS rolou');
  // 4) caixa dentro de caixa: a de dentro, depois a de fora, depois a janela
  await zerar(); await roda('#lista2', 1, 120);
  s = await st();
  if (s.lista2 <= base.lista2) falhas.push('caixa dentro de caixa: a de dentro não rolou');
  await zerar(); await roda('#lista2', 15);
  s = await st();
  if (s.dentro !== base.dentro || s.j1 !== base.j1) falhas.push('caixa dentro de caixa: a lista de dentro chegou ao fim e a caixa de fora/janela rolou junto');
  await zerar(); await roda('#dentro p', 2, 150);
  s = await st();
  if (s.dentro <= base.dentro) falhas.push('caixa rolável (mouse fora da lista de dentro): a caixa NÃO rolou');
  if (s.tras !== 0) falhas.push('caixa dentro de caixa: a tela de TRÁS rolou');
  // 5) fora da caixa (no fundo escuro): nada rola
  await zerar();
  await pg.mouse.move(60, 400); for (let i = 0; i < 4; i++) { await pg.mouse.wheel(0, 300); await pg.waitForTimeout(40); } await pg.waitForTimeout(300);
  s = await st();
  if (s.j1 !== 0) falhas.push('mouse FORA da caixa (no fundo escuro): a janela rolou (fora da janela nada rola)');
  if (s.tras !== 0) falhas.push('mouse FORA da caixa: a tela de trás rolou');
  // 6) segunda janela por cima: só a da frente
  await zerar();
  await pg.evaluate(() => { const d = document.createElement('div'); d.className = 'fundo'; d.id = 'j2'; d.style.zIndex = 1800; d.innerHTML = '<div class="caixa" id="c2"><div class="lista" id="lista3">' + '<div>x</div>'.repeat(30) + '</div></div>'; document.body.appendChild(d); });
  await pg.waitForTimeout(500);
  await roda('#lista3', 2, 150);
  s = await st();
  const l3 = await pg.evaluate(() => document.getElementById('lista3').scrollTop);
  if (l3 <= 0) falhas.push('duas janelas: a lista da janela da frente não rolou');
  if (s.j1 !== base.j1 || s.tras !== 0) falhas.push('duas janelas: a janela de trás ou a tela rolaram');

  // 6b) 31/12/2026: janelas de outros jeitos (.mo, <dialog>, .si-ov), tabela larga com contain posto pela PRÓPRIA tela,
  // janela que abre embaixo do mouse parado, Shift + roda na tabela, e caixa que corre para o lado na página com
  // "auto contain" (como o quadro do WhatsApp). A roda vertical nunca fica presa numa caixa que só corre para o lado.
  const TAB = '<table>' + ('<tr>' + '<td>coluna</td>'.repeat(24) + '</tr>').repeat(40) + '</table>';
  await pg.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;font:14px sans-serif;background:#123}#tras{height:4000px}
.mo,.si-ov{position:fixed;inset:0;z-index:1700;display:flex;align-items:flex-start;justify-content:center;padding:40px 14px;background:rgba(0,0,0,.6);overflow-y:auto}
.caixa{width:800px;background:#fff;color:#000;border-radius:12px;padding:16px}
dialog{width:800px;max-height:80vh;overflow-y:auto;padding:16px}dialog::backdrop{background:rgba(0,0,0,.6)}
.larga{overflow-x:auto;border:1px solid #999}.larga table{width:2400px}.larga td{padding:6px;border:1px solid #ccc}
.tela-contain{overscroll-behavior:contain}
</style></head><body><div id="tras"></div>
<script>(function(){var html=document.documentElement;${BLOCO}})();(function(){var html=document.documentElement;${BLOCO3}})();</script></body></html>`);
  await pg.waitForTimeout(300);
  const JANELAS = [
    { nome: 'janela .mo (Notas, Teses, Cartas) com tabela de contain da tela', html: '<div class="mo" id="jx"><div class="caixa"><div class="larga tela-contain" id="tx">' + TAB + '</div>' + '<p>mais</p>'.repeat(40) + '</div></div>', rola: '#jx' },
    { nome: 'janela .si-ov (Intimações)', html: '<div class="si-ov" id="jx"><div class="caixa"><div class="larga" id="tx">' + TAB + '</div>' + '<p>mais</p>'.repeat(40) + '</div></div>', rola: '#jx' },
    { nome: 'janela <dialog> com tabela de contain da tela', html: '<dialog id="jx"><div class="larga tela-contain" id="tx">' + TAB + '</div>' + '<p>mais</p>'.repeat(40) + '</dialog>', rola: '#jx', dialog: true }];
  for (const J of JANELAS) {
    // ponto na parte VISÍVEL da tabela (dentro da caixa da janela e da tela)
    const ponto = dy => pg.evaluate(dy => { const r = document.getElementById('tx').getBoundingClientRect(), j = document.getElementById('jx').getBoundingClientRect(); return { x: r.left + 80, y: Math.max(r.top, j.top, 0) + dy }; }, dy);
    // a janela entra escondida, o mouse vai para o lugar da tabela e só então ela aparece: o mouse fica PARADO em cima
    await pg.evaluate(h => { document.querySelectorAll('#jx').forEach(e => e.remove()); document.body.insertAdjacentHTML('beforeend', h); const j = document.getElementById('jx'); j.style.visibility = 'hidden'; if (j.tagName === 'DIALOG') j.showModal(); }, J.html);
    await pg.waitForTimeout(200);
    const bx = await ponto(60); await pg.mouse.move(bx.x, bx.y); await pg.waitForTimeout(150);
    await pg.evaluate(() => { document.getElementById('jx').style.visibility = ''; });
    await pg.waitForTimeout(450);
    // (a) mouse parado em cima da tabela no instante em que a janela abriu (sem passar o mouse antes)
    const a0 = await pg.evaluate(s => document.querySelector(s).scrollTop, J.rola);
    await pg.mouse.wheel(0, 300); await pg.waitForTimeout(300);
    const a1 = await pg.evaluate(s => document.querySelector(s).scrollTop, J.rola);
    if (a1 <= a0) falhas.push(J.nome + ': mouse PARADO em cima da tabela (a janela abriu embaixo dele): a roda não rolou a janela');
    // (b) passando o mouse e girando de novo
    await pg.mouse.move(bx.x + 5, bx.y + 5); await pg.waitForTimeout(80);
    await pg.mouse.wheel(0, 300); await pg.waitForTimeout(300);
    const a2 = await pg.evaluate(s => document.querySelector(s).scrollTop, J.rola);
    if (a2 <= a1) falhas.push(J.nome + ': mouse em cima da tabela larga: a roda NÃO rolou a janela');
    // (c) Shift + roda e a roda inclinada correm a tabela para o lado
    const p2 = await ponto(30);
    await pg.mouse.move(p2.x, p2.y); await pg.waitForTimeout(80);
    const l0 = await pg.evaluate(() => document.getElementById('tx').scrollLeft);
    await pg.keyboard.down('Shift'); await pg.mouse.wheel(0, 200); await pg.keyboard.up('Shift'); await pg.waitForTimeout(300);
    const l1 = await pg.evaluate(() => document.getElementById('tx').scrollLeft);
    if (l1 <= l0) falhas.push(J.nome + ': Shift + roda em cima da tabela NÃO correu a tabela para o lado');
    await pg.mouse.wheel(200, 0); await pg.waitForTimeout(300);
    const l2 = await pg.evaluate(() => document.getElementById('tx').scrollLeft);
    if (l2 <= l1) falhas.push(J.nome + ': roda inclinada em cima da tabela NÃO correu a tabela para o lado');
    if (await pg.evaluate(() => scrollY) !== 0) falhas.push(J.nome + ': a tela de TRÁS rolou');
    await pg.evaluate(() => { const d = document.querySelector('dialog#jx'); if (d) d.close(); document.querySelectorAll('#jx').forEach(e => e.remove()); });
    await pg.waitForTimeout(400);
  }
  // (d) SEM janela: caixa que corre para o lado com "auto contain" (segura só o vertical) não prende a roda da página
  await pg.evaluate(() => { document.getElementById('tras').insertAdjacentHTML('afterbegin', '<div class="larga" id="ql" style="overscroll-behavior:auto contain;margin-top:100px">' + document.createElement('div').outerHTML + '<table><tr>' + '<td>col</td>'.repeat(40) + '</tr></table></div>'); scrollTo(0, 0); });
  await pg.waitForTimeout(200);
  const qp = await pg.evaluate(() => { const r = document.getElementById('ql').getBoundingClientRect(); return { x: r.left + 80, y: r.top + 10 }; });
  await pg.mouse.move(qp.x, qp.y); await pg.waitForTimeout(80); await pg.mouse.wheel(0, 300); await pg.waitForTimeout(300);
  if (await pg.evaluate(() => scrollY) <= 0) falhas.push('sem janela: caixa que corre para o lado com "auto contain" prendeu a roda vertical da página');

  // 7) SEM janela: o quadro de colunas corre para o lado (roda inclinada e Shift + roda); a roda comum rola a página
  await pg.setContent(PAGINA2); await pg.waitForTimeout(600);
  const q = () => pg.evaluate(() => ({ lado: document.getElementById('kanban').scrollLeft, pag: scrollY }));
  const sobre = await pg.evaluate(() => { const r = document.querySelectorAll('.cartao')[3].getBoundingClientRect(); return { x: r.left + 30, y: r.top + 30 }; });
  await pg.mouse.move(sobre.x, sobre.y);
  let k0 = await q(); await pg.mouse.wheel(240, 0); await pg.waitForTimeout(300); let k1 = await q();
  if (k1.lado <= k0.lado) falhas.push('sem janela: a roda lateral (inclinada) NÃO correu o quadro para o lado');
  if (k1.pag !== k0.pag) falhas.push('sem janela: a roda lateral rolou a página para baixo');
  k0 = k1; await pg.keyboard.down('Shift'); await pg.mouse.wheel(0, 240); await pg.keyboard.up('Shift'); await pg.waitForTimeout(300); k1 = await q();
  if (k1.lado <= k0.lado) falhas.push('sem janela: Shift + roda NÃO correu o quadro para o lado');
  k0 = k1; await pg.mouse.wheel(-240, 0); await pg.waitForTimeout(300); k1 = await q();
  if (k1.lado >= k0.lado) falhas.push('sem janela: a roda lateral para a esquerda NÃO voltou o quadro');
  k0 = k1; await pg.mouse.wheel(0, 300); await pg.waitForTimeout(300); k1 = await q();
  if (k1.pag <= k0.pag) falhas.push('sem janela: a roda comum em cima do quadro NÃO rolou a página');
  if (k1.lado !== k0.lado) falhas.push('sem janela: a roda comum correu o quadro para o lado');
  // 8) COM janela aberta por cima do quadro: a tabela larga da janela corre para o lado; o quadro de trás fica parado
  await pg.evaluate(() => { const d = document.createElement('div'); d.className = 'fundo'; d.id = 'j3'; d.innerHTML = '<div class="caixa"><div class="larga" id="larga3"><table><tr>' + '<td>coluna</td>'.repeat(30) + '</tr></table></div></div>'; document.body.appendChild(d); });
  await pg.waitForTimeout(500);
  k0 = await q(); const lp = await pg.evaluate(() => { const r = document.getElementById('larga3').getBoundingClientRect(); return { x: r.left + 40, y: r.top + 10 }; });
  await pg.mouse.move(lp.x, lp.y); await pg.mouse.wheel(240, 0); await pg.waitForTimeout(300);
  const l3x = await pg.evaluate(() => document.getElementById('larga3').scrollLeft); k1 = await q();
  if (l3x <= 0) falhas.push('janela aberta: a roda lateral em cima da tabela larga da janela NÃO a correu para o lado');
  await pg.mouse.move(30, 500); await pg.mouse.wheel(240, 0); await pg.keyboard.down('Shift'); await pg.mouse.wheel(0, 240); await pg.keyboard.up('Shift'); await pg.waitForTimeout(300); k1 = await q();
  if (k1.lado !== k0.lado || k1.pag !== k0.pag) falhas.push('janela aberta: o quadro de TRÁS se moveu com a roda lateral');
  await pg.evaluate(() => document.getElementById('j3').remove()); await pg.waitForTimeout(500);
  k0 = await q(); await pg.mouse.move(sobre.x, sobre.y); await pg.mouse.wheel(240, 0); await pg.waitForTimeout(300); k1 = await q();
  if (k1.lado <= k0.lado) falhas.push('janela fechada: a roda lateral não voltou a correr o quadro para o lado');

  // 9) Os quadros DE VERDADE (CSS copiado das telas na hora): Minhas Tarefas, Intimações e Kanban da planilha. A lista de
  // cartões de cada coluna rola para baixo; ela NÃO pode segurar a roda lateral (overscroll-behavior:contain nos dois
  // sentidos segurava: 02/12, Intimações). Roda inclinada e Shift + roda em cima de um cartão correm o quadro.
  const regra = (arq, sel) => { const t = fs.readFileSync(path.join(RAIZ, arq), 'utf8'); const m = t.match(new RegExp(sel.replace(/[.]/g, '\\.') + '\\{[^}]*\\}')); if (!m) throw new Error('não achei ' + sel + ' em ' + arq); return m[0]; };
  const QUADROS = [
    { nome: 'Minhas Tarefas', css: [regra('minhas_tarefas.html', '.kanban-wrapper'), regra('minhas_tarefas.html', '.coluna-kanban-tarefas'), regra('minhas_tarefas.html', '.lista-cards-coluna')], q: 'kanban-wrapper', c: 'coluna-kanban-tarefas', l: 'lista-cards-coluna' },
    { nome: 'Intimações', css: [regra('saga_intimacoes.js', '.si-quadro'), regra('saga_intimacoes.js', '.si-col'), regra('saga_intimacoes.js', '.si-cards')], q: 'si-quadro', c: 'si-col', l: 'si-cards' },
    { nome: 'Kanban da planilha', css: [regra('lista_processos_padrao_metalico.html', '.quadro-kanban'), regra('lista_processos_padrao_metalico.html', '.coluna-kanban'), regra('lista_processos_padrao_metalico.html', '.coluna-corpo')], q: 'quadro-kanban', c: 'coluna-kanban', l: 'coluna-corpo' }];
  for (const Q of QUADROS) {
    const col = '<div class="' + Q.c + '" style="flex:0 0 300px;max-height:420px;display:flex;flex-direction:column"><b>coluna</b><div class="' + Q.l + '">' + '<div class="cartao">cartão</div>'.repeat(25) + '</div></div>';
    await pg.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;font:14px sans-serif}.cartao{height:80px;flex:0 0 80px;background:#ccc;border-radius:8px}${Q.css.join('')}</style></head><body>
<div class="${Q.q}" id="quadro">${col.repeat(9)}</div><div style="height:1500px"></div>
<script>(function(){var html=document.documentElement;${BLOCO}})();(function(){var html=document.documentElement;${BLOCO3}})();</script></body></html>`);
    await pg.evaluate(() => scrollTo(0, 0)); await pg.waitForTimeout(400);
    const lado = () => pg.evaluate(() => document.getElementById('quadro').scrollLeft);
    const c = await pg.evaluate(() => { const r = document.querySelectorAll('.cartao')[2].getBoundingClientRect(); return { x: r.left + 30, y: r.top + 30 }; });
    await pg.mouse.move(c.x, c.y);
    const a0 = await lado(); await pg.mouse.wheel(240, 0); await pg.waitForTimeout(300); const a1 = await lado();
    if (a1 <= a0) falhas.push(Q.nome + ': a roda lateral em cima de um cartão NÃO correu o quadro para o lado');
    await pg.keyboard.down('Shift'); await pg.mouse.wheel(0, 240); await pg.keyboard.up('Shift'); await pg.waitForTimeout(300); const a2 = await lado();
    if (a2 <= a1) falhas.push(Q.nome + ': Shift + roda em cima de um cartão NÃO correu o quadro para o lado');
    const lista0 = await pg.evaluate(l => document.querySelectorAll('.' + l)[0].scrollTop + document.querySelectorAll('.' + l)[1].scrollTop + document.querySelectorAll('.' + l)[2].scrollTop, Q.l);
    await pg.mouse.wheel(0, 200); await pg.waitForTimeout(300);
    const lista1 = await pg.evaluate(l => [...document.querySelectorAll('.' + l)].reduce((s, e) => s + e.scrollTop, 0), Q.l);
    if (lista1 <= lista0) falhas.push(Q.nome + ': a roda comum em cima dos cartões NÃO rolou a coluna para baixo');
  }

  // 10) TELAS DE VERDADE (31/12/2026), com o banco SIMULADO (dados inventados) e o saga_guard.js inteiro: em cada tela, uma
  // janela com as classes DELA (as que o levantamento achou com tabela que corre para o lado) e uma tabela larga dentro.
  // A roda vertical em cima da tabela rola a janela; Shift + roda corre a tabela; a tela de trás fica parada.
  if (!process.env.SO_SIMULADO) {
    const P = require('./prints_aparencia.js');
    const srv = await P.servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/';
    const TABL = '<table style="min-width:2200px;width:2200px">' + ('<tr>' + '<td>coluna</td>'.repeat(20) + '</tr>').repeat(30) + '</table>';
    const MAIS = '<p>conteúdo da janela</p>'.repeat(40);
    const TELAS = [
      { tela: 'ponto_eletronico_padrao_metalico.html', nome: 'Ponto (janela do mês)', html: '<div class="modal-overlay open" id="jr"><div class="modal" style="max-width:1180px"><div class="modal-body"><div class="tabela-wrap" id="tr">' + TABL + '</div>' + MAIS + '</div></div></div>' },
      { tela: 'financeiro.html', nome: 'Financeiro (extrato dos honorários)', html: '<div class="modal-overlay open" id="jr" style="display:flex"><div class="modal" style="max-width:980px"><div class="tabela-wrap" id="tr">' + TABL + '</div>' + MAIS + '</div></div>' },
      { tela: 'lista_processos_padrao_metalico.html', nome: 'Planilha (Importar planilha)', html: '<div class="modal-overlay sp-ov" id="jr" style="display:flex"><div class="modal sp-modal sp-modal-larga"><div class="sp-imp-tab" id="tr" style="overflow-x:auto">' + TABL + '</div>' + MAIS + '</div></div>' },
      { tela: 'lista_processos_padrao_metalico.html', nome: 'Planilha (comparar da busca de processos)', html: '<div class="bp-ov" id="jr" style="position:fixed;inset:0;z-index:1800;display:flex;justify-content:center;align-items:flex-start;overflow-y:auto;padding:30px"><div class="bp-modal" style="max-width:880px;width:100%;background:#fff"><div class="bp-tabwrap" id="tr" style="overflow-x:auto">' + TABL + '</div>' + MAIS + '</div></div>' },
      { tela: 'agentes_aprovar.html', nome: 'Para aprovar (Uso das agentes)', html: '<div class="mo au-mo aberto" id="jr"><div class="md"><div class="au-tab-wrap" id="tr" style="overflow-x:auto;flex-shrink:0">' + TABL + '</div>' + MAIS + '</div></div>' },
      { tela: 'teses.html', nome: 'Mapa dos servidores (janela .mo)', html: '<div class="mo aberto" id="jr"><div class="md largo"><div class="md-cab"><h2>Meses</h2></div><div class="md-corpo"><div class="ms-rolagem" id="tr" style="overflow-x:auto;flex-shrink:0">' + TABL + '</div>' + MAIS + '</div></div></div>' },
      { tela: 'registro_atividades.html', nome: 'Registro de atividades', html: '<div class="modal-overlay open" id="jr" style="position:fixed;inset:0;z-index:1800;display:flex;overflow-y:auto"><div class="modal" style="max-width:900px;width:100%;background:#fff"><div class="tabela-wrap" id="tr" style="overflow-x:auto">' + TABL + '</div>' + MAIS + '</div></div>' },
      { tela: 'precatorios.html', nome: 'Precatórios', html: '<div class="modal-overlay open" id="jr" style="position:fixed;inset:0;z-index:1800;display:flex;overflow-y:auto"><div class="modal" style="max-width:900px;width:100%;background:#fff"><div class="tabela-wrap" id="tr" style="overflow-x:auto">' + TABL + '</div>' + MAIS + '</div></div>' },
      { tela: 'relatorios_clientes.html', nome: 'Relatórios', html: '<div class="modal-overlay open" id="jr" style="position:fixed;inset:0;z-index:1800;display:flex;overflow-y:auto"><div class="modal" style="max-width:900px;width:100%;background:#fff"><div class="tabela-wrap" id="tr" style="overflow-x:auto">' + TABL + '</div>' + MAIS + '</div></div>' }];
    const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', P.banco);
    await ctx.addInitScript(P.preparo(), { sessao: P.SESSAO, uid: P.UID, cor: 'azul', claro: false, foto: null, letra: null, agora: Date.now() });
    const tp = await ctx.newPage();
    let aberta = '';
    for (const T of TELAS) {
      if (aberta !== T.tela) { await tp.goto(base + T.tela, { waitUntil: 'load' }); await tp.waitForTimeout(2200); aberta = T.tela; }
      await tp.evaluate(h => { document.querySelectorAll('#jr').forEach(e => e.remove()); document.body.insertAdjacentHTML('beforeend', h); }, T.html);
      await tp.waitForTimeout(600);
      // a caixa que rola para baixo: o 1º bloco, da tabela para fora, que tem o que rolar
      const info = await tp.evaluate(() => {
        const t = document.getElementById('tr'); let r = null;
        // a própria caixa da tabela conta (se ela também rola para baixo, é ela que a roda rola primeiro: Importar planilha)
        for (let e = t; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (/(auto|scroll)/.test(cs.overflowY) && e.scrollHeight > e.clientHeight + 1) { r = e; break; } }
        if (r) r.setAttribute('data-teste-rola', '');
        const b = t.getBoundingClientRect(), j = (r || t).getBoundingClientRect();
        return { tem: !!r, trava: document.documentElement.classList.contains('saga-janela-aberta'), x: b.left + 120, y: Math.max(b.top, j.top, 70) + 50 };
      });
      if (!info.tem) { falhas.push(T.nome + ': a janela de teste não ficou com o que rolar (conferir o teste)'); continue; }
      if (!info.trava) falhas.push(T.nome + ': a janela não travou a tela de trás');
      const tras0 = await tp.evaluate(() => (document.scrollingElement || document.documentElement).scrollTop);
      const r0 = await tp.evaluate(() => document.querySelector('[data-teste-rola]').scrollTop);
      await tp.mouse.move(info.x, info.y); await tp.waitForTimeout(100);
      await tp.mouse.wheel(0, 300); await tp.waitForTimeout(350);
      const r1 = await tp.evaluate(() => document.querySelector('[data-teste-rola]').scrollTop);
      if (r1 <= r0) falhas.push(T.nome + ': roda vertical em cima da tabela larga NÃO rolou a janela');
      const p2 = await tp.evaluate(() => { const b = document.getElementById('tr').getBoundingClientRect(), j = document.querySelector('[data-teste-rola]').getBoundingClientRect(); return { x: b.left + 120, y: Math.max(b.top, j.top, 70) + 30 }; });
      await tp.mouse.move(p2.x, p2.y); await tp.waitForTimeout(100);
      const l0 = await tp.evaluate(() => document.getElementById('tr').scrollLeft);
      await tp.keyboard.down('Shift'); await tp.mouse.wheel(0, 200); await tp.keyboard.up('Shift'); await tp.waitForTimeout(350);
      const l1 = await tp.evaluate(() => document.getElementById('tr').scrollLeft);
      if (l1 <= l0) falhas.push(T.nome + ': Shift + roda em cima da tabela NÃO correu a tabela para o lado');
      const tras1 = await tp.evaluate(() => (document.scrollingElement || document.documentElement).scrollTop);
      if (tras1 !== tras0) falhas.push(T.nome + ': a tela de TRÁS rolou');
      await tp.evaluate(() => document.querySelectorAll('#jr').forEach(e => e.remove())); await tp.waitForTimeout(300);
    }
    // WhatsApp da equipe: o quadro (corre só para o lado, CSS "auto contain" da tela) não prende a roda vertical da página
    await tp.goto(base + 'whatsapp_equipe.html', { waitUntil: 'load' }); await tp.waitForTimeout(2200);
    const wq = await tp.evaluate(() => {
      const d = document.createElement('div'); d.className = 'wq-quadro'; d.id = 'wqTeste'; d.innerHTML = ('<div style="height:120px;background:#345">coluna</div>').repeat(14);
      const main = document.querySelector('main,.main-content,.content') || document.body; main.prepend(d);
      const pad = document.createElement('div'); pad.style.height = '3000px'; main.appendChild(pad);
      const sc = document.scrollingElement; sc.scrollTop = 0; const b = d.getBoundingClientRect();
      return { ob: getComputedStyle(d).overscrollBehaviorY, x: b.left + 60, y: b.top + 40, larga: d.scrollWidth > d.clientWidth };
    });
    if (!wq.larga) falhas.push('WhatsApp da equipe: o quadro de teste não ficou largo (conferir o teste)');
    // quem rola a página aqui pode ser o documento ou uma caixa da tela: conta qualquer uma
    const somaRolagem = () => tp.evaluate(() => { let t = document.scrollingElement.scrollTop; for (let e = document.getElementById('wqTeste').parentElement; e; e = e.parentElement) t += e.scrollTop || 0; return t; });
    const w0 = await somaRolagem();
    await tp.mouse.move(wq.x, wq.y); await tp.waitForTimeout(100); await tp.mouse.wheel(0, 300); await tp.waitForTimeout(350);
    if (await somaRolagem() <= w0) falhas.push('WhatsApp da equipe: roda vertical em cima do quadro (que só corre para o lado) NÃO rolou a página');
    await ctx.close();
    // iPhone (Financeiro): o DEDO em cima da tabela larga da janela rola a janela para baixo e corre a tabela para o lado
    const { devices } = playwright;
    const cel = await nav.newContext(devices['iPhone 13']);
    await cel.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', P.banco);
    await cel.addInitScript(P.preparo(), { sessao: P.SESSAO, uid: P.UID, cor: 'azul', claro: false, foto: null, letra: null, agora: Date.now() });
    const cp = await cel.newPage(); await cp.goto(base + 'financeiro.html', { waitUntil: 'load' }); await cp.waitForTimeout(2500);
    await cp.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<div class="modal-overlay open" id="jr" style="display:flex"><div class="modal"><div class="tabela-wrap" id="tr"><table style="width:1500px">' + ('<tr>' + '<td>c</td>'.repeat(20) + '</tr>').repeat(30) + '</table></div>' + '<p>conteúdo</p>'.repeat(60) + '</div></div>'));
    await cp.waitForTimeout(600);
    const cdp = await cel.newCDPSession(cp);
    const arrasta = async (x, y, dx, dy) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); for (let i = 1; i <= 12; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + dx * i / 12, y: y + dy * i / 12 }] }); await cp.waitForTimeout(16); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await cp.waitForTimeout(450); };
    const ler = () => cp.evaluate(() => ({ jan: document.getElementById('jr').scrollTop, lado: document.getElementById('tr').scrollLeft, tras: document.scrollingElement.scrollTop }));
    const cb = await cp.evaluate(() => { const r = document.getElementById('tr').getBoundingClientRect(); return { x: r.left + 100, y: Math.max(r.top, 80) + 120 }; });
    const d0 = await ler(); await arrasta(cb.x, cb.y, 0, -250); const d1 = await ler();
    if (d1.jan <= d0.jan) falhas.push('iPhone (Financeiro): o dedo para cima em cima da tabela larga NÃO rolou a janela');
    await arrasta(cb.x + 150, cb.y, -200, 0); const d2 = await ler();
    if (d2.lado <= d1.lado) falhas.push('iPhone (Financeiro): o dedo para o lado em cima da tabela NÃO a correu para o lado');
    if (d2.tras !== 0) falhas.push('iPhone (Financeiro): a tela de TRÁS rolou');
    await cel.close(); srv.close();
  }

  await nav.close();
  if (falhas.length) { console.log('FALHOU (janela aberta e a roda do mouse):'); falhas.forEach(f => console.log('  - ' + f)); process.exit(1); }
  console.log('OK: janela aberta e a roda do mouse (8 situações, janelas .mo/.si-ov/<dialog> com tabela larga, mouse parado, Shift + roda, 9 janelas nas telas de verdade, o dedo no iPhone e o quadro do WhatsApp, mais os quadros de Minhas Tarefas, Intimações e Kanban da planilha correndo para o lado)');
})().catch(e => { console.log('FALHOU: o teste não rodou: ' + e.message); process.exit(1); });
