/* Teste da aba DESENVOLVIMENTO (15/12/2026) no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_desenvolvimento.js [--prints pasta]
   Confere: menu, estado agora, Esperando o senhor + Resolvido, números que filtram, filtros (área, situação, busca),
   Limpar, Lista/Quadro (arrastar)/Linha do tempo, janela da etapa com histórico, sessões, áreas, F5 (SagaVolta),
   claro, iPhone sem rolar para o lado, HTML como texto e o colaborador comum recusado pelo banco. */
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


// ---------- banco simulado da aba Desenvolvimento (dados INVENTADOS) ----------
let ADMIN = true;
let seq = 0; const nid = () => 'x' + (++seq);
const AREAS = [{ id: 'a1', nome: 'Moldura e aparência', ativo: true }, { id: 'a2', nome: 'Agenda', ativo: true }, { id: 'a3', nome: 'Ponto', ativo: true }];
const hojeIso = new Date().toISOString().slice(0, 10);
const ontem = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
const ET = [
  { id: 'e1', titulo: 'Filtro dos eventos da Agenda', area_id: 'a2', situacao: 'feito', importancia: 'media', concluido_em: ontem, o_que_falta: null },
  { id: 'e2', titulo: 'Conferir o plano do Supabase', area_id: 'a1', situacao: 'esperando', importancia: 'alta', o_que_falta: 'O senhor decidir se assina o plano pago' },
  { id: 'e3', titulo: 'Início da contagem do Ponto', area_id: 'a3', situacao: 'andamento', importancia: 'alta', o_que_falta: 'Data da virada' },
  { id: 'e4', titulo: 'Etapa <img src=x onerror="window.__xss=1"> "aspas" `crase`', area_id: 'a1', situacao: 'pendente', importancia: 'baixa', o_que_falta: 'texto com <b>html</b>' },
  { id: 'e5', titulo: 'Ideia: tema de Carnaval', area_id: 'a1', situacao: 'ideia', importancia: 'baixa' },
  { id: 'e6', titulo: 'Coisa cancelada', area_id: 'a2', situacao: 'cancelado', importancia: 'media' }
].map(e => Object.assign({ descricao: null, quem: null, inicio: null, blocos_sql: null, commits: null, ativo: true, historico: [], criado_em: new Date().toISOString(), atualizado_em: new Date().toISOString() }, e));
let ESTADO = { texto: 'Aba Desenvolvimento em construção.\n\n- tela pronta\n- falta a carga', em: new Date().toISOString() };
const SESS = [{ id: 's1', dia: ontem, titulo: 'Sessão da Agenda', resumo: 'Filtro publicado.', blocos_sql: null, commits: 'main 2101b2f', ativo: true }];
const json = e => Object.assign({}, e, { area: (AREAS.find(a => a.id === e.area_id) || {}).nome || null, n_historico: e.historico.length });
const recusa = () => ({ __erro: { message: 'A aba Desenvolvimento é só do administrador geral.', code: '42501' } });
const chamadas = [];
function rpc(nome, c) {
  chamadas.push([nome, c]);
  switch (nome) {
    case 'saga_inicio': return { perfil: PERFIL, permissoes: PERMS, equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'minhas_permissoes': return PERMS;
    case 'acesso_verificar': return { ok: true };
    case 'dev_painel': if (!ADMIN) return recusa(); return { estado: ESTADO, areas: AREAS, etapas: ET.filter(e => e.ativo).map(json), sessoes: SESS };
    case 'dev_etapa': { if (!ADMIN) return recusa(); const e = ET.find(x => x.id === c.p_id); return e ? json(e) : { __erro: { message: 'Etapa não encontrada.' } }; }
    case 'dev_etapa_salvar': {
      if (!ADMIN) return recusa();
      let e = c.p_id ? ET.find(x => x.id === c.p_id) : null;
      if (!e) { e = { id: nid(), titulo: '', situacao: 'pendente', importancia: 'media', ativo: true, historico: [], criado_em: new Date().toISOString() }; ET.push(e); }
      const mud = {}; Object.keys(c.p_dados).forEach(k => { if (k !== 'nota' && e[k] !== c.p_dados[k]) { mud[k] = { de: e[k] ?? null, para: c.p_dados[k] }; e[k] = c.p_dados[k]; } });
      if (e.situacao === 'feito' && !e.concluido_em) e.concluido_em = hojeIso;
      e.historico.push({ em: new Date().toISOString(), por: 'Pessoa de Teste', mudou: mud, nota: c.p_dados.nota || null });
      e.atualizado_em = new Date().toISOString(); return json(e);
    }
    case 'dev_estado_salvar': if (!ADMIN) return recusa(); ESTADO = { texto: c.p_texto, em: new Date().toISOString() }; return { id: nid() };
    case 'dev_sessao_registrar': { if (!ADMIN) return recusa(); const s = Object.assign({ id: nid(), ativo: true }, c.p_dados); SESS.unshift(s); return s; }
    case 'dev_area_salvar': { if (!ADMIN) return recusa(); if (!c.p_id) { const a = { id: nid(), nome: c.p_nome, ativo: true }; AREAS.push(a); return a; } const a = AREAS.find(x => x.id === c.p_id); if (c.p_nome) a.nome = c.p_nome; if (c.p_ativo != null) a.ativo = c.p_ativo; return a; }
    case 'dev_areas_ordenar': { if (!ADMIN) return recusa(); const nova = c.p_ids.map(id => AREAS.find(a => a.id === id)); AREAS.splice(0, AREAS.length, ...nova); return null; }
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
  async function contexto(opc) {
    opc = opc || {};
    const ctx = await nav.newContext(Object.assign({ viewport: { width: 1440, height: 920 }, deviceScaleFactor: PRINTS ? 2 : 1 }, opc.dev || {}));
    await ctx.route(SUPA + '/**', banco);
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, body: '' }));
    await ctx.addInitScript(semente, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, claro: !!opc.claro });
    const page = await ctx.newPage(); const erros = [];
    page.on('pageerror', e => erros.push(String(e.message || e)));
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon|WebSocket connection|status of 400/.test(m.text())) erros.push('console: ' + m.text().slice(0, 200)); });
    await page.goto(base + 'desenvolvimento.html', { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    return { ctx, page, erros };
  }
  const foto = async (page, nome) => { if (PRINTS) { fs.mkdirSync(PRINTS, { recursive: true }); await page.screenshot({ path: path.join(PRINTS, nome + '.png') }); } };
  const linhas = page => page.$$eval('#dvArea2 .dv-linha', l => l.length);

  console.log('Computador, escuro:');
  let { ctx, page, erros } = await contexto();
  await page.waitForSelector('#dvCorpo:not([hidden])', { timeout: 15000 });
  confere('item Desenvolvimento no menu (Administração)', await page.isVisible('#sidebarSaga .nav-item[data-tela="desenvolvimento"]'));
  confere('item marcado como ativo', await page.$eval('#sidebarSaga .nav-item[data-tela="desenvolvimento"]', e => e.classList.contains('active')));
  confere('estado agora aparece em parágrafos e lista', await page.$$eval('#dvEstadoTexto li', l => l.length) === 2);
  confere('Esperando o senhor mostra 1', /Conferir o plano/.test(await page.textContent('#dvEspLista')));
  confere('números: Feito 1, Andamento 1, Pendente 1, Esperando 1', (await page.$$eval('.dv-num b', b => b.map(x => x.textContent).join(','))) === '1,1,1,1');
  confere('lista começa sem a cancelada (5)', await linhas(page) === 5, await linhas(page));
  confere('ordem: esperando primeiro', /Conferir o plano/.test(await page.textContent('#dvArea2 .dv-linha:first-child')));
  confere('HTML no título aparece como texto', (await page.textContent('#dvArea2')).includes('<img src=x') && !(await page.evaluate(() => window.__xss)));
  await foto(page, '1_lista');
  await page.click('.dv-num[data-num="feito"]'); await page.waitForTimeout(300);
  confere('clicar em Feito filtra', await linhas(page) === 1);
  confere('número escolhido fica active', await page.$eval('.dv-num[data-num="feito"]', e => e.classList.contains('active')));
  await page.click('.dv-num[data-num="feito"]'); await page.waitForTimeout(300);
  confere('clicar de novo tira o filtro', await linhas(page) === 5);
  await page.selectOption('#dvArea', 'a1'); await page.waitForTimeout(300);
  confere('filtro de área', await linhas(page) === 3, await linhas(page));
  await page.fill('#dvBusca', 'carnaval'); await page.waitForTimeout(500);
  confere('busca sem acento', await linhas(page) === 1);
  confere('Limpar filtros aparece', await page.isVisible('#dvLimpar'));
  await page.click('#dvLimpar'); await page.waitForTimeout(300);
  confere('Limpar volta tudo', await linhas(page) === 5 && (await page.inputValue('#dvBusca')) === '');
  await page.selectOption('#dvSit', 'tudo'); await page.waitForTimeout(300);
  confere('todas inclusive canceladas = 6', await linhas(page) === 6);
  await page.selectOption('#dvSit', 'todas'); await page.waitForTimeout(200);
  // nova etapa
  await page.click('#dvNova'); await page.waitForTimeout(500);
  confere('janela abre', await page.isVisible('#dvJanela.aberto'));
  const caixa = await page.$eval('#dvJCaixa', e => { const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, h: innerHeight }; });
  confere('janela no meio da tela (dentro da tela)', caixa.top >= 0 && caixa.bottom <= caixa.h + 1, caixa);
  await page.click('#dvJSalvar'); await page.waitForTimeout(200);
  confere('sem título não salva e avisa', /título/.test(await page.textContent('#dvJErro')));
  await page.fill('#dvFTit', 'Aba Desenvolvimento'); await page.selectOption('#dvFSit', 'andamento'); await page.selectOption('#dvFArea', 'a3');
  await page.fill('#dvFFalta', 'Carga dos itens'); await page.fill('#dvFBloco', '625');
  await foto(page, '2_nova_etapa');
  await page.click('#dvJSalvar'); await page.waitForTimeout(800);
  confere('salvou e fechou', !(await page.isVisible('#dvJanela.aberto')) && await linhas(page) === 6);
  const ult = chamadas.filter(c => c[0] === 'dev_etapa_salvar').pop();
  confere('mandou os campos certos', ult && ult[1].p_id === null && ult[1].p_dados.situacao === 'andamento' && ult[1].p_dados.blocos_sql === '625');
  // abrir e ver histórico
  await page.click('#dvArea2 .dv-linha[data-abrir="e3"]'); await page.waitForTimeout(600);
  confere('abrir etapa existente', (await page.inputValue('#dvFTit')) === 'Início da contagem do Ponto');
  await page.selectOption('#dvFSit', 'feito'); await page.fill('#dvFNota', 'Virada feita'); await page.click('#dvJSalvar'); await page.waitForTimeout(700);
  await page.click('#dvArea2 .dv-linha[data-abrir="e3"]'); await page.waitForTimeout(600);
  confere('histórico mostra a mudança e a nota', /Em andamento → Feito/.test(await page.textContent('#dvJCaixa')) && /Virada feita/.test(await page.textContent('#dvJCaixa')));
  await foto(page, '3_janela_historico');
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  confere('Esc fecha', !(await page.isVisible('#dvJanela.aberto')));
  // resolvido
  await page.click('[data-resolvido="e2"]'); await page.waitForTimeout(400);
  await page.fill('#dvRNota', 'Pode assinar em janeiro'); await page.check('input[name=dvRSit][value="andamento"]');
  await foto(page, '4_resolvido');
  await page.click('#dvRSalvar'); await page.waitForTimeout(700);
  confere('Resolvido: some de Esperando o senhor', await page.isHidden('#dvEsperando'));
  const r2 = chamadas.filter(c => c[0] === 'dev_etapa_salvar').pop();
  confere('Resolvido grava a situação e a nota', r2[1].p_dados.situacao === 'andamento' && /Pode assinar/.test(r2[1].p_dados.nota));
  // estado agora
  await page.click('#dvEstadoEditar'); await page.waitForTimeout(400);
  await page.fill('#dvEText', 'Novo estado <script>window.__xss=2</script>'); await page.click('#dvESalvar'); await page.waitForTimeout(700);
  confere('estado salvo e mostrado como texto', (await page.textContent('#dvEstadoTexto')).includes('<script>') && !(await page.evaluate(() => window.__xss)));
  // quadro
  await page.click('[data-visao="quadro"]'); await page.waitForTimeout(700);
  confere('quadro com 6 colunas (sem Cancelado)', await page.$$eval('.dv-col', c => c.length) === 6);
  await foto(page, '5_quadro');
  await page.dragAndDrop('.dv-cartao[data-id="e5"]', '.dv-col[data-col="pendente"] .dv-col-corpo'); await page.waitForTimeout(800);
  const r3 = chamadas.filter(c => c[0] === 'dev_etapa_salvar').pop();
  confere('arrastar muda a situação', r3[1].p_id === 'e5' && r3[1].p_dados.situacao === 'pendente', r3);
  confere('cartão foi para a coluna nova', !!(await page.$('.dv-col[data-col="pendente"] .dv-cartao[data-id="e5"]')));
  // linha do tempo
  await page.click('[data-visao="tempo"]'); await page.waitForTimeout(700);
  confere('linha do tempo mostra sessão e feitos', /Sessão da Agenda/.test(await page.textContent('#dvArea2')) && /Filtro dos eventos/.test(await page.textContent('#dvArea2')));
  await foto(page, '6_tempo');
  await page.click('#dvSessao'); await page.waitForTimeout(400);
  await page.fill('#dvSTit', 'Sessão de teste'); await page.fill('#dvSRes', 'Fiz a aba.'); await page.click('#dvSSalvar'); await page.waitForTimeout(700);
  confere('sessão registrada aparece', /Sessão de teste/.test(await page.textContent('#dvArea2')));
  // áreas
  await page.click('#dvAreas'); await page.waitForTimeout(400);
  await page.fill('#dvANova', 'Chat'); await page.click('#dvACriar'); await page.waitForTimeout(700);
  confere('área nova na lista', (await page.$$eval('#dvJCaixa [data-area] input', l => l.map(i => i.value))).includes('Chat'));
  await page.click('[data-ar-desce="0"]'); await page.waitForTimeout(700);
  confere('ordenar áreas', (await page.$eval('#dvJCaixa [data-area] input', i => i.value)) === 'Agenda');
  await page.click('[data-ar-tirar="a3"]'); await page.waitForTimeout(700);
  confere('tirar área vai para "Tiradas"', /Tiradas da lista/.test(await page.textContent('#dvJCaixa')));
  await foto(page, '7_areas');
  await page.click('#dvJCaixa [data-fechar]'); await page.waitForTimeout(400);
  // volta pelo F5 com os filtros
  await page.click('[data-visao="lista"]'); await page.waitForTimeout(400);
  await page.selectOption('#dvSit', 'abertas'); await page.waitForTimeout(300);
  const nAb = await linhas(page);
  await page.reload({ waitUntil: 'load' }); await page.waitForSelector('#dvCorpo:not([hidden])'); await page.waitForTimeout(800);
  confere('F5 traz o filtro de volta', (await page.inputValue('#dvSit')) === 'abertas' && await linhas(page) === nAb, [await page.inputValue('#dvSit'), nAb]);
  confere('sem erro no console', erros.length === 0, erros);
  await ctx.close();

  console.log('Claro:');
  ({ ctx, page, erros } = await contexto({ claro: true }));
  await page.waitForSelector('#dvCorpo:not([hidden])');
  await foto(page, '8_claro');
  confere('claro sem erro', erros.length === 0, erros);
  await ctx.close();

  console.log('iPhone:');
  ({ ctx, page, erros } = await contexto({ dev: devices['iPhone 13'] }));
  await page.waitForSelector('#dvCorpo:not([hidden])');
  confere('celular sem rolar para o lado', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]));
  await foto(page, '9_iphone');
  await page.click('#dvArea2 .dv-linha >> nth=0'); await page.waitForTimeout(600);
  confere('janela cabe no celular', await page.$eval('#dvJCaixa', e => e.getBoundingClientRect().right <= innerWidth + 1));
  await foto(page, '10_iphone_janela');
  confere('iPhone sem erro', erros.length === 0, erros);
  await ctx.close();

  console.log('Colaborador comum (o banco recusa):');
  ADMIN = false;
  ({ ctx, page, erros } = await contexto());
  await page.waitForTimeout(800);
  confere('mostra o erro com o motivo, sem a tela', /só do administrador geral/.test(await page.textContent('#dvCarga')) && await page.isHidden('#dvCorpo'));
  confere('esconde os botões', await page.isHidden('#dvNova'));
  await ctx.close();

  await nav.close(); srv.close();
  console.log((falhas ? 'FALHOU' : 'TUDO CERTO') + ': ' + ok + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
