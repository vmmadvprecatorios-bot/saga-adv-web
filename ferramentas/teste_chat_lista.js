/* Teste da LISTA DAS CONVERSAS RETRÁTIL E AJUSTÁVEL do Chat (25/12/2026, saga_chat_lista.js) no Chromium com o
   Supabase SIMULADO e dados INVENTADOS.  node ferramentas/teste_chat_lista.js [--prints pasta]
   Confere: botão recolhe e abre (anima em quadros, ~320 ms, e termina limpo); recolhida mostra só as fotos e o número
   de não lidas; divisória muda a largura (220 a 520 px), duplo clique e Enter voltam ao padrão, teclado; F5 lembra
   (largura e recolhida já no 1º desenho); menu lateral e barra de cima parados em todos os quadros; "Efeitos de
   movimento" desligado troca na hora; claro, escuro e Vidro com foto; iPhone sem mudança. */
'use strict';
const fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const ARGS = process.argv.slice(2);
const PRINTS = ARGS.includes('--prints') ? ARGS[ARGS.indexOf('--prints') + 1] : null;
const P = require('./prints_aparencia.js');
const COLEGAS = [1,2,3,4,5,6].map(i => ({ id: 'p' + (i + 1), auth_user_id: null, nome_completo: ['Ana Teste', 'Bruno <b>Inventado</b>', 'Carla Simulada', 'Davi Exemplo', 'Elisa Modelo', 'Fábio Fictício'][i - 1], ativo: true, cargo: 'Teste' }));
const CONVS = COLEGAS.map((u, i) => ({ id: 'cv' + i, tipo: 'direto', nome_grupo: null, finalidade: null, criado_em: '2026-12-01T00:00:00Z', criado_por_id: 'p1', participantes: [{ usuario_id: 'p1', papel: 'membro', oculta_em: null, entrou_em: '2026-12-01T00:00:00Z' }, { usuario_id: u.id, papel: 'membro', oculta_em: null, entrou_em: '2026-12-01T00:00:00Z' }] }));
CONVS.push({ id: 'cvg', tipo: 'grupo', nome_grupo: 'Grupo de teste', finalidade: null, criado_em: '2026-12-01T00:00:00Z', criado_por_id: 'p1', participantes: [{ usuario_id: 'p1', papel: 'admin', oculta_em: null, entrou_em: '2026-12-01T00:00:00Z' }] });
const MSGS = CONVS.map((c, i) => ({ id: 'm' + i, conteudo: 'Mensagem inventada número ' + i + ' com um texto comprido para cortar com reticências', criado_em: new Date(Date.now() - i * 3600000).toISOString(), autor_id: i % 2 ? 'p2' : 'p1', conversa_id: c.id }));
global.RPC_EXTRA = n => n === 'chat_nao_lidas' ? [{ conversa_id: 'cv1', qtd: 3 }, { conversa_id: 'cv3', qtd: 120 }] : null;
global.TABELA_EXTRA = t => t === 'chat_conversas' ? CONVS : t === 'chat_mensagens' ? MSGS : t === 'usuarios' ? [P.PERFIL].concat(COLEGAS) : null;
let falhas = 0;
const ok = (c, m) => { console.log((c ? '  ok   ' : '  FALHOU ') + m); if (!c) falhas++; };

async function abrir(browser, base, opc, init) {
  const ctx = await browser.newContext(opc);
  await ctx.route(/^https:/, r => r.abort());
  await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', r => P.banco(r).catch(() => {}));
  await ctx.addInitScript(P.preparo(), { sessao: P.SESSAO, uid: P.UID, cor: null, claro: false, foto: null, letra: null, agora: Date.now() });
  await ctx.addInitScript(() => { try { if (!sessionStorage.getItem('__semmov')) localStorage.removeItem('saga-movimento'); } catch (e) {} });
  if (init) await ctx.addInitScript(init);
  const page = await ctx.newPage();
  const erros = []; page.on('pageerror', e => erros.push(e.message));
  await page.goto(base + '/chat_interno_padrao_metalico.html', { waitUntil: 'load' });
  await page.waitForSelector('#conversasScroll .item-conversa', { timeout: 20000 });
  await page.waitForTimeout(900);
  return { ctx, page, erros };
}
const largura = page => page.evaluate(() => Math.round(document.getElementById('listaConversas').getBoundingClientRect().width));
async function filmar(page, acao) {
  await page.evaluate(() => { window.__q = []; window.__fim = false; const sb = document.getElementById('sidebarSaga'), tb = document.getElementById('topbarSaga') || document.querySelector('.topbar');
    const f = () => { const l = document.getElementById('listaConversas'), a = sb.getBoundingClientRect(), b = tb && tb.getBoundingClientRect();
      const cp = /inset\(0px ([\d.]+)px/.exec(getComputedStyle(l).clipPath), jn = document.getElementById('janelaConversa').getBoundingClientRect(), lr = l.getBoundingClientRect(); window.__q.push({ t: performance.now(), w: lr.width - (cp ? parseFloat(cp[1]) : 0), fresta: Math.abs(lr.left + lr.width - (cp ? parseFloat(cp[1]) : 0) - jn.left), anim: l.classList.contains('cl-anim'), sb: [a.left, a.top, a.width, a.height, +getComputedStyle(sb).opacity].join(','), tb: b ? [b.left, b.top, b.width, b.height, +getComputedStyle(tb).opacity].join(',') : '', jw: document.getElementById('janelaConversa').getBoundingClientRect().right });
      if (!window.__fim) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await acao(); await page.waitForTimeout(700);
  return page.evaluate(() => { window.__fim = true; return window.__q; });
}
function conferirFilme(q, nome) {
  const c = q.filter(x => x.anim), dur = c.length ? c[c.length - 1].t - c[0].t : 0;
  ok(c.length >= 8 && dur > 200 && dur < 500, nome + ': anima em quadros (' + c.length + ' quadros, ' + Math.round(dur) + ' ms)');
  ok(new Set(c.map(x => Math.round(x.w))).size >= 6, nome + ': a largura anda aos poucos');
  ok(new Set(q.map(x => x.sb)).size === 1 && new Set(q.map(x => x.tb)).size === 1, nome + ': menu lateral e barra de cima parados em todos os quadros');
  ok(Math.max(...q.map(x => x.fresta)) < 1.5, nome + ': a conversa anda colada na borda da lista, sem fresta (como o menu lateral)' + (process.env.DBG ? JSON.stringify(q.map(x => [Math.round(x.w), +x.fresta.toFixed(1), x.anim ? 1 : 0])) : ''));
  ok(q.every((x, i) => !i || Math.sign(q[q.length - 1].w - q[0].w) * (x.w - q[i - 1].w) >= -0.5), nome + ': a largura só anda num sentido');
  ok(!q[q.length - 1].anim, nome + ': termina limpo');
}

async function computador(browser, base) {
  console.log('\n== computador 1440 (escuro)');
  const { ctx, page, erros } = await abrir(browser, base, { viewport: { width: 1440, height: 900 } }, () => { if (!sessionStorage.getItem('__l')) { sessionStorage.setItem('__l', '1'); localStorage.removeItem('saga-chat-lista-largura'); localStorage.removeItem('saga-chat-lista-recolhida'); } });
  const w0 = await largura(page);
  ok(w0 === 350, 'largura padrão 350 px (' + w0 + ')');
  ok(await page.locator('#clRecolher').isVisible(), 'botão de recolher à vista');
  if (PRINTS) await page.screenshot({ path: path.join(PRINTS, 'chat_lista_1_padrao.png') });
  // recolher
  let q = await filmar(page, () => page.click('#clRecolher'));
  conferirFilme(q, 'recolher');
  ok(await largura(page) === 82, 'recolhida: faixa de 82 px');
  ok(await page.evaluate(() => { const vis = s => [...document.querySelectorAll(s)].some(e => e.offsetParent && getComputedStyle(e).visibility !== 'hidden' && e.getBoundingClientRect().left < document.getElementById('listaConversas').getBoundingClientRect().right); return !vis('.busca-conversa') && !vis('.abas-chat') && !vis('.info-conversa') && vis('.avatar-conversa') && vis('.badge-nao-lida'); }), 'recolhida: só as fotos e o número de não lidas');
  ok(await page.evaluate(() => { const it = document.querySelector('.item-conversa'); return !!it.title; }), 'recolhida: o nome aparece ao parar o mouse (title)');
  ok(await page.evaluate(() => localStorage.getItem('saga-chat-lista-recolhida') === '1' && document.getElementById('clRecolher').getAttribute('aria-expanded') === 'false'), 'gravou recolhida e aria-expanded=false');
  if (PRINTS) await page.screenshot({ path: path.join(PRINTS, 'chat_lista_2_recolhida.png') });
  ok(await page.evaluate(() => !document.querySelector('#clDivisor>span').offsetParent), 'recolhida: sem divisória');
  // passando o mouse, a faixa abre por cima da conversa (como o menu lateral recolhido) e fecha ao sair
  const jl0 = await page.evaluate(() => Math.round(document.getElementById('janelaConversa').getBoundingClientRect().left));
  const av0 = await page.evaluate(() => JSON.stringify(document.querySelector('.item-conversa .avatar-conversa').getBoundingClientRect()));
  await page.mouse.move(270, 500); await page.waitForTimeout(600);
  const hv = await page.evaluate(() => ({ w: Math.round(document.getElementById('listaConversas').getBoundingClientRect().width), jl: Math.round(document.getElementById('janelaConversa').getBoundingClientRect().left), nomes: getComputedStyle(document.querySelector('.info-conversa')).opacity, av: JSON.stringify(document.querySelector('.item-conversa .avatar-conversa').getBoundingClientRect()) }));
  ok(hv.w === 350 && hv.jl === jl0 && hv.nomes === '1' && hv.av === av0, 'mouse sobre a faixa: abre por cima (' + hv.w + ' px), a conversa não se mexe, os nomes voltam e as fotos ficam no lugar');
  await page.mouse.move(1200, 500); await page.waitForTimeout(700);
  ok(await largura(page) === 82, 'mouse sai: volta à faixa');
  // F5 lembra recolhida já no 1º desenho
  await page.reload({ waitUntil: 'commit' });
  const cedo = await page.evaluate(() => new Promise(r => { const t = () => { const l = document.getElementById('listaConversas'); if (l) r(l.getBoundingClientRect().width); else requestAnimationFrame(t); }; t(); }));
  ok(Math.round(cedo) === 82, 'F5: recolhida já no 1º desenho (' + Math.round(cedo) + ' px)');
  await page.waitForSelector('#conversasScroll .item-conversa'); await page.waitForTimeout(700);
  // abrir
  q = await filmar(page, () => page.click('#clRecolher'));
  conferirFilme(q, 'abrir');
  ok(await largura(page) === 350, 'aberta de novo: 350 px');
  // divisória: arrastar
  const al = page.locator('#clDivisor>span');
  ok(await al.isVisible(), 'divisória à vista');
  ok(await page.evaluate(() => { const d = document.querySelector('#clDivisor>span'); return d.getAttribute('role') === 'separator' && d.tabIndex === 0 && getComputedStyle(d).cursor === 'col-resize'; }), 'separator, foco do teclado e cursor de redimensionar');
  const bx = await al.boundingBox(), cx = bx.x + bx.width / 2, cy = 450;
  const sb0 = await page.evaluate(() => JSON.stringify(document.getElementById('sidebarSaga').getBoundingClientRect()));
  await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx + 120, cy, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(200);
  const w1 = await largura(page);
  ok(Math.abs(w1 - 470) <= 3, 'arrastar 120 px: lista com ~470 px (' + w1 + ')');
  ok(await page.evaluate(() => JSON.stringify(document.getElementById('sidebarSaga').getBoundingClientRect())) === sb0, 'arrastar não mexe no menu lateral');
  ok(await page.evaluate(() => +localStorage.getItem('saga-chat-lista-largura')) === w1, 'gravou a largura');
  await page.mouse.move(cx + 120, cy); await page.mouse.down(); await page.mouse.move(cx + 600, cy, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(150);
  ok(await largura(page) === 520, 'máximo 520 px (' + await largura(page) + ')');
  const b2 = await al.boundingBox();
  await page.mouse.move(b2.x + 7, cy); await page.mouse.down(); await page.mouse.move(b2.x - 600, cy, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(150);
  ok(await largura(page) === 220, 'mínimo 220 px (' + await largura(page) + ')');
  if (PRINTS) await page.screenshot({ path: path.join(PRINTS, 'chat_lista_3_estreita.png') });
  // F5 lembra largura
  await page.reload({ waitUntil: 'commit' });
  const cedo2 = await page.evaluate(() => new Promise(r => { const t = () => { const l = document.getElementById('listaConversas'); if (l) r(l.getBoundingClientRect().width); else requestAnimationFrame(t); }; t(); }));
  ok(Math.round(cedo2) === 220, 'F5: largura escolhida já no 1º desenho (' + Math.round(cedo2) + ')');
  await page.waitForSelector('#conversasScroll .item-conversa'); await page.waitForTimeout(500);
  // teclado
  await page.focus('#clDivisor>span');
  if (process.env.DBG) console.log('   foco:', await page.evaluate(() => document.activeElement && (document.activeElement.id || document.activeElement.className)));
  await page.keyboard.press('ArrowRight');
  ok(await largura(page) === 236, 'seta → +16 px (' + await largura(page) + ')');
  await page.keyboard.press('Shift+ArrowRight'); ok(await largura(page) === 296, 'Shift+→ +60 px');
  await page.keyboard.press('End'); ok(await largura(page) === 520, 'End = máximo');
  await page.keyboard.press('Home'); ok(await largura(page) === 220, 'Home = mínimo');
  await page.waitForTimeout(350);
  ok(await page.evaluate(() => { const i = document.querySelector('#clDivisor>span>i'); return getComputedStyle(i).opacity === '1' && getComputedStyle(i).outlineStyle !== 'none'; }), 'foco visível na divisória');
  await page.keyboard.press('Enter'); ok(await largura(page) === 350 && await page.evaluate(() => localStorage.getItem('saga-chat-lista-largura') === null), 'Enter volta ao padrão');
  await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx + 80, cy, { steps: 4 }); await page.mouse.up();
  const bb = await al.boundingBox(); await page.mouse.dblclick(bb.x + 7, cy); await page.waitForTimeout(150);
  ok(await largura(page) === 350 && await page.evaluate(() => localStorage.getItem('saga-chat-lista-largura') === null), 'duplo clique volta ao padrão');
  // destaque da conversa aberta acompanha
  await page.click('.item-conversa >> nth=2'); await page.waitForTimeout(600);
  await page.click('#clRecolher'); await page.waitForTimeout(600);
  ok(await page.evaluate(() => { const d = document.querySelector('.destaque-conversa'), a = document.querySelector('.item-conversa.ativa'); if (!d || !a) return true; const x = d.getBoundingClientRect(), y = a.getBoundingClientRect(); return Math.abs(x.width - y.width) < 2 && Math.abs(x.left - y.left) < 2; }), 'recolhida: o destaque da conversa aberta acompanha a faixa');
  if (PRINTS) await page.screenshot({ path: path.join(PRINTS, 'chat_lista_4_recolhida_conversa.png') });
  await page.click('#clRecolher'); await page.waitForTimeout(600);
  ok(!erros.length, 'sem erro no console ' + (erros.join(' | ')));
  // sem movimento
  await page.evaluate(() => localStorage.setItem('saga-movimento', 'reduzido'));
  q = await filmar(page, () => page.click('#clRecolher'));
  ok(q.filter(x => x.anim).length === 0 && Math.round(q[q.length - 1].w) === 82, '"Efeitos de movimento" desligado: troca na hora');
  await page.evaluate(() => { localStorage.removeItem('saga-movimento'); });
  await page.click('#clRecolher'); await page.waitForTimeout(500);
  await ctx.close();
}
async function temas(browser, base) {
  for (const [nome, init] of [['claro', () => { localStorage.setItem('saga-tema', 'light'); }], ['Vidro claro com foto', () => { localStorage.setItem('saga-tema', 'light'); localStorage.setItem('saga-cor-salva', 'vidro-azul'); localStorage.setItem('saga-vidro-fundo', 'montanhas'); }], ['Vidro escuro', () => { localStorage.setItem('saga-cor-salva', 'vidro-azul'); localStorage.setItem('saga-vidro-fundo', 'montanhas'); }]]) {
    console.log('\n== ' + nome);
    const { ctx, page, erros } = await abrir(browser, base, { viewport: { width: 1440, height: 900 } }, init);
    ok(await page.locator('#clRecolher').isVisible(), nome + ': botão à vista');
    await page.click('#clRecolher'); await page.waitForTimeout(600);
    ok(await largura(page) === 82, nome + ': recolhe');
    if (PRINTS) await page.screenshot({ path: path.join(PRINTS, 'chat_lista_tema_' + nome.replace(/\W+/g, '_') + '.png') });
    await page.click('#clRecolher'); await page.waitForTimeout(600);
    ok(await largura(page) === 350 && !erros.length, nome + ': abre, sem erro');
    await ctx.close();
  }
}
async function iphone(browser, base) {
  console.log('\n== iPhone');
  const { ctx, page, erros } = await abrir(browser, base, devices['iPhone 13'], () => { localStorage.setItem('saga-chat-lista-recolhida', '1'); localStorage.setItem('saga-chat-lista-largura', '300'); });
  const r = await page.evaluate(() => ({ w: document.getElementById('listaConversas').getBoundingClientRect().width, vw: innerWidth, btn: !!document.getElementById('clRecolher').offsetParent, div: !!document.querySelector('#clDivisor>span').offsetParent, info: [...document.querySelectorAll('.info-conversa')].some(e => e.offsetParent) }));
  ok(Math.round(r.w) === r.vw, 'lista ocupa a tela inteira, mesmo com recolhida/largura guardadas (' + r.w + '/' + r.vw + ')');
  ok(!r.btn && !r.div, 'sem botão de recolher e sem divisória');
  ok(r.info, 'nomes e últimas mensagens à vista');
  if (PRINTS) await page.screenshot({ path: path.join(PRINTS, 'chat_lista_iphone.png') });
  ok(!erros.length, 'sem erro no console');
  await ctx.close();
}
(async () => {
  if (PRINTS) fs.mkdirSync(PRINTS, { recursive: true });
  const srv = await P.servidor(), base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch();
  try { await computador(browser, base); await temas(browser, base); await iphone(browser, base); }
  catch (e) { console.log('  FALHOU erro: ' + (e && e.stack || e)); falhas++; }
  await browser.close(); srv.close();
  console.log(falhas ? '\n' + falhas + ' falha(s)' : '\nTudo certo'); process.exit(falhas ? 1 : 0);
})();
