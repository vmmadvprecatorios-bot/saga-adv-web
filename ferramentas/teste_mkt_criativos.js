/* Teste "uma campanha, um cartão só" do Marketing (bloco 719) no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_mkt_criativos.js [--prints pasta]
   Confere: um cartão por campanha (e "Sem campanha"), abas dos criativos, páginas na ordem com setas e teclado,
   comentário fica só na página dele, pedido de ajuste e nova versão só da página, aprovar o criativo inteiro,
   excluir com motivo e confirmação (e restaurar), envio com "Criativo (aba)" na ordem, nome com HTML como texto,
   celular sem rolar para o lado, claro, sem erro no console. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const RAIZ = path.resolve(__dirname, '..');
const SUPA = 'https://fmoskdxgjulagedzjxxk.supabase.co';
const ARGS = process.argv.slice(2);
const PRINTS = ARGS.includes('--prints') ? ARGS[ARGS.indexOf('--prints') + 1] : null;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.txt': 'text/plain', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };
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
const agora = Date.now(), iso = t => new Date(t).toISOString();
const CAMP = 'c0000000-0000-4000-8000-000000000001', CAMP2 = 'c0000000-0000-4000-8000-000000000002', CARR = 'a0000000-0000-4000-8000-000000000001';
const CAMPANHAS = [{ id: CAMP, nome: '28,86% - Janeiro_2027 (teste)', status: 'em_andamento', tema_id: 't1', criado_em: iso(agora - 9e6) },
  { id: CAMP2, nome: 'Campanha <img src=x onerror="window.__xss=1"> "aspas"', status: 'planejada', tema_id: null, criado_em: iso(agora - 8e6) }];
const TEMAS = [{ id: 't1', nome: 'Servidores federais (teste)', cor: '#4b8af5', ordem: 1, ativo: true, tese_id: 's1' }];
const TESES = [{ id: 's1', nome: '28,86% (teste)', ativo: true }];
const pid = n => 'm0000000-0000-4000-8000-0000000000' + String(n).padStart(2, '0');
let MATS = [];
for (let i = 1; i <= 5; i++) MATS.push({ id: pid(i), nome_arquivo: 'Carrossel teste - Feed · ' + i + ' de 5', campanha_id: CAMP, tema_id: 't1', usuario_id: 'p1', status_fluxo: 'em_revisao', versao: 1,
  caminho_storage: 'p1/feed' + i + '.svg', tipo_arquivo: 'image/svg+xml', tipo_material: 'arte', carrossel_id: CARR, carrossel_ordem: i, aba: 'Feed', legenda: 'Legenda inventada do carrossel.', excluido_logico: false,
  criado_em: iso(agora - 5e6 - i), atualizado_em: iso(agora - 5e6) });
MATS.push({ id: pid(6), nome_arquivo: 'Capa dos Stories', campanha_id: CAMP, tema_id: 't1', usuario_id: 'p1', status_fluxo: 'em_revisao', versao: 1, caminho_storage: 'p1/stories.svg', tipo_arquivo: 'image/svg+xml',
  tipo_material: 'capa', carrossel_id: null, carrossel_ordem: null, aba: 'Stories', legenda: null, excluido_logico: false, criado_em: iso(agora - 4e6), atualizado_em: iso(agora - 4e6) });
MATS.push({ id: pid(7), nome_arquivo: 'Arte única', campanha_id: CAMP2, tema_id: null, usuario_id: 'p1', status_fluxo: 'aprovado', versao: 1, caminho_storage: 'p1/unica.svg', tipo_arquivo: 'image/svg+xml',
  tipo_material: 'arte', aba: null, excluido_logico: false, criado_em: iso(agora - 3e6), atualizado_em: iso(agora - 3e6) });
MATS.push({ id: pid(8), nome_arquivo: 'Arte solta', campanha_id: null, tema_id: null, usuario_id: 'p1', status_fluxo: 'ajuste', versao: 1, caminho_storage: 'p1/solta.svg', tipo_arquivo: 'image/svg+xml',
  tipo_material: 'arte', aba: null, excluido_logico: false, criado_em: iso(agora - 2e6), atualizado_em: iso(agora - 2e6) });
const CARR2 = 'a0000000-0000-4000-8000-000000000002';
for (let i = 1; i <= 2; i++) MATS.push({ id: pid(9 + i), nome_arquivo: 'Antigo · ' + i + ' de 2', campanha_id: CAMP, tema_id: 't1', usuario_id: 'p1', status_fluxo: 'reprovado', versao: 1,
  caminho_storage: 'p1/antigo' + i + '.svg', tipo_arquivo: 'image/svg+xml', tipo_material: 'arte', carrossel_id: CARR2, carrossel_ordem: i, aba: 'Antigo', legenda: null, excluido_logico: false,
  criado_em: iso(agora - 9e6 - i), atualizado_em: iso(agora - 9e6) });
MATS.push({ id: pid(9), nome_arquivo: 'Arte arquivada', campanha_id: CAMP2, tema_id: null, usuario_id: 'p1', status_fluxo: 'publicado', versao: 1, caminho_storage: 'p1/arquivada.svg', tipo_arquivo: 'image/svg+xml',
  tipo_material: 'arte', aba: null, excluido_logico: false, arquivado_em: iso(agora - 864e5), arquivado_auto: true, criado_em: iso(agora - 9e7), atualizado_em: iso(agora - 9e7) });
let COMS = [];
const chamadas = [], inserts = [];
let seq = 100;
function decidir(id, acao, txt) { const m = MATS.find(x => x.id === id); m.status_fluxo = acao; m.atualizado_em = iso(Date.now()); COMS.push({ id: 'k' + (seq++), material_id: id, usuario_id: 'p1', acao, texto: txt || null, versao: m.versao, criado_em: iso(Date.now()) }); }
function rpc(nome, c) {
  chamadas.push([nome, c]);
  switch (nome) {
    case 'saga_inicio': return { perfil: PERFIL, permissoes: PERMS, equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'minhas_permissoes': return PERMS;
    case 'acesso_verificar': return { ok: true };
    case 'verificar_permissao': return true;
    case 'material_comentar': COMS.push({ id: 'k' + (seq++), material_id: c.p_material, usuario_id: 'p1', acao: 'comentario', texto: c.p_texto, versao: 1, pos_x: c.p_x || null, pos_y: c.p_y || null, criado_em: iso(Date.now()) }); return 'k';
    case 'material_decidir': decidir(c.p_material, c.p_acao, c.p_texto); return null;
    case 'material_decidir_varios': { let f = 0; c.p_ids.forEach(id => { const m = MATS.find(x => x.id === id); if (m && m.status_fluxo !== c.p_acao) { decidir(id, c.p_acao, c.p_texto); f++; } }); return { ok: true, feitos: f, pulados: [] }; }
    case 'material_nova_versao': { const m = MATS.find(x => x.id === c.p_material); COMS.push({ id: 'k' + (seq++), material_id: m.id, usuario_id: 'p1', acao: 'nova_versao', texto: c.p_texto, versao: m.versao + 1, caminho_anterior: m.caminho_storage, criado_em: iso(Date.now()) });
      m.versao++; m.caminho_storage = c.p_caminho; m.status_fluxo = 'em_revisao'; return m.versao; }
    case 'material_excluir': { let n = 0; c.p_ids.forEach(id => { const m = MATS.find(x => x.id === id); if (m && !m.excluido_logico) { m.excluido_logico = true; m.excluido_em = iso(Date.now()); m.excluido_por_id = 'p1'; m.excluido_motivo = c.p_motivo; n++; } }); return n; }
    case 'material_restaurar': { let n = 0; c.p_ids.forEach(id => { const m = MATS.find(x => x.id === id); if (m && m.excluido_logico) { m.excluido_logico = false; n++; } }); return n; }
    case 'material_aba_salvar': c.p_ids.forEach(id => { MATS.find(x => x.id === id).aba = c.p_aba; }); return c.p_ids.length;
    case 'material_arquivar': { let n = 0; c.p_ids.forEach(id => { const m = MATS.find(x => x.id === id); if (m && !m.arquivado_em && /reprovado|publicado/.test(m.status_fluxo)) { m.arquivado_em = iso(Date.now()); m.arquivado_auto = false; n++; } }); return { ok: true, arquivadas: n, puladas: [] }; }
    case 'material_desarquivar': { let n = 0; c.p_ids.forEach(id => { const m = MATS.find(x => x.id === id); if (m && m.arquivado_em) { m.arquivado_em = null; n++; } }); return { ok: true, desarquivadas: n }; }
    case 'mkt_arquivo_config': return { ativo: true, dias: 30 };
    case 'mkt_arquivo_config_salvar': return { ativo: c.p_ativo, dias: c.p_dias };
    case 'marketing_espaco': return null;
    default: return null;
  }
}
function svg(nome) { const n = (nome.match(/(\d+)(?:-v2)?\.svg/) || nome.match(/(\d+)$/) || [])[1] || ''; const cor = /stories/.test(nome) ? '#7a4fb0' : /solta/.test(nome) ? '#b07a2f' : /unica/.test(nome) ? '#2f8a6a' : /v2/.test(nome) ? '#c0392b' : '#2f5fa8';
  return '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500"><rect width="400" height="500" fill="' + cor + '"/><text x="40" y="270" font-size="44" font-family="sans-serif" fill="#fff">' + (/stories/.test(nome) ? 'Stories' : 'Página ' + n) + '</text></svg>'; }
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
    if (t === 'materiais_marketing' && req.method() === 'POST') { const corpo = req.postDataJSON(); const l = Array.isArray(corpo) ? corpo : [corpo];
      l.forEach(x => { inserts.push(x); MATS.push(Object.assign({ id: pid(50 + inserts.length), versao: 1, excluido_logico: false, criado_em: iso(Date.now()), atualizado_em: iso(Date.now()) }, x)); }); return route.fulfill({ status: 201, headers: cab, body: '' }); }
    const tab = { usuarios: [PERFIL], teses: TESES, campanhas: CAMPANHAS, marketing_temas: TEMAS, materiais_marketing: MATS, materiais_marketing_comentarios: COMS };
    return json(tab[t] || []);
  }
  if (p.startsWith('/storage/v1/object/sign/') && req.method() === 'POST') {
    let c = {}; try { c = req.postDataJSON() || {}; } catch (e) {}
    if (c.paths) return json(c.paths.map(x => ({ path: x, signedURL: '/object/sign/marketing-materiais/' + x + '?token=t', error: null })));
    return json({ signedURL: '/object/sign/marketing-materiais/' + p.split('/').pop() + '?token=t' });
  }
  if (p.startsWith('/storage/v1/object/sign/')) return route.fulfill({ status: 200, headers: Object.assign({ 'Content-Type': 'image/svg+xml' }, cab), body: svg(p) });
  if (p.startsWith('/storage/v1/object/')) return json({ Key: 'x', Id: 'x' });
  return json({});
}
function semente({ chave, sessao, uid, claro }) {
  if (sessionStorage.getItem('__s')) return; sessionStorage.setItem('__s', '1');
  localStorage.setItem(chave, JSON.stringify(sessao));
  localStorage.setItem('saga-sessao-conferida', JSON.stringify({ u: uid, ate: Date.now() + 12 * 3600000, em: Date.now(), semCorte: true }));
  localStorage.setItem('saga-ultima-atividade', String(Date.now()));
  localStorage.setItem('saga-tema', claro ? 'light' : 'dark');
  localStorage.setItem('saga-mkt-aba', 'artes');
}

let falhas = 0, ok = 0;
function confere(nome, cond, extra) { if (cond) { ok++; console.log('  ok  ', nome); } else { falhas++; console.log('  FALHOU', nome, extra !== undefined ? JSON.stringify(extra).slice(0, 300) : ''); } }

(async () => {
  const srv = await servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/';
  const nav = await chromium.launch();
  async function contexto(opc) {
    const ctx = await nav.newContext(Object.assign({ viewport: { width: 1500, height: 920 } }, opc || {}));
    await ctx.route(SUPA + '/**', banco);
    await ctx.addInitScript(semente, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, claro: !!(opc && opc.claro) });
    const page = await ctx.newPage(); const erros = [];
    page.on('pageerror', e => erros.push(String(e.message || e)));
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon|WebSocket connection|403|404/.test(m.text())) erros.push('console: ' + m.text().slice(0, 200)); });
    await page.goto(base + 'marketing_campanhas_padrao_metalico.html?aba=artes', { waitUntil: 'load' });
    await page.waitForSelector('.mkc-card', { timeout: 15000 });
    await page.waitForTimeout(600);
    return { ctx, page, erros };
  }
  const escrever = async (page, t) => { const ed = await page.$('#mvTexto + .saga-editor, #mvTexto ~ * .saga-editor-area'); if (ed) { await page.click('#mvTexto ~ * .saga-editor-area'); await page.keyboard.press('Control+A'); await page.keyboard.press('Delete'); await page.keyboard.type(t); } else await page.fill('#mvTexto', t); };
  const foto = async (page, nome) => { if (PRINTS) { fs.mkdirSync(PRINTS, { recursive: true }); await page.screenshot({ path: path.join(PRINTS, nome + '.png') }); } };
  const semRolarLado = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  const ativa = page => page.evaluate(() => state.matAberto);
  const recarregaJanela = async page => { await page.waitForTimeout(700); };

  console.log('Computador, escuro:');
  let { ctx, page, erros } = await contexto({ deviceScaleFactor: PRINTS ? 2 : 1 });
  confere('visão "Por campanha" escolhida', await page.$eval('#segVisao [data-visao="campanhas"]', b => b.classList.contains('active')));
  const cards = await page.$$eval('.mkc-card', l => l.map(c => c.dataset.mkCamp));
  confere('um cartão por campanha + "Sem campanha" (3 cartões para 8 artes)', cards.length === 3 && cards[2] === 'sem', cards);
  const txt1 = await page.textContent('.mkc-card[data-mk-camp="' + CAMP + '"]');
  confere('cartão da campanha: 6 artes, 2 criativos, 6 esperando análise', /6\s*artes/.test(txt1) && /2\s*criativos/.test(txt1) && /6 esperando análise/.test(txt1), txt1);
  confere('abas no cartão (Feed · 5, Stories · 1)', /Feed · 5/.test(txt1) && /Stories · 1/.test(txt1));
  confere('nome com HTML aparece como texto', (await page.textContent('#gradeArtes')).includes('<img src=x'));
  confere('capa com imagens', (await page.$$('.mkc-card[data-mk-camp="' + CAMP + '"] .mkc-capa img')).length >= 3);
  confere('não rola para o lado', await semRolarLado(page));
  await foto(page, '1_cartoes');

  await page.click('.mkc-card[data-mk-camp="' + CAMP + '"]');
  await page.waitForSelector('#modalVerMaterial.open'); await recarregaJanela(page);
  confere('título da janela = campanha', (await page.textContent('#mvTitulo')).startsWith('28,86%'));
  const abas = await page.$$eval('#mkxAbas [data-mkx-cri]', l => l.map(b => b.textContent));
  confere('abas Feed e Stories', abas.length === 2 && /Feed/.test(abas[0]) && /Stories/.test(abas[1]), abas);
  const pags = await page.$$eval('#mkxPags [data-mkx-pag]', l => l.map(b => b.dataset.mkxPag));
  confere('5 páginas na ordem 1..5', JSON.stringify(pags) === JSON.stringify([1, 2, 3, 4, 5].map(pid)), pags);
  confere('abre na página 1', (await ativa(page)) === pid(1));
  await foto(page, '2_janela');
  await page.click('#mkxProx'); await recarregaJanela(page);
  confere('seta → página 2', (await ativa(page)) === pid(2));
  await page.focus('#mkxProx'); await page.keyboard.press('ArrowRight'); await recarregaJanela(page);
  confere('teclado → página 3', (await ativa(page)) === pid(3));
  confere('legenda à vista', /Legenda inventada/.test(await page.textContent('#mvLegendaBox')));

  // comentário na página 3
  await escrever(page, 'Comentário só da página 3'); await page.click('#mvComentar'); await recarregaJanela(page);
  const cm = chamadas.filter(c => c[0] === 'material_comentar').pop();
  confere('comentário gravado na página 3', cm && cm[1].p_material === pid(3), cm && cm[1]);
  const coms = await page.$$eval('#mkxPags [data-mkx-pag]', l => l.map(b => !!b.querySelector('.com')));
  confere('só a miniatura 3 mostra comentário', JSON.stringify(coms) === JSON.stringify([false, false, true, false, false]), coms);
  confere('histórico da página 3 com o comentário', /Comentário só da página 3/.test(await page.textContent('#mvHist')));
  await page.click('#mkxPags [data-mkx-pag="' + pid(1) + '"]'); await recarregaJanela(page);
  confere('página 1 sem o comentário da 3', !/Comentário só da página 3/.test(await page.textContent('#mvHist')));

  // ajuste na página 2 e nova versão só dela
  await page.click('#mkxPags [data-mkx-pag="' + pid(2) + '"]'); await recarregaJanela(page);
  await escrever(page, 'Trocar a cor do título'); await page.click('#mvDecisao [data-decidir="ajuste"]'); await recarregaJanela(page);
  const aj = await page.$$eval('#mkxPags [data-mkx-pag]', l => l.map(b => !!b.querySelector('.aj')));
  confere('miniatura 2 mostra ajuste pedido', JSON.stringify(aj) === JSON.stringify([false, true, false, false, false]), aj);
  await page.setInputFiles('#mvArquivoVersao', { name: 'feed2-v2.svg', mimeType: 'image/svg+xml', buffer: Buffer.from(svg('v2')) });
  await page.waitForTimeout(1200);
  const nv = chamadas.filter(c => c[0] === 'material_nova_versao').pop();
  confere('nova versão só da página 2', nv && nv[1].p_material === pid(2) && chamadas.filter(c => c[0] === 'material_nova_versao').length === 1, nv && nv[1]);
  confere('histórico guarda a versão anterior e o pedido de ajuste', /ver versão 1/.test(await page.textContent('#mvHist')) && /Trocar a cor do título/.test(await page.textContent('#mvHist')));
  confere('outras páginas continuam na versão 1', MATS.filter(m => m.carrossel_id === CARR && m.id !== pid(2)).every(m => m.versao === 1));
  await foto(page, '3_versao');

  // aprovar o criativo inteiro
  await page.click('#mkxCri [data-mkx-dec="aprovado"]'); await page.waitForSelector('#sagaConfirma', { timeout: 5000 });
  await page.click('#sagaConfirma [data-r="1"]'); await recarregaJanela(page);
  const dv = chamadas.filter(c => c[0] === 'material_decidir_varios').pop();
  confere('aprovar o criativo manda as 5 páginas de uma vez', dv && dv[1].p_ids.length === 5 && dv[1].p_acao === 'aprovado', dv && dv[1]);
  confere('as 5 páginas aprovadas', MATS.filter(m => m.carrossel_id === CARR).every(m => m.status_fluxo === 'aprovado'));

  // Stories: excluir o criativo (com motivo e confirmação) e restaurar
  await page.click('#mkxAbas [data-mkx-cri="1"]'); await recarregaJanela(page);
  confere('aba Stories aberta', (await ativa(page)) === pid(6));
  await page.click('#mkxCri [data-mkx="excluir-criativo"]'); await page.waitForSelector('#sagaPergCampo');
  await page.fill('#sagaPergCampo', 'criativo de teste'); await page.click('#sagaPergunta [data-r="1"]');
  await page.waitForSelector('#sagaConfirma'); await page.click('#sagaConfirma [data-r="1"]'); await recarregaJanela(page);
  const ex = chamadas.filter(c => c[0] === 'material_excluir').pop();
  confere('excluir pede o motivo e manda só o criativo', ex && ex[1].p_motivo === 'criativo de teste' && JSON.stringify(ex[1].p_ids) === JSON.stringify([pid(6)]), ex && ex[1]);
  confere('aba Stories sumiu da janela', !(/Stories/.test(await page.textContent('#mkxAbas'))) || (await page.$$('#mkxAbas [data-mkx-cri]')).length < 2);
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  confere('chip "Excluídas" para o administrador', !!(await page.$('#mkPastas [data-pasta="excluidas"]')));
  await page.click('#mkPastas [data-pasta="excluidas"]'); await page.waitForTimeout(600);
  confere('lista das excluídas com o motivo', /criativo de teste/.test(await page.textContent('#gradeArtes')));
  await foto(page, '4_excluidas');
  await page.click('[data-mk-restaurar="' + pid(6) + '"]'); await page.waitForTimeout(800);
  confere('restaurar devolve a arte', chamadas.some(c => c[0] === 'material_restaurar') && !MATS.find(m => m.id === pid(6)).excluido_logico);

  // ===== Em andamento · Rejeitados · Arquivados (bloco 720) =====
  const estado = k => page.click('#mkEstados [data-mk-estado="' + k + '"]').then(() => page.waitForTimeout(700));
  const numEst = k => page.$eval('#mkEstados [data-mk-estado="' + k + '"] .n', e => +e.textContent);
  confere('três abas com a quantidade (criativos)', (await page.$$('#mkEstados [data-mk-estado]')).length === 3 && await numEst('rejeitados') === 1 && await numEst('arquivados') === 1, [await numEst('andamento'), await numEst('rejeitados'), await numEst('arquivados')]);
  confere('Em andamento abre primeiro e não mostra o rejeitado', await page.$eval('#mkEstados .active', e => /Em andamento/.test(e.textContent)) && !/Antigo/.test(await page.textContent('#gradeArtes')));
  await estado('rejeitados');
  confere('Rejeitados: o cartão da campanha com o criativo rejeitado', /Antigo/.test(await page.textContent('#gradeArtes')) && /Rejeitado/.test(await page.textContent('#gradeArtes .mkc-selo')));
  await page.click('.mkc-card[data-mk-camp="' + CAMP + '"]'); await page.waitForSelector('#modalVerMaterial.open'); await recarregaJanela(page);
  confere('dentro do cartão rejeitado só o criativo rejeitado', (await page.$$eval('#mkxAbas [data-mkx-cri]', l => l.map(b => b.textContent))).join() === '' || !/Feed/.test(await page.textContent('#mkxAbas')));
  confere('botão "Arquivar o criativo" no rejeitado', !!(await page.$('#mkxCri [data-mkx="arquivar"]')));
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  await foto(page, '9_rejeitados');
  await page.click('.mkc-card[data-mk-camp="' + CAMP + '"] [data-mk-arqcamp]'); await page.waitForSelector('#sagaConfirma'); await page.click('#sagaConfirma [data-r="1"]'); await page.waitForTimeout(900);
  const arq = chamadas.filter(c => c[0] === 'material_arquivar').pop();
  confere('arquivar a campanha manda só o criativo rejeitado', arq && JSON.stringify(arq[1].p_ids.slice().sort()) === JSON.stringify([pid(10), pid(11)]), arq && arq[1]);
  confere('Rejeitados ficou vazio e Arquivados com 2', await numEst('rejeitados') === 0 && await numEst('arquivados') === 2);
  await estado('arquivados');
  const txA = await page.textContent('#gradeArtes');
  confere('Arquivados por tese e mês (tese da campanha; "Sem tese" com escolher o tema)', /28,86% \(teste\)/.test(txA) && /Arquivados em \w+ de \d{4}/.test(txA) && /Sem tese/.test(txA) && !!(await page.$('[data-mk-tema="' + CAMP2 + '"]')), txA.slice(0, 200));
  confere('automático marcado no cartão', /\(automático\)/.test(txA));
  await foto(page, '10_arquivados_tese');
  await page.click('#mkEstados [data-mk-agrupar="dia"]'); await page.waitForTimeout(600);
  const hoje = new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Maceio' });
  confere('Arquivados por dia (hoje)', (await page.textContent('#gradeArtes')).includes('Arquivados em ' + hoje));
  await page.click('#mkEstados [data-mk-agrupar="mes"]'); await page.waitForTimeout(600);
  confere('Arquivados por mês', /Arquivados em \w+ de \d{4}/.test(await page.textContent('#gradeArtes')) && !/Sem tese/.test(await page.textContent('#gradeArtes')));
  await page.click('#mkEstados [data-mk-agrupar="tese"]'); await page.waitForTimeout(400);
  confere('config do automático para o administrador', /rejeitados parados há mais de 30 dias/.test(await page.textContent('#mkEstados')));
  await page.click('[data-mk-desarq="' + pid(10) + ',' + pid(11) + '"]'); await page.waitForTimeout(900);
  confere('desarquivar volta para a situação de antes (Rejeitados) com tudo', MATS.filter(m => m.carrossel_id === CARR2).every(m => !m.arquivado_em && m.status_fluxo === 'reprovado') && await numEst('rejeitados') === 1);
  await estado('andamento');
  // rejeitar uma página só: o criativo continua em andamento
  await page.click('.mkc-card[data-mk-camp="' + CAMP + '"]'); await page.waitForSelector('#modalVerMaterial.open'); await recarregaJanela(page);
  await page.click('#mkxAbas [data-mkx-cri="0"]'); await recarregaJanela(page);
  await page.click('#mkxPags [data-mkx-pag="' + pid(4) + '"]'); await recarregaJanela(page);
  await escrever(page, 'Página 4 fora do padrão'); await page.click('#mvDecisao [data-decidir="reprovado"]'); await page.waitForSelector('#sagaConfirma'); await page.click('#sagaConfirma [data-r="1"]'); await recarregaJanela(page);
  confere('página rejeitada fica no criativo, em andamento', MATS.find(m => m.id === pid(4)).status_fluxo === 'reprovado' && /Feed/.test(await page.textContent('#mkxAbas')) && await page.evaluate(() => SagaMktCriativos.contexto(state.matAberto).estado) === 'andamento');
  // rejeitar o criativo inteiro: vai para Rejeitados
  await escrever(page, 'Criativo inteiro fora'); await page.click('#mkxCri [data-mkx-dec="reprovado"]'); await page.waitForSelector('#sagaConfirma'); await page.click('#sagaConfirma [data-r="1"]'); await recarregaJanela(page);
  await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  confere('criativo inteiro rejeitado sai de "Em andamento"', !(await page.$$eval('.mkc-card[data-mk-camp="' + CAMP + '"] .mkc-aba', l => l.map(e => e.textContent))).some(t => /Feed/.test(t)) && await numEst('rejeitados') === 2);
  await estado('rejeitados');
  confere('e aparece em "Rejeitados"', /Feed/.test(await page.textContent('#gradeArtes')));
  // escolher várias e arquivar de uma vez
  await page.click('#mkEstados [data-mk-escolher-entrar]'); await page.waitForTimeout(300);
  await page.click('.mkc-card[data-mk-camp="' + CAMP + '"]'); await page.waitForTimeout(200);
  await page.click('#mkEstados [data-mk-arqesc]'); await page.waitForSelector('#sagaConfirma'); await page.click('#sagaConfirma [data-r="1"]'); await page.waitForTimeout(900);
  const arq2 = chamadas.filter(c => c[0] === 'material_arquivar').pop();
  confere('escolher várias e arquivar de uma vez', arq2 && arq2[1].p_ids.length === 7 && await numEst('arquivados') === 3, arq2 && arq2[1].p_ids.length);
  // volta os dados para os passos seguintes
  MATS.filter(m => m.carrossel_id === CARR).forEach(m => { m.arquivado_em = null; m.status_fluxo = 'aprovado'; });
  await page.evaluate(() => carregarTudo()); await estado('andamento');

  // envio com "Criativo (aba)"
  await page.evaluate(() => abrirEnvio({ camp: 'c0000000-0000-4000-8000-000000000001' })); await page.waitForSelector('#modalMaterial.open');
  await page.setInputFiles('#mmArquivo', [{ name: 'reels-a.svg', mimeType: 'image/svg+xml', buffer: Buffer.from(svg('1')) }, { name: 'reels-b.svg', mimeType: 'image/svg+xml', buffer: Buffer.from(svg('2')) }]);
  await page.waitForTimeout(300);
  await page.click('#mmLista [data-mover="1"][data-d="-1"]');
  await page.fill('#mmAba', 'Reels'); await page.click('#mmEnviar'); await page.waitForTimeout(1500);
  const ins = inserts.slice(-2);
  confere('envio: 2 páginas com a mesma aba e o mesmo criativo', ins.length === 2 && ins.every(x => x.aba === 'Reels') && ins[0].carrossel_id && ins[0].carrossel_id === ins[1].carrossel_id, ins);
  confere('envio: ordem escolhida (b antes de a)', ins[0].carrossel_ordem === 1 && /reels b/.test(ins[0].nome_arquivo) && ins[1].carrossel_ordem === 2, ins.map(x => [x.nome_arquivo, x.carrossel_ordem]));
  confere('nada executou', !(await page.evaluate(() => window.__xss)));
  confere('sem erro no console', !erros.length, erros);
  await ctx.close();

  console.log('Claro:');
  ({ ctx, page, erros } = await contexto({ claro: true, deviceScaleFactor: PRINTS ? 2 : 1 }));
  await foto(page, '5_claro');
  // Quadros, Por situação e Lista: um quadrado por criativo (não um por página)
  await page.click('#segVisao [data-visao="quadros"]'); await page.waitForTimeout(700);
  const quad = await page.$$eval('#gradeArtes .mq-card[data-mat]', l => l.map(c => ({ id: c.dataset.mat, pags: (c.querySelector('.mkc-pags') || {}).textContent || '' })));
  const nAndamento = await page.evaluate(() => materiaisDaPasta().length);
  confere('Quadros: menos quadrados que páginas (um por criativo)', quad.length > 0 && quad.length < nAndamento, [quad.length, nAndamento]);
  confere('Quadros: o Feed aparece uma vez, com "5 páginas"', quad.filter(q => q.pags === '5 páginas').length === 1, quad);
  await foto(page, '5b_quadros');
  await page.click('#gradeArtes .mq-card[data-mat]'); await page.waitForSelector('#modalVerMaterial.open'); await recarregaJanela(page);
  confere('Quadros: o clique abre a janela do criativo com as abas', (await page.$$('#mkxAbas [data-mkx-cri]')).length >= 1);
  await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  await page.click('#segVisao [data-visao="kanban"]'); await page.waitForTimeout(700);
  confere('Por situação: o mesmo número de quadrados', (await page.$$('#gradeArtes .mq-card[data-mat]')).length === quad.length);
  await page.click('#segVisao [data-visao="lista"]'); await page.waitForTimeout(700);
  const lin = await page.$$eval('#gradeArtes tr[data-mat]', l => l.map(r => (r.querySelector('.mkc-pags') || {}).textContent || ''));
  confere('Lista: uma linha por criativo, com o selo de páginas', lin.length === quad.length && lin.filter(x => x === '5 páginas').length === 1, [lin, quad.length]);
  await page.click('#segVisao [data-visao="campanhas"]'); await page.waitForTimeout(500);
  await page.click('.mkc-card[data-mk-camp="' + CAMP + '"]'); await page.waitForSelector('#modalVerMaterial.open'); await recarregaJanela(page);
  await foto(page, '6_claro_janela');
  confere('sem erro no console (claro)', !erros.length, erros);
  await ctx.close();

  console.log('iPhone:');
  ({ ctx, page, erros } = await contexto(Object.assign({}, devices['iPhone 13'])));
  confere('celular sem rolar para o lado', await semRolarLado(page));
  await foto(page, '7_iphone');
  await page.click('.mkc-card[data-mk-camp="' + CAMP + '"]'); await page.waitForSelector('#modalVerMaterial.open'); await recarregaJanela(page);
  confere('janela no celular sem rolar para o lado', await semRolarLado(page));
  await page.tap('#mkxAbas [data-mkx-cri]'); await recarregaJanela(page); // abre no criativo que espera análise; volta ao Feed
  const abasCel = await page.$$eval('#mkxAbas [data-mkx-cri]', l => l.map(b => b.textContent + ' ' + Math.round(b.getBoundingClientRect().width)));
  const pagsCel = await page.$eval('#mkxPags', e => [e.hidden, Math.round(e.getBoundingClientRect().width), e.children.length, document.querySelector('#mkxAbas .active') && document.querySelector('#mkxAbas .active').textContent]);
  confere('abas e páginas à vista no celular', abasCel.length >= 2 && !pagsCel[0] && pagsCel[1] > 0, [abasCel, pagsCel]);
  await page.tap('#mkxProx'); await recarregaJanela(page);
  const atCel = await ativa(page);
  confere('seta no celular passa a página', atCel === pid(2), [atCel, pid(1), pid(2)]);
  await foto(page, '8_iphone_janela');
  confere('sem erro no console (iPhone)', !erros.length, erros);
  await ctx.close();

  await nav.close(); srv.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
