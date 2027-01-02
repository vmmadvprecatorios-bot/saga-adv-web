/* SAGA · Painel geral no jeito novo (01/01/2027, Dr. Victor: "Pode levar para a Agenda e o Ponto, depois o Painel geral";
   e sobre os cartões do alto: "deixar um tamanho padrão e o que passar disso a gente faz essas barras de rolagem").
   No alto, o PALCO: à esquerda os prazos (fatal em 5 dias, atrasados, para hoje, com as partes e a barra você × escritório),
   no meio "Meu dia" (o anel com os prazos e os números clicáveis), à direita "Precisa de atenção" (só o que tem número).
   Os três com a altura do cartão do meio; o que passar rola por dentro. Embaixo, os cartões de sempre ficam todos do MESMO
   tamanho e o que passar rola por dentro do cartão. Robôs, passo a passo das teses, produtividade e "Mais números" continuam
   como estavam: este arquivo só ACRESCENTA e lê pgDados (o mesmo painel_geral() de sempre; nenhum pedido a mais ao banco).
   Quem vê: o administrador geral; a equipe quando ele libera (tela_nova_regra / tela_nova_salvar, chave 'painel').
   A marca de administrador vale só para o MESMO login (saga-painel-nova-adm = id do login). */
(function () {
  'use strict';
  var CHAVE = 'saga-painel-nova', TELA = 'painel';
  var regraTodos = false, souAdmin = false, montado = false;
  function meuUid() { try { var t = JSON.parse(localStorage.getItem('sb-fmoskdxgjulagedzjxxk-auth-token') || '{}'); return (t.user && t.user.id) || ''; } catch (e) { return ''; } }
  try { regraTodos = JSON.parse(localStorage.getItem(CHAVE) || '{}').todos === true; } catch (e) {}
  try { var mA = localStorage.getItem(CHAVE + '-adm'); souAdmin = !!mA && mA === meuUid(); } catch (e) {}
  function ativo() { return souAdmin || regraTodos; }
  function esc(t) { return window.sagaEsc ? window.sagaEsc(t) : String(t == null ? '' : t).replace(/[&<>"'`]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function $(id) { return document.getElementById(id); }
  function n(v) { return Number(v || 0).toLocaleString('pt-BR'); }
  function din(v) { return Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }); }
  var DSL = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  var COR = { fatal: '#e5484d', atraso: '#e07b39', hoje: '#4b8af5' };
  var ROLA = 'flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior-y:contain;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--gold) 45%,transparent) transparent';

  var CSS = [
    'html.pgn-novo .pgn-palco{display:grid;gap:16px;margin:4px 0 16px;grid-template:"esq frente dir" auto/minmax(0,1fr) minmax(300px,1.1fr) minmax(0,1fr);align-items:stretch}',
    'html.pgn-novo #pgPrazos{display:none!important}',
    '.pgn-frente{grid-area:frente;position:relative;display:flex;flex-direction:column;align-items:center;padding:18px 22px 20px;border-radius:28px;text-align:center;',
    '  background:linear-gradient(160deg,color-mix(in srgb,var(--gold) 16%,var(--panel)),var(--panel));border:1px solid color-mix(in srgb,var(--gold) 45%,transparent);',
    '  box-shadow:0 0 0 1px color-mix(in srgb,var(--gold) 12%,transparent),0 18px 40px -18px color-mix(in srgb,var(--gold) 45%,transparent)}',
    // cartões do lado com a altura do cartão do meio; o que passar rola por dentro
    '.pgn-lado{display:flex;flex-direction:column;align-items:stretch;padding:16px 16px 12px;border-radius:20px;background:var(--panel);border:1px solid var(--border);min-width:0;height:0;min-height:100%;overflow:hidden}',
    '.pgn-esq{grid-area:esq}.pgn-dir{grid-area:dir}',
    '.pgn-rola{' + ROLA + ';margin:0 -8px;padding:0 8px}',
    '.pgn-rola::-webkit-scrollbar,html.pgn-novo .pgn-corpo::-webkit-scrollbar{width:6px}.pgn-rola::-webkit-scrollbar-thumb,html.pgn-novo .pgn-corpo::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--gold) 45%,transparent);border-radius:6px}',
    '.pgn-rola:has(>.pgn-vazio:only-child){display:flex;flex-direction:column;justify-content:center}',
    '.pgn-rot{font-size:11.5px;color:color-mix(in srgb,var(--muted) 72%,var(--text));font-weight:500;text-transform:uppercase;letter-spacing:.06em;text-align:center}',
    '.pgn-tit{font-family:"Cormorant Garamond",serif;font-weight:600;font-size:22px;line-height:1.15;margin:2px 0 6px;color:var(--text);text-align:center}',
    '.pgn-frente .pgn-tit{font-size:24px}',
    '.pgn-topo{display:flex;justify-content:space-between;width:100%;font-size:12.5px;font-weight:500;color:color-mix(in srgb,var(--muted) 62%,var(--text))}',
    '.pgn-anel{position:relative;width:184px;margin:6px 0 4px}.pgn-anel svg{display:block;width:100%;overflow:visible}.pgn-anel circle{fill:none}',
    '.pgn-anel .tr{stroke:color-mix(in srgb,var(--text) 13%,transparent);stroke-width:5}',
    '.pgn-anel .seg{stroke-width:7;stroke-linecap:butt;transition:stroke-dasharray .8s cubic-bezier(.22,.78,.25,1),stroke-dashoffset .8s cubic-bezier(.22,.78,.25,1)}',
    '.pgn-anel .meio{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;line-height:1.05}',
    '.pgn-num{font-size:38px;font-weight:800;letter-spacing:-.03em;font-variant-numeric:lining-nums tabular-nums;color:var(--text)}',
    '.pgn-anel .pgn-rot{font-size:11px}',
    '.pgn-nums{display:flex;flex-wrap:wrap;gap:6px 8px;justify-content:center;margin:4px 0 4px}',
    '.pgn-n:not(#_d){font:inherit;font-size:12.5px;color:var(--text);border:1px solid transparent;border-radius:999px;padding:4px 10px;min-height:30px;text-decoration:none;display:inline-flex;align-items:center}',
    '.pgn-n b{font-variant-numeric:lining-nums tabular-nums;margin-right:4px}.pgn-n:not(#_d):hover{border-color:var(--border)}',
    '.pgn-btn:not(#_d){font:inherit;font-size:15px;font-weight:600;min-height:46px;padding:0 28px;border-radius:999px;margin-top:12px;display:inline-flex;align-items:center;text-decoration:none;',
    '  border:1px solid color-mix(in srgb,var(--gold) 78%,transparent);background:color-mix(in srgb,var(--gold) 26%,transparent);color:var(--text);box-shadow:0 0 16px color-mix(in srgb,var(--gold) 30%,transparent)}',
    '.pgn-outra{margin-top:8px;font-size:12.5px;color:color-mix(in srgb,var(--muted) 72%,var(--text))}.pgn-outra a{color:inherit;padding:4px 6px;text-decoration:underline;text-underline-offset:3px}',
    '.pgn-pz{display:block;padding:10px 4px;border-bottom:1px solid var(--border);text-align:left}.pgn-pz:last-child{border-bottom:0}',
    '.pgn-pz-l{display:flex;align-items:baseline;gap:10px;text-decoration:none;color:var(--text)}.pgn-pz-l:hover .pgn-pz-n{color:var(--gold-light,var(--gold))}',
    '.pgn-pz-n{font-family:"Cormorant Garamond",serif;font-size:30px;font-weight:700;line-height:1;font-variant-numeric:lining-nums tabular-nums;min-width:48px}',
    '.pgn-pz-r{font-size:13px;display:flex;align-items:center;gap:7px}.pgn-pz-r i{width:9px;height:9px;border-radius:50%;flex-shrink:0;box-shadow:0 0 6px currentColor}',
    '.pgn-pz .pg-prazo-partes{margin:4px 0 0 58px}.pgn-pz .pg-vs{margin:6px 0 0 58px;font-size:11px;color:var(--muted)}.pgn-pz .pg-vs-trilho i{background:var(--pgn-c,var(--gold))}',
    '.pgn-pz .pgn-so{margin:2px 0 0 58px;font-size:11px;color:var(--muted)}',
    '.pgn-at:not(#_d){font:inherit;display:flex;align-items:center;gap:10px;padding:8px 4px;border:0;border-bottom:1px solid var(--border);font-size:13px;line-height:1.3;color:var(--text);text-decoration:none;border-radius:8px;text-align:left;width:100%;background:none;cursor:pointer;min-height:0}',
    '.pgn-at:last-child:not(#_d){border-bottom:0}.pgn-at:not(#_d):hover{background:color-mix(in srgb,var(--gold) 7%,transparent)}',
    '.pgn-at b{font-family:"Cormorant Garamond",serif;font-size:21px;min-width:44px;text-align:right;font-variant-numeric:lining-nums tabular-nums}.pgn-at span{flex:1;min-width:0}',
    '.pgn-at.ruim b{color:var(--danger,#e5484d)}.pgn-at small{display:block;color:color-mix(in srgb,var(--muted) 72%,var(--text));font-size:11.5px}',
    '.pgn-vazio{color:color-mix(in srgb,var(--muted) 72%,var(--text));font-size:13px;text-align:center;padding:14px 4px}',
    '.pgn-adm{font-size:12px;color:color-mix(in srgb,var(--muted) 72%,var(--text));text-align:center;margin:0 0 6px}.pgn-adm button:not(#_d){font:inherit;font-size:12px;background:none;border:0;color:var(--text);text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:4px}',
    // cartões de baixo: todos do MESMO tamanho; o que passar rola por dentro
    'html.pgn-novo .pg-cartoes{grid-auto-rows:260px}',
    'html.pgn-novo .pg-cartao{display:flex;flex-direction:column;overflow:hidden}',
    'html.pgn-novo .pg-cartao>h3{flex:none}',
    'html.pgn-novo .pgn-corpo{' + ROLA + ';margin:0 -8px;padding:0 8px}',
    '@media(max-width:1100px){html.pgn-novo .pgn-palco{grid-template:"frente frente" auto "esq dir" auto/minmax(0,1fr) minmax(0,1fr)}.pgn-lado{height:380px;min-height:0}}',
    '@media(max-width:760px),(pointer:coarse) and (max-height:500px){html.pgn-novo .pgn-palco{grid-template:"frente" auto "esq" auto "dir" auto/minmax(0,1fr)}.pgn-lado{height:auto;max-height:360px;min-height:0}',
    '  html.pgn-novo .pg-cartoes{grid-auto-rows:auto}html.pgn-novo .pg-cartao{max-height:340px}.pgn-n:not(#_d),.pgn-at,.pgn-outra a{min-height:40px}}'
  ].join('\n');
  function estilo() { if ($('pgnEstilo')) return; var s = document.createElement('style'); s.id = 'pgnEstilo'; s.textContent = CSS; document.head.appendChild(s); }

  function montar() {
    if (montado) return true;
    var ref = $('pgPrazos'); if (!ref) return false;
    montado = true; estilo(); document.documentElement.classList.add('pgn-novo');
    var adm = document.createElement('div'); adm.className = 'pgn-adm'; adm.id = 'pgnAdm';
    var p = document.createElement('div'); p.className = 'pgn-palco'; p.id = 'pgnPalco';
    p.innerHTML = '<div class="pgn-lado pgn-esq" id="pgnEsq"></div>' +
      '<section class="pgn-frente" aria-label="Meu dia"><div class="pgn-topo"><span id="pgnData"></span><span id="pgnQuem"></span></div><h2 class="pgn-tit">Meu dia</h2>' +
      '<div class="pgn-anel"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="tr" cx="60" cy="60" r="52"/><g transform="rotate(-90 60 60)" id="pgnSegs"></g></svg>' +
      '<div class="meio"><span class="pgn-num" id="pgnNum">…</span><span class="pgn-rot" id="pgnNumRot">prazos</span></div></div>' +
      '<div class="pgn-nums" id="pgnNums"></div>' +
      '<a class="pgn-btn" href="minhas_tarefas.html?visao=Minhas">Abrir Minhas Tarefas</a>' +
      '<div class="pgn-outra"><a href="calendario_padrao_metalico.html">Agenda</a>·<a href="monitoramento_multi_oab.html">Intimações</a>·<a href="ponto_eletronico_padrao_metalico.html">Ponto</a></div></section>' +
      '<div class="pgn-lado pgn-dir" id="pgnDir"></div>';
    ref.before(adm); adm.after(p);
    p.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-pgn-parados]'); if (b && typeof window.abrirJanelaParados === 'function') window.abrirJanelaParados(b.getAttribute('data-pgn-parados'));
    });
    adm.addEventListener('click', function (ev) { if (ev.target.closest('#pgnLiberar')) trocarRegra(); });
    linhaAdm();
    return true;
  }
  function linhaAdm() {
    var a = $('pgnAdm'); if (!a) return;
    a.innerHTML = souAdmin ? (regraTodos ? 'Painel geral no jeito novo liberado para a equipe' : 'Painel geral no jeito novo: por enquanto só você vê') + ' · <button type="button" id="pgnLiberar">' + (regraTodos ? 'Voltar a só eu ver' : 'Liberar para a equipe') + '</button>' : '';
    a.hidden = !souAdmin;
  }
  async function trocarRegra() {
    var novo = !regraTodos;
    if (window.sagaConfirmar && !(await window.sagaConfirmar(novo ? 'Liberar o Painel geral no jeito novo para a equipe?' : 'Voltar o Painel geral no jeito novo só para você?',
      novo ? 'Todos passam a ver o quadro do alto com os prazos, o meu dia e o que precisa de atenção, e os cartões do mesmo tamanho. Dá para voltar quando quiser.' : 'A equipe volta a ver o Painel geral de antes.', novo ? 'Liberar' : 'Voltar', false))) return;
    var r = await window._sb.rpc('tela_nova_salvar', { p_tela: TELA, p_todos: novo });
    if (r.error) { var m = 'Não foi possível mudar: ' + (window.sagaErroBanco ? window.sagaErroBanco(r.error) : r.error.message); if (window.showToast) window.showToast(esc(m), 'error'); else if (window.sagaAviso) window.sagaAviso(m, 'error'); return; }
    regraTodos = !!(r.data && r.data[TELA]);
    try { localStorage.setItem(CHAVE, JSON.stringify({ todos: regraTodos })); } catch (e) {}
    linhaAdm();
  }

  function vs(meu, tot, prazo) {
    var p = tot ? Math.min(100, Math.round((meu || 0) * 100 / tot)) : 0;
    return '<div class="pg-vs"><div class="pg-vs-trilho"><i style="width:' + p + '%"></i></div><span>Você: <b>' + n(meu) + '</b> de <a href="minhas_tarefas.html?prazo=' + prazo + '&amp;visao=Todas">' + n(tot) + ' no escritório</a> (' + p + '%)</span></div>';
  }
  function parte(href, v, txt) { return '<a href="' + href + '">' + n(v) + ' ' + esc(txt) + '</a>'; }
  function desenhar() {
    var d = window.pgDados;
    if (!ativo() || !d || !montar()) return;
    var t = d.tarefas || {}, i = d.intimacoes || null, a = d.agenda || null, j = d.juridico || null, c = d.captacao || null, m = d.dinheiro || null, q = d.equipe || null;
    var agora = new Date();
    $('pgnData').textContent = DSL[agora.getDay()] + ', ' + String(agora.getDate()).padStart(2, '0') + '/' + String(agora.getMonth() + 1).padStart(2, '0');
    $('pgnQuem').textContent = d.escritorio && t.esc_atrasadas != null ? 'Você e o escritório' : 'Só os seus';
    var fatal = (t.cinco_dias || 0) + (i ? i.cinco_dias || 0 : 0) + (a ? a.prazos_cinco_dias || 0 : 0);
    var atraso = (t.atrasadas || 0) + (i ? i.atrasadas || 0 : 0);
    var hoje = (t.hoje || 0) + (a ? a.hoje || 0 : 0);
    var escr = d.escritorio && t.esc_atrasadas != null;
    // esquerda: prazos
    var pz = function (cls, cor, num, rot, href, partes, meu, tot, prazo) {
      return '<div class="pgn-pz" style="--pgn-c:' + cor + '"><a class="pgn-pz-l" href="' + href + '"><span class="pgn-pz-n">' + n(num) + '</span><span class="pgn-pz-r"><i style="color:' + cor + ';background:' + cor + '"></i>' + rot + '</span></a>' +
        '<div class="pg-prazo-partes">' + partes.filter(Boolean).join('') + '</div>' + (escr ? vs(meu, tot, prazo) : '<div class="pgn-so">Só as suas.</div>') + '</div>';
    };
    $('pgnEsq').innerHTML = '<span class="pgn-rot">Prazos</span><div class="pgn-tit">' + (fatal + atraso + hoje ? n(fatal + atraso + hoje) + ' para cuidar' : 'Tudo em dia') + '</div><div class="pgn-rola">' +
      pz('fatal', COR.fatal, fatal, 'Prazo fatal nos próximos 5 dias', 'minhas_tarefas.html?prazo=5dias&amp;visao=Minhas',
        [parte('minhas_tarefas.html?prazo=5dias&amp;visao=Minhas', t.cinco_dias, 'tarefas'), i ? parte('monitoramento_multi_oab.html', i.cinco_dias, 'intimações') : '', a ? parte('calendario_padrao_metalico.html', a.prazos_cinco_dias, 'prazos na agenda') : ''], t.cinco_dias, t.esc_cinco_dias, '5dias') +
      pz('atraso', COR.atraso, atraso, 'Atrasados', 'minhas_tarefas.html?prazo=atrasadas&amp;visao=Minhas',
        [parte('minhas_tarefas.html?prazo=atrasadas&amp;visao=Minhas', t.atrasadas, 'tarefas'), i ? parte('monitoramento_multi_oab.html', i.atrasadas, 'intimações') : ''], t.atrasadas, t.esc_atrasadas, 'atrasadas') +
      pz('hoje', COR.hoje, hoje, 'Para hoje', 'minhas_tarefas.html?prazo=hoje&amp;visao=Minhas',
        [parte('minhas_tarefas.html?prazo=hoje&amp;visao=Minhas', t.hoje, 'tarefas'), a ? parte('calendario_padrao_metalico.html', a.hoje, 'compromissos') : ''], t.hoje, t.esc_hoje, 'hoje') + '</div>';
    // meio: anel com os três prazos
    var tot = fatal + atraso + hoje, tt = tot || 1, pa = atraso / tt * 100, pf = fatal / tt * 100, ph = Math.max(0, 100 - pa - pf);
    var seg = function (cor, len, off) { return len > 0 ? '<circle class="seg" cx="60" cy="60" r="52" pathLength="100" stroke="' + cor + '" stroke-dasharray="' + len.toFixed(2) + ' ' + (100 - len).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '"/>' : ''; };
    $('pgnSegs').innerHTML = tot ? seg(COR.atraso, pa, 0) + seg(COR.fatal, pf, pa) + seg(COR.hoje, ph, pa + pf) : '';
    $('pgnNum').textContent = n(tot); $('pgnNumRot').textContent = tot === 1 ? 'prazo' : 'prazos';
    var nb = function (href, v, rot, cor) { return '<a class="pgn-n" href="' + href + '"><b' + (cor ? ' style="color:' + cor + '"' : '') + '>' + n(v) + '</b>' + rot + '</a>'; };
    $('pgnNums').innerHTML = nb('minhas_tarefas.html?prazo=atrasadas&amp;visao=Minhas', atraso, 'atrasados', COR.atraso) + nb('minhas_tarefas.html?prazo=5dias&amp;visao=Minhas', fatal, 'em 5 dias', COR.fatal) +
      nb('minhas_tarefas.html?prazo=hoje&amp;visao=Minhas', hoje, 'para hoje', COR.hoje) + nb('minhas_tarefas.html?visao=Minhas', t.abertas, 'tarefas abertas', '') +
      (i ? nb('monitoramento_multi_oab.html', i.hoje, 'intimações hoje', '') : '') + (d.pedidos_saga != null ? nb('pedidos_claude.html', d.pedidos_saga, 'pedidos do Saga IA', '') : '');
    // direita: precisa de atenção (só o que tem número)
    var L = [];
    var it = function (v, rot, sub, href, ruim, parados) {
      if (!v) return;
      L.push(parados ? '<button type="button" class="pgn-at' + (ruim ? ' ruim' : '') + '" data-pgn-parados="' + parados + '"><b>' + n(v) + '</b><span>' + esc(rot) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span></button>'
        : '<a class="pgn-at' + (ruim ? ' ruim' : '') + '" href="' + href + '"><b>' + n(v) + '</b><span>' + esc(rot) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span></a>');
    };
    if (i) it(i.sem_processo, 'Intimações fora do SAGA', 'Sem processo cadastrado', 'monitoramento_multi_oab.html', true);
    if (j) { it(j.parados_90, 'Processos parados há mais de 90 dias', 'Jurídico', '', true, '90'); it(j.protocolar_novamente, 'Protocolar novamente', 'Jurídico', 'lista_processos_padrao_metalico.html?fase=juridico', true);
      it(j.parados_30, 'Processos parados há mais de 30 dias', 'Jurídico', '', false, '30'); it(j.sem_data, 'Processos sem data de movimentação', 'Jurídico', '', false, 'sem');
      it(j.sem_resumo, 'Processos sem o resumo do agente', 'Jurídico', '', false, 'resumo'); it(j.sem_numero, 'Sem número CNJ (não protocolados)', 'Jurídico', 'lista_processos_padrao_metalico.html?fase=juridico', false); }
    if (m) { it(m.parcelas_atrasadas, 'Parcelas atrasadas', 'Financeiro', 'financeiro.html?aba=parcelas', true); it(m.parcelas_5_dias, 'Parcelas que vencem em 5 dias', 'Financeiro', 'financeiro.html?aba=parcelas', false); }
    if (c) { it(c.emails_erro, 'E-mails com erro', 'Captação', 'disparos_email.html', true); it(c.buscas_a_fazer, 'Pedidos de busca a fazer', 'Captação', 'pedidos_busca.html', false); }
    if (q) { it(q.pedidos_entrada, 'Pedidos de entrada esperando', 'Equipe', 'ponto_eletronico_padrao_metalico.html?aba=acessos', true); it(q.sugestoes_novas, 'Sugestões novas', 'Equipe', 'sugestoes.html', false); }
    $('pgnDir').innerHTML = '<span class="pgn-rot">Precisa de atenção</span><div class="pgn-tit">' + (L.length ? L.length + (L.length === 1 ? ' assunto' : ' assuntos') : 'Tudo em dia') + '</div><div class="pgn-rola">' +
      (L.join('') || '<div class="pgn-vazio">Nada esperando por você agora.</div>') + '</div>';
    cartoes();
  }
  // cartões de baixo: o que vem depois do título vai para uma caixa que rola (mesmo tamanho para todos)
  function cartoes() {
    var box = $('pgCartoes'); if (!box) return;
    box.querySelectorAll('.pg-cartao').forEach(function (c) {
      if (c.querySelector(':scope>.pgn-corpo')) return;
      var h = c.querySelector(':scope>h3'), corpo = document.createElement('div'); corpo.className = 'pgn-corpo';
      [].slice.call(c.childNodes).forEach(function (x) { if (x !== h) corpo.appendChild(x); });
      c.appendChild(corpo);
    });
  }

  function ligar() {
    var orig = window.pgPintar;
    if (typeof orig === 'function' && !orig._pgn) {
      var novo = function () { var r = orig.apply(this, arguments); try { desenhar(); } catch (e) { console.warn('Painel geral novo:', e); } return r; };
      novo._pgn = true; window.pgPintar = novo;
    }
    if (ativo()) { estilo(); document.documentElement.classList.add('pgn-novo'); }
    desenhar();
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
      if (ativo() && !antes) { estilo(); document.documentElement.classList.add('pgn-novo'); desenhar(); }
      if (!ativo() && antes && $('pgnPalco') && window.sagaRecarregar) window.sagaRecarregar();
      if (!ativo()) document.documentElement.classList.remove('pgn-novo');
      linhaAdm();
    });
  }
  if (ativo()) { estilo(); document.documentElement.classList.add('pgn-novo'); }
  ligar();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', regra); else regra();
  window.SagaPainelNovo = { ativo: ativo, desenhar: desenhar };
})();
