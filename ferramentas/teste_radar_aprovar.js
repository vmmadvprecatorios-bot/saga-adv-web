/* Teste dos E-MAILS QUE O ROBÔ NÃO ENTENDEU em Para aprovar (19/12/2026, bloco 639) no Chromium com o Supabase
   SIMULADO e dados INVENTADOS. node ferramentas/teste_radar_aprovar.js [--prints pasta]
   Confere: caso do processo em "Esperando você" com o cartão do e-mail; "Sem processo" com o bloco próprio;
   trecho e assunto com HTML aparecem como texto (nada executa); "É intimação: lançar" (número pré-preenchido,
   máscara, tribunal pelo número, data, texto) chama radar_email_decidir certo; número curto é recusado na tela;
   erro do banco aparece na janela; "Não é intimação" com motivo; "Ver depois" / "Trazer de volta"; claro e iPhone
   (sem rolar para o lado; janela cabe na tela); sem erro no console. */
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


const PID = '30000000-0000-0000-0000-0000000000a1';
let EMAILS;
function emailsIniciais(){ return [
  { msgid: '19a0000000000001', recebido_em: '2026-12-18T13:00:00Z', remetente: 'projudi@tjgo.jus.br', assunto: '[PROJUDI]Informação de intimação/citação', situacao: 'nao_entendida', leitor: 'generico',
    motivo: 'e-mail de tribunal sem número de processo (código NAO_ENTENDIDO)', trecho: 'Fica intimada a parte autora, CPF [CPF], para se manifestar em 15 dias. Processo 5000001-11.2099.8.09.0001.',
    numero_email: '50000011120998090001', processo_id: PID, codigo: 'VMM-09999-PSS', pessoa_id: 'p9', cliente: 'Cliente Fictício <b>Negrito</b>', numero: '5000001-11.2099.8.09.0001',
    depois_em: null, link: 'https://mail.google.com/mail/?authuser=x#all/19a0000000000001', texto_guardado: true },
  { msgid: '19a0000000000002', recebido_em: '2026-11-28T12:00:00Z', remetente: 'eproc@jfrj.jus.br', assunto: 'Movimentações <img src=x onerror="window.__xss=1"> EPROC', situacao: 'nao_entendida', leitor: 'eproc',
    motivo: 'e-Proc com número de processo que não é CNJ (código NAO_ENTENDIDO)', trecho: 'Texto com <script>window.__xss=2</script> "aspas" `crase`', numero_email: null, processo_id: null, depois_em: null,
    link: 'javascript:alert(1)', texto_guardado: true },
  { msgid: '19a0000000000003', recebido_em: '2026-12-01T12:00:00Z', remetente: 'projudi@tjgo.jus.br', assunto: '[PROJUDI]Informação de intimação/citação', situacao: 'nao_entendida', leitor: 'generico',
    motivo: 'e-mail de tribunal sem número de processo (código NAO_ENTENDIDO)', trecho: null, numero_email: null, processo_id: null, depois_em: '2026-12-18T10:00:00Z',
    link: 'https://mail.google.com/mail/?authuser=x#all/19a0000000000003', texto_guardado: false }
]; }
EMAILS = emailsIniciais();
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
    case 'agente_entregas_painel': return { entregas: [], pode_aprovar: true, pecas_com_a_renata: [], falta_protocolar: [], pedidos: [] };
    case 'radar_email_pendentes': return EMAILS;
    case 'radar_email_decidir': {
      if (corpo.p_msgid === '19a0000000000002' && corpo.p_decisao === 'lancar') return { __erro: { code: 'P0001', message: 'Este e-mail já foi tratado em 19/12 10:00 por Hevelyn.' } };
      const m = EMAILS.find(x => x.msgid === corpo.p_msgid);
      if (corpo.p_decisao === 'depois') { m.depois_em = new Date().toISOString(); return { ok: true, decisao: 'depois' }; }
      if (corpo.p_decisao === 'agora') { m.depois_em = null; return { ok: true, decisao: 'agora' }; }
      EMAILS = EMAILS.filter(x => x.msgid !== corpo.p_msgid);
      return corpo.p_decisao === 'lancar' ? { ok: true, decisao: 'lancada', situacao: 'nova', processo_no_saga: true } : { ok: true, decisao: 'nao_intimacao' };
    }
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
  if (p.startsWith('/rest/v1/rpc/')) { let c = {}; try { c = req.postDataJSON() || {}; } catch (e) {} const r = rpc(p.slice(13), c); return r && r.__erro ? json(r.__erro, 400) : json(r); }
  if (p.startsWith('/rest/v1/')) { const t = p.slice(9); if (t === 'usuarios') return json([PERFIL]); return json([]); }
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
  async function contexto(url, opc) {
    EMAILS = emailsIniciais();
    const ctx = await nav.newContext(Object.assign({ viewport: { width: 1440, height: 900 } }, opc || {}));
    await ctx.route(SUPA + '/**', banco);
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, body: '' }));
    await ctx.addInitScript(semente, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, claro: !!(opc && opc.claro) });
    const page = await ctx.newPage(); const erros = [];
    page.on('pageerror', e => erros.push(String(e.message || e)));
    page.on('dialog', d => { erros.push('dialog: ' + d.message()); d.dismiss(); });
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon|WebSocket connection/.test(m.text())) erros.push('console: ' + m.text().slice(0, 200)); });
    await page.goto(base + url, { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    return { ctx, page, erros };
  }
  const foto = async (page, nome) => { if (PRINTS) { fs.mkdirSync(PRINTS, { recursive: true }); await page.screenshot({ path: path.join(PRINTS, nome + '.png'), fullPage: false }); } };
  const ult = n => chamadas.filter(c => c[0] === n).pop();

  console.log('Computador, escuro:');
  let { ctx, page, erros } = await contexto('agentes_aprovar.html');
  let t = await page.textContent('#area');
  confere('caso do processo em "Esperando você" com o e-mail', /E-mail do tribunal que o robô não entendeu/.test(t) && /VMM-09999-PSS/.test(t), t.slice(0, 300));
  confere('nome com HTML como texto', t.includes('<b>Negrito</b>'));
  await page.click('[data-cx-caso="' + PID + '"]'); await page.waitForTimeout(700);
  t = await page.textContent('#area');
  confere('caso aberto mostra o cartão: assunto, remetente, motivo e trecho', /PROJUDI\]Informação de intimação/.test(t) && /projudi@tjgo\.jus\.br/.test(t) && /sem número de processo/.test(t) && /CPF \[CPF\]/.test(t));
  confere('motivo sem o código técnico', !/código NAO_ENTENDIDO/.test(t));
  confere('Abrir no Gmail é link seguro', await page.getAttribute('[data-rea-id="19a0000000000001"] a.lnk', 'href') === 'https://mail.google.com/mail/?authuser=x#all/19a0000000000001');
  await foto(page, '1_caso');
  await page.click('[data-rea="lancar"][data-id="19a0000000000001"]'); await page.waitForTimeout(500);
  confere('janela Lançar abre', await page.isVisible('#reaJanela.aberto'));
  confere('número pré-preenchido com pontos e traço', await page.inputValue('#reaNum') === '5000001-11.2099.8.09.0001');
  confere('tribunal pelo número (TJGO)', await page.inputValue('#reaTrib') === 'TJGO');
  confere('texto vem do trecho', /Fica intimada/.test(await page.inputValue('#reaTexto')));
  confere('janela no meio da tela', await page.evaluate(() => { const r = document.querySelector('#reaJanela .md').getBoundingClientRect(); return Math.abs((r.top + r.bottom) / 2 - innerHeight / 2) < 40; }));
  await foto(page, '2_lancar');
  await page.fill('#reaNum', ''); await page.type('#reaNum', '123');
  await page.click('#reaOk'); await page.waitForTimeout(300);
  confere('número curto recusado na tela, sem chamar o banco', /20 dígitos/.test(await page.textContent('#reaMsg')) && !ult('radar_email_decidir'));
  await page.fill('#reaNum', ''); await page.type('#reaNum', '50000011120998090001');
  confere('máscara ao digitar', await page.inputValue('#reaNum') === '5000001-11.2099.8.09.0001');
  await page.click('#reaOk'); await page.waitForTimeout(900);
  let c = ult('radar_email_decidir');
  confere('lançar chama radar_email_decidir com os dados', c && c[1].p_decisao === 'lancar' && c[1].p_dados.numero === '50000011120998090001' && c[1].p_dados.tribunal === 'TJGO' && /^\d{4}-\d{2}-\d{2}$/.test(c[1].p_dados.data) && /Fica intimada/.test(c[1].p_dados.texto), c);
  confere('janela fecha e aviso de sucesso', !(await page.isVisible('#reaJanela.aberto')) && /lançada/.test(await page.textContent('#toastWrap')));
  confere('tela recarregou sem o e-mail', chamadas.filter(x => x[0] === 'radar_email_pendentes').length >= 2 && !(await page.$('[data-rea-id="19a0000000000001"]')));
  // Sem processo
  await page.click('[data-cx-n="sem"]'); await page.waitForTimeout(600);
  t = await page.textContent('#area');
  confere('Sem processo: bloco dos e-mails com 1 (o de depois não conta)', /E-mails que o robô não entendeu/.test(t) && (await page.textContent('[data-cx-n="sem"] .q')).trim() === '1', (await page.textContent('[data-cx-n="sem"] .q')));
  confere('assunto e trecho com HTML como texto; nada executa', t.includes('<img src=x') && t.includes('<script>') && !(await page.evaluate(() => window.__xss)));
  confere('link javascript: não vira link', !(await page.$('[data-rea-id="19a0000000000002"] a.lnk')));
  confere('e-mail sem texto guardado explica', /não ficou guardado no SAGA/.test(t));
  confere('deixado para depois com selo e "Trazer de volta"', /Deixado para depois em/.test(t) && !!(await page.$('[data-rea="agora"][data-id="19a0000000000003"]')));
  await foto(page, '3_sem_processo');
  await page.click('[data-rea="lancar"][data-id="19a0000000000002"]'); await page.waitForTimeout(400);
  confere('sem número no e-mail: campo vazio e dica', await page.inputValue('#reaNum') === '' && /não trazia o número/.test(await page.textContent('#reaCorpo')));
  await page.type('#reaNum', '00000011120254020001'); await page.waitForTimeout(100);
  confere('tribunal pelo número (TRF2)', await page.inputValue('#reaTrib') === 'TRF2');
  await page.click('#reaOk'); await page.waitForTimeout(700);
  confere('erro do banco aparece na janela, que continua aberta', await page.isVisible('#reaJanela.aberto') && /já foi tratado/.test(await page.textContent('#reaMsg')));
  await page.click('#reaJanela [data-rea-fechar]'); await page.waitForTimeout(400);
  await page.click('[data-rea="nao"][data-id="19a0000000000002"]'); await page.waitForTimeout(400);
  await page.fill('#reaMotivo', 'aviso do sistema'); await page.click('#reaOk'); await page.waitForTimeout(800);
  c = ult('radar_email_decidir');
  confere('Não é intimação com motivo', c && c[1].p_decisao === 'nao_intimacao' && c[1].p_motivo === 'aviso do sistema', c);
  await page.click('[data-rea="agora"][data-id="19a0000000000003"]'); await page.waitForTimeout(800);
  confere('Trazer de volta', ult('radar_email_decidir')[1].p_decisao === 'agora' && (await page.textContent('[data-cx-n="sem"] .q')).trim() === '1');
  await page.click('[data-rea="depois"][data-id="19a0000000000003"]'); await page.waitForTimeout(800);
  confere('Ver depois', ult('radar_email_decidir')[1].p_decisao === 'depois');
  confere('sem erro no console', erros.length === 0, erros);
  await ctx.close();

  console.log('Claro:');
  ({ ctx, page, erros } = await contexto('agentes_aprovar.html?casos=sem', { claro: true }));
  confere('claro: abre em Sem processo com os e-mails', /E-mails que o robô não entendeu/.test(await page.textContent('#area')));
  await foto(page, '4_claro');
  confere('claro sem erro', erros.length === 0, erros);
  await ctx.close();

  console.log('iPhone:');
  ({ ctx, page, erros } = await contexto('agentes_aprovar.html?casos=sem', devices['iPhone 13']));
  confere('celular: sem rolar para o lado', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await foto(page, '5_iphone');
  await page.click('[data-rea="lancar"][data-id="19a0000000000002"]'); await page.waitForTimeout(500);
  confere('celular: janela cabe na tela', await page.evaluate(() => { const r = document.querySelector('#reaJanela .md').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1 && r.top >= 0 && r.bottom <= innerHeight + 1; }));
  confere('celular: botões com 40 px', await page.evaluate(() => document.getElementById('reaOk').getBoundingClientRect().height >= 39));
  await foto(page, '6_iphone_lancar');
  confere('iPhone sem erro', erros.length === 0, erros);
  await ctx.close();

  await nav.close(); srv.close();
  console.log(falhas ? '\nFALHOU: ' + falhas + ' de ' + (ok + falhas) : '\nTUDO CERTO: ' + ok + ' conferências');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
