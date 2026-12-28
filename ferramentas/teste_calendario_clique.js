/* Clique no calendário (28/12/2026, Dr. Victor: "toda vez que eu clico no iconezinho do calendário, esse ícone desce e o calendário
   não abre"). Chromium + banco SIMULADO (nunca o banco real). Em cada campo de data à vista (o sistema inteiro, também dentro das
   janelas de formulário) confere, com o mouse de verdade (apertar, segurar, soltar):
   - o ícone NÃO sai do lugar nem muda de tamanho em nenhum quadro (gravado a cada quadro do navegador);
   - o calendário ABRE e continua aberto (não fecha sozinho);
   - clicar no TEXTO da data também abre, e continua dando para digitar (a máscara põe as barras).
   Visuais: Azul escuro em todas as telas; Minhas Tarefas e Agenda também em Azul claro, Vidro escuro com foto (letra Maior),
   Vidro claro com foto (letra Maior) e no iPhone (toque).
   node ferramentas/teste_calendario_clique.js [--so=minhas_tarefas,calendario] [--rapido] */
'use strict';
const fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright'); const P = require('./prints_aparencia.js');
const SO = ((process.argv.find(a => a.startsWith('--so=')) || '').slice(5)).split(',').filter(Boolean);
const RAPIDO = process.argv.includes('--rapido');
const RAIZ = path.resolve(__dirname, '..');
// telas sem o menu do SAGA ou que não usam o calendário
const FORA = /^(login|404|index|sair|autorizar_conector|enviar_documento|politica|redefinir|editor_planilha)/;
// janelas de formulário com campo de data (abrir e conferir lá dentro)
const JANELAS = [
  { url: 'minhas_tarefas.html', abrir: 'button:has-text("Nova tarefa")', jan: '#modalTarefa .modal-tf' },
  { url: 'calendario_padrao_metalico.html', abrir: 'button:has-text("Novo compromisso")', jan: '#modalCompromisso .modal-comp' },
  { url: 'lista_processos_padrao_metalico.html?fase=juridico', abrir: 'button:has-text("Novo Processo")', jan: '#modalNovoProcesso .modal' }
];
const VIS_TODAS = { n: 'Azul escuro', w: 1366, h: 768 };
const VIS_MAIS = [
  { n: 'Azul claro', w: 1366, h: 768, claro: true },
  { n: 'Vidro escuro com foto, letra Maior', w: 1366, h: 768, cor: 'vidro-azul', foto: true, letra: '1.2' },
  { n: 'Vidro claro com foto, letra Maior', w: 1366, h: 768, cor: 'vidro-azul', foto: true, claro: true, letra: '1.2' },
  { n: 'iPhone', cel: true, cor: 'vidro-azul', foto: true }
];
let ruim = 0, conferidos = 0; const resumo = {};
const ok = (c, n, x) => { if (!c || !RAPIDO) console.log((c ? 'OK     ' : 'FALHOU ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) ruim++; };

async function contexto(nav, v) {
  P.PERFIL.tema = v.claro ? 'light' : 'dark'; const perfil = Object.assign({}, P.PERFIL, { preferencias: v.cor ? { cor: v.cor } : {} });
  const ctx = await nav.newContext(v.cel ? Object.assign({}, devices['iPhone 13'], { deviceScaleFactor: 1 }) : { viewport: { width: v.w, height: v.h }, reducedMotion: 'no-preference' });
  await ctx.route(/^https:\/\/(?!fmoskdxgjulagedzjxxk)/, r => r.abort());
  await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', r => {
    const u = new URL(r.request().url()), cab = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Content-Type': 'application/json' };
    if (r.request().method() !== 'OPTIONS' && u.pathname === '/rest/v1/usuarios') return r.fulfill({ status: 200, headers: cab, body: JSON.stringify(/vnd\.pgrst\.object/.test(r.request().headers().accept || '') ? perfil : [perfil]) });
    return P.banco(r);
  });
  await ctx.addInitScript(P.preparo(), { sessao: P.SESSAO, uid: P.UID, cor: v.cor || null, claro: !!v.claro, foto: v.foto ? P.FOTO : null, letra: v.letra || null, agora: Date.now() });
  // com os "Efeitos de movimento" LIGADOS, como o Dr. Victor usa (o roteiro de prints desliga): é aí que o botão "afunda" ao apertar
  await ctx.addInitScript(() => { try { localStorage.setItem('saga-movimento', 'normal'); } catch (e) { } });
  return ctx;
}

// marca os campos de data à vista (dentro de "raiz") e devolve quantos
const marcar = (p, raiz) => p.evaluate(raiz => {
  const R = raiz ? document.querySelector(raiz) : document;
  if (!R) return 0;
  const lista = [...R.querySelectorAll('.saga-cal-caixa')].filter(cx => {
    const b = cx.querySelector('.saga-cal-btn'), i = cx.querySelector('.saga-cal-vis'); if (!b || !i || b.disabled || i.disabled || i.readOnly) return false;
    const r = b.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false;
    const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e && (e === b || b.contains(e)); // à vista e não coberto
  });
  lista.forEach((cx, k) => cx.setAttribute('data-tcal', k));
  return lista.length;
}, raiz || null);

async function conferir(p, k, nome, toque, forcado) {
  const sel = '[data-tcal="' + k + '"]';
  const ini = await p.evaluate(sel => {
    const cx = document.querySelector(sel), b = cx.querySelector('.saga-cal-btn');
    cx.scrollIntoView({ block: 'center', inline: 'nearest' });
    window._tcal = []; window._tcalFim = false;
    const iv = cx.querySelector('.saga-cal-vis'); // posição do ícone EM RELAÇÃO ao campo (a janela em volta pode estar se mexendo)
    const um = () => { const r = b.getBoundingClientRect(), q = iv.getBoundingClientRect(); const h = q.height || 1; window._tcal.push([(r.left - q.right) / h, (r.top - q.top) / h, r.width / h, r.height / h, h]); }; // em proporção à altura do campo: desconta a janela que cresce ao abrir
    const grava = () => { um(); if (!window._tcalFim) requestAnimationFrame(grava); };
    requestAnimationFrame(grava); window._tcalRel = setInterval(() => { if (window._tcalFim) clearInterval(window._tcalRel); else um(); }, 10);
    const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, sel);
  await p.waitForTimeout(700);
  const nova = await p.evaluate(sel => { const r = document.querySelector(sel + ' .saga-cal-btn').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
  if (toque) { await p.touchscreen.tap(nova.x, nova.y); await p.waitForTimeout(160); }
  else { await p.mouse.move(nova.x, nova.y); await p.mouse.down(); await p.waitForTimeout(160); await p.mouse.up(); }
  await p.waitForTimeout(650);
  const r = await p.evaluate(sel => {
    window._tcalFim = true;
    const cx = document.querySelector(sel), b = cx.querySelector('.saga-cal-btn'), P = document.getElementById('sagaCal'), L = window._tcal;
    const H = L[L.length - 1][4]; L.forEach(q => { for (let i = 0; i < 4; i++) q[i] *= H; }); // de volta para px no tamanho final
    let mov = 0; L.forEach(q => { for (let i = 0; i < 4; i++) mov = Math.max(mov, Math.abs(q[i] - L[0][i])); });
    let pior = L[0]; L.forEach(q => { if (Math.max(...q.slice(0, 4).map((x, i) => Math.abs(x - L[0][i]))) >= mov - 0.001) pior = q; });
    return { mov: +mov.toFixed(2), ini: L[0].slice(0, 4).map(x => +x.toFixed(1)), pior: pior.slice(0, 4).map(x => +x.toFixed(1)), quadros: L.length, aberto: !!P && !P.hidden && P.classList.contains('sc-aberto') && b.getAttribute('aria-expanded') === 'true' };
  }, sel);
  ok(r.quadros > 20 && r.mov < 0.5, nome + 'o ícone não sai do lugar nem muda de tamanho (' + r.quadros + ' medidas)', r);
  ok(r.aberto, nome + 'clicar no ícone abre o calendário e ele continua aberto', r);
  // fecha (Esc no computador; no celular o botão Fechar do painel)
  if (toque) { await p.locator('#sagaCal [data-a="fechar"],#sagaCal [data-a="ok"]').first().tap().catch(() => {}); }
  else await p.keyboard.press('Escape');
  await p.waitForTimeout(350);
  // clique no TEXTO da data
  const t = await p.evaluate(sel => { const i = document.querySelector(sel + ' .saga-cal-vis').getBoundingClientRect(); return { x: i.left + Math.min(24, i.width / 4), y: i.top + i.height / 2 }; }, sel);
  if (toque) await p.touchscreen.tap(t.x, t.y); else await p.mouse.click(t.x, t.y);
  await p.waitForTimeout(550);
  const a2 = await p.evaluate(sel => { const P = document.getElementById('sagaCal'), b = document.querySelector(sel + ' .saga-cal-btn'); return !!P && !P.hidden && P.classList.contains('sc-aberto') && b.getAttribute('aria-expanded') === 'true'; }, sel);
  ok(a2, nome + 'clicar no texto da data abre o calendário');
  if (!toque) {
    // continua dando para digitar com o painel aberto
    const modo = await p.evaluate(sel => document.querySelector(sel + ' .saga-cal-vis').getAttribute('data-saga-tipo') || 'texto', sel);
    // campo de texto com a máscara da PRÓPRIA tela: ela liga a máscara ao abrir a janela; posto à vista à força, não há máscara para conferir
    if (forcado && modo === 'texto') { await p.keyboard.press('Escape'); await p.waitForTimeout(250); conferidos++; return; }
    await p.keyboard.press('Control+A'); await p.keyboard.type(modo === 'month' ? '022027' : '01022027');
    const v = await p.evaluate(sel => document.querySelector(sel + ' .saga-cal-vis').value, sel);
    ok(/^(01\/02\/2027|02\/2027)/.test(v), nome + 'com o calendário aberto, digitar continua funcionando (máscara)', v);
    await p.keyboard.press('Escape'); await p.waitForTimeout(250);
  } else {
    await p.locator('#sagaCal [data-a="fechar"],#sagaCal [data-a="ok"]').first().tap().catch(() => {}); await p.waitForTimeout(300);
  }
  conferidos++;
}

// campos de data que só aparecem depois (janelas, abas, filtros recolhidos): põe UM por vez à vista no próprio lugar
// (desescondendo os pais) e confere igual; depois devolve como estava
const escondidos = p => p.evaluate(() => {
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4; };
  const l = [...document.querySelectorAll('.saga-cal-caixa:not([data-tcal])')].filter(cx => { const b = cx.querySelector('.saga-cal-btn'), i = cx.querySelector('.saga-cal-vis'); return b && i && !b.disabled && !i.disabled && !i.readOnly && !vis(b); });
  l.forEach((cx, k) => cx.setAttribute('data-tcalx', k)); return l.length;
});
const mostrarUm = (p, k) => p.evaluate(k => {
  const cx = document.querySelector('[data-tcalx="' + k + '"]'); window._tcalVolta = [];
  for (let e = cx; e && e !== document.body; e = e.parentElement) {
    const c = getComputedStyle(e), mexe = {};
    if (e.hidden) { mexe.hidden = true; e.hidden = false; }
    if (c.display === 'none') { mexe.display = e.style.display; e.style.setProperty('display', e.classList.contains('saga-cal-caixa') ? 'inline-block' : 'block', 'important'); }
    if (c.visibility === 'hidden') { mexe.visibility = e.style.visibility; e.style.setProperty('visibility', 'visible', 'important'); }
    if (+c.opacity < 0.5) { mexe.opacity = e.style.opacity; e.style.setProperty('opacity', '1', 'important'); }
    if (Object.keys(mexe).length) window._tcalVolta.push([e, mexe]);
  }
  cx.removeAttribute('data-tcalx'); cx.setAttribute('data-tcal', 'x' + k);
  const b = cx.querySelector('.saga-cal-btn'); b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect();
  if (r.width < 4) return false; const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!e && (e === b || b.contains(e));
}, k);
const voltarUm = p => p.evaluate(() => { (window._tcalVolta || []).forEach(([e, m]) => { if (m.hidden) e.hidden = true; ['display', 'visibility', 'opacity'].forEach(q => { if (q in m) { e.style.removeProperty(q); if (m[q]) e.style[q] = m[q]; } }); }); window._tcalVolta = []; const S = document.getElementById('sagaCal'); if (S && !S.hidden) document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });

async function caso(nav, base, url, v, janela) {
  const ctx = await contexto(nav, v), erros = [], nome0 = url + (janela ? ' (janela)' : '') + ' [' + v.n + ']: ';
  try {
    const p = await ctx.newPage(); p.on('pageerror', e => erros.push(e.message));
    await p.goto(base + url, { waitUntil: 'load' }); await p.waitForTimeout(1800);
    if (janela) {
      await p.locator(janela.abrir).filter({ visible: true }).first().click({ timeout: 15000 });
      for (let i = 0; i < 5 && !(await p.waitForSelector(janela.jan, { state: 'visible', timeout: 2500 }).catch(() => 0)); i++) await p.locator(janela.abrir).filter({ visible: true }).first().click({ timeout: 3000 }).catch(() => {});
      await p.waitForSelector(janela.jan, { state: 'visible', timeout: 1000 }); await p.waitForTimeout(700);
    }
    // todo botão de calendário da página (também os escondidos) centralizado sem transform: nada que "afunde" o botão consegue tirá-lo do lugar
    const est = await p.evaluate(() => [...document.querySelectorAll('.saga-cal-btn')].map(b => { const c = getComputedStyle(b); return c.transform + '|' + c.top + '|' + c.bottom; }).filter(x => x !== 'none|0px|0px'));
    ok(!est.length, nome0 + 'todos os botões de calendário da página centralizados sem transform', est.slice(0, 3));
    const n = await marcar(p, janela && janela.jan);
    resumo[nome0] = n;
    const max = Math.min(n, janela ? 4 : 3);
    for (let k = 0; k < max; k++) await conferir(p, k, nome0 + 'campo ' + (k + 1) + ': ', !!v.cel);
    if (!janela && v === VIS_TODAS) {
      const ne = await escondidos(p); let feitos = 0;
      for (let k = 0; k < ne && feitos < 12; k++) {
        if (!(await mostrarUm(p, k))) { await voltarUm(p); continue; }
        await conferir(p, 'x' + k, nome0 + 'campo escondido ' + (k + 1) + ': ', false, true); await voltarUm(p); feitos++;
      }
      resumo[nome0 + 'escondidos '] = feitos;
    }
    ok(!erros.length, nome0 + 'sem erro na página', erros);
  } catch (e) { ok(false, nome0 + 'o teste não rodou: ' + e.message.split('\n')[0]); }
  await ctx.close();
}

(async () => {
  const srv = await P.servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/', nav = await chromium.launch(); const fila = [];
  const telas = fs.readdirSync(RAIZ).filter(f => f.endsWith('.html') && !FORA.test(f)).filter(f => !SO.length || SO.some(s => f.startsWith(s)));
  telas.forEach(t => fila.push([t, VIS_TODAS, null]));
  JANELAS.filter(j => !SO.length || SO.some(s => j.url.startsWith(s))).forEach(j => { fila.push([j.url, VIS_TODAS, j]); if (!/lista_processos/.test(j.url)) VIS_MAIS.forEach(v => fila.push([j.url, v, j])); });
  ['calendario_padrao_metalico.html', 'minhas_tarefas.html'].filter(u => !SO.length || SO.some(s => u.startsWith(s))).forEach(u => VIS_MAIS.forEach(v => fila.push([u, v, null])));
  await Promise.all([0, 1, 2, 3].map(async () => { while (fila.length) { const [u, v, j] = fila.shift(); await caso(nav, base, u, v, j); } }));
  await nav.close(); srv.close();
  console.log('\nCampos de data conferidos por tela (à vista ao abrir / escondidos postos à vista):'); Object.keys(resumo).sort().forEach(k => { if (resumo[k]) console.log('  ' + resumo[k] + '  ' + k.replace(/: $/, '')); });
  console.log('\nCampos conferidos: ' + conferidos + (ruim ? '   FALHOU: ' + ruim : '   TUDO CERTO')); process.exit(ruim ? 1 : 0);
})();
