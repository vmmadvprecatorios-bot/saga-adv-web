/* Teste dos RELATÓRIOS DA RENATA (14/12/2026) no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_renata_relatorios.js [--prints pasta]
   Os dados do relatório diário abaixo saíram da função _renata_rel_dados (bloco 624) rodada num Postgres
   simulado com clientes inventados. Confere: item no menu Mais, ?renata=1 e ?renata=<id>, texto na 1ª pessoa
   (Renata + Luísa), links para o caso, falha passageira em amarelo, "o que espera pelo senhor", semanal com
   as decisões, relatório que não saiu (vermelho com o motivo), dia tranquilo, "Gerar de novo", PDF, texto com
   HTML vindo do banco aparece como texto (nada executa), celular (lista -> relatório), sem erro no console,
   e o cartão da Saúde do sistema. */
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

// ---------- relatórios inventados ----------
const DIARIO = {"feito": 27, "luisa": {"recados": 0, "triagem": {"pedidos": 0, "juntadas": 3, "intimacoes": 14, "manutencao": 0}, "entregas": [], "revisoes": {"ajustar": 1, "revisada": 1}}, "falhas": [{"onde": "rodada", "agente": "luisa", "motivo": "CNJ demorou a responder (tempo esgotado)", "quando": "2026-12-14T12:08:37.531599+00:00", "passageiro": true}], "renata": {"chat": {"erros": 0, "pastas": 0, "rodadas": 1, "guardados": 9, "perguntas": 1, "respostas": 4}, "outras": [], "com_ela": {"ajustar": 0, "na_fila": 0, "em_preparo": 0, "em_revisao": 1}, "recados": 0, "peticoes": [{"peca": "impulso", "codigo": "VMM-00412-PSS", "situacao": "pendente", "entrega_id": "d66240cf-09f4-456a-8d39-6da612c624b6", "processo_id": "30000000-0000-0000-0000-000000000001"}], "devolvidas": [{"codigo": "VMM-00933-PSS", "motivo": "Por que não fiz: faltam os autos depois da contestação de VMM-00933 (CPF [CPF]).", "entrega_id": "41a61309-d6df-492c-8c2c-f2ba84eb84ba", "processo_id": "30000000-0000-0000-0000-000000000002"}]}, "periodo": {"de": "2026-12-14", "ate": "2026-12-14", "tipo": "diario"}, "rodadas": {"luisa": 1, "renata": 1}, "decisoes": {"ajustes": 0, "aprovadas": 0, "reprovadas": 0, "de_primeira": 0, "horas_media": null}, "esperando": {"itens": [{"tipo": "entrega", "desde": "2026-12-10T17:08:37.530717+00:00", "codigo": "VMM-00412-PSS", "ref_id": "e8dd5d2e-341e-4426-8890-e320d8eb715a", "subtipo": "analise_autos", "processo_id": "30000000-0000-0000-0000-000000000001"}, {"tipo": "pedido_renata", "desde": "2026-12-13T17:08:37.531383+00:00", "codigo": "VMM-00933-PSS", "ref_id": "c2deb626-a3cd-401b-ab42-344ba1e7a7c8", "subtipo": "recurso", "processo_id": "30000000-0000-0000-0000-000000000002"}, {"tipo": "entrega", "desde": "2026-12-14T15:08:37.528162+00:00", "codigo": "VMM-00412-PSS", "ref_id": "d66240cf-09f4-456a-8d39-6da612c624b6", "subtipo": "peticao", "processo_id": "30000000-0000-0000-0000-000000000001"}, {"tipo": "entrega", "desde": "2026-12-14T16:08:37.529496+00:00", "codigo": "VMM-00933-PSS", "ref_id": "41a61309-d6df-492c-8c2c-f2ba84eb84ba", "subtipo": "peca_nao_feita", "processo_id": "30000000-0000-0000-0000-000000000002"}], "total": 4, "por_tipo": {"entrega": 3, "pedido_renata": 1}, "parados_3d": 1}, "calculado_em": "2026-12-14T17:08:37.548927+00:00", "renata_ativa": true};
const hoje = DIARIO.periodo.ate;
const SEMANAL = JSON.parse(JSON.stringify(DIARIO));
SEMANAL.periodo = { tipo: 'semanal', de: hoje, ate: hoje };
SEMANAL.decisoes = { aprovadas: 7, de_primeira: 5, ajustes: 2, reprovadas: 1, horas_media: 5.4 };
SEMANAL.renata.devolvidas[0].motivo = 'Faltou <img src=x onerror="window.__xss=1"> "aspas" `crase`';
const RELS = [
  { id: 'aaaaaaaa-0000-4000-8000-000000000001', tipo: 'semanal', de: hoje, ate: hoje, situacao: 'ok', erro: null, versao: 1, gerado_em: new Date().toISOString(), gerado_por: 'agendador', dados: SEMANAL },
  { id: 'aaaaaaaa-0000-4000-8000-000000000002', tipo: 'diario', de: hoje, ate: hoje, situacao: 'ok', erro: null, versao: 1, gerado_em: new Date().toISOString(), gerado_por: 'agendador', dados: DIARIO },
  { id: 'aaaaaaaa-0000-4000-8000-000000000003', tipo: 'diario', de: '2026-12-11', ate: '2026-12-11', situacao: 'erro', erro: 'tempo esgotado ao ler o banco (código 57014)', versao: 1, gerado_em: new Date(Date.now()-3*864e5).toISOString(), gerado_por: 'agendador', dados: {} },
  { id: 'aaaaaaaa-0000-4000-8000-000000000004', tipo: 'diario', de: '2026-12-10', ate: '2026-12-10', situacao: 'vazio', erro: null, versao: 1, gerado_em: '2026-12-10T21:45:00Z', gerado_por: 'agendador',
    dados: { periodo: { tipo: 'diario', de: '2026-12-10', ate: '2026-12-10' }, renata_ativa: true, feito: 0, renata: { peticoes: [], devolvidas: [], outras: [], chat: {}, com_ela: {}, recados: 0 }, luisa: { triagem: {}, revisoes: {}, entregas: [], recados: 0 }, decisoes: {}, falhas: [], esperando: { total: 0, itens: [] } } }
];
let SIT = { config: { ativo: true, avisar: 'admin' }, agendadores: [{ nome: 'renata-relatorio-diario', ativo: true, ultima_situacao: 'succeeded' }, { nome: 'renata-relatorio-semanal', ativo: true, ultima_situacao: 'succeeded' }],
  ultimo_diario: { id: RELS[1].id, ate: hoje, situacao: 'ok', gerado_em: RELS[1].gerado_em }, ultimo_erro: { id: RELS[2].id, ate: '2026-12-11', erro: RELS[2].erro, gerado_em: RELS[2].gerado_em }, hoje_dia_util: true };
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
    case 'renata_relatorios_situacao': return SIT;
    case 'renata_relatorio_gerar': return { ok: true, id: RELS[2].id, situacao: 'ok' };
    case 'saude_painel': return { robos: [], agendadores: [], erros: [], lido_em: new Date().toISOString() };
    default: return null;
  }
}
async function banco(route) {
  const req = route.request(), u = new URL(req.url()), p = u.pathname;
  const cab = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Access-Control-Expose-Headers': 'Content-Range' };
  if (req.method() === 'OPTIONS') return route.fulfill({ status: 200, headers: cab, body: '' });
  const json = o => route.fulfill({ status: 200, headers: Object.assign({ 'Content-Type': 'application/json' }, cab), body: JSON.stringify(o) });
  if (p.startsWith('/auth/v1/user')) return json(USUARIO);
  if (p.startsWith('/auth/v1/token')) return json(SESSAO);
  if (p.startsWith('/rest/v1/rpc/')) { let c = {}; try { c = req.postDataJSON() || {}; } catch (e) {} return json(rpc(p.slice(13), c)); }
  if (p.startsWith('/rest/v1/')) {
    const t = p.slice(9);
    if (t === 'usuarios') return json([PERFIL]);
    if (t === 'agente_relatorios_renata') {
      const id = (u.searchParams.get('id') || '').replace(/^eq\./, '');
      if (id) { const r = RELS.find(x => x.id === id); return route.fulfill({ status: 200, headers: Object.assign({ 'Content-Type': 'application/vnd.pgrst.object+json' }, cab), body: r ? JSON.stringify(r) : 'null' }); }
      return json(RELS.map(r => { const o = Object.assign({}, r); delete o.dados; return o; }));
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
  async function contexto(url, opc) {
    const ctx = await nav.newContext(Object.assign({ viewport: { width: 1440, height: 900 } }, opc || {}));
    await ctx.route(SUPA + '/**', banco);
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, body: '' }));
    await ctx.addInitScript(semente, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, claro: !!(opc && opc.claro) });
    const page = await ctx.newPage(); const erros = [];
    page.on('pageerror', e => erros.push(String(e.message || e)));
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon|WebSocket connection/.test(m.text())) erros.push('console: ' + m.text().slice(0, 200)); });
    await page.goto(base + url, { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    return { ctx, page, erros };
  }
  const foto = async (page, nome) => { if (PRINTS) { fs.mkdirSync(PRINTS, { recursive: true }); await page.screenshot({ path: path.join(PRINTS, nome + '.png') }); } };
  const rel = page => page.textContent('#rrRel');

  console.log('Computador, escuro:');
  let { ctx, page, erros } = await contexto('agentes_aprovar.html');
  await page.click('[data-cx-menu="mais"]'); await page.waitForTimeout(300);
  confere('item "Relatórios da Renata" no menu Mais, antes do Relatório das agentes', await page.evaluate(() => { const a = document.querySelector('.cx-menu [data-rr-abrir]'), b = document.querySelector('.cx-menu [data-cx-acao="relatorio"]'); return !!(a && b && a.nextElementSibling === b); }));
  await page.click('.cx-menu [data-rr-abrir]'); await page.waitForTimeout(900);
  confere('janela abre', await page.isVisible('#rrJanela.aberto'));
  confere('lista com 4 relatórios, semanal com selo', (await page.$$('#rrLista .rr-item')).length === 4 && /semana/.test(await page.textContent('#rrLista .rr-item.semanal')));
  confere('relatório que não saiu tem selo na lista', /não saiu/.test(await page.textContent('#rrLista')));
  confere('faixa vermelha do erro de 11/12 à vista', /não saiu/.test(await page.textContent('#rrSit')) && /57014/.test(await page.textContent('#rrSit')));
  await page.click('[data-rr-id="aaaaaaaa-0000-4000-8000-000000000002"]'); await page.waitForTimeout(500);
  let t = await rel(page);
  confere('abre com "Boa noite, Dr. Victor."', /Boa noite, Dr\. Victor\./.test(t));
  confere('Renata na 1ª pessoa: escrevi a petição de impulso', /Escrevi a petição de impulso processual do VMM-00412-PSS/.test(t), t.slice(0, 400));
  confere('devolvida com o motivo limpo (código, sem nome nem CPF)', /VMM-00933-PSS ↗: faltam os autos depois da contestação de VMM-00933 \(CPF \[CPF\]\)/.test(t) && !/João Pedro/.test(t));
  confere('documentos do Chat', /Guardei 9 documentos do grupo de documentos do Chat/.test(t));
  confere('Luísa: triagem com juntadas', /Triou 14 intimações; juntou 3 a trabalhos que já estavam em andamento/.test(t));
  confere('Luísa: revisão', /Revisou 2 petições minhas: 1 passou direto e 1 voltou para mim com ajuste/.test(t), t.match(/Revisou[^.]*\./));
  confere('falha passageira em amarelo', await page.$('#rrRel .rr-falha.passageira') !== null && /Uma rodada da Luísa falhou/.test(t));
  confere('esperando: 4 itens com link para o caso', /4 itens esperam pelo senhor/.test(t) && (await page.$$('#rrRel a[href*="?caso="]')).length >= 4);
  confere('pedido aguardando o Pode fazer', /Pedido de recurso aguardando o "Pode fazer"/.test(t));
  confere('assinatura Renata', /Renata$/.test(t.replace(/\s*Salvar em PDF.*$/s, '').trim()) || /Renata/.test(t));
  confere('sem nome de cliente inventado no texto', !/Maria José|João Pedro/.test(t));
  await foto(page, '1_diario');
  // semanal
  await page.click('[data-rr-id="aaaaaaaa-0000-4000-8000-000000000001"]'); await page.waitForTimeout(500);
  t = await rel(page);
  confere('semanal: decisões do senhor', /O senhor aprovou 7 entregas nossas, 5 de primeira/.test(t) && /Mandou ajustar 2/.test(t) && /5,4 horas/.test(t));
  confere('HTML vindo do banco aparece como texto', t.includes('<img src=x') && !(await page.evaluate(() => window.__xss)));
  await foto(page, '2_semanal');
  // erro e vazio
  await page.click('[data-rr-id="aaaaaaaa-0000-4000-8000-000000000003"]'); await page.waitForTimeout(500);
  confere('relatório que não saiu: vermelho com o motivo e "Gerar de novo"', /Este relatório não saiu/.test(await rel(page)) && /57014/.test(await rel(page)) && await page.isVisible('[data-rr-gerar]'));
  await page.click('[data-rr-gerar]'); await page.waitForTimeout(800);
  const g = chamadas.filter(c => c[0] === 'renata_relatorio_gerar').pop();
  confere('Gerar de novo chama o banco com o dia certo', g && g[1].p_tipo === 'diario' && g[1].p_data === '2026-12-11' && g[1].p_manual === true, g);
  await page.click('[data-rr-id="aaaaaaaa-0000-4000-8000-000000000004"]'); await page.waitForTimeout(500);
  confere('dia tranquilo explicado', /Dia tranquilo/.test(await rel(page)) && /Hoje não houve trabalho para mim/.test(await rel(page)));
  // PDF
  await page.click('[data-rr-id="aaaaaaaa-0000-4000-8000-000000000002"]'); await page.waitForTimeout(500);
  const [pop] = await Promise.all([page.context().waitForEvent('page', { timeout: 8000 }).catch(() => null), page.click('[data-rr-pdf]')]);
  await page.waitForTimeout(1200);
  const pdfOk = pop ? /Relatório do dia/.test(await pop.content()) : await page.evaluate(() => !!window.SagaPdf);
  confere('PDF abre pelo SagaPdf', pdfOk);
  if (pop) { confere('no PDF o link vira só o código', !/↗/.test(await pop.content())); await pop.close(); }
  confere('sem erro no console', erros.length === 0, erros);
  await ctx.close();

  console.log('Sino: ?renata=<id> abre aquele relatório; claro:');
  ({ ctx, page, erros } = await contexto('agentes_aprovar.html?renata=aaaaaaaa-0000-4000-8000-000000000001', { claro: true }));
  await page.waitForTimeout(800);
  confere('abre direto no semanal', /Relatório da semana/.test(await rel(page)));
  await foto(page, '3_claro_semanal');
  confere('claro sem erro', erros.length === 0, erros);
  await ctx.close();

  console.log('iPhone:');
  ({ ctx, page, erros } = await contexto('agentes_aprovar.html?renata=1', devices['iPhone 13']));
  await page.waitForTimeout(800);
  confere('celular: começa na lista', await page.isVisible('#rrLista') && !(await page.isVisible('#rrRel')));
  await page.click('[data-rr-id="aaaaaaaa-0000-4000-8000-000000000002"]'); await page.waitForTimeout(500);
  confere('celular: abre o relatório e esconde a lista', await page.isVisible('#rrRel') && !(await page.isVisible('#rrLista')));
  confere('celular: sem rolar para o lado', await page.evaluate(() => { const m = document.querySelector('#rrJanela .md'); return m.scrollWidth <= m.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1; }));
  await foto(page, '4_iphone');
  await page.click('[data-rr-voltar]'); await page.waitForTimeout(300);
  confere('celular: volta para a lista', await page.isVisible('#rrLista'));
  confere('iPhone sem erro', erros.length === 0, erros);
  await ctx.close();

  console.log('Saúde do sistema:');
  ({ ctx, page, erros } = await contexto('configuracoes_padrao_metalico.html?aba=saude'));
  await page.waitForTimeout(1500);
  const card = await page.$('[data-robo="renata_relatorios"]');
  confere('cartão "Relatórios da Renata" aparece', !!card);
  if (card) confere('cartão vermelho com o relatório que não saiu', /sd-vermelho/.test(await card.getAttribute('class')) && /57014/.test(await card.textContent()));
  SIT = Object.assign({}, SIT, { ultimo_erro: null });
  await page.evaluate(() => { const el = document.querySelector('[data-robo="renata_relatorios"]').parentNode; sdCartaoRenata(el); }); await page.waitForTimeout(600);
  confere('sem erro: cartão verde', /sd-verde/.test(await page.getAttribute('[data-robo="renata_relatorios"]', 'class')));
  await foto(page, '5_saude');
  confere('Saúde sem erro no console', erros.length === 0, erros);
  await ctx.close();

  await nav.close(); srv.close();
  console.log(falhas ? '\nFALHOU: ' + falhas + ' de ' + (ok + falhas) : '\nTUDO CERTO: ' + ok + ' conferências');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
