/* Teste das CARTAS: FILA (24/12/2026, bloco 659) e LOTES (23/12/2026) no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_cartas_lotes.js [--prints pasta]
   Confere: vista "Lotes por tese", Montar lote (conferir e criar), Imprimir de N a M (PDF com carta + informativo + espelho;
   quem falha sai do PDF com o motivo), etiquetas na ordem do lote, Confirmar com desmarcadas, "Todas as cartas" filtrada pelo lote,
   Fila: Imprimir 50 (separa, prepara o rodízio, marca Em produção, devolve as falhas), Deixei nos Correios, listas de espera,
   Números e contatos, páginas pelo banco; na ficha: Enviar carta por tese, um endereço por vez, retorno da carta;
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
const ANC = 'id-ancref', SCS = 'id-scs', VMM = 'id-vmm';
const IDENTS = [{ id: ANC, nome: 'ANCREF', chave: 'ANCREF', assinatura: 'Equipe de Atendimento' }, { id: SCS, nome: 'Sarmento, Camargo e Sarmento', chave: 'SCS' }, { id: VMM, nome: 'Victor Morais Advocacia', chave: 'VMM' }];
const CONTATOS = [{ id: 'c1', identidade_id: ANC, tipo: 'whatsapp', valor: '82900000001', ordem: 1 }, { id: 'c2', identidade_id: ANC, tipo: 'email', valor: 'contato@exemplo.invalid', ordem: 1 }, { id: 'c3', identidade_id: ANC, tipo: 'site', valor: 'exemplo.invalid', ordem: 1 },
  { id: 'c4', identidade_id: ANC, tipo: 'endereco', valor: 'Av. Exemplo, 100, Maceió/AL', ordem: 1 }, { id: 'a1', identidade_id: ANC, tipo: 'atendimento', nome: 'Colaboradora Um <b>x</b>', valor: '82900000011', ordem: 1, cartas: 50 }, { id: 'a2', identidade_id: ANC, tipo: 'atendimento', nome: 'Colaboradora Dois', valor: '82900000022', ordem: 2, cartas: 0 }];
const PAINEL = { config: { rodizio: 50, sem_resposta_dias: 30, identidade_padrao: ANC }, identidades: IDENTS, contatos: CONTATOS, teses: [{ tese_id: TESE.id, tese: 'PSS', prontas: 120, espera: { sem_espelho: 4, problema: 1 }, em_producao: 2, impressa: 7, sem_resposta: 3, a_conferir: 5 }] };
let TIMB = null;
const FILA = ITENS.map(i => ({ id: i.id, status: 'a_enviar', lote_id: 'lote1', num_lote: i.num, origem_endereco: 'ficha', destinatario: i.destinatario, logradouro: i.logradouro, numero: i.numero, complemento: '', bairro: 'Centro', cidade: 'Maceió', uf: 'AL', cep: '57000000', criado_em: new Date().toISOString(),
  pessoa_id: i.pessoa_id, processo_id: i.processo_id, pessoa: { id: i.pessoa_id, nome_completo: i.cliente, codigo: i.codigo }, cpf: i.cpf, processo: { id: i.processo_id, numero_processo_cnj: i.processo, valor_precatorio_origem: i.valor, campos: {}, tese_id: TESE.id, tese: TESE } })).reverse();
const MODELO = { id: 'm1', tese_id: null, identidade_id: null, titulo: 'Modelo padrão', ativo: true, corpo: '<p>Maceió, {data_hoje}.</p><p>Prezado(a) {nome},</p><p>Escrevemos sobre o processo {processo}, do tipo {tipo_acao}, para explicar com calma a possibilidade de recuperar valores descontados. Esta carta foi preparada pela <strong>{escritorio}</strong>, atendimento de {atendente} no WhatsApp <strong>{whatsapp}</strong>, e traz junto o informativo da tese e o espelho do tribunal com os dados do seu processo, para o senhor ou a senhora conferir.</p><p><b>Atenciosamente,</b></p>' };
const INFO = { id: 'i1', tese_id: null, caminho: 'padrao/1-informativo.pdf', nome_arquivo: 'Informativo PSS.pdf', paginas: 2, tamanho_bytes: 1000 };
let PDFS = {};
async function pdf(pags, txt) { const d = await PDFLib.PDFDocument.create(); const f = await d.embedFont(PDFLib.StandardFonts.Helvetica); for (let i = 0; i < pags; i++) d.addPage([595, 842]).drawText(txt + ' ' + (i + 1), { x: 50, y: 700, size: 20, font: f }); return Buffer.from(await d.save()); }
const chamadas = [];
let ENVIAR = [];
const PESSOA = { id: 'pes1', nome_completo: XSS, codigo: 'VMM-00001', cpf: null, dados_extra: {}, situacao_vital: 'vivo' };
const PROC = { id: 'pr1', codigo: 'VMM-00001-PSS', pessoa_id: 'pes1', numero_processo_cnj: '00000000000000000000', responsavel_id: 'p1', excluido_logico: false, criado_em: '2026-01-01T00:00:00Z', campos: {}, fase: 'captacao', tese_id: TESE.id };
const ctt = (id, valor, pos) => ({ id, pessoa_id: 'pes1', alvo_id: null, tipo: 'endereco', valor, fonte: 'Data Solution', status_id: null, criado_em: '2026-12-01T12:00:00Z', posicao: pos, ativo: true });
const CONTS = [ctt('e1', 'R NOVA, 5 - CENTRO - NATAL/RN - 59000-000 <i>x</i>', 1), ctt('e2', 'R VELHA, 9 - CENTRO - NATAL/RN - 59000-000', 2), ctt('e3', 'R ANTIGA, 1 - NATAL', 3)];
const FICHA = { dias: 30, nao_enviar: false, identidades: IDENTS, enderecos: [{ id: 'e1', confiavel: true }, { id: 'e2', confiavel: true }, { id: 'e3', confiavel: true }], processos: [{ id: 'pr1', codigo: 'VMM-00001-PSS', tese_id: TESE.id, tese: 'PSS' }, { id: 'pr2', codigo: 'VMM-00001-GER', tese_id: null, tese: null }],
  cartas: [{ id: 'k1', contato_id: 'e1', status: 'enviada', tese_id: TESE.id, tese: 'PSS', sigla: 'PSS', enviada_em: '2026-10-01T12:00:00Z' }] };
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
    case 'cartas_fila_painel': return PAINEL;
    case 'cartas_imprimir_fila': return { lote_id: 'lote9', nome: 'PSS · Lote 9', total: 3 };
    case 'cartas_lote_preparar': return { ok: true, atendimento: 2 };
    case 'cartas_lote_devolver': return { voltaram: corpo.p_itens.length };
    case 'cartas_levar_correios': return { mudou: 7 };
    case 'cartas_contato_salvar': return { id: 'novo' };
    case 'cartas_config_salvar': return PAINEL.config;
    case 'cartas_conferir': return { mudou: 1 };
    case 'cartas_enviar': return ENVIAR.shift() || { ok: true, id: 'nova', tese: 'PSS' };
    case 'cartas_tentar_de_novo': return { ok: true, n: 1 };
    case 'cartas_retorno': return { ok: true };
    case 'cartas_ficha': return FICHA;
    case 'cartas_listar': { const q = corpo.p, l = FILA.filter(x => (!q.lote || x.lote_id === q.lote)).sort((a, b) => q.lote ? a.num_lote - b.num_lote : 0); return { total: q.lote ? l.length : 180, contagem: { a_enviar: 170, enviada: 10 }, teses: [TESE], linhas: l.slice(0, q.limite) }; }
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
    if (/timbrado/.test(p)) return route.fulfill({ status: 200, headers: Object.assign({ 'Content-Type': 'application/pdf' }, cab), body: PDFS.fundo });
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
    if (t === 'timbrados') return json(['vmm', 'ancref', 'sarmento'].map((k, i) => ({ id: 't' + i, chave: k, nome: k, ativo: true, padrao: !i, ordem: i, fundo_pdf: 'timbrado-' + k + '.pdf', arquivo_docx: 'x.docx', config: {} })));
    if (t === 'pessoas' || t === 'processos' || t === 'localizacao_contatos') { const l = t === 'pessoas' ? [PESSOA] : t === 'processos' ? [PROC] : CONTS; return json(/vnd\.pgrst\.object/.test(req.headers()['accept'] || '') ? l[0] : l); }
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
  PDFS = { info: await pdf(2, 'Informativo'), espelho: await pdf(1, 'Espelho'), fundo: await pdf(1, ' ') };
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
  confere('abre em "Fila e lotes" (sem a barra e a tabela)', await page.isVisible('#clPainel') && !(await page.isVisible('.tabela-wrap')) && !(await page.isVisible('.barra')));
  confere('cartão do lote com o nome e a próxima', /PSS · Lote 1/.test(await page.textContent('#clPainel')) && /Próxima a imprimir: nº 1/.test(await page.textContent('#clPainel')));
  await foto(page, '1_lotes');
  // FILA: imprimir 50
  await page.waitForFunction(() => /120/.test((document.querySelector('[data-tese-fila]') || {}).textContent || ''), null, { timeout: 5000 }).catch(() => {}); /* o número sobe contando */
  const fila = await page.textContent('[data-tese-fila]');
  confere('cartão da fila: prontas, esperas, correios, próximo endereço', /120/.test(fila) && /falta o espelho do tribunal/.test(fila) && /prontas para os Correios/.test(fila) && /próximo endereço/.test(fila) && /antigas a conferir/.test(fila), fila);
  confere('botão Imprimir 50', (await page.textContent('[data-cl="imprimir-fila"]')).trim() === 'Imprimir 50');
  await page.click('[data-cl="imprimir-fila"]'); await page.waitForTimeout(400);
  confere('ANCREF vem primeiro, com Sarmento e Victor Morais', (await page.$$eval('#clIdent option', o => o.map(x => x.textContent))).join('|') === 'ANCREF|Sarmento, Camargo e Sarmento|Victor Morais Advocacia' && await page.inputValue('#clIdent') === ANC);
  confere('rodízio entre 2 números', /Rodízio entre 2 números/.test(await page.textContent('#clAtend')) && /50 cartas seguidas/.test(await page.textContent('#clAtendObs')));
  await page.selectOption('#clIdent', SCS); confere('Sarmento sem colaboradora: só os oficiais', /Só os números oficiais/.test(await page.textContent('#clAtend'))); await page.selectOption('#clIdent', ANC);
  await foto(page, '1b_imprimir_fila');
  ITENS.forEach((x, i) => { x.atendimento = { nome: 'Colaboradora Um', valor: '82900000011' }; });
  { const [d0] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.click('#clGerar')]); await page.waitForSelector('#clImpRes .cl-msg.ok', { timeout: 30000 }); if (PRINTS) fs.copyFileSync(await d0.path(), path.join(PRINTS, 'cartas_fila.pdf')); }
  const ult = n => chamadas.filter(c => c[0] === n).pop();
  confere('separou 50 da tese pela ANCREF', (x => x && x[1].p_quantos === 50 && x[1].p_tese === TESE.id && x[1].p_identidade === ANC)(ult('cartas_imprimir_fila')), ult('cartas_imprimir_fila'));
  confere('preparou o rodízio antes', (x => x && x[1].p_lote === 'lote9' && x[1].p_atendimento === null)(ult('cartas_lote_preparar')), ult('cartas_lote_preparar'));
  confere('marcou Em produção, sem as que falharam', (x => x && x[1].p_status === 'em_producao' && x[1].p_fora.join() === 'f2,f3')(ult('cartas_lote_marcar')), ult('cartas_lote_marcar'));
  confere('devolveu as que falharam com o motivo', (x => x && x[1].p_itens.map(i => i.id).join() === 'f2,f3' && x[1].p_itens.every(i => i.motivo))(ult('cartas_lote_devolver')), ult('cartas_lote_devolver'));
  confere('aviso: voltaram para a fila', /voltaram para a fila/.test(await page.textContent('#clImpRes')));
  await foto(page, '1c_resultado_fila');
  await page.click('#clImprimir [data-cl-fechar]'); await page.waitForTimeout(500);
  chamadas.splice(0, chamadas.length);
  // Deixei nos Correios
  await page.click('[data-cl="correios"]'); await page.waitForTimeout(500);
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].filter(x => x.textContent.trim() === 'Marcar como enviadas' && x.offsetParent).pop(); if (b) b.click(); }); await page.waitForTimeout(500);
  confere('Deixei nos Correios marca as prontas da tese', chamadas.some(c => c[0] === 'cartas_levar_correios' && c[1].p_tese === TESE.id));
  // Números e contatos
  await page.click('[data-cl="numeros"]'); await page.waitForTimeout(400);
  confere('contatos: colaboradoras e oficiais, HTML como texto', await page.inputValue('#clNLista [data-ct="a1"] [data-n]') === 'Colaboradora Um <b>x</b>' && await page.inputValue('#clNLista [data-ct="c1"] [data-v]') === '(82) 9 0000-0001');
  await foto(page, '1d_numeros');
  await page.click('[data-novo="atendimento"]'); await page.fill('#clNLista [data-ct=""] [data-n]', 'Colaboradora Três'); await page.locator('#clNLista [data-ct=""] [data-v]').pressSequentially('82900000033');
  confere('telefone com máscara ao digitar', await page.inputValue('#clNLista [data-ct=""] [data-v]') === '(82) 9 0000-0033', await page.inputValue('#clNLista [data-ct=""] [data-v]'));
  await page.click('#clNLista [data-ct=""] [data-salvar]'); await page.waitForTimeout(400);
  confere('salvou a colaboradora', (x => x && x[1].p_tipo === 'atendimento' && x[1].p_nome === 'Colaboradora Três' && x[1].p_identidade === ANC && x[1].p_ativo === true)(ult('cartas_contato_salvar')), ult('cartas_contato_salvar'));
  await page.click('#clNumeros [data-cl-fechar]'); await page.waitForTimeout(500);
  // lista de espera
  await page.click('[data-cl="lista"][data-tipo="sem_espelho"]'); await page.waitForTimeout(700);
  confere('"falta o espelho" abre a lista com o filtro', (x => x && x[1].p.tipo === 'sem_espelho' && x[1].p.tese === TESE.id && x[1].p.status === 'a_enviar')(ult('cartas_listar')) && /Falta o espelho/.test(await page.textContent('#pillsStatus')), ult('cartas_listar'));
  confere('páginas do banco (180 cartas)', /de 180/.test(await page.textContent('#cartasPag')), await page.textContent('#cartasPag'));
  await page.click('[data-cl-vista="lotes"]'); await page.waitForTimeout(500);
  chamadas.splice(0, chamadas.length);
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
  const mc = chamadas.filter(c => c[0] === 'cartas_lote_marcar').pop();
  confere('marcar: impressa, faixa 1-3, fora f2 e f3', mc && mc[1].p_status === 'impressa' && mc[1].p_de === 1 && mc[1].p_ate === 3 && (mc[1].p_fora || []).join() === 'f2,f3', mc && mc[1]);
  // ver na lista
  await page.click('[data-cl="ver"]'); await page.waitForTimeout(600);
  const ord = await page.$$eval('#tbCartas tr[data-id]', l => l.map(x => x.dataset.id));
  confere('"Ver na lista" mostra o lote na ordem do número', ord.join() === 'f1,f2,f3', ord);
  confere('a tabela mostra "Lote · nº"', /PSS · Lote 1 · nº 2/.test(await page.textContent('#tbCartas')));
  confere('nome com HTML como texto na tabela', (await page.textContent('#tbCartas')).includes('<img'));
  await foto(page, '5_lista_do_lote');
  FILA.find(x => x.id === 'f2').problema = 'não foi possível abrir o espelho'; await page.click('#pillsStatus [data-st="a_enviar"]'); await page.waitForTimeout(600);
  confere('motivo da falha na lista', /não foi possível abrir o espelho/.test(await page.textContent('#tbCartas')));
  await page.click('[data-ck="f2"]'); await page.click('#btnDeNovo'); await page.waitForTimeout(500);
  confere('Tentar de novo só com a que falhou', chamadas.some(c => c[0] === 'cartas_tentar_de_novo' && c[1].p_ids.join() === 'f2'));
  // herdeiro do titular falecido (bloco 662): nunca sai com o texto do titular
  ITENS[0].herdeiro = true; ITENS[0].cliente = 'Titular Falecido';
  const gerar = async (espera) => { await page.click('[data-cl-vista="lotes"]'); await page.waitForTimeout(500); await page.click('[data-cl="imprimir"]'); await page.waitForTimeout(400); await page.fill('#clAteN', '1');
    const dl = espera ? page.waitForEvent('download', { timeout: 30000 }) : null; await page.click('#clGerar'); const d = dl ? await dl : null; await page.waitForFunction(() => document.querySelector('#clImpRes .cl-msg, #clImpRes .cl-lista, #clImpRes li, #clImpRes table'), null, { timeout: 15000 }); await page.waitForTimeout(500);
    const t = await page.textContent('#clImpRes'); await page.click('#clImprimir [data-cl-fechar]'); await page.waitForTimeout(500); return { t, d }; };
  const semTexto = await gerar(false);
  confere('herdeiro sem texto próprio: não imprime e diz o motivo', /falta o texto da carta para herdeiros/.test(semTexto.t), semTexto.t);
  await page.click('#btnModelos'); await page.waitForTimeout(700);
  await page.selectOption('#modIdent', ANC); await page.selectOption('#modPara', 'herdeiro'); await page.waitForTimeout(300);
  confere('modelo do herdeiro começa vazio (não copia o do titular)', (await page.inputValue('#modCorpo')).replace(/<[^>]+>/g, '').trim() === '');
  await page.evaluate(() => { document.querySelector('#modCorpo').value = '<p>Prezado(a) <b>{nome}</b>,</p><p>Família de {cliente}.</p>'; });
  await foto(page, '5b_modelo_herdeiro');
  const [req] = await Promise.all([page.waitForRequest(r => /cartas_modelos/.test(r.url()) && r.method() === 'POST'), page.click('#modSalvar')]);
  const corpoReq = [].concat(req.postDataJSON())[0];
  confere('salvar grava só o texto do herdeiro e mantém o do titular', /Família de/.test(corpoReq.corpo_herdeiro) && corpoReq.corpo === MODELO.corpo && corpoReq.identidade_id === ANC, corpoReq);
  MODELO.corpo_herdeiro = '<p>Prezado(a) <b>{nome}</b>,</p><p>Família de {cliente}.</p>';
  await page.waitForTimeout(400); await page.click('#moModelos .md-rod [data-fechar]'); await page.waitForTimeout(600);
  await page.evaluate(() => { const o = window.textoHerdeiro; window.__her = 0; window.textoHerdeiro = function () { window.__her++; return o.apply(this, arguments); }; });
  const comTexto = await gerar(true);
  confere('herdeiro com texto próprio: sai o PDF com o texto dele', !!comTexto.d && !/falta o texto/.test(comTexto.t) && await page.evaluate(() => window.__her) === 1, comTexto.t);
  if (PRINTS) fs.copyFileSync(await comTexto.d.path(), path.join(PRINTS, 'herdeiro.pdf'));
  delete ITENS[0].herdeiro;
  confere('sem erro no console', erros.length === 0, erros);
  await ctx.close();

  console.log('Ficha (Localização):');
  for (const [rot, op] of [['computador', {}], ['iPhone', Object.assign({}, devices['iPhone 13'])]]) {
    const c2 = await nav.newContext(op); await c2.route(SUPA + '/**', banco); await c2.route(/^https?:\/\/(?!127\.0\.0\.1)(?!fmoskdxgjulagedzjxxk)/, r => r.fulfill({ status: 204, body: '' }));
    await c2.addInitScript(semente, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, claro: rot === 'iPhone' });
    const f = await c2.newPage(), er = []; f.on('pageerror', e => er.push(e.message)); chamadas.splice(0, chamadas.length);
    await f.goto(base + 'ficha_cliente_padrao_metalico_FINAL.html?pessoa_id=pes1&aba=localizacao', { waitUntil: 'load' });
    await f.waitForSelector('.loc2-contato', { timeout: 20000 }); await f.waitForTimeout(600);
    const txt = await f.textContent('#localizationViewRoot');
    confere(rot + ': selo Carta enviada em 01/10/2026 · PSS', /Carta enviada em 01\/10\/2026/.test(txt), txt.slice(0, 300));
    confere(rot + ': só o 2º endereço é o próximo', await f.locator('.loc2-ct.proximo').count() === 1 && /VELHA/.test(await f.locator('.loc2-contato', { has: f.locator('.loc2-ct.proximo') }).textContent()));
    if (PRINTS) await f.locator('.loc2-ct.proximo').scrollIntoViewIfNeeded().then(() => foto(f, '8_ficha_' + rot));
    ENVIAR = [{ confirmar: 'Já foi uma carta.' }];
    await f.click('[data-l="carta"][data-id="e2"]'); await f.waitForSelector('#loc2CtProc');
    confere(rot + ': janela pergunta a tese e quem assina', (await f.$$eval('#loc2CtProc option', o => o.length)) === 1 && await f.inputValue('#loc2CtIdent') === ANC);
    await foto(f, '9_enviar_' + rot);
    await f.click('#loc2Janela [data-salvar]'); await f.waitForTimeout(400);
    confere(rot + ': pede o OK antes de repetir', /Já foi uma carta/.test(await f.textContent('#loc2CtMsg')));
    await f.click('#loc2Janela [data-salvar]'); await f.waitForTimeout(700);
    const en = chamadas.filter(c => c[0] === 'cartas_enviar');
    confere(rot + ': mandou o endereço, o processo e o OK', en.length === 2 && en[1][1].p_contato === 'e2' && en[1][1].p_processo === 'pr1' && en[0][1].p_confirmar === false && en[1][1].p_confirmar === true && !(await f.$('#loc2Janela')), en);
    ENVIAR = [{ separar: true, sugestao: { logradouro: 'R ANTIGA', numero: '1', cidade: 'NATAL' } }];
    await f.click('[data-l="carta"][data-id="e3"]'); await f.click('#loc2Janela [data-salvar]'); await f.waitForTimeout(500);
    confere(rot + ': endereço incompleto abre para completar, com a sugestão', await f.$$eval('#loc2Janela input', i => i.some(x => x.value === 'R ANTIGA')));
    await f.click('#loc2Janela [data-fechar]');
    await f.click('[data-l="ct-devolvida"]'); await f.fill('#loc2CtObs', 'mudou-se'); await f.click('#loc2Janela [data-salvar]'); await f.waitForTimeout(500);
    confere(rot + ': retorno gravado', chamadas.some(c => c[0] === 'cartas_retorno' && c[1].p_carta === 'k1' && c[1].p_status === 'devolvida' && c[1].p_obs === 'mudou-se'));
    confere(rot + ': nada executou e sem erro', !(await f.evaluate(() => window.__xss)) && !er.length, er);
    await c2.close();
  }

  if (ARGS.includes('--manual')) {
    /* print do Manual (1920x1200, dados inventados, marcas laranja numeradas) */
    const m = await contexto({ viewport: { width: 1920, height: 1200 } });
    await m.page.waitForTimeout(2000); /* espera as entradas e o número terminarem */
    const marcar = async (seletores) => m.page.evaluate(sels => { sels.forEach((sel, i) => { const el = document.querySelector(sel); if (!el) return; const r = el.getBoundingClientRect();
      const c = document.createElement('div'); c.style.cssText = 'position:fixed;z-index:99999;pointer-events:none;border:3px solid #ff7a00;border-radius:10px;left:' + (r.left - 5) + 'px;top:' + (r.top - 5) + 'px;width:' + (r.width + 10) + 'px;height:' + (r.height + 10) + 'px';
      const n = document.createElement('div'); n.textContent = i + 1; n.style.cssText = 'position:fixed;z-index:99999;pointer-events:none;background:#ff7a00;color:#fff;font:700 18px Arial;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;left:' + (r.right - 2) + 'px;top:' + (r.top - 22) + 'px';
      document.body.append(c, n); }); }, seletores);
    await marcar(['#clVista', '[data-cl="numeros"]', '[data-cl="imprimir-fila"]', '[data-cl="correios"]', '[data-cl="etiquetas"]', '[data-cl="confirmar"]']);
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
