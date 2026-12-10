/* Teste do PRÓXIMO PASSO OPCIONAL (bloco 611, 09/12/2026) no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_proximo_passo.js [--prints pasta]
   Confere na ficha (computador e iPhone): o comentário grava sozinho, sem próximo passo (pelo caminho de sempre, sem
   processo_passo_registrar); a linha "+ Próximo passo e tarefa (opcional)" começa fechada; nada abre sozinho ao mudar situação, fase, tarefa ou intimação e abre/fecha; com o passo preenchido
   grava pela processo_passo_registrar; a janela "Registrar a movimentação" sempre fecha e salva sem passo; a janela
   de Minhas Tarefas/Intimações (saga_passo.js) idem; nome com HTML como texto; sem erro no console. */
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
const PERFIL = { id: 'p1', auth_user_id: UID, nome_completo: 'Pessoa de Teste', email: 'teste@exemplo.invalid', eh_administrador: true, ativo: true, preferencias: {} };
const PERMS = (() => { const t = fs.readFileSync(path.join(RAIZ, 'saga_ui.js'), 'utf8'); return [...new Set((t.match(/'[a-z_]+\.[a-z_]+'/g) || []).map(x => x.slice(1, -1)))]; })();
const PESSOA = { id: 'c1', nome_completo: 'Cliente <img src=x onerror="window.__xss=1"> Inventado', codigo: 'VMM-00001', cpf: null, dados_extra: {}, situacao_vital: 'vivo' };
const PROC = { id: 'pr1', codigo: 'VMM-00001-PSS', pessoa_id: 'c1', numero_processo_cnj: '00000000000000000000', responsavel_id: 'p1', excluido_logico: false, criado_em: '2026-01-01T00:00:00Z', campos: {}, fase: 'juridico' };
const PASSO = { exige: false, pode_comentar: true, pode_mudar: true, pode_tarefa: true, atual: null, historico: [], sugestao: null };

let chamadas = [], comentarios = [];
function rpc(nome, corpo) {
  chamadas.push([nome, corpo]);
  switch (nome) {
    case 'saga_inicio': return { perfil: PERFIL, permissoes: PERMS, equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'acesso_verificar': return { ok: true };
    case 'minhas_permissoes': return PERMS;
    case 'verificar_permissao': return true;
    case 'processo_passo': return PASSO;
    case 'processo_passo_registrar': comentarios.push({ id: 'cm' + (comentarios.length + 1), processo_id: corpo.p_processo, autor_id: 'p1', conteudo: corpo.p_feito, criado_em: new Date().toISOString() }); return { ok: true, passo_id: corpo.p_proximo ? 'ps1' : null, tarefa_id: null, comentario_id: 'cmx' };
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
  if (p.startsWith('/rest/v1/rpc/')) { let c = {}; try { c = req.postDataJSON() || {}; } catch (e) {} return json(rpc(p.slice(13), c)); }
  if (p.startsWith('/rest/v1/')) {
    const t = p.slice(9), unico = /vnd\.pgrst\.object/.test(req.headers()['accept'] || '');
    let l = [];
    if (req.method() === 'POST' && t === 'comentarios') { let c = {}; try { c = req.postDataJSON() || {}; } catch (e) {} const lin = Object.assign({ id: 'cm' + (comentarios.length + 1), criado_em: new Date().toISOString() }, Array.isArray(c) ? c[0] : c); comentarios.push(lin); chamadas.push(['INSERT comentarios', lin]); return json([lin]); }
    if (t === 'usuarios') l = [PERFIL];
    if (t === 'pessoas') l = [PESSOA];
    if (t === 'processos') l = [PROC];
    if (t === 'comentarios') l = comentarios.slice();
    if (unico) return l.length ? json(l[0]) : route.fulfill({ status: 406, headers: Object.assign({ 'Content-Type': 'application/json' }, cab), body: JSON.stringify({ code: 'PGRST116', message: 'sem linhas' }) });
    return json(l, { 'Content-Range': '0-' + Math.max(0, l.length - 1) + '/' + l.length });
  }
  if (p.startsWith('/storage/')) return json([]);
  return json({ ok: true });
}
function sessao({ chave, sessao, uid, ag }) {
  try { if (sessionStorage.getItem('__s')) return; sessionStorage.setItem('__s', '1');
    localStorage.setItem(chave, JSON.stringify(sessao)); localStorage.setItem('saga-sessao-conferida', JSON.stringify({ u: uid, ate: ag + 12 * 3600000, em: ag, semCorte: true }));
    localStorage.setItem('saga-ultima-atividade', String(ag)); localStorage.setItem('saga-tema', 'dark'); } catch (e) {}
}

let falhas = 0;
const ok = (c, m) => { console.log((c ? '  ok   ' : '  FALHOU ') + m); if (!c) falhas++; };

async function escrever(page, txt) {
  const area = page.locator('.input-comentario-wrap .saga-editor-area');
  if (await area.count()) { await area.click(); await page.keyboard.press('Control+A'); await page.keyboard.press('Delete'); await page.keyboard.type(txt); }
  else await page.fill('#commentInput', txt);
  await page.waitForTimeout(150);
}
async function rodada(browser, base, nome, opc) {
  console.log('\n== ' + nome);
  chamadas = []; comentarios = [];
  const ctx = await browser.newContext(opc);
  await ctx.route(SUPA + '/**', rotear);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)(?!fmoskdxgjulagedzjxxk)/, r => r.fulfill({ status: 204, body: '' }));
  await ctx.addInitScript(sessao, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, ag: Date.now() });
  const page = await ctx.newPage();
  const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  await page.goto(base + '/ficha_cliente_padrao_metalico_FINAL.html?pessoa_id=c1', { waitUntil: 'load' });
  try { await page.waitForSelector('#ppCAbre', { timeout: 20000, state: 'attached' }); } catch (e) { console.log(await page.evaluate(() => ({ proc: typeof getActiveProcess === 'function' && !!getActiveProcess(), card: !!document.getElementById('ppCartao'), wrap: !!document.querySelector('.input-comentario-wrap'), titulo: document.title, url: location.href, corpo: document.body.innerText.slice(0, 300) }))); console.log(chamadas.map(c => c[0]).join(',')); throw e; }
  await page.evaluate(() => { try { window.SagaFichaBlocos && SagaFichaBlocos.abrir('comentarios'); } catch (e) {} });
  ok(await page.evaluate(() => document.getElementById('ppCCorpo').hidden), 'próximo passo começa recolhido');
  ok(await page.evaluate(() => /Próximo passo e tarefa \(opcional\)/.test(document.getElementById('ppCAbre').textContent)), 'linha diz "+ Próximo passo e tarefa (opcional)"');
  ok(await page.evaluate(() => ['salvarSituacaoAcao', 'mudarFaseProcesso', 'concluirTarefa', 'concluirIntimacaoFicha'].every(n => typeof window[n] !== 'function' || !window[n].__pp)), 'situação, fase, tarefa e intimação não abrem a janela sozinhas');
  ok(!(await page.locator('text=obrigatório').count()), 'nenhum "obrigatório" na tela');
  // comentário sozinho
  await escrever(page, 'Liguei para o cliente, sem novidade.');
  await page.click('#btnEnviarComentario');
  await page.waitForTimeout(1200);
  ok(chamadas.some(c => c[0] === 'INSERT comentarios' && /^(<p>)?Liguei para o cliente, sem novidade\.(<\/p>)?$/.test(c[1].conteudo)), 'comentário sem passo grava como sempre (texto exato)');
  ok(!chamadas.some(c => c[0] === 'processo_passo_registrar'), 'sem processo_passo_registrar quando não há passo');
  if (PRINTS) { const el = page.locator('.input-comentario-wrap'); await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: path.join(PRINTS, nome.replace(/\W+/g, '_') + '_fechado.png') }); }
  // abre o próximo passo
  await page.click('#ppCAbre');
  await page.waitForTimeout(500);
  ok(await page.evaluate(() => !document.getElementById('ppCCorpo').hidden && document.getElementById('ppCAbre').getAttribute('aria-expanded') === 'true'), 'clicar abre o próximo passo');
  if (PRINTS) { const el = page.locator('.input-comentario-wrap'); await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: path.join(PRINTS, nome.replace(/\W+/g, '_') + '_aberto.png') }); }
  await escrever(page, 'Juntei o contracheque.');
  await page.fill('#ppCProx', 'Fazer o cálculo do PSS');
  chamadas = [];
  await page.click('#btnEnviarComentario');
  await page.waitForTimeout(1200);
  const reg = chamadas.find(c => c[0] === 'processo_passo_registrar');
  ok(!!reg && reg[1].p_proximo === 'Fazer o cálculo do PSS' && /contracheque/.test(reg[1].p_feito || ''), 'com passo grava pela processo_passo_registrar');
  // fechar sem preencher: abrir, escrever passo, fechar e enviar comentário = só comentário
  await page.waitForSelector('#ppCAbre');
  await page.click('#ppCAbre'); await page.waitForTimeout(450);
  await page.fill('#ppCProx', 'isto não deve ir');
  await page.click('#ppCAbre'); await page.waitForTimeout(550);
  ok(await page.evaluate(() => document.getElementById('ppCCorpo').hidden), 'clicar de novo recolhe');
  await escrever(page, 'Outro comentário.');
  chamadas = [];
  await page.click('#btnEnviarComentario'); await page.waitForTimeout(1200);
  ok(chamadas.some(c => c[0] === 'INSERT comentarios') && !chamadas.some(c => c[0] === 'processo_passo_registrar'), 'passo escrito mas recolhido não é gravado');
  // janela da ficha (Feito · registrar): fecha e salva sem passo
  await page.click('[data-pp="feito"]'); await page.waitForTimeout(500);
  ok(await page.evaluate(() => !document.getElementById('ppJanPular').hidden && !document.getElementById('ppJanFechar').hidden && document.getElementById('ppJCorpo').hidden), 'janela: pode fechar e o passo vem recolhido');
  if (PRINTS) await page.locator('#ppJanela .modal').screenshot({ path: path.join(PRINTS, nome.replace(/\W+/g, '_') + '_janela.png') });
  await page.fill('#ppJFeito', 'Conferi os autos.');
  chamadas = [];
  await page.click('#ppJanSalvar'); await page.waitForTimeout(1000);
  const rj = chamadas.find(c => c[0] === 'processo_passo_registrar');
  ok(!!rj && !rj[1].p_proximo && !rj[1].p_continua && !(await page.evaluate(() => document.getElementById('ppJanela').classList.contains('open'))), 'janela salva só o que foi feito e fecha');
  // janela de Minhas Tarefas / Intimações (saga_passo.js)
  await page.addScriptTag({ url: base + '/saga_passo.js' });
  const p = page.evaluate(() => window.SagaPasso.abrir({ processoId: 'pr1', origem: 'tarefa', titulo: 'Tarefa concluída: e agora?', feito: 'Concluí a tarefa.' }));
  await page.waitForSelector('#spJanela.aberto'); await page.waitForTimeout(400);
  ok(await page.evaluate(() => !document.getElementById('spPular').hidden && document.getElementById('spPassoCorpo').hidden), 'saga_passo: pode pular e o passo vem recolhido');
  if (PRINTS) await page.locator('#spJanela .sp-jan').screenshot({ path: path.join(PRINTS, nome.replace(/\W+/g, '_') + '_saga_passo.png') });
  chamadas = [];
  await page.click('#spSalvar'); await p;
  const rs = chamadas.find(c => c[0] === 'processo_passo_registrar');
  ok(!!rs && !rs[1].p_proximo && rs[1].p_feito === 'Concluí a tarefa.', 'saga_passo: salva sem passo');
  ok(!(await page.evaluate(() => window.__xss)), 'nome com HTML não executa');
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'sem rolar para o lado');
  ok(!erros.length, 'sem erro de JavaScript' + (erros.length ? ': ' + erros.join(' | ') : ''));
  await ctx.close();
}

(async () => {
  const s = await servidor(), base = 'http://127.0.0.1:' + s.address().port;
  const browser = await chromium.launch();
  try {
    await rodada(browser, base, 'computador', { viewport: { width: 1440, height: 900 } });
    await rodada(browser, base, 'iPhone', Object.assign({}, devices['iPhone 13']));
  } finally { await browser.close(); s.close(); }
  console.log(falhas ? '\nFALHOU: ' + falhas : '\nTUDO CERTO');
  process.exit(falhas ? 1 : 0);
})();
