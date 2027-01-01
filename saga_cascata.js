/* SAGA · Efeito cascata no sistema inteiro (01/01/2027, Dr. Victor: "gostei muito desse efeito de movimento no calendário;
   quero utilizar esse efeito de movimento como padrão no sistema inteiro" e "Pode fazer o efeito cascata no sistema inteiro").
   Carregado sozinho pelo saga_ui.js (nenhuma tela precisa de <script>).

   O QUE FAZ: quando uma lista, um quadro de cartões ou uma grade aparece ou muda (abrir a tela, filtrar, buscar, trocar de
   página ou de aba, chegar um item novo), os itens NOVOS entram um depois do outro: cada um sobe 8 px e aparece, com um
   atraso de 28 ms em relação ao anterior (no máximo 300 ms), em 380 ms na curva do sistema. É o mesmo movimento da troca
   de mês da Agenda nova.

   REGRAS (para não pesar nem incomodar):
   - só os itens NOVOS se mexem: o que já estava na tela fica parado (concluir uma tarefa, atualizar a lista em segundo
     plano ou gravar uma célula não faz a lista inteira dançar). "Novo" = texto do item que não estava naquele lugar
     (sem contar os números: uma contagem ou hora que muda não faz o item entrar de novo);
   - só os itens À VISTA (dentro da tela) e no máximo 24 por vez; o resto aparece na hora;
   - só transform e opacity (nada muda de tamanho nem de lugar: o menu lateral e a barra de cima nunca se mexem);
   - nunca no menu lateral, na barra de cima, no sino, em menus suspensos, calendário de data, avisos, gráficos,
     botões e pílulas de barra, no editor de planilhas e na grade do calendário (que tem o movimento próprio);
   - item que já está com movimento próprio (sagaRecolher, sagaRiscar, janela abrindo) não recebe outro;
   - "Efeitos de movimento" desligado (ou "reduzir movimento" no aparelho) = tudo aparece na hora;
   - bloco que não deve ter o efeito: data-saga-sem-cascata (nele ou num pai). */
(function () {
  'use strict';
  if (window.SagaCascata) return;
  var CURVA = 'cubic-bezier(.22,.78,.25,1)', DUR = 380, PASSO = 28, ATRASO_MAX = 300, MAX_ITENS = 24, MAX_FILHOS = 80;
  var FORA = '#sidebarSaga,.topbar,header,#notifPop,#sagaPortao,#sagaConfirma,.saga-perg,[data-saga-sem-cascata],' +
    '[role=menu],[role=listbox],[role=tooltip],[role=status],[role=alert],.toast,.saga-aviso-canto,.saga-fala,' +
    '[class*="dropdown"],[class*="popover"],[class*="tooltip"],[class*="typeahead"],.saga-cal,.saga-cal-painel,' +
    '.calendario-conteudo,.calendario-copia,#quickSearchResults,[class*="autocomplete"],svg,canvas,select,' +
    '[contenteditable="true"],.cc-menu,.saga-sit';
  var MOLDURA = '#sidebarSaga,#topbarSaga,.topbar,#notifPop';
  var PAGINA_FORA = /editor_planilha\.html|editor_pdf\.html|login_padrao_metalico\.html|autorizar_conector\.html/;
  if (PAGINA_FORA.test(location.pathname)) { window.SagaCascata = { ligado: false }; return; }

  function reduzido() {
    try { if (localStorage.getItem('saga-movimento') === 'reduzido') return true; } catch (e) {}
    return document.documentElement.classList.contains('saga-sem-movimento');
  }
  // assinatura de um item: o começo do texto dele (ou a imagem/o id, se não tiver texto)
  function assinatura(el) {
    var t = (el.textContent || '').replace(/\d+/g, '#').replace(/\s+/g, ' ').trim().slice(0, 90); // números (contagens, horas) não contam: mudar um número não faz o item entrar de novo
    if (!t) { var i = el.querySelector && el.querySelector('img[src]'); t = i ? i.getAttribute('src').slice(-60) : (el.id || el.className || el.tagName); }
    return t;
  }
  // lugar do contêiner na tela, que continua o mesmo quando a tela redesenha o bloco inteiro
  function lugar(el) {
    var partes = [], n = el, k = 0;
    while (n && n.nodeType === 1 && k < 8) {
      if (n.id) { partes.unshift('#' + n.id); break; }
      var c = (typeof n.className === 'string' ? n.className : '').split(/\s+/).filter(function (x) { return x && !/^(active|aberto|open|on|ativo|ativa|selected|hover|foco)$/.test(x); })[0] || '';
      var i = 0, s = n; while ((s = s.previousElementSibling)) if (s.tagName === n.tagName) i++;
      partes.unshift(n.tagName + (c ? '.' + c : '') + ':' + i);
      n = n.parentElement; k++;
    }
    return partes.join('>');
  }
  var vistos = new Map(); // lugar -> Set de assinaturas da última vez
  var emMovimento = new WeakSet();
  function dentroDeMovimento(el) {
    for (var n = el.parentElement, k = 0; n && k < 12; n = n.parentElement, k++) if (emMovimento.has(n)) return true;
    return false;
  }
  function podeItem(el) {
    if (el.nodeType !== 1 || /^(SCRIPT|STYLE|LINK|TEMPLATE|BR|OPTION|INPUT|TEXTAREA|SELECT|SVG)$/i.test(el.tagName)) return false;
    if (el.hidden) return false;
    return true;
  }
  // só LISTAS (itens parecidos um com o outro: mesma etiqueta e classe na maioria), para um cartão que troca um pedaço
  // por dentro não "dançar" os pedaços dele
  function pareceLista(filhos) {
    if (filhos.length < 2) return false;
    var cont = {}, max = 0;
    filhos.forEach(function (f) { var c = (typeof f.className === 'string' ? f.className.trim().split(/\s+/)[0] : '') || ''; var k = f.tagName + '.' + c; cont[k] = (cont[k] || 0) + 1; if (cont[k] > max) max = cont[k]; });
    return max >= 2 && max / filhos.length >= 0.6;
  }
  var forcados = new WeakSet();
  var pendentes = new Set(), agendado = false;
  function agendar(alvo) {
    pendentes.add(alvo);
    if (agendado) return; agendado = true;
    requestAnimationFrame(function () { agendado = false; var l = Array.from(pendentes); pendentes.clear(); processar(l); });
  }
  function profundidade(el) { var d = 0; while ((el = el.parentElement)) d++; return d; }

  var gasto = { obs: 0, proc: 0 };
  function processar(alvos) {
    var t0 = performance.now();
    try { processar2(alvos); } finally { gasto.proc += performance.now() - t0; }
  }
  function processar2(alvos) {
    if (reduzido() || document.hidden) { alvos.forEach(lembrar); return; }
    alvos.sort(function (a, b) { return profundidade(a) - profundidade(b); });
    var vh = window.innerHeight, vw = window.innerWidth;
    var fila = []; // no máximo MAX_ITENS itens em movimento por vez na tela toda (várias colunas juntas)
    alvos.forEach(function (box) {
      if (!box.isConnected) return;
      if (box === document.body || box === document.documentElement || box.closest(FORA)) return;
      if (box.querySelector(MOLDURA)) return; // bloco que tem o menu lateral ou a barra de cima dentro: nunca se mexe
      var filhos = [].slice.call(box.children, 0, MAX_FILHOS).filter(podeItem);
      var chave = lugar(box), antes = vistos.get(chave), agora = new Set();
      filhos.forEach(function (f) { agora.add(assinatura(f)); });
      vistos.set(chave, agora);
      if (vistos.size > 600) { var primeiro = vistos.keys().next().value; vistos.delete(primeiro); }
      if (dentroDeMovimento(box)) return;
      if (!forcados.has(box) && !pareceLista(filhos)) return;
      forcados.delete(box);
      var novos = filhos.filter(function (f) { return !antes || !antes.has(assinatura(f)); });
      if (!novos.length || fila.length >= MAX_ITENS) return;
      // 1º passo: só MEDIR (nenhum movimento começa aqui; começar um movimento no meio das medidas obrigaria a tela
      // inteira a ser recalculada a cada item: medido, 200 ms num quadro de 600 cartões)
      for (var i = 0; i < novos.length && fila.length < MAX_ITENS; i++) {
        var el = novos[i];
        if (el.closest(FORA) || el.querySelector(MOLDURA) || (el.getAnimations && el.getAnimations().length)) continue;
        var r = el.getBoundingClientRect();
        if (r.height < 28 || r.width < 40) continue;          // pedacinho de texto, selo, ícone: fica parado
        if (/^(BUTTON|A|LABEL)$/.test(el.tagName) && r.height < 44) continue; // botões e pílulas de barra ficam parados
        if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue; // fora da tela: aparece na hora
        var cs = getComputedStyle(el);
        if (cs.display === 'inline' || cs.position === 'fixed' || cs.position === 'absolute') continue;
        fila.push(el); emMovimento.add(el); // marcado já: a lista de dentro dele não entra de novo
      }
    });
    // 2º passo: começar todos os movimentos de uma vez, um depois do outro
    fila.forEach(function (el, k) {
      var a = el.animate([{ opacity: 0, transform: 'translateY(8px) scale(.985)' }, { opacity: 1, transform: 'none' }],
        { duration: DUR, delay: Math.min(k * PASSO, ATRASO_MAX), easing: CURVA, fill: 'backwards' });
      var fim = function () { emMovimento.delete(el); };
      a.finished.then(fim, fim);
    });
  }
  function lembrar(box) {
    if (!box.isConnected) return;
    var agora = new Set();
    [].slice.call(box.children, 0, MAX_FILHOS).filter(podeItem).forEach(function (f) { agora.add(assinatura(f)); });
    vistos.set(lugar(box), agora);
  }

  var obs = new MutationObserver(function (lista) {
    var t0 = performance.now();
    try { observar(lista); } finally { gasto.obs += performance.now() - t0; }
  });
  function observar(lista) {
    for (var i = 0; i < lista.length; i++) {
      var m = lista[i];
      if (m.type !== 'childList' || !m.addedNodes.length) continue;
      var alvo = m.target;
      if (alvo.nodeType !== 1) continue;
      var temEl = false;
      for (var j = 0; j < m.addedNodes.length; j++) if (m.addedNodes[j].nodeType === 1) { temEl = true; break; }
      if (!temEl) continue;
      agendar(alvo);
      // o bloco que chegou pode trazer listas dentro (a tela redesenhou o quadro inteiro): elas são conferidas também
      for (var k = 0; k < m.addedNodes.length && k < 30; k++) {
        var a = m.addedNodes[k];
        if (a.nodeType === 1 && a.children && a.children.length > 1 && a.children.length <= 400) agendar(a);
        if (a.nodeType === 1 && a.querySelectorAll) {
          var sub = a.querySelectorAll('ul,ol,tbody,[class*="lista"],[class*="cards"],[class*="grid"],[class*="grade"],[class*="coluna"],[class*="column"],[class*="kanban"]');
          for (var s = 0; s < sub.length && s < 40; s++) if (sub[s].children.length > 1) agendar(sub[s]);
        }
      }
    }
  }
  function ligar() {
    if (!document.body) return;
    obs.observe(document.body, { childList: true, subtree: true });
    // ao abrir a tela: os blocos do conteúdo (ao lado do menu) entram em cascata uma vez
    var abrir = function () {
      var m = document.querySelector('main,[role=main]');
      if (!m) { var sb = document.getElementById('sidebarSaga'); for (var n = sb && sb.nextElementSibling; n; n = n.nextElementSibling) { if (/^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(n.tagName)) continue; if (n.getClientRects().length) { m = n; break; } } }
      if (m) { forcados.add(m); agendar(m); }
    };
    if (document.documentElement.classList.contains('saga-conferindo')) document.addEventListener('saga-sessao-ok', function () { setTimeout(abrir, 30); }, { once: true });
    else setTimeout(abrir, 30);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ligar); else ligar();
  window.SagaCascata = { ligado: true, gasto: gasto, lembrar: lembrar, agora: function (el) { vistos.delete(lugar(el)); forcados.add(el); agendar(el); } };
})();
