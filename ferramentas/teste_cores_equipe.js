/* Teste das CORES DA EQUIPE (22/12/2026; bloco 640) no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_cores_equipe.js [--prints <pasta>]
   Confere (computador e iPhone): (1) colaboradora em "Só as cores marcadas" que usa o Azul · vidro CONTINUA no Azul · vidro
   (antes caía para o Azul); cor não liberada continua caindo para o Azul; (2) o administrador, em Preferências > Equipe >
   "Cores de um colaborador", vê "Pôr agora" ao lado de cada cor liberada (Azul e Azul · vidro sempre), a frase
   "Liberar é diferente de pôr agora", e o clique chama usuario_cor_por_agora com a pessoa e a cor e marca "em uso";
   (3) o seletor mostra o Azul e o Azul · vidro marcados e travados; nome com HTML como texto; sem erro no console. */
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
const EU = '33333333-3333-4333-8333-333333333333', ELA = '44444444-4444-4444-8444-444444444444';
let ADMIN = true, ELA_COR = 'vidro-azul', CHAMADAS = [], SALVAS = [];
const perfil = () => ADMIN ? { id: EU, auth_user_id: UID, nome_completo: 'Pessoa de Teste', email: 'teste@exemplo.invalid', eh_administrador: true, ativo: true, preferencias: {} }
  : { id: ELA, auth_user_id: UID, nome_completo: 'Karina <b>Inventada</b>', email: 'teste@exemplo.invalid', eh_administrador: false, ativo: true, temas_modo: 'escolhidas', temas_liberados: ['azul', 'lavanda', 'vidro-lavanda'], preferencias: { cor: ELA_COR } };
const ELA_ROW = () => ({ id: ELA, auth_user_id: 'a2', nome_completo: 'Karina <b>Inventada</b>', ativo: true, eh_administrador: false, tema_cor_fixo: null, temas_modo: 'escolhidas', temas_liberados: ['azul', 'lavanda', 'vidro-azul', 'vidro-lavanda'], preferencias: { cor: 'lavanda' } });
const PERMS = (() => { const t = fs.readFileSync(path.join(RAIZ, 'saga_ui.js'), 'utf8'); return [...new Set((t.match(/'[a-z_]+\.[a-z_]+'/g) || []).map(x => x.slice(1, -1)))]; })();
function rpc(nome, corpo) {
  switch (nome) {
    case 'saga_inicio': { const p = perfil(); return { perfil: p, permissoes: PERMS, equipe: [p, ELA_ROW()].map(u => ({ id: u.id, nome_completo: u.nome_completo, ativo: true, tem_login: true })), cores: null, marca: null, temas_regra: { todos: true } }; }
    case 'temas_regra': return { todos: true };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'acesso_verificar': return { ok: true };
    case 'minhas_permissoes': return PERMS;
    case 'verificar_permissao': return true;
    case 'eh_admin_sistema': return ADMIN;
    case 'meu_perfil_id': return ADMIN ? EU : ELA;
    case 'usuario_temas_salvar': SALVAS.push(corpo); return { ok: true, modo: corpo.p_modo, cores: corpo.p_cores };
    case 'usuario_cor_por_agora': CHAMADAS.push(corpo); return { ok: true, usuario: corpo.p_usuario, cor: corpo.p_cor, antes: 'lavanda' };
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
  if (p.startsWith('/rest/v1/rpc/')) { let c = {}; try { c = JSON.parse(req.postData() || '{}'); } catch (e) {} return json(rpc(p.slice(13), c)); }
  if (p.startsWith('/rest/v1/')) {
    const t = p.slice(9), unico = /vnd\.pgrst\.object/.test(req.headers()['accept'] || '');
    let l = [];
    if (t === 'usuarios') { const q = u.searchParams; l = /^eq\./.test(q.get('auth_user_id') || '') ? [perfil()] : (ADMIN ? [perfil(), ELA_ROW()] : [perfil()]); }
    const sel = u.searchParams.get('select'); if (sel && sel !== '*') { const cols = sel.split(','); l = l.map(o => { const n = {}; cols.forEach(c => { if (c in o) n[c] = o[c]; }); return n; }); }
    if (unico) return l.length ? json(l[0]) : route.fulfill({ status: 406, headers: Object.assign({ 'Content-Type': 'application/json' }, cab), body: JSON.stringify({ code: 'PGRST116', message: 'sem linhas' }) });
    return json(l, { 'Content-Range': '0-' + Math.max(0, l.length - 1) + '/' + l.length });
  }
  if (p.startsWith('/storage/')) return json([]);
  return json({ ok: true });
}
function sessao({ chave, sessao, uid, ag, cor }) {
  try { if (sessionStorage.getItem('__s')) return; sessionStorage.setItem('__s', '1');
    localStorage.setItem(chave, JSON.stringify(sessao)); localStorage.setItem('saga-sessao-conferida', JSON.stringify({ u: uid, ate: ag + 12 * 3600000, em: ag, semCorte: true }));
    localStorage.setItem('saga-ultima-atividade', String(ag)); localStorage.setItem('saga-tema', 'dark'); if (cor) localStorage.setItem('saga-cor-salva', cor); } catch (e) {}
}
let falhas = 0;
const ok = (c, m) => { console.log((c ? '  ok   ' : '  FALHOU ') + m); if (!c) falhas++; };
async function abrir(browser, base, opc, tela, cor) {
  const ctx = await browser.newContext(opc);
  await ctx.route(SUPA + '/**', rotear);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)(?!fmoskdxgjulagedzjxxk)/, r => r.fulfill({ status: 204, body: '' }));
  await ctx.addInitScript(sessao, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, ag: Date.now(), cor });
  const page = await ctx.newPage(); const erros = [];
  page.on('pageerror', e => erros.push(e.message)); page.on('dialog', d => d.dismiss());
  await page.goto(base + '/' + tela, { waitUntil: 'load' });
  return { ctx, page, erros };
}
async function rodada(browser, base, nome, opc) {
  console.log('\n== ' + nome);
  const sufixo = nome === 'iPhone' ? '_iphone' : '';
  // 1) a colaboradora: Azul vidro não cai mais para o Azul; cor não liberada continua caindo
  ADMIN = false;
  for (const [cor, espera] of [['vidro-azul', 'vidro-azul'], ['rubi', 'azul'], ['vidro-lavanda', 'vidro-lavanda']]) {
    ELA_COR = cor;
    const { ctx, page, erros } = await abrir(browser, base, opc, 'configuracoes_padrao_metalico.html?aba=preferencias', cor);
    await page.waitForFunction(() => document.getElementById('prCor') && document.querySelectorAll('#prCor [data-cor]').length > 0, null, { timeout: 20000 });
    await page.waitForTimeout(1500);
    const r = await page.evaluate(() => ({ cor: document.documentElement.getAttribute('data-cor') || 'azul', perm: window.sagaTemasPermitidos(), equipe: !document.getElementById('painelCoresEquipe').hidden }));
    ok(r.cor === espera, 'colaboradora com a cor ' + cor + ' em uso: fica com ' + espera + ' (está com ' + r.cor + ')');
    if (cor === 'vidro-azul') {
      // 31/12 (Dr. Victor: "liberei cores e na parte de alterar só fica o azul"): os cartões das cores LIBERADAS aparecem nas Preferências dela
      const fams = await page.evaluate(() => [...document.querySelectorAll('#prCor [data-familia]')].map(b => b.dataset.familia));
      ok(fams.indexOf('lavanda') >= 0 && fams.indexOf('azul') >= 0 && fams.indexOf('rubi') < 0, 'Preferências dela mostram as cores liberadas (Azul e Lavanda; rubi não): ' + fams.join(', '));
      ok(r.perm.indexOf('vidro-azul') >= 0 && r.perm.indexOf('azul') >= 0 && r.perm.indexOf('rubi') < 0, 'cores permitidas: Azul e Azul · vidro sempre; rubi não');
      ok(!r.equipe, 'colaboradora não vê o quadro Cores da equipe');
      if (PRINTS) await page.screenshot({ path: path.join(PRINTS, 'colaboradora_azul_vidro' + sufixo + '.png') });
    }
    ok(!erros.length, 'sem erro de JavaScript' + (erros.length ? ': ' + erros.join(' | ') : ''));
    await ctx.close();
  }
  // 1b) 31/12: "Liberar cores, pessoa por pessoa": cartão da pessoa com as cores dela e "+ Liberar cor" que grava na hora
  ADMIN = true; SALVAS = [];
  { const { ctx, page, erros } = await abrir(browser, base, opc, 'configuracoes_padrao_metalico.html?aba=preferencias');
    const bEq = page.locator('#prAbas [data-pr-ir="equipe"]'); await page.waitForTimeout(800); if (await bEq.isVisible()) await bEq.click();
    await page.waitForSelector('#coresEquipeFacil .ce-cartao', { timeout: 20000 });
    const c0 = await page.evaluate(() => { const c = document.querySelector('#coresEquipeFacil .ce-cartao'); return { nome: c.querySelector('.ce-nome').innerHTML, chips: [...c.querySelectorAll('.ce-chip')].map(x => x.textContent.replace('×', '').trim()) }; });
    ok(/&lt;b&gt;/.test(c0.nome), 'cartão: nome com HTML aparece como texto');
    ok(c0.chips.some(x => /^Azul/.test(x)) && c0.chips.some(x => /^Lavanda/.test(x)), 'cartão mostra o Azul (sempre) e a Lavanda liberada: ' + c0.chips.join(' | '));
    if (PRINTS) await page.locator('#coresEquipeFacil').screenshot({ path: path.join(PRINTS, 'liberar_facil' + sufixo + '.png') });
    await page.locator('#coresEquipeFacil [data-ce-mais]').first().click();
    await page.waitForSelector('.ce-pop.aberto');
    const esp = await page.evaluate(() => [...document.querySelectorAll('.ce-pop [data-ce-fam]')].some(i => /^esp-/.test(i.dataset.ceFam) && !i.checked));
    ok(esp, 'cores de esportes aparecem para liberar, desmarcadas (nada é liberado sozinho)');
    await page.fill('.ce-pop-busca', 'rubi'); await page.waitForTimeout(150);
    if (PRINTS) await page.screenshot({ path: path.join(PRINTS, 'liberar_facil_lista' + sufixo + '.png') });
    await page.locator('.ce-pop [data-ce-fam="rubi"]').check();
    await page.waitForFunction(() => [...document.querySelectorAll('#coresEquipeFacil .ce-chip')].some(x => /Rubi/.test(x.textContent)), null, { timeout: 5000 }).catch(() => {});
    ok(SALVAS.length === 1 && SALVAS[0].p_usuario === ELA && SALVAS[0].p_modo === 'escolhidas' && SALVAS[0].p_cores.indexOf('rubi') >= 0 && SALVAS[0].p_cores.indexOf('vidro-rubi') >= 0 && SALVAS[0].p_cores.indexOf('lavanda') >= 0,
      'marcar Rubi grava na hora: usuario_temas_salvar(ela, escolhidas, Lavanda + Rubi normal e vidro) ' + JSON.stringify(SALVAS.map(x => x.p_cores)));
    ok(await page.evaluate(() => [...document.querySelectorAll('#coresEquipeFacil .ce-chip')].some(x => /Rubi/.test(x.textContent))), 'o Rubi entra no cartão na hora');
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    ok(!(await page.$('.ce-pop')), 'Esc fecha a lista');
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'sem rolar para o lado');
    ok(!erros.length, 'sem erro de JavaScript' + (erros.length ? ': ' + erros.join(' | ') : ''));
    await ctx.close(); }
  // 2) o administrador: "Pôr agora"
  ADMIN = true; CHAMADAS = [];
  const { ctx, page, erros } = await abrir(browser, base, opc, 'configuracoes_padrao_metalico.html?aba=preferencias');
  await page.waitForFunction(() => document.getElementById('cpPessoa') && document.querySelectorAll('#cpPessoa option').length > 1, null, { timeout: 20000 });
  const bEq = page.locator('#prAbas [data-pr-ir="equipe"]'); if (await bEq.isVisible()) await bEq.click();
  await page.selectOption('#cpPessoa', ELA);
  await page.waitForSelector('#cpAgora .cp-ag-item');
  const r = await page.evaluate(() => {
    const box = document.getElementById('cpAgora');
    const itens = [...box.querySelectorAll('.cp-ag-item')].map(i => ({ nome: i.querySelector('.cp-ag-nm').textContent, uso: i.classList.contains('em-uso'), botao: !!i.querySelector('[data-cp-agora]') }));
    const trav = [...document.querySelectorAll('#cpLista input[type=checkbox]')].filter(i => i.disabled && i.checked).map(i => i.value);
    return { itens, dica: box.querySelector('.cp-ag-dica').textContent, tit: box.querySelector('.cp-ag-tit').innerHTML, trav, larg: document.documentElement.scrollWidth <= innerWidth + 1 };
  });
  ok(r.itens.some(i => /^Azul · vidro$/.test(i.nome) && i.botao) && r.itens.some(i => /^Azul · normal$/.test(i.nome) && i.botao), 'lista de "Pôr agora" tem o Azul e o Azul · vidro com botão');
  ok(r.itens.filter(i => i.uso).length === 1 && r.itens.find(i => i.uso).nome.startsWith('Lavanda'), 'a cor em uso (Lavanda) aparece marcada "em uso", sem botão');
  ok(/Liberar é diferente de pôr agora/.test(r.dica), 'frase curta: liberar é diferente de pôr agora');
  ok(!/<b>/.test(r.tit) || /&lt;b&gt;/.test(r.tit) || !/Inventada/.test(r.tit), 'nome com HTML aparece como texto');
  ok(r.trav.indexOf('azul') >= 0 && r.trav.indexOf('vidro-azul') >= 0, 'seletor: Azul e Azul · vidro marcados e travados ("Sempre liberada")');
  ok(r.larg, 'sem rolar para o lado');
  await page.locator('#cpAgora').scrollIntoViewIfNeeded();
  if (PRINTS) await page.locator('#coresPessoa').screenshot({ path: path.join(PRINTS, 'admin_por_agora_antes' + sufixo + '.png') });
  await page.locator('#cpAgora [data-cp-agora="vidro-azul"]').click();
  await page.waitForFunction(() => { const u = document.querySelector('#cpAgora .cp-ag-item.em-uso .cp-ag-nm'); return u && /Azul · vidro/.test(u.textContent); }, null, { timeout: 5000 }).catch(() => {});
  const depois = await page.evaluate(() => ({ uso: (document.querySelector('#cpAgora .cp-ag-item.em-uso .cp-ag-nm') || {}).textContent, toast: (document.querySelector('#toastWrap .toast') || {}).textContent || '' }));
  ok(CHAMADAS.length === 1 && CHAMADAS[0].p_usuario === ELA && CHAMADAS[0].p_cor === 'vidro-azul', 'clique chama usuario_cor_por_agora(ela, vidro-azul)');
  ok(/Azul · vidro/.test(depois.uso || '') && /Vale na próxima tela/.test(depois.toast), '"em uso" passa para o Azul · vidro e o aviso confirma');
  if (PRINTS) await page.locator('#coresPessoa').screenshot({ path: path.join(PRINTS, 'admin_por_agora_depois' + sufixo + '.png') });
  ok(!erros.length, 'sem erro de JavaScript' + (erros.length ? ': ' + erros.join(' | ') : ''));
  await ctx.close();
}
(async () => {
  if (PRINTS) fs.mkdirSync(PRINTS, { recursive: true });
  const s = await servidor(), base = 'http://127.0.0.1:' + s.address().port;
  const browser = await chromium.launch();
  try {
    await rodada(browser, base, 'computador', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: PRINTS ? 2 : 1 });
    await rodada(browser, base, 'iPhone', Object.assign({}, devices['iPhone 13']));
  } finally { await browser.close(); s.close(); }
  console.log(falhas ? '\nFALHOU: ' + falhas : '\nTUDO CERTO');
  process.exit(falhas ? 1 : 0);
})();
