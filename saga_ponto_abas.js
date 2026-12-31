/* AS OUTRAS ABAS DO PONTO NO JEITO DO "MEU PONTO NOVO" (30/12/2026, Dr. Victor aprovou os modelos: "Aprovo todas, pode construir").
   Equipe, Justificativas, Home office, Banco de horas, Relatórios do ponto, Acessos e Cadastro ganham a mesma arrumação do palco:
   o mais importante num quadro no centro, os resumos dos lados e o resto embaixo, recolhido.
   Nada de regra nova: os formulários, botões, tabelas e funções de sempre continuam os MESMOS elementos (só mudam de lugar);
   os quadros novos só leem o que a tela já desenhou ou o que ela já sabe (state). Vale junto com o Meu ponto novo
   (SagaPontoPalco.ativo(): administrador, ou a chave ponto_palco.todos). Usa o CSS do saga_ponto_palco.js (classes pp-*). */
(function () {
  'use strict';
  var montadas = {}, obs = {};
  function ativo() { return !!(window.SagaPontoPalco && window.SagaPontoPalco.ativo && window.SagaPontoPalco.ativo()); }
  function esc(v) { return window.sagaEsc ? window.sagaEsc(v) : String(v == null ? '' : v).replace(/[&<>"'`]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function $(id) { return document.getElementById(id); }
  function semMov() { try { return localStorage.getItem('saga-movimento') === 'reduzido'; } catch (e) { return false; } }
  function hm(min) { min = Math.round(min || 0); var s = min < 0 ? '−' : ''; min = Math.abs(min); return s + Math.floor(min / 60) + 'h' + String(min % 60).padStart(2, '0'); }
  function hmSinal(min) { return (min > 0 ? '+' : '') + hm(min); }
  function st() { return window.state || {}; }
  function iniciais(n) { var p = String(n || '').trim().split(/\s+/); return ((p[0] || '')[0] || '') + ((p.length > 1 ? p[p.length - 1][0] : '') || ''); }

  var CSS = [
    '.pa-palco{margin-top:4px}',
    '.pa-clica{cursor:pointer;border-radius:10px}.pa-clica:hover{background:color-mix(in srgb,var(--gold) 8%,transparent)}.pa-clica:focus-visible{outline:2px solid var(--gold);outline-offset:2px}',
    '#tbBanco tr{cursor:pointer}',
    '.pa-bd-ov{align-items:flex-start!important}.pa-bd-ov>.modal{margin-top:24px}',
    '.pa-bd-barra{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:0 0 12px}.pa-bd-barra label{display:flex;gap:8px;align-items:center;font-size:12.5px;color:var(--muted)}.pa-bd-barra select{max-width:420px}',
    '.pa-bd-nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:0 0 12px}.pa-bd-nums>div{border:1px solid var(--border-soft);border-radius:12px;padding:8px 12px;background:var(--panel)}',
    '.pa-bd-nums span{display:block;font-size:11px;color:var(--muted)}.pa-bd-nums b{font-size:18px}.pa-bd-nums .forte{border-color:color-mix(in srgb,var(--gold) 45%,transparent)}',
    '.pa-bd-tab{width:100%}.pa-bd-tab th,.pa-bd-tab td{padding:7px 10px;text-align:left}.pa-bd-tab .c{text-align:center}.pa-bd-sc td{color:var(--muted)}.pa-bd-nota{margin-top:8px;font-size:11.5px;color:var(--muted);text-align:left}',
    '.pa-erro-bd{border:1px solid color-mix(in srgb,var(--danger,#e5484d) 55%,transparent);border-radius:12px;padding:10px 14px;color:var(--text)}',
    '.pa-esqdir{text-align:left;justify-content:flex-start!important;align-items:stretch!important}',
    '.pa-esqdir>.pp-rot,.pa-esqdir>.pp-tit{text-align:center}',
    '.pa-item{display:flex;align-items:center;gap:10px;padding:9px 4px;border-bottom:1px solid var(--border);font-size:13.2px;color:var(--text)}.pa-item:last-child{border-bottom:0}',
    '.pa-item .q{flex:1;min-width:0;overflow-wrap:anywhere}.pa-item .q small{display:block;color:var(--muted);font-size:12px;margin-top:1px}',
    '.pa-item b.v{font-variant-numeric:lining-nums tabular-nums;white-space:nowrap}',
    '.pa-av{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-size:11.5px;font-weight:700;background:color-mix(in srgb,var(--gold) 30%,var(--panel));color:var(--text);flex-shrink:0;text-transform:uppercase}',
    '.pa-pil{font-size:11.5px;font-weight:600;padding:3px 9px;border-radius:999px;white-space:nowrap;border:1px solid var(--border);color:var(--muted)}',
    '.pa-pil.v{color:color-mix(in srgb,var(--success) 60%,var(--text));border-color:color-mix(in srgb,var(--success) 50%,transparent)}',
    '.pa-pil.a{color:color-mix(in srgb,var(--warning) 60%,var(--text));border-color:color-mix(in srgb,var(--warning) 55%,transparent)}',
    '.pa-pil.r{color:color-mix(in srgb,var(--danger) 62%,var(--text));border-color:color-mix(in srgb,var(--danger) 55%,transparent)}',
    '.pa-pos{color:color-mix(in srgb,var(--success) 62%,var(--text))}.pa-neg{color:color-mix(in srgb,var(--danger) 62%,var(--text))}',
    '.pa-vazio{color:var(--muted);font-size:13px;text-align:center;padding:14px 6px}',
    '.pa-nota{font-size:12px;color:var(--muted);text-align:center;margin-top:8px}',
    '.pa-btn:not(#_d){margin-top:14px!important;min-height:46px!important;padding:0 28px!important;border-radius:999px!important;font-weight:600!important;font-size:15px!important;color:var(--text)!important;border:1px solid color-mix(in srgb,var(--gold) 78%,transparent)!important;background:color-mix(in srgb,var(--gold) 26%,transparent)!important;box-shadow:0 0 16px color-mix(in srgb,var(--gold) 30%,transparent)!important}',
    '.pa-btn:not(#_d):hover{background:color-mix(in srgb,var(--gold) 36%,transparent)!important}',
    '.pa-rec-btn:not(#_d){width:100%;display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:52px;padding:0 18px;border-radius:18px!important;text-align:left;color:var(--text);font-weight:600;font-size:14.5px}',
    '.pa-rec-btn span{color:var(--muted);font-size:13px;font-weight:500}.pa-rec-btn .s{display:inline-block;transition:transform .32s cubic-bezier(.22,.78,.25,1)}.pa-rec.aberto .pa-rec-btn .s{transform:rotate(180deg)}',
    '.pa-mini:not(#_d){font:inherit;font-size:12.5px;padding:4px 11px;border-radius:999px;color:var(--text)}',
    '.pa-mini.ok:not(#_d){border:1px solid color-mix(in srgb,var(--gold) 70%,transparent)!important;background:color-mix(in srgb,var(--gold) 18%,transparent)!important}',
    /* linha do tempo da equipe */
    '.pa-lin{display:grid;grid-template-columns:210px minmax(0,1fr) 116px 64px;gap:14px;align-items:center;padding:10px 16px;border-bottom:1px solid var(--border);cursor:pointer}.pa-lin:last-child{border-bottom:0}',
    '.pa-lin:hover{background:color-mix(in srgb,var(--text) 4%,transparent)}',
    '.pa-lin .nm{display:flex;gap:10px;align-items:center;min-width:0}.pa-lin .nm b{display:block;font-size:13.5px;color:var(--text)}.pa-lin .nm small{color:var(--muted);font-size:12px}',
    '.pa-lin .h{font-weight:700;text-align:right;font-variant-numeric:lining-nums tabular-nums;color:var(--text)}',
    '.pa-bar{position:relative;height:18px;border-radius:9px;background:color-mix(in srgb,var(--text) 7%,transparent)}',
    '.pa-bar .prev{position:absolute;top:-3px;bottom:-3px;border:1px dashed color-mix(in srgb,var(--text) 32%,transparent);border-radius:8px}',
    '.pa-bar .t{position:absolute;top:3px;bottom:3px;border-radius:6px;background:var(--gold);min-width:3px}',
    '.pa-bar .ag{position:absolute;top:-6px;bottom:-6px;width:2px;background:var(--text);opacity:.55;border-radius:2px}',
    '.pa-escala{display:grid;grid-template-columns:210px minmax(0,1fr) 116px 64px;gap:14px;padding:8px 16px 0;font-size:11px;color:var(--muted)}.pa-escala .e{position:relative;height:14px}.pa-escala .e span{position:absolute;transform:translateX(-50%)}',
    '.pa-cx{border:1px solid var(--border);border-radius:18px;background:var(--panel);overflow:hidden}',
    '.pa-sep{padding:6px 16px;font-size:12px;color:var(--muted);border-bottom:1px solid var(--border);background:color-mix(in srgb,var(--text) 3%,transparent)}',
    /* escolhas da justificativa */
    '.pa-chipg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;width:100%;margin:10px 0 6px}',
    '.pa-chipg button:not(#_d){font:inherit;font-size:13px;min-height:40px;border-radius:14px!important;border:1px solid var(--border)!important;background:color-mix(in srgb,var(--panel) 70%,transparent)!important;color:var(--text);padding:4px 8px;line-height:1.2}',
    '.pa-chipg button.active:not(#_d){border-color:color-mix(in srgb,var(--gold) 80%,transparent)!important;background:color-mix(in srgb,var(--gold) 22%,transparent)!important;font-weight:600}',
    '.pa-frente-form{width:100%;text-align:left}.pa-frente-form>.panel{all:unset;display:block}.pa-frente-form .panel-title,.pa-frente-form .panel-sub{display:none}',
    '.pa-frente-form .campo-tipo{display:none}',
    '#jEnviar.pa-btn,#hoEnviar.pa-btn{display:block;margin-left:auto;margin-right:auto}',
    /* calendário */
    '.pa-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;width:100%;margin:8px 0 2px;text-align:center}',
    '.pa-cal>span{font-size:11px;color:var(--muted);padding:2px 0}',
    '.pa-cal>i,.pa-cal>button:not(#_d){font:inherit;font-style:normal;min-height:34px;display:grid;place-items:center;border-radius:11px;font-size:13px;color:var(--text);font-variant-numeric:lining-nums tabular-nums;padding:0}',
    '.pa-cal .fds,.pa-cal .pass{color:var(--muted)}.pa-cal .hj{outline:1px solid var(--text)}',
    '#aba-cadastro .pa-grupo button.lnk{color:color-mix(in srgb,var(--gold) 45%,var(--text))}',
    '.pp-anel .pp-num.longo{font-size:30px}',
    '.pa-cal .ap{background:color-mix(in srgb,var(--success) 30%,transparent)}.pa-cal .ag{background:color-mix(in srgb,var(--warning) 30%,transparent)}.pa-cal .rj{background:color-mix(in srgb,var(--danger) 22%,transparent)}',
    '.pa-cal .sel:not(#_d){background:color-mix(in srgb,var(--gold) 45%,transparent)!important;font-weight:700}',
    '.pa-calnav{display:flex;justify-content:space-between;align-items:center;width:100%;font-weight:600;color:var(--text);margin-top:2px}',
    '.pa-leg{display:flex;gap:14px;justify-content:center;flex-wrap:wrap;font-size:12px;color:var(--muted);margin:6px 0}.pa-leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}',
    /* banco: barras de saldo */
    '.pa-div{display:grid;grid-template-columns:190px 1fr 1fr 84px;align-items:center;padding:9px 16px;border-bottom:1px solid var(--border);font-size:13.5px;color:var(--text)}.pa-div:last-child{border-bottom:0}',
    '.pa-div .n{position:relative;height:16px}.pa-div .n i{position:absolute;right:0;top:0;bottom:0;border-radius:6px 0 0 6px;background:color-mix(in srgb,var(--danger) 55%,transparent)}',
    '.pa-div .p{position:relative;height:16px;border-left:1px solid color-mix(in srgb,var(--text) 30%,transparent)}.pa-div .p i{position:absolute;left:0;top:0;bottom:0;border-radius:0 6px 6px 0;background:color-mix(in srgb,var(--success) 55%,transparent)}',
    '.pa-div .v{text-align:right;font-weight:700;font-variant-numeric:lining-nums tabular-nums}',
    /* cadastro: quadros */
    '.pa-hub{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:6px 0 16px}',
    '.pa-hub>button:not(#_d){font:inherit;display:block;width:100%;padding:16px 18px;border-radius:20px!important;border:1px solid var(--border)!important;background:var(--panel)!important;text-align:left;color:var(--text);min-height:76px}',
    '.pa-hub>button.active:not(#_d){border-color:color-mix(in srgb,var(--gold) 75%,transparent)!important;background:linear-gradient(155deg,color-mix(in srgb,var(--gold) 20%,transparent),transparent 70%),var(--panel)!important}',
    '.pa-hub b{display:block;font-size:15px}.pa-hub small{display:block;color:var(--muted);font-size:12.5px;margin-top:3px}',
    '.pa-hub .k{float:right;font-size:22px;font-weight:800;font-variant-numeric:lining-nums tabular-nums;margin-left:8px}.pa-hub .k.al{color:color-mix(in srgb,var(--warning) 65%,var(--text));font-size:13px;font-weight:600}',
    '.pa-grupo[hidden]{display:none!important}',
    '.pa-pend .card-linha{background:none!important;border:0!important;border-bottom:1px solid var(--border)!important;border-radius:0!important;box-shadow:none!important;padding:9px 4px!important;margin:0!important}',
    '.pa-pend .card-linha:last-child{border-bottom:0!important}.pa-pend .card-linha .topo b{font-size:13.5px;font-weight:600}.pa-pend .card-linha .topo{font-size:13px}',
    '.pa-pend .card-linha .st{display:none}.pa-pend .card-linha .sub{font-size:12px;margin-top:2px!important}',
    '.pa-pend .card-linha textarea{min-height:34px!important;height:34px;font-size:12.5px;margin:6px 0 2px;padding:6px 10px}.pa-pend .card-linha textarea:focus{height:70px}',
    '.pa-pend .card-linha .acoes{margin-top:4px;gap:4px}.pa-pend .panel.vazio{background:none;border:0;box-shadow:none;color:var(--muted);font-size:13px;padding:8px}',
    /* centralizar a barra das abas com palco */
    'html.pp-ativo .tab-pane>.toolbar.pa-centro{justify-content:center;flex-wrap:wrap}',
    'html.pp-ativo #prConteudo.pa-feito>.pr-cab{display:none}',
    '@media (max-width:760px),(pointer:coarse) and (max-height:500px){',
    '  .pa-palco{grid-template:"frente" auto "esq" auto "dir" auto/minmax(0,1fr)!important}',
    '  .pa-lin{grid-template-columns:minmax(0,1fr) 60px;row-gap:6px;padding:10px 12px}.pa-lin .pa-bar{grid-column:1/-1;grid-row:2}.pa-lin .pa-pil{display:none}.pa-escala{display:none}',
    '  .pa-chipg{grid-template-columns:repeat(2,minmax(0,1fr))}.pa-hub{grid-template-columns:minmax(0,1fr)}',
    '  .pa-div{grid-template-columns:108px 1fr 1fr 60px;padding:8px 10px;font-size:12.5px}.pa-btn:not(#_d){width:100%}',
    '  .pa-mini:not(#_d){min-height:40px}.pa-cal>i,.pa-cal>button:not(#_d){min-height:40px}',
    '}'
  ].join('\n');

  function estilo() { if ($('paEstilo')) return; var s = document.createElement('style'); s.id = 'paEstilo'; s.textContent = CSS; document.head.appendChild(s); }

  function anel(f, num, meta) {
    f = Math.max(0, Math.min(1, f || 0)); var c = 2 * Math.PI * 44, off = (c * (1 - f)).toFixed(2);
    return '<div class="pp-anel' + (f >= 1 ? ' cheio' : '') + '"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="tr" cx="50" cy="50" r="44"/>' +
      '<circle class="luz" cx="50" cy="50" r="44" transform="rotate(-90 50 50)" stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + off + '"/>' +
      '<circle class="ln" cx="50" cy="50" r="44" transform="rotate(-90 50 50)" stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + off + '"/></svg>' +
      '<div class="meio"><span class="pp-num' + (String(num).length > 6 ? ' longo' : '') + '">' + esc(num) + '</span><span class="pp-rot">' + esc(meta) + '</span></div></div>';
  }
  // esqueleto: lado esquerdo, frente e lado direito
  function palco(pane, id, antesDe) {
    var p = $(id); if (p) return p;
    p = document.createElement('div'); p.id = id; p.className = 'pp-palco pa-palco';
    p.innerHTML = '<div class="pp-lado pp-esq pa-esqdir" data-pa="esq"></div><section class="pp-frente" data-pa="frente"></section><div class="pp-lado pp-dir pa-esqdir" data-pa="dir"></div>';
    if (antesDe && antesDe.parentNode === pane) pane.insertBefore(p, antesDe); else pane.insertBefore(p, pane.firstChild);
    return p;
  }
  function parte(p, nome) { return p.querySelector('[data-pa="' + nome + '"]'); }
  // bloco que abre e fecha, com os elementos de sempre dentro (lembrado neste navegador)
  function recolhivel(pane, id, titulo, resumo, nodes, depoisDe) {
    var w = $(id);
    if (!w) {
      w = document.createElement('div'); w.id = id; w.className = 'pp-rec pa-rec';
      w.innerHTML = '<button type="button" class="pp-rec-btn pa-rec-btn" aria-expanded="false"><span style="color:var(--text);font-weight:600;font-size:14.5px"></span><span><span class="r"></span> <span class="s">▾</span></span></button><div class="pp-rec-corpo" hidden></div>';
      var chave = 'saga-ponto-rec-' + id, corpo = w.querySelector('.pp-rec-corpo'), btn = w.querySelector('button');
      var aberto = false; try { aberto = localStorage.getItem(chave) === '1'; } catch (e) { }
      if (aberto) { corpo.hidden = false; w.classList.add('aberto'); btn.setAttribute('aria-expanded', 'true'); }
      btn.addEventListener('click', function () {
        var abrir = corpo.hidden; w.classList.toggle('aberto', abrir); btn.setAttribute('aria-expanded', abrir ? 'true' : 'false');
        try { localStorage.setItem(chave, abrir ? '1' : '0'); } catch (e) { }
        if (window.sagaRecolher && !semMov()) window.sagaRecolher(corpo, !abrir); else corpo.hidden = !abrir;
        if (abrir) setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 60);
      });
      if (depoisDe && depoisDe.parentNode === pane) pane.insertBefore(w, depoisDe.nextSibling); else pane.appendChild(w);
    }
    w.querySelector('.pa-rec-btn>span').textContent = titulo;
    w.querySelector('.pa-rec-btn .r').textContent = resumo || '';
    var corpo2 = w.querySelector('.pp-rec-corpo');
    (nodes || []).forEach(function (n) { if (n && n.parentNode !== corpo2) corpo2.appendChild(n); });
    // o botão do bloco segue a mesma regra de forma do palco (o tema tira fundo e contorno dos botões)
    return w;
  }
  function vigiar(alvo, fn, chave) {
    if (!alvo || obs[chave]) return; var t = null;
    obs[chave] = new MutationObserver(function () { clearTimeout(t); t = setTimeout(fn, 40); });
    obs[chave].observe(alvo, { childList: true, subtree: true, characterData: true });
  }
  // o tema tira fundo e contorno dos botões com !important: a ação principal do palco é a exceção aprovada (igual ao saga_ponto_palco.js)
  function forte(b) {
    if (!b) return; [['background', 'color-mix(in srgb,var(--gold) 26%,transparent)'], ['border', '1px solid color-mix(in srgb,var(--gold) 78%,transparent)'],
      ['box-shadow', '0 0 16px color-mix(in srgb,var(--gold) 30%,transparent)'], ['border-radius', '999px'], ['min-height', '46px'], ['padding', '0 28px'], ['margin-top', '14px'],
      ['font-weight', '600'], ['font-size', '15px'], ['color', 'var(--text)']].forEach(function (x) { b.style.setProperty(x[0], x[1], 'important'); });
  }
  function fortes(el) { (el || document).querySelectorAll('.pa-btn').forEach(forte); }
  function esconder(ids) { ids.forEach(function (id) { var e = $(id); if (e) e.style.setProperty('display', 'none', 'important'); }); }
  function apertar(id) { var b = $(id); if (b && !b.disabled) b.click(); }

  /* ================= EQUIPE ================= */
  var EQ = { versao: 0 };
  function montarEquipe() {
    var pane = $('aba-equipe'); if (!pane || !ativo()) return;
    estilo(); document.documentElement.classList.add('pp-ativo');
    var tool = pane.querySelector(':scope > .toolbar'); if (tool) tool.classList.add('pa-centro'); esconder(['pdfEquipe', 'eqResumo']);
    var p = palco(pane, 'paEquipe', tool ? tool.nextSibling : null);
    if (!montadas.equipe) {
      montadas.equipe = true;
      // pedidos para decidir: os cartões de sempre, dentro do lado esquerdo
      var esq = parte(p, 'esq');
      esq.innerHTML = '<span class="pp-rot">Precisa de você</span><div class="pp-tit" id="paEqPedTit">Pedidos</div><div class="pa-pend"></div>';
      var listaJ = $('listaPendJust'), listaH = $('listaPendHo');
      [listaJ, listaH].forEach(function (l) { if (!l) return; var tit = l.previousElementSibling; if (tit && /secao|titulo/.test(tit.className)) tit.style.display = 'none'; esq.querySelector('.pa-pend').appendChild(l); });
      var tl = document.createElement('div'); tl.id = 'paEqLinhas';
      var tabela = pane.querySelector(':scope > .tabela-wrap'), roscas = $('roscasPontoEquipe');
      var tituloQ = document.createElement('div'); tituloQ.className = 'pp-q'; tituloQ.textContent = 'A equipe no dia';
      pane.insertBefore(tituloQ, p.nextSibling); pane.insertBefore(tl, tituloQ.nextSibling);
      recolhivel(pane, 'paEqTabela', 'Tabela completa do dia', 'Entrada, saída, pausas, saldo, ocorrências e relatório', [tabela, roscas], tl);
      vigiar($('tbEquipe'), desenharEquipe, 'equipe');
      vigiar(esq.querySelector('.pa-pend'), contarPedidos, 'pedidos');
    }
    desenharEquipe(); contarPedidos();
  }
  function contarPedidos() {
    var n = document.querySelectorAll('#paEquipe [data-decidir="aprovar"], #paEquipe [data-ho="aprovado"]').length, t = $('paEqPedTit');
    if (t) t.textContent = n ? (n === 1 ? '1 pedido' : n + ' pedidos') : 'Nada para decidir';
  }
  function agoraMin() { var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Maceio', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()).split(':'); return +p[0] * 60 + +p[1]; }
  async function desenharEquipe() {
    var s = st(), p = $('paEquipe'); if (!p || !window._sb || !s.colabsPonto) return;
    var data = ($('eqData') && $('eqData').value) || s.hoje, v = ++EQ.versao, PC = window.PontoCalculo;
    var r = await window._sb.from('ponto_marcacoes').select('colaborador_id,slot,momento').eq('data', data);
    if (v !== EQ.versao) return;
    var frente = parte(p, 'frente'), dir = parte(p, 'dir'), tl = $('paEqLinhas');
    if (r.error) { frente.innerHTML = '<div class="pp-tit">Hoje na equipe</div><div class="pa-vazio">Não deu para ler as batidas do dia: ' + esc(window.sagaErroBanco ? window.sagaErroBanco(r.error) : r.error.message) + '</div>'; return; }
    var mkPor = {}; (r.data || []).forEach(function (x) { (mkPor[x.colaborador_id] = mkPor[x.colaborador_id] || [null, null, null, null, null, null, null, null])[x.slot] = window.minutosLocal(x.momento); });
    var hoje = data === s.hoje, agora = hoje ? agoraMin() : null;
    var vivos = function (l) { return (l || []).filter(function (c) { return (!c.admissao || c.admissao <= data) && (!c.demissao || c.demissao >= data); }); };
    var pres = 0, prev = 0, faltas = 0, atrasos = 0, abertos = 0, horas = 0, naoEntrou = [], pessoas = [];
    function pessoa(c, aParte) {
      var cj = PC.jornadaDoDia(window.colabCalc(c), window.jornadasDe(c.id), data), reg = window.regimeDe(c);
      var sit = PC.situacaoDoDia(data, cj, window.cfgCalc(), s.feriados, '');
      var mk = mkPor[c.id] || [null, null, null, null, null, null, null, null];
      var d = PC.calcularDia(data, s.hoje, sit, mk, 0, cj, reg, window.cfgCalc(), s.feriados);
      // pedaços trabalhados: as batidas em ordem, de duas em duas (o último aberto vai até agora)
      var pts = []; for (var i = 0; i < 8; i++) if (mk[i] !== null) pts.push(mk[i]);
      var seg = [], trab = 0; for (var j = 0; j < pts.length; j += 2) { var a = pts[j], b = pts[j + 1] != null ? pts[j + 1] : (hoje ? Math.max(a, agora) : a); seg.push([a, b]); trab += Math.max(0, b - a); }
      var aberto = pts.length % 2 === 1;
      if (!aParte) {
        if (!reg.livre && d.carga) prev++; if (mk[0] !== null && !reg.livre) pres++; if (d.falta) faltas++;
        if (aberto) abertos++; horas += trab;
        if (!reg.livre && d.carga && mk[0] === null && !d.falta && hoje) naoEntrou.push({ c: c, ent: cj.entrada });
        if (d.ocorr && d.ocorr.some(function (o) { return /atraso/i.test(o) && !/toler/i.test(o); })) atrasos++;
      }
      var pil = mk[0] === null ? (d.falta ? ['r', 'Falta'] : d.carga && !reg.livre ? (hoje && cj.entrada > agora ? ['', 'Ainda não'] : ['r', 'Não entrou']) : ['', sit || 'Sem expediente'])
        : aberto ? (pts.length > 1 && !reg.livre && mk[1] !== null && mk[2] === null ? ['a', 'Em pausa'] : ['v', 'Trabalhando']) : ['', 'Encerrado'];
      return { c: c, cj: reg.livre ? null : cj, seg: seg, trab: trab, pil: pil, aParte: aParte, livre: reg.livre };
    }
    vivos(s.colabsPonto).forEach(function (c) { pessoas.push(pessoa(c, false)); });
    var aParte = vivos(s.colabsAParte).map(function (c) { return pessoa(c, true); });
    // ordem: quem precisa de atenção primeiro
    var peso = function (x) { return x.pil[0] === 'r' ? 0 : x.pil[0] === 'a' ? 1 : x.pil[0] === 'v' ? 2 : 3; };
    pessoas.sort(function (a, b) { return (a.livre - b.livre) || (peso(a) - peso(b)) || a.c.nome.localeCompare(b.c.nome); });
    var nomeDia = new Date(data + 'T12:00:00Z').toLocaleDateString('pt-BR', { weekday: 'long', timeZone: 'UTC' });
    var sitTxt, sitCor = '';
    if (naoEntrou.length) { sitCor = 'pausa'; sitTxt = naoEntrou.length === 1 ? esc(naoEntrou[0].c.nome) + ' ainda não entrou' : naoEntrou.length + ' pessoas ainda não entraram'; }
    else if (faltas) { sitCor = 'pausa'; sitTxt = faltas === 1 ? '1 falta no dia' : faltas + ' faltas no dia'; }
    else if (!prev) { sitCor = 'fora'; sitTxt = 'Dia sem expediente previsto'; }
    else sitTxt = 'Todos que tinham expediente entraram';
    var sub = naoEntrou.length === 1 ? 'Horário dele(a): ' + window.PontoCalculo.hhmm(naoEntrou[0].ent) : (atrasos ? atrasos + (atrasos === 1 ? ' atraso' : ' atrasos') + ' no dia' : 'Sem atrasos no dia');
    frente.innerHTML = '<div class="pp-topo"><span>' + esc(nomeDia) + ', ' + esc(window.dataBR(data).slice(0, 5)) + '</span><span>' + (hoje ? 'Agora <b>' + window.PontoCalculo.hhmm(agora) + '</b>' : 'Outro dia') + '</span></div>' +
      '<div class="pp-tit">' + (hoje ? 'Hoje na equipe' : 'A equipe no dia') + '</div>' + anel(prev ? pres / prev : 0, pres + ' de ' + prev, 'presentes') +
      '<div class="pp-sit"><i class="' + sitCor + '"></i>' + sitTxt + '</div><div class="pp-sub">' + esc(sub) + '</div>' +
      '<button type="button" class="pa-btn" data-pa-pdf>Folha de ponto de todos (PDF)</button><div class="pp-outra">Clique numa pessoa para ver o mês dela</div>';
    frente.querySelector('[data-pa-pdf]').addEventListener('click', function () { apertar('pdfEquipe'); }); fortes(frente);
    var livres = pessoas.filter(function (x) { return x.livre; }).length;
    dir.innerHTML = '<span class="pp-rot">Horas da equipe no dia</span><div class="pp-saldo" style="text-align:center">' + hm(horas) + '</div>' +
      '<div class="pp-l"><span>Ponto aberto agora</span><b>' + abertos + '</b></div><div class="pp-l"><span>Faltas</span><b' + (faltas ? ' class="pa-neg"' : '') + '>' + faltas + '</b></div>' +
      '<div class="pp-l"><span>Com atraso</span><b>' + atrasos + '</b></div>' + (livres ? '<div class="pp-l"><span>Diretoria (horário livre)</span><b>' + livres + '</b></div>' : '') +
      (aParte.length ? '<div class="pp-l"><span>À parte (fora da folha)</span><b>' + aParte.length + '</b></div>' : '');
    // linhas do tempo
    var X0 = 7 * 60, X1 = 20 * 60;
    pessoas.concat(aParte).forEach(function (x) { x.seg.forEach(function (g) { X0 = Math.min(X0, Math.floor(g[0] / 60) * 60); X1 = Math.max(X1, Math.ceil(g[1] / 60) * 60); }); });
    var pc = function (m) { return ((Math.max(X0, Math.min(X1, m)) - X0) / (X1 - X0) * 100).toFixed(2) + '%'; };
    var largura = function (a, b) { return 'left:' + pc(a) + ';width:calc(' + pc(b) + ' - ' + pc(a) + ')'; };
    var marcas = ''; for (var h = X0; h <= X1; h += 180) marcas += '<span style="left:' + pc(h) + '">' + (h / 60) + 'h</span>';
    var linha = function (x) {
      return '<div class="pa-lin" data-pa-colab="' + esc(x.c.id) + '" role="button" tabindex="0" title="Ver o mês de ' + esc(x.c.nome) + '"><div class="nm"><span class="pa-av">' + esc(iniciais(x.c.nome)) + '</span><span><b>' + esc(x.c.nome) + '</b><small>' + esc(x.livre ? (x.c.cargo ? x.c.cargo + ' · ' : '') + 'horário livre' : (x.c.cargo || x.c.regime || '')) + '</small></span></div>' +
        '<div class="pa-bar">' + (x.cj && x.cj.carga ? '<div class="prev" style="' + largura(x.cj.entrada, x.cj.saida) + '"></div>' : '') +
        x.seg.map(function (g) { return '<div class="t" style="' + largura(g[0], g[1]) + '"></div>'; }).join('') + (hoje ? '<div class="ag" style="left:' + pc(agora) + '"></div>' : '') + '</div>' +
        '<span class="pa-pil ' + x.pil[0] + '" style="justify-self:start">' + esc(x.pil[1]) + '</span><span class="h">' + hm(x.trab) + '</span></div>';
    };
    tl.innerHTML = '<div class="pa-cx"><div class="pa-escala"><span></span><span class="e">' + marcas + '</span><span></span><span></span></div>' +
      (pessoas.map(linha).join('') || '<div class="pa-vazio">Nenhum colaborador ativo nesta data.</div>') +
      (aParte.length ? '<div class="pa-sep">À parte: não entra na folha, no fechamento, no banco de horas nem nos totais</div>' + aParte.map(linha).join('') : '') + '</div>' +
      '<div class="pa-nota">Barra cheia = tempo trabalhado · tracejado = horário previsto' + (hoje ? ' · traço = agora' : '') + '</div>';
    tl.querySelectorAll('[data-pa-colab]').forEach(function (el) {
      var abrir = function () { if (window.abrirMesColab) window.abrirMesColab(el.dataset.paColab); };
      el.addEventListener('click', abrir); el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); } });
    });
  }

  /* ================= JUSTIFICATIVAS ================= */
  var CURTOS = { 'Esqueci de bater o ponto': 'Esqueci de bater', 'Sem internet ou sistema fora': 'Sem internet', 'Bati o ponto errado': 'Bati errado', 'Atraso justificado': 'Atraso',
    'Saída antecipada justificada': 'Saí mais cedo', 'Atestado médico (dia inteiro)': 'Atestado', 'Falta justificada (sem abono)': 'Falta', 'Folga compensatória': 'Folga compensatória', 'Outro': 'Outro' };
  function montarJust() {
    var pane = $('aba-just'); if (!pane || !ativo()) return;
    estilo(); document.documentElement.classList.add('pp-ativo');
    var form = pane.querySelector(':scope > .panel');
    var p = palco(pane, 'paJust', form);
    if (!montadas.just) {
      montadas.just = true;
      var frente = parte(p, 'frente');
      frente.innerHTML = '<div class="pp-tit">Nova justificativa</div><div class="pp-sub">O que aconteceu?</div><div class="pa-chipg" role="group" aria-label="O que aconteceu"></div><div class="pa-frente-form"></div><div class="pp-outra">O sistema corrige o ponto se o gestor aprovar.</div>';
      if (form) {
        frente.querySelector('.pa-frente-form').appendChild(form);
        var sel = $('jTipo'); if (sel) { var cp = sel.closest('.campo'); if (cp) cp.classList.add('campo-tipo'); }
        var env = $('jEnviar'); if (env) { env.classList.add('pa-btn'); forte(env); }
      }
      var lista = $('listaJust'), tit = lista && lista.previousElementSibling;
      recolhivel(pane, 'paJustTodas', 'Todas as minhas justificativas', 'Histórico com as respostas do gestor', [tit && !tit.classList.contains('pp-palco') ? tit : null, lista], p);
      vigiar(lista, desenharJustDir, 'just');
      vigiar($('jTipo'), chipsJust, 'jtipo');
    }
    chipsJust(); desenharJustEsq(); desenharJustDir();
  }
  function chipsJust() {
    var g = document.querySelector('#paJust .pa-chipg'), sel = $('jTipo'); if (!g || !sel) return;
    var ops = [].slice.call(sel.options).filter(function (o) { return o.value; });
    g.innerHTML = ops.map(function (o) { return '<button type="button" data-tipo="' + esc(o.value) + '"' + (o.value === sel.value ? ' class="active" aria-pressed="true"' : ' aria-pressed="false"') + '>' + esc(CURTOS[o.value] || o.value) + '</button>'; }).join('');
    g.querySelectorAll('[data-tipo]').forEach(function (b) {
      b.addEventListener('click', function () {
        sel.value = b.dataset.tipo; sel.dispatchEvent(new Event('change', { bubbles: true }));
        g.querySelectorAll('[data-tipo]').forEach(function (x) { var on = x === b; x.classList.toggle('active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      });
    });
  }
  function desenharJustEsq() {
    var s = st(), p = $('paJust'); if (!p) return; var esq = parte(p, 'esq'), calc = s.mesCalc, k = s.hoje && s.hoje.slice(0, 7);
    var dias = [];
    if (calc && calc.dias && s.ano && (s.ano + '-' + String(s.mes).padStart(2, '0')) === k) {
      calc.dias.forEach(function (x) {
        if (!x.d || x.key >= s.hoje) return;
        var stt = x.d.status || ''; if (stt === 'Falta' || stt === 'Marcação incompleta') dias.push({ key: x.key, st: stt });
      });
    }
    var livre = s.meuColab && window.regimeDe && window.regimeDe(s.meuColab).livre;
    esq.innerHTML = '<span class="pp-rot">Para justificar</span><div class="pp-tit">' + (dias.length ? (dias.length === 1 ? '1 dia' : dias.length + ' dias') : 'Tudo em dia') + '</div>' +
      (dias.length ? dias.slice(-6).reverse().map(function (d) {
        var dt = new Date(d.key + 'T12:00:00Z'), nd = dt.toLocaleDateString('pt-BR', { weekday: 'short', timeZone: 'UTC' }).replace('.', '');
        return '<div class="pa-item"><div class="q">' + esc(nd.charAt(0).toUpperCase() + nd.slice(1)) + ', ' + esc(window.dataBR(d.key).slice(0, 5)) + ' · ' + esc(d.st === 'Falta' ? 'falta' : 'marcação incompleta') + '<small>' + (d.st === 'Falta' ? 'Sem batida e sem abono' : 'Faltou uma batida') + '</small></div><button type="button" class="pa-mini ok" data-pa-dia="' + esc(d.key) + '" data-pa-st="' + esc(d.st) + '">Justificar</button></div>';
      }).join('') + '<div class="pa-nota">O botão já preenche o dia' + (livre ? '' : ' e o motivo') + '</div>'
        : '<div class="pa-vazio">Nenhuma falta nem marcação incompleta neste mês.</div>');
    esq.querySelectorAll('[data-pa-dia]').forEach(function (b) {
      b.addEventListener('click', function () {
        var d = $('jData'); if (d) { d.value = b.dataset.paDia; d.dispatchEvent(new Event('change', { bubbles: true })); }
        var sel = $('jTipo'); if (sel) { sel.value = b.dataset.paSt === 'Falta' ? 'Falta justificada (sem abono)' : 'Esqueci de bater o ponto'; sel.dispatchEvent(new Event('change', { bubbles: true })); }
        chipsJust(); var ds = $('jDesc'); if (ds) setTimeout(function () { try { ds.focus({ preventScroll: false }); } catch (e) { } }, 50);
      });
    });
  }
  function desenharJustDir() {
    var p = $('paJust'); if (!p) return; var dir = parte(p, 'dir');
    var cards = [].slice.call(document.querySelectorAll('#listaJust .card-linha')), cont = { pendente: 0, aprovada: 0, recusada: 0 }, k = (st().hoje || '').slice(0, 7);
    var itens = cards.map(function (c) {
      var b = c.querySelector('.topo b'), s2 = c.querySelector('.st'), stt = s2 ? s2.textContent.trim() : '', topo = c.querySelector('.topo>div');
      var data = b ? b.textContent.trim() : '', mesmoMes = /\d\d\/(\d\d)\/(\d{4})/.exec(data);
      if (mesmoMes && (mesmoMes[2] + '-' + mesmoMes[1]) === k && cont[stt] != null) cont[stt]++;
      return { data: data, tipo: topo ? topo.textContent.replace(data, '').replace(/^\s*·\s*/, '').trim() : '', st: stt };
    });
    var cls = { pendente: 'a', aprovada: 'v', recusada: 'r' }, nome = { pendente: 'Aguardando', aprovada: 'Aprovada', recusada: 'Recusada' };
    dir.innerHTML = '<span class="pp-rot">Minhas justificativas</span><div class="pp-tit">Este mês</div>' +
      '<div class="pp-l"><span>Aguardando</span><b>' + cont.pendente + '</b></div><div class="pp-l"><span>Aprovadas</span><b class="' + (cont.aprovada ? 'pa-pos' : '') + '">' + cont.aprovada + '</b></div><div class="pp-l"><span>Recusadas</span><b class="' + (cont.recusada ? 'pa-neg' : '') + '">' + cont.recusada + '</b></div>' +
      (itens.length ? itens.slice(0, 3).map(function (x) { return '<div class="pa-item"><div class="q">' + esc(x.data.slice(0, 5)) + '<small>' + esc(x.tipo) + '</small></div><span class="pa-pil ' + (cls[x.st] || '') + '">' + esc(nome[x.st] || x.st) + '</span></div>'; }).join('') : '<div class="pa-vazio">Nenhuma justificativa enviada.</div>');
  }

  /* ================= HOME OFFICE ================= */
  var HO = { mes: null, sel: [] };
  function montarHo() {
    var pane = $('aba-ho'); if (!pane || !ativo()) return;
    estilo(); document.documentElement.classList.add('pp-ativo');
    var form = pane.querySelector(':scope > .panel');
    var p = palco(pane, 'paHo', form);
    if (!montadas.ho) {
      montadas.ho = true;
      var frente = parte(p, 'frente');
      frente.innerHTML = '<div class="pp-tit">Pedir home office</div><div class="pp-sub">Toque no 1º dia e no último (ou só em um dia)</div><div class="pa-calnav" style="max-width:420px"><button type="button" class="pa-mini" data-pa-cm="-1" aria-label="Mês anterior">‹</button><span data-pa-cmt></span><button type="button" class="pa-mini" data-pa-cm="1" aria-label="Próximo mês">›</button></div><div class="pa-cal" data-pa-calsel style="max-width:420px"></div><div class="pp-sit" data-pa-hosel style="margin-top:6px"></div><div class="pa-frente-form" style="max-width:520px"></div>';
      if (form) { frente.querySelector('.pa-frente-form').appendChild(form); var b = $('hoEnviar'); if (b) { b.classList.add('pa-btn'); forte(b); } }
      frente.querySelectorAll('[data-pa-cm]').forEach(function (b) { b.addEventListener('click', function () { HO.mes = somaMes(HO.mes, +b.dataset.paCm); calSel(); }); });
      ['hoData', 'hoAte'].forEach(function (id) { var el = $(id); if (el) el.addEventListener('change', function () { HO.sel = [$('hoData').value, $('hoAte').value].filter(Boolean); calSel(); }); });
      var lista = $('listaHo'), tit = lista && lista.previousElementSibling;
      recolhivel(pane, 'paHoTodos', 'Todos os meus pedidos', 'Com a resposta de cada um', [tit && !tit.classList.contains('pp-palco') ? tit : null, lista], p);
      vigiar(lista, desenharHoLados, 'ho');
    }
    // perto do fim do mês, o calendário já abre no mês seguinte (os dias de agora quase todos passaram)
    if (!HO.mes) { var hj = st().hoje || ''; HO.mes = hj.slice(0, 7); if (hj && diasDoMes(HO.mes) - (+hj.slice(8, 10)) < 5) HO.mes = somaMes(HO.mes, 1); }
    calSel(); desenharHoLados();
  }
  function somaMes(k, n) { var p = k.split('-').map(Number), d = new Date(Date.UTC(p[0], p[1] - 1 + n, 1)); return d.toISOString().slice(0, 7); }
  function nomeMesCurto(k) { var p = k.split('-').map(Number); return ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'][p[1] - 1] + ' de ' + p[0]; }
  function diasDoMes(k) { var p = k.split('-').map(Number); return new Date(Date.UTC(p[0], p[1], 0)).getUTCDate(); }
  function cabCal() { return ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(function (d) { return '<span>' + d + '</span>'; }).join(''); }
  function calSel() {
    var box = document.querySelector('#paHo [data-pa-calsel]'); if (!box) return;
    var k = HO.mes, s = st(), pri = new Date(k + '-01T12:00:00Z').getUTCDay(), n = diasDoMes(k), a = HO.sel[0] || '', b = HO.sel[1] || a, h = cabCal();
    document.querySelector('#paHo [data-pa-cmt]').textContent = nomeMesCurto(k);
    document.querySelector('#paHo [data-pa-cm="-1"]').disabled = k <= (s.hoje || '').slice(0, 7);
    for (var i = 0; i < pri; i++) h += '<i></i>';
    for (var d = 1; d <= n; d++) {
      var key = k + '-' + String(d).padStart(2, '0'), w = (pri + d - 1) % 7, cl = [];
      if (w === 0 || w === 6) cl.push('fds'); if (key === s.hoje) cl.push('hj'); if (key < s.hoje) cl.push('pass'); if (a && key >= a && key <= b) cl.push('sel');
      h += key < s.hoje ? '<i class="' + cl.join(' ') + '">' + d + '</i>' : '<button type="button" class="' + cl.join(' ') + '" data-pa-k="' + key + '" aria-label="' + esc(window.dataBR(key)) + '"' + (cl.indexOf('sel') >= 0 ? ' aria-pressed="true"' : '') + '>' + d + '</button>';
    }
    box.innerHTML = h;
    box.querySelectorAll('[data-pa-k]').forEach(function (bt) {
      bt.addEventListener('click', function () {
        var key = bt.dataset.paK;
        if (HO.sel.length !== 1 || key < HO.sel[0]) HO.sel = [key]; else HO.sel = key === HO.sel[0] ? [key] : [HO.sel[0], key];
        var di = $('hoData'), at = $('hoAte'); if (di) di.value = HO.sel[0]; if (at) at.value = HO.sel[1] || '';
        calSel();
      });
    });
    var t = document.querySelector('#paHo [data-pa-hosel]');
    if (!a) t.textContent = 'Escolha os dias no calendário';
    else { var nd = 0, x = a; while (x <= b && nd < 400) { var wd = new Date(x + 'T12:00:00Z').getUTCDay(); if (wd > 0 && wd < 6) nd++; x = new Date(new Date(x + 'T12:00:00Z').getTime() + 864e5).toISOString().slice(0, 10); }
      t.textContent = (b > a ? window.dataBR(a).slice(0, 5) + ' a ' + window.dataBR(b).slice(0, 5) : window.dataBR(a).slice(0, 5)) + ' · ' + nd + (nd === 1 ? ' dia útil' : ' dias úteis'); }
  }
  function lerPedidosHo() {
    return [].slice.call(document.querySelectorAll('#listaHo .card-linha')).map(function (c) {
      var b = c.querySelector('.topo b'), s2 = c.querySelector('.st'), per = b ? b.textContent.trim() : '', m = per.match(/(\d\d)\/(\d\d)\/(\d{4})/g) || [];
      var k = m.map(function (x) { var p = x.split('/'); return p[2] + '-' + p[1] + '-' + p[0]; });
      var subs = [].slice.call(c.querySelectorAll('.sub')).map(function (x) { return x.textContent.trim(); });
      return { per: per, ini: k[0], fim: k[1] || k[0], st: s2 ? s2.textContent.trim() : '', sub: subs[0] || '' };
    });
  }
  function desenharHoLados() {
    var p = $('paHo'); if (!p) return; var s = st(), L = lerPedidosHo(), esq = parte(p, 'esq'), dir = parte(p, 'dir'), k = (s.hoje || '').slice(0, 7);
    var marca = {}; L.forEach(function (x) { if (!x.ini) return; var d = x.ini; while (d <= x.fim) { marca[d] = x.st; d = new Date(new Date(d + 'T12:00:00Z').getTime() + 864e5).toISOString().slice(0, 10); } });
    var pri = new Date(k + '-01T12:00:00Z').getUTCDay(), n = diasDoMes(k), h = cabCal();
    for (var i = 0; i < pri; i++) h += '<i></i>';
    for (var d = 1; d <= n; d++) { var key = k + '-' + String(d).padStart(2, '0'), w = (pri + d - 1) % 7, cl = [];
      if (w === 0 || w === 6) cl.push('fds'); if (key === s.hoje) cl.push('hj'); var m = marca[key]; if (m === 'aprovado') cl.push('ap'); else if (m === 'pendente') cl.push('ag'); else if (m === 'rejeitado') cl.push('rj');
      h += '<i class="' + cl.join(' ') + '">' + d + '</i>'; }
    esq.innerHTML = '<span class="pp-rot">' + esc(nomeMesCurto(k).replace(/ de \d+$/, '')) + '</span><div class="pp-tit">Meus dias</div><div class="pa-cal">' + h + '</div>' +
      '<div class="pa-leg"><span><i style="background:color-mix(in srgb,var(--success) 40%,transparent)"></i>Aprovado</span><span><i style="background:color-mix(in srgb,var(--warning) 40%,transparent)"></i>Aguardando</span><span><i style="background:color-mix(in srgb,var(--danger) 32%,transparent)"></i>Recusado</span></div>';
    var cls = { pendente: 'a', aprovado: 'v', rejeitado: 'r' }, nome = { pendente: 'Aguardando', aprovado: 'Aprovado', rejeitado: 'Recusado' };
    var ano = (s.hoje || '').slice(0, 4), noAno = L.filter(function (x) { return x.ini && x.ini.slice(0, 4) === ano; }).length;
    dir.innerHTML = '<span class="pp-rot">Meus pedidos</span><div class="pp-tit">' + (noAno === 1 ? '1 no ano' : noAno + ' no ano') + '</div>' +
      (L.length ? L.slice(0, 4).map(function (x) { return '<div class="pa-item"><div class="q">' + esc(x.per.replace(/\/\d{4}/g, '')) + '<small>' + esc(x.sub) + '</small></div><span class="pa-pil ' + (cls[x.st] || '') + '">' + esc(nome[x.st] || x.st) + '</span></div>'; }).join('') : '<div class="pa-vazio">Nenhum pedido ainda.</div>');
  }

  /* ================= BANCO DE HORAS ================= */
  function montarBanco() {
    var pane = $('aba-banco'); if (!pane || !ativo()) return;
    estilo(); document.documentElement.classList.add('pp-ativo');
    var tool = pane.querySelector(':scope > .toolbar'); if (tool) tool.classList.add('pa-centro'); esconder(['pdfBanco', 'bhInfo']);
    var p = palco(pane, 'paBanco', tool ? tool.nextSibling : null);
    if (!montadas.banco) {
      montadas.banco = true;
      var q = document.createElement('div'); q.className = 'pp-q'; q.textContent = 'Saldo de cada um';
      var g = document.createElement('div'); g.id = 'paBancoGraf'; g.className = 'pa-cx';
      pane.insertBefore(q, p.nextSibling); pane.insertBefore(g, q.nextSibling);
      var tab = pane.querySelector(':scope > .tabela-wrap'), regras = [].slice.call(pane.children).filter(function (x) { return x.tagName === 'P' || (x.classList && x.classList.contains('sub') && x !== tool); });
      var w = recolhivel(pane, 'paBancoTab', 'Tabela do fechamento', 'Anterior, 1º ao fechamento, total, descontar, compensar, transportar', [tab], g);
      if (regras.length) recolhivel(pane, 'paBancoRegras', 'Como funciona o banco de horas', 'As regras da planilha', regras, w);
      vigiar($('tbBanco'), desenharBanco, 'banco');
    }
    desenharBanco();
  }
  function desenharBanco() {
    var s = st(), p = $('paBanco'); if (!p || !s.bh || !window.mesK) return;
    var k = window.mesK(s.bh.ano, s.bh.mes), fech = window.fechKeyDe(k), ant = window.mesAnterior(k), lista = [], fechou = false, n = 0;
    (s.colabsPonto || []).forEach(function (c) {
      if (!window.colabComBanco(c)) return; n++;
      var b = window.bancoDe(c.id, k);
      if (b && window.dataLocalDe(b.fechado_em) >= fech) { fechou = true; lista.push({ c: c, v: b.saldo_total || 0, desc: b.descontar || 0, comp: b.compensar || 0, fech: true }); }
      else { var a = window.mesConta(ant) ? window.bancoDe(c.id, ant) : null; lista.push({ c: c, v: a && a.transportar != null ? a.transportar : 0, fech: false }); }
    });
    var total = lista.reduce(function (t, x) { return t + x.v; }, 0), deve = lista.filter(function (x) { return x.v < 0; }).sort(function (a, b) { return a.v - b.v; }), tem = lista.filter(function (x) { return x.v > 0; }).sort(function (a, b) { return b.v - a.v; });
    var rot = fechou ? 'saldo no fechamento' : 'trazido do mês anterior', fimMes = window.dataBR(window.fimKeyDe(k)).slice(0, 5);
    var item = function (x, neg) { return '<div class="pa-item pa-clica" role="button" tabindex="0" data-pa-bd="' + esc(x.c.id) + '" title="Ver os dias de ' + esc(x.c.nome) + '"><span class="pa-av">' + esc(iniciais(x.c.nome)) + '</span><div class="q">' + esc(x.c.nome) + '<small>' + (x.fech ? (neg ? 'Desconta na folha' : 'Compensar até ' + fimMes) : 'Trazido do mês anterior') + '</small></div><b class="v ' + (neg ? 'pa-neg' : 'pa-pos') + '">' + hmSinal(x.v) + '</b></div>'; };
    var mx = Math.max(60, Math.max.apply(null, lista.map(function (x) { return Math.abs(x.v); }).concat([0])));
    var btnF = $('bhFechar'), podeF = btnF && btnF.style.display !== 'none';
    parte(p, 'esq').innerHTML = '<span class="pp-rot">Devem horas</span><div class="pp-tit">' + (deve.length ? deve.length + (deve.length === 1 ? ' pessoa' : ' pessoas') : 'Ninguém') + '</div>' + (deve.map(function (x) { return item(x, true); }).join('') || '<div class="pa-vazio">Ninguém com saldo negativo.</div>');
    parte(p, 'dir').innerHTML = '<span class="pp-rot">Têm horas</span><div class="pp-tit">' + (tem.length ? tem.length + (tem.length === 1 ? ' pessoa' : ' pessoas') : 'Ninguém') + '</div>' + (tem.map(function (x) { return item(x, false); }).join('') || '<div class="pa-vazio">Ninguém com saldo positivo.</div>');
    var frente = parte(p, 'frente');
    frente.innerHTML = '<div class="pp-topo"><span>Fechamento ' + esc(window.dataBR(fech).slice(0, 5)) + '</span><span>Transporte ' + esc(window.dataBR(window.diaSeguinte(window.fimKeyDe(k))).slice(0, 5)) + '</span></div>' +
      '<div class="pp-tit">Banco da equipe</div>' + anel(mx ? Math.min(1, Math.abs(total) / (mx * Math.max(1, lista.length))) : 0, hmSinal(total), rot) +
      '<div class="pp-sit"><i class="' + (fechou ? '' : 'pausa') + '"></i>' + (fechou ? 'Mês fechado' : (window.mesConta(k) ? 'Fecha no dia ' + esc(window.dataBR(fech).slice(0, 5)) : 'Antes do início da contagem')) + '</div>' +
      '<div class="pp-sub">' + n + (n === 1 ? ' pessoa' : ' pessoas') + ' com banco de horas · horário livre fica de fora</div>' +
      '<button type="button" class="pa-btn" data-pa-pdf>Folha de ponto de todos (PDF)</button>' + (podeF ? '<div class="pp-outra"><button type="button" class="pa-mini" data-pa-fech>' + esc(btnF.textContent) + '</button></div>' : '');
    frente.querySelector('[data-pa-pdf]').addEventListener('click', function () { apertar('pdfBanco'); }); fortes(frente);
    var f = frente.querySelector('[data-pa-fech]'); if (f) f.addEventListener('click', function () { apertar('bhFechar'); });
    $('paBancoGraf').innerHTML = lista.slice().sort(function (a, b) { return b.v - a.v; }).map(function (x) {
      return '<div class="pa-div pa-clica" role="button" tabindex="0" data-pa-bd="' + esc(x.c.id) + '" title="Ver os dias de ' + esc(x.c.nome) + '"><span>' + esc(x.c.nome) + '</span><span class="n">' + (x.v < 0 ? '<i style="width:' + (-x.v / mx * 100).toFixed(1) + '%"></i>' : '') + '</span><span class="p">' + (x.v > 0 ? '<i style="width:' + (x.v / mx * 100).toFixed(1) + '%"></i>' : '') + '</span><span class="v ' + (x.v < 0 ? 'pa-neg' : x.v > 0 ? 'pa-pos' : '') + '">' + hmSinal(x.v) + '</span></div>';
    }).join('') || '<div class="pa-vazio">Ninguém com banco de horas.</div>';
    // 31/12/2026 (Dr. Victor): clicar no colaborador abre os dias em que ele fez hora a mais ou a menos
    [p, $('paBancoGraf')].forEach(function (raiz) {
      if (!raiz) return;
      raiz.querySelectorAll('[data-pa-bd]').forEach(function (el) {
        var abrir = function () { var c = (s.colabsPonto || []).find(function (x) { return String(x.id) === el.dataset.paBd; }); if (c) BD.abrir(c, k); };
        el.addEventListener('click', abrir); el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); } });
      });
    });
    var tb = $('tbBanco');
    if (tb && !tb._paBd) { tb._paBd = 1; tb.addEventListener('click', function (e) {
      if (e.target.closest('button,a,input,select')) return; var tr = e.target.closest('tr'); if (!tr) return;
      var nome = ((tr.children[0] || {}).textContent || '').trim(), s2 = st(), k2 = window.mesK(s2.bh.ano, s2.bh.mes);
      var c = (s2.colabsPonto || []).find(function (x) { return nome && nome.indexOf(String(x.nome)) === 0; }); if (c) BD.abrir(c, k2);
    }); }
  }

  /* ---------- detalhe dos dias do banco de horas (janela de detalhe, presa no alto) ---------- */
  var BD = { c: null, k: null, dias: null, periodo: 'fech', tipo: 'todos', zerados: false };
  BD.abrir = async function (c, k) {
    BD.c = c; BD.k = k; BD.dias = null; BD.periodo = 'fech'; BD.tipo = 'todos';
    try { BD.zerados = localStorage.getItem('saga-ponto-bd-zerados') === '1'; } catch (e) {}
    var m = $('paBdModal');
    if (!m) {
      m = document.createElement('div'); m.className = 'modal-overlay pa-bd-ov'; m.id = 'paBdModal';
      m.innerHTML = '<div class="modal" style="max-width:1080px"><div class="modal-head"><div><h2 id="paBdNome"></h2><p id="paBdSub"></p></div><button class="modal-close" type="button" data-pa-bd-fechar aria-label="Fechar">✕</button></div>' +
        '<div class="modal-body"><div class="pa-bd-barra"><label>Período <select id="paBdPer"></select></label>' +
        '<div class="pills" id="paBdTipo" role="tablist" aria-label="Quais dias"><button class="pill active" data-t="todos" type="button">Todos</button><button class="pill" data-t="pos" type="button">Só positivos</button><button class="pill" data-t="neg" type="button">Só negativos</button></div>' +
        '<label class="pa-bd-chk"><input type="checkbox" id="paBdZer"> Mostrar os dias zerados</label></div>' +
        '<div id="paBdNums" class="pa-bd-nums"></div><div id="paBdLista"></div></div>' +
        '<div class="modal-foot"><button class="btn-secondary" type="button" id="paBdPdf">Salvar em PDF</button><button class="btn-secondary" type="button" data-pa-bd-fechar>Fechar</button></div></div>';
      document.body.appendChild(m);
      m.querySelectorAll('[data-pa-bd-fechar]').forEach(function (b) { b.addEventListener('click', function () { window.fecharModal('paBdModal'); }); });
      m.addEventListener('click', function (e) { if (e.target === m) window.fecharModal('paBdModal'); });
      $('paBdPer').addEventListener('change', function () { BD.periodo = this.value; BD.desenhar(); });
      m.querySelectorAll('#paBdTipo .pill').forEach(function (b) { b.addEventListener('click', function () { BD.tipo = b.dataset.t; m.querySelectorAll('#paBdTipo .pill').forEach(function (x) { x.classList.toggle('active', x === b); }); BD.desenhar(); }); });
      $('paBdZer').addEventListener('change', function () { BD.zerados = this.checked; try { localStorage.setItem('saga-ponto-bd-zerados', this.checked ? '1' : '0'); } catch (e) {} BD.desenhar(); });
      $('paBdPdf').addEventListener('click', function () { BD.pdf(); });
    }
    m.querySelectorAll('#paBdTipo .pill').forEach(function (x) { x.classList.toggle('active', x.dataset.t === 'todos'); });
    $('paBdZer').checked = BD.zerados;
    var a = +k.slice(0, 4), mm = +k.slice(5, 7), fech = window.fechKeyDe(k), fim = window.fimKeyDe(k);
    var NM = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    $('paBdNome').textContent = c.nome;
    $('paBdSub').textContent = 'Banco de horas · ' + NM[mm - 1] + ' de ' + a;
    $('paBdPer').innerHTML = '<option value="fech">Fechamento: ' + window.dataBR(k + '-01').slice(0, 5) + ' a ' + window.dataBR(fech).slice(0, 5) + '</option>' +
      (fech < fim ? '<option value="depois">Depois do fechamento: ' + window.dataBR(window.diaSeguinte(fech)).slice(0, 5) + ' a ' + window.dataBR(fim).slice(0, 5) + ' (vai para o mês seguinte)</option>' : '') +
      '<option value="mes">Mês inteiro</option>';
    $('paBdNums').innerHTML = ''; $('paBdLista').innerHTML = '<div class="pa-vazio">Carregando os dias…</div>';
    window.abrirModal('paBdModal');
    try { var calc = await window.dadosMes(c, a, mm); if (BD.c !== c) return; BD.dias = calc.dias || []; BD.desenhar(); }
    catch (e) { $('paBdLista').innerHTML = '<div class="pa-erro-bd">Não deu para ler os dias: ' + esc((window.sagaErroBanco ? window.sagaErroBanco(e) : (e && e.message)) || 'erro') + '</div>'; }
  };
  BD.faixa = function () { var k = BD.k, fech = window.fechKeyDe(k), fim = window.fimKeyDe(k); return BD.periodo === 'depois' ? [window.diaSeguinte(fech), fim] : BD.periodo === 'mes' ? [k + '-01', fim] : [k + '-01', fech]; };
  BD.motivo = function (x) {
    var d = x.d, m = [];
    if (x.sit === 'Sem controle') return 'Sem controle (antes do início da contagem)';
    if (['Dia útil', 'Sábado', 'Domingo'].indexOf(x.sit) < 0 && x.sit) m.push(x.sit);
    if (d.falta) m.push('Falta'); if (d.incompleta) m.push('Marcação incompleta');
    (d.ocorr || []).forEach(function (o) { if (m.indexOf(o) < 0) m.push(o); });
    if (d.status === 'Abonado' && m.indexOf('Abonado') < 0) m.push('Abonado');
    if (!m.length && d.saldo > 0) m.push('Hora a mais');
    if (!m.length && d.saldo < 0) m.push('Hora a menos');
    if (x.observacao) m.push(x.observacao);
    return m.join(' · ');
  };
  BD.linhas = function () {
    var f = BD.faixa(), dias = (BD.dias || []).filter(function (x) { return x.key >= f[0] && x.key <= f[1] && x.key <= (st().hoje || '9999'); });
    return dias.filter(function (x) {
      var v = x.d.saldo || 0;
      if (BD.tipo === 'pos' && !(v > 0)) return false; if (BD.tipo === 'neg' && !(v < 0)) return false;
      if (!BD.zerados && !v && x.sit !== 'Sem controle') return false;
      if (!BD.zerados && x.sit === 'Sem controle' && !x.d.trab) return false;
      return true;
    });
  };
  BD.desenhar = function () {
    if (!BD.dias) return;
    var PC = window.PontoCalculo, k = BD.k, f = BD.faixa(), c = BD.c;
    var todos = BD.dias.filter(function (x) { return x.key >= f[0] && x.key <= f[1]; });
    var pos = 0, neg = 0; todos.forEach(function (x) { var v = x.d.saldo || 0; if (v > 0) pos += v; else neg += v; });
    var soma = PC.somarPeriodo(BD.dias, f[0], f[1]).saldo;
    var ant = window.mesAnterior(k), b = window.mesConta(ant) ? window.bancoDe(c.id, ant) : null, trazido = b && b.transportar != null ? b.transportar : 0;
    var num = function (r, v, cl) { return '<div class="' + (cl || '') + '"><span>' + r + '</span><b class="' + (v < 0 ? 'pa-neg' : v > 0 ? 'pa-pos' : '') + '">' + hmSinal(v) + '</b></div>'; };
    $('paBdNums').innerHTML = (BD.periodo === 'fech' ? num('Trazido do mês anterior', trazido) : '') + num('Saldo do período', soma, 'forte') + num('Total positivo', pos) + num('Total negativo', neg) +
      (BD.periodo === 'fech' ? num('Saldo total (anterior + período)', trazido + soma, 'forte') : '');
    var ls = BD.linhas();
    if (!ls.length) { $('paBdLista').innerHTML = '<div class="pa-vazio">' + (BD.tipo === 'pos' ? 'Nenhum dia com hora a mais neste período.' : BD.tipo === 'neg' ? 'Nenhum dia com hora a menos neste período.' : 'Nenhum dia com saldo neste período.') + '</div>'; return; }
    var DS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
    $('paBdLista').innerHTML = '<div class="tabela-wrap"><table class="pa-bd-tab"><thead><tr><th>Dia</th><th class="c">Previsto</th><th class="c">Trabalhado</th><th class="c">Saldo do dia</th><th>Motivo</th><th>Batidas</th></tr></thead><tbody>' +
      ls.map(function (x) {
        var d = x.d, v = d.saldo || 0, mk = x.mk || [], bt = mk.filter(function (y) { return y !== null; }).map(function (y) { return PC.hhmmRelogio(y); }).join(' · ');
        var sc = x.sit === 'Sem controle';
        return '<tr' + (sc ? ' class="pa-bd-sc"' : '') + '><td><b>' + window.dataBR(x.key).slice(0, 5) + '</b> <span class="mini">' + DS[PC.diaSemana(x.key)] + '</span></td><td class="c">' + (d.carga ? PC.hhmm(d.carga) : '-') + '</td><td class="c">' + (d.trab ? PC.hhmm(d.trab) : '-') + '</td>' +
          '<td class="c"><b class="' + (sc ? '' : v < 0 ? 'pa-neg' : v > 0 ? 'pa-pos' : '') + '">' + (sc ? 'não conta' : v ? hmSinal(v) : '0h00') + '</b></td><td>' + esc(BD.motivo(x)) + '</td><td class="mini">' + esc(bt || '-') + '</td></tr>';
      }).join('') + '</tbody></table></div><div class="mini pa-bd-nota">Saldo do dia: o que passou ou faltou da carga prevista, pelo mesmo cálculo do banco de horas. Sinal + é hora a mais; − é hora a menos.</div>';
  };
  BD.pdf = function () {
    if (!window.SagaPdf || !BD.dias) return;
    var lista = $('paBdLista').innerHTML, nums = $('paBdNums').innerText.split('\n').filter(Boolean);
    var per = $('paBdPer').options[$('paBdPer').selectedIndex].text, tipo = BD.tipo === 'pos' ? ' · só positivos' : BD.tipo === 'neg' ? ' · só negativos' : '';
    var kp = []; for (var i = 0; i + 1 < nums.length; i += 2) kp.push('<div><span>' + esc(nums[i]) + '</span><b>' + esc(nums[i + 1]) + '</b></div>');
    var tab = $('paBdLista').querySelector('table'); var t = tab ? tab.outerHTML.replace('class="pa-bd-tab"', 'class="tab"') : '<p>' + esc($('paBdLista').innerText) + '</p>';
    window.SagaPdf.imprimir({ titulo: 'Banco de horas · ' + BD.c.nome, subtitulo: per + tipo, arquivo: 'Banco de horas - ' + BD.c.nome + ' - ' + BD.k, paginas: ['<div class="kpis">' + kp.join('') + '</div>' + t] });
  };

  /* ================= RELATÓRIOS DO PONTO ================= */
  function montarRelPonto() {
    var c = $('prConteudo'); if (!c || !ativo()) return;
    estilo(); document.documentElement.classList.add('pp-ativo');
    var barra = document.querySelector('#aba-relponto .pr-barra'); if (barra) barra.style.justifyContent = 'center';
    if (!montadas.relponto) { montadas.relponto = true; vigiar(c, refazerRelPonto, 'relponto'); }
    refazerRelPonto();
  }
  var refazendo = false;
  function refazerRelPonto() {
    var c = $('prConteudo'); if (!c || refazendo) return;
    if (c.querySelector(':scope > .pa-palco')) return; // já arrumado
    var kpis = c.querySelector(':scope > .kpis'); if (!kpis) return;
    refazendo = true;
    try {
      var cab = c.querySelector(':scope > .pr-cab'), titulo = cab ? (cab.querySelector('h3') || {}).textContent : '', sub = cab ? (cab.querySelector('.sub') || {}).textContent : '';
      var ks = [].slice.call(kpis.children).map(function (d) { return { r: (d.querySelector('span') || {}).textContent || '', v: (d.querySelector('b') || {}).textContent || '', ruim: d.classList.contains('ruim') }; });
      // seções: título (.secao) e o que vem depois dele
      var secoes = [], atual = null;
      [].slice.call(c.children).forEach(function (el) {
        if (el === kpis || el === cab) return;
        if (el.classList.contains('secao')) { atual = { t: el.textContent.trim(), tit: el, els: [] }; secoes.push(atual); }
        else if (atual) atual.els.push(el);
      });
      var at = secoes.find(function (x) { return /aten/i.test(x.t); }), pend = secoes.find(function (x) { return /pend|sem abono/i.test(x.t); }); // no fechamento o quadro se chama "Dias do período sem abono"
      var p = document.createElement('div'); p.className = 'pp-palco pa-palco';
      p.innerHTML = '<div class="pp-lado pp-esq pa-esqdir"></div><section class="pp-frente"></section><div class="pp-lado pp-dir pa-esqdir"></div>';
      var k0 = ks[0] || { r: '', v: '' }, m = /^(\d+)\s*de\s*(\d+)$/.exec(k0.v.trim());
      var frente = p.querySelector('.pp-frente');
      frente.innerHTML = '<div class="pp-tit">' + esc(titulo) + '</div><div class="pp-sub">' + esc(sub) + '</div>' + anel(m ? (+m[2] ? +m[1] / +m[2] : 0) : 1, k0.v, k0.r) +
        ks.slice(1).map(function (k) { return '<div class="pp-l" style="max-width:340px"><span>' + esc(k.r.charAt(0).toUpperCase() + k.r.slice(1)) + '</span><b class="' + (k.ruim ? 'pa-neg' : '') + '">' + esc(k.v) + '</b></div>'; }).join('') +
        '<button type="button" class="pa-btn" data-pa-pdf>Salvar em PDF</button><div class="pp-outra">O mesmo conteúdo do e-mail</div>';
      frente.querySelector('[data-pa-pdf]').addEventListener('click', function () { apertar('prPdf'); }); fortes(frente);
      var esq = p.querySelector('.pp-esq'), dir = p.querySelector('.pp-dir');
      esq.innerHTML = '<span class="pp-rot">Pontos de atenção</span>';
      if (at) at.els.forEach(function (e) { esq.appendChild(e); }); else esq.insertAdjacentHTML('beforeend', '<div class="pa-vazio">Nada fora do normal.</div>');
      dir.innerHTML = '<span class="pp-rot">' + esc(pend ? pend.t.charAt(0) + pend.t.slice(1).toLowerCase() : 'Pendências') + '</span>';
      if (pend) pend.els.forEach(function (e) { if (!e.matches('p.pr-texto, .pr-texto')) dir.appendChild(e); }); // o texto de regras fica embaixo, com os outros avisos else dir.insertAdjacentHTML('beforeend', '<div class="pa-vazio">Nenhuma pendência neste período.</div>');
      [at, pend].forEach(function (x) { if (x) x.tit.remove(); });
      kpis.style.display = 'none';
      c.insertBefore(p, c.firstChild); c.classList.add('pa-feito');
      var ref = p;
      secoes.filter(function (x) { return x !== at && x !== pend; }).forEach(function (x, i) {
        var w = recolhivel(c, 'paRel' + i, x.t.charAt(0) + x.t.slice(1).toLowerCase(), '', [x.tit].concat(x.els), ref);
        x.tit.style.display = 'none';
        if (i === 0) { w.classList.add('aberto'); w.querySelector('.pp-rec-corpo').hidden = false; w.querySelector('button').setAttribute('aria-expanded', 'true'); }
        ref = w;
      });
    } finally { refazendo = false; }
  }

  /* ================= ACESSOS ================= */
  function montarAcessos() {
    var pane = $('aba-acessos'); if (!pane || !ativo()) return;
    estilo(); document.documentElement.classList.add('pp-ativo');
    var tool = pane.querySelector(':scope > .toolbar'); if (tool) tool.classList.add('pa-centro'); esconder(['acResumo']);
    var p = palco(pane, 'paAcessos', tool ? tool.nextSibling : null);
    if (!montadas.acessos) {
      montadas.acessos = true;
      var resto = [].slice.call(pane.children).filter(function (x) { return x !== tool && x !== p; });
      // 1ª tabela (entradas) e as de internets/computadores, cada uma no seu bloco
      var tabs = resto.filter(function (x) { return x.classList.contains('tabela-wrap'); });
      var antesTab1 = resto.slice(0, resto.indexOf(tabs[0]));
      var w1 = recolhivel(pane, 'paAcEntradas', 'Tabela de entradas', 'Como entrou, aparelho, IP e outras entradas do dia', antesTab1.concat([tabs[0]]), p);
      var depois = resto.slice(resto.indexOf(tabs[0]) + 1);
      recolhivel(pane, 'paAcRedes', 'Internets e computadores', 'Autorizar, tirar autorização, apelidos', depois, w1);
      vigiar($('tbAcessos'), desenharAcessos, 'acessos'); vigiar($('tbApIps'), desenharAcessos, 'apips'); if ($('tbApLiberadas')) vigiar($('tbApLiberadas'), desenharAcessos, 'aplib'); vigiar($('tbAparelhos'), desenharAcessos, 'aparelhos');
    }
    desenharAcessos();
  }
  function desenharAcessos() {
    var p = $('paAcessos'); if (!p) return;
    var linhas = [].slice.call(document.querySelectorAll('#tbAcessos tr')).filter(function (tr) { return tr.children.length >= 4 && !tr.classList.contains('dia-sep'); });
    var gente = linhas.map(function (tr) {
      var td = tr.children, nome = (td[0].querySelector('.cli') || td[0]).textContent.trim(), ent = td[1].textContent.trim(), pt = td[2].textContent.trim(), dif = td[3].textContent.trim();
      var ok = /^\d\d:\d\d/.test(ent), mins = 0; if (ok && /^\d\d:\d\d/.test(pt)) { var a = ent.split(':'), b = pt.split(':'); mins = Math.abs((+b[0] * 60 + +b[1]) - (+a[0] * 60 + +a[1])); }
      return { nome: nome, ent: ok ? ent.slice(0, 5) : '', pt: /^\d\d:\d\d/.test(pt) ? pt.slice(0, 5) : '', dif: dif, mins: mins, barrado: !!td[0].querySelector('.ac-recusa') };
    });
    var modo7 = !!document.querySelector('#acModo .pill.active[data-modo="7"]');
    var entraram = gente.filter(function (g) { return g.ent; }).length, total = gente.length;
    var resumo = ($('acResumo') || {}).textContent || '';
    var foraIp = linhas.filter(function (tr) { return /fora/i.test((tr.children[6] || {}).textContent || ''); }).length;
    var naoEntrou = gente.filter(function (g) { return !g.ent; });
    var frente = parte(p, 'frente');
    var dataTxt = ($('acData') && $('acData').value) ? window.dataBR($('acData').value).slice(0, 5) : '';
    frente.innerHTML = '<div class="pp-topo"><span>' + (modo7 ? 'Últimos 7 dias até ' : '') + esc(dataTxt) + '</span><span>Atualiza sozinha</span></div><div class="pp-tit">' + (modo7 ? 'Entradas no sistema' : 'Entradas do dia') + '</div>' +
      (modo7 ? '<div class="pp-saldo">' + linhas.length + '</div><div class="pp-sub">linhas de entrada na semana</div>' : anel(total ? entraram / total : 0, entraram + ' de ' + total, 'entraram')) +
      '<div class="pp-sit"><i class="' + (foraIp ? 'pausa' : '') + '"></i>' + (foraIp ? foraIp + (foraIp === 1 ? ' entrada por internet de fora' : ' entradas por internet de fora') : 'Ninguém por internet de fora') + '</div>' +
      '<div class="pp-sub">' + (naoEntrou.length && !modo7 ? esc(naoEntrou.length === 1 ? naoEntrou[0].nome + ' ainda não entrou' : naoEntrou.length + ' pessoas ainda não entraram') : esc(resumo.split(' · ').slice(-1)[0] || '')) + '</div>' +
      '<button type="button" class="pa-btn" data-pa-modo>' + (modo7 ? 'Ver só o dia' : 'Ver os últimos 7 dias') + '</button>';
    fortes(frente); frente.querySelector('[data-pa-modo]').addEventListener('click', function () { var b = document.querySelector('#acModo .pill[data-modo="' + (modo7 ? 'dia' : '7') + '"]'); if (b) b.click(); });
    var cmp = gente.filter(function (g) { return g.ent && g.pt; }).sort(function (a, b) { return b.mins - a.mins; });
    parte(p, 'esq').innerHTML = '<span class="pp-rot">Entrou × bateu o ponto</span><div class="pp-tit">Maior diferença primeiro</div>' +
      (cmp.slice(0, 6).map(function (g) { var cl = g.mins >= 20 ? 'r' : g.mins >= 10 ? 'a' : ''; return '<div class="pa-item"><span class="pa-av">' + esc(iniciais(g.nome)) + '</span><div class="q">' + esc(g.nome) + '<small>Entrou ' + esc(g.ent) + ' · bateu ' + esc(g.pt) + '</small></div><span class="pa-pil ' + cl + '">' + (g.mins ? g.mins + ' min' : 'junto') + '</span></div>'; }).join('') ||
        '<div class="pa-vazio">Ninguém entrou e bateu o ponto ainda.</div>') +
      (gente.some(function (g) { return g.barrado; }) ? '<div class="pa-nota pa-neg">Houve tentativa barrada: veja a tabela de entradas</div>' : '');
    var ips = [].slice.call(document.querySelectorAll('#tbApIps tr')).filter(function (tr) { return tr.children.length > 2; });
    var aps = [].slice.call(document.querySelectorAll('#tbAparelhos tr')).filter(function (tr) { return tr.children.length > 2; });
    var auto = function (tr) { return !/não autoriz/i.test((tr.children[1] || {}).textContent || ''); };
    var libs = [].slice.call(document.querySelectorAll('#tbApLiberadas tr')).filter(function (tr) { return tr.children.length > 2; }).length;
    var ipNovo = ips.filter(function (tr) { return !auto(tr); }).length, apNovo = aps.filter(function (tr) { return !auto(tr); }).length;
    parte(p, 'dir').innerHTML = '<span class="pp-rot">Internets e computadores</span><div class="pp-tit">' + (ipNovo || apNovo ? 'Há o que conferir' : 'Tudo autorizado') + '</div>' +
      '<div class="pp-l"><span>Internets liberadas</span><b>' + libs + '</b></div><div class="pp-l"><span>Internets ainda não liberadas</span><b class="' + (ipNovo ? 'pa-neg' : '') + '">' + ipNovo + '</b></div>' +
      '<div class="pp-l"><span>Computadores</span><b>' + aps.length + '</b></div><div class="pp-l"><span>Computadores sem autorização</span><b class="' + (apNovo ? 'pa-neg' : '') + '">' + apNovo + '</b></div>' +
      '<div class="pa-nota"><button type="button" class="pa-mini ok" data-pa-este>Autorizar este computador</button></div>';
    parte(p, 'dir').querySelector('[data-pa-este]').addEventListener('click', function () { apertar('apEste'); });
  }

  /* ================= CADASTRO ================= */
  var CAD = { grupo: null };
  function montarCadastro() {
    var pane = $('aba-cadastro'); if (!pane || !ativo()) return;
    estilo(); document.documentElement.classList.add('pp-ativo');
    if (!montadas.cadastro) {
      // separa a página em grupos pelos títulos de sempre
      var filhos = [].slice.call(pane.children), grupos = [], g = null;
      var titulo = function (el) {
        var t = el.querySelector && (el.matches('.secao-titulo') ? el : el.querySelector(':scope > .secao-titulo, :scope > .toolbar > .secao-titulo, :scope > .toolbar .secao-titulo, :scope > .panel-title, :scope h3'));
        return t ? t.textContent.trim() : '';
      };
      filhos.forEach(function (el) {
        var t = el.id === 'afastBloco' ? 'Férias e licenças' : titulo(el);
        if (t && (el.matches('.secao-titulo') || el.classList.contains('toolbar') || el.id === 'afastBloco' || el.classList.contains('so-admin'))) { g = { t: t, els: [] }; grupos.push(g); }
        if (!g) { g = { t: 'Colaboradores no ponto', els: [] }; grupos.push(g); }
        g.els.push(el);
      });
      if (grupos.length < 2) return; // não reconheceu: fica como está
      montadas.cadastro = true;
      var hub = document.createElement('div'); hub.className = 'pa-hub'; hub.id = 'paCadHub'; hub.setAttribute('role', 'tablist'); hub.setAttribute('aria-label', 'O que ajustar');
      var dica = document.createElement('div'); dica.className = 'pp-sub'; dica.style.cssText = 'text-align:center;margin-bottom:10px'; dica.textContent = 'Escolha o que quer ajustar: um quadro de cada vez';
      pane.insertBefore(dica, pane.firstChild); pane.insertBefore(hub, dica.nextSibling);
      CAD.grupos = grupos.map(function (gr, i) {
        var box = document.createElement('div'); box.className = 'pa-grupo'; box.dataset.i = i; box.hidden = true;
        pane.appendChild(box); gr.els.forEach(function (e) { box.appendChild(e); });
        // a folga é só do administrador: o grupo some quando o bloco dela está escondido
        return { t: gr.t, box: box };
      });
      try { CAD.grupo = +(sessionStorage.getItem('saga-ponto-cad-grupo') || 0); } catch (e) { CAD.grupo = 0; }
      ['tbCadColab', 'tbFeriados', 'tbFolgas', 'tbRedes', 'afastBloco'].forEach(function (id) { vigiar($(id), desenharHub, 'cad' + id); });
    }
    desenharHub();
  }
  function contar(id) { var tb = $(id); if (!tb) return null; return [].slice.call(tb.querySelectorAll('tr')).filter(function (tr) { return tr.children.length > 1 && !tr.querySelector('.vazio'); }).length; }
  function desenharHub() {
    var hub = $('paCadHub'); if (!hub || !CAD.grupos) return; var s = st();
    var visivel = function (gr) { var el = gr.box.firstElementChild; return !!el && getComputedStyle(el).display !== 'none' && !el.hidden; };
    var info = function (gr) {
      var t = gr.t.toLowerCase();
      if (/colaborador/.test(t)) { var n = (s.colabs || []).filter(function (c) { return !c.demissao || c.demissao >= s.hoje; }).length; return [n, n === 1 ? '1 ativo' : n + ' ativos']; }
      if (/féria|licen/.test(t)) { var tb = gr.box.querySelector('tbody'), q = tb ? [].slice.call(tb.querySelectorAll('tr')).filter(function (tr) { return tr.children.length > 1 && !tr.querySelector('.vazio'); }).length : 0; return [q, q ? 'Lançadas' : 'Nenhuma lançada']; }
      if (/feriado/.test(t)) { var f = contar('tbFeriados'); return f ? [f, 'Feriados do ano'] : ['Falta', 'Gerar os feriados do ano', true]; }
      if (/folga/.test(t)) { var fo = contar('tbFolgas'); return [fo || 0, fo ? 'Dadas no ano' : 'Nenhuma no ano']; }
      if (/configura/.test(t)) { var tol = $('cfTol'), fe = $('cfFech'), redes = contar('tbRedes'); return [redes === 0 ? 'Falta' : '', redes === 0 ? 'Cadastrar a internet do escritório' : 'Tolerância ' + (tol && tol.value || '?') + ' min · fechamento dia ' + (fe && fe.value || '?'), redes === 0]; }
      if (/e-mail/.test(t)) { var lig = ['cfEmDiario', 'cfEmSemanal', 'cfEmFech'].filter(function (id) { return $(id) && $(id).checked; }).length; return [lig, lig ? (lig === 1 ? '1 envio ligado' : lig + ' envios ligados') : 'Nenhum envio ligado']; }
      return ['', ''];
    };
    var sub = { 'colaboradores no ponto': 'Colaboradores' };
    hub.innerHTML = CAD.grupos.map(function (gr, i) {
      if (!visivel(gr)) return '';
      var x = info(gr), nome = sub[gr.t.toLowerCase()] || gr.t.replace(/\s*\(.*$/, '');
      if (/configura/i.test(gr.t)) x[1] = x[1] + ' · login diário, internets e local';
      return '<button type="button" role="tab" data-pa-g="' + i + '" aria-selected="' + (i === CAD.grupo) + '" class="' + (i === CAD.grupo ? 'active' : '') + '"><span class="k' + (x[2] ? ' al' : '') + '">' + esc(x[0]) + '</span><b>' + esc(nome) + '</b><small>' + esc(x[1]) + '</small></button>';
    }).join('');
    if (!CAD.grupos[CAD.grupo] || !visivel(CAD.grupos[CAD.grupo])) CAD.grupo = 0;
    CAD.grupos.forEach(function (gr, i) { gr.box.hidden = i !== CAD.grupo; });
    hub.querySelectorAll('[data-pa-g]').forEach(function (b) {
      b.addEventListener('click', function () {
        CAD.grupo = +b.dataset.paG; try { sessionStorage.setItem('saga-ponto-cad-grupo', String(CAD.grupo)); } catch (e) { }
        hub.querySelectorAll('[data-pa-g]').forEach(function (x) { var on = x === b; x.classList.toggle('active', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); });
        CAD.grupos.forEach(function (gr, i) { gr.box.hidden = i !== CAD.grupo; });
        if (window.MAPA && window.MAPA.mapa) setTimeout(function () { try { window.MAPA.mapa.invalidateSize(); } catch (e) { } }, 60);
      });
    });
  }

  /* ================= ligar ================= */
  var MONTAR = { equipe: montarEquipe, just: montarJust, ho: montarHo, banco: montarBanco, relponto: montarRelPonto, acessos: montarAcessos, cadastro: montarCadastro };
  function abaAtiva() { var p = document.querySelector('.tab-pane.ativo'); return p ? p.id.replace('aba-', '') : ''; }
  function quandoAbrir() { var a = abaAtiva(); if (MONTAR[a] && ativo()) { try { MONTAR[a](); } catch (e) { if (window.console) console.error('[Ponto] arrumação da aba ' + a + ':', e); } } }
  function instalar() {
    document.querySelectorAll('.tab-pane').forEach(function (p) { new MutationObserver(function () { if (p.classList.contains('ativo')) setTimeout(quandoAbrir, 30); }).observe(p, { attributes: true, attributeFilter: ['class'] }); });
    // a regra (só o administrador / toda a equipe) chega do banco: confere de novo algumas vezes no começo
    var n = 0, t = setInterval(function () { quandoAbrir(); if (++n > 8) clearInterval(t); }, 700);
    quandoAbrir();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', instalar); else instalar();
  window.SagaPontoAbas = { refazer: quandoAbrir };
})();
