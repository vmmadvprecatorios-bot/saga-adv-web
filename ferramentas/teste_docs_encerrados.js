/* Teste: DOCUMENTOS DE PROCESSOS ENCERRADOS (26/12/2026, auditoria LGPD etapa 10) no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_docs_encerrados.js
   Confere: lista, o que fica e por quê, .zip obrigatório antes de tirar (pastas, LISTA.txt), escolha mudada trava de novo,
   confirmação do SAGA, só o que entrou no .zip sai, HTML como texto, claro e iPhone. */
'use strict';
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



// ---------- banco simulado (dados INVENTADOS) ----------
let ADMIN = true;
const PROCS = [{ processo_id: 'pr1', grupo: 'encerrado', situacao: 'Encerrada', codigo: 'VMM-09999-PSS', cliente: 'Maria <img src=x onerror="window.__xss=1"> Teste', cod_cliente: 'VMM-09999', docs: 3, bytes: 3145728 }];
const DOCS = [
  { id: 'd1', nome: 'Petição inicial.pdf', caminho: 'pr1/a.pdf', tamanho: 1048576, criado_em: '2026-11-01T10:00:00Z', pessoal: false, pasta: 'Petições', pode: true, motivo: null },
  { id: 'd2', nome: 'Sentença "final".pdf', caminho: 'pr1/b.pdf', tamanho: 1048576, criado_em: '2026-11-02T10:00:00Z', pessoal: false, pasta: 'Documentos processuais › PSS', pode: true, motivo: null },
  { id: 'd3', nome: 'RG do titular.pdf', caminho: 'pr1/c.pdf', tamanho: 1048576, criado_em: '2026-11-03T10:00:00Z', pessoal: true, pasta: 'Documentos pessoais', pode: false, motivo: 'Documento pessoal de quem ainda tem processo em andamento' }
];
const TAM = c => Buffer.byteLength('%PDF-1.4 inventado /storage/v1/object/documentos-clientes/' + c);
DOCS.forEach(d => { d.tamanho = TAM(d.caminho); });
const chamadas = [], armazem = [];
const recusa = () => ({ __erro: { message: 'Só o administrador geral tira documentos de processos encerrados', code: '42501' } });
function rpc(nome, c) {
  chamadas.push([nome, c]);
  switch (nome) {
    case 'saga_inicio': return { perfil: PERFIL, permissoes: PERMS, equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'minhas_permissoes': return PERMS;
    case 'acesso_verificar': return { ok: true };
    case 'eh_admin_sistema': return ADMIN;
    case 'armazenamento_painel': return { lido_em: new Date().toISOString(), banco: { total: 1, grupos: [] }, arquivos: { total: 1, tipos: [], lugares: [] }, limites: { plano: 'gratuito', limite_banco_mb: 500, limite_arquivos_mb: 1024 } };
    case 'docs_encerrados_painel': if (!ADMIN) return recusa(); return { total: PROCS.length, total_docs: 3, total_bytes: 3145728, ja_tirados: 0, ja_tirados_bytes: 0, linhas: PROCS };
    case 'docs_encerrado_lista': if (!ADMIN) return recusa(); return { processo: c.p_processo, docs: DOCS };
    case 'docs_encerrado_tirar': if (!c.p_baixou) return { __erro: { message: 'Baixe o .zip', code: 'P0001' } }; return { ids: c.p_ids, caminhos: c.p_ids.map(i => DOCS.find(d => d.id === i).caminho), n: c.p_ids.length, bytes: c.p_ids.length * 1048576 };
    case 'docs_encerrado_confirmar': return c.p_ids.length;
    case 'docs_encerrado_pendentes': return [];
    default: return null;
  }
}
async function banco(route) {
  const req = route.request(), u = new URL(req.url()), p = u.pathname;
  const cab = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Access-Control-Expose-Headers': 'Content-Range' };
  if (req.method() === 'OPTIONS') return route.fulfill({ status: 200, headers: cab, body: '' });
  const json = (o, st) => route.fulfill({ status: st || 200, headers: Object.assign({ 'Content-Type': 'application/json' }, cab), body: JSON.stringify(o) });
  if (p.startsWith('/auth/v1/user')) return json(USUARIO);
  if (p.startsWith('/auth/v1/token')) return json(SESSAO);
  if (p.startsWith('/rest/v1/rpc/')) { let c = {}; try { c = req.postDataJSON() || {}; } catch (e) {} const r = rpc(p.slice(13), c); if (r && r.__erro) return json(r.__erro, 400); return json(r); }
  if (p.startsWith('/rest/v1/')) { const t = p.slice(9); if (t === 'usuarios') return json([PERFIL]); return json([]); }
  if (p.startsWith('/storage/v1/object/documentos-clientes/') && req.method() === 'GET') return route.fulfill({ status: 200, headers: Object.assign({ 'Content-Type': 'application/pdf' }, cab), body: Buffer.from('%PDF-1.4 inventado ' + p) });
  if (p.startsWith('/storage/v1/object/documentos-clientes') && req.method() === 'DELETE') { let c = {}; try { c = req.postDataJSON() || {}; } catch (e) {} (c.prefixes || []).forEach(x => armazem.push(x)); return json((c.prefixes || []).map(n => ({ name: n }))); }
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
  const srv = await servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/';
  const nav = await chromium.launch();
  async function rodar(nomeCaso, opc) {
    console.log(nomeCaso + ':');
    const ctx = await nav.newContext(Object.assign({ viewport: { width: 1440, height: 920 }, deviceScaleFactor: 1, acceptDownloads: true }, opc.dev || {}));
    await ctx.route(SUPA + '/**', banco);
    await ctx.addInitScript(semente, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, claro: !!opc.claro });
    const page = await ctx.newPage(); const erros = [];
    page.on('pageerror', e => erros.push(String(e.message || e)));
    await page.goto(base + 'configuracoes_padrao_metalico.html?aba=armazenamento', { waitUntil: 'load' });
    if (!(await page.$('script[src*="saga_docs_encerrados"]'))) await page.addScriptTag({ url: base + 'saga_docs_encerrados.js' });
    await page.waitForSelector('#deWrap', { timeout: 15000 }); await page.waitForTimeout(1200);
    await page.evaluate(() => { const b = document.getElementById('abaArmazenamentoBtn'); if (b) b.click(); });
    await page.waitForTimeout(400);
    confere('parte nova aparece em Armazenamento', await page.isVisible('#deWrap'));
    await page.click('#deAbrir'); await page.waitForSelector('.de-proc', { timeout: 6000 });
    confere('lista o processo encerrado', (await page.$$eval('.de-proc', l => l.length)) === 1);
    confere('nome com HTML aparece como texto', /<img src=x/.test(await page.textContent('#deLista')) && !(await page.evaluate(() => window.__xss)));
    await page.click('[data-de-ver]'); await page.waitForSelector('[data-de-zip]', { timeout: 5000 });
    confere('2 documentos podem sair, 1 fica com o motivo', (await page.$$eval('[data-de-doc]', l => l.length)) === 2 && /Fica no SAGA: Documento pessoal/.test(await page.textContent('.de-docs')));
    if (process.env.FOTO) { await page.evaluate(() => document.getElementById('deWrap').scrollIntoView()); await page.waitForTimeout(300); await page.screenshot({ path: process.env.FOTO + '/de_' + nomeCaso.replace(/\W+/g, '_') + '.png' }); }
    confere('"Tirar do SAGA" começa travado', await page.isDisabled('[data-de-tirar]'));
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 8000 }), page.click('[data-de-zip]')]);
    const zp = await dl.path(), zb = fs.readFileSync(zp);
    confere('.zip baixado com nome do processo', /^Documentos VMM-09999-PSS/.test(dl.suggestedFilename()), dl.suggestedFilename());
    confere('.zip tem as pastas, os 2 arquivos e a LISTA.txt', zb.includes(Buffer.from('Petições/Petição inicial.pdf')) && zb.includes(Buffer.from('Documentos processuais/PSS/Sentença _final_.pdf')) && zb.includes(Buffer.from('LISTA.txt')) && !zb.includes(Buffer.from('RG do titular')));
    await page.waitForTimeout(300);
    confere('mensagem diz que conferiu quantidade e tamanho', /conferidos com o SAGA/.test(await page.textContent('[data-de-msg]')))
    confere('depois do .zip, "Tirar do SAGA" libera', !(await page.isDisabled('[data-de-tirar]')));
    await page.uncheck('[data-de-doc="d2"]');
    confere('mudar a escolha trava de novo (precisa baixar outra vez)', await page.isDisabled('[data-de-tirar]'));
    await Promise.all([page.waitForEvent('download', { timeout: 8000 }), page.click('[data-de-zip]')]);
    await page.waitForTimeout(300);
    await page.click('[data-de-tirar]'); await page.waitForTimeout(400);
    confere('pede confirmação no desenho do SAGA', await page.isVisible('#sagaConfirma'));
    await page.click('#sagaConfirma [data-r="1"]'); await page.waitForTimeout(1500);
    const t = chamadas.filter(c => c[0] === 'docs_encerrado_tirar').pop();
    confere('banco recebe só o que entrou no .zip e p_baixou', t && JSON.stringify(t[1].p_ids) === '["d1"]' && t[1].p_baixou === true, t && t[1]);
    confere('arquivo tirado do armazenamento e confirmado', armazem.includes('pr1/a.pdf') && !armazem.includes('pr1/b.pdf') && chamadas.some(c => c[0] === 'docs_encerrado_confirmar'));
    confere('mensagem de pronto', /tirado\(s\) do SAGA/.test(await page.textContent('[data-de-msg]')));
    if (opc.dev) confere('celular sem rolar para o lado', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    confere('sem erro na tela', !erros.length, erros);
    armazem.length = 0; chamadas.length = 0;
    await ctx.close();
  }
  await rodar('Computador, escuro', {});
  await rodar('Computador, claro', { claro: true });
  await rodar('iPhone', { dev: devices['iPhone 13'] });
  await nav.close(); srv.close();
  console.log(falhas ? 'FALHOU: ' + falhas + ' de ' + (ok + falhas) : 'TUDO CERTO (' + ok + ' conferências)'); process.exit(falhas ? 1 : 0);
})();
