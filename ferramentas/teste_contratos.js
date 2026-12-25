/* Teste do PACOTE DE CONTRATAÇÃO pela ficha (bloco 663, 24/12/2026): botão "Gerar contrato", janela, Word gerado,
   guardar na ficha e registro. Chromium + Supabase SIMULADO, dados e textos INVENTADOS (os textos reais ficam só no banco).
   node ferramentas/teste_contratos.js   (computador e iPhone; nome com HTML aparece como texto; sem erro no console) */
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
let PESSOA = { id: 'c1', nome_completo: 'Cliente <img src=x onerror="window.__xss=1"> Inventado', codigo: 'VMM-00001', cpf: null, dados_extra: {}, situacao_vital: 'vivo' };
const PROC = { id: 'pr1', codigo: 'VMM-00001-PSS', pessoa_id: 'c1', numero_processo_cnj: '00000000000000000000', responsavel_id: 'p1', excluido_logico: false, criado_em: '2026-01-01T00:00:00Z', campos: {}, fase: 'juridico' };
const PASSO = { exige: false, pode_comentar: true, pode_mudar: true, pode_tarefa: true, atual: null, historico: [], sugestao: null };

let chamadas = [], comentarios = [];
let PODE = true;
/* textos INVENTADOS, no mesmo formato da tabela contratos_textos */
const TEXTOS = { versao_textos: 1, objetos: {}, reparticoes: { '10': [['scs', '4%'], ['victor', '6%']], 'ancref:30': [['scs', '14%'], ['victor', '14%'], ['ancref', '2%']] },
  padroes: { inicio: '2000-01-01', por_sigla: { PSS: { forma: 'trib', pct: '30' } }, outro: { forma: 'exito', pct: '30' } },
  clausulas: [{ titulo: 'Do Objeto:', blocos: ['Objeto de teste: __{OBJETO}__.', '__Parágrafo Único:__ {PU_OBJETO}'] }, { titulo: 'Dos Honorários:', blocos: ['{HONORARIOS}', '{HONORARIOS_EXTRAS}'] }, { titulo: 'Repartição:', blocos: ['Assim:', '{TABELA_REPARTICAO}'] }],
  poderes: 'Poderes de teste ao __Outorgado__ para __{OBJETO}__.', pu: { vmm: 'Texto PU de teste.', ancref: 'PU ANCREF de teste.' },
  advogados: { victor: { nome: 'Advogado Um', id: 'OAB 1', qualif: 'o advogado **Advogado Um**, OAB 1' }, scs: { nome: 'Escritório Dois', id: 'CNPJ 2', qualif: '**Escritório Dois**, CNPJ 2' }, camargo: { nome: 'Advogado Três', id: 'OAB 3', qualif: 'o advogado **Advogado Três**, OAB 3' }, ancref: { nome: 'Associação Inventada', id: 'CNPJ 4', qualif: '' } },
  entidades: { vmm: { emails: 'a@exemplo.invalid', whats: '(00) 0000-0000', whats_rol: '(00) 0000-0000', contratados: ['victor'], documentos: ['rol', 'contrato', 'procuracao'], rol_extra: [], pu: 'vmm' },
    ancref: { emails: 'b@exemplo.invalid', whats: '1', whats_rol: '1', contratados: ['scs', 'victor'], documentos: ['rol', 'contrato', 'procuracao', 'ficha_filiacao', 'termo_autorizacao', 'declaracao_ciencia'], rol_extra: ['ficha ANCREF'], pu: 'ancref' } },
  rol: { pessoais: ['RG'], processuais: ['contrato'], falecido: ['óbito'] },
  textos: { preambulo: 'Preâmbulo de teste.', rol_obs: 'Obs {WHATS_ROL}', aos_cuidados: 'Fulano', procuracao_pu: 'PU procuração', herdeiros_intro: 'Eu, {linha:30}:', herdeiros_op1: 'Op 1', herdeiros_op2: 'Op 2', filiacao: ['Filiação teste'], termo: 'Termo {OBJETO}', termo_fim: 'Fim', declaracao_ciencia: [] },
  formas: [{ id: 'exito', nome: 'Êxito', caput: 'Honorários de __{PCT} ({EXT})__.', pede_pct: true }, { id: 'trib', nome: 'Tributário', caput: 'Tributário de __{PCT} ({EXT})__.', pede_pct: true }, { id: 'ext', nome: 'Iniciais + êxito', caput: 'Iniciais fixos.', pede_pct: true, extras: ['Êxito de __{PCT} ({EXT})__.'] }, { id: 'livre', nome: 'Outra', caput: '', so_admin: true }] };
const DADOS = { processo: { id: 'pr1', codigo: 'VMM-00001-PSS', tese_id: 'te1', tese: 'PSS', tese_sigla: 'PSS', contrato_modo: 'unico', timbrado_sugerido: 'vmm' },
  pessoa: { id: 'c1', nome: 'Cliente <img src=x onerror="window.__xss=1"> Inventado', cpf: '00000000191', situacao_vital: 'vivo', perfil: { profissao: 'Servidor' }, qualificacao: {}, endereco: { endereco: 'Rua Inventada, 1', cidade: 'Maceió', uf: 'AL', cep: '57000000' } },
  financeiro: { percentual_honorarios: 11.4 }, exigidos: ['Ficha financeira de teste'],
  partes: [{ pessoa_id: 'c2', nome: 'Herdeira Inventada', papel: 'Herdeiro(a)', herdeiro_de: 'Alguém', situacao_vital: 'vivo', perfil: {}, qualificacao: {}, endereco: null }] };
/* timbrado mínimo inventado (docx com corpo vazio) */
const PizZip = (() => { global.window = global; require(path.join(RAIZ, 'vendor/pizzip-3.1.6/pizzip.min.js')); const P = global.PizZip; delete global.window; return P; })();
const DOCX_BASE = (() => { const z = new PizZip();
  z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>');
  z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  z.file('word/styles.xml', '<?xml version="1.0" encoding="UTF-8"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:style w:type="paragraph" w:styleId="corpopetio"><w:name w:val="corpo"/><w:pPr><w:spacing w:after="0" w:line="324" w:lineRule="auto"/></w:pPr></w:style></w:styles>');
  z.file('word/document.xml', '<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p/><w:sectPr><w:pgSz w:w="11906" w:h="16838"/></w:sectPr></w:body></w:document>');
  return Buffer.from(z.generate({ type: 'uint8array' })); })();
const PDFLib = require(path.join(RAIZ, 'vendor/pdf-lib-1.17.1/pdf-lib.min.js'));
let FUNDO_PDF = null; /* fundo inventado do timbrado: 2 páginas A4 com um retângulo */
async function fazerFundo() { const d = await PDFLib.PDFDocument.create(); for (let i = 0; i < 2; i++) { const pg = d.addPage([595.3, 841.9]); pg.drawRectangle({ x: 0, y: 800, width: 595, height: 40, color: PDFLib.rgb(0.1, 0.2, 0.5) }); } FUNDO_PDF = Buffer.from(await d.save()); }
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
    case 'contrato_pode': return PODE;
    case 'contrato_textos': return { versao: 3, admin: true, conteudo: TEXTOS };
    case 'contrato_dados': return DADOS;
    case 'contrato_pasta': return 'pasta1';
    case 'contrato_registrar': return 'log1';
    case 'contrato_textos_salvar': return 4;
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
    if (req.method() === 'POST' && t === 'documentos') { let c = {}; try { c = req.postDataJSON() || {}; } catch (e) {} chamadas.push(['INSERT documentos', Array.isArray(c) ? c[0] : c]); return unico ? json({ id: 'doc1' }) : json([{ id: 'doc1' }]); }
    if (t === 'timbrados') l = [{ id: 't1', chave: 'vmm', nome: 'VMM', ativo: true, ordem: 1, arquivo_docx: 'vmm.docx', fundo_pdf: 'vmm_fundo.pdf', config: { fundo: { pagina_numero: { x_direita: 560, base_caixa: 820 } }, numero: { tamanho: 9 } } }, { id: 't2', chave: 'ancref', nome: 'ANCREF', ativo: true, ordem: 3, arquivo_docx: 'vmm.docx' }];
    if (req.method() === 'POST' && t === 'comentarios') { let c = {}; try { c = req.postDataJSON() || {}; } catch (e) {} const lin = Object.assign({ id: 'cm' + (comentarios.length + 1), criado_em: new Date().toISOString() }, Array.isArray(c) ? c[0] : c); comentarios.push(lin); chamadas.push(['INSERT comentarios', lin]); return json([lin]); }
    if (t === 'usuarios') l = [PERFIL];
    if (t === 'pessoas') l = [PESSOA];
    if (t === 'processos') l = [PROC];
    if (t === 'comentarios') l = comentarios.slice();
    if (unico) return l.length ? json(l[0]) : route.fulfill({ status: 406, headers: Object.assign({ 'Content-Type': 'application/json' }, cab), body: JSON.stringify({ code: 'PGRST116', message: 'sem linhas' }) });
    return json(l, { 'Content-Range': '0-' + Math.max(0, l.length - 1) + '/' + l.length });
  }
  if (p.startsWith('/storage/v1/object/timbrados/') && /\.pdf$/.test(p)) return route.fulfill({ status: 200, headers: Object.assign({ 'Content-Type': 'application/pdf' }, cab), body: FUNDO_PDF });
  if (p.startsWith('/storage/v1/object/timbrados/')) return route.fulfill({ status: 200, headers: Object.assign({ 'Content-Type': 'application/octet-stream' }, cab), body: DOCX_BASE });
  if (p.startsWith('/storage/v1/object/documentos-clientes/')) { chamadas.push(['UPLOAD', p]); return json({ Key: p.slice(19) }); }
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
async function abrir(browser, base, opc, extra) {
  chamadas = [];
  const ctx = await browser.newContext(Object.assign({ acceptDownloads: true }, opc));
  await ctx.route(SUPA + '/**', rotear);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)(?!fmoskdxgjulagedzjxxk)/, r => r.fulfill({ status: 204, body: '' }));
  await ctx.addInitScript(sessao, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, ag: Date.now() });
  const page = await ctx.newPage(); const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon|WebSocket/.test(m.text())) erros.push('console: ' + m.text()); });
  await page.goto(base + '/ficha_cliente_padrao_metalico_FINAL.html?pessoa_id=c1' + (extra || ''), { waitUntil: 'load' });
  await page.waitForFunction(() => typeof state !== 'undefined' && state.pessoaRow, null, { timeout: 20000 });
  await page.waitForTimeout(1500);
  return { ctx, page, erros };
}
(async () => {
  await fazerFundo();
  const srv = await servidor(); const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch();
  for (const [nome, opc] of [['computador', { viewport: { width: 1400, height: 900 } }], ['iPhone', devices['iPhone 13']]]) {
    console.log('\n== ' + nome);
    PODE = true;
    let { ctx, page, erros } = await abrir(browser, base, opc);
    const bt = page.locator('[data-gerar-contrato]');
    await bt.first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
    ok(await bt.first().isVisible().catch(() => false), 'botão "Gerar contrato" aparece no processo');
    await bt.first().click();
    await page.waitForSelector('#ctGerar', { timeout: 8000 }).catch(() => {});
    const janela = await page.locator('#contratoModal').innerText().catch(() => '');
    ok(/Gerar contrato/.test(janela), 'janela abre');
    ok(/<img src=x/.test(janela), 'nome com HTML aparece como texto');
    ok(await page.evaluate(() => !window.__xss), 'nada executou do nome');
    ok(await page.inputValue('#ctPct') === '11,4', 'percentual vem do Financeiro (11,4): o combinado vale sobre o padrão');
    ok(await page.inputValue('#ctForma') === 'trib', 'padrão por tipo de ação: forma do tributário escolhida sozinha (PSS)');
    ok(/Padrão de PSS: Tributário com 30%/.test(await page.locator('#ctPadraoNota').innerText().catch(() => '')), 'aviso do padrão (30%) ao lado do percentual combinado');
    ok(/onze inteiros e quatro décimos por cento/.test(await page.locator('#ctPctExt').innerText()), 'percentual por extenso');
    ok(await page.locator('#ctDocs input[value=declaracao_herdeiros]').isChecked(), 'declaração de herdeiros marcada sozinha (há herdeiros)');
    ok(/Ficha financeira de teste/.test(await page.inputValue('#ctRolExtra')), 'item próprio da tese no rol');
    ok(!(await page.locator('#ctLivreBox').isVisible()), 'cláusula escrita à mão só aparece na forma "Outra"');
    const caixa = await page.locator('#contratoModal .ct-caixa').boundingBox(), vp = page.viewportSize();
    ok(caixa && caixa.x >= 0 && caixa.x + caixa.width <= vp.width + 1, 'janela cabe na largura da tela');
    await page.fill('#ctObjeto', 'objeto de teste');
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }).catch(() => null), page.click('#ctGerar')]);
    await page.waitForSelector('#ctMsg .ct-ok, #ctMsg .ct-erro', { timeout: 15000 }).catch(() => {});
    const msg = await page.locator('#ctMsg').innerText().catch(() => '');
    ok(/Pacote gerado/.test(msg) && /guardado na ficha/.test(msg), 'mensagem: gerado e guardado (' + msg.replace(/\s+/g, ' ').slice(0, 160) + ')');
    ok(!!dl, 'Word baixado');
    if (dl) {
      const f = await dl.path(); const z = new PizZip(fs.readFileSync(f)); const x = z.file('word/document.xml').asText();
      ok(/Cliente &lt;img src=x onerror=&quot;window.__xss=1&quot;&gt; Inventado/.test(x), 'Word: nome escapado no XML');
      ok(!/Contratante: Herdeira/.test(x), 'Word: titular vivo assina sozinho (a herdeira fica desmarcada)');
      ok(/onze inteiros e quatro décimos por cento/.test(x), 'Word: honorários por extenso');
      ok((x.match(/pageBreakBefore/g) || []).length === 3, 'Word: 4 documentos (3 quebras de página)');
      ok(/w:highlight w:val="yellow"/.test(x), 'Word: o que falta sai destacado');
      ok(/line="240"/.test(z.file('word/styles.xml').asText()), 'Word: entrelinha simples no VMM');
    }
    ok(chamadas.some(c => c[0] === 'UPLOAD'), 'arquivo subiu para a pasta do cliente');
    const ins = chamadas.find(c => c[0] === 'INSERT documentos');
    ok(ins && ins[1].pasta_id === 'pasta1' && ins[1].processo_id === 'pr1', 'documento registrado na pasta Documentos processuais');
    const rg = chamadas.find(c => c[0] === 'contrato_registrar');
    ok(rg && rg[1].p_documento_id === 'doc1' && rg[1].p_contratantes === 1, 'Registro de atividades (contrato_registrar)');
    /* PDF: o mesmo pacote por cima do fundo em PDF do timbrado */
    chamadas = [];
    ok(await page.inputValue('#ctFormato') === 'docx', 'formato começa em Word');
    await page.selectOption('#ctFormato', 'ambos');
    await page.selectOption('#ctForma', 'ext');
    const dls = []; const ouvir = d => dls.push(d); page.on('download', ouvir);
    await page.click('#ctGerar');
    await page.waitForFunction(() => { const m = document.querySelector('#ctMsg'); return m && /\.pdf/.test(m.innerText) || (m && m.querySelector('.ct-erro')); }, null, { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(800); page.off('download', ouvir);
    const msg2 = await page.locator('#ctMsg').innerText().catch(() => '');
    ok(/\.docx/.test(msg2) && /\.pdf/.test(msg2) && /guardado na ficha/.test(msg2), 'Word e PDF: os dois gerados e guardados (' + msg2.replace(/\s+/g, ' ').slice(0, 200) + ')');
    const dpdf = dls.find(d => /\.pdf$/.test(d.suggestedFilename()));
    ok(dls.length === 2 && !!dpdf, 'Word e PDF baixados (' + dls.map(d => d.suggestedFilename()).join(', ') + ')');
    const ddoc = dls.find(d => /\.docx$/.test(d.suggestedFilename()));
    if (ddoc) {
      const x2 = new PizZip(fs.readFileSync(await ddoc.path())).file('word/document.xml').asText().replace(/<[^>]+>/g, '');
      ok(/Iniciais fixos\./.test(x2) && /Parágrafo Quinto:\s*Êxito de 11,4% \(onze inteiros/.test(x2) && !/\{PCT\}|\{EXT\}/.test(x2), 'Word: "iniciais + êxito" traz o parágrafo do êxito com o percentual por extenso');
    }
    if (dpdf) {
      const doc = await PDFLib.PDFDocument.load(fs.readFileSync(await dpdf.path()));
      ok(doc.getPageCount() >= 4, 'PDF: ' + doc.getPageCount() + ' páginas (4 documentos)');
      const pg = doc.getPage(0); ok(Math.abs(pg.getWidth() - 595.3) < 1 && Math.abs(pg.getHeight() - 841.9) < 1, 'PDF: página do tamanho do fundo do timbrado');
    }
    const insP = chamadas.filter(c => c[0] === 'INSERT documentos');
    ok(insP.length === 2 && insP.some(c => c[1].tipo_documento === 'pdf' && /\.pdf$/.test(c[1].nome_arquivo)), 'PDF guardado na ficha como PDF');
    ok(chamadas.filter(c => c[0] === 'contrato_registrar').length === 1, 'um registro só para o pacote');
    /* ANCREF: confirmação e declaração de ciência fora sem texto */
    await page.selectOption('#ctTimbrado', 'ancref');
    ok(await page.locator('#ctDocs input[value=declaracao_ciencia]').isDisabled(), 'ANCREF: declaração de ciência desligada sem texto');
    ok(/fica de fora/.test(await page.locator('#ctDocsAviso').innerText()), 'ANCREF: aviso da declaração de ciência');
    ok(await page.locator('[data-ct-rep]').count() === 2, 'ANCREF: repartição com os dois contratados');
    await page.fill('#ctPct', '30');
    const repV = await page.$$eval('[data-ct-rep]', l => l.map(i => i.getAttribute('data-ct-rep') + '=' + i.value).join(' '));
    ok(repV === 'scs=14 victor=14 ancref=2', 'ANCREF 30%: 14% + 14% + 2% para a ANCREF (' + repV + ')');
    ok(/Soma: 30%/.test(await page.locator('#ctRepSoma').innerText()), 'ANCREF 30%: a soma confere');
    ok(await page.inputValue('#ctFormato') === 'docx' && await page.locator('#ctFormato option[value=pdf]').isDisabled() && /fundo em PDF/.test(await page.locator('#ctFormatoNota').innerText()), 'timbrado sem fundo em PDF: só Word, com o motivo');
    if (nome === 'computador') await page.screenshot({ path: '/tmp/claude-0/s/264123685177/scratchpad/ct/janela_contrato.png' }).catch(() => {});
    await page.click('#ctGerar');
    await page.waitForTimeout(500);
    ok(await page.locator('text=Sim, ele pediu').count() > 0, 'ANCREF pede confirmação antes de gerar');
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    await page.evaluate(() => SagaContratos.textos()); await page.waitForSelector('#ctSalvarTextos', { timeout: 5000 }).catch(() => {});
    ok(await page.locator('[data-cl-b]').count() === 3, 'Textos do contrato: uma caixa por cláusula');
    await page.fill('[data-cl-b="0"]', 'Texto novo com — travessão');
    await page.click('#ctSalvarTextos'); await page.waitForTimeout(300);
    ok(/travessão/.test(await page.locator('#ctMsg').innerText()), 'Textos: recusa travessão');
    await page.fill('[data-cl-b="0"]', 'Primeiro parágrafo.\n\nSegundo parágrafo.');
    await page.click('#ctSalvarTextos'); await page.waitForTimeout(500);
    const sv = chamadas.find(c => c[0] === 'contrato_textos_salvar');
    ok(sv && sv[1].p_versao_base === 3 && sv[1].p_conteudo.clausulas[0].blocos.length === 2, 'Textos: salva versão nova com os parágrafos separados');
    ok(!erros.length, 'sem erro no console ' + erros.join(' | '));
    await ctx.close();

    /* link do conector contrato_da_ficha (bloco 664): &contrato=1 abre a janela sozinha */
    ({ ctx, page, erros } = await abrir(browser, base, opc, '&processo_id=pr1&contrato=1'));
    await page.waitForSelector('#ctGerar', { timeout: 8000 }).catch(() => {});
    ok(await page.locator('#ctGerar').isVisible().catch(() => false), 'link do conector (&contrato=1) abre a janela "Gerar contrato" sozinho');
    ok(!/contrato=1/.test(page.url()) && /processo_id=pr1/.test(page.url()), 'a marca &contrato=1 sai do endereço (F5 não abre de novo)');
    ok(!erros.length, 'link do conector: sem erro no console ' + erros.join(' | '));
    await ctx.close();

    PODE = false;
    ({ ctx, page, erros } = await abrir(browser, base, opc));
    await page.waitForTimeout(800);
    ok(!(await page.locator('[data-gerar-contrato]').count()), 'sem a permissão, o botão não aparece');
    await ctx.close();
    ({ ctx, page, erros } = await abrir(browser, base, opc, '&processo_id=pr1&contrato=1'));
    await page.waitForTimeout(800);
    ok(!(await page.locator('#ctGerar').count()) && !/contrato=1/.test(page.url()), 'link do conector sem a permissão: a janela não abre e a marca sai do endereço');
    await ctx.close();
  }
  await browser.close(); srv.close();
  console.log(falhas ? '\nFALHOU: ' + falhas : '\nTUDO CERTO');
  process.exit(falhas ? 1 : 0);
})();
