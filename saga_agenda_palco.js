/* SAGA · Agenda no jeito novo (31/12/2026, Dr. Victor aprovou o "modelo A" e pediu "o calendário com aspecto meio 3D e a
   transição mais fluida, conforme o sistema ficou hoje").
   No alto: o PALCO (centro "Agora" com o anel de hoje e o próximo compromisso; à esquerda os de hoje; à direita os próximos
   dias) e as barras dos próximos 7 dias. Embaixo, o calendário de sempre, com os dias em relevo e a troca de mês/visão
   mais suave. Tudo o que existia continua (Minha agenda/Escritório, Mês/Semana/Dia/Lista, filtros, janelas): este arquivo
   só ACRESCENTA, lendo os mesmos dados e abrindo as mesmas janelas da tela.
   Quem vê: o administrador geral; a equipe quando ele libera (tela_nova_regra / tela_nova_salvar, bloco 735, chave 'agenda').
   O valor fica lembrado neste navegador (saga-agenda-nova) para nascer certo antes da resposta do banco. */
(function () {
  'use strict';
  var CHAVE = 'saga-agenda-nova';
  var regraTodos = false, souAdmin = false, montado = false, timer = 0, pedido = 0, ultimo = null;
  try { regraTodos = JSON.parse(localStorage.getItem(CHAVE) || '{}').todos === true; } catch (e) {}
  // a marca de administrador vale só para o MESMO login (computador usado por outra pessoa não nasce com a tela nova)
  function meuUid() { try { var t = JSON.parse(localStorage.getItem('sb-fmoskdxgjulagedzjxxk-auth-token') || '{}'); return (t.user && t.user.id) || ''; } catch (e) { return ''; } }
  try { var mA = localStorage.getItem(CHAVE + '-adm'); souAdmin = !!mA && mA === meuUid(); } catch (e) {}

  function ativo() { return souAdmin || regraTodos; }
  function sem() { try { return localStorage.getItem('saga-movimento') === 'reduzido'; } catch (e) { return false; } }
  function esc(t) { return window.sagaEsc ? window.sagaEsc(t) : String(t == null ? '' : t).replace(/[&<>"'`]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function $(id) { return document.getElementById(id); }
  function dois(n) { return String(n).padStart(2, '0'); }
  function hora(iso) { if (!iso) return ''; var d = new Date(iso); return dois(d.getHours()) + ':' + dois(d.getMinutes()); }
  function diaK(d) { return d.getFullYear() + '-' + dois(d.getMonth() + 1) + '-' + dois(d.getDate()); }
  var DS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], DSL = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

  var CSS = [
    /* palco (o mesmo desenho do Meu ponto) */
    'html.ag-novo .ag-palco{display:grid;gap:16px;margin:4px 0 6px;grid-template:"esq frente dir" auto/minmax(0,1fr) minmax(300px,1.1fr) minmax(0,1fr);align-items:stretch}',
    '.ag-frente{grid-area:frente;position:relative;display:flex;flex-direction:column;align-items:center;padding:18px 22px 20px;border-radius:28px;text-align:center;',
    '  background:linear-gradient(160deg,color-mix(in srgb,var(--gold) 16%,var(--panel)),var(--panel));border:1px solid color-mix(in srgb,var(--gold) 45%,transparent);',
    '  box-shadow:0 0 0 1px color-mix(in srgb,var(--gold) 12%,transparent),0 18px 40px -18px color-mix(in srgb,var(--gold) 45%,transparent)}',
    '.ag-lado{display:flex;flex-direction:column;align-items:stretch;padding:16px 16px 12px;border-radius:20px;background:var(--panel);border:1px solid var(--border);min-width:0}',
    '.ag-esq{grid-area:esq}.ag-dir{grid-area:dir}',
    '.ag-rot{font-size:11.5px;color:color-mix(in srgb,var(--muted) 72%,var(--text));font-weight:500;text-transform:uppercase;letter-spacing:.06em;text-align:center}',
    '.ag-tit{font-family:"Cormorant Garamond",serif;font-weight:600;font-size:22px;line-height:1.15;margin:2px 0 6px;color:var(--text);text-align:center}',
    '.ag-frente .ag-tit{font-size:24px}',
    '.ag-topo{display:flex;justify-content:space-between;width:100%;font-size:12.5px;font-weight:500;color:color-mix(in srgb,var(--muted) 62%,var(--text))}',
    '.ag-anel{position:relative;width:184px;margin:6px 0 4px}.ag-anel svg{display:block;width:100%;overflow:visible}.ag-anel circle{fill:none}',
    '.ag-anel .tr{stroke:color-mix(in srgb,var(--text) 13%,transparent);stroke-width:5}.ag-anel .ln,.ag-anel .luz{stroke:var(--gold);stroke-linecap:round}',
    '.ag-anel .ln{stroke-width:7;transition:stroke-dasharray .8s cubic-bezier(.22,.78,.25,1)}.ag-anel .luz{stroke-width:9;opacity:.5;filter:blur(5px);transition:stroke-dasharray .8s cubic-bezier(.22,.78,.25,1)}',
    '.ag-anel .meio{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;line-height:1.05}',
    '.ag-num{font-size:38px;font-weight:800;letter-spacing:-.03em;font-variant-numeric:lining-nums tabular-nums;color:var(--text)}.ag-num.longo{font-size:28px}',
    '.ag-anel .ag-rot{font-size:11px}',
    '.ag-prox{margin-top:8px;padding:10px 14px;border-radius:14px;border:1px solid var(--border);width:100%;text-align:left;font-size:13px;color:var(--text);background:color-mix(in srgb,var(--panel) 70%,transparent);cursor:pointer;font:inherit}',
    '.ag-prox b{display:block;font-size:15px;margin:1px 0}.ag-prox small{display:block;color:color-mix(in srgb,var(--muted) 72%,var(--text));font-size:12px}',
    '.ag-prox:hover{border-color:color-mix(in srgb,var(--gold) 55%,transparent)}.ag-prox.vazio{cursor:default;text-align:center}',
    '.ag-outra{margin-top:6px;font-size:12.5px;color:color-mix(in srgb,var(--muted) 72%,var(--text))}.ag-outra button{font:inherit;color:inherit;background:none;border:0;padding:4px 6px;cursor:pointer;text-decoration:underline;text-underline-offset:3px}',
    '.ag-it{display:flex;gap:10px;align-items:flex-start;padding:8px 4px;border-bottom:1px solid var(--border);text-align:left;width:100%;font-size:13px;color:var(--text);cursor:pointer;border-radius:8px;background:none;font:inherit}',
    '.ag-it:last-child{border-bottom:0}.ag-it:hover{background:color-mix(in srgb,var(--gold) 7%,transparent)}.ag-it:focus-visible{outline:2px solid var(--gold);outline-offset:1px}',
    '.ag-it .h{font-weight:700;font-variant-numeric:lining-nums tabular-nums;min-width:44px}.ag-it .q{flex:1;min-width:0;overflow-wrap:anywhere}.ag-it small{display:block;color:color-mix(in srgb,var(--muted) 72%,var(--text));font-size:11.5px}',
    '.ag-it i{width:9px;height:9px;border-radius:50%;margin-top:5px;flex-shrink:0;box-shadow:0 0 6px currentColor}',
    '.ag-it.foi .q,.ag-it.foi .h{color:color-mix(in srgb,var(--muted) 80%,var(--text))}.ag-it.foi .q>span{text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--muted) 70%,transparent)}',
    '.ag-tag{font-size:10.5px;font-weight:600;padding:2px 8px;border-radius:999px;border:1px solid var(--border);white-space:nowrap;color:color-mix(in srgb,var(--muted) 72%,var(--text))}',
    '.ag-dia{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:color-mix(in srgb,var(--muted) 72%,var(--text));margin:10px 0 2px;text-align:left}',
    '.ag-vazio{color:color-mix(in srgb,var(--muted) 72%,var(--text));font-size:13px;text-align:center;padding:14px 4px}',
    '.ag-erro{color:var(--text);font-size:12.5px;border:1px solid color-mix(in srgb,var(--danger,#e5484d) 55%,transparent);border-radius:12px;padding:8px 12px;margin:6px 0}',
    '.ag-mais{font-size:12px;color:color-mix(in srgb,var(--muted) 72%,var(--text));text-align:center;padding:6px 0 0}',
    '.ag-q{font-family:"Cormorant Garamond",serif;font-size:19px;font-weight:600;margin:14px 0 8px;color:var(--text)}',
    '.ag-semana{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;padding:12px;border-radius:18px;border:1px solid var(--border);background:var(--panel);margin:0 0 14px}',
    '.ag-sd{text-align:center;font-size:12.5px;color:color-mix(in srgb,var(--muted) 72%,var(--text));cursor:pointer;border-radius:12px;padding:4px 0;background:none;border:0;font:inherit}',
    '.ag-sd:hover{background:color-mix(in srgb,var(--gold) 7%,transparent)}.ag-sd .b{height:58px;display:flex;align-items:flex-end;justify-content:center;margin:6px 0 4px}',
    '.ag-sd .b i{width:20px;border-radius:7px;min-height:3px;background:color-mix(in srgb,var(--gold) 50%,transparent);transition:height .6s cubic-bezier(.22,.78,.25,1)}',
    '.ag-sd.hoje{color:var(--text);font-weight:600}.ag-sd.hoje .b i{background:var(--gold);box-shadow:0 0 12px color-mix(in srgb,var(--gold) 55%,transparent)}',
    '.ag-sd b{display:block;color:var(--text);font-variant-numeric:lining-nums tabular-nums}',
    '.ag-btn:not(#_d){font:inherit;font-size:15px;font-weight:600;min-height:46px;padding:0 28px;border-radius:999px;margin-top:12px;cursor:pointer;',
    '  border:1px solid var(--pp-bater-borda-c,color-mix(in srgb,var(--gold) 78%,transparent));background:var(--pp-bater-fundo,color-mix(in srgb,var(--gold) 26%,transparent));',
    '  color:var(--pp-bater-letra,var(--text));box-shadow:var(--pp-bater-sombra,0 0 16px color-mix(in srgb,var(--gold) 30%,transparent))}',
    '.ag-adm{font-size:12px;color:color-mix(in srgb,var(--muted) 72%,var(--text));text-align:center;margin:0 0 4px}.ag-adm button:not(#_d){font:inherit;font-size:12px;background:none;border:0;color:var(--text);text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:4px}',
    '@media(max-width:1100px){html.ag-novo .ag-palco{grid-template:"frente frente" auto "esq dir" auto/minmax(0,1fr) minmax(0,1fr)}}',
    '@media(max-width:760px),(pointer:coarse) and (max-height:500px){html.ag-novo .ag-palco{grid-template:"frente" auto "esq" auto "dir" auto/minmax(0,1fr)}.ag-semana{gap:4px;padding:8px}.ag-sd{font-size:11px}.ag-it,.ag-sd,.ag-prox,.ag-outra button{min-height:40px}}',

    /* o calendário em relevo ("aspecto meio 3D"): cada dia é uma peça com luz em cima e sombra embaixo; só fundo e sombra
       mudam ao passar o mouse (a peça sobe 2 px com transform: nada muda de tamanho nem de lugar na grade) */
    'html.ag-novo .calendario-wrap{background:transparent;border:0;box-shadow:none;overflow:visible;backdrop-filter:none}',
    'html.ag-novo .dias-semana-header{border-bottom:0;margin:0 0 2px}',
    'html.ag-novo .grade-mes{gap:8px;padding:2px 2px 6px}',
    'html.ag-novo .celula-dia:not(#_d){border:1px solid color-mix(in srgb,var(--text) 9%,transparent);border-radius:14px;',
    '  background:linear-gradient(165deg,color-mix(in srgb,var(--text) 6%,var(--panel-solid,var(--panel))) 0%,var(--panel-solid,var(--panel)) 55%,color-mix(in srgb,#000 14%,var(--panel-solid,var(--panel))) 100%);',
    '  box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 12%,transparent),inset 0 -2px 0 color-mix(in srgb,#000 18%,transparent),0 8px 16px -10px rgba(0,0,0,.55);',
    '  transition:transform .26s cubic-bezier(.22,.78,.25,1),box-shadow .26s cubic-bezier(.22,.78,.25,1),border-color .26s;}',
    'html.ag-novo .celula-dia:not(#_d):hover{background:linear-gradient(165deg,color-mix(in srgb,var(--gold) 12%,var(--panel-solid,var(--panel))) 0%,var(--panel-solid,var(--panel)) 60%,color-mix(in srgb,#000 12%,var(--panel-solid,var(--panel))) 100%);',
    '  transform:translateY(-2px);border-color:color-mix(in srgb,var(--gold) 40%,transparent);box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 16%,transparent),inset 0 -2px 0 color-mix(in srgb,#000 18%,transparent),0 14px 22px -12px rgba(0,0,0,.6)}',
    'html.ag-novo .celula-dia.outro-mes:not(#_d){background:color-mix(in srgb,var(--panel-solid,var(--panel)) 55%,transparent);box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 5%,transparent);border-color:color-mix(in srgb,var(--text) 5%,transparent)}',
    'html.ag-novo .celula-dia.hoje:not(#_d){border-color:color-mix(in srgb,var(--gold) 70%,transparent);',
    '  background:linear-gradient(165deg,color-mix(in srgb,var(--gold) 24%,var(--panel-solid,var(--panel))) 0%,color-mix(in srgb,var(--gold) 8%,var(--panel-solid,var(--panel))) 60%,color-mix(in srgb,#000 10%,var(--panel-solid,var(--panel))) 100%);',
    '  box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 18%,transparent),0 0 0 1px color-mix(in srgb,var(--gold) 25%,transparent),0 12px 26px -12px color-mix(in srgb,var(--gold) 70%,transparent)}',
    'html.ag-novo .celula-dia.hoje .numero-dia{box-shadow:0 0 12px color-mix(in srgb,var(--gold) 70%,transparent)}',
    'html.ag-novo .numero-dia{width:26px;height:26px;font-size:12px}',
    'html.ag-novo .evento-mini{border-radius:7px;padding:3px 7px;font-size:10px;box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 10%,transparent),0 2px 5px -3px rgba(0,0,0,.6);border-left:3px solid var(--c,var(--gold))}',
    'html.ag-novo body[data-theme="light"] .celula-dia:not(#_d){background:linear-gradient(165deg,color-mix(in srgb,#fff 75%,var(--panel-solid,var(--panel))) 0%,color-mix(in srgb,#fff 30%,var(--panel-solid,var(--panel))) 60%,var(--panel-solid,var(--panel)) 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.85),inset 0 -2px 0 rgba(0,0,0,.06),0 8px 14px -10px rgba(20,30,60,.35)}',
    'html.ag-novo body[data-theme="light"] .celula-dia:not(#_d):hover{box-shadow:inset 0 1px 0 rgba(255,255,255,.9),0 14px 20px -12px rgba(20,30,60,.4)}',
    'html.ag-novo .calendario-copia{background:transparent}',
    'html.ag-novo body[data-theme="light"] .celula-dia.outro-mes:not(#_d){background:color-mix(in srgb,var(--text) 5%,transparent);box-shadow:inset 0 1px 2px rgba(20,30,60,.08)}',
    'html.ag-novo body[data-theme="light"] .celula-dia.hoje:not(#_d){background:linear-gradient(165deg,color-mix(in srgb,var(--gold) 22%,#fff) 0%,color-mix(in srgb,var(--gold) 10%,var(--panel-solid,var(--panel))) 100%)}',
    '@media(max-width:760px){html.ag-novo .grade-mes{gap:4px}html.ag-novo .celula-dia{border-radius:10px}}',
    'html.saga-sem-movimento.ag-novo .celula-dia,html.ag-novo.saga-sem-movimento .ag-anel .ln{transition:none}'
  ].join('\n');

  function estilo() { if ($('agNovoEstilo')) return; var s = document.createElement('style'); s.id = 'agNovoEstilo'; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------- montar o palco (uma vez) ---------- */
  function montar() {
    if (montado) return true;
    var head = document.querySelector('.header-pagina'); if (!head) return false;
    montado = true; estilo(); document.documentElement.classList.add('ag-novo');
    var adm = document.createElement('div'); adm.className = 'ag-adm'; adm.id = 'agAdm';
    var p = document.createElement('div'); p.className = 'ag-palco'; p.id = 'agPalco';
    p.innerHTML = '<div class="ag-lado ag-esq" id="agEsq"></div>' +
      '<section class="ag-frente" aria-label="Agora"><div class="ag-topo"><span id="agData"></span><span id="agEscopo"></span></div><h2 class="ag-tit">Agora</h2>' +
      '<div class="ag-anel"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="tr" cx="60" cy="60" r="52"/><g transform="rotate(-90 60 60)">' +
      '<circle class="luz" id="agLuz" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="0 200"/><circle class="ln" id="agLn" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="0 200"/></g></svg>' +
      '<div class="meio"><span class="ag-num" id="agNum">…</span><span class="ag-rot" id="agNumRot">hoje</span></div></div>' +
      '<button type="button" class="ag-prox vazio" id="agProx">Carregando…</button>' +
      '<button type="button" class="ag-btn" id="agNovoBtn">+ Novo compromisso</button>' +
      '<div class="ag-outra"><button type="button" id="agAtend">Marcar atendimento</button>·<button type="button" id="agHorarios">Meus horários</button></div></section>' +
      '<div class="ag-lado ag-dir" id="agDir"></div>';
    var q = document.createElement('div'); q.className = 'ag-q'; q.textContent = 'Compromissos dos próximos 7 dias';
    var sm = document.createElement('div'); sm.className = 'ag-semana'; sm.id = 'agSemana';
    head.after(adm); adm.after(p); p.after(q); q.after(sm);
    $('agNovoBtn').addEventListener('click', function () { if (window.abrirModalNovoCompromisso) window.abrirModalNovoCompromisso(); });
    $('agAtend').addEventListener('click', function () { clicarTexto(/Marcar atendimento/); });
    $('agHorarios').addEventListener('click', function () { clicarTexto(/Meus horários/); });
    p.addEventListener('click', abrirItem); sm.addEventListener('click', irParaDia);
    p.addEventListener('keydown', function (ev) { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.closest('[data-ag-i]')) { ev.preventDefault(); abrirItem(ev); } });
    adm.addEventListener('click', function (ev) { if (ev.target.closest('#agLiberar')) trocarRegra(); });
    linhaAdm();
    return true;
  }
  function clicarTexto(re) {
    var b = [].slice.call(document.querySelectorAll('.barra-calendario button, .barra-calendario .btn-view, .barra-calendario [role=button], .barra-calendario a')).find(function (x) { return re.test(x.textContent) && !x.closest('#agPalco'); });
    if (b) b.click();
  }
  function linhaAdm() {
    var a = $('agAdm'); if (!a) return;
    a.innerHTML = souAdmin ? (regraTodos ? 'Agenda nova liberada para a equipe' : 'Agenda nova: por enquanto só você vê') + ' · <button type="button" id="agLiberar">' + (regraTodos ? 'Voltar a só eu ver' : 'Liberar para a equipe') + '</button>' : '';
    a.hidden = !souAdmin;
  }
  async function trocarRegra() {
    var novo = !regraTodos;
    if (window.sagaConfirmar && !(await window.sagaConfirmar(novo ? 'Liberar a Agenda nova para a equipe?' : 'Voltar a Agenda nova só para você?',
      novo ? 'Todos passam a ver o quadro "Agora", as listas e o calendário em relevo na Agenda. Dá para voltar quando quiser.' : 'A equipe volta a ver a Agenda do jeito de antes.', novo ? 'Liberar' : 'Voltar', false))) return;
    var r = await window._sb.rpc('tela_nova_salvar', { p_tela: 'agenda', p_todos: novo });
    if (r.error) { if (window.showToast) window.showToast('Não foi possível mudar: ' + esc(window.sagaErroBanco ? window.sagaErroBanco(r.error) : r.error.message), 'error'); return; }
    regraTodos = !!(r.data && r.data.agenda);
    try { localStorage.setItem(CHAVE, JSON.stringify({ todos: regraTodos })); } catch (e) {}
    linhaAdm();
    if (window.showToast) window.showToast(regraTodos ? 'Agenda nova liberada para a equipe.' : 'Agenda nova de volta só para você.', 'success');
  }

  /* ---------- dados: hoje e os próximos 7 dias (independe do mês aberto no calendário) ---------- */
  var ultimaChave = null, ultimaLeitura = 0;
  async function ler() {
    var v = ++pedido, agora = new Date();
    ultimaChave = [window.escopoAgenda, window.filtroPessoaAg || '', window.filtroPerfilAg || ''].join('|'); ultimaLeitura = Date.now();
    var ini = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate()), fim = new Date(ini); fim.setDate(fim.getDate() + 7); fim.setMilliseconds(-1);
    var sb = window._sb, escrit = window.escopoAgenda === 'escritorio', eu = window.meuPerfilId;
    if (!sb || !eu) return;
    var sel = (window.COLUNAS_COMP || 'id, titulo, tipo, data_hora_inicio, data_hora_fim, local_ou_link, criado_por_id, processo_id, responsavel_id, concluido, repete, repete_ate, visibilidade') +
      ', cli_f:pessoas!pessoa_id(nome_completo,codigo), proc_f:processos!processo_id(codigo,numero_processo_cnj,tit_f:pessoas!pessoa_id(nome_completo,codigo))' + (escrit ? ', proc_area:processos!processo_id(status_funil!status_id(fase))' : '');
    var base = function () {
      var q = sb.from('compromissos').select(sel);
      if (escrit) { q = q.eq('visibilidade', 'escritorio'); if (window.filtroPessoaAg) q = q.or('criado_por_id.eq.' + window.filtroPessoaAg + ',responsavel_id.eq.' + window.filtroPessoaAg); }
      else q = q.or('criado_por_id.eq.' + eu + ',responsavel_id.eq.' + eu);
      return q;
    };
    var iso = function (d) { return diaK(d); };
    try {
      var rs = await Promise.all([
        base().eq('repete', 'nao').gte('data_hora_inicio', ini.toISOString()).lte('data_hora_inicio', fim.toISOString()).order('data_hora_inicio'),
        base().neq('repete', 'nao').lte('data_hora_inicio', fim.toISOString()),
        escrit ? (window.prazosIntimacoesEscritorio ? window.prazosIntimacoesEscritorio(ini, fim) : Promise.resolve({ data: [] }))
          : sb.from('tarefas').select('id, titulo, tipo, data_prazo, responsavel_id, concluida').eq('responsavel_id', eu).eq('concluida', false).gte('data_prazo', iso(ini)).lte('data_prazo', iso(fim))
      ]);
      if (v !== pedido) return;
      for (var i = 0; i < rs.length; i++) if (rs[i] && rs[i].error) throw rs[i].error;
      var comps = (rs[0].data || []).concat(window.expandirRepeticoes ? window.expandirRepeticoes(rs[1].data || [], ini, fim) : [])
        .sort(function (a, b) { return String(a.data_hora_inicio).localeCompare(String(b.data_hora_inicio)); });
      if (escrit && window.filtroPerfilAg && window.perfisDoEventoAg) comps = comps.filter(function (c) { return window.perfisDoEventoAg(c).indexOf(window.filtroPerfilAg) >= 0; });
      ultimo = { comps: comps, tars: rs[2].data || [], erro: null, ini: ini };
    } catch (e) {
      if (v !== pedido) return;
      ultimo = { comps: [], tars: [], erro: e, ini: ini };
    }
    desenhar();
  }

  /* ---------- desenhar ---------- */
  var ITENS = [];
  function cor(c) { return window.corDoTipo ? window.corDoTipo(c.tipo) : 'var(--gold)'; }
  function rotulo(c) { return window.rotuloEvento ? window.rotuloEvento(c) : (c.titulo || c.tipo || 'Compromisso'); }
  function onde(c) {
    var p = [];
    var cod = (c.proc_f && c.proc_f.codigo) || (c.cli_f && c.cli_f.codigo);
    if (cod) p.push(cod);
    if (c.local_ou_link && !/^https?:/i.test(c.local_ou_link)) p.push(c.local_ou_link);
    else if (c.local_ou_link) p.push('Link da reunião');
    return p.join(' · ');
  }
  function passou(c, agora) { if (c.concluido) return true; var f = c.data_hora_fim ? new Date(c.data_hora_fim) : new Date(new Date(c.data_hora_inicio).getTime() + 30 * 60000); return f < agora; }
  function itemHtml(x, foi) {
    var i = ITENS.push(x) - 1;
    if (x.t === 'tar') return '<div class="ag-it" role="button" tabindex="0" data-ag-i="' + i + '"><span class="h">Prazo</span><i style="color:' + (window.COR_TAREFA || '#e8b84c') + ';background:' + (window.COR_TAREFA || '#e8b84c') + '"></i><div class="q"><span>' + esc(x.o.titulo || 'Tarefa') + '</span><small>Tarefa</small></div></div>';
    var c = x.o, k = cor(c), vis = c.visibilidade === 'escritorio' ? 'Escritório' : 'Particular';
    return '<div class="ag-it' + (foi ? ' foi' : '') + '" role="button" tabindex="0" data-ag-i="' + i + '"><span class="h">' + esc(hora(c.data_hora_inicio)) + '</span><i style="color:' + esc(k) + ';background:' + esc(k) + '"></i>' +
      '<div class="q"><span>' + esc(rotulo(c)) + '</span>' + (onde(c) ? '<small>' + esc(onde(c)) + '</small>' : '') + '</div>' + (window.escopoAgenda === 'escritorio' ? '' : '<span class="ag-tag">' + vis + '</span>') + '</div>';
  }
  function desenhar() {
    if (!ultimo || !montar()) return;
    ITENS = [];
    var agora = new Date(), hk = diaK(agora), d = ultimo;
    var deHoje = d.comps.filter(function (c) { return diaK(new Date(c.data_hora_inicio)) === hk; });
    var tarHoje = d.tars.filter(function (t) { return String(t.data_prazo || '').slice(0, 10) === hk; });
    var foram = deHoje.filter(function (c) { return passou(c, agora); }).length, total = deHoje.length;
    $('agData').textContent = DSL[agora.getDay()] + ', ' + dois(agora.getDate()) + '/' + dois(agora.getMonth() + 1);
    $('agEscopo').textContent = window.escopoAgenda === 'escritorio' ? 'Agenda do escritório' : 'Minha agenda';
    var num = total ? foram + ' de ' + total : '0';
    $('agNum').textContent = num; $('agNum').classList.toggle('longo', num.length > 6);
    $('agNumRot').textContent = total ? 'já foram hoje' : 'compromissos hoje';
    var f = total ? Math.round(foram / total * 100) : 0;
    $('agLn').setAttribute('stroke-dasharray', f + ' 200'); $('agLuz').setAttribute('stroke-dasharray', f + ' 200');
    // próximo compromisso (hoje ou nos próximos dias)
    var prox = d.comps.find(function (c) { return !c.concluido && new Date(c.data_hora_inicio) > agora; });
    var pb = $('agProx');
    if (d.erro) { pb.className = 'ag-prox vazio'; pb.innerHTML = '<span class="ag-erro" style="display:block">Não deu para ler a agenda: ' + esc(window.sagaErroBanco ? window.sagaErroBanco(d.erro) : (d.erro.message || 'erro')) + '</span>'; pb.onclick = function () { ler(); }; }
    else if (prox) {
      var t = new Date(prox.data_hora_inicio), min = Math.round((t - agora) / 60000), falta = min < 60 ? 'daqui a ' + min + ' min' : min < 1440 ? 'daqui a ' + Math.floor(min / 60) + 'h' + dois(min % 60) : DSL[t.getDay()].toLowerCase() + ', ' + dois(t.getDate()) + '/' + dois(t.getMonth() + 1);
      var ix = ITENS.push({ t: 'comp', o: prox }) - 1;
      pb.className = 'ag-prox'; pb.setAttribute('data-ag-i', ix); pb.onclick = null;
      pb.innerHTML = '<small>Próximo · ' + esc(falta) + '</small><b>' + esc(hora(prox.data_hora_inicio)) + ' · ' + esc(rotulo(prox)) + '</b>' + (onde(prox) ? '<small>' + esc(onde(prox)) + '</small>' : '');
    } else { pb.className = 'ag-prox vazio'; pb.removeAttribute('data-ag-i'); pb.onclick = null; pb.innerHTML = '<small>Nada marcado nos próximos 7 dias</small>'; }
    // esquerda: hoje
    var listaHoje = tarHoje.map(function (t) { return itemHtml({ t: 'tar', o: t }); }).concat(deHoje.map(function (c) { return itemHtml({ t: 'comp', o: c }, passou(c, agora)); }));
    $('agEsq').innerHTML = '<span class="ag-rot">Hoje, ' + DS[agora.getDay()] + ' ' + dois(agora.getDate()) + '/' + dois(agora.getMonth() + 1) + '</span><div class="ag-tit">' + (total + tarHoje.length ? (total + tarHoje.length) + ((total + tarHoje.length) === 1 ? ' compromisso' : ' compromissos') : 'Dia livre') + '</div>' +
      (d.erro ? '<div class="ag-erro">Não deu para ler: ' + esc(window.sagaErroBanco ? window.sagaErroBanco(d.erro) : (d.erro.message || 'erro')) + '</div>' : (listaHoje.join('') || '<div class="ag-vazio">Nada marcado para hoje.</div>'));
    // direita: próximos dias
    var grupos = {}, ordem = [], n = 0, mostrados = 0;
    d.comps.concat(d.tars.map(function (t) { return { _tar: t, data_hora_inicio: String(t.data_prazo).slice(0, 10) + 'T23:59:00' }; })).forEach(function (c) {
      var k = diaK(new Date(c.data_hora_inicio)); if (k <= hk) return;
      if (!grupos[k]) { grupos[k] = []; ordem.push(k); } grupos[k].push(c); n++;
    });
    ordem.sort();
    var html = ordem.map(function (k) {
      if (mostrados >= 8) return '';
      var dd = new Date(k + 'T12:00:00'), it = grupos[k].sort(function (a, b) { return String(a.data_hora_inicio).localeCompare(String(b.data_hora_inicio)); }).filter(function () { return mostrados++ < 8; });
      return '<div class="ag-dia">' + DS[dd.getDay()] + ' ' + dois(dd.getDate()) + '/' + dois(dd.getMonth() + 1) + '</div>' + it.map(function (c) { return c._tar ? itemHtml({ t: 'tar', o: c._tar }) : itemHtml({ t: 'comp', o: c }); }).join('');
    }).join('');
    $('agDir').innerHTML = '<span class="ag-rot">Próximos dias</span><div class="ag-tit">' + (n ? n + (n === 1 ? ' compromisso' : ' compromissos') : 'Nada marcado') + '</div>' +
      (d.erro ? '' : (html || '<div class="ag-vazio">Nada marcado para os próximos 7 dias.</div>')) + (n > mostrados ? '<div class="ag-mais">e mais ' + (n - mostrados) + ' no calendário</div>' : '');
    // barras dos próximos 7 dias
    var cont = [], mx = 1;
    for (var i = 0; i < 7; i++) {
      var dia = new Date(d.ini); dia.setDate(dia.getDate() + i); var k2 = diaK(dia);
      var q = d.comps.filter(function (c) { return diaK(new Date(c.data_hora_inicio)) === k2; }).length + d.tars.filter(function (t) { return String(t.data_prazo || '').slice(0, 10) === k2; }).length;
      cont.push({ d: dia, k: k2, n: q }); if (q > mx) mx = q;
    }
    $('agSemana').innerHTML = cont.map(function (x, i) {
      return '<button type="button" class="ag-sd' + (i === 0 ? ' hoje' : '') + '" data-ag-dia="' + x.k + '" title="Ver ' + DSL[x.d.getDay()].toLowerCase() + ' no calendário">' + DS[x.d.getDay()] + ' ' + dois(x.d.getDate()) +
        '<div class="b"><i style="height:' + (x.n ? Math.max(8, x.n / mx * 100) : 0) + '%"></i></div><b>' + (x.n || '–') + '</b></button>';
    }).join('');
  }
  function abrirItem(ev) {
    var el = ev.target.closest('[data-ag-i]'); if (!el) return;
    var x = ITENS[+el.getAttribute('data-ag-i')]; if (!x) return;
    if (x.t === 'tar') { if (window.abrirModalTarefa) window.abrirModalTarefa(x.o); }
    else if (window.abrirModalCompromisso) window.abrirModalCompromisso(x.o);
  }
  function irParaDia(ev) {
    var b = ev.target.closest('[data-ag-dia]'); if (!b) return;
    var p = b.dataset.agDia.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
    if (window.abrirPainelDia && window.viewAtual === 'mes' && window.dataAtual && window.dataAtual.getMonth() === d.getMonth() && window.dataAtual.getFullYear() === d.getFullYear()) { window.abrirPainelDia(d); return; }
    if (window.dataAtual) { var ant = window.dataAtual; window.dataAtual = d; if (window.atualizarPeriodoTexto) window.atualizarPeriodoTexto(); if (window.carregarEventos) window.carregarEventos(Math.sign(d - ant) || 1); }
  }

  /* ---------- troca de mês/visão mais fluida (só com a Agenda nova) ---------- */
  function trocarTransicao() {
    var orig = window.renderizarView; if (typeof orig !== 'function' || orig._agNovo) return;
    var nova = function (transicao) {
      if (!ativo() || !transicao || sem() || !document.documentElement.classList.contains('ag-novo')) return orig.call(this, transicao);
      var wrap = $('calendarioWrap'), cont = wrap && wrap.querySelector('.calendario-conteudo');
      var copia = cont ? cont.cloneNode(true) : null;
      var r = orig.call(this, undefined); // desenha na hora, sem a passagem antiga
      cont = wrap && wrap.querySelector('.calendario-conteudo'); if (!cont || !cont.animate) return r;
      var visao = transicao === 'visao', dir = transicao === 1 ? 1 : -1, curva = 'cubic-bezier(.22,.78,.25,1)';
      if (copia) {
        copia.classList.add('calendario-copia'); copia.setAttribute('aria-hidden', 'true'); copia.inert = true;
        copia.querySelectorAll('[id]').forEach(function (e) { e.removeAttribute('id'); });
        wrap.style.position = wrap.style.position || 'relative'; wrap.appendChild(copia);
        var sai = copia.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: visao ? 'scale(1.02)' : 'translateX(' + (dir * -36) + 'px)' }], { duration: 240, easing: curva, fill: 'forwards' });
        sai.finished.then(function () { copia.remove(); }, function () { copia.remove(); });
      }
      var celulas = cont.querySelectorAll('.celula-dia');
      if (celulas.length && !visao) {
        // cada dia entra com um leve atraso, da coluna de onde veio o movimento: a grade "vira" como cartas
        celulas.forEach(function (c, i) {
          var col = i % 7, lin = Math.floor(i / 7), ordem = (dir > 0 ? col : 6 - col) + lin;
          c.animate([{ opacity: 0, transform: 'translateX(' + (dir * 18) + 'px) translateY(6px) scale(.97)' }, { opacity: 1, transform: 'none' }],
            { duration: 380, delay: Math.min(ordem * 22, 260), easing: curva, fill: 'backwards' });
        });
      } else {
        cont.animate([{ opacity: 0, transform: visao ? 'scale(.975)' : 'translateX(' + (dir * 40) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: curva });
      }
      return r;
    };
    nova._agNovo = true; window.renderizarView = nova;
  }

  /* ---------- ligar ---------- */
  function ligar() {
    // depois de cada leitura da agenda (troca de agenda, filtro de perfil/pessoa, gravar um compromisso) o palco lê de novo
    var orig = window.carregarEventos;
    if (typeof orig === 'function' && !orig._agNovo) {
      // 31/12 (lentidão): trocar de mês, semana ou visão NÃO lê de novo (o quadro é sempre de hoje a +7 dias); lê de novo
      // só ao gravar/atualizar (chamada sem argumento), ao trocar Minha agenda/Escritório, perfil ou pessoa, ou depois de 5 min
      var embrulho = function (transicao) {
        var r = orig.apply(this, arguments);
        var chave = [window.escopoAgenda, window.filtroPessoaAg || '', window.filtroPerfilAg || ''].join('|');
        var precisa = transicao == null || chave !== ultimaChave || (Date.now() - ultimaLeitura) > 300000;
        if (precisa) Promise.resolve(r).then(function () { if (ativo()) { clearTimeout(timer); timer = setTimeout(ler, 150); } });
        return r;
      };
      embrulho._agNovo = true; window.carregarEventos = embrulho;
    }
    trocarTransicao();
    if (ativo()) { montar(); ler(); }
    setInterval(function () { if (!document.hidden && ativo() && ultimo) desenhar(); }, 60000);
  }
  function regra() {
    if (!window._sb) return;
    Promise.all([
      window.sagaPerfil ? window.sagaPerfil().catch(function () { return null; }) : Promise.resolve(null),
      Promise.resolve(window._sb.rpc('tela_nova_regra')).catch(function () { return { error: true }; })
    ]).then(function (rs) {
      var adm = !!(rs[0] && rs[0].eh_administrador), todos = !!(rs[1] && !rs[1].error && rs[1].data && rs[1].data.agenda === true);
      var antes = ativo();
      souAdmin = adm; regraTodos = todos;
      try { localStorage.setItem(CHAVE, JSON.stringify({ todos: todos })); if (adm && meuUid()) localStorage.setItem(CHAVE + '-adm', meuUid()); else localStorage.removeItem(CHAVE + '-adm'); } catch (e) {}
      if (ativo() && !antes) { montar(); ler(); }
      if (!ativo() && antes && $('agPalco') && window.sagaRecarregar) window.sagaRecarregar();
      linhaAdm();
    });
  }
  if (ativo()) { estilo(); document.documentElement.classList.add('ag-novo'); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { ligar(); regra(); }); else { ligar(); regra(); }
  window.SagaAgendaNova = { ativo: ativo, ler: ler };
})();
