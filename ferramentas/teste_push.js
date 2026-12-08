#!/usr/bin/env node
/* TESTE DAS NOTIFICAÇÕES NO APARELHO (bloco 590, 08/12/2026). Chromium + Supabase SIMULADO (nada sai para a internet).
   Confere: manifest válido e ligado em todas as telas; sw.js registra sem guardar nada (sem 'fetch'); o quadro
   "Notificações neste aparelho" em Preferências (Ativar com assinatura simulada, chave e dados que vão ao banco,
   Enviar um teste, aparelhos, escolha dos grupos, permissão negada, iPhone fora do app = passo a passo); o push chega
   ao sw.js (CDP ServiceWorker.deliverPushMessage) e vira notificação; o toque (mensagem push-abrir) e a chegada por
   ?saga_aviso= abrem o aviso na MESMA janela. Uso: node ferramentas/teste_push.js */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const playwright = require('playwright');
const RAIZ = path.resolve(__dirname, '..');
const SUPA = 'https://fmoskdxgjulagedzjxxk.supabase.co';
const REDE_MS = 0;
const PEDIDOS = [];
const AVISOS_TESTE = [{ id: '11111111-2222-4333-8444-555555555555', tipo: 'tarefa_hoje', resumo: 'Tarefa inventada para hoje', referencia_tabela: 'tarefas', referencia_id: 't1', lida: false, criado_em: new Date().toISOString() }];
const ecdh = crypto.createECDH('prime256v1'); ecdh.generateKeys();
const CHAVE_PUB = ecdh.getPublicKey().toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const APARELHOS = []; let PREFS = { modo: 'sino', grupos: [], sino_desligados: ['notas'] };
const EXTRA_RPC = {
  push_chave_publica: () => CHAVE_PUB,
  push_assinar: c => { PEDIDOS.push('push_assinar ' + JSON.stringify(c)); APARELHOS.length = 0; APARELHOS.push({ id: 'a1', aparelho: c.p_aparelho, situacao: 'ativa', criado_em: new Date().toISOString(), este: true, ep: c.p_endpoint }); return 'a1'; },
  push_meus_aparelhos: c => APARELHOS.map(a => Object.assign({}, a, { este: a.ep === c.p_endpoint })),
  push_minhas_preferencias: () => PREFS,
  push_preferencias_salvar: c => { PEDIDOS.push('push_preferencias_salvar ' + JSON.stringify(c)); PREFS = Object.assign({}, PREFS, { modo: c.p_modo, grupos: c.p_grupos }); return null; },
  push_teste: () => { PEDIDOS.push('push_teste'); return 1; },
  push_meus_envios: () => [{ id: 1, titulo: 'SAGA · teste', situacao: 'enviado', enviado_em: new Date().toISOString(), aparelho: 'Computador Linux · Chrome' }],
  push_desativar: c => { PEDIDOS.push('push_desativar ' + c.p_id); APARELHOS.forEach(a => { if (a.id === c.p_id) a.situacao = 'desativada'; }); return null; },
  destino_notificacao: () => ({ tela: 'minhas_tarefas.html', tarefa: 't1' })
};
// ---------- servidor das telas (como o GitHub Pages, mas local) ----------
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json',
  '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.gz': 'application/gzip', '.wasm': 'application/wasm', '.ico': 'image/x-icon' };
let versaoNoAr = null; // quando preenchida, o versao.txt "no ar" responde esta (simula publicação nova)
function servidor() {
  return new Promise(ok => {
    const s = http.createServer((req, res) => {
      const u = decodeURIComponent(req.url.split('?')[0]);
      if (u === '/versao.txt' && versaoNoAr) { res.writeHead(200, { 'Content-Type': TIPOS['.txt'], 'Cache-Control': 'no-store' }); return res.end(versaoNoAr + '\n'); }
      const f = path.join(RAIZ, path.normalize(u === '/' ? '/index.html' : u));
      if (!f.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
      // 25/11: atraso de rede como no site no ar (GitHub Pages): cada arquivo demora a chegar. Sem isso o teste não via
      // a ficha piscar inteira (lá o saga_ui.js vinha no cabeçalho e a tela era desenhada antes do menu existir).
      const atraso = /\.(js|css)$/.test(f) ? REDE_MS : 0;
      setTimeout(() => fs.readFile(f, (err, buf) => {
        if (err) { res.writeHead(404); return res.end('não achei'); }
        res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
        // só neste teste: sem janela o Chromium não deixa mostrar notificação; o sw.js de verdade roda com
        // showNotification trocado por um aviso à página (o resto do sw.js é o arquivo publicado, sem mudança)
        if (/\/sw\.js$/.test(f)) buf = Buffer.concat([Buffer.from("ServiceWorkerRegistration.prototype.showNotification=function(t,o){return self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){cs.forEach(function(c){c.postMessage({saga:'teste-notif',t:t,o:{body:o.body,icon:o.icon,badge:o.badge,tag:o.tag,data:o.data}});});});};\n"), buf]);
        res.end(buf);
      }), atraso);
    });
    s.listen(0, '127.0.0.1', () => ok(s));
  });
}

// ---------- banco simulado (Supabase) ----------
const UID = '00000000-0000-4000-8000-000000000001';
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const EXP = Math.floor(Date.now() / 1000) + 6 * 3600;
const JWT = b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64({ sub: UID, role: 'authenticated', exp: EXP, aud: 'authenticated', email: 'teste@exemplo.invalid', session_id: 'sess-teste' }) + '.assinatura';
const USUARIO = { id: UID, aud: 'authenticated', role: 'authenticated', email: 'teste@exemplo.invalid', app_metadata: { provider: 'email' }, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' };
const SESSAO = { access_token: JWT, refresh_token: 'refresh-teste', token_type: 'bearer', expires_in: 6 * 3600, expires_at: EXP, user: USUARIO };
const PERFIL = { id: 'p1', auth_user_id: UID, nome_completo: 'Pessoa de Teste', email: 'teste@exemplo.invalid', eh_administrador: true, ativo: true, preferencias: process.env.COR ? { cor: process.env.COR } : {}, tema: process.env.CLARO ? 'light' : 'dark' };
const PESSOAS = [
  { id: 'c1', nome_completo: 'Cliente Inventado Um', codigo: 'VMM-00001', cpf: null, dados_extra: {} },
  { id: 'c2', nome_completo: 'Cliente Inventado Dois', codigo: 'VMM-00002', cpf: null, dados_extra: {} }
];
// todas as permissões que o menu conhece (o usuário de teste vê todas as telas)
const TODAS_PERMISSOES = (() => { try { const t = fs.readFileSync(path.join(RAIZ, 'saga_ui.js'), 'utf8'); return [...new Set((t.match(/'[a-z_]+\.[a-z_]+'/g) || []).map(x => x.slice(1, -1)))]; } catch (e) { return []; } })();
// 03/12 (papéis de parede): no caso 'papel FIXADO pelo escritório' o saga_inicio traz o fundo fixado
let FUNDO_CASO = null;
let PARTE_CASO = false; // 03/12: quem tem parte nos honorários vê "Meus honorários" no menu
function respostaRpc(nome, corpo) {
  switch (nome) {
    case 'distribuicao_tenho_parte': return PARTE_CASO;
    // 03/12: números do menu (Minhas Tarefas = 3) no caso "Meus honorários"
    case 'resumo_do_dia': return PARTE_CASO ? { tarefas_hoje: 3, tarefas_atrasadas: 0, compromissos_hoje: 0 } : null;
    case 'saga_inicio': return Object.assign(PARTE_CASO ? { minha_parte: true } : {}, { fundo: FUNDO_CASO, perfil: PERFIL, permissoes: TODAS_PERMISSOES, equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null });
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'acesso_verificar': return { ok: true };
    case 'minhas_permissoes': return TODAS_PERMISSOES;
    default: { const f = EXTRA_RPC[nome]; return f ? f(corpo) : null; }
  }
}
const BANCO_MS = +(process.env.BANCO_MS || 0); // 01/12: atraso de cada resposta do banco (o banco de verdade leva 0,3 a 2 s)
async function rotearBanco(route) {
  const req = route.request();
  if (BANCO_MS && req.method() !== 'OPTIONS') await new Promise(ok => setTimeout(ok, BANCO_MS));
  const u = new URL(req.url());
  const cab = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Access-Control-Expose-Headers': 'Content-Range' };
  if (req.method() === 'OPTIONS') return route.fulfill({ status: 200, headers: cab, body: '' });
  const json = (o, extra) => route.fulfill({ status: 200, headers: Object.assign({ 'Content-Type': 'application/json' }, cab, extra || {}), body: JSON.stringify(o) });
  const p = u.pathname;
  if (p.startsWith('/auth/v1/user')) return json(USUARIO);
  if (p.startsWith('/auth/v1/token')) return json(SESSAO);
  if (p.startsWith('/auth/v1/logout')) return route.fulfill({ status: 204, headers: cab, body: '' });
  if (p.startsWith('/rest/v1/rpc/')) { let corpo = {}; try { corpo = req.postDataJSON() || {}; } catch (e) {} return json(respostaRpc(p.slice(13), corpo)); }
  if (p.startsWith('/rest/v1/')) {
    const tabela = p.slice(9);
    const unico = /vnd\.pgrst\.object/.test(req.headers()['accept'] || '');
    let linhas = [];
    if (tabela === 'usuarios') linhas = [PERFIL];
    if (tabela === 'notificacoes') { PEDIDOS.push(req.method() + ' notificacoes ' + u.search); linhas = AVISOS_TESTE.filter(a => u.search.indexOf(a.id) >= 0); }
    if (tabela === 'pessoas') { const id = (u.searchParams.get('id') || '').replace(/^eq\./, ''); linhas = PESSOAS.filter(x => !id || x.id === id); }
    if (unico) return linhas.length ? json(linhas[0]) : route.fulfill({ status: 406, headers: Object.assign({ 'Content-Type': 'application/json' }, cab), body: JSON.stringify({ code: 'PGRST116', message: 'sem linhas (banco simulado)' }) });
    return json(linhas, { 'Content-Range': '0-' + Math.max(0, linhas.length - 1) + '/' + linhas.length });
  }
  if (p.startsWith('/storage/')) return json([]);
  if (p.startsWith('/functions/')) return json({ ok: true });
  return route.fulfill({ status: 404, headers: cab, body: '' });
}


let falhas = 0;
const ok = (c, msg) => { console.log((c ? '  ✓ ' : '  ✗ ') + msg); if (!c) falhas++; };
const semente = ({ chave, sessao, uid, ag }) => { try { if (sessionStorage.getItem('__s')) return; sessionStorage.setItem('__s', '1');
  localStorage.setItem(chave, JSON.stringify(sessao)); localStorage.setItem('saga-sessao-conferida', JSON.stringify({ u: uid, ate: ag + 12 * 3600000, em: ag, semCorte: true }));
  localStorage.setItem('saga-ultima-atividade', String(ag)); } catch (e) {} };
async function contexto(nav, base, extra) {
  const ctx = await nav.newContext(Object.assign({ viewport: { width: 1280, height: 860 } }, extra || {}));
  await ctx.route(SUPA + '/**', rotearBanco);
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, body: '' }));
  await ctx.addInitScript(semente, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, ag: Date.now() });
  return ctx;
}
(async () => {
  const srv = await servidor(); const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const nav = await playwright.chromium.launch();
  try {
    console.log('1. manifest e telas');
    const m = JSON.parse(fs.readFileSync(path.join(RAIZ, 'manifest.webmanifest'), 'utf8'));
    ok(m.name === 'SAGA' && m.display === 'standalone' && m.icons.some(i => i.purpose === 'maskable') && m.icons.every(i => fs.existsSync(path.join(RAIZ, i.src))), 'manifest: nome SAGA, standalone, ícones existem (com maskable)');
    ok(fs.existsSync(path.join(RAIZ, 'icones/apple-touch-icon.png')), 'apple-touch-icon existe');
    const telas = fs.readdirSync(RAIZ).filter(f => f.endsWith('.html'));
    const sem = telas.filter(f => !/rel="manifest" href="manifest.webmanifest"/.test(fs.readFileSync(path.join(RAIZ, f), 'utf8')));
    ok(!sem.length, 'manifest ligado em todas as ' + telas.length + ' telas' + (sem.length ? ' (faltam: ' + sem.join(', ') + ')' : ''));
    const csps = new Set(telas.map(f => (fs.readFileSync(path.join(RAIZ, f), 'utf8').match(/<meta http-equiv="Content-Security-Policy"[^>]*>/) || [''])[0]));
    ok(csps.size === 1, 'CSP: o mesmo texto em todas as telas');
    const sw = fs.readFileSync(path.join(RAIZ, 'sw.js'), 'utf8');
    ok(!/addEventListener\(['"]fetch/.test(sw) && !/caches\./.test(sw), 'sw.js sem fetch e sem cache');

    console.log('2. Preferências › Avisos e sons (computador)');
    let ctx = await contexto(nav, base);
    await ctx.grantPermissions(['notifications'], { origin: base.slice(0, -1) });
    // assinatura SIMULADA (o Chromium de teste não alcança o serviço de push do Google; e sem janela ele diz sempre 'denied')
    await ctx.addInitScript(() => {
      try { Object.defineProperty(Notification, 'permission', { get: () => 'granted' }); Notification.requestPermission = async () => 'granted'; } catch (e) {}
      const k = new Uint8Array(65); k[0] = 4; for (let i = 1; i < 65; i++) k[i] = i;
      const b = u => btoa(String.fromCharCode.apply(null, u)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
      let sub = null;
      const falsa = opc => ({ endpoint: 'https://fcm.googleapis.com/fcm/send/teste-inventado', options: opc, unsubscribe: async () => { sub = null; return true; },
        toJSON: () => ({ endpoint: 'https://fcm.googleapis.com/fcm/send/teste-inventado', keys: { p256dh: b(k), auth: b(new Uint8Array(16).fill(7)) } }) });
      if (window.PushManager) { PushManager.prototype.subscribe = async function (o) { window.__chaveUsada = b(new Uint8Array(o.applicationServerKey)); sub = falsa(o); return sub; };
        PushManager.prototype.getSubscription = async function () { return sub; }; }
    });
    let pg = await ctx.newPage(); const erros = []; pg.on('pageerror', e => erros.push(String(e)));
    pg.on('console', c => { if (c.type() === 'error' && /push|sw\.js|SagaPush/i.test(c.text())) erros.push(c.text()); });
    await pg.goto(base + 'configuracoes_padrao_metalico.html?aba=preferencias');
    await pg.waitForSelector('#pushPainel', { state: 'attached', timeout: 15000 });
    await pg.evaluate(() => { const b = document.querySelector('[data-pr-ir="avisos"]'); if (b) b.click(); });
    await pg.waitForTimeout(600);
    ok(await pg.isVisible('#pushAtivar'), 'botão Ativar à vista');
    await pg.click('#pushAtivar');
    await pg.waitForFunction(() => /Ligadas neste aparelho/.test(document.getElementById('pushSituacao').textContent), null, { timeout: 15000 });
    const ass = PEDIDOS.find(x => x.startsWith('push_assinar'));
    ok(!!ass && /teste-inventado/.test(ass) && /"p_p256dh":"[A-Za-z0-9_-]{87}"/.test(ass) && /"p_auth":"[A-Za-z0-9_-]{22}"/.test(ass), 'Ativar guardou o aparelho no banco (endereço e chaves)');
    ok(await pg.evaluate(k => window.__chaveUsada === k, CHAVE_PUB), 'assinatura feita com a chave pública do SAGA');
    const reg = await pg.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration('./'); return r ? r.scope : null; });
    ok(reg === base, 'sw.js registrado no escopo do SAGA (' + reg + ')');
    ok(/este aparelho/.test(await pg.textContent('#pushAparelhos')), 'lista "Meus aparelhos" mostra este aparelho');
    await pg.click('#pushTeste');
    await pg.waitForFunction(() => /entregue ao serviço/.test(document.getElementById('pushTesteRes').textContent), null, { timeout: 15000 });
    if (process.env.PASTA_PRINT) { await pg.evaluate(() => document.getElementById('pushPainel').scrollIntoView()); await pg.waitForTimeout(300); await pg.screenshot({ path: path.join(process.env.PASTA_PRINT, 'push_computador.png') }); }
    ok(PEDIDOS.includes('push_teste'), 'Enviar um teste: pediu ao banco e mostrou "entregue"');
    await pg.click('#pushModo [data-modo="escolhidos"]');
    await pg.waitForSelector('[data-push-grupo="chat"]');
    const pref = PEDIDOS.filter(x => x.startsWith('push_preferencias_salvar')).pop() || '';
    ok(/escolhidos/.test(pref) && !/"notas"/.test(pref) && /"chat"/.test(pref), 'Escolher grupos: começa com os do sino (sem os desligados no sino) e salva');
    // push chegando ao sw.js (CDP) vira notificação
    await pg.evaluate(() => { window.__notifs = []; navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.saga === 'teste-notif') window.__notifs.push(e.data); }); });
    const cdp = await ctx.newCDPSession(pg);
    await cdp.send('ServiceWorker.enable');
    const vers = await new Promise(r => { cdp.on('ServiceWorker.workerRegistrationUpdated', e => { const x = e.registrations.find(y => y.scopeURL === base); if (x) r(x.registrationId); }); setTimeout(() => r(null), 3000); });
    if (vers) {
      await cdp.send('ServiceWorker.deliverPushMessage', { origin: base.slice(0, -1), registrationId: vers, data: JSON.stringify({ titulo: 'Tarefas', corpo: 'Tarefa inventada <b>x</b>', url: 'minhas_tarefas.html', tag: 'a-1' }) });
      await pg.waitForTimeout(800);
      const nots = await pg.evaluate(() => (window.__notifs || []).map(n => ({ t: n.t, b: n.o.body, u: n.o.data && n.o.data.url, i: n.o.icon })));
      ok(nots.length === 1 && nots[0].t === 'Tarefas' && nots[0].b === 'Tarefa inventada <b>x</b>' && /icones\/saga-192/.test(nots[0].i), 'push chegou ao sw.js e virou notificação (texto puro, ícone do SAGA)');
    } else ok(false, 'não achei o registro do service worker pelo CDP');
    await pg.click('#pushDesligarEste');
    await pg.waitForFunction(() => /Desligadas neste aparelho/.test(document.getElementById('pushSituacao').textContent), null, { timeout: 10000 });
    ok(PEDIDOS.some(x => x === 'push_desativar a1'), 'Desligar neste aparelho: desativa no banco (não apaga)');
    // toque numa notificação com o SAGA aberto: mensagem push-abrir
    await pg.evaluate(() => navigator.serviceWorker.dispatchEvent(new MessageEvent('message', { data: { saga: 'push-abrir', url: 'minhas_tarefas.html' } })));
    await pg.waitForURL(/minhas_tarefas\.html/, { timeout: 10000 });
    ok(true, 'toque com o SAGA aberto: foi para a tela do aviso na mesma janela');
    ok(!erros.length, 'sem erro de JavaScript' + (erros.length ? ': ' + erros.join(' | ') : ''));
    await ctx.close();

    console.log('3. chegou pela notificação com o SAGA fechado (?saga_aviso=)');
    ctx = await contexto(nav, base); pg = await ctx.newPage(); let abas = 0; ctx.on('page', () => abas++);
    await pg.goto(base + 'minhas_tarefas.html?saga_aviso=' + AVISOS_TESTE[0].id);
    await pg.waitForURL(/minhas_tarefas\.html\?tarefa=t1/, { timeout: 15000 });
    ok(abas === 0, 'abriu a tarefa do aviso na MESMA janela (sem aba nova)');
    ok(PEDIDOS.some(x => /PATCH notificacoes/.test(x)), 'aviso marcado como lido no sino');
    await ctx.close();

    console.log('4. permissão negada e iPhone fora do app');
    ctx = await contexto(nav, base); await ctx.addInitScript(() => { try { Object.defineProperty(Notification, 'permission', { get: () => 'denied' }); } catch (e) {} });
    pg = await ctx.newPage(); await pg.goto(base + 'configuracoes_padrao_metalico.html?aba=preferencias');
    await pg.waitForFunction(() => /bloqueadas/.test((document.getElementById('pushSituacao') || {}).textContent || ''), null, { timeout: 15000 });
    ok(true, 'permissão negada: aviso vermelho com como liberar');
    await ctx.close();
    ctx = await contexto(nav, base, Object.assign({}, playwright.devices['iPhone 13'])); pg = await ctx.newPage();
    await pg.goto(base + 'configuracoes_padrao_metalico.html?aba=preferencias');
    await pg.waitForFunction(() => /Adicionar à Tela de Início/.test((document.getElementById('pushSituacao') || {}).textContent || ''), null, { timeout: 15000 });
    ok(await pg.evaluate(() => document.getElementById('pushAtivar').hidden), 'iPhone no Safari (fora do app): passo a passo de instalar, sem o Ativar');
    const largura = await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
    ok(largura, 'celular: sem rolar para o lado');
    if (process.env.PASTA_PRINT) { await pg.evaluate(() => { const b = document.querySelector('[data-pr-ir="avisos"]'); if (b) b.click(); }); await pg.waitForTimeout(500);
      await pg.evaluate(() => document.getElementById('pushPainel').scrollIntoView()); await pg.waitForTimeout(300);
      await pg.screenshot({ path: path.join(process.env.PASTA_PRINT, 'push_iphone.png') }); }
    await ctx.close();
  } catch (e) { console.error(e); falhas++; }
  await nav.close(); srv.close();
  console.log(falhas ? 'FALHOU (' + falhas + ')' : 'PASSOU');
  process.exit(falhas ? 1 : 0);
})();
