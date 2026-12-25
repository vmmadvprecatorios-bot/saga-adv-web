/* SAGA · Modelos > Cálculos (05/12/2026, Dr. Victor: "fazer os cálculos lançando os documentos ali, fazer o cálculo e
   VINCULAR a uma ficha que já está no sistema, BAIXAR, ou DESCARTAR"; opção A da proposta
   https://claude.ai/artifact/P5v2o6HAupY9rLFKEhd2xf; bloco 565).
   Lista TODOS os cálculos do PSS num lugar: os dos processos (versão atual de calculos_processo) e os SEM FICHA
   (calculos_avulsos). Filtros Todos / Vinculados / Sem ficha / Descartados, busca, "+ Novo cálculo". Abrir usa a MESMA
   janela de 3 passos da ficha (saga_calculos.js, carregado só quando precisa). Só para quem faz cálculos (calculo_pode:
   Jurídico, Estagiário e o administrador); cada um vê os sem ficha que criou, o administrador vê todos.
   Descartar só desativa (Recuperar volta); Apagar de vez só o administrador.
   Carregado por 1 linha no fim do biblioteca_padrao_metalico_FINAL.html; a árvore (saga_biblioteca_timbrados.js) mostra a
   seção quando a vista é 'calculos' (?aba=calculos). */
(function(){
  'use strict';
  var FICHA = 'ficha_cliente_padrao_metalico_FINAL.html';
  var S = { tipo: 'todos', busca: '', pag: 0, total: 0, lista: [], contas: {}, carregado: false, vez: 0, pode: null, admin: false, tBusca: null, confirma: null };
  var TIPOS = [ { k: 'todos', r: 'Todos' }, { k: 'vinculados', r: 'Vinculados' }, { k: 'sem_ficha', r: 'Sem ficha' }, { k: 'descartados', r: 'Descartados' } ];
  function $(id){ return document.getElementById(id); }
  function esc(v){ if(window.sagaEsc) return window.sagaEsc(v); var d = document.createElement('div'); d.textContent = v == null ? '' : String(v); return d.innerHTML.replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function sb(){ return window._sb; }
  function erroTxt(e){ return (window.sagaErroBanco ? sagaErroBanco(e) : (e && e.message)) || String(e); }
  function toast(t, tipo){ if(window.showToast) try{ showToast(t, tipo || 'info'); }catch(e){} }
  function reais(v){ var n = Number(v); return isFinite(n) ? 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : ''; }
  function dataBR(d){ try{ return new Date(d).toLocaleDateString('pt-BR'); }catch(e){ return ''; } }
  function cnj(n){ try{ return window.sagaFmt && sagaFmt.cnj ? sagaFmt.cnj(n) : n; }catch(e){ return n; } }
  function copiar(t, r){ return window.sagaIconeCopiar && t ? sagaIconeCopiar(t, r) : ''; }
  function versao(){ var sc = document.querySelector('script[src*="saga_calculos_lista.js"]'); var m = sc && /[?&]v=([^&]+)/.exec(sc.src); return m ? m[1] : ''; }
  function garantirCalculos(){
    if(window.SagaCalculos) return Promise.resolve();
    return new Promise(function(ok, falha){ var s = document.createElement('script'); s.src = 'saga_calculos.js' + (versao() ? '?v=' + versao() : '');
      s.onload = function(){ window.SagaCalculos ? ok() : falha(new Error('o arquivo do cálculo não carregou')); }; s.onerror = function(){ falha(new Error('o arquivo do cálculo (saga_calculos.js) não carregou')); }; document.head.appendChild(s); });
  }

  function css(){
    if($('ccListaCss')) return;
    var s = document.createElement('style'); s.id = 'ccListaCss';
    s.textContent = [
      '#ccSecao .ccs-calc{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;margin:8px 0 14px;max-width:760px}',
      '#ccSecao .ccs-calc a{display:flex;flex-direction:column;gap:2px;padding:10px 14px;border:1px solid var(--border-soft);border-radius:12px;background:var(--panel);color:var(--text);text-decoration:none;transition:border-color .2s cubic-bezier(.22,.78,.25,1)}',
      '#ccSecao .ccs-calc a:hover{border-color:color-mix(in srgb,var(--gold) 45%,var(--border-soft))}',
      '#ccSecao .ccs-calc b{font-weight:600;font-size:13px}',
      '#ccSecao .ccs-calc span{font-size:11.5px;color:var(--muted)}',
      '#ccSecao .ccs-ferr{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:4px 0 10px}',
      '#ccSecao .ccs-busca{flex:1 1 240px;min-width:0;height:36px;border-radius:10px;border:1px solid var(--border-soft);background:var(--panel);color:var(--text);padding:0 12px;font:inherit;font-size:12.5px}',
      '#ccSecao .ccs-filtros{display:flex;gap:4px;flex-wrap:wrap;padding:3px;border:1px solid var(--border-soft);border-radius:999px;background:var(--panel);margin-bottom:10px;width:max-content;max-width:100%}',
      '#ccSecao .ccs-filtros small{margin-left:5px;opacity:.75;font-variant-numeric:lining-nums tabular-nums}',
      '#ccSecao .ccs-lista{display:flex;flex-direction:column;gap:6px}',
      '#ccSecao .ccs-item{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:6px 14px;align-items:center;padding:10px 14px;border:1px solid var(--border-soft);border-radius:12px;background:var(--panel);transition:border-color .2s cubic-bezier(.22,.78,.25,1),opacity .3s cubic-bezier(.22,.78,.25,1)}',
      '#ccSecao .ccs-item:hover{border-color:color-mix(in srgb,var(--gold) 45%,var(--border-soft))}',
      '#ccSecao .ccs-item.desc{opacity:.72}',
      '#ccSecao .ccs-txt{min-width:0;display:flex;flex-direction:column;gap:2px}',
      '#ccSecao .ccs-txt b{font-weight:600;font-size:13px;overflow-wrap:anywhere;display:flex;gap:6px;align-items:center;flex-wrap:wrap}',
      '#ccSecao .ccs-txt span{font-size:11.5px;color:var(--muted);overflow-wrap:anywhere}',
      '#ccSecao .ccs-total{font-size:13.5px;font-weight:600;white-space:nowrap;font-variant-numeric:lining-nums tabular-nums;text-align:right}',
      '#ccSecao .ccs-total small{display:block;font-weight:400;font-size:11px;color:var(--muted)}',
      '#ccSecao .ccs-acoes{display:flex;gap:2px;flex-wrap:wrap;justify-content:flex-end}',
      '#ccSecao .ccs-selo{display:inline-flex;font-size:11px;font-weight:500;padding:1px 8px;border-radius:999px;border:1px solid var(--border);color:var(--muted)}',
      '#ccSecao .ccs-selo.ok{color:color-mix(in srgb,var(--success) 70%,var(--text));border-color:color-mix(in srgb,var(--success) 45%,transparent)}',
      '#ccSecao .ccs-selo.am{color:color-mix(in srgb,var(--warning) 62%,var(--text));border-color:color-mix(in srgb,var(--warning) 50%,transparent)}',
      '#ccSecao .ccs-conf{grid-column:1/-1;display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:12.5px;padding:8px 10px;border-radius:10px;border:1px solid color-mix(in srgb,var(--warning) 50%,transparent);background:color-mix(in srgb,var(--warning) 8%,transparent)}',
      '#ccSecao .ccs-conf input{flex:1 1 180px;min-width:0}',
      '#ccSecao .ccs-filtros button{font:inherit;font-size:12.5px}',
      '#ccSecao .ccs-perigo,#ccSecao .ccs-acoes .ccs-perigo{color:var(--danger)!important}',
      '#ccSecao .ccs-vazio{padding:18px;text-align:center;color:var(--muted);border:1px dashed var(--border);border-radius:12px;font-size:13px}',
      '#ccSecao .ccs-erro{color:var(--danger);font-size:12.5px;margin:6px 0;padding:8px 10px;border-radius:10px;border:1px solid color-mix(in srgb,var(--danger) 45%,transparent)}',
      '@media (max-width:640px){#ccSecao .ccs-item{grid-template-columns:minmax(0,1fr) auto}#ccSecao .ccs-acoes{grid-column:1/-1;justify-content:flex-start}#ccSecao .ccs-acoes button,#ccSecao .ccs-acoes a{min-height:40px}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function montar(){
    var painel = $('painelTimbrados'); if(!painel) return false;
    if($('ccSecao')) return true;
    css();
    var sec = document.createElement('section'); sec.className = 'tb-sec'; sec.id = 'ccSecao';
    sec.innerHTML = '<h2>Cálculos</h2>'
      /* calculadoras tributárias: telas próprias, sem banco */
      + '<nav class="ccs-calc" aria-label="Calculadoras tributárias"><a href="calculadora_simples.html"><b>Simples Nacional</b><span>DAS do mês, Fator R e as tabelas de 2027</span></a>'
      + '<a href="calculadora_cbs_ibs.html"><b>CBS e IBS</b><span>Quanto a empresa paga em 2027 e a transição até 2033</span></a></nav>'
      + '<p class="tb-sub">Todos os cálculos do PSS: os dos processos e os feitos aqui, sem ficha. Faça o cálculo lendo o requisitório e o espelho, depois vincule a uma ficha (vira a próxima versão do cálculo do processo), baixe ou descarte. As contas são as mesmas da ficha.</p>'
      + '<div class="ccs-ferr"><input type="search" class="ccs-busca" id="ccsBusca" placeholder="Buscar por nome, código VMM, número do processo ou título" aria-label="Buscar cálculo">'
      + '<button type="button" class="btn-primario" id="ccsNovo" hidden>+ Novo cálculo</button></div>'
      + '<div class="ccs-filtros" id="ccsFiltros" role="group" aria-label="Que cálculos mostrar">' + TIPOS.map(function(t){ return '<button type="button" data-t="' + t.k + '"' + (t.k === S.tipo ? ' class="active"' : '') + '>' + esc(t.r) + '<small data-n="' + t.k + '"></small></button>'; }).join('') + '</div>'
      + '<div id="ccsErro"></div><div class="ccs-lista" id="ccsLista"><div class="ccs-vazio">Carregando os cálculos…</div></div><div id="ccsPag"></div>';
    painel.appendChild(sec);
    $('ccsFiltros').addEventListener('click', function(e){ var b = e.target.closest('[data-t]'); if(!b) return; S.tipo = b.getAttribute('data-t'); S.pag = 0; marcarTipo(); if(PAG) PAG.inicio(); carregar(); avisar(); });
    $('ccsBusca').addEventListener('input', function(){ clearTimeout(S.tBusca); var v = this.value; S.tBusca = setTimeout(function(){ S.busca = v.trim(); S.pag = 0; if(PAG) PAG.inicio(); carregar(); }, 320); });
    $('ccsNovo').addEventListener('click', function(){ abrirCalculo({ avulso: {} }); });
    $('ccsLista').addEventListener('click', clique);
    if(window.SagaVolta && SagaVolta.registrar){
      try{ SagaVolta.registrar('calculos', { ler: function(){ return { tipo: S.tipo, busca: S.busca, pag: S.pag }; }, aplicar: function(o){ if(!o) return; S.tipo = o.tipo || 'todos'; S.busca = o.busca || ''; S.pag = o.pag || 0; $('ccsBusca').value = S.busca; marcarTipo(); if(S.carregado) carregar(); }, rolagem: [] }); }catch(e){}
    }
    return true;
  }
  function marcarTipo(){ var f = $('ccsFiltros'); if(!f) return; f.querySelectorAll('[data-t]').forEach(function(b){ b.classList.toggle('active', b.getAttribute('data-t') === S.tipo); }); }
  var PAG = null;
  function pag(){ if(!PAG && window.SagaPaginacao) PAG = SagaPaginacao.criar({ tela: 'calculos', rotulo: 'cálculo(s)', aoMudar: function(P){ S.pag = P.pagina - 1; carregar(); } }); return PAG; }

  async function carregar(){
    if(!montar()) return;
    var minha = ++S.vez, P = pag(), quantos = P ? P.quantos() : 50, offset = P ? P.offset() : S.pag * 50;
    $('ccsErro').innerHTML = '';
    try{
      var pedir = function(off, lim){ return sb().rpc('calculos_lista', { p_filtro: S.tipo, p_busca: S.busca, p_limite: lim, p_offset: off }); };
      var r = await pedir(offset, Math.min(quantos, 2000)); if(r.error) throw r.error;
      if(minha !== S.vez) return;
      var d = r.data || {};
      S.pode = !!d.pode; S.admin = !!d.admin; S.contas = d.contas || {}; S.total = d.total || 0; S.lista = d.itens || []; S.carregado = true;
      $('ccsNovo').hidden = !S.pode;
      TIPOS.forEach(function(t){ var n = document.querySelector('#ccsFiltros [data-n="' + t.k + '"]'); if(n) n.textContent = S.contas[t.k] != null ? ' ' + S.contas[t.k] : ''; });
      if(P) P.total(S.total);
      desenhar();
      avisar();
    }catch(e){
      if(minha !== S.vez) return;
      $('ccsErro').innerHTML = '<div class="ccs-erro"><b>Não consegui carregar os cálculos:</b> ' + esc(erroTxt(e)) + '. Tente de novo; se continuar, avise o administrador.</div>';
      $('ccsLista').innerHTML = '';
    }
  }
  function seloDe(i){
    if(i.origem === 'processo') return i.situacao === 'conferido' ? '<span class="ccs-selo ok">Vinculado · conferido</span>' : '<span class="ccs-selo am">Vinculado · rascunho</span>';
    if(i.situacao === 'descartado') return '<span class="ccs-selo">Descartado</span>';
    return '<span class="ccs-selo am">Sem ficha</span>';
  }
  function desenhar(){
    var box = $('ccsLista'); if(!box) return;
    if(!S.pode){ box.innerHTML = '<div class="ccs-vazio">Só o Jurídico faz e vê os cálculos (permissão "Petições e cálculos"). Peça ao administrador se precisar.</div>'; $('ccsPag').innerHTML = ''; return; }
    if(!S.lista.length){ box.innerHTML = '<div class="ccs-vazio">' + (S.busca ? 'Nenhum cálculo com “' + esc(S.busca) + '”.' : S.tipo === 'descartados' ? 'Nenhum cálculo descartado.' : S.tipo === 'sem_ficha' ? 'Nenhum cálculo sem ficha. Use "+ Novo cálculo".' : 'Nenhum cálculo ainda. Use "+ Novo cálculo" ou faça pelo cartão do processo na ficha.') + '</div>'; $('ccsPag').innerHTML = ''; return; }
    box.innerHTML = S.lista.map(function(i, n){
      var nome = i.nome || i.titulo || 'Sem nome', ac = '';
      var sub = i.origem === 'processo'
        ? esc(i.codigo || '') + (i.numero ? ' · ' + esc(cnj(i.numero)) + copiar(cnj(i.numero), 'Número do processo') : ' · sem número') + ' · versão ' + esc(String(i.versao)) + (i.observacao ? ' · ' + esc(i.observacao) : '')
        : (i.titulo && i.titulo !== nome ? esc(i.titulo) + ' · ' : '') + (i.observacao ? esc(i.observacao) + ' · ' : '') + (i.docs ? i.docs + ' documento(s) · ' : '') + 'versão ' + esc(String(i.versao))
          + (i.situacao === 'descartado' ? ' · descartado em ' + esc(dataBR(i.descartado_em)) + (i.descarte_motivo ? ': “' + esc(i.descarte_motivo) + '”' : '') : '');
      if(i.origem === 'processo') ac = '<button type="button" class="btn-secundario" data-a="abrir" data-i="' + n + '">Abrir</button><a class="btn-secundario" href="' + FICHA + '?processo_id=' + encodeURIComponent(i.processo_id) + '" target="_blank" rel="noopener">Ficha ↗</a>';
      else if(i.situacao === 'descartado') ac = '<button type="button" class="btn-secundario" data-a="abrir" data-i="' + n + '">Ver</button><button type="button" class="btn-secundario" data-a="recuperar" data-i="' + n + '">Recuperar</button>' + (S.admin ? '<button type="button" class="btn-secundario btn-perigo ccs-perigo" style="color:color-mix(in srgb,var(--danger) 78%,var(--text))!important" data-a="apagar" data-i="' + n + '">Apagar</button>' : '');
      else ac = '<button type="button" class="btn-secundario" data-a="abrir" data-i="' + n + '">Abrir</button><button type="button" class="btn-secundario" data-a="vincular" data-i="' + n + '">Vincular</button><button type="button" class="btn-secundario" data-a="planilhas" data-i="' + n + '" title="Planilhas do cálculo: salvar em Excel ou PDF">Baixar</button><button type="button" class="btn-secundario btn-perigo ccs-perigo" style="color:color-mix(in srgb,var(--danger) 78%,var(--text))!important" data-a="descartar" data-i="' + n + '">Descartar</button>';
      return '<div class="ccs-item' + (i.situacao === 'descartado' ? ' desc' : '') + '" data-linha="' + n + '"><div class="ccs-txt"><b>' + esc(nome) + copiar(nome, 'Nome') + ' ' + seloDe(i) + '</b><span>' + sub + '</span><span>' + (i.por ? esc(i.por) + ' · ' : '') + 'atualizado em ' + esc(dataBR(i.atualizado_em)) + '</span></div>'
        + '<div class="ccs-total">' + esc(reais(i.total) || 'R$ 0,00') + '<small>a restituir</small></div><div class="ccs-acoes">' + ac + '</div></div>';
    }).join('');
    var P = pag(); if(P) P.render($('ccsPag'));
  }
  function abrirCalculo(ctx){
    return garantirCalculos().then(function(){
      ctx.sb = sb(); ctx.aoMudar = function(){ carregar(); }; ctx.aoSalvar = function(){ carregar(); };
      return window.SagaCalculos.abrir(ctx);
    }).catch(function(e){ $('ccsErro').innerHTML = '<div class="ccs-erro"><b>Não abriu o cálculo:</b> ' + esc(erroTxt(e)) + '</div>'; });
  }
  function confirmarNaLinha(n, html, aoSim){
    var antiga = document.querySelector('#ccsLista .ccs-conf'); if(antiga) antiga.remove();
    var linha = document.querySelector('#ccsLista [data-linha="' + n + '"]'); if(!linha) return;
    linha.insertAdjacentHTML('beforeend', '<div class="ccs-conf">' + html + '<button type="button" class="btn-secundario btn-perigo ccs-perigo" style="color:color-mix(in srgb,var(--danger) 78%,var(--text))!important" data-conf="sim">Confirmar</button><button type="button" class="btn-secundario" data-conf="nao">Cancelar</button></div>');
    var c = linha.querySelector('.ccs-conf');
    c.querySelector('[data-conf="nao"]').onclick = function(ev){ ev.stopPropagation(); c.remove(); };
    c.querySelector('[data-conf="sim"]').onclick = function(ev){ ev.stopPropagation(); this.disabled = true; aoSim(c); };
  }
  async function clique(e){
    var b = e.target.closest('[data-a]'); if(!b) return;
    var i = S.lista[+b.getAttribute('data-i')], a = b.getAttribute('data-a'), n = b.getAttribute('data-i'); if(!i) return;
    if(a === 'abrir') return abrirCalculo(i.origem === 'processo' ? { processoId: i.processo_id, titulo: (i.nome || '') + (i.codigo ? ' · ' + i.codigo : '') } : { avulso: { id: i.id } });
    if(a === 'vincular') return abrirCalculo({ avulso: { id: i.id } }).then(function(){ if(window.SagaCalculos && SagaCalculos.vincular) SagaCalculos.vincular(); });
    if(a === 'planilhas') return window.open('editor_planilha.html?modelo=pss&calculo_avulso=' + encodeURIComponent(i.id) + (versao() ? '&v=' + versao() : ''), '_blank', 'noopener');
    if(a === 'descartar') return confirmarNaLinha(n, '<b>Descartar?</b> Sai da lista; dá para recuperar em "Descartados".<input type="text" maxlength="300" placeholder="Motivo (opcional)" data-motivo>', async function(c){
      var x = await sb().rpc('calculo_avulso_situacao', { p_id: i.id, p_acao: 'descartar', p_motivo: (c.querySelector('[data-motivo]') || {}).value || '' });
      if(x.error){ c.insertAdjacentHTML('beforeend', '<span class="ccs-perigo">Não descartou: ' + esc(erroTxt(x.error)) + '</span>'); return; }
      toast('Cálculo descartado. Dá para recuperar em Descartados.'); carregar(); });
    if(a === 'recuperar'){ b.disabled = true; var x = await sb().rpc('calculo_avulso_situacao', { p_id: i.id, p_acao: 'recuperar' });
      if(x.error){ b.disabled = false; $('ccsErro').innerHTML = '<div class="ccs-erro"><b>Não recuperou:</b> ' + esc(erroTxt(x.error)) + '</div>'; return; }
      toast('Cálculo recuperado: voltou para "Sem ficha".'); return carregar(); }
    if(a === 'apagar') return confirmarNaLinha(n, '<b>Apagar de vez?</b> Não dá para desfazer: o cálculo e os documentos guardados com ele somem.', async function(c){
      var x = await sb().rpc('calculo_avulso_apagar', { p_id: i.id });
      if(x.error){ c.insertAdjacentHTML('beforeend', '<span class="ccs-perigo">Não apagou: ' + esc(erroTxt(x.error)) + '</span>'); return; }
      var cams = ((x.data && x.data.documentos) || []).map(function(d){ return d.caminho; }).filter(Boolean), aviso = '';
      if(cams.length){ var rm = await sb().storage.from('calculos-avulsos').remove(cams); if(rm.error) aviso = ' Os documentos não saíram do armazenamento: ' + erroTxt(rm.error) + '.'; }
      toast('Cálculo apagado.' + aviso, aviso ? 'error' : 'info'); carregar(); });
  }

  /* ---------------- ligação com a árvore de Modelos ---------------- */
  var ouvintes = [];
  function avisar(){ ouvintes.forEach(function(f){ try{ f(); }catch(e){} }); }
  function resumo(){ return { pode: S.pode, total: S.contas.todos == null ? null : S.contas.todos }; }
  function mostrar(){ if(!montar()) return; carregar(); }
  function iniciar(){
    var t = 0;
    (function esp(){ if($('painelTimbrados') && window._sb){ montar(); carregar(); } else if(t++ < 100) setTimeout(esp, 100); })();
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
  window.SagaCalculosLista = { mostrar: mostrar, filtrar: function(t){ if(!montar()) return; S.tipo = t || 'todos'; S.pag = 0; marcarTipo(); if(PAG) PAG.inicio(); carregar(); }, tipo: function(){ return S.tipo; }, recarregar: carregar, resumo: resumo, aoMudar: function(f){ ouvintes.push(f); } };
})();
