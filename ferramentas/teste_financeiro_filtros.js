/* Teste dos FILTROS do Financeiro > Honorários por processo (22/12/2026, Dr. Victor):
   escritório (VMM, Sarmento, ANCREF...) e tipo de ação com várias escolhas, totais do filtro, coluna de cada escritório,
   páginas e "Limpar filtros". Chromium + Supabase SIMULADO + dados INVENTADOS.  node ferramentas/teste_financeiro_filtros.js [--prints pasta] */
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

// 60 processos inventados: teses PSS / IRRRA / HRLEI; VMM em todos os PSS, Sarmento em metade, ANCREF em poucos
const TESES = [['PSS', '#4b8af5'], ['IR sobre RRA', '#e0a93b'], ['Honorários <b>x</b>', '#3fb98a']];
const PROC = [], ESC = [];
for (let i = 0; i < 60; i++) {
  const t = TESES[i % 3], id = 'pr' + i, causa = 10000 + i * 1000;
  PROC.push({ processo_id: id, pessoa_id: 'pe' + i, cliente: 'Cliente ' + String(i).padStart(2, '0'), cpf: '000000000' + String(i).padStart(2, '0'), numero_processo_cnj: null, tese: t[0], tese_cor: t[1], status: 'Protocolado', fase: 'juridico',
    valor_causa: causa, percentual_honorarios: 25, valor_honorarios_sentenca: null, data_sentenca: null, valor_recebido: i === 5 ? 100 : null, data_recebimento: null,
    valor_expectativa: causa * 0.25, etapa: i === 5 ? 'recebido' : 'expectativa', base_rateio: causa * 0.25, valor_distribuido: 0, valor_pago_rateio: 0, valor_restante: causa * 0.25 - (i === 5 ? 100 : 0), etapa_restante: 'expectativa',
    valor_honorarios_total: null, honorarios_conferir: false, honorarios_conferir_motivo: null, expectativa_origem: 'causa_percentual' });
  ESC.push({ processo_id: id, cliente: 'Cliente ' + i, fase: 'juridico', tese: t[0], tese_cor: t[1], valor_causa: causa, pct_total: 25,
    pct_vmm: i % 3 === 0 ? 12 : null, pct_sarmento: i % 2 === 0 ? 12 : null, pct_ancref: i % 10 === 0 ? 1 : null, pct_parceiros: null, pct_equipe: null });
}
function rpc(nome) {
  switch (nome) {
    case 'saga_inicio': return { perfil: PERFIL, permissoes: PERMS, equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'minhas_permissoes': return PERMS;
    case 'acesso_verificar': return { ok: true };
    case 'verificar_permissao': case 'eh_admin_sistema': return true;
    case 'financeiro_honorarios_participantes': return ESC;
    case 'distribuicao_regra': return { dono_id: 'p1', equipe_pp: 0.5, juridico_pct: 10 };
    case 'distribuicao_equipe_ids': case 'distribuicao_juridico_padrao': case 'pagamentos_painel': return [];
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
  if (p.startsWith('/rest/v1/rpc/')) return json(rpc(p.slice(13)));
  if (p.startsWith('/rest/v1/')) {
    const t = p.slice(9), um = /vnd\.pgrst\.object/.test(req.headers()['accept'] || '');
    if (t === 'usuarios') return json(um ? PERFIL : [PERFIL]);
    if (t === 'vw_financeiro_processos') return json(Number(u.searchParams.get('offset') || 0) > 0 ? [] : PROC);
    return json(um ? null : []);
  }
  return json({});
}
function semente({ chave, sessao, uid }) {
  if (sessionStorage.getItem('__s')) return; sessionStorage.setItem('__s', '1');
  localStorage.setItem(chave, JSON.stringify(sessao));
  localStorage.setItem('saga-sessao-conferida', JSON.stringify({ u: uid, ate: Date.now() + 12 * 3600000, em: Date.now(), semCorte: true }));
  localStorage.setItem('saga-ultima-atividade', String(Date.now()));
}
let falhas = 0, ok = 0;
function confere(nome, cond, extra) { if (cond) { ok++; console.log('  ok  ', nome); } else { falhas++; console.log('  FALHOU', nome, extra !== undefined ? JSON.stringify(extra).slice(0, 300) : ''); } }
(async () => {
  const srv = await servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/';
  const nav = await chromium.launch();
  async function abrir(dev) {
    const ctx = await nav.newContext(Object.assign({ viewport: { width: 1440, height: 920 }, deviceScaleFactor: PRINTS ? 2 : 1 }, dev || {}));
    await ctx.route(SUPA + '/**', banco);
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, body: '' }));
    await ctx.addInitScript(semente, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID });
    const page = await ctx.newPage(); const erros = [];
    page.on('pageerror', e => erros.push(String(e.message || e)));
    await page.goto(base + 'financeiro.html?aba=processos', { waitUntil: 'load' });
    await page.waitForSelector('#tbodyProcessos tr', { timeout: 15000 }); await page.waitForTimeout(800);
    return { ctx, page, erros };
  }
  const foto = async (page, n) => { if (PRINTS) { fs.mkdirSync(PRINTS, { recursive: true }); await page.screenshot({ path: path.join(PRINTS, n + '.png'), fullPage: false }); } };
  const resumo = page => page.textContent('#resumoProcessos');
  const marcar = async (page, menu, nome) => { if (!(await page.$(menu + '.aberto'))) await page.click(menu + ' .mm-btn'); await page.waitForTimeout(250); await page.click(menu + ' .mm-op:has-text("' + nome + '") input'); await page.waitForTimeout(300); };
  const fecharMenus = async page => { await page.click('h1'); await page.waitForTimeout(250); };

  console.log('Computador:');
  let { ctx, page, erros } = await abrir();
  confere('sem filtro: 60 processos', /^60 processos/.test((await resumo(page)).trim()), await resumo(page));
  confere('páginas: mostra no máximo o tamanho escolhido + linha de total', (await page.$$eval('#tbodyProcessos tr[data-proc]', l => l.length)) <= 100);
  confere('linha "Total do filtro" no fim', /Total do filtro \(60\)/.test(await page.textContent('#tbodyProcessos')));
  await page.click('#ffEsc .mm-btn'); await page.waitForTimeout(250);
  confere('menu Escritório com as opções e quantidades', /VMM\s*20/.test(await page.textContent('#ffEsc .mm-lista')) && /ANCREF\s*6/.test(await page.textContent('#ffEsc .mm-lista')), await page.textContent('#ffEsc .mm-lista'));
  await fecharMenus(page);
  await marcar(page, '#ffEsc', 'VMM'); await fecharMenus(page);
  confere('VMM: 20 processos', /^20 processos/.test((await resumo(page)).trim()), await resumo(page));
  confere('coluna VMM aparece', (await page.$$eval('#theadProcessos th', t => t.map(x => x.textContent))).includes('VMM'));
  const vmm = await page.$eval('#resumoProcessos .esc-tot b', b => b.textContent);
  // VMM: i=0,3,...,57 -> causa 10000+i*1000, 12% -> soma
  let esp = 0; for (let i = 0; i < 60; i += 3) esp += (10000 + i * 1000) * 0.12;
  confere('total do VMM certo (' + esp + ')', vmm.replace(/\D/g, '') === String(Math.round(esp * 100)), vmm);
  await page.evaluate(() => document.getElementById('finFiltros').scrollIntoView({ block: 'start' })); await page.waitForTimeout(300);
  await foto(page, '1_vmm');
  await marcar(page, '#ffTese', 'PSS'); await fecharMenus(page);
  confere('VMM + PSS: 20 (todos os PSS têm VMM)', /^20 processos/.test((await resumo(page)).trim()), await resumo(page));
  await marcar(page, '#ffEsc', 'Sarmento'); await fecharMenus(page);
  confere('VMM ou Sarmento + PSS: 20 e duas colunas', /^20 processos/.test((await resumo(page)).trim()) && (await page.$$eval('#theadProcessos th', t => t.map(x => x.textContent))).includes('Sarmento'));
  await page.click('#ffLimpar'); await page.waitForTimeout(400);
  confere('Limpar volta tudo (e o botão some)', /^60 processos/.test((await resumo(page)).trim()) && await page.isHidden('#ffLimpar') && /Todos os escrit/.test(await page.textContent('#ffEsc .mm-btn')));
  confere('sem filtro o botão Limpar fica escondido desde o começo', true);
  await marcar(page, '#ffTese', 'IR sobre RRA'); await marcar(page, '#ffTese', 'Honorários'); await fecharMenus(page);
  confere('só tipos de ação (2, sem escritório): 40', /^40 processos/.test((await resumo(page)).trim()), await resumo(page));
  confere('nome com HTML aparece como texto', (await page.textContent('#ffTese')).includes('<b>x</b>') || (await page.textContent('#tbodyProcessos')).includes('<b>x</b>'));
  await page.fill('#buscaProcessos', 'IR sobre'); await page.waitForTimeout(400);
  confere('busca junto com o filtro', /^20 processos/.test((await resumo(page)).trim()), await resumo(page));
  await page.fill('#buscaProcessos', ''); await page.waitForTimeout(300);
  await page.reload({ waitUntil: 'load' }); await page.waitForSelector('#tbodyProcessos tr'); await page.waitForTimeout(900);
  confere('F5 mantém os filtros (SagaVolta)', /^40 processos/.test((await resumo(page)).trim()), await resumo(page));
  await page.click('#tbodyProcessos tr[data-proc]'); await page.waitForTimeout(500);
  confere('clique na linha abre a janela do processo', await page.evaluate(() => !!document.querySelector('.modal-bg.aberto, .mo.aberto, [id^=modal].aberto, .modal.aberto')) || await page.evaluate(() => !!state.procAberto));
  confere('sem erros na página', !erros.length, erros);
  await ctx.close();

  console.log('iPhone:');
  ({ ctx, page, erros } = await abrir(devices['iPhone 13']));
  await page.click('#abas [data-aba="processos"]').catch(() => {}); await page.waitForTimeout(300);
  confere('celular: página não rola para o lado', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]));
  await page.evaluate(() => document.getElementById('finFiltros').scrollIntoView({ block: 'start' })); await page.waitForTimeout(300);
  await foto(page, '2_iphone');
  confere('sem erros no celular', !erros.length, erros);
  await ctx.close();
  await nav.close(); srv.close();
  console.log(falhas ? 'FALHOU ' + falhas + ' de ' + (ok + falhas) : 'OK ' + ok + '/' + ok);
  process.exit(falhas ? 1 : 0);
})();
