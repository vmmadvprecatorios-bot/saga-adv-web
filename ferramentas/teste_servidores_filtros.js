/* Teste dos FILTROS de carreira/cargo e salário dos servidores (25/12/2026, bloco 695) no Chromium com o Supabase SIMULADO e
   dados INVENTADOS.   node ferramentas/teste_servidores_filtros.js [--prints pasta]
   Confere em Teses e oportunidades > Base única > Pessoas e Mapa dos servidores > Eventos: menu de carreira/cargo, faixa de
   salário e máscara, o que vai para o banco, colunas, Limpar, F5 (SagaVolta), aviso do Estado, banco sem o bloco 695
   (nunca filtra calado), celular, claro e escuro, HTML como texto, sem erro no console. */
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
const OPC = { pronta: true, carreiras: [{ v: 'c:medicos', nome: 'Médicos e peritos médicos', n: 11000 }, { v: 'c:pf', nome: 'Polícia Federal', n: 9000 }],
  cargos: [{ v: '=MEDICO', nome: 'MEDICO', n: 900 }, { v: '=CARGO INVENTADO', nome: 'CARGO INVENTADO', n: 40 }, { v: '=<img src=x onerror="window.__xss=1">', nome: '<img src=x onerror="window.__xss=1">', n: 3 }] };
const buscas = [], mapas = [];
global.OPCOES_ERRO = false;
const V = (o) => Object.assign({ lista: 'ativo', ente: 'União', esfera: 'federal', cargo: 'MEDICO', orgao: 'Órgão Inventado', no_portal: true, valor: 21500.5, tipo: 'bruto', mes: 202611 }, o);
const LINHAS = [
  { id: 1, nome: 'Maria Inventada', doc: '***.111.222-**', uf: 'AL', selos: [], situacao: 'ativo', cargos: [V({})] },
  { id: 2, nome: 'João <img src=x onerror="window.__xss=1">', doc: '***.333.444-**', selos: [], situacao: 'sem_portal', cargos: [V({ lista: 'aposentado', ente: 'Estado de Alagoas', esfera: 'estadual', cargo: null, orgao: null, valor: 13383.6 }), V({ ente: 'Município de Maceió', esfera: 'municipal', cargo: 'PROFESSOR', valor: 2366.07, mes: 202109 })] },
  { id: 3, nome: 'Sem Vínculo Inventado', doc: null, selos: [], situacao: 'sem_portal', orgao: 'Órgão da listagem', cargos: null }];
const EVS = [{ mes: 202610, evento: 'aposentou', lista: 'A', nome: 'Pedro Inventado', cpf6: '555666', orgao: 'Órgão Inventado', cargo: 'MEDICO', bruto: 25000, bruto_mes: 202611, no_portal: true, clientes: [], detalhe: {} }];
function rpc(nome, corpo) {
  switch (nome) {
    case 'saga_inicio': return { perfil: PERFIL, permissoes: PERMS, equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'minhas_permissoes': return PERMS;
    case 'eh_admin_sistema': return true;
    case 'acesso_verificar': return { ok: true };
    case 'base_cargos_opcoes': return global.OPCOES_ERRO ? { __erro: true } : OPC;
    case 'base_painel': return { totais: {}, situacoes: {}, fontes: [], rodada: null };
    case 'base_buscar': buscas.push(corpo); return { total: 3, linhas: LINHAS };
    case 'siape_mapa_painel': return { preparado: {}, pessoas: {}, orgaos: [{ cod: '1', nome: 'Órgão Inventado', n: 30 }], ufs: ['AL'], oportunidades: {}, config: {}, cargas: [], finalidade: 'teste' };
    case 'siape_mapa_eventos': mapas.push(corpo.p); return { total: 1, linhas: EVS };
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
    if (r && r.__erro) return json({ code: 'PGRST202', message: 'Could not find the function public.base_cargos_opcoes(p_esfera) in the schema cache', details: null, hint: null }, 404);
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

  const pf = () => ult().p_filtros || {};
  const largura = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  for (const modo of (process.env.MODO ? [process.env.MODO] : ['escuro', 'claro', 'iphone'])) {
    const cel = modo === 'iphone', claro = modo !== 'escuro';
    const opc = cel ? Object.assign({}, devices['iPhone 13'], { claro }) : { deviceScaleFactor: PRINTS ? 2 : 1, claro };
    console.log('Base única > Pessoas, ' + modo + ':');
    let { ctx, page, erros } = await contexto('teses.html?aba=base-unica', opc);
    await page.waitForSelector('#aba-base-unica [data-parte="pessoas"]', { timeout: 15000 }); await page.click('#aba-base-unica [data-parte="pessoas"]');
    await page.waitForSelector('#buCs .mm-btn', { timeout: 15000 }); await page.waitForTimeout(600);
    confere('sem filtro, nada de cargo vai para o banco', !pf().cargos && !pf().sal_de, ult());
    confere('cargo e salário de cada pessoa na lista', /MEDICO/.test(await page.textContent('#buLista')) && /21\.500,50/.test(await page.textContent('#buLista')) && /13\.383,60/.test(await page.textContent('#buLista')));
    await page.click('#buCs .mm-btn'); await page.waitForTimeout(300);
    confere('menu traz carreiras e cargos com quantidade', await page.$$eval('#buCs .mm-op', l => l.length) === 5);
    confere('painel dentro da tela', await page.$eval('#buCs .mm-painel', b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; }));
    await page.click('#buCs .mm-op:has-text("Médicos")'); await page.waitForTimeout(300);
    await page.fill('#buCs .mm-busca', 'guarda muni'); await page.press('#buCs .mm-busca', 'Enter'); await page.waitForTimeout(700);
    confere('carreira e texto digitado vão como lista', JSON.stringify(pf().cargos) === '["c:medicos","guarda muni"]', pf());
    await foto(page, modo + '_base_menu');
    await page.click('#buCs [data-mm-fechar]');
    await page.selectOption('#buFaixa', '3'); await page.waitForTimeout(700);
    confere('faixa pronta de salário', pf().sal_de === 10000 && pf().sal_ate === 20000 && await page.inputValue('#buSalDe') === '10.000', pf());
    await page.fill('#buSalAte', ''); await page.type('#buSalAte', '35000'); await page.waitForTimeout(700);
    confere('digitado com ponto sozinho', await page.inputValue('#buSalAte') === '35.000' && pf().sal_ate === 35000 && await page.inputValue('#buFaixa') === 'outra', pf());
    await page.selectOption('#buSit', 'ativo'); await page.waitForTimeout(700);
    confere('situação e cargo juntos', ult().p_situacao === 'ativo' && pf().cargos.length === 2);
    confere('avisa o que o Estado não publica', /Estado de Alagoas: o Portal não mostra o cargo/.test(await page.textContent('#buLista')) && /LÍQUIDO/.test(await page.textContent('#buLista')));
    confere('a tela não rola para o lado', await largura(page));
    await foto(page, modo + '_base_filtros');
    await page.reload({ waitUntil: 'load' }); await page.waitForSelector('#buCs .mm-btn', { timeout: 15000 }); await page.waitForTimeout(900);
    confere('F5 mantém os filtros', (pf().cargos || []).length === 2 && pf().sal_de === 10000 && await page.inputValue('#buSalDe') === '10.000', ult());
    await page.click('#buLimpar'); await page.waitForTimeout(700);
    confere('Limpar tira tudo', !pf().cargos && !pf().sal_de && !(await page.inputValue('#buSalDe')), ult());
    confere('nada executou e sem erro', !(await page.evaluate(() => window.__xss)) && !erros.length, erros);
    await ctx.close();

    console.log('Mapa > Eventos, ' + modo + ':');
    ({ ctx, page, erros } = await contexto('teses.html?aba=mapa', opc));
    await page.waitForSelector('#msPartes [data-parte="eventos"]', { timeout: 15000 }); await page.click('#msPartes [data-parte="eventos"]');
    await page.waitForSelector('#evCs .mm-btn', { timeout: 15000 }); await page.waitForTimeout(600);
    const m = () => mapas[mapas.length - 1] || {};
    await page.click('#evCs .mm-btn'); await page.click('#evCs .mm-op:has-text("Polícia Federal")'); await page.click('#evCs [data-mm-fechar]');
    await page.selectOption('#evFaixa', '5'); await page.waitForTimeout(800);
    confere('carreira e salário vão para o banco', JSON.stringify(m().cargos) === '["c:pf"]' && m().sal_de === 30000 && !m().sal_ate, m());
    confere('salário na linha', /25\.000,00/.test(await page.textContent('#evLista2')));
    confere('a tela não rola para o lado', await largura(page));
    await foto(page, modo + '_mapa_filtros');
    await page.reload({ waitUntil: 'load' }); await page.waitForSelector('#evCs .mm-btn', { timeout: 15000 }); await page.waitForTimeout(800);
    confere('F5 mantém os filtros do Mapa', JSON.stringify(m().cargos) === '["c:pf"]' && m().sal_de === 30000, m());
    await page.click('#evLimpar'); await page.waitForTimeout(700);
    confere('Limpar tira tudo', !m().cargos && !m().sal_de, m());
    confere('sem erro', !erros.length, erros);
    await ctx.close();
  }
  console.log('Banco sem o bloco 695:');
  {
    global.OPCOES_ERRO = true;
    const { ctx, page } = await contexto('teses.html?aba=base-unica&base=pessoas', {});
    await page.waitForSelector('#buCs .mm-btn', { timeout: 15000 });
    await page.selectOption('#buFaixa', '3'); await page.waitForTimeout(900);
    confere('avisa que não filtrou e não manda o filtro', /NÃO está filtrada por cargo e salário/.test(await page.textContent('#buLista')) && !pf().sal_de, ult());
    const n = await page.evaluate(() => { window.__baixou = 0; const c = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) window.__baixou++; return c.call(this); }; return 0; });
    await page.click('#buCsv'); await page.waitForTimeout(700);
    confere('CSV não sai sem filtrar', (await page.evaluate(() => window.__baixou)) === n);
    global.OPCOES_ERRO = false; await ctx.close();
  }

  await nav.close(); srv.close();
  console.log('\n' + ok + ' certos, ' + falhas + ' falhas');
  process.exit(falhas ? 1 : 0);
})();
