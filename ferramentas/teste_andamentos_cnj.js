/* Teste da janela ANDAMENTOS DO CNJ (28/12/2026, bloco 726): lista "Fora da consulta automática", com dados INVENTADOS.
   node ferramentas/teste_andamentos_cnj.js [--prints pasta] */
'use strict';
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

// ---------- dados inventados ----------
const XSS = '<img src=x onerror="window.__xss=1">';
global.FORA = [{ processo_id: 'pr1', numero: '00000010120204058000', codigo: 'VMM-99999-PSS', cliente: 'José Inventado ' + XSS, motivo: 'Resposta grande demais do CNJ: 9.000 andamentos (14,0 MB).', desde: '2026-12-28T12:00:00Z' }];
global.FALHA = false; const voltas = [];
function rpc(nome, corpo) {
  switch (nome) {
    case 'saga_inicio': return { perfil: PERFIL, permissoes: PERMS, equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'minhas_permissoes': return PERMS;
    case 'eh_admin_sistema': return true;
    case 'acesso_verificar': return { ok: true };
    case 'datajud_robo': return { admin: true, ativo: true };
    case 'datajud_situacao': return { ativo: true, total_numeros: 10, consultados: 9, encontrados: 8, andamentos: 100, aguardando: 0, com_erro: 0, erros_motivos: [], erros_lista: [], fora_fila: global.FORA, execucoes: [], dias_ativos: 7, dias_demais: 30 };
    case 'datajud_voltar_fila': if (global.FALHA) return { __erro: true }; voltas.push(corpo); global.FORA = []; return { ok: true };
    default: return null;
  }
}
async function banco(route) {
  const req = route.request(), u = new URL(req.url()), p = u.pathname;
  const cab = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Access-Control-Expose-Headers': 'Content-Range' };
  if (req.method() === 'OPTIONS') return route.fulfill({ status: 200, headers: cab, body: '' });
  const json = (o, st) => route.fulfill({ status: st || 200, headers: Object.assign({ 'Content-Type': 'application/json' }, cab), body: JSON.stringify(o) });
  if (p.startsWith('/auth/v1/user')) return json(USUARIO);
  if (p.startsWith('/auth/v1/token')) return json(SESSAO);
  if (p.startsWith('/rest/v1/rpc/')) { let c = {}; try { c = req.postDataJSON() || {}; } catch (e) {}
    const r = rpc(p.slice(13), c);
    if (r && r.__erro) return json({ code: 'PGRST202', message: 'erro de teste', details: null, hint: null }, 404);
    return json(r); }
  if (p.startsWith('/rest/v1/')) { const t = p.slice(9); if (t === 'usuarios') return json([PERFIL]); return json([]); }
  return json({});
}
function semente({ chave, sessao, uid, claro }) {
  if (sessionStorage.getItem('__s')) return; sessionStorage.setItem('__s', '1');
  localStorage.setItem(chave, JSON.stringify(sessao));
  localStorage.setItem('saga-sessao-conferida', JSON.stringify({ u: uid, ate: Date.now() + 12 * 3600000, em: Date.now(), semCorte: true }));
  localStorage.setItem('saga-ultima-atividade', String(Date.now()));
  localStorage.setItem('saga-tema', claro ? 'light' : 'dark');
}
let falhas = 0, ok = 0;
function confere(nome, cond, extra) { if (cond) { ok++; console.log('  ok  ', nome); } else { falhas++; console.log('  FALHOU', nome, extra !== undefined ? JSON.stringify(extra).slice(0, 300) : ''); } }

(async () => {
  const srv = await servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/';
  const nav = await chromium.launch();
  await Promise.all(['escuro', 'claro', 'iphone'].map(async modo => {
    const cel = modo === 'iphone';
    const ctx = await nav.newContext(cel ? devices['iPhone 13'] : { viewport: { width: 1440, height: 900 } });
    await ctx.route(SUPA + '/**', banco);
    await ctx.addInitScript(semente, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, claro: modo !== 'escuro' });
    const page = await ctx.newPage(); const erros = []; page.on('pageerror', e => erros.push(String(e.message || e)));
    await page.goto(base + 'monitoramento_multi_oab.html', { waitUntil: 'load' });
    await page.waitForFunction(() => window.SagaAndamentos && window.supabase && document.querySelector('[data-acao="andamentos"]'), null, { timeout: 20000 });
    await page.evaluate(() => document.querySelector('[data-acao="andamentos"]').click());
    await page.waitForSelector('#andRobo details', { timeout: 15000 });
    const t = await page.textContent('#andRobo');
    confere(modo + ': mostra quem está fora e o motivo', /Fora da consulta automática: 1/.test(t) && /VMM-99999-PSS/.test(t) && /0000001-01\.2020\.4\.05\.8000/.test(t) && /9\.000 andamentos/.test(t), t);
    await page.click('#andRobo details summary'); await page.waitForTimeout(500);
    if (PRINTS) { fs.mkdirSync(PRINTS, { recursive: true }); await page.screenshot({ path: path.join(PRINTS, modo + '.png') }); }
    confere(modo + ': nome com HTML vira texto', !(await page.evaluate(() => window.__xss)));
    confere(modo + ': a tela não rola para o lado', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    confere(modo + ': sem erro de código', !erros.length, erros);
    if (modo === 'escuro') global.P = page; else await ctx.close();
  }));
  const p = global.P; global.FALHA = true;
  await p.click('[data-and="voltar-fila"]'); await p.waitForSelector('.and-toast.erro', { timeout: 5000 });
  confere('erro à vista e o botão volta', !(await p.isDisabled('[data-and="voltar-fila"]')) && !voltas.length);
  global.FALHA = false; await p.click('[data-and="voltar-fila"]'); await p.waitForTimeout(1200);
  confere('pôr de volta manda o processo e o número e a lista some', voltas.length === 1 && voltas[0].p_processo === 'pr1' && voltas[0].p_numero === '00000010120204058000' && !/Fora da consulta/.test(await p.textContent('#andRobo')), voltas);
  await nav.close(); srv.close(); console.log(`${ok} OK, ${falhas} FALHOU`); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
