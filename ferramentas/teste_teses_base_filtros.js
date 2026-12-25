/* Teste dos FILTROS da Base de dados das teses (25/12/2026, bloco 683) no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_teses_base_filtros.js [--prints pasta]
   Confere em Teses e oportunidades > Base de dados > Por cliente: órgão, situação funcional e UF em menus de várias
   escolhas (SagaMenuVarios) com a quantidade, busca dentro do menu, vários de uma vez, órgão digitado ("+ Usar"),
   "Sem órgão no perfil", o que vai para o banco (listas orgaos/situacoes/ufs), Limpar filtros, F5 pelo SagaVolta
   (inclusive o estado antigo de texto), erro das opções à vista, celular sem rolar para o lado e opções de 40 px,
   claro e escuro, nome com HTML como texto (nada executa), sem erro no console. */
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
const PROD = '22222222-2222-4222-8222-222222222222';
const OPCOES = {
  orgaos: [{ v: 'Instituto Inventado do Seguro', nome: 'Instituto Inventado do Seguro', n: 66 },
    { v: 'Universidade Inventada', nome: 'Universidade Inventada', n: 30, variantes: [{ nome: 'Universidade Inventada', n: 20 }, { nome: 'UNIVERSIDADE INVENTADA', n: 10 }] },
    { v: 'Órgão <img src=x onerror="window.__xss=1">', nome: 'Órgão <img src=x onerror="window.__xss=1">', n: 1 }],
  sem_orgao: 104, situacoes: [{ v: 'aposentado', n: 35 }, { v: 'pensionista', n: 11 }, { v: 'ativo', n: 7 }], sem_situacao: 118,
  ufs: [{ v: 'AL', n: 150 }, { v: 'PE', n: 20 }], sem_uf: 2
};
for (let i = 0; i < 15; i++) OPCOES.orgaos.push({ v: 'Órgão inventado ' + i, nome: 'Órgão inventado ' + String(i).padStart(2, '0'), n: 15 - i });
const PAINEL = { ultima_ok: new Date().toISOString(), rodada: { ok: true, inicio: new Date().toISOString(), fim: new Date().toISOString() },
  totais: { clientes: 172, juridico: 100, captacao: 72, com_precatorio: 40, com_situacao: 54, situacao_planilha: 3, com_orgao: 68, orgao_planilha: 2 },
  produtos: [{ id: PROD, nome: 'Tese inventada', sigla: 'TINV', cor: '#3366aa', com_publico: true, apto: 5, confirmar: 2, falta: 9, tem: 1, faltam: { 'órgão': 4 } }] };
const buscas = [];
global.OPCOES_ERRO = false;
function rpc(nome, corpo) {
  switch (nome) {
    case 'saga_inicio': return { perfil: PERFIL, permissoes: PERMS, equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'minhas_permissoes': return PERMS;
    case 'eh_admin_sistema': return true;
    case 'acesso_verificar': return { ok: true };
    case 'teses_base_painel': return PAINEL;
    case 'teses_base_opcoes': return global.OPCOES_ERRO ? { __erro: true } : OPCOES;
    case 'teses_base_registrar': return { ok: true };
    case 'teses_base_clientes': buscas.push(corpo.p); return { total: 1, pagina: 1, limite: 50, linhas: [{ pessoa_id: 'pe1', nome: 'Maria Inventada', codigo: 'VMM-99999', fase: 'juridico', uf: 'AL', sit: 'aposentado', org: 'Universidade Inventada', teses: [{ p: PROD, e: 'apto' }] }] };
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
    if (r && r.__erro) return json({ code: 'PGRST202', message: 'Could not find the function public.teses_base_opcoes without parameters in the schema cache', details: null, hint: null }, 404);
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
  const ult = () => buscas[buscas.length - 1] || {};
  async function porCliente(page) {
    await page.waitForSelector('#tbVis [data-tb-vis="clientes"]', { timeout: 15000 });
    if (!(await page.$('#tbFOrg .mm-btn'))) await page.click('#tbVis [data-tb-vis="clientes"]');
    await page.waitForSelector('#tbFOrg .mm-btn', { timeout: 15000 }); await page.waitForTimeout(500);
  }

  for (const claro of [false, true]) {
    console.log('Base de dados > Por cliente, computador, ' + (claro ? 'claro' : 'escuro') + ':');
    const { ctx, page, erros } = await contexto('teses.html?aba=base', { deviceScaleFactor: PRINTS ? 2 : 1, claro });
    await porCliente(page);
    confere('campo de texto antigo do órgão saiu', !(await page.$('input#tbFOrg')) && !(await page.$('select#tbFSit')) && !(await page.$('select#tbFUf')));
    confere('botões começam sem escolha', (await page.textContent('#tbFOrg .mm-btn')).trim() === 'Todos os órgãos' && (await page.textContent('#tbFUf .mm-btn')).trim() === 'Todas as UFs');
    confere('1ª busca vai com listas vazias', Array.isArray(ult().orgaos) && ult().orgaos.length === 0 && ult().ufs.length === 0, ult());
    confere('"Limpar filtros" escondido sem filtro', await page.$eval('#tbLimpar', b => b.hidden));
    await page.click('#tbFOrg .mm-btn'); await page.waitForTimeout(300);
    confere('menu aberto não faz a tela rolar para o lado', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1) && await page.$eval('#tbFOrg .mm-painel', b => b.getBoundingClientRect().right <= innerWidth));
    confere('menu com todos os órgãos + "Sem órgão"', await page.$$eval('#tbFOrg .mm-op', l => l.length) === OPCOES.orgaos.length + 1);
    confere('mostra a quantidade de clientes', (await page.textContent('#tbFOrg .mm-op:has-text("Instituto Inventado") small')).trim() === '66');
    confere('caixas de marcar quadradas (sem esticar)', await page.$$eval('#tbFOrg .mm-op input', l => l.every(i => i.getBoundingClientRect().width < 30)));
    confere('nome com HTML aparece como texto', (await page.textContent('#tbFOrg .mm-lista')).includes('<img src=x'));
    await page.fill('#tbFOrg .mm-busca', 'universidade'); await page.waitForTimeout(250);
    confere('busca dentro do menu', await page.$$eval('#tbFOrg .mm-op', l => l.length) === 1);
    await page.click('#tbFOrg .mm-op:has-text("Universidade")'); await page.waitForTimeout(500);
    await page.fill('#tbFOrg .mm-busca', 'instituto'); await page.waitForTimeout(200);
    await page.click('#tbFOrg .mm-op:has-text("Instituto")'); await page.waitForTimeout(500);
    confere('vários órgãos vão para o banco como lista', JSON.stringify(ult().orgaos) === '["Universidade Inventada","Instituto Inventado do Seguro"]', ult().orgaos);
    await page.fill('#tbFOrg .mm-busca', 'PF'); await page.waitForTimeout(200);
    confere('órgão digitado: botão "+ Usar"', await page.isVisible('#tbFOrg [data-mm-usar]'));
    await page.press('#tbFOrg .mm-busca', 'Enter'); await page.waitForTimeout(500);
    confere('Enter usa a sigla digitada', ult().orgaos && ult().orgaos[2] === 'PF', ult().orgaos);
    await page.fill('#tbFOrg .mm-busca', 'sem org'); await page.waitForTimeout(200);
    await page.click('#tbFOrg .mm-op:has-text("Sem órgão")'); await page.waitForTimeout(500);
    confere('"Sem órgão no perfil" vai como __sem__', ult().orgaos && ult().orgaos.includes('__sem__'), ult().orgaos);
    await foto(page, (claro ? 'c' : 'e') + '1_menu_orgao');
    await page.click('#tbFOrg [data-mm-fechar]'); await page.waitForTimeout(300);
    confere('botão resume "4 opções escolhidas"', /4 opções escolhidas/.test(await page.textContent('#tbFOrg .mm-btn')));
    await page.click('#tbFSit .mm-btn'); await page.waitForTimeout(250);
    confere('situação com quantidade e "Sem situação"', (await page.textContent('#tbFSit .mm-op:has-text("Aposentado") small')).trim() === '35' && await page.isVisible('#tbFSit .mm-op:has-text("Sem situação")'));
    await page.click('#tbFSit .mm-op:has-text("Aposentado")'); await page.click('#tbFSit .mm-op:has-text("Pensionista")'); await page.waitForTimeout(500);
    confere('situações como lista', JSON.stringify(ult().situacoes) === '["aposentado","pensionista"]', ult().situacoes);
    await page.click('#tbFSit [data-mm-fechar]');
    await page.click('#tbFUf .mm-btn'); await page.waitForTimeout(250);
    confere('UF com quantidade (as que têm clientes primeiro)', (await page.textContent('#tbFUf .mm-op')).includes('AL') && (await page.textContent('#tbFUf .mm-op:has-text("AL") small')).trim() === '150');
    await page.fill('#tbFUf .mm-busca', 'pe'); await page.click('#tbFUf .mm-op:has-text("PE")'); await page.waitForTimeout(500);
    confere('UF como lista', JSON.stringify(ult().ufs) === '["PE"]', ult().ufs);
    await page.click('#tbFUf [data-mm-fechar]');
    confere('"Limpar filtros" aparece', !(await page.$eval('#tbLimpar', b => b.hidden)));
    confere('nada executou', !(await page.evaluate(() => window.__xss)));
    await foto(page, (claro ? 'c' : 'e') + '2_filtros');
    if (!claro) {
      await page.reload({ waitUntil: 'load' }); await porCliente(page); await page.waitForTimeout(500);
      confere('F5 volta em "Por cliente" com os filtros (SagaVolta)', /4 opções escolhidas/.test(await page.textContent('#tbFOrg .mm-btn')) && JSON.stringify(ult().ufs) === '["PE"]' && ult().situacoes.length === 2, ult());
      await page.click('#tbLimpar'); await page.waitForTimeout(600);
      confere('Limpar filtros zera os menus', (await page.textContent('#tbFOrg .mm-btn')).trim() === 'Todos os órgãos' && ult().orgaos.length === 0 && ult().situacoes.length === 0 && ult().ufs.length === 0 && ult().estado === 'oportunidade', ult());
      // estado antigo guardado (antes de 25/12) com o texto de um valor só: não quebra
      await page.evaluate(() => { Object.keys(sessionStorage).filter(x => /saga-volta/.test(x)).forEach(x => { try { const o = JSON.parse(sessionStorage.getItem(x)); if (o && o.telas && o.telas.teses_base) { o.telas.teses_base = { vis: 'clientes', f: { produto: '', estado: '', situacao: 'ativo', orgao: 'ufal', uf: 'AL', fase: '', busca: '', pagina: 1 } }; sessionStorage.setItem(x, JSON.stringify(o)); } } catch (e) {} }); });
      await page.reload({ waitUntil: 'load' }); await porCliente(page); await page.waitForTimeout(500);
      confere('estado antigo de texto não quebra a tela', (await page.textContent('#tbFOrg .mm-btn')).trim() === 'Todos os órgãos' && Array.isArray(ult().orgaos), ult());
    }
    confere('sem erro no console', erros.length === 0, erros);
    await ctx.close();
  }

  console.log('Base de dados, opções sem o bloco 683 no banco:');
  {
    global.OPCOES_ERRO = true;
    const { ctx, page, erros } = await contexto('teses.html?aba=base');
    await porCliente(page);
    confere('erro das opções à vista, com o motivo', /quantidades dos menus não vieram do banco/.test(await page.textContent('#tbConteudo')));
    await page.click('#tbFOrg .mm-btn'); await page.fill('#tbFOrg .mm-busca', 'UFAL'); await page.press('#tbFOrg .mm-busca', 'Enter'); await page.waitForTimeout(500);
    confere('órgão ainda pode ser digitado', JSON.stringify(ult().orgaos) === '["UFAL"]', ult().orgaos);
    global.OPCOES_ERRO = false;
    confere('só o erro esperado do banco no console', erros.every(e => /404|teses_base_opcoes/.test(e)), erros);
    await ctx.close();
  }

  console.log('Base de dados, iPhone:');
  {
    const { ctx, page, erros } = await contexto('teses.html?aba=base', Object.assign({}, devices['iPhone 13']));
    await porCliente(page);
    await page.click('#tbFOrg .mm-btn'); await page.waitForTimeout(300);
    confere('celular: caixas de marcar quadradas', await page.$$eval('#tbFOrg .mm-op input', l => l.every(i => i.getBoundingClientRect().width < 30)));
    { const hs = await page.$$eval('#tbFOrg .mm-op', l => l.slice(0, 5).map(b => Math.round(b.getBoundingClientRect().height))); confere('celular: opções com 40 px', hs.length && hs.every(h => h >= 40), hs); }
    confere('celular: painel dentro da tela', await page.$eval('#tbFOrg .mm-painel', b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; }));
    confere('celular: sem rolar para o lado', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]));
    await page.click('#tbFOrg .mm-op:has-text("Instituto")'); await page.waitForTimeout(400);
    if (PRINTS) await page.screenshot({ path: path.join(PRINTS, 'i1_iphone_base.png') });
    confere('celular: escolhe e busca', JSON.stringify(ult().orgaos) === '["Instituto Inventado do Seguro"]', ult().orgaos);
    confere('celular sem erro', erros.length === 0, erros);
    await ctx.close();
  }

  await nav.close(); srv.close();
  console.log('\n' + ok + ' certos, ' + falhas + ' falhas');
  process.exit(falhas ? 1 : 0);
})();
