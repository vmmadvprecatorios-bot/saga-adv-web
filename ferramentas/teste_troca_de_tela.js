#!/usr/bin/env node
/* =====================================================================================================
   TESTE DA TROCA DE TELA (REGRA SUPREMA, 25/11/2026, Dr. Victor)
   "Ao trocar de tela, a barra de cima e o menu lateral da esquerda ficam INTACTOS, nem piscam.
    Só o conteúdo da tela apaga e o novo aparece."

   Como rodar (antes de publicar qualquer mudança em saga_guard.js, saga_ui.js, saga_tema.css ou na ordem
   de carregamento das telas):
       node ferramentas/teste_troca_de_tela.js            (todas as situações)
       node ferramentas/teste_troca_de_tela.js --rapido   (só Azul escuro, letra Normal)
       node ferramentas/teste_troca_de_tela.js --quadros  (guarda os quadros em ferramentas/.quadros/)
       node ferramentas/teste_troca_de_tela.js --caso="minhas tarefas"   (só as trocas com esse texto no nome)
       DEPURAR=1 node ...                                  (mostra, quadro a quadro, o estado da tela nova)

   O que faz: abre o SAGA num Chromium com o banco SIMULADO (nenhum dado real, nada sai para a internet),
   entra com uma sessão inventada e troca de tela como a pessoa faz (clique em link): lista -> ficha,
   ficha -> ficha de outro cliente, ficha -> Minhas Tarefas, e também com VERSÃO NOVA publicada no meio
   (versao.txt mais novo: a tela se atualiza sozinha). Grava a tela quadro a quadro (o que aparece de verdade,
   inclusive a passagem do navegador) e confere em CADA quadro que o menu lateral e a barra de cima continuam
   desenhados como antes (não apagaram, não ficaram cobertos, não mudaram de lugar). Também confere, por dentro
   da tela nova, que #sidebarSaga e #topbarSaga ficam com opacidade 1 e no mesmo lugar e que nenhuma camada
   (aviso "Conferindo o seu login…", cortina) cobre a tela quando a sessão é confiável.
   Sai com código 1 (FALHOU) se algum quadro quebrar a regra. Quem quebrar volta atrás.
   Observação (25/11): no navegador de teste (sem placa de vídeo) a ficha às vezes mostra 1 a 3 quadros levemente
   DESFOCADOS logo depois da passagem, sem nenhum elemento da página por cima (conferido: nenhuma camada, filtro ou
   desfoque no DOM). O teste não conta desfoque leve; conta tela APAGADA (sem desenho), COBERTA ou fora do lugar.
   ===================================================================================================== */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
let playwright;
try { playwright = require('playwright'); } catch (e) {
  console.error('Playwright não encontrado (require("playwright")). No ambiente do Claude ele já vem instalado.');
  process.exit(2);
}

const RAIZ = path.resolve(__dirname, '..');
const ARGS = process.argv.slice(2);
const RAPIDO = ARGS.includes('--rapido');
const GUARDAR = ARGS.includes('--quadros');
const PASTA_Q = path.join(__dirname, '.quadros');
const SUPA = 'https://fmoskdxgjulagedzjxxk.supabase.co';
const W = 1440, H = 900;
const REDE_MS = +(process.env.REDE_MS || 40); // atraso de cada arquivo .js/.css (ms)

// ---------- servidor das telas (como o GitHub Pages, mas local) ----------
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json',
  '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.gz': 'application/gzip', '.wasm': 'application/wasm', '.ico': 'image/x-icon' };
let versaoNoAr = null; // quando preenchida, o versao.txt "no ar" responde esta (simula publicação nova)
function servidor() {
  return new Promise(ok => {
    const s = http.createServer((req, res) => {
      const u = decodeURIComponent(req.url.split('?')[0]);
      if (u === '/versao.txt' && versaoNoAr) { res.writeHead(200, { 'Content-Type': TIPOS['.txt'], 'Cache-Control': 'no-store' }); return res.end(versaoNoAr + '\n'); }
      const f = path.join(RAIZ, path.normalize(u === '/' ? '/index.html' : u));
      if (!f.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
      // 25/11: atraso de rede como no site no ar (GitHub Pages): cada arquivo demora a chegar. Sem isso o teste não via
      // a ficha piscar inteira (lá o saga_ui.js vinha no cabeçalho e a tela era desenhada antes do menu existir).
      const atraso = /\.(js|css)$/.test(f) ? REDE_MS : 0;
      setTimeout(() => fs.readFile(f, (err, buf) => {
        if (err) { res.writeHead(404); return res.end('não achei'); }
        res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
        res.end(buf);
      }), atraso);
    });
    s.listen(0, '127.0.0.1', () => ok(s));
  });
}

// ---------- banco simulado (Supabase) ----------
const UID = '00000000-0000-4000-8000-000000000001';
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const EXP = Math.floor(Date.now() / 1000) + 6 * 3600;
const JWT = b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64({ sub: UID, role: 'authenticated', exp: EXP, aud: 'authenticated', email: 'teste@exemplo.invalid', session_id: 'sess-teste' }) + '.assinatura';
const USUARIO = { id: UID, aud: 'authenticated', role: 'authenticated', email: 'teste@exemplo.invalid', app_metadata: { provider: 'email' }, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' };
const SESSAO = { access_token: JWT, refresh_token: 'refresh-teste', token_type: 'bearer', expires_in: 6 * 3600, expires_at: EXP, user: USUARIO };
const PERFIL = { id: 'p1', auth_user_id: UID, nome_completo: 'Pessoa de Teste', email: 'teste@exemplo.invalid', eh_administrador: true, ativo: true, preferencias: process.env.COR ? { cor: process.env.COR } : {}, tema: process.env.CLARO ? 'light' : 'dark' };
const PESSOAS = [
  { id: 'c1', nome_completo: 'Cliente Inventado Um', codigo: 'VMM-00001', cpf: null, dados_extra: {} },
  { id: 'c2', nome_completo: 'Cliente Inventado Dois', codigo: 'VMM-00002', cpf: null, dados_extra: {} }
];
// todas as permissões que o menu conhece (o usuário de teste vê todas as telas)
const TODAS_PERMISSOES = (() => { try { const t = fs.readFileSync(path.join(RAIZ, 'saga_ui.js'), 'utf8'); return [...new Set((t.match(/'[a-z_]+\.[a-z_]+'/g) || []).map(x => x.slice(1, -1)))]; } catch (e) { return []; } })();
// 03/12 (papéis de parede): no caso 'papel FIXADO pelo escritório' o saga_inicio traz o fundo fixado
let FUNDO_CASO = null;
let PARTE_CASO = false; // 03/12: quem tem parte nos honorários vê "Meus honorários" no menu
function respostaRpc(nome, corpo) {
  switch (nome) {
    case 'distribuicao_tenho_parte': return PARTE_CASO;
    // 03/12: números do menu (Minhas Tarefas = 3) no caso "Meus honorários"
    case 'resumo_do_dia': return PARTE_CASO ? { tarefas_hoje: 3, tarefas_atrasadas: 0, compromissos_hoje: 0 } : null;
    case 'saga_inicio': return Object.assign(PARTE_CASO ? { minha_parte: true } : {}, { fundo: FUNDO_CASO, perfil: PERFIL, permissoes: TODAS_PERMISSOES, equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null });
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'acesso_verificar': return { ok: true };
    case 'minhas_permissoes': return TODAS_PERMISSOES;
    default: return null;
  }
}
const BANCO_MS = +(process.env.BANCO_MS || 0); // 01/12: atraso de cada resposta do banco (o banco de verdade leva 0,3 a 2 s)
async function rotearBanco(route) {
  const req = route.request();
  if (BANCO_MS && req.method() !== 'OPTIONS') await new Promise(ok => setTimeout(ok, BANCO_MS));
  const u = new URL(req.url());
  const cab = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Access-Control-Expose-Headers': 'Content-Range' };
  if (req.method() === 'OPTIONS') return route.fulfill({ status: 200, headers: cab, body: '' });
  const json = (o, extra) => route.fulfill({ status: 200, headers: Object.assign({ 'Content-Type': 'application/json' }, cab, extra || {}), body: JSON.stringify(o) });
  const p = u.pathname;
  if (p.startsWith('/auth/v1/user')) return json(USUARIO);
  if (p.startsWith('/auth/v1/token')) return json(SESSAO);
  if (p.startsWith('/auth/v1/logout')) return route.fulfill({ status: 204, headers: cab, body: '' });
  if (p.startsWith('/rest/v1/rpc/')) { let corpo = {}; try { corpo = req.postDataJSON() || {}; } catch (e) {} return json(respostaRpc(p.slice(13), corpo)); }
  if (p.startsWith('/rest/v1/')) {
    const tabela = p.slice(9);
    const unico = /vnd\.pgrst\.object/.test(req.headers()['accept'] || '');
    let linhas = [];
    if (tabela === 'usuarios') linhas = [PERFIL];
    if (tabela === 'pessoas') { const id = (u.searchParams.get('id') || '').replace(/^eq\./, ''); linhas = PESSOAS.filter(x => !id || x.id === id); }
    if (unico) return linhas.length ? json(linhas[0]) : route.fulfill({ status: 406, headers: Object.assign({ 'Content-Type': 'application/json' }, cab), body: JSON.stringify({ code: 'PGRST116', message: 'sem linhas (banco simulado)' }) });
    return json(linhas, { 'Content-Range': '0-' + Math.max(0, linhas.length - 1) + '/' + linhas.length });
  }
  if (p.startsWith('/storage/')) return json([]);
  if (p.startsWith('/functions/')) return json({ ok: true });
  return route.fulfill({ status: 404, headers: cab, body: '' });
}

// ---------- quadros: análise do que aparece na tela ----------
// Cada quadro (imagem real do navegador) é medido numa página à parte: no menu lateral e na barra de cima,
// quanta "diferença" há em relação ao quadro de referência (a tela parada antes do clique). Menu apagado ou coberto
// = a região vira o fundo liso (variação some) ou muda quase toda.
const ANALISE = `
async function medir(quadros, regioes){
  const saida=[];
  const cv=document.createElement('canvas');const cx=cv.getContext('2d',{willReadFrequently:true});
  async function carregar(src){const im=new Image();im.src='data:image/jpeg;base64,'+src;await im.decode();return im;}
  function stats(im,r){
    cv.width=im.naturalWidth;cv.height=im.naturalHeight;cx.drawImage(im,0,0);
    const sx=im.naturalWidth/${W},sy=im.naturalHeight/${H};
    const d=cx.getImageData(Math.round(r.x*sx),Math.round(r.y*sy),Math.max(1,Math.round(r.w*sx)),Math.max(1,Math.round(r.h*sy))).data;
    let s=0,s2=0,n=0;const lum=new Float32Array(d.length/4);
    for(let i=0,j=0;i<d.length;i+=4,j++){const l=0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2];lum[j]=l;s+=l;s2+=l*l;n++;}
    const m=s/n;return {media:m,desvio:Math.sqrt(Math.max(0,s2/n-m*m)),lum:lum};
  }
  const ref={};const imRef=await carregar(quadros[0].dado);
  for(const k in regioes)ref[k]=stats(imRef,regioes[k]);
  for(const q of quadros){
    const im=await carregar(q.dado);const linha={t:q.t};
    for(const k in regioes){
      const st=stats(im,regioes[k]),a=ref[k].lum,b=st.lum;let dif=0;
      for(let i=0;i<b.length;i++)if(Math.abs(a[i]-b[i])>40)dif++;
      linha[k]={desvio:+st.desvio.toFixed(1),desvioRef:+ref[k].desvio.toFixed(1),mudou:+(dif/b.length).toFixed(3)};
    }
    saida.push(linha);
  }
  return saida;
}`;

// 02/12: "foto" de fundo inventada (degradê em SVG) para o caso Vidro com FOTO
const FOTO = 'data:image/svg+xml;base64,' + Buffer.from("<svg xmlns='http://www.w3.org/2000/svg' width='800' height='450'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#9ec5ff'/><stop offset='1' stop-color='#f4d9b0'/></linearGradient></defs><rect width='800' height='450' fill='url(#g)'/><circle cx='620' cy='120' r='70' fill='#fff8e0'/></svg>").toString('base64');

// ---------- vigia dentro de cada tela (por quadro, pelo DOM) ----------
const VIGIA = () => {
  const reg = [];
  window.__sagaVigia = reg;
  // 25/12 (polimento): onde estão a busca, o sino, o botão do Saga IA e o "?" na barra (o botão do Saga IA nascia escondido e
  // empurrava a busca 25 px e o sino 50 px ~0,6 s depois, em TODA troca de tela)
  window.__sagaItensBarra = () => { const o = {}; [['busca', '#topbarSaga .quick-search'], ['sino', '#notifBtn'], ['Saga IA', '#iaBtn'], ['ajuda', '#ajudaBtn']].forEach(([n, s]) => {
    const e = document.querySelector(s); if (!e) return; const r = e.getBoundingClientRect(); o[n] = r.width ? Math.round(r.left) : 'sumido'; });
    const c = document.getElementById('notifCount'); if (c && c.getClientRects().length && c.textContent.trim() === '0') o.zero = true;
    return o; };
  try { sessionStorage.setItem('__sagaVigiaInicio', String(Date.now())); } catch (e) {}
  const t0 = performance.now();
  function passo() {
    const h = document.documentElement;
    const sb = document.getElementById('sidebarSaga'), tb = document.getElementById('topbarSaga');
    const ef = el => { if (!el) return null; const r = el.getBoundingClientRect(); let op = 1, n = el;
      while (n && n.nodeType === 1) { const cs = getComputedStyle(n); op *= parseFloat(cs.opacity); if (cs.visibility === 'hidden' || cs.display === 'none') op = 0; n = n.parentElement; }
      return { top: Math.round(r.top), left: Math.round(r.left), w: Math.round(r.width), op: +op.toFixed(2) }; };
    const portao = document.getElementById('sagaPortao');
    // camada fixa que cobre a tela inteira por cima do menu (aviso, cortina, janela que abriu sozinha)
    const cobre = [];
    if (document.body) [...document.body.children, ...[...document.documentElement.children].filter(x => x !== document.body && x !== document.head)].forEach(el => {
      if (el.id === 'sidebarSaga' || el.id === 'topbarSaga' || /^(SCRIPT|STYLE|LINK)$/.test(el.tagName)) return;
      const cs = getComputedStyle(el); if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.02) return;
      const r = el.getBoundingClientRect(); if (r.width < innerWidth * 0.9 || r.height < innerHeight * 0.9) return;
      if (cs.pointerEvents === 'none' && cs.backgroundColor === 'rgba(0, 0, 0, 0)' && cs.backdropFilter === 'none') return;
      if (el.hasAttribute('data-saga-sem-trava') && !/blur/.test(cs.backdropFilter)) return;
      cobre.push((el.id ? '#' + el.id : el.tagName.toLowerCase() + '.' + String(el.className).split(' ').join('.')) + ' op=' + (+cs.opacity).toFixed(2));
    });
    reg.push({ abs: Date.now(), t: Math.round(performance.now() - t0), vt: !!document.activeViewTransition, classes: h.className, sb: ef(sb), tb: ef(tb), itens: window.__sagaItensBarra(),
      portao: !!(portao && parseFloat(getComputedStyle(portao).opacity) > 0.05), cobre, body: document.body ? +getComputedStyle(document.body).opacity : null,
      tema: document.body ? document.body.getAttribute('data-theme') : null, esquema: h.style.colorScheme || null, metal: h.classList.contains('saga-metal'), fundo: h.getAttribute('data-vidro-fundo'), veu: h.getAttribute('data-vidro-veu'), filtro: getComputedStyle(h).filter, cor: h.getAttribute('data-cor'), toque: h.classList.contains('toque-esp'),
      num: (() => { const b = document.getElementById('navBadgeTarefas'); return b ? (b.style.display === 'none' || b.textContent !== '3' ? 'errado:' + b.style.display + '/' + b.textContent : 'ok') : null; })(),
      parte: (() => { const m = document.getElementById('navMinhaParte'); return m ? (m.hidden || !m.offsetHeight ? 'oculto' : 'visivel') : null; })(),
      // 05/12 (Dr. Victor: "aparece rápido o layout antigo do Para aprovar e depois troca para o novo"): no Para aprovar
      // (modelo por caso), nenhum elemento do modelo antigo (abas, barra de filtros, resumo, lista antiga) pode aparecer
      aprovAntigo: (() => { if (!/agentes_aprovar/.test(location.pathname)) return null; try { if (localStorage.getItem('saga-aprovar-modo') === 'antigo') return null; } catch (e) {}
        const vis = el => { if (!el || !el.getClientRects().length) return false; for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.02) return false; } return true; };
        const a = ['.abas-setor', '#subPet', '.barra', '#resumo', '#comRenata', '#extraAba', '#qualidade'].filter(s => { const e = document.querySelector(s); return vis(e) && (e.textContent || '').trim(); });
        if ([...document.querySelectorAll('#area > section.grupo')].some(vis)) a.push('lista antiga');
        return a.length ? a.join(' ') : 'ok'; })() });
    if (reg.length < 400) requestAnimationFrame(passo);
  }
  requestAnimationFrame(passo);
  // marcos da tela nova (para o DEPURAR): quando a marca de fim da moldura apareceu e quando a página terminou de ler
  window.__sagaMarcos = {};
  try { new MutationObserver((l, o) => { if (document.getElementById('sagaFimDaTela')) { window.__sagaMarcos.marca = Math.round(performance.now() - t0); o.disconnect(); } }).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
  document.addEventListener('DOMContentLoaded', () => { window.__sagaMarcos.lida = Math.round(performance.now() - t0); });
};

function sessaoNoNavegador(opc) {
  const agora = Date.now();
  return ({ chave, sessao, uid, letra, cor, mov, recolhido, situacao, metal, claro, foto, fixo, parte, veu, toque, agora: ag }) => {
    try {
      if (sessionStorage.getItem('__sagaSemente')) return; // só na primeira tela de cada rodada
      sessionStorage.setItem('__sagaSemente', '1');
      // SITUACAO=vencida: a chave de acesso venceu (acontece a cada hora com a aba fechada); a marca da sessão foi conferida há 2 min
      localStorage.setItem(chave, JSON.stringify(situacao === 'vencida' ? Object.assign({}, sessao, { expires_at: Math.floor(ag / 1000) - 120 }) : sessao));
      localStorage.setItem('saga-sessao-conferida', JSON.stringify({ u: uid, ate: ag + 12 * 3600000, em: ag, semCorte: true }));
      localStorage.setItem('saga-ultima-atividade', String(ag));
      localStorage.setItem('saga-tema', 'dark');
      if (cor) { localStorage.setItem('saga-cor-salva', cor); localStorage.setItem('saga-cor', cor); }
      if (letra) localStorage.setItem('saga-letra', letra);
      if (mov) localStorage.setItem('saga-movimento', mov);
      if (metal) localStorage.setItem('saga-metal', '1');
      if (claro) localStorage.setItem('saga-tema', 'light');
      // 02/12: Vidro com FOTO de fundo (o Dr. Victor usa Azul vidro, claro, com a foto dele)
      if (foto) { localStorage.setItem('saga-vidro-fundo', 'imagem'); localStorage.setItem('saga-vidro-imagem', foto); }
      // 08/12 (FOTO NATURAL): "Véu da foto" escolhido (sem escolha = nenhum: a foto como ela é)
      if (veu) localStorage.setItem('saga-vidro-veu', veu);
      // 31/12 (ESPORTES): toque esporte ligado (a cor viva só nos detalhes de qualquer cor)
      if (toque) localStorage.setItem('saga-toque-esporte', toque);
      // 03/12: papel de parede FIXADO pelo escritório (cópia no aparelho); a escolha da pessoa é outra (montanhas)
      // 03/12: "Meus honorários" lembrado neste navegador (o menu nasce com o item; antes sumia e voltava a cada troca)
      if (parte) { localStorage.setItem('saga-tenho-parte', JSON.stringify({ uid: uid, v: true })); localStorage.setItem('saga-numeros', JSON.stringify({ _uid: uid, navBadgeTarefas: { t: '3', o: false, a: false } })); }
      if (fixo) { localStorage.setItem('saga-vidro-fundo', 'montanhas'); localStorage.setItem('saga-fundo-fixo', 'galeria/e1.jpg'); localStorage.setItem('saga-fundo-fixo-img', fixo); }
      // 01/12 (Dr. Victor): com o MENU LATERAL RECOLHIDO a troca de tela escurecia tudo e o menu voltava ABERTO
      localStorage.setItem('saga-sidebar-colapsada', recolhido ? 'true' : 'false');
    } catch (e) {}
  };
}

async function rodada(navegador, base, cfg) {
  const ctx = await navegador.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await ctx.route(SUPA + '/**', rotearBanco);
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, body: '' }));
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)(?!fmoskdxgjulagedzjxxk)/, r => r.fulfill({ status: 204, body: '' }));
  await ctx.addInitScript(sessaoNoNavegador(), { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, letra: cfg.letra, cor: cfg.cor, mov: process.env.MOV || null, recolhido: !!cfg.recolhido, situacao: cfg.situacao || process.env.SITUACAO || null, metal: !!(cfg.metal || process.env.METAL), claro: !!(cfg.claro || process.env.CLARO), foto: cfg.foto ? FOTO : null, fixo: cfg.fixo ? FOTO : null, parte: !!cfg.parte, veu: cfg.veu || null, toque: cfg.toque || null, agora: Date.now() });
  await ctx.addInitScript(VIGIA);
  const page = await ctx.newPage();
  const erros = [];
  page.on('pageerror', e => erros.push(String(e.message || e).slice(0, 160)));
  versaoNoAr = null;
  await page.goto(base + cfg.de, { waitUntil: 'load' });
  if (cfg.como === 'voltar') {
    await page.waitForFunction(() => document.getElementById('sidebarSaga') && !document.documentElement.classList.contains('saga-carregando'), null, { timeout: 15000 });
    await page.waitForTimeout(800);
    await page.evaluate(href => { const a = document.createElement('a'); a.href = href; a.setAttribute('data-saga-mesma-aba', ''); document.body.appendChild(a); a.click(); }, cfg.para);
    await page.waitForURL(u => String(u).includes(cfg.para), { timeout: 15000 });
  }
  await page.waitForFunction(() => { const h = document.documentElement.classList; return !h.contains('saga-entrando') && !h.contains('saga-carregando') && document.getElementById('sidebarSaga'); }, null, { timeout: 15000 }).catch(async e => { console.log('    [estado]', await page.evaluate(() => [location.href, document.documentElement.className, !!document.getElementById('sidebarSaga')].join(' | ')), erros.slice(0,5)); throw e; });
  await page.waitForTimeout(1500); // tudo parado (letras, cores, contadores)
  // 08/12 (bloco 590): SW=1 roda a troca com o service worker das notificações (sw.js) já registrado e no controle
  if (process.env.SW) await page.evaluate(async () => { await navigator.serviceWorker.register('sw.js', { scope: './' }); await navigator.serviceWorker.ready; });

  // regiões medidas: menu lateral (sem a parte de baixo, onde pode haver rolagem) e barra de cima (sem a busca/números)
  const reg = await page.evaluate(() => {
    const sb = document.getElementById('sidebarSaga').getBoundingClientRect(), tb = document.getElementById('topbarSaga').getBoundingClientRect();
    return { itens: window.__sagaItensBarra(), menu: { x: Math.round(sb.left) + 6, y: Math.round(sb.top) + 10, w: Math.round(sb.width) - 12, h: Math.min(420, Math.round(sb.height) - 20) },
      barra: { x: Math.round(tb.left) + 6, y: Math.round(tb.top) + 6, w: Math.min(260, Math.round(tb.width) - 12), h: Math.round(tb.height) - 12 } };
  });
  if (cfg.versaoNova) versaoNoAr = '209912312359';

  const cdp = await ctx.newCDPSession(page);
  const quadros = [];
  const t0 = Date.now();
  cdp.on('Page.screencastFrame', async f => { quadros.push({ t: Date.now() - t0, dado: f.data }); try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch (e) {} });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
  await page.waitForTimeout(300);
  // troca de tela como a pessoa faz: clique num link (planilha, cartões, partes, atalhos "Ficha ↗"), resultado da
  // busca do topo / menu (sagaIrPara) ou a seta VOLTAR do navegador (a tela de antes foi aberta primeiro)
  if (cfg.como === 'voltar') await page.goBack({ waitUntil: 'commit' }).catch(() => {});
  else await page.evaluate(({ href, como }) => {
    // 08/12: desde hoje a ficha/tarefa/intimação abrem numa ABA NOVA (a tela de origem nem se mexe); a troca NA MESMA
    // aba continua existindo (voltar/avançar, F5, navegador que bloqueia a aba nova, "Voltar para a ficha") e é medida aqui
    if (como === 'busca') { window.sagaEhItem = () => false; window.sagaIrPara(href); return; }
    const a = document.createElement('a'); a.href = href; a.setAttribute('data-saga-mesma-aba', ''); a.style.cssText = 'position:fixed;left:-99px'; document.body.appendChild(a); a.click();
  }, { href: cfg.para, como: cfg.como || 'link' });
  await page.waitForTimeout((cfg.versaoNova ? 4500 : 3000) + (cfg.espera || +(process.env.ESPERA || 0)));
  await cdp.send('Page.stopScreencast');
  const vigia = await page.evaluate(() => window.__sagaVigia || []).catch(() => []);
  if (process.env.DEPURAR) console.log('    [depois]', await page.evaluate(() => [location.href, document.readyState, document.documentElement.className, 'cor=' + document.documentElement.getAttribute('data-cor') + '/' + localStorage.getItem('saga-cor-salva'), !!document.getElementById('sagaFimDaTela'), (window.__sagaVigia||[]).length, JSON.stringify(window.__sagaMarcos), (window.__sagaVigia||[])[0] && window.__sagaVigia[0].t].join(' | ')).catch(e => 'erro ' + e.message));
  if (process.env.DEPURAR) vigia.forEach(v => console.log('   ', v.abs - t0, 'ms', v.vt ? 'passagem' : '', v.classes, JSON.stringify(v.sb), v.cobre.join(',')));
  const recarregou = await page.evaluate(() => Object.keys(sessionStorage).some(k => /^saga-recarregou-/.test(k)));
  const enderecoFinal = page.url();
  // quadro de referência = o primeiro (tela parada antes do clique)
  const an = await ctx.newPage();
  await an.setContent('<html><body></body></html>');
  const medidas = await an.evaluate(({ codigo, q, r }) => { eval(codigo); return medir(q, r); }, { codigo: ANALISE, q: quadros, r: { menu: reg.menu, barra: reg.barra } });
  await an.close();
  if (GUARDAR) { const d = path.join(PASTA_Q, cfg.nome.replace(/[^a-z0-9]+/gi, '_')); fs.mkdirSync(d, { recursive: true }); quadros.forEach((q, i) => fs.writeFileSync(path.join(d, String(i).padStart(3, '0') + '_' + q.t + 'ms.jpg'), Buffer.from(q.dado, 'base64'))); }
  await ctx.close();

  // ---------- julgamento ----------
  const falhas = [];
  medidas.forEach(m => {
    ['menu', 'barra'].forEach(k => {
      const x = m[k];
      // apagou: o desenho (letras, ícones) sumiu da região; coberto/trocado: mais de 35% da região mudou de cor
      if (x.desvio < x.desvioRef * 0.15) falhas.push(`${m.t} ms: ${k === 'menu' ? 'menu lateral' : 'barra de cima'} APAGOU (variação ${x.desvio} de ${x.desvioRef})`);
      else if (x.mudou > 0.35) falhas.push(`${m.t} ms: ${k === 'menu' ? 'menu lateral' : 'barra de cima'} mudou ${Math.round(x.mudou * 100)}% (coberto ou fora do lugar)`);
    });
  });
  const ref0 = vigia.find(v => v.sb && v.sb.op === 1 && v.tb && v.tb.op === 1);
  // 02/12 (Dr. Victor: "o tema pisca: claro vai para escuro e volta"): em NENHUM quadro a tela pode estar com o tema
  // errado (o <body> nasce com data-theme="dark" no HTML; o saga_guard troca antes do 1º desenho) nem perder o metalizado
  const temaCerto = (cfg.claro || process.env.CLARO) ? 'light' : 'dark';
  vigia.forEach(v => {
    if (v.tema && v.tema !== temaCerto) falhas.push(`tela nova ${v.t} ms: TEMA ERRADO no <body> (${v.tema}, devia ser ${temaCerto}): a tela pisca de tema`);
    if (v.esquema && v.esquema !== temaCerto) falhas.push(`tela nova ${v.t} ms: esquema de cor ${v.esquema} (devia ser ${temaCerto})`);
    if ((cfg.metal || process.env.METAL) && !v.metal) falhas.push(`tela nova ${v.t} ms: o METALIZADO sumiu`);
    if (cfg.foto && v.fundo && v.fundo !== 'imagem') falhas.push(`tela nova ${v.t} ms: a FOTO de fundo sumiu (fundo ${v.fundo})`);
    // 03/12: "Meus honorários" não pode sumir e voltar em nenhum quadro (o item nascia escondido e aparecia depois do banco)
    if (cfg.parte && v.num && v.num !== 'ok') falhas.push(`tela nova ${v.t} ms: o NÚMERO de Minhas Tarefas no menu sumiu ou mudou (${v.num}): o número pisca`);
    if (cfg.parte && v.parte === 'oculto') falhas.push(`tela nova ${v.t} ms: o item "Meus honorários" SUMIU do menu (volta depois: o menu pisca)`);
    if (v.aprovAntigo && v.aprovAntigo !== 'ok') falhas.push(`tela nova ${v.t} ms: o Para aprovar mostrou o MODELO ANTIGO (${v.aprovAntigo}) antes do novo`);
    if (cfg.fixo && v.fundo && v.fundo !== 'imagem') falhas.push(`tela nova ${v.t} ms: o PAPEL DE PAREDE FIXADO sumiu (fundo ${v.fundo})`);
    // 08/12 (FOTO NATURAL): o véu da foto vale desde o 1º quadro (sem véu a foto aparece natural; com véu ela não pode piscar sem)
    // 08/12 (PRETO E BRANCO): o filtro que tira a cor vale desde o 1º quadro (a tela não pode aparecer colorida e depois cinza)
    // 31/12 (ESPORTES): a cor de esportes e o toque esporte valem desde o 1º quadro (nada de aparecer em outra cor e trocar)
    if (cfg.esp && v.cor !== cfg.cor) falhas.push(`tela nova ${v.t} ms: a cor de ESPORTES não estava valendo (data-cor ${v.cor}, devia ser ${cfg.cor}): a cor pisca`);
    if (cfg.toque && !v.toque) falhas.push(`tela nova ${v.t} ms: o TOQUE ESPORTE não estava valendo: os detalhes piscam sem a cor viva`);
    if (cfg.pb && !/grayscale/.test(v.filtro || '')) falhas.push(`tela nova ${v.t} ms: o PRETO E BRANCO não estava valendo (filtro ${v.filtro}): a cor pisca`);
    if ((cfg.foto || cfg.fixo) && v.fundo && v.veu !== (cfg.veu || 'suave')) falhas.push(`tela nova ${v.t} ms: VÉU DA FOTO errado (${v.veu}, devia ser ${cfg.veu || 'suave'}): a foto pisca`);
  });
  vigia.forEach(v => {
    // durante a passagem do navegador (view transition) o que aparece é a imagem segura do menu e da barra;
    // o estado por dentro da tela nova só conta fora dela
    if (!v.sb || !v.tb) return;
    // 01/12 (Dr. Victor: "com o menu recolhido, a tela nova aparece com o menu ABERTO"): a largura do menu é a da tela de antes;
    // vale também durante a passagem também durante a passagem (o navegador estica a imagem do menu velho até a largura do novo)
    if (v.sb.w && Math.abs(v.sb.w - (reg.menu.w + 12)) > 2) falhas.push(`tela nova ${v.t} ms: menu lateral mudou de largura (${reg.menu.w + 12} -> ${v.sb.w} px${cfg.recolhido ? ', estava RECOLHIDO' : ''})`);
    // 25/12: busca, sino, Saga IA e "?" no MESMO lugar da tela de antes, em todos os quadros (2 px de folga); sino sem avisos não mostra "0"
    Object.keys(reg.itens).filter(k => k !== 'zero').forEach(k => { const a = reg.itens[k], b = v.itens[k]; if (b !== undefined && a !== b && !(Math.abs(a - b) <= 2)) falhas.push(`tela nova ${v.t} ms: a barra de cima SE MEXEU (${k}: ${a} -> ${b})`); });
    if (v.itens.zero) falhas.push(`tela nova ${v.t} ms: o sino mostra a bolinha "0" sem avisos`);
    if (v.vt) return;
    if (v.portao) falhas.push(`tela nova ${v.t} ms: aviso "Conferindo o seu login…" cobrindo a tela`);
    if (v.cobre && v.cobre.length) falhas.push(`tela nova ${v.t} ms: camada cobrindo a tela inteira (menu junto): ${v.cobre.join(' | ')}`);
    if (v.sb.op < 1 || v.tb.op < 1) falhas.push(`tela nova ${v.t} ms: opacidade menu ${v.sb.op} / barra ${v.tb.op} (${v.classes})`);
    if (ref0 && (v.sb.top !== ref0.sb.top || v.sb.left !== ref0.sb.left || v.tb.top !== ref0.tb.top)) falhas.push(`tela nova ${v.t} ms: menu/barra fora do lugar (menu top ${v.sb.top}, barra top ${v.tb.top})`);
  });
  if (/[?&]saga_v=/.test(enderecoFinal)) falhas.push('a marca saga_v ficou no endereço: ' + enderecoFinal);
  return { nome: cfg.nome, quadros: quadros.length, falhas: [...new Set(falhas)], recarregou, erros };
}

(async () => {
  const srv = await servidor();
  const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const navegador = await playwright.chromium.launch({ channel: 'chromium', headless: !process.env.JANELA, args: [] }).catch(() => playwright.chromium.launch());
  const LISTA = 'lista_processos_padrao_metalico.html?fase=juridico';
  const FICHA1 = 'ficha_cliente_padrao_metalico_FINAL.html?pessoa_id=c1';
  const FICHA2 = 'ficha_cliente_padrao_metalico_FINAL.html?pessoa_id=c2';
  const TAREFAS = 'minhas_tarefas.html';
  const INTIM = 'monitoramento_multi_oab.html', AGENDA = 'calendario_padrao_metalico.html', MODELOS = 'biblioteca_padrao_metalico_FINAL.html';
  // 01/12: telas novas de 30/11-01/12 (Atualizações, Para aprovar, Autos para baixar, Saúde do sistema)
  const ATUALIZ = 'atualizacoes.html', APROVAR = 'agentes_aprovar.html', AUTOS = 'autos_baixar.html', SAUDE = 'configuracoes_padrao_metalico.html?aba=saude';
  // [nome, de, para, como, versão nova também?]  como: link | busca (sagaIrPara: busca do topo e menu) | voltar (seta do navegador)
  // 25/11: os caminhos REAIS de ir de um cliente para outro e de outras telas para a ficha (o Dr. Victor via a ficha -> ficha piscar)
  const trocas = ARGS.includes('--so-ficha') ? [['ficha -> ficha de outro cliente', FICHA1, FICHA2, 'link', true]] : [
    ['lista -> ficha', LISTA, FICHA1, 'link', true],
    ['ficha -> ficha de outro cliente', FICHA1, FICHA2, 'link', true],
    ['ficha -> ficha pela busca do topo', FICHA1, FICHA2, 'busca', true],
    ['ficha -> ficha pela seta voltar', FICHA1, FICHA2, 'voltar', false],
    ['ficha -> Minhas Tarefas', FICHA1, TAREFAS, 'link', true],
    ['ficha -> planilha', FICHA1, LISTA, 'link', false],
    ['ficha -> Modelos', FICHA1, MODELOS, 'busca', false],
    ['Modelos -> ficha', MODELOS, FICHA1, 'link', false],
    ['Intimações -> ficha', INTIM, FICHA1, 'link', false],
    ['Minhas Tarefas -> ficha', TAREFAS, FICHA1, 'link', false],
    ['Agenda -> ficha', AGENDA, FICHA1, 'link', false],
    ['Minhas Tarefas -> Atualizações', TAREFAS, ATUALIZ, 'busca', true],
    ['Atualizações -> Para aprovar', ATUALIZ, APROVAR, 'busca', true],
    ['Para aprovar -> Autos para baixar', APROVAR, AUTOS, 'busca', true],
    ['Autos para baixar -> Saúde do sistema', AUTOS, SAUDE, 'busca', false],
    ['Saúde do sistema -> ficha', SAUDE, FICHA1, 'link', false],
    ['lista -> Minhas Tarefas', LISTA, TAREFAS, 'busca', false],
    // 25/12: telas em que um botão da barra sumia (a própria tela do botão) ou nunca aparecia
    ['Minhas Tarefas -> Saga IA', TAREFAS, 'saga_ia.html', 'busca', false],
    ['Saga IA -> Manual', 'saga_ia.html', 'manual.html', 'busca', false],
    ['Manual -> Enviar documento', 'manual.html', 'enviar_documento.html', 'busca', false],
    ['Modelos -> Calculadora do Simples', MODELOS, 'calculadora_simples.html', 'link', false],
    ['Calculadora de CBS e IBS -> Modelos', 'calculadora_cbs_ibs.html', MODELOS, 'busca', false],
  ];
  // COR=<id> troca a cor do 1º visual (ex.: COR=vidro-livre confere que a cor que saiu vira o Azul · vidro sem piscar)
  const visuais = RAPIDO ? [{ v: 'Azul escuro, letra Normal' + (process.env.COR ? ' (cor ' + process.env.COR + ')' : ''), cor: process.env.COR || null, letra: null }]
    : [{ v: 'Azul escuro, letra Normal', cor: null, letra: null }, { v: 'Azul escuro, letra Maior', cor: null, letra: '1.2' }, { v: 'Vidro, letra Normal', cor: 'vidro-azul', letra: null },
       { v: 'Azul CLARO, letra Normal', cor: null, letra: null, claro: true }];
  // 02/12: o visual do Dr. Victor (Azul vidro, CLARO, com FOTO de fundo) + metalizado + letra Maior, no rápido e no completo
  const VISUAL_DR = { v: 'Vidro CLARO com FOTO, metalizado, letra Maior', cor: 'vidro-azul', letra: '1.2', claro: true, metal: true, foto: true };
  const casos = [];
  visuais.forEach(vs => trocas.forEach(([n, de, para, como, comVersao]) => {
    casos.push({ nome: `${n} · ${vs.v}`, de, para, como, cor: vs.cor, letra: vs.letra, claro: vs.claro, metal: vs.metal, foto: vs.foto });
    if (comVersao) casos.push({ nome: `${n} · ${vs.v} · COM VERSÃO NOVA no meio`, de, para, como, cor: vs.cor, letra: vs.letra, claro: vs.claro, metal: vs.metal, foto: vs.foto, versaoNova: true });
  }));
  // visual do Dr. Victor: todas as trocas no completo; no rápido, as que têm versão nova no meio (as que mais piscavam)
  trocas.filter(t => !RAPIDO || t[4]).forEach(([n, de, para, como, comVersao]) => {
    const vs = VISUAL_DR;
    if (!RAPIDO) casos.push({ nome: `${n} · ${vs.v}`, de, para, como, cor: vs.cor, letra: vs.letra, claro: true, metal: true, foto: true });
    if (comVersao) casos.push({ nome: `${n} · ${vs.v} · COM VERSÃO NOVA no meio`, de, para, como, cor: vs.cor, letra: vs.letra, claro: true, metal: true, foto: true, versaoNova: true });
  });
  // 03/12: papel de parede FIXADO pelo escritório (Vidro escuro): no rápido, as trocas com versão nova no meio
  trocas.filter(t => !RAPIDO || t[4]).forEach(([n, de, para, como, comVersao]) => {
    const vs = { v: 'Vidro escuro, papel de parede FIXADO pelo escritório', cor: 'vidro-azul', letra: null, fixo: true };
    if (!RAPIDO) casos.push({ nome: `${n} · ${vs.v}`, de, para, como, cor: vs.cor, letra: vs.letra, fixo: true });
    if (comVersao) casos.push({ nome: `${n} · ${vs.v} · COM VERSÃO NOVA no meio`, de, para, como, cor: vs.cor, letra: vs.letra, fixo: true, versaoNova: true });
  });
  // 08/12 (FOTO NATURAL): Vidro claro com FOTO e "Véu da foto" Forte; no rápido, as trocas com versão nova no meio
  trocas.filter(t => !RAPIDO || t[4]).forEach(([n, de, para, como, comVersao]) => {
    const vs = { v: 'Vidro CLARO com FOTO e véu Forte', cor: 'vidro-azul', letra: null };
    if (!RAPIDO) casos.push({ nome: `${n} · ${vs.v}`, de, para, como, cor: vs.cor, letra: vs.letra, claro: true, foto: true, veu: 'forte' });
    if (comVersao) casos.push({ nome: `${n} · ${vs.v} · COM VERSÃO NOVA no meio`, de, para, como, cor: vs.cor, letra: vs.letra, claro: true, foto: true, veu: 'forte', versaoNova: true });
  });
  // 01/01/2027 (VÉU SUAVE): Vidro ESCURO com FOTO no véu padrão (Suave) e Vidro CLARO com FOTO e véu Nenhum ('sem'); no rápido, as trocas com versão nova no meio
  trocas.filter(t => !RAPIDO || t[4]).forEach(([n, de, para, como, comVersao]) => {
    const vs = { v: 'Vidro ESCURO com FOTO e véu Suave (padrão)', cor: 'vidro-azul', letra: null };
    if (!RAPIDO) casos.push({ nome: `${n} · ${vs.v}`, de, para, como, cor: vs.cor, letra: vs.letra, foto: true });
    if (comVersao) casos.push({ nome: `${n} · ${vs.v} · COM VERSÃO NOVA no meio`, de, para, como, cor: vs.cor, letra: vs.letra, foto: true, versaoNova: true });
    if (!RAPIDO) casos.push({ nome: `${n} · Vidro CLARO com FOTO e véu Nenhum`, de, para, como, cor: vs.cor, letra: vs.letra, claro: true, foto: true, veu: 'sem' });
  });
  // 08/12 (PRETO E BRANCO): Vidro preto e branco, claro, com foto; no rápido, as trocas com versão nova no meio
  trocas.filter(t => !RAPIDO || t[4]).forEach(([n, de, para, como, comVersao]) => {
    const vs = { v: 'Preto e branco · vidro CLARO com FOTO', cor: 'vidro-pb', letra: null };
    if (!RAPIDO) casos.push({ nome: `${n} · ${vs.v}`, de, para, como, cor: vs.cor, letra: vs.letra, claro: true, foto: true, pb: true });
    if (comVersao) casos.push({ nome: `${n} · ${vs.v} · COM VERSÃO NOVA no meio`, de, para, como, cor: vs.cor, letra: vs.letra, claro: true, foto: true, pb: true, versaoNova: true });
  });
  // 31/12 (ESPORTES): Multiesporte · vidro ESCURO e Azul CLARO com o TOQUE ESPORTE; no rápido, as trocas com versão nova no meio
  trocas.filter(t => !RAPIDO || t[4]).forEach(([n, de, para, como, comVersao]) => {
    for (const vs of [{ v: 'Esportes · Multiesporte vidro ESCURO', cor: 'vidro-esp-multi', esp: true }, { v: 'Esportes · Verde-limão CLARO', cor: 'esp-limao', esp: true, claro: true }, { v: 'Azul CLARO com o TOQUE ESPORTE', cor: null, claro: true, toque: 'raia' }]) {
      if (!RAPIDO) casos.push({ nome: `${n} · ${vs.v}`, de, para, como, cor: vs.cor, letra: null, claro: !!vs.claro, esp: vs.esp, toque: vs.toque });
      if (comVersao) casos.push({ nome: `${n} · ${vs.v} · COM VERSÃO NOVA no meio`, de, para, como, cor: vs.cor, letra: null, claro: !!vs.claro, esp: vs.esp, toque: vs.toque, versaoNova: true });
    }
  });
  // 03/12 (REGRA SUPREMA): pessoa com parte nos honorários ("Meus honorários" no menu); no rápido, as trocas com versão nova
  trocas.filter(t => !RAPIDO || t[4]).forEach(([n, de, para, como, comVersao]) => {
    const vs = { v: 'Azul escuro, com "Meus honorários" no menu' };
    if (!RAPIDO) casos.push({ nome: `${n} · ${vs.v}`, de, para, como, cor: null, letra: null, parte: true });
    if (comVersao) casos.push({ nome: `${n} · ${vs.v} · COM VERSÃO NOVA no meio`, de, para, como, cor: null, letra: null, parte: true, versaoNova: true });
  });
  // 01/12: as mesmas trocas com o MENU LATERAL RECOLHIDO (no rápido: Azul escuro; no completo: também Vidro)
  (RAPIDO ? visuais : [visuais[0], visuais[2]]).forEach(vs => trocas.forEach(([n, de, para, como, comVersao]) => {
    casos.push({ nome: `${n} · ${vs.v} · MENU RECOLHIDO`, de, para, como, cor: vs.cor, letra: vs.letra, recolhido: true });
    if (comVersao) casos.push({ nome: `${n} · ${vs.v} · MENU RECOLHIDO · COM VERSÃO NOVA no meio`, de, para, como, cor: vs.cor, letra: vs.letra, recolhido: true, versaoNova: true });
  }));
  const filtro = (ARGS.find(a => a.startsWith('--caso=')) || '').slice(7).toLowerCase();
  let ruim = 0;
  for (const c of casos.filter(c => !filtro || c.nome.toLowerCase().includes(filtro))) {
    PARTE_CASO = !!c.parte;
    FUNDO_CASO = c.fixo ? { img: 'galeria/e1.jpg', cor: null, origem: 'escritorio' } : null;
    // 03/12: o perfil simulado traz a cor do caso (na vida real a conta tem a cor da pessoa; antes voltava ao Azul no meio da troca)
    PERFIL.preferencias = (c.cor || process.env.COR) ? { cor: c.cor || process.env.COR } : {};
    let r;
    const rodar = async () => { try { return await rodada(navegador, base, c); } catch (e) { return { nome: c.nome, falhas: ['o teste não rodou: ' + (e.message || e).split('\n')[0]], quadros: 0 }; } };
    r = await rodar();
    // 25/11: no navegador de teste (sem placa de vídeo), raramente (~1 em 10, só na atualização para a versão nova da
    // ficha, com a tela ocupada carregando) sai uma sequência de quadros lisos com o DOM certo por dentro. O defeito real
    // de piscar acontece SEMPRE; então uma falha só vale se repetir na 2ª tentativa.
    // 02/12: medido na troca "ficha -> ficha pela busca do topo" (letra Normal): ~1 em 6 na 1ª tentativa, com o
    // saga_guard de hoje, com o de antes e com o site inteiro de 01/12 (antes das mudanças do dia): o mesmo quadro liso
    // (variação 0 no menu E na barra ao mesmo tempo, ~1,8 s). Duas seguidas por acaso pararam o versionar do Codex.
    // Agora a falha precisa se repetir em 3 tentativas (o defeito real aparece nas 3); UMA=1 mostra a 1ª falha e não repete.
    for (let t = 2; r.falhas.length && t <= 3; t++) {
      if (process.env.UMA) { console.log('1ª FALHA: ' + r.nome); r.falhas.slice(0, 4).forEach(f => console.log('   * ' + f)); break; }
      const r2 = await rodar(); if (!r2.falhas.length) { r2.repetiu = t; r = r2; } else r = r2;
    }
    const ok = !r.falhas.length;
    if (!ok) ruim++;
    console.log((ok ? 'OK     ' : 'FALHOU ') + r.nome + `  (${r.quadros} quadros${r.repetiu ? ', passou na ' + r.repetiu + 'ª tentativa' : ''}${c.versaoNova ? ', atualizou sozinha: ' + (r.recarregou ? 'sim' : 'NÃO') : ''})`);
    r.falhas.slice(0, 8).forEach(f => console.log('         - ' + f));
    if (r.falhas.length > 8) console.log(`         ... e mais ${r.falhas.length - 8}`);
    if (c.versaoNova && !r.recarregou) { console.log('         - a tela NÃO se atualizou com a versão nova (o teste da versão não valeu)'); ruim++; }
  }
  // 08/12 (Dr. Victor): VOLTAR PELO MENU traz a tela como estava (filtros/busca); o menu da PRÓPRIA tela abre limpa;
  // e o link da ficha abre numa ABA NOVA sem mexer na tela de origem
  if (!filtro || 'voltar pelo menu com os filtros'.includes(filtro)) {
    const r = await testeVoltaPeloMenu(navegador, base, LISTA).catch(e => ['o teste não rodou: ' + String(e.message || e).split('\n')[0]]);
    if (r.length) ruim++;
    console.log((r.length ? 'FALHOU ' : 'OK     ') + 'voltar pelo menu com os filtros (planilha -> Minhas Tarefas -> planilha pelo menu; F5; menu da própria tela limpa; ficha em aba nova)');
    r.forEach(f => console.log('         - ' + f));
  }
  await navegador.close(); srv.close();
  console.log('');
  if (ruim) { console.log(`RESULTADO: FALHOU em ${ruim} de ${casos.length}. NÃO publique: o menu lateral ou a barra de cima piscaram/sumiram na troca de tela.`); process.exit(1); }
  console.log(`RESULTADO: OK (${casos.length} trocas de tela; menu lateral e barra de cima intactos em todos os quadros).`);
  try { fs.writeFileSync(path.join(__dirname, '.teste_troca_de_tela_ok'), JSON.stringify({ quando: new Date().toISOString(), guard: hash('saga_guard.js'), ui: hash('saga_ui.js'), tema: hash('saga_tema.css') })); } catch (e) {}
})();
async function testeVoltaPeloMenu(navegador, base, LISTA) {
  const ctx = await navegador.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await ctx.route(SUPA + '/**', rotearBanco);
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, body: '' }));
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)(?!fmoskdxgjulagedzjxxk)/, r => r.fulfill({ status: 204, body: '' }));
  await ctx.addInitScript(sessaoNoNavegador(), { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID, agora: Date.now() });
  const page = await ctx.newPage(), falhas = [];
  const pronta = async () => { await page.waitForFunction(() => { const h = document.documentElement.classList; return !h.contains('saga-entrando') && !h.contains('saga-carregando') && document.getElementById('sidebarSaga') && document.getElementById('inputBusca'); }, null, { timeout: 15000 }); await page.waitForTimeout(1500); };
  const busca = () => page.evaluate(() => document.getElementById('inputBusca').value);
  await page.goto(base + LISTA); await pronta();
  await page.fill('#inputBusca', 'Filtro de teste'); await page.keyboard.press('Enter'); await page.waitForTimeout(800);
  await page.click('#sidebarSaga [data-tela="tarefas"]'); await page.waitForURL(/minhas_tarefas/, { timeout: 15000 }); await page.waitForTimeout(1500);
  await page.click('#sidebarSaga [data-tela="processos_juridico"]'); await page.waitForURL(/lista_processos/, { timeout: 15000 }); await pronta();
  if (await busca() !== 'Filtro de teste') falhas.push('voltando pelo MENU a busca não voltou (veio "' + await busca() + '")');
  await page.reload(); await pronta();
  if (await busca() !== 'Filtro de teste') falhas.push('depois do F5 a busca não voltou (veio "' + await busca() + '")');
  const nova = ctx.waitForEvent('page', { timeout: 5000 }).catch(() => null), antes = page.url();
  await page.evaluate(() => { const a = document.createElement('a'); a.href = 'ficha_cliente_padrao_metalico_FINAL.html?pessoa_id=c1'; a.textContent = 'ficha'; document.body.appendChild(a); a.click(); });
  const aba = await nova; await page.waitForTimeout(500);
  if (!aba) falhas.push('o link da ficha NÃO abriu numa aba nova');
  if (page.url() !== antes) falhas.push('a tela de origem saiu do lugar ao abrir a ficha (' + page.url() + ')');
  if (aba) await aba.close();
  await page.click('#sidebarSaga [data-tela="processos_juridico"]'); await page.waitForTimeout(600); await pronta();
  if (await busca() !== '') falhas.push('clicar no menu da PRÓPRIA tela devia abrir limpa (veio "' + await busca() + '")');
  await ctx.close();
  return falhas;
}
function hash(f) { try { return require('crypto').createHash('sha1').update(fs.readFileSync(path.join(RAIZ, f))).digest('hex'); } catch (e) { return ''; } }
