/* Teste da tela PEDIDOS DO TITULAR (25/12/2026, LGPD) no Chromium com o Supabase SIMULADO e dados INVENTADOS.
   node ferramentas/teste_pedido_titular.js [--prints pasta]
   Confere: números, lista com prazo, novo pedido (procurar no SAGA, escolher a ficha, tipos obrigatórios), relatório
   (onde o SAGA tem dados), Não enviar mais (com confirmação), encerrar exige resposta, claro, iPhone sem rolar para o
   lado, HTML como texto e o colaborador comum recusado pelo banco. */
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
const hoje = new Date(); const iso = d => new Date(d).toISOString().slice(0, 10);
const PED = [
  { id: 1, nome: 'Maria <img src=x onerror="window.__xss=1"> Teste', cpf: '***.456.789-**', pessoa_id: 'f1', codigo: 'VMM-09999', tipos: ['acesso', 'nao_contatar'], canal: 'E-mail',
    o_que_pediu: 'Pediu para não receber mais cartas "aspas" `crase`', recebido_em: iso(hoje - 13 * 864e5), prazo: iso(hoje.getTime() + 2 * 864e5), dias: 2, situacao: 'aberto',
    historico: [{ em: new Date().toISOString(), por: 'p1', o_que: 'Pedido registrado' }], nao_enviar_em: null },
  { id: 2, nome: 'João Inventado', cpf: null, tipos: ['anonimizar'], canal: 'Carta', recebido_em: iso(hoje - 20 * 864e5), prazo: iso(hoje - 5 * 864e5), dias: -5, situacao: 'em_andamento', historico: [] }
];
const chamadas = [];
const recusa = () => ({ __erro: { message: 'Só o administrador geral atende os pedidos do titular', code: '42501' } });
function rpc(nome, c) {
  chamadas.push([nome, c]);
  switch (nome) {
    case 'saga_inicio': return { perfil: PERFIL, permissoes: PERMS, equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'minhas_permissoes': return PERMS;
    case 'acesso_verificar': return { ok: true };
    case 'titular_pedidos_listar': {
      if (!ADMIN) return recusa();
      const ab = PED.filter(p => ['aberto', 'em_andamento'].includes(p.situacao));
      const l = c.p_filtro === 'todos' ? PED : c.p_filtro === 'encerrados' ? PED.filter(p => !ab.includes(p)) : ab;
      return { contagem: { abertos: ab.length, vencendo: ab.filter(p => p.dias >= 0 && p.dias <= 3).length, vencidos: ab.filter(p => p.dias < 0).length, encerrados: PED.length - ab.length }, pedidos: l };
    }
    case 'titular_achar': if (!ADMIN) return recusa(); return { fichas: [{ id: 'f9', nome: 'Ana Inventada', codigo: 'VMM-08888', cpf: '***.222.333-**', como: 'cpf', excluida: false }], bases: [{ id: 77, nome: 'ANA INVENTADA', cpf: '***.222.333-**', situacao: 'ativo', como: 'cpf', ficha_id: 'f9' }] };
    case 'titular_pedido_salvar': {
      if (!ADMIN) return recusa();
      const p = c.p;
      if (!p.id) { const n = { id: PED.length + 1, nome: p.nome, cpf: p.cpf ? '***.' + p.cpf.slice(3, 6) + '.' + p.cpf.slice(6, 9) + '-**' : null, pessoa_id: p.pessoa_id, tipos: p.tipos, canal: p.canal, recebido_em: p.recebido_em, prazo: iso(hoje.getTime() + 15 * 864e5), dias: 15, situacao: 'aberto', historico: [{ em: new Date().toISOString(), por: 'p1', o_que: 'Pedido registrado' }] }; PED.push(n); return { id: n.id, prazo: n.prazo, situacao: 'aberto' }; }
      const x = PED.find(y => y.id === p.id);
      if (['respondido', 'recusado'].includes(p.situacao) && !p.resposta) return { __erro: { message: 'Escreva a resposta dada à pessoa antes de encerrar o pedido', code: '22023' } };
      Object.assign(x, { situacao: p.situacao, resposta: p.resposta, respondido_em: ['respondido', 'recusado'].includes(p.situacao) ? new Date().toISOString() : null }); return { id: x.id, situacao: x.situacao };
    }
    case 'titular_relatorio': if (!ADMIN) return recusa(); return { fichas: [{ id: 'f1', codigo: 'VMM-09999', processos: 2, processos_ativos: 1, tem_perfil: true }], onde: [{ onde: 'Telefones da ficha', quantos: 3 }, { onde: 'Localização: contatos <b>x</b>', quantos: 11 }], bases: [{ id: 5, situacao: 'ativo', fontes: ['siape', 'ficha'], nao_enviar: false }], registro: { linhas: 4 }, obs: 'Processo em andamento fica guardado.' };
    case 'titular_nao_enviar': { if (!ADMIN) return recusa(); const x = PED.find(y => y.id === c.p_pedido); x.nao_enviar_em = new Date().toISOString(); if (x.situacao === 'aberto') x.situacao = 'em_andamento'; return { marcados: 1, pessoas_na_base: 1 }; }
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
    await ctx.addInitScript(semente, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, claro: !!opc.claro });
    const page = await ctx.newPage(); const erros = [];
    page.on('pageerror', e => erros.push(String(e.message || e)));
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon|WebSocket connection|status of 400/.test(m.text())) erros.push('console: ' + m.text().slice(0, 200)); });
    await page.goto(base + 'pedidos_titular.html', { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    return { ctx, page, erros };
  }
  const foto = async (page, nome) => { if (PRINTS) { fs.mkdirSync(PRINTS, { recursive: true }); await page.screenshot({ path: path.join(PRINTS, nome + '.png') }); } };

  console.log('Computador, escuro:');
  let { ctx, page, erros } = await contexto();
  await page.waitForSelector('#ptCorpo:not([hidden])', { timeout: 15000 });
  confere('números: 2 abertos, 1 vencendo, 1 vencido', (await page.$$eval('.pt-num b', b => b.map(x => x.textContent).join(','))) === '2,1,1,0');
  confere('lista com 2 pedidos', (await page.$$eval('.pt-linha', l => l.length)) === 2);
  confere('prazo vencido em vermelho', await page.$$eval('.pt-prazo.vermelho', l => l.length) === 1);
  confere('nome com HTML aparece como texto', /<img src=x/.test(await page.textContent('#ptLista')) && !(await page.evaluate(() => window.__xss)));
  await foto(page, 'pedidos_titular_lista');
  // detalhe
  await page.click('.pt-linha[data-id="1"]'); await page.waitForTimeout(400);
  confere('janela do pedido abre', await page.isVisible('#ptJanela.aberto'));
  await page.click('#ptRel'); await page.waitForSelector('.pt-rel', { timeout: 5000 });
  confere('relatório mostra onde há dados', /Telefones da ficha/.test(await page.textContent('#ptRelCaixa')) && /<b>x<\/b>/.test(await page.textContent('#ptRelCaixa')));
  await foto(page, 'pedidos_titular_relatorio');
  await page.click('#ptNaoEnviar'); await page.waitForTimeout(500);
  confere('pede confirmação antes de marcar', await page.isVisible('#sagaConfirma'));
  await page.click('#sagaConfirma [data-r="1"]');
  await page.waitForTimeout(900);
  confere('Não enviar mais chamou o banco', chamadas.some(c => c[0] === 'titular_nao_enviar'));
  confere('janela volta mostrando a marca', /Marcado "Não enviar mais"/.test(await page.textContent('#ptJCaixa')));
  await page.selectOption('#ptSit', 'respondido'); await page.fill('#ptResp', ''); await page.click('#ptSalvar'); await page.waitForTimeout(300);
  confere('encerrar sem resposta é recusado na tela', /Escreva a resposta/.test(await page.textContent('#ptJErro')));
  await page.fill('#ptResp', 'Respondido por e-mail em 25/12'); await page.click('#ptSalvar'); await page.waitForTimeout(800);
  confere('encerrado sai dos abertos', (await page.$$eval('.pt-linha', l => l.length)) === 1);
  // novo
  await page.click('#ptNovo'); await page.waitForTimeout(400);
  await page.fill('#ptCpf', '11122233344');
  confere('CPF com máscara', (await page.inputValue('#ptCpf')) === '111.222.333-44');
  await page.click('#ptProcurar'); await page.waitForSelector('.pt-achado', { timeout: 5000 });
  confere('achados mostram ficha e Base única', (await page.$$eval('.pt-achado', l => l.length)) === 3);
  confere('nome preenchido pelo achado', (await page.inputValue('#ptNome')) === 'Ana Inventada');
  await page.click('#ptSalvarNovo'); await page.waitForTimeout(300);
  confere('tipos obrigatórios', /Marque o que a pessoa pediu/.test(await page.textContent('#ptJErro')));
  await page.check('input[name=ptTipo][value=acesso]'); await page.selectOption('#ptCanal', 'WhatsApp');
  await foto(page, 'pedidos_titular_novo');
  await page.click('#ptSalvarNovo'); await page.waitForTimeout(900);
  const sv = chamadas.filter(c => c[0] === 'titular_pedido_salvar').pop();
  confere('pedido novo vai com CPF só números e a ficha escolhida', sv && sv[1].p.cpf === '11122233344' && sv[1].p.pessoa_id === 'f9' && sv[1].p.tipos[0] === 'acesso');
  confere('pedido novo aparece na lista', (await page.$$eval('.pt-linha', l => l.length)) === 2);
  confere('sem erros na tela', erros.length === 0, erros);
  await ctx.close();

  console.log('Claro:');
  ({ ctx, page, erros } = await contexto({ claro: true }));
  await page.waitForSelector('#ptCorpo:not([hidden])', { timeout: 15000 });
  confere('claro carrega a lista', (await page.$$eval('.pt-linha', l => l.length)) >= 1);
  await foto(page, 'pedidos_titular_claro');
  await ctx.close();

  console.log('iPhone:');
  ({ ctx, page, erros } = await contexto({ dev: devices['iPhone 13'] }));
  await page.waitForSelector('#ptCorpo:not([hidden])', { timeout: 15000 });
  confere('iPhone sem rolar para o lado', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await page.click('#ptNovo'); await page.waitForTimeout(400);
  confere('iPhone: janela do novo pedido cabe', await page.evaluate(() => { const r = document.querySelector('#ptJCaixa').getBoundingClientRect(); return r.right <= window.innerWidth + 1 && r.left >= -1; }));
  await foto(page, 'pedidos_titular_iphone');
  await ctx.close();

  console.log('Colaborador comum:');
  ADMIN = false;
  ({ ctx, page, erros } = await contexto());
  await page.waitForSelector('#ptCarga .erro-caixa', { timeout: 15000 });
  confere('recusado pelo banco, com o motivo à vista', /Só o administrador geral/.test(await page.textContent('#ptCarga')));
  confere('botão Novo escondido', !(await page.isVisible('#ptNovo')));
  await ctx.close();

  await nav.close(); srv.close();
  console.log(falhas ? `\nFALHOU: ${falhas} de ${ok + falhas}` : `\nOK: ${ok} conferências`);
  process.exit(falhas ? 1 : 0);
})();
