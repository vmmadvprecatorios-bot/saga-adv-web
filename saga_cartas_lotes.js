/* =====================================================================
   SAGA · Cartas por LOTE (23/12/2026, Dr. Victor pelo Diário 8: "finalizar
   a metodologia das cartas"; bloco 658). Carregado pelo cartas.html.
   A FILA (24/12/2026, bloco 659): a colaboradora manda o endereço pela ficha
   (Localização > Enviar carta), um por vez por cliente e tese; aqui alguém
   clica em "Imprimir 50" e o SAGA separa as 50 mais antigas prontas num lote,
   monta UM PDF (carta, informativo se houver, espelho do tribunal) no papel
   da ANCREF (padrão), do Sarmento ou da Victor Morais, com o número de
   atendimento em rodízio e os contatos oficiais no fim, e marca "Em produção".
   Quem falha volta para a fila com o motivo. Depois: Pronta > Enviada > retorno.
   Montar lote continua: separa em massa os clientes de uma tese.
   Tudo no navegador (pdf-lib em vendor/); nada sai do SAGA.
   ===================================================================== */
(function(){
  'use strict';
  var L = { lotes: [], vista: 'lotes', painel: null, etapas: [], informativos: [], timbrados: null, erroPainel: '' };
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
      + '.cl-fila{display:flex;flex-direction:column;gap:8px}.cl-fila .n{font-size:30px;line-height:1;color:var(--text);font-weight:600}.cl-elo{border:0;background:none;padding:2px 0;font:inherit;font-size:12.5px;color:var(--muted);cursor:pointer;text-align:left}.cl-elo b{color:var(--text);font-weight:600}.cl-elo:hover{color:var(--gold)}.cl-sec{margin:20px 0 10px;font-size:15px;color:var(--text)}.cl-ct{display:grid;grid-template-columns:120px minmax(0,1fr) minmax(0,1fr) auto;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--border)}.cl-ct small{color:var(--muted)}.cl-ct input{width:100%;min-width:0}'
      + '.cl-ck{display:flex;gap:8px;align-items:flex-start;font-size:13px}.cl-escolhas{display:flex;gap:10px;flex-wrap:wrap}.cl-escolhas label{display:flex;gap:6px;align-items:center;font-size:13px}'
      + '.cl-lista-rola{max-height:min(46vh,420px);overflow:auto;overscroll-behavior:contain;border:1px solid var(--border);border-radius:10px}'
      + '@media(max-width:700px){.cl-ct{grid-template-columns:1fr 1fr}.cl-num{grid-template-columns:repeat(2,minmax(0,1fr))}.cl-grade{grid-template-columns:1fr}}';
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
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') ['clMontar', 'clImprimir', 'clConfirmar', 'clInfo', 'clNumeros'].forEach(fecharJ); });

  /* ---------- vista: Lotes por tese | Todas as cartas ---------- */
  function montarVista(){
    var barra = document.querySelector('.barra'); if(!barra || $('clVista')) return;
    var v = document.createElement('div'); v.className = 'cl-vista pills'; v.id = 'clVista'; v.setAttribute('role', 'group'); v.setAttribute('aria-label', 'Como ver');
    v.innerHTML = '<button class="pill" type="button" data-cl-vista="lotes">Fila e lotes</button><button class="pill" type="button" data-cl-vista="todas">Todas as cartas</button>';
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
    if(lotes) carregarPainel(); else window.carregar(animar);
  }

  /* ---------- painel dos lotes ---------- */
  var CORES = { a_enviar: '#d97706', em_producao: '#0891b2', impressa: '#2563eb', enviada: '#16a34a', devolvida: '#e5484d', respondida: '#7c3aed', cancelada: '#8a94a8' };
  async function carregarPainel(){
    var p = $('clPainel'); if(!p) return;
    if(!L.lotes.length && !L.painel) p.innerHTML = '<div class="vazio">Carregando as cartas…</div>';
    try{ L.painel = (await rpc('cartas_fila_painel')) || {}; L.erroFila = ''; C.identidades = L.painel.identidades || []; C.contatos = L.painel.contatos || []; }catch(e){ L.erroFila = erro(e); }
    try{ L.lotes = (await rpc('cartas_lotes_painel')) || []; L.erroPainel = ''; }
    catch(e){ L.erroPainel = erro(e); }
    try{ var r = await _sb.from('cartas_informativos').select('id,tese_id,caminho,nome_arquivo,paginas,tamanho_bytes').eq('ativo', true); if(!r.error) L.informativos = r.data || []; }catch(e){}
    C.lotesNome = {}; L.lotes.forEach(function(l){ C.lotesNome[l.id] = l.nome; });
    var sl = $('clSelLote'); if(sl){ var at = C.lote || ''; sl.innerHTML = '<option value="">Todos os lotes</option>' + L.lotes.map(function(l){ return '<option value="' + esc(l.id) + '">' + esc(l.nome) + '</option>'; }).join(''); sl.value = at; }
    desenharPainel();
  }
  function infoDa(teseId){ return L.informativos.find(function(i){ return i.tese_id === teseId; }) || L.informativos.find(function(i){ return !i.tese_id; }) || null; }
  function desenharPainel(){
    var p = $('clPainel'), pn = L.painel || {}, teses = pn.teses || [];
    var h = '<div class="cl-topo"><p>As cartas pedidas na ficha do cliente (Localização, "Enviar carta") chegam aqui. Clique em Imprimir: o SAGA separa as mais antigas prontas, monta um PDF só com a carta e o espelho de cada cliente e marca o que saiu.</p>'
      + (C.admin ? '<button class="btn" type="button" data-cl="numeros">Números e contatos</button><button class="btn" type="button" data-cl="informativos">Informativos das teses</button>' : '') + '</div>';
    if(L.erroFila) h += '<div class="cl-msg erro">Não foi possível ler a fila das cartas: ' + esc(L.erroFila) + '. Tente de novo pelo botão Atualizar da barra de cima.</div>';
    else if(!teses.length) h += '<div class="vazio"><b>Nenhuma carta na fila.</b>Na ficha do cliente, em Localização, clique em "Enviar carta" no endereço.</div>';
    else h += '<div class="cl-grade">' + teses.map(cartaoFila).join('') + '</div>';
    h += '<h2 class="cl-sec">Lotes impressos e montados</h2><div class="cl-topo"><p>Cada impressão da fila vira um lote numerado. Também dá para montar um lote direto com os clientes de uma tese, sem passar pela ficha.</p><button class="btn" type="button" data-cl="montar">+ Montar lote</button></div>';
    if(L.erroPainel) h += '<div class="cl-msg erro">Não foi possível ler os lotes de cartas: ' + esc(L.erroPainel) + '. Tente de novo pelo botão Atualizar da barra de cima.</div>';
    else if(!L.lotes.length) h += '<div class="vazio"><b>Nenhum lote ainda.</b>Ele aparece aqui na primeira impressão.</div>';
    else { if(!L.pag && window.SagaPaginacao) L.pag = SagaPaginacao.criar({ tela: 'cartas-lotes', rotulo: 'lotes', padrao: 10, aoMudar: desenharPainel });
      h += '<div class="cl-grade">' + (L.pag ? L.pag.fatia(L.lotes) : L.lotes).map(cartaoLote).join('') + '</div><div id="clLotesPag"></div>'; }
    p.innerHTML = h; if(L.pag && $('clLotesPag')) L.pag.render($('clLotesPag'));
  }
  var ESPERA = { sem_espelho: 'falta o espelho do tribunal', endereco: 'endereço incompleto', problema: 'falharam na impressão', nao_enviar: 'pediram "Não enviar mais"', ja_respondeu: 'já responderam', sem_tese: 'sem a tese no processo' };
  function elo(tipo, status, n, txt, cor){ return n ? '<button class="cl-elo" type="button" data-cl="lista" data-tipo="' + tipo + '" data-st="' + status + '"' + (cor ? ' style="color:' + cor + '"' : '') + '><b>' + num(n) + '</b> ' + esc(txt) + '</button>' : ''; }
  function cartaoFila(t){
    var e = t.espera || {};
    return '<article class="cl-lote cl-fila" data-tese-fila="' + esc(t.tese_id || '') + '"><h3>' + esc(t.tese) + '</h3><div><span class="n">' + num(t.prontas) + '</span> <small>' + (t.prontas === 1 ? 'pronta para imprimir' : 'prontas para imprimir') + '</small></div>'
      + '<div style="display:flex;flex-direction:column">' + Object.keys(ESPERA).map(function(k){ return elo(k, 'a_enviar', e[k], (e[k] === 1 ? 'espera: ' : 'esperam: ') + ESPERA[k]); }).join('')
      + elo('', 'em_producao', t.em_producao, 'em produção') + elo('', 'impressa', t.impressa, t.impressa === 1 ? 'pronta para os Correios' : 'prontas para os Correios')
      + elo('sem_resposta', 'todas', t.sem_resposta, 'para tentar o próximo endereço', 'var(--warning,#d97706)') + elo('a_conferir', 'todas', t.a_conferir, 'antigas a conferir', 'var(--warning,#d97706)') + '</div>'
      + '<div class="cl-botoes">' + (t.prontas ? '<button class="btn btn-ouro" type="button" data-cl="imprimir-fila">Imprimir ' + num(Math.min(50, t.prontas)) + '</button>' : '') + (t.impressa ? '<button class="btn" type="button" data-cl="correios">Deixei nos Correios</button>' : '') + '</div></article>';
  }
  function verLista(tese, tipo, status){ C.tese = tese || ''; C.tipo = tipo || ''; C.status = status || 'todas'; C.lote = ''; C.busca = ''; $('busca').value = ''; $('clSelLote').value = ''; C.sel = {}; if(C.pag) C.pag.inicio(); trocarVista('todas', true); }
  async function deixeiNosCorreios(t){
    if(!(await sagaConfirmar('Deixei nos Correios', 'As ' + num(t.impressa) + ' cartas prontas de ' + t.tese + ' passam para "Enviada", com a data de hoje.', 'Marcar como enviadas'))) return;
    try{ var r = await rpc('cartas_levar_correios', { p_tese: t.tese_id }); aviso(num(r && r.mudou) + ' cartas agora em "Enviada".', 'success'); await carregarPainel(); }catch(e){ aviso('Não foi possível marcar: ' + esc(erro(e)), 'error'); }
  }
  function cartaoLote(l){
    var ps = l.por_status || {}, tot = l.total || 0;
    var barra = Object.keys(CORES).map(function(k){ var n = ps[k] || 0; return n ? '<i style="width:' + (100 * n / Math.max(1, tot)) + '%;background:' + CORES[k] + '" title="' + esc(window.NOME_ST[k] + ': ' + n) + '"></i>' : ''; }).join('');
    var leg = Object.keys(CORES).map(function(k){ return ps[k] ? '<span style="--c:' + CORES[k] + '">' + esc(window.NOME_ST[k]) + ' <b>' + num(ps[k]) + '</b></span>' : ''; }).join('');
    return '<article class="cl-lote" data-lote="' + esc(l.id) + '"><div><h3>' + esc(l.nome) + '</h3><small>' + num(tot) + ' cartas · criado em ' + esc(new Date(l.criado_em).toLocaleDateString('pt-BR')) + (l.criado_por ? ' por ' + esc(l.criado_por) : '') + '</small></div>'
      + '<div class="cl-barra">' + barra + '</div><div class="cl-leg">' + leg + '</div>'
      + (l.proximo ? '<small>Próxima a imprimir: nº ' + num(l.proximo) + '</small>' : '<small>Tudo deste lote já foi impresso.</small>')
      + (l.observacao ? '<small>' + esc(l.observacao) + '</small>' : '')
      + '<div class="cl-botoes"><button class="btn btn-ouro" type="button" data-cl="imprimir">Imprimir</button><button class="btn" type="button" data-cl="etiquetas">Etiquetas</button><button class="btn" type="button" data-cl="confirmar">Confirmar</button><button class="btn" type="button" data-cl="ver">Ver na lista</button>'
      + (C.admin ? '<button class="btn btn-perigo" type="button" data-cl="tirar">Tirar</button>' : '') + '</div></article>';
  }
  function loteDe(el){ var c = el.closest('[data-lote]'); return c ? L.lotes.find(function(l){ return l.id === c.dataset.lote; }) : null; }
  function cliquePainel(e){
    var b = e.target.closest('[data-cl]'); if(!b) return;
    var a = b.dataset.cl, lote = loteDe(b);
    var cf = b.closest('[data-tese-fila]'), tf = cf ? ((L.painel || {}).teses || []).find(function(x){ return (x.tese_id || '') === cf.dataset.teseFila; }) : null;
    if(a === 'montar') abrirMontar();
    else if(a === 'numeros') abrirNumeros();
    else if(a === 'imprimir-fila') abrirImprimir(null, tf);
    else if(a === 'correios') deixeiNosCorreios(tf);
    else if(a === 'lista') verLista(tf.tese_id, b.dataset.tipo, b.dataset.st);
    else if(a === 'informativos') abrirInformativos();
    else if(a === 'imprimir') abrirImprimir(lote);
    else if(a === 'etiquetas') abrirFaixa(lote, 'etiquetas');
    else if(a === 'confirmar') abrirConfirmar(lote);
    else if(a === 'ver'){ verLista('', '', 'todas'); C.lote = lote.id; $('clSelLote').value = lote.id; window.desenhar(true); }
    else if(a === 'tirar') tirarLote(lote);
  }
  async function tirarLote(lote){
    var ok = await sagaConfirmar('Tirar o lote da lista', 'O lote "' + lote.nome + '" sai da lista e as cartas ainda pendentes ficam em "Fora da lista". As já impressas ou enviadas continuam como estão. Nada é apagado.', 'Tirar o lote', true);
    if(!ok) return;
    try{ await rpc('cartas_lote_tirar', { p_lote: lote.id, p_motivo: 'Tirado da lista na tela Cartas' }); aviso('Lote tirado da lista.', 'success'); await carregarPainel(); }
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
      try{ var r = await rpc('cartas_lote_criar', a); fecharJ('clMontar'); aviso('Lote criado: ' + esc((r && r.nome) || '') + ' com ' + num(r && r.total) + ' cartas.', 'success'); await carregarPainel(); }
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
      pessoa_id: it.pessoa_id, processo_id: it.processo_id, _identidade: it.identidade_id, _atendimento: it.atendimento, lote_id: lote.id, num_lote: it.num,
      pessoa: { id: it.pessoa_id, nome_completo: it.cliente, cpf: '' }, processo: { id: it.processo_id, numero_processo_cnj: it.processo, valor_precatorio_origem: it.valor, campos: it.campos || {}, tese_id: lote.tese_id, tese: { id: lote.tese_id, nome: it.tese || lote.tese } },
      _cpf: it.cpf, _espelhos: it.espelhos || [], _codigo: it.codigo };
  }
  function dados(l){ var d = window.dadosDe(l); if(l._cpf) d.cpf = l._cpf; return d; }
  /* contatos que saem na carta: o número do atendimento (rodízio) e os oficiais de quem assina */
  function fone(v){ var x = String(v || '').replace(/\D/g, ''); return x.length === 11 ? '(' + x.slice(0, 2) + ') ' + x[2] + ' ' + x.slice(3, 7) + '-' + x.slice(7) : x.length === 10 ? '(' + x.slice(0, 2) + ') ' + x.slice(2, 6) + '-' + x.slice(6) : String(v || ''); }
  function contatosDa(ident, tipo){ return (C.contatos || []).filter(function(c){ return c.identidade_id === ident && c.tipo === tipo; }); }
  function comContatos(d, ident, at){
    var i = (C.identidades || []).find(function(x){ return x.id === ident; }) || {}, wh = contatosDa(ident, 'whatsapp')[0], em = contatosDa(ident, 'email')[0];
    d.escritorio = i.nome || d.escritorio; d.whatsapp = fone(at ? at.valor : (wh || {}).valor); d.atendente = (at || {}).nome || i.assinatura || ''; d.email = (em || {}).valor || '';
    return d;
  }
  function blocoContatos(ident, at){
    var i = (C.identidades || []).find(function(x){ return x.id === ident; }) || {}, L2 = [];
    function vals(tp, f){ return contatosDa(ident, tp).map(function(c){ return f ? f(c.valor) : c.valor; }).join(' · '); }
    if(at) L2.push(['Seu atendimento: ', at.nome + ' · WhatsApp ' + fone(at.valor)]);
    if(vals('whatsapp', fone)) L2.push(['WhatsApp oficial: ', vals('whatsapp', fone)]);
    if(vals('telefone', fone)) L2.push(['Telefone: ', vals('telefone', fone)]);
    var es = [vals('email'), vals('site')].filter(Boolean).join(' · '); if(es) L2.push(['E-mail e site: ', es]);
    if(vals('endereco')) L2.push(['Endereço: ', vals('endereco')]);
    if(vals('cnpj')) L2.push(['CNPJ: ', vals('cnpj')]);
    return L2.length ? { titulo: 'Contatos oficiais · ' + (i.nome || ''), linhas: L2 } : null;
  }

  /* ---------- 2. IMPRIMIR DE N A M ---------- */
  var PAPEL = { ANCREF: 'ancref', SCS: 'sarmento', VMM: 'vmm' };
  async function papelDa(ident){
    if(!L.timbrados){ if(!window.SagaTimbrado) throw new Error('o arquivo dos timbrados não carregou'); L.timbrados = await SagaTimbrado.listar(_sb); }
    var i = (C.identidades || []).find(function(x){ return x.id === ident; }) || {}, ch = PAPEL[i.chave];
    var t = L.timbrados.find(function(x){ return x.chave === ch && x.fundo_pdf; });
    if(!t) throw new Error('não há papel timbrado de ' + (i.nome || 'quem assina') + ' guardado no SAGA');
    return t;
  }
  /* lote = imprime a faixa de um lote; tf = "Imprimir 50" da fila de uma tese (separa e vira lote) */
  async function abrirImprimir(lote, tf){
    var tese = lote ? lote.tese_id : tf.tese_id, info = infoDa(tese), fIdent = lote && lote.identidade_id;
    var corpo = (lote ? campoFaixa(lote) : '<div class="campo"><label for="clQtd">Quantas cartas</label><input id="clQtd" inputmode="numeric" value="' + Math.min(50, tf.prontas) + '" maxlength="3"></div><small style="color:var(--muted)">Há ' + num(tf.prontas) + ' prontas. Saem primeiro as mais antigas da fila.</small>')
      + '<div class="cl-linha2"><div class="campo"><label for="clIdent">Em nome de quem</label><select id="clIdent">' + (C.identidades || []).map(function(i){ return '<option value="' + esc(i.id) + '"' + (i.id === fIdent ? ' selected' : '') + '>' + esc(i.nome) + '</option>'; }).join('') + '</select></div>'
      + '<div class="campo"><label for="clAtend">Número de atendimento</label><select id="clAtend"></select></div></div><small id="clAtendObs" style="color:var(--muted)"></small>'
      + '<label class="cl-ck"><input type="checkbox" id="clImpVersao"> Economizar tinta: papel timbrado sem as faixas coloridas, quando houver</label>'
      + '<label class="cl-ck"><input type="checkbox" id="clFrente"> Frente e verso: cada cliente começa numa folha nova (põe página em branco quando precisa)</label>'
      + (info ? '<label class="cl-ck"><input type="checkbox" id="clComInfo" checked> Juntar o informativo: ' + esc(info.nome_arquivo) + (info.paginas ? ' (' + num(info.paginas) + ' pág.)' : '') + '</label>' : '')
      + '<div id="clImpRes"></div>';
    janela('clImprimir', 'Imprimir · ' + (lote ? lote.nome : tf.tese), 'Um PDF só: para cada cliente, a carta e o espelho do tribunal. O que sair passa para "Em produção". Quem não tiver tudo fica fora e aparece com o motivo.', corpo,
      '<button class="btn" type="button" data-cl-fechar>Fechar</button><span style="flex:1"></span><button class="btn btn-ouro" type="button" id="clGerar">Montar o PDF</button>');
    if(lote) ligarFaixa(); else $('clQtd').addEventListener('input', function(){ this.value = this.value.replace(/\D/g, ''); });
    function atend(){ var l = contatosDa($('clIdent').value, 'atendimento'), r = ((L.painel || {}).config || {}).rodizio || 50;
      $('clAtend').innerHTML = (l.length ? '<option value="">' + (l.length > 1 ? 'Rodízio entre ' + l.length + ' números' : esc(l[0].nome)) + '</option>' : '<option value="">Só os números oficiais</option>') + (l.length > 1 ? l.map(function(c){ return '<option value="' + esc(c.id) + '">' + esc(c.nome) + ' · ' + esc(fone(c.valor)) + '</option>'; }).join('') : '');
      $('clAtendObs').textContent = l.length > 1 ? 'No rodízio, cada número recebe ' + num(r) + ' cartas seguidas e depois passa para o próximo. Os contatos oficiais saem sempre no fim da carta.' : l.length ? 'Os contatos oficiais saem sempre no fim da carta.' : 'Nenhuma colaboradora cadastrada em "Números e contatos". Os contatos oficiais saem no fim da carta.'; }
    atend(); $('clIdent').addEventListener('change', atend);
    $('clGerar').addEventListener('click', async function(){
      var bt = this, res = $('clImpRes'), f, ident = $('clIdent').value, l = lote, daFila = !lote;
      if(l){ try{ f = lerFaixa(l); }catch(e){ res.innerHTML = '<div class="cl-msg atencao">' + esc(e.message) + '</div>'; return; } }
      bt.disabled = true;
      res.innerHTML = '<div class="cl-msg">Montando o PDF… <span id="clProgTxt"></span><div class="cl-prog" style="margin-top:6px"><i id="clProg"></i></div></div>';
      try{
        var papel = await papelDa(ident); /* antes de separar: sem o papel nada muda na fila */
        if(!l){ var q = parseInt($('clQtd').value, 10) || 0; if(q < 1 || q > 500) throw new Error('escolha de 1 a 500 cartas');
          var n = await rpc('cartas_imprimir_fila', { p_tese: tese, p_quantos: q, p_identidade: ident }); l = { id: n.lote_id, nome: n.nome, tese_id: tese, tese: tf.tese, total: n.total, ultimo: n.total }; f = { de: 1, ate: n.total }; }
        await rpc('cartas_lote_preparar', { p_lote: l.id, p_de: f.de, p_ate: f.ate, p_identidade: ident, p_atendimento: $('clAtend').value || null });
        var itens = await itensDa(l, f);
        var r = await gerarPdfLote({ lote: l, itens: itens, identidade: ident, timbrado: papel, impressao: $('clImpVersao').checked, frenteVerso: $('clFrente').checked, info: info && ($('clComInfo') || {}).checked ? info : null });
        if(r.ok.length){
          try{ await rpc('cartas_lote_marcar', { p_lote: l.id, p_de: f.de, p_ate: f.ate, p_status: 'em_producao', p_fora: r.falhas.length ? r.falhas.map(function(x){ return x.id; }) : null }); }
          catch(e){ r.avisos.push('O PDF saiu, mas não foi possível marcar "Em produção" (' + erro(e) + '). Use Confirmar no cartão do lote.'); }
        }
        if(daFila && r.falhas.length){ try{ await rpc('cartas_lote_devolver', { p_lote: l.id, p_itens: r.falhas.map(function(x){ return { id: x.id, motivo: x.motivo }; }) }); r.voltaram = true; }catch(e){ r.avisos.push('As que falharam continuam no lote: ' + erro(e)); } }
        mostrarResultado(l, f, r); carregarPainel(); if(r.ok.length && daFila) bt.hidden = true;
      }catch(e){ res.innerHTML = '<div class="cl-msg erro">Não foi possível montar o PDF: ' + esc(erro(e)) + (daFila && l ? '. As cartas separadas estão no lote "' + esc(l.nome) + '": tente de novo por ele.' : '') + '</div>'; if(daFila && l){ bt.hidden = true; carregarPainel(); } }
      bt.disabled = false;
    });
  }
  function progresso(feitos, total, txt){ var b = $('clProg'), t = $('clProgTxt'); if(b) b.style.width = (100 * feitos / Math.max(1, total)) + '%'; if(t) t.textContent = txt || (feitos + ' de ' + total); }
  function mostrarResultado(lote, f, r){
    var res = $('clImpRes'); L.ultimo = { lote: lote, faixa: f, ok: r.ok, falhas: r.falhas };
    var h = r.ok.length ? '<div class="cl-msg ok">PDF pronto: ' + num(r.ok.length) + (r.ok.length === 1 ? ' cliente, ' : ' clientes, ') + num(r.paginas) + ' páginas. O arquivo foi baixado ("' + esc(r.nome) + '") e as cartas estão em "Em produção".</div>' : '<div class="cl-msg erro">Nenhum cliente da faixa ficou completo: o PDF não foi gerado.</div>';
    if(r.avisos.length) h += '<div class="cl-msg atencao">' + r.avisos.map(esc).join('<br>') + '</div>';
    if(r.falhas.length) h += '<div class="tit" style="margin-top:8px">Ficaram FORA do PDF (' + num(r.falhas.length) + ')' + (r.voltaram ? ' e voltaram para a fila' : '') + '</div><div class="cl-lista-rola"><table class="cl-tab"><thead><tr><th>Nº</th><th>Cliente</th><th>Motivo</th></tr></thead><tbody>'
      + r.falhas.map(function(x){ return '<tr><td>' + num(x.num) + '</td><td><a href="ficha_cliente_padrao_metalico_FINAL.html?pessoa_id=' + encodeURIComponent(x.pessoa_id) + '">' + esc(x.nome) + '</a></td><td>' + esc(x.motivo) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    if(r.ok.length) h += '<div class="cl-botoes" style="margin-top:10px"><button class="btn" type="button" id="clBaixarDe">Baixar de novo</button><button class="btn" type="button" id="clEtqFaixa">Etiquetas desta faixa</button><button class="btn btn-ouro" type="button" id="clConfFaixa">Já estão fechadas e prontas</button></div>';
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
    var doc = new DOMParser().parseFromString('<body>' + String(corpo || '') + '</body>', 'text/html'), div = doc.body, pars = [];
    function troca(x){ return x.replace(/\{(\w+)\}/g, function(tx, k){ return d[k] != null && d[k] !== '' ? String(d[k]) : (window.MARCADORES.some(function(m){ return m[0] === k; }) ? '' : tx); }); }
    function pedacos(no, neg, out){ no.childNodes.forEach(function(c){ if(c.nodeType === 3) out.push({ t: troca(c.textContent.replace(/\s+/g, ' ')), b: neg }); else if(c.nodeName === 'BR') out.push({ br: true }); else if(c.nodeType === 1) pedacos(c, neg || /^(B|STRONG|H[1-4])$/.test(c.nodeName), out); }); return out; }
    var blocos = Array.prototype.filter.call(div.querySelectorAll('p,li,h1,h2,h3,h4,div'), function(b){ return b.nodeName !== 'DIV' || !b.querySelector('p,li,div,h1,h2,h3,h4'); });
    if(!blocos.length) String(div.textContent || '').split(/\n+/).forEach(function(x){ if(x.trim()) pars.push([{ t: troca(x.trim()), b: false }]); });
    blocos.forEach(function(b){ var o = pedacos(b, /^H/.test(b.nodeName), []); if(b.nodeName === 'LI') o.unshift({ t: '• ', b: false });
      var atual = []; o.forEach(function(x){ if(x.br){ pars.push(atual); atual = []; } else atual.push(x); }); pars.push(atual); });
    return pars.filter(function(p, i){ function cheio(q){ return q.some(function(x){ return x.t.trim(); }); } return cheio(p) || (i && cheio(pars[i - 1])); });
  }
  /* quebra um parágrafo (pedaços com e sem negrito) em linhas de palavras; o negrito pode começar no meio da palavra */
  function quebrar(ped, F, fs, w){
    var pal = [], cola = false;
    ped.forEach(function(x){ var f = x.b ? F.b : F.r, tx = limpo(x.t, f); tx.split(/(\s+)/).forEach(function(q){ if(!q) return; if(/^\s+$/.test(q)){ cola = false; return; }
      var y = { t: q, f: f, w: f.widthOfTextAtSize(q, fs) }; if(cola) pal[pal.length - 1].push(y); else pal.push([y]); cola = true; }); });
    var esp = F.r.widthOfTextAtSize(' ', fs), linhas = [], at = [], la = 0;
    pal.forEach(function(p){ var lp = p.reduce(function(s, y){ return s + y.w; }, 0); if(at.length && la + esp + lp > w){ linhas.push({ p: at, w: la }); at = []; la = 0; } la += (at.length ? esp : 0) + lp; at.push(p); });
    if(at.length) linhas.push({ p: at, w: la }); return { linhas: linhas, esp: esp };
  }
  /* a fonte embutida não tem todo caractere: troca o que faltar por algo parecido */
  function limpo(t, f){ var s = String(t || '').replace(/[\u2010-\u2015]/g, '-').replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\u00A0/g, ' ');
    try{ f.encodeText(s); return s; }catch(e){ return s.split('').map(function(c){ try{ f.encodeText(c); return c; }catch(e2){ return '?'; } }).join(''); } }

  async function libs(){ if(!window.PDFLib) await carregarScript('vendor/pdf-lib-1.17.1/pdf-lib.min.js'); if(!window.fontkit) await carregarScript('vendor/pdf-lib-fontkit-1.1.1/fontkit.umd.min.js'); return window.PDFLib; }
  function carregarScript(src){ return new Promise(function(ok, falha){ var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function(){ falha(new Error('não carregou ' + src + '. Atualize a página (F5)')); }; document.head.appendChild(s); }); }
  async function bytesUrl(u){ var r = await fetch(u); if(!r.ok) throw new Error('não consegui carregar ' + u + ' (erro ' + r.status + ')'); return new Uint8Array(await r.arrayBuffer()); }
  async function baixarStorage(bucket, caminho){ var r = await _sb.storage.from(bucket).download(caminho); if(r.error) throw new Error(erro(r.error)); return new Uint8Array(await r.data.arrayBuffer()); }

  async function prepararPapel(P, doc, tim, impressao){
    doc.registerFontkit(window.fontkit);
    var F = { r: await doc.embedFont(await bytesUrl('vendor/fontes/EBGaramond-Regular.ttf'), { subset: true }), b: await doc.embedFont(await bytesUrl('vendor/fontes/EBGaramond-Bold.ttf'), { subset: true }) };
    var cfg = tim.config || {}, mg = (cfg.fundo || {}).pgMar || { top: 1701, right: 1843, bottom: 2268, left: 1843 }, fundo;
    try{ fundo = await P.PDFDocument.load(await SagaTimbrado.arquivo(_sb, (impressao && tim.fundo_pdf_impressao) || tim.fundo_pdf)); }catch(e){ throw new Error('não foi possível abrir o papel timbrado de ' + tim.nome + ' (' + erro(e) + ')'); }
    var t0 = fundo.getPage(0).getSize();
    return { F: F, g: { fundo: fundo, cfg: cfg, pgW: t0.width, pgH: t0.height, x0: Number(mg.left) / 20, topo: Number(mg.top) / 20 + Number(cfg.ajuste_topo || 0), base: t0.height - Number(mg.bottom) / 20, larg: t0.width - (Number(mg.left) + Number(mg.right)) / 20 } };
  }
  async function gerarPdfLote(o){
    var P = await libs(), doc = await P.PDFDocument.create();
    doc.setTitle('Cartas · ' + o.lote.nome); doc.setCreator('SAGA ADV'); doc.setProducer('SAGA ADV (pdf-lib)');
    var pap = await prepararPapel(P, doc, o.timbrado, o.impressao), F = pap.F, avisos = [], pgW = pap.g.pgW, pgH = pap.g.pgH;
    var info = null;
    if(o.info){ try{ info = await P.PDFDocument.load(await baixarStorage('cartas-informativos', o.info.caminho), { ignoreEncryption: true }); }
      catch(e){ throw new Error('não foi possível abrir o informativo da tese (' + erro(e) + ')'); } }
    await window.carregarModelos();
    var ok = [], falhas = [], total = o.itens.length;
    for(var i = 0; i < total; i++){
      var it = o.itens[i], l = comoLinha(it, o.lote), d = comContatos(dados(l), o.identidade, it.atendimento), antes = doc.getPageCount();
      progresso(i, total, 'nº ' + it.num + ' (' + (i + 1) + ' de ' + total + ')');
      try{
        if(it.status === 'cancelada') throw new Error('está "Fora da lista"');
        if(['enviada', 'devolvida', 'respondida'].indexOf(it.status) >= 0) throw new Error('já está em "' + window.NOME_ST[it.status] + '"');
        if(!d.rua || !d.cidade || !d.cep) throw new Error('endereço incompleto');
        var m = window.modeloDe(o.lote.tese_id, o.identidade); if(!m) throw new Error('falta o modelo de carta (crie em "Modelos de carta")');
        var corpo = it.herdeiro ? window.textoHerdeiro(o.lote.tese_id, o.identidade) : m.corpo; if(!corpo) throw new Error('falta o texto da carta para herdeiros (em "Modelos de carta", escolha "Herdeiro ou parente do titular falecido")');
        if(!(it.espelhos || []).length) throw new Error('sem espelho do tribunal na pasta do cliente');
        await desenharCarta(doc, P, F, pap.g, d, paragrafosDoModelo(corpo, d), it.num, o.lote, blocoContatos(o.identidade, it.atendimento));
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
  async function desenharCarta(doc, P, F, g, d, pars, n, lote, cont){
    var cor = P.rgb(0.07, 0.11, 0.18), cinza = P.rgb(0.4, 0.45, 0.52), paginas = [], pg, y;
    async function nova(){ if(g.fundo){ var idx = paginas.length === 0 ? 0 : Math.min(1, g.fundo.getPageCount() - 1); pg = doc.addPage((await doc.copyPages(g.fundo, [idx]))[0]); } else pg = doc.addPage([g.pgW, g.pgH]); paginas.push(pg); y = g.topo; }
    var dest = [[d.nome, F.b], [d.rua, F.r], [d.complemento, F.r], [d.bairro, F.r], [[d.cidade, d.uf].filter(Boolean).join(' / '), F.r], [d.cep ? 'CEP ' + d.cep : '', F.r]].filter(function(x){ return x[0]; });
    /* tudo numa folha quando der: diminui a letra de 11,5 até 10 */
    function monta(fs){
      var ps = pars.map(function(p){ return p.length ? quebrar(p, F, fs, g.larg) : { linhas: [] }; }), ent = fs * 1.36, sep = fs * 0.5;
      var ct = cont ? cont.linhas.map(function(x){ return quebrar([{ t: x[0], b: true }, { t: x[1], b: false }], F, 9, g.larg); }) : [];
      var hc = ct.length ? 30 + ct.reduce(function(s, q){ return s + q.linhas.length * 12.2; }, 0) : 0;
      return { fs: fs, ent: ent, sep: sep, ps: ps, ct: ct, hc: hc, h: 32 + dest.length * 13.2 + ps.reduce(function(s, q){ return s + (q.linhas.length ? q.linhas.length * ent + sep : ent * 0.5); }, 0) + hc };
    }
    var m = monta(11.5); [11, 10.5, 10].forEach(function(fs){ if(m.h > g.base - g.topo) m = monta(fs); }); if(m.h > g.base - g.topo) m = monta(11.5);
    function linha(l, q, fs, just){ var x = g.x0, gap = just && l.p.length > 1 ? q.esp + (g.larg - l.w) / (l.p.length - 1) : q.esp;
      l.p.forEach(function(pal){ pal.forEach(function(k){ pg.drawText(k.t, { x: x, y: g.pgH - y - fs, size: fs, font: k.f, color: cor }); x += k.w; }); x += gap; }); }
    await nova();
    /* número no lote, discreto, no alto à direita (para conferir a ordem com a etiqueta) */
    if(n){ var ref = limpo('nº ' + n + ' · ' + lote.nome, F.r); pg.drawText(ref, { x: g.x0 + g.larg - F.r.widthOfTextAtSize(ref, 8), y: g.pgH - y - 8, size: 8, font: F.r, color: cinza }); }
    y += 16;
    dest.forEach(function(x){ pg.drawText(limpo(x[0], x[1]), { x: g.x0, y: g.pgH - y - 10.5, size: 10.5, font: x[1], color: cor }); y += 13.2; });
    y += 16;
    for(var i = 0; i < m.ps.length; i++){
      var q = m.ps[i]; if(!q.linhas.length){ y += m.ent * 0.5; continue; }
      for(var j = 0; j < q.linhas.length; j++){ if(y + m.ent > g.base) await nova(); linha(q.linhas[j], q, m.fs, j < q.linhas.length - 1); y += m.ent; }
      y += m.sep;
    }
    if(m.ct.length){
      if(y + m.hc > g.base) await nova();
      y += 6; pg.drawLine({ start: { x: g.x0, y: g.pgH - y }, end: { x: g.x0 + g.larg, y: g.pgH - y }, thickness: 0.6, color: cinza }); y += 7;
      pg.drawText(limpo(cont.titulo, F.b), { x: g.x0, y: g.pgH - y - 10, size: 10, font: F.b, color: cor }); y += 15;
      m.ct.forEach(function(q){ q.linhas.forEach(function(l){ linha(l, q, 9, false); y += 12.2; }); });
    }
    var pn = g.fundo && (g.cfg.fundo || {}).pagina_numero;
    if(pn && paginas.length > 1) paginas.forEach(function(x, k){ var t = pn.formato === 'N' ? String(k + 1) : (k + 1) + ' / ' + paginas.length, w = F.r.widthOfTextAtSize(t, 9); x.drawText(t, { x: pn.x_direita - w, y: g.pgH - pn.base_caixa + 2, size: 9, font: F.r, color: P.rgb(0, 0, 0) }); });
  }
  /* prévia do modelo no papel de verdade, com dados inventados (não grava nem registra: não tem cliente) */
  async function previa(corpo, ident, tese, herdeiro){
    await identidades();
    var at = contatosDa(ident, 'atendimento')[0] || null, P = await libs(), doc = await P.PDFDocument.create(), pap = await prepararPapel(P, doc, await papelDa(ident), false);
    var d = comContatos({ nome: 'Maria Exemplo da Silva', cliente: herdeiro ? 'José Exemplo da Silva' : 'Maria Exemplo da Silva', cpf: '***.456.789-**', processo: '0000000-00.0000.4.05.8000', tribunal: 'TRF-5 / AL', tribunal_extenso: 'Tribunal Regional Federal da 5ª Região', tipo_acao: ((C.teses || []).find(function(t){ return t.id === tese; }) || {}).nome || 'PSS',
      valor: 'R$ 150.000,00', rua: 'Rua Exemplo, 100', bairro: 'Centro', cidade: 'Maceió', uf: 'AL', cep: '57000-000', endereco: 'Rua Exemplo, 100 - Centro - Maceió/AL', data_hoje: new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) }, ident, at);
    await desenharCarta(doc, P, pap.F, pap.g, d, paragrafosDoModelo(corpo, d), 0, null, blocoContatos(ident, at));
    baixar(await doc.save(), 'Prévia da carta.pdf');
  }
  async function identidades(){ if((C.identidades || []).length) return; var r = await rpc('cartas_fila_painel'); L.painel = r || {}; C.identidades = L.painel.identidades || []; C.contatos = L.painel.contatos || []; }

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
      + '<div><div class="tit">Nova situação</div><div class="cl-escolhas"><label><input type="radio" name="clSt" value="impressa" checked> Pronta para envio (já fechada)</label><label><input type="radio" name="clSt" value="enviada"> Enviada pelos Correios</label><label><input type="radio" name="clSt" value="a_enviar"> Voltar para "Pendente"</label></div></div>'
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
        await carregarPainel(); }
      catch(e){ this.disabled = false; $('clConfLista').insertAdjacentHTML('afterbegin', '<div class="cl-msg erro">Não foi possível confirmar: ' + esc(erro(e)) + '</div>'); }
    });
    mostrar();
  }

  /* ---------- números e contatos (só o administrador) ---------- */
  var NOME_CT = { atendimento: 'Colaboradora', whatsapp: 'WhatsApp oficial', telefone: 'Telefone', email: 'E-mail', site: 'Site', endereco: 'Endereço', cnpj: 'CNPJ' };
  async function abrirNumeros(){
    var cfg = (L.painel || {}).config || {}, ident = (C.identidades[0] || {}).id;
    janela('clNumeros', 'Números e contatos das cartas', 'O que sai no fim de cada carta. Trocar um não mexe nos outros. As cartas já impressas ficam como saíram.',
      '<div class="campo"><label for="clNIdent">De quem</label><select id="clNIdent">' + C.identidades.map(function(i){ return '<option value="' + esc(i.id) + '">' + esc(i.nome) + '</option>'; }).join('') + '</select></div><div id="clNMsg"></div><div id="clNLista"></div>'
      + '<div class="cl-botoes"><button class="btn" type="button" data-novo="atendimento">+ Colaboradora</button><button class="btn" type="button" data-novo="whatsapp">+ WhatsApp oficial</button><button class="btn" type="button" data-novo="telefone">+ Telefone</button><button class="btn" type="button" data-novo="email">+ E-mail</button></div>'
      + '<div class="tit" style="margin-top:14px">Como funciona</div><div class="cl-linha2"><div class="campo"><label for="clNRod">Rodízio: cartas seguidas para cada número</label><input id="clNRod" inputmode="numeric" maxlength="4" value="' + (cfg.rodizio || 50) + '"></div><div class="campo"><label for="clNDias">Dias sem resposta para tentar outro endereço</label><input id="clNDias" inputmode="numeric" maxlength="3" value="' + (cfg.sem_resposta_dias || 30) + '"></div>'
      + '<div class="campo"><label for="clNPad">As cartas saem em nome de</label><select id="clNPad">' + C.identidades.map(function(i){ return '<option value="' + esc(i.id) + '"' + (i.id === cfg.identidade_padrao ? ' selected' : '') + '>' + esc(i.nome) + '</option>'; }).join('') + '</select></div></div>',
      '<button class="btn" type="button" data-cl-fechar>Fechar</button><span style="flex:1"></span><button class="btn btn-ouro" type="button" id="clNCfg">Salvar como funciona</button>');
    function msg(tp, tx){ $('clNMsg').innerHTML = '<div class="cl-msg ' + tp + '">' + esc(tx) + '</div>'; }
    function linha(c){ var tel = ['atendimento', 'whatsapp', 'telefone'].indexOf(c.tipo) >= 0;
      return '<div class="cl-ct" data-ct="' + esc(c.id || '') + '" data-tp="' + c.tipo + '"><small>' + NOME_CT[c.tipo] + (c.cartas ? '<br>' + num(c.cartas) + ' cartas' : '') + '</small>' + (c.tipo === 'atendimento' ? '<input data-n placeholder="Nome" aria-label="Nome da colaboradora" maxlength="60" value="' + esc(c.nome || '') + '">' : '<span></span>')
        + '<input data-v' + (tel ? ' data-tel inputmode="tel" placeholder="(82) 9 0000-0000"' : '') + ' aria-label="' + NOME_CT[c.tipo] + '" maxlength="200" value="' + esc(tel ? fone(c.valor) : c.valor || '') + '"><span style="white-space:nowrap"><button class="btn" type="button" data-salvar>Salvar</button><button class="btn btn-perigo" type="button" data-tirar>Tirar</button></span></div>'; }
    function lista(){ var o = Object.keys(NOME_CT); $('clNLista').innerHTML = (C.contatos || []).filter(function(c){ return c.identidade_id === ident; }).sort(function(a, b){ return o.indexOf(a.tipo) - o.indexOf(b.tipo) || a.ordem - b.ordem; }).map(linha).join('') || '<div class="cl-msg">Nenhum contato ainda.</div>'; }
    async function recarregar(){ L.painel = await rpc('cartas_fila_painel'); C.contatos = L.painel.contatos || []; C.identidades = L.painel.identidades || C.identidades; lista(); desenharPainel(); }
    lista(); $('clNIdent').addEventListener('change', function(){ ident = this.value; lista(); $('clNMsg').innerHTML = ''; });
    var corpo = $('clNIdent').closest('.md-corpo');
    corpo.addEventListener('input', function(e){ if(e.target.matches('[data-tel]')){ var x = e.target.value.replace(/\D/g, '').slice(0, 11); if(x.length >= 10) e.target.value = fone(x); } else if(e.target.matches('#clNRod,#clNDias')) e.target.value = e.target.value.replace(/\D/g, ''); });
    corpo.addEventListener('click', async function(e){
      var nv = e.target.closest('[data-novo]'); if(nv){ $('clNLista').insertAdjacentHTML('beforeend', linha({ tipo: nv.dataset.novo, valor: '' })); $('clNLista').lastElementChild.querySelector('input').focus(); return; }
      var b = e.target.closest('[data-salvar],[data-tirar]'); if(!b) return; var l = b.closest('[data-ct]'), id = l.dataset.ct || null, tirar = b.hasAttribute('data-tirar');
      if(tirar && !id){ l.remove(); return; }
      if(tirar && !(await sagaConfirmar('Tirar o contato', 'Ele deixa de sair nas próximas cartas. O histórico das que já saíram fica guardado.', 'Tirar', true))) return;
      b.disabled = true;
      try{ await rpc('cartas_contato_salvar', { p_id: id, p_identidade: ident, p_tipo: l.dataset.tp, p_nome: (l.querySelector('[data-n]') || {}).value || null, p_valor: l.querySelector('[data-v]').value, p_ativo: !tirar }); await recarregar(); msg('ok', tirar ? 'Contato tirado da lista.' : 'Contato salvo.'); }
      catch(err){ b.disabled = false; msg('erro', 'Não foi possível salvar: ' + erro(err)); }
    });
    $('clNCfg').addEventListener('click', async function(){ try{ await rpc('cartas_config_salvar', { p_rodizio: parseInt($('clNRod').value, 10) || 0, p_dias: parseInt($('clNDias').value, 10) || 0, p_identidade: $('clNPad').value }); await recarregar(); msg('ok', 'Salvo.'); }catch(err){ msg('erro', 'Não foi possível salvar: ' + erro(err)); } });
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
      ler: function(){ return { vista: L.vista, status: C.status, tese: C.tese, busca: C.busca, lote: C.lote || '', tipo: C.tipo || '' }; },
      aplicar: function(s){ if(!s) return; C.status = s.status || 'a_enviar'; C.tese = s.tese || ''; C.busca = s.busca || ''; C.lote = s.lote || ''; C.tipo = s.tipo || ''; $('busca').value = C.busca; if(s.vista) trocarVista(s.vista, false); },
      rolagem: ['.tabela-scroll']
    });
  }

  window.SagaCartasLotes = { iniciar: function(){ estilo(); montarVista(); registrarVolta(); }, atualizar: function(){ if(L.vista === 'lotes') return carregarPainel(); }, previa: previa, identidades: identidades };
})();
