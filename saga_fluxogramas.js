/* =====================================================================
   SAGA · Fluxogramas (25/12/2026, Dr. Victor; T37 etapa 1; bloco 687)
   Gestão > Fluxogramas (fluxogramas.html). Lista (?sem id) e editor (?id=<uuid>).
   Desenho PRÓPRIO em SVG (sem biblioteca de fora): caixas, decisões (losango), início/fim, texto livre;
   setas em ângulo reto que acompanham as caixas, com rótulo (Sim/Não); arrastar, selecionar vários
   (Shift + clique ou Shift + arrastar no fundo), copiar/colar, desfazer/refazer, zoom, grade com ímã,
   cores do tema. Salvar = versão nova (fluxograma_salvar; recusa se outra pessoa salvou antes).
   Ver: todos veem os publicados (regra no banco); editar: administrador e fluxogramas.editar.
   Celular (< 900 px): só leitura (arrastar a vista e pinça para zoom).
   Exportar: PNG no navegador e PDF pelo SagaPdf. Tirar da lista: só o administrador (não apaga).
   ===================================================================== */
(function(){
  'use strict';
  var NS='http://www.w3.org/2000/svg',GRADE=10;
  // cores: só variáveis do tema (o color-mix acompanha claro, escuro, Vidro e Preto e branco)
  var CORES=[
    {n:'Neutra',f:'var(--panel-solid)',b:'var(--muted)'},
    {n:'Destaque',f:'color-mix(in srgb,var(--gold) 22%,var(--panel-solid))',b:'var(--gold)'},
    {n:'Verde',f:'color-mix(in srgb,var(--success,#16a34a) 22%,var(--panel-solid))',b:'var(--success,#16a34a)'},
    {n:'Amarela',f:'color-mix(in srgb,var(--warning,#d9a400) 24%,var(--panel-solid))',b:'var(--warning,#d9a400)'},
    {n:'Vermelha',f:'color-mix(in srgb,var(--danger,#e5484d) 22%,var(--panel-solid))',b:'var(--danger,#e5484d)'},
    {n:'Azul',f:'color-mix(in srgb,#4a8fe0 22%,var(--panel-solid))',b:'color-mix(in srgb,#4a8fe0 80%,var(--text))'}
  ];
  // cores fixas do PDF (página branca)
  var CORES_PDF=[['#ffffff','#7a8494'],['#f6ecd6','#a07a2c'],['#dcefe2','#2f8a52'],['#fbefcf','#b5860b'],['#f8dddd','#c0392b'],['#dde9f8','#2f6fb5']];
  var TIPOS={caixa:{n:'Caixa',w:160,h:60,txt:'Nova etapa'},decisao:{n:'Decisão',w:180,h:100,txt:'Pergunta?'},inicio:{n:'Início/fim',w:160,h:48,txt:'Início'},texto:{n:'Texto',w:180,h:44,txt:'Anotação'}};
  var PADRAO={busca:'',sit:'',tese:'',tirados:''};
  var L={itens:[],pode:false,admin:false,f:Object.assign({},PADRAO),pag:null,teses:[]};
  var E=null; // editor

  function $(id){return document.getElementById(id);}
  function esc(v){return window.sagaEsc?window.sagaEsc(v==null?'':String(v)):String(v==null?'':v).replace(/[&<>"'`]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;'}[c];});}
  function semAcento(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
  function erroTxt(e){return window.sagaErroBanco?window.sagaErroBanco(e):((e&&e.message)||String(e));}
  function toast(msg,tipo){var w=$('toastWrap');if(!w)return;var t=document.createElement('div');t.className='toast '+(tipo||'');t.textContent=msg;w.appendChild(t);setTimeout(function(){t.remove();},5200);}
  function dataHoraBr(d){if(!d)return '';try{var x=new Date(d);return x.toLocaleDateString('pt-BR',{timeZone:'America/Maceio'})+' '+x.toLocaleTimeString('pt-BR',{timeZone:'America/Maceio',hour:'2-digit',minute:'2-digit'});}catch(e){return '';}}
  function el(n,a){var e=document.createElementNS(NS,n);for(var k in a)if(a[k]!=null)e.setAttribute(k,a[k]);return e;}
  function celular(){return window.matchMedia('(max-width:899px)').matches;}
  function selo(s){return '<span class="fx-selo fx-s-'+esc(s)+'">'+esc({publicado:'Publicado',rascunho:'Rascunho',modelo:'Modelo',tirado:'Tirado da lista'}[s]||s)+'</span>';}
  function vazioDoc(){return {v:1,nos:[],ligs:[]};}
  function normDoc(c){
    c=c&&typeof c==='object'?c:{};
    var nos=Array.isArray(c.nos)?c.nos:[],ligs=Array.isArray(c.ligs)?c.ligs:[];
    nos=nos.filter(function(n){return n&&n.id!=null;}).map(function(n){var t=TIPOS[n.t]?n.t:'caixa';return {id:String(n.id),t:t,x:+n.x||0,y:+n.y||0,w:Math.max(40,+n.w||TIPOS[t].w),h:Math.max(24,+n.h||TIPOS[t].h),txt:String(n.txt==null?'':n.txt).slice(0,400),c:Math.min(CORES.length-1,Math.max(0,+n.c||0)),link:n.link?String(n.link).trim().slice(0,500):undefined};});
    var ids={};nos.forEach(function(n){ids[n.id]=1;});
    ligs=ligs.filter(function(l){return l&&ids[l.de]&&ids[l.para]&&l.de!==l.para;}).map(function(l,i){return {id:String(l.id||('l'+i)),de:String(l.de),para:String(l.para),txt:String(l.txt||'').slice(0,60)};});
    return {v:1,nos:nos,ligs:ligs};
  }

  // ---------- desenho compartilhado (editor, miniatura, exportação) ----------
  function centro(n){return {x:n.x+n.w/2,y:n.y+n.h/2};}
  function ponta(n,o){
    var c=centro(n),dx=o.x-c.x,dy=o.y-c.y;
    if(n.t==='decisao'){ // losango: as pontas
      if(Math.abs(dx)*n.h>Math.abs(dy)*n.w)return {x:c.x+(dx<0?-1:1)*n.w/2,y:c.y,lado:'h'};
      return {x:c.x,y:c.y+(dy<0?-1:1)*n.h/2,lado:'v'};
    }
    if(Math.abs(dx)*n.h>Math.abs(dy)*n.w)return {x:c.x+(dx<0?-1:1)*n.w/2,y:c.y,lado:'h'};
    return {x:c.x,y:c.y+(dy<0?-1:1)*n.h/2,lado:'v'};
  }
  function caminho(a,b){
    var p=ponta(a,centro(b)),q=ponta(b,centro(a));
    if(p.lado==='v'&&q.lado==='v'){var my=(p.y+q.y)/2;return {d:'M'+p.x+' '+p.y+'V'+my+'H'+q.x+'V'+q.y,m:{x:(p.x+q.x)/2,y:my}};}
    if(p.lado==='h'&&q.lado==='h'){var mx=(p.x+q.x)/2;return {d:'M'+p.x+' '+p.y+'H'+mx+'V'+q.y+'H'+q.x,m:{x:mx,y:(p.y+q.y)/2}};}
    if(p.lado==='h')return {d:'M'+p.x+' '+p.y+'H'+q.x+'V'+q.y,m:{x:(p.x+q.x)/2,y:p.y}};
    return {d:'M'+p.x+' '+p.y+'V'+q.y+'H'+q.x,m:{x:p.x,y:(p.y+q.y)/2}};
  }
  function quebrar(t,max){
    var linhas=[];String(t||'').split('\n').forEach(function(par){
      var pal=par.split(/\s+/).filter(Boolean),a='';
      if(!pal.length){linhas.push('');return;}
      pal.forEach(function(w){
        while(w.length>max){if(a){linhas.push(a);a='';}linhas.push(w.slice(0,max));w=w.slice(max);}
        if((a+' '+w).trim().length>max&&a){linhas.push(a);a=w;}else a=(a+' '+w).trim();
      });
      if(a)linhas.push(a);
    });
    return linhas.slice(0,8);
  }
  function forma(n,f,b){
    var a={class:'fx-f',fill:f,stroke:b};
    if(n.t==='decisao'){a.points=(n.w/2)+',0 '+n.w+','+(n.h/2)+' '+(n.w/2)+','+n.h+' 0,'+(n.h/2);return el('polygon',a);}
    a.width=n.w;a.height=n.h;
    if(n.t==='inicio')a.rx=n.h/2;
    else if(n.t==='texto'){a.rx=6;a.fill='transparent';a.stroke='transparent';}
    else a.rx=10;
    return el('rect',a);
  }
  function maxLetras(n){return Math.max(6,Math.floor((n.t==='decisao'?n.w*0.58:n.w-18)/8.2));}
  // a caixa cresce para caber o texto (nunca encolhe sozinha)
  function caber(n){var l=quebrar(n.txt,maxLetras(n)).length,need=l*16+(n.t==='decisao'?40:16);if(n.h<need)n.h=Math.ceil(need/GRADE)*GRADE;}
  function grupoNo(n,opc){
    opc=opc||{};
    var cor=opc.pdf?{f:CORES_PDF[n.c][0],b:CORES_PDF[n.c][1]}:CORES[n.c];
    var g=el('g',{class:'fx-no','data-id':n.id,transform:'translate('+n.x+' '+n.y+')'});
    g.appendChild(forma(n,cor.f,cor.b));
    var max=maxLetras(n);
    var ls=quebrar(n.txt,max);
    ls.forEach(function(s,i){
      var t=el('text',{x:n.w/2,y:n.h/2+(i-(ls.length-1)/2)*16+4,'text-anchor':'middle'});
      t.textContent=s;
      if(n.t==='texto'){t.setAttribute('font-style','italic');t.style.fontWeight='500';}
      if(opc.pdf){t.setAttribute('fill','#1d2430');t.setAttribute('font-family','Arial, sans-serif');t.setAttribute('font-size','13');t.setAttribute('font-weight',n.t==='texto'?'500':'600');}
      g.appendChild(t);
    });
    return g;
  }
  function grupoLig(l,a,b,opc){
    opc=opc||{};
    var c=caminho(a,b),g=el('g',{class:'fx-lig','data-lig':l.id});
    var p=el('path',{class:'fx-l',d:c.d,'marker-end':opc.pdf?'url(#fxSetaPdf)':(opc.sel?'url(#fxSetaSel)':'url(#fxSeta)')});
    if(opc.pdf){p.setAttribute('stroke','#5b6472');p.setAttribute('stroke-width','1.6');p.setAttribute('fill','none');}
    g.appendChild(p);
    if(!opc.pdf&&!opc.mini)g.appendChild(el('path',{class:'fx-toque',d:c.d}));
    if(l.txt&&!opc.mini){
      var t=el('text',{x:c.m.x+6,y:c.m.y-6});t.textContent=l.txt;
      if(opc.pdf){t.setAttribute('fill','#1d2430');t.setAttribute('font-family','Arial, sans-serif');t.setAttribute('font-size','12');t.setAttribute('font-weight','700');t.setAttribute('stroke','#ffffff');t.setAttribute('stroke-width','4');t.setAttribute('paint-order','stroke');}
      g.appendChild(t);
    }
    return g;
  }
  function defs(pdf){
    var d=el('defs',{});
    [['fxSeta','var(--muted)'],['fxSetaSel','var(--gold)'],['fxSetaPdf','#5b6472']].forEach(function(m){
      if(pdf&&m[0]!=='fxSetaPdf')return;
      var mk=el('marker',{id:m[0],viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:8,markerHeight:8,orient:'auto-start-reverse'});
      var p=el('path',{d:'M0 0L10 5L0 10z'});p.style.fill=m[1];mk.appendChild(p);d.appendChild(mk);
    });
    return d;
  }
  function limites(doc){
    if(!doc.nos.length)return {x:0,y:0,w:400,h:240};
    var a=1e9,b=1e9,c=-1e9,d=-1e9;
    doc.nos.forEach(function(n){a=Math.min(a,n.x);b=Math.min(b,n.y);c=Math.max(c,n.x+n.w);d=Math.max(d,n.y+n.h);});
    return {x:a,y:b,w:c-a,h:d-b};
  }
  function porId(doc){var m={};doc.nos.forEach(function(n){m[n.id]=n;});return m;}
  function svgEstatico(doc,opc){ // miniatura e exportação
    opc=opc||{};var lim=limites(doc),pad=opc.pad==null?24:opc.pad;
    var s=el('svg',{xmlns:NS,viewBox:(lim.x-pad)+' '+(lim.y-pad)+' '+(lim.w+2*pad)+' '+(lim.h+2*pad),preserveAspectRatio:'xMidYMid meet','aria-hidden':opc.mini?'true':null});
    s.appendChild(defs(opc.pdf));
    if(opc.fundo)s.appendChild(el('rect',{x:lim.x-pad,y:lim.y-pad,width:lim.w+2*pad,height:lim.h+2*pad,fill:opc.fundo}));
    var m=porId(doc);
    doc.ligs.forEach(function(l){if(m[l.de]&&m[l.para])s.appendChild(grupoLig(l,m[l.de],m[l.para],opc));});
    doc.nos.forEach(function(n){s.appendChild(grupoNo(n,opc));});
    return {svg:s,lim:lim,pad:pad};
  }

  // =====================================================================
  //                              LISTA
  // =====================================================================
  async function carregarLista(){
    var r=await _sb.rpc('fluxogramas_listar',{p_busca:null,p_situacao:null,p_tese:null,p_tirados:L.f.tirados==='1',p_limite:500,p_offset:0});
    if(r.error){$('fxErro').innerHTML='<div class="erro-caixa"><b>Não deu para carregar os fluxogramas</b>'+esc(erroTxt(r.error))+'</div>';$('fxResumo').textContent='';$('fxGrade').innerHTML='';return;}
    $('fxErro').innerHTML='';
    var d=r.data||{};L.itens=d.itens||[];L.pode=!!d.pode_editar;L.admin=!!d.eh_admin;
    $('fxNovo').hidden=!L.pode;$('fxTirados').hidden=!L.admin;
    desenharLista();
  }
  function filtrados(){
    var f=L.f,b=semAcento(f.busca).split(/\s+/).filter(Boolean);
    return L.itens.filter(function(x){
      if(f.sit==='modelo'&&!x.modelo)return false;
      if(f.sit&&f.sit!=='modelo'&&x.situacao!==f.sit)return false;
      if(f.tese&&x.tese_id!==f.tese)return false;
      if(b.length){var alvo=semAcento((x.titulo||'')+' '+(x.descricao||'')+' '+(x.tese||''));if(!b.every(function(p){return alvo.indexOf(p)>=0;}))return false;}
      return true;
    });
  }
  function desenharLista(){
    var l=filtrados(),tem=!!(L.f.busca||L.f.sit||L.f.tese||L.f.tirados);
    $('fxLimpar').hidden=!tem;
    $('fxResumo').textContent=l.length===L.itens.length?(L.itens.length+(L.itens.length===1?' fluxograma':' fluxogramas')):('Mostrando '+l.length+' de '+L.itens.length);
    var g=$('fxGrade');
    if(!l.length){
      g.innerHTML='<div class="vazio"><b>'+(L.itens.length?'Nenhum fluxograma com esses filtros':'Nenhum fluxograma ainda')+'</b>'+(L.itens.length?'Tire algum filtro para ver os outros.':(L.pode?'Clique em "+ Novo fluxograma" para desenhar o primeiro.':'Quando um fluxograma for publicado, ele aparece aqui.'))+'</div>';
      $('fxPag').innerHTML='';return;
    }
    var parte=L.pag?L.pag.fatia(l):l;
    g.innerHTML='<div class="fx-grade">'+parte.map(function(x){
      var selos=(x.ativo===false?selo('tirado'):selo(x.situacao))+(x.modelo?selo('modelo'):'');
      return '<div class="fx-cartao" role="link" tabindex="0" data-id="'+esc(x.id)+'">'
        +'<div class="fx-mini" data-mini="'+esc(x.id)+'"></div>'
        +'<div class="fx-cartao-corpo"><b>'+esc(x.titulo)+'</b>'
        +(x.descricao?'<small>'+esc(x.descricao.length>140?x.descricao.slice(0,140)+'…':x.descricao)+'</small>':'')
        +'<div class="fx-selos">'+selos+(x.tese?'<span class="fx-selo">'+esc(x.tese)+'</span>':'')+'</div>'
        +'<small>'+esc(x.caixas||0)+' caixas · versão '+esc(x.versao)+' · '+esc(dataHoraBr(x.atualizado_em))+(x.atualizado_por?' · '+esc(window.sagaNomeExibicao?sagaNomeExibicao(x.atualizado_por):x.atualizado_por):'')+'</small>'
        +'</div></div>';
    }).join('')+'</div>';
    parte.forEach(function(x){
      var box=g.querySelector('[data-mini="'+x.id+'"]');if(!box)return;
      var doc=normDoc(x.conteudo);
      if(!doc.nos.length){box.innerHTML='<small style="color:var(--muted)">em branco</small>';return;}
      box.appendChild(window.SagaFluxoMapa?SagaFluxoMapa.estatico(doc,x.titulo,{mini:true,pad:18}).svg:svgEstatico(doc,{mini:true,pad:16}).svg);
    });
    if(L.pag)L.pag.render($('fxPag'));
  }
  function abrirFluxo(id,novaAba){var u='fluxogramas.html?id='+encodeURIComponent(id);if(novaAba)window.open(u,'_blank');else if(window.sagaIrPara)sagaIrPara(u);else location.href=u;}
  function mudouFiltro(){if(L.pag)L.pag.inicio();desenharLista();}
  function desenharFiltros(){$('fxBusca').value=L.f.busca;$('fxSit').value=L.f.sit;$('fxTese').value=L.f.tese;$('fxTirados').value=L.f.tirados;}
  async function carregarTeses(){
    var r=await _sb.from('teses').select('id,nome').eq('ativo',true).order('nome');
    L.teses=(r.data||[]);
    var s=$('fxTese');if(s)s.innerHTML='<option value="">Todas as teses</option>'+L.teses.map(function(t){return '<option value="'+esc(t.id)+'">'+esc(t.nome)+'</option>';}).join('');
  }
  function ligarLista(){
    var t;
    $('fxBusca').addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){L.f.busca=$('fxBusca').value;mudouFiltro();},220);});
    $('fxSit').addEventListener('change',function(){L.f.sit=this.value;mudouFiltro();});
    $('fxTese').addEventListener('change',function(){L.f.tese=this.value;mudouFiltro();});
    $('fxTirados').addEventListener('change',function(){L.f.tirados=this.value;if(L.pag)L.pag.inicio();carregarLista();});
    $('fxLimpar').addEventListener('click',function(){var t2=L.f.tirados;L.f=Object.assign({},PADRAO);desenharFiltros();if(L.pag)L.pag.inicio();if(t2)carregarLista();else desenharLista();});
    $('fxNovo').addEventListener('click',janelaNovo);
    $('fxGrade').addEventListener('click',function(ev){var c=ev.target.closest('.fx-cartao');if(c)abrirFluxo(c.dataset.id,ev.ctrlKey||ev.metaKey);});
    $('fxGrade').addEventListener('auxclick',function(ev){var c=ev.target.closest('.fx-cartao');if(c&&ev.button===1)abrirFluxo(c.dataset.id,true);});
    $('fxGrade').addEventListener('keydown',function(ev){if(ev.key!=='Enter'&&ev.key!==' ')return;var c=ev.target.closest('.fx-cartao');if(c){ev.preventDefault();abrirFluxo(c.dataset.id);}});
  }

  // ---------- janela ----------
  var _janelaFechar=null;
  function abrirJanela(html,aoFechar){
    $('fxJCaixa').innerHTML=html;$('fxJanela').classList.add('aberto');_janelaFechar=aoFechar||null;
    setTimeout(function(){var f=$('fxJCaixa').querySelector('input,textarea,select');if(f)f.focus({preventScroll:true});},60);
  }
  function fecharJanela(){$('fxJanela').classList.remove('aberto');var f=_janelaFechar;_janelaFechar=null;if(f)f();}
  function ligarJanela(){
    $('fxJanela').addEventListener('mousedown',function(ev){if(ev.target===$('fxJanela'))fecharJanela();});
    $('fxJCaixa').addEventListener('click',function(ev){if(ev.target.closest('[data-fechar]'))fecharJanela();});
    document.addEventListener('keydown',function(ev){if(ev.key==='Escape'&&$('fxJanela').classList.contains('aberto')){ev.stopPropagation();fecharJanela();}},true);
  }
  function janelaNovo(){
    var outros=L.itens.filter(function(x){return x.ativo!==false;});
    abrirJanela('<div class="md-cab"><h2 id="fxJTitulo">Novo fluxograma</h2><p>Começa como rascunho: só o senhor e quem fez veem até publicar.</p></div>'
      +'<div class="md-corpo"><div class="md-campo"><label for="fxNTit">Nome</label><input id="fxNTit" maxlength="140" placeholder="Ex.: Da Captação ao Jurídico"></div>'
      +'<div class="md-campo"><label for="fxNDe">Começar de</label><select id="fxNDe"><option value="">Em branco</option>'
      +outros.map(function(x){return '<option value="'+esc(x.id)+'">Cópia de: '+esc(x.titulo)+(x.modelo?' (modelo)':'')+'</option>';}).join('')+'</select></div>'
      +'<div class="md-erro" id="fxNErro"></div></div>'
      +'<div class="md-rod"><button class="btn" type="button" data-fechar>Cancelar</button><button class="btn btn-ouro" type="button" id="fxNCriar">Criar e abrir</button></div>');
    $('fxNCriar').onclick=async function(){
      var tit=$('fxNTit').value.trim();if(!tit){$('fxNErro').textContent='Dê um nome ao fluxograma.';return;}
      var de=$('fxNDe').value,cont=vazioDoc(),orig=de?L.itens.find(function(x){return x.id===de;}):null;
      if(orig)cont=normDoc(orig.conteudo);
      this.disabled=true;
      var r=await _sb.rpc('fluxograma_salvar',{p_id:null,p_titulo:tit,p_conteudo:cont,p_versao_base:null,p_descricao:orig?orig.descricao:null,p_nota:orig?'Cópia de "'+orig.titulo+'"':null,p_tese_id:orig?orig.tese_id:null,p_modelo:null,p_limpar_tese:false});
      this.disabled=false;
      if(r.error){$('fxNErro').textContent=erroTxt(r.error);return;}
      fecharJanela();abrirFluxo(r.data.id);
    };
  }

  // =====================================================================
  //                              EDITOR
  // =====================================================================
  async function abrirEditor(id){
    $('fxLista').hidden=true;$('fxEditor').hidden=false;$('fxTela').classList.add('fx-modo-editor');
    var box=$('fxEditor');box.innerHTML='<div class="fx-resumo">Carregando o fluxograma…</div>';
    var r=await _sb.rpc('fluxograma_ver',{p_id:id});
    if(r.error){box.innerHTML='<div class="erro-caixa"><b>Não deu para abrir este fluxograma</b>'+esc(erroTxt(r.error))+'</div><button class="btn" type="button" id="fxVoltarErro">← Voltar para a lista</button>';$('fxVoltarErro').onclick=function(){sagaIrPara('fluxogramas.html');};return;}
    var d=r.data;
    E={doc:d,S:normDoc(d.conteudo),sel:[],selLig:null,V:{x:40,y:30,k:1},hist:[],refaz:[],sujo:false,cor:0,
       pode:!!d.pode_editar,admin:!!d.eh_admin,ro:!d.pode_editar||celular(),arr:null,ponteiros:{},clip:null,modo:modoGuardado()};
    E.prox=1;E.S.nos.forEach(function(n){var m=String(n.id).match(/(\d+)$/);if(m)E.prox=Math.max(E.prox,+m[1]+1);});
    E.S.ligs.forEach(function(l){var m=String(l.id).match(/(\d+)$/);if(m)E.prox=Math.max(E.prox,+m[1]+1);});
    montarEditor();
    if(E.modo!=='mapa')requestAnimationFrame(ajustar);
    document.title='VMMADV | '+d.titulo;
  }
  function novoId(p){return p+(E.prox++);}
  // jeito de ver: mapa mental (padrão desde 28/12/2026) ou desenho livre (o de 25/12)
  function modoGuardado(){var m=null;try{m=localStorage.getItem('saga-fluxo-modo');}catch(e){}return (window.SagaFluxoMapa&&m!=='livre')?'mapa':'livre';}
  function ehMapa(){return !!(E&&E.modo==='mapa'&&E.mapa);}
  function montarEditor(){
    var d=E.doc,ro=E.ro;
    var mapa=E.modo==='mapa';
    var modos=window.SagaFluxoMapa?'<span class="fx-modos" role="group" aria-label="Jeito de ver" data-saga-seg><button class="btn'+(mapa?' active':'')+'" type="button" data-modo="mapa" aria-pressed="'+mapa+'">Mapa mental</button><button class="btn'+(!mapa?' active':'')+'" type="button" data-modo="livre" aria-pressed="'+(!mapa)+'">Desenho livre</button></span>':'';
    var ramos=mapa?'<span class="fx-sep"></span><button class="btn" type="button" id="fxAbrirTudo">Abrir tudo</button><button class="btn" type="button" id="fxRecolherTudo">Recolher tudo</button>':'';
    var ferr=ro?('<div class="fx-ferr" role="toolbar" aria-label="Jeito de ver">'+modos+ramos+'</div>'):('<div class="fx-ferr" role="toolbar" aria-label="Ferramentas do fluxograma">'+modos+'<span class="fx-sep"></span>'
      +(mapa?'<button class="btn" type="button" data-novo="filho" title="Tab">+ Caixa ligada</button><button class="btn" type="button" data-novo="irmao" title="Enter">+ Caixa ao lado</button><button class="btn" type="button" data-novo="decisao">+ Decisão</button><button class="btn" type="button" data-novo="texto">+ Anotação</button>'
        :Object.keys(TIPOS).map(function(t){return '<button class="btn" type="button" data-novo="'+t+'">+ '+esc(TIPOS[t].n)+'</button>';}).join(''))
      +'<span class="fx-sep"></span><span class="fx-cores" id="fxCores" role="group" aria-label="Cor">'
      +CORES.map(function(c,i){return '<span class="fx-cor'+(i===0?' active':'')+'" role="button" tabindex="0" data-cor="'+i+'" title="'+esc(c.n)+'" aria-label="Cor '+esc(c.n)+'" style="background:'+c.b+'"></span>';}).join('')+'</span>'
      +'<span class="fx-sep"></span><button class="btn" type="button" id="fxDesf" title="Desfazer (Ctrl+Z)">Desfazer</button><button class="btn" type="button" id="fxRef" title="Refazer (Ctrl+Y)">Refazer</button>'
      +'<button class="btn" type="button" id="fxTirar" title="Tirar o que está selecionado (Delete)">Tirar</button>'
      +ramos+'</div>');
    $('fxEditor').innerHTML='<div class="fx-ed'+(ro?' fx-ro':'')+'" id="fxEd">'
      +'<div class="fx-ed-topo"><button class="btn" type="button" id="fxVoltar">← Fluxogramas</button>'
      +'<div class="fx-ed-titulo" id="fxTit">'+esc(d.titulo)+' <small id="fxSituacao">'+selo(d.ativo===false?'tirado':d.situacao)+(d.modelo?' '+selo('modelo'):'')+'</small></div>'
      +'<button class="btn" type="button" id="fxZm" title="Diminuir">−</button><span class="fx-zoom" id="fxZoom">100%</span><button class="btn" type="button" id="fxZp" title="Aumentar">+</button><button class="btn" type="button" id="fxAjus">Ajustar</button>'
      +'<span class="fx-menu"><button class="btn" type="button" id="fxExpBtn" aria-haspopup="true" aria-expanded="false">Exportar</button><span class="fx-menu-lista" id="fxExpLista" hidden><button type="button" data-exp="png">Imagem PNG</button><button type="button" data-exp="pdf">PDF</button></span></span>'
      +'<button class="btn" type="button" id="fxVersoes">Versões</button>'
      +(E.pode&&!celular()?'<button class="btn" type="button" id="fxPublicar">'+(d.situacao==='publicado'?'Voltar a rascunho':'Publicar')+'</button>':'')
      +(E.pode||E.admin?'<span class="fx-menu"><button class="btn" type="button" id="fxMaisBtn" aria-haspopup="true" aria-expanded="false">Mais</button><span class="fx-menu-lista" id="fxMaisLista" hidden>'
        +(E.pode?'<button type="button" data-mais="copia">Fazer uma cópia</button>':'')
        +(E.admin?(d.ativo===false?'<button type="button" data-mais="voltar">Pôr de volta na lista</button>':'<button type="button" data-mais="tirar" class="perigo">Tirar da lista</button>'):'')
        +'</span></span>':'')
      +(!ro?'<button class="btn btn-ouro" type="button" id="fxSalvar" title="Ctrl+S">Salvar</button>':'')
      +'</div>'
      +(ro?'<div class="fx-aviso-ro">'+(E.pode&&celular()?(mapa?'Só para ver: arraste, use a pinça e toque na ponta da caixa para abrir ou recolher o ramo. Editar: no computador.':'No celular o fluxograma é só para ver: arraste para mover e use a pinça para o zoom. Para editar, abra no computador.'):'Só leitura. Arraste o fundo para mover a vista; a roda do mouse (ou a pinça) muda o zoom'+(mapa?'; o botão na ponta de cada caixa abre e recolhe o ramo':'')+'.')+'</div>':'')
      +ferr
      +'<div class="fx-area'+(celular()?' sem-lado':'')+'"><div class="fx-cv" id="fxCv"><svg class="fx-svg" id="fxSvg" aria-label="Quadro do fluxograma" role="img"'+(mapa?' hidden':'')+'></svg><svg class="fx-svg fx-mapa" id="fxMapa" aria-label="Fluxograma em mapa mental" role="img"'+(mapa?'':' hidden')+'></svg></div><div class="fx-lado" id="fxLado"></div></div>'
      +'<div class="fx-estado" id="fxEstado"></div></div>';
    var svg=$('fxSvg');
    svg.appendChild(defs(false));
    var mundo=el('g',{id:'fxMundo'});mundo.appendChild(el('g',{id:'fxGL'}));mundo.appendChild(el('g',{id:'fxGN'}));mundo.appendChild(el('g',{id:'fxGX'}));svg.appendChild(mundo);
    ligarEditor();
    if(mapa)ligarMapa();
    desenhar();painel();
  }
  function ligarMapa(){
    E.mapa=SagaFluxoMapa.criar($('fxMapa'),{
      id:E.doc.id,doc:function(){return E.S;},titulo:function(){var d=E.doc;return (d._titulo!=null?d._titulo:d.titulo)||'Fluxograma';},
      sel:function(){return E.sel;},podeEditar:function(){return !E.ro;},
      aoSelecionar:function(id){selecionar(id?[id]:[]);},
      aoEditar:function(id){if(E.ro)return;selecionar([id]);var t=$('fxPTxt');if(t){t.focus();t.select();}},
      aoMudarRamo:function(id,novoPai){mudarRamo(id,novoPai);},
      aoAbrirLink:function(u){abrirLinkCaixa(u);},
      aoPintar:function(V){var z=$('fxZoom');if(z)z.textContent=Math.round(V.k*100)+'%';}
    });
  }
  // caixa com link: tela do SAGA ou https, sempre em outra aba (o fluxograma fica onde está)
  function abrirLinkCaixa(u){
    u=window.SagaFluxoMapa?SagaFluxoMapa.linkOk(u):'';
    if(!u){toast('O link desta caixa não é válido: use uma tela do SAGA (ex.: treinamentos.html?item=...) ou um endereço https.','error');return;}
    // aba nova pelo ajudante comum (no app do celular abre na mesma janela). Nunca window.open com 'noopener': ele devolve
    // vazio mesmo quando abre, e o código achava que foi bloqueado e abria também aqui (o quadro sumia; achado no teste)
    if(window.sagaAbrirNovaAba){window.sagaAbrirNovaAba(u);return;}
    var w=null;try{w=window.open(u,'_blank');}catch(e){}if(w){try{w.opener=null;}catch(e){}}else location.href=u;
  }
  // arrastou a caixa até outra: a seta que chegava nela passa a sair da nova (o rótulo vai junto)
  function mudarRamo(id,novoPai){
    var T=E.mapa.arvore().T,x=T[id];if(!x)return;
    guardar();
    var l=x.lig;
    if(l){var real=E.S.ligs.find(function(m){return m.id===l.id;});if(real){if(novoPai)real.de=novoPai;else E.S.ligs=E.S.ligs.filter(function(m){return m!==real;});}}
    else if(novoPai)E.S.ligs.push({id:novoId('l'),de:novoPai,para:id,txt:''});
    var vistos={};E.S.ligs=E.S.ligs.filter(function(m){var k=m.de+'>'+m.para;if(vistos[k])return false;vistos[k]=1;return true;});
    var n=no(id);if(n&&n.t==='texto'&&novoPai)n.t='caixa';
    selecionar([id]);
    toast(novoPai?'A caixa mudou de ramo.':'A caixa virou um ramo próprio.');
  }
  function sel1(){return E.sel.length===1?no(E.sel[0]):null;}
  function no(id){for(var i=0;i<E.S.nos.length;i++)if(E.S.nos[i].id===id)return E.S.nos[i];return null;}
  function guardar(){E.hist.push(JSON.stringify(E.S));if(E.hist.length>100)E.hist.shift();E.refaz.length=0;marcarSujo();}
  function marcarSujo(){E.sujo=true;estado();}
  function desenhar(){
    if(ehMapa()){E.mapa.atualizar();estado();return;}
    var gl=$('fxGL'),gn=$('fxGN'),gx=$('fxGX');if(!gl)return;
    $('fxMundo').setAttribute('transform','translate('+E.V.x+' '+E.V.y+') scale('+E.V.k+')');
    gl.replaceChildren();gn.replaceChildren();gx.replaceChildren();
    var m=porId(E.S);
    E.S.ligs.forEach(function(l){var a=m[l.de],b=m[l.para];if(!a||!b)return;var g=grupoLig(l,a,b,{sel:E.selLig===l.id});if(E.selLig===l.id)g.classList.add('sel');gl.appendChild(g);});
    E.S.nos.forEach(function(n){var g=grupoNo(n);if(E.sel.indexOf(n.id)>=0)g.classList.add('sel');gn.appendChild(g);});
    if(!E.ro){
      var s=sel1();
      if(s){
        [[s.w/2,0,'c'],[s.w,s.h/2,'d'],[s.w/2,s.h,'b'],[0,s.h/2,'e']].forEach(function(p){gx.appendChild(el('circle',{class:'fx-alca',cx:s.x+p[0],cy:s.y+p[1],r:6/Math.max(E.V.k,.6),'data-alca':s.id}));});
        gx.appendChild(el('rect',{class:'fx-tam',x:s.x+s.w-5,y:s.y+s.h-5,width:10,height:10,rx:2,'data-tam':s.id}));
      }
    }
    if(E.arr&&E.arr.ret){var r=E.arr.ret;gx.appendChild(el('rect',{class:'fx-retang',x:Math.min(r.x0,r.x1),y:Math.min(r.y0,r.y1),width:Math.abs(r.x1-r.x0),height:Math.abs(r.y1-r.y0)}));}
    if(E.arr&&E.arr.lig){var a2=E.arr.lig;gx.appendChild(el('path',{class:'fx-temp',d:'M'+a2.x0+' '+a2.y0+'L'+a2.x1+' '+a2.y1}));}
    $('fxZoom').textContent=Math.round(E.V.k*100)+'%';
    estado();
  }
  function estado(){
    var e=$('fxEstado');if(!e)return;
    e.innerHTML='<span>'+E.S.nos.length+' caixas · '+E.S.ligs.length+' setas</span><span>Versão '+esc(E.doc.versao)+' · '+esc(dataHoraBr(E.doc.atualizado_em))+'</span>'
      +(E.sujo?'<span class="sujo">Mudanças ainda não salvas</span>':'')
      +(E.ro?'':(ehMapa()?'<span>Clique numa caixa para escrever · Tab = caixa ligada · Enter = caixa ao lado · arraste uma caixa até outra para mudar de ramo · espaço abre e recolhe</span>':'<span>Arraste as caixas · ligue pelas bolinhas · Shift + arrastar no fundo seleciona várias · roda do mouse = zoom</span>'));
  }
  function painel(){
    var P=$('fxLado');if(!P)return;
    var d=E.doc;
    if(E.ro){
      P.innerHTML='<h3>Sobre este fluxograma</h3>'+(d.descricao?'<p>'+esc(d.descricao)+'</p>':'<p class="fx-dica">Sem descrição.</p>')
        +(d.tese?'<p class="fx-dica">Tese: '+esc(d.tese)+'</p>':'')+'<p class="fx-dica">Última versão por '+esc(d.atualizado_por||'?')+' em '+esc(dataHoraBr(d.atualizado_em))+'.</p>';
      return;
    }
    var s=sel1();
    if(E.sel.length>1){
      P.innerHTML='<h3>'+E.sel.length+' caixas selecionadas</h3><p class="fx-dica">Arraste qualquer uma para mover todas. A bolinha de cor na barra muda a cor de todas.</p>'
        +'<div class="fx-lin"><button class="btn" type="button" data-p="dup">Duplicar</button><button class="btn" type="button" data-p="tirar">Tirar</button></div>';
      return;
    }
    if(s){
      P.innerHTML='<h3>Caixa</h3><label for="fxPTxt">Texto</label><textarea id="fxPTxt" maxlength="400"></textarea>'
        +'<label for="fxPTipo">Forma</label><select id="fxPTipo">'+Object.keys(TIPOS).map(function(t){return '<option value="'+t+'"'+(t===s.t?' selected':'')+'>'+esc(TIPOS[t].n)+'</option>';}).join('')+'</select>'
        +'<label for="fxPLink">Link (opcional): documento ou resposta</label><input type="text" id="fxPLink" maxlength="500" placeholder="treinamentos.html?item=… ou https://…" title="Tela do SAGA (ex.: treinamentos.html?item=…) ou endereço https. No mapa mental, a caixa ganha um selo que abre o link em outra aba."><div class="fx-lin" id="fxPLinkLin"'+(s.link?'':' hidden')+'><button class="btn" type="button" data-p="abrirlink">Abrir o link</button></div>'
        +'<div class="fx-lin"><button class="btn" type="button" data-p="dup">Duplicar</button><button class="btn" type="button" data-p="tirar">Tirar</button></div>'
        +(ehMapa()?(E.mapa.ligDoPai(s.id)?'<label for="fxPRamo">Rótulo do ramo (ex.: Sim, Não)</label><input type="text" id="fxPRamo" maxlength="60"><div class="fx-lin"><button class="btn" type="button" data-p="rsim">Sim</button><button class="btn" type="button" data-p="rnao">Não</button></div>':'')
          +'<p class="fx-dica">Tab põe uma caixa ligada a esta; Enter, uma ao lado. Para mudar de ramo, arraste a caixa até outra.</p>'
          :'<p class="fx-dica">Para ligar: arraste uma das bolinhas da caixa até outra caixa. O canto de baixo muda o tamanho.</p>');
      var t=$('fxPTxt');t.value=s.txt;var editando=false;
      var lkI=$('fxPLink');lkI.value=s.link||'';var ed4=false;
      lkI.addEventListener('input',function(){if(!ed4){guardar();ed4=true;}var v=lkI.value.trim();if(v)s.link=v;else delete s.link;
        lkI.classList.toggle('fx-invalido',!!v&&!!window.SagaFluxoMapa&&!SagaFluxoMapa.linkOk(v));$('fxPLinkLin').hidden=!v;desenhar();});
      var ramo=$('fxPRamo');
      if(ramo){var lr=E.mapa.ligDoPai(s.id),real=E.S.ligs.find(function(m){return m.id===lr.id;});ramo.value=real?real.txt||'':'';var ed3=false;
        ramo.addEventListener('input',function(){if(!real)return;if(!ed3){guardar();ed3=true;}real.txt=ramo.value;desenhar();});}
      t.addEventListener('input',function(){if(!editando){guardar();editando=true;}s.txt=t.value;caber(s);desenhar();});
      $('fxPTipo').addEventListener('change',function(){guardar();var antes=TIPOS[s.t];s.t=this.value;if(s.w===antes.w&&s.h===antes.h){s.w=TIPOS[s.t].w;s.h=TIPOS[s.t].h;}desenhar();});
      return;
    }
    if(E.selLig){
      var l=E.S.ligs.find(function(x){return x.id===E.selLig;});if(!l){E.selLig=null;return painel();}
      P.innerHTML='<h3>Seta</h3><label for="fxPRot">Rótulo (ex.: Sim, Não)</label><input type="text" id="fxPRot" maxlength="60">'
        +'<div class="fx-lin"><button class="btn" type="button" data-p="sim">Sim</button><button class="btn" type="button" data-p="nao">Não</button><button class="btn" type="button" data-p="inverter">Inverter</button><button class="btn" type="button" data-p="tirar">Tirar</button></div>';
      var r=$('fxPRot');r.value=l.txt||'';var ed2=false;
      r.addEventListener('input',function(){if(!ed2){guardar();ed2=true;}l.txt=r.value;desenhar();});
      return;
    }
    P.innerHTML='<h3>Este fluxograma</h3><label for="fxPNome">Nome</label><input type="text" id="fxPNome" maxlength="140">'
      +'<label for="fxPDesc">Descrição</label><textarea id="fxPDesc" maxlength="2000" placeholder="Para que serve, quem usa"></textarea>'
      +'<label for="fxPTese">Tese ligada (opcional)</label><select id="fxPTese"><option value="">Nenhuma</option>'+L.teses.map(function(t){return '<option value="'+esc(t.id)+'"'+(t.id===d.tese_id?' selected':'')+'>'+esc(t.nome)+'</option>';}).join('')+'</select>'
      +(E.admin?'<label style="display:flex;gap:8px;align-items:center;text-transform:none;letter-spacing:0;font-size:12.5px;color:var(--text);font-weight:400"><input type="checkbox" id="fxPModelo"'+(d.modelo?' checked':'')+'> Usar como modelo (aparece em "Começar de")</label>':'')
      +'<p class="fx-dica">Mudanças no nome, na descrição e na tese valem ao Salvar.</p>'
      +(ehMapa()?'<h3 style="margin-top:14px">Como usar o mapa</h3><ul><li>Clique numa caixa para escrever nela aqui ao lado.</li><li>Tab põe uma caixa ligada à escolhida; Enter, uma ao lado.</li><li>Arraste uma caixa até outra para mudar de ramo; até o título, para virar um ramo próprio.</li><li>O botão na ponta da caixa (ou a tecla espaço) abre e recolhe o ramo.</li><li>Setas do teclado andam pelas caixas; Delete tira a escolhida (os filhos sobem para o ramo de cima).</li><li>Ctrl+Z desfaz, Ctrl+Y refaz, Ctrl+S salva.</li></ul>':'<h3 style="margin-top:14px">Como usar</h3><ul><li>Os botões "+" põem a forma no meio da tela.</li><li>Clique numa caixa para escrever; arraste as bolinhas para ligar.</li><li>Shift + clique escolhe várias; Ctrl+C / Ctrl+V copia.</li><li>Ctrl+Z desfaz, Ctrl+Y refaz, Ctrl+S salva.</li><li>Setas do teclado movem o que está selecionado.</li></ul>');
    $('fxPNome').value=d._titulo!=null?d._titulo:d.titulo;$('fxPDesc').value=d._descricao!=null?d._descricao:(d.descricao||'');
    $('fxPNome').addEventListener('input',function(){d._titulo=this.value;marcarSujo();});
    $('fxPDesc').addEventListener('input',function(){d._descricao=this.value;marcarSujo();});
    $('fxPTese').addEventListener('change',function(){d._tese=this.value;marcarSujo();});
    if(E.admin)$('fxPModelo').addEventListener('change',function(){d._modelo=this.checked;marcarSujo();});
    if(d._tese!=null)$('fxPTese').value=d._tese;
  }
  function selecionar(ids,lig){E.sel=ids||[];E.selLig=lig||null;desenhar();painel();}
  function ponto(ev){var r=$('fxSvg').getBoundingClientRect();return {x:(ev.clientX-r.left-E.V.x)/E.V.k,y:(ev.clientY-r.top-E.V.y)/E.V.k};}
  function ima(v){return Math.round(v/GRADE)*GRADE;}
  function zoom(f,cx,cy){
    var r=$('fxSvg').getBoundingClientRect();if(cx==null){cx=r.width/2;cy=r.height/2;}
    var k=Math.min(3,Math.max(.2,E.V.k*f));E.V.x=cx-(cx-E.V.x)*k/E.V.k;E.V.y=cy-(cy-E.V.y)*k/E.V.k;E.V.k=k;desenhar();
  }
  function ajustar(){
    if(!E)return;var r=$('fxSvg').getBoundingClientRect();if(!r.width)return;
    if(!E.S.nos.length){E.V={x:r.width/2-80,y:60,k:1};desenhar();return;}
    var lim=limites(E.S),k=Math.min(1.4,(r.width-60)/lim.w,(r.height-60)/lim.h);
    E.V.k=Math.max(.2,k);E.V.x=(r.width-lim.w*E.V.k)/2-lim.x*E.V.k;E.V.y=(r.height-lim.h*E.V.k)/2-lim.y*E.V.k;desenhar();
  }
  function novaForma(t){
    if(ehMapa())return novaNoMapa(t);
    guardar();var r=$('fxSvg').getBoundingClientRect(),T=TIPOS[t];
    var x=ima((r.width/2-E.V.x)/E.V.k-T.w/2),y=ima((r.height/2-E.V.y)/E.V.k-T.h/2);
    while(E.S.nos.some(function(n){return n.x===x&&n.y===y;})){x+=20;y+=20;}
    var n={id:novoId('n'),t:t,x:x,y:y,w:T.w,h:T.h,txt:T.txt,c:t==='decisao'&&E.cor===0?1:E.cor};
    E.S.nos.push(n);selecionar([n.id]);
    var tx=$('fxPTxt');if(tx){tx.focus();tx.select();}
  }
  function novaNoMapa(t){
    if(E.ro)return;
    var s=sel1(),pai=null;
    if(t==='irmao'){pai=s?E.mapa.paiDe(s.id):null;if(pai===SagaFluxoMapa.CENTRO||pai===SagaFluxoMapa.NOTAS)pai=null;}
    else if(t!=='texto')pai=s?s.id:null;
    var tipo=t==='decisao'?'decisao':t==='texto'?'texto':(t==='irmao'&&s&&s.t==='texto'?'texto':(pai?'caixa':'inicio'));
    guardar();
    var T=TIPOS[tipo],n={id:novoId('n'),t:tipo,x:0,y:0,w:T.w,h:T.h,txt:T.txt,c:tipo==='decisao'&&E.cor===0?1:E.cor};
    E.S.nos.push(n);
    if(pai){E.S.ligs.push({id:novoId('l'),de:pai,para:n.id,txt:''});if(E.mapa.recolhidos()[pai])E.mapa.alternar(pai,true);}
    selecionar([n.id]);
    setTimeout(function(){if(E.mapa)E.mapa.centrar(n.id);},420);
    var tx=$('fxPTxt');if(tx){tx.focus();tx.select();}
  }
  function tirarSel(){
    if(E.ro)return;
    if(ehMapa()&&E.sel.length){ // no mapa, os filhos passam para o pai da caixa tirada
      guardar();var s0=E.sel.slice();
      s0.forEach(function(id){SagaFluxoMapa.religarAoTirar(E.S,id).forEach(function(l){E.S.ligs.push({id:novoId('l'),de:l.de,para:l.para,txt:l.txt});});
        E.S.ligs=E.S.ligs.filter(function(l){return l.de!==id&&l.para!==id;});E.S.nos=E.S.nos.filter(function(n){return n.id!==id;});});
      selecionar([]);return;
    }
    if(E.sel.length){guardar();var s=E.sel;E.S.ligs=E.S.ligs.filter(function(l){return s.indexOf(l.de)<0&&s.indexOf(l.para)<0;});E.S.nos=E.S.nos.filter(function(n){return s.indexOf(n.id)<0;});selecionar([]);}
    else if(E.selLig){guardar();E.S.ligs=E.S.ligs.filter(function(l){return l.id!==E.selLig;});selecionar([]);}
  }
  function copiar(){if(!E.sel.length)return;var s=E.sel;E.clip={nos:E.S.nos.filter(function(n){return s.indexOf(n.id)>=0;}),ligs:E.S.ligs.filter(function(l){return s.indexOf(l.de)>=0&&s.indexOf(l.para)>=0;})};E.clip=JSON.parse(JSON.stringify(E.clip));}
  function colar(desloc){
    if(!E.clip||!E.clip.nos.length||E.ro)return;guardar();var mapa={},novos=[];
    E.clip.nos.forEach(function(n){var c=Object.assign({},n,{id:novoId('n'),x:n.x+(desloc||30),y:n.y+(desloc||30)});mapa[n.id]=c.id;novos.push(c.id);E.S.nos.push(c);});
    E.clip.ligs.forEach(function(l){E.S.ligs.push({id:novoId('l'),de:mapa[l.de],para:mapa[l.para],txt:l.txt});});
    E.clip.nos.forEach(function(n){n.x+=30;n.y+=30;});
    selecionar(novos);
  }
  function desfazer(){if(!E.hist.length)return;E.refaz.push(JSON.stringify(E.S));E.S=JSON.parse(E.hist.pop());E.sel=[];E.selLig=null;marcarSujo();desenhar();painel();}
  function refazer(){if(!E.refaz.length)return;E.hist.push(JSON.stringify(E.S));E.S=JSON.parse(E.refaz.pop());E.sel=[];E.selLig=null;marcarSujo();desenhar();painel();}

  function ligarEditor(){
    var svg=$('fxSvg');
    $('fxVoltar').onclick=voltar;
    $('fxZm').onclick=function(){if(ehMapa())E.mapa.zoom(1/1.25);else zoom(1/1.2);};$('fxZp').onclick=function(){if(ehMapa())E.mapa.zoom(1.25);else zoom(1.2);};$('fxAjus').onclick=function(){if(ehMapa())E.mapa.ajustar();else ajustar();};
    document.querySelectorAll('[data-modo]').forEach(function(b){b.onclick=function(){trocarModo(b.dataset.modo);};});
    if($('fxAbrirTudo'))$('fxAbrirTudo').onclick=function(){E.mapa.abrirTudo();};
    if($('fxRecolherTudo'))$('fxRecolherTudo').onclick=function(){E.mapa.recolherTudo();};
    $('fxVersoes').onclick=janelaVersoes;
    menu('fxExpBtn','fxExpLista',function(b){if(b.dataset.exp==='png')exportarPng();else exportarPdf();});
    if($('fxMaisBtn'))menu('fxMaisBtn','fxMaisLista',function(b){var a=b.dataset.mais;if(a==='copia')fazerCopia();else if(a==='tirar')janelaTirar();else if(a==='voltar')tirar(false);});
    if($('fxPublicar'))$('fxPublicar').onclick=publicar;
    if($('fxSalvar'))$('fxSalvar').onclick=function(){salvar();};
    if(!E.ro){
      document.querySelectorAll('[data-novo]').forEach(function(b){b.onclick=function(){novaForma(b.dataset.novo);};});
      $('fxCores').addEventListener('click',function(ev){var c=ev.target.closest('[data-cor]');if(!c)return;E.cor=+c.dataset.cor;document.querySelectorAll('#fxCores .fx-cor').forEach(function(x){x.classList.toggle('active',x===c);});if(E.sel.length){guardar();E.sel.forEach(function(id){var n=no(id);if(n)n.c=E.cor;});desenhar();}});
      $('fxCores').addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();ev.target.click();}});
      $('fxDesf').onclick=desfazer;$('fxRef').onclick=refazer;$('fxTirar').onclick=tirarSel;
      $('fxLado').addEventListener('click',function(ev){
        var b=ev.target.closest('[data-p]');if(!b)return;var a=b.dataset.p;
        if(a==='tirar')tirarSel();
        else if(a==='dup'){copiar();colar(20);}
        else if(a==='abrirlink'&&sel1()){abrirLinkCaixa(sel1().link);}
        else if((a==='rsim'||a==='rnao')&&ehMapa()&&sel1()){var lr=E.mapa.ligDoPai(sel1().id),real=lr&&E.S.ligs.find(function(m){return m.id===lr.id;});if(real){guardar();real.txt=a==='rsim'?'Sim':'Não';desenhar();painel();}}
        else if(E.selLig){var l=E.S.ligs.find(function(x){return x.id===E.selLig;});if(!l)return;guardar();
          if(a==='sim')l.txt='Sim';else if(a==='nao')l.txt='Não';else if(a==='inverter'){var t=l.de;l.de=l.para;l.para=t;}
          desenhar();painel();}
      });
    }
    // ponteiro
    svg.addEventListener('pointerdown',function(ev){
      if(ev.button!==0&&ev.pointerType==='mouse')return;
      E.ponteiros[ev.pointerId]={x:ev.clientX,y:ev.clientY};
      if(Object.keys(E.ponteiros).length===2){iniciarPinca();return;}
      var p=ponto(ev),alca=ev.target.closest('[data-alca]'),tam=ev.target.closest('[data-tam]'),gNo=ev.target.closest('.fx-no'),gLig=ev.target.closest('.fx-lig');
      try{svg.setPointerCapture(ev.pointerId);}catch(e){}
      if(!E.ro&&alca){var n0=no(alca.dataset.alca),c0=centro(n0);E.arr={tipo:'lig',de:n0.id,lig:{x0:c0.x,y0:c0.y,x1:p.x,y1:p.y}};svg.classList.add('ligando');return;}
      if(!E.ro&&tam){var n1=no(tam.dataset.tam);E.arr={tipo:'tam',id:n1.id,w0:n1.w,h0:n1.h,p0:p,guardado:false};return;}
      if(gNo&&!E.ro){
        var id=gNo.dataset.id;
        if(ev.shiftKey){var i=E.sel.indexOf(id);if(i>=0)E.sel.splice(i,1);else E.sel.push(id);E.selLig=null;desenhar();painel();return;}
        if(E.sel.indexOf(id)<0)selecionar([id]);
        E.arr={tipo:'mover',p0:p,orig:E.sel.map(function(sid){var n=no(sid);return {n:n,x:n.x,y:n.y};}),guardado:false};
        return;
      }
      if(gLig&&!E.ro){selecionar([],gLig.dataset.lig);return;}
      if(!E.ro&&ev.shiftKey){E.arr={tipo:'ret',ret:{x0:p.x,y0:p.y,x1:p.x,y1:p.y}};return;}
      if(!gNo&&!gLig&&(E.sel.length||E.selLig))selecionar([]);
      E.arr={tipo:'pan',cx:ev.clientX,cy:ev.clientY,vx:E.V.x,vy:E.V.y};svg.style.cursor='grabbing';
    });
    svg.addEventListener('pointermove',function(ev){
      if(E.ponteiros[ev.pointerId])E.ponteiros[ev.pointerId]={x:ev.clientX,y:ev.clientY};
      if(E.pinca){moverPinca();return;}
      var a=E.arr;if(!a)return;var p=ponto(ev);
      if(a.tipo==='pan'){E.V.x=a.vx+ev.clientX-a.cx;E.V.y=a.vy+ev.clientY-a.cy;desenhar();}
      else if(a.tipo==='mover'){var dx=p.x-a.p0.x,dy=p.y-a.p0.y;if(!a.guardado&&(Math.abs(dx)>2||Math.abs(dy)>2)){guardar();a.guardado=true;}if(a.guardado){a.orig.forEach(function(o){o.n.x=ima(o.x+dx);o.n.y=ima(o.y+dy);});desenhar();}}
      else if(a.tipo==='tam'){if(!a.guardado){guardar();a.guardado=true;}var n=no(a.id);n.w=Math.max(60,ima(a.w0+p.x-a.p0.x));n.h=Math.max(30,ima(a.h0+p.y-a.p0.y));desenhar();}
      else if(a.tipo==='ret'){a.ret.x1=p.x;a.ret.y1=p.y;desenhar();}
      else if(a.tipo==='lig'){a.lig.x1=p.x;a.lig.y1=p.y;desenhar();}
    });
    function soltar(ev){
      delete E.ponteiros[ev.pointerId];
      if(E.pinca){if(Object.keys(E.ponteiros).length<2)E.pinca=null;return;}
      var a=E.arr;E.arr=null;svg.style.cursor='';svg.classList.remove('ligando');if(!a)return;
      if(a.tipo==='ret'){var r=a.ret,x0=Math.min(r.x0,r.x1),x1=Math.max(r.x0,r.x1),y0=Math.min(r.y0,r.y1),y1=Math.max(r.y0,r.y1);
        selecionar(E.S.nos.filter(function(n){return n.x>=x0&&n.y>=y0&&n.x+n.w<=x1&&n.y+n.h<=y1;}).map(function(n){return n.id;}));}
      else if(a.tipo==='lig'){
        var alvo=document.elementFromPoint(ev.clientX,ev.clientY),g=alvo&&alvo.closest?alvo.closest('.fx-no'):null;
        if(!g){var p=ponto(ev);var achou=E.S.nos.find(function(n){return p.x>=n.x&&p.x<=n.x+n.w&&p.y>=n.y&&p.y<=n.y+n.h;});if(achou)g={dataset:{id:achou.id}};}
        if(g&&g.dataset.id!==a.de){
          var ja=E.S.ligs.some(function(l){return l.de===a.de&&l.para===g.dataset.id;});
          if(!ja){guardar();var nl={id:novoId('l'),de:a.de,para:g.dataset.id,txt:''};E.S.ligs.push(nl);selecionar([],nl.id);return;}
        }
        desenhar();
      }
      else desenhar();
    }
    svg.addEventListener('pointerup',soltar);svg.addEventListener('pointercancel',soltar);
    svg.addEventListener('dblclick',function(ev){if(E.ro)return;var g=ev.target.closest('.fx-no');if(g){selecionar([g.dataset.id]);var t=$('fxPTxt');if(t){t.focus();t.select();}}else{var gl=ev.target.closest('.fx-lig');if(gl){selecionar([],gl.dataset.lig);var r=$('fxPRot');if(r)r.focus();}}});
    svg.addEventListener('wheel',function(ev){ev.preventDefault();var r=svg.getBoundingClientRect();zoom(ev.deltaY<0?1.1:1/1.1,ev.clientX-r.left,ev.clientY-r.top);},{passive:false});
    document.addEventListener('keydown',teclado);
    window.addEventListener('beforeunload',function(ev){if(E&&E.sujo){ev.preventDefault();ev.returnValue='';}});
    new ResizeObserver(function(){if(!ehMapa())desenhar();}).observe($('fxCv'));
  }
  function trocarModo(m){
    if(!E||m===E.modo)return;
    E.modo=m;try{localStorage.setItem('saga-fluxo-modo',m);}catch(e){}
    if(E.mapa){E.mapa.destruir();E.mapa=null;}
    montarEditor();
    if(m==='livre')ajustar();
  }
  function iniciarPinca(){var p=Object.values(E.ponteiros);E.arr=null;E.pinca={d0:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y),k0:E.V.k,vx:E.V.x,vy:E.V.y,cx:(p[0].x+p[1].x)/2,cy:(p[0].y+p[1].y)/2};}
  function moverPinca(){
    var p=Object.values(E.ponteiros);if(p.length<2)return;var P=E.pinca,r=$('fxSvg').getBoundingClientRect();
    var d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y),k=Math.min(3,Math.max(.2,P.k0*d/P.d0));
    var cx=(p[0].x+p[1].x)/2-r.left,cy=(p[0].y+p[1].y)/2-r.top,c0x=P.cx-r.left,c0y=P.cy-r.top;
    E.V.k=k;E.V.x=cx-(c0x-P.vx)*k/P.k0;E.V.y=cy-(c0y-P.vy)*k/P.k0;desenhar();
  }
  function teclado(ev){
    if(!E||$('fxJanela').classList.contains('aberto'))return;
    var emCampo=/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'');
    var ctrl=ev.ctrlKey||ev.metaKey,k=ev.key.toLowerCase();
    if(ctrl&&k==='s'){ev.preventDefault();if(!E.ro)salvar();return;}
    if(emCampo)return;
    if(ehMapa()){
      if(!ctrl&&E.mapa.teclado(ev)){ev.preventDefault();return;}
      if(!E.ro&&!ctrl&&ev.key==='Tab'){ev.preventDefault();novaNoMapa('filho');return;}
      if(!E.ro&&!ctrl&&ev.key==='Enter'&&E.sel.length===1){ev.preventDefault();novaNoMapa('irmao');return;}
      if(!E.ro&&ev.key==='F2'&&sel1()){ev.preventDefault();var tt=$('fxPTxt');if(tt){tt.focus();tt.select();}return;}
      if(ctrl&&(k==='c'||k==='v'||k==='d'||k==='a'))return;
    }
    if(E.ro)return;
    if(ctrl&&k==='z'&&!ev.shiftKey){ev.preventDefault();desfazer();}
    else if((ctrl&&k==='y')||(ctrl&&ev.shiftKey&&k==='z')){ev.preventDefault();refazer();}
    else if(ctrl&&k==='c'){copiar();}
    else if(ctrl&&k==='v'){ev.preventDefault();colar();}
    else if(ctrl&&k==='d'){ev.preventDefault();copiar();colar(20);}
    else if(ctrl&&k==='a'){ev.preventDefault();selecionar(E.S.nos.map(function(n){return n.id;}));}
    else if(ev.key==='Delete'||ev.key==='Backspace'){if(E.sel.length||E.selLig){ev.preventDefault();tirarSel();}}
    else if(ev.key==='Escape'){selecionar([]);}
    else if(/^Arrow/.test(ev.key)&&E.sel.length&&!ehMapa()){
      ev.preventDefault();guardar();var p=ev.shiftKey?GRADE*4:GRADE,dx=ev.key==='ArrowLeft'?-p:ev.key==='ArrowRight'?p:0,dy=ev.key==='ArrowUp'?-p:ev.key==='ArrowDown'?p:0;
      E.sel.forEach(function(id){var n=no(id);n.x+=dx;n.y+=dy;});desenhar();
    }
  }
  function menu(btn,lista,acao){
    var b=$(btn),l=$(lista);
    b.addEventListener('click',function(ev){ev.stopPropagation();var abrir=l.hidden;document.querySelectorAll('.fx-menu-lista').forEach(function(x){x.hidden=true;});l.hidden=!abrir;b.setAttribute('aria-expanded',abrir?'true':'false');});
    l.addEventListener('click',function(ev){var x=ev.target.closest('button');if(!x)return;l.hidden=true;b.setAttribute('aria-expanded','false');acao(x);});
    document.addEventListener('click',function(ev){if(!l.hidden&&!ev.target.closest('.fx-menu')){l.hidden=true;b.setAttribute('aria-expanded','false');}});
  }

  // ---------- gravar ----------
  async function salvar(depois){
    if(E.salvando)return;var d=E.doc;
    var tit=(d._titulo!=null?d._titulo:d.titulo).trim();
    if(!tit){toast('Dê um nome ao fluxograma (painel da direita, com nada selecionado).','error');return;}
    E.salvando=true;var b=$('fxSalvar');if(b){b.disabled=true;b.textContent='Salvando…';}
    var teseNova=d._tese!=null?d._tese:null;
    if(ehMapa()){var pos=E.mapa.posicoes();E.S.nos.forEach(function(n){var p=pos[n.id];if(p){n.x=p.x;n.y=p.y;n.w=Math.max(40,p.w);n.h=Math.max(24,p.h);}});}
    var r=await _sb.rpc('fluxograma_salvar',{p_id:d.id,p_titulo:tit,p_conteudo:E.S,p_versao_base:d.versao,
      p_descricao:d._descricao!=null?d._descricao:null,p_nota:E.notaVersao||null,
      p_tese_id:teseNova?teseNova:null,p_modelo:d._modelo!=null?d._modelo:null,p_limpar_tese:teseNova==='' });
    E.salvando=false;if(b){b.disabled=false;b.textContent='Salvar';}
    if(r.error){toast('Não salvou: '+erroTxt(r.error),'error');return false;}
    d.versao=r.data.versao;d.titulo=tit;if(d._descricao!=null)d.descricao=d._descricao;
    if(teseNova!=null){d.tese_id=teseNova||null;var tt=L.teses.find(function(x){return x.id===teseNova;});d.tese=tt?tt.nome:null;}
    if(d._modelo!=null)d.modelo=d._modelo;
    delete d._titulo;delete d._descricao;delete d._tese;delete d._modelo;E.notaVersao=null;
    d.atualizado_em=new Date().toISOString();E.sujo=false;
    $('fxTit').innerHTML=esc(d.titulo)+' <small id="fxSituacao">'+selo(d.situacao)+(d.modelo?' '+selo('modelo'):'')+'</small>';
    estado();toast('Salvo (versão '+d.versao+').');
    if(depois)depois();
    return true;
  }
  async function publicar(){
    var d=E.doc;if(E.sujo){var ok=await salvar();if(!ok)return;}
    var nova=d.situacao==='publicado'?'rascunho':'publicado';
    var r=await _sb.rpc('fluxograma_situacao',{p_id:d.id,p_situacao:nova});
    if(r.error){toast(erroTxt(r.error),'error');return;}
    d.situacao=nova;$('fxPublicar').textContent=nova==='publicado'?'Voltar a rascunho':'Publicar';
    $('fxSituacao').innerHTML=selo(nova)+(d.modelo?' '+selo('modelo'):'');
    toast(nova==='publicado'?'Publicado: agora toda a equipe vê este fluxograma.':'Voltou a rascunho: só quem fez e o administrador veem.');
  }
  async function fazerCopia(){
    var r=await _sb.rpc('fluxograma_salvar',{p_id:null,p_titulo:('Cópia de '+E.doc.titulo).slice(0,140),p_conteudo:E.S,p_versao_base:null,p_descricao:E.doc.descricao,p_nota:'Cópia de "'+E.doc.titulo+'"',p_tese_id:E.doc.tese_id,p_modelo:null,p_limpar_tese:false});
    if(r.error){toast(erroTxt(r.error),'error');return;}
    if(E.sujo){toast('A cópia foi feita com o desenho atual. Este fluxograma continua com mudanças não salvas.');window.open('fluxogramas.html?id='+r.data.id,'_blank');return;}
    abrirFluxo(r.data.id);
  }
  function janelaTirar(){
    abrirJanela('<div class="md-cab"><h2 id="fxJTitulo">Tirar da lista</h2><p>O fluxograma sai da lista de todos. Nada se apaga: as versões ficam e ele pode voltar em "Tirados da lista".</p></div>'
      +'<div class="md-corpo"><div class="md-campo"><label for="fxTMot">Motivo (opcional)</label><input id="fxTMot" maxlength="200"></div><div class="md-erro" id="fxTErro"></div></div>'
      +'<div class="md-rod"><button class="btn" type="button" data-fechar>Cancelar</button><button class="btn btn-perigo" type="button" id="fxTOk">Tirar da lista</button></div>');
    $('fxTOk').onclick=function(){tirar(true,$('fxTMot').value);};
  }
  async function tirar(sim,motivo){
    var r=await _sb.rpc('fluxograma_tirar',{p_id:E.doc.id,p_motivo:motivo||null,p_voltar:!sim});
    if(r.error){if($('fxTErro'))$('fxTErro').textContent=erroTxt(r.error);else toast(erroTxt(r.error),'error');return;}
    fecharJanela();E.sujo=false;toast(sim?'Tirado da lista.':'De volta na lista.');
    setTimeout(function(){if(window.sagaRecarregar)sagaRecarregar();else location.href='fluxogramas.html?id='+E.doc.id;},400);
  }
  async function janelaVersoes(){
    abrirJanela('<div class="md-cab"><h2 id="fxJTitulo">Versões</h2><p>Cada Salvar guarda uma versão. Abrir uma antiga põe o desenho dela no quadro; ela só passa a valer quando o senhor salvar.</p></div><div class="md-corpo" id="fxVLista">Carregando…</div><div class="md-rod"><button class="btn" type="button" data-fechar>Fechar</button></div>');
    var r=await _sb.rpc('fluxograma_versoes',{p_id:E.doc.id});
    var box=$('fxVLista');if(!box)return;
    if(r.error){box.innerHTML='<div class="erro-caixa"><b>Não deu para ler as versões</b>'+esc(erroTxt(r.error))+'</div>';return;}
    var l=r.data||[];
    box.innerHTML=l.map(function(v){return '<div class="fx-ver"><div><b>Versão '+esc(v.versao)+(v.versao===E.doc.versao?' (atual)':'')+'</b><small>'+esc(dataHoraBr(v.salvo_em))+' · '+esc(v.por||'?')+' · '+esc(v.caixas)+' caixas'+(v.nota?' · '+esc(v.nota):'')+'</small></div>'
      +(v.versao!==E.doc.versao&&!E.ro?'<button class="btn" type="button" data-ver="'+esc(v.versao)+'">Abrir esta</button>':'')+'</div>';}).join('')||'<p class="fx-dica">Nenhuma versão.</p>';
    box.onclick=async function(ev){
      var b=ev.target.closest('[data-ver]');if(!b)return;b.disabled=true;
      var r2=await _sb.rpc('fluxograma_versao',{p_id:E.doc.id,p_versao:+b.dataset.ver});
      if(r2.error||!r2.data){b.disabled=false;toast(r2.error?erroTxt(r2.error):'Versão não encontrada.','error');return;}
      guardar();E.S=normDoc(r2.data.conteudo);E.notaVersao='Voltou ao desenho da versão '+b.dataset.ver;E.sel=[];E.selLig=null;
      fecharJanela();desenhar();painel();ajustar();toast('Desenho da versão '+b.dataset.ver+' no quadro. Salve para ele valer.');
    };
  }
  function voltar(){
    var ir=function(){E.sujo=false;sagaIrPara('fluxogramas.html');};
    if(!E.sujo){ir();return;}
    abrirJanela('<div class="md-cab"><h2 id="fxJTitulo">Mudanças não salvas</h2><p>O desenho mudou desde o último Salvar.</p></div><div class="md-corpo"><p>O que o senhor quer fazer?</p></div>'
      +'<div class="md-rod"><button class="btn esq" type="button" data-fechar>Continuar aqui</button><button class="btn btn-perigo" type="button" id="fxSairSem">Sair sem salvar</button><button class="btn btn-ouro" type="button" id="fxSalvarSair">Salvar e voltar</button></div>');
    $('fxSairSem').onclick=function(){fecharJanela();ir();};
    $('fxSalvarSair').onclick=function(){fecharJanela();salvar(ir);};
  }

  // ---------- exportar ----------
  function nomeArquivo(ext){return 'fluxograma_'+semAcento(E.doc.titulo).replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'').slice(0,60)+'.'+ext;}
  function pngDe(doc,escala){
    return new Promise(function(ok,falha){
      var st=ehMapa()?SagaFluxoMapa.estatico(doc,E.doc.titulo,{pdf:true,fundo:'#ffffff'}):svgEstatico(doc,{pdf:true,fundo:'#ffffff'}),s=st.svg,w=st.lim.w+2*st.pad,h=st.lim.h+2*st.pad;
      var k=Math.min(escala||2,4000/Math.max(w,h));
      s.setAttribute('width',w);s.setAttribute('height',h);
      var url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(s)],{type:'image/svg+xml'}));
      var img=new Image();
      img.onload=function(){var c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);var x=c.getContext('2d');x.scale(k,k);x.drawImage(img,0,0);URL.revokeObjectURL(url);ok({url:c.toDataURL('image/png'),w:w,h:h});};
      img.onerror=function(){URL.revokeObjectURL(url);falha(new Error('o navegador não conseguiu desenhar a imagem'));};
      img.src=url;
    });
  }
  async function exportarPng(){
    if(!E.S.nos.length){toast('O fluxograma está vazio.','error');return;}
    try{var p=await pngDe(E.S,2);var a=document.createElement('a');a.href=p.url;a.download=nomeArquivo('png');document.body.appendChild(a);a.click();a.remove();toast('Imagem PNG baixada.');}
    catch(e){toast('Não deu para gerar a imagem: '+(e.message||e),'error');}
  }
  async function exportarPdf(){
    if(!E.S.nos.length){toast('O fluxograma está vazio.','error');return;}
    if(!window.SagaPdf){toast('O gerador de PDF não carregou. Atualize a tela.','error');return;}
    try{
      var p=await pngDe(E.S,2.5),deitado=p.w>=p.h;
      SagaPdf.imprimir({titulo:E.doc.titulo,subtitulo:'Fluxograma · versão '+E.doc.versao+(E.doc.tese?' · '+E.doc.tese:''),arquivo:nomeArquivo('pdf').replace(/\.pdf$/,''),paisagem:deitado,
        paginas:['<div style="text-align:center"><img src="'+p.url+'" alt="" style="max-width:100%;max-height:'+(deitado?'165mm':'240mm')+';object-fit:contain"></div>'+(E.doc.descricao?'<p style="margin-top:8px;font-size:11px">'+esc(E.doc.descricao)+'</p>':'')]});
    }catch(e){toast('Não deu para gerar o PDF: '+(e.message||e),'error');}
  }

  window.SagaFluxogramas={estado:function(){return {L:L,E:E};},normDoc:normDoc,caminho:caminho};

  // ---------- início ----------
  (async function(){
    if(window.SagaUI&&SagaUI.carregar)await SagaUI.carregar('fluxogramas');
    var s=await _sb.auth.getSession();if(!s.data||!s.data.session){location.href='login_padrao_metalico.html';return;}
    ligarJanela();
    var id=null;try{id=new URLSearchParams(location.search).get('id');}catch(e){}
    var pt=carregarTeses();
    if(id){await pt;abrirEditor(id);return;}
    $('fxLista').hidden=false;
    if(window.SagaPaginacao)L.pag=SagaPaginacao.criar({tela:'fluxogramas',rotulo:'fluxogramas',padrao:50,aoMudar:function(){desenharLista();}});
    var est=window.SagaVolta?SagaVolta.estado('fluxogramas'):null;
    if(est&&typeof est==='object')L.f=Object.assign({},PADRAO,est);
    ligarLista();
    await pt;desenharFiltros();
    await carregarLista();
    if(window.SagaVolta)SagaVolta.registrar('fluxogramas',{ler:function(){return Object.assign({},L.f);},aplicar:function(o){L.f=Object.assign({},PADRAO,o||{});desenharFiltros();desenharLista();}});
  })();
})();
