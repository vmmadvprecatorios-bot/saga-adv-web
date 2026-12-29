/* Teste da página ENVIAR ARQUIVO AO SAGA (bloco 732, 29/12/2026): o link que o conector manda (enviar_arquivo.html?t=)
   lê o Word AQUI com o leitor da tela e manda só o texto (modelo de petição), sobe o arquivo de Modelos > Arquivos no
   mesmo caminho da tela e manda o caminho para a confirmação; nome com HTML aparece como texto.
   Chromium com o Supabase SIMULADO e dados INVENTADOS. node ferramentas/teste_enviar_arquivo.js */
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


const TOKEN = '11111111-2222-4333-8444-555555555555';
let DESTINO = 'modelo_peticao', CHAMADAS = [], SUBIDAS = [];
function envio() {
  const d = DESTINO === 'modelo_peticao' ? { area: 'Previdenciário <img src=x onerror="window.__xss=1">', tipo_peca: 'Petição', limite_bytes: 52428800 }
    : DESTINO === 'lugar' ? { bucket: 'tarefas-anexos', o_que: 'Anexo de uma <i>tarefa</i>', pasta: 't-123', prefixo: 't-123/', depois: 'gravar tarefas_anexos', limite_bytes: 52428800 }
    : { categoria_id: 'c1', pasta: 'Contratos > Rol <b>de</b> documentos', limite_bytes: 52428800 };
  return { envio_id: 'e1', destino: DESTINO, dados: d, itens: [], criado_em: new Date().toISOString(), expira_em: new Date(Date.now() + 86400000).toISOString(), expirado: false, concluido_em: null, resultado: null };
}
function rpc(n, corpo) {
  switch (n) {
    case 'saga_inicio': return { perfil: PERFIL, permissoes: PERMS, equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'acesso_verificar': return { ok: true };
    case 'minhas_permissoes': return PERMS;
    case 'eh_admin_sistema': return true;
    case 'meu_perfil_id': return 'p1';
    case 'conector_envio_geral_ler': return envio();
    case 'conector_envio_geral_confirmar': CHAMADAS.push(corpo); return { ok: true, chegou: true, destino: DESTINO, resultado: DESTINO === 'modelo_peticao' ? { novos: 1, ja_existiam: 0, erros: [] } : { arquivos: [{ nome: 'Rol.pdf' }] } };
    default: return null;
  }
}
async function banco(route) {
  const req = route.request(), p = new URL(req.url()).pathname;
  const cab = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Access-Control-Expose-Headers': 'Content-Range' };
  if (req.method() === 'OPTIONS') return route.fulfill({ status: 200, headers: cab, body: '' });
  const json = o => route.fulfill({ status: 200, headers: Object.assign({ 'Content-Type': 'application/json' }, cab), body: JSON.stringify(o) });
  if (p.startsWith('/auth/v1/user')) return json(USUARIO);
  if (p.startsWith('/auth/v1/token')) return json(SESSAO);
  if (p.startsWith('/storage/v1/object/')) { SUBIDAS.push(p.slice(19)); return json({ Key: p.slice(19), Id: 'x' }); }
  if (p.startsWith('/rest/v1/rpc/')) { let c = null; try { c = JSON.parse(req.postData() || 'null'); } catch (e) {} return json(rpc(p.slice(13), c)); }
  const tb = p.slice(9);
  if (tb === 'usuarios') return json([PERFIL]);
  return json([]);
}
let falhas = 0, ok = 0;
function confere(nome, cond, extra) { if (cond) { ok++; console.log('  ok  ', nome); } else { falhas++; console.log('  FALHOU', nome, extra !== undefined ? JSON.stringify(extra).slice(0, 300) : ''); } }
function semente({ chave, sessao, uid }) {
  localStorage.setItem(chave, JSON.stringify(sessao));
  localStorage.setItem('saga-sessao-conferida', JSON.stringify({ u: uid, ate: Date.now() + 12 * 3600000, em: Date.now(), semCorte: true }));
  localStorage.setItem('saga-ultima-atividade', String(Date.now()));
}
function docx() {
  const w = {}; new Function('window', 'self', fs.readFileSync(path.join(RAIZ, 'vendor/pizzip-3.1.6/pizzip.min.js'), 'utf8'))(w, w);
  const P = (t, b) => `<w:p><w:pPr>${b ? '<w:jc w:val="center"/>' : ''}</w:pPr><w:r><w:rPr>${b ? '<w:b/>' : ''}</w:rPr><w:t>${t}</w:t></w:r></w:p>`;
  const z = new w.PizZip(); z.file('word/document.xml', `<w:document><w:body>${P('EXCELENTÍSSIMO SENHOR JUIZ')}${P('Processo nº 0801234-56.2023.4.05.8000')}${P('FULANA INVENTADA DE TAL, brasileira, por seus advogados, vem respeitosamente requerer')}${P('Dos pedidos', 1)}${P('Texto inventado.')}${P('Maceió/AL, 10 de dezembro de 2026.')}</w:body></w:document>`);
  return Buffer.from(z.generate({ type: 'uint8array' }));
}
(async () => {
  const srv = await servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/';
  const nav = await chromium.launch();
  async function abrir(dev) {
    const ctx = await nav.newContext(Object.assign({ viewport: { width: 1366, height: 860 } }, dev || {}));
    await ctx.route(SUPA + '/**', banco);
    await ctx.addInitScript(semente, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID });
    const page = await ctx.newPage(); const erros = [];
    page.on('pageerror', e => { if (!/ViewTransition|Transition was aborted/.test(String(e.message || e))) erros.push(String(e.message || e)); });
    await page.goto(base + 'enviar_arquivo.html?t=' + TOKEN, { waitUntil: 'load' }); await page.waitForTimeout(1800);
    return { ctx, page, erros };
  }
  for (const [nome, dev] of [['Computador', null], ['iPhone', devices['iPhone 15 Pro Max']]]) {
    console.log(nome + ' · modelo de petição:');
    DESTINO = 'modelo_peticao'; CHAMADAS = []; SUBIDAS = [];
    let { ctx, page, erros } = await abrir(dev);
    const txt = await page.textContent('#area');
    confere('mostra para onde vai', /Petições e timbrados/.test(txt), txt.slice(0, 200));
    confere('nome com HTML aparece como texto', txt.includes('<img') && !(await page.evaluate(() => window.__xss)));
    await page.setInputFiles('#arq', { name: 'Peticao_inventada.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', buffer: docx() });
    await page.waitForSelector('#btnGuardar', { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(500);
    confere('Word lido no aparelho', /Lido/.test(await page.textContent('#lista')), await page.textContent('#lista'));
    confere('o Word NÃO sobe', SUBIDAS.length === 0, SUBIDAS);
    await page.click('#btnGuardar'); await page.waitForTimeout(900);
    const c = CHAMADAS[0] || {};
    const m = (c.p_modelos || [])[0] || {};
    confere('manda o texto lido pelo leitor da tela', m.titulo === 'Peticao inventada' && (m.blocos || []).some(b => b.tipo === 'autos' && /numero_processo/.test(b.texto)), m);
    confere('nome do cliente virou campo', JSON.stringify(m.blocos || []).includes('{cliente}'));
    confere('mostra que foi guardado', /já foi guardado|Guardado/.test(await page.textContent('#area')) || CHAMADAS.length === 1);
    confere('sem erro na página', erros.length === 0, erros);
    await ctx.close();

    console.log(nome + ' · Modelos > Arquivos:');
    DESTINO = 'biblioteca'; CHAMADAS = []; SUBIDAS = [];
    ({ ctx, page, erros } = await abrir(dev));
    const t2 = await page.textContent('#area');
    confere('mostra a pasta como texto', t2.includes('Rol <b>de</b> documentos'), t2.slice(0, 200));
    await page.setInputFiles('#arq', { name: 'Rol de documentos.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 inventado') });
    await page.waitForSelector('#btnGuardar', { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(500);
    confere('sobe no caminho da tela (pasta/sorteio_nome)', SUBIDAS.length === 1 && /^biblioteca-arquivos\/c1\/[0-9a-f-]{36}_Rol_de_documentos\.pdf$/.test(SUBIDAS[0]), SUBIDAS);
    await page.click('#btnGuardar'); await page.waitForTimeout(900);
    const a = ((CHAMADAS[0] || {}).p_arquivos || [])[0] || {};
    confere('confirma com o caminho subido', a.caminho && SUBIDAS[0] && SUBIDAS[0].endsWith(a.caminho) && a.bucket === 'biblioteca-arquivos', a);
    confere('sem erro na página', erros.length === 0, erros);
    if (PRINTS) await page.screenshot({ path: path.join(PRINTS, 'enviar_arquivo_' + nome + '.png') });
    await ctx.close();

    console.log(nome + ' · outro lugar das telas (anexo de tarefa):');
    DESTINO = 'lugar'; CHAMADAS = []; SUBIDAS = [];
    ({ ctx, page, erros } = await abrir(dev));
    const t3 = await page.textContent('#area');
    confere('mostra o lugar como texto', t3.includes('Anexo de uma <i>tarefa</i>'), t3.slice(0, 200));
    await page.setInputFiles('#arq', { name: 'Comprovante.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 inventado') });
    await page.waitForSelector('#btnGuardar', { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(500);
    confere('sobe na pasta da tarefa (tarefas-anexos/t-123/...)', SUBIDAS.length === 1 && /^tarefas-anexos\/t-123\/\d+_0_Comprovante\.pdf$/.test(SUBIDAS[0]), SUBIDAS);
    await page.click('#btnGuardar'); await page.waitForTimeout(900);
    const l = ((CHAMADAS[0] || {}).p_arquivos || [])[0] || {};
    confere('confirma com o lugar e o caminho', l.bucket === 'tarefas-anexos' && SUBIDAS[0] && SUBIDAS[0].endsWith(l.caminho), l);
    confere('sem erro na página', erros.length === 0, erros);
    await ctx.close();
  }
  await nav.close(); srv.close();
  console.log(falhas ? `FALHOU: ${falhas} (ok ${ok})` : `TUDO CERTO (${ok})`);
  process.exit(falhas ? 1 : 0);
})();
