/* =====================================================================
   SAGA ADV · PASSO A PASSO DA TESE na ficha (24/12/2026, Dr. Victor; bloco 668)
   "Cada tese tem o seu passo a passo, que a equipe marca na ficha, e eu vejo quem está parado em qual passo."
   - No bloco "Listas de verificação" da ficha, antes das listas livres (que continuam como "Outras listas"),
     mostra o roteiro da tese do processo aberto (ou o roteiro geral, se a tese ainda não tem o seu):
     quem marcou e quando, o passo atual (1º sem marca) e há quantos dias o processo está nele.
   - Marcar: quem pode alterar o processo (processos.editar) e respeitando a TRAVA DO JURÍDICO (o banco recusa
     de qualquer jeito: roteiro_marcar). Desmarcar pede confirmação e fica no histórico (nada se apaga).
     Depois de marcar, "+ Registrar o próximo passo" abre a janela do PRÓXIMO PASSO (opcional, SagaFichaPasso).
   - "Onde estão os processos desta tese": janela com quantos processos estão em cada passo, quantos parados
     há mais de N dias (padrão 60) e por responsável; clicar mostra a lista (SagaPaginacao), que abre a ficha.
   - "Organizar o passo a passo" (só o administrador geral): criar, renomear, ▲▼, tirar (= desativar, volta pela
     lista dos tirados), criar o roteiro próprio de uma tese copiando o geral (roteiro_passo_salvar/_ordenar).
   Usa o que a ficha já tem: _sb, state, getActiveProcess, showToast. Linha no fim da ficha.
   ===================================================================== */
(function(){
  'use strict';
  if(window.SagaFichaListas)return;
  var esc=function(v){return window.sagaEsc?window.sagaEsc(v==null?'':String(v)):String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;').replace(/`/g,'&#96;');};
  var erroTxt=function(e){return window.sagaErroBanco?window.sagaErroBanco(e):((e&&e.message)||String(e||'erro'));};
  var sb=function(){return window._sb||(typeof _sb!=='undefined'?_sb:null);};
  var proc=function(){try{return typeof getActiveProcess==='function'?getActiveProcess():null;}catch(e){return null;}};
  var toast=function(m,t){try{if(typeof showToast==='function')showToast(m,t||'success');}catch(e){}};
  var reduzido=function(){try{return localStorage.getItem('saga-movimento')==='reduzido';}catch(e){return false;}};
  var dm=function(iso){if(!iso)return '';var d=new Date(iso);return isNaN(d)?'':d.toLocaleDateString('pt-BR',{timeZone:'America/Maceio'});};
  var dias=function(iso){if(!iso)return 0;return Math.max(0,Math.floor((Date.now()-new Date(iso).getTime())/86400000));};
  var nDias=function(n){return n===1?'1 dia':n+' dias';};
  var num=function(n){return Number(n||0).toLocaleString('pt-BR');};
  var primeiro=function(n){if(!n)return '';return window.sagaNomeExibicao?window.sagaNomeExibicao(n):String(n).split(' ')[0];};
  var DIAS_PARADO=60;
  var teseDoProc=function(){var p=proc();return (p&&(p.teseId||p.tese_id))||null;};
  var S={dados:null,proc:null,carregando:false,erro:null,confirmar:null,ultimoFeito:null,salvando:false};

  function css(){
    if(document.getElementById('rtCss'))return;
    var st=document.createElement('style');st.id='rtCss';
    st.textContent=
      '.rt-caixa{margin:0 0 14px;padding:13px 14px;border:1px solid color-mix(in srgb,var(--gold) 26%,var(--border-soft,var(--border)));border-radius:12px;background:color-mix(in srgb,var(--gold) 4%,transparent)}'+
      '.rt-cab{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:4px 12px;margin-bottom:6px}'+
      '.rt-tit{font-size:12.5px;font-weight:700;color:var(--text)}.rt-tit small{font-weight:500;color:var(--muted);margin-left:6px}'+
      '.rt-prog{font-size:11px;color:var(--muted);font-variant-numeric:lining-nums tabular-nums}'+
      '.rt-agora{font-size:11.5px;color:var(--text);margin:2px 0 8px}.rt-agora b{color:var(--gold);font-weight:600}.rt-agora .rt-par{color:var(--warning,#d4a017);font-weight:600}'+
      '.rt-barra{height:5px;margin:0 0 8px;overflow:hidden;border-radius:8px;background:color-mix(in srgb,var(--text) 7%,transparent)}'+
      '.rt-barra i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,var(--gold-light,var(--gold)),var(--gold),var(--gold-deep,var(--gold)));transition:width .32s cubic-bezier(.22,.78,.25,1)}'+
      '.rt-item{display:flex;align-items:flex-start;gap:9px;padding:6px 2px;border-top:1px solid color-mix(in srgb,var(--text) 6%,transparent);font-size:11.5px;line-height:1.4;color:var(--text);min-width:0}'+
      '.rt-item:first-of-type{border-top:0}'+
      '.rt-ck{width:18px;height:18px;flex:0 0 auto;display:grid;place-items:center;margin-top:1px;border:1.5px solid var(--border-soft,var(--border));border-radius:5px;background:transparent;color:var(--navy-1,#fff);cursor:pointer;padding:0;transition:background-color .22s cubic-bezier(.22,.78,.25,1),border-color .22s cubic-bezier(.22,.78,.25,1),transform .22s cubic-bezier(.22,.78,.25,1)}'+
      '.rt-ck.on{border-color:var(--success);background:var(--success)}.rt-ck:disabled{cursor:default;opacity:.75}.rt-ck:not(:disabled):active{transform:scale(.88)}'+
      '.rt-ck:focus-visible{outline:2px solid var(--gold);outline-offset:2px}'+
      '.rt-txt{flex:1;min-width:0;overflow-wrap:anywhere}.rt-item.on .rt-nome{color:var(--muted)}'+
      '.rt-item.atual .rt-nome{font-weight:600}.rt-selo{display:inline-block;margin-left:6px;padding:0 7px;border-radius:999px;border:1px solid var(--gold);color:var(--gold);font-size:10px;font-weight:600;line-height:16px;white-space:nowrap}'+
      '.rt-meta{display:block;font-size:10.5px;color:var(--muted)}'+
      '.rt-conf{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:4px;font-size:11px;color:var(--text)}'+
      '.rt-acoes{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}'+
      '.rt-feito{margin-top:8px;padding:7px 9px;border-radius:9px;background:color-mix(in srgb,var(--success) 10%,transparent);font-size:11px;color:var(--text);display:flex;flex-wrap:wrap;align-items:center;gap:6px}'+
      '.rt-aviso{font-size:11px;color:var(--muted);margin-top:8px}.rt-erro{font-size:11.5px;color:var(--danger,#e06060);margin:4px 0}'+
      '.rt-outras{font-size:11px;font-weight:700;color:var(--muted);margin:4px 0 8px;letter-spacing:.01em}'+
      '.rt-b{display:inline-flex;align-items:center;gap:5px;min-height:24px;padding:0 9px;border:0;border-radius:999px;background:transparent;color:var(--gold);font:inherit;font-size:11px;font-weight:500;cursor:pointer}'+
      '.rt-b:hover{background:color-mix(in srgb,var(--gold) 10%,transparent)}.rt-b.perigo{color:var(--danger,#e06060)}.rt-b:disabled{opacity:.4;cursor:default}'+
      '.rt-b:focus-visible{outline:2px solid var(--gold);outline-offset:1px}'+
      '@media(hover:none),(max-width:600px){.rt-b{min-height:40px}.rt-ck{width:24px;height:24px}}'+
      /* janelas */
      '.rt-jan .modal{max-width:760px}.rt-jan.rt-jan-org .modal{max-width:560px}'+
      '.rt-jan .modal-body{max-height:calc(100% - 20px);overflow:auto}'+
      '.rt-filtros{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:flex-end;margin-bottom:12px}'+
      '.rt-filtros label{display:flex;flex-direction:column;gap:4px;font-size:11px;color:var(--muted);min-width:0}'+
      '.rt-filtros select,.rt-filtros input{min-height:32px;font-size:13px;max-width:100%}.rt-filtros input[type=number]{width:80px}'+
      '.rt-num{display:flex;flex-wrap:wrap;gap:8px 18px;margin:4px 0 12px;font-size:12px;color:var(--muted)}.rt-num b{display:block;font-size:20px;color:var(--text);font-weight:600;font-variant-numeric:lining-nums tabular-nums}.rt-num .par b{color:var(--warning,#d4a017)}'+
      '.rt-tab{width:100%;border-collapse:collapse;font-size:12px;margin-bottom:12px}.rt-tab th{text-align:left;font-size:10.5px;font-weight:500;color:var(--muted);padding:5px 6px;border-bottom:1px solid var(--border-soft,var(--border))}'+
      '.rt-tab td{padding:6px;border-bottom:1px solid color-mix(in srgb,var(--text) 6%,transparent);vertical-align:middle}.rt-tab td.n{text-align:right;font-variant-numeric:lining-nums tabular-nums;white-space:nowrap}'+
      '.rt-tab tr[data-rt-filtro]{cursor:pointer}.rt-tab tr[data-rt-filtro]:hover td{background:color-mix(in srgb,var(--gold) 6%,transparent)}.rt-tab tr.active td{background:color-mix(in srgb,var(--gold) 12%,transparent)}'+
      '.rt-tab .par{color:var(--warning,#d4a017);font-weight:600}'+
      '.rt-bar{height:6px;border-radius:6px;background:color-mix(in srgb,var(--text) 7%,transparent);overflow:hidden;min-width:60px}.rt-bar i{display:block;height:100%;background:var(--gold);border-radius:inherit}'+
      '.rt-sec{font-size:12px;font-weight:700;color:var(--text);margin:14px 0 6px}'+
      '.rt-lista a{color:var(--gold);text-decoration:none}.rt-lista a:hover{text-decoration:underline}'+
      '.rt-org-li{display:flex;align-items:center;gap:6px;padding:5px 0;border-bottom:1px solid color-mix(in srgb,var(--text) 6%,transparent)}.rt-org-li input{flex:1;min-width:0;min-height:32px;font-size:13px}'+
      '.rt-org-novo{display:flex;gap:6px;margin-top:10px}.rt-org-novo input{flex:1;min-width:0;min-height:32px;font-size:13px}'+
      '@media(max-width:600px){.rt-tab .rt-col-bar{display:none}.rt-tab{font-size:11.5px}}';
    document.head.appendChild(st);
  }

  /* ---------- carregar ---------- */
  async function carregar(){
    var p=proc();if(!p||!sb())return;
    var id=p.id;S.proc=id;S.carregando=true;S.erro=null;desenhar();
    try{
      var r=await sb().rpc('roteiro_do_processo',{p_processo:id});
      if(S.proc!==id)return;
      if(r.error)throw r.error;
      S.dados=r.data;if(r.data&&r.data.ok===false)S.erro=r.data.erro||'não foi possível ler o passo a passo';
    }catch(e){if(S.proc!==id)return;S.dados=null;S.erro='Não consegui ler o passo a passo da tese: '+erroTxt(e);}
    S.carregando=false;desenhar();
  }

  function caixa(){
    var lista=document.getElementById('checklistList');if(!lista)return null;
    var c=document.getElementById('rtCaixa');
    if(!c){
      c=document.createElement('div');c.id='rtCaixa';c.className='rt-caixa';
      lista.parentNode.insertBefore(c,lista);
      var t=document.createElement('div');t.className='rt-outras';t.id='rtOutras';t.textContent='Outras listas';
      lista.parentNode.insertBefore(t,lista);
      c.addEventListener('click',clique);
    }
    return c;
  }

  function desenhar(){
    css();var c=caixa();if(!c)return;
    var outras=document.getElementById('rtOutras'),lista=document.getElementById('checklistList');
    if(outras)outras.hidden=!(lista&&lista.querySelector('.checklist-bloco'));
    if(S.carregando&&!S.dados){c.innerHTML='<div class="rt-aviso">Carregando o passo a passo da tese…</div>';return;}
    if(S.erro){c.innerHTML='<div class="rt-erro" role="alert">'+esc(S.erro)+'</div><div class="rt-acoes"><button type="button" class="rt-b" data-rt="recarregar">Tentar de novo</button></div>';return;}
    var d=S.dados;if(!d||!d.ok){c.innerHTML='';return;}
    var passos=d.passos||[];
    var feitos=passos.filter(function(x){return x.feito;}).length,total=passos.length;
    var atual=passos.find(function(x){return x.id===d.atual_id;});
    var nd=dias(d.desde);
    var nomeRot=d.roteiro==='tese'?('Passo a passo da tese'+(d.sigla?' <small>'+esc(d.sigla)+'</small>':'')):'Passo a passo <small>roteiro geral'+(d.tese?' · '+esc(d.tese)+' ainda sem roteiro próprio':'')+'</small>';
    var h='<div class="rt-cab"><span class="rt-tit">'+nomeRot+'</span><span class="rt-prog">'+feitos+' de '+total+' passos</span></div>';
    if(!total){
      h+='<div class="rt-aviso">Ainda não há passos neste roteiro.'+(d.pode_editar?' Use "Organizar o passo a passo" para criar.':' Peça ao Dr. Victor para criar.')+'</div>';
    }else{
      h+='<div class="rt-barra"><i style="width:'+Math.round(feitos*100/total)+'%"></i></div>';
      h+=atual?'<div class="rt-agora">Agora: <b>'+esc(atual.nome)+'</b> · '+(nd>=DIAS_PARADO?'<span class="rt-par">há '+nDias(nd)+'</span>':'há '+nDias(nd))+'</div>'
              :'<div class="rt-agora"><b>Todos os passos marcados.</b></div>';
      h+=passos.map(function(x){
        var on=!!x.feito,eh=atual&&x.id===atual.id;
        var meta=on?('marcado por '+esc(primeiro(x.marcado_por)||'alguém')+' em '+dm(x.marcado_em)):(x.desmarcado&&x.marcado_por?('desmarcado por '+esc(primeiro(x.marcado_por))+' em '+dm(x.marcado_em)):'');
        var conf=S.confirmar===x.id?'<div class="rt-conf">Desmarcar este passo? <button type="button" class="rt-b perigo" data-rt="desmarcar-sim" data-id="'+esc(x.id)+'">Desmarcar</button><button type="button" class="rt-b" data-rt="desmarcar-nao">Cancelar</button></div>':'';
        return '<div class="rt-item'+(on?' on':'')+(eh?' atual':'')+'" data-rt-item="'+esc(x.id)+'">'+
          '<button type="button" class="rt-ck'+(on?' on':'')+'" data-rt="marcar" data-id="'+esc(x.id)+'" aria-pressed="'+on+'" aria-label="'+(on?'Desmarcar: ':'Marcar como feito: ')+esc(x.nome)+'"'+(d.pode_marcar&&!S.salvando?'':' disabled')+'>'+(on?'<svg width="11" height="11" viewBox="0 0 24 24" fill="none"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>':'')+'</button>'+
          '<span class="rt-txt"><span class="rt-nome">'+esc(x.nome)+'</span>'+(eh?'<span class="rt-selo">passo atual</span>':'')+(meta?'<span class="rt-meta">'+meta+'</span>':'')+conf+'</span></div>';
      }).join('');
    }
    if(S.ultimoFeito&&S.ultimoFeito.proc===d.processo_id&&window.SagaFichaPasso&&SagaFichaPasso.abrir){
      h+='<div class="rt-feito" role="status">Feito: '+esc(S.ultimoFeito.nome)+'. <button type="button" class="rt-b" data-rt="passo">+ Registrar o próximo passo</button></div>';
    }
    if(!d.pode_marcar&&total)h+='<div class="rt-aviso">'+(typeof state!=='undefined'&&state&&state.travaJur?'Processo no Jurídico: só o Dr. Victor e a Hevelyn marcam os passos.':'Você vê o passo a passo, mas não pode marcar (é preciso poder alterar processos).')+'</div>';
    h+='<div class="rt-acoes"><button type="button" class="rt-b" data-rt="painel">Onde estão os processos desta tese</button>'+(d.pode_editar?'<button type="button" class="rt-b" data-rt="organizar">Organizar o passo a passo</button>':'')+'</div>';
    c.innerHTML=h;
  }

  async function marcar(id,feito){
    var d=S.dados,p=proc();if(!d||!p||S.salvando)return;
    var passo=(d.passos||[]).find(function(x){return x.id===id;});if(!passo)return;
    S.salvando=true;S.confirmar=null;
    var antes=JSON.stringify(d.passos);passo.feito=feito;desenhar();
    try{
      var r=await sb().rpc('roteiro_marcar',{p_processo:p.id,p_passo:id,p_feito:feito});
      if(r.error)throw r.error;
      S.ultimoFeito=feito?{proc:p.id,nome:passo.nome}:null;
      S.salvando=false;await carregar();
      toast(feito?'Passo marcado: '+esc(passo.nome)+'.':'Passo desmarcado: '+esc(passo.nome)+'.','success');
    }catch(e){
      d.passos=JSON.parse(antes);S.salvando=false;desenhar();
      toast('Não consegui '+(feito?'marcar':'desmarcar')+' o passo: '+esc(erroTxt(e)),'error');
    }
  }

  function clique(ev){
    var b=ev.target.closest('[data-rt]');if(!b)return;
    var k=b.dataset.rt,d=S.dados;
    if(k==='recarregar'){carregar();return;}
    if(k==='marcar'){var x=(d.passos||[]).find(function(y){return y.id===b.dataset.id;});if(!x)return;
      if(x.feito){S.confirmar=x.id;desenhar();var s=document.querySelector('[data-rt="desmarcar-nao"]');if(s)s.focus();}else marcar(x.id,true);return;}
    if(k==='desmarcar-sim'){marcar(b.dataset.id,false);return;}
    if(k==='desmarcar-nao'){S.confirmar=null;desenhar();return;}
    if(k==='passo'){var u=S.ultimoFeito;S.ultimoFeito=null;desenhar();
      if(u&&window.SagaFichaPasso)SagaFichaPasso.abrir({origem:'roteiro',titulo:'Passo concluído: e agora?',subHtml:'Você marcou o passo <b>'+esc(u.nome)+'</b>. Diga o que foi feito (o próximo passo é opcional).',feito:'Passo concluído: '+u.nome+'.'});return;}
    if(k==='painel'){abrirPainel();return;}
    if(k==='organizar'){abrirOrganizar(teseDoProc());return;}
  }

  /* ---------- janelas (mesmo formato .modal-overlay da ficha; no meio da tela) ---------- */
  function janela(id,classe,titulo,sub){
    var m=document.getElementById(id);
    if(!m){
      m=document.createElement('div');m.className='modal-overlay rt-jan '+(classe||'');m.id=id;
      m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
      m.innerHTML='<div class="modal"><div class="modal-head"><div class="modal-title-stack"><h3></h3><p></p></div><button class="modal-close" type="button" data-rt-fechar aria-label="Fechar">✕</button></div><div class="modal-body"></div></div>';
      document.body.appendChild(m);
      m.addEventListener('click',function(ev){if(ev.target===m||ev.target.closest('[data-rt-fechar]'))m.classList.remove('open');});
      m.addEventListener('keydown',function(ev){if(ev.key==='Escape'){ev.stopPropagation();m.classList.remove('open');}});
    }
    m.querySelector('h3').textContent=titulo;m.querySelector('.modal-title-stack p').textContent=sub||'';
    m.classList.add('open');
    return m.querySelector('.modal-body');
  }

  var P={tese:null,fase:'',dias:DIAS_PARADO,passo:null,resp:null,soParados:false,teses:null,pag:null,dados:null};
  async function teses(){
    if(P.teses)return P.teses;
    var r=await sb().rpc('roteiro_teses');if(r.error)throw r.error;P.teses=r.data||[];return P.teses;
  }
  function carregarPaginacao(){
    return new Promise(function(ok){
      if(window.SagaPaginacao)return ok();
      var v=(document.querySelector('script[src*="saga_ficha_listas.js"]')||{}).src||'';var q=(v.split('?')[1]||'');
      var s=document.createElement('script');s.src='saga_paginacao.js'+(q?'?'+q:'');s.onload=function(){ok();};s.onerror=function(){ok();};document.head.appendChild(s);
    });
  }
  async function abrirPainel(){
    var p=proc();
    P.tese=teseDoProc()||P.tese;P.passo=null;P.resp=null;P.soParados=false;
    var corpo=janela('rtPainel','','Onde estão os processos','Em que passo cada processo está, quantos estão parados e com quem. Só processos ativos.');
    corpo.innerHTML='<div class="rt-aviso">Carregando…</div>';
    try{await Promise.all([teses(),carregarPaginacao()]);}catch(e){corpo.innerHTML='<div class="rt-erro" role="alert">Não consegui ler as teses: '+esc(erroTxt(e))+'</div>';return;}
    if(!P.tese){var pss=P.teses.find(function(t){return t.sigla==='PSS';});P.tese=pss?pss.id:(P.teses[0]&&P.teses[0].id);}
    if(window.SagaPaginacao&&!P.pag)P.pag=SagaPaginacao.criar({tela:'roteiro-painel',padrao:10,rotulo:'processos',aoMudar:function(){listar();}});
    corpo.innerHTML='<div class="rt-filtros">'+
      '<label>Tese<select id="rtPTese">'+P.teses.map(function(t){return '<option value="'+esc(t.id)+'"'+(t.id===P.tese?' selected':'')+'>'+esc(t.nome)+(t.sigla?' ('+esc(t.sigla)+')':'')+(t.passos?'':' · roteiro geral')+'</option>';}).join('')+'</select></label>'+
      '<label>Fase<select id="rtPFase"><option value="">Captação e Jurídico</option><option value="captacao"'+(P.fase==='captacao'?' selected':'')+'>Captação</option><option value="juridico"'+(P.fase==='juridico'?' selected':'')+'>Jurídico</option></select></label>'+
      '<label>Parado há mais de<span style="display:flex;align-items:center;gap:6px"><input id="rtPDias" type="number" min="1" max="999" inputmode="numeric" value="'+P.dias+'"> dias</span></label>'+
      '</div><div id="rtPRes"></div><div id="rtPLista" class="rt-lista"></div>';
    var on=function(id,fn){var el=document.getElementById(id);if(el)el.addEventListener('change',fn);};
    on('rtPTese',function(e){P.tese=e.target.value;P.passo=null;P.resp=null;resumo();});
    on('rtPFase',function(e){P.fase=e.target.value;resumo();});
    on('rtPDias',function(e){var n=parseInt(e.target.value,10);P.dias=n>0?Math.min(n,999):DIAS_PARADO;resumo();});
    document.getElementById('rtPRes').addEventListener('click',function(ev){
      var tr=ev.target.closest('[data-rt-filtro]');if(!tr)return;
      var f=tr.dataset.rtFiltro,v=tr.dataset.v||null;
      if(f==='passo'){P.passo=(P.passo===v&&!P.soParados)?null:v;P.resp=null;P.soParados=false;}
      else if(f==='parados'){P.passo=v;P.resp=null;P.soParados=true;}
      else if(f==='resp'){P.resp=P.resp===v?null:v;P.passo=null;P.soParados=false;}
      desenharResumo();if(P.pag)P.pag.inicio();listar();
    });
    resumo();
  }
  async function resumo(){
    var el=document.getElementById('rtPRes');if(!el)return;
    el.innerHTML='<div class="rt-aviso">Contando os processos…</div>';document.getElementById('rtPLista').innerHTML='';
    try{
      var r=await sb().rpc('roteiro_painel',{p_tese:P.tese,p_fase:P.fase||null,p_dias:P.dias,p_so_ativos:true});
      if(r.error)throw r.error;P.dados=r.data;
    }catch(e){P.dados=null;el.innerHTML='<div class="rt-erro" role="alert">Não consegui contar os processos: '+esc(erroTxt(e))+'</div>';return;}
    desenharResumo();if(P.pag)P.pag.inicio();listar();
  }
  function desenharResumo(){
    var el=document.getElementById('rtPRes'),d=P.dados;if(!el||!d)return;
    var max=Math.max.apply(null,[1].concat((d.passos||[]).map(function(x){return x.n;})));
    var h='<div class="rt-num"><span><b>'+num(d.total)+'</b>processos</span><span class="par"><b>'+num(d.parados_total)+'</b>parados há mais de '+nDias(P.dias)+'</span><span><b>'+num(d.concluidos)+'</b>com todos os passos</span></div>';
    if(d.roteiro==='geral')h+='<div class="rt-aviso" style="margin:-4px 0 10px">Esta tese ainda usa o roteiro geral.</div>';
    h+='<table class="rt-tab"><thead><tr><th>Passo em que está</th><th class="rt-col-bar"></th><th style="text-align:right">Processos</th><th style="text-align:right">Parados</th></tr></thead><tbody>'+
      (d.passos||[]).map(function(x){return '<tr data-rt-filtro="passo" data-v="'+esc(x.id)+'"'+(P.passo===x.id&&!P.soParados?' class="active"':'')+'><td>'+esc(x.nome)+'</td><td class="rt-col-bar"><div class="rt-bar"><i style="width:'+Math.round(x.n*100/max)+'%"></i></div></td><td class="n">'+num(x.n)+'</td>'+
        '<td class="n">'+(x.parados?'<span class="par" data-rt-filtro="parados" data-v="'+esc(x.id)+'" title="Ver só os parados">'+num(x.parados)+'</span>':'0')+'</td></tr>';}).join('')+'</tbody></table>';
    if((d.responsaveis||[]).length){
      h+='<div class="rt-sec">Por responsável (processos ainda com passos a fazer)</div><table class="rt-tab"><thead><tr><th>Responsável</th><th style="text-align:right">Processos</th><th style="text-align:right">Parados</th></tr></thead><tbody>'+
        d.responsaveis.map(function(x){var v=x.id||'';return '<tr data-rt-filtro="resp" data-v="'+esc(v)+'"'+(P.resp!==null&&P.resp===v?' class="active"':'')+'><td>'+esc(x.nome)+'</td><td class="n">'+num(x.n)+'</td><td class="n'+(x.parados?' par':'')+'">'+num(x.parados)+'</td></tr>';}).join('')+'</tbody></table>';
    }
    el.innerHTML=h;
  }
  async function listar(){
    var el=document.getElementById('rtPLista');if(!el||!P.dados)return;
    var titulo=P.passo?((P.soParados?'Parados em ':'Em ')+'"'+((P.dados.passos||[]).find(function(x){return x.id===P.passo;})||{}).nome+'"')
      :(P.resp!==null?'De '+(((P.dados.responsaveis||[]).find(function(x){return (x.id||'')===P.resp;})||{}).nome||''):'Todos com passos a fazer (os parados há mais tempo primeiro)');
    el.innerHTML='<div class="rt-sec">'+esc(titulo)+'</div><div class="rt-aviso">Carregando…</div>';
    var lim=P.pag?P.pag.quantos():50,off=P.pag?P.pag.offset():0;
    try{
      var args={p_tese:P.tese,p_passo:P.passo,p_fase:P.fase||null,p_dias:P.dias,p_so_parados:P.soParados,p_so_ativos:true,p_limite:Math.min(lim,500),p_offset:off};
      if(P.resp!==null&&P.resp!=='')args.p_responsavel=P.resp;
      var r=await sb().rpc('roteiro_painel_lista',args);if(r.error)throw r.error;
      var d=r.data||{},itens=d.itens||[];
      if(P.resp===''){itens=itens.filter(function(x){return !x.responsavel;});}
      var h='<div class="rt-sec">'+esc(titulo)+'</div>';
      if(!itens.length)h+='<div class="rt-aviso">Nenhum processo aqui.</div>';
      else h+='<table class="rt-tab"><thead><tr><th>Processo</th><th>Passo</th><th>Responsável</th><th style="text-align:right">No passo há</th></tr></thead><tbody>'+itens.map(function(x){
        var link='ficha_cliente_padrao_metalico_FINAL.html?pessoa_id='+encodeURIComponent(x.pessoa_id||'')+'&processo_id='+encodeURIComponent(x.processo_id);
        return '<tr><td><a href="'+esc(link)+'">'+esc(x.codigo||'processo')+'</a><span class="rt-meta">'+esc(x.cliente||'')+(x.fase?' · '+(x.fase==='juridico'?'Jurídico':'Captação'):'')+'</span></td><td>'+esc(x.passo||'')+'</td><td>'+esc(primeiro(x.responsavel)||'sem responsável')+'</td><td class="n'+(x.dias>=P.dias?' par':'')+'">'+nDias(x.dias)+'</td></tr>';}).join('')+'</tbody></table>';
      el.innerHTML=h+'<div id="rtPPag"></div>';
      if(P.pag){P.pag.total(d.total||0);P.pag.render(document.getElementById('rtPPag'));}
    }catch(e){el.innerHTML='<div class="rt-sec">'+esc(titulo)+'</div><div class="rt-erro" role="alert">Não consegui ler a lista: '+esc(erroTxt(e))+'</div>';}
  }

  /* ---------- organizar (só o administrador geral) ---------- */
  var O={tese:null,passos:[],tirados:false,salvando:false};
  async function abrirOrganizar(teseId){
    O.tese=teseId||null;O.tirados=false;
    var corpo=janela('rtOrg','rt-jan-org','Organizar o passo a passo','O que aparece na ficha de cada processo da tese. Tirar um passo só o esconde: o que já foi marcado fica guardado.');
    corpo.innerHTML='<div class="rt-aviso">Carregando…</div>';
    try{await teses();}catch(e){corpo.innerHTML='<div class="rt-erro" role="alert">Não consegui ler as teses: '+esc(erroTxt(e))+'</div>';return;}
    corpo.innerHTML='<div class="rt-filtros"><label style="flex:1">Roteiro de<select id="rtOTese"><option value="">Roteiro geral (teses sem roteiro próprio)</option>'+
      P.teses.map(function(t){return '<option value="'+esc(t.id)+'"'+(t.id===O.tese?' selected':'')+'>'+esc(t.nome)+(t.sigla?' ('+esc(t.sigla)+')':'')+(t.passos?' · '+t.passos+' passos':' · usa o geral')+'</option>';}).join('')+'</select></label></div><div id="rtOCorpo"></div>';
    document.getElementById('rtOTese').addEventListener('change',function(e){O.tese=e.target.value||null;O.tirados=false;lerPassos();});
    document.getElementById('rtOCorpo').addEventListener('click',cliqueOrg);
    document.getElementById('rtOCorpo').addEventListener('keydown',function(ev){if(ev.key==='Enter'&&ev.target.id==='rtONovo'){ev.preventDefault();novoPasso();}});
    lerPassos();
  }
  async function lerPassos(){
    var el=document.getElementById('rtOCorpo');if(!el)return;
    el.innerHTML='<div class="rt-aviso">Carregando…</div>';
    var q=sb().from('tese_passos').select('id,nome,ordem,ativo,criado_em').order('ordem').order('criado_em');
    q=O.tese?q.eq('tese_id',O.tese):q.is('tese_id',null);
    var r=await q;
    if(r.error){el.innerHTML='<div class="rt-erro" role="alert">Não consegui ler os passos: '+esc(erroTxt(r.error))+'</div>';return;}
    O.passos=r.data||[];desenharOrg();
  }
  function desenharOrg(){
    var el=document.getElementById('rtOCorpo');if(!el)return;
    var at=O.passos.filter(function(x){return x.ativo;}),ti=O.passos.filter(function(x){return !x.ativo;});
    var dis=O.salvando?' disabled':'';
    var h='';
    if(O.tese&&!at.length)h+='<div class="rt-aviso" style="margin:0 0 10px">Esta tese usa o roteiro geral. <button type="button" class="rt-b" data-o="copiar"'+dis+'>Criar o roteiro próprio (começa com uma cópia do geral)</button></div>';
    h+=at.map(function(x,i){return '<div class="rt-org-li" data-o-id="'+esc(x.id)+'"><input type="text" maxlength="160" value="'+esc(x.nome)+'" aria-label="Nome do passo" data-o-nome>'+
      '<button type="button" class="rt-b" data-o="sub" title="Subir"'+(i===0?' disabled':dis)+'>▲</button><button type="button" class="rt-b" data-o="desce" title="Descer"'+(i===at.length-1?' disabled':dis)+'>▼</button>'+
      '<button type="button" class="rt-b perigo" data-o="tirar" title="Tirar da lista (o que já foi marcado fica guardado)"'+dis+'>✕</button></div>';}).join('');
    h+='<div class="rt-org-novo"><input id="rtONovo" type="text" maxlength="160" placeholder="Novo passo, ex.: Citação da União"><button type="button" class="rt-b" data-o="novo"'+dis+'>+ Pôr na lista</button></div>';
    h+='<div class="rt-aviso">Mudou um nome? Ele grava ao sair do campo.</div>';
    if(ti.length){h+='<div class="rt-acoes"><button type="button" class="rt-b" data-o="vertirados">'+(O.tirados?'Esconder os tirados da lista':'Ver os tirados da lista ('+ti.length+')')+'</button></div>';
      if(O.tirados)h+=ti.map(function(x){return '<div class="rt-org-li"><span style="flex:1;color:var(--muted)">'+esc(x.nome)+'</span><button type="button" class="rt-b" data-o="voltar" data-id="'+esc(x.id)+'"'+dis+'>Voltar para a lista</button></div>';}).join('');}
    el.innerHTML=h;
    el.querySelectorAll('[data-o-nome]').forEach(function(inp){inp.addEventListener('change',function(){var id=inp.closest('[data-o-id]').dataset.oId,x=O.passos.find(function(y){return y.id===id;});var n=inp.value.trim();if(!x||!n||n===x.nome){inp.value=x?x.nome:'';return;}salvar(id,n,true,'Passo renomeado.');});});
  }
  async function salvar(id,nome,ativo,msg){
    O.salvando=true;desenharOrg();
    try{var r=await sb().rpc('roteiro_passo_salvar',{p_id:id,p_tese:O.tese,p_nome:nome,p_ativo:ativo});if(r.error)throw r.error;if(msg)toast(msg,'success');}
    catch(e){toast('Não consegui salvar: '+esc(erroTxt(e)),'error');}
    O.salvando=false;P.teses=null;await lerPassos();posMudanca();
  }
  async function ordenar(ids){
    O.salvando=true;desenharOrg();
    try{var r=await sb().rpc('roteiro_passos_ordenar',{p_ids:ids});if(r.error)throw r.error;}catch(e){toast('Não consegui mudar a ordem: '+esc(erroTxt(e)),'error');}
    O.salvando=false;await lerPassos();posMudanca();
  }
  function novoPasso(){var i=document.getElementById('rtONovo');var n=i&&i.value.trim();if(!n){if(i)i.focus();return;}salvar(null,n,true,'"'+esc(n)+'" entrou no passo a passo.');}
  async function cliqueOrg(ev){
    var b=ev.target.closest('[data-o]');if(!b||b.disabled)return;
    var k=b.dataset.o,li=b.closest('[data-o-id]'),id=li&&li.dataset.oId;
    var at=O.passos.filter(function(x){return x.ativo;}).map(function(x){return x.id;});
    if(k==='novo'){novoPasso();return;}
    if(k==='vertirados'){O.tirados=!O.tirados;desenharOrg();return;}
    if(k==='voltar'){var t=O.passos.find(function(x){return x.id===b.dataset.id;});if(t)salvar(t.id,t.nome,true,'Passo de volta na lista.');return;}
    if(k==='tirar'){var x=O.passos.find(function(y){return y.id===id;});if(x)salvar(x.id,x.nome,false,'Passo tirado da lista (o que já foi marcado fica guardado).');return;}
    if(k==='sub'||k==='desce'){var i=at.indexOf(id),j=i+(k==='sub'?-1:1);if(i<0||j<0||j>=at.length)return;var t2=at[i];at[i]=at[j];at[j]=t2;ordenar(at);return;}
    if(k==='copiar'){
      O.salvando=true;desenharOrg();
      try{
        var r=await sb().from('tese_passos').select('nome').is('tese_id',null).eq('ativo',true).order('ordem');if(r.error)throw r.error;
        for(var n=0;n<(r.data||[]).length;n++){var s=await sb().rpc('roteiro_passo_salvar',{p_id:null,p_tese:O.tese,p_nome:r.data[n].nome,p_ativo:true});if(s.error)throw s.error;}
        toast('Roteiro próprio criado. Agora ajuste os passos desta tese.','success');
      }catch(e){toast('Não consegui criar o roteiro: '+esc(erroTxt(e)),'error');}
      O.salvando=false;P.teses=null;await lerPassos();posMudanca();
    }
  }
  function posMudanca(){var sel=document.getElementById('rtOTese');if(sel){teses().then(function(){var v=sel.value;sel.innerHTML='<option value="">Roteiro geral (teses sem roteiro próprio)</option>'+P.teses.map(function(t){return '<option value="'+esc(t.id)+'"'+(t.id===v?' selected':'')+'>'+esc(t.nome)+(t.sigla?' ('+esc(t.sigla)+')':'')+(t.passos?' · '+t.passos+' passos':' · usa o geral')+'</option>';}).join('');}).catch(function(){});}carregar();}

  /* ---------- ganchos na ficha ---------- */
  function ligar(){
    if(typeof window.renderChecklists==='function'&&!window.renderChecklists.__rt){
      var orig=window.renderChecklists;
      var novo=function(){var r=orig.apply(this,arguments);try{var p=proc();if(p&&p.id!==S.proc){S.dados=null;S.confirmar=null;S.ultimoFeito=null;carregar();}else desenhar();}catch(e){}return r;};
      novo.__rt=true;window.renderChecklists=novo;
    }
    if(proc())carregar();
  }
  window.SagaFichaListas={atualizar:carregar,desenhar:desenhar,painel:abrirPainel,organizar:abrirOrganizar,_S:S};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ligar);else ligar();
})();
