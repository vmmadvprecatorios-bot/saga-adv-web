/* Menu lateral ao passar o mouse (25/12/2026, Dr. Victor): o texto e o ícone NÃO mudam de cor, só o fundo leve; o item ativo não muda.
   Todas as cores do SAGA (normal e vidro), claro e escuro, com e sem foto no vidro. Chromium + banco SIMULADO.
   node ferramentas/teste_menu_mouse.js [--so=vidro-azul] [--prints=pasta] [--medir] */
'use strict';
const { chromium } = require('playwright'); const P = require('./prints_aparencia.js'); const path = require('path');
const arg = n => ((process.argv.find(a => a.startsWith('--' + n + '=')) || '').split('=')[1] || ''); const SO = arg('so').split(',').filter(Boolean), PRINTS = arg('prints');
(async () => {
  const srv = await P.servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/', nav = await chromium.launch(); let ruim = 0, n = 0;
  await Promise.all([[true, false], [false, false], [true, true], [false, true]].map(async ([claro, foto]) => {
    const ctx = await nav.newContext({ viewport: { width: 1300, height: 900 } });
    await ctx.route(/^https:\/\/(?!fmoskdxgjulagedzjxxk)/, r => r.abort()); await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', r => P.banco(r));
    await ctx.addInitScript(P.preparo(), { sessao: P.SESSAO, uid: P.UID, cor: foto ? 'vidro-azul' : null, claro, foto: foto ? P.FOTO : null, letra: null, agora: Date.now() });
    const p = await ctx.newPage(); await p.goto(base + 'dashboard_padrao_metalico.html'); await p.waitForSelector('#sidebarSaga .nav-item'); await p.waitForTimeout(2500);
    let cores = await p.evaluate(() => (window.SAGA_CORES || []).map(c => c.id)); if (foto) cores = cores.filter(c => /^vidro/.test(c)); if (SO.length) cores = cores.filter(c => SO.includes(c));
    for (const cor of cores) {
      await p.mouse.move(800, 500);
      await p.evaluate(([cor, claro]) => { document.documentElement.setAttribute('data-cor', cor); document.body.setAttribute('data-theme', claro ? 'light' : 'dark'); if (window.sagaVidro && sagaVidro.aplicar) try { sagaVidro.aplicar(); } catch (e) {} }, [cor, claro]);
      if (!p._sem) { p._sem = 1; await p.addStyleTag({ content: 'html body #sidebarSaga *,html body #sidebarSaga .nav-item.nav-item{transition:none!important}' }); }
      await p.waitForTimeout(30);
      const ler = () => p.evaluate(() => [...document.querySelectorAll('#sidebarSaga .nav-item')].filter(e => e.offsetWidth && !e.hidden).slice(2, 7).map(e => { const s = getComputedStyle(e), i = e.querySelector('svg'), si = i && getComputedStyle(i), t = e.querySelector('span'), st = t && getComputedStyle(t); return { at: /\b(active|ativo)\b/.test(e.className), t: s.color, tt: st && st.color, i: si && si.color + si.stroke + si.opacity, f: s.backgroundColor + s.backgroundImage.slice(0, 120), nome: e.innerText.trim().slice(0, 20) }; }));
      const a = await ler(), it = p.locator('#sidebarSaga .nav-item:visible').nth(4); await it.hover(); await p.waitForTimeout(40);
      const d = await ler(), k = d.findIndex((x, j) => x.f !== a[j].f || x.t !== a[j].t); n++;
      const x = k < 0 ? null : [a[k], d[k]], bom = x && x[0].t === x[1].t && x[0].tt === x[1].tt && x[0].i === x[1].i && x[0].f !== x[1].f;
      if (!bom) { ruim++; if (process.argv.includes('--medir')) console.log((claro ? 'claro ' : 'escuro ') + (foto ? 'foto ' : '') + cor, x ? x[0].t + ' -> ' + x[1].t + ' | ' + x[1].f.slice(0, 60) : 'nada mudou'); else console.log('FALHOU ' + (claro ? 'claro ' : 'escuro ') + (foto ? 'com foto ' : '') + cor + '  ' + JSON.stringify(x)); }
      if (PRINTS) await p.screenshot({ path: path.join(PRINTS, cor + (claro ? '_claro' : '_escuro') + (foto ? '_foto' : '') + '.png'), clip: { x: 0, y: 0, width: 420, height: 460 } });
    }
    await ctx.close();
  }));
  await nav.close(); srv.close(); console.log(ruim ? 'FALHOU: ' + ruim + ' de ' + n : 'TUDO CERTO (' + n + ' combinações)'); process.exit(ruim ? 1 : 0);
})();
