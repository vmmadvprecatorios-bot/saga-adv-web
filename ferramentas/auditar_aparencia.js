#!/usr/bin/env node
/* AUDITORIA DE APARÊNCIA (25/12/2026, revisão do sistema inteiro): abre cada tela com o banco SIMULADO
   (o mesmo do prints_aparencia.js) e mede o padrão de 11/12:
     - painéis vizinhos com menos de 14 px entre eles (ou encostados);
     - botão ESCOLHIDO que não é pílula (canto quase reto) ou com sublinhado;
     - caixa de grupo de escolha (com fundo/contorno) com canto que não acompanha a pílula de dentro;
     - botão NÃO escolhido com contorno ou fundo à vista (opção E: só o nome).
   node ferramentas/auditar_aparencia.js <lista.txt: "nome tela.html?..." por linha> [saida.json] [--celular] [--claro]
   Nada sai para a internet. */
'use strict';
const fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const P = require('./prints_aparencia.js');
const ARGS = process.argv.slice(2).filter(a => !a.startsWith('--'));
const CEL = process.argv.includes('--celular'), CLARO = process.argv.includes('--claro');
const LISTA = fs.readFileSync(ARGS[0], 'utf8').split('\n').map(l => l.trim()).filter(Boolean).map(l => l.split(/\s+/));
const SAIDA = ARGS[1] || 'auditoria.json';

function medir() {
  const R = [];
  const vis = e => { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
  const temCor = c => c && c !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(c);
  const nome = e => { let s = e.tagName.toLowerCase(); if (e.id) s += '#' + e.id; const c = [...e.classList].filter(x => !/^saga-/.test(x)).slice(0, 3); if (c.length) s += '.' + c.join('.'); return s; };
  const txt = e => (e.innerText || e.getAttribute('aria-label') || e.title || '').trim().replace(/\s+/g, ' ').slice(0, 50);
  const dentroMoldura = e => e.closest('#sidebarSaga,.top-bar,.topbar,header.top,#sagaTopo,.saga-topo,nav.sidebar');
  const ehPainel = e => {
    if (dentroMoldura(e)) return false;
    if (/^(BUTTON|INPUT|SELECT|TEXTAREA|A|LABEL|SPAN|IMG|SVG|I|B|STRONG|TD|TH|TR|LI|OPTION|CANVAS|PATH)$/.test(e.tagName)) return false;
    const b = e.getBoundingClientRect(); if (b.width < 140 || b.height < 44) return false;
    const s = getComputedStyle(e);
    if (s.position === 'fixed' || s.position === 'absolute') return false;
    const bord = parseFloat(s.borderTopWidth) > 0 && temCor(s.borderTopColor) && parseFloat(s.borderLeftWidth) > 0;
    return (temCor(s.backgroundColor) || bord) && parseFloat(s.borderTopLeftRadius) >= 4;
  };
  const todos = [...document.querySelectorAll('main *, .main-content *, .content *, #conteudo *, body > div *')].filter(e => vis(e));
  // 1) painéis vizinhos
  const pais = new Map();
  todos.filter(ehPainel).forEach(e => { const p = e.parentElement; if (!pais.has(p)) pais.set(p, []); pais.get(p).push(e); });
  const vistos = new Set();
  pais.forEach(l => {
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
      const a = l[i].getBoundingClientRect(), b = l[j].getBoundingClientRect();
      const sobV = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top), sobH = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      let gap = null;
      if (sobV > 20 && sobH <= 0) gap = Math.max(b.left - a.right, a.left - b.right);
      else if (sobH > 20 && sobV <= 0) gap = Math.max(b.top - a.bottom, a.top - b.bottom);
      if (gap !== null && gap >= -1 && gap < 13.5) { const k = nome(l[i]) + '|' + nome(l[j]) + '|' + Math.round(gap); if (vistos.has(k)) continue; vistos.add(k); R.push({ tipo: 'espaco', gap: Math.round(gap), a: nome(l[i]), b: nome(l[j]), ta: txt(l[i]).slice(0, 30) }); }
    }
  });
  // 2) escolhido que não é pílula / sublinhado
  const esc = todos.filter(e => /^(BUTTON|A)$/.test(e.tagName) || e.getAttribute('role') === 'tab' || e.getAttribute('role') === 'button')
    .filter(e => !dentroMoldura(e) && (e.matches('.active,.ativo,.ativa,[aria-pressed=true],[aria-selected=true]')));
  esc.forEach(e => { const s = getComputedStyle(e), b = e.getBoundingClientRect(); const r = parseFloat(s.borderTopLeftRadius); if (b.height < 16 || b.width > 420) return;
    const sub = parseFloat(s.borderBottomWidth) >= 2 && temCor(s.borderBottomColor) && parseFloat(s.borderTopWidth) < 1;
    if (r < Math.min(b.height / 2 - 2, 12) || sub) R.push({ tipo: 'escolhido', raio: Math.round(r), alt: Math.round(b.height), sublinhado: sub, el: nome(e), pai: nome(e.parentElement), t: txt(e) }); });
  // 3) caixa de grupo de escolha
  const caixas = new Set(); esc.forEach(e => { const p = e.parentElement; if (p && p.querySelectorAll(':scope > button, :scope > a, :scope > [role=tab]').length >= 2) caixas.add(p); });
  caixas.forEach(p => { if (dentroMoldura(p)) return; const s = getComputedStyle(p); const tem = temCor(s.backgroundColor) || (parseFloat(s.borderTopWidth) > 0 && temCor(s.borderTopColor)); if (!tem) return;
    const r = parseFloat(s.borderTopLeftRadius), b = p.getBoundingClientRect(); const btn = p.querySelector(':scope > .active, :scope > [aria-selected=true], :scope > [aria-pressed=true]');
    const rb = btn ? parseFloat(getComputedStyle(btn).borderTopLeftRadius) : 0; const altb = btn ? btn.getBoundingClientRect().height : 30;
    const esperado = Math.min(altb / 2, rb) + 4; if (r + 2 < Math.min(esperado, b.height / 2)) R.push({ tipo: 'caixa', raio: Math.round(r), esperado: Math.round(esperado), el: nome(p), t: txt(p).slice(0, 40) }); });
  // 4) botão não escolhido com contorno/fundo à vista
  todos.filter(e => e.tagName === 'BUTTON' && !dentroMoldura(e) && !e.matches('.active,.ativo,.ativa,[aria-pressed=true],[aria-selected=true],[aria-checked=true]') && !e.closest('[role=dialog],.modal,.mo'))
    .forEach(e => { const s = getComputedStyle(e), b = e.getBoundingClientRect(); if (b.width < 30 || b.height < 18 || b.width > 360) return; if (!(e.innerText || '').trim()) return;
      const bord = parseFloat(s.borderTopWidth) > 0 && temCor(s.borderTopColor) && parseFloat(s.borderLeftWidth) > 0; const fundo = temCor(s.backgroundColor);
      if (bord || fundo) R.push({ tipo: 'botao', contorno: bord, fundo, raio: Math.round(parseFloat(s.borderTopLeftRadius)), el: nome(e), t: txt(e) }); });
  // 5) elemento com o atributo hidden que aparece mesmo assim (o display da tela vence o hidden)
  document.querySelectorAll('[hidden]').forEach(e => { if (dentroMoldura(e) || e.closest('[hidden]') !== e && e.parentElement.closest('[hidden]')) return; const s = getComputedStyle(e), b = e.getBoundingClientRect(); if (s.display !== 'none' && b.width > 0 && b.height > 0) R.push({ tipo: 'hidden', el: nome(e), alt: Math.round(b.height), t: txt(e) }); });
  return R;
}

(async () => {
  const srv = await P.servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/';
  const nav = await chromium.launch(); const out = {};
  for (const [nomeTela, tela] of LISTA) {
    P.PERFIL.preferencias = {}; P.PERFIL.tema = CLARO ? 'light' : 'dark';
    const ctx = await nav.newContext(CEL ? Object.assign({}, devices['iPhone 13']) : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', P.banco);
    await ctx.addInitScript(P.preparo(), { sessao: P.SESSAO, uid: P.UID, cor: null, claro: CLARO, foto: null, letra: null, agora: Date.now() });
    const pg = await ctx.newPage();
    try { await pg.goto(base + tela, { waitUntil: 'load' }); await pg.waitForTimeout(2500); out[nomeTela] = await pg.evaluate(medir); }
    catch (e) { out[nomeTela] = [{ tipo: 'erro', t: e.message }]; }
    await ctx.close();
    const c = {}; out[nomeTela].forEach(x => c[x.tipo] = (c[x.tipo] || 0) + 1); console.log(nomeTela, JSON.stringify(c));
  }
  fs.writeFileSync(SAIDA, JSON.stringify(out, null, 1)); await nav.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
