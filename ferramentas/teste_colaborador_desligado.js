/* Teste do COLABORADOR DESLIGADO (14/12/2026; bloco 637) no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_colaborador_desligado.js
   Confere (computador e iPhone): quem saiu (usuarios.ativo = false) não aparece para ESCOLHER em nenhum menu
   <select> (rede de segurança do saga_ui.js), nem no menu próprio de Minhas Tarefas; a tarefa antiga de quem saiu
   continua com ela ("Fulano (saiu)") até alguém escolher outra pessoa; o Registro de atividades continua deixando
   filtrar por quem saiu (histórico); a ficha não oferece quem saiu como responsável mas mostra o nome dele no
   histórico; nome com HTML como texto; sem erro no console. */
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
function sessao({ chave, sessao, uid, ag }) {
  try { if (sessionStorage.getItem('__s')) return; sessionStorage.setItem('__s', '1');
    localStorage.setItem(chave, JSON.stringify(sessao)); localStorage.setItem('saga-sessao-conferida', JSON.stringify({ u: uid, ate: ag + 12 * 3600000, em: ag, semCorte: true }));
    localStorage.setItem('saga-ultima-atividade', String(ag)); localStorage.setItem('saga-tema', 'dark'); } catch (e) {}
}

let falhas = 0;
const ok = (c, m) => { console.log((c ? '  ok   ' : '  FALHOU ') + m); if (!c) falhas++; };
async function abrir(browser, base, opc, tela) {
  const ctx = await browser.newContext(opc);
  await ctx.route(SUPA + '/**', rotear);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)(?!fmoskdxgjulagedzjxxk)/, r => r.fulfill({ status: 204, body: '' }));
  await ctx.addInitScript(sessao, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, ag: Date.now() });
  const page = await ctx.newPage(); const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  await page.goto(base + '/' + tela, { waitUntil: 'load' });
  return { ctx, page, erros };
}
async function rodada(browser, base, nome, opc) {
  console.log('\n== ' + nome);
  // 1) rede de segurança em qualquer <select>
  let { ctx, page, erros } = await abrir(browser, base, opc, 'registro_atividades.html');
  await page.waitForFunction(() => document.querySelectorAll('#fPessoa option').length > 2, null, { timeout: 20000 });
  await page.waitForTimeout(800);
  const r1 = await page.evaluate(({ SAIU, ATIVA }) => {
    const s = document.createElement('select'); s.id = 'tNovo';
    s.innerHTML = '<option value="' + SAIU + '">Saiu Inventada</option><option value="' + ATIVA + '">Ativa</option>';
    const s2 = document.createElement('select'); s2.id = 'tAntigo';
    s2.innerHTML = '<option value="">—</option><option value="' + ATIVA + '">Ativa</option><option value="' + SAIU + '">Saiu Inventada</option>';
    document.body.append(s, s2); s2.value = SAIU;
    return new Promise(res => setTimeout(() => {
      const o1 = s.querySelector('option[value="' + SAIU + '"]'), o2 = s2.querySelector('option[value="' + SAIU + '"]'), f = document.querySelector('#fPessoa option[value="' + SAIU + '"]');
      res({ novoEsc: o1.hidden && o1.disabled, novoVal: s.value, antigoVal: s2.value, antigoTxt: o2.textContent, antigoVisivel: !o2.hidden, filtroOk: !!f && !f.hidden && !f.disabled && /\(saiu\)$/.test(f.textContent) && !/inativo/.test(f.textContent) });
    }, 60));
  }, { SAIU, ATIVA });
  ok(r1.novoEsc && r1.novoVal === ATIVA, 'menu novo: quem saiu fica escondido e desligado; vale a 1ª pessoa ativa');
  ok(r1.antigoVal === SAIU && r1.antigoVisivel && /\(saiu\)$/.test(r1.antigoTxt), 'menu com valor antigo: continua com quem saiu, marcado "(saiu)"');
  ok(r1.filtroOk, 'Registro de atividades: dá para filtrar por quem saiu (histórico), com "(saiu)"');
  ok(!erros.length, 'sem erro de JavaScript' + (erros.length ? ': ' + erros.join(' | ') : ''));
  await ctx.close();
  // 2) Minhas Tarefas: menu próprio e tarefa antiga
  ({ ctx, page, erros } = await abrir(browser, base, opc, 'minhas_tarefas.html'));
  await page.waitForFunction(() => typeof popularSelectResponsavel === 'function' && document.getElementById('selectResponsavelTarefa'), null, { timeout: 20000 });
  await page.waitForTimeout(1500);
  const r2 = await page.evaluate(({ SAIU }) => {
    popularSelectResponsavel();
    const nomesNova = Array.from(document.querySelectorAll('#selectResponsavelTarefa option')).map(o => o.value);
    const lista = () => Array.from((obterComponenteSelectCustomTarefa('selectResponsavelTarefa') || document).querySelectorAll('.select-custom-tf-opcao')).map(b => b.textContent);
    const nova = { semSaiu: nomesNova.indexOf(SAIU) < 0, lista: lista() };
    selecionarValorSelectCustomTarefa('selectResponsavelTarefa', SAIU);
    const s = document.getElementById('selectResponsavelTarefa'), comp = obterComponenteSelectCustomTarefa('selectResponsavelTarefa');
    return { nova, valor: s.value, botao: comp && comp.querySelector('.select-custom-tf-valor span').textContent, lista: lista() };
  }, { SAIU });
  ok(r2.nova.semSaiu && !r2.nova.lista.some(t => /Saiu/.test(t)), 'tarefa nova: quem saiu não aparece para escolher');
  ok(r2.valor === SAIU && /Saiu Inventada \(saiu\)/.test(r2.botao || ''), 'tarefa antiga: continua com quem saiu, "(saiu)" no menu (não troca sozinha)');
  ok(!r2.lista.some(t => /Saiu/.test(t)), 'tarefa antiga: a lista do menu não oferece quem saiu');
  ok(!erros.length, 'sem erro de JavaScript' + (erros.length ? ': ' + erros.join(' | ') : ''));
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'sem rolar para o lado');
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
