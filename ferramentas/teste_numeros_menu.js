// Bloco 736 (31/12/2026): números do menu e do sino numa chamada só (saga_numeros), com o caminho de reserva.
// node ferramentas/teste_numeros_menu.js  (banco simulado; relógio do navegador adiantado de minuto em minuto)
// Confere: 1 pedido por minuto quando a função responde; os números aparecem no menu, no chat e no sino;
// parte com erro é pedida do jeito de antes, só ela; função ausente (PGRST202) = pedidos de antes e não pede de novo.
process.chdir(require('path').resolve(__dirname, '..'));
const P = require('./prints_aparencia.js'); const { chromium } = require('playwright');
let falhas = 0; const ok = (c, t, x) => { if (!c) falhas++; console.log((c ? 'OK     ' : 'FALHOU ') + t + (c || x === undefined ? '' : ' · ' + JSON.stringify(x).slice(0, 300))); };
const CAB = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Content-Type': 'application/json' };
const NUM = { notificacoes: [{ tipo: 'outro', referencia_tabela: 'saude', qtd: 2 }], dia: { compromissos_hoje: 3, tarefas_hoje: 2, tarefas_atrasadas: 1 }, menu: {}, chat: [{ conversa_id: 'c1', qtd: 4 }], minha_parte: false };
(async () => {
  const srv = await P.servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/';
  const nav = await chromium.launch();
  async function rodada(modo) {
    const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } }); const reqs = [];
    await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', r => {
      const u = new URL(r.request().url()), p = u.pathname.replace('/rest/v1/', '');
      if (r.request().method() !== 'OPTIONS') reqs.push(p);
      if (p === 'rpc/saga_numeros') {
        if (modo === 'ausente') return r.fulfill({ status: 404, headers: CAB, body: JSON.stringify({ code: 'PGRST202', message: 'Could not find the function public.saga_numeros' }) });
        const d = JSON.parse(JSON.stringify(NUM)); if (modo === 'parcial') { delete d.menu; d.erros = { menu: 'erro inventado' }; }
        return r.fulfill({ status: 200, headers: CAB, body: JSON.stringify(d) });
      }
      return P.banco(r);
    });
    await ctx.addInitScript(P.preparo(), { sessao: P.SESSAO, uid: P.UID, cor: null, claro: false, foto: null, letra: null, agora: Date.now() });
    const pg = await ctx.newPage(); const avisos = []; const erros = [];
    pg.on('console', m => { if (/saga_numeros/.test(m.text())) avisos.push(m.text()); }); pg.on('pageerror', e => erros.push(e.message));
    await pg.clock.install();
    await pg.goto(base + 'minhas_tarefas.html'); await pg.clock.runFor(4000); await pg.waitForTimeout(1500);
    reqs.length = 0;
    for (let i = 0; i < 3; i++) { await pg.clock.runFor(60500); await pg.waitForTimeout(700); }
    const cont = n => reqs.filter(x => x === n).length;
    const tela = await pg.evaluate(() => ({ tar: (document.getElementById('navBadgeTarefas') || {}).textContent, chat: (document.getElementById('navBadgeChat') || {}).textContent, ag: (document.getElementById('navBadgeAgenda') || {}).textContent }));
    await ctx.close(); return { reqs, cont, tela, avisos, erros };
  }
  console.log('Função responde:');
  let r = await rodada('ok');
  ok(r.cont('rpc/saga_numeros') === 3, '1 saga_numeros por minuto (3 em 3 min)', r.cont('rpc/saga_numeros'));
  ok(['rpc/resumo_do_dia', 'rpc/chat_nao_lidas', 'rpc/menu_contadores', 'rpc/notificacoes_sino', 'rpc/distribuicao_tenho_parte'].every(n => r.cont(n) === 0), 'nenhum pedido antigo', r.reqs);
  ok(r.tela.tar === '3' && r.tela.chat === '4' && r.tela.ag === '3', 'números no menu (tarefas 3, chat 4, agenda 3)', r.tela);
  ok(!r.erros.length, 'sem erro na tela', r.erros);
  console.log('Uma parte com erro (menu):');
  r = await rodada('parcial');
  ok(r.cont('rpc/menu_contadores') === 3 && r.cont('rpc/resumo_do_dia') === 0, 'só o menu vai pelo pedido antigo', r.reqs);
  ok(r.avisos.some(a => /partes com erro/.test(a)), 'erro à vista no console', r.avisos);
  console.log('Função ainda não aplicada (PGRST202):');
  r = await rodada('ausente');
  ok(r.cont('rpc/saga_numeros') === 1, 'pede uma vez e não insiste', r.cont('rpc/saga_numeros'));
  ok(r.cont('rpc/resumo_do_dia') === 3 && r.cont('rpc/chat_nao_lidas') >= 3, 'pedidos de antes a cada minuto', r.reqs);
  ok(r.avisos.some(a => /usando os pedidos de antes/.test(a)), 'motivo no console', r.avisos);
  await nav.close(); srv.close();
  console.log(falhas ? '\nFALHOU: ' + falhas : '\nTudo certo'); process.exit(falhas ? 1 : 0);
})();
