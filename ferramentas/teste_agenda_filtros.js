/* Teste do FILTRO DOS EVENTOS da Agenda (10/12/2026) no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_agenda_filtros.js [--prints pasta]
   Confere: botão Filtros, tipo/situação/quem vê com a quantidade, busca por cliente, código VMM e nº do processo,
   as 4 visões, resumo com "Limpar filtros", volta pelo SagaVolta (F5), agenda do escritório, celular sem rolar para o lado,
   nome com HTML como texto (nada executa), sem erro no console. */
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

// ---------- dados inventados (dezembro do ano corrente) ----------
const hoje = new Date(); const A = hoje.getFullYear(), M = hoje.getMonth();
const quando = (dia, h, mi) => new Date(A, M, dia, h, mi || 0).toISOString();
const PROC = { codigo: 'VMM-01234-PSS', numero_processo_cnj: '0801234-56.2024.4.05.8000', tit_f: { nome_completo: 'Maria das Dores Lima', codigo: 'VMM-01234' } };
const PROC2 = { codigo: 'VMM-00877-IRRA', numero_processo_cnj: '0004567-11.2023.4.05.8001', tit_f: { nome_completo: 'José Arnaldo Costa', codigo: 'VMM-00877' } };
let n = 0;
const ev = (dia, h, tipo, titulo, extra) => Object.assign({ id: 'c' + (++n), titulo, tipo, data_hora_inicio: quando(dia, h), data_hora_fim: quando(dia, h + 1), local_ou_link: null, observacao: null,
  criado_por_id: 'p1', responsavel_id: 'p1', processo_id: null, concluido: false, visibilidade: 'escritorio', repete: 'nao', repete_ate: null, ocorrencias_concluidas: [], pessoa_id: null, cli_f: null, proc_f: null, proc_area: null }, extra || {});
const COMPS = [
  ev(2, 9, 'retorno', 'Retorno: Maria das Dores Lima', { processo_id: 'pr1', proc_f: PROC, concluido: true }),
  ev(3, 10, 'retorno', 'Retorno: José Arnaldo Costa', { processo_id: 'pr2', proc_f: PROC2 }),
  ev(4, 14, 'Audiencia', 'Audiência de conciliação', { processo_id: 'pr1', proc_f: PROC, local_ou_link: 'JFAL 3ª Vara' }),
  ev(5, 11, 'Reuniao', 'Reunião com o parceiro', { visibilidade: 'particular' }),
  ev(8, 9, 'retorno', 'Retorno: Francisca Moura', { concluido: true }),
  ev(9, 15, 'Atendimento', 'Atendimento: Pedro Henrique Alves', { pessoa_id: 'pes5', cli_f: { nome_completo: 'Pedro Henrique Alves', codigo: 'VMM-02210' } }),
  ev(10, 9, 'retorno', 'Retorno: Benedita Souza'),
  ev(10, 16, 'Outros', 'Cliente <img src=x onerror="window.__xss=1"> "aspas" `crase`'),
  ev(11, 10, 'Reuniao', 'Reunião da equipe do Jurídico'),
  ev(15, 9, 'retorno', 'Retorno: Raimundo Nonato Silva'),
  ev(16, 14, 'Audiencia', 'Audiência de instrução', { processo_id: 'pr2', proc_f: PROC2 }),
  ev(17, 9, 'Pericia', 'Perícia médica (INSS)', { visibilidade: 'particular' }),
  ev(18, 10, 'retorno', 'Retorno: Helena Prado'),
  ev(22, 9, 'Outros', 'Conferir pasta do arquivo'),
  ev(23, 11, 'retorno', 'Retorno: Otávio Mendes')
];
const TAREFAS = [
  { id: 't1', titulo: 'Protocolar manifestação', tipo: 'processual', data_prazo: new Date(A, M, 12).toISOString().slice(0, 10), responsavel_id: 'p1', concluida: false },
  { id: 't2', titulo: 'Fazer o cálculo do PSS', tipo: 'processual', data_prazo: new Date(A, M, 19).toISOString().slice(0, 10), responsavel_id: 'p1', concluida: false }
];
const PRAZOS = [
  { id: 't9', titulo: 'Prazo: contrarrazões', codigo: 'VMM-01234-PSS', cliente: 'Maria das Dores Lima', data_prazo: new Date(A, M, 14).toISOString().slice(0, 10), responsavel_id: 'p1', concluida: false, pode_editar: true }
];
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
    case 'agenda_prazos_intimacoes': return PRAZOS;
    default: return null;
  }
}
const selects = [];
async function banco(route) {
  const req = route.request(), u = new URL(req.url()), p = u.pathname;
  const cab = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Access-Control-Expose-Headers': 'Content-Range' };
  if (req.method() === 'OPTIONS') return route.fulfill({ status: 200, headers: cab, body: '' });
  const json = o => route.fulfill({ status: 200, headers: Object.assign({ 'Content-Type': 'application/json' }, cab), body: JSON.stringify(o) });
  if (p.startsWith('/auth/v1/user')) return json(USUARIO);
  if (p.startsWith('/auth/v1/token')) return json(SESSAO);
  if (p.startsWith('/rest/v1/rpc/')) { let c = {}; try { c = req.postDataJSON() || {}; } catch (e) {} return json(rpc(p.slice(13), c)); }
  if (p.startsWith('/rest/v1/')) {
    const t = p.slice(9);
    if (t === 'usuarios') return json([PERFIL]);
    if (t === 'compromissos') { selects.push(u.searchParams.get('select')); const r = u.searchParams.get('repete'); return json(r === 'eq.nao' ? COMPS : []); }
    if (t === 'tarefas') return json(TAREFAS);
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
  const srv = await servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/';
  const nav = await chromium.launch();
  async function contexto(opc) {
    const ctx = await nav.newContext(Object.assign({ viewport: { width: 1500, height: 920 } }, opc || {}));
    await ctx.route(SUPA + '/**', banco);
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, body: '' }));
    await ctx.addInitScript(semente, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, claro: !!(opc && opc.claro) });
    const page = await ctx.newPage(); const erros = [];
    page.on('pageerror', e => erros.push(String(e.message || e)));
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon|WebSocket connection/.test(m.text())) erros.push('console: ' + m.text().slice(0, 200)); });
    await page.goto(base + 'calendario_padrao_metalico.html', { waitUntil: 'load' });
    await page.waitForSelector('#btnFiltrosAg', { timeout: 15000 });
    await page.waitForFunction(() => (window.compromissosTodos || []).length > 0, null, { timeout: 15000 });
    await page.waitForTimeout(600);
    return { ctx, page, erros };
  }
  const foto = async (page, nome) => { if (PRINTS) { fs.mkdirSync(PRINTS, { recursive: true }); await page.screenshot({ path: path.join(PRINTS, nome + '.png') }); } };
  const visiveis = page => page.evaluate(() => (window.compromissos || []).length + (window.tarefas || []).length);
  const tela = page => page.textContent('#calendarioWrap');

  console.log('Computador, escuro (Minha agenda):');
  let { ctx, page, erros } = await contexto({ deviceScaleFactor: PRINTS ? 2 : 1 });
  confere('select traz cliente e processo para a busca', selects.some(s => /cli_f:pessoas!pessoa_id/.test(s) && /proc_f:processos!processo_id/.test(s)));
  confere('começa sem filtro: todos os eventos', await visiveis(page) === COMPS.length + TAREFAS.length, await visiveis(page));
  await foto(page, '0_agenda_sem_filtro');
  await page.click('#btnFiltrosAg'); await page.waitForTimeout(500);
  confere('painel abre', await page.isVisible('#agFiltros'));
  const qRet = await page.textContent('[data-tipo="retorno"] .ag-f-q');
  confere('tipo Retorno mostra a quantidade (7)', qRet.trim() === '7', qRet);
  confere('chip Minhas tarefas com 2', (await page.textContent('[data-tipo="_tarefas"] .ag-f-q')).trim() === '2');
  confere('nome do tipo com acento (Audiência)', /Audiência/.test(await page.textContent('#agFiltros')));
  await foto(page, '1_painel_aberto');
  await page.click('[data-tipo="Audiencia"]'); await page.click('[data-tipo="Reuniao"]'); await page.waitForTimeout(400);
  confere('Audiência + Reunião = 4 eventos', await visiveis(page) === 4, await visiveis(page));
  confere('o mês só mostra esses', !/Retorno: Benedita/.test(await tela(page)) && /Audiência de conciliação/.test(await tela(page)));
  confere('número de filtros no botão', (await page.textContent('#agFiltrosNum')).trim() === '1');
  await foto(page, '2_tipos_escolhidos');
  await page.click('[data-g="vis"][data-v="particular"]'); await page.waitForTimeout(400);
  confere('+ só particulares = 1 (Reunião com o parceiro)', await visiveis(page) === 1);
  await page.click('[data-limpar]'); await page.waitForTimeout(400);
  confere('Limpar filtros volta tudo', await visiveis(page) === COMPS.length + TAREFAS.length);
  // busca
  await page.fill('#agFiltroBusca', 'VMM-01234'); await page.waitForTimeout(500);
  confere('busca pelo código VMM acha os 2 do processo', await visiveis(page) === 2, await visiveis(page));
  confere('busca mantém o foco', await page.evaluate(() => document.activeElement && document.activeElement.id === 'agFiltroBusca'));
  await page.fill('#agFiltroBusca', '00045671120234058001'); await page.waitForTimeout(500);
  confere('busca pelo nº do processo sem pontos', await visiveis(page) === 2, await visiveis(page));
  await page.fill('#agFiltroBusca', 'pedro alves'); await page.waitForTimeout(500);
  confere('busca pelo nome do cliente (palavras soltas)', await visiveis(page) === 1);
  await page.fill('#agFiltroBusca', 'pericia'); await page.waitForTimeout(500);
  confere('busca sem acento acha "Perícia"', await visiveis(page) === 1);
  await page.fill('#agFiltroBusca', ''); await page.waitForTimeout(400);
  await page.click('[data-g="situacao"][data-v="concluidos"]'); await page.waitForTimeout(400);
  confere('só concluídos = 2', await visiveis(page) === 2);
  await page.click('[data-g="situacao"][data-v="abertos"]'); await page.click('[data-tipo="retorno"]'); await page.waitForTimeout(400);
  confere('retornos abertos = 5', await visiveis(page) === 5, await visiveis(page));
  // as outras visões
  for (const v of ['Lista', 'Semana', 'Dia', 'Mes']) {
    await page.click('#btnView' + v); await page.waitForTimeout(700);
    confere('filtro vale na visão ' + v, await page.evaluate(() => (window.compromissos || []).every(c => c.tipo === 'retorno' && !c.concluido)));
  }
  await page.click('#btnViewLista'); await page.waitForTimeout(700);
  await foto(page, '3_lista_retornos_abertos');
  // fecha o painel: o resumo fica
  await page.click('#btnFiltrosAg'); await page.waitForTimeout(600);
  confere('painel fecha e o resumo dos filtros fica à vista', !(await page.isVisible('#agFiltros')) && await page.isVisible('#agFiltrosResumo'));
  confere('resumo diz "5 de 17"', /5 de 17/.test(await page.textContent('#agFiltrosResumo')), await page.textContent('#agFiltrosResumo'));
  await foto(page, '4_resumo_painel_fechado');
  // F5: volta como estava (SagaVolta)
  await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => (window.compromissosTodos || []).length > 0); await page.waitForTimeout(800);
  confere('F5 traz o filtro de volta', await visiveis(page) === 5, await visiveis(page));
  await page.click('#agFiltrosResumo [data-limpar]'); await page.waitForTimeout(500);
  confere('Limpar no resumo', await visiveis(page) === COMPS.length + TAREFAS.length);
  // HTML como texto
  await page.click('#btnViewMes'); await page.waitForTimeout(600);
  await page.click('#btnFiltrosAg'); await page.waitForTimeout(400);
  await page.fill('#agFiltroBusca', '<img'); await page.waitForTimeout(500);
  confere('busca com HTML acha o evento e mostra como texto', await visiveis(page) === 1 && (await tela(page)).includes('<img'));
  confere('nada executou', !(await page.evaluate(() => window.__xss)));
  await page.fill('#agFiltroBusca', ''); await page.waitForTimeout(400);
  // agenda do escritório
  await page.click('#btnEscopoEscritorio'); await page.waitForTimeout(900);
  confere('escritório: chip Prazos de intimação', /Prazos de intimação/.test(await page.textContent('#agFiltros')));
  confere('escritório: sem "Quem vê"', !/Quem vê/.test(await page.textContent('#agFiltros')));
  await page.fill('#agFiltroBusca', 'contrarrazoes'); await page.waitForTimeout(500);
  confere('escritório: busca acha o prazo da intimação', await visiveis(page) === 1, await visiveis(page));
  await foto(page, '5_escritorio_busca');
  await page.fill('#agFiltroBusca', ''); await page.waitForTimeout(300);
  await page.click('#btnEscopoMinha'); await page.waitForTimeout(700);
  confere('sem erro no console', erros.length === 0, erros);
  await ctx.close();

  console.log('Claro:');
  ({ ctx, page, erros } = await contexto({ deviceScaleFactor: PRINTS ? 2 : 1, claro: true }));
  if (!(await page.isVisible('#agFiltros'))) await page.click('#btnFiltrosAg');
  await page.waitForTimeout(400); await page.click('[data-tipo="retorno"]'); await page.waitForTimeout(400);
  await foto(page, '6_claro');
  await page.click('[data-limpar]');
  confere('claro sem erro', erros.length === 0, erros);
  await ctx.close();

  console.log('iPhone:');
  ({ ctx, page, erros } = await contexto(Object.assign({}, devices['iPhone 13'])));
  if (!(await page.isVisible('#agFiltros'))) await page.click('#btnFiltrosAg');
  await page.waitForTimeout(500);
  await page.click('[data-tipo="retorno"]'); await page.waitForTimeout(400);
  confere('celular: sem rolar para o lado', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]));
  confere('celular: botões de 40 px', await page.$eval('[data-tipo="retorno"]', b => b.getBoundingClientRect().height >= 40));
  if (PRINTS) await page.screenshot({ path: path.join(PRINTS, '7_iphone.png'), fullPage: false });
  await page.click('[data-limpar]');
  confere('celular sem erro', erros.length === 0, erros);
  await ctx.close();

  await nav.close(); srv.close();
  console.log('\n' + ok + ' certos, ' + falhas + ' falhas');
  process.exit(falhas ? 1 : 0);
})();
