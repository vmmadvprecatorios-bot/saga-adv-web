/* Teste das CARTAS POR LOTE (23/12/2026) no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_cartas_lotes.js [--prints pasta]
   Confere: vista "Lotes por tese", Montar lote (conferir e criar), Imprimir de N a M (PDF com carta + informativo + espelho;
   quem falha sai do PDF com o motivo), etiquetas na ordem do lote, Confirmar com desmarcadas, "Todas as cartas" filtrada pelo lote,
   nome com HTML como texto (nada executa), celular (iPhone) sem rolar para o lado, sem erro no console. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const RAIZ = path.resolve(__dirname, '..');
const PDFLib = require(path.join(RAIZ, 'vendor/pdf-lib-1.17.1/pdf-lib.min.js'));
const SUPA = 'https://fmoskdxgjulagedzjxxk.supabase.co';
const ARGS = process.argv.slice(2);
const PRINTS = ARGS.includes('--prints') ? ARGS[ARGS.indexOf('--prints') + 1] : null;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.txt': 'text/plain', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.ttf': 'font/ttf' };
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
const TESE = { id: 'tese-pss', nome: 'PSS' };
const LOTE = { id: 'lote1', nome: 'PSS · Lote 1', numero: 1, tese_id: TESE.id, tese: 'PSS', criado_em: new Date().toISOString(), criado_por: 'Pessoa de Teste', observacao: null, total: 3, por_status: { a_enviar: 3 }, proximo: 1, ultimo: 3 };
const XSS = 'Ana <img src=x onerror="window.__xss=1"> "Lima"';
const it = (n, nome, esp) => ({ id: 'f' + n, num: n, status: 'a_enviar', destinatario: nome, logradouro: 'Rua das Flores', numero: String(10 * n), complemento: '', bairro: 'Centro', cidade: 'Maceió', uf: 'AL', cep: '57000000',
  pessoa_id: 'pes' + n, codigo: 'VMM-0000' + n, cliente: nome, cpf: '***.456.789-**', processo_id: 'pr' + n, processo: '0801234-5' + n + '.2024.4.05.8000', campos: {}, valor: 1000 * n, tese: 'PSS', espelhos: esp });
const ITENS = [it(1, XSS, [{ id: 'd1', caminho: 'pr1/espelho.pdf', nome: 'espelho.pdf' }]), it(2, 'Bruno Costa', [{ id: 'd2', caminho: 'pr2/quebrado.pdf', nome: 'espelho_quebrado.pdf' }]), it(3, 'Carla Souza', [])];
const FILA = ITENS.map(i => ({ id: i.id, status: 'a_enviar', lote_id: 'lote1', num_lote: i.num, origem_endereco: 'ficha', destinatario: i.destinatario, logradouro: i.logradouro, numero: i.numero, complemento: '', bairro: 'Centro', cidade: 'Maceió', uf: 'AL', cep: '57000000', criado_em: new Date().toISOString(),
  pessoa_id: i.pessoa_id, processo_id: i.processo_id, pessoa: { id: i.pessoa_id, nome_completo: i.cliente, cpf: '12345678901' }, processo: { id: i.processo_id, numero_processo_cnj: i.processo, valor_precatorio_origem: i.valor, campos: {}, tese_id: TESE.id, tese: TESE } })).reverse();
const MODELO = { id: 'm1', tese_id: null, titulo: 'Modelo padrão', ativo: true, corpo: '<p>Maceió, {data_hoje}.</p><p>Prezado(a) {nome},</p><p>Escrevemos sobre o processo {processo}, do tipo {tipo_acao}, para explicar com calma a possibilidade de recuperar valores descontados. Esta carta foi preparada pelo {escritorio} e traz junto o informativo da tese e o espelho do tribunal com os dados do seu processo, para o senhor ou a senhora conferir.</p><p><b>Atenciosamente,</b></p>' };
const INFO = { id: 'i1', tese_id: null, caminho: 'padrao/1-informativo.pdf', nome_arquivo: 'Informativo PSS.pdf', paginas: 2, tamanho_bytes: 1000 };
let PDFS = {};
async function pdf(pags, txt) { const d = await PDFLib.PDFDocument.create(); const f = await d.embedFont(PDFLib.StandardFonts.Helvetica); for (let i = 0; i < pags; i++) d.addPage([595, 842]).drawText(txt + ' ' + (i + 1), { x: 50, y: 700, size: 20, font: f }); return Buffer.from(await d.save()); }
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
    case 'eh_admin_sistema': return true;
    case 'cartas_lotes_painel': return [LOTE];
    case 'cartas_lote_conferir': return { total: 10, prontos: 3, vao: 3, por_endereco: { ficha: 3, localizacao: 0 }, fora: [{ motivo: 'sem_espelho', n: 5 }, { motivo: 'falecido', n: 2 }], lista_fora: [{ pessoa_id: 'x1', codigo: 'VMM-09999', nome: 'Pedro <b>Negrito</b>', motivo: 'sem_espelho' }] };
    case 'cartas_lote_criar': return { id: 'lote1', nome: 'PSS · Lote 1', total: 3 };
    case 'cartas_lote_itens': return ITENS.filter(i => i.num >= corpo.p_de && i.num <= corpo.p_ate);
    case 'impressao_cartas_registrar': return { ok: true, registro: 1 };
    case 'cartas_lote_marcar': return { mudou: 3 - (corpo.p_fora || []).length };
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
  if (p.startsWith('/storage/v1/object/')) {
    if (/quebrado/.test(p)) return route.fulfill({ status: 400, headers: Object.assign({ 'Content-Type': 'application/json' }, cab), body: JSON.stringify({ statusCode: '404', error: 'not_found', message: 'Object not found' }) });
    const b = /informativo/.test(p) ? PDFS.info : PDFS.espelho;
    return route.fulfill({ status: 200, headers: Object.assign({ 'Content-Type': 'application/pdf' }, cab), body: b });
  }
  if (p.startsWith('/rest/v1/rpc/')) { let c = {}; try { c = req.postDataJSON() || {}; } catch (e) {} return json(rpc(p.slice(13), c)); }
  if (p.startsWith('/rest/v1/')) {
    const t = p.slice(9);
    if (t === 'usuarios') return json([PERFIL]);
    if (t === 'cartas_fila') return json(FILA);
    if (t === 'cartas_modelos') return json([MODELO]);
    if (t === 'cartas_informativos') return json([INFO]);
    if (t === 'teses') return json([TESE]);
    if (t === 'status_funil') return json([{ id: 'e1', nome: 'Não iniciado', fase: 'captacao', ordem: 1, ativo: true }, { id: 'e2', nome: 'Documentação Recebida', fase: 'juridico', ordem: 9, ativo: true }]);
    if (t === 'timbrados') return json([]);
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
  PDFS = { info: await pdf(2, 'Informativo'), espelho: await pdf(1, 'Espelho') };
  const srv = await servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/';
  const nav = await chromium.launch();
  async function contexto(opc) {
    const ctx = await nav.newContext(Object.assign({ viewport: { width: 1440, height: 900 }, acceptDownloads: true }, opc || {}));
    await ctx.route(SUPA + '/**', banco);
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, body: '' }));
    await ctx.addInitScript(semente, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, claro: !!(opc && opc.claro) });
    await ctx.addInitScript(() => { try { localStorage.removeItem('saga-cartas-vista'); } catch (e) {} });
    const page = await ctx.newPage(); const erros = [];
    page.on('pageerror', e => erros.push(String(e.message || e)));
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon|WebSocket connection/.test(m.text())) erros.push('console: ' + m.text().slice(0, 200)); });
    await page.goto(base + 'cartas.html', { waitUntil: 'load' });
    await page.waitForSelector('#clPainel .cl-lote', { timeout: 15000 });
    await page.waitForTimeout(500);
    return { ctx, page, erros };
  }
  const foto = async (page, nome) => { if (PRINTS) { fs.mkdirSync(PRINTS, { recursive: true }); await page.screenshot({ path: path.join(PRINTS, nome + '.png') }); } };

  console.log('Computador:');
  let { ctx, page, erros } = await contexto({ deviceScaleFactor: PRINTS ? 2 : 1 });
  confere('abre em "Lotes por tese" (sem a barra e a tabela)', await page.isVisible('#clPainel') && !(await page.isVisible('.tabela-wrap')) && !(await page.isVisible('.barra')));
  confere('cartão do lote com o nome e a próxima', /PSS · Lote 1/.test(await page.textContent('#clPainel')) && /Próxima a imprimir: nº 1/.test(await page.textContent('#clPainel')));
  await foto(page, '1_lotes');
  // montar
  await page.click('[data-cl="montar"]'); await page.waitForTimeout(400);
  await page.selectOption('#clTese', TESE.id);
  await page.click('#clConferir'); await page.waitForSelector('#clConf .cl-num');
  confere('conferir mostra os números', /vão neste lote/.test(await page.textContent('#clConf')) && /Sem espelho do tribunal na pasta/.test(await page.textContent('#clConf')));
  confere('botão Criar o lote com 3', (await page.textContent('#clCriar')).includes('3') && !(await page.isDisabled('#clCriar')));
  await page.click('#clConf summary'); await page.waitForTimeout(200);
  confere('lista de quem fica fora mostra HTML como texto', (await page.textContent('#clForaLista')).includes('<b>Negrito</b>'));
  await foto(page, '2_montar');
  await page.click('#clCriar'); await page.waitForTimeout(600);
  const cria = chamadas.find(c => c[0] === 'cartas_lote_criar');
  confere('criar chamou com a tese e a Captação', cria && cria[1].p_tese === TESE.id && cria[1].p_fases.join() === 'captacao' && cria[1].p_limite === 300, cria && cria[1]);
  // imprimir
  await page.click('[data-cl="imprimir"]'); await page.waitForTimeout(400);
  confere('faixa sugerida 1 a 3', await page.inputValue('#clDe') === '1' && await page.inputValue('#clAteN') === '3');
  const [down] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.click('#clGerar')]);
  await page.waitForSelector('#clImpRes .cl-msg.ok', { timeout: 30000 });
  const arq = await down.path(); if (PRINTS) fs.copyFileSync(arq, path.join(PRINTS, 'cartas.pdf')); const gerado = await PDFLib.PDFDocument.load(fs.readFileSync(arq));
  confere('PDF tem carta + informativo (2) + espelho = 4 páginas (só o nº 1)', gerado.getPageCount() === 4, gerado.getPageCount());
  { const rg = chamadas.filter(c => c[0] === 'impressao_cartas_registrar'); confere('LGPD: impressão do lote registrada (só a quantidade)', rg.length === 1 && rg[0][1].p_tipo === 'cartas do lote' && rg[0][1].p_linhas === 1, rg); }
  confere('nome do arquivo com a faixa', /Cartas PSS - Lote 1 - 1 a 3\.pdf/.test(down.suggestedFilename()), down.suggestedFilename());
  const res = await page.textContent('#clImpRes');
  confere('nº 2 fora com o motivo do espelho', /Bruno Costa/.test(res) && /não foi possível abrir o espelho/.test(res), res);
  confere('nº 3 fora: sem espelho', /Carla Souza/.test(res) && /sem espelho/.test(res));
  confere('nada executou', !(await page.evaluate(() => window.__xss)));
  await foto(page, '3_imprimir_resultado');
  // etiquetas da faixa
  await page.evaluate(() => { window.__etq = null; SagaPdf.imprimir = function(o){ window.__etq = o; }; });
  await page.click('#clEtqFaixa'); await page.waitForTimeout(400);
  confere('janela de etiquetas abre com Brother 29 × 90', await page.isVisible('#moEtq') && /29 × 90/.test(await page.textContent('#etqFormatos')));
  confere('prévia mostra o número no lote', /nº 1 · PSS · Lote 1/.test(await page.textContent('#etqPrevia')), await page.textContent('#etqPrevia'));
  await page.click('label.formato:has(input[value="rolo29x90"])');
  await page.click('#etqImprimir'); await page.waitForTimeout(300);
  const etq = await page.evaluate(() => window.__etq);
  confere('etiqueta Brother: @page 90mm 29mm, uma por página, só o nº 1', etq && /size:90mm 29mm/.test(etq.css) && (etq.paginas[0].match(/class="e"/g) || []).length === 1, etq && etq.css);
  { const rg = chamadas.filter(c => c[0] === 'impressao_cartas_registrar' && c[1].p_tipo === 'etiquetas'); confere('LGPD: etiquetas registradas', rg.length === 1 && rg[0][1].p_linhas === 1, rg); }
  confere('etiqueta com HTML escapado', etq && etq.paginas[0].includes('&lt;img'));
  // confirmar (vem com o 2 e o 3 desmarcados)
  await page.click('#clConfFaixa'); await page.waitForSelector('[data-cl-it]');
  const marc = await page.$$eval('[data-cl-it]', l => l.map(c => c.checked));
  confere('confirmar já vem com os que falharam desmarcados', marc.join() === 'true,false,false', marc);
  await foto(page, '4_confirmar');
  await page.click('#clGravarConf'); await page.waitForTimeout(500);
  const mc = chamadas.find(c => c[0] === 'cartas_lote_marcar');
  confere('marcar: impressa, faixa 1-3, fora f2 e f3', mc && mc[1].p_status === 'impressa' && mc[1].p_de === 1 && mc[1].p_ate === 3 && (mc[1].p_fora || []).join() === 'f2,f3', mc && mc[1]);
  // ver na lista
  await page.click('[data-cl="ver"]'); await page.waitForTimeout(600);
  const ord = await page.$$eval('#tbCartas tr[data-id]', l => l.map(x => x.dataset.id));
  confere('"Ver na lista" mostra o lote na ordem do número', ord.join() === 'f1,f2,f3', ord);
  confere('a tabela mostra "Lote · nº"', /PSS · Lote 1 · nº 2/.test(await page.textContent('#tbCartas')));
  confere('nome com HTML como texto na tabela', (await page.textContent('#tbCartas')).includes('<img'));
  await foto(page, '5_lista_do_lote');
  confere('sem erro no console', erros.length === 0, erros);
  await ctx.close();

  if (ARGS.includes('--manual')) {
    /* print do Manual (1920x1200, dados inventados, marcas laranja numeradas) */
    const m = await contexto({ viewport: { width: 1920, height: 1200 } });
    const marcar = async (seletores) => m.page.evaluate(sels => { sels.forEach((sel, i) => { const el = document.querySelector(sel); if (!el) return; const r = el.getBoundingClientRect();
      const c = document.createElement('div'); c.style.cssText = 'position:fixed;z-index:99999;pointer-events:none;border:3px solid #ff7a00;border-radius:10px;left:' + (r.left - 5) + 'px;top:' + (r.top - 5) + 'px;width:' + (r.width + 10) + 'px;height:' + (r.height + 10) + 'px';
      const n = document.createElement('div'); n.textContent = i + 1; n.style.cssText = 'position:fixed;z-index:99999;pointer-events:none;background:#ff7a00;color:#fff;font:700 18px Arial;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;left:' + (r.right - 2) + 'px;top:' + (r.top - 22) + 'px';
      document.body.append(c, n); }); }, seletores);
    await marcar(['#clVista', '[data-cl="montar"]', '[data-cl="informativos"]', '[data-cl="imprimir"]', '[data-cl="etiquetas"]', '[data-cl="confirmar"]']);
    await m.page.screenshot({ path: path.join(RAIZ, 'manual/img/cartas_lotes.jpg'), type: 'jpeg', quality: 82 });
    await m.ctx.close(); console.log('  print do Manual: manual/img/cartas_lotes.jpg');
  }
  console.log('Claro:');
  ({ ctx, page, erros } = await contexto({ claro: true, deviceScaleFactor: PRINTS ? 2 : 1 }));
  await foto(page, '6_claro'); confere('claro sem erro', erros.length === 0, erros); await ctx.close();

  console.log('iPhone:');
  ({ ctx, page, erros } = await contexto(Object.assign({}, devices['iPhone 13'])));
  const largo = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  confere('celular sem rolar para o lado', largo <= 1, largo);
  await page.click('[data-cl="confirmar"]'); await page.waitForSelector('[data-cl-it]');
  const largo2 = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  confere('janela Confirmar cabe no celular', largo2 <= 1, largo2);
  await foto(page, '7_iphone');
  confere('iPhone sem erro', erros.length === 0, erros);
  await ctx.close();

  await nav.close(); srv.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falharam');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
