/* Teste do PASSO A PASSO DA TESE na ficha (bloco 668, 24/12/2026) no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_passo_a_passo.js [--prints pasta]
   Confere (computador e iPhone): o roteiro aparece antes das outras listas, com o passo atual e "há N dias";
   marcar chama roteiro_marcar e mostra "+ Registrar o próximo passo"; desmarcar pede confirmação; sem permissão
   os quadradinhos ficam desligados com o aviso da trava; a janela "Onde estão os processos" conta e lista
   (roteiro_painel / roteiro_painel_lista); "Organizar" (administrador) renomeia, ordena, tira e cria;
   nome com HTML como texto; sem rolar para o lado; sem erro de JavaScript. */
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
const foto = async (page, sel, nome) => { if (!PRINTS) return; const el = page.locator(sel).first(); await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: path.join(PRINTS, nome + '.png') }); };

async function rodada(browser, base, nome, opc) {
  console.log('\n== ' + nome);
  chamadas = []; podeMarcar = true; marcas = { ps1: { feito: true, por: 'Pessoa de Teste', em: '2026-10-01T12:00:00Z' } };
  tesePassos = PASSOS.map(x => Object.assign({ ativo: true, criado_em: '2026-12-01T00:00:00Z' }, x));
  const ctx = await browser.newContext(opc);
  await ctx.route(SUPA + '/**', rotear);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)(?!fmoskdxgjulagedzjxxk)/, r => r.fulfill({ status: 204, body: '' }));
  await ctx.addInitScript(sessao, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, ag: Date.now() });
  const page = await ctx.newPage();
  const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  await page.goto(base + '/ficha_cliente_padrao_metalico_FINAL.html?pessoa_id=c1', { waitUntil: 'load' });
  await page.waitForSelector('#rtCaixa .rt-item', { timeout: 20000 });
  await page.evaluate(() => { try { window.SagaFichaBlocos && SagaFichaBlocos.abrir('checklists'); } catch (e) {} });
  await page.waitForTimeout(400);
  const n = s => page.locator(s).count();
  ok(await page.evaluate(() => { const c = document.getElementById('rtCaixa'), l = document.getElementById('checklistList'); return c && l && (c.compareDocumentPosition(l) & 4); }), 'roteiro aparece antes das outras listas');
  ok(await n('#rtCaixa .rt-item') === 3, '3 passos na ficha');
  ok(/1 de 3 passos/.test(await page.textContent('#rtCaixa .rt-prog')), 'mostra 1 de 3');
  ok(await page.evaluate(() => /Agora:\s*Cálculo <b>do PSS<\/b> conferido/.test(document.querySelector('.rt-agora').textContent) && /há \d+ dias/.test(document.querySelector('.rt-agora').textContent)), 'passo atual e há quantos dias (nome com HTML como texto)');
  ok(await n('#rtCaixa .rt-item.atual .rt-selo') === 1, 'selo "passo atual"');
  ok(/marcado por/.test(await page.textContent('#rtCaixa .rt-item.on .rt-meta')), 'quem marcou aparece');
  await foto(page, '#rtCaixa', nome + '_ficha');
  // marcar
  chamadas = [];
  await page.click('#rtCaixa [data-rt="marcar"][data-id="ps2"]');
  await page.waitForTimeout(700);
  ok(chamadas.some(c => c[0] === 'roteiro_marcar' && c[1].p_passo === 'ps2' && c[1].p_feito === true), 'marcar chama roteiro_marcar');
  ok(/2 de 3/.test(await page.textContent('#rtCaixa .rt-prog')), 'contagem atualiza');
  ok(await n('#rtCaixa [data-rt="passo"]') === 1, 'oferece "+ Registrar o próximo passo"');
  await page.click('#rtCaixa [data-rt="passo"]'); await page.waitForTimeout(500);
  ok(await page.evaluate(() => { const j = document.getElementById('ppJanela'); return j && j.classList.contains('open') && /Passo concluído/.test(document.getElementById('ppJFeito').value); }), 'abre a janela do próximo passo com o que foi feito');
  await page.evaluate(() => { const j = document.getElementById('ppJanela'); if (j) j.classList.remove('open'); });
  // desmarcar pede confirmação
  chamadas = [];
  await page.click('#rtCaixa [data-rt="marcar"][data-id="ps1"]'); await page.waitForTimeout(250);
  ok(await n('#rtCaixa [data-rt="desmarcar-sim"]') === 1 && !chamadas.some(c => c[0] === 'roteiro_marcar'), 'desmarcar pede confirmação antes');
  await page.click('#rtCaixa [data-rt="desmarcar-sim"]'); await page.waitForTimeout(700);
  ok(chamadas.some(c => c[0] === 'roteiro_marcar' && c[1].p_passo === 'ps1' && c[1].p_feito === false), 'confirmado, desmarca');
  ok(/desmarcado por/.test(await page.textContent('#rtCaixa [data-rt-item="ps1"]')), 'desmarcado fica à vista');
  // painel
  await page.click('#rtCaixa [data-rt="painel"]');
  await page.waitForSelector('#rtPainel.open .rt-tab tbody tr'); await page.waitForTimeout(700);
  ok(/120/.test(await page.textContent('#rtPRes .rt-num')) && /37/.test(await page.textContent('#rtPRes .rt-num')), 'painel: total e parados');
  ok(await n('#rtPLista tbody tr') === 2, 'painel: lista dos processos');
  ok(await page.evaluate(() => /ficha_cliente_padrao_metalico_FINAL\.html\?pessoa_id=c9&processo_id=pr9/.test(document.querySelector('#rtPLista a').getAttribute('href'))), 'lista abre a ficha do processo');
  ok(await n('#rtPPag .sg-pag') >= 1, 'paginação comum na lista');
  chamadas = [];
  await page.click('#rtPRes tr[data-rt-filtro="passo"][data-v="ps2"]'); await page.waitForTimeout(600);
  ok(chamadas.some(c => c[0] === 'roteiro_painel_lista' && c[1].p_passo === 'ps2'), 'clicar no passo filtra a lista');
  chamadas = [];
  await page.fill('#rtPDias', '30'); await page.dispatchEvent('#rtPDias', 'change'); await page.waitForTimeout(600);
  ok(chamadas.some(c => c[0] === 'roteiro_painel' && c[1].p_dias === 30), 'muda os dias de "parado"');
  ok(await page.evaluate(() => { const m = document.querySelector('#rtPainel .modal').getBoundingClientRect(); return m.right <= innerWidth + 1 && m.left >= -1; }), 'janela cabe na tela');
  await foto(page, '#rtPainel .modal', nome + '_painel');
  await page.click('#rtPainel [data-rt-fechar]'); await page.waitForTimeout(300);
  // organizar
  await page.click('#rtCaixa [data-rt="organizar"]');
  await page.waitForSelector('#rtOrg.open .rt-org-li'); await page.waitForTimeout(300);
  ok(await n('#rtOCorpo .rt-org-li') === 3, 'organizar: os 3 passos');
  chamadas = [];
  await page.fill('#rtONovo', 'Citação da União'); await page.click('#rtOCorpo [data-o="novo"]'); await page.waitForTimeout(700);
  ok(chamadas.some(c => c[0] === 'roteiro_passo_salvar' && !c[1].p_id && c[1].p_nome === 'Citação da União' && c[1].p_tese === 'tPSS'), 'organizar: cria passo');
  chamadas = [];
  await page.click('#rtOCorpo .rt-org-li:nth-child(2) [data-o="sub"]'); await page.waitForTimeout(700);
  ok(chamadas.some(c => c[0] === 'roteiro_passos_ordenar' && c[1].p_ids[0] === 'ps2'), 'organizar: muda a ordem');
  chamadas = [];
  await page.locator('#rtOCorpo [data-o="tirar"]').last().click(); await page.waitForTimeout(700);
  ok(chamadas.some(c => c[0] === 'roteiro_passo_salvar' && c[1].p_ativo === false), 'organizar: tirar = desativar');
  ok(await n('#rtOCorpo [data-o="vertirados"]') === 1, 'organizar: "Ver os tirados da lista"');
  const inp = page.locator('#rtOCorpo [data-o-nome]').first();
  chamadas = [];
  await inp.fill('Documentos todos completos'); await inp.blur(); await page.waitForTimeout(700);
  ok(chamadas.some(c => c[0] === 'roteiro_passo_salvar' && c[1].p_nome === 'Documentos todos completos'), 'organizar: renomeia ao sair do campo');
  await foto(page, '#rtOrg .modal', nome + '_organizar');
  await page.click('#rtOrg [data-rt-fechar]'); await page.waitForTimeout(300);
  // sem permissão
  podeMarcar = false;
  await page.evaluate(() => SagaFichaListas.atualizar()); await page.waitForTimeout(600);
  ok(await page.evaluate(() => [...document.querySelectorAll('#rtCaixa .rt-ck')].every(b => b.disabled)), 'sem permissão: quadradinhos desligados');
  ok(/não pode marcar|só o Dr\. Victor/.test(await page.textContent('#rtCaixa')), 'sem permissão: aviso à vista');
  ok(!(await page.evaluate(() => window.__xss)), 'nome com HTML não executa');
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'sem rolar para o lado');
  ok(!erros.length, 'sem erro de JavaScript' + (erros.length ? ': ' + erros.join(' | ') : ''));
  await ctx.close();
}

(async () => {
  const s = await servidor(), base = 'http://127.0.0.1:' + s.address().port;
  const browser = await chromium.launch();
  try {
    await rodada(browser, base, 'computador', { viewport: { width: 1440, height: 900 } });
    await rodada(browser, base, 'iPhone', Object.assign({}, devices['iPhone 13']));
  } finally { await browser.close(); s.close(); }
  console.log(falhas ? '\nFALHOU: ' + falhas : '\nTUDO CERTO');
  process.exit(falhas ? 1 : 0);
})();
