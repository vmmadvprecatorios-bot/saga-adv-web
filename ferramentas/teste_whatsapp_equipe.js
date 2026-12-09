/* Teste da tela "WhatsApp da equipe" (bloco 595) no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_whatsapp_equipe.js [--prints pasta]
   Confere: abre nas 3 visões, filtros mandam os parâmetros certos, conversa abre ao lado (só leitura), mudar etapa,
   nome com HTML aparece como texto (nada executa), celular sem rolar para o lado, tema claro, sem erro no console. */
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

// ---------- dados inventados ----------
const agora = Date.now(), min = 60000;
const iso = t => new Date(t).toISOString();
const ETAPAS = [['e1', 'Novo contato', '#4b8af5'], ['e2', 'Em contato', '#2bb3a3'], ['e3', 'Conversando', '#7c6cf0'], ['e4', 'Documentação pedida', '#e0a93b'], ['e5', 'Documentos em mãos', '#c58b2f'], ['e6', 'Virou cliente', '#4cc38a'], ['e7', 'Sem sucesso', '#8a94a6']];
const ETIQ = [['t1', 'Urgente', '#e5636a'], ['t2', 'Retornar ligação', '#e0a93b'], ['t3', 'Lead de anúncio', '#4b8af5'], ['t4', 'Herdeiro', '#7c6cf0']];
const NUMS = [['n1', 'Ana · Captação', '5582999990001', 'conectado'], ['n2', 'Bia · Captação', '5582999990002', 'conectado'], ['n3', 'Dani · Jurídico', '5582999990003', 'conectado'], ['n4', 'Carla · Administrativo', '5582999990004', 'desconectado']];
const NOMES = ['Luiz Gonzaga Ferreira', 'Maria das Dores Lima', null, 'Antônia Ribeiro Santos', 'Pedro Henrique Alves', 'Francisca Moura', 'Raimundo Nonato Silva', 'Sebastião Araújo', 'José Arnaldo Costa', 'Teresa Cristina Gomes',
  'Cliente <img src=x onerror="window.__xss=1"> "aspas" `crase`', null, 'Benedita Souza', 'Joaquim Ferraz', 'Helena Prado', 'Otávio Mendes', 'Rita de Cássia Nunes', 'Severino Lopes'];
const MSGS = ['Boa tarde, já mandei o contracheque, falta mais alguma coisa?', 'Áudio', 'Vi o anúncio do imposto de renda, como funciona?', 'Foto · RG frente e verso', 'Obrigado!', 'Doutora, saiu alguma novidade do meu processo?', 'Documento · certidao_obito.pdf', 'Pode deixar, vou passar para o Dr. Victor.'];
const CONVS = NOMES.map((nome, i) => {
  const esperando = i % 3 !== 2 ? agora - [220, 52, 6, 75, 9, 125, 40, 15][i % 8] * min : null;
  return { id: 'c' + (i + 1), numero_id: NUMS[i % 4][0], wa_id: '55829' + String(88880000 + i * 37).padStart(8, '0'), nome_perfil: nome ? null : 'Perfil ' + (i + 1), nome_agenda: null,
    pessoa_id: nome ? 'pes' + i : null, pessoa_nome: nome, pessoa_codigo: nome ? 'VMM-' + String(1000 + i * 311).padStart(5, '0') : null, pessoa_varias: 0,
    etapa_id: ETAPAS[i % 7][0], etapa_nome: ETAPAS[i % 7][1], etapa_cor: ETAPAS[i % 7][2], etiquetas: i % 4 === 0 ? ['t1'] : (i % 5 === 0 ? ['t3', 't4'] : []),
    ultima_msg_em: iso(esperando || agora - (30 + i * 7) * min), ultima_msg_de: esperando ? 'cliente' : 'equipe', ultima_msg_resumo: MSGS[i % MSGS.length], esperando_desde: esperando ? iso(esperando) : null, respostas: 3, media_seg: 600 };
});
const chamadas = [];
const PONTE = { conectado: false };
function painel(p) {
  let cs = CONVS.slice();
  if (p.numero) cs = cs.filter(c => c.numero_id === p.numero);
  if (p.etapa) cs = cs.filter(c => c.etapa_id === p.etapa);
  if (p.esperando === 'sim') cs = cs.filter(c => c.esperando_desde);
  if (p.minutos) cs = cs.filter(c => c.esperando_desde && agora - Date.parse(c.esperando_desde) > p.minutos * min);
  if (p.etiqueta) cs = cs.filter(c => (c.etiquetas || []).includes(p.etiqueta));
  if (p.ficha) cs = cs.filter(c => (p.ficha === 'com') === !!c.pessoa_id);
  if (p.busca) cs = cs.filter(c => (c.pessoa_nome || c.nome_perfil || '').toLowerCase().includes(p.busca.toLowerCase()));
  cs.sort((a, b) => (a.esperando_desde || 'z').localeCompare(b.esperando_desde || 'z'));
  const total = cs.length;
  return { total, conversas: cs.slice(p.offset || 0, (p.offset || 0) + (p.limite || 50)),
    numeros: NUMS.map(([id, nome, telefone, situacao]) => ({ id, nome, telefone, situacao, porta: (id === 'n3' || id === 'n4') ? 'nao_oficial' : 'oficial', situacao_em: iso(agora - 270 * min), situacao_detalhe: situacao === 'desconectado' ? 'Aviso da Meta: o celular ficou sem internet por mais de 14 dias (exemplo inventado)' : null,
      perfil_chrome: id === 'n1' ? 'WhatsApp Ana' : null, colaborador_id: null, esperando: CONVS.filter(c => c.numero_id === id && c.esperando_desde).length,
      mais_antiga: CONVS.filter(c => c.numero_id === id && c.esperando_desde).map(c => c.esperando_desde).sort()[0] || null,
      conversas_hoje: 12 + id.charCodeAt(1), recebidas_hoje: 40 + id.charCodeAt(1), respondidas_hoje: 20, media_hoje_seg: 600 + id.charCodeAt(1) * 9, media_7d_seg: 1200 })),
    etapas: ETAPAS.map(([id, nome, cor]) => ({ id, nome, cor, quantas: cs.filter(c => c.etapa_id === id).length })),
    etiquetas: ETIQ.map(([id, nome, cor]) => ({ id, nome, cor })),
    porta: { ultimo_recebimento_em: iso(agora - 2 * min), ultimo_erro: null, ligado: true }, pode: { organizar: true, gerenciar: true } };
}
function conversa(id) {
  const c = CONVS.find(x => x.id === id) || CONVS[0];
  const t0 = agora - 26 * 3600000;
  return { conversa: Object.assign({}, c, { resposta_seg_soma: 1800, respostas: 3, numero_nome: NUMS.find(n => n[0] === c.numero_id)[1] }),
    mensagens: [
      { id: 1, meta_msg_id: 'm1', direcao: 'saida', origem: 'celular', tipo: 'text', texto: 'Seu Luiz, para seguir precisamos do último contracheque e do RG.', enviada_em: iso(t0), status: 'read' },
      { id: 2, meta_msg_id: 'm2', direcao: 'entrada', origem: 'cliente', tipo: 'text', texto: 'Vou pedir para minha filha tirar a foto <b>agora</b>', enviada_em: iso(t0 + 12 * min) },
      { id: 3, meta_msg_id: 'm3', direcao: 'entrada', origem: 'cliente', tipo: 'image', texto: 'contracheque', midia: { caminho: 'n1/2026-12/m3.jpg', mime: 'image/jpeg' }, enviada_em: iso(agora - 225 * min) },
      { id: 4, meta_msg_id: 'm4', direcao: 'entrada', origem: 'cliente', tipo: 'audio', midia: { caminho: 'n1/2026-12/m4.ogg' }, enviada_em: iso(agora - 224 * min) },
      { id: 5, meta_msg_id: 'm5', direcao: 'entrada', origem: 'cliente', tipo: 'document', midia: { erro: 'Meta respondeu 404 ao baixar a mídia', nome: 'rg.pdf' }, enviada_em: iso(agora - 223 * min) },
      { id: 6, meta_msg_id: 'm6', direcao: 'entrada', origem: 'cliente', tipo: 'reaction', texto: '👍', responde_a: 'm1', enviada_em: iso(agora - 222 * min) },
      { id: 7, meta_msg_id: 'm7', direcao: 'entrada', origem: 'cliente', tipo: 'text', texto: 'Boa tarde, já mandei o contracheque, falta mais alguma coisa?', responde_a: 'm1', enviada_em: iso(agora - 220 * min), apagada_em: null }
    ], etapas: [{ em: iso(agora - 300 * min), para: 'Documentação pedida', por: 'Ana Inventada' }] };
}
function rpc(nome, corpo) {
  chamadas.push([nome, corpo]);
  switch (nome) {
    case 'saga_inicio': return { perfil: PERFIL, permissoes: PERMS, equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'minhas_permissoes': return PERMS;
    case 'acesso_verificar': return { ok: true };
    case 'whatsapp_painel': return painel(corpo.p || {});
    case 'whatsapp_conversa': return conversa(corpo.p_conversa);
    case 'whatsapp_conversa_etapa': { const c = CONVS.find(x => x.id === corpo.p_conversa); const e = ETAPAS.find(x => x[0] === corpo.p_etapa); if (c && e) { c.etapa_id = e[0]; c.etapa_nome = e[1]; c.etapa_cor = e[2]; } return null; }
    case 'whatsapp_conversa_etiquetas': { const c = CONVS.find(x => x.id === corpo.p_conversa); if (c) c.etiquetas = corpo.p_ids; return null; }
    case 'whatsapp_acessos': return [{ numero_id: 'n1', usuario_id: 'p9', nome: 'Colaboradora Inventada', ate: '2026-12-10', pode_responder: false, vencido: false }];
    case 'whatsapp_acesso_salvar': return null;
    case 'whatsapp_chaves_situacao': return { app_secret: '…a1b2', verify_token: null, token: '…9z8y' };
    case 'whatsapp_ponte_situacao': return { tem_chave: true, chave_fim4: '9f3c', chave_em: iso(agora - 3 * 86400000), visto_em: iso(agora - 20000), maquina: 'PC-ESCRITORIO', versao: 'ponte-1.0.0', erro: null, agora: iso(agora) };
    case 'whatsapp_ponte_chave_gerar': return 'sagaponte_' + 'ab12'.repeat(16);
    case 'whatsapp_ponte_pedir': return null;
    case 'whatsapp_ponte_qr': return PONTE.conectado ? { situacao: 'conectado', detalhe: 'Ligado pelo computador do escritório', ponte_visto_em: iso(Date.now() - 5000), agora: iso(Date.now()) }
      : { situacao: 'aguardando', qr: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', ponte_visto_em: iso(Date.now() - 5000), agora: iso(Date.now()) };
    case 'whatsapp_saude': return { config: { ultimo_recebimento_em: iso(agora - 2 * min) }, erros_24h: 1, eventos: [{ em: iso(agora - 2 * min), tipo: 'recebido', ok: true, detalhe: 'novas 3, repetidas 0, ignoradas 0, erros 0' }, { em: iso(agora - 70 * min), tipo: 'midia', ok: false, detalhe: 'Mídia não baixada: Meta respondeu 404 ao baixar a mídia' }] };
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
  if (p.startsWith('/rest/v1/rpc/')) { let c = {}; try { c = req.postDataJSON() || {}; } catch (e) {} return json(rpc(p.slice(13), c)); }
  if (p.startsWith('/rest/v1/')) { const t = p.slice(9); return json(t === 'usuarios' ? [PERFIL] : []); }
  if (p.startsWith('/storage/v1/object/sign/') && req.method() === 'POST') return json({ signedURL: '/object/sign/whatsapp-midias/x.svg?token=t' });
  if (p.startsWith('/storage/v1/object/sign/')) return route.fulfill({ status: 200, headers: Object.assign({ 'Content-Type': 'image/svg+xml' }, cab), body: '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160"><rect width="240" height="160" fill="#7a8aa3"/><text x="20" y="85" font-size="16" fill="#fff">foto inventada</text></svg>' });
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
    await page.goto(base + 'whatsapp_equipe.html', { waitUntil: 'load' });
    await page.waitForSelector('.wq-card', { timeout: 15000 });
    await page.waitForTimeout(600);
    return { ctx, page, erros };
  }
  const foto = async (page, nome) => { if (PRINTS) { fs.mkdirSync(PRINTS, { recursive: true }); await page.screenshot({ path: path.join(PRINTS, nome + '.png') }); } };

  console.log('Computador, escuro:');
  let { ctx, page, erros } = await contexto({ deviceScaleFactor: PRINTS ? 2 : 1 });
  confere('menu tem o item WhatsApp da equipe', await page.$('#sidebarSaga [data-tela="whatsapp_equipe"]') !== null);
  confere('4 colunas (uma por número)', (await page.$$('.wq-col')).length === 4);
  confere('aviso do número desconectado à vista', /desconectado/.test(await page.textContent('#wqArea')));
  confere('indicador de esperando', /clientes esperando resposta/.test(await page.textContent('.wq-kpis')));
  confere('nome com HTML aparece como texto', (await page.textContent('#wqArea')).includes('<img src=x'));
  confere('nada executou', !(await page.evaluate(() => window.__xss)));
  await foto(page, '1_por_colaboradora');
  // abrir a conversa
  await page.click('.wq-card[data-wq-abrir="c1"]');
  await page.waitForSelector('#wqConversa.aberto .wq-b');
  await page.waitForTimeout(500);
  confere('conversa abre ao lado com as mensagens', (await page.$$('#wqConvCorpo .wq-b')).length >= 5);
  confere('texto com HTML na mensagem fica texto', (await page.textContent('#wqConvCorpo')).includes('<b>agora</b>'));
  confere('mídia com erro aparece com o motivo', /não foi baixado \(Meta respondeu 404/.test(await page.textContent('#wqConvCorpo')));
  confere('foto carregada pelo link assinado', await page.$eval('#wqConvCorpo img', i => i.complete && i.naturalWidth > 0).catch(() => false));
  confere('rodapé diz só leitura', /Só leitura/.test(await page.textContent('#wqConvRod')));
  await page.click('[data-wq-etqtog="t2"]'); await page.waitForTimeout(500);
  const ue = chamadas.filter(c => c[0] === 'whatsapp_conversa_etiquetas').pop();
  confere('etiqueta liga na conversa', ue && ue[1].p_ids.includes('t2') && ue[1].p_ids.includes('t1'), ue && ue[1]);
  await page.click('[data-wq-responder]');
  confere('menu Responder com as 2 opções', (await page.$$('#wqMenuResp [data-wq-resp]')).length === 2);
  await foto(page, '2_conversa_aberta');
  await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  confere('Esc fecha a conversa', !(await page.$('#wqConversa.aberto')));
  // funil
  await page.click('[data-wq-visao="funil"]'); await page.waitForSelector('.wq-quadro.funil'); await page.waitForTimeout(400);
  confere('funil com 7 etapas (estilo Captação)', (await page.$$('.wq-quadro.funil .wq-col')).length === 7);
  const cartao = await page.$('.wq-quadro.funil [data-wq-etapa="e1"] .wq-card');
  const idc = await cartao.getAttribute('data-wq-abrir');
  await page.dragAndDrop('.wq-quadro.funil [data-wq-etapa="e1"] .wq-card[data-wq-abrir="' + idc + '"]', '.wq-quadro.funil [data-wq-etapa="e4"] header');
  await page.waitForTimeout(600);
  const mudou = chamadas.find(c => c[0] === 'whatsapp_conversa_etapa');
  confere('arrastar muda a etapa (whatsapp_conversa_etapa)', mudou && mudou[1].p_conversa === idc && mudou[1].p_etapa === 'e4', mudou);
  confere('cartão foi para a coluna nova', !!(await page.$('[data-wq-etapa="e4"] [data-wq-abrir="' + idc + '"]')));
  await foto(page, '3_funil');
  // filtros
  await page.selectOption('#wqEsperando', '60'); await page.waitForTimeout(500);
  const ult = chamadas.filter(c => c[0] === 'whatsapp_painel').pop();
  confere('filtro "esperando há mais de 1 h" vai ao banco', ult && ult[1].p.esperando === 'sim' && ult[1].p.minutos === 60, ult && ult[1]);
  await page.fill('#wqBusca', 'maria'); await page.waitForTimeout(700);
  const ub = chamadas.filter(c => c[0] === 'whatsapp_painel').pop();
  confere('busca vai ao banco', ub && ub[1].p.busca === 'maria');
  confere('busca mantém o foco', await page.evaluate(() => document.activeElement && document.activeElement.id === 'wqBusca'));
  await page.click('[data-wq-limpar]'); await page.waitForTimeout(500);
  // lista
  await page.click('[data-wq-visao="lista"]'); await page.waitForSelector('.wq-tabela'); await page.waitForTimeout(400);
  confere('lista com paginação', !!(await page.$('#wqPag *')));
  const ul = chamadas.filter(c => c[0] === 'whatsapp_painel').pop();
  confere('lista pede com limite e offset', ul && ul[1].p.limite >= 5 && ul[1].p.offset === 0, ul && ul[1]);
  await foto(page, '4_lista');
  // gerenciar
  await page.click('#wqGerenciar'); await page.waitForSelector('#wqG table');
  confere('janela Números e chaves abre no meio', await page.evaluate(() => { const r = document.querySelector('#wqJanela .md').getBoundingClientRect(); return Math.abs((r.left + r.right) / 2 - innerWidth / 2) < 20; }));
  await foto(page, '5_numeros');
  await page.click('[data-wq-gaba="acessos"]'); await page.waitForSelector('.wq-ac');
  confere('Quem vê mostra o acesso com prazo', (await page.textContent('#wqG')).includes('Colaboradora Inventada · até 10/12/2026'));
  await page.selectOption('[data-wq-acpessoa="n2"]', 'p1'); await page.click('[data-wq-acsalvar="n2"]'); await page.waitForTimeout(400);
  const ua = chamadas.filter(c => c[0] === 'whatsapp_acesso_salvar').pop();
  confere('liberar número para uma pessoa', ua && ua[1].p_numero === 'n2' && ua[1].p_usuario === 'p1' && ua[1].p_ativo === true, ua && ua[1]);
  await foto(page, '5b_quem_ve');
  // computador do escritório (porta pelo QR Code)
  await page.click('[data-wq-gaba="numeros"]'); await page.waitForSelector('#wqG table');
  confere('números mostram como ligam', (await page.textContent('#wqG')).includes('Computador do escritório') && (await page.textContent('#wqG')).includes('Meta (oficial)'));
  confere('formulário começa pelo computador, sem campos da Meta', await page.evaluate(() => document.getElementById('wqNPorta').value === 'nao_oficial' && document.getElementById('wqNMeta').hidden));
  await page.fill('#wqNTel', '5582999990009'); await page.fill('#wqNNome', 'Teste QR'); await page.click('[data-wq-nsalvar]'); await page.waitForTimeout(400);
  const un = chamadas.filter(c => c[0] === 'whatsapp_numero_salvar').pop();
  confere('salvar número do computador manda a porta e nenhum id da Meta', un && un[1].p_dados.porta === 'nao_oficial' && !('meta_phone_number_id' in un[1].p_dados), un && un[1]);
  await page.waitForSelector('[data-wq-qr="n4"]');
  await page.click('[data-wq-qr="n4"]'); await page.waitForSelector('#wqQrImg img', { timeout: 6000 });
  const up = chamadas.filter(c => c[0] === 'whatsapp_ponte_pedir').pop();
  confere('Conectar pede o QR ao computador', up && up[1].p_numero === 'n4' && up[1].p_pedido === 'conectar', up && up[1]);
  confere('QR Code aparece como imagem', /^data:image\/png;base64,/.test(await page.getAttribute('#wqQrImg img', 'src')));
  await foto(page, '5c_qr_code');
  PONTE.conectado = true; await page.waitForSelector('.wq-qr-ok', { timeout: 6000 });
  confere('depois de ler o QR mostra Conectado', /Conectado\./.test(await page.textContent('#wqQrSit')));
  await page.click('[data-wq-j="voltar"]'); await page.waitForSelector('#wqG table');
  await page.click('[data-wq-desconectar="n3"]'); await page.waitForSelector('[data-wq-descsim="n3"]');
  confere('desconectar pede confirmação na tela', /As conversas deste número param de chegar/.test(await page.textContent('[data-wq-confdesc]')));
  await page.click('[data-wq-descsim="n3"]'); await page.waitForTimeout(400);
  const ud = chamadas.filter(c => c[0] === 'whatsapp_ponte_pedir').pop();
  confere('desconectar pede ao computador', ud && ud[1].p_numero === 'n3' && ud[1].p_pedido === 'desconectar');
  await page.click('[data-wq-gaba="ponte"]'); await page.waitForSelector('[data-wq-pchave]');
  confere('aba do computador mostra que está ligado', /Computador ligado/.test(await page.textContent('#wqG')) && /PC-ESCRITORIO/.test(await page.textContent('#wqG')));
  await page.click('[data-wq-pchave]'); await page.click('[data-wq-pchavesim]'); await page.waitForSelector('#wqPChaveTxt');
  confere('chave nova aparece uma vez para copiar', (await page.inputValue('#wqPChaveTxt')) === 'sagaponte_' + 'ab12'.repeat(16) && /não aparece de novo/.test(await page.textContent('#wqPChave')));
  await foto(page, '5d_computador');
  await page.click('[data-wq-gaba="chaves"]'); await page.waitForSelector('[data-wq-chave]');
  confere('chaves mostram só o fim', /…a1b2/.test(await page.textContent('#wqG')) && /não cadastrada/.test(await page.textContent('#wqG')));
  await page.click('[data-wq-gaba="situacao"]'); await page.waitForSelector('.wq-erro-l');
  confere('situação mostra o erro com o motivo', /Meta respondeu 404/.test(await page.textContent('#wqG')));
  await foto(page, '6_situacao');
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  // voltar como estava (SagaVolta)
  await page.click('[data-wq-visao="funil"]'); await page.waitForTimeout(700);
  const temVolta = await page.evaluate(() => !!(window.SagaVolta && window.SagaVolta.registrar));
  confere('SagaVolta existe na tela', temVolta);
  confere('sem erro no console (computador)', erros.length === 0, erros);
  await ctx.close();

  console.log('Celular (iPhone 13), escuro:');
  ({ ctx, page, erros } = await contexto(Object.assign({}, devices['iPhone 13'])));
  confere('celular sem rolar para o lado', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]));
  await foto(page, '7_celular');
  await page.click('.wq-card[data-wq-abrir="c1"]'); await page.waitForSelector('#wqConversa.aberto .wq-b'); await page.waitForTimeout(500);
  confere('conversa no celular ocupa a tela', await page.evaluate(() => Math.abs(document.getElementById('wqConversa').getBoundingClientRect().width - innerWidth) < 2));
  await foto(page, '8_celular_conversa');
  confere('sem erro no console (celular)', erros.length === 0, erros);
  await ctx.close();

  console.log('Computador, claro:');
  ({ ctx, page, erros } = await contexto({ claro: true, deviceScaleFactor: PRINTS ? 2 : 1 }));
  confere('tema claro aplicado', await page.evaluate(() => document.body.getAttribute('data-theme') === 'light'));
  await page.click('[data-wq-visao="funil"]'); await page.waitForTimeout(600);
  await foto(page, '9_funil_claro');
  confere('sem erro no console (claro)', erros.length === 0, erros);
  await ctx.close();

  await nav.close(); srv.close();
  console.log(falhas ? `\n${falhas} FALHARAM, ${ok} certos` : `\nTodos os ${ok} testes certos.`);
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error('ERRO NO TESTE:', e); process.exit(2); });
