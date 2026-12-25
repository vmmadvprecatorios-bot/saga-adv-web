/* Teste do "PDF ou foto para Word" do Editor de PDF (25/12/2026). Chromium + Supabase SIMULADO, documentos INVENTADOS
   (ferramentas/fixtures_pdf_para_word.js): PDF de texto (título, parágrafos, listas, citação, tabela, cabeçalho e
   rodapé), o mesmo PDF ESCANEADO (só imagem) e uma FOTO torta. Confere a organização, o Word gerado (estrutura do
   .docx) e a conversão do Word de volta para PDF pelo saga_word_pdf.js (aparência).
   node ferramentas/teste_pdf_para_word.js [--prints <pasta>] [--manual] [--so=texto|scan|foto|tela]   (computador e iPhone) */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const FX = require('./fixtures_pdf_para_word.js');
const RAIZ = path.resolve(__dirname, '..');
const SUPA = 'https://fmoskdxgjulagedzjxxk.supabase.co';
const ARGS = process.argv.slice(2);
const PRINTS = ARGS.includes('--prints') ? ARGS[ARGS.indexOf('--prints') + 1] : null;
const SO = (ARGS.find(a => a.startsWith('--so=')) || '').slice(5);
const quer = k => !SO || SO.split(',').includes(k);
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.mjs': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.txt': 'text/plain', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.wasm': 'application/wasm', '.gz': 'application/gzip' };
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
const PizZip = (() => { global.window = global; require(path.join(RAIZ, 'vendor/pizzip-3.1.6/pizzip.min.js')); const P = global.PizZip; delete global.window; return P; })();
let chamadas = [];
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
/* PNG 1x1 branco (o print colado) */
const PNG_PEQ = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';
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
  page.on('securitypolicyviolation', e => erros.push('CSP: ' + e));
  await page.goto(base + '/editor_pdf.html' + (extra || ''), { waitUntil: 'load' });
  await page.waitForFunction(() => window.SagaPdfParaWord && document.querySelector('#cartoes .cartao'), null, { timeout: 20000 });
  await page.waitForTimeout(600);
  return { ctx, page, erros };
}
/* lê e organiza dentro da página; devolve o resumo dos blocos */
async function converter(page, arquivos, op) {
  return page.evaluate(async ({ arquivos, op }) => {
    const itens = arquivos.map(a => ({ file: new File([Uint8Array.from(atob(a.b64), c => c.charCodeAt(0))], a.nome, { type: a.tipo }), rot: a.rot || 0 }));
    const r = await SagaPdfParaWord.ler(itens, { imagens: !!op.imagens });
    const dbg = op.dbg ? r.paginas[0].linhas.map(L => [Math.round(L.x0), Math.round(L.x1), Math.round(L.y), +L.s.toFixed(1), L.texto.slice(0, 30)]) : null;
    const org = SagaPdfParaWord.organizar(r.paginas, op);
    const bytes = await SagaPdfParaWord.docx(org);
    let b = ''; for (let i = 0; i < bytes.length; i += 0x8000) b += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    const res = org.blocos.map(B => ({ tipo: B.tipo, pag: B.pag, titulo: !!B.titulo, nivel: B.nivel, alin: B.alin, recuo: Math.round(B.recuo || 0), primeira: Math.round(B.primeira || 0), lista: B.lista ? B.lista.fmt + ':' + B.lista.id + ':' + B.lista.inicio : null,
      texto: B.runs ? B.runs.map(x => x.br ? '\n' : x.t).join('') : null, cols: B.cols ? B.cols.length : 0, linhas: B.linhas ? B.linhas.map(l => l.cel.map(c => c ? c.map(x => x.t).join('').trim() : '')) : null, novaPagina: !!B.novaPagina, continua: !!B.continua }));
    return { dbg, blocos: res, erros: r.erros, paginas: r.paginas.map(p => ({ n: p.n, imagem: p.imagem, confianca: p.confianca, vazia: p.vazia || null, incerta: !!p.incerta, linhas: p.linhas.length })), cab: org.cab.map(c => c.runs.map(x => (x.campo ? '{' + x.campo + '}' : x.t)).join('')), rod: org.rod.map(c => c.runs.map(x => (x.campo ? '{' + x.campo + '}' : x.t)).join('')), fonte: org.fonte, tam: org.tam, tirados: org.tirados, docx: btoa(b), txt: SagaPdfParaWord.txt(org) };
  }, { arquivos, op: op || {} });
}
/* Word → PDF pelo saga_word_pdf.js (o mesmo conversor do Editor), para conferir a aparência */
async function wordParaPdf(page, b64docx) {
  return page.evaluate(async (b) => {
    const by = Uint8Array.from(atob(b), c => c.charCodeAt(0));
    const r = await SagaWordPdf.converter(by, { titulo: 'teste' });
    let s = ''; for (let i = 0; i < r.bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, r.bytes.subarray(i, i + 0x8000));
    return { paginas: r.paginas, avisos: r.avisos, pdf: btoa(s) };
  }, b64docx);
}
function sem(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
function conferirOrganizacao(r, rotulo, escaneado) {
  const B = r.blocos, txt = B.filter(b => b.texto).map(b => b.texto).join('\n');
  const titulo = B.find(b => /SENTEN/.test(b.texto || ''));
  ok(titulo && titulo.titulo && titulo.alin === 'centro', rotulo + ': "SENTENÇA" vira título centralizado');
  ok(B.some(b => b.titulo && /RELAT/.test(b.texto || '')), rotulo + ': "I - RELATÓRIO" vira título');
  const p1 = B.find(b => /^Trata-se/.test(b.texto || ''));
  ok(p1 && /documentos juntados aos autos/.test(p1.texto) && !/\n/.test(p1.texto), rotulo + ': 1º parágrafo inteiro, sem quebra no meio da frase');
  ok(p1 && (escaneado || p1.alin === 'just') && p1.primeira > 15, rotulo + ': parágrafo justificado com recuo na 1ª linha (' + (p1 && p1.alin) + ', ' + (p1 && p1.primeira) + ' pt)');
  ok(/documentos juntados/.test(txt) && !/docu-|docum- ?entos/.test(txt), rotulo + ': hifenização do fim da linha desfeita');
  const nums = B.filter(b => b.lista && /^decimal/.test(b.lista));
  ok(nums.length === 3 && nums.every(b => b.lista === nums[0].lista) && /^Prescri/.test(nums[0].texto), rotulo + ': lista numerada com 3 itens, uma lista só (' + nums.map(b => b.lista).join(' ') + ')');
  const bul = B.filter(b => b.lista && /^bullet/.test(b.lista));
  ok(bul.length === 2 && /^documentos pessoais/.test(bul[0].texto), rotulo + ': lista com marcador (2 itens)');
  const cit = B.find(b => /^A contribui/.test(b.texto || ''));
  ok(cit && cit.recuo > 80, rotulo + ': citação com recuo à esquerda (' + (cit && cit.recuo) + ' pt)');
  const tab = B.find(b => b.tipo === 'tabela');
  ok(tab && tab.cols === 3 && tab.linhas.length === 4 && /1\.234,56/.test(tab.linhas[1][2]) && /Compet/.test(tab.linhas[0][1]), rotulo + ': tabela 3 colunas × 4 linhas (' + JSON.stringify(tab && tab.linhas) + ')');
  ok(!/PODER JUDICI/.test(txt) && !/P.gina 1 de 2/.test(txt), rotulo + ': cabeçalho e rodapé repetidos tirados do corpo');
  const cont = B.find(b => /^Diante do exposto/.test(b.texto || ''));
  ok(cont && /instrução processual/.test(cont.texto) && /matéria em discussão/.test(cont.texto), rotulo + ': parágrafo que passa de página fica inteiro');
  const disp = B.find(b => /DISPOSITIVO/.test(b.texto || ''));
  ok(B.some(b => b.novaPagina), rotulo + ': quebra de página onde o PDF tinha página nova');
  const data = B.find(b => /^Macei/.test(b.texto || ''));
  ok(data && data.alin === 'dir', rotulo + ': data à direita (' + (data && data.alin) + ')');
  const juiz = B.find(b => /Juiz Federal Inventado/.test(b.texto || ''));
  ok(juiz && juiz.alin === 'centro', rotulo + ': assinatura centralizada');
  return { titulo, tab, disp };
}
function conferirDocx(b64, rotulo, o) {
  o = o || {};
  const z = new PizZip(Buffer.from(b64, 'base64'));
  const doc = z.file('word/document.xml').asText();
  ok(/<w:tbl>/.test(doc) && (doc.match(/<w:tr>/g) || []).length === 4, rotulo + ' Word: tabela de verdade (4 linhas)');
  ok(/w:pStyle w:val="Titulo/.test(doc), rotulo + ' Word: títulos com o estilo de título');
  ok(!!z.file('word/numbering.xml') && /<w:numPr>/.test(doc) && /w:numFmt w:val="decimal"/.test(z.file('word/numbering.xml').asText()) && /w:numFmt w:val="bullet"/.test(z.file('word/numbering.xml').asText()), rotulo + ' Word: listas numerada e com marcador do Word');
  ok(/<w:pageBreakBefore\/>|w:type="page"/.test(doc), rotulo + ' Word: quebra de página');
  ok(/<w:jc w:val="both"\/>/.test(doc) || o.escaneado, rotulo + ' Word: parágrafo justificado');
  ok(/<w:jc w:val="center"\/>/.test(doc) && /<w:jc w:val="right"\/>/.test(doc), rotulo + ' Word: centralizado e à direita');
  if (!o.escaneado) ok(/w:rFonts w:ascii="Times New Roman"/.test(z.file('word/styles.xml').asText()), rotulo + ' Word: letra parecida (Times New Roman)');
  if (o.cab) ok(!!z.file('word/header1.xml') && !!z.file('word/footer1.xml') && /PAGE/.test(z.file('word/footer1.xml').asText()), rotulo + ' Word: cabeçalho e rodapé no Word, com o número da página (campo PAGE)');
  else ok(!z.file('word/header1.xml'), rotulo + ' Word: sem cabeçalho quando "tirar"');
  return doc;
}
(async () => {
  const S = PRINTS || path.join(require('os').tmpdir(), 'pdfword');
  fs.mkdirSync(S, { recursive: true });
  const srv = await servidor(); const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch();
  const pdfTexto = await FX.gerarPdfTexto();
  let { ctx, page, erros } = await abrir(browser, base, { viewport: { width: 1400, height: 900 } });

  if (quer('texto')) {
    console.log('\n== PDF com texto');
    const r = await converter(page, [{ nome: 'sentenca_inventada.pdf', tipo: 'application/pdf', b64: pdfTexto.toString('base64') }], { cabRod: 'tirar' });
    if (process.env.DEBUG) console.log(JSON.stringify(r.blocos, null, 1));
    ok(r.paginas.length === 2 && r.paginas.every(p => !p.imagem), 'duas páginas lidas pelo texto (sem imagem)');
    ok(r.fonte === 'Times New Roman' && Math.abs(r.tam - 12) < 0.6, 'letra e tamanho do corpo: ' + r.fonte + ' ' + r.tam);
    conferirOrganizacao(r, 'texto');
    conferirDocx(r.docx, 'texto');
    ok(/Prescri[cç][aã]o do fundo de direito/.test(r.txt) && /\t/.test(r.txt), '.txt com o texto e a tabela separada por tabulação');
    const r2 = await converter(page, [{ nome: 'sentenca_inventada.pdf', tipo: 'application/pdf', b64: pdfTexto.toString('base64') }], { cabRod: 'manter' });
    ok(r2.cab.length === 2 && /PODER JUDICI/.test(r2.cab[0]) && /\{PAGE\}/.test(r2.rod.join('')), '"manter cabeçalho e rodapé": vão para o Word, com o número da página (' + r2.rod.join(' | ') + ')');
    conferirDocx(r2.docx, 'manter', { cab: true });
    const ri = await converter(page, [{ nome: 'sentenca_inventada.pdf', tipo: 'application/pdf', b64: pdfTexto.toString('base64') }], { imagens: true });
    const zi = new PizZip(Buffer.from(ri.docx, 'base64'));
    ok(ri.blocos.filter(b => b.tipo === 'figura').length === 1 && Object.keys(zi.files).some(n => /^word\/media\/.+\.png$/.test(n)) && /<w:drawing>/.test(zi.file('word/document.xml').asText()), '"levar as imagens também": a imagem do PDF entra no Word');
    ok(!r.blocos.some(b => b.tipo === 'figura'), 'sem a opção, a imagem não entra (padrão desligado)');
    const r3 = await converter(page, [{ nome: 'sentenca_inventada.pdf', tipo: 'application/pdf', b64: pdfTexto.toString('base64') }], { letra: 'sem' });
    ok(r3.fonte === 'Arial' && /w:rFonts w:ascii="Arial"/.test(new PizZip(Buffer.from(r3.docx, 'base64')).file('word/styles.xml').asText()), 'letra "sem serifa" escolhida vale no Word');
    /* aparência: Word → PDF pelo saga_word_pdf.js */
    const v = await wordParaPdf(page, r.docx);
    ok(v.paginas >= 2 && v.paginas <= 3, 'Word convertido de volta em PDF: ' + v.paginas + ' páginas (o original tem 2)');
    fs.writeFileSync(path.join(S, 'texto.docx'), Buffer.from(r.docx, 'base64'));
    fs.writeFileSync(path.join(S, 'texto_volta.pdf'), Buffer.from(v.pdf, 'base64'));
    fs.writeFileSync(path.join(S, 'texto_original.pdf'), pdfTexto);
  }

  /* imagens do PDF de texto, para o escaneado e para a foto */
  const imgs = await page.evaluate(async (b) => {
    const lib = await import(new URL('vendor/pdfjs-4.10.38/pdf.min.mjs', location.href).href);
    lib.GlobalWorkerOptions.workerSrc = new URL('vendor/pdfjs-4.10.38/pdf.worker.min.mjs', location.href).href;
    const d = await lib.getDocument({ data: Uint8Array.from(atob(b), c => c.charCodeAt(0)) }).promise, out = [];
    for (let i = 1; i <= d.numPages; i++) {
      const pg = await d.getPage(i), vp = pg.getViewport({ scale: 200 / 72 }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); await pg.render({ canvasContext: x, viewport: vp }).promise;
      out.push(c.toDataURL('image/jpeg', 0.85).split(',')[1]);
      if (i === 1) { /* foto torta: girada 2,5°, um pouco amarelada e com sombra num canto */
        const f = document.createElement('canvas'); f.width = c.width + 160; f.height = c.height + 160; const g = f.getContext('2d');
        g.fillStyle = '#6b6158'; g.fillRect(0, 0, f.width, f.height); g.translate(f.width / 2, f.height / 2); g.rotate(2.5 * Math.PI / 180);
        g.filter = 'sepia(0.25) brightness(0.96)'; g.drawImage(c, -c.width / 2, -c.height / 2); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'none';
        const gr = g.createLinearGradient(0, 0, f.width, f.height); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.18)'); g.fillStyle = gr; g.fillRect(0, 0, f.width, f.height);
        out.foto = f.toDataURL('image/jpeg', 0.82).split(',')[1];
      }
    }
    return { paginas: out.slice(), foto: out.foto };
  }, pdfTexto.toString('base64'));

  if (quer('scan')) {
    console.log('\n== PDF escaneado (só imagem)');
    const scan = await FX.pdfDeImagens(imgs.paginas.map(b => Buffer.from(b, 'base64')));
    fs.writeFileSync(path.join(S, 'escaneado.pdf'), scan);
    const t0 = Date.now();
    const r = await converter(page, [{ nome: 'sentenca_escaneada.pdf', tipo: 'application/pdf', b64: scan.toString('base64') }], { cabRod: 'tirar' });
    if (process.env.DEBUG) console.log(JSON.stringify(r.blocos, null, 1));
    ok(r.paginas.every(p => p.imagem) && r.paginas.every(p => p.confianca > 70), 'páginas lidas pela imagem, com a confiança (' + r.paginas.map(p => p.confianca + '%').join(', ') + ', ' + Math.round((Date.now() - t0) / 1000) + ' s)');
    conferirOrganizacao(r, 'escaneado', true);
    conferirDocx(r.docx, 'escaneado', { escaneado: true });
  }
  if (quer('foto')) {
    console.log('\n== Foto torta');
    fs.writeFileSync(path.join(S, 'foto_torta.jpg'), Buffer.from(imgs.foto, 'base64'));
    const r = await converter(page, [{ nome: 'foto_torta.jpg', tipo: 'image/jpeg', b64: imgs.foto }], { dbg: !!process.env.DEBUG });
    if (process.env.DEBUG) r.dbg.forEach(x => console.log(JSON.stringify(x)));
    if (process.env.DEBUG) console.log(JSON.stringify(r.blocos, null, 1));
    const B = r.blocos, txt = B.filter(b => b.texto).map(b => b.texto).join('\n');
    ok(r.paginas.length === 1 && r.paginas[0].imagem && r.paginas[0].confianca > 60, 'foto lida pela imagem (confiança ' + r.paginas[0].confianca + '%)');
    ok(/Trata-se de a[cç][aã]o ordin[aá]ria/.test(txt) && /documentos juntados/.test(txt), 'texto da foto torta lido (endireitada)');
    ok(B.some(b => b.titulo && /SENTEN/.test(b.texto || '')), 'título da foto reconhecido');
    ok(B.some(b => b.tipo === 'tabela'), 'tabela da foto reconhecida');
    const p1 = B.find(b => /^Trata-se/.test(b.texto || ''));
    ok(p1 && !/\n/.test(p1.texto) && /aposentada, pessoa inventada/.test(p1.texto), 'parágrafo da foto sem quebra no meio da frase');
    const v = await wordParaPdf(page, r.docx);
    ok(v.paginas >= 1, 'Word da foto convertido de volta em PDF (' + v.paginas + ' página)');
    fs.writeFileSync(path.join(S, 'foto.docx'), Buffer.from(r.docx, 'base64'));
  }
  if (quer('erros')) {
    console.log('\n== Erros à vista');
    let senha = null;
    try { const cp = require('child_process'); const tmp = path.join(S, 'com_senha.pdf'); fs.writeFileSync(path.join(S, 'sem_senha.pdf'), pdfTexto);
      cp.execFileSync('python3', ['-c', 'import sys,pypdf\nr=pypdf.PdfReader(sys.argv[1]);w=pypdf.PdfWriter()\nfor p in r.pages: w.add_page(p)\nw.encrypt("abc123");w.write(sys.argv[2])', path.join(S, 'sem_senha.pdf'), tmp], { stdio: 'ignore' }); senha = fs.readFileSync(tmp); } catch (e) {}
    const branco = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 800; c.height = 1100; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 800, 1100); return c.toDataURL('image/jpeg', 0.9).split(',')[1]; });
    const ruido = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 900; c.height = 700; const x = c.getContext('2d'); const d = x.createImageData(900, 700); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() < 0.5 ? 40 : 215; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); x.filter = 'blur(3px)'; x.drawImage(c, 0, 0); return c.toDataURL('image/jpeg', 0.6).split(',')[1]; });
    const arqs = [{ nome: 'pagina_branca.jpg', tipo: 'image/jpeg', b64: branco }, { nome: 'borrada.jpg', tipo: 'image/jpeg', b64: ruido }];
    if (senha) arqs.unshift({ nome: 'com_senha.pdf', tipo: 'application/pdf', b64: senha.toString('base64') });
    const r = await converter(page, arqs, {});
    if (senha) ok(r.erros.some(e => /tem senha/.test(e.motivo)), 'PDF com senha: erro à vista com o motivo (' + (r.erros[0] && r.erros[0].motivo) + ')');
    else console.log('  (sem pypdf: PDF com senha não testado)');
    ok(r.paginas.some(p => p.vazia === 'branco'), 'página em branco reconhecida');
    ok(r.paginas.some(p => p.vazia === 'ilegivel' || p.incerta), 'imagem ilegível reconhecida (' + JSON.stringify(r.paginas) + ')');
  }
  ok(!erros.length, 'sem erro no console (' + erros.join(' | ').slice(0, 300) + ')');
  await ctx.close();
  if (quer('tela')) {
    for (const [nome, opc] of [['computador', { viewport: { width: 1400, height: 900 } }], ['iPhone', devices['iPhone 13']]]) {
      console.log('\n== Tela (' + nome + ')');
      const A = await abrir(browser, base, opc);
      const pg = A.page;
      await pg.click('[data-ferr="pdfword"]');
      await pg.waitForSelector('#jPdfWord.aberto', { timeout: 5000 }).catch(() => {});
      ok(await pg.locator('#jPdfWord.aberto').count() === 1, 'cartão "PDF ou foto para Word" abre a janela');
      await pg.setInputFiles('#entradaPdfWord', [
        { name: ARGS.includes('--manual') ? 'sentenca_inventada.pdf' : 'sentenca <img src=x onerror="window.__xss=1">.pdf', mimeType: 'application/pdf', buffer: pdfTexto },
        { name: 'foto_torta.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(imgs.foto, 'base64') }]);
      /* print colado com Ctrl+V */
      await pg.evaluate(async (b) => { const by = Uint8Array.from(atob(b), c => c.charCodeAt(0)); const dt = new DataTransfer(); dt.items.add(new File([by], 'image.png', { type: 'image/png' })); document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true })); }, PNG_PEQ);
      const itens = await pg.locator('#pwLista .li').count();
      ok(itens === 3, 'três arquivos na lista (PDF, foto e o print colado com Ctrl+V): ' + itens);
      if (!ARGS.includes('--manual')) ok(/img src=x/.test(await pg.locator('#pwLista').innerText()), 'nome com HTML aparece como texto');
      await pg.locator('#pwLista .li').nth(2).locator('[data-pw="tira"]').click();
      ok(await pg.locator('#pwLista .li').count() === 2, 'tirar da lista');
      await pg.locator('#pwLista .li').nth(1).locator('[data-pw="sobe"]').click();
      ok(/foto_torta/.test(await pg.locator('#pwLista .li').first().innerText()), 'mudar a ordem (a foto sobe)');
      await pg.locator('#pwLista .li').first().locator('[data-pw="desce"]').click();
      if (PRINTS) await pg.screenshot({ path: path.join(S, 'tela_lista_' + nome + '.png') });
      await pg.click('#pwLer');
      await pg.waitForSelector('#pwEtapa2:not([hidden])', { timeout: 120000 }).catch(() => {});
      ok(await pg.locator('#pwPrevia .pw-pag').count() === 3, 'prévia: uma linha por página (3)');
      ok(await pg.locator('#pwPrevia .pw-orig img').count() === 3, 'prévia: a página original ao lado do texto');
      const prev = await pg.locator('#pwPrevia').innerText();
      ok(/Lido da imagem: confira/.test(prev) && /Confiança da leitura: \d+%/.test(prev), 'aviso amarelo "lido da imagem: confira" com a confiança');
      ok(/Trata-se de ação ordinária/.test(prev) && await pg.locator('#pwPrevia table').count() >= 1, 'prévia com o texto e a tabela');
      ok(await pg.evaluate(() => !window.__xss), 'nada executou do nome do arquivo');
      const caixa = await pg.locator('#jPdfWord .md').boundingBox(), vp = pg.viewportSize();
      ok(caixa && caixa.x >= -1 && caixa.x + caixa.width <= vp.width + 1, 'janela cabe na largura da tela');
      ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'a tela não rola para o lado');
      /* mudar a opção refaz a prévia sem ler de novo */
      await pg.click('#pwCabRod [data-v="manter"]');
      ok(/Cabeçalho do Word: PODER JUDICI/.test(await pg.locator('#pwPrevia').innerText()), 'opção "manter cabeçalho e rodapé" refaz a prévia na hora');
      await pg.click('#pwCabRod [data-v="tirar"]');
      if (PRINTS) await pg.screenshot({ path: path.join(S, 'tela_previa_' + nome + '.png') });
      if (ARGS.includes('--manual') && nome === 'computador') {
        /* print do Manual (dados inventados, marcas laranja numeradas) */
        await pg.waitForTimeout(600);
        await pg.evaluate(sels => { sels.forEach((sel, i) => { const el = document.querySelector(sel); if (!el) return; const r0 = el.getBoundingClientRect(), cp = el.closest('.md-corpo'), lim = cp ? cp.getBoundingClientRect() : { top: 0, bottom: innerHeight };
          const r = { left: r0.left, right: r0.right, width: r0.width, top: Math.max(r0.top, lim.top + 6), height: Math.min(r0.bottom, lim.bottom - 6) - Math.max(r0.top, lim.top + 6) };
          const c = document.createElement('div'); c.className = 'marca-manual'; c.style.cssText = 'position:fixed;z-index:99999;pointer-events:none;border:3px solid #ff7a00;border-radius:10px;left:' + (r.left - 4) + 'px;top:' + (r.top - 4) + 'px;width:' + (r.width + 8) + 'px;height:' + Math.max(10, Math.min(r.height + 8, innerHeight - r.top - 4)) + 'px';
          const n = document.createElement('div'); n.className = 'marca-manual'; n.textContent = i + 1; n.style.cssText = 'position:fixed;z-index:99999;pointer-events:none;background:#ff7a00;color:#fff;font:700 18px Arial;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;left:' + (r.right - 14) + 'px;top:' + (r.top - 14) + 'px';
          document.body.append(c, n); }); }, ['#pwPrevia .pw-orig', '#pwPrevia .pw-papel', '#pwCabRod', '#pwLetra', '#pwTxtBox', '#pwGerar']);
        await pg.screenshot({ path: path.join(RAIZ, 'manual/img/editor_pdf_word.jpg'), type: 'jpeg', quality: 82 });
        await pg.evaluate(() => document.querySelectorAll('.marca-manual').forEach(x => x.remove()));
        console.log('  print do Manual: manual/img/editor_pdf_word.jpg');
      }
      await pg.check('#pwTxt');
      await pg.click('#pwGerar');
      await pg.waitForSelector('#telaResultado:not([hidden]) .res', { timeout: 20000 }).catch(() => {});
      const res = await pg.locator('#telaResultado').innerText().catch(() => '');
      ok(/Texto extraído para Word/.test(res) && /Word \(\.docx\)/.test(res) && /Texto \(\.txt\)/.test(res), 'tela de resultado com o Word e o .txt');
      ok(/lida da imagem, confira o texto/.test(res), 'resultado avisa a página lida pela imagem');
      ok(await pg.locator('#resGuardar').isVisible() && await pg.locator('#resCompartilhar').isVisible(), 'Guardar na pasta do cliente e Compartilhar à vista');
      ok(await pg.locator('#resContinuar').isDisabled(), '"Fazer outra operação" desligado (o resultado não é PDF)');
      const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 15000 }).catch(() => null), pg.click('#resBaixar')]);
      ok(dl && /\.zip$/.test(dl.suggestedFilename()), 'Baixar traz o Word e o .txt num .zip (' + (dl && dl.suggestedFilename()) + ')');
      if (dl) {
        const z = new PizZip(fs.readFileSync(await dl.path())), nomes = Object.keys(z.files);
        const dx = nomes.find(n => /\.docx$/.test(n)), tx = nomes.find(n => /\.txt$/.test(n));
        ok(dx && tx, 'no .zip: ' + nomes.join(', '));
        if (dx) { const d2 = new PizZip(z.file(dx).asUint8Array()).file('word/document.xml').asText(); ok(/<w:tbl>/.test(d2) && /pageBreakBefore/.test(d2), 'Word do .zip com tabela e quebra de página'); }
      }
      if (PRINTS) await pg.screenshot({ path: path.join(S, 'tela_resultado_' + nome + '.png') });
      ok(!A.erros.length, 'sem erro no console (' + A.erros.join(' | ').slice(0, 300) + ')');
      await A.ctx.close();
    }
  }

  await browser.close(); srv.close();
  console.log(falhas ? '\nFALHOU: ' + falhas : '\nTUDO CERTO');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
