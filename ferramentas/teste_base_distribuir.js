/* Teste de MARCAR e DISTRIBUIR pessoas da Base única para a Captação (26/12/2026, blocos 713 a 715) no Chromium com o Supabase
   SIMULADO e dados INVENTADOS.   node ferramentas/teste_base_distribuir.js [--prints pasta]   (MODO=escuro|claro|iphone) */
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
const buscas = [], mapas = [], dist = [], desf = []; let ERRO_NA = 0, DESFEITA = false;
const T1 = '11111111-1111-4111-8111-111111111111', C = [1, 2, 3].map(i => 'c' + i + '000000-0000-4000-8000-000000000000');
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
    case 'base_buscar': buscas.push(corpo); if ((corpo.p_filtros || {}).so_ids) return { total: 34047, ids: Array.from({ length: Math.min(corpo.p_limite, 34047) }, (_, i) => i + 1) }; return { total: 34047, linhas: LINHAS };
    case 'base_distribuir_opcoes': return { teses: [{ id: T1, nome: 'PSS', sigla: 'PSS' }, { id: '22222222-2222-4222-8222-222222222222', nome: 'Tese <img src=x onerror="window.__xss=1">', sigla: 'XX' }],
      equipe: [{ id: C[0], nome: 'Helena Inventada', abertas: 212, cap: true }, { id: C[1], nome: 'Carla <img src=x onerror="window.__xss=1">', abertas: 1, cap: true }, { id: C[2], nome: 'Tiago Modelo', abertas: 0, cap: false }],
      ultimas: [{ id: 7, tese: 'PSS', total: 45, em: '2026-12-26T15:00:00Z', filtro: 'Receita Federal', partes: [{ nome: 'Helena Inventada', n: 45 }], desfeito_em: DESFEITA ? '2026-12-26T16:00:00Z' : null, desfeito: DESFEITA ? { saem: 44, ficam: 1 } : null }] };
    case 'base_distribuir': { const q = (corpo.p_partes || []).reduce((a, p) => a + p.quantidade, 0); if (corpo.p_confirmar) { dist.push(corpo); if (ERRO_NA && dist.length === ERRO_NA) return { __erroSql: true }; return { ok: true, distribuicao_id: 7, feitas: q }; }
      const n = corpo.p_ids.length; return { marcadas: n, aptas: Math.max(0, n - 2), pedidas: q, vao: q, com_ficha: 1, sem_cpf: n - 3, fora: [{ motivo: 'Já tem essa tese', n: 2, nomes: ['Fulano <img src=x onerror="window.__xss=1">'] }] }; }
    case 'base_distribuicao_desfazer': desf.push(corpo); if (corpo.p_confirmar) DESFEITA = true; return { ok: true, saem: 44, ficam: 1 };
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
    if (r && r.__erroSql) return json({ code: 'P0001', message: 'Motivo inventado do banco', details: null, hint: null }, 400);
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
  const pf = () => ult().p_filtros || {}, som = l => l.reduce((a, d) => a + d.p_partes.reduce((x, p) => x + p.quantidade, 0), 0);
  for (const modo of (process.env.MODO ? [process.env.MODO] : ['escuro', 'claro', 'iphone'])) {
    const cel = modo === 'iphone', claro = modo !== 'escuro';
    dist.length = 0; desf.length = 0; ERRO_NA = 0; DESFEITA = false;
    console.log(modo + ':');
    const { ctx, page, erros } = await contexto('teses.html?aba=base-unica&base=pessoas', cel ? Object.assign({}, devices['iPhone 13'], { claro }) : { deviceScaleFactor: PRINTS ? 2 : 1, claro });
    const barra = () => page.textContent('#buBarra'), resumo = () => page.textContent('#bdResumo'), sel = id => '#bdq_' + id;
    await page.waitForSelector('#buBarra #buMarcar', { timeout: 15000 }); await page.waitForSelector('#buTese optgroup', { state: 'attached' }); await page.waitForTimeout(400);
    confere('sem filtro novo, nada vai para o banco', !pf().vinculo && !pf().tese && !pf().ordem && ult().p_so_clientes === false, ult());
    await page.selectOption('#buVinc', 'nao'); await page.waitForTimeout(600); confere('ainda não são clientes', pf().vinculo === 'nao' && !ult().p_so_clientes);
    await page.selectOption('#buVinc', 'clientes'); await page.waitForTimeout(600); confere('Captação e Jurídico', !pf().vinculo && ult().p_so_clientes === true);
    await page.selectOption('#buVinc', 'nao'); await page.selectOption('#buTese', 'nao_tem:' + T1); await page.selectOption('#buOrdem', 'salario'); await page.waitForTimeout(600);
    confere('tese e ordem vão para o banco', pf().tese === T1 && pf().tese_modo === 'nao_tem' && pf().ordem === 'salario', pf());
    confere('ninguém marcado: Distribuir apagado', await page.isDisabled('#buDist') && /Nenhuma pessoa marcada/.test(await barra()));
    await page.click('[data-marca="1"]'); confere('marcar uma', /1 pessoa marcada/.test(await barra()));
    if (!cel) { confere('página parcialmente marcada', await page.$eval('#buTodasPag', x => x.indeterminate)); await page.click('#buTodasPag'); confere('marcar a página', /3 pessoas marcadas/.test(await barra())); await page.click('#buTodasPag'); confere('desmarcar a página', /Nenhuma/.test(await barra())); }
    await page.fill('#buPrim', '1500'); await page.click('#buMarcar'); await page.waitForTimeout(200); confere('mais de 1.000 é recusado', !/1\.500 pessoas/.test(await barra()));
    await page.fill('#buPrim', '150'); await page.click('#buMarcar'); await page.waitForTimeout(500);
    confere('marcar as primeiras 150 com os mesmos filtros', /150 pessoas marcadas/.test(await barra()) && pf().so_ids === true && pf().vinculo === 'nao' && ult().p_limite === 150, ult());
    confere('a lista mostra as marcadas', await page.$$eval('[data-marca]', l => l.every(x => x.checked)));
    confere('a tela não rola para o lado', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.$eval('#buBarra', e => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(300); await foto(page, modo + '_1_lista');
    await page.click('#buDist'); await page.waitForSelector('#bdTese'); await page.waitForTimeout(800);
    confere('tese do filtro já escolhida e prévia na tela', await page.inputValue('#bdTese') === T1 && /148 pessoas podem ir/.test(await resumo()) && /Já tem essa tese/.test(await resumo()), await resumo());
    confere('quem não é da Captação fica recolhido', !(await page.isVisible(sel(C[2]))));
    await page.fill(sel(C[0]), '200'); await page.waitForTimeout(700); confere('soma maior que as pessoas: não deixa', await page.isDisabled('#bdIr') && /somam 200/.test(await resumo()));
    await page.fill('#bdTodos', '60'); await page.waitForTimeout(700); confere('a mesma quantidade para todos', await page.inputValue(sel(C[0])) === '60' && await page.inputValue(sel(C[1])) === '60' && /120 cartões novos/.test(await resumo()) && (await page.textContent('#bdIr')) === 'Distribuir 120', await resumo());
    confere('janela inteira na tela, rodapé à vista', await page.evaluate(() => { const r = document.getElementById('mdDistBase').getBoundingClientRect(), b = document.getElementById('bdIr').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1 && b.bottom <= innerHeight; }));
    await foto(page, modo + '_2_janela');
    const confirma = async t => { await page.waitForSelector('#sagaConfirma button:has-text("' + t + '")'); await page.waitForTimeout(300); await page.click('#sagaConfirma button:has-text("' + t + '")'); };
    await page.click('#bdIr'); await confirma('Cancelar'); await page.waitForTimeout(400); confere('Cancelar não grava', !dist.length);
    ERRO_NA = 2; await page.click('#bdIr'); await confirma('Distribuir 120'); await page.waitForSelector('#bdIr:has-text("Continuar")');
    confere('erro no meio aparece com o motivo', /Parou em 100 de 120/.test(await resumo()) && /Motivo inventado do banco/.test(await resumo()), await resumo());
    ERRO_NA = 0; dist.pop(); await page.click('#bdIr'); await page.waitForTimeout(900);
    confere('continua de onde parou, na mesma distribuição', dist.length === 2 && som(dist) === 120 && dist[1].p_dist === 7 && !dist[0].p_fim && dist[1].p_fim === true && dist[0].p_ordem === 'salario' && dist[0].p_partes.length === 2 && dist[0].p_partes[0].quantidade === 50, dist.map(d => [d.p_partes, d.p_dist, d.p_fim]));
    confere('fecha e limpa a marcação', !(await page.isVisible('#mdDistBase')) && /Nenhuma/.test(await barra()));
    await page.click('#buFeitas'); await page.waitForSelector('[data-bd-desf]'); await page.waitForTimeout(300); await foto(page, modo + '_3_feitas');
    await page.click('[data-bd-desf]'); await confirma('Desfazer'); await page.waitForTimeout(800);
    confere('desfazer pergunta antes e mostra o resultado', desf.length === 2 && !desf[0].p_confirmar && desf[1].p_confirmar && /44 cartões saíram, 1 ficou/.test(await page.textContent('#mdDistBase')), desf);
    await page.keyboard.press('Escape'); await page.waitForTimeout(400); confere('Esc fecha', !(await page.isVisible('#mdDistBase')));
    await page.click('#buLimpar'); await page.waitForTimeout(600); confere('Limpar tira os filtros novos', !pf().vinculo && !pf().tese && !pf().ordem);
    confere('nada executou e sem erro', !(await page.evaluate(() => window.__xss)) && !erros.length, erros);
    await ctx.close();
  }
  await nav.close(); srv.close();
  console.log('\n' + ok + ' certos, ' + falhas + ' falhas');
  process.exit(falhas ? 1 : 0);
})();
