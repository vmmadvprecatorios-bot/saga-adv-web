/* Teste das LISTAS DE VERIFICAÇÃO da ficha ("Outras listas"; T82, bloco 685, 25/12/2026) no Chromium com o Supabase
   SIMULADO e dados INVENTADOS. node ferramentas/teste_listas_ficha.js [--prints pasta]
   Confere (computador e iPhone): grava pela checklist_gravar (nunca direto em pessoas); renomear lista e item;
   subir/descer com deslize, só entre os à vista; marcar; tirar da lista = esconder (só o administrador), com
   "Desfazer" e "Ver as tiradas da lista" / "Voltar à lista"; criar lista; colaborador sem "Tirar"; trava do
   Jurídico sem botões e com aviso; texto com HTML aparece como texto; sem rolar para o lado; sem erro de JS. */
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
let ADMIN = true, PERMS_TIRAR = [];
const perfil = () => ({ id: 'p1', auth_user_id: UID, nome_completo: 'Pessoa de Teste', email: 'teste@exemplo.invalid', eh_administrador: ADMIN, ativo: true, preferencias: {} });
const PERMS = (() => { const t = fs.readFileSync(path.join(RAIZ, 'saga_ui.js'), 'utf8'); return [...new Set((t.match(/'[a-z_]+\.[a-z_]+'/g) || []).map(x => x.slice(1, -1)).concat(['pessoas.editar', 'processos.editar_juridico', 'processos.editar_dados', 'comentarios.criar']))]; })();

const PROC = { id: 'pr1', tese_id: 'tPSS', codigo: 'VMM-00001-PSS', pessoa_id: 'c1', status_id: 'sJ', numero_processo_cnj: '00000000000000000000', responsavel_id: 'p1', excluido_logico: false, criado_em: '2026-01-01T00:00:00Z', campos: {} };
const PASSO = { exige: false, pode_comentar: true, pode_mudar: true, pode_tarefa: true, atual: null, historico: [], sugestao: null };



const LISTAS0 = () => [
  { id: 'L1', nome: 'Documentos <b>do caso</b>', itens: [
    { id: 'a', texto: 'RG <img src=x onerror="window.__xss=1">', feito: false },
    { id: 'b', texto: 'Procuração', feito: true },
    { id: 'd', texto: 'Item antigo tirado', feito: false, ativo: false, removido_em: '2026-12-01T12:00:00Z', removido_por: 'Pessoa de Teste' },
    { id: 'c', texto: 'Comprovante', feito: false }] },
  { id: 'L2', nome: 'Segunda lista', itens: [{ id: 'e', texto: 'Conferir', feito: false }] }];
let chamadas = [], gravado = null, listas = LISTAS0(), FASE = 'captacao';
const pessoa = () => ({ id: 'c1', nome_completo: 'Cliente Inventado', codigo: 'VMM-00001', cpf: null, situacao_vital: 'vivo', dados_extra: { checklists_por_processo: { pr1: listas } } });
function rpc(nome, corpo) {
  chamadas.push([nome, corpo]);
  switch (nome) {
    case 'saga_inicio': return { perfil: perfil(), permissoes: PERMS.filter(p => !PERMS_TIRAR.includes(p)), equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'acesso_verificar': return { ok: true };
    case 'minhas_permissoes': return PERMS.filter(p => !PERMS_TIRAR.includes(p));
    case 'verificar_permissao': return !PERMS_TIRAR.includes(corpo.p_modulo + '.' + corpo.p_acao);
    case 'processo_passo': return PASSO;
    case 'roteiro_do_processo': return { ok: true, processo_id: 'pr1', passos: [], pode_marcar: false, pode_editar: false };
    case 'checklist_gravar': gravado = JSON.parse(JSON.stringify(corpo.p_listas)); listas = gravado; return { ok: true, listas: corpo.p_listas, mudancas: [] };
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
    if (req.method() === 'PATCH' && t === 'pessoas') chamadas.push(['PATCH pessoas', null]);
    let l = [];
    if (t === 'usuarios') l = [perfil()];
    if (t === 'pessoas') l = [pessoa()];
    if (t === 'processos') l = [PROC];
    if (t === 'status_funil') l = [{ id: 'sJ', nome: 'Ativo', fase: FASE, ordem: 1, ativo: true }];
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
const foto = async (page, sel, nome) => { if (!PRINTS) return; const el = page.locator(sel).first(); await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: path.join(PRINTS, nome + '.png') }); };
const ultima = () => { const c = chamadas.filter(x => x[0] === 'checklist_gravar'); return c.length ? c[c.length - 1][1].p_listas : null; };

async function abrir(browser, base, opc) {
  chamadas = []; gravado = null; listas = LISTAS0();
  const ctx = await browser.newContext(opc);
  await ctx.route(SUPA + '/**', rotear);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)(?!fmoskdxgjulagedzjxxk)/, r => r.fulfill({ status: 204, body: '' }));
  await ctx.addInitScript(sessao, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, ag: Date.now() });
  const page = await ctx.newPage();
  const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  await page.goto(base + '/ficha_cliente_padrao_metalico_FINAL.html?pessoa_id=c1', { waitUntil: 'load' });
  await page.waitForSelector('#checklistList .checklist-bloco', { timeout: 20000 });
  await page.evaluate(() => { try { window.SagaFichaBlocos && SagaFichaBlocos.abrir('checklists'); } catch (e) {} });
  await page.waitForTimeout(500);
  return { ctx, page, erros };
}
const n = (page, s) => page.locator(s).count();

async function admin(browser, base, nome, opc) {
  console.log('\n== ' + nome + ' · administrador'); ADMIN = true; PERMS_TIRAR = []; FASE = 'juridico';
  const { ctx, page, erros } = await abrir(browser, base, opc);
  ok(await n(page, '#checklistList .checklist-bloco') === 2, 'duas listas à vista');
  ok(await n(page, '#checklistList .checklist-bloco[data-checklist-id="L1"] .checklist-item') === 3, 'item tirado da lista não aparece');
  ok(/1\/3/.test(await page.textContent('[data-checklist-id="L1"] .checklist-progresso-texto')), 'progresso conta só os à vista');
  ok(await page.evaluate(() => /Documentos <b>do caso<\/b>/.test(document.querySelector('[data-checklist-id="L1"] .checklist-nome').textContent)), 'nome com HTML aparece como texto');
  ok(/Ver as tiradas da lista \(1\)/.test(await page.textContent('#checklistList .checklist-tiradas-btn')), '"Ver as tiradas da lista (1)"');
  await foto(page, '[data-bloco="checklists"]', nome + '_admin');
  // renomear lista
  await page.click('[data-checklist-id="L1"] .checklist-mais'); await page.waitForTimeout(250);
  await page.click('[data-checklist-id="L1"] .checklist-menu [data-cl-acao="editar"]');
  await page.fill('[data-checklist-id="L1"] .checklist-editor input', 'Documentos do caso (novo)');
  await page.press('[data-checklist-id="L1"] .checklist-editor input', 'Enter'); await page.waitForTimeout(700);
  ok(ultima() && ultima()[0].nome === 'Documentos do caso (novo)', 'renomear lista grava pela checklist_gravar');
  ok(!chamadas.some(c => c[0] === 'PATCH pessoas'), 'não grava mais direto na tabela pessoas');
  // renomear item
  await page.hover('[data-checklist-item-id="c"]');
  await page.click('[data-checklist-item-id="c"] [data-cl-acao="editar"]');
  await page.fill('[data-checklist-item-id="c"] .checklist-editor input', 'Comprovante de residência');
  await page.press('[data-checklist-item-id="c"] .checklist-editor input', 'Enter'); await page.waitForTimeout(700);
  ok(ultima()[0].itens.find(i => i.id === 'c').texto === 'Comprovante de residência', 'renomear item');
  // descer item a: pula o tirado? ordem à vista a,b,c -> b,a,c ; tirado d continua guardado
  await page.hover('[data-checklist-item-id="a"]');
  await page.click('[data-checklist-item-id="a"] [data-cl-acao="descer"]');
  const anim = await page.evaluate(() => document.getAnimations().some(a => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('#checklistList')));
  await page.waitForTimeout(800);
  const ids = ultima()[0].itens.map(i => i.id);
  ok(ids.filter(i => i !== 'd').join() === 'b,a,c' && ids.includes('d'), 'descer item troca só entre os à vista (o tirado continua guardado): ' + ids.join());
  ok(anim, 'subir/descer desliza (movimento do sistema)');
  // subir a lista L2
  await page.click('[data-checklist-id="L2"] .checklist-mais'); await page.waitForTimeout(250);
  await page.click('[data-checklist-id="L2"] .checklist-menu [data-cl-acao="subir"]'); await page.waitForTimeout(800);
  ok(ultima().map(l => l.id).join() === 'L2,L1', 'subir lista muda a ordem');
  ok(await page.evaluate(() => document.querySelector('#checklistList .checklist-bloco').dataset.checklistId === 'L2'), 'a tela mostra a nova ordem');
  // marcar
  await page.click('[data-checklist-item-id="e"] [data-cl-acao="marcar"]'); await page.waitForTimeout(700);
  ok(ultima()[0].itens[0].feito === true, 'marcar item');
  // tirar item (admin)
  await page.hover('[data-checklist-item-id="c"]');
  await page.click('[data-checklist-item-id="c"] [data-cl-acao="excluir"]'); await page.waitForTimeout(300);
  ok(/fica guardado/.test(await page.textContent('#sagaConfirma')), 'pergunta antes de tirar e diz que fica guardado');
  await page.click('#sagaConfirma [data-r="1"]'); await page.waitForTimeout(900);
  const c = ultima().find(l => l.id === 'L1').itens.find(i => i.id === 'c');
  ok(c && c.ativo === false && c.removido_em && c.removido_por, 'tirar = esconder (ativo:false, quando e quem), nada some');
  ok(await n(page, '[data-checklist-item-id="c"]') === 0, 'item tirado sai da lista à vista');
  ok(await n(page, '.checklist-desfazer') >= 1, 'aviso com "Desfazer"');
  // voltar
  await page.click('#checklistList .checklist-tiradas-btn'); await page.waitForTimeout(450);
  ok(await n(page, '#checklistList .checklist-tirada') === 2, 'tiradas da lista: 2 guardadas');
  await page.click('#checklistList .checklist-tirada[data-cl-item="d"] [data-cl-acao="voltar"]'); await page.waitForTimeout(900);
  ok(ultima().find(l => l.id === 'L1').itens.find(i => i.id === 'd').ativo === true, '"Voltar à lista" traz o item de volta');
  ok(await n(page, '[data-checklist-item-id="d"]') === 1, 'item voltou para a lista à vista');
  // tirar lista inteira
  await page.click('[data-checklist-id="L2"] .checklist-mais'); await page.waitForTimeout(250);
  await page.click('[data-checklist-id="L2"] .checklist-menu [data-cl-acao="excluir"]'); await page.waitForTimeout(300);
  await page.click('#sagaConfirma [data-r="1"]'); await page.waitForTimeout(900);
  ok(ultima().find(l => l.id === 'L2').ativo === false && ultima().length === 2, 'tirar lista = esconder, a lista continua guardada');
  // criar lista personalizada
  await page.click('#btnAddChecklist'); await page.waitForTimeout(250);
  const pers = page.locator('#dropdownModelos [data-checklist-template="personalizado"]');
  if (await pers.count()) {
    await pers.click(); await page.waitForTimeout(300);
    await page.fill('#customChecklistName', 'Lista nova'); await page.fill('#customChecklistFirstItem', 'Primeiro item');
    await page.click('#saveCustomChecklistButton'); await page.waitForTimeout(900);
    ok(ultima().some(l => l.nome === 'Lista nova' && l.itens[0].texto === 'Primeiro item'), 'criar lista nova');
  } else ok(false, 'opção "personalizado" no menu de modelos');
  ok(!(await page.evaluate(() => window.__xss)), 'texto com HTML não executa');
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'sem rolar para o lado');
  ok(!erros.length, 'sem erro de JavaScript' + (erros.length ? ': ' + erros.join(' | ') : ''));
  await ctx.close();
}
async function colaborador(browser, base, nome, opc) {
  console.log('\n== ' + nome + ' · colaborador (Captação)'); ADMIN = false; PERMS_TIRAR = ['processos.editar_juridico']; FASE = 'captacao';
  const { ctx, page, erros } = await abrir(browser, base, opc);
  ok(await n(page, '#checklistList [data-cl-acao="excluir"]') === 0, 'colaborador não vê "Tirar da lista"');
  ok(await n(page, '#checklistList .checklist-tiradas-btn') === 0, 'colaborador não vê as tiradas da lista');
  ok(await n(page, '#checklistList [data-cl-acao="editar"]') > 0 && await n(page, '#checklistList [data-cl-acao="descer"]') > 0, 'colaborador renomeia e reordena');
  await page.click('[data-checklist-item-id="a"] [data-cl-acao="marcar"]'); await page.waitForTimeout(700);
  ok(ultima() && ultima()[0].itens.find(i => i.id === 'a').feito === true, 'colaborador marca');
  ok(!erros.length, 'sem erro de JavaScript' + (erros.length ? ': ' + erros.join(' | ') : ''));
  await ctx.close();
  console.log('\n== ' + nome + ' · colaborador (Jurídico, trava)'); FASE = 'juridico';
  const t = await abrir(browser, base, opc);
  ok(await n(t.page, '#checklistList [data-cl-acao="editar"],#checklistList [data-cl-acao="excluir"],#checklistList [data-cl-acao="adicionar"],#checklistList .checklist-mais') === 0, 'trava do Jurídico: sem botões de mudar');
  ok(await t.page.evaluate(() => [...document.querySelectorAll('#checklistList .checklist-checkbox')].every(b => b.disabled)), 'trava do Jurídico: quadradinhos desligados');
  ok(await t.page.evaluate(() => { const b = document.getElementById('btnAddChecklist'); return !b || b.hidden || !b.offsetParent; }), 'trava do Jurídico: sem "+ Adicionar lista"');
  ok(/só o Dr\. Victor e a Hevelyn/.test(await t.page.textContent('#checklistList')), 'trava do Jurídico: aviso à vista');
  await foto(t.page, '[data-bloco="checklists"]', nome + '_trava');
  ok(!t.erros.length, 'sem erro de JavaScript' + (t.erros.length ? ': ' + t.erros.join(' | ') : ''));
  await t.ctx.close();
}

(async () => {
  const s = await servidor(), base = 'http://127.0.0.1:' + s.address().port;
  const browser = await chromium.launch();
  try {
    for (const [nome, opc] of [['computador', { viewport: { width: 1440, height: 900 } }], ['iPhone', Object.assign({}, devices['iPhone 13'])]]) {
      await admin(browser, base, nome, opc);
      await colaborador(browser, base, nome, opc);
    }
  } finally { await browser.close(); s.close(); }
  console.log(falhas ? '\nFALHOU: ' + falhas : '\nTUDO CERTO');
  process.exit(falhas ? 1 : 0);
})();
