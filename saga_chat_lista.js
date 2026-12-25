/* LISTA DAS CONVERSAS DO CHAT, RETRÁTIL E AJUSTÁVEL (25/12/2026, Dr. Victor: "quero o menu das conversas retrátil
   também e ajustável, podendo deixar menor ou maior").
   - Botão (setinha dupla) no alto da lista recolhe a lista numa faixa fina com as fotos das conversas e o número de
     não lidas; a conversa aberta ocupa a largura. Clicar de novo abre. Movimento de 320 ms na curva do sistema
     (respeita "Efeitos de movimento").
   - Divisória entre a lista e a conversa: arrastar muda a largura (220 a 520 px), duplo clique ou Enter volta ao
     padrão, setas ← → (Shift = passo maior), Home e End pelo teclado. Mesmo comportamento da divisória da ficha.
   - Lembrado em localStorage 'saga-chat-lista-largura' (px) e 'saga-chat-lista-recolhida' ('1'), que acompanham a
     conta pelo sagaSinc; o trecho do <head> aplica antes do 1º desenho. No celular (até 760 px) nada muda. */
(function(global){
  'use strict';
  var CH_W='saga-chat-lista-largura',CH_R='saga-chat-lista-recolhida',MIN=220,MAX=520,FAIXA=72,DUR=320,
      EASE='cubic-bezier(.22,.78,.25,1)',html=document.documentElement;
  var lista,btn,div,alca,anim=null;
  function semMov(){try{return localStorage.getItem('saga-movimento')==='reduzido';}catch(e){return false;}}
  function celular(){return global.matchMedia&&global.matchMedia('(max-width:760px)').matches;}
  function ler(k){try{return localStorage.getItem(k);}catch(e){return null;}}
  function gravar(k,v){try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}}
  function larguraSalva(){var w=parseInt(ler(CH_W),10);return w>=MIN&&w<=MAX?w:null;}
  function recolhida(){return html.getAttribute('data-chat-lista')==='recolhida';}
  function maxAgora(){var area=lista&&lista.parentNode,t=area?area.getBoundingClientRect().width:0;return Math.max(MIN,Math.min(MAX,t-380));}
  function aplicarLargura(w){
    if(w==null){html.removeAttribute('data-chat-lista-w');html.style.removeProperty('--chat-lista-w');}
    else{html.setAttribute('data-chat-lista-w','');html.style.setProperty('--chat-lista-w',Math.round(w)+'px');}
    aria();}
  function aria(){if(!alca||!lista)return;var w=Math.round(lista.getBoundingClientRect().width);
    alca.setAttribute('aria-valuemin',String(MIN));alca.setAttribute('aria-valuemax',String(Math.round(maxAgora())));
    alca.setAttribute('aria-valuenow',String(w));alca.setAttribute('aria-valuetext','Lista de conversas com '+w+' pixels');}
  function marcarBotao(){if(!btn)return;var r=recolhida(),t=r?'Abrir a lista de conversas':'Recolher a lista de conversas';
    btn.setAttribute('aria-expanded',r?'false':'true');btn.title=t;btn.setAttribute('aria-label',t);}
  function pararAnim(){if(anim){try{anim.cancel();}catch(e){}anim=null;}if(lista){lista.classList.remove('cl-anim');lista.style.removeProperty('--cl-alvo');}}
  /* recolher/abrir: anima a largura; durante o movimento o conteúdo fica com a largura aberta e é recortado
     (nada se espreme nem quebra linha), e o estado final só entra no fim */
  function definirRecolhida(r,animar){
    if(r===recolhida()){marcarBotao();return;}
    pararAnim();
    var de=lista.getBoundingClientRect().width;
    function fim(){if(r)html.setAttribute('data-chat-lista','recolhida');else html.removeAttribute('data-chat-lista');marcarBotao();}
    gravar(CH_R,r?'1':null);
    if(!animar||semMov()||celular()||!lista.animate){fim();aria();return;}
    if(r){// recolher: o conteúdo aberto vai sendo recortado até a faixa
      lista.style.setProperty('--cl-alvo',de+'px');lista.classList.add('cl-anim');
      anim=lista.animate({width:[de+'px',FAIXA+'px']},{duration:DUR,easing:EASE,fill:'forwards'});
      anim.onfinish=function(){fim();pararAnim();aria();};
    }else{// abrir: o conteúdo já nasce na largura final e vai aparecendo
      fim();var para=lista.getBoundingClientRect().width;
      lista.style.setProperty('--cl-alvo',para+'px');lista.classList.add('cl-anim');
      anim=lista.animate({width:[de+'px',para+'px']},{duration:DUR,easing:EASE});
      anim.onfinish=function(){anim=null;pararAnim();aria();};
    }
  }
  function mudarLargura(w,gravarJa){w=Math.max(MIN,Math.min(maxAgora(),w));aplicarLargura(w);if(gravarJa)gravar(CH_W,String(Math.round(w)));return w;}
  function padrao(){aplicarLargura(null);gravar(CH_W,null);}
  function reaplicar(){// escolha vinda de outro aparelho (sagaSinc) ou de outra aba
    aplicarLargura(larguraSalva());var r=ler(CH_R)==='1';if(r!==recolhida())definirRecolhida(r,false);marcarBotao();}
  function iniciar(){
    lista=document.getElementById('listaConversas');btn=document.getElementById('clRecolher');div=document.getElementById('clDivisor');
    if(!lista||!btn||!div)return;alca=div.firstElementChild;
    marcarBotao();
    btn.addEventListener('click',function(){definirRecolhida(!recolhida(),true);});
    var arr=null,raf=0,ux=0;
    alca.addEventListener('pointerdown',function(ev){if(ev.button!==0)return;ev.preventDefault();
      arr={x0:lista.getBoundingClientRect().left};try{alca.setPointerCapture(ev.pointerId);}catch(e){}
      alca.classList.add('cl-on');html.classList.add('cl-arrastando');});
    alca.addEventListener('pointermove',function(ev){if(!arr)return;ux=ev.clientX;if(raf)return;
      raf=requestAnimationFrame(function(){raf=0;if(arr)mudarLargura(ux-arr.x0,false);});});
    function soltar(){if(!arr)return;arr=null;if(raf){cancelAnimationFrame(raf);raf=0;}
      alca.classList.remove('cl-on');html.classList.remove('cl-arrastando');
      var w=larguraSalva(),v=parseInt(html.style.getPropertyValue('--chat-lista-w'),10);if(v>=MIN)gravar(CH_W,String(v));else if(w==null)gravar(CH_W,null);}
    alca.addEventListener('pointerup',soltar);alca.addEventListener('pointercancel',soltar);alca.addEventListener('lostpointercapture',soltar);
    alca.addEventListener('dblclick',function(ev){ev.preventDefault();padrao();});
    alca.addEventListener('keydown',function(ev){var k=ev.key,passo=ev.shiftKey?60:16,w0=lista.getBoundingClientRect().width;
      if(k==='ArrowLeft'||k==='ArrowDown'){ev.preventDefault();mudarLargura(w0-passo,true);}
      else if(k==='ArrowRight'||k==='ArrowUp'){ev.preventDefault();mudarLargura(w0+passo,true);}
      else if(k==='Home'){ev.preventDefault();mudarLargura(MIN,true);}
      else if(k==='End'){ev.preventDefault();mudarLargura(MAX,true);}
      else if(k==='Enter'){ev.preventDefault();padrao();}});
    global.addEventListener('saga-preferencias-chegaram',reaplicar);
    global.addEventListener('storage',function(e){if(e.key===CH_W||e.key===CH_R)reaplicar();});
    global.addEventListener('resize',aria);
    // o destaque da conversa aberta tem largura fixa: acompanha a lista quando ela muda de largura
    var scroll=document.getElementById('conversasScroll');
    if(scroll&&global.ResizeObserver&&typeof global.posicionarDestaqueConversa==='function')try{
      new ResizeObserver(function(){var d=scroll.querySelector('.destaque-conversa');if(d)global.posicionarDestaqueConversa(scroll,d,null);}).observe(scroll);}catch(e){}
    aria();
  }
  global.SagaChatLista={recolher:function(){definirRecolhida(true,true);},abrir:function(){definirRecolhida(false,true);},padrao:padrao};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
})(window);
