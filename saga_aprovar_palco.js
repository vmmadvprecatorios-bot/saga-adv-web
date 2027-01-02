/* SAGA · Para aprovar no jeito novo (02/01/2027, Dr. Victor: "pode ser", depois de "Posso começar pelo Para aprovar?").
   No alto, o PALCO: à esquerda o que está ESPERANDO O SENHOR (os casos, o mais urgente e de prazo mais curto primeiro),
   no meio o anel de onde estão os casos (esperando você, com a Renata, para protocolar, sem processo) com os números
   clicáveis, à direita o que está COM A RENATA e PARA PROTOCOLAR. Os três com a altura do cartão do meio; o que passar
   rola por dentro. Clicar num caso leva ao cartão dele na lista, já aberto.
   Os casos, os botões, as formas de ver (Por caso, Lista, Quadro), os gráficos e o "Mais" continuam como estavam:
   este arquivo só ACRESCENTA e lê o que o saga_para_aprovar_casos.js já carregou (SagaCasos.estado); nenhum pedido a mais.
   No jeito antigo (abas) o palco não aparece.
   Quem vê: o administrador geral; a equipe quando ele libera (tela_nova_regra / tela_nova_salvar, chave 'aprovar').
   A marca de administrador vale só para o MESMO login (saga-aprovar-nova-adm = id do login). */
(function () {
  'use strict';
  if (window.SagaAprovarNovo) return;
  var CHAVE = 'saga-aprovar-nova', TELA = 'aprovar';
  var regraTodos = false, souAdmin = false, montado = false, pedido = 0;
  function meuUid() { try { var t = JSON.parse(localStorage.getItem('sb-fmoskdxgjulagedzjxxk-auth-token') || '{}'); return (t.user && t.user.id) || ''; } catch (e) { return ''; } }
  try { regraTodos = JSON.parse(localStorage.getItem(CHAVE) || '{}').todos === true; } catch (e) {}
  try { var mA = localStorage.getItem(CHAVE + '-adm'); souAdmin = !!mA && mA === meuUid(); } catch (e) {}
  function ativo() { return souAdmin || regraTodos; }
  function esc(t) { return window.sagaEsc ? window.sagaEsc(t) : String(t == null ? '' : t).replace(/[&<>"'`]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function $(id) { return document.getElementById(id); }
  function n(v) { return Number(v || 0).toLocaleString('pt-BR'); }
  function hojeISO() { var d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  function diasAte(p) { if (!p) return null; return Math.round((new Date(String(p).slice(0, 10) + 'T12:00:00') - new Date(hojeISO() + 'T12:00:00')) / 86400000); }
  function dBR(d) { var s = String(d || '').slice(0, 10).split('-'); return s.length === 3 ? s[2] + '/' + s[1] : ''; }
  var DSL = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  var COR = { espera: '#e5a23a', agentes: '#4b8af5', protocolar: '#3fb27f', sem: '#8a8fa3' };
  var ROLA = 'flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior-y:contain;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--gold) 45%,transparent) transparent';

  var CSS = [
    'html.apn-novo .apn-palco{display:grid;gap:16px;margin:4px 0 16px;grid-template:"esq frente dir" auto/minmax(0,1fr) minmax(300px,1.05fr) minmax(0,1fr);align-items:stretch}',
    '.apn-palco[hidden]{display:none!important}',
    '.apn-frente{grid-area:frente;position:relative;display:flex;flex-direction:column;align-items:center;padding:18px 22px 20px;border-radius:28px;text-align:center;',
    '  background:linear-gradient(160deg,color-mix(in srgb,var(--gold) 16%,var(--panel)),var(--panel));border:1px solid color-mix(in srgb,var(--gold) 45%,transparent);',
    '  box-shadow:0 0 0 1px color-mix(in srgb,var(--gold) 12%,transparent),0 18px 40px -18px color-mix(in srgb,var(--gold) 45%,transparent)}',
    // cartões do lado com a altura do cartão do meio; o que passar rola por dentro
    '.apn-lado{display:flex;flex-direction:column;align-items:stretch;padding:16px 16px 12px;border-radius:20px;background:var(--panel);border:1px solid var(--border);min-width:0;height:0;min-height:100%;overflow:hidden}',
    '.apn-esq{grid-area:esq}.apn-dir{grid-area:dir}',
    '.apn-rola{' + ROLA + ';margin:0 -8px;padding:0 8px}',
    '.apn-rola::-webkit-scrollbar{width:6px}.apn-rola::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--gold) 45%,transparent);border-radius:6px}',
    '.apn-rola:has(>.apn-vazio:only-child){display:flex;flex-direction:column;justify-content:center}',
    '.apn-rot{font-size:11.5px;color:color-mix(in srgb,var(--muted) 72%,var(--text));font-weight:500;text-transform:uppercase;letter-spacing:.06em;text-align:center}',
    '.apn-tit{font-family:"Cormorant Garamond",serif;font-weight:600;font-size:22px;line-height:1.15;margin:2px 0 8px;color:var(--text);text-align:center}',
    '.apn-frente .apn-tit{font-size:24px;margin-bottom:4px}',
    '.apn-topo{display:flex;justify-content:space-between;width:100%;font-size:12.5px;font-weight:500;color:color-mix(in srgb,var(--muted) 62%,var(--text))}',
    '.apn-anel{position:relative;width:184px;margin:6px 0 4px}.apn-anel svg{display:block;width:100%;overflow:visible}.apn-anel circle{fill:none}',
    '.apn-anel .tr{stroke:color-mix(in srgb,var(--text) 13%,transparent);stroke-width:5}',
    '.apn-anel .seg{stroke-width:7;stroke-linecap:butt;transition:stroke-dasharray .8s cubic-bezier(.22,.78,.25,1),stroke-dashoffset .8s cubic-bezier(.22,.78,.25,1)}',
    'html.sem-movimento .apn-anel .seg{transition:none}',
    '.apn-anel .meio{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;line-height:1.05}',
    '.apn-num{font-size:38px;font-weight:800;letter-spacing:-.03em;font-variant-numeric:lining-nums tabular-nums;color:var(--text)}',
    '.apn-anel .apn-rot{font-size:11px;max-width:120px}',
    '.apn-nums{display:flex;flex-wrap:wrap;gap:6px 8px;justify-content:center;margin:4px 0 4px}',
    '.apn-n:not(#_d){font:inherit;font-size:12.5px;color:var(--text);border:1px solid transparent;border-radius:999px;padding:4px 10px;min-height:30px;display:inline-flex;align-items:center;gap:6px;background:none;cursor:pointer}',
    '.apn-n i{width:9px;height:9px;border-radius:50%;flex-shrink:0;box-shadow:0 0 6px currentColor}',
    '.apn-n b{font-variant-numeric:lining-nums tabular-nums}.apn-n:not(#_d):hover{border-color:var(--border)}',
    '.apn-n.active:not(#_d){border-color:color-mix(in srgb,var(--gold) 65%,transparent);background:color-mix(in srgb,var(--gold) 10%,transparent)}',
    '.apn-aviso{font-size:12.5px;margin:2px 0 0;color:var(--text)}.apn-aviso b{color:var(--danger,#e5484d)}',
    '.apn-btn:not(#_d){font:inherit;font-size:15px;font-weight:600;min-height:46px;padding:0 28px;border-radius:999px;margin-top:12px;display:inline-flex;align-items:center;cursor:pointer;',
    '  border:1px solid color-mix(in srgb,var(--gold) 78%,transparent);background:color-mix(in srgb,var(--gold) 26%,transparent);color:var(--text);box-shadow:0 0 16px color-mix(in srgb,var(--gold) 30%,transparent)}',
    '.apn-outra{margin-top:8px;font-size:12.5px;color:color-mix(in srgb,var(--muted) 72%,var(--text))}.apn-outra a,.apn-outra button:not(#_d){font:inherit;color:inherit;padding:4px 6px;text-decoration:underline;text-underline-offset:3px;background:none;border:0;cursor:pointer;min-height:0}',
    '.apn-caso:not(#_d){font:inherit;display:block;width:100%;text-align:left;padding:9px 6px;border:0;border-bottom:1px solid var(--border);background:none;color:var(--text);border-radius:8px;cursor:pointer;min-height:0;height:auto}',
    '.apn-caso:last-child:not(#_d){border-bottom:0}.apn-caso:not(#_d):hover{background:color-mix(in srgb,var(--gold) 7%,transparent)}',
    '.apn-c1{display:flex;align-items:baseline;gap:8px;font-size:13px;font-weight:600;line-height:1.3}.apn-c1>span:first-child{flex:1;min-width:0}',
    '.apn-c1 small{font-weight:400;font-size:11.5px;color:color-mix(in srgb,var(--muted) 72%,var(--text));margin-left:4px}',
    '.apn-c2{font-size:12.5px;line-height:1.4;margin-top:2px;color:color-mix(in srgb,var(--text) 86%,var(--muted))}',
    '.apn-pz{flex:none;font-size:11px;font-weight:500;padding:1px 8px;border-radius:999px;border:1px solid var(--border);white-space:nowrap}',
    '.apn-pz.vermelho{color:var(--danger,#e5484d);border-color:color-mix(in srgb,var(--danger,#e5484d) 50%,transparent)}',
    '.apn-pz.amarelo{color:color-mix(in srgb,var(--warning,#c9a227) 62%,var(--text));border-color:color-mix(in srgb,var(--warning,#c9a227) 50%,transparent)}',
    '.apn-grupo{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:color-mix(in srgb,var(--muted) 72%,var(--text));margin:10px 6px 2px;font-weight:500}',
    '.apn-grupo:first-child{margin-top:0}',
    '.apn-mais{font-size:12px;color:color-mix(in srgb,var(--muted) 72%,var(--text));text-align:center;padding:8px 4px}',
    '.apn-vazio{color:color-mix(in srgb,var(--muted) 72%,var(--text));font-size:13px;text-align:center;padding:14px 4px}',
    '.apn-erro{color:var(--danger,#e5484d);font-size:12.5px;text-align:center;padding:10px 4px}',
    '.apn-adm{font-size:12px;color:color-mix(in srgb,var(--muted) 72%,var(--text));text-align:center;margin:0 0 6px}.apn-adm button:not(#_d){font:inherit;font-size:12px;background:none;border:0;color:var(--text);text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:4px}',
    '@media(max-width:1100px){html.apn-novo .apn-palco{grid-template:"frente frente" auto "esq dir" auto/minmax(0,1fr) minmax(0,1fr)}.apn-lado{height:380px;min-height:0}}',
    '@media(max-width:760px),(pointer:coarse) and (max-height:500px){html.apn-novo .apn-palco{grid-template:"frente" auto "esq" auto "dir" auto/minmax(0,1fr)}.apn-lado{height:auto;max-height:360px;min-height:0}',
    '  .apn-n:not(#_d),.apn-caso:not(#_d),.apn-outra a,.apn-outra button:not(#_d){min-height:40px}}'
  ].join('\n');
  function estilo() { if ($('apnEstilo')) return; var s = document.createElement('style'); s.id = 'apnEstilo'; s.textContent = CSS; document.head.appendChild(s); }

  function montar() {
    if (montado) return true;
    var area = $('area'); if (!area || !area.parentNode) return false;
    montado = true; estilo(); document.documentElement.classList.add('apn-novo');
    var adm = document.createElement('div'); adm.className = 'apn-adm'; adm.id = 'apnAdm';
    var p = document.createElement('div'); p.className = 'apn-palco'; p.id = 'apnPalco'; p.setAttribute('data-saga-sem-cascata', '');
    p.innerHTML = '<div class="apn-lado apn-esq" id="apnEsq"><div class="apn-rot">Para o senhor decidir</div><h2 class="apn-tit">Esperando você</h2><div class="apn-rola" id="apnEsqL"></div></div>' +
      '<section class="apn-frente" aria-label="Onde estão os casos"><div class="apn-topo"><span id="apnData"></span><span>Casos com processo</span></div><h2 class="apn-tit">Para aprovar</h2>' +
      '<div class="apn-anel"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="tr" cx="60" cy="60" r="52"/><g transform="rotate(-90 60 60)" id="apnSegs"></g></svg>' +
      '<div class="meio"><span class="apn-num" id="apnNum">…</span><span class="apn-rot" id="apnNumRot">esperando você</span></div></div>' +
      '<div class="apn-nums" id="apnNums"></div><div class="apn-aviso" id="apnAviso"></div>' +
      '<button type="button" class="apn-btn" data-apn-pedir>Pedir às agentes</button>' +
      '<div class="apn-outra"><a href="autos_baixar.html">Autos para baixar</a>·<a href="minhas_tarefas.html?visao=Minhas">Minhas Tarefas</a>·<a href="monitoramento_multi_oab.html">Intimações</a></div></section>' +
      '<div class="apn-lado apn-dir" id="apnDir"><div class="apn-rot">Já em andamento</div><h2 class="apn-tit">Com a Renata e para protocolar</h2><div class="apn-rola" id="apnDirL"></div></div>';
    area.parentNode.insertBefore(adm, area); adm.after(p);
    // os gráficos do Para aprovar nascem logo antes da lista: o palco fica antes deles
    var g = $('cxGraf'); if (g && g.parentNode === p.parentNode) p.after(g);
    p.addEventListener('click', clique);
    adm.addEventListener('click', function (ev) { if (ev.target.closest('#apnLiberar')) trocarRegra(); });
    linhaAdm();
    return true;
  }
  function linhaAdm() {
    var a = $('apnAdm'); if (!a) return;
    a.innerHTML = souAdmin ? (regraTodos ? 'Para aprovar no jeito novo liberado para a equipe' : 'Para aprovar no jeito novo: por enquanto só você vê') + ' · <button type="button" id="apnLiberar">' + (regraTodos ? 'Voltar a só eu ver' : 'Liberar para a equipe') + '</button>' : '';
    a.hidden = !souAdmin || !casoLigado();
  }
  async function trocarRegra() {
    var novo = !regraTodos;
    if (window.sagaConfirmar && !(await window.sagaConfirmar(novo ? 'Liberar o Para aprovar no jeito novo para a equipe?' : 'Voltar o Para aprovar no jeito novo só para você?',
      novo ? 'Quem aprova as agentes passa a ver o quadro do alto com o que espera, onde estão os casos e o que está com a Renata. Os casos e os botões continuam iguais. Dá para voltar quando quiser.' : 'A equipe volta a ver o Para aprovar de antes.', novo ? 'Liberar' : 'Voltar', false))) return;
    var r = await window._sb.rpc('tela_nova_salvar', { p_tela: TELA, p_todos: novo });
    if (r.error) { var m = 'Não foi possível mudar: ' + (window.sagaErroBanco ? window.sagaErroBanco(r.error) : r.error.message); if (window.toast) window.toast(esc(m), 'error'); else if (window.sagaAviso) window.sagaAviso(m, 'error'); return; }
    regraTodos = !!(r.data && r.data[TELA]);
    try { localStorage.setItem(CHAVE, JSON.stringify({ todos: regraTodos })); } catch (e) {}
    linhaAdm();
  }

  function casoLigado() { return !!(window.SagaCasos && window.SagaCasos.estado && window.SagaCasos.estado.on); }
  function casos() { var C = window.SagaCasos.estado; return Object.keys(C.casos || {}).map(function (k) { return C.casos[k]; }); }
  function ordenar(l) {
    return l.sort(function (a, x) {
      if (!!a.urgente !== !!x.urgente) return a.urgente ? -1 : 1;
      var pa = a.prazo || '9999', px = x.prazo || '9999'; if (pa !== px) return pa < px ? -1 : 1;
      return String(x.ultima || '').localeCompare(String(a.ultima || ''));
    });
  }
  function nSem() {
    var C = window.SagaCasos.estado;
    return (C.sem || []).filter(function (x) { return x.k === 'email' ? !(x.m && x.m.depois_em) : (x.k !== 'recado' || (x.cv && (x.cv.aguardando || x.cv.novas))); }).length;
  }
  function seloPz(c) {
    if (c.urgente && !c.prazo) return '<span class="apn-pz vermelho">Urgente</span>';
    if (!c.prazo) return '';
    var d = diasAte(c.prazo), cls = d < 0 ? 'vermelho' : (d <= 2 ? 'amarelo' : '');
    return '<span class="apn-pz ' + cls + '">' + (d < 0 ? 'vencido ' : 'até ') + esc(dBR(c.prazo)) + '</span>';
  }
  function itemCaso(c, txt) {
    var o = c.oque || {};
    return '<button type="button" class="apn-caso" data-apn-caso="' + esc(c.pid) + '" data-apn-n="' + esc(c.n || '') + '">' +
      '<div class="apn-c1"><span>' + esc(c.cliente || 'Processo') + '<small>' + esc(c.codigo || '') + '</small></span>' + seloPz(c) + '</div>' +
      '<div class="apn-c2">' + esc(txt || o.o || '') + '</div></button>';
  }
  function lista(l, txt) {
    var h = l.slice(0, 60).map(function (c) { return itemCaso(c, txt); }).join('');
    if (l.length > 60) h += '<div class="apn-mais">e mais ' + n(l.length - 60) + ' na lista abaixo</div>';
    return h;
  }

  function desenhar() {
    if (!ativo() || !casoLigado() || !montar()) { var pp = $('apnPalco'); if (pp) pp.hidden = true; linhaAdm(); return; }
    var p = $('apnPalco'); p.hidden = false; linhaAdm();
    var C = window.SagaCasos.estado, P = window.P || {};
    var agora = new Date();
    $('apnData').textContent = DSL[agora.getDay()] + ', ' + String(agora.getDate()).padStart(2, '0') + '/' + String(agora.getMonth() + 1).padStart(2, '0');
    var esqL = $('apnEsqL'), dirL = $('apnDirL');
    if (P.erro && !P.dados) {
      esqL.innerHTML = dirL.innerHTML = '<div class="apn-erro">Não consegui carregar os casos. O motivo está no aviso vermelho logo abaixo.</div>';
      $('apnNum').textContent = '—'; $('apnNums').innerHTML = ''; $('apnAviso').innerHTML = ''; $('apnSegs').innerHTML = '';
      return;
    }
    if (!P.dados) {
      esqL.innerHTML = dirL.innerHTML = '<div class="apn-vazio">Carregando os casos…</div>';
      $('apnNum').textContent = '…'; return;
    }
    var todos = casos();
    var esp = ordenar(todos.filter(function (c) { return c.n === 'espera'; }));
    var agora1 = esp.filter(function (c) { return !c.depois; }), depois = esp.filter(function (c) { return c.depois; });
    var ag = ordenar(todos.filter(function (c) { return c.n === 'agentes'; }));
    var pr = ordenar(todos.filter(function (c) { return c.n === 'protocolar'; }));
    var sem = nSem();
    // esquerda: o que espera o senhor
    var h = '';
    if (!esp.length) h = '<div class="apn-vazio">Nada esperando você agora.</div>';
    else {
      h += lista(agora1);
      if (depois.length) h += '<div class="apn-grupo">Deixados para depois (' + n(depois.length) + ')</div>' + lista(depois);
    }
    esqL.innerHTML = h;
    // direita: com a Renata e para protocolar
    h = '';
    if (!ag.length && !pr.length) h = '<div class="apn-vazio">Nada com a Renata nem para protocolar.</div>';
    else {
      if (pr.length) h += '<div class="apn-grupo">Para protocolar (' + n(pr.length) + ')</div>' + lista(pr, 'Pasta pronta: falta protocolar');
      if (ag.length) h += '<div class="apn-grupo">Com a Renata (' + n(ag.length) + ')</div>' + lista(ag);
    }
    dirL.innerHTML = h;
    // meio: o anel de onde estão os casos
    var seg = [['espera', esp.length, 'esperando você'], ['agentes', ag.length, 'com a Renata'], ['protocolar', pr.length, 'para protocolar'], ['sem', sem, 'sem processo']];
    var tot = seg.reduce(function (s, x) { return s + x[1]; }, 0), L = 2 * Math.PI * 52, ac = 0, gap = tot > 1 ? 2 : 0, g = '';
    seg.forEach(function (x) {
      if (!x[1]) return;
      var len = Math.max(0, L * x[1] / tot - gap);
      g += '<circle class="seg" cx="60" cy="60" r="52" stroke="' + COR[x[0]] + '" stroke-dasharray="' + len.toFixed(2) + ' ' + (L - len).toFixed(2) + '" stroke-dashoffset="' + (-ac).toFixed(2) + '"/>';
      ac += L * x[1] / tot;
    });
    $('apnSegs').innerHTML = g;
    $('apnNum').textContent = n(esp.length);
    $('apnNumRot').textContent = esp.length === 1 ? 'caso esperando você' : 'casos esperando você';
    $('apnNums').innerHTML = seg.map(function (x) {
      return '<button type="button" class="apn-n' + (C.n === x[0] ? ' active' : '') + '" data-apn-ir="' + x[0] + '"><i style="color:' + COR[x[0]] + ';background:' + COR[x[0]] + '"></i><b>' + n(x[1]) + '</b> ' + esc(x[2]) + '</button>';
    }).join('');
    var venc = todos.filter(function (c) { if (!c.n || !c.prazo) return false; var d = diasAte(c.prazo); return d != null && d <= 2; }).length;
    var urg = esp.filter(function (c) { return c.urgente; }).length;
    var av = [];
    if (venc) av.push('<b>' + n(venc) + '</b> com prazo vencido ou em até 2 dias');
    if (urg) av.push('<b>' + n(urg) + '</b> urgente' + (urg > 1 ? 's' : '') + ' esperando você');
    $('apnAviso').innerHTML = av.join(' · ');
  }

  function irPara(nv) { var b = document.querySelector('#area [data-cx-n="' + nv + '"]'); if (b) b.click(); }
  function abrir(pid, nv) {
    var C = window.SagaCasos.estado;
    if (nv && C.n !== nv && C.visao !== 'quadro') irPara(nv);
    setTimeout(function () {
      var sel = '[data-cx-bloco="' + (window.CSS && CSS.escape ? CSS.escape(pid) : pid) + '"]';
      var bl = document.querySelector(sel);
      if (C.caso !== pid) window.SagaCasos.abrirCaso(pid);
      bl = document.querySelector(sel) || document.querySelector('[data-cx-caso="' + (window.CSS && CSS.escape ? CSS.escape(pid) : pid) + '"]');
      if (bl) bl.scrollIntoView({ block: 'start', behavior: document.documentElement.classList.contains('sem-movimento') ? 'auto' : 'smooth' });
    }, 30);
  }
  function clique(ev) {
    var c = ev.target.closest('[data-apn-caso]'); if (c) { abrir(c.getAttribute('data-apn-caso'), c.getAttribute('data-apn-n')); return; }
    var i = ev.target.closest('[data-apn-ir]'); if (i) { irPara(i.getAttribute('data-apn-ir')); var a = $('area'); if (a) a.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
    if (ev.target.closest('[data-apn-pedir]')) { var b = document.querySelector('#cxTopoWrap [data-cx-acao="pedir"]'); if (b) b.click(); }
  }

  // redesenha quando a lista do Para aprovar é redesenhada (carregar, decidir, filtrar, trocar de opção)
  function agendar() { if (pedido) return; pedido = requestAnimationFrame(function () { pedido = 0; try { desenhar(); } catch (e) { if (window.console) console.error('Palco do Para aprovar:', e); } }); }
  function ligar() {
    var area = $('area'); if (!area) return false;
    new MutationObserver(agendar).observe(area, { childList: true });
    agendar();
    return true;
  }
  function regra() {
    if (!window._sb) return;
    Promise.all([
      window.sagaPerfil ? window.sagaPerfil().catch(function () { return null; }) : Promise.resolve(null),
      Promise.resolve(window._sb.rpc('tela_nova_regra')).catch(function () { return { error: true }; })
    ]).then(function (rs) {
      var adm = !!(rs[0] && rs[0].eh_administrador), todos = !!(rs[1] && !rs[1].error && rs[1].data && rs[1].data[TELA] === true);
      var antes = ativo();
      souAdmin = adm; regraTodos = todos;
      try { localStorage.setItem(CHAVE, JSON.stringify({ todos: todos })); if (adm && meuUid()) localStorage.setItem(CHAVE + '-adm', meuUid()); else localStorage.removeItem(CHAVE + '-adm'); } catch (e) {}
      if (ativo() && !antes) { estilo(); document.documentElement.classList.add('apn-novo'); agendar(); }
      if (!ativo() && antes && $('apnPalco')) { $('apnPalco').hidden = true; document.documentElement.classList.remove('apn-novo'); }
      if (!ativo()) document.documentElement.classList.remove('apn-novo');
      linhaAdm();
    });
  }
  if (ativo()) { estilo(); document.documentElement.classList.add('apn-novo'); }
  if (!ligar()) document.addEventListener('DOMContentLoaded', ligar);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', regra); else regra();
  window.SagaAprovarNovo = { ativo: ativo, desenhar: agendar };
})();
