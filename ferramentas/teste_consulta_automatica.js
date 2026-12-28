/* Teste da CONSULTA AUTOMÁTICA (bloco 730, 28/12/2026) no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_consulta_automatica.js [--prints pasta]
   Chave (nunca volta à tela), testar, consultar 1, custo, ligar, erro à vista, quem não é administrador, celular, claro e escuro. */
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
global.SAGA_FEITOS = []; let ADM = true, ERRO = false, EST;
const XSS = '<img src=x onerror="window.__xss=1">';
const zerar = () => { EST = { config: { ligado: false, limite_dia: 50, repetir_dias: 90, chave_final: null, ligacao_ok_em: null, saldo: null, consumo_mes: null, custo_consulta: null, saldo_em: null, saldo_erro: null, testado_em: null, parado_em: null, parado_ate: null, parado_motivo: null }, tem_chave: false, usadas_hoje: 0, na_fila: 150, sem_cpf: 13, totais: {}, ultimas: [] }; };
function rpc(nome, c) {
  const agora = new Date().toISOString(), k = EST.config;
  switch (nome) {
    case 'saga_inicio': return { perfil: Object.assign({}, PERFIL, { eh_administrador: ADM }), permissoes: PERMS, equipe: [], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora, dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'minhas_permissoes': return PERMS;
    case 'eh_admin_sistema': return ADM;
    case 'acesso_verificar': return { ok: true };
    case 'consulta_auto_painel': return ERRO ? { __erro: true } : EST;
    case 'consulta_auto_config_salvar': SAGA_FEITOS.push(['salvar', c]);
      if (c.p_chave) { EST.tem_chave = true; k.chave_final = c.p_chave.slice(-4); }
      if (c.p_limite_dia) { k.limite_dia = c.p_limite_dia; k.repetir_dias = c.p_repetir_dias; }
      if (c.p_ligado != null) { k.ligado = c.p_ligado; if (c.p_ligado) k.parado_em = null; } return EST;
    case 'consulta_auto_agora': SAGA_FEITOS.push(['agora', c]); setTimeout(() => { k.testado_em = new Date().toISOString();
      if (!c.p_quantos) { k.ligacao_ok_em = k.testado_em; k.saldo = 100; k.saldo_em = k.testado_em; }
      else { k.custo_consulta = 0.35; EST.usadas_hoje = 1; EST.na_fila = 149; EST.ultimas = [{ quando: k.testado_em, situacao: 'gravada', resumo: { telefone: 3, email: 1, endereco: 2, parentes: 0, ficha: 1 }, pessoa_id: 'a', pedido_id: 'b', nome: 'Maria Inventada ' + XSS, parentesco: 'Cliente', codigo: 'VMM-99999' }, { quando: '2026-12-28T10:00:00Z', situacao: 'conferir', mensagem: 'O nome não confere ' + XSS, pessoa_id: 'c', pedido_id: 'd', nome: 'João Inventado', parentesco: 'Filho(a)', codigo: 'VMM-99998' }]; } }, 150); return null;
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
    if (r && r.__erro) return json({ code: 'PGRST202', message: 'Could not find the function public.consulta_auto_painel() in the schema cache', details: null, hint: null }, 404);
    return json(r); }
  if (p.startsWith('/rest/v1/')) { const t = p.slice(9); if (t === 'usuarios') return json([Object.assign({}, PERFIL, { eh_administrador: ADM })]); return json([]); }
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
  async function contexto(tela, opc) {
    const ctx = await nav.newContext(Object.assign({ viewport: { width: 1440, height: 900 } }, opc || {}));
    await ctx.route(SUPA + '/**', banco);
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, body: '' }));
    await ctx.addInitScript(semente, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, claro: !!(opc && opc.claro) });
    const page = await ctx.newPage(); const erros = [];
    page.on('pageerror', e => erros.push(String(e.message || e)));
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon|WebSocket connection/.test(m.text())) erros.push('console: ' + m.text().slice(0, 200)); });
    await page.goto(base + tela, { waitUntil: 'load' });
    return { ctx, page, erros };
  }
  const foto = async (page, nome) => { if (PRINTS) { fs.mkdirSync(PRINTS, { recursive: true }); await page.screenshot({ path: path.join(PRINTS, nome + '.png') }); } };
  const largura = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);  for (const modo of (process.env.SO || 'escuro,claro,iphone').split(',').filter(x => x !== 'erros')) {
    zerar(); ADM = true; ERRO = false; SAGA_FEITOS.length = 0;
    const cel = modo === 'iphone', claro = modo !== 'escuro'; console.log('Consulta automática, ' + modo + ':');
    const { ctx, page, erros } = await contexto('pedidos_busca.html', cel ? Object.assign({}, devices['iPhone 13'], { claro }) : { deviceScaleFactor: PRINTS ? 2 : 1, claro });
    await page.evaluate(() => { window.SAGA_CA_ESPERA = 100; });
    await page.waitForSelector('#caAbrir', { timeout: 15000 }); await page.click('#caAbrir'); await page.waitForSelector('#caChave'); await page.waitForTimeout(400);
    const txt = () => page.textContent('#caCorpo'), lig = q => page.$eval('[data-ca="' + q + '"]', b => !b.disabled);
    confere('começa sem chave, tudo travado', /Falta guardar a chave/.test(await txt()) && !(await lig('testar')) && !(await lig('um')) && !(await lig('ligar')));
    confere('fila e pedidos sem CPF', /150/.test(await txt()) && /13 pedidos estão sem CPF/.test(await txt()));
    await page.fill('#caChave', 'chave-inventada-0123456789-abcd'); await page.click('#caFormChave button'); await page.waitForFunction(() => /final abcd/.test(document.getElementById('caCorpo').textContent));
    confere('a chave não fica na tela', !(await page.inputValue('#caChave')) && !/chave-inventada/.test(await page.content()) && !(await page.evaluate(() => JSON.stringify(Object.assign({}, localStorage, sessionStorage)).includes('chave-inventada'))));
    confere('ligar só depois de testar', !(await lig('ligar')) && await lig('testar'));
    await page.click('[data-ca="testar"]'); await page.waitForFunction(() => /Desligada\. A ligação/.test(document.getElementById('caCorpo').textContent)); confere('testou a ligação', await lig('ligar') && await lig('um'));
    await page.fill('#caLimite', '30'); await page.click('[data-ca="limites"]'); await page.waitForFunction(() => /0 de 30/.test(document.getElementById('caCorpo').textContent)); confere('limite salvo', SAGA_FEITOS.some(x => x[1].p_limite_dia === 30 && x[1].p_repetir_dias === 90));
    const n = SAGA_FEITOS.length; await page.click('[data-ca="um"]'); await page.waitForSelector('#sagaConfirma [data-r="0"]'); await page.click('#sagaConfirma [data-r="0"]'); await page.waitForTimeout(400); confere('cancelar não gasta', SAGA_FEITOS.length === n);
    await page.click('[data-ca="um"]'); await page.waitForSelector('#sagaConfirma [data-r="1"]'); await page.click('#sagaConfirma [data-r="1"]'); await page.waitForSelector('.ca-lista li');
    confere('mostra custo e resultado', /R\$\s?0,35/.test(await txt()) && /3 telefones, 1 e-mail, 2 endereços/.test(await txt()) && /Conferir/.test(await txt()));
    await foto(page, modo);
    await page.click('[data-ca="ligar"]'); await page.waitForSelector('#sagaConfirma [data-r="1"]'); confere('diz quanto gasta por dia', /R\$\s?10,50 por dia/.test(await page.textContent('#sagaConfirma'))); await page.click('#sagaConfirma [data-r="1"]'); await page.waitForSelector('[data-ca="desligar"]');
    confere('ligou', /Ligada: consulta até 10/.test(await txt()));
    EST.config.parado_em = new Date().toISOString(); EST.config.parado_motivo = 'Acabou o saldo na Lemit'; await page.click('[data-ca-fechar]'); await page.waitForTimeout(400); await page.click('#caAbrir'); await page.waitForFunction(() => /Acabou o saldo/.test(document.getElementById('caCorpo').textContent)); confere('parada à vista, dá para ligar de novo', await lig('ligar'));
    confere('não rola para o lado', await largura(page) && await page.$eval('#caCorpo', e => e.scrollWidth <= e.clientWidth + 1));
    await page.keyboard.press('Escape'); await page.waitForTimeout(400); confere('Esc fecha', !(await page.$eval('#caJanela', e => e.classList.contains('aberto'))));
    confere('nada executou e sem erro', !(await page.evaluate(() => window.__xss)) && !erros.length, erros);
    await ctx.close();
  }
  const EXTRA = !process.env.SO || /erros/.test(process.env.SO);
  if (EXTRA) { zerar(); ERRO = true; const { ctx, page } = await contexto('pedidos_busca.html', {}); await page.waitForSelector('#caAbrir'); await page.click('#caAbrir'); await page.waitForSelector('[data-ca="reler"]'); confere('erro do banco à vista', /Não foi possível ler/.test(await page.textContent('#caCorpo'))); ERRO = false; await page.click('[data-ca="reler"]'); await page.waitForSelector('#caChave'); confere('tentar de novo', true); await ctx.close(); }
  if (EXTRA) { ADM = false; const { ctx, page } = await contexto('pedidos_busca.html', {}); await page.waitForTimeout(2500); confere('quem não é administrador não vê', !(await page.$('#caAbrir'))); await ctx.close(); }
  await nav.close(); srv.close(); console.log('\n' + ok + ' certos, ' + falhas + ' falhas'); process.exit(falhas ? 1 : 0);
})();
