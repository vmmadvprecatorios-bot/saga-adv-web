/* SAGA · Roscas no desenho novo (31/12/2026, Dr. Victor: "Aprovo as roscas"; prévia "Gráficos de rosca novos").
   Vale para TODAS as roscas do sistema, das quatro famílias que existem (sr- do SagaRoscas, si- das Intimações, tr- de
   Minhas Tarefas e pr- das planilhas do Jurídico e da Captação): título em cima, rosca maior com o total no meio e a
   legenda embaixo, na largura do cartão, com o nome inteiro (sem "…"), a quantidade, a PORCENTAGEM e uma barrinha do
   tamanho da parte. Passar o mouse numa linha da legenda acende a fatia dela. Clique, filtro, cores, metal escovado e o
   movimento de entrada da rosca continuam os de cada tela: este arquivo só muda o desenho e acrescenta % e barrinha.
   Carregado sozinho pelo saga_ui.js (como o saga_calendario.js); nenhuma tela precisa de <script> novo.
   Respeita "Efeitos de movimento" (as barrinhas aparecem já no tamanho). */
(function () {
  'use strict';
  if (window.SagaRoscasNovo) return;
  var F = ['sr', 'si', 'tr', 'pr'];
  function sel(suf) { return F.map(function (p) { return '.' + p + '-' + suf; }).join(','); }
  var G = ':is(' + sel('graf') + ')';
  var CSS = [
    G + '{display:flex;flex-direction:column;border-radius:20px!important;padding:16px 16px 12px!important}',
    G + '>h4{font-family:"Cormorant Garamond",serif!important;font-size:18px!important;font-weight:600!important;letter-spacing:0!important;text-transform:none!important;text-align:center;color:var(--text)!important;margin:0 0 8px!important;line-height:1.2}',
    ':is(' + sel('graf-corpo') + '){flex-direction:column!important;align-items:stretch!important;height:auto!important;gap:10px!important}',
    ':is(' + sel('rosca') + '){width:144px!important;height:144px!important;margin:0 auto!important;flex:0 0 auto!important}',
    ':is(' + sel('rosca') + ') svg{filter:drop-shadow(0 6px 10px rgba(0,0,0,.28))}',
    'body[data-theme="light"] :is(' + sel('rosca') + ') svg{filter:drop-shadow(0 5px 8px rgba(20,30,60,.18))}',
    ':is(' + sel('rosca') + ') .centro{font-size:30px!important;font-weight:800!important}',
    ':is(' + sel('rosca') + ') .centro small{font-size:10px!important;letter-spacing:.05em!important;max-width:70%!important}',
    ':is(' + sel('rosca') + ') .centro.sr-dinheiro .n{font-size:17px!important;max-width:104px!important}',
    ':is(' + sel('leg-lista') + '){width:100%;flex:1 1 auto;gap:2px!important;max-height:none!important}',
    // a linha da legenda: cor, nome (quebra a linha, nunca "…"), quantidade, porcentagem; a barrinha embaixo
    ':is(' + sel('leg') + ').rn-ok{display:grid!important;grid-template-columns:10px minmax(0,1fr) auto 40px!important;grid-template-rows:auto 4px!important;column-gap:8px;row-gap:3px;align-items:center;padding:6px 8px!important;border-radius:10px!important;font-size:12.5px!important}',
    ':is(' + sel('leg') + ').rn-ok>i{grid-row:1;grid-column:1;width:10px!important;height:10px!important;border-radius:3px!important}',
    ':is(' + sel('leg') + ').rn-ok>span:not(.rn-p):not(.rn-bar){grid-row:1;grid-column:2;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;overflow-wrap:anywhere;line-height:1.25}',
    ':is(' + sel('leg') + ').rn-ok>b{grid-row:1;grid-column:3;font-weight:700!important;color:var(--text)!important;font-size:12.5px!important;font-variant-numeric:lining-nums tabular-nums;white-space:nowrap}',
    ':is(' + sel('leg') + ').rn-ok>.rn-p{grid-row:1;grid-column:4;text-align:right;font-size:12px;color:color-mix(in srgb,var(--muted) 72%,var(--text));font-variant-numeric:lining-nums tabular-nums;white-space:nowrap}',
    ':is(' + sel('leg') + ').rn-ok>.rn-bar{grid-column:2/5;grid-row:2;width:auto!important;height:4px;border-radius:4px;background:color-mix(in srgb,var(--text) 8%,transparent);overflow:hidden;display:block}',
    '.rn-bar>em{display:block;height:100%;border-radius:4px;background:var(--rn-c,var(--gold));opacity:.85;width:0;transition:width .42s cubic-bezier(.22,.78,.25,1)}',
    'html.rn-sem-mov .rn-bar>em{transition:none}',
    // passar o mouse na legenda acende a fatia dela
    G + '.rn-foco :is(' + sel('fatia') + '):not(.rn-acesa){opacity:.32;transition:opacity .2s}',
    G + ' :is(' + sel('fatia') + ').rn-acesa{opacity:1}',
    '@media(max-width:760px),(pointer:coarse) and (max-height:500px){:is(' + sel('leg') + ').rn-ok{min-height:40px}}'
  ].join('\n');
  function estilo() { if (document.getElementById('rnEstilo')) return; var s = document.createElement('style'); s.id = 'rnEstilo'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s); }
  function semMov() { try { return localStorage.getItem('saga-movimento') === 'reduzido'; } catch (e) { return false; } }

  // número da legenda ("38", "1.234", "R$ 1,2 mil", "R$ 3.450,00", "2,5 mi") -> valor
  function numero(t) {
    t = String(t || '').replace(/\s+/g, ' ').trim(); if (!t) return null;
    var neg = /^-|−/.test(t), mult = 1;
    if (/\bmil\b/i.test(t)) mult = 1e3; else if (/\bmi\b|milh/i.test(t)) mult = 1e6; else if (/\bbi\b|bilh/i.test(t)) mult = 1e9;
    var m = t.replace(/[^\d.,]/g, ''); if (!m) return null;
    if (m.indexOf(',') >= 0) m = m.replace(/\./g, '').replace(',', '.'); else if (/\.\d{3}(\.|$)/.test(m)) m = m.replace(/\./g, '');
    var v = parseFloat(m); if (!isFinite(v)) return null;
    return (neg ? -1 : 1) * v * mult;
  }
  function familia(el) { var c = el.className && el.className.baseVal != null ? el.className.baseVal : String(el.className || ''); var m = c.match(/\b(sr|si|tr|pr)-leg\b/); return m ? m[1] : null; }

  function arrumarCartao(card, p) {
    var lista = card.querySelector('.' + p + '-leg-lista'); if (!lista) return;
    var linhas = [].slice.call(lista.children).filter(function (x) { return x.classList && x.classList.contains(p + '-leg') && x.querySelector('b'); });
    if (!linhas.length) return;
    var vals = linhas.map(function (l) { return numero(l.querySelector('b').textContent); });
    var soma = vals.reduce(function (s, v) { return s + (v != null && v > 0 ? v : 0); }, 0);
    var anima = !semMov();
    linhas.forEach(function (l, k) {
      var v = vals[k], pct = soma && v != null && v > 0 ? v / soma * 100 : 0;
      l.classList.add('rn-ok');
      var pe = l.querySelector(':scope>.rn-p'), br = l.querySelector(':scope>.rn-bar');
      var nova = !br;
      if (!pe) { pe = document.createElement('span'); pe.className = 'rn-p'; l.appendChild(pe); }
      if (!br) { br = document.createElement('span'); br.className = 'rn-bar'; br.setAttribute('aria-hidden', 'true'); br.appendChild(document.createElement('em')); l.appendChild(br); }
      var txt = v == null || v < 0 || !soma ? '' : (pct > 0 && pct < 1 ? '<1%' : Math.round(pct) + '%');
      if (pe.textContent !== txt) pe.textContent = txt;
      var cor = l.querySelector(':scope>i'), c = cor ? (cor.style.getPropertyValue('--c') || getComputedStyle(cor).backgroundColor) : '';
      var em = br.firstChild; if (c) em.style.setProperty('--rn-c', c.trim());
      var w = pct.toFixed(1) + '%';
      if (nova && anima) { em.style.width = '0'; requestAnimationFrame(function () { requestAnimationFrame(function () { em.style.width = w; }); }); }
      else if (em.style.width !== w) em.style.width = w;
      l.dataset.rnI = String(k);
    });
  }

  var fila = new Set(), agendado = false;
  function pedir(card) { if (!card) return; fila.add(card); if (agendado) return; agendado = true; requestAnimationFrame(rodar); }
  function rodar() {
    agendado = false; var lista = Array.from(fila); fila.clear();
    document.documentElement.classList.toggle('rn-sem-mov', semMov());
    observador.disconnect();
    lista.forEach(function (card) { var m = (card.className || '').match(/\b(sr|si|tr|pr)-graf\b/); if (m && card.isConnected) { try { arrumarCartao(card, m[1]); } catch (e) { console.warn('[SAGA] roscas:', e); } } });
    ligarObservador();
  }
  function cartaoDe(n) { return n && n.closest ? n.closest(sel('graf')) : null; }
  function varrer(raiz) { if (!raiz || !raiz.querySelectorAll) return; if (raiz.matches && raiz.matches(sel('graf'))) pedir(raiz); raiz.querySelectorAll(sel('graf')).forEach(pedir); }
  var observador = new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      var alvo = m.target.nodeType === 1 ? m.target : m.target.parentNode;
      if (alvo && alvo.closest && alvo.closest('.centro')) return; // o número do meio contando não muda a legenda
      var c = cartaoDe(alvo); if (c) { pedir(c); return; }
      m.addedNodes && m.addedNodes.forEach(function (n) { if (n.nodeType === 1) varrer(n); });
    });
  });
  function ligarObservador() { if (document.body) observador.observe(document.body, { childList: true, subtree: true, characterData: true }); }

  // passar o mouse (ou o foco do teclado) numa linha da legenda acende a fatia correspondente
  function fatiasDo(card, p) {
    return [].slice.call(card.querySelectorAll('.' + p + '-fatia')).filter(function (c) { return c.style.display !== 'none' && (c.getAttribute('stroke-dasharray') || '').split(/[ ,]+/)[0] !== '0'; });
  }
  function acender(ev, on) {
    var l = ev.target.closest && ev.target.closest('.rn-ok'); if (!l) return;
    var p = familia(l), card = cartaoDe(l); if (!p || !card) return;
    card.querySelectorAll('.rn-acesa').forEach(function (x) { x.classList.remove('rn-acesa'); });
    if (!on) { card.classList.remove('rn-foco'); return; }
    var alvo = null, v = l.getAttribute('data-v');
    if (v != null) alvo = card.querySelector('.' + p + '-fatia[data-v="' + (window.CSS && CSS.escape ? CSS.escape(v) : v) + '"]');
    if (!alvo) {
      var linhas = [].slice.call(card.querySelectorAll('.rn-ok')).filter(function (x) { return (numero(x.querySelector('b') && x.querySelector('b').textContent) || 0) > 0; });
      var fs = fatiasDo(card, p), k = linhas.indexOf(l);
      if (fs.length === linhas.length && k >= 0) alvo = fs[k];
    }
    if (alvo) { alvo.classList.add('rn-acesa'); card.classList.add('rn-foco'); }
  }
  document.addEventListener('mouseover', function (e) { acender(e, true); });
  document.addEventListener('mouseout', function (e) { var l = e.target.closest && e.target.closest('.rn-ok'); if (l && e.relatedTarget && l.contains(e.relatedTarget)) return; acender(e, false); });
  document.addEventListener('focusin', function (e) { acender(e, true); });
  document.addEventListener('focusout', function (e) { acender(e, false); });

  function iniciar() { estilo(); varrer(document.body); ligarObservador(); }
  if (document.body) iniciar(); else document.addEventListener('DOMContentLoaded', iniciar);
  window.SagaRoscasNovo = { varrer: varrer, numero: numero };
})();
