/* LISTA DAS CONVERSAS DO CHAT, RETRÁTIL E AJUSTÁVEL (25/12/2026, Dr. Victor: "quero o menu das conversas retrátil
   também e ajustável, podendo deixar menor ou maior").
   - Botão (setinha dupla) no alto da lista recolhe a lista numa faixa fina com as fotos das conversas e o número de
     não lidas; a conversa aberta ocupa a largura. Clicar de novo abre. Desde 26/12/2026 com a MESMA dinâmica do menu lateral
     (sagaMenuAlternar): 300 ms na curva do sistema, nomes que somem e voltam aos poucos, fotos paradas, abre por cima ao passar
     o mouse (respeita "Efeitos de movimento").
   - Divisória entre a lista e a conversa: arrastar muda a largura (220 a 520 px), duplo clique ou Enter volta ao
     padrão, setas ← → (Shift = passo maior), Home e End pelo teclado. Mesmo comportamento da divisória da ficha.
   - Lembrado em localStorage 'saga-chat-lista-largura' (px) e 'saga-chat-lista-recolhida' ('1'), que acompanham a
     conta pelo sagaSinc; o trecho do <head> aplica antes do 1º desenho. No celular (até 760 px) nada muda. */
(function(global){
  'use strict';
  var CH_W='saga-chat-lista-largura',CH_R='saga-chat-lista-recolhida',MIN=220,MAX=520,html=document.documentElement;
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
  /* MESMA DINÂMICA DO MENU LATERAL (26/12/2026, Dr. Victor): cópia do sagaMenuAlternar (saga_ui.js). O lugar que a lista ocupa
     muda UMA vez; a lista encolhe por cima (largura + margem que compensa) ou é revelada por um recorte já na largura final, e a
     conversa ao lado desliza colada na borda só com translate, tudo pelo mesmo relógio, 300 ms na curva do sistema (ao recolher,
     a largura espera 60 ms para os nomes saírem antes). Os nomes somem/voltam pelo CSS (fade + leve deslize). */
  function curvaSistema(){
    var x1=.22,y1=.78,x2=.25,y2=1;
    var bx=function(s){return 3*(1-s)*(1-s)*s*x1+3*(1-s)*s*s*x2+s*s*s;},by=function(s){return 3*(1-s)*(1-s)*s*y1+3*(1-s)*s*s*y2+s*s*s;};
    return function(t){var a=0,b=1,s=t;for(var i=0;i<22;i++){s=(a+b)/2;if(bx(s)<t)a=s;else b=s;}return by(s);};
  }
  function movReduzido(){return semMov()||html.classList.contains('saga-sem-movimento');}
  function pararAnim(){if(anim){anim.fim();anim=null;}}
  function aplicarEstado(r){if(r)html.setAttribute('data-chat-lista','recolhida');else html.removeAttribute('data-chat-lista');marcarBotao();}
  function definirRecolhida(r,animar){
    if(r===recolhida()&&!lista.classList.contains('cl-mouse')){marcarBotao();return;}
    pararAnim();
    gravar(CH_R,r?'1':null);
    var irmaos=[];for(var el=lista.nextElementSibling;el;el=el.nextElementSibling){if(!el.getClientRects().length)continue;var po=getComputedStyle(el).position;if(po==='fixed'||po==='absolute')continue;irmaos.push(el);}
    var pai=lista.parentElement,antes=irmaos.map(function(el){return el.getBoundingClientRect().left;});
    var w0=lista.getBoundingClientRect().width;
    var cont=irmaos[irmaos.length-1];
    var pode=animar&&!movReduzido()&&!celular()&&cont&&!document.hidden&&w0>0;
    var st=lista.style,props=['width','min-width','max-width','flex-basis','margin-right','clip-path'];
    var por=function(k,v){st.setProperty(k,v,'important');};
    if(!pode){lista.classList.remove('cl-mouse');aplicarEstado(r);aria();return;}
    // 1) o lugar ocupado vai direto para o final (a ÚNICA medida da tela); a lista continua com a largura de antes
    lista.classList.add('cl-anim');lista.classList.remove('cl-mouse');aplicarEstado(r);
    // a medida vale pelo que continua à vista depois da troca (a divisória some na faixa recolhida)
    var idx=-1;irmaos.forEach(function(el,i){if(idx<0&&el.getClientRects().length)idx=i;});
    if(idx<0){lista.classList.remove('cl-anim');aria();return;}
    cont=irmaos[idx];var L0=antes[idx];
    var F=lista.getBoundingClientRect().width;
    var recorte=!r&&w0<F;
    if(recorte){por('width',F+'px');por('min-width',F+'px');por('max-width',F+'px');por('flex-basis',F+'px');por('margin-right','0px');por('clip-path','inset(0px '+(F-w0)+'px 0px 0px)');}
    else{por('width',w0+'px');por('min-width',w0+'px');por('max-width',w0+'px');por('flex-basis',w0+'px');por('margin-right',(F-w0)+'px');}
    var paiCp=pai?pai.style.getPropertyValue('clip-path'):'';
    if(pai)pai.style.setProperty('clip-path','inset(-9999px 0px -9999px -9999px)','important');
    var L1=cont.getBoundingClientRect().left,dx=L0-L1,trAntes=[];
    irmaos.forEach(function(el){trAntes.push([el,el.style.getPropertyValue('translate'),el.style.getPropertyValue('will-change')]);
      el.style.setProperty('will-change','translate');el.style.setProperty('translate',dx+'px 0');});
    var curva=curvaSistema(),D=300,ATRASO=r?60:0;
    var pintar=function(p){
      var W=w0+(F-w0)*p;
      if(recorte)por('clip-path','inset(0px '+Math.max(0,F-W)+'px 0px 0px)');
      else{por('width',W+'px');por('min-width',W+'px');por('max-width',W+'px');por('flex-basis',W+'px');por('margin-right',(F-W)+'px');}
      var x=dx*(1-p);irmaos.forEach(function(el){el.style.setProperty('translate',(Math.abs(x)<.05?0:x)+'px 0');});
    };
    var t0=null,raf=0,acabou=false,tm=null;
    var fim=function(){
      if(acabou)return;acabou=true;clearTimeout(tm);cancelAnimationFrame(raf);anim=null;
      trAntes.forEach(function(x){var el=x[0];if(x[1])el.style.setProperty('translate',x[1]);else el.style.removeProperty('translate');if(x[2])el.style.setProperty('will-change',x[2]);else el.style.removeProperty('will-change');});
      props.forEach(function(k){st.removeProperty(k);});void lista.offsetWidth;
      lista.classList.remove('cl-anim');
      if(pai){if(paiCp)pai.style.setProperty('clip-path',paiCp);else pai.style.removeProperty('clip-path');}
      aria();
    };
    var quadro=function(){
      if(acabou)return;
      var ts=performance.now();
      if(t0===null){t0=ts;clearTimeout(tm);tm=setTimeout(function(){pintar(1);fim();},D+ATRASO+600);}
      if(global.__sagaChatListaCongelar!=null){pintar(global.__sagaChatListaCongelar);raf=requestAnimationFrame(quadro);return;} // só para os testes
      var t=(ts-t0-ATRASO)/D;
      if(t>=1){pintar(1);fim();return;}
      pintar(t<=0?0:curva(t));
      raf=requestAnimationFrame(quadro);
    };
    raf=requestAnimationFrame(quadro);
    tm=setTimeout(function(){pintar(1);fim();},4000);
    anim={fim:fim};
  }
  /* recolhida: passando o mouse, abre por cima da conversa (como o menu lateral recolhido): 90 ms para abrir, 160 ms para fechar */
  function ligarMouse(){
    var tA=null,tF=null;
    var dentro=function(e){var r=lista.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<r.right&&e.clientY>=r.top&&e.clientY<r.bottom;};
    lista.addEventListener('mouseenter',function(){
      if(celular()||!recolhida()||anim||!global.matchMedia('(hover:hover)').matches)return;
      clearTimeout(tF);tA=setTimeout(function(){lista.classList.add('cl-mouse');},90);});
    lista.addEventListener('mouseleave',function(e){
      if(lista.classList.contains('cl-mouse')&&dentro(e))return;
      clearTimeout(tA);tF=setTimeout(function(){lista.classList.remove('cl-mouse');},160);});
    // o nome da conversa ao parar o mouse sobre a foto (faixa recolhida)
    lista.addEventListener('mouseover',function(e){var it=e.target.closest&&e.target.closest('.item-conversa');if(!it||it.title)return;
      var n=it.querySelector('.nome-conversa');if(n)it.title=n.textContent.trim();});
  }
  function mudarLargura(w,gravarJa){w=Math.max(MIN,Math.min(maxAgora(),w));aplicarLargura(w);if(gravarJa)gravar(CH_W,String(Math.round(w)));return w;}
  function padrao(){aplicarLargura(null);gravar(CH_W,null);}
  function reaplicar(){// escolha vinda de outro aparelho (sagaSinc) ou de outra aba
    aplicarLargura(larguraSalva());var r=ler(CH_R)==='1';if(r!==recolhida())definirRecolhida(r,false);marcarBotao();}
  function iniciar(){
    lista=document.getElementById('listaConversas');btn=document.getElementById('clRecolher');div=document.getElementById('clDivisor');
    if(!lista||!btn||!div)return;alca=div.firstElementChild;
    marcarBotao();ligarMouse();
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
