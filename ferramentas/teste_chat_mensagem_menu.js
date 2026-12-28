/* Teste da SETINHA ▾ DAS MENSAGENS DO CHAT (28/12/2026, Dr. Victor: "Não precisa dessa outra possibilidade fora...
   Basta a setinha na própria mensagem, que abre o menu suspenso") no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_chat_mensagem_menu.js [--prints pasta]
   Confere: ao passar o mouse numa mensagem (minha e de colega, balão e cartão da pasta de documentos) nada aparece FORA
   do balão; a setinha fica DENTRO do balão, no canto de cima; ela abre o menu com as reações e Responder; Responder e
   reagir funcionam pelo menu; clique direito abre o mesmo menu; foco do teclado mostra a setinha; nome com HTML aparece
   como texto; claro, escuro, Vidro com foto e iPhone (setinha sempre à vista; tocar e segurar abre o menu). */
'use strict';
const fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const ARGS = process.argv.slice(2);
const PRINTS = ARGS.includes('--prints') ? ARGS[ARGS.indexOf('--prints') + 1] : null;
const P = require('./prints_aparencia.js');
const COLEGA = { id: 'p2', auth_user_id: null, nome_completo: 'Bruno <img src=x onerror=window.__xss=1> Inventado', ativo: true, cargo: 'Teste' };
const ENTROU = '2026-12-01T00:00:00Z';
const CONVS = [{ id: 'cvg', tipo: 'grupo', nome_grupo: 'Envio de Documentos', finalidade: 'documentos', criado_em: ENTROU, criado_por_id: 'p1',
  participantes: [{ usuario_id: 'p1', papel: 'admin', oculta_em: null, entrou_em: ENTROU }, { usuario_id: 'p2', papel: 'membro', oculta_em: null, entrou_em: ENTROU }] }];
const t = m => new Date(Date.now() - m * 60000).toISOString();
const MSGS = [
  { id: 'm1', conversa_id: 'cvg', autor_id: 'p2', conteudo: 'Bom dia, mensagem inventada de uma colega com um texto um pouco mais comprido para ocupar duas linhas no balão.', criado_em: t(50) },
  { id: 'm2', conversa_id: 'cvg', autor_id: 'p1', conteudo: 'Resposta minha, inventada.', criado_em: t(40) },
  { id: 'm3', conversa_id: 'cvg', autor_id: 'p2', conteudo: '📁 Documentos de Cliente Teste (VMM-00001)', criado_em: t(30) },
  { id: 'm4', conversa_id: 'cvg', autor_id: 'p1', conteudo: 'Ok', criado_em: t(20) }
];
const PASTA = { id: 'pk1', mensagem_id: 'm3', situacao: 'aguardando', cliente: 'Cliente <b>Teste</b>', cliente_codigo: 'VMM-00001', processo_codigo: 'VMM-00001-PSS', tese: 'PSS', autor: 'Bruno', arquivos: [{ nome_arquivo: 'rg_inventado.pdf', dono_nome: 'Cliente Teste', tipo_doc: 'RG' }], pessoas: [] };
global.RPC_EXTRA = n => n === 'chat_nao_lidas' ? [] : n === 'chat_pacotes_da_conversa' ? [PASTA] : null;
global.TABELA_EXTRA = tb => tb === 'chat_conversas' ? CONVS : tb === 'chat_mensagens' ? MSGS : tb === 'usuarios' ? [P.PERFIL, COLEGA] : (tb === 'chat_reacoes' || tb === 'chat_favoritas') ? [] : null;
let falhas = 0;
const ok = (c, m) => { console.log((c ? '  ok   ' : '  FALHOU ') + m); if (!c) falhas++; };

async function abrir(browser, base, opc, init) {
  const ctx = await browser.newContext(opc);
  await ctx.route(/^https:/, r => r.abort());
  await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', r => P.banco(r).catch(() => {}));
  await ctx.addInitScript(P.preparo(), { sessao: P.SESSAO, uid: P.UID, cor: null, claro: false, foto: null, letra: null, agora: Date.now() });
  if (init) await ctx.addInitScript(init);
  const page = await ctx.newPage();
  const erros = []; page.on('pageerror', e => erros.push(e.message));
  await page.goto(base + '/chat_interno_padrao_metalico.html', { waitUntil: 'load' });
  await page.waitForSelector('#conversasScroll .item-conversa', { timeout: 20000 });
  await page.waitForTimeout(600);
  await page.click('#conversasScroll .item-conversa');
  await page.waitForSelector('.bloco-mensagem[data-msg-id="m4"]', { timeout: 10000 });
  await page.waitForTimeout(700);
  return { ctx, page, erros };
}
// Tudo o que está À VISTA dentro do bloco da mensagem e fica FORA do balão (avatar e nome do autor não contam)
const foraDoBalao = (page, id) => page.evaluate(id => {
  const b = document.querySelector('.bloco-mensagem[data-msg-id="' + id + '"]'), w = b.querySelector('.cc-ancora');
  const r = w.getBoundingClientRect(), fora = [];
  b.querySelectorAll('*').forEach(e => {
    if (e.closest('.avatar-mensagem,.autor-mensagem,.hora-mensagem,.cc-reacoes,.cc-citacao') || w.contains(e) || e.contains(w)) return;
    const cs = getComputedStyle(e), q = e.getBoundingClientRect();
    if (!q.width || !q.height || cs.visibility === 'hidden' || +cs.opacity < .05 || !e.offsetParent && cs.position !== 'fixed') return;
    if (q.right > r.right + 1 || q.left < r.left - 1 || q.top < r.top - 1) fora.push(e.className || e.tagName);
  });
  return fora;
}, id);
const seta = (page, id) => page.evaluate(id => {
  const b = document.querySelector('.bloco-mensagem[data-msg-id="' + id + '"]'), s = b.querySelector('.cc-seta'), w = b.querySelector('.cc-ancora').firstElementChild.nextElementSibling || b.querySelector('.cc-ancora');
  const caixa = b.querySelector('.cc-ancora .bolha-mensagem, .cc-ancora .cp-cartao');
  if (!s || !caixa) return null;
  const q = s.getBoundingClientRect(), r = caixa.getBoundingClientRect();
  return { op: +getComputedStyle(s).opacity, dentro: q.left >= r.left - .5 && q.right <= r.right + .5 && q.top >= r.top - .5 && q.bottom <= r.bottom + .5, topo: Math.round(q.top - r.top), dir: Math.round(r.right - q.right) };
}, id);

async function computador(browser, base, nome, init) {
  console.log('\n== computador 1440 · ' + nome);
  const { ctx, page, erros } = await abrir(browser, base, { viewport: { width: 1440, height: 900 } }, init);
  ok(await page.evaluate(() => !document.querySelector('.cc-acoes')), 'não existe mais a pílula Reagir/Responder fora do balão');
  for (const id of ['m1', 'm2', 'm3']) {
    const qual = id === 'm1' ? 'mensagem de colega' : id === 'm2' ? 'mensagem minha' : 'cartão da pasta de documentos';
    const s0 = await seta(page, id);
    ok(s0 && s0.op < .05, qual + ': setinha escondida sem o mouse');
    await page.hover('.bloco-mensagem[data-msg-id="' + id + '"] .cc-ancora'); await page.waitForTimeout(300);
    const s1 = await seta(page, id), f = await foraDoBalao(page, id);
    ok(s1 && s1.op > .8 && s1.dentro && s1.topo <= 8 && s1.dir <= 8, qual + ': com o mouse, setinha à vista DENTRO do balão, no canto de cima (' + JSON.stringify(s1) + ')');
    ok(!f.length, qual + ': nada aparece fora do balão ' + (f.length ? JSON.stringify(f) : ''));
    if (PRINTS && nome === 'escuro') await page.screenshot({ path: path.join(PRINTS, 'chat_seta_' + id + '.png'), clip: await page.evaluate(id => { const r = document.querySelector('.bloco-mensagem[data-msg-id="' + id + '"]').getBoundingClientRect(); return { x: Math.max(0, r.left - 20), y: Math.max(0, r.top - 20), width: Math.min(r.width + 40, 1400), height: r.height + 40 }; }, id) });
  }
  if (PRINTS) await page.screenshot({ path: path.join(PRINTS, 'chat_seta_tela_' + nome.replace(/\W+/g, '_') + '.png') });
  // a setinha abre o menu com reações e Responder
  await page.hover('.bloco-mensagem[data-msg-id="m1"] .cc-ancora'); await page.waitForTimeout(250);
  await page.click('.bloco-mensagem[data-msg-id="m1"] .cc-seta'); await page.waitForTimeout(350);
  const menu = await page.evaluate(() => { const m = document.querySelector('.cc-menu.aberto'); if (!m) return null; return { emojis: m.querySelectorAll('[data-cc-em]').length, txt: m.textContent }; });
  ok(menu && menu.emojis >= 5 && /Responder/.test(menu.txt) && /Copiar/.test(menu.txt), 'a setinha abre o menu com as reações rápidas, Responder e Copiar texto');
  if (PRINTS && nome === 'escuro') await page.screenshot({ path: path.join(PRINTS, 'chat_seta_menu.png') });
  await page.evaluate(() => { [...document.querySelectorAll('.cc-menu.aberto .cc-item')].find(b => /Responder/.test(b.textContent)).click(); });
  await page.waitForTimeout(350);
  ok(await page.evaluate(() => { const r = document.querySelector('.cc-respondendo'); return !!r && !r.hidden && r.offsetParent !== null; }), 'Responder pelo menu: aparece a citação acima da caixa de mensagem');
  await page.keyboard.press('Escape'); await page.waitForTimeout(200);
  // reagir pelo menu
  await page.hover('.bloco-mensagem[data-msg-id="m2"] .cc-ancora'); await page.waitForTimeout(250);
  await page.click('.bloco-mensagem[data-msg-id="m2"] .cc-seta'); await page.waitForTimeout(350);
  await page.click('.cc-menu.aberto [data-cc-em] >> nth=0'); await page.waitForTimeout(500);
  ok(await page.evaluate(() => !!document.querySelector('.bloco-mensagem[data-msg-id="m2"] .cc-reacoes .cc-chip')), 'reagir pelo menu: a reação aparece embaixo da mensagem');
  // clique direito
  await page.click('.bloco-mensagem[data-msg-id="m1"] .bolha-mensagem', { button: 'right' }); await page.waitForTimeout(350);
  ok(await page.evaluate(() => !!document.querySelector('.cc-menu.aberto [data-cc-em]')), 'clique direito abre o mesmo menu');
  await page.keyboard.press('Escape'); await page.mouse.move(700, 120); await page.waitForTimeout(300);
  // foco do teclado
  await page.focus('.bloco-mensagem[data-msg-id="m4"] .cc-seta'); await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab'); await page.waitForTimeout(250);
  ok((await seta(page, 'm4')).op > .8, 'foco do teclado mostra a setinha');
  ok(await page.evaluate(() => !window.__xss && /<img/.test(document.querySelector('.bloco-mensagem[data-msg-id="m1"] .autor-mensagem, .bloco-mensagem[data-msg-id="m1"] .avatar-mensagem').outerHTML.replace(/&lt;/g, '<') )), 'nome com HTML aparece como texto e nada executa');
  ok(!erros.length, 'sem erro no console ' + erros.join(' | '));
  await ctx.close();
}
async function iphone(browser, base) {
  console.log('\n== iPhone 17 Pro Max (perfil iPhone 15 Pro Max)');
  const disp = devices['iPhone 15 Pro Max'] || devices['iPhone 14 Pro Max'];
  const { ctx, page, erros } = await abrir(browser, base, disp);
  for (const id of ['m1', 'm2', 'm3']) {
    const s = await seta(page, id), f = await foraDoBalao(page, id);
    ok(s && s.op > .8 && s.dentro, id + ': setinha sempre à vista e dentro do balão (' + JSON.stringify(s) + ')');
    ok(!f.length, id + ': nada fora do balão ' + (f.length ? JSON.stringify(f) : ''));
  }
  if (PRINTS) await page.screenshot({ path: path.join(PRINTS, 'chat_seta_iphone.png') });
  // tocar e segurar
  const b = await page.locator('.bloco-mensagem[data-msg-id="m1"] .bolha-mensagem').boundingBox();
  const cdp = await ctx.newCDPSession(page), x = b.x + 30, y = b.y + b.height / 2;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await page.waitForTimeout(700);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(400);
  ok(await page.evaluate(() => !!document.querySelector('.cc-menu.aberto [data-cc-em]')), 'tocar e segurar abre o menu');
  if (PRINTS) await page.screenshot({ path: path.join(PRINTS, 'chat_seta_iphone_menu.png') });
  ok(!erros.length, 'sem erro no console ' + erros.join(' | '));
  await ctx.close();
}
(async () => {
  if (PRINTS) fs.mkdirSync(PRINTS, { recursive: true });
  const srv = await P.servidor(), base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch();
  try {
    await computador(browser, base, 'escuro', null);
    await computador(browser, base, 'claro', () => { localStorage.setItem('saga-tema', 'light'); });
    await computador(browser, base, 'Vidro claro com foto', () => { localStorage.setItem('saga-tema', 'light'); localStorage.setItem('saga-cor-salva', 'vidro-azul'); localStorage.setItem('saga-vidro-fundo', 'montanhas'); });
    await iphone(browser, base);
  } catch (e) { console.log('  FALHOU erro: ' + (e && e.stack || e)); falhas++; }
  await browser.close(); srv.close();
  console.log(falhas ? '\n' + falhas + ' falha(s)' : '\nTudo certo'); process.exit(falhas ? 1 : 0);
})();
