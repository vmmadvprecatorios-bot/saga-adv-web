/* Sino (bloco 702, velocidade): o número conta TODOS os tipos de aviso, um tipo com muitos avisos não esconde os outros,
   "OK" marca o grupo inteiro e, sem a função no banco, a tela volta ao jeito antigo.
   node ferramentas/teste_sino.js   (Chromium + banco simulado, dados inventados) */
const { chromium } = require('playwright');
const { servidor, banco, preparo, SESSAO, UID, PERFIL } = require('./prints_aparencia.js');
const CAB = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Content-Type': 'application/json' };
const GRUPOS = [{ tipo: 'tarefa_atrasada', referencia_tabela: 'tarefas', n: 1199 }, { tipo: 'outro', referencia_tabela: 'pagamentos', n: 2 }, { tipo: 'outro', referencia_tabela: 'sugestoes', n: 1 }];
const av = (i, t, r) => ({ id: 'n' + i, tipo: t, resumo: 'Aviso de teste <b>' + i + '</b>', referencia_tabela: r, referencia_id: 'r' + i, lida: false, criado_em: new Date(Date.now() - i * 60000).toISOString() });
const ITENS = [...Array(25)].map((_, i) => av(i, 'tarefa_atrasada', 'tarefas')).concat([av(90, 'outro', 'pagamentos'), av(91, 'outro', 'pagamentos'), av(92, 'outro', 'sugestoes')]);
let falhas = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FALHOU ') + m); if (!c) falhas++; };
(async () => {
  const srv = await servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/', nav = await chromium.launch();
  for (const novo of [true, false]) {
    console.log(novo ? 'Com o bloco 702' : 'Sem o bloco 702 (jeito antigo)');
    const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } }), pedidos = [];
    await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', route => {
      const q = route.request(), u = new URL(q.url());
      if (q.method() !== 'OPTIONS') {
        if (u.pathname.endsWith('/rpc/notificacoes_sino')) {
          const c = q.postDataJSON() || {}; pedidos.push('sino' + c.p_itens);
          return novo ? route.fulfill({ status: 200, headers: CAB, body: JSON.stringify({ ate: new Date().toISOString(), grupos: GRUPOS, itens: c.p_itens ? ITENS : [] }) })
            : route.fulfill({ status: 404, headers: CAB, body: JSON.stringify({ code: 'PGRST202', message: 'Could not find the function' }) });
        }
        if (u.pathname.endsWith('/notificacoes')) {
          pedidos.push(q.method() + ' ' + decodeURIComponent(u.search));
          return route.fulfill({ status: 200, headers: CAB, body: JSON.stringify(q.method() === 'GET' ? ITENS : []) });
        }
      }
      return banco(route);
    });
    await ctx.addInitScript(preparo(), { sessao: SESSAO, uid: UID, cor: null, claro: false, foto: null, letra: null, agora: Date.now() });
    const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message));
    await pg.goto(base + 'atualizacoes.html', { waitUntil: 'load' }); await pg.waitForTimeout(2500);
    ok(await pg.textContent('#notifCount') === '3', 'o número do sino mostra os 3 tipos');
    await pg.click('#notifBtn, .notification-wrap button'); await pg.waitForTimeout(700);
    const l = await pg.$$eval('#notifPop .notif-grupo', e => e.map(x => x.innerText));
    ok(l.length === 3, 'a lista mostra os 3 tipos'); ok(!(await pg.$('#notifPop .notification-text b, #notifPop .notif-sub-txt b')), 'texto do aviso aparece como texto');
    if (novo) {
      ok(l.some(x => x.includes('1199')), 'mostra a quantidade de verdade (1199)');
      pedidos.length = 0; const i = l.findIndex(x => x.includes('1199')); await pg.click('#notifPop [data-ok="' + i + '"]'); await pg.waitForTimeout(500);
      const p = pedidos.find(x => x.startsWith('PATCH')) || '';
      ok(/tipo=eq\.tarefa_atrasada/.test(p) && /referencia_tabela=eq\.tarefas/.test(p) && /criado_em=lte\./.test(p) && /lida=eq\.false/.test(p) && /usuario_id=eq\./.test(p), 'OK marca o grupo inteiro, só o da pessoa e só o que já existia');
      pedidos.length = 0; await pg.click('#notifPop [data-ok="' + l.findIndex(x => !x.includes('1199')) + '"]'); await pg.waitForTimeout(500);
      ok(/id=in\./.test(pedidos.find(x => x.startsWith('PATCH')) || ''), 'grupo pequeno continua marcado pelos próprios avisos');
    }
    ok(!erros.length, 'sem erro na tela ' + erros.join(' | ')); await ctx.close();
  }
  await nav.close(); srv.close(); console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
})();
