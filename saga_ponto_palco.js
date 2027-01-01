/* MEU PONTO NOVO, "PALCO" (30/12/2026, Dr. Victor aprovou a demonstração: "Aprovar este jeito"; bloco 734).
   Quatro camadas, como no App da Vida:
     1ª  quadro "Hoje" no centro, de vidro na cor do tema: horas de hoje e o anel enchendo até a carga do dia;
     2ª  um botão só, com a próxima marcação (as outras numa linha pequena "Outra marcação?");
     3ª  resumos dos lados: batidas de hoje (esquerda) e banco de horas (direita);
     4ª  o resto, sem sombra: etiquetas do mês, a semana, o histórico do mês recolhido e as Atividades de hoje.
   NÃO troca a lógica do ponto: o botão novo aperta o botão de sempre (bater(), trava, localização, "Pedir home office"),
   o aviso (#msgPonto) e a folha do mês são os MESMOS elementos, só mudam de lugar.
   Quem vê: o administrador geral; a equipe só quando configuracoes_sistema.extra.ponto_palco.todos = true
   (ponto_palco_regra / ponto_palco_salvar, só o administrador grava). Valor lembrado neste navegador (saga-ponto-palco)
   para nascer certo antes da resposta do banco. */
(function () {
  'use strict';
  var CHAVE_REGRA = 'saga-ponto-palco', CHAVE_HIST = 'saga-ponto-mes-aberto';
  var regraTodos = false;
  try { regraTodos = JSON.parse(localStorage.getItem(CHAVE_REGRA) || '{}').todos === true; } catch (e) {}
  var montado = false, ultimoCalc = null, anelMostrado = -1, anelRaf = 0, timerAgora = 0, timerBotao = 0;

  function S() { return window.state || null; }
  function sem() { try { return localStorage.getItem('saga-movimento') === 'reduzido'; } catch (e) { return false; } }
  function ativo() { var s = S(); return !!(s && s.pode && (s.pode.admin || regraTodos)); }
  function e(t) { return window.sagaEsc ? window.sagaEsc(t) : String(t == null ? '' : t).replace(/[&<>"'`]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function hm(m) { m = Math.max(0, Math.round(m || 0)); return Math.floor(m / 60) + 'h' + String(m % 60).padStart(2, '0'); }
  function hhmm(m) { return m == null ? '' : String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.round(m) % 60).padStart(2, '0'); }
  function sinal(v) { return (v < 0 ? '−' : v > 0 ? '+' : '') + hm(Math.abs(v || 0)); }
  function agoraMin() {
    var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Maceio', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    var h = 0, m = 0; p.forEach(function (x) { if (x.type === 'hour') h = +x.value; if (x.type === 'minute') m = +x.value; }); return h * 60 + m;
  }

  /* ---------- desenho ---------- */
  var CSS = [
    'html.pp-ativo .page-head{text-align:center;display:flex;flex-direction:column;align-items:center;width:100%;max-width:none;box-sizing:border-box}',
    'html.pp-ativo .page-head h1{margin-inline:auto}',
    'html.pp-ativo .page-head .page-head-linha{justify-content:center;width:100%;gap:12px}',
    'html.pp-ativo #abas{margin-inline:auto;width:max-content;max-width:100%}',
    'html.pp-ativo #aba-meu .hoje-grid{display:none!important}',
    '.pp-palco{display:grid;gap:16px;margin:4px 0 14px;grid-template:"esq frente dir" auto/minmax(0,1fr) minmax(320px,1.15fr) minmax(0,1fr);align-items:stretch;text-align:center}',
    '.pp-frente{grid-area:frente;position:relative;display:flex;flex-direction:column;align-items:center;padding:20px 24px 22px;border-radius:28px;',
    '  border:1px solid color-mix(in srgb,var(--gold) 66%,transparent);',
    '  background:linear-gradient(155deg,color-mix(in srgb,var(--gold) 26%,transparent),color-mix(in srgb,var(--gold) 8%,transparent) 62%,color-mix(in srgb,var(--gold) 20%,transparent)),var(--panel);',
    '  box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 0 36px color-mix(in srgb,var(--gold) 14%,transparent),0 0 0 1px color-mix(in srgb,var(--gold) 14%,transparent),0 0 30px color-mix(in srgb,var(--gold) 28%,transparent)}',
    'html[data-cor^="vidro"] .pp-frente{-webkit-backdrop-filter:blur(20px) saturate(140%);backdrop-filter:blur(20px) saturate(140%)}',
    '.pp-frente::before{content:"";position:absolute;left:30px;right:30px;top:0;height:1px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.7),transparent)}',
    '.pp-lado{display:flex;flex-direction:column;justify-content:center;align-items:center;padding:18px;border-radius:20px;background:var(--panel);border:1px solid color-mix(in srgb,var(--gold) 24%,var(--border));box-shadow:inset 0 1px 0 rgba(255,255,255,.1)}',
    '.pp-esq{grid-area:esq}.pp-dir{grid-area:dir}',
    // cartões do lado com a altura do cartão do meio; o que passar rola por dentro (Dr. Victor, 01/01/2027)
    '.pp-palco>.pp-lado{height:0;min-height:100%;justify-content:safe center;overflow-y:auto;overflow-x:hidden;overscroll-behavior-y:contain;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--gold) 45%,transparent) transparent}',
    '.pp-palco>.pp-lado::-webkit-scrollbar{width:6px}.pp-palco>.pp-lado::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--gold) 45%,transparent);border-radius:6px}.pp-palco>.pp-lado::-webkit-scrollbar-track{background:transparent}',
    '.pp-rot{font-size:11.5px;color:var(--muted);font-weight:500;text-transform:uppercase;letter-spacing:.06em}',
    '.pp-topo{display:flex;justify-content:space-between;width:100%;font-size:12.5px;font-weight:500;color:color-mix(in srgb,var(--muted) 62%,var(--text))}',
    '.pp-frente .pp-sub,.pp-frente .pp-outra,.pp-frente .pp-rot{color:color-mix(in srgb,var(--muted) 72%,var(--text))}.pp-topo b{color:var(--text);font-weight:600;font-variant-numeric:lining-nums tabular-nums}',
    '.pp-tit{font-family:"Cormorant Garamond",serif;font-weight:600;font-size:24px;line-height:1.1;margin:2px 0 0;color:var(--text)}',
    '.pp-lado .pp-tit{font-size:21px;margin:2px 0 8px}',
    '.pp-anel{position:relative;width:204px;margin:8px 0 6px}.pp-anel svg{display:block;width:100%;overflow:visible}.pp-anel circle{fill:none}',
    '.pp-anel .tr{stroke:color-mix(in srgb,var(--text) 13%,transparent);stroke-width:5}',
    '.pp-anel .ln,.pp-anel .luz{stroke:var(--gold);stroke-linecap:round}.pp-anel .ln{stroke-width:7}.pp-anel .luz{stroke-width:9;opacity:.5;filter:blur(5px)}',
    '.pp-anel.cheio .luz{animation:ppAcende 1.5s cubic-bezier(.22,.78,.25,1)}@keyframes ppAcende{35%{opacity:1;stroke-width:15}}',
    '.pp-anel .meio{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;line-height:1.05}',
    '.pp-num{font-size:42px;font-weight:800;letter-spacing:-.03em;font-variant-numeric:lining-nums tabular-nums;color:var(--text)}',
    '.pp-sit{font-weight:700;font-size:15.5px;margin-top:4px;display:flex;align-items:center;gap:8px;color:var(--text)}',
    '.pp-sit i{width:9px;height:9px;border-radius:50%;background:var(--success);box-shadow:0 0 9px var(--success)}.pp-sit i.pausa{background:var(--warning);box-shadow:0 0 9px var(--warning)}.pp-sit i.fora{background:var(--muted);box-shadow:none}',
    '.pp-sub{font-size:13px;color:var(--muted);margin-top:2px}',
    '#ppPalco .pp-bater:not(#_d){margin-top:14px;min-height:48px;padding:0 32px;border-radius:999px;font-weight:600;font-size:15.5px;letter-spacing:.02em;color:var(--text);',
    '  border:1px solid color-mix(in srgb,var(--gold) 78%,transparent);background:color-mix(in srgb,var(--gold) 26%,transparent);box-shadow:0 0 16px color-mix(in srgb,var(--gold) 30%,transparent)}',
    '#ppPalco .pp-bater:not(#_d):hover:not([disabled]){background:color-mix(in srgb,var(--gold) 36%,transparent)}',
    '#ppPalco .pp-bater:not(#_d)[disabled]{opacity:.55;cursor:default;box-shadow:none}',
    '.pp-outra{margin-top:6px;font-size:12.5px;color:var(--muted)}',
    '.pp-frente #botoesPonto{display:none!important}',
    '.pp-frente #msgPonto{width:100%;text-align:left}',
    '.pp-bat{list-style:none;margin:0;padding:0;width:100%;text-align:left}',
    '.pp-bat li{display:flex;justify-content:space-between;gap:8px;padding:8px 4px;border-bottom:1px solid var(--border);font-size:13.5px;color:var(--text)}.pp-bat li:last-child{border-bottom:0}',
    '.pp-bat b{font-weight:700;font-variant-numeric:lining-nums tabular-nums}.pp-bat li.falta{color:var(--muted)}.pp-bat li.falta b{font-weight:500}',
    '.pp-saldo{font-size:38px;font-weight:800;letter-spacing:-.03em;font-variant-numeric:lining-nums tabular-nums;line-height:1.1;margin:4px 0 8px;color:var(--text)}',
    '.pp-saldo.pos{color:color-mix(in srgb,var(--success) 62%,var(--text))}.pp-saldo.neg{color:color-mix(in srgb,var(--danger) 62%,var(--text))}',
    '.pp-l{display:flex;justify-content:space-between;gap:8px;width:100%;font-size:13px;color:var(--muted);padding:4px 2px;text-align:left}.pp-l b{color:var(--text);font-variant-numeric:lining-nums tabular-nums;white-space:nowrap}',
    '.pp-l b .pos{color:color-mix(in srgb,var(--success) 62%,var(--text))}.pp-l b .neg{color:color-mix(in srgb,var(--danger) 62%,var(--text))}',
    '.pp-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:0 0 6px}',
    '.pp-chip{font-size:12.5px;color:var(--muted);padding:5px 12px;border-radius:999px;border:1px solid var(--border);background:var(--panel)}.pp-chip b{color:var(--text);font-weight:600}',
    '.pp-chip.alerta{border-color:color-mix(in srgb,var(--danger) 55%,transparent)}.pp-chip.alerta b{color:color-mix(in srgb,var(--danger) 62%,var(--text))}',
    '.pp-admin{font-size:12px;color:var(--muted);text-align:center;margin:2px 0 8px}',
    '.pp-q{font-family:"Cormorant Garamond",serif;font-size:20px;font-weight:600;margin:18px 0 8px;color:var(--text)}',
    '.pp-semana{display:grid;grid-template-columns:repeat(var(--pp-n,5),minmax(0,1fr));gap:10px;padding:14px;border-radius:18px;border:1px solid var(--border);background:var(--panel)}',
    '.pp-dia{text-align:center;font-size:12.5px;color:var(--muted)}.pp-dia .b{height:72px;display:flex;align-items:flex-end;justify-content:center;margin:6px 0;position:relative}',
    '.pp-dia .b::before{content:"";position:absolute;left:50%;transform:translateX(-50%);width:28px;bottom:calc(72px * var(--pp-meta,.9));border-top:1px dashed color-mix(in srgb,var(--text) 28%,transparent)}',
    '.pp-dia .b i{width:22px;border-radius:7px;background:color-mix(in srgb,var(--gold) 50%,transparent);transition:height .6s cubic-bezier(.22,.78,.25,1)}',
    '.pp-dia.hoje{color:var(--text);font-weight:600}.pp-dia.hoje .b i{background:var(--gold)}.pp-dia b{display:block;color:var(--text);font-variant-numeric:lining-nums tabular-nums}',
    '.pp-rec{border:1px solid var(--border);border-radius:18px;margin:12px 0;background:var(--panel)}',
    '#ppPalcoHist .pp-rec-btn:not(#_d){width:100%;display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:52px;padding:0 18px;border-radius:18px;text-align:left;color:var(--text);font-weight:600;font-size:14.5px}',
    '.pp-rec-btn span{color:var(--muted);font-size:13px;font-weight:500}.pp-rec-btn .s{display:inline-block;transition:transform .32s cubic-bezier(.22,.78,.25,1)}',
    '.pp-rec.aberto .pp-rec-btn .s{transform:rotate(180deg)}',
    '.pp-rec-corpo{padding:2px 16px 16px}.pp-rec-corpo>.panel{box-shadow:none}',
    'html.pp-ativo #ativPanel{box-shadow:none}',
    '@media (max-width:1100px){.pp-palco{grid-template:"frente frente" auto "esq dir" auto/minmax(0,1fr) minmax(0,1fr)}.pp-palco>.pp-lado{height:380px;min-height:0}}',
    '@media (max-width:760px),(pointer:coarse) and (max-height:500px){',
    '  .pp-palco{grid-template:"frente frente" auto "esq dir" auto/minmax(0,1fr) minmax(0,1fr);gap:12px}',
    '  .pp-frente{padding:18px 14px 20px}.pp-anel{width:min(200px,58vw)}.pp-num{font-size:36px}',
    '  .pp-palco>.pp-lado{height:auto;max-height:360px;min-height:0}  .pp-lado{padding:14px 10px}.pp-saldo{font-size:30px}.pp-bat li{font-size:12.5px;padding:6px 2px}.pp-l{font-size:12px}',
    '  .pp-semana{gap:4px;padding:10px}#ppPalco .pp-bater:not(#_d){width:100%;min-height:48px}',
    '  #ppPalcoHist .pp-rec-btn:not(#_d){padding:0 14px}.pp-rec-corpo{padding:2px 10px 12px}',
    '}',
    'html[data-saga-movimento="reduzido"] .pp-anel .luz,html[data-saga-movimento="reduzido"] .pp-dia .b i{animation:none;transition:none}'
  ].join('\n');

  function montar() {
    if (montado) return true;
    var mc = document.getElementById('meuConteudo'), grid = mc && mc.querySelector('.hoje-grid');
    if (!mc || !grid) return false;
    montado = true;
    var st = document.createElement('style'); st.id = 'ppEstilo'; st.textContent = CSS; document.head.appendChild(st);
    document.documentElement.classList.add('pp-ativo');

    var palco = document.createElement('div'); palco.className = 'pp-palco'; palco.id = 'ppPalco';
    palco.innerHTML =
      '<section class="pp-frente" aria-label="Hoje">' +
        '<div class="pp-topo"><span id="ppData"></span><span>Agora <b id="ppAgora"></b></span></div>' +
        '<h2 class="pp-tit">Hoje</h2>' +
        '<div class="pp-anel" id="ppAnel"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="tr" cx="60" cy="60" r="52"/>' +
          '<g transform="rotate(-90 60 60)"><circle class="luz" id="ppLuz" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="0 200"/><circle class="ln" id="ppLn" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="0 200"/></g></svg>' +
          '<div class="meio"><span class="pp-num" id="ppNum">0h00</span><span class="pp-rot" id="ppMeta"></span></div></div>' +
        '<div class="pp-sit" role="status"><i id="ppPonto" class="fora"></i><span id="ppSit">Carregando…</span></div>' +
        '<div class="pp-sub" id="ppSub"></div>' +
        '<button class="btn-primary pp-bater" type="button" id="ppBater" disabled>…</button>' +
        '<div class="pp-outra" id="ppOutra"></div>' +
      '</section>' +
      '<section class="pp-lado pp-esq" aria-label="Batidas de hoje"><span class="pp-rot">Batidas de hoje</span><h3 class="pp-tit" id="ppBatT"></h3><ul class="pp-bat" id="ppBat"></ul></section>' +
      '<section class="pp-lado pp-dir" aria-label="Resumo das horas" id="ppDir"></section>';
    var chips = document.createElement('div'); chips.className = 'pp-chips'; chips.id = 'ppChips';
    var admin = document.createElement('div'); admin.className = 'pp-admin'; admin.id = 'ppAdmin';
    var semana = document.createElement('div'); semana.innerHTML = '<div class="pp-q">Esta semana</div><div class="pp-semana" id="ppSemana"></div>';
    var hist = document.createElement('div'); hist.className = 'pp-rec'; hist.id = 'ppPalcoHist';
    hist.innerHTML = '<button type="button" class="pp-rec-btn" id="ppHistBtn" aria-expanded="false" aria-controls="ppHistCorpo"><span style="color:var(--text);font-weight:600;font-size:14.5px">Meu mês inteiro</span><span>Entradas, saídas, ocorrências, relatório e atividades de cada dia · PDF <span class="s">▾</span></span></button>' +
      '<div class="pp-rec-corpo" id="ppHistCorpo" hidden></div>';

    // os elementos de sempre mudam de lugar (mesmos ids, mesmos eventos)
    var frente = palco.querySelector('.pp-frente');
    ['botoesPonto', 'msgPonto'].forEach(function (id) { var el = document.getElementById(id); if (el) frente.appendChild(el); });
    mc.insertBefore(palco, mc.firstChild);
    mc.insertBefore(chips, palco.nextSibling);
    mc.insertBefore(admin, chips.nextSibling);
    mc.insertBefore(semana, admin.nextSibling);
    mc.insertBefore(hist, semana.nextSibling);
    var corpo = hist.querySelector('#ppHistCorpo');
    var resumoPanel = document.getElementById('resumoMes') && document.getElementById('resumoMes').closest('.panel');
    // a folha do mês (dia a dia, com o relatório de cada dia) vem primeiro; o resumo, os gráficos e o banco de horas depois
    [mc.querySelector(':scope > .toolbar'), mc.querySelector(':scope > .tabela-wrap'), resumoPanel, document.getElementById('roscasMeuPonto'),
      document.getElementById('bancoMeu')].forEach(function (el) { if (el) corpo.appendChild(el); });
    // 30/12 (Dr. Victor): o mês inteiro fica no FIM, depois das Atividades de hoje, e começa ABERTO, como no ponto antigo
    var ativ = document.getElementById('ativPanel'); if (ativ) mc.insertBefore(ativ, hist);

    var aberto = true; try { aberto = localStorage.getItem(CHAVE_HIST) !== '0'; } catch (er) {}
    if (aberto) { corpo.hidden = false; hist.classList.add('aberto'); hist.querySelector('#ppHistBtn').setAttribute('aria-expanded', 'true'); }
    hist.querySelector('#ppHistBtn').addEventListener('click', function () {
      var abrir = !hist.classList.contains('aberto');
      hist.classList.toggle('aberto', abrir); this.setAttribute('aria-expanded', abrir ? 'true' : 'false');
      try { localStorage.setItem(CHAVE_HIST, abrir ? '1' : '0'); } catch (er) {}
      if (window.sagaRecolher) window.sagaRecolher(corpo, !abrir); else corpo.hidden = !abrir;
    });
    // o bloco "BOTÕES, OPÇÃO E" do tema tira fundo e contorno de todo botão com !important: a ação principal do palco é a exceção aprovada
    (function (b) {
      // 31/12: cada parte vem de uma variável com o desenho de sempre como padrão; um tema pinta o botão pondo --pp-bater-fundo,
      // --pp-bater-borda, --pp-bater-sombra e --pp-bater-letra no html (ex.: html[data-cor="..."]{--pp-bater-fundo:...}), sem mexer aqui
      [['background', 'var(--pp-bater-fundo,color-mix(in srgb,var(--gold) 26%,transparent))'], ['border', 'var(--pp-bater-borda,1px solid color-mix(in srgb,var(--gold) 78%,transparent))'],
        ['box-shadow', 'var(--pp-bater-sombra,0 0 16px color-mix(in srgb,var(--gold) 30%,transparent))'], ['border-radius', '999px'], ['min-height', '48px'], ['padding', '0 32px'],
        ['font-weight', '600'], ['font-size', '15.5px'], ['color', 'var(--pp-bater-letra,var(--text))']].forEach(function (x) { b.style.setProperty(x[0], x[1], 'important'); });
    })(palco.querySelector('#ppBater'));
    palco.querySelector('#ppBater').addEventListener('click', function () { apertar(this.dataset.botao); });
    palco.querySelector('#ppOutra').addEventListener('click', function (ev) { var b = ev.target.closest('[data-pp-botao]'); if (b) apertar(b.dataset.ppBotao); });
    admin.addEventListener('click', function (ev) { if (ev.target.closest('#ppLiberar')) trocarRegra(); });
    clearInterval(timerAgora); timerAgora = setInterval(function () { if (ultimoCalc && !document.hidden) desenhar(ultimoCalc, true); }, 30000);
    return true;
  }

  // aperta o botão de sempre (bater(): trava, localização, home office e avisos continuam iguais)
  function apertar(botao) {
    var orig = botao && document.querySelector('#botoesPonto [data-botao="' + botao + '"]');
    if (!orig) return;
    var bs = document.querySelectorAll('#ppBater,[data-pp-botao]');
    bs.forEach(function (b) { b.disabled = true; });
    clearTimeout(timerBotao); timerBotao = setTimeout(function () { bs.forEach(function (b) { b.disabled = false; }); }, 20000);
    orig.click();
  }

  /* ---------- contas do dia ---------- */
  function trabalhadoAgora(mk, livre, aberto) {
    var a = agoraMin(), t = 0, ini = null;
    if (livre) { for (var i = 0; i < 8; i += 2) if (mk[i] !== null) t += ((mk[i + 1] !== null ? mk[i + 1] : (aberto ? a : mk[i])) - mk[i]); return Math.max(0, t); }
    for (var s = 0; s < 8; s++) {
      if (mk[s] === null) continue;
      var comeca = s === 0 || s === 2 || s === 4 || s === 6;
      if (comeca) { if (ini === null) ini = mk[s]; } else if (ini !== null) { t += mk[s] - ini; ini = null; }
    }
    if (ini !== null && aberto) t += a - ini;
    return Math.max(0, t);
  }

  function anel(valor, meta) {
    cancelAnimationFrame(anelRaf);
    var an = document.getElementById('ppAnel'), ln = document.getElementById('ppLn'), luz = document.getElementById('ppLuz'), num = document.getElementById('ppNum');
    if (!an) return;
    an.classList.remove('cheio');
    var pinta = function (v) { var f = Math.min(1, v / meta) * 100; ln.setAttribute('stroke-dasharray', f + ' 200'); luz.setAttribute('stroke-dasharray', f + ' 200'); num.textContent = hm(v); anelMostrado = v; };
    var fim = function () { pinta(valor); if (valor >= meta && anelMostrado >= 0) { void an.offsetWidth; an.classList.add('cheio'); } };
    var de = anelMostrado < 0 ? 0 : anelMostrado;
    if (sem() || Math.abs(de - valor) < 1) return fim();
    var primeira = anelMostrado < 0, dura = primeira ? 1100 : 720, espera = primeira ? 140 : 0, t0 = 0;
    var passo = function (t) { t0 = t0 || t; var k = Math.min(1, Math.max(0, (t - t0 - espera) / dura)); pinta(de + (valor - de) * (1 - Math.pow(1 - k, 4))); if (k < 1) anelRaf = requestAnimationFrame(passo); else fim(); };
    anelRaf = requestAnimationFrame(passo);
  }

  function desenhar(calc, soRelogio) {
    var s = S(), c = s && s.meuColab; if (!c || !calc) return;
    var PC = window.PontoCalculo || window.PC;
    var livre = window.regimeDe(c).livre;
    var dia = calc.dias.find(function (x) { return x.key === s.hoje; });
    var mk = dia ? dia.mk : [null, null, null, null, null, null, null, null], cj = (dia && dia.cj) || {};
    var nomes = livre ? window.MARCAS_LIVRE : window.MARCAS_NORMAL;
    var a = agoraMin();
    document.getElementById('ppAgora').textContent = hhmm(a);
    document.getElementById('ppData').textContent = (PC && PC.NOMES_DIA ? PC.NOMES_DIA[PC.diaSemana(s.hoje)] : '') + ', ' + s.hoje.slice(8) + '/' + s.hoje.slice(5, 7);

    // estado do dia
    var abertoLivre = -1; if (livre) for (var i = 0; i < 8; i += 2) if (mk[i] !== null && mk[i + 1] === null) abertoLivre = i;
    var pausaAberta = -1; if (!livre) for (var k = 1; k <= 5; k += 2) if (mk[k] !== null && mk[k + 1] === null) pausaAberta = k;
    var entrou = mk[0] !== null, saiu = livre ? false : mk[7] !== null;
    var trabalhando = livre ? abertoLivre >= 0 : (entrou && !saiu && pausaAberta < 0);
    var t = trabalhadoAgora(mk, livre, trabalhando);
    if (!trabalhando && dia && dia.d && dia.d.trab && (saiu || livre)) t = Math.max(t, dia.d.trab);
    var meta = cj.carga > 0 ? cj.carga : 480;
    document.getElementById('ppMeta').textContent = cj.carga > 0 ? 'de ' + hm(cj.carga) : 'referência 8h';
    anel(t, meta);
    if (soRelogio) { semana(calc, t); return; }

    var sit, cls = '', sub = '';
    var naoUtil = dia && ['Dia útil', 'Ponto facultativo', 'Home office'].indexOf(dia.sit) < 0;
    if (livre) {
      if (abertoLivre >= 0) { sit = 'Trabalhando desde ' + hm(mk[abertoLivre]); sub = 'Horário livre: Encerrar ao parar, Iniciar ao voltar'; }
      else if (entrou) { sit = 'Período encerrado'; cls = 'fora'; sub = 'Hoje: ' + hm(t) + ' registradas'; }
      else { sit = naoUtil ? dia.sit : 'Ainda não iniciou'; cls = 'fora'; sub = 'Horário livre: Iniciar e Encerrar a cada período'; }
    } else if (!entrou) { sit = naoUtil ? dia.sit : 'Ainda não entrou'; cls = 'fora'; sub = cj.carga ? 'Horário de hoje: ' + hhmm(cj.entrada) + ' às ' + hhmm(cj.saida) : ''; }
    else if (saiu) { sit = 'Dia encerrado'; cls = 'fora'; sub = t >= meta ? 'Carga do dia completa' + (t > meta ? ' · +' + hm(t - meta) : '') : 'Faltaram ' + hm(meta - t); }
    else if (pausaAberta >= 0) { sit = 'Em pausa desde ' + hm(mk[pausaAberta]); cls = 'pausa'; sub = 'Entrou às ' + hm(mk[0]); }
    else {
      var ultFim = [6, 4, 2].filter(function (x) { return mk[x] !== null; })[0];
      sit = 'Trabalhando desde ' + hm(mk[0]); sub = (ultFim ? 'Voltou da pausa às ' + hm(mk[ultFim]) + ' · ' : '') + (cj.saida ? 'saída prevista às ' + hm(cj.saida) : '');
    }
    document.getElementById('ppSit').textContent = sit;
    document.getElementById('ppPonto').className = cls;
    document.getElementById('ppSub').textContent = sub;

    // a ação do momento: um botão só (os outros numa linha pequena)
    var principal = null, outras = [];
    if (livre) principal = abertoLivre >= 0 ? ['encerrar', 'Encerrar o período'] : ['iniciar', entrou ? 'Iniciar novo período' : 'Iniciar o dia'];
    else if (!entrou) principal = ['entrada', 'Registrar a entrada'];
    else if (saiu) principal = null;
    else if (pausaAberta >= 0) principal = ['fim_pausa', 'Registrar o fim da pausa'];
    else {
      var semPausa = mk[1] === null, temVaga = mk[5] === null;
      if (semPausa && cj.saida && a < cj.saida - 90) { principal = ['inicio_pausa', 'Registrar o início da pausa']; outras.push(['saida', 'Saída sem pausa']); }
      else { principal = ['saida', 'Registrar a saída']; if (temVaga) outras.push(['inicio_pausa', semPausa ? 'Início da pausa' : 'Mais uma pausa']); }
    }
    var b = document.getElementById('ppBater');
    clearTimeout(timerBotao);
    b.disabled = !principal; b.textContent = principal ? principal[1] : 'Até amanhã'; b.dataset.botao = principal ? principal[0] : '';
    document.getElementById('ppOutra').innerHTML = outras.length ? 'Outra marcação? ' + outras.map(function (o) { return '<button type="button" class="btn-secondary btn-sm" data-pp-botao="' + o[0] + '">' + e(o[1]) + '</button>'; }).join(' ') : '';

    // batidas de hoje
    var feitas = mk.filter(function (v) { return v !== null; }).length;
    var linhas = [];
    mk.forEach(function (v, idx) { if (v !== null) linhas.push('<li><span>' + e(nomes[idx]) + '</span><b>' + hhmm(v) + '</b></li>'); });
    if (!livre && !saiu) {
      if (!entrou) linhas.push('<li class="falta"><span>Entrada</span><b>' + (cj.entrada != null && cj.carga ? 'prevista ' + hhmm(cj.entrada) : '—') + '</b></li>');
      linhas.push('<li class="falta"><span>Saída</span><b>' + (cj.saida != null && cj.carga ? 'prevista ' + hhmm(cj.saida) : '—') + '</b></li>');
    }
    if (!linhas.length) linhas.push('<li class="falta"><span>Nenhuma marcação hoje</span><b></b></li>');
    document.getElementById('ppBat').innerHTML = linhas.join('');
    document.getElementById('ppBatT').textContent = feitas === 1 ? '1 batida' : feitas + ' batidas';

    lado(calc, livre, trabalhando && dia && dia.d ? Math.max(0, t - (dia.d.trab || 0)) : 0);
    chips(calc.resumo, livre);
    semana(calc, t);
    adminLinha();
  }

  // direita: banco de horas (CLT) ou horas do mês (horário livre); mesmas contas da renderBancoMeu
  function lado(calc, livre, aMais) {
    var s = S(), c = s.meuColab, el = document.getElementById('ppDir'), PC = window.PC, html;
    var tr = calc.resumo || {};
    if (livre || !window.colabComBanco(c)) {
      html = '<span class="pp-rot">Horas do mês</span><div class="pp-saldo">' + hm((tr.trab || 0) + (aMais || 0)) + '</div>' +
        '<div class="pp-l"><span>Dias com registro</span><b>' + (tr.dias || 0) + '</b></div>' +
        '<div class="pp-l"><span>Média por dia</span><b>' + (tr.dias ? hm(((tr.trab || 0) + (aMais || 0)) / tr.dias) : '—') + '</b></div>';
    } else {
      var k = s.hoje.slice(0, 7), fechKey = window.fechKeyDe(k), b = window.bancoDe(c.id, k);
      var ant = window.mesConta(window.mesAnterior(k)) ? window.bancoDe(c.id, window.mesAnterior(k)) : null;
      var antV = ant && ant.transportar !== null ? ant.transportar : 0, grande, linhas;
      if (b && window.dataLocalDe(b.fechado_em) >= fechKey) {
        grande = b.saldo_total;
        linhas = [['Trazido do mês anterior', b.saldo_anterior], ['Saldo de 1º a ' + fechKey.slice(8), b.saldo_periodo], ['Fechado em', null, window.dataBR(window.dataLocalDe(b.fechado_em))]];
      } else {
        var parcial = PC.somarPeriodo(calc.dias, k + '-01', s.hoje < fechKey ? s.hoje : fechKey).saldo;
        grande = antV + parcial;
        linhas = [['Trazido do mês anterior', antV], ['Saldo de 1º até hoje', parcial], ['Fechamento', null, fechKey.slice(8) + '/' + fechKey.slice(5, 7)]];
      }
      html = '<span class="pp-rot">Banco de horas</span><div class="pp-saldo ' + (grande > 0 ? 'pos' : grande < 0 ? 'neg' : '') + '">' + sinal(grande) + '</div>' +
        linhas.map(function (l) { return '<div class="pp-l"><span>' + e(l[0]) + '</span><b>' + (l[1] === null ? e(l[2]) : '<span class="' + (l[1] > 0 ? 'pos' : l[1] < 0 ? 'neg' : '') + '">' + sinal(l[1]) + '</span>') + '</b></div>'; }).join('');
    }
    el.innerHTML = html;
  }

  function chips(t, livre) {
    var el = document.getElementById('ppChips'); if (!el) return;
    if (!t) { el.innerHTML = ''; return; }
    var l = [];
    if (!livre) {
      l.push('<span class="pp-chip' + (t.alerta ? ' alerta' : '') + '">Perfil do mês: <b>' + e(t.perfil || '—') + '</b></span>');
      l.push('<span class="pp-chip' + (t.atrasos || t.faltas ? ' alerta' : '') + '">Atrasos <b>' + (t.atrasos || 0) + '</b> · Faltas <b>' + (t.faltas || 0) + '</b></span>');
      if (t.incompletas) l.push('<span class="pp-chip alerta">Marcações incompletas <b>' + t.incompletas + '</b></span>');
    } else l.push('<span class="pp-chip">Horário livre: <b>o sistema só soma as horas</b></span>');
    el.innerHTML = l.join('');
  }

  function semana(calc, tHoje) {
    var s = S(), el = document.getElementById('ppSemana'); if (!el) return;
    var PC = window.PC, hoje = new Date(s.hoje + 'T12:00:00'), dow = (hoje.getDay() + 6) % 7, dias = [];
    for (var i = 0; i < 7; i++) {
      var d = new Date(hoje); d.setDate(hoje.getDate() - dow + i);
      var key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      var x = calc.dias.find(function (y) { return y.key === key; });
      var trab = key === s.hoje ? tHoje : (x && x.d ? x.d.trab || 0 : 0), carga = x && x.d ? x.d.carga || 0 : 0;
      if (i >= 5 && !trab) continue; // fim de semana só aparece se houve trabalho
      dias.push({ nome: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'][i], key: key, trab: trab, carga: carga, fora: !x || key > s.hoje });
    }
    var cargaRef = Math.max.apply(null, dias.map(function (d) { return d.carga; }).concat([0])) || 480;
    var max = Math.max.apply(null, dias.map(function (d) { return d.trab; }).concat([cargaRef])) * 1.08;
    el.style.setProperty('--pp-n', dias.length); el.style.setProperty('--pp-meta', (cargaRef / max).toFixed(3));
    el.innerHTML = dias.map(function (d) {
      return '<div class="pp-dia' + (d.key === s.hoje ? ' hoje' : '') + '">' + d.nome + '<div class="b"><i style="height:' + (d.fora ? 0 : Math.round(d.trab / max * 100)) + '%"></i></div><b>' + (d.fora ? '—' : hm(d.trab)) + '</b></div>';
    }).join('');
  }

  function adminLinha() {
    var s = S(), el = document.getElementById('ppAdmin'); if (!el) return;
    if (!s.pode || !s.pode.admin) { el.innerHTML = ''; return; }
    el.innerHTML = 'Meu ponto novo: ' + (regraTodos ? 'liberado para toda a equipe' : 'só você vê') +
      ' · <button type="button" class="btn-secondary btn-sm" id="ppLiberar">' + (regraTodos ? 'Voltar a só eu ver' : 'Liberar para a equipe') + '</button>';
  }

  async function trocarRegra() {
    var novo = !regraTodos;
    var ok = window.sagaConfirmar ? await window.sagaConfirmar(novo ? 'Liberar o Meu ponto novo' : 'Voltar a só você ver',
      novo ? 'Toda a equipe passa a ver o Meu ponto novo na próxima vez que abrir o Ponto.' : 'A equipe volta a ver o Meu ponto de antes; você continua vendo o novo.',
      novo ? 'Liberar para a equipe' : 'Voltar a só eu ver') : true;
    if (!ok) return;
    var r = await window._sb.rpc('ponto_palco_salvar', { p_todos: novo });
    if (r.error) { if (window.showToast) window.showToast('Não foi possível mudar: ' + e(window.sagaErroBanco ? window.sagaErroBanco(r.error) : r.error.message), 'error'); return; }
    regraTodos = !!(r.data && r.data.todos);
    try { localStorage.setItem(CHAVE_REGRA, JSON.stringify({ todos: regraTodos })); } catch (er) {}
    adminLinha();
    if (window.showToast) window.showToast(regraTodos ? 'Meu ponto novo liberado para a equipe.' : 'Meu ponto novo de volta só para você.', 'success');
  }

  // a regra vem do banco; sem a função (bloco 734 ainda não aplicado), fica só o administrador
  function lerRegra() {
    if (!window._sb) return;
    Promise.resolve(window._sb.rpc('ponto_palco_regra')).then(function (r) {
      if (r.error || !r.data) return;
      var todos = r.data.todos === true;
      try { localStorage.setItem(CHAVE_REGRA, JSON.stringify({ todos: todos })); } catch (er) {}
      if (todos !== regraTodos) { regraTodos = todos; if (ativo() && ultimoCalc && montar()) desenhar(ultimoCalc); adminLinha(); }
    }, function () {});
  }

  /* ---------- ganchos: depois de cada desenho do dia de hoje ---------- */
  function instalar() {
    if (typeof window.renderHoje !== 'function' || window.renderHoje._pp) return false;
    var antigo = window.renderHoje;
    window.renderHoje = function (calc) {
      var r = antigo.apply(this, arguments);
      ultimoCalc = calc;
      try { if (ativo() && montar()) desenhar(calc); } catch (er) { console.error('Meu ponto novo:', er); }
      return r;
    };
    window.renderHoje._pp = true;
    var bancoAntigo = window.renderBancoMeu;
    if (typeof bancoAntigo === 'function') window.renderBancoMeu = function () {
      var r = bancoAntigo.apply(this, arguments);
      try { if (montado && ultimoCalc && ativo()) lado(ultimoCalc, window.regimeDe(S().meuColab).livre); } catch (er) {}
      return r;
    };
    // o palco nasce junto com a tela (sem o desenho antigo aparecer antes)
    var mc = document.getElementById('meuConteudo');
    if (mc) new MutationObserver(function () { if (mc.style.display !== 'none' && ativo()) montar(); }).observe(mc, { attributes: true, attributeFilter: ['style'] });
    var s = S();
    if (s && s.mesCalc && s.ano + '-' + String(s.mes).padStart(2, '0') === (s.hoje || '').slice(0, 7)) window.renderHoje(s.mesCalc);
    lerRegra();
    return true;
  }
  window.SagaPontoPalco = { ativo: ativo, desenhar: function () { if (ultimoCalc) desenhar(ultimoCalc); } };
  if (!instalar()) document.addEventListener('DOMContentLoaded', instalar);
})();
