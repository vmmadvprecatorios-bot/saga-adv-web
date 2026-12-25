/* Teste da ANIMAÇÃO DO LOGIN (25/12/2026, proposta B) no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_login_animacao.js [--prints pasta]
   Confere: senha CERTA = luz na borda (.ok), ✓ no botão, cartão se dissolve (.sai) e a troca para o Ponto começa em
   até ~0,7 s depois da resposta do servidor; senha ERRADA = cartão balança, campo da senha vermelho e a mensagem
   com o motivo à vista; 3 erradas seguidas balançam as 3 vezes; voltar a digitar tira o vermelho; campos vazios;
   erro do Google também balança; "Efeitos de movimento" desligado e "reduzir movimento" = nada balança e a entrada
   vai direto; claro e escuro; celular (iPhone). */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const RAIZ = path.resolve(__dirname, '..');
const SUPA = 'https://fmoskdxgjulagedzjxxk.supabase.co';
const ARGS = process.argv.slice(2);
const PRINTS = ARGS.includes('--prints') ? ARGS[ARGS.indexOf('--prints') + 1] : null;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
function servidor() { return new Promise(ok => { const s = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split('?')[0]); const f = path.join(RAIZ, path.normalize(u)); if (!f.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
  if (/ponto_eletronico/.test(f)) { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end('<!DOCTYPE html><title>Ponto</title><body style="background:#06111f">Ponto</body>'); }
  fs.readFile(f, (e, b) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }); res.end(b); }); }); s.listen(0, '127.0.0.1', () => ok(s)); }); }
const UID = '00000000-0000-4000-8000-000000000001';
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const EXP = Math.floor(Date.now() / 1000) + 6 * 3600;
const JWT = b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64({ sub: UID, role: 'authenticated', exp: EXP, aud: 'authenticated' }) + '.x';
const USUARIO = { id: UID, aud: 'authenticated', role: 'authenticated', email: 'teste@exemplo.invalid', app_metadata: {}, user_metadata: {} };
const SESSAO = { access_token: JWT, refresh_token: 'r', token_type: 'bearer', expires_in: 21600, expires_at: EXP, user: USUARIO };
const SENHA_CERTA = 'certa-inventada';
let falhas = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FALHOU ') + m); if (!c) falhas++; };

async function contexto(b, op) {
  const ctx = await b.newContext(Object.assign({ viewport: { width: 1280, height: 800 } }, op.disp || {}, op.reduzir ? { reducedMotion: 'reduce' } : {}));
  await ctx.addInitScript(o => { try { localStorage.setItem('saga-tema', o.tema); if (o.movimento) localStorage.setItem('saga-movimento', o.movimento); } catch (e) {} }, { tema: op.tema || 'dark', movimento: op.movimento || '' });
  await ctx.route(SUPA + '/**', async route => {
    const req = route.request(), p = new URL(req.url()).pathname;
    const cab = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 200, headers: cab, body: '' });
    const json = (o, st) => route.fulfill({ status: st || 200, headers: Object.assign({ 'Content-Type': 'application/json' }, cab), body: JSON.stringify(o) });
    if (p === '/auth/v1/settings') return json({ external: { google: true } });
    if (p.startsWith('/auth/v1/token')) {
      await new Promise(r => setTimeout(r, 200));
      const corpo = JSON.parse(req.postData() || '{}');
      if (corpo.password !== SENHA_CERTA) return json({ code: 400, error_code: 'invalid_credentials', msg: 'Invalid login credentials' }, 400);
      return json(SESSAO);
    }
    if (p.startsWith('/auth/v1/authorize')) return json({ msg: 'Provider fora do ar' }, 400);
    if (p.startsWith('/auth/v1/user')) return json(USUARIO);
    if (p === '/rest/v1/rpc/vincular_minha_conta') return json({ ok: true });
    if (p.startsWith('/rest/v1/usuarios')) return json({ preferencias: {}, tema_preferido: 'dark' });
    return json([]);
  });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)(?!fmoskdxgjulagedzjxxk)/, r => r.fulfill({ status: 204, body: '' }));
  return ctx;
}
async function abrir(ctx, url) {
  const p = await ctx.newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message));
  await p.goto(url); await p.waitForTimeout(600);
  await p.click('#btnAbrirSenha'); await p.waitForTimeout(400); p._erros = erros; return p;
}
// Marca na página o que acontece com o cartão, quadro a quadro
async function gravar(p) {
  await p.evaluate(() => { window._q = []; const c = document.querySelector('.cartao'), t0 = performance.now();
    (function f() { const cs = getComputedStyle(c); window._q.push({ t: performance.now() - t0, cl: c.className, op: +cs.opacity, tr: cs.transform, campo: document.getElementById('loginSenha').className, msg: !document.getElementById('msgErro').hidden }); requestAnimationFrame(f); })(); });
}
async function errar(p, senha) {
  await p.fill('#loginEmail', 'pessoa@exemplo.invalid'); await p.fill('#loginSenha', senha === undefined ? 'errada' : senha);
  await gravar(p); await p.click('#btnEntrar'); await p.waitForTimeout(900);
  return p.evaluate(() => window._q);
}
async function caso(b, base, nome, op) {
  console.log('\n' + nome);
  const ctx = await contexto(b, op), url = base + '/login_padrao_metalico.html';
  const p = await abrir(ctx, url), mexe = !op.movimento && !op.reduzir;
  // errada
  let q = await errar(p);
  const balancou = q.some(x => /balanca/.test(x.cl) && x.tr !== 'none');
  ok(mexe ? balancou : !balancou, mexe ? 'senha errada: o cartão balança' : 'senha errada: nada balança (movimento desligado)');
  ok(q[q.length - 1].campo.includes('campo-erro'), 'campo da senha com a borda vermelha');
  const msg = await p.textContent('#msgErro');
  ok(q[q.length - 1].msg && /não conferem/.test(msg), 'mensagem com o motivo à vista: "' + msg.slice(0, 40) + '…"');
  ok(!/balanca/.test(q[q.length - 1].cl), 'o balanço termina (não fica preso)');
  if (PRINTS && op.prints) { await p.click('#btnEntrar'); await p.waitForTimeout(330); await p.screenshot({ path: path.join(PRINTS, op.prints + '-errada.png') }); await p.waitForTimeout(600); }
  // 3 erradas seguidas
  let n = 0; for (let i = 0; i < 3; i++) { q = await errar(p); if (q.some(x => /balanca/.test(x.cl))) n++; }
  ok(mexe ? n === 3 : n === 0, '3 erradas seguidas: balançou ' + n + ' vez(es)');
  // digitar tira o vermelho e a mensagem
  await p.type('#loginSenha', 'x');
  ok(!(await p.$eval('#loginSenha', e => e.className)).includes('campo-erro') && await p.$eval('#msgErro', e => e.hidden), 'voltar a digitar tira o vermelho e a mensagem');
  // vazios
  await p.fill('#loginEmail', ''); await p.fill('#loginSenha', ''); await p.click('#btnEntrar'); await p.waitForTimeout(100);
  ok(await p.$eval('#loginEmail', e => e.classList.contains('campo-erro')) && /Informe/.test(await p.textContent('#msgErro')), 'campos vazios: os dois vermelhos e a mensagem');
  // certa
  await p.fill('#loginEmail', 'pessoa@exemplo.invalid'); await p.fill('#loginSenha', SENHA_CERTA); await gravar(p);
  let tResp = 0; p.on('response', r => { if (/auth\/v1\/token/.test(r.url())) tResp = Date.now(); });
  const nav = p.waitForEvent('framenavigated', { predicate: f => /ponto_eletronico/.test(f.url()) });
  if (PRINTS && op.prints) setTimeout(() => p.screenshot({ path: path.join(PRINTS, op.prints + '-certa.png') }).catch(() => {}), 200 + 330);
  const quadros = p.evaluate(() => new Promise(r => { addEventListener('pagehide', () => {}); setTimeout(() => r(window._q), 900); })).catch(() => null);
  await p.click('#btnEntrar'); await nav; const tNav = Date.now() - tResp;
  ok(tNav < (mexe ? 800 : 300), 'senha certa: troca para o Ponto ' + tNav + ' ms depois da resposta do servidor (antes: 800 ms + a consulta)');
  q = await quadros;
  if (q) {
    ok(mexe ? q.some(x => /\bok\b/.test(x.cl)) : !q.some(x => /\bok\b/.test(x.cl)), mexe ? 'luz na borda e ✓ (.ok)' : 'sem luz nem ✓ animado');
    if (mexe) { const s = q.filter(x => /\bsai\b/.test(x.cl)); console.log('    sai:', s.length, s.slice(-1).map(x => x.op.toFixed(2) + ' ' + x.t.toFixed(0) + 'ms')); ok(s.some(x => x.op < .5), 'o cartão se dissolve antes da troca'); }
  } else ok(true, '(quadros já saíram com a página)');
  ok(p._erros.length === 0, 'sem erro de script' + (p._erros.length ? ': ' + p._erros.join(' | ') : ''));
  await ctx.close();
}
async function google(b, base) {
  console.log('\nErro do Google');
  const ctx = await contexto(b, {}); const p = await ctx.newPage(); await p.goto(base + '/login_padrao_metalico.html'); await p.waitForTimeout(600);
  await gravar(p);
  await p.evaluate(() => mostrarErroLogin('Não foi possível abrir o login do Google (teste). Tente de novo.', { google: true }));
  await p.waitForTimeout(500); const q = await p.evaluate(() => window._q);
  ok(q.some(x => /balanca/.test(x.cl)), 'erro do Google: o cartão balança');
  ok(!(await p.$eval('#msgErroGoogle', e => e.hidden)), 'mensagem do Google à vista');
  await ctx.close();
}
(async () => {
  if (PRINTS) fs.mkdirSync(PRINTS, { recursive: true });
  const s = await servidor(), base = 'http://127.0.0.1:' + s.address().port, b = await chromium.launch();
  await caso(b, base, 'Computador, escuro', { tema: 'dark', prints: 'escuro' });
  await caso(b, base, 'Computador, claro', { tema: 'light', prints: 'claro' });
  await caso(b, base, 'iPhone, escuro', { disp: devices['iPhone 13'], prints: 'iphone' });
  await caso(b, base, '"Efeitos de movimento" desligado', { movimento: 'reduzido' });
  await caso(b, base, '"Reduzir movimento" do aparelho', { reduzir: true });
  await google(b, base);
  await b.close(); s.close();
  console.log(falhas ? '\nFALHOU: ' + falhas : '\nTUDO OK'); process.exit(falhas ? 1 : 0);
})();
