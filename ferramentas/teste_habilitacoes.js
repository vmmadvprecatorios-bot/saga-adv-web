/* Teste das HABILITAÇÕES (25/12/2026, bloco 696) no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_habilitacoes.js [--prints pasta]
   Confere a lista, filtros, decisões, robô, erro à vista, F5, celular, claro e escuro e HTML como texto. */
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
const pedidos = [], decisoes = [];
global.ERRO = false; global.ATIVO = true;
const XSS = '<img src=x onerror="window.__xss=1">';
const LINHAS = [
  { id: 1, nome: 'José Inventado da Silva', cpf6: '111222', motivo: 'servidor_faleceu', mes: 202508, orgao: 'Universidade Inventada', cargo: 'PROFESSOR', grupo: 'pf', teses: ['GOE', XSS], pessoa_id: '00000000-0000-4000-8000-000000000009', codigo: 'VMM-99999', homonimos: 0, situacao: 'feito', buscado_em: '2026-12-26T02:00:00Z',
    pensionistas: [{ nome: 'Maria Inventada ' + XSS, tipo: 'Cônjuge', inicio: '2025-08-10', no_portal: true }],
    achados: [{ id: 11, numero: '00000010120204058000', tribunal: 'TRF5', classe: 'CUMPRIMENTO DE SENTENÇA CONTRA A FAZENDA PÚBLICA', orgao: '1ª Vara Inventada', data: '2026-03-02', link: 'https://exemplo.invalid/x', trecho: 'Trecho inventado ' + XSS, autores: 3, publicacoes: 4, nivel: 'seguro', motivo: 'Os 6 dígitos do CPF aparecem no texto da publicação.', credito: true, habilitacao: true },
      { id: 12, numero: '00000020120204058000', tribunal: 'TRF5', classe: 'PROCEDIMENTO COMUM', orgao: '2ª Vara Inventada', data: '2025-03-02', link: 'javascript:alert(1)', autores: 1, publicacoes: 1, nivel: 'conferir', requisitorio: 'sem_sinal', motivo: 'Nome completo igual.', no_saga: 'x', saga_codigo: 'VMM-99999-PSS' },
      { id: 13, numero: '00000030120074050000', tribunal: 'TRF5', classe: 'PRECATÓRIO', orgao: 'Presidência', data: '2024-07-30', link: '', trecho: 'EDITAL DE CIÊNCIA DE ELIMINAÇÃO DE PRECATÓRIOS', autores: 9, publicacoes: 1, nivel: 'forte', requisitorio: 'eliminacao', motivo: 'Nome completo igual.' }] },
  { id: 2, nome: 'Ana ' + XSS, cpf6: '333444', motivo: 'pensionista', mes: 202601, orgao: 'Órgão Inventado', homonimos: 2, situacao: 'na_fila', pensionistas: [], achados: null }];
function rpc(nome, corpo) {
  switch (nome) {
    case 'saga_inicio': return { perfil: PERFIL, permissoes: PERMS, equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'minhas_permissoes': return PERMS;
    case 'eh_admin_sistema': return true;
    case 'acesso_verificar': return { ok: true };
    case 'siape_mapa_painel': return { preparado: {}, pessoas: {}, orgaos: [{ cod: '1', nome: 'Órgão Inventado', n: 30 }], ufs: ['AL'], oportunidades: {}, config: {}, cargas: [], finalidade: 'teste' };
    case 'hab_painel': pedidos.push(corpo.p); return global.ERRO ? { __erro: true } : { total: 2, linhas: LINHAS, numeros: { pessoas: 50065, clientes: 1578, servidor_faleceu: 22048, pensionista: 14027, aposentado_saiu: 13990, buscadas: 120, fila: 49945, conferir: 2, seguros: 1, confirmados: 0 }, robo: { ativo: global.ATIVO, ultima: '2026-12-26T02:00:00Z', noite: 120 } };
    case 'hab_decidir': decisoes.push(corpo); return { ok: true };
    case 'hab_robo_ligar': global.ATIVO = corpo.p_ligar; return { ok: true };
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
    if (r && r.__erro) return json({ code: 'PGRST202', message: 'Could not find the function public.hab_painel(p) in the schema cache', details: null, hint: null }, 404);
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
  const ult = () => pedidos[pedidos.length - 1] || {};
  const largura = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  for (const modo of ['escuro', 'claro', 'iphone']) {
    const cel = modo === 'iphone', claro = modo !== 'escuro';
    console.log('Habilitações, ' + modo + ':');
    const { ctx, page, erros } = await contexto('teses.html?aba=mapa', cel ? Object.assign({}, devices['iPhone 13'], { claro }) : { deviceScaleFactor: PRINTS ? 2 : 1, claro });
    await page.waitForSelector('#msPartes [data-parte="habilitacoes"]', { timeout: 15000 }); await page.click('#msPartes [data-parte="habilitacoes"]');
    await page.waitForSelector('.hab-card', { timeout: 15000 }); await page.waitForTimeout(500);
    const t = await page.textContent('#msCorpo');
    confere('abre em processos a conferir', ult().ver === 'conferir', ult());
    confere('falecido, pensionista, número e nível', /José Inventado/.test(t) && /Maria Inventada/.test(t) && /0000001-01\.2020\.4\.05\.8000/.test(t) && /CPF confere/.test(t) && /VMM-99999-PSS/.test(t));
    confere('tese provável e requisitório', /Tese provável: GOE/.test(t) && /sem sinal de requisitório/.test(t));
    confere('edital de eliminação não aparece como expedido', /edital de eliminação: processo antigo arquivado/.test(t) && !/requisitório já expedido/.test(t));
    confere('CPF só mascarado', /\*\*\*\.111\.222-\*\*/.test(t));
    confere('link perigoso não vira link', await page.$$eval('.hab-proc a[target=_blank]', l => l.every(a => !/javascript:/.test(a.href))));
    confere('a tela não rola para o lado', await largura(page)); await foto(page, modo + '_habilitacoes');
    if (PRINTS) { await page.evaluate(() => document.querySelector('.hab-card').scrollIntoView({ block: 'center' })); await page.waitForTimeout(400); await foto(page, modo + '_cartao'); }
    await page.selectOption('#habMotivo', 'pensionista'); await page.selectOption('#habCliente', 'sim'); await page.type('#habDesde', '012024'); await page.waitForTimeout(700);
    confere('filtros vão para o banco', ult().motivo === 'pensionista' && ult().cliente === 'sim' && ult().desde === 202401 && await page.inputValue('#habDesde') === '01/2024', ult());
    await page.reload({ waitUntil: 'load' }); await page.waitForSelector('.hab-card', { timeout: 15000 }); await page.waitForTimeout(500);
    confere('F5 mantém a parte e os filtros', ult().motivo === 'pensionista' && ult().desde === 202401, ult());
    await page.selectOption('#habGrupo', 'foco'); await page.selectOption('#habReq', 'sem_sinal'); await page.waitForTimeout(500);
    confere('filtro de carreira e requisitório vai para o banco', ult().grupo === 'foco' && ult().requisitorio === 'sem_sinal', ult());
    await page.selectOption('#habReq', 'eliminacao'); await page.waitForTimeout(500); confere('filtro do edital de eliminação', ult().requisitorio === 'eliminacao', ult());
    await page.click('#habLimpar'); await page.waitForTimeout(500); confere('Limpar tira tudo', !ult().motivo && !ult().grupo && !ult().requisitorio && !ult().cliente && !ult().desde, ult());
    await page.click('[data-hdec="confirmado"]'); await page.waitForTimeout(400); confere('confirmar grava', decisoes[decisoes.length - 1].p_decisao === 'confirmado' && decisoes[decisoes.length - 1].p_achado === 11);
    await page.click('[data-hdec="nao"]'); await page.waitForSelector('#sagaPergCampo'); await page.fill('#sagaPergCampo', 'outro CPF'); await page.click('#sagaPergunta [data-r="1"]'); await page.waitForTimeout(400);
    confere('descartar com o motivo', decisoes[decisoes.length - 1].p_motivo === 'outro CPF');
    const nd = decisoes.length; await page.click('[data-hdec="nao"]'); await page.waitForSelector('#sagaPergCampo'); await page.keyboard.press('Escape'); await page.waitForTimeout(300); confere('cancelar não grava', decisoes.length === nd);
    await page.click('[data-hrobo]'); await page.waitForTimeout(500); confere('desligar a busca aparece', /desligada/.test(await page.textContent('#habRobo'))); await page.click('[data-hrobo]'); await page.waitForTimeout(400);
    global.ERRO = true; await page.click('[data-hver="todos"]'); await page.waitForTimeout(500); confere('erro do banco à vista', /Não deu para abrir as habilitações/.test(await page.textContent('#habLista'))); global.ERRO = false;
    confere('nada executou e sem erro', !(await page.evaluate(() => window.__xss)) && !erros.length, erros);
    await ctx.close();
  }

  await nav.close(); srv.close();
  console.log('\n' + ok + ' certos, ' + falhas + ' falhas');
  process.exit(falhas ? 1 : 0);
})();
