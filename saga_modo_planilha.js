/* =====================================================================
   SAGA ADV · MODO PLANILHA (08/12/2026, Dr. Victor; sugestão da equipe Tamires/Társila)
   Planilhas do Jurídico e da Captação (lista_processos_padrao_metalico.html): o botão "Modo planilha"
   esconde os gráficos e o painel de acompanhamento, recolhe o menu lateral (a barra de cima fica) e deixa
   só a planilha e os filtros; o botão "Filtros" recolhe também os filtros, ficando só a planilha.
   Sai pelo mesmo botão (o menu lateral volta como estava antes de entrar).
   Lembrado por tela neste navegador e na conta (sagaSinc): localStorage 'saga-modo-planilha-<fase>' = '1'
   e 'saga-modo-planilha-filtros-<fase>' = 'fechados'. A classe html.sp-modo-planilha é posta ANTES do
   1º desenho pelo trecho no <head> da tela (nada pisca ao abrir).
   O menu lateral usa a MESMA escolha do botão de menu (saga-sidebar-colapsada): trocar de tela não muda nada
   no menu (regra suprema). 'saga-modo-planilha-menu' = 'aberto' lembra que o menu estava aberto antes.
   ===================================================================== */
(function(){
  'use strict';
  var html=document.documentElement;
  function fase(){return (typeof FASE_FIXA==='string'&&FASE_FIXA)?FASE_FIXA:'juridico';}
  function ler(k){try{return localStorage.getItem(k);}catch(e){return null;}}
  function gravar(k,v){try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}}
  var K_MODO=function(){return 'saga-modo-planilha-'+fase();},K_FILT=function(){return 'saga-modo-planilha-filtros-'+fase();};
  var semMov=function(){return ler('saga-movimento')==='reduzido';};
  var CURVA='cubic-bezier(.22,.78,.25,1)';
  // recolhe/abre um bloco com o movimento do sistema, sem mexer no hidden de quem o controla (gráficos, painel)
  function animar(el,fechar,fim){
    if(!el||!el.isConnected||semMov()||getComputedStyle(el).display==='none'&&fechar){if(fim)fim();return;}
    var limpar=function(){['height','opacity','transform','overflow','transition','marginBottom','marginTop','paddingTop','paddingBottom'].forEach(function(k){el.style[k]='';});};
    var h=el.offsetHeight;
    el.style.overflow='hidden';
    if(fechar){
      el.style.height=h+'px';void el.offsetHeight;
      el.style.transition='height 380ms '+CURVA+',opacity 260ms ease,transform 380ms '+CURVA+',margin 380ms '+CURVA+',padding 380ms '+CURVA;
      el.style.height='0px';el.style.opacity='0';el.style.transform='translateY(-8px)';el.style.marginBottom='0px';el.style.marginTop='0px';el.style.paddingTop='0px';el.style.paddingBottom='0px';
      setTimeout(function(){limpar();if(fim)fim();},400);
    }else{
      if(fim)fim(); // a classe sai primeiro: o bloco volta a existir e abre a partir de 0
      if(getComputedStyle(el).display==='none'){limpar();return;}
      var alvo=el.scrollHeight;
      el.style.height='0px';el.style.opacity='0';el.style.transform='translateY(-8px)';void el.offsetHeight;
      el.style.transition='height 380ms '+CURVA+',opacity 300ms ease,transform 380ms '+CURVA;
      el.style.height=alvo+'px';el.style.opacity='1';el.style.transform='none';
      setTimeout(limpar,400);
    }
  }
  function blocosModo(){return ['.pr-graficos-secao','#painelAcompanhamento','#spLotes'].map(function(s){return document.querySelector(s);}).filter(Boolean);}
  function blocosFiltros(){return ['#spAbas','.barra-filtros','#tagsAtivas','#spBarra'].map(function(s){return document.querySelector(s);}).filter(Boolean);}
  function emModo(){return html.classList.contains('sp-modo-planilha');}
  function filtrosFechados(){return html.classList.contains('sp-modo-filtros-fechados');}
  // ---------- menu lateral: a mesma escolha do botão de menu ----------
  function menu(){return document.getElementById('sidebarSaga');}
  function celular(){return window.innerWidth<=760;}
  function recolherMenu(recolher){
    var sb=menu();if(!sb||celular())return;
    if(sb.classList.contains('collapsed')===recolher)return;
    // 25/12/2026: o mesmo efeito liso do botão de menu (saga_ui.js, sagaMenuAlternar)
    if(window.sagaMenuAlternar)window.sagaMenuAlternar(recolher,{gravar:false});
    else sb.classList.toggle('collapsed',recolher);
    gravar('saga-sidebar-colapsada',recolher?'true':'false');
    var ham=document.getElementById('hamburger');if(ham)ham.classList.toggle('ativo',recolher);
  }
  // ---------- botões ----------
  function botoes(){
    var modo=document.getElementById('btnModoPlanilha'),filt=document.getElementById('btnModoFiltros');
    if(modo){modo.setAttribute('aria-pressed',emModo()?'true':'false');modo.classList.toggle('active',emModo());
      modo.title=emModo()?'Sair do modo planilha: volta os gráficos, o painel e o menu lateral':'Modo planilha: só a planilha e os filtros, com o menu lateral recolhido';
      modo.querySelector('span').textContent=emModo()?'Sair do modo planilha':'Modo planilha';}
    if(filt){filt.hidden=!emModo();var ab=!filtrosFechados();filt.setAttribute('aria-pressed',ab?'true':'false');filt.classList.toggle('active',ab);
      var n=contarFiltros();filt.querySelector('span').textContent=(ab?'Recolher filtros':'Filtros')+(n&&!ab?' ('+n+')':'');
      filt.title=ab?'Recolher os filtros: fica só a planilha':'Mostrar os filtros'+(n?' ('+n+' em uso)':'');}
  }
  function contarFiltros(){
    var t=document.getElementById('tagsAtivas'),n=t?t.querySelectorAll('.tag-ativa,.tag,[data-tag]').length:0;
    var b=document.getElementById('inputBusca');if(b&&b.value.trim())n++;
    return n;
  }
  function criarBotoes(){
    if(document.getElementById('btnModoPlanilha'))return;
    var cab=document.querySelector('.header-pagina > div:last-child');if(!cab)return;
    var ico='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="1.5" stroke="currentColor" stroke-width="1.7"/><path d="M3 9h18M3 14h18M9 4v16M15 4v16" stroke="currentColor" stroke-width="1.4"/></svg>';
    var icoF='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 5h16l-6 7.5V19l-4 1.5v-8z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    var w=document.createElement('div');w.className='sp-modo-botoes';
    w.innerHTML='<button type="button" class="pr-toggle sp-modo-btn" id="btnModoFiltros" aria-controls="spAbas" hidden>'+icoF+'<span>Filtros</span></button>'+
      '<button type="button" class="pr-toggle sp-modo-btn" id="btnModoPlanilha" aria-pressed="false">'+ico+'<span>Modo planilha</span></button>';
    cab.insertBefore(w,cab.firstChild);
    document.getElementById('btnModoPlanilha').addEventListener('click',function(){definirModo(!emModo());});
    document.getElementById('btnModoFiltros').addEventListener('click',function(){definirFiltros(!filtrosFechados());});
    botoes();
  }
  function definirModo(ligar){
    if(ligar===emModo())return;
    if(ligar){
      var sb=menu();
      gravar('saga-modo-planilha-menu',sb&&!sb.classList.contains('collapsed')&&!celular()?'aberto':null);
      gravar(K_MODO(),'1');
      var bs=blocosModo(),falta=bs.length;
      var fim=function(){if(--falta>0)return;html.classList.add('sp-modo-planilha');if(filtrosFechadosGuardado())html.classList.add('sp-modo-filtros-fechados');botoes();};
      if(!falta){falta=1;fim();}else bs.forEach(function(el){animar(el,true,fim);});
      // filtros que já estavam recolhidos da outra vez: recolhem junto
      if(filtrosFechadosGuardado())blocosFiltros().forEach(function(el){animar(el,true);});
      recolherMenu(true);
    }else{
      gravar(K_MODO(),null);
      var volta=ler('saga-modo-planilha-menu')==='aberto';gravar('saga-modo-planilha-menu',null);
      var tirar=function(){html.classList.remove('sp-modo-planilha','sp-modo-filtros-fechados');};
      var bs2=blocosModo().concat(filtrosFechados()?blocosFiltros():[]),primeiro=true;
      bs2.forEach(function(el){animar(el,false,function(){if(primeiro){primeiro=false;tirar();}});});
      if(primeiro)tirar();
      if(volta)recolherMenu(false);
      botoes();
      // os gráficos se desenham de novo no tamanho certo
      try{if(typeof renderGraficosProcessos==='function')setTimeout(renderGraficosProcessos,60);}catch(e){}
    }
  }
  function filtrosFechadosGuardado(){return ler(K_FILT())==='fechados';}
  function definirFiltros(fechar){
    if(!emModo())return;
    gravar(K_FILT(),fechar?'fechados':null);
    var bs=blocosFiltros();
    if(fechar){var falta=bs.length||1;var fim=function(){if(--falta>0)return;html.classList.add('sp-modo-filtros-fechados');botoes();};if(!bs.length)fim();else bs.forEach(function(el){animar(el,true,fim);});}
    else{var primeiro=true;bs.forEach(function(el){animar(el,false,function(){if(primeiro){primeiro=false;html.classList.remove('sp-modo-filtros-fechados');botoes();}});});if(primeiro){html.classList.remove('sp-modo-filtros-fechados');botoes();}}
  }
  function estilos(){
    if(document.getElementById('spModoPlanilhaCss'))return;
    var st=document.createElement('style');st.id='spModoPlanilhaCss';
    st.textContent='.sp-modo-botoes{display:flex;gap:6px;align-items:center}'+
      '.sp-modo-btn{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}'+
      '@media(max-width:700px){.sp-modo-botoes{width:100%}.sp-modo-btn{flex:1;justify-content:center;min-height:40px}}';
    document.head.appendChild(st);
  }
  function iniciar(){
    estilos();criarBotoes();
    // a escolha guardada vale (o trecho do <head> já pôs a classe antes do 1º desenho)
    if(ler(K_MODO())==='1'){html.classList.add('sp-modo-planilha');if(filtrosFechadosGuardado())html.classList.add('sp-modo-filtros-fechados');}
    else html.classList.remove('sp-modo-planilha','sp-modo-filtros-fechados');
    botoes();
    // filtros mudaram: o número no botão "Filtros" acompanha
    var t=document.getElementById('tagsAtivas');if(t&&window.MutationObserver)new MutationObserver(botoes).observe(t,{childList:true,subtree:true});
    var b=document.getElementById('inputBusca');if(b)b.addEventListener('input',botoes);
  }
  window.SagaModoPlanilha={ligar:function(){definirModo(true);},desligar:function(){definirModo(false);},filtros:definirFiltros,ativo:emModo};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
})();
