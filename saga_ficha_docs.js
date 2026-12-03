/* SAGA · Pastas da ficha por pessoa e por tese + documentos que faltam (03/12/2026, Dr. Victor aprovou o plano; blocos 540 a 543)
   - Pastas: "Documentos pessoais > pessoa" (titular e cada parte), "Documentos processuais > tese > herdeiro" e
     "Documentos probatórios > tese". As pastas guardam o dono e o processo (pastas_cliente.dono_pessoa_id/processo_id/papel);
     cada aba mostra só as pastas do seu processo e das pessoas dele (docs_pastas_garantir cria só o que falta).
   - Em cada pasta: o que TEM (✓) e o que FALTA (amarelo, "+ Anexar" e "Já está na ficha"), pela lista
     "Documentos exigidos por tese" (documentos_exigidos; só o administrador muda) e pela conta do banco (documentos_faltando).
   - Quadro "Documentos do processo" no alto de Pastas do cliente: quantos de quantos, quem está completo, a última
     conferência (Luísa, sistema ou pessoa) e "Conferir agora" (documentos_conferir: grava e cuida das tarefas/avisos).
   - Administrador: "Lista do que cada tese exige" e "Organizar documentos antigos" (prévia, aplicar, desfazer; todas à noite).
   A ficha chama: SagaFichaDocs.filtrarPastas, docsExtras, naArvore, htmlExtraPasta, selo, render, garantirPastas,
   sujo, aoEnviar e fimEnvio. Erros sempre à vista, com o motivo. */
(function(){
  'use strict';
  var M = {};
  var cache = {}, buscando = {}, sujoV = 0, pendente = null, garantidas = {};
  function sb(){ return window._sb; }
  function E(v){ if(window.sagaEsc) return window.sagaEsc(v); var d = document.createElement('div'); d.textContent = v == null ? '' : String(v); return d.innerHTML.replace(/"/g,'&quot;').replace(/'/g,'&#39;').replace(/`/g,'&#96;'); }
  function erroTxt(e){ try{ return window.sagaErroBanco ? window.sagaErroBanco(e) : ((e && e.message) || 'erro desconhecido'); }catch(x){ return (e && e.message) || 'erro desconhecido'; } }
  function toast(t, tipo){ if(window.showToast) window.showToast(t, tipo || 'info'); }
  function st(){ try{ return state; }catch(e){ return null; } }
  function pm(){ try{ return perms; }catch(e){ return {}; } }
  function admin(){ var s = st(); return !!(s && s.ehAdmin === true); }
  function podeCriar(){ return pm().documentosCriar === true; }
  function proc(){ try{ return typeof getActiveProcess === 'function' ? getActiveProcess() : null; }catch(e){ return null; } }
  function pessoasDoProc(pid){ try{ return typeof pessoasDoProcesso === 'function' ? pessoasDoProcesso(pid) : []; }catch(e){ return []; } }
  function dataBr(iso){ if(!iso) return ''; var d = new Date(iso); if(isNaN(d)) return ''; return d.toLocaleString('pt-BR', {day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit'}).replace(',', ' às'); }
  var QUEM = {todos:'Cada pessoa', titular:'Titular', herdeiros:'Herdeiros', falecido:'Falecido', servidor:'Servidor', processo:'Do processo'};
  var GRUPO = {pessoais:'Documentos pessoais', processuais:'Documentos processuais', probatorios:'Documentos probatórios'};
  var PAPEL = {titular:'titular', herdeiro:'herdeiro', falecido:'falecido', parte:'parte', processo:'do processo'};

  /* ---------- estilo (só variáveis do tema; nada no saga_tema.css) ---------- */
  function css(){
    if(document.getElementById('sagaFichaDocsCss')) return;
    var s = document.createElement('style'); s.id = 'sagaFichaDocsCss';
    s.textContent = ''
      + '#docsFaltam{margin:0 0 10px}#docsFaltam[hidden]{display:none}'
      + '.fd-resumo{padding:10px 11px;border:1px solid color-mix(in srgb,var(--warning) 40%,transparent);border-radius:12px;background:color-mix(in srgb,var(--warning) 7%,transparent);transition:border-color .3s cubic-bezier(.22,.78,.25,1),background .3s cubic-bezier(.22,.78,.25,1)}'
      + '.fd-resumo.ok{border-color:color-mix(in srgb,var(--success,#3fb37f) 45%,transparent);background:color-mix(in srgb,var(--success,#3fb37f) 6%,transparent)}'
      + '.fd-resumo-topo{display:flex;align-items:center;gap:8px;color:var(--text);font-size:11.5px;font-weight:600}.fd-resumo-topo b{flex:1;min-width:0}'
      + '.fd-tese{margin-left:4px;padding:1px 7px;border-radius:999px;border:1px solid color-mix(in srgb,var(--gold) 45%,transparent);color:var(--gold);font-size:9.5px;font-weight:600;white-space:nowrap}'
      + '.fd-barra{height:6px;margin:8px 0 6px;border-radius:99px;background:color-mix(in srgb,var(--text) 10%,transparent);overflow:hidden}.fd-barra i{display:block;height:100%;border-radius:99px;background:var(--gold);transition:width .42s cubic-bezier(.22,.78,.25,1)}'
      + '.fd-pessoas{display:flex;flex-wrap:wrap;gap:5px}.fd-chip{display:inline-flex;align-items:center;gap:5px;padding:2px 8px;border:1px solid var(--border-soft);border-radius:999px;color:var(--text);font-size:10px}'
      + '.fd-chip.falta{border-color:color-mix(in srgb,var(--warning) 55%,transparent);color:color-mix(in srgb,var(--warning) 62%,var(--text))}.fd-chip.ok{border-color:color-mix(in srgb,var(--success,#3fb37f) 55%,transparent)}'
      + '.fd-luisa{margin-top:7px;color:var(--muted);font-size:10px;line-height:1.4}.fd-erro{margin-top:6px;color:var(--danger,#e5484d);font-size:10.5px;line-height:1.4}'
      + '.fd-acoes{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}'
      + '.fd-sobra{margin-top:6px}.fd-sobra-t{color:var(--muted);font-size:9.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;margin:6px 0 2px}'
      + '.fd-exig{display:flex;align-items:center;gap:6px;margin:2px 0 3px;padding:5px 7px;border:1px dashed color-mix(in srgb,var(--warning) 45%,transparent);border-radius:9px;color:color-mix(in srgb,var(--warning) 62%,var(--text));font-size:10.5px}'
      + '.fd-exig span{flex:1;min-width:0}.fd-ok{display:flex;align-items:center;gap:6px;margin:1px 0 1px 4px;color:var(--muted);font-size:10px}.fd-ok>span{flex:1;min-width:0;overflow-wrap:anywhere}'
      + '.fd-ok .fd-mini{opacity:0;transition:opacity .2s cubic-bezier(.22,.78,.25,1)}.fd-ok:hover .fd-mini,.fd-ok:focus-within .fd-mini{opacity:1}@media(hover:none){.fd-ok .fd-mini{opacity:1}}'
      + '.fd-ok:before{content:"✓";color:var(--success,#3fb37f);font-weight:700}.fd-ok.ns:before{content:"!";color:var(--danger,#e5484d)}'
      + '.fd-checklist{margin:2px 0 6px}.fd-pessoa-t{margin:6px 0 2px 4px;color:var(--text);font-size:10.5px;font-weight:600}.fd-pessoa-t small{color:var(--muted);font-weight:500}'
      + '.fd-selo{padding:1px 6px;border-radius:7px;font-size:9.5px;font-weight:700;white-space:nowrap;color:color-mix(in srgb,var(--warning) 62%,var(--text));background:color-mix(in srgb,var(--warning) 14%,transparent)}'
      + '.fd-selo.ok{color:var(--success,#3fb37f);background:color-mix(in srgb,var(--success,#3fb37f) 12%,transparent)}'
      + '.fd-mini{font:inherit;font-size:10px;font-weight:500;height:24px;padding:0 8px;border:0;border-radius:999px;background:transparent;color:var(--gold);cursor:pointer;white-space:nowrap}'
      + '.fd-mini:hover{background:color-mix(in srgb,var(--gold) 10%,transparent)}.fd-mini.perigo{color:var(--danger,#e5484d)}'
      + '@media(max-width:760px){.fd-mini{height:40px;padding:0 12px}}'
      + '.fd-jan .modal{max-width:760px;width:100%}.fd-jan .modal-body{max-height:min(70vh,100%);overflow:auto}'
      + '.fd-lista-docs{display:flex;flex-direction:column;gap:4px;max-height:50vh;overflow:auto}'
      + '.fd-lista-docs button{display:flex;gap:8px;align-items:center;text-align:left;width:100%;padding:7px 9px;border:1px solid var(--border-soft);border-radius:9px;background:transparent;color:var(--text);font:inherit;font-size:12px;cursor:pointer}'
      + '.fd-lista-docs button:hover{border-color:var(--gold)}.fd-lista-docs small{color:var(--muted);margin-left:auto;white-space:nowrap}'
      + '.fd-ex-abas{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:10px}'
      + '.fd-ex-item{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr) minmax(0,1fr) auto;gap:6px;align-items:center;padding:6px 8px;border:1px solid var(--border-soft);border-radius:10px;margin-bottom:5px}'
      + '.fd-ex-item input,.fd-ex-item select{width:100%;min-width:0;font-size:12px}.fd-ex-item .fd-ex-pal{grid-column:1/-1}.fd-ex-item.fora{opacity:.75}'
      + '.fd-ex-mv{display:flex;gap:2px}.fd-ex-grupo{margin:10px 0 4px;color:var(--gold);font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase}'
      + '@media(max-width:620px){.fd-ex-item{grid-template-columns:1fr}}'
      + 'table.fd-prev{width:100%;border-collapse:collapse;font-size:12px;color:var(--text)}table.fd-prev th{text-align:left;color:var(--muted);font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;padding:6px;border-bottom:1px solid var(--border-soft)}'
      + 'table.fd-prev td{padding:6px;border-bottom:1px solid var(--border-soft);vertical-align:top}table.fd-prev td.n{text-align:right;font-variant-numeric:lining-nums tabular-nums}'
      + '.fd-aviso{margin:10px 0 0;padding:9px 11px;border-radius:10px;background:color-mix(in srgb,var(--warning) 9%,transparent);color:var(--text);font-size:11.5px;line-height:1.45}'
      + '.fd-sec{margin-top:14px;padding-top:10px;border-top:1px solid var(--border-soft)}.fd-sec h4{margin:0 0 6px;color:var(--text);font-size:13px}';
    document.head.appendChild(s);
  }

  /* ---------- pastas visíveis nesta aba ---------- */
  function filhosDe(pastas){ var f = {}; pastas.forEach(function(p){ var k = p.pai_id || ''; (f[k] = f[k] || []).push(p); }); return f; }
  M.filtrarPastas = function(pastas, process){
    if(!process || !pastas) return pastas || [];
    var pessoas = pessoasDoProc(process.id);
    var esconder = {};
    pastas.forEach(function(p){
      if((p.papel === 'processuais_tese' || p.papel === 'probatorios_tese' || p.papel === 'processuais_pessoa') && p.processo_id && p.processo_id !== process.id) esconder[p.id] = true;
      if(p.papel === 'pessoais_pessoa' && p.dono_pessoa_id && pessoas.indexOf(p.dono_pessoa_id) < 0) esconder[p.id] = true;
    });
    var f = filhosDe(pastas);
    (function tirar(lista){ lista.forEach(function(id){ (f[id] || []).forEach(function(c){ esconder[c.id] = true; }); tirar((f[id] || []).map(function(c){ return c.id; })); }); })(Object.keys(esconder));
    return pastas.filter(function(p){ return !esconder[p.id]; });
  };
  function pastaDe(id){ var s = st(); return (s && s.pastas || []).find(function(p){ return p.id === id; }) || null; }
  function papelMaisPerto(pastaId){ var guarda = 0, p = pastaDe(pastaId); while(p && guarda++ < 40){ if(p.papel) return p; p = pastaDe(p.pai_id); } return null; }
  /* documento pessoal guardado numa pasta de pessoa aparece na árvore (e não no quadro antigo "Documentos pessoais") */
  M.naArvore = function(doc){ if(!doc || !doc.pastaId) return false; var t = papelMaisPerto(doc.pastaId); return !!(t && (t.papel === 'pessoais_pessoa' || t.papel === 'processuais_pessoa')); };
  M.docsExtras = function(process, pastasVisiveis, docs){
    var vis = {}; (pastasVisiveis || []).forEach(function(p){ vis[p.id] = true; });
    var ja = {}; (docs || []).forEach(function(d){ ja[d.id] = true; });
    var extras = (process.documentos || []).filter(function(d){ return !ja[d.id] && d.pastaId && vis[d.pastaId] && M.naArvore(d); });
    return (docs || []).concat(extras);
  };

  /* ---------- dados do banco (documentos_faltando) ---------- */
  function dados(pid){ var c = cache[pid]; return c && c.v === sujoV ? c.d : (c ? c.d : null); }
  function buscar(pid){
    var c = cache[pid];
    if(c && c.v === sujoV) return;
    if(buscando[pid] === sujoV) return;
    buscando[pid] = sujoV;
    var v = sujoV;
    Promise.resolve(sb().rpc('documentos_faltando', {p_processo: pid})).then(function(r){
      delete buscando[pid];
      cache[pid] = {v: v, d: r.error ? {erro: erroTxt(r.error)} : (r.data || {})};
      var p = proc(); if(p && p.id === pid && typeof renderDocuments === 'function') renderDocuments();
    }).catch(function(e){ delete buscando[pid]; cache[pid] = {v: v, d: {erro: erroTxt(e)}}; var p = proc(); if(p && p.id === pid && typeof renderDocuments === 'function') renderDocuments(); });
  }
  M.sujo = function(){ sujoV++; };
  M.garantirPastas = function(pessoaId){
    if(!pessoaId || garantidas[pessoaId]) return Promise.resolve();
    garantidas[pessoaId] = true;
    return Promise.resolve(sb().rpc('docs_pastas_garantir', {p_pessoa: pessoaId})).then(function(r){
      if(r.error && !/docs_pastas_garantir/.test(r.error.message || '')) console.warn('Pastas por pessoa e por tese:', erroTxt(r.error));
    }).catch(function(e){ console.warn('Pastas por pessoa e por tese:', erroTxt(e)); });
  };

  /* qual pasta recebe cada exigência */
  function pastaDoItem(item, pessoa, process){
    var s = st(); var pastas = (s && s.pastas) || [];
    var achar = function(f){ return pastas.find(f) || null; };
    if(item.grupo === 'pessoais' && pessoa.pessoa_id) return achar(function(p){ return p.papel === 'pessoais_pessoa' && p.dono_pessoa_id === pessoa.pessoa_id; });
    if(item.grupo === 'processuais'){
      return (pessoa.pessoa_id && achar(function(p){ return p.papel === 'processuais_pessoa' && p.processo_id === process.id && p.dono_pessoa_id === pessoa.pessoa_id; }))
        || achar(function(p){ return p.papel === 'processuais_tese' && p.processo_id === process.id; });
    }
    if(item.grupo === 'probatorios') return achar(function(p){ return p.papel === 'probatorios_tese' && p.processo_id === process.id; });
    return null;
  }
  function itensPorPasta(process){
    var d = dados(process.id); var mapa = {}, sobra = [];
    if(!d || !d.pessoas) return {mapa: mapa, sobra: sobra};
    d.pessoas.forEach(function(pe){ (pe.itens || []).forEach(function(it){
      var pasta = pastaDoItem(it, pe, process);
      var reg = {item: it, pessoa: pe, pasta: pasta};
      if(pasta) (mapa[pasta.id] = mapa[pasta.id] || []).push(reg); else sobra.push(reg);
    }); });
    return {mapa: mapa, sobra: sobra};
  }
  function linhaItem(reg, process, mostrarPessoa){
    var it = reg.item, pe = reg.pessoa;
    var quem = mostrarPessoa && pe.nome ? '<small> · ' + E(primeiroNome(pe.nome)) + '</small>' : '';
    var attrs = ' data-fd-ex="' + E(it.id) + '" data-fd-pessoa="' + E(pe.pessoa_id || '') + '" data-fd-pasta="' + E(reg.pasta ? reg.pasta.id : '') + '"';
    if(it.tem){
      var doc = (it.docs || [])[0] || {};
      return '<div class="fd-ok"><span>' + E(it.nome) + quem + (doc.nome ? ' · ' + E(doc.nome) : '') + (doc.marcado ? ' <small>(marcado à mão)</small>' : '') + '</span>'
        + (podeCriar() && doc.id ? '<button type="button" class="fd-mini" data-fd-acao="ns" data-fd-doc="' + E(doc.id) + '"' + attrs + ' title="Este documento não serve (ilegível, de outra pessoa, vencido...)">Não serve</button>' : '') + '</div>';
    }
    var ns = (it.nao_serve || []).map(function(x){ return '<div class="fd-ok ns"><span>' + E(x.nome) + ': não serve' + (x.motivo ? ' (' + E(x.motivo) + ')' : '') + '</span>'
      + (podeCriar() ? '<button type="button" class="fd-mini" data-fd-acao="desfazer" data-fd-doc="' + E(x.id) + '"' + attrs + '>Desfazer</button>' : '') + '</div>'; }).join('');
    return ns + '<div class="fd-exig"><span>Falta: ' + E(it.nome) + quem + '</span>'
      + (podeCriar() ? (reg.pasta ? '<button type="button" class="fd-mini" data-fd-acao="anexar"' + attrs + '>+ Anexar</button>' : '')
        + '<button type="button" class="fd-mini" data-fd-acao="ja"' + attrs + ' title="O documento já está na ficha com outro nome">Já está na ficha</button>' : '') + '</div>';
  }
  function primeiroNome(n){ return String(n || '').trim().split(/\s+/)[0] || ''; }

  M.htmlExtraPasta = function(p, process){
    if(!p || !p.papel || !process) return '';
    var x = itensPorPasta(process).mapa[p.id];
    if(!x || !x.length) return '';
    var porPessoa = {}; var ordem = [];
    x.forEach(function(reg){ var k = reg.pessoa.pessoa_id || 'processo'; if(!porPessoa[k]){ porPessoa[k] = []; ordem.push(k); } porPessoa[k].push(reg); });
    var varias = ordem.length > 1 && p.papel !== 'pessoais_pessoa' && p.papel !== 'processuais_pessoa';
    return '<div class="fd-checklist">' + ordem.map(function(k){
      var regs = porPessoa[k], pe = regs[0].pessoa;
      var t = varias ? '<div class="fd-pessoa-t">' + (pe.nome ? E(pe.nome) : 'Do processo') + ' <small>· ' + E(PAPEL[pe.papel] || pe.papel || '') + '</small></div>' : '';
      return t + regs.map(function(r){ return linhaItem(r, process, false); }).join('');
    }).join('') + '</div>';
  };
  M.selo = function(p, process){
    if(!p || !p.papel || !process) return '';
    var x = itensPorPasta(process).mapa[p.id]; if(!x || !x.length) return '';
    var falta = x.filter(function(r){ return !r.item.tem; }).length;
    return falta ? '<span class="fd-selo" title="Documentos que faltam nesta pasta">falta' + (falta > 1 ? 'm ' : ' ') + falta + '</span>' : '<span class="fd-selo ok" title="Tudo o que a tese pede nesta pasta">completa</span>';
  };

  /* ---------- quadro "Documentos do processo" ---------- */
  function caixa(){
    var c = document.getElementById('docsFaltam');
    if(!c){ var ref = document.getElementById('docsPessoais'); if(!ref) return null; c = document.createElement('div'); c.id = 'docsFaltam'; ref.parentNode.insertBefore(c, ref); }
    return c;
  }
  M.render = function(process){
    css(); ligarEventos();
    var c = caixa(); if(!c) return;
    if(!process || !pm().documentosVisualizar){ c.hidden = true; c.innerHTML = ''; return; }
    buscar(process.id);
    var d = dados(process.id);
    c.hidden = false;
    if(!d){ c.innerHTML = '<div class="fd-resumo"><div class="fd-resumo-topo"><b>Documentos do processo</b><span>conferindo…</span></div></div>'; return; }
    if(d.erro){ c.innerHTML = '<div class="fd-resumo"><div class="fd-resumo-topo"><b>Documentos do processo</b></div><div class="fd-erro">Não foi possível conferir os documentos: ' + E(d.erro) + '. Tente "Conferir agora" ou atualize a tela.</div>' + botoes() + '</div>'; return; }
    var total = +d.total || 0, tem = +d.tem || 0, pct = total ? Math.round(tem * 100 / total) : 100;
    var chips = (d.pessoas || []).filter(function(pe){ return pe.pessoa_id; }).map(function(pe){
      var f = (+pe.total || 0) - (+pe.tem || 0);
      return '<span class="fd-chip ' + (f ? 'falta' : 'ok') + '">' + E(primeiroNome(pe.nome)) + ' · ' + (f ? (f === 1 ? 'falta 1' : 'faltam ' + f) : 'completa') + '</span>';
    }).join('');
    var conf = d.conferencia;
    var linhaConf = conf && conf.conferido_em ? 'Conferido em ' + E(dataBr(conf.conferido_em)) + (conf.conferido_por ? ' por ' + E(conf.conferido_por === 'sistema' ? 'o SAGA (rodada da noite)' : conf.conferido_por) : '') + '.' : 'Ainda não conferido pela rodada da noite.';
    var sobra = itensPorPasta(process).sobra.filter(function(r){ return !r.item.tem || (r.item.nao_serve || []).length; });
    c.innerHTML = '<div class="fd-resumo' + (total && tem === total ? ' ok' : '') + '">'
      + '<div class="fd-resumo-topo"><b>Documentos do processo <span class="fd-tese">' + E(d.rotulo || d.tese || '') + '</span></b><span>' + tem + ' de ' + total + '</span></div>'
      + '<div class="fd-barra"><i style="width:' + pct + '%"></i></div>'
      + (chips ? '<div class="fd-pessoas">' + chips + '</div>' : '')
      + (sobra.length ? '<div class="fd-sobra"><div class="fd-sobra-t">Sem pasta própria ainda</div>' + sobra.map(function(r){ return linhaItem(r, process, true); }).join('') + '</div>' : '')
      + '<div class="fd-luisa">' + linhaConf + ' O que falta aparece em amarelo dentro de cada pasta.</div>'
      + botoes() + '</div>';
  };
  function botoes(){
    return '<div class="fd-acoes"><button type="button" class="fd-mini" data-fd-acao="conferir" title="Confere agora e atualiza a tarefa/aviso do responsável">Conferir agora</button>'
      + (admin() ? '<button type="button" class="fd-mini" data-fd-acao="exigidos">Lista do que cada tese exige</button><button type="button" class="fd-mini" data-fd-acao="reorg">Organizar documentos antigos</button>' : '') + '</div>';
  }

  /* ---------- ações ---------- */
  var ligado = false;
  function ligarEventos(){
    if(ligado) return; ligado = true;
    document.addEventListener('click', function(ev){
      var b = ev.target.closest && ev.target.closest('[data-fd-acao]'); if(!b) return;
      if(!b.closest('#secaoDocumentos') && !b.closest('.fd-jan')) return;
      ev.preventDefault(); ev.stopPropagation();
      var a = b.dataset.fdAcao;
      if(a === 'conferir') return conferir(b);
      if(a === 'exigidos') return abrirExigidos();
      if(a === 'reorg') return abrirReorg();
      if(a === 'anexar') return anexar(b);
      if(a === 'ja') return jaNaFicha(b);
      if(a === 'ns') return naoServe(b);
      if(a === 'desfazer') return marcar(b.dataset.fdDoc, b.dataset.fdEx, b.dataset.fdPessoa, 'desfeita', null);
    }, true);
  }
  function conferir(b){
    var p = proc(); if(!p) return;
    b.disabled = true; b.textContent = 'Conferindo…';
    Promise.resolve(sb().rpc('documentos_conferir', {p_processo: p.id})).then(function(r){
      if(r.error){ toast('Não foi possível conferir: ' + erroTxt(r.error), 'error'); b.disabled = false; b.textContent = 'Conferir agora'; return; }
      M.sujo(); toast('Conferido: ' + (+r.data.faltam ? (r.data.faltam + (r.data.faltam == 1 ? ' documento falta.' : ' documentos faltam.')) : 'nada falta.'), 'success');
      if(typeof renderDocuments === 'function') renderDocuments();
    });
  }
  function anexar(b){
    var s = st(); var pasta = b.dataset.fdPasta; var p = proc(); if(!s || !p || !pasta) return;
    pendente = {exigido: b.dataset.fdEx, pessoa: b.dataset.fdPessoa || null, processo: p.id, pasta: pasta, em: Date.now()};
    s.pastaAlvoUpload = pasta;
    var inp = document.getElementById('documentInput'); if(inp) inp.click();
  }
  M.aoEnviar = function(docId){
    var s = st();
    if(!pendente || !docId || !s || s.pastaAlvoUpload !== pendente.pasta || Date.now() - pendente.em > 10 * 60 * 1000) return Promise.resolve();
    var pd = pendente;
    return Promise.resolve(sb().rpc('documento_exigencia_marcar', {p_documento: docId, p_exigido: pd.exigido, p_processo: pd.processo, p_pessoa: pd.pessoa || null, p_situacao: 'cumpre', p_motivo: null}))
      .then(function(r){ if(r.error) toast('O documento foi anexado, mas não foi marcado como exigido: ' + erroTxt(r.error), 'warning'); M.sujo(); });
  };
  M.fimEnvio = function(){ pendente = null; M.sujo(); };
  function marcar(docId, exId, pessoaId, situacao, motivo){
    var p = proc(); if(!p) return Promise.resolve(false);
    return Promise.resolve(sb().rpc('documento_exigencia_marcar', {p_documento: docId, p_exigido: exId, p_processo: p.id, p_pessoa: pessoaId || null, p_situacao: situacao, p_motivo: motivo || null}))
      .then(function(r){
        if(r.error){ toast('Não foi possível marcar: ' + erroTxt(r.error), 'error'); return false; }
        M.sujo(); toast(situacao === 'cumpre' ? 'Documento marcado.' : situacao === 'nao_serve' ? 'Marcado como "não serve": a exigência volta a faltar.' : 'Marca desfeita.', 'success');
        if(typeof renderDocuments === 'function') renderDocuments();
        return true;
      });
  }

  /* janela simples (mesmas classes das janelas da ficha) */
  function janela(id, titulo, sub, corpo, pe){
    var o = document.getElementById(id);
    if(!o){ o = document.createElement('div'); o.id = id; o.className = 'modal-overlay fd-jan'; document.body.appendChild(o);
      o.addEventListener('click', function(ev){ if(ev.target === o) fechar(id); }); }
    o.innerHTML = '<div class="modal" role="dialog" aria-modal="true"><div class="modal-head"><div class="modal-title-stack"><h3>' + E(titulo) + '</h3>' + (sub ? '<p>' + sub + '</p>' : '') + '</div><button class="modal-close" type="button" data-fd-fechar="' + id + '" aria-label="Fechar">✕</button></div>'
      + '<div class="modal-body">' + corpo + '</div>' + (pe ? '<div class="modal-foot">' + pe + '</div>' : '') + '</div>';
    o.querySelectorAll('[data-fd-fechar]').forEach(function(x){ x.addEventListener('click', function(){ fechar(id); }); });
    if(typeof openModal === 'function') openModal(id); else o.classList.add('open');
    return o;
  }
  function fechar(id){ if(typeof closeModal === 'function') closeModal(id); else { var o = document.getElementById(id); if(o) o.classList.remove('open'); } }

  function jaNaFicha(b){
    var p = proc(); if(!p) return;
    var ex = b.dataset.fdEx, pes = b.dataset.fdPessoa;
    var docs = (p.documentos || []).slice().sort(function(a, c){ return String(a.nome).localeCompare(String(c.nome)); });
    var nomeEx = (b.closest('.fd-exig') || {}).textContent || '';
    var corpo = '<p class="dp-dica">Escolha o documento que cumpre: <b>' + E(nomeEx.replace(/^Falta:\s*/, '').replace(/\+ Anexar|Já está na ficha/g, '').trim()) + '</b>. O arquivo não muda de lugar; fica só a marca (com o seu nome no registro).</p>'
      + '<input type="search" id="fdJaBusca" placeholder="Procurar pelo nome do arquivo" autocomplete="off" style="width:100%;margin-bottom:8px">'
      + '<div class="fd-lista-docs" id="fdJaLista">' + (docs.length ? docs.map(function(d){ return '<button type="button" data-fd-escolher="' + E(d.id) + '"><span>' + E(d.nome) + '</span><small>' + E((d.meta || '').replace('Enviado em ', '')) + '</small></button>'; }).join('') : '<div class="dp-vazio">Nenhum documento nesta ficha.</div>') + '</div>';
    var o = janela('fdJaModal', 'Já está na ficha', '', corpo, '<button class="btn-secondary" type="button" data-fd-fechar="fdJaModal">Cancelar</button>');
    o.querySelectorAll('[data-fd-fechar]').forEach(function(x){ x.addEventListener('click', function(){ fechar('fdJaModal'); }); });
    var busca = o.querySelector('#fdJaBusca');
    busca.addEventListener('input', function(){ var t = busca.value.toLowerCase(); o.querySelectorAll('[data-fd-escolher]').forEach(function(x){ x.hidden = t && x.textContent.toLowerCase().indexOf(t) < 0; }); });
    o.querySelectorAll('[data-fd-escolher]').forEach(function(x){ x.addEventListener('click', function(){
      x.disabled = true; marcar(x.dataset.fdEscolher, ex, pes, 'cumpre', null).then(function(ok){ if(ok) fechar('fdJaModal'); else x.disabled = false; });
    }); });
  }
  function naoServe(b){
    var doc = b.dataset.fdDoc, ex = b.dataset.fdEx, pes = b.dataset.fdPessoa;
    var o = janela('fdNsModal', 'Este documento não serve', 'A exigência volta a aparecer como "Falta". O arquivo não é apagado.',
      '<div class="form-field"><label for="fdNsMotivo">Por quê? (obrigatório)</label><textarea id="fdNsMotivo" rows="3" maxlength="400" placeholder="Ex.: ilegível; é de outra pessoa; vencido; falta o verso"></textarea></div><div class="fd-erro" id="fdNsErro"></div>',
      '<button class="btn-secondary" type="button" data-fd-fechar="fdNsModal">Cancelar</button><button class="btn-primary" type="button" id="fdNsSalvar">Marcar "não serve"</button>');
    o.querySelectorAll('[data-fd-fechar]').forEach(function(x){ x.addEventListener('click', function(){ fechar('fdNsModal'); }); });
    o.querySelector('#fdNsSalvar').addEventListener('click', function(){
      var m = o.querySelector('#fdNsMotivo').value.trim();
      if(m.length < 3){ o.querySelector('#fdNsErro').textContent = 'Escreva o motivo.'; return; }
      this.disabled = true; var bt = this;
      marcar(doc, ex, pes, 'nao_serve', m).then(function(ok){ if(ok) fechar('fdNsModal'); else bt.disabled = false; });
    });
    setTimeout(function(){ var t = o.querySelector('#fdNsMotivo'); if(t) t.focus(); }, 60);
  }

  /* ---------- administrador: lista do que cada tese exige ---------- */
  var exEstado = {aba: '', lista: [], teses: []};
  function abrirExigidos(){
    if(!admin()) return;
    janela('fdExModal', 'Documentos exigidos por tese', 'O que cada tese pede, de quem e em qual pasta. Só o administrador geral muda. Tirar da lista não apaga: o histórico fica.',
      '<div id="fdExCorpo"><div class="pasta-vazia">Carregando…</div></div>',
      '<button class="btn-secondary" type="button" id="fdExTiradas">Ver os tirados da lista</button><button class="btn-secondary" type="button" id="fdExNovo">+ Novo documento exigido</button><button class="btn-primary" type="button" data-fd-fechar="fdExModal">Fechar</button>');
    var o = document.getElementById('fdExModal');
    o.querySelector('#fdExNovo').addEventListener('click', function(){ novoExigido(); });
    o.querySelector('#fdExTiradas').addEventListener('click', function(){ exEstado.todas = !exEstado.todas; this.textContent = exEstado.todas ? 'Esconder os tirados da lista' : 'Ver os tirados da lista'; carregarExigidos(); });
    exEstado.todas = false;
    Promise.resolve(sb().from('teses').select('id,nome,sigla,ativo').order('nome')).then(function(r){ exEstado.teses = (r.data || []).filter(function(t){ return t.ativo !== false; }); carregarExigidos(); });
  }
  function carregarExigidos(){
    var corpo = document.getElementById('fdExCorpo'); if(!corpo) return;
    Promise.resolve(sb().rpc('documentos_exigidos_listar', {p_todas: !!exEstado.todas})).then(function(r){
      if(r.error){ corpo.innerHTML = '<div class="fd-erro">Não foi possível carregar a lista: ' + E(erroTxt(r.error)) + '</div>'; return; }
      exEstado.lista = r.data || []; desenharExigidos();
    });
  }
  function opcoes(mapa, sel){ return Object.keys(mapa).map(function(k){ return '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + E(mapa[k]) + '</option>'; }).join(''); }
  function desenharExigidos(){
    var corpo = document.getElementById('fdExCorpo'); if(!corpo) return;
    var usadas = {}; exEstado.lista.forEach(function(e){ if(e.tese_id) usadas[e.tese_id] = e.tese_sigla || e.tese; });
    var abas = '<button type="button" class="' + (exEstado.aba === '' ? 'active' : '') + '" data-fd-aba="">Todas as teses</button>'
      + Object.keys(usadas).map(function(id){ return '<button type="button" class="' + (exEstado.aba === id ? 'active' : '') + '" data-fd-aba="' + E(id) + '">' + E(usadas[id]) + '</button>'; }).join('')
      + '<select id="fdExOutraTese" aria-label="Outra tese"><option value="">+ outra tese…</option>' + exEstado.teses.filter(function(t){ return !usadas[t.id]; }).map(function(t){ return '<option value="' + E(t.id) + '">' + E(t.nome) + '</option>'; }).join('') + '</select>';
    var itens = exEstado.lista.filter(function(e){ return (e.tese_id || '') === exEstado.aba; });
    var html = '<div class="fd-ex-abas">' + abas + '</div>'
      + '<div class="fd-ex-grupo">' + (exEstado.aba ? 'Só ' + E(usadas[exEstado.aba] || (exEstado.teses.find(function(t){ return t.id === exEstado.aba; }) || {}).nome || 'esta tese') + ' (soma com o que vale para todas)' : 'Vale para todas as teses') + '</div>'
      + (itens.length ? itens.map(function(e, i){
          return '<div class="fd-ex-item' + (e.ativo ? '' : ' fora') + '" data-fd-ex-id="' + E(e.id) + '">'
            + '<input type="text" maxlength="120" value="' + E(e.nome) + '" data-fd-campo="nome" aria-label="Nome do documento">'
            + '<select data-fd-campo="quem" aria-label="De quem">' + opcoes(QUEM, e.quem) + '</select>'
            + '<select data-fd-campo="grupo" aria-label="Pasta">' + opcoes(GRUPO, e.grupo) + '</select>'
            + '<span class="fd-ex-mv">' + (e.ativo ? '<button type="button" class="fd-mini" data-fd-mover="-1" data-i="' + i + '"' + (i === 0 ? ' disabled' : '') + ' aria-label="Subir">▲</button><button type="button" class="fd-mini" data-fd-mover="1" data-i="' + i + '"' + (i === itens.length - 1 ? ' disabled' : '') + ' aria-label="Descer">▼</button><button type="button" class="fd-mini perigo" data-fd-tirar="1" title="Tirar da lista (não apaga)">Tirar</button>' : '<button type="button" class="fd-mini" data-fd-voltar="1">Voltar para a lista</button>') + '</span>'
            + '<input class="fd-ex-pal" type="text" value="' + E((e.palavras || []).join(', ')) + '" data-fd-campo="palavras" placeholder="Reconhece pelo nome do arquivo (palavras separadas por vírgula; o tipo também conta: ' + E((e.tipos || []).join(', ') || 'nenhum') + ')" aria-label="Palavras do nome do arquivo">'
            + '</div>';
        }).join('') : '<div class="pasta-vazia">Nada nesta lista ainda. Use "+ Novo documento exigido".</div>')
      + '<div class="fd-erro" id="fdExErro"></div>';
    corpo.innerHTML = html;
    corpo.querySelectorAll('[data-fd-aba]').forEach(function(b){ b.addEventListener('click', function(){ exEstado.aba = b.dataset.fdAba; desenharExigidos(); }); });
    var outra = corpo.querySelector('#fdExOutraTese'); if(outra) outra.addEventListener('change', function(){ if(outra.value){ exEstado.aba = outra.value; desenharExigidos(); } });
    corpo.querySelectorAll('[data-fd-ex-id]').forEach(function(linha){
      var e = exEstado.lista.find(function(x){ return x.id === linha.dataset.fdExId; });
      linha.querySelectorAll('[data-fd-campo]').forEach(function(inp){
        var salvarCampo = function(){ salvarExigido(e, linha, e.ativo); };
        inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'blur', salvarCampo);
        if(inp.tagName === 'INPUT') inp.addEventListener('keydown', function(ev){ if(ev.key === 'Enter'){ ev.preventDefault(); inp.blur(); } });
      });
      var t = linha.querySelector('[data-fd-tirar]'); if(t) t.addEventListener('click', function(){ var fim = function(){ salvarExigido(e, linha, false, '"' + e.nome + '" saiu da lista (o histórico fica).'); }; if(window.sagaRecolher) window.sagaRecolher(linha, true, fim); else fim(); });
      var v = linha.querySelector('[data-fd-voltar]'); if(v) v.addEventListener('click', function(){ salvarExigido(e, linha, true, '"' + e.nome + '" voltou para a lista.'); });
    });
    corpo.querySelectorAll('[data-fd-mover]').forEach(function(b){ b.addEventListener('click', function(){
      var lista = itens.filter(function(x){ return x.ativo; }).slice(); var i = +b.dataset.i, j = i + (+b.dataset.fdMover);
      if(j < 0 || j >= lista.length) return; var it = lista.splice(i, 1)[0]; lista.splice(j, 0, it);
      Promise.resolve(sb().rpc('documentos_exigidos_ordenar', {p_ids: lista.map(function(x){ return x.id; })})).then(function(r){
        if(r.error){ document.getElementById('fdExErro').textContent = 'Não foi possível mudar a ordem: ' + erroTxt(r.error); }
        M.sujo(); carregarExigidos();
      });
    }); });
  }
  function salvarExigido(e, linha, ativo, msg){
    var nome = linha.querySelector('[data-fd-campo="nome"]').value.trim();
    var quem = linha.querySelector('[data-fd-campo="quem"]').value, grupo = linha.querySelector('[data-fd-campo="grupo"]').value;
    var pal = linha.querySelector('[data-fd-campo="palavras"]').value.split(',').map(function(x){ return x.trim(); }).filter(Boolean);
    if(!nome){ linha.querySelector('[data-fd-campo="nome"]').value = e.nome; return; }
    var igual = nome === e.nome && quem === e.quem && grupo === e.grupo && pal.join(',') === (e.palavras || []).join(',') && ativo === e.ativo;
    if(igual) return;
    Promise.resolve(sb().rpc('documento_exigido_salvar', {p_id: e.id, p_tese: e.tese_id || null, p_nome: nome, p_quem: quem, p_grupo: grupo, p_tipos: null, p_palavras: pal, p_ativo: ativo})).then(function(r){
      if(r.error){ var er = document.getElementById('fdExErro'); if(er) er.textContent = 'Não foi possível salvar: ' + erroTxt(r.error); return; }
      if(msg) toast(msg, 'success');
      M.sujo(); carregarExigidos();
    });
  }
  function novoExigido(){
    var corpo = document.getElementById('fdExCorpo'); if(!corpo || corpo.querySelector('#fdExNovoForm')) return;
    var f = document.createElement('div'); f.id = 'fdExNovoForm'; f.className = 'fd-ex-item';
    f.innerHTML = '<input type="text" maxlength="120" placeholder="Nome do documento (ex.: Laudo médico)" id="fdNovoNome" aria-label="Nome do documento"><select id="fdNovoQuem" aria-label="De quem">' + opcoes(QUEM, 'todos') + '</select><select id="fdNovoGrupo" aria-label="Pasta">' + opcoes(GRUPO, 'pessoais') + '</select>'
      + '<span class="fd-ex-mv"><button type="button" class="fd-mini" id="fdNovoSalvar">Pôr na lista</button></span>'
      + '<input class="fd-ex-pal" type="text" id="fdNovoPal" placeholder="Palavras do nome do arquivo que identificam este documento (ex.: laudo, exame)" aria-label="Palavras do nome do arquivo">';
    var erro = corpo.querySelector('#fdExErro'); corpo.insertBefore(f, erro);
    if(window.sagaRecolher){ f.hidden = true; window.sagaRecolher(f, false); }
    f.querySelector('#fdNovoNome').focus();
    f.querySelector('#fdNovoSalvar').addEventListener('click', function(){
      var nome = f.querySelector('#fdNovoNome').value.trim(); if(!nome){ f.querySelector('#fdNovoNome').focus(); return; }
      var pal = f.querySelector('#fdNovoPal').value.split(',').map(function(x){ return x.trim(); }).filter(Boolean);
      this.disabled = true; var bt = this;
      Promise.resolve(sb().rpc('documento_exigido_salvar', {p_id: null, p_tese: exEstado.aba || null, p_nome: nome, p_quem: f.querySelector('#fdNovoQuem').value, p_grupo: f.querySelector('#fdNovoGrupo').value, p_tipos: [], p_palavras: pal, p_ativo: true})).then(function(r){
        if(r.error){ bt.disabled = false; erro.textContent = 'Não foi possível pôr na lista: ' + erroTxt(r.error); return; }
        toast('"' + nome + '" entrou na lista.', 'success'); M.sujo(); carregarExigidos();
      });
    });
  }

  /* ---------- administrador: organizar documentos antigos ---------- */
  var NOME_TIPO = {identidade:'RG/CPF/CNH', certidao:'Certidões', comprovante_endereco:'Comprovante de residência', contracheque:'Contracheque', obito:'Certidão de óbito',
    procuracao:'Procuração', contrato:'Contrato', declaracao:'Declarações (inexistência de outra ação)', decl_herdeiros:'Declaração de herdeiros',
    requisitorio:'Requisitório', espelho:'Espelho do precatório', demonstrativo_calculo:'Cálculos', decisao_judicial:'Decisões', ficha_financeira:'Fichas financeiras'};
  function fmt(n){ return Number(n || 0).toLocaleString('pt-BR'); }
  function tabelaTipos(lista){
    if(!lista || !lista.length) return '<div class="pasta-vazia">Nada para mudar de pasta.</div>';
    var ultimo = '';
    return '<div style="overflow-x:auto"><table class="fd-prev"><tr><th>Vai para</th><th>Pelo nome do arquivo</th><th style="text-align:right">Documentos</th><th style="text-align:right">Fichas</th></tr>'
      + lista.map(function(t){ var g = t.grupo !== ultimo ? '<b>' + E(GRUPO[t.grupo] || t.grupo) + '</b>' + (t.grupo === 'pessoais' ? ' › pessoa' : ' › tese') : ''; ultimo = t.grupo;
          return '<tr><td>' + g + '</td><td>' + E(NOME_TIPO[t.tipo] || t.tipo) + '</td><td class="n">' + fmt(t.docs) + '</td><td class="n">' + fmt(t.fichas) + '</td></tr>'; }).join('') + '</table></div>';
  }
  function abrirReorg(){
    if(!admin()) return;
    var s = st(); var pes = s && s.pessoaRow;
    janela('fdReorgModal', 'Organizar os documentos que já existem', 'Nada muda antes de você confirmar. Os arquivos não são apagados nem copiados: só mudam de pasta e ganham o dono. Tudo pode ser desfeito.',
      '<div id="fdReorgFicha"><div class="pasta-vazia">Carregando a prévia desta ficha…</div></div><div class="fd-sec" id="fdReorgGeral"><h4>Todas as fichas</h4><p class="dp-dica">A conta de todas as fichas leva alguns segundos.</p><button type="button" class="fd-mini" id="fdReorgVerGeral">Ver a prévia de todas as fichas</button></div>',
      '<button class="btn-primary" type="button" data-fd-fechar="fdReorgModal">Fechar</button>');
    document.getElementById('fdReorgVerGeral').addEventListener('click', previaGeral);
    if(pes) previaFicha(pes.id);
  }
  function previaFicha(pessoaId){
    var box = document.getElementById('fdReorgFicha'); if(!box) return;
    Promise.resolve(sb().rpc('docs_reorganizar_previa', {p_pessoa: pessoaId})).then(function(r){
      if(r.error){ box.innerHTML = '<div class="fd-erro">Não foi possível montar a prévia: ' + E(erroTxt(r.error)) + '</div>'; return; }
      var d = r.data || {}; var lista = d.lista || [];
      box.innerHTML = '<h4 style="margin:0 0 6px">Esta ficha</h4>'
        + (lista.length ? '<div style="overflow-x:auto;max-height:40vh"><table class="fd-prev"><tr><th>Documento</th><th>Vai para</th></tr>' + lista.map(function(x){
            var dest = x.conferir ? '<b>A conferir</b> (não deu para saber a tese)' : E(GRUPO[x.grupo] || x.grupo) + ' › ' + E(x.grupo === 'pessoais' ? (x.dono || '') : (x.processo || '') + (x.dono && x.grupo === 'processuais' ? ' › ' + x.dono : ''));
            return '<tr><td>' + E(x.nome) + ' <small style="color:var(--muted)">' + E(NOME_TIPO[x.tipo] || x.tipo) + '</small></td><td>' + dest + '</td></tr>'; }).join('') + '</table></div>'
          : '<div class="pasta-vazia">Nada para mudar nesta ficha (' + fmt(d.ficam) + ' ficam onde estão).</div>')
        + '<div class="fd-acoes">' + (lista.length ? '<button type="button" class="fd-mini" id="fdReorgAplicar">Aplicar só nesta ficha (' + fmt(lista.length) + ')</button>' : '')
        + (+d.feitos ? '<button type="button" class="fd-mini perigo" id="fdReorgDesfazer">Desfazer nesta ficha (' + fmt(d.feitos) + ')</button>' : '') + '</div><div class="fd-erro" id="fdReorgErro"></div>';
      var ap = document.getElementById('fdReorgAplicar');
      if(ap) ap.addEventListener('click', function(){
        ap.disabled = true; ap.textContent = 'Aplicando…';
        Promise.resolve(sb().rpc('docs_reorganizar_aplicar', {p_pessoa: pessoaId})).then(function(x){
          if(x.error){ document.getElementById('fdReorgErro').textContent = 'Não foi possível aplicar: ' + erroTxt(x.error); ap.disabled = false; ap.textContent = 'Aplicar só nesta ficha'; return; }
          toast(fmt(x.data.docs) + ' documento(s) mudaram de pasta' + (+x.data.a_conferir ? ' (' + x.data.a_conferir + ' em "A conferir")' : '') + '. Dá para desfazer.', 'success');
          M.sujo(); if(typeof recarregarPastasDocs === 'function') recarregarPastasDocs(); previaFicha(pessoaId);
        });
      });
      var dz = document.getElementById('fdReorgDesfazer');
      if(dz) dz.addEventListener('click', async function(){
        var ok = typeof window.sagaConfirmar === 'function' ? await window.sagaConfirmar('Desfazer a reorganização desta ficha?', 'Os documentos voltam para as pastas de antes. As pastas novas ficam (vazias), e você pode removê-las se quiser.', 'Desfazer', false) : true;
        if(!ok) return; dz.disabled = true;
        Promise.resolve(sb().rpc('docs_reorganizar_desfazer', {p_pessoa: pessoaId, p_lote: null})).then(function(x){
          if(x.error){ document.getElementById('fdReorgErro').textContent = 'Não foi possível desfazer: ' + erroTxt(x.error); dz.disabled = false; return; }
          toast(fmt(x.data.desfeitos) + ' documento(s) voltaram para a pasta de antes.', 'success');
          M.sujo(); if(typeof recarregarPastasDocs === 'function') recarregarPastasDocs(); previaFicha(pessoaId);
        });
      });
    });
  }
  function previaGeral(){
    var box = document.getElementById('fdReorgGeral'); if(!box) return;
    box.innerHTML = '<h4>Todas as fichas</h4><div class="pasta-vazia">Fazendo a conta de todas as fichas…</div>';
    Promise.resolve(sb().rpc('docs_reorganizar_previa', {p_pessoa: null})).then(function(r){
      if(r.error){ box.innerHTML = '<h4>Todas as fichas</h4><div class="fd-erro">Não foi possível montar a prévia: ' + E(erroTxt(r.error)) + '</div>'; return; }
      var d = r.data || {}; var fila = d.fila || {}; var feitos = d.feitos || {};
      box.innerHTML = '<h4>Todas as fichas</h4>' + tabelaTipos(d.por_tipo)
        + '<p class="dp-dica">' + fmt(d.fichas) + ' fichas. Vão para um herdeiro/parte (pelo nome da pasta antiga): ' + fmt(d.para_herdeiro) + '. Em "A conferir": ' + fmt((d.a_conferir || {}).docs) + '. Ficam onde estão: ' + fmt(d.ficam) + ' (fora a Pesquisa).</p>'
        + (d.exemplos && d.exemplos.length ? '<p class="dp-dica">Três fichas para ver antes: ' + d.exemplos.map(function(x){ return '<a href="ficha_cliente_padrao_metalico_FINAL.html?pessoa_id=' + encodeURIComponent(x.pessoa_id) + '" target="_blank" rel="noopener">' + E(x.codigo || '') + ' · ' + E(x.nome) + ' (' + fmt(x.docs) + ')</a>'; }).join(' · ') + '. Em cada uma: Pastas do cliente › Organizar documentos antigos › Aplicar só nesta ficha.</p>' : '')
        + '<p class="dp-dica">Já reorganizado: ' + fmt(feitos.docs) + ' documento(s) em ' + fmt(feitos.fichas) + ' ficha(s). Fila: ' + fmt(fila.na_fila) + ' esperando a noite, ' + fmt(fila.feito) + ' feitas, ' + fmt(fila.erro) + ' com erro ou desfeitas.</p>'
        + '<div class="fd-acoes"><button type="button" class="fd-mini" id="fdReorgTodas">Aplicar em todas (à noite, em lotes)</button></div><div class="fd-erro" id="fdReorgErroG"></div>'
        + '<div class="fd-aviso">"Aplicar em todas" só põe as fichas na fila: o banco faz 40 fichas a cada 5 minutos das 22h às 6h (regra das cargas grandes). Cada ficha pode ser desfeita depois por aqui.</div>';
      document.getElementById('fdReorgTodas').addEventListener('click', async function(){
        var b = this;
        var ok = typeof window.sagaConfirmar === 'function' ? await window.sagaConfirmar('Reorganizar todas as fichas à noite?', 'As ' + fmt(d.fichas) + ' fichas entram na fila e o banco reorganiza das 22h às 6h. Nada é apagado e tudo pode ser desfeito.', 'Pôr na fila', false) : true;
        if(!ok) return; b.disabled = true;
        Promise.resolve(sb().rpc('docs_reorganizar_pedir_todas')).then(function(x){
          if(x.error){ document.getElementById('fdReorgErroG').textContent = 'Não foi possível pôr na fila: ' + erroTxt(x.error); b.disabled = false; return; }
          toast(fmt(x.data.fichas) + ' fichas na fila: a reorganização roda hoje à noite.', 'success'); previaGeral();
        });
      });
    });
  }

  window.SagaFichaDocs = M;
})();
