#!/usr/bin/env node
/* PRINTS DE APARÊNCIA (11/12/2026): tira prints de uma tela do SAGA com o banco SIMULADO (dados inventados),
   nos visuais que o Dr. Victor usa, para mostrar ANTES/DEPOIS de um ajuste de aparência.
     node ferramentas/prints_aparencia.js <tela.html?param> <pasta> [prefixo] [--recorte=x,y,w,h] [--rolar=N]
   Visuais: vidro-escuro-foto, vidro-claro-foto (letra Maior), azul-claro, azul-escuro e celular (iPhone, vidro escuro com foto).
   Nada sai para a internet: o Supabase é respondido aqui com dados inventados. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const RAIZ = path.resolve(__dirname, '..');
const ARGS = process.argv.slice(2).filter(a => !a.startsWith('--'));
const OPC = Object.fromEntries(process.argv.slice(2).filter(a => a.startsWith('--')).map(a => { const [k, v] = a.slice(2).split('='); return [k, v === undefined ? true : v]; }));
if (OPC.dados) require(path.resolve(String(OPC.dados))); // arquivo que define global.RPC_EXTRA (respostas inventadas)
const TELA = ARGS[0] || 'lista_processos_padrao_metalico.html?fase=juridico';
const PASTA = ARGS[1] || path.join(RAIZ, 'ferramentas', '.prints');
const PREFIXO = ARGS[2] || 'tela';
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.txt': 'text/plain', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.webmanifest': 'application/manifest+json' };
function servidor() { return new Promise(ok => { const s = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split('?')[0]); const f = path.join(RAIZ, path.normalize(u === '/' ? '/index.html' : u)); if (!f.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, b) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }); res.end(b); }); }); s.listen(0, '127.0.0.1', () => ok(s)); }); }

const UID = '00000000-0000-4000-8000-000000000001';
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const EXP = Math.floor(Date.now() / 1000) + 6 * 3600;
const JWT = b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64({ sub: UID, role: 'authenticated', exp: EXP, aud: 'authenticated', session_id: 's' }) + '.x';
const USUARIO = { id: UID, aud: 'authenticated', role: 'authenticated', email: 'teste@exemplo.invalid', app_metadata: {}, user_metadata: {} };
const SESSAO = { access_token: JWT, refresh_token: 'r', token_type: 'bearer', expires_in: 21600, expires_at: EXP, user: USUARIO };
const PERFIL = { id: 'p1', auth_user_id: UID, nome_completo: 'Victor Teste', eh_administrador: true, ativo: true, preferencias: {}, tema: 'dark' };
const PERMS = (() => { const t = fs.readFileSync(path.join(RAIZ, 'saga_ui.js'), 'utf8'); return [...new Set((t.match(/'[a-z_]+\.[a-z_]+'/g) || []).map(x => x.slice(1, -1)))]; })();
// foto inventada com partes claras e escuras (céu, montanha, lago), para conferir a leitura no pior ponto
const FOTO = 'data:image/svg+xml;base64,' + Buffer.from("<svg xmlns='http://www.w3.org/2000/svg' width='1600' height='900'><defs><linearGradient id='c' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#7fb2e8'/><stop offset='.55' stop-color='#f6d8a8'/><stop offset='1' stop-color='#2c3e2a'/></linearGradient></defs><rect width='1600' height='900' fill='url(#c)'/><circle cx='1200' cy='220' r='110' fill='#fff6dc'/><path d='M0 560 L300 300 L520 470 L760 260 L1050 520 L1300 380 L1600 560 L1600 900 L0 900Z' fill='#33452f'/><path d='M0 700 L1600 640 L1600 900 L0 900Z' fill='#1d2f3f'/></svg>").toString('base64');

const AREAS = [{ id: 'a1', nome: 'Direito Previdenciário', ativo: true, ordem: 1 }, { id: 'a2', nome: 'Direito Tributário', ativo: true, ordem: 2 }, { id: 'a3', nome: 'Direito Administrativo', ativo: true, ordem: 3 }];
const TESES = [{ id: 't1', nome: 'PSS', sigla: 'PSS', area_direito_id: 'a2', ativo: true, ordem: 1 }, { id: 't2', nome: 'IR sobre RRA', sigla: 'IRRRA', area_direito_id: 'a2', ativo: true, ordem: 2 }, { id: 't3', nome: 'Revisão da vida toda', sigla: 'RVT', area_direito_id: 'a1', ativo: true, ordem: 3 }];
const COLUNAS = [
  { id: 'k1', nome: 'Cliente', tipo: 'texto', escopo: null, campo_sistema: 'pessoa.nome', ordem: 1, ativo: true },
  { id: 'k2', nome: 'Número do processo', tipo: 'texto', escopo: null, campo_sistema: 'processo.numero', ordem: 2, ativo: true },
  { id: 'k4', nome: 'Responsável', tipo: 'texto', escopo: null, campo_sistema: 'processo.responsavel', ordem: 4, ativo: true }
];
function rpc(nome) {
  switch (nome) {
    case 'saga_inicio': return { perfil: PERFIL, permissoes: PERMS, equipe: [{ id: 'p1', nome_completo: 'Victor Teste', ativo: true, tem_login: true }], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'minhas_permissoes': return PERMS;
    case 'eh_admin_sistema': return true;
    case 'acesso_verificar': return { ok: true };
    case 'lista_buscar': return { total: 0, linhas: [] };
    default: return (global.RPC_EXTRA && global.RPC_EXTRA(nome)) || null;
  }
}
async function banco(route) {
  const req = route.request(), u = new URL(req.url()), p = u.pathname;
  const cab = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Access-Control-Expose-Headers': 'Content-Range' };
  if (req.method() === 'OPTIONS') return route.fulfill({ status: 200, headers: cab, body: '' });
  const json = (o, extra) => route.fulfill({ status: 200, headers: Object.assign({ 'Content-Type': 'application/json' }, cab, extra || {}), body: JSON.stringify(o) });
  if (p.startsWith('/auth/v1/user')) return json(USUARIO);
  if (p.startsWith('/auth/v1/token')) return json(SESSAO);
  if (p.startsWith('/rest/v1/rpc/')) return json(rpc(p.slice(13)));
  if (p.startsWith('/rest/v1/')) {
    const t = p.slice(9), unico = /vnd\.pgrst\.object/.test(req.headers()['accept'] || '');
    let l = [];
    if (t === 'usuarios') l = [PERFIL];
    if (t === 'areas_direito') l = AREAS;
    if (t === 'teses') l = TESES;
    if (t === 'lista_colunas') l = COLUNAS;
    if (global.TABELA_EXTRA) { const x = global.TABELA_EXTRA(t); if (x) l = x; }
    if (unico) return l.length ? json(l[0]) : route.fulfill({ status: 406, headers: Object.assign({ 'Content-Type': 'application/json' }, cab), body: '{"code":"PGRST116","message":"sem linhas"}' });
    return json(l, { 'Content-Range': '0-' + Math.max(0, l.length - 1) + '/' + l.length });
  }
  if (p.startsWith('/storage/')) return json([]);
  return json({ ok: true });
}
function preparo() {
  return ({ sessao, uid, cor, claro, foto, letra, agora }) => {
    try {
      localStorage.setItem('sb-fmoskdxgjulagedzjxxk-auth-token', JSON.stringify(sessao));
      localStorage.setItem('saga-sessao-conferida', JSON.stringify({ u: uid, ate: agora + 12 * 3600000, em: agora, semCorte: true }));
      localStorage.setItem('saga-ultima-atividade', String(agora));
      localStorage.setItem('saga-tema', claro ? 'light' : 'dark');
      localStorage.setItem('saga-movimento', 'reduzido');
      if (cor) { localStorage.setItem('saga-cor-salva', cor); localStorage.setItem('saga-cor', cor); }
      if (letra) localStorage.setItem('saga-letra', letra);
      if (foto) { localStorage.setItem('saga-vidro-fundo', 'imagem'); localStorage.setItem('saga-vidro-imagem', foto); }
      localStorage.setItem('saga-sidebar-colapsada', 'false');
    } catch (e) {}
  };
}
const VISUAIS = [
  { id: 'vidro-escuro-foto', cor: 'vidro-azul', foto: true, letra: '1.2' },
  { id: 'vidro-claro-foto', cor: 'vidro-azul', foto: true, claro: true, letra: '1.2' },
  { id: 'azul-claro', cor: null, claro: true },
  { id: 'azul-escuro', cor: null },
  { id: 'celular', cor: 'vidro-azul', foto: true, celular: true }
];
if (require.main !== module) { module.exports = { servidor, banco, preparo, SESSAO, UID, PERFIL, FOTO, VISUAIS }; return; }
(async () => {
  fs.mkdirSync(PASTA, { recursive: true });
  const srv = await servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/';
  const nav = await chromium.launch();
  const so = OPC.so ? String(OPC.so).split(',') : null;
  for (const v of VISUAIS) {
    if (so && !so.includes(v.id)) continue;
    PERFIL.preferencias = v.cor ? { cor: v.cor } : {}; PERFIL.tema = v.claro ? 'light' : 'dark';
    const ctx = await nav.newContext(v.celular ? Object.assign({}, devices['iPhone 13']) : { viewport: { width: +(OPC.largura || 1440), height: +(OPC.altura || 900) }, deviceScaleFactor: 1 });
    await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', banco);
    await ctx.addInitScript(preparo(), { sessao: SESSAO, uid: UID, cor: v.cor, claro: !!v.claro, foto: v.foto ? FOTO : null, letra: v.letra || null, agora: Date.now() });
    if (OPC.injetar) await ctx.addInitScript({ content: fs.readFileSync(path.resolve(String(OPC.injetar)), 'utf8').replace('__OPCAO__', String(OPC.opcao || '')) });
    const pg = await ctx.newPage();
    const erros = []; pg.on('pageerror', e => erros.push(e.message));
    await pg.goto(base + TELA, { waitUntil: 'load' });
    await pg.waitForTimeout(+(OPC.espera || 2500));
    if (OPC.clicar) { try { await pg.click(OPC.clicar); await pg.waitForTimeout(800); } catch (e) { erros.push('clicar: ' + e.message); } }
    if (OPC.rolar) { await pg.evaluate(n => window.scrollTo(0, +n), OPC.rolar); await pg.waitForTimeout(400); }
    const arq = path.join(PASTA, PREFIXO + '-' + v.id + '.png');
    if (OPC.alvo) { // recorte em volta dos elementos (seletores separados por |), com margem
      const r = await pg.evaluate(a => { let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9; a.split('|').forEach(s => document.querySelectorAll(s).forEach(e => { const b = e.getBoundingClientRect(); if (!b.width) return; x1 = Math.min(x1, b.left + scrollX); y1 = Math.min(y1, b.top + scrollY); x2 = Math.max(x2, b.right + scrollX); y2 = Math.max(y2, b.bottom + scrollY); })); return x2 > x1 ? [x1, y1, x2, y2] : null; }, String(OPC.alvo));
      if (r) { const m = 24; const arq2 = path.join(PASTA, PREFIXO + '-' + v.id + '.png'); await pg.screenshot({ path: arq2, fullPage: true, clip: { x: Math.max(0, r[0] - m), y: Math.max(0, r[1] - m), width: Math.min(r[2] - r[0] + 2 * m, pg.viewportSize().width), height: r[3] - r[1] + 2 * m } }); console.log(arq2 + (erros.length ? '  ERROS: ' + erros.join(' | ') : '')); await ctx.close(); continue; }
      erros.push('alvo não achado: ' + OPC.alvo);
    }
    const rec = OPC.recorte && !v.celular ? (([x, y, w, h]) => ({ x, y, width: w, height: h }))(String(OPC.recorte).split(',').map(Number)) : undefined;
    await pg.screenshot({ path: arq, clip: rec, fullPage: !rec && !!OPC.inteira });
    console.log(arq + (erros.length ? '  ERROS: ' + erros.join(' | ') : ''));
    await ctx.close();
  }
  await nav.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
