/* Painel do sino: abrir e fechar com movimento (28/12/2026, Dr. Victor: "quando eu clico fora ou fecho, ela abre uma aba muito
   grande e depois fecha... tem que fechar daquele momento que está ali, e quero um efeitozinho ao abrir e ao fechar").
   Grava quadro a quadro: ao ABRIR a opacidade só sobe; ao FECHAR a altura e a largura nunca passam do tamanho em que estava,
   a opacidade só desce, a rolagem fica e nenhuma cópia do painel aparece. Fecha por clique fora, clique no sino e Esc, também
   depois de abrir um grupo. Escuro, claro, sem "Efeitos de movimento" e iPhone 17 Pro Max. Menu e barra parados.
   node ferramentas/teste_sino_movimento.js [--video]   (Chromium + banco simulado, dados inventados) */
const { chromium, devices } = require('playwright');
const path = require('path');
const { servidor, banco, preparo, SESSAO, UID } = require('./prints_aparencia.js');
const VIDEO = process.argv.includes('--video') ? (process.env.PASTA_VIDEO || path.join(require('os').tmpdir(), 'video_sino')) : null;
const CAB = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Content-Type': 'application/json' };
const av = (i, t, r, txt) => ({ id: 'n' + i, tipo: t, resumo: txt, referencia_tabela: r, referencia_id: 'r' + i, lida: false, criado_em: new Date(Date.now() - i * 60000).toISOString() });
const TIPOS = [['tarefa_atrasada', 'tarefas'], ['outro', 'pagamentos'], ['outro', 'sugestoes'], ['outro', 'relatorios']];
const ITENS = []; for (let i = 1; i <= 32; i++) ITENS.push(av(i, TIPOS[i % 4][0], TIPOS[i % 4][1], 'Aviso inventado número ' + i + ' com um texto de tamanho comum'));
let falhas = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FALHOU ') + m); if (!c) falhas++; };

// grava cada quadro: painel (altura, largura, opacidade, rolagem), cópias e posição do menu e da barra
function gravar() {
  const lista = window.__q = [], meu = window.__rodada = (window.__rodada || 0) + 1; window.__acao = 1e9; const t0 = performance.now();
  // a hora da ação = quando a classe 'open' do painel muda (os quadros antes disso ainda são do estado anterior)
  if (!window.__ouvindo) { window.__ouvindo = 1; new MutationObserver(() => { if (window.__acao === 1e9) window.__acao = performance.now() - window.__t0; }).observe(document.getElementById('notifPop'), { attributes: true, attributeFilter: ['class'] }); }
  window.__t0 = t0;
  const f = () => {
    if (window.__rodada !== meu) return; // gravação anterior que ainda corria
    const p = document.getElementById('notifPop'), cs = getComputedStyle(p), r = p.getBoundingClientRect();
    const sb = document.getElementById('sidebarSaga'), tb = document.getElementById('topbarSaga');
    const rs = sb && sb.getBoundingClientRect(), rt = tb && tb.getBoundingClientRect();
    lista.push({ t: performance.now() - t0, vis: cs.display !== 'none', h: r.height, w: r.width, op: +cs.opacity, st: p.scrollTop,
      copias: document.querySelectorAll('.notification-pop').length - 1,
      menu: rs ? [Math.round(rs.left), Math.round(rs.top), Math.round(rs.width)].join(',') : '', barra: rt ? [Math.round(rt.top), Math.round(rt.height)].join(',') : '' });
    if (performance.now() - t0 < 900) requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
// só os quadros desenhados depois do clique/tecla
const quadros = pg => pg.evaluate(() => window.__q.filter(x => x.t > window.__acao));
const parado = q => q.every(x => x.menu === q[0].menu && x.barra === q[0].barra);

(async () => {
  const srv = await servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/', nav = await chromium.launch();
  async function abrirTela(op) {
    const ctxOp = op.cel ? { ...devices['iPhone 17 Pro Max'] } : { viewport: { width: 1440, height: 900 } };
    if (VIDEO) ctxOp.recordVideo = { dir: VIDEO, size: op.cel ? { width: 440, height: 956 } : { width: 1440, height: 900 } };
    const ctx = await nav.newContext(ctxOp);
    await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', route => {
      const q = route.request(), u = new URL(q.url());
      if (q.method() !== 'OPTIONS' && u.pathname.endsWith('/rpc/notificacoes_sino')) {
        const c = q.postDataJSON() || {}, m = {};
        ITENS.forEach(n => { const k = n.tipo + '|' + n.referencia_tabela; m[k] = m[k] || { tipo: n.tipo, referencia_tabela: n.referencia_tabela, n: 0 }; m[k].n++; });
        return route.fulfill({ status: 200, headers: CAB, body: JSON.stringify({ ate: new Date().toISOString(), grupos: Object.values(m), itens: c.p_itens ? ITENS : [] }) });
      }
      if (q.method() !== 'OPTIONS' && u.pathname.endsWith('/notificacoes')) return route.fulfill({ status: q.method() === 'GET' ? 200 : 204, headers: CAB, body: q.method() === 'GET' ? JSON.stringify(ITENS) : '' });
      return banco(route);
    });
    await ctx.addInitScript(preparo(), { sessao: SESSAO, uid: UID, cor: null, claro: !!op.claro, foto: null, letra: null, agora: Date.now() });
    await ctx.addInitScript(r => { try { localStorage.setItem('saga-movimento', r ? 'reduzido' : 'normal'); } catch (e) {} }, !!op.reduzido);
    const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message));
    await pg.goto(base + 'atualizacoes.html', { waitUntil: 'load' }); await pg.waitForTimeout(2500);
    return { ctx, pg, erros };
  }
  const tocar = (pg, sel, cel) => cel ? pg.tap(sel) : pg.click(sel);

  async function abrir(pg, op, nome) {
    await pg.evaluate(gravar); await tocar(pg, '#notifBtn', op.cel); await pg.waitForSelector('#notifPop .notif-grupo'); await pg.waitForTimeout(750);
    const q = (await quadros(pg)).filter(x => x.vis);
    ok(q.length > 0, nome + ': o painel abriu');
    if (op.reduzido) { ok(q[0].op >= 0.99, nome + ': sem movimento, aparece na hora (opacidade ' + q[0].op + ')'); }
    else {
      ok(q[0].op < 0.15, nome + ': o 1º quadro já nasce quase transparente (' + q[0].op.toFixed(2) + '), sem o painel seco antes do efeito');
      ok(q.every((x, i) => i === 0 || x.op >= q[i - 1].op - 0.001), nome + ': ao abrir a opacidade só sobe');
      ok(q.filter(x => x.op > 0.05 && x.op < 0.95).length >= 3, nome + ': o efeito de abrir dura vários quadros');
    }
    ok(q[q.length - 1].op >= 0.99, nome + ': termina inteiro à vista');
    ok(q.every(x => x.copias === 0), nome + ': nenhuma cópia do painel ao abrir');
  }
  async function fechar(pg, op, nome, como) {
    const antes = await pg.evaluate(() => { const p = document.getElementById('notifPop'), r = p.getBoundingClientRect(); return { h: r.height, w: r.width, st: p.scrollTop }; });
    await pg.evaluate(gravar);
    if (como === 'fora') { if (op.cel) await pg.touchscreen.tap(220, 640); else await pg.mouse.click(760, 640); }
    else if (como === 'sino') await tocar(pg, '#notifBtn', op.cel);
    else await pg.keyboard.press('Escape');
    await pg.waitForTimeout(750);
    const q = await quadros(pg), vis = q.filter(x => x.vis), fim = q[q.length - 1];
    ok(!fim.vis, nome + ' (' + como + '): o painel fechou');
    ok(q.every(x => x.copias === 0), nome + ' (' + como + '): nenhuma cópia do painel (a cópia crescia sem o limite de altura)');
    ok(vis.every(x => x.h <= antes.h + 1 && x.w <= antes.w + 1), nome + ' (' + como + '): a altura e a largura nunca passam do tamanho em que estava (' + Math.round(antes.h) + ' px; maior quadro ' + Math.round(Math.max(0, ...vis.map(x => x.h))) + ')');
    ok(vis.every((x, i) => i === 0 || x.op <= vis[i - 1].op + 0.001), nome + ' (' + como + '): ao fechar a opacidade só desce');
    if (op.reduzido) ok(vis.length === 0, nome + ' (' + como + '): sem movimento, some na hora' + (vis.length ? ' ' + JSON.stringify(q.slice(0, 3)) : ''));
    else {
      ok(vis.length >= 3, nome + ' (' + como + '): o efeito de fechar dura vários quadros (' + vis.length + ')');
      ok(vis.length > 0 && vis[0].op > 0.6 && Math.abs(vis[0].h - antes.h) < 12, nome + ' (' + como + '): começa do jeito que estava (opacidade ' + (vis[0] ? vis[0].op.toFixed(2) : '-') + ', ' + (vis[0] ? Math.round(vis[0].h) : 0) + ' px)');
      ok(vis.every(x => Math.abs(x.st - antes.st) <= 1), nome + ' (' + como + '): a rolagem de dentro fica onde estava (' + antes.st + ')');
    }
    ok(parado(q), nome + ' (' + como + '): menu e barra de cima parados em todos os quadros');
  }

  const CASOS = [{ nome: 'Computador escuro' }, { nome: 'Computador claro', claro: true }, { nome: 'Sem efeitos de movimento', reduzido: true }, { nome: 'iPhone 17 Pro Max', cel: true }];
  for (const op of CASOS) {
    console.log(op.nome);
    const { ctx, pg, erros } = await abrirTela(op);
    for (const como of ['fora', 'sino', 'esc']) {
      if (op.cel && como === 'esc') continue;
      await abrir(pg, op, op.nome); await fechar(pg, op, op.nome, como);
    }
    // depois de abrir um grupo (listinha) e rolar o painel
    await abrir(pg, op, op.nome + ', com grupo');
    await pg.locator('#notifPop .notif-grupo').first().click(); await pg.waitForTimeout(500);
    await pg.locator('#notifPop .notif-grupo').nth(1).click().catch(() => {}); await pg.waitForTimeout(500);
    await pg.evaluate(() => { const p = document.getElementById('notifPop'); p.scrollTop = Math.min(120, p.scrollHeight - p.clientHeight); });
    await pg.waitForTimeout(120);
    await fechar(pg, op, op.nome + ', com grupo aberto e rolado', 'fora');
    // abrir de novo no meio do fechar: parte de onde está e termina aberto
    if (!op.reduzido) {
      await abrir(pg, op, op.nome + ', reabrir');
      await pg.evaluate(gravar); await tocar(pg, '#notifBtn', op.cel); await pg.waitForTimeout(80); await tocar(pg, '#notifBtn', op.cel); await pg.waitForTimeout(600);
      const q = (await quadros(pg)).filter(x => x.vis);
      ok(q.length && q[q.length - 1].op >= 0.99 && q.every(x => x.copias === 0), op.nome + ': fechar e abrir de novo no meio termina aberto, sem cópia');
      const salto = q.some((x, i) => i > 0 && Math.abs(x.op - q[i - 1].op) > 0.45);
      ok(!salto, op.nome + ': a troca no meio não pula (sem salto de opacidade)');
      await pg.mouse.click(5, 880).catch(() => {}); await pg.waitForTimeout(500);
    }
    ok(erros.length === 0, op.nome + ': sem erro na tela' + (erros.length ? ' (' + erros[0] + ')' : ''));
    await ctx.close();
  }
  await nav.close(); srv.close();
  console.log(falhas ? '\n' + falhas + ' FALHA(S)' : '\nTudo certo.'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
