#!/usr/bin/env node
/* TESTE DA COR DO LOGIN (26/12/2026, Dr. Victor: "a tela de login na mesma cor do tema que a pessoa usa").
   Chromium + Supabase SIMULADO (nada sai para a internet). Para cada cor do SAGA, claro e escuro (e no Vidro também
   com FOTO inventada e véu Nenhum), abre o login com a escolha guardada no navegador e confere:
     - a cor já vale ANTES do 1º desenho (o <html> nasce com a cor, o fundo e o claro/escuro certos);
     - nenhum pedido ao banco além da conferência do Google (/auth/v1/settings) antes de entrar;
     - contraste de cada texto à vista contra o que está atrás (mínimo 4,5; texto grande 3), com a parte da senha aberta;
     - sem escolha guardada = Azul (escuro);
     - celular (iPhone) com Vidro claro e foto.
     node ferramentas/teste_login_cores.js [--so=azul,vidro-rubi] [--prints=pasta] [--rapido] */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const RAIZ = path.resolve(__dirname, '..');
const SUPA = 'https://fmoskdxgjulagedzjxxk.supabase.co';
const arg = n => ((process.argv.find(a => a.startsWith('--' + n + '=')) || '').split('=').slice(1).join('=') || '');
const SO = arg('so').split(',').filter(Boolean), PRINTS = arg('prints'), RAPIDO = process.argv.includes('--rapido');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
function servidor() { return new Promise(ok => { const s = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split('?')[0]); const f = path.join(RAIZ, path.normalize(u)); if (!f.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, b) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }); res.end(b); }); }); s.listen(0, '127.0.0.1', () => ok(s)); }); }
// as funções de medida do auditar_contraste.js (as mesmas, lidas do arquivo)
const AUD = fs.readFileSync(path.join(__dirname, 'auditar_contraste.js'), 'utf8');
const lerTextos = (0, eval)('(' + AUD.slice(AUD.indexOf('function lerTextos()'), AUD.indexOf('// 2) no navegador')) + ')');
const comparar = (0, eval)('(' + AUD.slice(AUD.indexOf('async function comparar('), AUD.indexOf('const SEM_LETRA')) + ')');
const SEM_LETRA = (0, eval)(AUD.slice(AUD.indexOf("const SEM_LETRA = ") + 18, AUD.indexOf('\n', AUD.indexOf('const SEM_LETRA = '))).replace(/;\s*$/, ''));
// foto inventada com partes claras e escuras
const FOTO = 'data:image/svg+xml;base64,' + Buffer.from("<svg xmlns='http://www.w3.org/2000/svg' width='1600' height='900'><defs><linearGradient id='c' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#7fb2e8'/><stop offset='.55' stop-color='#f6d8a8'/><stop offset='1' stop-color='#2c3e2a'/></linearGradient></defs><rect width='1600' height='900' fill='url(#c)'/><circle cx='1200' cy='220' r='120' fill='#fff8e0'/><path d='M0 700 L400 420 L700 640 L1000 380 L1600 720 L1600 900 L0 900Z' fill='#1d2b1c'/><rect x='0' y='780' width='1600' height='120' fill='#e9f2ff' opacity='.8'/></svg>").toString('base64');
const CORES = (() => { const t = fs.readFileSync(path.join(RAIZ, 'saga_login_tema.js'), 'utf8'); return [...t.matchAll(/^"([a-z-]+)":\{"v":(\d)/gm)].map(m => ({ id: m[1], vidro: m[2] === '1' })); })();
let falhas = 0; const ok = (c, m) => { if (!c) { console.log('  FALHOU ' + m); falhas++; } return c; };

async function caso(nav, base, nome, ls, op) {
  op = op || {};
  const ctx = await nav.newContext(op.celular ? Object.assign({}, devices['iPhone 13']) : { viewport: { width: 1280, height: 860 }, deviceScaleFactor: PRINTS ? 2 : 1 });
  await ctx.addInitScript(o => { try { localStorage.clear(); Object.keys(o).forEach(k => localStorage.setItem(k, o[k])); } catch (e) {}
    // o que o <html> tem no instante em que o <body> nasce (antes do 1º desenho)
    new MutationObserver((l, mo) => { if (document.body) { mo.disconnect(); const h = document.documentElement; window._nasce = { cor: h.getAttribute('data-login-cor'), tema: h.getAttribute('data-theme'), fundo: h.style.background, foto: h.classList.contains('login-foto'), pb: h.classList.contains('login-pb'), metal: h.classList.contains('login-metal') }; } }).observe(document, { childList: true, subtree: true });
  }, ls);
  const banco = [];
  await ctx.route(SUPA + '/**', r => { const u = new URL(r.request().url()).pathname; if (r.request().method() !== 'OPTIONS') banco.push(u);
    return r.fulfill({ status: 200, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }, body: u === '/auth/v1/settings' ? '{"external":{"google":true}}' : '[]' }); });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)(?!fmoskdxgjulagedzjxxk)/, r => r.abort());
  const p = await ctx.newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message));
  await p.goto(base + 'login_padrao_metalico.html'); await p.waitForTimeout(700);
  await p.click('#btnAbrirSenha'); await p.waitForTimeout(500);
  const nasce = await p.evaluate(() => window._nasce);
  const r = { nome, nasce, erros, banco: banco.filter(u => u !== '/auth/v1/settings') };
  if (PRINTS && op.print) await p.screenshot({ path: path.join(PRINTS, op.print + '.png') });
  if (!op.semContraste) {
    await p.addStyleTag({ content: '*{transition:none!important;animation:none!important}#fx{display:none!important}' }); await p.waitForTimeout(100);
    const itens = await p.evaluate(lerTextos);
    const st = await p.addStyleTag({ content: SEM_LETRA }); await p.waitForTimeout(80);
    const png = (await p.screenshot({ scale: 'css' })).toString('base64'); await st.evaluate(e => e.remove());
    r.medidas = await p.evaluate(comparar, [png, itens]);
  }
  await ctx.close(); return r;
}
function conferir(r, esperado) {
  const n = r.nasce || {};
  ok(n.cor === esperado.cor, r.nome + ': nasce com a cor ' + esperado.cor + ' (veio ' + n.cor + ')');
  ok(n.tema === esperado.tema, r.nome + ': nasce no ' + esperado.tema + ' (veio ' + n.tema + ')');
  ok(!!n.fundo, r.nome + ': fundo posto antes do 1º desenho');
  if (esperado.foto != null) ok(n.foto === esperado.foto, r.nome + ': foto ' + (esperado.foto ? 'à vista' : 'ausente'));
  if (esperado.pb) ok(n.pb, r.nome + ': preto e branco já no 1º desenho');
  if (esperado.metal) ok(n.metal, r.nome + ': metalizado já no 1º desenho');
  ok(!r.erros.length, r.nome + ': sem erro na tela ' + (r.erros[0] || ''));
  ok(!r.banco.length, r.nome + ': nenhum pedido ao banco antes de entrar ' + r.banco.join(' '));
  (r.medidas || []).filter(m => m.contraste < m.minimo).forEach(m => ok(false, r.nome + ': contraste ' + m.contraste + ' < ' + m.minimo + ' em ' + m.el + ' "' + m.txt + '"'));
  return r.medidas ? Math.min(...r.medidas.map(m => m.contraste / m.minimo)) : null;
}

(async () => {
  if (PRINTS) fs.mkdirSync(PRINTS, { recursive: true });
  const srv = await servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/', nav = await chromium.launch();
  let lista = CORES.filter(c => !SO.length || SO.includes(c.id)); if (RAPIDO) lista = lista.filter(c => /^(azul|vidro-azul|grafite|rubi|vidro-ouro|pb|vidro-pb|onix|lavanda|vidro-lima)$/.test(c.id));
  let pior = { v: 99 };
  const nota = (r, v) => { if (v != null && v < pior.v) pior = { v, nome: r.nome }; };
  // sem escolha guardada = Azul escuro
  let r = await caso(nav, base, 'sem escolha', {}); nota(r, conferir(r, { cor: 'azul', tema: 'dark', foto: false }));
  for (const c of lista) {
    for (const tema of ['dark', 'light']) {
      r = await caso(nav, base, c.id + ' ' + tema, { 'saga-cor-salva': c.id, 'saga-tema': tema }); nota(r, conferir(r, { cor: c.id, tema, foto: false }));
      if (c.vidro) {
        r = await caso(nav, base, c.id + ' ' + tema + ' foto', { 'saga-cor-salva': c.id, 'saga-tema': tema, 'saga-vidro-fundo': 'imagem', 'saga-vidro-imagem': FOTO });
        nota(r, conferir(r, { cor: c.id, tema, foto: true }));
      }
    }
    process.stdout.write('.');
  }
  console.log('');
  r = await caso(nav, base, 'metalizado', { 'saga-cor-salva': 'rubi', 'saga-tema': 'dark', 'saga-metal-cores': '{"rubi":true}' }); nota(r, conferir(r, { cor: 'rubi', tema: 'dark', metal: true }));
  r = await caso(nav, base, 'preto e branco', { 'saga-cor-salva': 'vidro-pb', 'saga-tema': 'light', 'saga-vidro-fundo': 'imagem', 'saga-vidro-imagem': FOTO }); nota(r, conferir(r, { cor: 'vidro-pb', tema: 'light', pb: true, foto: true }));
  r = await caso(nav, base, 'celular vidro claro foto', { 'saga-cor-salva': 'vidro-azul', 'saga-tema': 'light', 'saga-vidro-fundo': 'imagem', 'saga-vidro-imagem': FOTO }, { celular: true }); nota(r, conferir(r, { cor: 'vidro-azul', tema: 'light', foto: true }));
  r = await caso(nav, base, 'cor que não existe', { 'saga-cor-salva': 'xyz' }); nota(r, conferir(r, { cor: 'azul', tema: 'dark' }));
  if (PRINTS) {
    const P = [['azul-escuro', { 'saga-cor-salva': 'azul' }], ['azul-claro', { 'saga-cor-salva': 'azul', 'saga-tema': 'light' }],
      ['grafite-escuro', { 'saga-cor-salva': 'grafite' }], ['rubi-claro', { 'saga-cor-salva': 'rubi', 'saga-tema': 'light' }],
      ['esmeralda-escuro-metalizado', { 'saga-cor-salva': 'esmeralda', 'saga-metal-cores': '{"esmeralda":true}' }], ['lavanda-claro', { 'saga-cor-salva': 'lavanda', 'saga-tema': 'light' }],
      ['vidro-azul-escuro-montanhas', { 'saga-cor-salva': 'vidro-azul' }], ['vidro-ouro-claro-cidade', { 'saga-cor-salva': 'vidro-ouro', 'saga-tema': 'light', 'saga-vidro-fundo': 'cidade' }],
      ['vidro-rosa-escuro-grade', { 'saga-cor-salva': 'vidro-rosa', 'saga-vidro-fundo': 'grade' }],
      ['vidro-azul-claro-foto', { 'saga-cor-salva': 'vidro-azul', 'saga-tema': 'light', 'saga-vidro-fundo': 'imagem', 'saga-vidro-imagem': FOTO }],
      ['vidro-azul-escuro-foto', { 'saga-cor-salva': 'vidro-azul', 'saga-vidro-fundo': 'imagem', 'saga-vidro-imagem': FOTO }],
      ['preto-e-branco-claro', { 'saga-cor-salva': 'pb', 'saga-tema': 'light' }]];
    for (const [n, ls] of P) await caso(nav, base, n, ls, { print: n, semContraste: true });
    await caso(nav, base, 'celular', { 'saga-cor-salva': 'vidro-azul', 'saga-tema': 'light', 'saga-vidro-fundo': 'imagem', 'saga-vidro-imagem': FOTO }, { celular: true, print: 'celular-vidro-claro-foto', semContraste: true });
  }
  await nav.close(); srv.close();
  console.log('Pior folga de contraste: ' + (pior.v * 100 | 0) / 100 + 'x o mínimo (' + pior.nome + ')');
  console.log(falhas ? falhas + ' FALHA(S)' : 'Tudo certo');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
