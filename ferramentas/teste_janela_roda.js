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

const PAGINA = `<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;font:14px sans-serif;background:#123}
#tras{height:4000px;background:linear-gradient(#234,#456)}
.fundo{position:fixed;inset:0;z-index:1700;display:flex;align-items:flex-start;justify-content:center;padding:40px 14px;background:rgba(0,0,0,.6);overflow-y:auto}
.caixa{width:900px;background:#fff;color:#000;border-radius:12px;padding:16px}
.larga{overflow-x:auto;border:1px solid #999}.larga table{width:2000px}.larga td{padding:6px;border:1px solid #ccc}
.lista{max-height:200px;overflow:auto;border:1px solid #999}.lista div{height:40px;border-bottom:1px solid #ddd}
.dentro{max-height:300px;overflow:auto;border:2px solid #c00}.dentro .lista{margin:10px}
</style></head><body><div id="tras"></div>
<div class="fundo" id="j1"><div class="caixa" id="c1">
  <h3>Janela como a do Ponto</h3>
  <div class="larga" id="larga"><table>${'<tr>' + '<td>dia</td>'.repeat(20) + '</tr>'}${('<tr>' + '<td>x</td>'.repeat(20) + '</tr>').repeat(40)}</table></div>
  <div class="lista" id="lista">${'<div>item</div>'.repeat(30)}</div>
  <div class="dentro" id="dentro"><div class="lista" id="lista2">${'<div>sub</div>'.repeat(20)}</div>${'<p>texto</p>'.repeat(20)}</div>
  ${'<p>mais conteúdo da janela</p>'.repeat(30)}
</div></div>
<script>(function(){var html=document.documentElement;${BLOCO}})();</script></body></html>`;

(async () => {
  const nav = await playwright.chromium.launch();
  const pg = await nav.newPage({ viewport: { width: 1280, height: 800 } });
  await pg.setContent(PAGINA);
  await pg.waitForTimeout(600);
  const falhas = [];
  const pos = sel => pg.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + Math.min(60, r.width / 2), y: r.top + Math.min(40, r.height / 2) }; }, sel);
  let st = null; st = () => pg.evaluate(() => ({ tras: scrollY, j1: document.getElementById('j1').scrollTop, lista: document.getElementById('lista').scrollTop, lista2: document.getElementById('lista2').scrollTop, dentro: document.getElementById('dentro').scrollTop, larga: document.getElementById('larga').scrollTop }));
  // a área vai para o meio da tela antes (a janela rola até ela) e o que conta é o quanto andou DEPOIS disso
  let base = null;
  async function roda(sel, vezes, dy) { await pg.evaluate(x => document.querySelector(x).scrollIntoView({ block: 'center' }), sel); await pg.waitForTimeout(150); base = await st(); const p = await pos(sel); await pg.mouse.move(p.x, p.y); for (let i = 0; i < vezes; i++) { await pg.mouse.wheel(0, dy || 300); await pg.waitForTimeout(40); } await pg.waitForTimeout(300); }
  async function zerar() { await pg.evaluate(() => { ['j1', 'lista', 'lista2', 'dentro', 'larga'].forEach(i => { document.getElementById(i).scrollTop = 0; }); scrollTo(0, 0); }); await pg.waitForTimeout(100); }

  // 1) o caso do Ponto: mouse em cima da tabela que rola só para o lado -> a JANELA rola
  await zerar(); await roda('#larga', 3);
  let s = await st();
  if (s.j1 <= 0) falhas.push('mouse em cima da tabela larga (rola só para o lado): a janela NÃO rolou (o erro do Ponto)');
  if (s.tras !== 0) falhas.push('mouse em cima da tabela larga: a tela de TRÁS rolou');
  // 2) lista que rola por dentro: rola a lista primeiro
  await zerar(); await roda('#lista', 1, 120);
  s = await st();
  if (s.lista <= 0) falhas.push('mouse em cima da lista: a lista NÃO rolou');
  // 3) lista no fim: a janela continua (rolagem dentro da janela)
  await zerar(); await roda('#lista', 12);
  s = await st();
  if (s.lista <= base.lista) falhas.push('lista: não rolou até o fim');
  if (s.j1 !== base.j1) falhas.push('lista chegou ao fim: a JANELA rolou junto (a roda devia parar na lista)');
  if (s.tras !== 0) falhas.push('lista chegou ao fim: a tela de TRÁS rolou');
  // 4) caixa dentro de caixa: a de dentro, depois a de fora, depois a janela
  await zerar(); await roda('#lista2', 1, 120);
  s = await st();
  if (s.lista2 <= 0) falhas.push('caixa dentro de caixa: a de dentro não rolou');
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

  await nav.close();
  if (falhas.length) { console.log('FALHOU (janela aberta e a roda do mouse):'); falhas.forEach(f => console.log('  - ' + f)); process.exit(1); }
  console.log('OK: janela aberta e a roda do mouse (6 situações)');
})().catch(e => { console.log('FALHOU: o teste não rodou: ' + e.message); process.exit(1); });
