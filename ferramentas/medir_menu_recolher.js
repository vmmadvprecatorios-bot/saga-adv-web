/* MENU LATERAL: recolher e abrir medido quadro a quadro (25/12/2026, Dr. Victor: "quero o efeito mais liso e fluido").
   Chromium + banco SIMULADO. Mede: quadros por segundo, quadros longos, cálculo de layout durante o efeito,
   ícones que pulam, nomes que somem de uma vez, conteúdo da tela que salta e tremida no fim.
   node ferramentas/medir_menu_recolher.js [--cpu=4] [--so=dashboard|planilha|ficha] [--json] */
'use strict';
const { chromium } = require('playwright'); const P = require('./prints_aparencia.js');
const arg = n => ((process.argv.find(a => a.startsWith('--' + n + '=')) || '').split('=')[1] || '');
const CPU = +arg('cpu') || 4, SO = arg('so').split(',').filter(Boolean), VEZES = +arg('vezes') || 3; const fs = require('fs'), os = require('os'), path = require('path');
const CASOS = [
  { id: 'painel escuro', tela: 'dashboard_padrao_metalico.html' },
  { id: 'painel claro letra Maior', tela: 'dashboard_padrao_metalico.html', claro: true, letra: '1.2' },
  { id: 'vidro claro com foto', tela: 'dashboard_padrao_metalico.html', cor: 'vidro-azul', foto: true, claro: true },
  { id: 'planilha 1.500 linhas', tela: 'dashboard_padrao_metalico.html', planilha: 1500 },
  { id: 'ficha', tela: 'ficha_cliente_padrao_metalico_FINAL.html?pessoa_id=x' }
].filter(c => !SO.length || SO.some(s => c.id.includes(s)));
async function medir(p, acao) {
  return p.evaluate(async (acao) => {
    const sb = document.getElementById('sidebarSaga'), ham = document.getElementById('hamburger');
    let cont = sb.nextElementSibling; while (cont && /^(SCRIPT|STYLE)$/.test(cont.tagName)) cont = cont.nextElementSibling;
    const itens = [...sb.querySelectorAll('.nav-item')].filter(e => e.offsetWidth).slice(1, 6);
    const ler = () => {
      const r = sb.getBoundingClientRect(), c = cont.getBoundingClientRect();
      const ic = itens.map(e => { const s = e.querySelector('svg').getBoundingClientRect(); return Math.round(s.left * 10) / 10; });
      const rot = itens.map(e => { const t = e.querySelector('.nav-rot'); if (t) { const s = getComputedStyle(t); return +s.opacity * (s.visibility === 'hidden' ? 0 : 1); } const s = getComputedStyle(e); return parseFloat(s.fontSize) > 0 && !/rgba\(\d+, \d+, \d+, 0\)|transparent/.test(s.color) ? 1 : 0; });
      const sec = sb.querySelector('.nav-section[data-grupo]'); const sh = sec ? sec.getBoundingClientRect().height : 0;
      return { t: performance.now(), w: r.width, vis: r.right, cl: c.left, cw: c.width, ct: getComputedStyle(cont).transform, ic, rot, sh };
    };
    const q = []; let fim = false;
    const ini = ler(); q.push(ini);
    const passo = () => { q.push(ler()); if (!fim) requestAnimationFrame(passo); };
    requestAnimationFrame(passo);
    if (acao === 'botao') ham.click();
    else if (acao === 'mouse-abrir') sb.dispatchEvent(new MouseEvent('mouseenter'));
    else if (acao === 'mouse-fechar') sb.dispatchEvent(new MouseEvent('mouseleave', { clientX: 900, clientY: 400 }));
    await new Promise(r => setTimeout(r, 900)); fim = true; await new Promise(r => setTimeout(r, 40));
    return q;
  }, acao);
}
function resumo(q) {
  const dt = []; for (let i = 2; i < q.length; i++) dt.push(q[i].t - q[i - 1].t);
  // quadros do efeito: do 1º que muda até o último que muda
  const muda = (a, b) => Math.abs(a.vis - b.vis) > .3 || Math.abs(a.cl - b.cl) > .3 || a.ct !== b.ct || a.rot.some((v, k) => Math.abs(v - b.rot[k]) > .02) || Math.abs(a.sh - b.sh) > .3;
  let i0 = -1, i1 = -1; for (let i = 1; i < q.length; i++) if (muda(q[i - 1], q[i])) { if (i0 < 0) i0 = i; i1 = i; }
  if (i0 < 0) return { nada: true };
  const ef = q.slice(Math.max(0, i0 - 1), i1 + 1), d = []; for (let i = 1; i < ef.length; i++) d.push(ef[i].t - ef[i - 1].t);
  const dur = ef[ef.length - 1].t - ef[0].t;
  const longos = d.filter(x => x > 25).length;
  let icPula = 0; for (let i = 1; i < ef.length; i++) ef[i].ic.forEach((x, k) => { if (Math.abs(x - ef[i - 1].ic[k]) > .6) icPula++; });
  let rotSeco = 0; for (let i = 1; i < ef.length; i++) ef[i].rot.forEach((x, k) => { const a = ef[i - 1].rot[k]; if ((a > .95 && x < .05) || (a < .05 && x > .95)) rotSeco++; });
  let secSeco = 0; for (let i = 1; i < ef.length; i++) if (Math.abs(ef[i].sh - ef[i - 1].sh) > 8) secSeco++;
  // salto do conteúdo (o getBoundingClientRect já inclui o transform) e conteúdo descolado da borda do menu
  let salto = 0, ida = 0, volta = 0, descolado = 0; for (let i = 1; i < ef.length; i++) { const v = ef[i].cl - ef[i - 1].cl; if (Math.abs(v) > 60) salto++; if (v > .3) ida++; if (v < -.3) volta++; }
  for (const x of ef) if (x.cl > x.vis + 1.5 && x.cl - x.vis > 2) descolado++;
  const tremida = ida && volta ? 1 : 0;
  // largura do menu volta para trás?
  let wi = 0, wv = 0; for (let i = 1; i < ef.length; i++) { const v = ef[i].vis - ef[i - 1].vis; if (v > .3) wi++; if (v < -.3) wv++; }
  return { ms: Math.round(dur), quadros: ef.length - 1, fps: Math.round((ef.length - 1) / (dur / 1000)), pior: Math.round(Math.max(...d)), longos, icPula, rotSeco, secSeco, salto, descolado, tremida: tremida || (wi && wv ? 1 : 0) };
}

// trabalho do processo da tela (sem o medidor de quadros): cálculo de layout, estilo e pintura durante o efeito
async function rastrear(nav, p, acao) {
  const arq = path.join(os.tmpdir(), 'saga-menu-trace-' + process.pid + '.json');
  await nav.startTracing(p, { path: arq, categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'] });
  await p.evaluate((acao) => { const sb = document.getElementById('sidebarSaga'); if (acao === 'botao') document.getElementById('hamburger').click(); else if (acao === 'mouse-abrir') sb.dispatchEvent(new MouseEvent('mouseenter')); else sb.dispatchEvent(new MouseEvent('mouseleave', { clientX: 900, clientY: 400 })); }, acao);
  await p.waitForTimeout(1200); await nav.stopTracing();
  const ev = JSON.parse(fs.readFileSync(arq, 'utf8')).traceEvents; fs.unlinkSync(arq);
  const main = new Set(ev.filter(e => e.ph === 'M' && e.name === 'thread_name' && e.args && e.args.name === 'CrRendererMain').map(e => e.pid + ':' + e.tid));
  let render = 0, grandes = 0, maior = 0;
  for (const e of ev) { if (e.ph !== 'X' || !e.dur || !main.has(e.pid + ':' + e.tid)) continue; const ms = e.dur / 1000;
    if (['Layout', 'UpdateLayoutTree', 'Paint', 'PrePaint', 'Layerize'].includes(e.name)) { render += ms; if (e.name === 'Layout' && ms > 16) grandes++; }
    if (e.name === 'RunTask' && ms > maior) maior = ms; }
  return { renderMs: Math.round(render), layoutsGrandes: grandes, maiorTarefaMs: Math.round(maior) };
}
const med = a => { const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
(async () => {
  const srv = await P.servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/', nav = await chromium.launch(); const saida = [];
  for (const c of CASOS) {
    const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.route(/^https:\/\/(?!fmoskdxgjulagedzjxxk)/, r => r.abort()); await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', r => P.banco(r));
    await ctx.addInitScript(P.preparo(), { sessao: P.SESSAO, uid: P.UID, cor: c.cor || null, claro: !!c.claro, foto: c.foto ? P.FOTO : null, letra: c.letra || null, agora: Date.now() });
    await ctx.addInitScript(() => { try { localStorage.removeItem('saga-movimento'); } catch (e) {} });
    const p = await ctx.newPage(); await p.goto(base + c.tela); await p.waitForSelector('#sidebarSaga .nav-item'); await p.waitForTimeout(2500);
    if (c.planilha) await p.evaluate(n => { const cont = document.getElementById('sidebarSaga').nextElementSibling; let h = '<table class="sp-tabela" style="width:100%;border-collapse:collapse;font-size:12px">'; for (let i = 0; i < n; i++) { h += '<tr>'; for (let j = 0; j < 12; j++) h += '<td style="padding:4px 6px;border-bottom:1px solid var(--border)">Cliente ' + i + ' texto da coluna ' + j + ' um pouco longo</td>'; h += '</tr>'; } cont.insertAdjacentHTML('beforeend', h + '</table>'); }, c.planilha);
    const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU }); await cdp.send('Performance.enable');
    const linha = { caso: c.id };
    for (const acao of ['botao', 'mouse-abrir', 'mouse-fechar', 'botao']) {
      const m0 = await cdp.send('Performance.getMetrics');
      const q = await medir(p, acao);
      const m1 = await cdp.send('Performance.getMetrics'); const mt = (m, k) => (m.metrics.find(x => x.name === k) || {}).value || 0;
      const r = resumo(q); if (process.argv.includes('--quadros')) console.log(acao, q.map(x => Math.round(x.t) + ':' + Math.round(x.vis) + '/' + Math.round(x.cl) + '/' + x.rot[0].toFixed(2)).join(' '));
      r.layoutMs = Math.round((mt(m1, 'LayoutDuration') - mt(m0, 'LayoutDuration')) * 1000);
      const nome = acao === 'botao' ? (linha.recolher ? 'abrir' : 'recolher') : acao; linha[nome] = r;
      await p.waitForTimeout(300);
    }
    // 2ª passada, sem o medidor: rastro do navegador, VEZES vezes cada (mediana)
    const tr = { recolher: [], abrir: [], 'mouse-abrir': [], 'mouse-fechar': [] };
    for (let v = 0; v < VEZES; v++) for (const [acao, nome] of [['botao', 'recolher'], ['mouse-abrir', 'mouse-abrir'], ['mouse-fechar', 'mouse-fechar'], ['botao', 'abrir']]) { tr[nome].push(await rastrear(nav, p, acao)); await p.waitForTimeout(200); }
    for (const k in tr) { const l = tr[k]; Object.assign(linha[k], { renderMs: med(l.map(x => x.renderMs)), layoutsGrandes: med(l.map(x => x.layoutsGrandes)), maiorTarefaMs: med(l.map(x => x.maiorTarefaMs)) }); }
    saida.push(linha); await ctx.close();
  }
  await nav.close(); srv.close();
  if (process.argv.includes('--json')) console.log(JSON.stringify(saida));
  else for (const l of saida) { console.log('== ' + l.caso + ' (CPU ' + CPU + 'x)'); for (const k of ['recolher', 'abrir', 'mouse-abrir', 'mouse-fechar']) console.log('  ' + k.padEnd(13), JSON.stringify(l[k])); }
})();
