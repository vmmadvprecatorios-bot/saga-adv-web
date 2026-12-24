/* Teste da tela SAGA IA (24/12/2026, bloco 648) no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_saga_ia.js [--prints pasta]
   Confere: sem permissão (aviso), sem chave (aviso ao administrador), conversa nova com resposta aos poucos (SSE simulado),
   linha "Consultei", texto da IA com HTML aparecendo como texto, links só https, erro da função à vista, lista de conversas,
   abrir conversa antiga, renomear, arquivar, Configurar (chave nunca volta para a tela), Uso e gastos, claro e iPhone.
   Etapa 2 (bloco 651): cartão de mudança (Confirmar / Cancelar), texto do cartão com HTML como texto, decisão mandada
   à função, cartão que vence quando a pessoa escreve outra coisa, cartões ao reabrir a conversa. */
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
let SIT = { pode: true, admin: true, ativo: true, chave: true, chave_final: 'AbCd', modelo: 'claude-sonnet-5-6', modelos: ['claude-sonnet-5-6', 'claude-haiku-5-5'], limite_dia_usd: null, teto_mes_usd: 150, cotacao_usd: 5.5, dia_usd: 0.12, mes_usd: 3.4,
  config: { ativo: true, modelo: 'claude-sonnet-5-6', modelos: ['claude-sonnet-5-6', 'claude-haiku-5-5'], limite_dia_usd: 1, teto_mes_usd: 150, aviso_pct: 70, cotacao_usd: 5.5, chave_final: 'AbCd' } };
const CONVS = [{ id: '11111111-1111-4111-8111-111111111111', titulo: 'Intimações de ontem', arquivada: false, atualizado_em: new Date(Date.now() - 86400000 * 2).toISOString() }];
const MSGS = { '11111111-1111-4111-8111-111111111111': [{ papel: 'user', texto: 'Quais intimações chegaram?' }, { papel: 'assistant', texto: 'Chegaram **2** intimações:\n\n- VMM-00001-PSS\n- VMM-00002-IRRRA', ferramentas: ['listar_intimacoes'] }] };
let MODO_FUNC = 'ok', NPROP = 0;
const PROPS = { '11111111-1111-4111-8111-111111111111': [{ id: '44444444-4444-4444-8444-444444444444', titulo: 'Concluir a tarefa "Ligar <b>y</b>"', situacao: 'executada', criado_em: new Date(Date.now() - 86400000).toISOString() }] };
const chamadas = [];
function rpc(nome, c) {
  chamadas.push([nome, c]);
  switch (nome) {
    case 'saga_inicio': return { perfil: PERFIL, permissoes: PERMS, equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'minhas_permissoes': return PERMS;
    case 'acesso_verificar': return { ok: true };
    case 'saga_ia_situacao': return SIT;
    case 'saga_ia_conversas': return CONVS.filter(x => !!x.arquivada === !!c.p_arquivadas && (!c.p_busca || x.titulo.toLowerCase().includes(c.p_busca.toLowerCase())));
    case 'saga_ia_conversa': { const cv = CONVS.find(x => x.id === c.p_conversa); return { conversa: cv || null, mensagens: MSGS[c.p_conversa] || [] }; }
    case 'saga_ia_conversa_salvar': { const cv = CONVS.find(x => x.id === c.p_conversa); if (c.p_titulo) cv.titulo = c.p_titulo; if (c.p_arquivada != null) cv.arquivada = c.p_arquivada; return { ok: true }; }
    case 'saga_ia_chave_salvar': if (!/^sk-ant-/.test(c.p_chave)) return { __erro: { message: 'Essa chave não parece uma chave de API da Anthropic' } }; SIT.chave = true; SIT.chave_final = c.p_chave.slice(-4); return SIT;
    case 'saga_ia_config_salvar': Object.assign(SIT.config, c.p_cfg); SIT.modelo = c.p_cfg.modelo; SIT.ativo = c.p_cfg.ativo; return SIT;
    case 'saga_ia_propostas': return PROPS[c.p_conversa] || [];
    case 'saga_ia_uso_painel': return { cotacao_usd: 5.5, total: { perguntas: 3, custo_usd: 0.27, erros: 1, tokens_entrada: 9000, tokens_saida: 900, cache_lido: 20000, cache_gravado: 3000 },
      por_pessoa: [{ nome: 'Pessoa <b>de</b> Teste', perguntas: 3, custo_usd: 0.27 }], por_dia: [{ dia: new Date().toISOString().slice(0, 10), perguntas: 3, custo_usd: 0.27 }],
      por_modelo: [{ modelo: 'claude-sonnet-5-6', perguntas: 3, custo_usd: 0.27 }], erros: [{ quando: new Date().toISOString(), situacao: 'erro', erro: 'A Anthropic está sobrecarregada (erro 529)', nome: 'Pessoa de Teste' }] };
    default: return null;
  }
}
const sse = (ev, d) => 'event: ' + ev + '\ndata: ' + JSON.stringify(d) + '\n\n';
let corpoFunc = null;
async function banco(route) {
  const req = route.request(), u = new URL(req.url()), p = u.pathname;
  const cab = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Access-Control-Expose-Headers': 'Content-Range' };
  if (req.method() === 'OPTIONS') return route.fulfill({ status: 200, headers: cab, body: '' });
  const json = (o, st) => route.fulfill({ status: st || 200, headers: Object.assign({ 'Content-Type': 'application/json' }, cab), body: JSON.stringify(o) });
  if (p === '/functions/v1/saga-ia') {
    corpoFunc = req.postDataJSON(); const auth = req.headers()['authorization'] || '';
    if (!/^Bearer .+/.test(auth)) return json({ ok: false, erro: 'sem login' }, 401);
    if (corpoFunc.acao === 'decidir') {
      let d = sse('inicio', { conversa_id: '22222222-2222-4222-8222-222222222222' });
      if (corpoFunc.decisao === 'confirmar') d += sse('ferramenta', { nome: 'criar_tarefa', titulo: 'Fazendo a mudança' }) + sse('mudanca', { ok: true, texto: 'Feito.', link: 'minhas_tarefas.html?tarefa=55555555-5555-4555-8555-555555555555', link_nome: 'Abrir a tarefa' }) + sse('texto', { t: 'Pronto: criei a tarefa.' });
      else d += sse('mudanca', { ok: false, cancelada: true, texto: 'Cancelado' }) + sse('texto', { t: 'Tudo bem, não mudei nada.' });
      d += sse('fim', { situacao: 'ok' });
      return route.fulfill({ status: 200, headers: Object.assign({ 'Content-Type': 'text/event-stream; charset=utf-8' }, cab), body: d });
    }
    if (MODO_FUNC === 'proposta') {
      let d = sse('inicio', { conversa_id: corpoFunc.conversa_id }) + sse('ferramenta', { nome: 'buscar', titulo: 'Buscar' }) + sse('texto', { t: 'Vou criar a tarefa.' });
      NPROP++; d += sse('proposta', { id: '33333333-3333-4333-8333-33333333333' + NPROP, ferramenta: 'criar_tarefa', titulo: 'Criar tarefa', frase: 'Criar a tarefa "Ligar <img src=x onerror=window.__xss2=1>" no processo VMM-00007-PSS.', detalhes: [['titulo', 'Ligar <b>x</b>'], ['prazo', '2026-12-30']] });
      d += sse('fim', { situacao: 'ok' });
      return route.fulfill({ status: 200, headers: Object.assign({ 'Content-Type': 'text/event-stream; charset=utf-8' }, cab), body: d });
    }
    if (MODO_FUNC === 'limite') return json({ ok: false, erro: 'Você chegou ao limite de hoje do Saga IA (US$ 1).' }, 400);
    const id = corpoFunc.conversa_id || '22222222-2222-4222-8222-222222222222';
    if (!corpoFunc.conversa_id && !CONVS.find(x => x.id === id)) CONVS.unshift({ id, titulo: corpoFunc.texto.slice(0, 80), arquivada: false, atualizado_em: new Date().toISOString() });
    let b = sse('inicio', { conversa_id: id, modelo: 'claude-sonnet-5-6' });
    if (MODO_FUNC === 'erro') { b += sse('erro', { erro: 'A Anthropic está sobrecarregada agora (erro 529): tente de novo em alguns minutos' }) + sse('fim', { situacao: 'erro' }); }
    else {
      b += sse('ferramenta', { nome: 'listar_intimacoes', titulo: 'Intimações' });
      ['Encontrei **3** intimações abertas.\n\n', '- VMM-00007-PSS <img src=x onerror="window.__xss=1">\n', '- Ficha: [abrir](https://vmmadvprecatorios-bot.github.io/saga-adv-web/ficha.html?id=1)\n', '- [ruim](javascript:alert(1))'].forEach(t => { b += sse('texto', { t }); });
      b += sse('fim', { conversa_id: id, custo_usd: 0.08, modelo: 'claude-sonnet-5-6', situacao: 'ok' });
      MSGS[id] = (MSGS[id] || []).concat([{ papel: 'user', texto: corpoFunc.texto }, { papel: 'assistant', texto: 'ok', ferramentas: ['listar_intimacoes'] }]);
    }
    return route.fulfill({ status: 200, headers: Object.assign({ 'Content-Type': 'text/event-stream; charset=utf-8' }, cab), body: b });
  }
  if (p.startsWith('/auth/v1/user')) return json(USUARIO);
  if (p.startsWith('/auth/v1/token')) return json(SESSAO);
  if (p.startsWith('/rest/v1/rpc/')) { let c = {}; try { c = req.postDataJSON() || {}; } catch (e) {} const r = rpc(p.slice(13), c); if (r && r.__erro) return json(r.__erro, 400); return json(r); }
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
  async function contexto(opc) {
    opc = opc || {};
    const ctx = await nav.newContext(Object.assign({ viewport: { width: 1440, height: 920 }, deviceScaleFactor: PRINTS ? 2 : 1 }, opc.dev || {}));
    await ctx.route(SUPA + '/**', banco);
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, body: '' }));
    await ctx.addInitScript(semente, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, claro: !!opc.claro });
    const page = await ctx.newPage(); const erros = [];
    page.on('pageerror', e => erros.push(String(e.message || e)));
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon|WebSocket connection|status of 40/.test(m.text())) erros.push('console: ' + m.text().slice(0, 200)); });
    await page.goto(base + (opc.pagina || 'saga_ia.html') + (opc.q || ''), { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    return { ctx, page, erros };
  }
  const foto = async (page, nome) => { if (PRINTS) { fs.mkdirSync(PRINTS, { recursive: true }); await page.screenshot({ path: path.join(PRINTS, nome + '.png') }); } };

  console.log('Computador, escuro (administrador):');
  let { ctx, page, erros } = await contexto();
  await page.waitForSelector('#iaCorpo:not([hidden])', { timeout: 15000 });
  confere('botões Configurar e Uso para o administrador', await page.isVisible('#iaConfigBtn') && await page.isVisible('#iaUsoBtn'));
  confere('lista com a conversa antiga', /Intimações de ontem/.test(await page.textContent('#iaLista')));
  confere('sugestões na conversa nova', await page.$$eval('[data-sug]', l => l.length) === 4);
  confere('gasto de hoje à vista', /Gasto de hoje: US\$ 0,12/.test(await page.textContent('#iaGasto')));
  await foto(page, '1_inicio');
  await page.fill('#iaTexto', 'Quais intimações estão abertas?');
  await page.press('#iaTexto', 'Enter'); await page.waitForTimeout(1200);
  confere('mandou para a função com o login e a pergunta', corpoFunc && corpoFunc.acao === 'enviar' && corpoFunc.texto === 'Quais intimações estão abertas?' && corpoFunc.conversa_id === null);
  const txt = await page.textContent('#iaMsgs');
  confere('resposta aparece', /Encontrei 3 intimações abertas/.test(txt), txt);
  confere('negrito vira <b>', await page.$eval('#iaMsgs .ia-msg.ia b', e => e.textContent) === '3');
  confere('HTML da IA aparece como texto', txt.includes('<img src=x') && !(await page.evaluate(() => window.__xss)));
  confere('link https vira link', await page.$$eval('#iaMsgs a[href^="https://vmmadv"]', l => l.length) === 1);
  confere('link javascript: não vira link', await page.$$eval('#iaMsgs a[href^="javascript"]', l => l.length) === 0);
  confere('linha Consultei', /Consultei: intimações/.test(txt));
  confere('conversa nova entra na lista e fica escolhida', await page.$$eval('#iaLista .ia-conv', l => l.length) === 2 && /Quais intimações/.test(await page.textContent('#iaLista .ia-conv.active')));
  confere('endereço com ?conversa=', /conversa=2222/.test(page.url()));
  await foto(page, '2_resposta');
  // segunda pergunta na mesma conversa
  await page.fill('#iaTexto', 'E as tarefas?'); await page.click('#iaEnviar'); await page.waitForTimeout(1000);
  confere('segunda pergunta vai na mesma conversa', corpoFunc.conversa_id === '22222222-2222-4222-8222-222222222222');
  // etapa 3: anexo lido no navegador (texto inventado, com HTML)
  await page.setInputFiles('#iaArquivo', { name: 'nota <b>fiscal</b>.txt', mimeType: 'text/plain', buffer: Buffer.from('Processo 0000000-00.2026.4.05.8000 <img src=x onerror="window.__xss3=1"> valor inventado') });
  await page.waitForTimeout(800);
  confere('anexo aparece pronto, nome como texto', /nota <b>fiscal<\/b>\.txt/.test(await page.textContent('#iaAnexos')) && /1 página/.test(await page.textContent('#iaAnexos')));
  await foto(page, '2a_anexo');
  await page.fill('#iaTexto', 'Resuma o anexo'); await page.click('#iaEnviar'); await page.waitForTimeout(1000);
  confere('anexo vai com a pergunta (só o texto)', Array.isArray(corpoFunc.anexos) && corpoFunc.anexos.length === 1 && /0000000-00/.test(corpoFunc.anexos[0].texto) && corpoFunc.anexos[0].paginas === 1, corpoFunc);
  confere('mensagem mostra a linha Anexos e some o chip', /Anexos: nota <b>fiscal<\/b>\.txt \(1 página\)/.test(await page.textContent('#iaMsgs')) && await page.isHidden('#iaAnexos') && !(await page.evaluate(() => window.__xss3)));
  await page.setInputFiles('#iaArquivo', { name: 'planilha.xlsx', mimeType: 'application/vnd.ms-excel', buffer: Buffer.from('x') });
  await page.waitForTimeout(600);
  confere('tipo não lido aparece com o motivo', /tipo não lido/.test(await page.textContent('#iaAnexos .ia-anx.erro')));
  await page.click('[data-anx-tirar]'); await page.waitForTimeout(200);
  confere('tirar o anexo', await page.isHidden('#iaAnexos'));
  // etapa 2: cartão de mudança
  MODO_FUNC = 'proposta'; await page.fill('#iaTexto', 'Crie uma tarefa para ligar'); await page.click('#iaEnviar'); await page.waitForTimeout(1000);
  confere('cartão de mudança aparece com Confirmar e Cancelar', await page.isVisible('.ia-cartao.sit-pendente [data-decidir="confirmar"]') && await page.isVisible('.ia-cartao.sit-pendente [data-decidir="cancelar"]'));
  const tc = await page.textContent('.ia-cartao');
  confere('frase e detalhes do cartão como texto', tc.includes('<img src=x') && tc.includes('Ligar <b>x</b>') && !(await page.evaluate(() => window.__xss2)), tc);
  confere('texto antes do cartão continua', /Vou criar a tarefa/.test(await page.textContent('#iaMsgs')));
  await foto(page, '2b_cartao');
  await page.click('[data-decidir="confirmar"]'); await page.waitForTimeout(1000);
  confere('decisão confirmar vai à função', corpoFunc.acao === 'decidir' && corpoFunc.proposta_id === '33333333-3333-4333-8333-333333333331' && corpoFunc.decisao === 'confirmar', corpoFunc);
  confere('cartão fica Feito e sem botões', await page.isVisible('.ia-cartao.sit-executada') && !(await page.$('.ia-cartao [data-decidir]')));
  confere('link Abrir a tarefa no cartão', (await page.getAttribute('.ia-cartao-link a', 'href')) === 'minhas_tarefas.html?tarefa=55555555-5555-4555-8555-555555555555');
  confere('resposta depois da mudança', /Pronto: criei a tarefa/.test(await page.textContent('#iaMsgs')));
  await foto(page, '2c_feito');
  await page.fill('#iaTexto', 'Outra'); await page.click('#iaEnviar'); await page.waitForTimeout(1000);
  await page.click('.ia-cartao.sit-pendente [data-decidir="cancelar"]'); await page.waitForTimeout(1000);
  confere('cancelar vai à função e o cartão fica Cancelado', corpoFunc.decisao === 'cancelar' && await page.isVisible('.ia-cartao.sit-cancelada') && /não mudei nada/.test(await page.textContent('#iaMsgs')));
  await page.fill('#iaTexto', 'Mais outra'); await page.click('#iaEnviar'); await page.waitForTimeout(1000);
  MODO_FUNC = 'ok'; await page.fill('#iaTexto', 'Esqueça'); await page.click('#iaEnviar'); await page.waitForTimeout(1000);
  confere('escrever outra coisa vence o cartão aberto', await page.isVisible('.ia-cartao.sit-expirada') && !(await page.$('.ia-cartao [data-decidir]')));
  // erro da função
  MODO_FUNC = 'erro'; await page.fill('#iaTexto', 'De novo'); await page.click('#iaEnviar'); await page.waitForTimeout(1000);
  confere('erro da IA à vista com o motivo e o código', /erro 529/.test(await page.textContent('#iaMsgs .ia-erro')));
  MODO_FUNC = 'limite'; await page.fill('#iaTexto', 'Mais uma'); await page.click('#iaEnviar'); await page.waitForTimeout(1000);
  confere('limite do dia à vista', /limite de hoje/.test(await page.textContent('#iaMsgs')));
  confere('botão Enviar volta', await page.isEnabled('#iaEnviar'));
  MODO_FUNC = 'ok';
  await foto(page, '3_erros');
  // abrir antiga
  await page.click('#iaLista [data-conv="11111111-1111-4111-8111-111111111111"]'); await page.waitForTimeout(700);
  confere('abre a conversa antiga com as mensagens', /Chegaram 2 intimações/.test(await page.textContent('#iaMsgs')) && (await page.textContent('#iaTitulo')) === 'Intimações de ontem');
  confere('cartão já decidido aparece ao reabrir (texto)', await page.isVisible('.ia-cartao.sit-executada') && /Ligar <b>y<\/b>/.test(await page.textContent('.ia-cartao')));
  // renomear
  await page.click('#iaRenomear'); await page.waitForTimeout(400);
  await page.fill('#iaJNome', 'Intimações <b>x</b>'); await page.click('[data-j="renomear"]'); await page.waitForTimeout(600);
  confere('renomeou (texto, não HTML)', (await page.textContent('#iaTitulo')) === 'Intimações <b>x</b>' && /Intimações <b>x<\/b>/.test(await page.textContent('#iaLista')));
  // arquivar
  await page.click('#iaArquivar'); await page.waitForTimeout(700);
  confere('arquivada sai da lista', !(await page.$('#iaLista [data-conv="11111111-1111-4111-8111-111111111111"]')));
  await page.click('#iaArqBtn'); await page.waitForTimeout(600);
  confere('aparece em Ver arquivadas', !!(await page.$('#iaLista [data-conv="11111111-1111-4111-8111-111111111111"]')));
  await page.click('#iaArqBtn'); await page.waitForTimeout(400);
  // configurar
  await page.click('#iaConfigBtn'); await page.waitForTimeout(500);
  confere('janela Configurar abre', await page.isVisible('#iaJanela.aberto'));
  confere('campo da chave vazio, mostra só o final', (await page.inputValue('#iaCChave')) === '' && /AbCd/.test(await page.getAttribute('#iaCChave', 'placeholder')));
  const cx = await page.$eval('#iaJCaixa', e => { const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, h: innerHeight }; });
  confere('janela dentro da tela', cx.top >= 0 && cx.bottom <= cx.h + 1, cx);
  await foto(page, '4_configurar');
  await page.fill('#iaCChave', 'errada'); await page.click('[data-j="config"]'); await page.waitForTimeout(600);
  confere('chave errada mostra o motivo', /não parece/.test(await page.textContent('#iaJErro')));
  await page.fill('#iaCChave', 'sk-ant-api03-INVENTADA-para-teste-0000XyZw'); await page.fill('#iaCDia', '1,50'); await page.selectOption('#iaCModelo', 'claude-haiku-5-5');
  await page.click('[data-j="config"]'); await page.waitForTimeout(700);
  const cf = chamadas.filter(c => c[0] === 'saga_ia_config_salvar').pop();
  confere('salvou com 1,50 e Haiku', cf && cf[1].p_cfg.limite_dia_usd === 1.5 && cf[1].p_cfg.modelo === 'claude-haiku-5-5', cf);
  confere('janela fechou e chave não ficou na tela', !(await page.isVisible('#iaJanela.aberto')) && !(await page.content()).includes('INVENTADA-para-teste'));
  // uso
  await page.click('#iaUsoBtn'); await page.waitForTimeout(700);
  const uso = await page.textContent('#iaUsoCorpo');
  confere('uso: números e tabelas', /US\$ 0,27/.test(uso) && /R\$ 1,49/.test(uso) && /erro 529/.test(uso), uso.slice(0, 200));
  confere('nome com HTML como texto no uso', uso.includes('Pessoa <b>de</b> Teste'));
  await foto(page, '5_uso');
  await page.click('[data-per="mes"]'); await page.waitForTimeout(500);
  const pu = chamadas.filter(c => c[0] === 'saga_ia_uso_painel').pop();
  confere('período Este mês começa no dia 1', /-01$/.test(pu[1].p_de));
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  confere('sem erro de página', erros.length === 0, erros);
  await ctx.close();

  console.log('Sem permissão:');
  SIT = Object.assign({}, SIT, { pode: false, admin: false });
  ({ ctx, page, erros } = await contexto());
  await page.waitForSelector('#iaAviso:not([hidden])', { timeout: 15000 });
  confere('aviso de permissão', /ainda não usa o Saga IA/.test(await page.textContent('#iaAviso')) && await page.isHidden('#iaCorpo'));
  confere('sem Configurar', await page.isHidden('#iaConfigBtn'));
  await ctx.close();

  console.log('Sem chave (administrador):');
  SIT = Object.assign({}, SIT, { pode: true, admin: true, chave: false });
  ({ ctx, page, erros } = await contexto());
  await page.waitForSelector('#iaAviso:not([hidden])', { timeout: 15000 });
  confere('aviso de falta a chave com o caminho', /Configurar/.test(await page.textContent('#iaAviso')));
  await ctx.close();
  SIT.chave = true;

  console.log('Claro:');
  ({ ctx, page, erros } = await contexto({ claro: true, q: '?conversa=11111111-1111-4111-8111-111111111111' }));
  await page.waitForSelector('#iaCorpo:not([hidden])', { timeout: 15000 });
  await page.waitForTimeout(600);
  confere('?conversa= abre a conversa', /Chegaram 2/.test(await page.textContent('#iaMsgs')));
  await foto(page, '6_claro');
  await ctx.close();

  console.log('Painel ao lado:');
  ({ ctx, page, erros } = await contexto({ q: '?painel=1' }));
  await page.waitForSelector('#iaCorpo:not([hidden])', { timeout: 15000 });
  confere('modo painel: sem barra e sem menu do SAGA', await page.isHidden('#sidebarSaga') && await page.isHidden('#topbarSaga') && await page.isVisible('#iaConvBtn'));
  await page.click('#iaConvBtn'); await page.waitForTimeout(300);
  confere('Conversas abre a lista no painel', await page.isVisible('#iaLista'));
  await ctx.close();
  ({ ctx, page, erros } = await contexto({ pagina: 'atualizacoes.html' }));
  await page.waitForTimeout(1500);
  confere('botão do Saga IA na barra de cima', await page.isVisible('#iaBtn'));
  await page.click('#iaBtn'); await page.waitForTimeout(700);
  const pn = await page.$eval('#sagaIaPainel', e => { const r = e.getBoundingClientRect(); return { top: r.top, right: innerWidth - r.right, w: r.width, src: e.querySelector('iframe').getAttribute('src') }; });
  confere('painel abre à direita, abaixo da barra, com o Saga IA dentro', pn.top >= 64 && pn.w > 300 && /saga_ia\.html\?painel=1/.test(pn.src), pn);
  const fr = page.frame({ url: /saga_ia\.html\?painel=1/ });
  await page.waitForTimeout(1500);
  confere('dentro do painel o chat abre', fr && await fr.isVisible('#iaTexto'));
  await foto(page, '6b_painel');
  await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  confere('Esc fecha o painel', !(await page.isVisible('#sagaIaPainel.aberto')) && (await page.getAttribute('#iaBtn', 'aria-expanded')) === 'false');
  await page.keyboard.press('Alt+i'); await page.waitForTimeout(500);
  confere('Alt+I abre de novo', await page.isVisible('#sagaIaPainel.aberto'));
  confere('sem erro de página com o painel', erros.length === 0, erros);
  await ctx.close();

  console.log('iPhone:');
  ({ ctx, page, erros } = await contexto({ dev: devices['iPhone 13'] }));
  await page.waitForSelector('#iaCorpo:not([hidden])', { timeout: 15000 });
  await page.fill('#iaTexto', 'Oi'); await page.click('#iaEnviar'); await page.waitForTimeout(1200);
  const larg = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, w: innerWidth }));
  confere('não rola para o lado', larg.s <= larg.w + 1, larg);
  await foto(page, '7_iphone');
  confere('sem erro de página no iPhone', erros.length === 0, erros);
  await ctx.close();
  ({ ctx, page, erros } = await contexto({ dev: devices['iPhone 13'], pagina: 'atualizacoes.html' }));
  await page.waitForTimeout(1500);
  const bb = await page.evaluate(() => { const b = document.getElementById('iaBtn'); const r = b && b.getBoundingClientRect(); return { s: document.documentElement.scrollWidth, w: innerWidth, vis: !!(r && r.width), dir: r ? r.right : 0 }; });
  confere('iPhone: botão do Saga IA não aperta a barra (fica só no menu)', bb.s <= bb.w + 1 && !bb.vis, bb);
  if (bb.vis) { await page.click('#iaBtn'); await page.waitForTimeout(700); const pw = await page.$eval('#sagaIaPainel', e => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, w: innerWidth }; }); confere('iPhone: painel ocupa a largura sem passar', pw.l >= 0 && pw.r <= pw.w + 1, pw); await foto(page, '7b_iphone_painel'); }
  await ctx.close();

  await nav.close(); srv.close();
  console.log(`\n${ok} ok, ${falhas} falharam`);
  process.exit(falhas ? 1 : 0);
})();
