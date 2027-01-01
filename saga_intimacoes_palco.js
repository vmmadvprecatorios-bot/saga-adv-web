/* SAGA · Intimações no jeito novo (31/12/2026, Dr. Victor aprovou: "lembrando só que eu preciso sempre ver os tribunais...
   não posso perder nenhuma funcionalidade que eu tenho hoje").
   No alto, o PALCO (centro: abertas com o anel em cores, a mais urgente, Só as novas, Buscar agora e Trazer em lote; à esquerda
   os prazos que vencem em até 3 dias úteis e os vencidos; à direita as que chegaram hoje) e as barras dos prazos dos próximos
   7 dias (clicar filtra o quadro por aquele dia). Os 5 números de antes viram os números clicáveis do centro (mesmo filtro).
   Kanban por tribunal, Lista, filtros, gráficos e todos os botões continuam como estavam: este arquivo só ACRESCENTA e lê
   SagaIntimacoes.palcoItens().
   Quem vê: o administrador geral; a equipe quando ele libera (tela_nova_regra / tela_nova_salvar, bloco 735, chave 'intimacoes').
   A marca de administrador vale só para o MESMO login (saga-intimacoes-nova-adm = id do login). */
(function () {
  'use strict';
  var CHAVE = 'saga-intimacoes-nova', TELA = 'intimacoes';
  var regraTodos = false, souAdmin = false, montado = false, faixaAntes = null;
  function meuUid() { try { var t = JSON.parse(localStorage.getItem('sb-fmoskdxgjulagedzjxxk-auth-token') || '{}'); return (t.user && t.user.id) || ''; } catch (e) { return ''; } }
  try { regraTodos = JSON.parse(localStorage.getItem(CHAVE) || '{}').todos === true; } catch (e) {}
  try { var mA = localStorage.getItem(CHAVE + '-adm'); souAdmin = !!mA && mA === meuUid(); } catch (e) {}
  function ativo() { return souAdmin || regraTodos; }
  function sem() { try { return localStorage.getItem('saga-movimento') === 'reduzido'; } catch (e) { return false; } }
  function esc(t) { return window.sagaEsc ? window.sagaEsc(t) : String(t == null ? '' : t).replace(/[&<>"'`]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function $(id) { return document.getElementById(id); }
  function dois(n) { return String(n).padStart(2, '0'); }
  function iso(d) { return d.getFullYear() + '-' + dois(d.getMonth() + 1) + '-' + dois(d.getDate()); }
  function br(k) { return k ? k.slice(8, 10) + '/' + k.slice(5, 7) : ''; }
  var DS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], DSL = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  var COR = { vencida: '#e5484d', vencendo: '#d99a1e', hoje: '#4b8af5', demais: '#8a94a6' };

  var CSS = [
    "html.ip-novo .ip-palco{display:grid;gap:16px;margin:4px 0 6px;grid-template:\"esq frente dir\" auto/minmax(0,1fr) minmax(300px,1.1fr) minmax(0,1fr);align-items:stretch}",
    ".ip-frente{grid-area:frente;position:relative;display:flex;flex-direction:column;align-items:center;padding:18px 22px 20px;border-radius:28px;text-align:center;",
    "  background:linear-gradient(160deg,color-mix(in srgb,var(--gold) 16%,var(--panel)),var(--panel));border:1px solid color-mix(in srgb,var(--gold) 45%,transparent);",
    "  box-shadow:0 0 0 1px color-mix(in srgb,var(--gold) 12%,transparent),0 18px 40px -18px color-mix(in srgb,var(--gold) 45%,transparent)}",
    ".ip-lado{display:flex;flex-direction:column;align-items:stretch;padding:16px 16px 12px;border-radius:20px;background:var(--panel);border:1px solid var(--border);min-width:0}",
    ".ip-esq{grid-area:esq}.ip-dir{grid-area:dir}",
    // cartões do lado com a altura do cartão do meio; a lista que passar rola por dentro (Dr. Victor, 01/01/2027)
    "html.ip-novo .ip-lado{height:0;min-height:100%;overflow:hidden}",
    ".ip-rola{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior-y:contain;margin:0 -8px;padding:0 8px;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--gold) 45%,transparent) transparent}",
    ".ip-rola::-webkit-scrollbar{width:6px}.ip-rola::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--gold) 45%,transparent);border-radius:6px}.ip-rola::-webkit-scrollbar-track{background:transparent}",
    ".ip-rola:has(>.ip-vazio:only-child){display:flex;flex-direction:column;justify-content:center}",
    ".ip-rot{font-size:11.5px;color:color-mix(in srgb,var(--muted) 72%,var(--text));font-weight:500;text-transform:uppercase;letter-spacing:.06em;text-align:center}",
    ".ip-tit{font-family:\"Cormorant Garamond\",serif;font-weight:600;font-size:22px;line-height:1.15;margin:2px 0 6px;color:var(--text);text-align:center}",
    ".ip-frente .ip-tit{font-size:24px}",
    ".ip-topo{display:flex;justify-content:space-between;width:100%;font-size:12.5px;font-weight:500;color:color-mix(in srgb,var(--muted) 62%,var(--text))}",
    ".ip-anel{position:relative;width:184px;margin:6px 0 4px}.ip-anel svg{display:block;width:100%;overflow:visible}.ip-anel circle{fill:none}",
    ".ip-anel .tr{stroke:color-mix(in srgb,var(--text) 13%,transparent);stroke-width:5}.ip-anel .ln,.ip-anel .luz{stroke:var(--gold);stroke-linecap:round}",
    ".ip-anel .ln{stroke-width:7;transition:stroke-dasharray .8s cubic-bezier(.22,.78,.25,1)}.ip-anel .luz{stroke-width:9;opacity:.5;filter:blur(5px);transition:stroke-dasharray .8s cubic-bezier(.22,.78,.25,1)}",
    ".ip-anel .meio{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;line-height:1.05}",
    ".ip-num{font-size:38px;font-weight:800;letter-spacing:-.03em;font-variant-numeric:lining-nums tabular-nums;color:var(--text)}.ip-num.longo{font-size:28px}",
    ".ip-anel .ip-rot{font-size:11px}",
    ".ip-prox{margin-top:8px;padding:10px 14px;border-radius:14px;border:1px solid var(--border);width:100%;text-align:left;font-size:13px;color:var(--text);background:color-mix(in srgb,var(--panel) 70%,transparent);cursor:pointer;font:inherit}",
    ".ip-prox b{display:block;font-size:15px;margin:1px 0}.ip-prox small{display:block;color:color-mix(in srgb,var(--muted) 72%,var(--text));font-size:12px}",
    ".ip-prox:hover{border-color:color-mix(in srgb,var(--gold) 55%,transparent)}.ip-prox.vazio{cursor:default;text-align:center}",
    ".ip-outra{margin-top:6px;font-size:12.5px;color:color-mix(in srgb,var(--muted) 72%,var(--text))}.ip-outra button{font:inherit;color:inherit;background:none;border:0;padding:4px 6px;cursor:pointer;text-decoration:underline;text-underline-offset:3px}",
    ".ip-it{display:flex;gap:10px;align-items:flex-start;padding:8px 4px;border-bottom:1px solid var(--border);text-align:left;width:100%;font-size:13px;color:var(--text);cursor:pointer;border-radius:8px;background:none;font:inherit}",
    ".ip-it:last-child{border-bottom:0}.ip-it:hover{background:color-mix(in srgb,var(--gold) 7%,transparent)}.ip-it:focus-visible{outline:2px solid var(--gold);outline-offset:1px}",
    ".ip-it .h{font-weight:700;font-variant-numeric:lining-nums tabular-nums;min-width:44px}.ip-it .q{flex:1;min-width:0;overflow-wrap:anywhere}.ip-it small{display:block;color:color-mix(in srgb,var(--muted) 72%,var(--text));font-size:11.5px}",
    ".ip-it i{width:9px;height:9px;border-radius:50%;margin-top:5px;flex-shrink:0;box-shadow:0 0 6px currentColor}",
    ".ip-it.foi .q,.ip-it.foi .h{color:color-mix(in srgb,var(--muted) 80%,var(--text))}.ip-it.foi .q>span{text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--muted) 70%,transparent)}",
    ".ip-tag{font-size:10.5px;font-weight:600;padding:2px 8px;border-radius:999px;border:1px solid var(--border);white-space:nowrap;color:color-mix(in srgb,var(--muted) 72%,var(--text))}",
    ".ip-dia{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:color-mix(in srgb,var(--muted) 72%,var(--text));margin:10px 0 2px;text-align:left}",
    ".ip-vazio{color:color-mix(in srgb,var(--muted) 72%,var(--text));font-size:13px;text-align:center;padding:14px 4px}",
    ".ip-erro{color:var(--text);font-size:12.5px;border:1px solid color-mix(in srgb,var(--danger,#e5484d) 55%,transparent);border-radius:12px;padding:8px 12px;margin:6px 0}",
    ".ip-mais{font-size:12px;color:color-mix(in srgb,var(--muted) 72%,var(--text));text-align:center;padding:6px 0 0}",
    ".ip-q{font-family:\"Cormorant Garamond\",serif;font-size:19px;font-weight:600;margin:14px 0 8px;color:var(--text)}",
    ".ip-semana{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;padding:12px;border-radius:18px;border:1px solid var(--border);background:var(--panel);margin:0 0 14px}",
    ".ip-sd{text-align:center;font-size:12.5px;color:color-mix(in srgb,var(--muted) 72%,var(--text));cursor:pointer;border-radius:12px;padding:4px 0;background:none;border:0;font:inherit}",
    ".ip-sd:hover{background:color-mix(in srgb,var(--gold) 7%,transparent)}.ip-sd .b{height:58px;display:flex;align-items:flex-end;justify-content:center;margin:6px 0 4px}",
    ".ip-sd .b i{width:20px;border-radius:7px;min-height:3px;background:color-mix(in srgb,var(--gold) 50%,transparent);transition:height .6s cubic-bezier(.22,.78,.25,1)}",
    ".ip-sd.hoje{color:var(--text);font-weight:600}.ip-sd.hoje .b i{background:var(--gold);box-shadow:0 0 12px color-mix(in srgb,var(--gold) 55%,transparent)}",
    ".ip-sd b{display:block;color:var(--text);font-variant-numeric:lining-nums tabular-nums}",
    ".ip-btn:not(#_d){font:inherit;font-size:15px;font-weight:600;min-height:46px;padding:0 28px;border-radius:999px;margin-top:12px;cursor:pointer;",
    "  border:1px solid var(--pp-bater-borda-c,color-mix(in srgb,var(--gold) 78%,transparent));background:var(--pp-bater-fundo,color-mix(in srgb,var(--gold) 26%,transparent));",
    "  color:var(--pp-bater-letra,var(--text));box-shadow:var(--pp-bater-sombra,0 0 16px color-mix(in srgb,var(--gold) 30%,transparent))}",
    ".ip-adm{font-size:12px;color:color-mix(in srgb,var(--muted) 72%,var(--text));text-align:center;margin:0 0 4px}.ip-adm button:not(#_d){font:inherit;font-size:12px;background:none;border:0;color:var(--text);text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:4px}",
    "@media(max-width:1100px){html.ip-novo .ip-palco{grid-template:\"frente frente\" auto \"esq dir\" auto/minmax(0,1fr) minmax(0,1fr)}html.ip-novo .ip-lado{height:380px;min-height:0}}",
    "@media(max-width:760px),(pointer:coarse) and (max-height:500px){html.ip-novo .ip-palco{grid-template:\"frente\" auto \"esq\" auto \"dir\" auto/minmax(0,1fr)}html.ip-novo .ip-lado{height:auto;max-height:360px;min-height:0}.ip-semana{gap:4px;padding:8px}.ip-sd{font-size:11px}.ip-it,.ip-sd,.ip-prox,.ip-outra button{min-height:40px}}",
    "  background:linear-gradient(165deg,color-mix(in srgb,var(--text) 6%,var(--panel-solid,var(--panel))) 0%,var(--panel-solid,var(--panel)) 55%,color-mix(in srgb,#000 14%,var(--panel-solid,var(--panel))) 100%);",
    "  box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 12%,transparent),inset 0 -2px 0 color-mix(in srgb,#000 18%,transparent),0 8px 16px -10px rgba(0,0,0,.55);",
    "  transition:transform .26s cubic-bezier(.22,.78,.25,1),box-shadow .26s cubic-bezier(.22,.78,.25,1),border-color .26s;}",
    "  transform:translateY(-2px);border-color:color-mix(in srgb,var(--gold) 40%,transparent);box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 16%,transparent),inset 0 -2px 0 color-mix(in srgb,#000 18%,transparent),0 14px 22px -12px rgba(0,0,0,.6)}",
    "  background:linear-gradient(165deg,color-mix(in srgb,var(--gold) 24%,var(--panel-solid,var(--panel))) 0%,color-mix(in srgb,var(--gold) 8%,var(--panel-solid,var(--panel))) 60%,color-mix(in srgb,#000 10%,var(--panel-solid,var(--panel))) 100%);",
    "  box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 18%,transparent),0 0 0 1px color-mix(in srgb,var(--gold) 25%,transparent),0 12px 26px -12px color-mix(in srgb,var(--gold) 70%,transparent)}",
    '.ip-nums{display:flex;flex-wrap:wrap;gap:6px 8px;justify-content:center;margin:2px 0 4px}',
    '.ip-n:not(#_d){font:inherit;font-size:12.5px;color:var(--text);background:none;border:1px solid transparent;border-radius:999px;padding:4px 10px;cursor:pointer;min-height:30px}',
    '.ip-n b{font-variant-numeric:lining-nums tabular-nums;margin-right:4px}.ip-n:not(#_d):hover{border-color:var(--border)}',
    '.ip-n.active:not(#_d){border-color:color-mix(in srgb,var(--gold) 70%,transparent);background:color-mix(in srgb,var(--gold) 14%,transparent)}',
    '.ip-sd.active{background:color-mix(in srgb,var(--gold) 14%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--gold) 60%,transparent)}',
    '.ip-sd .b i.v{background:#e5484d}',
    'html.ip-novo #kpis{display:none!important}',
    '.ip-anel .seg{fill:none;stroke-width:7;stroke-linecap:butt;transition:stroke-dasharray .8s cubic-bezier(.22,.78,.25,1),stroke-dashoffset .8s cubic-bezier(.22,.78,.25,1)}',
    '@media(max-width:760px),(pointer:coarse) and (max-height:500px){.ip-n:not(#_d){min-height:40px}}'
  ].join('\n');

  function estilo() { if ($('ipNovoEstilo')) return; var s = document.createElement('style'); s.id = 'ipNovoEstilo'; s.textContent = CSS; document.head.appendChild(s); }

  function montar() {
    if (montado) return true;
    var head = document.querySelector('.page-head'), kpis = $('kpis'); if (!head || !kpis) return false;
    montado = true; estilo(); document.documentElement.classList.add('ip-novo');
    var adm = document.createElement('div'); adm.className = 'ip-adm'; adm.id = 'ipAdm';
    var p = document.createElement('div'); p.className = 'ip-palco'; p.id = 'ipPalco';
    p.innerHTML = '<div class="ip-lado ip-esq" id="ipEsq"></div>' +
      '<section class="ip-frente" aria-label="Intimações agora"><div class="ip-topo"><span id="ipData"></span><span id="ipFiltro"></span></div><h2 class="ip-tit">Intimações</h2>' +
      '<div class="ip-anel"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="tr" cx="60" cy="60" r="52"/><g transform="rotate(-90 60 60)" id="ipSegs"></g></svg>' +
      '<div class="meio"><span class="ip-num" id="ipNum">…</span><span class="ip-rot">abertas</span></div></div>' +
      '<div class="ip-nums" id="ipNums"></div>' +
      '<button type="button" class="ip-prox vazio" id="ipProx">Carregando…</button>' +
      '<button type="button" class="ip-btn" id="ipNovas">Só as novas</button>' +
      '<div class="ip-outra" id="ipAtalhos"></div></section>' +
      '<div class="ip-lado ip-dir" id="ipDir"></div>';
    var q = document.createElement('div'); q.className = 'ip-q'; q.textContent = 'Prazos dos próximos 7 dias';
    var sm = document.createElement('div'); sm.className = 'ip-semana'; sm.id = 'ipSemana';
    kpis.before(adm); adm.after(p); p.after(q); q.after(sm);
    p.addEventListener('click', clique); sm.addEventListener('click', clique);
    p.addEventListener('keydown', function (ev) { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.closest('[data-ip-abrir]')) { ev.preventDefault(); clique(ev); } });
    adm.addEventListener('click', function (ev) { if (ev.target.closest('#ipLiberar')) trocarRegra(); });
    linhaAdm();
    return true;
  }
  function botaoDaTela(acao) { return document.querySelector('#intimFiltros [data-acao="' + acao + '"]'); }
  function clique(ev) {
    var a = ev.target.closest('[data-ip-abrir]'); if (a) { if (window.SagaIntimacoes) SagaIntimacoes.abrir(a.getAttribute('data-ip-abrir')); return; }
    var f = ev.target.closest('[data-ip-faixa]'); if (f) { faixaAntes = SagaIntimacoes.faixa(); SagaIntimacoes.definirFaixa(f.getAttribute('data-ip-faixa')); return; }
    var b = ev.target.closest('[data-ip-acao]'); if (b) { var x = botaoDaTela(b.getAttribute('data-ip-acao')); if (x) x.click(); return; }
    if (ev.target.closest('#ipNovas')) { var n = botaoDaTela('so-novas'); if (n) n.click(); }
  }
  function linhaAdm() {
    var a = $('ipAdm'); if (!a) return;
    a.innerHTML = souAdmin ? (regraTodos ? 'Intimações no jeito novo liberadas para a equipe' : 'Intimações no jeito novo: por enquanto só você vê') + ' · <button type="button" id="ipLiberar">' + (regraTodos ? 'Voltar a só eu ver' : 'Liberar para a equipe') + '</button>' : '';
    a.hidden = !souAdmin;
  }
  async function trocarRegra() {
    var novo = !regraTodos;
    if (window.sagaConfirmar && !(await window.sagaConfirmar(novo ? 'Liberar as Intimações no jeito novo para a equipe?' : 'Voltar as Intimações no jeito novo só para você?',
      novo ? 'Todos passam a ver o quadro do alto com os prazos, as que chegaram hoje e as barras dos próximos 7 dias. Dá para voltar quando quiser.' : 'A equipe volta a ver os números de antes.', novo ? 'Liberar' : 'Voltar', false))) return;
    var r = await window._sb.rpc('tela_nova_salvar', { p_tela: TELA, p_todos: novo });
    if (r.error) { if (window.showToast) window.showToast('Não foi possível mudar: ' + esc(window.sagaErroBanco ? window.sagaErroBanco(r.error) : r.error.message), 'error'); else if (window.sagaAviso) window.sagaAviso('Não foi possível mudar: ' + (window.sagaErroBanco ? window.sagaErroBanco(r.error) : r.error.message), 'error'); return; }
    regraTodos = !!(r.data && r.data[TELA]);
    try { localStorage.setItem(CHAVE, JSON.stringify({ todos: regraTodos })); } catch (e) {}
    linhaAdm();
  }

  function itHtml(x, quando, cor) {
    return '<div class="ip-it" role="button" tabindex="0" data-ip-abrir="' + esc(x.id) + '" title="Abrir a intimação"><span class="h">' + esc(quando) + '</span><i style="color:' + cor + ';background:' + cor + '"></i>' +
      '<div class="q"><span>' + esc(x.ato) + '</span><small>' + esc([x.sigla, x.cliente].filter(Boolean).join(' · ')) + '</small><small>' + esc(x.cnj) + '</small></div>' + (x.nova ? '<span class="ip-tag">Nova</span>' : '') + '</div>';
  }
  function quandoPrazo(x, hk, amanha) { return x.prazo < hk ? 'Venceu' : x.prazo === hk ? 'Hoje' : x.prazo === amanha ? 'Amanhã' : br(x.prazo); }
  function desenhar() {
    if (!ativo() || !window.SagaIntimacoes || !SagaIntimacoes.palcoItens || !SagaIntimacoes.pronto() || !montar()) return;
    var L = SagaIntimacoes.palcoItens(), agora = new Date(), hk = iso(agora), am = new Date(agora); am.setDate(am.getDate() + 1); var amanha = iso(am);
    var ab = L.filter(function (x) { return !x.concluida; });
    var venc = ab.filter(function (x) { return x.prazo && x.prazo < hk; }), vcd = ab.filter(function (x) { return x.vencendo && !(x.prazo && x.prazo < hk); });
    var hoje = L.filter(function (x) { return x.hoje; }), fora = ab.filter(function (x) { return x.fora; }), fx = SagaIntimacoes.faixa();
    $('ipData').textContent = DSL[agora.getDay()] + ', ' + br(hk);
    $('ipFiltro').textContent = fx ? (fx.indexOf('dia:') === 0 ? 'Prazo em ' + br(fx.slice(4)) : 'Com filtro') : 'Todas as OABs';
    $('ipNum').textContent = ab.length;
    var t = ab.length || 1, pv = venc.length / t * 100, pa = vcd.length / t * 100, pr = Math.max(0, 100 - pv - pa);
    var seg = function (c, len, off) { return len > 0 ? '<circle class="seg" cx="60" cy="60" r="52" pathLength="100" stroke="' + c + '" stroke-dasharray="' + len.toFixed(2) + ' ' + (100 - len).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '"/>' : ''; };
    $('ipSegs').innerHTML = ab.length ? seg(COR.vencida, pv, 0) + seg(COR.vencendo, pa, pv) + seg('var(--gold)', pr, pv + pa) : '';
    var num = function (k, n, rot, cor) { return '<button type="button" class="ip-n' + (fx === k ? ' active' : '') + '" data-ip-faixa="' + k + '" aria-pressed="' + (fx === k) + '" title="' + (fx === k ? 'Clique para tirar o filtro' : 'Mostrar só essas no quadro') + '"><b' + (cor ? ' style="color:' + cor + '"' : '') + '>' + n + '</b>' + rot + '</button>'; };
    $('ipNums').innerHTML = num('hoje', hoje.length, hoje.length === 1 ? 'chegou hoje' : 'chegaram hoje', COR.hoje) + num('vencidas', venc.length, venc.length === 1 ? 'vencida' : 'vencidas', COR.vencida) +
      num('vencendo', vcd.length, 'vencendo', COR.vencendo) + num('fora', fora.length, 'fora do SAGA', '') + num('abertas', ab.length, 'abertas', '');
    // a mais urgente: a de prazo mais cedo
    var urg = ab.filter(function (x) { return x.prazo; }).sort(function (a, b) { return a.prazo < b.prazo ? -1 : a.prazo > b.prazo ? 1 : 0; })[0];
    var pb = $('ipProx');
    if (urg) { pb.className = 'ip-prox'; pb.setAttribute('data-ip-abrir', urg.id); pb.innerHTML = '<small>Mais urgente · ' + esc(urg.prazo < hk ? 'venceu em ' + br(urg.prazo) : urg.prazo === hk ? 'vence hoje' : 'prazo ' + br(urg.prazo)) + (urg.sugerido ? ' (sugerido)' : '') + '</small><b>' + esc(urg.ato) + '</b><small>' + esc([urg.sigla, urg.cliente].filter(Boolean).join(' · ')) + '</small>'; }
    else { pb.className = 'ip-prox vazio'; pb.removeAttribute('data-ip-abrir'); pb.innerHTML = '<small>Nenhuma intimação aberta com prazo</small>'; }
    var nv = botaoDaTela('so-novas'), nNovas = ab.filter(function (x) { return x.nova; }).length;
    $('ipNovas').textContent = (nv && nv.getAttribute('aria-pressed') === 'true' ? 'Ver todas' : 'Só as novas') + ' (' + nNovas + ')';
    $('ipNovas').hidden = !nv;
    var at = [['buscar', 'Buscar agora'], ['lote', 'Trazer para o SAGA em lote'], ['andamentos', 'Andamentos do CNJ']].filter(function (k) { return botaoDaTela(k[0]); });
    $('ipAtalhos').innerHTML = at.map(function (k) { return '<button type="button" data-ip-acao="' + k[0] + '">' + k[1] + '</button>'; }).join('·');
    // esquerda: vencidas e vencendo
    var esq = venc.concat(vcd).sort(function (a, b) { return (a.prazo || '9') < (b.prazo || '9') ? -1 : 1; });
    var mostra = esq.slice(0, 60);
    $('ipEsq').innerHTML = '<span class="ip-rot">Prazo vencendo</span><div class="ip-tit">' + (esq.length ? (venc.length ? venc.length + (venc.length === 1 ? ' vencida' : ' vencidas') + (vcd.length ? ' e ' : '') : '') + (vcd.length ? vcd.length + ' em até 3 dias úteis' : '') : 'Nada vencendo') + '</div><div class="ip-rola">' +
      (mostra.map(function (x) { return itHtml(x, quandoPrazo(x, hk, amanha), x.prazo < hk ? COR.vencida : COR.vencendo); }).join('') || '<div class="ip-vazio">Nenhum prazo vencido ou vencendo nos próximos 3 dias úteis.</div>') +
      (esq.length > mostra.length ? '<div class="ip-mais"><button type="button" class="ip-n" data-ip-faixa="vencendo">e mais ' + (esq.length - mostra.length) + ' · ver no quadro</button></div>' : '') + '</div>';
    // direita: chegaram hoje
    var hj = hoje.slice().sort(function (a, b) { return a.chegou < b.chegou ? 1 : -1; }), mh = hj.slice(0, 60);
    var hhmm = function (s) { if (!s) return ''; var d = new Date(s); return isNaN(d) ? '' : dois(d.getHours()) + ':' + dois(d.getMinutes()); };
    $('ipDir').innerHTML = '<span class="ip-rot">Chegaram hoje</span><div class="ip-tit">' + (hj.length ? hj.length + (hj.length === 1 ? ' intimação' : ' intimações') : 'Nada chegou hoje') + '</div><div class="ip-rola">' +
      (mh.map(function (x) { return itHtml(x, hhmm(x.chegou) || 'Hoje', x.concluida ? COR.demais : COR.hoje); }).join('') || '<div class="ip-vazio">Nenhuma intimação chegou hoje.</div>') +
      (hj.length > mh.length ? '<div class="ip-mais"><button type="button" class="ip-n" data-ip-faixa="hoje">e mais ' + (hj.length - mh.length) + ' · ver no quadro</button></div>' : '') + '</div>';
    // barras: prazos dos próximos 7 dias (a 1ª também leva as vencidas, em vermelho)
    var dias = [], mx = 1;
    for (var i = 0; i < 7; i++) { var d = new Date(agora); d.setDate(d.getDate() + i); var k = iso(d), n = ab.filter(function (x) { return x.prazo === k; }).length; dias.push({ d: d, k: k, n: n }); if (n > mx) mx = n; }
    $('ipSemana').innerHTML = dias.map(function (x, i) {
      var f = 'dia:' + x.k;
      return '<button type="button" class="ip-sd' + (i === 0 ? ' hoje' : '') + (fx === f ? ' active' : '') + '" data-ip-faixa="' + f + '" aria-pressed="' + (fx === f) + '" title="' + (fx === f ? 'Clique para tirar o filtro' : 'Mostrar no quadro as que vencem neste dia') + '">' + DS[x.d.getDay()] + ' ' + dois(x.d.getDate()) +
        '<div class="b"><i style="height:' + (x.n ? Math.max(8, x.n / mx * 100) : 0) + '%"></i></div><b>' + (x.n || '–') + '</b></button>';
    }).join('');
    cascata(fx);
  }
  // quando o filtro do quadro muda pelo jeito novo, os cartões entram em cascata (como os dias da Agenda)
  function cascata(fx) {
    if (faixaAntes === null || faixaAntes === fx) { faixaAntes = null; return; }
    faixaAntes = null;
    if (sem()) return;
    var cards = document.querySelectorAll('#intimQuadro .si-card, #intimLista tr, #intimLista .si-card'), curva = 'cubic-bezier(.22,.78,.25,1)';
    [].slice.call(cards, 0, 60).forEach(function (c, i) {
      if (c.animate) c.animate([{ opacity: 0, transform: 'translateY(10px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: Math.min(i * 18, 260), easing: curva, fill: 'backwards' });
    });
  }

  function ligar() {
    var orig = window.renderTudo;
    if (typeof orig === 'function' && !orig._ipNovo) {
      var nova = function () { var r = orig.apply(this, arguments); try { desenhar(); } catch (e) { console.error('Intimações no jeito novo:', e); } return r; };
      nova._ipNovo = true; window.renderTudo = nova;
    }
    if (ativo()) { estilo(); document.documentElement.classList.add('ip-novo'); }
    desenhar();
    setInterval(function () { if (!document.hidden && montado && ativo()) desenhar(); }, 60000);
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
      if (ativo() && !antes) { estilo(); document.documentElement.classList.add('ip-novo'); desenhar(); }
      if (!ativo() && antes && $('ipPalco') && window.sagaRecarregar) window.sagaRecarregar();
      if (!ativo()) document.documentElement.classList.remove('ip-novo');
      linhaAdm();
    });
  }
  if (ativo()) { estilo(); document.documentElement.classList.add('ip-novo'); }
  // embrulha o renderTudo já (o init da tela guarda a referência em aoMudar depois de esperar o banco)
  ligar();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', regra); else regra();
  window.SagaIntimacoesNova = { ativo: ativo, desenhar: desenhar };
})();
