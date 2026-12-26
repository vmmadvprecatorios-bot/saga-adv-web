/* Teste da ACESSIBILIDADE (25/12/2026, auditoria etapa 3) no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_acessibilidade.js
   Confere (computador e iPhone): itens do menu lateral com role=link, tabindex e aria-current; Enter num item abre
   a tela; a foto abre o menu pelo teclado e Esc fecha devolvendo o foco; janela que abre recebe o foco, vira
   role=dialog, o Tab fica dentro e, ao fechar, o foco volta; botão só de ícone ganha o nome do title; "reduzir
   movimento" do aparelho vale para quem não escolheu, sem gravar nada, e a escolha da pessoa vence.
   Parte 2 (26/12, etapa 11): "Pular para o conteúdo", avisos lidos pelo leitor de tela, partes clicáveis pelo teclado,
   campos sem rótulo com nome, sino com a quantidade e busca do topo com nome. */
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
const SAIU = '11111111-1111-4111-8111-111111111111', ATIVA = '22222222-2222-4222-8222-222222222222', EU = '33333333-3333-4333-8333-333333333333';
const PERFIL = { id: EU, auth_user_id: UID, nome_completo: 'Pessoa de Teste', email: 'teste@exemplo.invalid', eh_administrador: true, ativo: true, preferencias: {} };
const USUARIOS = [PERFIL, { id: ATIVA, auth_user_id: 'a2', nome_completo: 'Ativa <b>Inventada</b>', ativo: true }, { id: SAIU, auth_user_id: null, nome_completo: 'Saiu Inventada', ativo: false }];
const EQUIPE = USUARIOS.map(u => ({ id: u.id, nome_completo: u.nome_completo, ativo: u.ativo, tem_login: !!u.auth_user_id }));
const PERMS = (() => { const t = fs.readFileSync(path.join(RAIZ, 'saga_ui.js'), 'utf8'); return [...new Set((t.match(/'[a-z_]+\.[a-z_]+'/g) || []).map(x => x.slice(1, -1)))]; })();
const TAREFA = { id: 'tf111111-1111-4111-8111-111111111111', titulo: 'Tarefa antiga de quem saiu', descricao: '', responsavel_id: SAIU, criado_por_id: EU, status: 'pendente', prioridade: 'media', coluna_id: null, criado_em: '2026-11-01T10:00:00Z', atualizado_em: '2026-11-01T10:00:00Z' };
function rpc(nome) {
  switch (nome) {
    case 'saga_inicio': return { perfil: PERFIL, permissoes: PERMS, equipe: EQUIPE, cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'acesso_verificar': return { ok: true };
    case 'minhas_permissoes': return PERMS;
    case 'verificar_permissao': case 'eh_admin_sistema': return true;
    case 'meu_perfil_id': return EU;
    case 'usuarios_que_veem_tarefas': return [EU, ATIVA];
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
  if (p.startsWith('/rest/v1/rpc/')) return json(rpc(p.slice(13)));
  if (p.startsWith('/rest/v1/')) {
    const t = p.slice(9), unico = /vnd\.pgrst\.object/.test(req.headers()['accept'] || '');
    let l = [];
    if (t === 'usuarios') { l = USUARIOS.slice(); const q = u.searchParams; if (q.get('auth_user_id')) l = [PERFIL]; if (q.get('ativo') === 'eq.true') l = l.filter(x => x.ativo); }
    if (t === 'tarefas' && req.method() === 'GET') l = [TAREFA];
    if (unico) return l.length ? json(l[0]) : route.fulfill({ status: 406, headers: Object.assign({ 'Content-Type': 'application/json' }, cab), body: JSON.stringify({ code: 'PGRST116', message: 'sem linhas' }) });
    return json(l, { 'Content-Range': '0-' + Math.max(0, l.length - 1) + '/' + l.length });
  }
  if (p.startsWith('/storage/')) return json([]);
  return json({ ok: true });
}
function sessao({ chave, sessao, uid, ag, mov }) {
  try { if (sessionStorage.getItem('__s')) return; sessionStorage.setItem('__s', '1');
    localStorage.setItem(chave, JSON.stringify(sessao)); localStorage.setItem('saga-sessao-conferida', JSON.stringify({ u: uid, ate: ag + 12 * 3600000, em: ag, semCorte: true }));
    localStorage.setItem('saga-ultima-atividade', String(ag)); localStorage.setItem('saga-tema', 'dark'); if (mov) localStorage.setItem('saga-movimento', mov); } catch (e) {}
}

let falhas = 0;
const ok = (c, m) => { console.log((c ? '  ok   ' : '  FALHOU ') + m); if (!c) falhas++; };
async function abrir(browser, base, opc, tela, mov) {
  const ctx = await browser.newContext(opc);
  await ctx.route(SUPA + '/**', rotear);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)(?!fmoskdxgjulagedzjxxk)/, r => r.fulfill({ status: 204, body: '' }));
  await ctx.addInitScript(sessao, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, ag: Date.now(), mov: mov || null });
  const page = await ctx.newPage(); const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  await page.goto(base + '/' + tela, { waitUntil: 'load' });
  return { ctx, page, erros };
}

async function rodada(browser, base, nome, opc) {
  console.log('\n== ' + nome);
  let { ctx, page, erros } = await abrir(browser, base, opc, 'minhas_tarefas.html');
  await page.waitForFunction(() => document.querySelector('#sidebarSaga .nav-item[role=link]'), null, { timeout: 20000 });
  await page.waitForTimeout(800);
  const r1 = await page.evaluate(() => {
    const itens = Array.from(document.querySelectorAll('#sidebarSaga .nav-item:not(.sg-sonda-num)'));
    const ativo = document.querySelector('#sidebarSaga .nav-item.active');
    return { sem: itens.filter(i => !(i.getAttribute('role') === 'link' && i.getAttribute('tabindex') === '0')).map(i => i.outerHTML.slice(0,120)), todos: itens.every(i => i.getAttribute('role') === 'link' && i.getAttribute('tabindex') === '0'), atual: ativo && ativo.getAttribute('aria-current'),
      nav: document.getElementById('sidebarSaga').getAttribute('aria-label'), av: document.getElementById('avatarTop').getAttribute('role') };
  });
  ok(r1.todos, 'menu lateral: todo item é link para o leitor de tela e alcançável pelo Tab');
  ok(r1.atual === 'page', 'menu lateral: a tela aberta marcada (aria-current)');
  const semNome = await page.evaluate(() => Array.from(document.querySelectorAll('#topbarSaga button,#topbarSaga a[href],#topbarSaga [role=button]')).filter(b => b.getClientRects().length && !(b.textContent||'').trim() && !b.getAttribute('aria-label') && !b.getAttribute('aria-labelledby')).map(b => b.id || b.className));
  ok(!semNome.length, 'barra de cima: todo botão à vista tem nome' + (semNome.length ? ': ' + semNome.join(', ') : ''));
  ok(r1.nav === 'Menu do SAGA' && r1.av === 'button', 'menu com nome e foto como botão');
  // janela
  const r2 = await page.evaluate(() => new Promise(res => {
    const b = document.createElement('button'); b.id = 'tOrig'; b.textContent = 'origem'; document.querySelector('main,.main-content,body').appendChild(b); b.focus();
    const ov = document.createElement('div'); ov.className = 'teste-overlay'; ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:9999;display:flex;align-items:center;justify-content:center';
    ov.innerHTML = '<div class="caixa" style="background:#fff;padding:20px"><h2>Janela de teste</h2><input id="j1"><button id="j2" type="button">OK</button><button id="j3" type="button" title="Apagar item"><svg viewBox="0 0 1 1"></svg></button></div>';
    document.body.appendChild(ov);
    setTimeout(() => res({ ativa: ov.hasAttribute('data-saga-janela-ativa'), role: ov.getAttribute('role'), modal: ov.getAttribute('aria-modal'), titulo: !!ov.getAttribute('aria-labelledby'),
      focoDentro: ov.contains(document.activeElement), nomeIcone: document.getElementById('j3').getAttribute('aria-label') }), 700);
  }));
  ok(r2.ativa && r2.role === 'dialog' && r2.titulo, 'janela: vira dialog com o título como nome');
  ok(r2.focoDentro, 'janela: o foco vai para dentro dela');
  ok(r2.nomeIcone === 'Apagar item', 'botão só de ícone ganha o nome do title');
  await page.focus('#j3'); await page.keyboard.press('Tab');
  ok(await page.evaluate(() => document.activeElement && document.activeElement.id === 'j1'), 'janela: Tab no último volta para o primeiro (fica dentro)');
  await page.keyboard.press('Shift+Tab');
  ok(await page.evaluate(() => document.activeElement && document.activeElement.id === 'j3'), 'janela: Shift+Tab no primeiro vai para o último');
  const r3 = await page.evaluate(() => new Promise(res => { document.querySelector('.teste-overlay').remove(); setTimeout(() => res(document.activeElement && document.activeElement.id), 300); }));
  ok(r3 === 'tOrig', 'janela fechada: o foco volta para onde estava');
  // foto pelo teclado
  await page.focus('#avatarTop'); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
  const r4 = await page.evaluate(() => ({ aberto: document.getElementById('avatarPop').classList.contains('open'), foco: document.activeElement && document.activeElement.classList.contains('pop-row'), exp: document.getElementById('avatarTop').getAttribute('aria-expanded') }));
  ok(r4.aberto && r4.foco && r4.exp === 'true', 'foto: Enter abre o menu e o foco vai para a 1ª opção');
  await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  ok(await page.evaluate(() => !document.getElementById('avatarPop').classList.contains('open') && document.activeElement.id === 'avatarTop'), 'foto: Esc fecha e o foco volta para a foto');
  // PARTE 2 (etapa 11): pular para o conteúdo, avisos falados, partes clicáveis, campos sem nome, sino
  // tela recém-aberta: o Tab começa do topo da página
  await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => document.getElementById('sagaPular') && document.querySelector('#sidebarSaga .nav-item[role=link]'), null, { timeout: 20000 }); await page.waitForTimeout(600);
  await page.keyboard.press('Tab');
  const p1 = await page.evaluate(() => { const a = document.activeElement; return { id: a && a.id, vis: a && getComputedStyle(a).opacity === '1', prim: document.body.firstElementChild && document.body.firstElementChild.id }; });
  ok(p1.prim === 'sagaPular' && p1.id === 'sagaPular' && p1.vis, '1º Tab mostra "Pular para o conteúdo"');
  await page.keyboard.press('Enter'); await page.waitForTimeout(100);
  ok(await page.evaluate(() => { const a = document.activeElement; return !!a && (a.tagName === 'MAIN' || a.getAttribute('role') === 'main'); }), '"Pular para o conteúdo" leva o foco ao conteúdo da tela');
  const p2 = await page.evaluate(() => new Promise(res => {
    const t = document.createElement('div'); t.className = 'toast error'; t.textContent = 'Erro <b>inventado</b> ao gravar'; document.body.appendChild(t);
    window.sagaAviso('Salvo com sucesso (inventado)');
    const d = document.createElement('div'); d.innerHTML = '<div id="tClic" onclick="window.__clic=(window.__clic||0)+1">Abrir item inventado</div><div id="tComBotao" onclick="void 0">Cartão <button type="button">x</button></div>'
      + '<div><label>Nome inventado</label><input id="tCampo"></div><input id="tPh" placeholder="Buscar inventado"><table><tr><th><input type="checkbox" id="tTodos"></th></tr></table>';
    document.querySelector('main,[role=main],body').appendChild(d);
    const c = document.getElementById('notifCount'); if (c) { c.textContent = '3'; c.style.display = 'inline-flex'; }
    setTimeout(() => { const f = s => (document.querySelector('.saga-fala[aria-live=' + s + ']') || {}).textContent || '';
      const lab = document.getElementById('tCampo').getAttribute('aria-labelledby');
      res({ erro: f('assertive'), polite: f('polite'), clic: document.getElementById('tClic').getAttribute('role') + '/' + document.getElementById('tClic').getAttribute('tabindex'),
        comBotao: document.getElementById('tComBotao').getAttribute('tabindex'), campo: lab && document.getElementById(lab) && document.getElementById(lab).textContent,
        ph: document.getElementById('tPh').getAttribute('aria-label'), todos: document.getElementById('tTodos').getAttribute('aria-label'),
        sino: document.getElementById('notifBtn') && document.getElementById('notifBtn').getAttribute('aria-label'), busca: (document.getElementById('globalSearch') || {}).ariaLabel || '' }); }, 900);
  }));
  ok(p2.erro === 'Erro <b>inventado</b> ao gravar', 'aviso de erro é lido pelo leitor de tela (prioridade), como texto');
  ok(/Salvo com sucesso/.test(p2.polite), 'aviso comum é lido pelo leitor de tela');
  ok(p2.clic === 'null/0', 'parte clicável fica alcançável pelo Tab (sem mudar o desenho)');
  ok(p2.comBotao === null, 'cartão com botão dentro fica como está (sem botão dentro de botão)');
  ok(p2.campo === 'Nome inventado' && p2.ph === 'Buscar inventado' && p2.todos === 'Marcar todas as linhas', 'campos sem rótulo ganham nome (label ao lado, exemplo, marcar todos)');
  ok(p2.sino === 'Notificações, 3 novas', 'sino diz a quantidade');
  ok(/Buscar no SAGA/.test(p2.busca), 'busca do topo com nome');
  await page.focus('#tClic'); await page.keyboard.press('Enter'); await page.keyboard.press(' ');
  const p3 = await page.evaluate(() => { const e = document.getElementById('tClic'); return { n: window.__clic || 0, fv: e.matches(':focus-visible'), out: getComputedStyle(e).outlineStyle }; });
  ok(p3.n === 2, 'parte clicável abre com Enter e com Espaço');
  ok(!p3.fv || p3.out === 'solid', 'foco visível pelo teclado');
  ok(!erros.length, 'sem erro de JavaScript' + (erros.length ? ': ' + erros.join(' | ') : ''));
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'sem rolar para o lado');
  // Enter num item do menu abre a tela (só no computador: no celular o menu fica fechado)
  if (!opc.isMobile) {
    await page.focus('#sidebarSaga .nav-item[data-tela="dashboard"]'); await page.keyboard.press('Enter');
    await page.waitForURL(/dashboard_padrao_metalico/, { timeout: 10000 }).catch(() => {});
    ok(/dashboard_padrao_metalico/.test(page.url()), 'menu: Enter num item abre a tela');
  }
  await ctx.close();
  // movimento reduzido do aparelho
  for (const [mov, espera, txt] of [[null, true, 'aparelho com "reduzir movimento" e sem escolha: movimento reduzido'], ['normal', false, 'escolha "normal" da pessoa vence o aparelho']]) {
    ({ ctx, page, erros } = await abrir(browser, base, Object.assign({ reducedMotion: 'reduce' }, opc), 'minhas_tarefas.html', mov));
    await page.waitForTimeout(800);
    const r = await page.evaluate(() => ({ cls: document.documentElement.classList.contains('saga-sem-movimento'), gravou: Object.prototype.hasOwnProperty.call(localStorage, 'saga-movimento') ? Storage.prototype.getItem.call(localStorage, 'saga-movimento') : null, sinc: localStorage.getItem('saga-sinc-t') || '' }));
    ok(r.cls === espera, txt);
    if (!mov) ok(r.gravou === null && !/saga-movimento/.test(r.sinc), 'nada gravado nem mandado para a conta');
    await ctx.close();
  }
  ({ ctx, page, erros } = await abrir(browser, base, opc, 'minhas_tarefas.html'));
  await page.waitForTimeout(600);
  ok(await page.evaluate(() => !document.documentElement.classList.contains('saga-sem-movimento')), 'aparelho sem "reduzir movimento": movimento normal');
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
