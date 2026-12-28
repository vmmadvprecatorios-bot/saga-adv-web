/* Teste da tela FLUXOGRAMAS (25/12/2026, T37 etapa 1) no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_fluxogramas.js [--prints pasta]
   Confere: menu, lista com miniaturas e filtros (busca, situação, tese, Limpar, F5 pelo SagaVolta), novo fluxograma,
   editor (pôr formas, ligar arrastando a bolinha, rótulo Sim, seta acompanha a caixa, desfazer/refazer, Shift+arrastar
   seleciona várias, copiar/colar, tirar), salvar (manda o desenho e a versão), conflito de versão à vista, publicar,
   versões, PNG, claro, iPhone só leitura sem rolar para o lado, colaborador sem permissão e HTML como texto. */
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



// ---------- banco simulado dos fluxogramas (dados INVENTADOS) ----------
let PODE = true, ADMIN_F = true, CONFLITO = false;
let seq = 100; const nid = () => 'f' + (++seq);
const TESES = [{ id: 't1', nome: 'PSS' }, { id: 't2', nome: 'IR-RRA' }];
const agora = () => new Date().toISOString();
const FX = [
  { id: 'f1', titulo: 'Da Captação ao Jurídico', descricao: 'Caminho do cliente', situacao: 'publicado', modelo: true, tese_id: null, versao: 3, ativo: true,
    conteudo: { v: 1, nos: [{ id: 'n1', t: 'inicio', x: 0, y: 0, w: 160, h: 48, txt: 'Cliente chega', c: 1 }, { id: 'n2', t: 'decisao', x: -10, y: 100, w: 180, h: 100, txt: 'Quer contratar?', c: 1 }, { id: 'n3', t: 'caixa', x: 0, y: 260, w: 160, h: 60, txt: 'Pedir documentos', c: 0 }],
      ligs: [{ id: 'l4', de: 'n1', para: 'n2', txt: '' }, { id: 'l5', de: 'n2', para: 'n3', txt: 'Sim' }] } },
  { id: 'f2', titulo: 'Fluxo <img src=x onerror="window.__xss=1"> "aspas"', descricao: 'texto <b>html</b>', situacao: 'rascunho', modelo: false, tese_id: 't1', versao: 1, ativo: true, conteudo: { v: 1, nos: [], ligs: [] } }
].map(f => Object.assign({ atualizado_em: agora(), criado_por: 'p1' }, f));
const VERS = { f1: [{ versao: 3, conteudo: FX[0].conteudo }, { versao: 2, conteudo: { v: 1, nos: [{ id: 'n1', t: 'caixa', x: 0, y: 0, w: 160, h: 60, txt: 'Versão antiga', c: 0 }], ligs: [] } }] };
const item = f => Object.assign({}, f, { tese: (TESES.find(t => t.id === f.tese_id) || {}).nome || null, caixas: f.conteudo.nos.length, atualizado_por: 'Pessoa de Teste' });
const chamadas = [];
function rpc(nome, c) {
  chamadas.push([nome, JSON.parse(JSON.stringify(c))]);
  switch (nome) {
    case 'saga_inicio': return { perfil: Object.assign({}, PERFIL, { eh_administrador: ADMIN_F }), permissoes: PERMS, equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: agora(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'minhas_permissoes': return PERMS;
    case 'acesso_verificar': return { ok: true };
    case 'fluxogramas_listar': return { total: FX.length, itens: FX.filter(f => c.p_tirados ? !f.ativo : f.ativo).map(item), pode_editar: PODE, eh_admin: ADMIN_F };
    case 'fluxograma_ver': { const f = FX.find(x => x.id === c.p_id); if (!f) return { __erro: { message: 'Fluxograma não encontrado (ou ainda é rascunho de outra pessoa).' } }; return Object.assign(item(f), { pode_editar: PODE && f.ativo, eh_admin: ADMIN_F }); }
    case 'fluxograma_salvar': {
      if (!PODE) return { __erro: { message: 'Você não tem permissão para editar fluxogramas.', code: '42501' } };
      if (!c.p_id) { const f = { id: nid(), titulo: c.p_titulo, descricao: c.p_descricao, situacao: 'rascunho', modelo: false, tese_id: c.p_tese_id, versao: 1, ativo: true, conteudo: c.p_conteudo, atualizado_em: agora(), criado_por: 'p1' }; FX.push(f); VERS[f.id] = [{ versao: 1, conteudo: c.p_conteudo }]; return { id: f.id, versao: 1 }; }
      const f = FX.find(x => x.id === c.p_id);
      if (CONFLITO || c.p_versao_base !== f.versao) return { __erro: { message: 'Outra pessoa salvou este fluxograma depois que você abriu (versão ' + (f.versao + 1) + ' agora; você abriu a ' + c.p_versao_base + ').' } };
      f.versao++; f.titulo = c.p_titulo; f.conteudo = c.p_conteudo; if (c.p_descricao != null) f.descricao = c.p_descricao; if (c.p_tese_id) f.tese_id = c.p_tese_id; if (c.p_limpar_tese) f.tese_id = null;
      (VERS[f.id] = VERS[f.id] || []).unshift({ versao: f.versao, conteudo: c.p_conteudo }); return { id: f.id, versao: f.versao };
    }
    case 'fluxograma_situacao': { const f = FX.find(x => x.id === c.p_id); f.situacao = c.p_situacao; return { id: f.id, situacao: f.situacao }; }
    case 'fluxograma_tirar': { if (!ADMIN_F) return { __erro: { message: 'Só o administrador tira um fluxograma da lista.' } }; const f = FX.find(x => x.id === c.p_id); f.ativo = !!c.p_voltar; return { id: f.id, ativo: f.ativo }; }
    case 'fluxograma_versoes': return (VERS[c.p_id] || []).map(v => ({ versao: v.versao, titulo: 'x', nota: null, salvo_em: agora(), por: 'Pessoa de Teste', caixas: v.conteudo.nos.length }));
    case 'fluxograma_versao': { const v = (VERS[c.p_id] || []).find(x => x.versao === c.p_versao); return v ? { versao: v.versao, conteudo: v.conteudo } : null; }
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
  if (p.startsWith('/rest/v1/rpc/')) { let c = {}; try { c = req.postDataJSON() || {}; } catch (e) {} const r = rpc(p.slice(13), c); if (r && r.__erro) return json(r.__erro, 400); return json(r); }
  if (p.startsWith('/rest/v1/')) { const t = p.slice(9); if (t === 'usuarios') return json([PERFIL]); if (t === 'teses') return json(TESES); return json([]); }
  return json({});
}
let falhas = 0, ok = 0;
function confere(nome, cond, extra) { if (cond) { ok++; console.log('  ok  ', nome); } else { falhas++; console.log('  FALHOU', nome, extra !== undefined ? JSON.stringify(extra).slice(0, 300) : ''); } }
function semente({ chave, sessao, uid, claro, modo }) {
  if (sessionStorage.getItem('__s')) return; sessionStorage.setItem('__s', '1');
  localStorage.setItem(chave, JSON.stringify(sessao));
  localStorage.setItem('saga-sessao-conferida', JSON.stringify({ u: uid, ate: Date.now() + 12 * 3600000, em: Date.now(), semCorte: true }));
  localStorage.setItem('saga-ultima-atividade', String(Date.now()));
  localStorage.setItem('saga-tema', claro ? 'light' : 'dark');
  if (modo) localStorage.setItem('saga-fluxo-modo', modo);
}
const ult = n => chamadas.filter(c => c[0] === n).pop();

(async () => {
  const srv = await servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/';
  const nav = await chromium.launch();
  async function contexto(opc) {
    opc = opc || {};
    const ctx = await nav.newContext(Object.assign({ viewport: { width: 1440, height: 920 }, deviceScaleFactor: PRINTS ? 2 : 1, acceptDownloads: true }, opc.dev || {}));
    await ctx.route(SUPA + '/**', banco);
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, body: '' }));
    await ctx.addInitScript(semente, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, claro: !!opc.claro, modo: opc.modo || null });
    const page = await ctx.newPage(); const erros = [];
    page.on('pageerror', e => erros.push(String(e.message || e)));
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon|WebSocket connection|status of 400/.test(m.text())) erros.push('console: ' + m.text().slice(0, 200)); });
    await page.goto(base + 'fluxogramas.html' + (opc.q || ''), { waitUntil: 'load' });
    await page.waitForTimeout(1400);
    return { ctx, page, erros };
  }
  const foto = async (page, nome) => { if (PRINTS) { fs.mkdirSync(PRINTS, { recursive: true }); await page.screenshot({ path: path.join(PRINTS, nome + '.png') }); } };
  const cartoes = page => page.$$eval('#fxGrade .fx-cartao', l => l.length);
  const centroDe = async (page, sel) => { const b = await page.locator(sel).boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const arrastar = async (page, a, b, shift) => { if (shift) await page.keyboard.down('Shift'); await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 4 }); await page.mouse.move(b.x, b.y, { steps: 6 }); await page.mouse.up(); if (shift) await page.keyboard.up('Shift'); await page.waitForTimeout(150); };

  console.log('Computador, escuro, lista (editor no Desenho livre):');
  let { ctx, page, erros } = await contexto({ modo: 'livre' });
  await page.waitForSelector('#fxLista:not([hidden])', { timeout: 15000 });
  confere('item Fluxogramas no menu (Gestão)', await page.isVisible('#sidebarSaga .nav-grupo[data-grupo="gestao"] .nav-item[data-tela="fluxogramas"]'));
  confere('item marcado como ativo', await page.$eval('#sidebarSaga .nav-item[data-tela="fluxogramas"]', e => e.classList.contains('active')));
  confere('dois cartões', await cartoes(page) === 2);
  confere('miniatura em mapa mental (título + 3 caixas)', await page.$$eval('[data-mini="f1"] svg .fm-no', l => l.length) === 4);
  confere('HTML no título aparece como texto', (await page.textContent('#fxGrade')).includes('<img src=x') && !(await page.evaluate(() => window.__xss)));
  confere('selos Publicado, Modelo e Rascunho', /Publicado/.test(await page.textContent('#fxGrade')) && /Modelo/.test(await page.textContent('#fxGrade')) && /Rascunho/.test(await page.textContent('#fxGrade')));
  await foto(page, '1_lista');
  await page.selectOption('#fxSit', 'rascunho'); await page.waitForTimeout(200);
  confere('filtro situação', await cartoes(page) === 1);
  confere('Limpar filtros aparece', await page.isVisible('#fxLimpar'));
  await page.click('#fxLimpar'); await page.waitForTimeout(200);
  confere('Limpar volta tudo', await cartoes(page) === 2);
  await page.selectOption('#fxTese', 't1'); await page.waitForTimeout(200);
  confere('filtro tese', await cartoes(page) === 1);
  await page.click('#fxLimpar');
  await page.fill('#fxBusca', 'captacao'); await page.waitForTimeout(400);
  confere('busca sem acento', await cartoes(page) === 1);
  await page.reload({ waitUntil: 'load' }); await page.waitForSelector('#fxLista:not([hidden])'); await page.waitForTimeout(900);
  confere('F5 traz a busca de volta', (await page.inputValue('#fxBusca')) === 'captacao' && await cartoes(page) === 1);
  await page.click('#fxLimpar'); await page.waitForTimeout(200);
  // novo
  await page.click('#fxNovo'); await page.waitForTimeout(400);
  confere('janela Novo abre no meio', await page.isVisible('#fxJanela.aberto'));
  await page.click('#fxNCriar'); await page.waitForTimeout(200);
  confere('sem nome não cria e avisa', /nome/.test(await page.textContent('#fxNErro')));
  await page.fill('#fxNTit', 'Prazo de intimação');
  await Promise.all([page.waitForURL(/fluxogramas\.html\?id=f\d+/), page.click('#fxNCriar')]);
  await page.waitForSelector('#fxSvg', { timeout: 15000 }); await page.waitForTimeout(700);
  confere('criou e abriu o editor', ult('fluxograma_salvar')[1].p_id === null && /Prazo de intimação/.test(await page.textContent('#fxTit')));
  confere('menu continua no lugar no editor', await page.isVisible('#sidebarSaga .nav-item[data-tela="fluxogramas"]'));

  console.log('Editor:');
  await page.click('[data-novo="inicio"]'); await page.keyboard.press('Escape');
  await page.click('#fxPTxt').catch(() => {});
  await page.evaluate(() => { document.activeElement && document.activeElement.blur(); });
  await page.click('[data-novo="decisao"]'); await page.evaluate(() => document.activeElement.blur());
  confere('duas formas no quadro', await page.$$eval('#fxGN .fx-no', l => l.length) === 2);
  // afastar a decisão para baixo
  const dec = await centroDe(page, '#fxGN .fx-no:nth-child(2) .fx-f');
  await arrastar(page, dec, { x: dec.x, y: dec.y + 160 });
  const ys = await page.evaluate(() => SagaFluxogramas.estado().E.S.nos.map(n => n.y));
  confere('arrastar move a caixa (com ímã de 10)', ys[1] - ys[0] >= 100 && ys[1] % 10 === 0, ys);
  // selecionar a primeira e ligar pela bolinha de baixo até a decisão
  const ini = await centroDe(page, '#fxGN .fx-no:nth-child(1) .fx-f');
  await page.mouse.click(ini.x, ini.y); await page.waitForTimeout(150);
  confere('bolinhas de ligar aparecem', await page.$$eval('#fxGX .fx-alca', l => l.length) === 4);
  const alca = await centroDe(page, '#fxGX .fx-alca:nth-child(3)');
  const dec2 = await centroDe(page, '#fxGN .fx-no:nth-child(2) .fx-f');
  await arrastar(page, alca, dec2);
  confere('ligou as duas caixas', await page.$$eval('#fxGL .fx-lig', l => l.length) === 1);
  await page.click('[data-p="sim"]'); await page.waitForTimeout(150);
  confere('rótulo Sim na seta', (await page.textContent('#fxGL')).includes('Sim'));
  const d1 = await page.getAttribute('#fxGL path.fx-l', 'd');
  const dec3 = await centroDe(page, '#fxGN .fx-no:nth-child(2) .fx-f');
  await arrastar(page, dec3, { x: dec3.x + 200, y: dec3.y });
  const d2 = await page.getAttribute('#fxGL path.fx-l', 'd');
  confere('a seta acompanha a caixa', d1 !== d2, [d1, d2]);
  await page.click('#fxDesf'); await page.waitForTimeout(100);
  confere('desfazer volta a seta', (await page.getAttribute('#fxGL path.fx-l', 'd')) === d1);
  await page.click('#fxRef'); await page.waitForTimeout(100);
  confere('refazer', (await page.getAttribute('#fxGL path.fx-l', 'd')) === d2);
  // Shift + arrastar no fundo seleciona as duas
  const svgBox = await page.locator('#fxSvg').boundingBox();
  await arrastar(page, { x: svgBox.x + 8, y: svgBox.y + 8 }, { x: svgBox.x + svgBox.width - 8, y: svgBox.y + svgBox.height - 8 }, true);
  confere('Shift + arrastar seleciona as duas', (await page.evaluate(() => SagaFluxogramas.estado().E.sel.length)) === 2);
  await page.keyboard.press('Control+c'); await page.keyboard.press('Control+v'); await page.waitForTimeout(150);
  confere('copiar e colar duplica caixas e seta', await page.$$eval('#fxGN .fx-no', l => l.length) === 4 && await page.$$eval('#fxGL .fx-lig', l => l.length) === 2);
  await page.keyboard.press('Delete'); await page.waitForTimeout(150);
  confere('Delete tira as coladas', await page.$$eval('#fxGN .fx-no', l => l.length) === 2 && await page.$$eval('#fxGL .fx-lig', l => l.length) === 1);
  // texto com HTML numa caixa
  const c1 = await centroDe(page, '#fxGN .fx-no:nth-child(1) .fx-f');
  await page.mouse.click(c1.x, c1.y); await page.fill('#fxPTxt', 'Caixa <script>window.__xss=3</script>');
  confere('texto da caixa como texto', (await page.textContent('#fxGN')).includes('<script>') && !(await page.evaluate(() => window.__xss)));
  confere('aviso de mudança não salva', /não salvas/.test(await page.textContent('#fxEstado')));
  await foto(page, '2_editor');
  await page.keyboard.press('Control+s'); await page.waitForTimeout(600);
  const sv = ult('fluxograma_salvar')[1];
  confere('Ctrl+S salva o desenho com a versão aberta', sv.p_versao_base === 1 && sv.p_conteudo.nos.length === 2 && sv.p_conteudo.ligs[0].txt === 'Sim', sv);
  confere('depois de salvar, sem aviso de mudança', !/não salvas/.test(await page.textContent('#fxEstado')));
  // conflito
  CONFLITO = true; await page.click('[data-novo="caixa"]'); await page.evaluate(() => document.activeElement.blur());
  await page.click('#fxSalvar'); await page.waitForTimeout(600);
  confere('conflito de versão aparece com o motivo', /Outra pessoa salvou/.test(await page.textContent('#toastWrap')));
  CONFLITO = false;
  await page.click('#fxSalvar'); await page.waitForTimeout(600);
  // publicar
  await page.click('#fxPublicar'); await page.waitForTimeout(500);
  confere('publicar', ult('fluxograma_situacao')[1].p_situacao === 'publicado' && /Voltar a rascunho/.test(await page.textContent('#fxPublicar')));
  // versões
  await page.click('#fxVersoes'); await page.waitForTimeout(500);
  confere('versões listadas', await page.$$eval('#fxVLista .fx-ver', l => l.length) >= 2);
  await foto(page, '3_versoes');
  await page.click('#fxVLista [data-ver="2"]'); await page.waitForTimeout(500);
  confere('abrir versão antiga põe o desenho e pede para salvar', !(await page.isVisible('#fxJanela.aberto')) && /não salvas/.test(await page.textContent('#fxEstado')));
  // PNG
  await page.click('#fxExpBtn');
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 8000 }), page.click('[data-exp="png"]')]);
  confere('PNG baixado', /\.png$/.test(dl.suggestedFilename()), dl.suggestedFilename());
  // voltar com mudança não salva pergunta
  await page.click('#fxVoltar'); await page.waitForTimeout(400);
  confere('voltar com mudança pergunta', /Mudanças não salvas/.test(await page.textContent('#fxJCaixa')));
  await Promise.all([page.waitForURL(/fluxogramas\.html$/), page.click('#fxSairSem')]);
  await page.waitForSelector('#fxLista:not([hidden])'); await page.waitForTimeout(800);
  confere('voltou para a lista com 3 cartões', await cartoes(page) === 3);
  confere('sem erro no console', erros.length === 0, erros);
  await ctx.close();

  console.log('Mapa mental (computador, padrão):');
  ({ ctx, page, erros } = await contexto({ q: '?id=f1' }));
  await page.waitForSelector('#fxMapa .fm-no', { timeout: 15000 }); await page.waitForTimeout(600);
  const nosVis = () => page.$$eval('#fxMapa .fm-gn .fm-no', l => l.filter(g => getComputedStyle(g).opacity !== '0' && g.getAttribute('data-saindo') !== '1').length);
  const cont = () => page.evaluate(() => SagaFluxogramas.estado().E.S);
  const no = id => '#fxMapa .fm-no[data-id="' + id + '"] .fm-f';
  confere('abre no mapa mental (Desenho livre escondido)', await page.isVisible('#fxMapa') && await page.isHidden('#fxSvg'));
  confere('título no centro + 3 caixas', await page.$$eval('#fxMapa .fm-no', l => l.length) === 4);
  confere('escolha Mapa mental marcada', await page.$eval('[data-modo="mapa"]', b => b.classList.contains('active')));
  confere('rótulo Sim aparece no ramo', (await page.textContent('#fxMapa')).includes('Sim'));
  const xs = await page.evaluate(() => { const r = {}; document.querySelectorAll('#fxMapa .fm-gn .fm-no').forEach(g => { r[g.dataset.id] = g.getBoundingClientRect().x; }); return r; });
  confere('na horizontal: cada passo à direita do anterior', xs.n1 < xs.n2 && xs.n2 < xs.n3, xs);
  await foto(page, '6_mapa');
  await page.click('#fxMapa [data-bot="n1"]'); await page.waitForTimeout(700);
  confere('recolher o ramo esconde as caixas de dentro', await page.$$eval('#fxMapa .fm-gn .fm-no', l => l.length) === 2);
  confere('ramo recolhido mostra quantas caixas guarda', (await page.textContent('#fxMapa [data-bot="n1"]')).trim() === '2');
  confere('recolhido fica guardado', /n1/.test(await page.evaluate(() => localStorage.getItem('saga-fluxo-mapa-f1') || '')));
  await page.click('#fxMapa [data-bot="n1"]'); await page.waitForTimeout(700);
  confere('abrir o ramo traz as caixas de volta', await page.$$eval('#fxMapa .fm-gn .fm-no', l => l.length) === 4);
  await page.click('#fxRecolherTudo'); await page.waitForTimeout(700);
  confere('Recolher tudo', await page.$$eval('#fxMapa .fm-gn .fm-no', l => l.length) === 2);
  await page.click('#fxAbrirTudo'); await page.waitForTimeout(700);
  confere('Abrir tudo', await page.$$eval('#fxMapa .fm-gn .fm-no', l => l.length) === 4);
  // Tab = caixa ligada; Enter = caixa ao lado
  await page.click(no('n3')); await page.waitForTimeout(200); await page.evaluate(() => document.activeElement.blur());
  await page.keyboard.press('Tab'); await page.waitForTimeout(500); await page.evaluate(() => document.activeElement.blur());
  let S = await cont(); const filho = S.nos[S.nos.length - 1];
  confere('Tab põe uma caixa ligada à escolhida', S.nos.length === 4 && S.ligs.some(l => l.de === 'n3' && l.para === filho.id));
  await page.keyboard.press('Enter'); await page.waitForTimeout(500); await page.evaluate(() => document.activeElement.blur());
  S = await cont(); const irmao = S.nos[S.nos.length - 1];
  confere('Enter põe uma caixa ao lado (mesmo ramo)', S.nos.length === 5 && S.ligs.some(l => l.de === 'n3' && l.para === irmao.id));
  await page.fill('#fxPTxt', 'Caixa <img src=x onerror="window.__xss=7">'); await page.waitForTimeout(300);
  confere('texto da caixa como texto no mapa', (await page.textContent('#fxMapa')).includes('<img') && !(await page.evaluate(() => window.__xss)));
  // Delete religa os filhos ao pai
  await page.evaluate(() => document.activeElement.blur());
  await page.click(no('n3')); await page.waitForTimeout(200); await page.evaluate(() => document.activeElement.blur());
  await page.keyboard.press('Delete'); await page.waitForTimeout(500);
  S = await cont();
  confere('Delete tira a caixa e os filhos sobem para o ramo de cima', !S.nos.some(n => n.id === 'n3') && S.ligs.some(l => l.de === 'n2' && l.para === filho.id) && S.ligs.some(l => l.de === 'n2' && l.para === irmao.id), S.ligs);
  await page.click('#fxDesf'); await page.waitForTimeout(500);
  confere('desfazer traz a caixa de volta', (await cont()).nos.some(n => n.id === 'n3'));
  // arrastar uma caixa até outra muda de ramo
  await page.waitForTimeout(300);
  const a = await centroDe(page, no(irmao.id)), b = await centroDe(page, no('n1'));
  await arrastar(page, a, b); await page.waitForTimeout(600);
  S = await cont();
  confere('arrastar até outra caixa muda de ramo', S.ligs.some(l => l.de === 'n1' && l.para === irmao.id) && !S.ligs.some(l => l.de === 'n3' && l.para === irmao.id), S.ligs);
  // rótulo Sim no ramo
  await page.click(no(filho.id)); await page.waitForTimeout(200);
  await page.click('[data-p="rnao"]'); await page.waitForTimeout(300);
  S = await cont();
  confere('rótulo Não no ramo escolhido', S.ligs.find(l => l.para === filho.id).txt === 'Não');
  // link na caixa: selo que abre o documento ou a resposta em outra aba
  await page.click(no('n1')); await page.waitForTimeout(200);
  await page.fill('#fxPLink', 'javascript:alert(1)'); await page.waitForTimeout(300);
  confere('link perigoso fica marcado e não vira selo', await page.$eval('#fxPLink', i => i.classList.contains('fx-invalido')) && !(await page.$('#fxMapa [data-link="n1"]')));
  await page.fill('#fxPLink', 'treinamentos.html?item=abc-123'); await page.waitForTimeout(400);
  confere('caixa com link ganha o selo no mapa', !!(await page.$('#fxMapa [data-link="n1"]')) && !(await page.$eval('#fxPLink', i => i.classList.contains('fx-invalido'))));
  confere('botão "Abrir o link" aparece no painel', await page.isVisible('[data-p="abrirlink"]'));
  const [pop] = await Promise.all([ctx.waitForEvent('page', { timeout: 6000 }), page.click('#fxMapa [data-link="n1"] .fm-link-toque', { force: true })]);
  confere('o selo abre o link em outra aba', /treinamentos\.html\?item=abc-123/.test(pop.url()), pop.url());
  await pop.close();
  confere('o link vai junto no desenho', (await cont()).nos.find(n => n.id === 'n1').link === 'treinamentos.html?item=abc-123');
  // salvar manda as caixas com posição e as setas
  await page.keyboard.press('Control+s'); await page.waitForTimeout(700);
  const svm = ult('fluxograma_salvar')[1];
  confere('salvar no mapa manda caixas com posição e setas', svm.p_conteudo.nos.length === 5 && svm.p_conteudo.nos.every(n => Number.isFinite(n.x) && Number.isFinite(n.y) && n.w > 0) && svm.p_conteudo.ligs.length === 4, svm.p_conteudo);
  // PNG do mapa
  await page.click('#fxExpBtn');
  const [dl2] = await Promise.all([page.waitForEvent('download', { timeout: 8000 }), page.click('[data-exp="png"]')]);
  confere('PNG do mapa baixado', /\.png$/.test(dl2.suggestedFilename()));
  // trocar para o Desenho livre e voltar
  await page.click('[data-modo="livre"]'); await page.waitForTimeout(600);
  confere('Desenho livre mostra o quadro de antes', await page.isVisible('#fxSvg') && await page.isHidden('#fxMapa') && await page.$$eval('#fxGN .fx-no', l => l.length) === 5);
  confere('escolha guardada', (await page.evaluate(() => localStorage.getItem('saga-fluxo-modo'))) === 'livre');
  await page.click('[data-modo="mapa"]'); await page.waitForTimeout(600);
  confere('volta ao mapa mental', await page.isVisible('#fxMapa') && await page.isHidden('#fxSvg'));
  confere('mapa sem erro', erros.length === 0, erros);
  await page.goto(base + 'fluxogramas.html?id=f2', { waitUntil: 'load' }); await page.waitForSelector('#fxMapa .fm-no'); await page.waitForTimeout(500);
  confere('título com HTML aparece como texto no centro do mapa', (await page.textContent('#fxMapa')).includes('<img src=x') && !(await page.evaluate(() => window.__xss)));
  await ctx.close();

  console.log('Claro:');
  ({ ctx, page, erros } = await contexto({ claro: true, q: '?id=f1' }));
  await page.waitForSelector('#fxMapa .fm-no'); await page.waitForTimeout(500);
  confere('abre o modelo no claro, em mapa mental', await page.isVisible('#fxMapa') && (await page.$$eval('#fxMapa .fm-gn .fm-no', l => l.map(g => g.dataset.id))).filter(i => ['__centro','n1','n2'].includes(i)).length === 3, await page.$$eval('#fxMapa .fm-no', l => l.map(g => g.dataset.id)));
  await foto(page, '4_claro');
  confere('claro sem erro', erros.length === 0, erros);
  await ctx.close();

  console.log('iPhone 17 Pro Max (só leitura, mapa mental):');
  ({ ctx, page, erros } = await contexto({ dev: devices['iPhone 17 Pro Max'], q: '?id=f1' }));
  await page.waitForSelector('#fxMapa .fm-no'); await page.waitForTimeout(700);
  confere('mapa mental no celular', await page.isVisible('#fxMapa') && (await page.$$eval('#fxMapa .fm-gn .fm-no', l => l.map(g => g.dataset.id))).filter(i => ['__centro','n1','n2'].includes(i)).length === 3, await page.$$eval('#fxMapa .fm-no', l => l.map(g => g.dataset.id)));
  await page.tap('#fxMapa [data-bot="n1"]'); await page.waitForTimeout(700);
  confere('tocar na ponta recolhe o ramo no celular', await page.$$eval('#fxMapa .fm-gn .fm-no', l => l.length) === 2);
  confere('sem ferramentas de editar no celular', !(await page.$('[data-novo]')) && !(await page.$('#fxSalvar')));
  confere('aviso de só leitura', /só para ver/i.test(await page.textContent('#fxEd')));
  confere('celular sem rolar para o lado', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]));
  await foto(page, '5_iphone');
  await page.goto(base + 'fluxogramas.html', { waitUntil: 'load' }); await page.waitForTimeout(1200);
  confere('lista no celular sem rolar para o lado', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  confere('iPhone sem erro', erros.length === 0, erros);
  await ctx.close();

  console.log('Colaborador sem permissão:');
  PODE = false; ADMIN_F = false;
  ({ ctx, page, erros } = await contexto());
  await page.waitForSelector('#fxLista:not([hidden])');
  confere('sem botão Novo', await page.isHidden('#fxNovo'));
  await page.goto(base + 'fluxogramas.html?id=f1', { waitUntil: 'load' }); await page.waitForSelector('#fxMapa .fm-no'); await page.waitForTimeout(400);
  confere('editor só leitura (sem Salvar nem ferramentas)', !(await page.$('#fxSalvar')) && !(await page.$('[data-novo]')) && /Só leitura/.test(await page.textContent('#fxEd')));
  await page.goto(base + 'fluxogramas.html?id=nao-existe', { waitUntil: 'load' }); await page.waitForTimeout(1200);
  confere('fluxograma que não abre mostra o motivo', /não encontrado/.test(await page.textContent('#fxEditor')));
  await ctx.close();

  await nav.close(); srv.close();
  console.log((falhas ? 'FALHOU' : 'TUDO CERTO') + ': ' + ok + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
