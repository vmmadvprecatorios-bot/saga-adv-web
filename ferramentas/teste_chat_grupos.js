/* Teste das MENSAGENS SEGUIDAS DO CHAT (28/12/2026, Dr. Victor: "Quando mando várias mensagens fica assim, com várias
   imagens. Basta a imagem na 1ª. Só se alguém falar aí aparece a pessoa, e se eu falar aparece a minha.")
   Chromium com o Supabase SIMULADO e dados INVENTADOS.  node ferramentas/teste_chat_grupos.js [--prints pasta]
   Confere: foto e nome só na 1ª mensagem do grupo; as seguintes ficam alinhadas com a 1ª (o lugar da foto fica vazio)
   e mais juntas; grupo novo quando outra pessoa fala, depois de mais de 5 min e na troca de dia; mensagem que chega em
   tempo real entra no grupo; apagar a 1ª passa a foto para a seguinte; editar não quebra; "Favoritas" mostra a foto em
   todas; claro, escuro, Vidro claro com foto e iPhone. */
'use strict';
const fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const ARGS = process.argv.slice(2);
const PRINTS = ARGS.includes('--prints') ? ARGS[ARGS.indexOf('--prints') + 1] : null;
const P = require('./prints_aparencia.js');
const COLEGA = { id: 'p2', auth_user_id: null, nome_completo: 'Bruno Inventado', ativo: true, cargo: 'Teste' };
const ENTROU = '2026-01-01T00:00:00Z';
const CONVS = [{ id: 'cvg', tipo: 'grupo', nome_grupo: 'Equipe inventada', finalidade: null, criado_em: ENTROU, criado_por_id: 'p1',
  participantes: [{ usuario_id: 'p1', papel: 'admin', oculta_em: null, entrou_em: ENTROU }, { usuario_id: 'p2', papel: 'membro', oculta_em: null, entrou_em: ENTROU }] }];
const t = m => new Date(Date.now() - m * 60000).toISOString();
// troca de dia: anteontem 23:58 e ontem 00:01 no horário de Maceió (-03:00)
const dia = n => { const d = new Date(Date.now() - 3 * 3600000 - n * 86400000); return d.toISOString().slice(0, 10); };
const MSGS = [
  { id: 'd1', autor_id: 'p2', conteudo: 'Antes da meia-noite (inventada).', criado_em: dia(2) + 'T23:58:00-03:00' },
  { id: 'd2', autor_id: 'p2', conteudo: 'Depois da meia-noite: dia novo, foto de novo.', criado_em: dia(1) + 'T00:01:00-03:00' },
  { id: 'a1', autor_id: 'p1', conteudo: 'Primeira mensagem minha, inventada.', criado_em: t(60) },
  { id: 'a2', autor_id: 'p1', conteudo: 'Segunda, logo em seguida.', criado_em: t(59) },
  { id: 'a3', autor_id: 'p1', conteudo: 'Terceira, um texto um pouco mais comprido para ocupar mais espaço no balão da conversa.', criado_em: t(58) },
  { id: 'a4', autor_id: 'p1', conteudo: 'Quarta.', criado_em: t(57) },
  { id: 'b1', autor_id: 'p2', conteudo: 'A colega responde (inventada).', criado_em: t(50) },
  { id: 'b2', autor_id: 'p2', conteudo: 'E manda mais uma.', criado_em: t(49) },
  { id: 'c1', autor_id: 'p1', conteudo: 'Volto a falar: a minha foto aparece de novo.', criado_em: t(48) },
  { id: 'c2', autor_id: 'p1', conteudo: 'Oito minutos depois: grupo novo.', criado_em: t(40) },
  { id: 'c3', autor_id: 'p1', conteudo: 'E esta fica junto da anterior.', criado_em: t(39) }
].map(m => Object.assign({ conversa_id: 'cvg' }, m));
const SEGUIDAS = { d1: 0, d2: 0, a1: 0, a2: 1, a3: 1, a4: 1, b1: 0, b2: 1, c1: 0, c2: 0, c3: 1 };
global.RPC_EXTRA = n => n === 'chat_nao_lidas' ? [] : null;
global.TABELA_EXTRA = tb => tb === 'chat_conversas' ? CONVS : tb === 'chat_mensagens' ? MSGS.slice().reverse() : tb === 'usuarios' ? [P.PERFIL, COLEGA] : (tb === 'chat_reacoes' || tb === 'chat_favoritas') ? [] : null;
let falhas = 0;
const ok = (c, m) => { console.log((c ? '  ok   ' : '  FALHOU ') + m); if (!c) falhas++; };

async function abrir(browser, base, opc, init) {
  const ctx = await browser.newContext(Object.assign({ timezoneId: 'America/Maceio' }, opc));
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
  await page.waitForSelector('.bloco-mensagem[data-msg-id="c3"]', { timeout: 10000 });
  await page.waitForTimeout(700);
  return { ctx, page, erros };
}
const ler = page => page.evaluate(() => [...document.querySelectorAll('#mensagensScroll .bloco-mensagem[data-msg-id]')].map(b => {
  const av = b.querySelector('.avatar-mensagem'), au = b.querySelector('.autor-mensagem'), bo = b.querySelector('.cc-ancora') || b.querySelector('.bolha-mensagem');
  const r = b.getBoundingClientRect(), q = bo.getBoundingClientRect(), a = av.getBoundingClientRect();
  return { id: b.dataset.msgId, seg: b.classList.contains('msg-seguida'), foto: getComputedStyle(av).visibility !== 'hidden',
    nome: !!(au && au.offsetParent), top: r.top, bottom: r.bottom, bl: Math.round(q.left), br: Math.round(q.right) };
}));

async function conferir(page, nome) {
  const L = await ler(page), por = Object.fromEntries(L.map(x => [x.id, x]));
  const errados = Object.keys(SEGUIDAS).filter(id => !por[id] || por[id].seg !== !!SEGUIDAS[id] || por[id].foto === !!SEGUIDAS[id]);
  ok(!errados.length, nome + ': foto só na 1ª mensagem de cada grupo ' + (errados.length ? JSON.stringify(errados.map(id => por[id])) : ''));
  ok(['d2', 'b1', 'c1', 'c2'].every(id => por[id].foto), nome + ': foto de novo na troca de dia, quando outra pessoa fala, quando eu volto a falar e depois de 5 min');
  ok(!por.b2.nome && por.b1.nome, nome + ': nome da colega só na 1ª do grupo dela');
  ok(['a2', 'a3', 'a4'].every(id => Math.abs(por[id].br - por.a1.br) <= 1), nome + ': as minhas seguidas ficam alinhadas com a 1ª (borda direita)');
  ok(Math.abs(por.b2.bl - por.b1.bl) <= 1, nome + ': as da colega seguidas ficam alinhadas com a 1ª (borda esquerda)');
  const dentro = por.a2.top - por.a1.bottom, entre = por.b1.top - por.a4.bottom;
  ok(dentro >= 2 && dentro < entre - 6, nome + ': espaço dentro do grupo (' + Math.round(dentro) + ' px) menor que entre grupos (' + Math.round(entre) + ' px)');
}

async function tela(browser, base, nome, opc, init) {
  console.log('\n== ' + nome);
  const { ctx, page, erros } = await abrir(browser, base, opc, init);
  await conferir(page, nome);
  if (PRINTS) await page.screenshot({ path: path.join(PRINTS, 'chat_grupos_' + nome.replace(/\W+/g, '_') + '.png') });
  if (nome === 'escuro') {
    // tempo real: chega outra minha logo depois da c3 -> entra no grupo; uma da colega -> grupo novo
    await page.evaluate(() => { handleInsert({ new: { id: 'n1', conversa_id: 'cvg', autor_id: 'p1', conteudo: 'Chegou em tempo real.', criado_em: new Date(Date.now() - 38 * 60000).toISOString() } }); });
    await page.waitForTimeout(150);
    await page.evaluate(() => { handleInsert({ new: { id: 'n2', conversa_id: 'cvg', autor_id: 'p2', conteudo: 'Colega em tempo real.', criado_em: new Date(Date.now() - 37 * 60000).toISOString() } }); });
    await page.waitForTimeout(150);
    let L = Object.fromEntries((await ler(page)).map(x => [x.id, x]));
    ok(L.n1 && L.n1.seg && !L.n1.foto, 'tempo real: minha mensagem nova entra no grupo, sem foto');
    ok(L.n2 && !L.n2.seg && L.n2.foto, 'tempo real: mensagem nova da colega começa grupo, com foto');
    // apagar a 1ª do grupo: a foto passa para a seguinte
    await page.evaluate(() => handleDelete({ old: { id: 'a1' } })); await page.waitForTimeout(150);
    L = Object.fromEntries((await ler(page)).map(x => [x.id, x]));
    ok(L.a2 && !L.a2.seg && L.a2.foto && L.a3.seg, 'apagar a 1ª do grupo: a foto passa para a seguinte');
    // editar (troca o bloco inteiro, como a pasta): continua no grupo
    await page.evaluate(() => { const m = state.mensagens.find(x => x.id === 'a3'); m.conteudo = 'Terceira, editada.'; m.editada = true; substituirMensagemNaTela(m); });
    await page.waitForTimeout(150);
    L = Object.fromEntries((await ler(page)).map(x => [x.id, x]));
    ok(L.a3 && L.a3.seg && !L.a3.foto, 'mensagem trocada na tela (editada/pasta) continua no grupo');
    // abrir de novo (renderMensagens) refaz igual
    await page.evaluate(() => renderMensagens()); await page.waitForTimeout(150);
    L = Object.fromEntries((await ler(page)).map(x => [x.id, x]));
    ok(L.a3.seg && L.n1.seg && !L.n2.seg, 'desenhar a conversa de novo mantém os grupos');
    // modo Favoritas: foto em todas
    await page.evaluate(() => document.getElementById('mensagensScroll').classList.add('cc-so-favs')); await page.waitForTimeout(100);
    ok((await ler(page)).every(x => x.foto), 'só as favoritas: a foto aparece em todas (as de cima podem estar escondidas)');
  }
  ok(!erros.length, nome + ': sem erro no console ' + erros.join(' | '));
  await ctx.close();
}
(async () => {
  if (PRINTS) fs.mkdirSync(PRINTS, { recursive: true });
  const srv = await P.servidor(), base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch();
  try {
    const pc = { viewport: { width: 1440, height: 900 } };
    await tela(browser, base, 'escuro', pc, null);
    await tela(browser, base, 'claro', pc, () => { localStorage.setItem('saga-tema', 'light'); });
    await tela(browser, base, 'Vidro claro com foto', pc, () => { localStorage.setItem('saga-tema', 'light'); localStorage.setItem('saga-cor-salva', 'vidro-azul'); localStorage.setItem('saga-vidro-fundo', 'montanhas'); });
    await tela(browser, base, 'iPhone', devices['iPhone 15 Pro Max'] || devices['iPhone 14 Pro Max'], null);
  } catch (e) { console.log('  FALHOU erro: ' + (e && e.stack || e)); falhas++; }
  await browser.close(); srv.close();
  console.log(falhas ? '\n' + falhas + ' falha(s)' : '\nTudo certo'); process.exit(falhas ? 1 : 0);
})();
