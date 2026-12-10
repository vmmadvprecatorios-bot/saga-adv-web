/* FILTRO DOS EVENTOS DA AGENDA (10/12/2026, Dr. Victor: "fazer um filtro na Agenda, para filtrar os eventos").
   Botão "Filtros" na barra da Agenda abre o painel: busca (título, cliente, código VMM, número do processo, local, pessoa),
   TIPO (uma escolha por categoria da legenda + os prazos de tarefas/intimações), SITUAÇÃO (abertos/concluídos) e
   QUEM VÊ (particular × escritório, só na Minha agenda), cada opção com a quantidade no período que está na tela.
   O filtro vale nas 4 visões (mês, semana, dia, lista) e nos gráficos: a tela carrega o período inteiro
   (compromissosTodos / tarefasTodas) e aplicarFiltrosAgenda() deixa em compromissos/tarefas só o que passa.
   O estado volta pelo SagaVolta da Agenda (chave 'agenda', campo filtros); o painel aberto/fechado fica em
   localStorage saga-agenda-filtros-aberto. Texto de fora sempre pela sagaEsc. */
(function () {
  'use strict';
  var F = { busca: '', tipos: [], situacao: '', vis: '' };
  var esc = function (t) { return window.sagaEsc ? window.sagaEsc(t) : String(t == null ? '' : t).replace(/[&<>"'`]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var norm = function (t) { return String(t == null ? '' : t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var TAR = '_tarefas';
  var aberto = (function () { try { return localStorage.getItem('saga-agenda-filtros-aberto') === '1'; } catch (e) { return false; } })();

  function escritorio() { return window.escopoAgenda === 'escritorio'; }
  function nomeTarefas() { return escritorio() ? 'Prazos de intimação' : 'Minhas tarefas'; }
  function chaveTipo(c) { var k = c.tipo ? ((window.chaveTipoExistente && chaveTipoExistente(c.tipo)) || c.tipo) : '_sem'; return k; }
  function nomeTipo(k) { if (k === TAR) return nomeTarefas(); if (k === '_sem') return 'Sem categoria'; return (window.nomeDoTipo && nomeDoTipo(k)) || k; }
  function corTipo(k) { if (k === TAR) return window.COR_TAREFA || '#e8b84c'; if (k === '_sem') return 'var(--muted)'; return (window.corDoTipo && corDoTipo(k)) || 'var(--gold)'; }
  function nomePessoa(id) { try { return (window.nomesRoscasAgenda && nomesRoscasAgenda.get(id)) || ''; } catch (e) { return ''; } }

  // ---------- regras de cada filtro ----------
  function textoComp(c) {
    var p = c.proc_f || {}, t = p.tit_f || {}, cl = c.cli_f || {};
    return [c.titulo, c.observacao, c.local_ou_link, nomeTipo(chaveTipo(c)), cl.nome_completo, cl.codigo, p.codigo, p.numero_processo_cnj, t.nome_completo, t.codigo,
      nomePessoa(c.responsavel_id), nomePessoa(c.criado_por_id), c.contato_email].join(' \u0001 ');
  }
  function textoTar(t) {
    return [t.titulo, t._tituloOriginal, t.codigo, t.cliente, t.numero_processo, t.numero_processo_cnj, t.tipo, nomePessoa(t.responsavel_id)].join(' \u0001 ');
  }
  function bateBusca(texto) {
    var b = F.busca.trim(); if (!b) return true;
    var alvo = norm(texto), dig = b.replace(/\D/g, '');
    // número do processo ou código com ou sem pontos/traço: compara só os dígitos
    if (dig.length >= 4 && dig.length >= b.replace(/[\s.\-\/]/g, '').length - 3) {
      var ds = String(texto).replace(/[^\d\u0001]/g, ''); if (ds.indexOf(dig) >= 0) return true;
    }
    return norm(b).split(/\s+/).filter(Boolean).every(function (p) { return alvo.indexOf(p) >= 0; });
  }
  function concluidoComp(c) { return !!c.concluido; }
  function passaComp(c, sem) {
    if (sem !== 'tipo' && F.tipos.length && F.tipos.indexOf(chaveTipo(c)) < 0) return false;
    if (sem !== 'situacao' && F.situacao && (F.situacao === 'concluidos') !== concluidoComp(c)) return false;
    if (sem !== 'vis' && F.vis && !escritorio() && c.visibilidade !== F.vis) return false;
    if (sem !== 'busca' && !bateBusca(textoComp(c))) return false;
    return true;
  }
  function passaTar(t, sem) {
    if (sem !== 'tipo' && F.tipos.length && F.tipos.indexOf(TAR) < 0) return false;
    if (sem !== 'situacao' && F.situacao && (F.situacao === 'concluidos') !== !!t.concluida) return false;
    if (sem !== 'vis' && F.vis && !escritorio()) return false; // tarefa não é evento particular nem do escritório
    if (sem !== 'busca' && !bateBusca(textoTar(t))) return false;
    return true;
  }
  function ativos() { return (F.busca.trim() ? 1 : 0) + (F.tipos.length ? 1 : 0) + (F.situacao ? 1 : 0) + (F.vis && !escritorio() ? 1 : 0); }

  // ---------- desenho ----------
  function contar(fnComp, fnTar, sem) {
    var C = window.compromissosTodos || [], T = window.tarefasTodas || [], n = 0;
    C.forEach(function (c) { if (passaComp(c, sem) && fnComp(c)) n++; });
    T.forEach(function (t) { if (passaTar(t, sem) && fnTar(t)) n++; });
    return n;
  }
  function pilula(grupo, valor, rotulo, n) {
    var at = F[grupo] === valor;
    return '<button type="button" class="ag-f-op' + (at ? ' active' : '') + '" aria-pressed="' + at + '" data-g="' + grupo + '" data-v="' + esc(valor) + '">' + esc(rotulo) +
      (n != null ? ' <span class="ag-f-q">' + n + '</span>' : '') + '</button>';
  }
  function desenharPainel() {
    var el = document.getElementById('agFiltros'); if (!el) return;
    var foco = document.activeElement && document.activeElement.id === 'agFiltroBusca' ? [document.activeElement.selectionStart, document.activeElement.selectionEnd] : null;
    var C = window.compromissosTodos || [], T = window.tarefasTodas || [];
    // tipos: os da legenda que aparecem no período + os escolhidos (mesmo zerados) + os prazos
    var chaves = [];
    C.forEach(function (c) { var k = chaveTipo(c); if (chaves.indexOf(k) < 0) chaves.push(k); });
    F.tipos.forEach(function (k) { if (k !== TAR && chaves.indexOf(k) < 0) chaves.push(k); });
    var ordem = Object.keys(window.categoriasMap || {});
    chaves.sort(function (a, b) { var ia = ordem.indexOf(a), ib = ordem.indexOf(b); if (ia < 0) ia = 999; if (ib < 0) ib = 999; return ia - ib || nomeTipo(a).localeCompare(nomeTipo(b), 'pt-BR'); });
    if (T.length || F.tipos.indexOf(TAR) >= 0) chaves.push(TAR);
    var tiposHtml = chaves.map(function (k) {
      var n = k === TAR ? contar(function () { return false; }, function () { return true; }, 'tipo') : contar(function (c) { return chaveTipo(c) === k; }, function () { return false; }, 'tipo');
      var at = F.tipos.indexOf(k) >= 0;
      return '<button type="button" class="ag-f-tipo' + (at ? ' active' : '') + (n ? '' : ' zero') + '" aria-pressed="' + at + '" data-tipo="' + esc(k) + '"><i style="background:' + esc(corTipo(k)) + '"></i>' + esc(nomeTipo(k)) + ' <span class="ag-f-q">' + n + '</span></button>';
    }).join('') || '<span class="ag-f-vazio">Nenhum evento neste período.</span>';
    var todosN = contar(function () { return true; }, function () { return true; }, 'situacao');
    var html =
      '<div class="ag-f-linha ag-f-busca-linha"><label class="ag-f-busca"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2"/><path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
        '<input id="agFiltroBusca" type="search" autocomplete="off" placeholder="Buscar: título, cliente, código VMM, nº do processo, local ou pessoa" aria-label="Buscar nos eventos" value="' + esc(F.busca) + '"></label></div>' +
      '<div class="ag-f-linha"><span class="ag-f-rot">Tipo</span><div class="ag-f-ops" role="group" aria-label="Tipo do evento">' + tiposHtml + '</div></div>' +
      '<div class="ag-f-linha ag-f-duas"><div class="ag-f-bloco"><span class="ag-f-rot">Situação</span><div class="ag-f-ops" role="group" aria-label="Situação">' +
        pilula('situacao', '', 'Todos', todosN) + pilula('situacao', 'abertos', 'Abertos', contar(function (c) { return !concluidoComp(c); }, function (t) { return !t.concluida; }, 'situacao')) +
        pilula('situacao', 'concluidos', 'Concluídos', contar(concluidoComp, function (t) { return !!t.concluida; }, 'situacao')) + '</div></div>' +
      (escritorio() ? '' : '<div class="ag-f-bloco"><span class="ag-f-rot">Quem vê</span><div class="ag-f-ops" role="group" aria-label="Quem vê o evento">' +
        pilula('vis', '', 'Todos', contar(function () { return true; }, function () { return true; }, 'vis')) +
        pilula('vis', 'particular', 'Particulares', contar(function (c) { return c.visibilidade === 'particular'; }, function () { return false; }, 'vis')) +
        pilula('vis', 'escritorio', 'Do escritório', contar(function (c) { return c.visibilidade === 'escritorio'; }, function () { return false; }, 'vis')) + '</div></div>') +
      '</div>' +
      '<div class="ag-f-pe"><span class="ag-f-total" id="agFiltrosTotal"></span><button type="button" class="ag-f-limpar" data-limpar' + (ativos() ? '' : ' disabled') + '>Limpar filtros</button></div>';
    el.innerHTML = html;
    if (foco) { var inp = document.getElementById('agFiltroBusca'); inp.focus(); try { inp.setSelectionRange(foco[0], foco[1]); } catch (e) {} }
    atualizarTotal();
  }
  function atualizarTotal() {
    var tot = (window.compromissosTodos || []).length + (window.tarefasTodas || []).length, vis = (window.compromissos || []).length + (window.tarefas || []).length;
    var txt = ativos() ? 'Mostrando ' + vis + ' de ' + tot + ' evento' + (tot === 1 ? '' : 's') + ' ' + periodo() : tot + ' evento' + (tot === 1 ? '' : 's') + ' ' + periodo();
    var a = document.getElementById('agFiltrosTotal'); if (a) a.textContent = txt;
    return { vis: vis, tot: tot };
  }
  function periodo() { var v = window.viewAtual; return v === 'semana' ? 'nesta semana' : v === 'dia' ? 'neste dia' : 'neste mês'; }
  function desenharResumo() {
    var el = document.getElementById('agFiltrosResumo'), num = document.getElementById('agFiltrosNum'), btn = document.getElementById('btnFiltrosAg');
    var n = ativos();
    if (num) { num.hidden = !n; num.textContent = n || ''; }
    if (btn) { btn.classList.toggle('com-filtro', !!n); btn.setAttribute('aria-expanded', aberto ? 'true' : 'false'); btn.classList.toggle('active', aberto); }
    if (!el) return;
    // com o painel aberto o resumo repetiria os mesmos filtros: só aparece com o painel fechado
    if (!n || aberto) { if (!el.hidden) mostrar(el, false); return; }
    var chips = [];
    if (F.busca.trim()) chips.push(['busca', '', 'Busca: “' + F.busca.trim() + '”']);
    F.tipos.forEach(function (k) { chips.push(['tipo', k, nomeTipo(k)]); });
    if (F.situacao) chips.push(['situacao', '', F.situacao === 'abertos' ? 'Só abertos' : 'Só concluídos']);
    if (F.vis && !escritorio()) chips.push(['vis', '', F.vis === 'particular' ? 'Só particulares' : 'Só do escritório']);
    var c = atualizarTotal();
    el.innerHTML = '<span class="ag-r-txt">Filtro: ' + c.vis + ' de ' + c.tot + '</span>' + chips.map(function (x) {
      return '<button type="button" class="ag-r-chip" data-tirar="' + x[0] + '" data-v="' + esc(x[1]) + '" title="Tirar este filtro">' + esc(x[2]) + ' <span aria-hidden="true">×</span></button>';
    }).join('') + '<button type="button" class="ag-f-limpar" data-limpar>Limpar filtros</button>';
    if (el.hidden) mostrar(el, true);
  }
  function mostrar(el, sim) {
    if (window.sagaRecolher) window.sagaRecolher(el, !sim); else el.hidden = !sim;
  }

  // ---------- mudar ----------
  var tBusca = null;
  function mudou(redesenharPainel) {
    if (window.aplicarFiltrosAgenda) aplicarFiltrosAgenda();
    if (window.renderizarView) renderizarView(null);
    if (redesenharPainel !== false) desenharPainel(); else atualizarTotal();
    desenharResumo();
  }
  function limpar() { F = { busca: '', tipos: [], situacao: '', vis: '' }; mudou(); }
  function ligar() {
    var btn = document.getElementById('btnFiltrosAg'), painel = document.getElementById('agFiltros'), resumo = document.getElementById('agFiltrosResumo');
    if (!btn || !painel) return;
    btn.addEventListener('click', function () {
      aberto = !aberto;
      try { localStorage.setItem('saga-agenda-filtros-aberto', aberto ? '1' : '0'); } catch (e) {}
      if (aberto) desenharPainel();
      mostrar(painel, aberto); desenharResumo();
      if (aberto) setTimeout(function () { var i = document.getElementById('agFiltroBusca'); if (i && window.matchMedia('(pointer:fine)').matches) i.focus(); }, 60);
    });
    painel.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-limpar')) return limpar();
      if (b.dataset.tipo) { var k = b.dataset.tipo, i = F.tipos.indexOf(k); if (i >= 0) F.tipos.splice(i, 1); else F.tipos.push(k); return mudou(); }
      if (b.dataset.g) { F[b.dataset.g] = b.dataset.v; return mudou(); }
    });
    painel.addEventListener('input', function (e) {
      if (e.target.id !== 'agFiltroBusca') return;
      F.busca = e.target.value; clearTimeout(tBusca);
      tBusca = setTimeout(function () { mudou(); }, 220);
    });
    painel.addEventListener('keydown', function (e) { if (e.target.id === 'agFiltroBusca' && e.key === 'Escape' && F.busca) { e.preventDefault(); e.stopPropagation(); e.target.value = ''; F.busca = ''; mudou(); } });
    if (resumo) resumo.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-limpar')) return limpar();
      var g = b.dataset.tirar;
      if (g === 'busca') F.busca = ''; else if (g === 'tipo') F.tipos = F.tipos.filter(function (k) { return k !== b.dataset.v; }); else if (g) F[g] = '';
      mudou();
    });
    if (aberto) { painel.hidden = false; }
    desenharResumo();
  }
  // CSS próprio (só variáveis do tema)
  var css = document.createElement('style');
  css.textContent =
    '.btn-filtros-ag{display:inline-flex;align-items:center;gap:6px}' +
    '.btn-filtros-ag .ag-f-num{min-width:18px;height:18px;border-radius:9px;padding:0 5px;background:var(--gold);color:var(--navy-1);font-size:10.5px;font-weight:700;display:inline-flex;align-items:center;justify-content:center}' +
    '.ag-filtros{background:var(--panel);border:1px solid var(--border-soft);border-radius:14px;padding:14px 16px;margin:-4px 0 14px;display:flex;flex-direction:column;gap:12px}' +
    '.ag-filtros[hidden],.ag-filtros-resumo[hidden]{display:none}' +
    '.ag-f-linha{display:flex;gap:10px;align-items:flex-start;min-width:0}.ag-f-duas{flex-wrap:wrap;gap:12px 28px}.ag-f-bloco{display:flex;gap:10px;align-items:flex-start;min-width:0}' +
    '.ag-f-rot{flex:0 0 64px;font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;padding-top:7px}' +
    '.ag-f-ops{display:flex;flex-wrap:wrap;gap:6px;min-width:0}' +
    '.ag-f-tipo,.ag-f-op{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 11px;border-radius:999px;font:inherit;font-size:12px;color:var(--text);cursor:pointer;white-space:nowrap}' +
    '.ag-f-tipo.active,.ag-f-op.active{border:1px solid var(--gold);background:color-mix(in srgb,var(--gold) 14%,transparent);font-weight:500}' +
    '.ag-f-tipo:not(.active),.ag-f-op:not(.active){border:1px solid transparent}' +
    '.ag-f-tipo i{width:9px;height:9px;border-radius:50%;flex:0 0 auto}.ag-f-tipo.zero{color:var(--muted)}' +
    '.ag-f-q{font-size:11px;color:var(--muted);font-variant-numeric:lining-nums tabular-nums}' +
    '.ag-f-busca{display:flex;align-items:center;gap:8px;flex:1;min-width:0;height:36px;padding:0 12px;border:1px solid var(--border-soft);border-radius:10px;background:var(--navy-1,transparent);color:var(--muted)}' +
    '.ag-f-busca svg{width:15px;height:15px;flex:0 0 auto}.ag-f-busca input{flex:1;min-width:0;border:0!important;box-shadow:none!important;padding:0!important;background:transparent!important;color:var(--text);font:inherit;font-size:13px;outline:none;height:100%}' +
    '.ag-f-pe{display:flex;align-items:center;justify-content:space-between;gap:10px;border-top:1px solid var(--border-soft);padding-top:10px;font-size:12px;color:var(--muted)}' +
    '.ag-f-limpar{font:inherit;font-size:12px;height:30px;padding:0 12px;border-radius:999px;cursor:pointer;color:var(--gold-light)}.ag-f-limpar:disabled{opacity:.45;cursor:default}' +
    '.ag-f-vazio{font-size:12px;color:var(--muted);padding-top:6px}' +
    '.ag-filtros-resumo{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:-4px 0 12px;font-size:12px;color:var(--muted)}' +
    '.ag-r-txt{margin-right:4px}.ag-r-chip{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border-radius:999px;border:1px solid color-mix(in srgb,var(--gold) 55%,transparent);background:color-mix(in srgb,var(--gold) 12%,transparent);color:var(--text);font:inherit;font-size:12px;cursor:pointer}' +
    '@media (max-width:760px){.ag-filtros{padding:12px}.ag-f-linha,.ag-f-bloco{flex-direction:column;gap:6px}.ag-f-rot{flex:none;padding-top:0}.ag-f-tipo,.ag-f-op,.ag-f-limpar,.ag-r-chip{height:40px}.ag-f-busca{height:42px;width:100%;flex:none;box-sizing:border-box}.ag-f-busca-linha{flex-direction:row}.ag-f-busca input{font-size:16px}}';
  document.head.appendChild(css);

  window.SagaAgendaFiltros = {
    filtrarComp: function (lista) { return lista.filter(function (c) { return passaComp(c); }); },
    filtrarTar: function (lista) { return lista.filter(function (t) { return passaTar(t); }); },
    atualizar: function () { if (aberto) desenharPainel(); desenharResumo(); },
    estado: function () { return JSON.parse(JSON.stringify(F)); },
    voltar: function (e) {
      if (!e || typeof e !== 'object') return;
      F = { busca: typeof e.busca === 'string' ? e.busca.slice(0, 120) : '', tipos: Array.isArray(e.tipos) ? e.tipos.filter(function (x) { return typeof x === 'string'; }).slice(0, 30) : [],
        situacao: ['abertos', 'concluidos'].indexOf(e.situacao) >= 0 ? e.situacao : '', vis: ['particular', 'escritorio'].indexOf(e.vis) >= 0 ? e.vis : '' };
    },
    limpar: limpar
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ligar); else ligar();
})();
