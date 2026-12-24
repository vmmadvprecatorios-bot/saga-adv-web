/* =====================================================================
   SAGA · Cartas por LOTE (23/12/2026, Dr. Victor pelo Diário 8: "finalizar
   a metodologia das cartas"; bloco 658). Carregado pelo cartas.html.
   1. Montar lote: clientes de UMA tese (Captação e/ou Jurídico), só com
      endereço válido; fora quem já recebeu carta da tese, pediu "Não enviar
      mais", é falecido ou não tem espelho; cada um ganha um número no lote.
   2. Imprimir do nº N ao nº M: UM PDF com, para cada cliente, a carta da
      tese (no papel timbrado), o informativo da tese e o espelho do tribunal
      da pasta do cliente. Quem falhar sai do PDF e aparece com o motivo.
   3. Etiquetas da mesma faixa, na mesma ordem (Brother: uma por página).
   4. Confirmar: "Impressa · pronta para envio" para a faixa inteira ou
      desmarcando as que deram problema; depois "Enviada".
   Tudo no navegador (pdf-lib em vendor/); nada sai do SAGA.
   ===================================================================== */
(function(){
  'use strict';
  var L = { lotes: [], vista: 'lotes', etapas: [], informativos: [], timbrados: null, erroPainel: '' };
  var MOV = 'cubic-bezier(.22,.78,.25,1)';
  var MOTIVOS = { nao_enviar: 'Pediu "Não enviar mais"', ja_na_lista: 'Já está na lista de cartas desta tese', ja_recebeu: 'Já recebeu carta desta tese',
    falecido: 'Titular falecido', endereco_sem_separar: 'Endereço da Localização sem rua, cidade ou CEP separados', sem_endereco: 'Sem endereço válido (rua, cidade e CEP)',
    outra_uf: 'Endereço em outra UF', sem_espelho: 'Sem espelho do tribunal na pasta' };
  function $(id){ return document.getElementById(id); }
  function esc(v){ return window.sagaEsc ? window.sagaEsc(v) : String(v == null ? '' : v).replace(/[&<>"'`]/g, function(c){ return '&#' + c.charCodeAt(0) + ';'; }); }
  function erro(e){ return window.sagaErroBanco ? window.sagaErroBanco(e) : ((e && e.message) || String(e)); }
  function num(n){ return Number(n || 0).toLocaleString('pt-BR'); }
  function mover(){ return localStorage.getItem('saga-movimento') !== 'reduzido'; }
  function aviso(msg, tipo){ if(window.toast) window.toast(msg, tipo); }
  async function rpc(nome, args){ var r = await _sb.rpc(nome, args || {}); if(r.error) throw r.error; return r.data; }

  /* ---------- estilo próprio (só variáveis do tema) ---------- */
  function estilo(){
    if($('clEstilo')) return;
    var s = document.createElement('style'); s.id = 'clEstilo';
    s.textContent = '.cl-vista{display:inline-flex;width:fit-content;max-width:100%;gap:4px;margin:0 0 14px;flex-wrap:wrap}#clPainel[hidden]{display:none}'
      + '.cl-topo{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px}.cl-topo p{margin:0;color:var(--muted);flex:1;min-width:240px;font-size:13.5px;line-height:1.5}'
      + '.cl-grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:var(--saga-espaco-blocos,14px)}'
      + '.cl-lote{background:var(--panel);border:1px solid var(--border);border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:9px;min-width:0}'
      + '.cl-lote h3{margin:0;font-size:15px;color:var(--text)}.cl-lote small{color:var(--muted)}'
      + '.cl-barra{display:flex;height:8px;border-radius:99px;overflow:hidden;background:color-mix(in srgb,var(--muted) 18%,transparent)}.cl-barra i{display:block;height:100%}'
      + '.cl-leg{display:flex;gap:10px;flex-wrap:wrap;font-size:12px;color:var(--muted)}.cl-leg b{color:var(--text);font-weight:600}.cl-leg span:before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--c);margin-right:5px}'
      + '.cl-botoes{display:flex;gap:6px;flex-wrap:wrap;margin-top:2px}'
      + '.cl-num{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.cl-num div{background:var(--panel-2,var(--panel));border:1px solid var(--border);border-radius:10px;padding:8px 10px}.cl-num b{display:block;font-size:20px;color:var(--text)}.cl-num small{color:var(--muted);font-size:11.5px}'
      + '.cl-fora{display:flex;flex-direction:column;gap:4px;margin-top:8px}.cl-fora div{display:flex;justify-content:space-between;gap:8px;font-size:13px;padding:5px 0;border-bottom:1px solid var(--border)}'
      + '.cl-tab{width:100%;border-collapse:collapse;font-size:13px}.cl-tab td,.cl-tab th{padding:6px 8px;border-bottom:1px solid var(--border);text-align:left;vertical-align:top}.cl-tab th{color:var(--muted);font-weight:500}'
      + '.cl-linha2{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}'
      + '.cl-msg{padding:10px 12px;border-radius:10px;border:1px solid var(--border);font-size:13px}.cl-msg.erro{border-color:color-mix(in srgb,var(--danger,#e5484d) 55%,transparent);color:var(--danger,#e5484d)}.cl-msg.atencao{border-color:color-mix(in srgb,var(--warning,#d97706) 55%,transparent)}.cl-msg.ok{border-color:color-mix(in srgb,var(--success,#16a34a) 55%,transparent)}'
      + '.cl-prog{height:6px;border-radius:99px;background:color-mix(in srgb,var(--muted) 18%,transparent);overflow:hidden}.cl-prog i{display:block;height:100%;width:0;background:var(--gold);transition:width .3s ' + MOV + '}'
      + '.cl-ck{display:flex;gap:8px;align-items:flex-start;font-size:13px}.cl-escolhas{display:flex;gap:10px;flex-wrap:wrap}.cl-escolhas label{display:flex;gap:6px;align-items:center;font-size:13px}'
      + '.cl-lista-rola{max-height:min(46vh,420px);overflow:auto;overscroll-behavior:contain;border:1px solid var(--border);border-radius:10px}'
      + '@media(max-width:700px){.cl-num{grid-template-columns:repeat(2,minmax(0,1fr))}.cl-grade{grid-template-columns:1fr}}';
    document.head.appendChild(s);
  }

  /* ---------- janelas (mesmo .mo/.md da tela) ---------- */
  function janela(id, titulo, sub, corpo, rodape){
    var m = $(id);
    if(!m){ m = document.createElement('div'); m.className = 'mo'; m.id = id; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); document.body.appendChild(m);
      m.addEventListener('click', function(e){ if(e.target === m || e.target.closest('[data-cl-fechar]')) fecharJ(id); }); }
    m.setAttribute('aria-label', titulo);
    m.innerHTML = '<div class="md larga"><div class="md-cab"><div><h2>' + esc(titulo) + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div><button class="md-x" type="button" data-cl-fechar aria-label="Fechar">✕</button></div>'
      + '<div class="md-corpo">' + corpo + '</div><div class="md-rod">' + (rodape || '<button class="btn" type="button" data-cl-fechar>Fechar</button>') + '</div></div>';
    requestAnimationFrame(function(){ m.classList.add('aberto'); });
    return m;
  }
  function fecharJ(id){ var m = $(id); if(m) m.classList.remove('aberto'); }
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') ['clMontar', 'clImprimir', 'clConfirmar', 'clInfo'].forEach(fecharJ); });

  /* ---------- vista: Lotes por tese | Todas as cartas ---------- */
  function montarVista(){
    var barra = document.querySelector('.barra'); if(!barra || $('clVista')) return;
    var v = document.createElement('div'); v.className = 'cl-vista pills'; v.id = 'clVista'; v.setAttribute('role', 'group'); v.setAttribute('aria-label', 'Como ver');
    v.innerHTML = '<button class="pill" type="button" data-cl-vista="lotes">Lotes por tese</button><button class="pill" type="button" data-cl-vista="todas">Todas as cartas</button>';
    barra.parentNode.insertBefore(v, barra);
    var p = document.createElement('section'); p.id = 'clPainel'; p.hidden = true;
    barra.parentNode.insertBefore(p, barra);
    v.addEventListener('click', function(e){ var b = e.target.closest('[data-cl-vista]'); if(b) trocarVista(b.dataset.clVista, true); });
    p.addEventListener('click', cliquePainel);
    var sl = document.createElement('select'); sl.className = 'sel'; sl.id = 'clSelLote'; sl.setAttribute('aria-label', 'Lote');
    barra.insertBefore(sl, $('busca'));
    sl.addEventListener('change', function(){ C.lote = this.value; window.desenhar(true); });
    var vs = null; try{ vs = localStorage.getItem('saga-cartas-vista'); }catch(e){}
    trocarVista(vs === 'todas' ? 'todas' : 'lotes', false);
  }
  function trocarVista(v, animar){
    L.vista = v; try{ localStorage.setItem('saga-cartas-vista', v); }catch(e){}
    document.querySelectorAll('[data-cl-vista]').forEach(function(b){ b.classList.toggle('active', b.dataset.clVista === v); b.setAttribute('aria-pressed', b.dataset.clVista === v); });
    var lotes = v === 'lotes', painel = $('clPainel');
    var partes = [document.querySelector('.barra'), document.querySelector('.tabela-wrap')];
    painel.hidden = !lotes; partes.forEach(function(el){ if(el){ el.hidden = lotes; el.style.display = lotes ? 'none' : ''; } });
    if(lotes){ $('acoesSel').hidden = true; } else if(window.contarSel) window.contarSel();
    var alvo = lotes ? painel : document.querySelector('.tabela-wrap');
    if(animar && mover() && alvo && alvo.animate) alvo.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: MOV });
    if(lotes) carregarPainel();
  }

  /* ---------- painel dos lotes ---------- */
  var CORES = { a_enviar: '#d97706', impressa: '#2563eb', enviada: '#16a34a', devolvida: '#e5484d', respondida: '#7c3aed', cancelada: '#8a94a8' };
  async function carregarPainel(){
    var p = $('clPainel'); if(!p) return;
    if(!L.lotes.length) p.innerHTML = '<div class="vazio">Carregando os lotes…</div>';
    try{ L.lotes = (await rpc('cartas_lotes_painel')) || []; L.erroPainel = ''; }
    catch(e){ L.erroPainel = erro(e); }
    try{ var r = await _sb.from('cartas_informativos').select('id,tese_id,caminho,nome_arquivo,paginas,tamanho_bytes').eq('ativo', true); if(!r.error) L.informativos = r.data || []; }catch(e){}
    C.lotesNome = {}; L.lotes.forEach(function(l){ C.lotesNome[l.id] = l.nome; });
    var sl = $('clSelLote'); if(sl){ var at = C.lote || ''; sl.innerHTML = '<option value="">Todos os lotes</option>' + L.lotes.map(function(l){ return '<option value="' + esc(l.id) + '">' + esc(l.nome) + '</option>'; }).join(''); sl.value = at; }
    desenharPainel();
  }
  function infoDa(teseId){ return L.informativos.find(function(i){ return i.tese_id === teseId; }) || L.informativos.find(function(i){ return !i.tese_id; }) || null; }
  function desenharPainel(){
    var p = $('clPainel');
    var h = '<div class="cl-topo"><p>Cada lote reúne os clientes de uma tese com endereço válido, numerados. Imprima do nº N ao nº M (carta, informativo e espelho de cada um), depois as etiquetas da mesma faixa, e confirme o que ficou pronto para envio.</p>'
      + '<button class="btn btn-ouro" type="button" data-cl="montar">+ Montar lote</button>'
      + (C.admin ? '<button class="btn" type="button" data-cl="informativos">Informativos das teses</button>' : '') + '</div>';
    if(L.erroPainel) h += '<div class="cl-msg erro">Não foi possível ler os lotes de cartas: ' + esc(L.erroPainel) + '. Tente de novo pelo botão Atualizar da barra de cima.</div>';
    else if(!L.lotes.length) h += '<div class="vazio"><b>Nenhum lote montado ainda.</b>Clique em "+ Montar lote", escolha a tese e confira quem entra antes de criar.</div>';
    else h += '<div class="cl-grade">' + L.lotes.map(cartaoLote).join('') + '</div>';
    p.innerHTML = h;
  }
  function cartaoLote(l){
    var ps = l.por_status || {}, tot = l.total || 0;
    var barra = Object.keys(CORES).map(function(k){ var n = ps[k] || 0; return n ? '<i style="width:' + (100 * n / Math.max(1, tot)) + '%;background:' + CORES[k] + '" title="' + esc(window.NOME_ST[k] + ': ' + n) + '"></i>' : ''; }).join('');
    var leg = Object.keys(CORES).map(function(k){ return ps[k] ? '<span style="--c:' + CORES[k] + '">' + esc(window.NOME_ST[k]) + ' <b>' + num(ps[k]) + '</b></span>' : ''; }).join('');
    var info = infoDa(l.tese_id);
    return '<article class="cl-lote" data-lote="' + esc(l.id) + '"><div><h3>' + esc(l.nome) + '</h3><small>' + num(tot) + ' cartas · criado em ' + esc(new Date(l.criado_em).toLocaleDateString('pt-BR')) + (l.criado_por ? ' por ' + esc(l.criado_por) : '') + '</small></div>'
      + '<div class="cl-barra">' + barra + '</div><div class="cl-leg">' + leg + '</div>'
      + (l.proximo ? '<small>Próxima a imprimir: nº ' + num(l.proximo) + '</small>' : '<small>Nenhuma a enviar neste lote.</small>')
      + (info ? '' : '<small style="color:var(--warning,#d97706)">Sem informativo desta tese' + (C.admin ? ': ponha em "Informativos das teses".' : ': peça ao administrador.') + '</small>')
      + (l.observacao ? '<small>' + esc(l.observacao) + '</small>' : '')
      + '<div class="cl-botoes"><button class="btn btn-ouro" type="button" data-cl="imprimir">Imprimir</button><button class="btn" type="button" data-cl="etiquetas">Etiquetas</button><button class="btn" type="button" data-cl="confirmar">Confirmar</button><button class="btn" type="button" data-cl="ver">Ver na lista</button>'
      + (C.admin ? '<button class="btn btn-perigo" type="button" data-cl="tirar">Tirar</button>' : '') + '</div></article>';
  }
  function loteDe(el){ var c = el.closest('[data-lote]'); return c ? L.lotes.find(function(l){ return l.id === c.dataset.lote; }) : null; }
  function cliquePainel(e){
    var b = e.target.closest('[data-cl]'); if(!b) return;
    var a = b.dataset.cl, lote = loteDe(b);
    if(a === 'montar') abrirMontar();
    else if(a === 'informativos') abrirInformativos();
    else if(a === 'imprimir') abrirImprimir(lote);
    else if(a === 'etiquetas') abrirFaixa(lote, 'etiquetas');
    else if(a === 'confirmar') abrirConfirmar(lote);
    else if(a === 'ver'){ C.lote = lote.id; C.status = 'todas'; $('clSelLote').value = lote.id; trocarVista('todas', true); window.desenhar(true); }
    else if(a === 'tirar') tirarLote(lote);
  }
  async function tirarLote(lote){
    var ok = await sagaConfirmar('Tirar o lote da lista', 'O lote "' + lote.nome + '" sai da lista e as cartas ainda "A enviar" ficam em "Fora da lista". As já impressas ou enviadas continuam como estão. Nada é apagado.', 'Tirar o lote', true);
    if(!ok) return;
    try{ await rpc('cartas_lote_tirar', { p_lote: lote.id, p_motivo: 'Tirado da lista na tela Cartas' }); aviso('Lote tirado da lista.', 'success'); await carregarPainel(); window.carregar(true); }
    catch(e){ aviso('Não foi possível tirar o lote: ' + esc(erro(e)), 'error'); }
  }

  /* ---------- 1. MONTAR LOTE ---------- */
  async function abrirMontar(){
    if(!C.teses || !C.teses.length){ var t = await _sb.from('teses').select('id,nome,ativo').eq('ativo', true).order('nome'); C.teses = t.data || []; }
    if(!L.etapas.length){ var s = await _sb.from('status_funil').select('id,nome,fase,ordem,ativo').order('ordem'); L.etapas = (s.data || []).filter(function(x){ return x.ativo !== false; }); }
    var ufs = (window.SagaPlanilha && SagaPlanilha.UFS) || ['AC','AL','AM','AP','BA','CE','DF','ES','GO','MA','MG','MS','MT','PA','PB','PE','PI','PR','RJ','RN','RO','RR','RS','SC','SE','SP','TO'];
    var corpo = '<div class="cl-linha2"><div class="campo"><label for="clTese">Tese</label><select id="clTese"><option value="">Escolha a tese…</option>' + C.teses.map(function(t){ return '<option value="' + esc(t.id) + '">' + esc(t.nome) + '</option>'; }).join('') + '</select></div>'
      + '<div class="campo"><label for="clUf">UF do endereço</label><select id="clUf"><option value="">Todas</option>' + ufs.map(function(u){ return '<option>' + esc(u) + '</option>'; }).join('') + '</select></div>'
      + '<div class="campo"><label for="clAte">Quantos no lote (até 2.000)</label><input id="clAte" inputmode="numeric" value="300" maxlength="4"></div></div>'
      + '<div><div class="tit">Fase</div><div class="cl-escolhas"><label><input type="checkbox" value="captacao" data-cl-fase checked> Captação</label><label><input type="checkbox" value="juridico" data-cl-fase> Jurídico</label></div></div>'
      + '<div><div class="tit">Etapas (nenhuma marcada = todas)</div><div class="cl-escolhas" id="clEtapas"></div></div>'
      + '<div class="campo"><label for="clObs">Observação (opcional)</label><input id="clObs" maxlength="200" placeholder="Ex.: primeira leva de dezembro"></div>'
      + '<div id="clConf"></div>';
    var m = janela('clMontar', 'Montar lote de cartas', 'Só entra quem tem endereço válido e espelho do tribunal na pasta. Ficam fora quem já recebeu carta desta tese, pediu "Não enviar mais" ou é falecido. Confira antes de criar.', corpo,
      '<button class="btn" type="button" data-cl-fechar>Cancelar</button><span style="flex:1"></span><button class="btn" type="button" id="clConferir">Conferir quem entra</button><button class="btn btn-ouro" type="button" id="clCriar" disabled>Criar o lote</button>');
    function etapas(){ var f = fases(); $('clEtapas').innerHTML = L.etapas.filter(function(x){ return f.indexOf(x.fase) >= 0; }).map(function(x){ return '<label><input type="checkbox" value="' + esc(x.id) + '" data-cl-etapa> ' + esc(x.nome) + '</label>'; }).join('') || '<small style="color:var(--muted)">Marque uma fase.</small>'; }
    function fases(){ return Array.prototype.map.call(m.querySelectorAll('[data-cl-fase]:checked'), function(i){ return i.value; }); }
    function args(){ var ate = parseInt(String($('clAte').value).replace(/\D/g, ''), 10) || 300; return { p_tese: $('clTese').value, p_fases: fases(), p_etapas: Array.prototype.map.call(m.querySelectorAll('[data-cl-etapa]:checked'), function(i){ return i.value; }), p_uf: $('clUf').value || null, p_limite: Math.min(2000, Math.max(1, ate)) }; }
    etapas();
    m.querySelectorAll('[data-cl-fase]').forEach(function(i){ i.addEventListener('change', function(){ etapas(); limpar(); }); });
    m.addEventListener('change', function(e){ if(e.target.matches('#clTese,#clUf,[data-cl-etapa]')) limpar(); });
    $('clAte').addEventListener('input', function(){ this.value = this.value.replace(/\D/g, ''); limpar(); });
    function limpar(){ $('clCriar').disabled = true; $('clConf').innerHTML = ''; }
    $('clConferir').addEventListener('click', async function(){
      var a = args(); if(!a.p_tese){ $('clConf').innerHTML = '<div class="cl-msg atencao">Escolha a tese.</div>'; return; }
      if(!a.p_fases.length){ $('clConf').innerHTML = '<div class="cl-msg atencao">Marque a Captação, o Jurídico ou os dois.</div>'; return; }
      this.disabled = true; $('clConf').innerHTML = '<div class="cl-msg">Conferindo os clientes da tese… (pode levar alguns segundos)</div>';
      try{ var r = await rpc('cartas_lote_conferir', a); mostrarConferencia(r, a); }
      catch(e){ $('clConf').innerHTML = '<div class="cl-msg erro">Não foi possível conferir: ' + esc(erro(e)) + '</div>'; }
      this.disabled = false;
    });
    $('clCriar').addEventListener('click', async function(){
      var a = args(); a.p_observacao = $('clObs').value.trim() || null; this.disabled = true;
      try{ var r = await rpc('cartas_lote_criar', a); fecharJ('clMontar'); aviso('Lote criado: ' + esc((r && r.nome) || '') + ' com ' + num(r && r.total) + ' cartas.', 'success'); await carregarPainel(); window.carregar(true); }
      catch(e){ this.disabled = false; $('clConf').insertAdjacentHTML('afterbegin', '<div class="cl-msg erro">Não foi possível criar o lote: ' + esc(erro(e)) + '</div>'); }
    });
  }
  var pagFora = null;
  function mostrarConferencia(r, a){
    r = r || {};
    var h = '<div class="cl-num"><div><b>' + num(r.total) + '</b><small>clientes da tese</small></div><div><b>' + num(r.prontos) + '</b><small>prontos para carta</small></div><div><b>' + num(r.vao) + '</b><small>vão neste lote</small></div><div><b>' + num((r.fora || []).reduce(function(s, f){ return s + (f.n || 0); }, 0)) + '</b><small>ficam fora</small></div></div>';
    var pe = r.por_endereco || {};
    if(r.vao) h += '<small style="color:var(--muted)">Endereço usado: ' + num(pe.localizacao || 0) + ' da Localização · ' + num(pe.ficha || 0) + ' da ficha.</small>';
    if((r.fora || []).length) h += '<div class="tit" style="margin-top:10px">Por que ficam fora</div><div class="cl-fora">' + r.fora.map(function(f){ return '<div><span>' + esc(MOTIVOS[f.motivo] || f.nome || f.motivo) + '</span><b>' + num(f.n) + '</b></div>'; }).join('') + '</div>';
    if((r.lista_fora || []).length) h += '<details style="margin-top:8px"><summary>Ver quem fica fora (' + num(r.lista_fora.length) + ')</summary><div id="clForaLista"></div></details>';
    if(!r.vao) h += '<div class="cl-msg atencao" style="margin-top:8px">Ninguém novo para esta tese com esses filtros.</div>';
    $('clConf').innerHTML = h;
    $('clCriar').disabled = !r.vao; $('clCriar').textContent = r.vao ? 'Criar o lote com ' + num(r.vao) : 'Criar o lote';
    if((r.lista_fora || []).length){
      var box = $('clForaLista'), lista = r.lista_fora;
      pagFora = window.SagaPaginacao ? SagaPaginacao.criar({ tela: 'cartas-fora', rotulo: 'clientes', padrao: 10, aoMudar: desenhar }) : null;
      function desenhar(){
        var parte = pagFora ? pagFora.fatia(lista) : lista.slice(0, 50);
        box.innerHTML = '<table class="cl-tab"><thead><tr><th>Código</th><th>Cliente</th><th>Motivo</th></tr></thead><tbody>' + parte.map(function(x){ return '<tr><td>' + esc(x.codigo || '') + '</td><td><a href="ficha_cliente_padrao_metalico_FINAL.html?pessoa_id=' + encodeURIComponent(x.pessoa_id) + '">' + esc(x.nome) + '</a></td><td>' + esc(MOTIVOS[x.motivo] || x.motivo) + '</td></tr>'; }).join('') + '</tbody></table><div id="clForaPag"></div>';
        if(pagFora) pagFora.render($('clForaPag'));
      }
      desenhar();
    }
  }

  /* ---------- faixa de/até ---------- */
  function campoFaixa(lote){
    var de = lote.proximo || 1, ate = Math.min(lote.ultimo || lote.total || de, de + 49);
    return '<div class="cl-linha2"><div class="campo"><label for="clDe">Do nº</label><input id="clDe" inputmode="numeric" value="' + de + '" maxlength="5"></div><div class="campo"><label for="clAteN">Ao nº</label><input id="clAteN" inputmode="numeric" value="' + ate + '" maxlength="5"></div></div>'
      + '<small style="color:var(--muted)">O lote vai do nº 1 ao nº ' + num(lote.ultimo || lote.total) + '. No máximo 500 de uma vez.</small>';
  }
  function lerFaixa(lote){
    var de = parseInt(String($('clDe').value).replace(/\D/g, ''), 10), ate = parseInt(String($('clAteN').value).replace(/\D/g, ''), 10);
    if(!de || !ate || ate < de) throw new Error('Confira a faixa: o "ao nº" precisa ser igual ou maior que o "do nº".');
    if(ate - de + 1 > 500) throw new Error('No máximo 500 de uma vez. Divida em faixas menores.');
    return { de: de, ate: ate };
  }
  function ligarFaixa(){ ['clDe', 'clAteN'].forEach(function(id){ $(id).addEventListener('input', function(){ this.value = this.value.replace(/\D/g, ''); }); }); }
  async function itensDa(lote, f){ return (await rpc('cartas_lote_itens', { p_lote: lote.id, p_de: f.de, p_ate: f.ate })) || []; }
  /* item do lote no formato das linhas da tela (para usar dadosDe, etiquetas e modelos) */
  function comoLinha(it, lote){
    return { id: it.id, status: it.status, destinatario: it.destinatario, logradouro: it.logradouro, numero: it.numero, complemento: it.complemento, bairro: it.bairro, cidade: it.cidade, uf: it.uf, cep: it.cep,
      pessoa_id: it.pessoa_id, processo_id: it.processo_id, lote_id: lote.id, num_lote: it.num,
      pessoa: { id: it.pessoa_id, nome_completo: it.cliente, cpf: '' }, processo: { id: it.processo_id, numero_processo_cnj: it.processo, valor_precatorio_origem: it.valor, campos: it.campos || {}, tese_id: lote.tese_id, tese: { id: lote.tese_id, nome: it.tese || lote.tese } },
      _cpf: it.cpf, _espelhos: it.espelhos || [], _codigo: it.codigo };
  }
  function dados(l){ var d = window.dadosDe(l); if(l._cpf) d.cpf = l._cpf; return d; }

  /* ---------- 2. IMPRIMIR DE N A M ---------- */
  async function abrirImprimir(lote){
    var tim = [];
    try{ if(!window.SagaTimbrado) throw new Error('o arquivo dos timbrados não carregou'); tim = (await SagaTimbrado.listar(_sb)).filter(function(t){ return t.fundo_pdf; }); }catch(e){ L.erroTim = erro(e); }
    tim.sort(function(a, b){ return (a.chave === 'ancref') - (b.chave === 'ancref') || (a.ordem || 0) - (b.ordem || 0); });
    L.timbrados = tim;
    var info = infoDa(lote.tese_id);
    var corpo = campoFaixa(lote)
      + '<div class="campo"><label for="clTim">Papel</label><select id="clTim">' + tim.map(function(t){ return '<option value="' + esc(t.id) + '">' + esc(t.nome) + (t.chave === 'ancref' ? ' (só quando o Dr. Victor pedir)' : '') + '</option>'; }).join('') + '<option value="">Sem timbrado (folha branca)</option></select></div>'
      + (L.erroTim ? '<div class="cl-msg atencao">Não foi possível ler os papéis timbrados: ' + esc(L.erroTim) + '. A carta sai em folha branca.</div>' : '')
      + '<label class="cl-ck"><input type="checkbox" id="clImpVersao" checked> Usar a versão para impressão do timbrado, quando houver (sem as faixas coloridas)</label>'
      + '<label class="cl-ck"><input type="checkbox" id="clFrente"> Frente e verso: cada cliente começa numa folha nova (põe página em branco quando precisa)</label>'
      + (info ? '<div class="cl-msg ok">Informativo desta tese: ' + esc(info.nome_arquivo) + (info.paginas ? ' (' + num(info.paginas) + ' pág.)' : '') + '</div>'
        : '<div class="cl-msg atencao">Esta tese ainda não tem informativo guardado no SAGA.' + (C.admin ? ' Ponha em "Informativos das teses".' : ' Peça ao administrador.') + '<label class="cl-ck" style="margin-top:6px"><input type="checkbox" id="clSemInfo"> Imprimir mesmo assim, sem o informativo</label></div>')
      + '<div id="clImpRes"></div>';
    janela('clImprimir', 'Imprimir · ' + lote.nome, 'Um PDF só, na ordem do lote: para cada cliente, a carta da tese, o informativo e o espelho do tribunal. Quem não tiver tudo fica fora do PDF e aparece com o motivo.', corpo,
      '<button class="btn" type="button" data-cl-fechar>Fechar</button><span style="flex:1"></span><button class="btn btn-ouro" type="button" id="clGerar">Montar o PDF</button>');
    ligarFaixa();
    $('clGerar').addEventListener('click', async function(){
      var bt = this, res = $('clImpRes'), f;
      try{ f = lerFaixa(lote); }catch(e){ res.innerHTML = '<div class="cl-msg atencao">' + esc(e.message) + '</div>'; return; }
      if(!info && !($('clSemInfo') || {}).checked){ res.innerHTML = '<div class="cl-msg atencao">Sem informativo: marque "Imprimir mesmo assim" ou ponha o informativo da tese antes.</div>'; return; }
      var tsel = tim.find(function(t){ return t.id === $('clTim').value; }) || null;
      if(tsel && tsel.chave === 'ancref'){ var ok = await sagaConfirmar('Papel da ANCREF', 'O papel da ANCREF só é usado quando o Dr. Victor pede. Usar mesmo assim?', 'Usar o da ANCREF'); if(!ok) return; }
      bt.disabled = true;
      res.innerHTML = '<div class="cl-msg">Montando o PDF… <span id="clProgTxt"></span><div class="cl-prog" style="margin-top:6px"><i id="clProg"></i></div></div>';
      try{
        var itens = await itensDa(lote, f);
        var r = await gerarPdfLote({ lote: lote, itens: itens, timbrado: tsel, impressao: $('clImpVersao').checked, frenteVerso: $('clFrente').checked, info: info });
        mostrarResultado(lote, f, r);
      }catch(e){ res.innerHTML = '<div class="cl-msg erro">Não foi possível montar o PDF: ' + esc(erro(e)) + '</div>'; }
      bt.disabled = false;
    });
  }
  function progresso(feitos, total, txt){ var b = $('clProg'), t = $('clProgTxt'); if(b) b.style.width = (100 * feitos / Math.max(1, total)) + '%'; if(t) t.textContent = txt || (feitos + ' de ' + total); }
  function mostrarResultado(lote, f, r){
    var res = $('clImpRes'); L.ultimo = { lote: lote, faixa: f, ok: r.ok, falhas: r.falhas };
    var h = r.ok.length ? '<div class="cl-msg ok">PDF pronto: ' + num(r.ok.length) + (r.ok.length === 1 ? ' cliente, ' : ' clientes, ') + num(r.paginas) + ' páginas. O arquivo foi baixado ("' + esc(r.nome) + '").</div>' : '<div class="cl-msg erro">Nenhum cliente da faixa ficou completo: o PDF não foi gerado.</div>';
    if(r.avisos.length) h += '<div class="cl-msg atencao">' + r.avisos.map(esc).join('<br>') + '</div>';
    if(r.falhas.length) h += '<div class="tit" style="margin-top:8px">Ficaram FORA do PDF (' + num(r.falhas.length) + ')</div><div class="cl-lista-rola"><table class="cl-tab"><thead><tr><th>Nº</th><th>Cliente</th><th>Motivo</th></tr></thead><tbody>'
      + r.falhas.map(function(x){ return '<tr><td>' + num(x.num) + '</td><td><a href="ficha_cliente_padrao_metalico_FINAL.html?pessoa_id=' + encodeURIComponent(x.pessoa_id) + '">' + esc(x.nome) + '</a></td><td>' + esc(x.motivo) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    if(r.ok.length) h += '<div class="cl-botoes" style="margin-top:10px"><button class="btn" type="button" id="clBaixarDe">Baixar de novo</button><button class="btn" type="button" id="clEtqFaixa">Etiquetas desta faixa</button><button class="btn btn-ouro" type="button" id="clConfFaixa">Confirmar impressas</button></div>';
    res.innerHTML = h;
    if(r.ok.length){
      $('clBaixarDe').addEventListener('click', function(){ baixar(r.bytes, r.nome); });
      $('clEtqFaixa').addEventListener('click', function(){ etiquetas(r.ok); });
      $('clConfFaixa').addEventListener('click', function(){ fecharJ('clImprimir'); abrirConfirmar(lote, f, r.falhas.map(function(x){ return x.id; })); });
    }
  }
  function baixar(bytes, nome){
    var url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' })), a = document.createElement('a');
    a.href = url; a.download = nome; a.setAttribute('data-saga-mesma-aba', ''); document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(url); }, 60000);
  }

  /* texto do modelo (HTML do editor) em parágrafos simples, com os {campos} trocados */
  function paragrafosDoModelo(corpo, d){
    var div = document.createElement('div'); div.innerHTML = String(corpo || '');
    var pars = [];
    function texto(no){ return (no.textContent || '').replace(/\s+/g, ' ').trim(); }
    var blocos = div.querySelectorAll('p,li,h1,h2,h3,h4,div:not(:has(p,li,div))');
    if(!blocos.length) String(div.textContent || corpo || '').split(/\n\s*\n|\n/).forEach(function(t){ t = t.trim(); if(t) pars.push({ t: t }); });
    else blocos.forEach(function(b){ var t = texto(b); var neg = /^h\d$/i.test(b.tagName) || (b.querySelector('b,strong') && texto(b.querySelector('b,strong')) === t);
      pars.push({ t: (b.tagName === 'LI' ? '• ' : '') + t, b: neg, vazio: !t }); });
    return pars.filter(function(p, i){ return p.t || (i && pars[i - 1].t); }).map(function(p){
      p.t = p.t.replace(/\{(\w+)\}/g, function(x, k){ return d[k] != null && d[k] !== '' ? String(d[k]) : (window.MARCADORES.some(function(m){ return m[0] === k; }) ? '' : x); });
      return p;
    });
  }
  function quebrar(t, f, fs, w){
    var pal = String(t).split(/\s+/), linhas = [], atual = '';
    pal.forEach(function(p){ var tenta = atual ? atual + ' ' + p : p; if(f.widthOfTextAtSize(tenta, fs) <= w || !atual) atual = tenta; else { linhas.push(atual); atual = p; } });
    if(atual) linhas.push(atual); return linhas.length ? linhas : [''];
  }
  /* a fonte embutida não tem todo caractere: troca o que faltar por algo parecido */
  function limpo(t, f){ var s = String(t || '').replace(/[\u2010-\u2015]/g, '-').replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\u00A0/g, ' ');
    try{ f.encodeText(s); return s; }catch(e){ return s.split('').map(function(c){ try{ f.encodeText(c); return c; }catch(e2){ return '?'; } }).join(''); } }

  async function libs(){ if(!window.PDFLib) await carregarScript('vendor/pdf-lib-1.17.1/pdf-lib.min.js'); if(!window.fontkit) await carregarScript('vendor/pdf-lib-fontkit-1.1.1/fontkit.umd.min.js'); return window.PDFLib; }
  function carregarScript(src){ return new Promise(function(ok, falha){ var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function(){ falha(new Error('não carregou ' + src + '. Atualize a página (F5)')); }; document.head.appendChild(s); }); }
  async function bytesUrl(u){ var r = await fetch(u); if(!r.ok) throw new Error('não consegui carregar ' + u + ' (erro ' + r.status + ')'); return new Uint8Array(await r.arrayBuffer()); }
  async function baixarStorage(bucket, caminho){ var r = await _sb.storage.from(bucket).download(caminho); if(r.error) throw new Error(erro(r.error)); return new Uint8Array(await r.data.arrayBuffer()); }

  async function gerarPdfLote(o){
    var P = await libs(), doc = await P.PDFDocument.create(); doc.registerFontkit(window.fontkit);
    doc.setTitle('Cartas · ' + o.lote.nome); doc.setCreator('SAGA ADV'); doc.setProducer('SAGA ADV (pdf-lib)');
    var F = { r: await doc.embedFont(await bytesUrl('vendor/fontes/EBGaramond-Regular.ttf'), { subset: true }), b: await doc.embedFont(await bytesUrl('vendor/fontes/EBGaramond-Bold.ttf'), { subset: true }) };
    var avisos = [], fundo = null, cfg = {}, pgW = 595.28, pgH = 841.89, x0 = 62, topo = 70, base = pgH - 64, larg = pgW - 124;
    if(o.timbrado){
      try{
        cfg = o.timbrado.config || {}; var mg = (cfg.fundo || {}).pgMar || { top: 1701, right: 1843, bottom: 2268, left: 1843 };
        var caminho = (o.impressao && o.timbrado.fundo_pdf_impressao) || o.timbrado.fundo_pdf;
        fundo = await P.PDFDocument.load(await SagaTimbrado.arquivo(_sb, caminho));
        var t0 = fundo.getPage(0).getSize(); pgW = t0.width; pgH = t0.height;
        x0 = Number(mg.left) / 20; topo = Number(mg.top) / 20 + Number(cfg.ajuste_topo || 0); base = pgH - Number(mg.bottom) / 20; larg = pgW - (Number(mg.left) + Number(mg.right)) / 20;
      }catch(e){ avisos.push('Não foi possível usar o papel timbrado (' + erro(e) + '): as cartas saíram em folha branca.'); fundo = null; }
    }
    var info = null;
    if(o.info){ try{ info = await P.PDFDocument.load(await baixarStorage('cartas-informativos', o.info.caminho), { ignoreEncryption: true }); }
      catch(e){ throw new Error('não foi possível abrir o informativo da tese (' + erro(e) + ')'); } }
    if(!C.modelos.length) await window.carregarModelos();
    var ok = [], falhas = [], total = o.itens.length;
    for(var i = 0; i < total; i++){
      var it = o.itens[i], l = comoLinha(it, o.lote), d = dados(l), antes = doc.getPageCount();
      progresso(i, total, 'nº ' + it.num + ' (' + (i + 1) + ' de ' + total + ')');
      try{
        if(it.status === 'cancelada') throw new Error('está "Fora da lista"');
        if(!d.rua || !d.cidade || !d.cep) throw new Error('endereço incompleto');
        var m = window.modeloDe(o.lote.tese_id); if(!m) throw new Error('falta o modelo de carta (crie em "Modelos de carta")');
        if(!(it.espelhos || []).length) throw new Error('sem espelho do tribunal na pasta do cliente');
        await desenharCarta(doc, P, F, { fundo: fundo, cfg: cfg, pgW: pgW, pgH: pgH, x0: x0, topo: topo, base: base, larg: larg }, d, paragrafosDoModelo(m.corpo, d), it.num, o.lote);
        if(info){ var ci = await doc.copyPages(info, info.getPageIndices()); ci.forEach(function(p){ doc.addPage(p); }); }
        var esp = 0, errEsp = '';
        for(var k = 0; k < it.espelhos.length && !esp; k++){
          try{ var ed = await P.PDFDocument.load(await baixarStorage('documentos-clientes', it.espelhos[k].caminho), { ignoreEncryption: true });
            var ce = await doc.copyPages(ed, ed.getPageIndices()); ce.forEach(function(p){ doc.addPage(p); }); esp++; }
          catch(e){ errEsp = (it.espelhos[k].nome || 'espelho') + ': ' + erro(e); }
        }
        if(!esp) throw new Error('não foi possível abrir o espelho (' + errEsp + ')');
        if(o.frenteVerso && (doc.getPageCount() - antes) % 2) doc.addPage([pgW, pgH]);
        ok.push(l);
      }catch(e){
        while(doc.getPageCount() > antes) doc.removePage(doc.getPageCount() - 1);
        falhas.push({ id: it.id, num: it.num, pessoa_id: it.pessoa_id, nome: it.destinatario || it.cliente || '', motivo: (e && e.message) || String(e) });
      }
    }
    progresso(total, total, 'gravando o arquivo…');
    var nome = 'Cartas ' + o.lote.nome.replace(/[\\/:*?"<>|]/g, '-').replace(/\s*·\s*/g, ' - ') + ' - ' + (o.itens[0] ? o.itens[0].num : '') + ' a ' + (o.itens.length ? o.itens[o.itens.length - 1].num : '') + '.pdf';
    var bytes = null;
    if(ok.length){
      /* LGPD (bloco 678): registra a impressão (só a quantidade e a faixa); se o banco recusar, o arquivo não sai */
      if(window.registrarImpressao && !(await window.registrarImpressao('cartas do lote', ok.length, o.lote.nome + ' · nº ' + (o.itens[0] ? o.itens[0].num : '') + ' a ' + (o.itens.length ? o.itens[o.itens.length - 1].num : '')))) return { ok: [], falhas: falhas, avisos: avisos.concat(['O banco não registrou a impressão: o PDF não foi gerado.']), bytes: null, nome: nome, paginas: 0 };
      bytes = await doc.save(); baixar(bytes, nome);
    }
    return { ok: ok, falhas: falhas, avisos: avisos, bytes: bytes, nome: nome, paginas: ok.length ? doc.getPageCount() : 0 };
  }
  async function desenharCarta(doc, P, F, g, d, pars, n, lote){
    var cor = P.rgb(0.07, 0.11, 0.18), fs = 11.5, ent = fs * 1.42, paginas = [];
    async function nova(){ var pg; if(g.fundo){ var idx = paginas.length === 0 ? 0 : Math.min(1, g.fundo.getPageCount() - 1); pg = doc.addPage((await doc.copyPages(g.fundo, [idx]))[0]); } else pg = doc.addPage([g.pgW, g.pgH]); paginas.push(pg); return pg; }
    var pg = await nova(), y = g.topo;
    function linha(t, f, tam, x){ pg.drawText(limpo(t, f), { x: x == null ? g.x0 : x, y: g.pgH - y - tam, size: tam, font: f, color: cor }); }
    /* número no lote, discreto, no alto à direita (para conferir a ordem com a etiqueta) */
    var ref = 'nº ' + n + ' · ' + lote.nome, wr = F.r.widthOfTextAtSize(limpo(ref, F.r), 8);
    pg.drawText(limpo(ref, F.r), { x: g.x0 + g.larg - wr, y: g.pgH - y - 8, size: 8, font: F.r, color: P.rgb(0.4, 0.45, 0.52) });
    y += 18;
    /* destinatário */
    var dest = [[d.nome, F.b], [d.rua, F.r], [d.complemento, F.r], [d.bairro, F.r], [[d.cidade, d.uf].filter(Boolean).join(' / '), F.r], [d.cep ? 'CEP ' + d.cep : '', F.r]];
    dest.forEach(function(x){ if(x[0]){ linha(x[0], x[1], 10.5); y += 10.5 * 1.3; } });
    y += 18;
    for(var i = 0; i < pars.length; i++){
      var p = pars[i]; if(!p.t){ y += ent * 0.5; continue; }
      var f = p.b ? F.b : F.r, ls = quebrar(limpo(p.t, f), f, fs, g.larg);
      for(var j = 0; j < ls.length; j++){
        if(y + ent > g.base){ pg = await nova(); y = g.topo; }
        var ultima = j === ls.length - 1, pal = ls[j].split(' ');
        if(ultima || pal.length < 2 || p.b) linha(ls[j], f, fs);
        else { /* justificado */
          var wPal = pal.reduce(function(s, w){ return s + f.widthOfTextAtSize(w, fs); }, 0), gap = (g.larg - wPal) / (pal.length - 1), x = g.x0;
          pal.forEach(function(w){ pg.drawText(w, { x: x, y: g.pgH - y - fs, size: fs, font: f, color: cor }); x += f.widthOfTextAtSize(w, fs) + gap; });
        }
        y += ent;
      }
      y += fs * 0.55;
    }
    var pn = g.fundo && (g.cfg.fundo || {}).pagina_numero;
    if(pn && paginas.length > 1) paginas.forEach(function(x, k){ var t = pn.formato === 'N' ? String(k + 1) : (k + 1) + ' / ' + paginas.length, w = F.r.widthOfTextAtSize(t, 9); x.drawText(t, { x: pn.x_direita - w, y: g.pgH - pn.base_caixa + 2, size: 9, font: F.r, color: P.rgb(0, 0, 0) }); });
  }

  /* ---------- 3. ETIQUETAS (mesma ordem do lote) ---------- */
  async function abrirFaixa(lote){
    janela('clImprimir', 'Etiquetas · ' + lote.nome, 'As etiquetas saem na mesma ordem do lote, com o número de cada uma, para bater com as cartas.', campoFaixa(lote) + '<div id="clImpRes"></div>',
      '<button class="btn" type="button" data-cl-fechar>Fechar</button><span style="flex:1"></span><button class="btn btn-ouro" type="button" id="clIrEtq">Escolher o papel e imprimir</button>');
    ligarFaixa();
    $('clIrEtq').addEventListener('click', async function(){
      var f; try{ f = lerFaixa(lote); }catch(e){ $('clImpRes').innerHTML = '<div class="cl-msg atencao">' + esc(e.message) + '</div>'; return; }
      try{ var itens = (await itensDa(lote, f)).filter(function(it){ return it.status !== 'cancelada'; }); if(!itens.length) throw new Error('nenhuma carta nessa faixa');
        fecharJ('clImprimir'); etiquetas(itens.map(function(it){ return comoLinha(it, lote); })); }
      catch(e){ $('clImpRes').innerHTML = '<div class="cl-msg erro">Não foi possível ler a faixa: ' + esc(erro(e)) + '</div>'; }
    });
  }
  function etiquetas(linhas){
    C.etqLista = linhas.map(function(l){ return l; });
    C.etqDados = function(l){ return dados(l); };
    var me = $('moEtq'); if(me && me.parentNode === document.body && document.body.lastElementChild !== me) document.body.appendChild(me); /* fica por cima da janela do lote */
    window.abrirEtiquetas();
    var cps = $('etqCampos'); if(cps && !cps.querySelector('input[value="num_lote"]:checked')){ var i = cps.querySelector('input[value="num_lote"]'); if(i){ i.checked = true; window.previaEtq(); } }
  }

  /* ---------- 4. CONFIRMAR ---------- */
  async function abrirConfirmar(lote, faixa, fora){
    var corpo = campoFaixa(lote)
      + '<div><div class="tit">Nova situação</div><div class="cl-escolhas"><label><input type="radio" name="clSt" value="impressa" checked> Impressa · pronta para envio</label><label><input type="radio" name="clSt" value="enviada"> Enviada pelos Correios</label><label><input type="radio" name="clSt" value="a_enviar"> Voltar para "A enviar"</label></div></div>'
      + '<div class="cl-botoes"><button class="btn" type="button" id="clCarregarFx">Mostrar a faixa</button></div><div id="clConfLista"></div>';
    janela('clConfirmar', 'Confirmar · ' + lote.nome, 'Marque o que ficou pronto. Desmarque as cartas que deram problema na impressão: elas continuam como estão.', corpo,
      '<button class="btn" type="button" data-cl-fechar>Cancelar</button><span style="flex:1"></span><button class="btn btn-ouro" type="button" id="clGravarConf" disabled>Confirmar</button>');
    ligarFaixa();
    if(faixa){ $('clDe').value = faixa.de; $('clAteN').value = faixa.ate; }
    var itens = [], tiraFora = {};
    (fora || []).forEach(function(id){ tiraFora[id] = 1; });
    async function mostrar(){
      var f; try{ f = lerFaixa(lote); }catch(e){ $('clConfLista').innerHTML = '<div class="cl-msg atencao">' + esc(e.message) + '</div>'; return; }
      $('clConfLista').innerHTML = '<div class="cl-msg">Carregando…</div>';
      try{ itens = await itensDa(lote, f); }catch(e){ $('clConfLista').innerHTML = '<div class="cl-msg erro">Não foi possível ler a faixa: ' + esc(erro(e)) + '</div>'; return; }
      $('clConfLista').innerHTML = '<div class="cl-lista-rola"><table class="cl-tab"><thead><tr><th><input type="checkbox" id="clTodos" checked aria-label="Marcar todas"></th><th>Nº</th><th>Destinatário</th><th>Situação</th></tr></thead><tbody>'
        + itens.map(function(it){ return '<tr><td><input type="checkbox" data-cl-it="' + esc(it.id) + '"' + (tiraFora[it.id] ? '' : ' checked') + '></td><td>' + num(it.num) + '</td><td>' + esc(it.destinatario || it.cliente) + (tiraFora[it.id] ? ' <small style="color:var(--warning,#d97706)">ficou fora do PDF</small>' : '') + '</td><td>' + esc(window.NOME_ST[it.status] || it.status) + '</td></tr>'; }).join('')
        + '</tbody></table></div>';
      $('clTodos').addEventListener('change', function(){ var on = this.checked; $('clConfLista').querySelectorAll('[data-cl-it]').forEach(function(c){ c.checked = on; }); contar(); });
      $('clConfLista').addEventListener('change', contar); contar();
    }
    function contar(){ var n = $('clConfLista').querySelectorAll('[data-cl-it]:checked').length, b = $('clGravarConf'); b.disabled = !n; b.textContent = n ? 'Confirmar ' + num(n) : 'Confirmar'; }
    $('clCarregarFx').addEventListener('click', mostrar);
    $('clGravarConf').addEventListener('click', async function(){
      var f = lerFaixa(lote), st = (document.querySelector('input[name="clSt"]:checked') || {}).value || 'impressa';
      var desm = Array.prototype.filter.call($('clConfLista').querySelectorAll('[data-cl-it]'), function(c){ return !c.checked; }).map(function(c){ return c.dataset.clIt; });
      this.disabled = true;
      try{ var r = await rpc('cartas_lote_marcar', { p_lote: lote.id, p_de: f.de, p_ate: f.ate, p_status: st, p_fora: desm.length ? desm : null });
        fecharJ('clConfirmar'); aviso(num(r && r.mudou) + ' cartas agora em "' + esc(window.NOME_ST[st]) + '".' + ((r && r.mudou) < itens.length - desm.length ? ' As outras já estavam em outra situação.' : ''), 'success');
        await carregarPainel(); window.carregar(true); }
      catch(e){ this.disabled = false; $('clConfLista').insertAdjacentHTML('afterbegin', '<div class="cl-msg erro">Não foi possível confirmar: ' + esc(erro(e)) + '</div>'); }
    });
    mostrar();
  }

  /* ---------- informativos (só o administrador) ---------- */
  async function abrirInformativos(){
    if(!C.teses || !C.teses.length){ var t = await _sb.from('teses').select('id,nome,ativo').eq('ativo', true).order('nome'); C.teses = t.data || []; }
    var linhas = [{ id: null, nome: 'Padrão (tese sem informativo próprio)' }].concat(C.teses);
    function desenhar(){
      $('clInfoLista').innerHTML = '<table class="cl-tab"><thead><tr><th>Tese</th><th>Informativo</th><th></th></tr></thead><tbody>' + linhas.map(function(t){
        var i = L.informativos.find(function(x){ return (x.tese_id || null) === t.id; });
        return '<tr data-tese="' + esc(t.id || '') + '"><td>' + esc(t.nome) + '</td><td>' + (i ? esc(i.nome_arquivo) + (i.paginas ? ' · ' + num(i.paginas) + ' pág.' : '') : '<small style="color:var(--muted)">' + (t.id ? 'usa o padrão' : 'nenhum') + '</small>') + '</td><td style="white-space:nowrap">'
          + '<button class="btn" type="button" data-inf="pôr">' + (i ? 'Trocar' : 'Pôr PDF') + '</button>' + (i ? '<button class="btn" type="button" data-inf="ver">Ver</button><button class="btn btn-perigo" type="button" data-inf="tirar">Tirar</button>' : '') + '</td></tr>';
      }).join('') + '</tbody></table>';
    }
    janela('clInfo', 'Informativos das teses', 'O informativo (PDF) entra logo depois da carta de cada cliente. Uma tese sem informativo próprio usa o padrão. Até 20 MB.', '<div id="clInfoMsg"></div><div id="clInfoLista"></div><input type="file" id="clInfoArq" accept="application/pdf" hidden>');
    desenhar();
    var alvo = null;
    $('clInfoLista').addEventListener('click', async function(e){
      var b = e.target.closest('[data-inf]'); if(!b) return; var tid = b.closest('[data-tese]').dataset.tese || null;
      var i = L.informativos.find(function(x){ return (x.tese_id || null) === tid; });
      if(b.dataset.inf === 'pôr'){ alvo = tid; $('clInfoArq').click(); }
      else if(b.dataset.inf === 'ver'){ try{ var by = await baixarStorage('cartas-informativos', i.caminho); var u = URL.createObjectURL(new Blob([by], { type: 'application/pdf' })); window.open(u, '_blank'); setTimeout(function(){ URL.revokeObjectURL(u); }, 60000); }catch(err){ msg('erro', 'Não foi possível abrir: ' + erro(err)); } }
      else if(b.dataset.inf === 'tirar'){ if(!(await sagaConfirmar('Tirar o informativo', 'As próximas cartas desta tese saem sem ele (ou com o padrão). O arquivo fica guardado.', 'Tirar', true))) return;
        try{ await rpc('cartas_informativo_tirar', { p_tese: tid }); L.informativos = L.informativos.filter(function(x){ return x !== i; }); desenhar(); msg('ok', 'Informativo tirado.'); desenharPainel(); }catch(err){ msg('erro', 'Não foi possível tirar: ' + erro(err)); } }
    });
    $('clInfoArq').addEventListener('change', async function(){
      var arq = this.files[0]; this.value = ''; if(!arq) return;
      if(arq.size > 20 * 1024 * 1024){ msg('erro', 'O PDF passa de 20 MB.'); return; }
      msg('', 'Enviando ' + arq.name + '…');
      try{
        var by = new Uint8Array(await arq.arrayBuffer()), P = await libs(), pags = 0;
        try{ pags = (await P.PDFDocument.load(by, { ignoreEncryption: true })).getPageCount(); }catch(e2){ throw new Error('o arquivo não abre como PDF (' + e2.message + ')'); }
        var nomeSeguro = arq.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w.-]+/g, '_').slice(-80);
        var caminho = (alvo || 'padrao') + '/' + Date.now() + '-' + nomeSeguro;
        var up = await _sb.storage.from('cartas-informativos').upload(caminho, by, { contentType: 'application/pdf', upsert: false });
        if(up.error) throw up.error;
        await rpc('cartas_informativo_salvar', { p_tese: alvo, p_caminho: caminho, p_nome: arq.name, p_tamanho: arq.size, p_paginas: pags });
        var r = await _sb.from('cartas_informativos').select('id,tese_id,caminho,nome_arquivo,paginas,tamanho_bytes').eq('ativo', true); if(!r.error) L.informativos = r.data || [];
        desenhar(); desenharPainel(); msg('ok', 'Informativo guardado (' + num(pags) + ' páginas).');
      }catch(e){ msg('erro', 'Não foi possível guardar o informativo: ' + erro(e)); }
    });
    function msg(t, txt){ $('clInfoMsg').innerHTML = '<div class="cl-msg ' + t + '">' + esc(txt) + '</div>'; }
  }

  /* ---------- voltar sem perder ---------- */
  function registrarVolta(){
    if(!window.SagaVolta || !SagaVolta.registrar) return;
    SagaVolta.registrar('cartas', {
      ler: function(){ return { vista: L.vista, status: C.status, tese: C.tese, busca: C.busca, lote: C.lote || '' }; },
      aplicar: function(s){ if(!s) return; C.status = s.status || 'a_enviar'; C.tese = s.tese || ''; C.busca = s.busca || ''; C.lote = s.lote || ''; $('busca').value = C.busca; if(s.vista) trocarVista(s.vista, false); },
      rolagem: ['.tabela-scroll']
    });
  }

  window.SagaCartasLotes = { iniciar: function(){ estilo(); montarVista(); registrarVolta(); }, atualizar: carregarPainel };
})();
