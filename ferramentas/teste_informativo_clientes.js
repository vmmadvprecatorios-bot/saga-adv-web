/* Teste do INFORMATIVO AOS CLIENTES (25/12/2026, bloco 697) no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_informativo_clientes.js [--prints pasta]
   Confere: botão só para o administrador, números, pôr e-mails na fila (com confirmação no botão), faixa de cartas,
   PDF no papel timbrado de cada identidade com "Prezado(a) <nome>" (quem falha sai do PDF), etiquetas na mesma ordem,
   marcar impressas, lista por abas, nome com HTML como texto, celular sem rolar para o lado, sem erro no console. */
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

const XSS = 'Ana <img src=x onerror="window.__xss=1"> "Lima"';
const BLOCOS = k => [{ tipo: 'titulo_peca', texto: 'Informativo de teste ' + k }, { tipo: 'paragrafo', texto: 'Prezado(a) cliente,' }, { tipo: 'paragrafo', texto: 'Texto de teste ' + k + '.' }];
const PAINEL = { total: 6, por: { 'email:pendente': 2, 'carta:pendente': 3, 'sem_contato:pendente': 1 }, identidades: { vmm: 4, ancref: 1, sarmento: 1 }, herdeiros: 1, sem_herdeiro: 1, cartas_de: 3, cartas_ate: 5,
  modelo_email: 'm1', texto: { blocos: { vmm: BLOCOS('VMM'), sarmento: BLOCOS('SCS'), ancref: BLOCOS('ANCREF') } } };
const L = (n, nome, canal, ident, ext) => Object.assign({ id: 'i' + n, num: n, pessoa_id: 'p' + n, titular_id: 't' + n, processo_id: 'pr' + n, herdeiro: false, identidade: ident, canal, email: canal === 'email' ? 'p' + n + '@exemplo.invalid' : null,
  destinatario: nome, titular: nome, codigo: 'VMM-0000' + n, logradouro: 'Rua Inventada', numero: String(n), complemento: '', bairro: 'Centro', cidade: 'Maceió', uf: 'AL', cep: '57000000', situacao: 'pendente', motivo: null }, ext || {});
const LINHAS = [L(1, 'BRUNO COSTA', 'email', 'vmm'), L(2, 'CARLA SOUZA', 'email', 'vmm'), L(3, XSS, 'carta', 'vmm'), L(4, 'DANIEL DA SILVA', 'carta', 'ancref', { herdeiro: true, titular: 'ESPÓLIO INVENTADO' }), L(5, 'ELISA PRADO', 'carta', 'sarmento'),
  L(6, 'FALECIDO INVENTADO', 'sem_contato', 'vmm', { cep: null, logradouro: null, motivo: 'Titular falecido sem herdeiro cadastrado: cadastre os herdeiros em Partes do processo e monte a lista de novo.' })];
let FUNDO = null, ADMIN = true; const chamadas = [];
function rpc(nome, corpo) {
  chamadas.push([nome, corpo]);
  switch (nome) {
    case 'saga_inicio': return { perfil: PERFIL, permissoes: PERMS, equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'minhas_permissoes': return PERMS;
    case 'acesso_verificar': return { ok: true };
    case 'eh_admin_sistema': return ADMIN;
    case 'cartas_lotes_painel': return [];
    case 'cartas_fila_painel': return { config: {}, identidades: [], contatos: [], teses: [] };
    case 'cartas_listar': return { total: 0, contagem: {}, teses: [], linhas: [] };
    case 'impressao_cartas_registrar': return { ok: true };
    case 'informativo_painel': case 'informativo_montar': return Object.assign({ novos: 0, atualizados: 0, sairam: 0 }, PAINEL);
    case 'informativo_itens': { const p = corpo.p || {}; let l = LINHAS.filter(x => (!p.canal || x.canal === p.canal) && (!p.situacao || x.situacao === p.situacao) && (!p.de || x.num >= p.de) && (!p.ate || x.num <= p.ate)); return { total: l.length, linhas: l.slice(p.offset || 0, (p.offset || 0) + (p.limite || 50)) }; }
    case 'informativo_email_enfileirar': return { na_fila: 1, nao_entraram: 1, pulados: [{ pessoa_id: 'p2', nome: 'CARLA SOUZA', motivo: 'Pediu para não receber e-mails (x).' }] };
    case 'informativo_marcar': return { mudou: corpo.p_ids.length };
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
    if (/sarmento/.test(p)) return route.fulfill({ status: 400, headers: Object.assign({ 'Content-Type': 'application/json' }, cab), body: JSON.stringify({ statusCode: '404', error: 'not_found', message: 'Object not found' }) });
    return route.fulfill({ status: 200, headers: Object.assign({ 'Content-Type': 'application/pdf' }, cab), body: FUNDO });
  }
  if (p.startsWith('/rest/v1/rpc/')) { let c = {}; try { c = req.postDataJSON() || {}; } catch (e) {} return json(rpc(p.slice(13), c)); }
  if (p.startsWith('/rest/v1/')) {
    const t = p.slice(9);
    if (t === 'usuarios') return json([PERFIL]);
    if (t === 'timbrados') return json(['vmm', 'ancref', 'sarmento'].map((k, i) => ({ id: 't' + i, chave: k, nome: k, ativo: true, ordem: i, fundo_pdf: k + '/fundo.pdf', arquivo_docx: 'x.docx', config: {} })));
    if (/vnd\.pgrst\.object/.test(req.headers()['accept'] || '')) return route.fulfill({ status: 406, headers: Object.assign({ 'Content-Type': 'application/json' }, cab), body: JSON.stringify({ code: 'PGRST116', message: 'sem linhas' }) });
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
  const d = await PDFLib.PDFDocument.create(); d.addPage([612, 792]); d.addPage([612, 792]); FUNDO = Buffer.from(await d.save());
  /* conferência visual (fora do repositório): INF_TEXTO = json {blocos} e INF_FUNDO = fundo em PDF de um timbrado */
  if (process.env.INF_TEXTO) PAINEL.texto = JSON.parse(fs.readFileSync(process.env.INF_TEXTO, 'utf8'));
  if (process.env.INF_FUNDO) FUNDO = fs.readFileSync(process.env.INF_FUNDO);
  const srv = await servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/';
  const nav = await chromium.launch();
  async function contexto(opc) {
    const ctx = await nav.newContext(Object.assign({ viewport: { width: 1440, height: 900 }, acceptDownloads: true }, opc || {}));
    await ctx.route(SUPA + '/**', banco);
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, body: '' }));
    await ctx.addInitScript(semente, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, claro: !!(opc && opc.claro) });
    const page = await ctx.newPage(); const erros = [];
    page.on('pageerror', e => erros.push(String(e.message || e)));
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon|WebSocket connection/.test(m.text())) erros.push('console: ' + m.text().slice(0, 200)); });
    await page.goto(base + 'cartas.html', { waitUntil: 'load' });
    await page.waitForSelector('#clPainel', { state: 'attached', timeout: 15000 }); await page.waitForTimeout(1500);
    return { ctx, page, erros };
  }
  const foto = async (page, nome) => { if (PRINTS) { fs.mkdirSync(PRINTS, { recursive: true }); await page.screenshot({ path: path.join(PRINTS, nome + '.png') }); } };

  console.log('Computador:');
  let { ctx, page, erros } = await contexto({ deviceScaleFactor: PRINTS ? 2 : 1 });
  confere('botão "Informativo aos clientes" para o administrador', await page.isVisible('#btnInformativo'));
  await page.click('#btnInformativo'); await page.waitForSelector('#infLista .inf-tab', { timeout: 10000 });
  const txt = await page.textContent('#infCorpo');
  confere('números: e-mails, cartas, sem contato, total', /2\s*e-mails prontos/.test(txt) && /3\s*cartas a imprimir/.test(txt) && /1 com o titular falecido sem herdeiro/.test(txt) && /6\s*pessoas na lista/.test(txt), txt.slice(0, 400));
  await foto(page, '1_informativo');
  // e-mail: 1º clique pede confirmação, 2º põe na fila
  await page.click('[data-inf="email"]');
  confere('1º clique só pede a confirmação', /Confirmar: pôr 2 na fila/.test(await page.textContent('[data-inf="email"]')) && !chamadas.some(c => c[0] === 'informativo_email_enfileirar'));
  await page.click('[data-inf="email"]'); await page.waitForSelector('#infEmailMsg .inf-msg.ok', { timeout: 10000 });
  const em = chamadas.filter(c => c[0] === 'informativo_email_enfileirar').pop();
  confere('pôs na fila com quantidade e data', em && em[1].p_quantos === 2 && /T/.test(em[1].p_a_partir || ''), em);
  confere('mostra quem não entrou e o motivo', /não entraram: CARLA SOUZA \(Pediu para não receber/.test(await page.textContent('#infEmailMsg')));
  // cartas
  await page.click('[data-inf="faixa"]'); await page.waitForSelector('[data-inf-it]');
  confere('faixa das cartas pendentes (nº 3 a 5)', (await page.$$('[data-inf-it]')).length === 3 && await page.inputValue('#infDe') === '3' && await page.inputValue('#infAte') === '5');
  confere('nome com HTML aparece como texto', /<img src=x/.test(await page.textContent('#infFaixa')) && !(await page.evaluate(() => window.__xss)));
  await foto(page, '2_faixa');
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.click('[data-inf="imprimir"]')]);
  await page.waitForSelector('#infFaixaMsg .inf-msg.atencao', { timeout: 30000 });
  const pdfb = fs.readFileSync(await dl.path()); const pd = await PDFLib.PDFDocument.load(pdfb);
  if (PRINTS) fs.writeFileSync(path.join(PRINTS, 'informativo.pdf'), pdfb);
  confere('PDF com as 2 cartas que deram certo', pd.getPageCount() >= 2, pd.getPageCount());
  confere('Sarmento (timbrado que falhou) ficou fora do PDF com o motivo e desmarcado', /nº 5 ELISA PRADO/.test(await page.textContent('#infFaixaMsg')) && !(await page.isChecked('[data-inf-it="i5"]')));
  confere('registrou a impressão antes (LGPD)', chamadas.some(c => c[0] === 'impressao_cartas_registrar' && c[1].p_linhas === 3));
  // conteúdo da saudação
  const bl = await page.evaluate(() => SagaInformativoClientes._blocosPara({ identidade: 'ancref', destinatario: 'DANIEL DA SILVA' }));
  const sau = bl.find(b => /^Prezado/.test(b.texto || ''));
  confere('saudação com o nome bonito e sem linhas em branco', sau && sau.texto === 'Prezado(a) Daniel da Silva,' && /ANCREF|Honor/.test(bl[0].texto) && !bl.some(b => b.tipo === 'branco'), sau);
  // etiquetas na mesma ordem
  await page.click('[data-inf="etiquetas"]'); await page.waitForSelector('#moEtq.aberto');
  confere('etiquetas abrem com o primeiro da faixa', /Rua Inventada, 3/.test(await page.textContent('#etqPrevia')));
  await page.click('#moEtq [data-fechar="moEtq"]'); await page.waitForTimeout(300);
  // marcar impressas
  await page.click('[data-inf="marcar"][data-st="impressa"]'); await page.click('[data-inf="marcar"][data-st="impressa"]');
  await page.waitForTimeout(600);
  const mk = chamadas.filter(c => c[0] === 'informativo_marcar').pop();
  confere('marcou só as que ficaram no PDF', mk && mk[1].p_situacao === 'impressa' && mk[1].p_ids.join() === 'i3,i4', mk);
  // abas da lista
  await page.click('[data-inf-aba="sem_contato"]'); await page.waitForTimeout(500);
  confere('aba Sem contato mostra o motivo', /cadastre os herdeiros/.test(await page.textContent('#infLista')));
  confere('sem erro no console', erros.length === 0, erros);
  await ctx.close();

  console.log('Colaborador (não administrador):');
  ADMIN = false; ({ ctx, page, erros } = await contexto());
  confere('sem o botão', !(await page.isVisible('#btnInformativo')));
  await ctx.close(); ADMIN = true;

  console.log('Claro:');
  ({ ctx, page, erros } = await contexto({ claro: true, deviceScaleFactor: PRINTS ? 2 : 1 }));
  await page.click('#btnInformativo'); await page.waitForSelector('#infLista .inf-tab'); await foto(page, '3_claro');
  confere('claro sem erro', erros.length === 0, erros); await ctx.close();

  console.log('iPhone:');
  ({ ctx, page, erros } = await contexto(Object.assign({}, devices['iPhone 13'])));
  await page.click('#btnInformativo'); await page.waitForSelector('#infLista .inf-tab');
  await page.click('[data-inf="faixa"]'); await page.waitForSelector('[data-inf-it]');
  const largo = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  confere('janela cabe no celular', largo <= 1, largo);
  await foto(page, '4_iphone');
  confere('iPhone sem erro', erros.length === 0, erros);
  await ctx.close();

  if (process.argv.includes('--manual')) {
    /* print do Manual (dados inventados, marcas laranja numeradas) */
    LINHAS[2].destinatario = LINHAS[2].titular = 'ANA LIMA';
    const m = await contexto({ viewport: { width: 1920, height: 1200 } });
    await m.page.click('#btnInformativo'); await m.page.waitForSelector('#infLista .inf-tab');
    await m.page.click('[data-inf="faixa"]'); await m.page.waitForSelector('[data-inf-it]');
    await m.page.waitForTimeout(1500);
    await m.page.evaluate(sels => sels.forEach((sel, i) => { const el = document.querySelector(sel); if (!el) throw new Error('sem ' + sel); const r = el.getBoundingClientRect();
      const c = document.createElement('div'); c.style.cssText = 'position:fixed;z-index:99999;pointer-events:none;border:3px solid #ff7a00;border-radius:10px;left:' + (r.left - 5) + 'px;top:' + (r.top - 5) + 'px;width:' + (r.width + 10) + 'px;height:' + (r.height + 10) + 'px';
      const n = document.createElement('div'); n.textContent = i + 1; n.style.cssText = 'position:fixed;z-index:100000;pointer-events:none;background:#ff7a00;color:#fff;font:700 18px Arial;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;left:' + (r.right - 2) + 'px;top:' + (r.top - 22) + 'px';
      document.body.append(c, n); }), ['[data-inf="email"]', '[data-inf="faixa"]', '[data-inf="imprimir"]', '[data-inf="etiquetas"]', '[data-inf="marcar"][data-st="impressa"]', '[data-inf-aba="sem_contato"]']);
    await m.page.screenshot({ path: path.join(RAIZ, 'manual/img/informativo_clientes.jpg'), type: 'jpeg', quality: 82 });
    await m.ctx.close(); console.log('  print do Manual: manual/img/informativo_clientes.jpg');
  }
  await nav.close(); srv.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falharam');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
