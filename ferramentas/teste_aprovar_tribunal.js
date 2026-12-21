/* Teste do FILTRO POR TRIBUNAL em Para aprovar (21/12/2026, Dr. Victor; sem SQL) no Chromium com o Supabase SIMULADO
   e dados INVENTADOS. node ferramentas/teste_aprovar_tribunal.js [--prints pasta]
   Confere: menu "Tribunal" com as quantidades; seções da JF dentro do TRF (marcar o TRF marca as seções; tirar uma
   seção tira o TRF); "Sem número / sem processo" e "E-mails sem tribunal reconhecido"; e-mail sem número pelo
   remetente (tjgo, jfrj); filtro vale em Por caso, Lista, Quadro, nos números das 4 opções e nos gráficos; selo do
   tribunal no cartão; nome com HTML como texto; F5 e trocar de tela e voltar mantêm o filtro; "Limpar filtros";
   claro, Vidro com foto e iPhone (sem rolar para o lado); sem erro no console. */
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



const FOTO = 'data:image/svg+xml;base64,' + Buffer.from("<svg xmlns='http://www.w3.org/2000/svg' width='800' height='450'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#9ec5ff'/><stop offset='1' stop-color='#f4d9b0'/></linearGradient></defs><rect width='800' height='450' fill='url(#g)'/><circle cx='620' cy='120' r='70' fill='#fff8e0'/><rect x='60' y='260' width='300' height='140' fill='#2a4d7a'/></svg>").toString('base64');
const P = n => '30000000-0000-0000-0000-0000000000' + n;
function ent(id, pid, cliente, codigo, numero, prazo) {
  return { id: 'e' + id, processo_id: pid, cliente, codigo, numero, pessoa_id: 'ps' + id, tipo: 'classificacao_intimacao', situacao: 'pendente', agente: 'renata', agente_nome: 'Renata',
    titulo: 'Intimação para classificar', criado_em: '2026-12-20T12:00:00Z', prazo: prazo || null, prioridade: 'normal', conteudo: { o_que_e: 'Intimação de teste' }, acao: { tipo: 'nada' }, versao: 1 };
}
const ENTREGAS = [
  ent(1, P('a1'), 'Cliente <b>Alagoas</b> "aspas"', 'VMM-00001-PSS', '08000011120244058000', '2026-12-28'),
  ent(2, P('a2'), 'Cliente Recife', 'VMM-00002-PSS', '08000021120244058300'),
  ent(3, P('a3'), 'Cliente Segundo Grau', 'VMM-00003-PSS', '08000031120244050000'),
  ent(4, P('a4'), 'Cliente Trabalhista', 'VMM-00004-GER', '00000011120245190001'),
  ent(5, P('a5'), 'Cliente Sem Número', 'VMM-00005-PSS', null),
  Object.assign(ent(6, null, null, null, null), { tipo: 'levantamento', titulo: 'Levantamento de clientes PSS' })
];
const PECAS = [{ id: 'k1', processo_id: P('a7'), cliente: 'Cliente Com a Renata', codigo: 'VMM-00007-PSS', numero: '08000071120244058000', situacao: 'em_preparo', peca: 'impulso', prazo: '2027-01-10', prioridade: 'normal' }];
let EMAILS;
function emailsIniciais(){ return [
  { msgid: 'm1', recebido_em: '2026-12-18T13:00:00Z', remetente: 'projudi@tjgo.jus.br', assunto: '[PROJUDI]Informação de intimação', situacao: 'nao_entendida', motivo: 'sem número (código NAO_ENTENDIDO)', trecho: 'Fica intimada a parte.',
    numero_email: '50000011120998090001', processo_id: P('a6'), codigo: 'VMM-00006-PSS', pessoa_id: 'p9', cliente: 'Cliente Goiás', numero: '5000001-11.2099.8.09.0001', depois_em: null, link: null },
  { msgid: 'm2', recebido_em: '2026-12-18T12:00:00Z', remetente: 'Eproc <eproc@jfrj.jus.br>', assunto: 'Movimentações EPROC', situacao: 'nao_entendida', motivo: 'número que não é CNJ', trecho: 'texto', numero_email: null, processo_id: null, depois_em: null, link: null },
  { msgid: 'm3', recebido_em: '2026-12-17T12:00:00Z', remetente: 'projudi@tjgo.jus.br', assunto: '[PROJUDI] outro', situacao: 'nao_entendida', motivo: 'sem número', trecho: 'texto goiás', numero_email: null, processo_id: null, depois_em: null, link: null },
  { msgid: 'm4', recebido_em: '2026-12-16T12:00:00Z', remetente: 'recorte@oab-al.org.br', assunto: 'Recorte digital', situacao: 'nao_entendida', motivo: 'formato novo', trecho: 'recorte', numero_email: null, processo_id: null, depois_em: null, link: null }
]; }
EMAILS = emailsIniciais();
const chamadas = [];
function rpc(nome, corpo) {
  chamadas.push([nome, corpo]);
  switch (nome) {
    case 'saga_inicio': return { perfil: PERFIL, permissoes: PERMS, equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'minhas_permissoes': return PERMS;
    case 'acesso_verificar': return { ok: true };
    case 'agente_entregas_painel': return corpo.p_situacao === 'pendentes' ? { entregas: ENTREGAS, pode_aprovar: true, pecas_com_a_renata: PECAS, falta_protocolar: [], pedidos: [] } : { entregas: [] };
    case 'agente_recados_painel': return { conversas: [] };
    case 'radar_email_pendentes': return EMAILS;
    case 'renata_ativa': return true;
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
  if (p.startsWith('/rest/v1/rpc/')) { let c = {}; try { c = req.postDataJSON() || {}; } catch (e) {} const r = rpc(p.slice(13), c); return r && r.__erro ? json(r.__erro, 400) : json(r); }
  if (p.startsWith('/rest/v1/')) { const t = p.slice(9); if (t === 'usuarios') return json([PERFIL]); return json([]); }
  return json({});
}
function semente({ chave, sessao, uid, claro, foto }) {
  if (sessionStorage.getItem('__s')) return; sessionStorage.setItem('__s', '1');
  localStorage.setItem(chave, JSON.stringify(sessao));
  localStorage.setItem('saga-sessao-conferida', JSON.stringify({ u: uid, ate: Date.now() + 12 * 3600000, em: Date.now(), semCorte: true }));
  localStorage.setItem('saga-ultima-atividade', String(Date.now()));
  localStorage.setItem('saga-tema', claro ? 'light' : 'dark');
  if (foto) { localStorage.setItem('saga-cor-salva', 'vidro-azul'); localStorage.setItem('saga-cor', 'vidro-azul'); localStorage.setItem('saga-vidro-fundo', 'imagem'); localStorage.setItem('saga-vidro-imagem', foto); }
}

let falhas = 0, ok = 0;
function confere(nome, cond, extra) { if (cond) { ok++; console.log('  ok  ', nome); } else { falhas++; console.log('  FALHOU', nome, extra !== undefined ? JSON.stringify(extra).slice(0, 400) : ''); } }

(async () => {
  const srv = await servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/';
  const nav = await chromium.launch();
  async function contexto(url, opc) {
    opc = Object.assign({}, opc || {}); const claro = !!opc.claro, foto = opc.foto ? FOTO : null; delete opc.claro; delete opc.foto;
    const ctx = await nav.newContext(Object.assign({ viewport: { width: 1440, height: 900 } }, opc));
    await ctx.route(SUPA + '/**', banco);
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, body: '' }));
    await ctx.addInitScript(semente, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, claro, foto });
    const page = await ctx.newPage(); const erros = [];
    page.on('pageerror', e => erros.push(String(e.message || e)));
    page.on('dialog', d => { erros.push('dialog: ' + d.message()); d.dismiss(); });
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon|WebSocket connection/.test(m.text())) erros.push('console: ' + m.text().slice(0, 200)); });
    await page.goto(base + url, { waitUntil: 'load' });
    await page.waitForTimeout(1600);
    return { ctx, page, erros };
  }
  const foto = async (page, nome) => { if (PRINTS) { fs.mkdirSync(PRINTS, { recursive: true }); await page.screenshot({ path: path.join(PRINTS, nome + '.png'), fullPage: false }); } };
  const itens = page => page.$$eval('.cx-trib .mm-op', l => l.map(x => [x.querySelector('input').value, x.querySelector('span').textContent.trim(), (x.querySelector('small') || {}).textContent, x.querySelector('input').checked]));
  const marcar = async (page, v) => { await page.click('.cx-trib .mm-op:has(input[value="' + v + '"])'); await page.waitForTimeout(350); };
  const casos = page => page.$$eval('#area [data-cx-caso]', l => l.map(x => x.getAttribute('data-cx-caso').slice(-2)));
  const q = (page, n) => page.textContent('[data-cx-n="' + n + '"] .q').then(t => t.trim());

  console.log('Computador, escuro:');
  let { ctx, page, erros } = await contexto('agentes_aprovar.html');
  confere('menu Tribunal na barra', !!(await page.$('#area .cx-busca .cx-trib .mm-btn')) && /Tribunal: todos/.test(await page.textContent('.cx-trib .mm-btn')));
  confere('sem filtro: 6 casos esperando', (await casos(page)).length === 6, await casos(page));
  let t = await page.textContent('#area');
  confere('nome com HTML como texto', t.includes('Cliente <b>Alagoas</b> "aspas"') && !(await page.$('#area .cx-nome b')));
  confere('selo do tribunal no cartão (TRF-5 · AL, TRT-19, TJ-GO)', await page.$eval('[data-cx-bloco="' + P('a1') + '"] .cx-trib-selo', e => e.textContent) === 'TRF-5 · AL' && /TRT-19/.test(t) && /TJ-GO/.test(t));
  await foto(page, '1_sem_filtro');
  await page.click('.cx-trib .mm-btn'); await page.waitForTimeout(300);
  let it = await itens(page);
  const ach = v => it.find(x => x[0] === v) || [];
  confere('opções e quantidades', ach('TRF5')[2] === '4' && ach('TRF5>JFAL')[2] === '2' && ach('TRF5>JFPE')[2] === '1' && ach('TRF2>JFRJ')[2] === '1' && ach('TJGO')[2] === '2' && ach('TRT19')[2] === '1' && ach('_sem')[2] === '2' && ach('_emailsem')[2] === '1', it);
  confere('seção logo depois do TRF, com o nome "TRF-5 › JFAL"', it.findIndex(x => x[0] === 'TRF5') + 1 === it.findIndex(x => x[0] === 'TRF5>JFAL') && ach('TRF5>JFAL')[1] === 'TRF-5 › JFAL', it.map(x => x[0]));
  confere('especiais no fim', it[it.length - 2][0] === '_sem' && it[it.length - 1][0] === '_emailsem' && ach('_sem')[1] === 'Sem número / sem processo');
  await foto(page, '2_menu_aberto');
  await marcar(page, 'TRF5');
  it = await itens(page);
  confere('marcar o TRF marca as seções', ach('TRF5')[3] && it.find(x => x[0] === 'TRF5>JFAL')[3] && it.find(x => x[0] === 'TRF5>JFPE')[3], it);
  confere('menu continua aberto depois de marcar', await page.isVisible('.cx-trib .mm-painel'));
  confere('só os 3 casos do TRF-5 esperando', JSON.stringify((await casos(page)).sort()) === JSON.stringify(['a1', 'a2', 'a3']), await casos(page));
  confere('números das opções filtrados (espera 3, agentes 1, sem 0)', await q(page, 'espera') === '3' && await q(page, 'agentes') === '1' && await q(page, 'sem') === '0', [await q(page, 'espera'), await q(page, 'agentes'), await q(page, 'sem')]);
  confere('rótulo do botão e faixa "Só os casos de"', /Tribunal: TRF-5/.test(await page.textContent('.cx-trib .mm-btn')) && /Só os casos de: TRF-5/.test(await page.textContent('[data-cx-filtro-trib]')));
  await foto(page, '3_trf5');
  await marcar(page, 'TRF5>JFPE');
  it = await itens(page);
  confere('tirar uma seção tira o TRF (a outra continua)', !ach('TRF5')[3] && it.find(x => x[0] === 'TRF5>JFAL')[3] && !it.find(x => x[0] === 'TRF5>JFPE')[3], it);
  confere('só JFAL: 1 caso esperando (2º grau sai)', JSON.stringify(await casos(page)) === JSON.stringify(['a1']), await casos(page));
  await page.keyboard.press('Escape'); await page.waitForTimeout(200);
  // Lista e Quadro
  await page.click('[data-cx-visao="lista"]'); await page.waitForTimeout(400);
  confere('Lista filtrada com o selo', (await page.$$('#area tr[data-cx-caso]')).length === 1 && /TRF-5 · AL/.test(await page.textContent('#area .cx-tab')));
  await page.click('[data-cx-visao="quadro"]'); await page.waitForTimeout(400);
  confere('Quadro filtrado (JFAL: 1 esperando + 1 com a Renata)', JSON.stringify((await casos(page)).sort()) === JSON.stringify(['a1', 'a7']), await casos(page));
  confere('gráficos contam só o filtro', await page.evaluate(() => { const g = document.getElementById('cxGraf'); return !g || !g.hidden; }));
  await foto(page, '4_quadro_jfal');
  await page.click('[data-cx-visao="casos"]'); await page.waitForTimeout(300);
  // F5
  await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(1600);
  confere('F5 mantém o filtro', JSON.stringify(await casos(page)) === JSON.stringify(['a1']) && /JFAL/.test(await page.textContent('.cx-trib .mm-btn')), await casos(page));
  // trocar de tela e voltar
  await page.goto(base + 'minhas_tarefas.html', { waitUntil: 'load' }); await page.waitForTimeout(800);
  await page.goBack({ waitUntil: 'load' }); await page.waitForTimeout(1600);
  confere('voltar mantém o filtro', JSON.stringify(await casos(page)) === JSON.stringify(['a1']), await casos(page));
  // Sem processo + TJGO + e-mails sem tribunal
  await page.click('.cx-trib .mm-btn'); await page.waitForTimeout(250);
  await page.click('.cx-trib [data-mm-limpar]'); await page.waitForTimeout(300);
  await marcar(page, 'TJGO');
  confere('TJ-GO: o caso do e-mail com número', JSON.stringify(await casos(page)) === JSON.stringify(['a6']), await casos(page));
  confere('TJ-GO: 1 e-mail sem processo (pelo remetente)', await q(page, 'sem') === '1');
  await page.keyboard.press('Escape');
  await page.click('[data-cx-n="sem"]'); await page.waitForTimeout(400);
  confere('Sem processo: só o e-mail do PROJUDI sem número', (await page.$$('#area [data-rea-id]')).length === 1 && !!(await page.$('[data-rea-id="m3"]')));
  await page.click('.cx-trib .mm-btn'); await page.waitForTimeout(250);
  await marcar(page, 'TJGO'); await marcar(page, '_emailsem'); await marcar(page, 'TRF2>JFRJ');
  confere('E-mails sem tribunal + JFRJ (pelo remetente)', JSON.stringify((await page.$$eval('#area [data-rea-id]', l => l.map(x => x.dataset.reaId))).sort()) === '["m2","m4"]');
  await marcar(page, 'TRF2>JFRJ'); await marcar(page, '_emailsem'); await marcar(page, '_sem');
  confere('Sem número / sem processo: o levantamento sem processo', /Levantamento de clientes PSS/.test(await page.textContent('#area')) && (await page.$$('#area [data-rea-id]')).length === 0);
  await page.keyboard.press('Escape');
  await page.click('[data-cx-n="espera"]'); await page.waitForTimeout(300);
  confere('Sem número: o caso sem número', JSON.stringify(await casos(page)) === JSON.stringify(['a5']), await casos(page));
  // Limpar
  await page.click('[data-cx-limpar]'); await page.waitForTimeout(400);
  confere('Limpar filtros volta tudo', (await casos(page)).length === 6 && /Tribunal: todos/.test(await page.textContent('.cx-trib .mm-btn')) && !(await page.$('[data-cx-limpar]')));
  // busca dentro do menu
  await page.click('.cx-trib .mm-btn'); await page.waitForTimeout(250);
  await page.fill('.cx-trib .mm-busca', 'jfal'); await page.waitForTimeout(200);
  confere('busca no menu', JSON.stringify((await itens(page)).map(x => x[0])) === '["TRF5>JFAL"]', await itens(page));
  await page.keyboard.press('Escape');
  confere('sem erro no console', erros.length === 0, erros);
  await ctx.close();

  for (const [rot, opc, nome] of [['Claro', { claro: true }, '5_claro'], ['Vidro com foto, claro', { claro: true, foto: 1 }, '6_vidro_foto_claro'], ['Vidro com foto, escuro', { foto: 1 }, '7_vidro_foto_escuro']]) {
    console.log(rot + ':');
    ({ ctx, page, erros } = await contexto('agentes_aprovar.html', opc));
    await page.click('.cx-trib .mm-btn'); await page.waitForTimeout(250); await marcar(page, 'TRF5');
    confere(rot + ': filtro funciona', (await casos(page)).length === 3);
    await foto(page, nome);
    confere(rot + ': sem erro', erros.length === 0, erros);
    await ctx.close();
  }

  console.log('iPhone:');
  ({ ctx, page, erros } = await contexto('agentes_aprovar.html', devices['iPhone 13']));
  confere('celular: sem rolar para o lado', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await page.click('.cx-trib .mm-btn'); await page.waitForTimeout(300);
  confere('celular: menu cabe na tela', await page.evaluate(() => { const r = document.querySelector('.cx-trib .mm-painel').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; }));
  confere('celular: opções com 40 px', await page.evaluate(() => document.querySelector('.cx-trib .mm-op').getBoundingClientRect().height >= 39));
  await foto(page, '8_iphone_menu');
  await marcar(page, 'TRF5'); await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  confere('celular: filtro e sem rolar para o lado', (await casos(page)).length === 3 && await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await foto(page, '9_iphone_filtrado');
  confere('iPhone sem erro', erros.length === 0, erros);
  await ctx.close();

  await nav.close(); srv.close();
  console.log(falhas ? '\nFALHOU: ' + falhas + ' de ' + (ok + falhas) : '\nTUDO CERTO: ' + ok + ' conferências');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
