/* Teste do link direto da tela TREINAMENTOS (28/12/2026): treinamentos.html?item=<id> abre o item (caixa de um
   fluxograma leva até ele), o link de um material para outro item é clicável e um item que não existe mostra o motivo.
   Chromium com o Supabase SIMULADO e dados INVENTADOS. node ferramentas/teste_treinamentos_item.js */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const RAIZ = path.resolve(__dirname, '..');
const SUPA = 'https://fmoskdxgjulagedzjxxk.supabase.co';
const ARGS = process.argv.slice(2);
const PRINTS = ARGS.includes('--prints') ? ARGS[ARGS.indexOf('--prints') + 1] : null;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.txt': 'text/plain', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
function servidor() { return new Promise(ok => { const s = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split('?')[0]); const f = path.join(RAIZ, path.normalize(u === '/' ? '/index.html' : u)); if (!f.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, b) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }); res.end(b); }); }); s.listen(0, '127.0.0.1', () => ok(s)); }); }

const UID = '00000000-0000-4000-8000-000000000001';
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const EXP = Math.floor(Date.now() / 1000) + 6 * 3600;
const JWT = b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64({ sub: UID, role: 'authenticated', exp: EXP, aud: 'authenticated', session_id: 's' }) + '.x';
const USUARIO = { id: UID, aud: 'authenticated', role: 'authenticated', email: 'teste@exemplo.invalid', app_metadata: {}, user_metadata: {} };
const SESSAO = { access_token: JWT, refresh_token: 'r', token_type: 'bearer', expires_in: 21600, expires_at: EXP, user: USUARIO };
const PERFIL = { id: 'p1', auth_user_id: UID, nome_completo: 'Pessoa de Teste', eh_administrador: true, ativo: true, preferencias: {} };
const PERMS = (() => { const t = fs.readFileSync(path.join(RAIZ, 'saga_ui.js'), 'utf8'); return [...new Set((t.match(/'[a-z_]+\.[a-z_]+'/g) || []).map(x => x.slice(1, -1)))]; })();

const AREAS = [{ id: 'a1', nome: 'Área inventada', ordem: 1, ativo: true }];
const ITENS = [
  { id: 'i1', area_id: 'a1', tipo: 'material', titulo: 'Índice inventado', conteudo: 'Parte um:\nhttps://exemplo.invalid/treinamentos.html?item=i2', link: null, fluxo: null, obrigatorio: false, ordem: 1, ativo: true, atualizado_em: new Date().toISOString() },
  { id: 'i2', area_id: 'a1', tipo: 'pergunta', titulo: 'Pergunta <img src=x onerror="window.__xss=1">', conteudo: 'Resposta curta inventada.', link: null, fluxo: null, obrigatorio: false, ordem: 2, ativo: true, atualizado_em: new Date().toISOString() }
];
function rpc(n) {
  switch (n) {
    case 'saga_inicio': return { perfil: PERFIL, permissoes: PERMS, equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'acesso_verificar': return { ok: true };
    case 'minhas_permissoes': return PERMS;
    case 'eh_admin_sistema': return true;
    case 'meu_perfil_id': return 'p1';
    default: return null;
  }
}
async function banco(route) {
  const req = route.request(), p = new URL(req.url()).pathname;
  const cab = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Access-Control-Expose-Headers': 'Content-Range' };
  if (req.method() === 'OPTIONS') return route.fulfill({ status: 200, headers: cab, body: '' });
  const json = o => route.fulfill({ status: 200, headers: Object.assign({ 'Content-Type': 'application/json' }, cab), body: JSON.stringify(o) });
  if (p.startsWith('/auth/v1/user')) return json(USUARIO);
  if (p.startsWith('/auth/v1/token')) return json(SESSAO);
  if (p.startsWith('/rest/v1/rpc/')) return json(rpc(p.slice(13)));
  const tb = p.slice(9);
  if (tb === 'usuarios') return json([PERFIL]);
  if (tb === 'treinamentos_areas') return json(AREAS);
  if (tb === 'treinamentos') return json(ITENS);
  return json([]);
}
let falhas = 0, ok = 0;
function confere(nome, cond, extra) { if (cond) { ok++; console.log('  ok  ', nome); } else { falhas++; console.log('  FALHOU', nome, extra !== undefined ? JSON.stringify(extra).slice(0, 300) : ''); } }
function semente({ chave, sessao, uid }) {
  localStorage.setItem(chave, JSON.stringify(sessao));
  localStorage.setItem('saga-sessao-conferida', JSON.stringify({ u: uid, ate: Date.now() + 12 * 3600000, em: Date.now(), semCorte: true }));
  localStorage.setItem('saga-ultima-atividade', String(Date.now()));
}
(async () => {
  const srv = await servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/';
  const nav = await chromium.launch();
  async function abrir(q, dev) {
    const ctx = await nav.newContext(Object.assign({ viewport: { width: 1366, height: 860 } }, dev || {}));
    await ctx.route(SUPA + '/**', banco);
    await ctx.addInitScript(semente, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID });
    const page = await ctx.newPage(); const erros = [];
    page.on('pageerror', e => { if (!/ViewTransition|Transition was aborted/.test(String(e.message || e))) erros.push(String(e.message || e)); });
    await page.goto(base + 'treinamentos.html' + q, { waitUntil: 'load' }); await page.waitForTimeout(1800);
    return { ctx, page, erros };
  }
  for (const [nome, dev] of [['Computador', null], ['iPhone', devices['iPhone 15 Pro Max']]]) {
    console.log(nome + ':');
    let { ctx, page, erros } = await abrir('?item=i2', dev);
    const tit = (await page.textContent('#verTit').catch(() => '')) || '';
    confere('?item= abre o item direto', tit.includes('Pergunta') && await page.isVisible('#verTit'), tit);
    confere('título com HTML aparece como texto', tit.includes('<img') && !(await page.evaluate(() => window.__xss)));
    confere('sem erro na página', erros.length === 0, erros);
    await ctx.close();
    ({ ctx, page, erros } = await abrir('?item=nao-existe', dev));
    confere('item que não existe mostra o motivo', /não foi encontrado/.test(await page.textContent('body')));
    await ctx.close();
    ({ ctx, page, erros } = await abrir('?item=i1', dev));
    const lk = await page.$('a[href*="item=i2"]');
    confere('link do índice para outra parte é clicável', !!lk && /^https:/.test(await lk.getAttribute('href')));
    await ctx.close();
  }
  await nav.close(); srv.close();
  console.log(falhas ? 'FALHOU: ' + falhas + ' de ' + (ok + falhas) : 'TUDO CERTO: ' + ok + ' ok, 0 falha(s)');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
