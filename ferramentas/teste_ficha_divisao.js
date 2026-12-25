/* Teste da DIVISÓRIA e do MOVIMENTO DAS COLUNAS da ficha (25/12/2026, saga_ficha_blocos.js) no Chromium com o
   Supabase SIMULADO e dados INVENTADOS.  node ferramentas/teste_ficha_divisao.js [--prints pasta] [--video pasta]
   Confere: a divisória aparece entre o Processo e o Painel lateral (computador) e não aparece no celular; arrastar muda
   as larguras e respeita os mínimos (380 / 280 px); a escolha volta depois de recarregar; duplo clique e Enter voltam
   ao padrão; teclado (setas, Home, End); recolher e abrir o Painel lateral e o Processo ANIMA (as larguras andam em
   quadros intermediários, ~400 ms) e termina limpo; menu lateral e barra de cima não mexem em nenhum quadro;
   "Efeitos de movimento" desligado troca na hora; ficha grande: tempo por quadro ao arrastar e ao animar. */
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
const PERFIL = { id: 'p1', auth_user_id: UID, nome_completo: 'Pessoa de Teste', email: 'teste@exemplo.invalid', eh_administrador: true, ativo: true, preferencias: {} };
const PERMS = (() => { const t = fs.readFileSync(path.join(RAIZ, 'saga_ui.js'), 'utf8'); return [...new Set((t.match(/'[a-z_]+\.[a-z_]+'/g) || []).map(x => x.slice(1, -1)))]; })();
const PESSOA = { id: 'c1', nome_completo: 'Cliente <img src=x onerror="window.__xss=1"> Inventado', codigo: 'VMM-00001', cpf: null, dados_extra: {}, situacao_vital: 'vivo' };
const PROC = { id: 'pr1', tese_id: 'tPSS', codigo: 'VMM-00001-PSS', pessoa_id: 'c1', numero_processo_cnj: '00000000000000000000', responsavel_id: 'p1', excluido_logico: false, criado_em: '2026-01-01T00:00:00Z', campos: {}, fase: 'juridico' };
const PASSO = { exige: false, pode_comentar: true, pode_mudar: true, pode_tarefa: true, atual: null, historico: [], sugestao: null };


let chamadas = [], podeMarcar = true;
const PASSOS = [{ id: 'ps1', nome: 'Documentos completos', ordem: 10 }, { id: 'ps2', nome: 'Cálculo <b>do PSS</b> conferido', ordem: 20 }, { id: 'ps3', nome: 'Petição inicial protocolada', ordem: 30 }];
let marcas = { ps1: { feito: true, por: 'Pessoa de Teste', em: '2026-10-01T12:00:00Z' } };
let tesePassos = PASSOS.map(x => Object.assign({ ativo: true, criado_em: '2026-12-01T00:00:00Z' }, x));
function roteiro() {
  const ps = PASSOS.map(x => ({ id: x.id, nome: x.nome, ordem: x.ordem, feito: !!(marcas[x.id] && marcas[x.id].feito), marcado_por: marcas[x.id] ? marcas[x.id].por : null, marcado_em: marcas[x.id] ? marcas[x.id].em : null, desmarcado: !!(marcas[x.id] && !marcas[x.id].feito) }));
  const at = ps.find(x => !x.feito);
  return { ok: true, processo_id: 'pr1', tese: 'PSS', sigla: 'PSS', fase: 'juridico', roteiro: 'tese', tese_roteiro_id: 'tPSS', passos: ps, atual_id: at ? at.id : null, desde: '2026-10-01T12:00:00Z', pode_marcar: podeMarcar, pode_editar: true };
}
function rpc(nome, corpo) {
  chamadas.push([nome, corpo]);
  switch (nome) {
    case 'saga_inicio': return { perfil: PERFIL, permissoes: PERMS, equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'acesso_verificar': return { ok: true };
    case 'minhas_permissoes': return PERMS;
    case 'verificar_permissao': return true;
    case 'processo_passo': return PASSO;
    case 'roteiro_do_processo': return roteiro();
    case 'roteiro_marcar': marcas[corpo.p_passo] = { feito: corpo.p_feito, por: 'Pessoa de Teste', em: new Date().toISOString() }; return { ok: true };
    case 'roteiro_teses': return [{ id: 'tPSS', nome: 'PSS', sigla: 'PSS', passos: 3 }, { id: 'tX', nome: 'Tese <i>X</i>', sigla: 'X', passos: 0 }];
    case 'roteiro_painel': return { ok: true, roteiro: 'tese', total: 120, concluidos: 4, parados_total: 37, passos: PASSOS.map((x, i) => ({ id: x.id, nome: x.nome, n: 40 - i * 5, parados: i * 9 })), responsaveis: [{ id: 'p1', nome: 'Pessoa de Teste', n: 80, parados: 20 }, { id: null, nome: 'Sem responsável', n: 36, parados: 17 }] };
    case 'roteiro_painel_lista': return { ok: true, total: 2, itens: [{ processo_id: 'pr9', pessoa_id: 'c9', codigo: 'VMM-00009-PSS', cliente: 'Cliente <img src=x onerror="window.__xss=1">', responsavel: 'Pessoa de Teste', fase: 'juridico', passo: 'Documentos completos', desde: '2026-09-01T00:00:00Z', dias: 114 }, { processo_id: 'pr8', pessoa_id: 'c8', codigo: 'VMM-00008-PSS', cliente: 'Outra Pessoa', responsavel: null, fase: 'captacao', passo: 'Documentos completos', desde: '2026-12-10T00:00:00Z', dias: 14 }] };
    case 'roteiro_passo_salvar': if (corpo.p_id) { const t = tesePassos.find(x => x.id === corpo.p_id); if (t) { t.nome = corpo.p_nome; t.ativo = corpo.p_ativo; } } else tesePassos.push({ id: 'n' + tesePassos.length, nome: corpo.p_nome, ordem: 99, ativo: true, criado_em: new Date().toISOString() }); return { ok: true };
    case 'roteiro_passos_ordenar': corpo.p_ids.forEach((id, i) => { const t = tesePassos.find(x => x.id === id); if (t) t.ordem = (i + 1) * 10; }); tesePassos.sort((a, b) => a.ordem - b.ordem); return { ok: true };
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
    let l = [];
    if (t === 'usuarios') l = [PERFIL];
    if (t === 'pessoas') l = [PESSOA];
    if (t === 'processos') l = [PROC];
    if (t === 'tese_passos') l = /tese_id=eq\.tPSS/.test(req.url()) ? tesePassos.slice() : [];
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
const VIDEO = ARGS.includes('--video') ? ARGS[ARGS.indexOf('--video') + 1] : null;

async function abrir(browser, base, opc, extra) {
  const ctx = await browser.newContext(Object.assign({}, opc, VIDEO && !extra.semVideo ? { recordVideo: { dir: VIDEO, size: opc.viewport || { width: 1440, height: 900 } } } : {}));
  await ctx.route(SUPA + '/**', rotear);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)(?!fmoskdxgjulagedzjxxk)/, r => r.fulfill({ status: 204, body: '' }));
  await ctx.addInitScript(sessao, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, ag: Date.now() });
  if (extra.init) await ctx.addInitScript(extra.init);
  const page = await ctx.newPage();
  const erros = []; page.on('pageerror', e => erros.push(e.message));
  await page.goto(base + '/ficha_cliente_padrao_metalico_FINAL.html?pessoa_id=c1', { waitUntil: 'load' });
  await page.waitForSelector('#fichaCliente.fm .fm-tit', { timeout: 20000 });
  await page.waitForTimeout(1200);
  return { ctx, page, erros };
}
const larg = page => page.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(); return { meio: r('.coluna-principal').width, lado: r('.coluna-lateral').width, corpo: r('#processContentFrame').width }; });
// grava cada quadro: larguras das colunas, opacidade e o lugar do menu e da barra
async function filmar(page, acao) {
  await page.evaluate(() => { window.__q = []; window.__fim = false; const sb = document.getElementById('sidebarSaga'), tb = document.getElementById('topbarSaga') || document.querySelector('.topbar');
    const f = () => { const m = document.querySelector('.coluna-principal'), l = document.querySelector('.coluna-lateral'), a = sb && sb.getBoundingClientRect(), b = tb && tb.getBoundingClientRect();
      window.__q.push({ t: performance.now(), meio: parseFloat(getComputedStyle(document.getElementById('processContentFrame')).gridTemplateColumns), lado: l.getBoundingClientRect().width, om: +getComputedStyle(m).opacity, ol: +getComputedStyle(l).opacity, anim: document.getElementById('processContentFrame').classList.contains('fb-anim'),
        sb: a ? [a.left, a.top, a.width, a.height, +getComputedStyle(sb).opacity].join(',') : '', tb: b ? [b.left, b.top, b.width, b.height, +getComputedStyle(tb).opacity].join(',') : '', modo: document.getElementById('processContentFrame').getAttribute('data-fb-colunas') });
      if (!window.__fim) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await acao(); await page.waitForTimeout(800);
  return page.evaluate(() => { window.__fim = true; return window.__q; });
}
function conferirFilme(q, nome) {
  const comAnim = q.filter(x => x.anim);
  const dur = comAnim.length ? comAnim[comAnim.length - 1].t - comAnim[0].t : 0;
  ok(comAnim.length >= 8 && dur > 250 && dur < 600, nome + ': anima em quadros (' + comAnim.length + ' quadros, ' + Math.round(dur) + ' ms)');
  const meios = comAnim.map(x => Math.round(x.meio)), distintos = new Set(meios).size;
  ok(distintos >= 6, nome + ': a largura anda aos poucos (' + distintos + ' larguras diferentes)');
  ok(new Set(q.map(x => x.sb)).size === 1 && new Set(q.map(x => x.tb)).size === 1, nome + ': menu lateral e barra de cima parados em todos os quadros');
  ok(!q[q.length - 1].anim, nome + ': termina limpo');
}

async function computador(browser, base) {
  console.log('\n== computador 1440');
  let { ctx, page, erros } = await abrir(browser, base, { viewport: { width: 1440, height: 900 } }, {});
  await page.evaluate(() => { try { localStorage.removeItem('saga-ficha-divisao'); localStorage.removeItem('saga-ficha-blocos'); } catch (e) {} });
  const d = page.locator('.fb-divisor');
  ok(await d.isVisible(), 'divisória à vista com as duas colunas');
  ok(await page.evaluate(() => { const d = document.querySelector('.fb-divisor'); return d.getAttribute('role') === 'separator' && d.tabIndex === 0 && getComputedStyle(d).cursor === 'col-resize'; }), 'separator, foco do teclado e cursor de redimensionar');
  ok(await page.evaluate(() => { const d = document.querySelector('.fb-divisor').getBoundingClientRect(), m = document.querySelector('.coluna-principal').getBoundingClientRect(), l = document.querySelector('.coluna-lateral').getBoundingClientRect(); const c = d.left + d.width / 2; return c >= m.right - 1 && c <= l.left + 1; }), 'divisória fica entre as duas colunas');
  if (PRINTS) await page.screenshot({ path: path.join(PRINTS, 'divisao_1_padrao.png') });
  const a = await larg(page);
  const box = await d.boundingBox(), cx = box.x + box.width / 2, cy = Math.min(box.y + 200, 700);
  await page.mouse.move(cx, cy); await page.waitForTimeout(300);
  if (PRINTS) await page.screenshot({ path: path.join(PRINTS, 'divisao_2_mouse_em_cima.png') });
  // ficha grande: 4000 linhas a mais no Processo e no Painel lateral para medir o peso
  await page.evaluate(() => { const mk = (n) => { const f = document.createElement('div'); f.id = 'pesoTeste'; let h = ''; for (let i = 0; i < n; i++) h += '<p>Comentário inventado número ' + i + ' com um texto razoavelmente longo para quebrar linha na coluna e pesar no desenho.</p>'; f.innerHTML = h; return f; };
    document.querySelector('[data-bloco="comentarios"] .fb-corpo').appendChild(mk(3000)); const t = mk(1000); t.id = 'pesoTeste2'; document.querySelector('[data-bloco="notas"] .fb-corpo').appendChild(t);
    document.querySelectorAll('[data-bloco="comentarios"] .fb-corpo,[data-bloco="notas"] .fb-corpo').forEach(x => x.hidden = false); });
  await page.waitForTimeout(400);
  const a2 = await larg(page);
  await page.evaluate(() => { window.__tq = []; let u = performance.now(); window.__fq = false; const f = () => { const n = performance.now(); window.__tq.push(n - u); u = n; if (!window.__fq) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await page.mouse.down();
  for (let i = 1; i <= 30; i++) { await page.mouse.move(cx - i * 6, cy); await page.waitForTimeout(16); }
  await page.mouse.up();
  const tq = await page.evaluate(() => { window.__fq = true; return window.__tq.slice(2); });
  tq.sort((x, y) => x - y);
  console.log('    arrastar com ficha grande: quadro mediano ' + tq[Math.floor(tq.length / 2)].toFixed(1) + ' ms, pior ' + tq[tq.length - 1].toFixed(1) + ' ms');
  const b = await larg(page);
  ok(b.meio < a2.meio - 120 && b.lado > a2.lado + 120, 'arrastar para a esquerda: Processo menor, Painel lateral maior (' + Math.round(a2.meio) + '→' + Math.round(b.meio) + ')');
  const salvo = await page.evaluate(() => localStorage.getItem('saga-ficha-divisao'));
  ok(salvo && +salvo > 0 && +salvo < 1, 'proporção guardada em % (saga-ficha-divisao = ' + salvo + ')');
  if (PRINTS) await page.screenshot({ path: path.join(PRINTS, 'divisao_3_arrastada.png') });
  // mínimos
  const box2 = await d.boundingBox();
  await page.mouse.move(box2.x + 7, cy); await page.mouse.down(); await page.mouse.move(150, cy, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(100);
  let c = await larg(page); ok(c.meio >= 379, 'mínimo do Processo (380 px): ' + Math.round(c.meio));
  const box3 = await d.boundingBox();
  await page.mouse.move(box3.x + 7, cy); await page.mouse.down(); await page.mouse.move(1430, cy, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(100);
  c = await larg(page); ok(c.lado >= 279, 'mínimo do Painel lateral (280 px): ' + Math.round(c.lado));
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'sem rolar para o lado');
  // teclado
  await d.focus(); const k0 = await larg(page);
  await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('Shift+ArrowLeft');
  const k1 = await larg(page); ok(k1.meio < k0.meio - 50, 'setas do teclado mudam a largura');
  await page.keyboard.press('Home'); const k2 = await larg(page); ok(Math.abs(k2.meio - 380) < 3, 'Home leva ao mínimo do Processo');
  // recarregar mantém
  await page.keyboard.press('ArrowRight');
  const antesRec = await larg(page);
  await page.reload({ waitUntil: 'load' }); await page.waitForSelector('#fichaCliente.fm .fm-tit'); await page.waitForTimeout(1000);
  const depoisRec = await larg(page);
  ok(Math.abs(antesRec.meio - depoisRec.meio) < 3, 'depois de recarregar a largura escolhida volta (' + Math.round(antesRec.meio) + ' / ' + Math.round(depoisRec.meio) + ')');
  // duplo clique volta ao padrão
  await page.locator('.fb-divisor').dblclick({ position: { x: 7, y: 100 } }); await page.waitForTimeout(150);
  const pd = await larg(page);
  ok(Math.abs(pd.meio - a.meio) < 3 && !(await page.evaluate(() => localStorage.getItem('saga-ficha-divisao'))), 'duplo clique volta ao padrão e esquece a escolha');
  await page.evaluate(() => localStorage.setItem('saga-ficha-divisao', '0.55')); await page.evaluate(() => window.dispatchEvent(new Event('saga-preferencias-chegaram'))); await page.waitForTimeout(100);
  await page.locator('.fb-divisor').focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(100);
  ok(Math.abs((await larg(page)).meio - a.meio) < 3, 'Enter também volta ao padrão');
  // escolha vinda da conta (outro aparelho)
  await page.evaluate(() => { localStorage.setItem('saga-ficha-divisao', '0.55'); window.dispatchEvent(new Event('saga-preferencias-chegaram')); }); await page.waitForTimeout(100);
  const sc = await larg(page); ok(Math.abs(sc.meio / (sc.meio + sc.lado) - 0.55) < 0.02, 'escolha que chega da conta vale na hora');
  // movimento: recolher o Painel lateral
  await page.evaluate(() => { const mk = (n) => { const f = document.createElement('div'); let h = ''; for (let i = 0; i < n; i++) h += '<p>Comentário inventado número ' + i + ' com um texto razoavelmente longo para quebrar linha na coluna e pesar no desenho.</p>'; f.innerHTML = h; return f; };
    document.querySelector('[data-bloco="comentarios"] .fb-corpo').appendChild(mk(3000)); document.querySelector('[data-bloco="notas"] .fb-corpo').appendChild(mk(1000));
    document.querySelectorAll('[data-bloco="comentarios"] .fb-corpo,[data-bloco="notas"] .fb-corpo').forEach(x => x.hidden = false); });
  await page.evaluate(() => scrollTo(0, 300)); await page.waitForTimeout(200);
  let q = await filmar(page, () => page.click('[data-mod-alternar="lado"]'));
  conferirFilme(q, 'recolher o Painel lateral');
  const fq = q.filter(x => x.anim).map((x, i, l) => i ? x.t - l[i - 1].t : 0).slice(1).sort((x, y) => x - y);
  if (fq.length) console.log('    animar com ficha grande: quadro mediano ' + fq[Math.floor(fq.length / 2)].toFixed(1) + ' ms, pior ' + fq[fq.length - 1].toFixed(1) + ' ms');
  ok(q[q.length - 1].modo === 'meio' && await page.locator('.fb-trilho').isVisible(), 'termina com o Processo na largura toda e a faixa fina');
  ok(q.filter(x => x.anim).some(x => x.ol > 0.05 && x.ol < 0.95), 'o Painel lateral sai com opacidade');
  ok(await page.evaluate(() => !document.querySelector('.coluna-principal').style.width && !document.querySelector('.coluna-lateral').style.width && !document.getElementById('processContentFrame').getAnimations().length), 'sem sobra de estilo nem animação');
  ok(!(await page.locator('.fb-divisor').isVisible()), 'divisória some com uma coluna só');
  if (PRINTS) await page.screenshot({ path: path.join(PRINTS, 'divisao_4_lateral_recolhido.png') });
  q = await filmar(page, () => page.click('.fb-trilho'));
  conferirFilme(q, 'abrir o Painel lateral pela faixa fina');
  ok(q.filter(x => x.anim).some(x => x.ol > 0.05 && x.ol < 0.95), 'o Painel lateral volta com opacidade');
  const vt = await larg(page); ok(Math.abs(vt.meio / (vt.meio + vt.lado) - 0.55) < 0.02, 'ao reabrir volta à largura escolhida');
  q = await filmar(page, () => page.click('[data-mod-alternar="meio"]'));
  conferirFilme(q, 'recolher o Processo');
  ok(q[q.length - 1].modo === 'lado', 'termina com o Painel lateral na largura toda');
  if (PRINTS) await page.screenshot({ path: path.join(PRINTS, 'divisao_5_processo_recolhido.png') });
  q = await filmar(page, () => page.click('.fb-trilho'));
  conferirFilme(q, 'abrir o Processo pela faixa fina');
  // clique duplo rápido no meio do movimento
  await page.click('[data-mod-alternar="lado"]'); await page.waitForTimeout(120); await page.click('.fb-trilho'); await page.waitForTimeout(700);
  ok(await page.evaluate(() => document.getElementById('processContentFrame').getAttribute('data-fb-colunas') === 'ambas' && !document.querySelector('.fb-anim')), 'dois cliques seguidos terminam certo');
  ok(!erros.length, 'sem erro de JavaScript' + (erros.length ? ': ' + erros.join(' | ') : ''));
  await ctx.close();

  console.log('\n== computador com "Efeitos de movimento" desligado');
  ({ ctx, page, erros } = await abrir(browser, base, { viewport: { width: 1440, height: 900 } }, { semVideo: true, init: () => { try { localStorage.setItem('saga-movimento', 'reduzido'); } catch (e) {} } }));
  q = await filmar(page, () => page.click('[data-mod-alternar="lado"]'));
  ok(!q.some(x => x.anim) && q[q.length - 1].modo === 'meio', 'troca na hora, sem animação');
  await page.click('.fb-trilho'); await page.waitForTimeout(100);
  ok(!erros.length, 'sem erro de JavaScript');
  await ctx.close();
}
async function celular(browser, base) {
  console.log('\n== iPhone');
  const { ctx, page, erros } = await abrir(browser, base, Object.assign({}, devices['iPhone 13']), { semVideo: true });
  ok(!(await page.locator('.fb-divisor').isVisible()), 'sem divisória no celular');
  await page.evaluate(() => { localStorage.setItem('saga-ficha-divisao', '0.4'); window.dispatchEvent(new Event('saga-preferencias-chegaram')); }); await page.waitForTimeout(100);
  ok(await page.evaluate(() => { const m = document.querySelector('.coluna-principal').getBoundingClientRect(), l = document.querySelector('.coluna-lateral').getBoundingClientRect(); return l.top >= m.bottom - 1; }), 'no celular os módulos continuam empilhados mesmo com a escolha do computador');
  await page.click('[data-mod-alternar="lado"]'); await page.waitForTimeout(500);
  ok(await page.evaluate(() => document.querySelector('.coluna-lateral').classList.contains('fm-cel-fechado')), 'no celular o módulo recolhe no lugar, como antes');
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'sem rolar para o lado');
  ok(!erros.length, 'sem erro de JavaScript' + (erros.length ? ': ' + erros.join(' | ') : ''));
  await ctx.close();
}
(async () => {
  const s = await servidor(), base = 'http://127.0.0.1:' + s.address().port;
  const browser = await chromium.launch();
  try { await computador(browser, base); await celular(browser, base); } finally { await browser.close(); s.close(); }
  console.log(falhas ? '\nFALHOU: ' + falhas : '\nTUDO CERTO');
  process.exit(falhas ? 1 : 0);
})();
