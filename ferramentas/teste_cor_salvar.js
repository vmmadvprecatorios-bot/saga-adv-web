/* Teste da BARRA "Prévia: a cor ainda não foi salva" (01/01/2027, Dr. Victor, como no App da Vida) no Chromium com o Supabase SIMULADO.
   node ferramentas/teste_cor_salvar.js [--prints <pasta>]
   Confere (computador escuro, claro, Vidro claro com foto e iPhone): (1) nenhum pai da barra corta o sticky (overflow); (2) tocar numa cor
   mostra a barra NA HORA, presa embaixo da área visível (não lá no fim da grade), opaca, sem escurecer nem travar a tela (não é janela);
   (3) Salvar grava (salvarPreferencias) e a barra some; Cancelar volta para a cor salva e some; tocar de novo na cor salva também some;
   (4) Normal/Vidro também mostra a barra; escondida fica com inert; no iPhone numa linha só, com botões de 40 px; sem rolar para o lado. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const RAIZ = path.resolve(__dirname, '..');
const SUPA = 'https://fmoskdxgjulagedzjxxk.supabase.co';
const ARGS = process.argv.slice(2);
const PRINTS = ARGS.includes('--prints') ? ARGS[ARGS.indexOf('--prints') + 1] : null;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.txt': 'text/plain', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
function servidor() { return new Promise(ok => { const s = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split('?')[0]); const f = path.join(RAIZ, path.normalize(u === '/' ? '/index.html' : u)); if (!f.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, b) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }); res.end(b); }); }); s.listen(0, '127.0.0.1', () => ok(s)); }); }
const UID = '00000000-0000-4000-8000-000000000001';
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const EXP = Math.floor(Date.now() / 1000) + 6 * 3600;
const JWT = b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64({ sub: UID, role: 'authenticated', exp: EXP, aud: 'authenticated', session_id: 's' }) + '.x';
const USUARIO = { id: UID, aud: 'authenticated', role: 'authenticated', email: 'teste@exemplo.invalid', app_metadata: {}, user_metadata: {} };
const SESSAO = { access_token: JWT, refresh_token: 'r', token_type: 'bearer', expires_in: 21600, expires_at: EXP, user: USUARIO };
const EU = '33333333-3333-4333-8333-333333333333';
const FOTO = 'data:image/svg+xml;base64,' + Buffer.from("<svg xmlns='http://www.w3.org/2000/svg' width='800' height='450'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#9ec5ff'/><stop offset='1' stop-color='#f4d9b0'/></linearGradient></defs><rect width='800' height='450' fill='url(#g)'/><circle cx='620' cy='120' r='70' fill='#fff8e0'/></svg>").toString('base64');
let COR = 'azul', GRAVOU = [];
const perfil = () => ({ id: EU, auth_user_id: UID, nome_completo: 'Pessoa de Teste', email: 'teste@exemplo.invalid', eh_administrador: true, ativo: true, preferencias: { cor: COR } });
const PERMS = (() => { const t = fs.readFileSync(path.join(RAIZ, 'saga_ui.js'), 'utf8'); return [...new Set((t.match(/'[a-z_]+\.[a-z_]+'/g) || []).map(x => x.slice(1, -1)))]; })();
function rpc(nome, corpo) {
  switch (nome) {
    case 'saga_inicio': { const p = perfil(); return { perfil: p, permissoes: PERMS, equipe: [{ id: p.id, nome_completo: p.nome_completo, ativo: true, tem_login: true }], cores: null, marca: null, temas_regra: { todos: true } }; }
    case 'temas_regra': return { todos: true };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'acesso_verificar': return { ok: true };
    case 'minhas_permissoes': return PERMS;
    case 'verificar_permissao': return true;
    case 'eh_admin_sistema': return true;
    case 'meu_perfil_id': return EU;
    default: return null;
  }
}
async function rotear(route) {
  const req = route.request(), u = new URL(req.url()), p = u.pathname;
  const cab = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Access-Control-Expose-Headers': 'Content-Range' };
  if (req.method() === 'OPTIONS') return route.fulfill({ status: 200, headers: cab, body: '' });
  const json = (o, extra) => route.fulfill({ status: 200, headers: Object.assign({ 'Content-Type': 'application/json' }, cab, extra || {}), body: JSON.stringify(o) });
  if (p.startsWith('/auth/v1/user')) return json(USUARIO);
  if (p.startsWith('/auth/v1/token')) return json(SESSAO);
  if (p.startsWith('/rest/v1/rpc/')) { let c = {}; try { c = JSON.parse(req.postData() || '{}'); } catch (e) {} return json(rpc(p.slice(13), c)); }
  if (p.startsWith('/rest/v1/')) {
    const t = p.slice(9), unico = /vnd\.pgrst\.object/.test(req.headers()['accept'] || '');
    if (t === 'usuarios' && (req.method() === 'PATCH' || req.method() === 'POST')) { try { GRAVOU.push(JSON.parse(req.postData() || '{}')); } catch (e) {} const r = [perfil()]; return unico ? json(r[0]) : json(r); }
    let l = t === 'usuarios' ? [perfil()] : [];
    const sel = u.searchParams.get('select'); if (sel && sel !== '*') { const cols = sel.split(','); l = l.map(o => { const n = {}; cols.forEach(c => { if (c in o) n[c] = o[c]; }); return n; }); }
    if (unico) return l.length ? json(l[0]) : route.fulfill({ status: 406, headers: Object.assign({ 'Content-Type': 'application/json' }, cab), body: JSON.stringify({ code: 'PGRST116', message: 'sem linhas' }) });
    return json(l, { 'Content-Range': '0-' + Math.max(0, l.length - 1) + '/' + l.length });
  }
  if (p.startsWith('/storage/')) return json([]);
  return json({ ok: true });
}
function sessao({ chave, sessao, uid, ag, cor, claro, foto }) {
  try { if (sessionStorage.getItem('__s')) return; sessionStorage.setItem('__s', '1');
    localStorage.setItem(chave, JSON.stringify(sessao)); localStorage.setItem('saga-sessao-conferida', JSON.stringify({ u: uid, ate: ag + 12 * 3600000, em: ag, semCorte: true }));
    localStorage.setItem('saga-ultima-atividade', String(ag)); localStorage.setItem('saga-tema', claro ? 'light' : 'dark'); localStorage.setItem('saga-cor-salva', cor); localStorage.setItem('saga-cor', cor);
    if (foto) { localStorage.setItem('saga-vidro-fundo', 'imagem'); localStorage.setItem('saga-vidro-imagem', foto); } } catch (e) {}
}
let falhas = 0;
const ok = (c, m) => { console.log((c ? '  ok   ' : '  FALHOU ') + m); if (!c) falhas++; };
async function rodada(browser, base, nome, opc, conf) {
  console.log('\n== ' + nome);
  COR = conf.cor; GRAVOU = [];
  const ctx = await browser.newContext(opc);
  await ctx.route(SUPA + '/**', rotear);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)(?!fmoskdxgjulagedzjxxk)/, r => r.fulfill({ status: 204, body: '' }));
  await ctx.addInitScript(sessao, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, ag: Date.now(), cor: conf.cor, claro: conf.claro, foto: conf.foto ? FOTO : null });
  const page = await ctx.newPage(); const erros = [];
  page.on('pageerror', e => erros.push(e.message)); page.on('dialog', d => d.dismiss());
  await page.goto(base + '/configuracoes_padrao_metalico.html?aba=preferencias', { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelectorAll('#prCor [data-cor]').length > 4, null, { timeout: 20000 });
  await page.waitForTimeout(1200);
  const W = '#prCorSalvarWrap';
  const est = () => page.evaluate(w => { const e = document.querySelector(w), r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    return { mostrar: e.classList.contains('mostrar'), inert: e.hasAttribute('inert'), op: +cs.opacity, top: r.top, bottom: r.bottom, h: r.height, vh: innerHeight, pos: cs.position, bg: cs.backgroundColor,
      janela: !!(window.sagaJanelaAberta && window.sagaJanelaAberta()), cor: document.documentElement.getAttribute('data-cor') || 'azul', larg: document.documentElement.scrollWidth <= innerWidth + 1,
      linhas: Math.round(r.height), bot: [...e.querySelectorAll('button')].map(b => Math.round(b.getBoundingClientRect().height)) }; }, W);
  // 1) nenhum pai corta o sticky
  const corta = await page.evaluate(w => { const out = []; let e = document.querySelector(w).parentElement; while (e && e !== document.documentElement) { const cs = getComputedStyle(e); if (/(hidden|auto|scroll|clip)/.test(cs.overflowX + cs.overflowY) && e !== document.body) out.push((e.id || e.className || e.tagName) + ':' + cs.overflowY); e = e.parentElement; } return out; }, W);
  ok(!corta.length, 'nenhum pai da barra corta o sticky' + (corta.length ? ': ' + corta.join(', ') : ''));
  let s = await est();
  ok(!s.mostrar && s.inert && s.op === 0, 'começa escondida, com inert');
  // 2) tocar numa cor longe do fim: a barra aparece presa embaixo da área visível
  const alvo = page.locator('#prCor [data-familia="grafite"]');
  await alvo.scrollIntoViewIfNeeded(); await page.evaluate(() => window.scrollBy(0, -80));
  await alvo.click({ position: { x: 20, y: 14 } }); await page.waitForTimeout(450);
  s = await est();
  ok(s.mostrar && !s.inert && s.op > 0.99, 'tocar numa cor mostra a barra na hora (sem inert)');
  ok(s.pos === 'sticky' && s.bottom <= s.vh - 8 && s.bottom >= s.vh - 60, 'barra presa embaixo da área visível (embaixo em ' + Math.round(s.bottom) + ' de ' + s.vh + ')');
  ok(!/rgba\(.*,\s*0(\.\d+)?\)$/.test(s.bg) && s.bg !== 'transparent', 'fundo opaco (' + s.bg + ')');
  ok(!s.janela, 'não é janela: a tela de trás não trava');
  ok(s.cor.indexOf('grafite') >= 0, 'prévia aplicada (' + s.cor + ')');
  ok(s.larg, 'sem rolar para o lado');
  if (conf.cel) ok(s.linhas <= 56 && s.bot.every(h => h >= 40), 'celular: uma linha só (' + s.linhas + ' px) e botões de 40 px (' + s.bot.join(',') + ')');
  if (PRINTS) await page.screenshot({ path: path.join(PRINTS, 'barra_' + conf.arq + '.png') });
  // rolar até o fim da grade: a barra para no fim e não cobre o último cartão
  await page.evaluate(() => { const g = document.getElementById('prCor'); window.scrollTo(0, g.getBoundingClientRect().bottom + scrollY - innerHeight + 200); });
  await page.waitForTimeout(200);
  const cobre = await page.evaluate(w => { const b = document.querySelector(w).getBoundingClientRect(), cs = [...document.querySelectorAll('#prCor [data-cor]')], u = cs[cs.length - 1].getBoundingClientRect(); return b.top < u.bottom - 1 && b.bottom > u.top; }, W);
  ok(!cobre, 'no fim da grade a barra não cobre o último cartão');
  // 3) Cancelar volta para a cor salva
  await page.click('#prCorDesfazer'); await page.waitForTimeout(450);
  s = await est();
  ok(!s.mostrar && s.inert && s.cor === conf.cor, 'Cancelar: volta para ' + conf.cor + ' e a barra some');
  // tocar de novo na cor salva some; Normal/Vidro também mostra
  const fam = conf.cor.replace(/^vidro-/, '');
  await page.locator('#prCor [data-familia="grafite"]').click({ position: { x: 20, y: 14 } }); await page.waitForTimeout(350);
  await page.locator('#prCor [data-familia="' + fam + '"]').click({ position: { x: 20, y: 14 } }); await page.waitForTimeout(450);
  const vv = await page.evaluate(f => { const b = document.querySelector('#prCor [data-familia="' + f + '"]'); return b.dataset.cor; }, fam);
  s = await est();
  ok(vv !== conf.cor || !s.mostrar, 'tocar de novo na cor salva: a barra some');
  const outra = conf.cor.indexOf('vidro-') === 0 ? 'normal' : 'vidro';
  await page.locator('#prCor [data-familia="' + fam + '"] [data-versao="' + outra + '"]').click(); await page.waitForTimeout(450);
  s = await est(); ok(s.mostrar, 'trocar Normal/Vidro também mostra a barra');
  // 4) Salvar grava e some
  await page.click('#prCorSalvar'); await page.waitForTimeout(900);
  s = await est();
  ok(!s.mostrar && s.inert, 'Salvar: a barra some');
  ok(GRAVOU.some(g => g && g.preferencias && g.preferencias.cor) || await page.evaluate(() => localStorage.getItem('saga-cor-salva')) !== conf.cor, 'Salvar grava a cor (conta/navegador)');
  ok(!erros.length, 'sem erro de JavaScript' + (erros.length ? ': ' + erros.join(' | ') : ''));
  await ctx.close();
}
(async () => {
  if (PRINTS) fs.mkdirSync(PRINTS, { recursive: true });
  const s = await servidor(), base = 'http://127.0.0.1:' + s.address().port;
  const browser = await chromium.launch();
  const pc = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: PRINTS ? 2 : 1 };
  try {
    await rodada(browser, base, 'computador escuro', pc, { cor: 'azul', arq: 'escuro' });
    await rodada(browser, base, 'computador claro', pc, { cor: 'azul', claro: true, arq: 'claro' });
    await rodada(browser, base, 'Vidro claro com foto', pc, { cor: 'vidro-azul', claro: true, foto: true, arq: 'vidro_foto' });
    await rodada(browser, base, 'iPhone', Object.assign({}, devices['iPhone 13']), { cor: 'azul', cel: true, arq: 'iphone' });
  } finally { await browser.close(); s.close(); }
  console.log(falhas ? '\nFALHOU: ' + falhas : '\nTUDO CERTO');
  process.exit(falhas ? 1 : 0);
})();
