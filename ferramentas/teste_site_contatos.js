/* Teste da aba "Contatos do site" do Marketing (blocos 709 a 711) no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_site_contatos.js [--prints pasta]
   Confere: a aba aparece só para quem pode, abre pelo ?aba=site, esconde a barra do Marketing, lista sem a mensagem,
   filtros vão ao banco, ficha com a mensagem, salvar, "Não enviar mais", chave mostrada uma vez, nome com HTML como
   texto (nada executa), quem não pode não vê a aba, celular sem rolar para o lado, tema claro, sem erro no console. */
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
const agora = Date.now(), min = 60000, iso = t => new Date(t).toISOString();
const SIT = [{ id: 's1', nome: 'Novo', cor: '#4b8af5', acao: 'novo' }, { id: 's2', nome: 'Em contato', cor: '#e0a93b', acao: null }, { id: 's3', nome: 'Não atende', cor: '#c58b2f', acao: null }, { id: 's4', nome: 'Virou cliente', cor: '#4cc38a', acao: 'cliente' }, { id: 's5', nome: 'Sem interesse', cor: '#8a94a6', acao: null }];
const NOMES = ['Joana Inventada Silva', 'Carlos Exemplo Souza', 'Pessoa <img src=x onerror="window.__xss=1"> "aspas"', 'Marta Fictícia Lima', 'Rui Teste Alves', 'Lúcia Modelo Rocha', 'Beto Simulado Dias'];
const CONTATOS = NOMES.map((nome, i) => ({ id: '00000000-0000-4000-8000-0000000000' + String(10 + i), nome, email: 'pessoa' + i + '@exemplo.invalid', telefone: '(82) 9' + String(90000000 + i * 1111),
  cidade: i % 2 ? 'Maceió' : 'Arapiraca', situacao_id: SIT[i % 5].id, responsavel_id: i % 3 === 0 ? null : 'p1', pessoa_id: i === 3 ? 'pes3' : null, ficha_codigo: i === 3 ? 'VMM-00999' : null,
  aceita_informativos: i % 2 === 0, nao_enviar: i === 5, a_conferir: i === 4 ? 'O telefone deste contato também está em outro contato' : null, teste: false,
  classificacao: ['Quente', 'Morno', 'Frio'][i % 3], primeiro_em: iso(agora - (i + 1) * 86400000), ultimo_em: iso(agora - i * 3600000), total: 1 + (i % 3),
  ultimo_tipo: i % 2 ? 'formulario' : 'ebook_pedido', ultimo: { ebook: i % 2 ? null : 'Guia inventado do PSS', campanha: i === 1 ? 'ir27' : null, area: i % 2 ? 'Previdenciário' : null } }));
const chamadas = [];
let semAcesso = false;
function erro42501() { return { __erro: { status: 403, corpo: { code: '42501', message: 'Sem permissão para ver os Contatos do site.' } } }; }
function rpc(nome, corpo) {
  chamadas.push([nome, corpo]);
  switch (nome) {
    case 'saga_inicio': return { perfil: PERFIL, permissoes: PERMS, equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'minhas_permissoes': return PERMS;
    case 'acesso_verificar': return { ok: true };
    case 'site_contatos_config_ver': if (semAcesso) return erro42501();
      return { gerencia: true, admin: true, organiza: true, avisar: ['p1'], ultimo_recebido_em: iso(agora - 5 * min), fechada_ate: null, segredo_fim4: null, segredo_em: null, tem_segredo: false, recusas_24h: 1,
        recusas: [{ em: iso(agora - 30 * min), codigo: 'ASSINATURA', motivo: 'Assinatura não confere (exemplo inventado)' }], situacoes: SIT };
    case 'site_contatos_painel': if (semAcesso) return erro42501();
      return { contatos: 7, novos_hoje: 2, esperando: 3, esperando_desde: iso(agora - 26 * 3600000), viraram_cliente: 1, nao_abriram: 2, whatsapp: 14,
        por_origem: [{ id: 'ebook', n: 4 }, { id: 'formulario', n: 3 }], por_ebook: [{ id: 'pss', nome: 'Guia inventado do PSS', n: 4 }], por_campanha: [{ id: 'nenhuma', n: 6 }, { id: 'ir27', n: 1 }],
        whatsapp_campanha: [], por_situacao: SIT.map((s, i) => ({ id: s.id, n: i + 1 })), opcoes: { ebooks: [{ id: 'pss', nome: 'Guia inventado do PSS' }], areas: ['Previdenciário'], campanhas: ['ir27'] } };
    case 'site_contatos_listar': { const p = corpo.p || {}; let l = CONTATOS.slice(); if (p.busca) l = l.filter(c => c.nome.toLowerCase().includes(p.busca.toLowerCase())); if (p.situacao) l = l.filter(c => c.situacao_id === p.situacao);
      return { total: l.length, linhas: l.slice(p.offset || 0, (p.offset || 0) + (p.limite || 50)) }; }
    case 'site_contato_ver': { const c = CONTATOS.find(x => x.id === corpo.p_id) || CONTATOS[0];
      return { contato: Object.assign({}, c, { email_chave: c.email, historico: [{ em: iso(agora - 3600000), por: 'p1', o_que: 'situação para "Em contato"' }], ficha: c.pessoa_id ? { id: c.pessoa_id, nome: c.nome, codigo: c.ficha_codigo } : null }),
        eventos: [{ id: 'e1', tipo: 'ebook_pedido', data_hora: iso(agora - 2 * 86400000), ebook: 'Guia inventado do PSS', pagina: '/pss', utm_campaign: 'ir27', fonte: 'site', aceita_informativos: true, consentimento_versao: 'v1' },
          { id: 'e2', tipo: 'formulario', data_hora: iso(agora - 3600000), area: 'Previdenciário', assunto: 'Dúvida', mensagem: 'Texto SIGILOSO inventado <b>negrito</b>', fonte: 'site' }],
        fichas_parecidas: c.pessoa_id ? [] : [{ id: 'pes9', nome: 'Ficha Parecida Inventada', codigo: 'VMM-00123' }], pedidos_titular: [] }; }
    case 'site_contato_salvar': case 'site_contato_nao_enviar': case 'site_contatos_avisar_salvar': return { ok: true };
    case 'site_segredo_gerar': return 'sagasite_' + 'cd34'.repeat(16);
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
  if (p.startsWith('/rest/v1/rpc/')) { let c = {}; try { c = req.postDataJSON() || {}; } catch (e) {} const r = rpc(p.slice(13), c); if (r && r.__erro) return route.fulfill({ status: r.__erro.status, headers: Object.assign({ 'Content-Type': 'application/json' }, cab), body: JSON.stringify(r.__erro.corpo) }); return json(r); }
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
  async function contexto(opc, url) {
    const ctx = await nav.newContext(Object.assign({ viewport: { width: 1500, height: 920 } }, opc || {}));
    await ctx.route(SUPA + '/**', banco);
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, body: '' }));
    await ctx.addInitScript(semente, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, claro: !!(opc && opc.claro) });
    const page = await ctx.newPage(); const erros = [];
    page.on('pageerror', e => erros.push(String(e.message || e)));
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon|WebSocket connection|403/.test(m.text())) erros.push('console: ' + m.text().slice(0, 200)); });
    await page.goto(base + (url || 'marketing_campanhas_padrao_metalico.html?aba=site'), { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    return { ctx, page, erros };
  }
  const foto = async (page, nome) => { if (PRINTS) { fs.mkdirSync(PRINTS, { recursive: true }); await page.screenshot({ path: path.join(PRINTS, nome + '.png') }); } };
  const semRolarLado = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);

  console.log('Computador, escuro:');
  let { ctx, page, erros } = await contexto({ deviceScaleFactor: PRINTS ? 2 : 1 });
  await page.waitForSelector('.sc-tab tbody tr', { timeout: 15000 });
  confere('botão da aba à vista e escolhido', await page.$eval('#abas [data-aba="site"]', b => !b.hidden && b.classList.contains('active')));
  confere('número de esperando no botão', (await page.textContent('#qtdSite')) === '3');
  confere('barra do Marketing escondida na aba', await page.$eval('.content>.toolbar', e => getComputedStyle(e).display === 'none'));
  confere('7 linhas na lista', (await page.$$('.sc-tab tbody tr')).length === 7);
  confere('mensagem NÃO aparece na lista', !(await page.textContent('#scLista')).includes('SIGILOSO'));
  confere('nome com HTML aparece como texto', (await page.textContent('#scLista')).includes('<img src=x'));
  confere('aviso amarelo: chave ainda não gerada', /chave do site ainda não foi gerada/.test(await page.textContent('#scPorta')));
  confere('5 números no alto ("não abriram o e-book" escondido até o site mandar a abertura)', (await page.$$('#scNum button')).length === 5 && !(await page.$('#scNum [data-n="ebook"]')));
  confere('gráficos (roscas)', (await page.$$('#scRoscas .sr-graf')).length >= 2);
  confere('selos à vista (ficha, a conferir, não enviar)', /Já tem ficha/.test(await page.textContent('#scLista')) && /A conferir/.test(await page.textContent('#scLista')) && /Não enviar mais/.test(await page.textContent('#scLista')));
  confere('não rola para o lado', await semRolarLado(page));
  await foto(page, '1_lista');
  // filtros
  await page.fill('#scBusca', 'joana'); await page.waitForTimeout(700);
  let ul = chamadas.filter(c => c[0] === 'site_contatos_listar').pop();
  confere('busca vai ao banco', ul && ul[1].p.busca === 'joana', ul && ul[1]);
  confere('lista filtrada', (await page.$$('.sc-tab tbody tr')).length === 1);
  confere('Limpar filtros aparece', await page.$eval('#scLimpar', b => !b.hidden));
  await page.click('#scLimpar'); await page.waitForTimeout(600);
  confere('Limpar volta tudo', (await page.$$('.sc-tab tbody tr')).length === 7 && (await page.inputValue('#scBusca')) === '');
  await page.click('#scPeriodo [data-p="7"]'); await page.waitForTimeout(500);
  ul = chamadas.filter(c => c[0] === 'site_contatos_listar').pop();
  confere('período 7 dias manda a data "de"', ul && /^\d{4}-\d{2}-\d{2}$/.test(ul[1].p.de || ''), ul && ul[1]);
  await page.click('#scNum [data-n="esperando"]'); await page.waitForTimeout(500);
  ul = chamadas.filter(c => c[0] === 'site_contatos_listar').pop();
  confere('clicar em "Esperando" filtra a situação Novo', ul && ul[1].p.situacao === 's1', ul && ul[1]);
  await page.click('#scLimpar'); await page.waitForTimeout(500);
  // ficha
  await page.click('.sc-tab tbody tr[data-id$="10"]'); await page.waitForSelector('#scFicha.open');
  confere('ficha abre no meio', await page.evaluate(() => { const r = document.querySelector('#scFicha .modal').getBoundingClientRect(); return Math.abs((r.left + r.right) / 2 - innerWidth / 2) < 20; }));
  confere('mensagem aparece DENTRO da ficha, como texto', (await page.textContent('#scFicha')).includes('Texto SIGILOSO inventado <b>negrito</b>'));
  confere('ficha parecida com "Ligar a esta ficha"', !!(await page.$('#scFicha [data-sc-ligar="pes9"]')));
  confere('botão Apagar (administrador)', !!(await page.$('#scFApagar')));
  await foto(page, '2_ficha');
  await page.selectOption('#scFSit', 's2'); await page.click('#scFSalvar'); await page.waitForTimeout(600);
  const sv = chamadas.filter(c => c[0] === 'site_contato_salvar').pop();
  confere('Salvar manda a situação', sv && sv[1].p_situacao === 's2' && sv[1].p_id.endsWith('10'), sv && sv[1]);
  await page.click('#scFNao'); await page.waitForSelector('#sagaPergunta'); await page.fill('#sagaPergCampo', 'pediu por e-mail'); await page.click('#sagaPergunta [data-r="1"]'); await page.waitForTimeout(600);
  const ne = chamadas.filter(c => c[0] === 'site_contato_nao_enviar').pop();
  confere('"Não enviar mais" grava com o motivo', ne && ne[1].p_motivo === 'pediu por e-mail' && ne[1].p_desfazer === false, ne && ne[1]);
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  confere('Esc fecha a ficha', !(await page.$('#scFicha.open')));
  // configurar
  await page.click('#scConfig'); await page.waitForSelector('#scConfigJ.open');
  confere('recusas da porta à vista', /exemplo inventado/.test(await page.textContent('#scConfigJ')));
  await page.click('#scGerar'); await page.waitForSelector('#sagaPergunta');
  confere('chave mostrada uma vez, só leitura', await page.$eval('#sagaPergCampo', i => i.readOnly && i.value.startsWith('sagasite_')));
  await foto(page, '3_chave');
  await page.click('#sagaPergunta [data-r="0"]'); await page.waitForTimeout(400);
  // voltar para Artes
  await page.click('#abas [data-aba="artes"]'); await page.waitForTimeout(500);
  confere('ao sair da aba a barra do Marketing volta', await page.$eval('.content>.toolbar', e => getComputedStyle(e).display !== 'none') && !(await page.evaluate(() => document.documentElement.classList.contains('mk-site-ativo'))));
  confere('nada executou', !(await page.evaluate(() => window.__xss)));
  confere('sem erro no console', !erros.length, erros);
  await ctx.close();

  console.log('Aba lembrada (sem ?aba=):');
  ({ ctx, page, erros } = await contexto({}, 'marketing_campanhas_padrao_metalico.html'));
  await page.evaluate(() => localStorage.setItem('saga-mkt-aba', 'site'));
  await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(1500);
  confere('reabre na aba Contatos do site', await page.$eval('#abas [data-aba="site"]', b => b.classList.contains('active')));
  await ctx.close();

  console.log('Quem não pode:');
  semAcesso = true;
  ({ ctx, page, erros } = await contexto({}));
  confere('aba não aparece', await page.$eval('#abas [data-aba="site"]', b => b.hidden));
  confere('volta para outra aba', await page.$eval('#abas [data-aba="site"]', b => !b.classList.contains('active')));
  confere('barra do Marketing à vista', await page.$eval('.content>.toolbar', e => getComputedStyle(e).display !== 'none'));
  await ctx.close();
  semAcesso = false;

  console.log('Claro:');
  ({ ctx, page, erros } = await contexto({ claro: true, deviceScaleFactor: PRINTS ? 2 : 1 }));
  await page.waitForSelector('.sc-tab tbody tr');
  await foto(page, '4_claro');
  confere('sem erro no console (claro)', !erros.length, erros);
  await ctx.close();

  console.log('iPhone:');
  ({ ctx, page, erros } = await contexto(Object.assign({}, devices['iPhone 13'])));
  await page.waitForSelector('.sc-tab tbody tr');
  confere('celular sem rolar para o lado', await semRolarLado(page));
  confere('linhas viram cartões', await page.$eval('.sc-tab tbody tr', tr => getComputedStyle(tr).display === 'block'));
  await foto(page, '5_iphone');
  await page.click('.sc-tab tbody tr'); await page.waitForSelector('#scFicha.open');
  confere('ficha no celular sem rolar para o lado', await semRolarLado(page));
  await foto(page, '6_iphone_ficha');
  confere('sem erro no console (iPhone)', !erros.length, erros);
  await ctx.close();

  await nav.close(); srv.close();
  console.log(falhas ? `\n${falhas} FALHARAM, ${ok} certos` : `\nTodos os ${ok} testes certos`);
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
