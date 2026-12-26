#!/usr/bin/env node
/* AUDITORIA DE CONTRASTE (25/12/2026, auditoria de LGPD e acessibilidade, etapa 9): abre as telas com o banco
   SIMULADO (o mesmo do prints_aparencia.js, dados inventados) e mede, NO DESENHO DE VERDADE, o contraste de cada
   texto à vista contra o que está atrás dele:
     1) lê cada texto (cor, tamanho, peso, transparência herdada, retângulo das letras);
     2) tira um print da tela com TODAS as letras invisíveis (sobra só o fundo: painel, foto, placa);
     3) para cada texto, compara a cor da letra com os pontos do fundo atrás dela e guarda o pior (10% piores).
   Mínimo (WCAG AA): 4,5 para texto comum, 3 para texto grande (24 px, ou 18,7 px em negrito).
   Não conta o halo/contorno das letras (no Vidro ele ajuda): o número é o pior caso.
   Botão desligado, a "própria tela" apagada e texto escondido de propósito não entram (a regra não exige).
     node ferramentas/auditar_contraste.js [--so=tela.html,...] [--visual=azul-claro,...] [--cores] [--json=saida.json] [--max=40]
   --cores: mede o Painel geral em TODAS as cores (claro e escuro; vidro também com foto).
   Nada sai para a internet. */
'use strict';
const fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const P = require('./prints_aparencia.js');
const arg = n => ((process.argv.find(a => a.startsWith('--' + n + '=')) || '').split('=').slice(1).join('=') || '');
const SO = arg('so').split(',').filter(Boolean), VIS = arg('visual').split(',').filter(Boolean), JSON_SAIDA = arg('json'), MAX = +(arg('max') || 40);
const CORES = process.argv.includes('--cores');
const TELAS = ['dashboard_padrao_metalico.html', 'minhas_tarefas.html', 'monitoramento_multi_oab.html', 'calendario_padrao_metalico.html',
  'lista_processos_padrao_metalico.html?fase=juridico', 'lista_processos_padrao_metalico.html?fase=captacao', 'ficha_cliente_padrao_metalico_FINAL.html',
  'financeiro.html', 'teses.html', 'clientes_perfil.html', 'relatorios_clientes.html', 'parceiros.html', 'pedidos_busca.html', 'cartas.html',
  'disparos_email.html', 'marketing_campanhas_padrao_metalico.html', 'gestao_colaboradores_padrao_metalico.html', 'biblioteca_padrao_metalico_FINAL.html',
  'editor_pdf.html', 'chat_interno_padrao_metalico.html', 'premios.html', 'treinamentos.html', 'manual.html', 'sugestoes.html', 'atualizacoes.html',
  'registro_atividades.html', 'painel_admin_permissoes.html', 'configuracoes_padrao_metalico.html', 'ponto_eletronico_padrao_metalico.html',
  'agentes_aprovar.html', 'autos_baixar.html', 'pedidos_claude.html', 'notas.html', 'precatorios.html', 'desenvolvimento.html', 'pedidos_titular.html',
  'whatsapp_equipe.html', 'saga_ia.html', 'fluxogramas.html', 'calculadora_simples.html', 'login_padrao_metalico.html', 'politica_privacidade.html'];

// 1) no navegador: os textos à vista
function lerTextos() {
  const out = [], H = innerHeight, W = innerWidth;
  const cor = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1]; };
  const nome = e => { let s = e.tagName.toLowerCase(); if (e.id) s += '#' + e.id; const c = [...e.classList].filter(x => !/^saga-/.test(x)).slice(0, 2); if (c.length) s += '.' + c.join('.'); return s; };
  const caminho = e => { const l = []; let x = e; for (let i = 0; x && x !== document.body && i < 3; i++, x = x.parentElement) l.unshift(nome(x)); return l.join(' > '); };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: t => t.nodeValue.trim().length > 1 ? 1 : 2 });
  const vistos = new Set(); let t;
  while ((t = w.nextNode())) {
    const e = t.parentElement; if (!e || vistos.has(e)) continue;
    if (/^(SCRIPT|STYLE|NOSCRIPT|OPTION|TEXTAREA|TITLE)$/.test(e.tagName)) continue;
    if (e.closest('[disabled],[aria-disabled="true"],.na-propria-tela,[aria-hidden="true"],.sr-only,.visually-hidden')) continue;
    const s = getComputedStyle(e); if (s.visibility !== 'visible' || s.display === 'none') continue;
    const c = cor(s.webkitTextFillColor && s.webkitTextFillColor !== s.color && !/rgba?\(0, 0, 0, 0\)/.test(s.webkitTextFillColor) ? s.webkitTextFillColor : s.color); if (!c || c[3] === 0) continue;
    if (/text/.test(s.backgroundClip || s.webkitBackgroundClip || '')) continue; // título metalizado: letra é a imagem
    if (e.closest('details:not([open]) > :not(summary)')) continue; // dentro de "abrir mais" fechado
    if (e.checkVisibility && !e.checkVisibility({ contentVisibilityAuto: true, checkVisibilityCSS: true })) continue;
    let op = 1, brilho = 1, mascara = false; for (let x = e; x; x = x.parentElement) { const sx = getComputedStyle(x); op *= +sx.opacity; const m = (sx.filter || '').match(/brightness\(([\d.]+)\)/); if (m) brilho *= +m[1]; if ((sx.maskImage || sx.webkitMaskImage || 'none') !== 'none') mascara = true; }
    if (op < 0.05 || mascara) continue; // máscara = borda que some de propósito (abas que correm para o lado)
    if (brilho !== 1) { c[0] = Math.min(255, c[0] * brilho); c[1] = Math.min(255, c[1] * brilho); c[2] = Math.min(255, c[2] * brilho); }
    let cx1 = 0, cy1 = 0, cx2 = W, cy2 = H; // corte das caixas que rolam ou escondem o que passa da borda
    for (let x = e.parentElement; x && x !== document.documentElement; x = x.parentElement) { const sx = getComputedStyle(x); if (sx.overflowX !== 'visible' || sx.overflowY !== 'visible') { const b = x.getBoundingClientRect(); cx1 = Math.max(cx1, b.left); cy1 = Math.max(cy1, b.top); cx2 = Math.min(cx2, b.right); cy2 = Math.min(cy2, b.bottom); } }
    const r = document.createRange(); r.selectNodeContents(t); const rs = [...r.getClientRects()].map(b => new DOMRect(Math.max(b.left, cx1), Math.max(b.top, cy1), Math.min(b.right, cx2) - Math.max(b.left, cx1), Math.min(b.bottom, cy2) - Math.max(b.top, cy1))).filter(b => b.width > 2 && b.height > 4 && b.bottom > 0 && b.top < H && b.right > 0 && b.left < W);
    if (!rs.length) continue;
    // de fato à vista (não coberto por outra camada)
    const b0 = rs[0], px = Math.min(W - 1, Math.max(0, b0.left + Math.min(b0.width / 2, 6))), py = Math.min(H - 1, Math.max(0, b0.top + b0.height / 2));
    const topo = document.elementFromPoint(px, py); if (!topo || !(topo === e || e.contains(topo) || topo.contains(e))) continue;
    vistos.add(e);
    const tam = parseFloat(s.fontSize), peso = +s.fontWeight || 400, grande = tam >= 24 || (tam >= 18.66 && peso >= 700);
    out.push({ el: caminho(e), txt: t.nodeValue.trim().replace(/\s+/g, ' ').slice(0, 40), c, op, tam, peso, grande, halo: s.textShadow !== 'none' || parseFloat(s.webkitTextStrokeWidth) > 0,
      r: rs.slice(0, 3).map(b => [Math.max(0, b.left), Math.max(0, b.top), Math.min(W, b.right), Math.min(H, b.bottom)]) });
  }
  return out;
}
// 2) no navegador: compara com o print sem letras
async function comparar([png, itens]) {
  const img = new Image(); img.src = 'data:image/png;base64,' + png; await img.decode();
  const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const g = cv.getContext('2d'); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, cv.width, cv.height).data, k = cv.width / innerWidth;
  const lum = (r, gg, b) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b); };
  return itens.map(it => {
    const a = it.c[3] * it.op, cs = [];
    it.r.forEach(([x1, y1, x2, y2]) => {
      const passo = Math.max(1, Math.floor((x2 - x1) * (y2 - y1) / 400));
      for (let y = Math.floor(y1 * k); y < Math.floor(y2 * k); y += Math.max(1, Math.round(Math.sqrt(passo)))) for (let x = Math.floor(x1 * k); x < Math.floor(x2 * k); x += Math.max(1, Math.round(Math.sqrt(passo)))) {
        const i = (y * cv.width + x) * 4, br = d[i], bg = d[i + 1], bb = d[i + 2];
        const tr = it.c[0] * a + br * (1 - a), tg = it.c[1] * a + bg * (1 - a), tb = it.c[2] * a + bb * (1 - a);
        const l1 = lum(tr, tg, tb), l2 = lum(br, bg, bb); cs.push((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05));
      }
    });
    cs.sort((x, y) => x - y); const pior = cs.length ? cs[Math.floor(cs.length * 0.1)] : 21;
    return { el: it.el, txt: it.txt, tam: it.tam, peso: it.peso, grande: it.grande, halo: it.halo, contraste: Math.round(pior * 100) / 100, minimo: it.grande ? 3 : 4.5 };
  });
}
const SEM_LETRA = '*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;-webkit-text-stroke:0 transparent!important;caret-color:transparent!important;transition:none!important;animation:none!important}input::placeholder,textarea::placeholder{color:transparent!important}';

async function medirTela(ctx, base, tela) {
  const p = await ctx.newPage(); const erros = []; p.on('pageerror', e => erros.push(e.message));
  try {
    await p.goto(base + tela, { waitUntil: 'load', timeout: 30000 }); await p.waitForTimeout(2600);
    await p.addStyleTag({ content: '*{transition:none!important;animation:none!important}' }); await p.waitForTimeout(100);
    const itens = await p.evaluate(lerTextos);
    const st = await p.addStyleTag({ content: SEM_LETRA }); await p.waitForTimeout(80);
    const png = (await p.screenshot()).toString('base64');
    await st.evaluate(e => e.remove());
    const r = await p.evaluate(comparar, [png, itens]);
    return { r, erros };
  } catch (e) { return { r: [], erros: [e.message] }; } finally { await p.close(); }
}

async function contexto(nav, srv, v) {
  P.PERFIL.preferencias = v.cor ? { cor: v.cor } : {}; P.PERFIL.tema = v.claro ? 'light' : 'dark';
  const ctx = await nav.newContext(v.celular ? Object.assign({}, devices['iPhone 13'], { deviceScaleFactor: 1 }) : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await ctx.route(/^https:\/\/(?!fmoskdxgjulagedzjxxk)/, r => r.abort());
  await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', P.banco);
  await ctx.addInitScript(P.preparo(), { sessao: P.SESSAO, uid: P.UID, cor: v.cor, claro: !!v.claro, foto: v.foto ? P.FOTO : null, letra: v.letra || null, agora: Date.now() });
  return ctx;
}

(async () => {
  const srv = await P.servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/', nav = await chromium.launch();
  const todos = []; let falhas = 0, medidos = 0;
  const guardar = (visual, tela, res) => {
    const ruins = res.r.filter(x => x.contraste < x.minimo); medidos += res.r.length; falhas += ruins.length;
    todos.push({ visual, tela, medidos: res.r.length, ruins, erros: res.erros });
    console.log((ruins.length ? 'ABAIXO ' : 'ok     ') + visual.padEnd(18) + tela.padEnd(52) + res.r.length + ' textos' + (ruins.length ? ', ' + ruins.length + ' abaixo do mínimo' : '') + (res.erros.length ? '  [erro da tela: ' + res.erros[0].slice(0, 80) + ']' : ''));
    ruins.sort((a, b) => a.contraste - b.contraste).slice(0, 6).forEach(x => console.log('         ' + x.contraste.toFixed(2) + ' (mín ' + x.minimo + ')  ' + x.tam + 'px/' + x.peso + (x.halo ? ' halo' : '') + '  "' + x.txt + '"  ' + x.el));
  };
  if (CORES) {
    const ctx0 = await contexto(nav, srv, { cor: null }); const p0 = await ctx0.newPage(); await p0.goto(base + 'dashboard_padrao_metalico.html'); await p0.waitForTimeout(1500);
    const cores = await p0.evaluate(() => (window.SAGA_CORES || []).filter(c => !c.oculto && c.id !== 'vidro-livre').map(c => c.id)); await ctx0.close();
    const combos = []; cores.forEach(c => { combos.push({ cor: c, claro: true }, { cor: c }); if (/^vidro/.test(c)) combos.push({ cor: c, claro: true, foto: true }, { cor: c, foto: true }); });
    for (let i = 0; i < combos.length; i += 4) await Promise.all(combos.slice(i, i + 4).map(async v => { const ctx = await contexto(nav, srv, v); guardar(v.cor + (v.claro ? ' claro' : ' escuro') + (v.foto ? ' foto' : ''), 'dashboard_padrao_metalico.html', await medirTela(ctx, base, 'dashboard_padrao_metalico.html')); await ctx.close(); }));
  } else {
    const visuais = P.VISUAIS.filter(v => !VIS.length || VIS.includes(v.id)), telas = SO.length ? SO : TELAS;
    for (const v of visuais) { const ctx = await contexto(nav, srv, v); for (let i = 0; i < telas.length; i += 4) await Promise.all(telas.slice(i, i + 4).map(async t => guardar(v.id, t, await medirTela(ctx, base, t)))); await ctx.close(); }
  }
  await nav.close(); srv.close();
  // resumo: o que mais aparece abaixo do mínimo (mesmo seletor em várias telas)
  const porEl = {}; todos.forEach(t => t.ruins.forEach(x => { const k = x.el.split(' > ').pop(); (porEl[k] = porEl[k] || { n: 0, pior: 21, ex: x, telas: new Set() }).n++; porEl[k].pior = Math.min(porEl[k].pior, x.contraste); porEl[k].telas.add(t.visual + ' ' + t.tela.split('?')[0]); }));
  console.log('\nMAIS FREQUENTES:'); Object.entries(porEl).sort((a, b) => b[1].n - a[1].n).slice(0, MAX).forEach(([k, o]) => console.log(String(o.n).padStart(4) + '  pior ' + o.pior.toFixed(2) + '  ' + k + '  "' + o.ex.txt + '"  (' + [...o.telas].slice(0, 3).join('; ') + (o.telas.size > 3 ? '; +' + (o.telas.size - 3) : '') + ')'));
  if (JSON_SAIDA) fs.writeFileSync(JSON_SAIDA, JSON.stringify(todos.map(t => Object.assign({}, t)), null, 1));
  console.log('\n' + (falhas ? 'ABAIXO DO MÍNIMO: ' + falhas + ' de ' + medidos + ' textos' : 'TUDO CERTO: ' + medidos + ' textos'));
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
