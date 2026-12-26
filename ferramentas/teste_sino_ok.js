/* Sino, OK em cada aviso (26/12/2026, Dr. Victor: "quando eu der o OK, ela risca e escorrega para o lado, individualmente
   ou em todas da mesma categoria"): risca na hora, sai quando o banco confirma, desfaz com o erro à vista, "OK em todos"
   numa gravação só, número do sino desce, outra aba fica sabendo, sem movimento sai na hora e no celular deslizar dá o OK.
   node ferramentas/teste_sino_ok.js [--prints]   (Chromium + banco simulado, dados inventados) */
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const { servidor, banco, preparo, SESSAO, UID } = require('./prints_aparencia.js');
const PRINTS = process.argv.includes('--prints'), PASTA = process.env.PASTA_PRINTS || path.join(require('os').tmpdir(), 'prints_sino_ok');
const CAB = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Content-Type': 'application/json' };
const av = (i, t, r, txt) => ({ id: 'n' + i, tipo: t, resumo: txt, referencia_tabela: r, referencia_id: 'r' + i, lida: false, criado_em: new Date(Date.now() - i * 60000).toISOString() });
const ITENS = [av(1, 'tarefa_atrasada', 'tarefas', 'Prazo da tarefa "Conferir documentos" venceu'), av(2, 'tarefa_atrasada', 'tarefas', 'Prazo da tarefa "Ligar para o cliente" venceu'),
  av(3, 'tarefa_atrasada', 'tarefas', 'Prazo da tarefa "Protocolar petição" venceu'), av(4, 'tarefa_atrasada', 'tarefas', 'Prazo da tarefa "Pedir certidão" venceu'),
  av(90, 'outro', 'pagamentos', 'Parcela 2 de 5 venceu ontem'), av(91, 'outro', 'pagamentos', 'Parcela 3 de 5 vence hoje'), av(92, 'outro', 'sugestoes', 'Nova sugestão: aba de relatórios <b>x</b>')];
let falhas = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FALHOU ') + m); if (!c) falhas++; };
const LT = () => { const g = [...document.querySelectorAll('#notifPop .notif-grupo')].find(x => /Tarefas/.test(x.textContent)), s = g && g.nextElementSibling; return s && s.classList.contains('notif-sub') ? s.querySelectorAll('.notif-sub-linha').length : 0; };
const espera = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  if (PRINTS) fs.mkdirSync(PASTA, { recursive: true });
  const srv = await servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/', nav = await chromium.launch();
  async function abrir(op) {
    const st = { lidas: new Set(), falhar: false, pedidos: [], sinos: 0 };
    const ctx = await nav.newContext(op.cel ? { viewport: { width: 440, height: 894 }, isMobile: true, hasTouch: true, deviceScaleFactor: PRINTS ? 2 : 1, userAgent: devices['iPhone 17 Pro Max'].userAgent } : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: PRINTS ? 2 : 1 });
    await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', route => {
      const q = route.request(), u = new URL(q.url());
      if (q.method() !== 'OPTIONS') {
        if (u.pathname.endsWith('/rpc/notificacoes_sino')) {
          st.sinos++; const c = q.postDataJSON() || {}, vivos = ITENS.filter(n => !st.lidas.has(n.id)), m = {};
          vivos.forEach(n => { const k = n.tipo + '|' + n.referencia_tabela; m[k] = m[k] || { tipo: n.tipo, referencia_tabela: n.referencia_tabela, n: 0 }; m[k].n++; });
          return route.fulfill({ status: 200, headers: CAB, body: JSON.stringify({ ate: new Date().toISOString(), grupos: Object.values(m), itens: c.p_itens ? vivos : [] }) });
        }
        if (u.pathname.endsWith('/notificacoes')) {
          const s = decodeURIComponent(u.search); st.pedidos.push(q.method() + ' ' + s);
          if (q.method() === 'PATCH') {
            if (st.falhar) return route.fulfill({ status: 403, headers: CAB, body: JSON.stringify({ code: '42501', message: 'new row violates row-level security policy' }) });
            const mi = s.match(/id=in\.\(([^)]*)\)/);
            if (mi) mi[1].split(',').forEach(x => st.lidas.add(x.replace(/"/g, '')));
            else ITENS.forEach(n => { const t = s.match(/tipo=eq\.([^&]+)/), r = s.match(/referencia_tabela=eq\.([^&]+)/); if ((!t || t[1] === n.tipo) && (!r || r[1] === n.referencia_tabela)) st.lidas.add(n.id); });
            return route.fulfill({ status: 204, headers: CAB, body: '' });
          }
          return route.fulfill({ status: 200, headers: CAB, body: JSON.stringify(ITENS.filter(n => !st.lidas.has(n.id))) });
        }
      }
      return banco(route);
    });
    await ctx.addInitScript(preparo(), { sessao: SESSAO, uid: UID, cor: null, claro: !!op.claro, foto: null, letra: null, agora: Date.now() });
    // o preparo do simulado desliga o movimento; aqui ele fica ligado (menos no caso sem movimento)
    await ctx.addInitScript(r => { try { localStorage.setItem('saga-movimento', r ? 'reduzido' : 'normal'); } catch (e) {} }, !!op.reduzido);
    const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message));
    await pg.goto(base + 'atualizacoes.html', { waitUntil: 'load' }); await pg.waitForTimeout(2500);
    return { ctx, pg, st, erros };
  }
  const abrirSino = async pg => { await pg.click('#notifBtn'); await pg.waitForSelector('#notifPop .notif-grupo'); await pg.waitForTimeout(400); };
  const abrirGrupo = async (pg, nome) => { await pg.locator('#notifPop .notif-grupo', { hasText: nome }).first().click(); await pg.waitForTimeout(450); };
  const foto = async (pg, nome) => { if (PRINTS) await pg.locator('#notifPop').screenshot({ path: path.join(PASTA, nome + '.png') }); };

  for (const claro of [false, true]) {
    console.log('Computador, ' + (claro ? 'claro' : 'escuro'));
    const { ctx, pg, st, erros } = await abrir({ claro });
    const pg2 = await ctx.newPage(); await pg2.goto(base + 'atualizacoes.html', { waitUntil: 'load' }); await pg2.waitForTimeout(2500);
    ok(await pg.textContent('#notifCount') === '3', 'o sino mostra os 3 grupos');
    await abrirSino(pg); await abrirGrupo(pg, 'Tarefas'); await foto(pg, (claro ? 'claro' : 'escuro') + '_1_aberto');
    const okUm = pg.locator('#notifPop [data-ok-um]').first();
    ok(await okUm.count() === 1 && /marcar como lido/i.test(await okUm.getAttribute('aria-label') || ''), 'cada aviso tem o OK com nome para o leitor de tela');
    const s0 = st.sinos; await okUm.click(); await pg.waitForTimeout(120);
    ok(await pg.$('#notifPop .notif-sub-linha.notif-riscado') !== null, 'clicou: o aviso fica riscado na hora');
    await foto(pg, (claro ? 'claro' : 'escuro') + '_2_riscado');
    await pg.waitForTimeout(260);
    const meio = await pg.$eval('#notifPop .notif-sub-linha.notif-riscado', e => e.style.transform).catch(() => '');
    ok(/translateX/.test(meio), 'depois do banco: escorrega para o lado (' + meio + ')');
    await foto(pg, (claro ? 'claro' : 'escuro') + '_3_escorregando');
    await pg.waitForTimeout(700);
    ok(await pg.evaluate(LT) === 3, 'o aviso saiu da lista (sobraram 3)');
    ok(st.pedidos.some(x => /^PATCH .*id=in\.\("?n1"?\)/.test(x)), 'gravou só aquele aviso (id=in.(n1))');
    ok(/^\s*3\s*$/.test(await pg.locator('#notifPop .notif-grupo', { hasText: 'Tarefas' }).locator('.notif-grupo-qtd').innerText()), 'o número do grupo desceu para 3');
    await pg2.waitForTimeout(600);
    ok(st.sinos > s0, 'a outra aba aberta ficou sabendo e conferiu o sino de novo');
    // erro do banco
    st.falhar = true; await pg.locator('#notifPop [data-ok-um]').first().click(); await pg.waitForTimeout(900);
    ok(await pg.evaluate(LT) === 3 && !(await pg.$('#notifPop .notif-riscado')), 'banco recusou: o risco é desfeito e nada some');
    const er = await pg.textContent('#notifPop .notif-erro').catch(() => '');
    ok(/42501/.test(er), 'o motivo aparece no alto do sino: ' + er);
    await foto(pg, (claro ? 'claro' : 'escuro') + '_4_erro');
    st.falhar = false;
    // OK em todos do grupo
    const antes = st.pedidos.length; await pg.locator('#notifPop .notif-grupo', { hasText: 'Tarefas' }).locator('[data-ok]').click(); await pg.waitForTimeout(250);
    const risc = await pg.$$eval('#notifPop .notif-riscado', e => e.length);
    ok(risc >= 2, 'OK em todos: risca o grupo e os avisos em cascata (' + risc + ' riscados)');
    await foto(pg, (claro ? 'claro' : 'escuro') + '_5_todos');
    await pg.waitForTimeout(1300);
    ok(st.pedidos.slice(antes).filter(x => x.startsWith('PATCH')).length === 1, 'OK em todos grava uma vez só');
    ok(!(await pg.locator('#notifPop .notif-grupo', { hasText: 'Tarefas' }).count()), 'o grupo Tarefas saiu do sino');
    ok(await pg.textContent('#notifCount') === '2', 'o número do sino desceu para 2');
    ok(!(await pg.$('#notifPop .notif-erro')), 'o aviso de erro antigo sumiu depois que deu certo');
    // grupo de um aviso: o OK do grupo é o do aviso
    await pg.locator('#notifPop .notif-grupo', { hasText: 'Sugest' }).locator('[data-ok]').click(); await pg.waitForTimeout(1200);
    ok(await pg.textContent('#notifCount') === '1', 'grupo de um aviso sai com o OK; sino em 1');
    ok(!(await pg.$('#notifPop b')), 'texto do aviso aparece como texto');
    // Dispensar todas
    await pg.click('#btnMarcarTodasLidas'); await pg.waitForTimeout(1500);
    ok(!(await pg.$('#notifPop .notif-grupo')) && /Nenhuma notificação/.test(await pg.textContent('#notifPop')), 'Dispensar todas: tudo sai e aparece "Nenhuma notificação nova"');
    ok(!(await pg.isVisible('#notifCount')), 'o número do sino some');
    await foto(pg, (claro ? 'claro' : 'escuro') + '_6_vazio');
    ok(!erros.length, 'sem erro na tela ' + erros.join(' | ')); await ctx.close();
  }
  { console.log('Sem "Efeitos de movimento"');
    const { ctx, pg, erros } = await abrir({ reduzido: true });
    await abrirSino(pg); await abrirGrupo(pg, 'Tarefas');
    await pg.locator('#notifPop [data-ok-um]').first().click(); await pg.waitForTimeout(150);
    ok(await pg.evaluate(LT) === 3, 'sai na hora, sem movimento');
    ok(!erros.length, 'sem erro na tela ' + erros.join(' | ')); await ctx.close(); }
  { console.log('iPhone 17 Pro Max (aplicativo)');
    const { ctx, pg, st, erros } = await abrir({ cel: true });
    await pg.tap('#notifBtn'); await pg.waitForSelector('#notifPop .notif-grupo'); await pg.waitForTimeout(400);
    await pg.locator('#notifPop .notif-grupo', { hasText: 'Tarefas' }).first().tap(); await pg.waitForTimeout(500);
    const t = await pg.$eval('#notifPop [data-ok-um]', b => { const r = b.getBoundingClientRect(); return [r.width, r.height]; });
    ok(t[0] >= 40 && t[1] >= 40, 'botão OK com toque de 40 px (' + t.join(' x ') + ')');
    if (PRINTS) await pg.screenshot({ path: path.join(PASTA, 'iphone_1_aberto.png') });
    const caixa = await pg.$eval('#notifPop .notif-sub-linha', e => { const r = e.getBoundingClientRect(); return { x: r.left + 20, y: r.top + r.height / 2, w: r.width }; });
    const cdp = await ctx.newCDPSession(pg), tp = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: caixa.y }] });
    await tp('touchStart', caixa.x); for (let k = 1; k <= 12; k++) { await tp('touchMove', caixa.x + k * caixa.w * 0.05); await espera(16); }
    if (PRINTS) await pg.screenshot({ path: path.join(PASTA, 'iphone_2_deslizando.png') });
    await tp('touchEnd'); await pg.waitForTimeout(1200);
    ok(await pg.evaluate(LT) === 3, 'deslizar o dedo para o lado dá o OK (aviso saiu)');
    ok(st.pedidos.some(x => x.startsWith('PATCH')), 'e grava no banco');
    // deslize curto volta ao lugar
    const c2 = await pg.$eval('#notifPop .notif-sub-linha', e => { const r = e.getBoundingClientRect(); return { x: r.left + 20, y: r.top + r.height / 2, w: r.width }; });
    caixa.y = c2.y; await tp('touchStart', c2.x); for (let k = 1; k <= 4; k++) { await tp('touchMove', c2.x + k * 12); await espera(16); } await tp('touchEnd'); await pg.waitForTimeout(500);
    ok(await pg.evaluate(LT) === 3, 'deslize curto não marca nada e o aviso volta ao lugar');
    ok(await pg.$eval('#notifPop', p => p.scrollWidth <= p.clientWidth + 1), 'o sino não rola para o lado');
    if (PRINTS) await pg.screenshot({ path: path.join(PASTA, 'iphone_3_depois.png') });
    ok(!erros.length, 'sem erro na tela ' + erros.join(' | ')); await ctx.close(); }
  await nav.close(); srv.close(); console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
})();
