/* Teste do AVATAR COM FOTO (28/12/2026, Dr. Victor: "se tem a imagem, não pode ter as letras por cima da imagem").
   node ferramentas/teste_avatar_foto.js [--rapido] [--so=tela.html] [--prints pasta]   (SO_VIS=iPhone: só os visuais com esse nome)
   Chromium + Supabase SIMULADO + dados e fotos INVENTADOS. Em várias telas e visuais (Azul escuro e claro, Vidro escuro
   e claro com foto de fundo, Metalizado, letra Maior, Preto e branco, Grafite, iPhone) confere PELO DESENHO (pixels):
   - avatar COM foto: tirar as letras não muda nenhum pixel (nem letra, nem halo, nem fio) e a marca de "com foto" está lá;
   - avatar SEM foto e avatar com foto QUEBRADA: as iniciais aparecem (tirar as letras muda o desenho);
   - foto da barra de cima e do menu da foto: depois de carregar, sem letras; com a foto quebrada, as iniciais voltam.
   A foto de teste tem partes TRANSPARENTES: letra que sobrasse por baixo apareceria pelos buracos. */
'use strict';
const fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const P = require('./prints_aparencia.js');
const ARGS = process.argv.slice(2);
const RAPIDO = ARGS.includes('--rapido');
const SO = (ARGS.find(a => a.startsWith('--so=')) || '').slice(5);
const PRINTS = ARGS.includes('--prints') ? ARGS[ARGS.indexOf('--prints') + 1] : null;
if (PRINTS) fs.mkdirSync(PRINTS, { recursive: true });

// foto inventada: rosto simples sobre fundo, com os CANTOS transparentes
const FOTO = 'data:image/svg+xml;base64,' + Buffer.from("<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><circle cx='40' cy='40' r='34' fill='#c9a27a'/><circle cx='40' cy='32' r='14' fill='#6b4a2f'/><path d='M14 70 Q40 44 66 70Z' fill='#203a5c'/><rect x='30' y='0' width='20' height='8' fill='#c9a27a'/></svg>").toString('base64');
const PERMS = [...new Set((fs.readFileSync(path.join(__dirname, '..', 'saga_ui.js'), 'utf8').match(/'[a-z_]+\.[a-z_]+'/g) || []).map(x => x.slice(1, -1)))];
const QUEBRADA = '/nao-existe-foto-de-teste.png';
const EQUIPE = [
  { id: 'p1', nome_completo: 'Victor Teste', ativo: true, tem_login: true, foto_url: FOTO },
  { id: 'p2', nome_completo: 'Ana Teste', ativo: true, tem_login: true, foto_url: FOTO },
  { id: 'p3', nome_completo: 'Bruno Sem Foto', ativo: true, tem_login: true, foto_url: null },
  { id: 'p4', nome_completo: 'Carla Quebrada', ativo: true, tem_login: true, foto_url: QUEBRADA }
];
const COLEGAS = EQUIPE.slice(1).map(u => Object.assign({ auth_user_id: null, cargo: 'Teste', email: u.id + '@exemplo.invalid' }, u));
const CONVS = COLEGAS.map((u, i) => ({ id: 'cv' + i, tipo: 'direto', nome_grupo: null, finalidade: null, criado_em: '2026-12-01T00:00:00Z', criado_por_id: 'p1', participantes: [{ usuario_id: 'p1', papel: 'membro', oculta_em: null, entrou_em: '2026-12-01T00:00:00Z' }, { usuario_id: u.id, papel: 'membro', oculta_em: null, entrou_em: '2026-12-01T00:00:00Z' }] }));
const MSGS = [{ id: 'm1', conteudo: 'Mensagem inventada', criado_em: new Date(Date.now() - 60000).toISOString(), autor_id: 'p2', conversa_id: 'cv0' }, { id: 'm2', conteudo: 'Resposta inventada', criado_em: new Date().toISOString(), autor_id: 'p1', conversa_id: 'cv0' }];
global.RPC_EXTRA = n => n === 'chat_nao_lidas' ? [] : null;
global.TABELA_EXTRA = t => t === 'chat_conversas' ? CONVS : t === 'chat_mensagens' ? MSGS : t === 'usuarios' ? [Object.assign({}, P.PERFIL, { foto_url: FOTO })].concat(COLEGAS) : null;

const VISUAIS = [
  { v: 'Azul escuro', cor: null },
  { v: 'Azul claro, letra Maior', cor: null, claro: true, letra: '1.2' },
  { v: 'Vidro escuro com foto', cor: 'vidro-azul', foto: true },
  { v: 'Vidro CLARO com foto, metalizado, letra Maior (visual do Dr. Victor)', cor: 'vidro-azul', foto: true, claro: true, metal: true, letra: '1.2' },
  { v: 'Preto e branco vidro claro com foto', cor: 'vidro-pb', foto: true, claro: true },
  { v: 'Grafite metalizado escuro', cor: 'grafite', metal: true },
  { v: 'iPhone, Vidro claro com foto', cor: 'vidro-azul', foto: true, claro: true, celular: true }
];
const TELAS = ['chat_interno_padrao_metalico.html', 'gestao_colaboradores_padrao_metalico.html', 'dashboard_padrao_metalico.html', 'minhas_tarefas.html',
  'monitoramento_multi_oab.html', 'calendario_padrao_metalico.html', 'agentes_aprovar.html', 'sugestoes.html', 'treinamentos.html', 'whatsapp_equipe.html',
  'ponto_eletronico_padrao_metalico.html', 'ficha_cliente_padrao_metalico_FINAL.html'];

let falhas = 0;
const ok = (c, m) => { if (!c || process.env.VERBOSO) console.log((c ? '  ok   ' : '  FALHOU ') + m); if (!c) falhas++; };

async function abrir(browser, base, vis, tela, quebrarTopo) {
  const opc = vis.celular ? Object.assign({}, devices['iPhone 13']) : { viewport: { width: 1440, height: 900 } };
  const ctx = await browser.newContext(opc);
  await ctx.route(/^https:/, r => r.abort());
  const eq = EQUIPE.map(u => u.id === 'p1' && quebrarTopo ? Object.assign({}, u, { foto_url: QUEBRADA }) : u);
  const perfil = Object.assign({}, P.PERFIL, { foto_url: eq[0].foto_url, preferencias: vis.cor ? { cor: vis.cor } : {} });
  await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', r => {
    const u = r.request().url();
    if (u.includes('/rpc/saga_inicio')) return r.fulfill({ status: 200, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }, body: JSON.stringify({ perfil, permissoes: PERMS, equipe: eq, cores: null, marca: null }) });
    return P.banco(r).catch(() => {});
  });
  await ctx.addInitScript(P.preparo(), { sessao: P.SESSAO, uid: P.UID, cor: vis.cor, claro: !!vis.claro, foto: vis.foto ? P.FOTO : null, letra: vis.letra || null, agora: Date.now() });
  await ctx.addInitScript(([cor, metal]) => { try { localStorage.removeItem('saga-foto'); localStorage.removeItem('saga-fotos-equipe'); if (metal) localStorage.setItem('saga-metal-cores', JSON.stringify({ [cor || 'azul']: true })); } catch (e) {} }, [vis.cor, !!vis.metal]);
  const page = await ctx.newPage();
  const erros = []; page.on('pageerror', e => erros.push(e.message));
  await page.goto(base + '/' + tela + (tela.startsWith('ficha') ? '?pessoa_id=x1' : ''), { waitUntil: 'load' });
  await page.waitForSelector('#topbarSaga #avatarTop', { timeout: 20000 });
  await page.waitForTimeout(1500);
  if (tela.startsWith('chat')) { const it = page.locator('.item-conversa').first(); if (await it.count()) { await it.click().catch(() => {}); await page.waitForTimeout(900); } }
  return { ctx, page, erros };
}

// põe, no conteúdo da tela, bolinhas de teste com as classes de avatar da própria tela (e uma genérica), para quem tem foto,
// quem não tem e quem tem a foto quebrada. A foto entra pelo mesmo caminho das telas (data-saga-nome).
async function porAmostras(page) {
  await page.evaluate(() => {
    const cls = ['pop-avatar', 'avatar-mensagem', 'avatar-conversa', 'avatar', 'mini-avatar'];
    const box = document.createElement('div'); box.id = '__amostrasAvatar';
    box.style.cssText = 'position:fixed;left:50%;top:120px;z-index:2147483000;display:flex;flex-wrap:wrap;width:min(92vw,620px);gap:12px;padding:10px;transform:translateX(-50%)';
    box.setAttribute('data-saga-sem-trava', '');
    const nomes = [['Ana Teste', 'AT', 'foto'], ['Bruno Sem Foto', 'BS', 'sem'], ['Carla Quebrada', 'CQ', 'quebrada']];
    nomes.forEach(([n, ini, tipo]) => cls.concat(['']).forEach(c => {
      const e = document.createElement('span'); if (c) e.className = c; e.setAttribute('data-saga-nome', n); e.setAttribute('data-teste', tipo); e.textContent = ini;
      e.style.cssText = 'width:38px;height:38px;border-radius:50%;display:inline-grid;place-items:center;font-size:14px;font-weight:700;flex:0 0 auto;position:relative';
      if (!c) e.style.background = 'color-mix(in srgb,var(--gold) 25%,transparent)';
      box.appendChild(e);
    }));
    (document.querySelector('main,.main,.conteudo,.content') || document.body).appendChild(box);
  });
  await page.waitForTimeout(700);
}

// pixels que mudam quando as letras saem do desenho
async function diferenca(page, dec, sel, idx) {
  const h = page.locator(sel).nth(idx);
  if (!(await h.isVisible().catch(() => false))) return null;
  await h.scrollIntoViewIfNeeded().catch(() => {});
  const bb = await h.boundingBox(); if (!bb || bb.width < 8) return null;
  const vp = page.viewportSize(); if (bb.x < 0 || bb.y < 0 || bb.x + bb.width > vp.width || bb.y + bb.height > vp.height) return null;
  const clip = { x: Math.floor(bb.x) - 2, y: Math.floor(bb.y) - 2, width: Math.ceil(bb.width) + 4, height: Math.ceil(bb.height) + 4 };
  const a = await page.screenshot({ clip, animations: 'disabled' });
  await h.evaluate(e => { e.__st = e.getAttribute('style') || ''; ['color', '-webkit-text-fill-color'].forEach(k => e.style.setProperty(k, 'transparent', 'important')); e.style.setProperty('text-shadow', 'none', 'important'); e.style.setProperty('-webkit-text-stroke-width', '0', 'important'); });
  await page.waitForTimeout(60);
  const b = await page.screenshot({ clip, animations: 'disabled' });
  await h.evaluate(e => e.setAttribute('style', e.__st));
  return dec.evaluate(async ([x, y]) => {
    const ld = s => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.src = 'data:image/png;base64,' + s; });
    const [ia, ib] = await Promise.all([ld(x), ld(y)]);
    const c = document.createElement('canvas'); c.width = ia.width; c.height = ia.height; const g = c.getContext('2d');
    g.drawImage(ia, 0, 0); const da = g.getImageData(0, 0, c.width, c.height).data; g.clearRect(0, 0, c.width, c.height); g.drawImage(ib, 0, 0); const db = g.getImageData(0, 0, c.width, c.height).data;
    let n = 0; for (let i = 0; i < da.length; i += 4) if (Math.max(Math.abs(da[i] - db[i]), Math.abs(da[i + 1] - db[i + 1]), Math.abs(da[i + 2] - db[i + 2])) > 24) n++;
    return n;
  }, [a.toString('base64'), b.toString('base64')]);
}

async function conferirTela(browser, base, dec, vis, tela) {
  const { ctx, page, erros } = await abrir(browser, base, vis, tela);
  const rot = tela.replace(/(_padrao_metalico(_FINAL)?)?\.html$/, '') + ' · ' + vis.v;
  try {
    await porAmostras(page);
    const lista = await page.evaluate(() => [...document.querySelectorAll('[data-saga-nome],[data-saga-usuario]')].map((e, i) => ({ i, teste: e.getAttribute('data-teste'), nome: e.getAttribute('data-saga-nome') || '', cls: e.className || '(genérica)', foto: e.hasAttribute('data-saga-com-foto') })));
    let comFoto = 0, semFoto = 0;
    for (const it of lista) {
      const d = await diferenca(page, dec, '[data-saga-nome],[data-saga-usuario]', it.i);
      if (d === null) continue;
      const temFoto = it.nome === 'Ana Teste' || it.nome === 'Victor Teste';
      const nome = rot + ' · ' + it.cls + ' · ' + (it.nome || '?');
      if (temFoto) { comFoto++; ok(it.foto && d <= 2, nome + ': com foto, sem letra à vista (' + d + ' pixels de letra' + (it.foto ? '' : ', SEM a marca data-saga-com-foto') + ')'); }
      else if (it.nome === 'Bruno Sem Foto' || it.nome === 'Carla Quebrada') { semFoto++; ok(!it.foto && d > 15, nome + ': sem foto (ou foto quebrada), iniciais à vista (' + d + ' pixels de letra)'); }
    }
    ok(comFoto >= 6 && semFoto >= 12, rot + ': amostras conferidas (' + comFoto + ' com foto, ' + semFoto + ' sem/quebrada)');
    // foto da barra de cima
    const top = await page.evaluate(() => { const a = document.getElementById('avatarTop'), im = a && a.querySelector('img'); return { img: !!im, okFoto: !!(im && im.hasAttribute('data-saga-foto-ok')) }; });
    const dt = await diferenca(page, dec, '#avatarTop', 0);
    ok(top.img && top.okFoto && dt !== null && dt <= 2, rot + ': foto da barra de cima carregada e sem letra (' + dt + ' pixels)');
    if (!vis.celular) {
      await page.click('#avatarTop'); await page.waitForTimeout(500);
      const dm = await diferenca(page, dec, '#avatarPopFoto', 0);
      ok(dm !== null && dm <= 2, rot + ': foto do menu da foto sem letra (' + dm + ' pixels)');
      await page.keyboard.press('Escape');
    }
    if (PRINTS) await page.screenshot({ path: path.join(PRINTS, (tela + '_' + vis.v).replace(/[^\w.-]+/g, '_') + '.png') });
    ok(!erros.length, rot + ': sem erro de código na tela' + (erros.length ? ' (' + erros[0] + ')' : ''));
  } finally { await ctx.close(); }
}

async function fotoQuebradaNoTopo(browser, base, dec, vis) {
  const { ctx, page } = await abrir(browser, base, vis, 'dashboard_padrao_metalico.html', true);
  try {
    const st = await page.evaluate(() => { const a = document.getElementById('avatarTop'); return { img: !!a.querySelector('img'), txt: a.textContent.trim() }; });
    const d = await diferenca(page, dec, '#avatarTop', 0);
    ok(!st.img && st.txt === 'VT' && d > 15, 'foto quebrada na barra de cima · ' + vis.v + ': a imagem sai e as iniciais aparecem (' + d + ' pixels de letra)');
  } finally { await ctx.close(); }
}

(async () => {
  const srv = await P.servidor(); const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch();
  const dctx = await browser.newContext(); const dec = await dctx.newPage();
  const vis = process.env.SO_VIS ? VISUAIS.filter(v=>v.v.includes(process.env.SO_VIS)) : RAPIDO ? [VISUAIS[3], VISUAIS[0]] : VISUAIS;
  const telas = SO ? TELAS.filter(t => t.includes(SO)) : (RAPIDO ? TELAS.slice(0, 3) : TELAS);
  try {
    for (const v of vis) {
      console.log('\n== ' + v.v);
      for (const t of telas) await conferirTela(browser, base, dec, v, t);
      await fotoQuebradaNoTopo(browser, base, dec, v);
    }
  } finally { await browser.close(); srv.close(); }
  console.log(falhas ? '\nFALHOU: ' + falhas + ' conferência(s)' : '\nTudo certo: avatar com foto só mostra a foto; sem foto, as iniciais.');
  process.exit(falhas ? 1 : 0);
})();
