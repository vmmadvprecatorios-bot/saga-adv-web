/* Teste do MENU DE CARGO, ÓRGÃO E UF (10/12/2026) no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_menu_perfil.js [--prints pasta]
   Confere: Clientes por perfil (menu "Cargo ou profissão" com a quantidade, busca dentro do menu, vários de uma vez,
   valor digitado que não está na lista, o que vai para o banco, Limpar filtros, F5 pelo SagaVolta, público da tese) e
   "Editar público" da tese (Órgãos, Cargos e UFs em menu; o que é salvo); celular sem rolar para o lado; nome com HTML
   como texto (nada executa); sem erro no console. */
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
const CARGOS = [
  { v: 'agente administrativo', nome: 'Agente Administrativo', n: 41 },
  { v: 'analista tributario', nome: 'Analista Tributário', n: 12 },
  { v: 'auditor fiscal da receita federal', nome: 'Auditor-Fiscal da Receita Federal', n: 27 },
  { v: 'professor', nome: 'Professor', n: 63 },
  { v: 'tecnico em enfermagem', nome: 'Técnico em Enfermagem', n: 8 },
  { v: 'x', nome: 'Cargo <img src=x onerror="window.__xss=1"> "aspas"', n: 1 }
];
for (let i = 0; i < 30; i++) CARGOS.push({ v: 'cargo inventado ' + i, nome: 'Cargo inventado ' + String(i).padStart(2, '0'), n: i + 1 });
const OPCOES = {
  com_perfil: 120, total_pessoas: 300,
  situacao_funcional: [{ v: 'ativo', nome: 'Ativo', n: 50, id: 's1' }, { v: 'aposentado', nome: 'Aposentado', n: 60, id: 's2' }],
  orgao: [{ v: 'ufal', nome: 'UFAL', n: 30 }, { v: 'inss', nome: 'INSS', n: 22 },
    { v: 'grupo:receita-federal', nome: 'Receita Federal (órgão Receita + Fazenda com cargo da Receita)', n: 15, variantes: [{ nome: 'Receita Federal', n: 10 }, { nome: 'Ministério da Fazenda', n: 5 }] }],
  cargo: CARGOS,
  uf: [{ v: 'AL', n: 200 }, { v: 'PE', n: 30 }],
  teses: [{ id: '11111111-1111-4111-8111-111111111111', nome: 'PSS', n: 90 }]
};
const PRODUTO = { id: 'pr1', nome: 'Tese inventada dos auditores', ativo: true, tese_id: null, area_id: null, situacao_id: null, esferas: ['federal'], pessoa_tipo: ['pf'],
  publico_criterios: { cargos: ['Auditor-Fiscal da Receita Federal'], orgaos: ['UFAL'], ufs: ['AL'] }, publico: '', links: [], etiquetas: [] };
const buscas = [], salvos = [], registros = [];
function rpc(nome, corpo) {
  switch (nome) {
    case 'saga_inicio': return { perfil: PERFIL, permissoes: PERMS, equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'minhas_permissoes': return PERMS;
    case 'eh_admin_sistema': return true;
    case 'acesso_verificar': return { ok: true };
    case 'clientes_perfil_opcoes': return OPCOES;
    case 'exportacao_posso': return global.PODE_EXPORTAR !== false;
    case 'exportacao_registrar': registros.push(corpo); return { ok: true, registro: 1 };
    case 'clientes_perfil_buscar': buscas.push(corpo.p); return { total: 1, linhas: [{ pessoa_id: 'pe1', nome: 'Maria Inventada', cpf: '12345678901', perfil: { situacao_funcional: 'aposentado', orgao: 'UFAL', cargo: 'Professor' }, processos: [] }] };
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
  if (p.startsWith('/rest/v1/rpc/')) { let c = {}; try { c = req.postDataJSON() || {}; } catch (e) {} return json(rpc(p.slice(13), c)); }
  if (p.startsWith('/rest/v1/')) {
    const t = p.slice(9);
    if (t === 'usuarios') return json([PERFIL]);
    if (t === 'produtos_juridicos') {
      if (req.method() === 'PATCH') { salvos.push(req.postDataJSON()); return json({ id: 'pr1' }); }
      return json([PRODUTO]);
    }
    return json([]);
  }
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
  const ultimaBusca = () => buscas[buscas.length - 1] || {};

  for (const claro of [false, true]) {
    console.log('Clientes por perfil, computador, ' + (claro ? 'claro' : 'escuro') + ':');
    let { ctx, page, erros } = await contexto('clientes_perfil.html', { deviceScaleFactor: PRINTS ? 2 : 1, claro });
    await page.waitForSelector('#mmCargo .mm-btn', { timeout: 15000 }); await page.waitForTimeout(700);
    confere('campo de texto antigo saiu', !(await page.$('#fCargo')));
    confere('botão começa em "Todos"', (await page.textContent('#mmCargo .mm-btn')).trim() === 'Todos');
    await page.click('#mmCargo .mm-btn'); await page.waitForTimeout(300);
    confere('menu aberto não faz a tela rolar para o lado', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1) && await page.$eval('#mmCargo .mm-painel', b => b.getBoundingClientRect().right <= innerWidth));
    confere('menu abre com todos os cargos', await page.$$eval('#mmCargo .mm-op', l => l.length) === CARGOS.length);
    confere('mostra a quantidade de clientes', (await page.textContent('#mmCargo .mm-op:has-text("Professor") small')).trim() === '63');
    confere('nome com HTML aparece como texto', (await page.textContent('#mmCargo .mm-lista')).includes('<img src=x'));
    await page.fill('#mmCargo .mm-busca', 'auditor'); await page.waitForTimeout(250);
    confere('busca dentro do menu (sem acento)', await page.$$eval('#mmCargo .mm-op', l => l.length) === 1);
    await foto(page, (claro ? 'c' : 'e') + '1_menu_busca');
    await page.click('#mmCargo .mm-op:has-text("Auditor")'); await page.waitForTimeout(500);
    await page.fill('#mmCargo .mm-busca', 'tecnico'); await page.waitForTimeout(200);
    await page.click('#mmCargo .mm-op:has-text("Técnico")'); await page.waitForTimeout(500);
    confere('escolhe vários: vai para o banco separado por ;', ultimaBusca().cargo === 'Auditor-Fiscal da Receita Federal;Técnico em Enfermagem', ultimaBusca().cargo);
    await page.fill('#mmCargo .mm-busca', 'Perito médico'); await page.waitForTimeout(200);
    confere('valor que não está na lista: botão "Usar"', await page.isVisible('#mmCargo [data-mm-usar]'));
    await page.press('#mmCargo .mm-busca', 'Enter'); await page.waitForTimeout(500);
    confere('Enter usa o valor digitado', /;Perito médico$/.test(ultimaBusca().cargo), ultimaBusca().cargo);
    confere('valor digitado aparece marcado no alto', (await page.textContent('#mmCargo .mm-op')).includes('Perito médico'));
    await foto(page, (claro ? 'c' : 'e') + '2_varios_e_digitado');
    await page.click('#mmCargo [data-mm-fechar]'); await page.waitForTimeout(300);
    confere('botão resume "3 opções escolhidas"', /3 opções escolhidas/.test(await page.textContent('#mmCargo .mm-btn')));
    confere('conta como 1 filtro ativo', /1 ativo/.test(await page.textContent('#nFiltros')), await page.textContent('#nFiltros'));
    confere('nada executou', !(await page.evaluate(() => window.__xss)));
    // LGPD (bloco 678): botão do PDF só para quem exporta; CPF com asteriscos; exportação registrada
    confere('LGPD: botão Salvar em PDF à vista para quem exporta', await page.isVisible('#btnPdf'));
    await page.evaluate(() => { window.__pdf = null; SagaPdf.imprimir = function(o){ window.__pdf = o; }; });
    await page.click('#btnPdf'); await page.waitForTimeout(500);
    { const o = await page.evaluate(() => window.__pdf); const h = o ? o.paginas.join('') : '';
      confere('LGPD: PDF com o CPF mascarado', h.includes('***.456.789-**') && !h.includes('123.456.789-01'), h.slice(0, 200));
      confere('LGPD: exportação registrada antes do PDF', registros.length && registros[registros.length - 1].p_tela === 'Clientes por perfil' && registros[registros.length - 1].p_linhas === 1, registros.length); }
    if (!claro) {
      await page.reload({ waitUntil: 'load' }); await page.waitForSelector('#mmCargo .mm-btn'); await page.waitForTimeout(900);
      confere('F5 traz os cargos de volta (SagaVolta)', /3 opções escolhidas/.test(await page.textContent('#mmCargo .mm-btn')) && /Perito/.test(ultimaBusca().cargo), ultimaBusca().cargo);
      await page.click('#btnLimpar'); await page.waitForTimeout(500);
      confere('Limpar filtros zera o menu', (await page.textContent('#mmCargo .mm-btn')).trim() === 'Todos' && ultimaBusca().cargo === '');
      // estado antigo (antes de 10/12) com o texto separado por ;
      await page.evaluate(() => { const k = Object.keys(sessionStorage).filter(x => /saga-volta/.test(x)); k.forEach(x => { try { const o = JSON.parse(sessionStorage.getItem(x)); const alvo = o && (o.clientes_perfil || o); if (alvo && alvo.v) { alvo.v.fCargo = 'professor; analista'; delete alvo.sel.cargo; sessionStorage.setItem(x, JSON.stringify(o)); } } catch (e) {} }); });
    }
    confere('sem erro no console', erros.length === 0, erros);
    await ctx.close();
  }

  console.log('Clientes por perfil, iPhone:');
  {
    global.PODE_EXPORTAR = false; /* LGPD: quem não exporta não vê o botão do PDF */
    const { ctx, page, erros } = await contexto('clientes_perfil.html', Object.assign({}, devices['iPhone 13']));
    await page.waitForSelector('#mmCargo .mm-btn', { state: 'attached', timeout: 15000 }); await page.waitForTimeout(700);
    await page.click('#btnFiltros'); await page.waitForTimeout(600);
    await page.click('#mmCargo .mm-btn'); await page.waitForTimeout(300);
    { const hs = await page.$$eval('#mmCargo .mm-op', l => l.slice(0, 5).map(b => Math.round(b.getBoundingClientRect().height))); confere('celular: opções com 40 px', hs.length && hs.every(h => h >= 40), hs); }
    confere('celular: painel dentro da tela', await page.$eval('#mmCargo .mm-painel', b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; }));
    confere('celular: sem rolar para o lado', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]));
    await page.click('#mmCargo .mm-op:has-text("Professor")'); await page.waitForTimeout(400);
    if (PRINTS) await page.screenshot({ path: path.join(PRINTS, 'i1_iphone_clientes.png') });
    confere('LGPD: sem a permissão de exportar o botão do PDF some', !(await page.isVisible('#btnPdf')), await page.$eval('#btnPdf', b => [b.hidden, getComputedStyle(b).display]));
    global.PODE_EXPORTAR = true;
    confere('celular sem erro', erros.length === 0, erros);
    await ctx.close();
  }

  console.log('Teses > Editar público:');
  for (const opc of [{ deviceScaleFactor: PRINTS ? 2 : 1 }, Object.assign({}, devices['iPhone 13'])]) {
    const cel = !!opc.isMobile;
    const { ctx, page, erros } = await contexto('teses.html', opc);
    await page.waitForFunction(() => window.T && T.produtos && T.produtos.length > 0, null, { timeout: 15000 });
    await page.evaluate(() => { T.perm.editar = true; formPublico('pr1'); });
    await page.waitForSelector('#pcCar .mm-btn'); await page.waitForTimeout(800);
    confere((cel ? 'celular: ' : '') + 'cargo já escolhido aparece no botão', /Auditor-Fiscal/.test(await page.textContent('#pcCar .mm-btn')));
    confere((cel ? 'celular: ' : '') + 'UF já escolhida aparece no botão', (await page.textContent('#pcUf .mm-btn')).trim() === 'AL');
    await page.click('#pcOrg .mm-btn'); await page.waitForTimeout(300);
    const orgs = await page.$$eval('#pcOrg .mm-op span', l => l.map(x => x.textContent));
    confere((cel ? 'celular: ' : '') + 'órgãos dos clientes, sem o grupo e com as variantes', orgs.includes('INSS') && orgs.includes('Receita Federal') && !orgs.some(x => /órgão Receita \+/.test(x)), orgs);
    await page.click('#pcOrg .mm-op:has-text("INSS")'); await page.waitForTimeout(200);
    await page.click('#pcOrg [data-mm-fechar]');
    await page.click('#pcCar .mm-btn'); await page.waitForTimeout(300);
    confere((cel ? 'celular: ' : '') + 'cargos com quantidade', (await page.textContent('#pcCar .mm-op:has-text("Professor") small')).trim() === '63');
    await page.fill('#pcCar .mm-busca', 'Fiscal de tributos'); await page.press('#pcCar .mm-busca', 'Enter'); await page.waitForTimeout(300);
    if (!cel) await foto(page, 't1_editar_publico_cargo');
    else if (PRINTS) await page.screenshot({ path: path.join(PRINTS, 'i2_iphone_publico.png') });
    await page.click('#pcCar [data-mm-fechar]');
    await page.click('#pcUf .mm-btn'); await page.click('#pcUf .mm-op:has-text("PE")'); await page.click('#pcUf [data-mm-fechar]');
    confere((cel ? 'celular: ' : '') + 'sem rolar para o lado', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.click('#ppSalvarPub'); await page.waitForTimeout(800);
    const s = salvos[salvos.length - 1] || {}, c = s.publico_criterios || {};
    confere((cel ? 'celular: ' : '') + 'salva órgãos, cargos e UFs como lista', JSON.stringify(c.orgaos) === '["UFAL","INSS"]' && JSON.stringify(c.cargos) === '["Auditor-Fiscal da Receita Federal","Fiscal de tributos"]' && JSON.stringify(c.ufs) === '["AL","PE"]', c);
    confere((cel ? 'celular: ' : '') + 'sem erro no console', erros.length === 0, erros);
    await ctx.close();
  }

  await nav.close(); srv.close();
  console.log('\n' + ok + ' certos, ' + falhas + ' falhas');
  process.exit(falhas ? 1 : 0);
})();
