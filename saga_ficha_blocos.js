/* SAGA · Ficha do cliente organizada e retrátil (19/11/2026, Dr. Victor; opção C escolhida por ele).
   "Quero poder deixar tudo em modo retrátil, como um menu suspenso. Se eu quiser deixar tudo recolhido, só o primeiro
   cartão (nome do cliente) fica fixo; o resto eu posso ocultar. Se eu ocultar as informações de um lado, as centrais
   expandem."
   - Cada bloco da ficha (seções com data-bloco no HTML) ganha o título clicável com a setinha: abre e recolhe com o
     movimento do sistema (window.sagaRecolher); fechado, mostra um resumo curto ("2 tarefas", "3 comentários").
   - Botão "Organizar a ficha ▾" no canto do cartão do cliente (02/12; antes era a faixa "Blocos da ficha"): Abrir tudo,
     Recolher tudo e Colunas (As duas / Só a do meio / Só a lateral; a coluna que sobra ocupa a largura toda e fica uma
     faixa fina para trazer a outra de volta). O "Organizar blocos" (ordem, coluna e esconder bloco) SAIU em 02/12, a
     pedido do Dr. Victor: a ordem é sempre a padrão.
   - Tudo lembrado NESTE navegador (localStorage 'saga-ficha-blocos'). O cartão de cima (nome, contatos, abas) é fixo.
   - Links que pedem um bloco (&foco=pagamentos, &foco=andamentos, &foco=comentarios) abrem o bloco sozinhos.
   - Respeita a chavinha "Efeitos de movimento" (saga-movimento = 'reduzido' troca na hora).
   Bloco novo na ficha: pôr data-bloco (e data-titulo, se o título for desenhado depois pelo JS) e acrescentar em BLOCOS. */
(function(global){
  'use strict';
  var CHAVE='saga-ficha-blocos';
  // ordem e coluna padrão; resumo = texto curto quando o bloco está fechado
  var BLOCOS=[
    {k:'processo',col:'meio',nome:'Processo (situação, fase, etiquetas, petição)'},
    {k:'dados',col:'meio',nome:'Dados do processo'},
    {k:'recursos',col:'meio',nome:'Recursos deste processo',resumo:function(c){var b=c.querySelector('.rec-tit b');return b?n(b.textContent,'recurso','recursos'):'nenhum';}},
    {k:'resumo_agente',col:'meio',nome:'Resumo do agente de petições'},
    {k:'checklists',col:'meio',nome:'Listas de verificação',resumo:function(c){var q=c.querySelectorAll('.checklist-bloco').length;return q?n(q,'lista de verificação','listas de verificação'):'nenhum';}},
    {k:'atendimentos',col:'meio',nome:'Atendimentos'},
    // 02/12 (Dr. Victor): os blocos do histórico do processo ficam JUNTOS no fim da coluna do meio, nesta ordem:
    // Linha do tempo → Andamentos no tribunal (CNJ) → Comentários e histórico.
    // 21/11 (ideia 3 do check-up): a Linha do tempo começa FECHADA e só carrega quando a pessoa abre (saga_linha_tempo.js)
    {k:'linha_tempo',col:'meio',nome:'Linha do tempo',fechadoPadrao:true},
    {k:'andamentos',col:'meio',nome:'Andamentos no tribunal (CNJ)',resumo:function(c){var b=c.querySelector('.and-tit b');return b?n(b.textContent,'andamento','andamentos'):'';}},
    {k:'comentarios',col:'meio',nome:'Comentários e histórico',resumo:function(c){var q=c.querySelectorAll('#timeline .item-timeline:not(.evento-sistema)').length;return q?n(q,'comentário','comentários'):'nenhum comentário';}},
    {k:'retorno',col:'lado',nome:'Retorno agendado',resumo:function(c){var t=c.querySelector('#blocoRetorno .titulo-retorno,#blocoRetorno h4,#blocoRetorno strong,#blocoRetorno b');return t?curto(t.textContent):'';}},
    {k:'partes',col:'lado',nome:'Partes do processo',resumo:function(c){var t=c.querySelector('#secaoPartes > .secao-titulo');var m=t&&t.textContent.match(/\((\d+)\)/);return m?n(m[1],'parte','partes'):'';}},
    {k:'responsavel',col:'lado',nome:'Responsável',resumo:function(c){var t=c.querySelector('.responsavel-nome');return t?curto(t.textContent):'';}},
    {k:'pastas',col:'lado',nome:'Pastas e documentos'},
    {k:'tarefas',col:'lado',nome:'Tarefas e intimações',resumo:function(c){var q=c.querySelectorAll('#taskList .item-tarefa-mini').length;return q?n(q,'item aberto','itens abertos'):'nada aberto';}},
    {k:'pagamentos',col:'lado',nome:'Pagamentos'},
    {k:'emails',col:'lado',nome:'E-mails enviados'},
    {k:'agente',col:'lado',nome:'Agente de petições'},
    {k:'notas',col:'lado',nome:'Notas',resumo:function(c){var q=c.querySelectorAll('.nota-ficha').length;return q?n(q,'nota','notas'):'nenhuma';}},
    {k:'acoes',col:'lado',nome:'Ações'}];
  function n(q,um,varios){q=parseInt(q,10)||0;return q+' '+(q===1?um:varios);}
  function curto(t){t=String(t||'').replace(/\s+/g,' ').trim();return t.length>34?t.slice(0,33)+'…':t;}
  function semMovimento(){try{return localStorage.getItem('saga-movimento')==='reduzido';}catch(e){return false;}}
  function ler(){var p=null;try{p=JSON.parse(localStorage.getItem(CHAVE)||'null');}catch(e){}p=p&&typeof p==='object'?p:{};
    return {fechados:Array.isArray(p.fechados)?p.fechados:[],ocultos:Array.isArray(p.ocultos)?p.ocultos:[],colunas:['ambas','meio','lado'].indexOf(p.colunas)>=0?p.colunas:'ambas',
      ordem:p.ordem&&Array.isArray(p.ordem.meio)&&Array.isArray(p.ordem.lado)?p.ordem:null,vistos:Array.isArray(p.vistos)?p.vistos:[]};}
  var P=ler();
  // 02/12 (Dr. Victor: "a organização de blocos vira bagunça"): saiu o "Organizar blocos"; a ordem e a coluna de cada
  // bloco são SEMPRE as do padrão e ninguém esconde bloco. Fica só abrir/recolher (cada bloco e todos) e as colunas.
  if(P.ordem||P.ocultos.length){P.ordem=null;P.ocultos=[];try{localStorage.setItem(CHAVE,JSON.stringify(P));}catch(e){}}
  // bloco novo que nasce fechado (fechadoPadrao): na 1ª vez entra na lista dos fechados; depois vale a escolha da pessoa
  BLOCOS.forEach(function(d){if(d.fechadoPadrao&&P.vistos.indexOf(d.k)<0){P.vistos.push(d.k);if(P.fechados.indexOf(d.k)<0)P.fechados.push(d.k);try{localStorage.setItem(CHAVE,JSON.stringify(P));}catch(e){}}});
  function gravar(){try{localStorage.setItem(CHAVE,JSON.stringify(P));}catch(e){}}
  var B={};// k -> {def, el, cab, corpo, res}
  var corpoFicha,colMeio,colLado,barra,trilho;

  function seta(){return '<span class="fb-seta" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';}
  // monta um bloco: o título existente vira o botão (botões de dentro dele continuam funcionando); sem título fixo, cria um
  function montar(def){
    var el=document.querySelector('[data-bloco="'+def.k+'"]');if(!el)return;
    var cab=null,primeiro=el.firstElementChild;
    if(!el.hasAttribute('data-titulo')&&primeiro&&primeiro.classList.contains('secao-titulo'))cab=primeiro;
    else{cab=document.createElement('div');cab.className='secao-titulo';cab.textContent=el.getAttribute('data-titulo')||def.nome;el.insertBefore(cab,el.firstChild);}
    cab.classList.add('fb-cab');cab.setAttribute('role','button');cab.setAttribute('tabindex','0');
    cab.insertAdjacentHTML('afterbegin',seta());
    var res=document.createElement('span');res.className='fb-resumo';
    // o resumo fica antes dos botões do título (ex.: "+ Marcar atendimento"), que somem com o bloco fechado
    cab.appendChild(res);
    var corpo=document.createElement('div');corpo.className='fb-corpo';
    while(cab.nextSibling)corpo.appendChild(cab.nextSibling);
    el.appendChild(corpo);el.classList.add('fb-bloco');
    var b={def:def,el:el,cab:cab,corpo:corpo,res:res};B[def.k]=b;
    cab.addEventListener('click',function(ev){if(ev.target.closest('button,a,input,select,textarea,label,[data-pg-remover]')&&!ev.target.closest('.fb-seta'))return;alternar(def.k);});
    cab.addEventListener('keydown',function(ev){if(ev.target!==cab)return;if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();alternar(def.k);}});
    var fechado=P.fechados.indexOf(def.k)>=0;
    estadoVisual(b,!fechado);if(fechado)corpo.hidden=true;
    try{new MutationObserver(function(){if(b.el.classList.contains('fb-fechado'))atualizarResumo(b);}).observe(corpo,{childList:true,subtree:true,characterData:true});}catch(e){}
  }
  function estadoVisual(b,aberto){b.el.classList.toggle('fb-fechado',!aberto);b.cab.setAttribute('aria-expanded',aberto?'true':'false');
    b.cab.title=aberto?'Recolher este bloco':'Abrir este bloco';if(!aberto)atualizarResumo(b);else b.res.textContent='';}
  function atualizarResumo(b){var t='';try{t=b.def.resumo?b.def.resumo(b.corpo):'';}catch(e){}if(b.res.textContent!==t)b.res.textContent=t;}
  /* 02/12 (Dr. Victor): "UM DE CADA VEZ" por módulo (Processo = coluna do meio, Painel lateral = coluna da lateral; chaves
     separadas). Ligada, abrir um bloco fecha sozinho o que estava aberto NAQUELE módulo (sanfona, com o movimento do
     sistema). Lembrada em localStorage 'saga-ficha-sanfona-meio' / '-lado' (acompanha a conta pelo sagaSinc).
     "Abrir tudo" continua abrindo todos, mesmo com a chave ligada. */
  var SANF='saga-ficha-sanfona-';
  function sanfona(col){try{return localStorage.getItem(SANF+col)==='1';}catch(e){return false;}}
  function sanfonaLigar(col,ligar){try{localStorage.setItem(SANF+col,ligar?'1':'0');}catch(e){}}
  function colunaDe(k){var o=ordemAtual();return o.lado.indexOf(k)>=0?'lado':'meio';}
  function abrirFechar(k,abrir,semAnimar,semSanfona){var b=B[k];if(!b)return;var aberto=!b.el.classList.contains('fb-fechado');if(aberto===abrir)return;
    estadoVisual(b,abrir);
    var i=P.fechados.indexOf(k);if(abrir&&i>=0)P.fechados.splice(i,1);if(!abrir&&i<0)P.fechados.push(k);gravar();
    if(abrir&&!semSanfona){var col=colunaDe(k);if(sanfona(col))Object.keys(B).forEach(function(x){if(x!==k&&colunaDe(x)===col&&!B[x].el.classList.contains('fb-fechado'))abrirFechar(x,false,semAnimar,true);});}
    if(semAnimar||!global.sagaRecolher||b.el.hidden||b.el.offsetParent===null){b.corpo.hidden=!abrir;return;}
    global.sagaRecolher(b.corpo,!abrir);}
  function alternar(k){var b=B[k];if(b)abrirFechar(k,b.el.classList.contains('fb-fechado'));}
  // col (opcional): 'meio' ou 'lado' = só os blocos daquele módulo
  function todos(abrir,col){Object.keys(B).forEach(function(k){if(!col||colunaDe(k)===col)abrirFechar(k,abrir,false,true);});}

  /* ---------- colunas e ordem ---------- */
  function ordemPadrao(){var o={meio:[],lado:[]};BLOCOS.forEach(function(d){o[d.col].push(d.k);});return o;}
  function ordemAtual(){var o=P.ordem||ordemPadrao(),vistos={};var r={meio:[],lado:[]};
    ['meio','lado'].forEach(function(c){(o[c]||[]).forEach(function(k){if(B[k]&&!vistos[k]){vistos[k]=1;r[c].push(k);}});});
    BLOCOS.forEach(function(d){if(B[d.k]&&!vistos[d.k])r[d.col].push(d.k);});return r;}
  function aplicarOrdem(){var o=ordemAtual();o.meio.forEach(function(k){colMeio.appendChild(B[k].el);});o.lado.forEach(function(k){colLado.appendChild(B[k].el);});
    Object.keys(B).forEach(function(k){B[k].el.classList.toggle('fb-oculto',P.ocultos.indexOf(k)>=0);});}
  /* 25/12/2026 (Dr. Victor: "quero um movimento bacana, mostrando ela recolhendo e voltando"): troca de colunas com
     MOVIMENTO DE VERDADE (no lugar da troca cruzada do navegador). A coluna que fecha encolhe até a faixa fina (o
     conteúdo sai com opacidade e desliza para fora, sem se redesenhar no meio), a outra cresce junto mostrando o que
     estava escondido; ao reabrir, o caminho inverso. Uma só animação (Web Animations) na curva do sistema, 400 ms:
     a largura das duas faixas da grade, o recorte (clip-path) e a opacidade de cada coluna andam juntos. O conteúdo de
     cada coluna fica com a largura FINAL (ou a de antes, se ela vai sumir) durante o movimento, então nada se
     redesenha a cada quadro. "Efeitos de movimento" desligado ou celular: troca na hora. Só mexe no conteúdo da ficha
     (menu lateral e barra de cima não são tocados: REGRA SUPREMA). */
  var DUR_COL=400,EASE='cubic-bezier(.22,.78,.25,1)',animCol=null;
  function trilhosPx(){return String(getComputedStyle(corpoFicha).gridTemplateColumns||'').split(/\s+/).map(parseFloat).filter(function(x){return !isNaN(x);});}
  // [meio, lado] em px das duas faixas da grade do modo em vigor (a coluna escondida fica com a faixa fina)
  function largurasModo(){var t=trilhosPx();return t.length<2?null:[t[0],t[1]];}
  function fazColunas(){corpoFicha.setAttribute('data-fb-colunas',P.colunas);
    if(menuOrg)menuOrg.querySelectorAll('[data-fb-col]').forEach(function(x){x.classList.toggle('active',x.getAttribute('data-fb-col')===P.colunas);});
    if(trilho){trilho.hidden=P.colunas==='ambas';trilho.querySelector('span').textContent=P.colunas==='meio'?'Painel lateral recolhido':'Processo recolhido';
      trilho.title=P.colunas==='meio'?'Abrir o painel lateral':'Abrir o processo';}
    posDivisor();}
  function acabarAnimCol(){if(animCol){var a=animCol;animCol=null;a.fim();}}
  function aplicarColunas(animar){
    acabarAnimCol();
    var antes=corpoFicha.getAttribute('data-fb-colunas')||'ambas',depois=P.colunas;
    var estreita=corpoFicha.getBoundingClientRect().width<=760||getComputedStyle(corpoFicha).display!=='grid';
    if(!animar||semMovimento()||antes===depois||estreita||!corpoFicha.animate){fazColunas();return;}
    var w0=largurasModo();
    fazColunas();
    var w1=largurasModo();
    if(!w0||!w1){return;}
    var vis0={meio:antes!=='lado',lado:antes!=='meio'},vis1={meio:depois!=='lado',lado:depois!=='meio'};// à vista antes / depois
    var cols={meio:colMeio,lado:colLado},el={},anims=[];
    // largura fixa do conteúdo = a MAIOR das duas: a coluna que cresce já está na largura final e vai aparecendo; a que
    // encolhe (ou some) fica com a largura de antes e vai sendo recortada. Nada salta no 1º quadro.
    ['meio','lado'].forEach(function(k,i){el[k]=Math.max(w0[i],w1[i]);});
    corpoFicha.classList.add('fb-anim');
    ['meio','lado'].forEach(function(k){cols[k].style.width=el[k]+'px';});
    var g0=w0[0]+'px '+w0[1]+'px',g1=w1[0]+'px '+w1[1]+'px',o={duration:DUR_COL,easing:EASE,fill:'both'};
    try{
      anims.push(corpoFicha.animate([{gridTemplateColumns:g0},{gridTemplateColumns:g1}],o));
      ['meio','lado'].forEach(function(k,i){
        var c0=Math.max(0,el[k]-w0[i]),c1=Math.max(0,el[k]-w1[i]);
        var q0={clipPath:'inset(0px '+c0+'px 0px 0px round 16px)'},q1={clipPath:'inset(0px '+c1+'px 0px 0px round 16px)'};
        if(!vis0[k]){q0.opacity=0;q1.opacity=1;}else if(!vis1[k]){q0.opacity=1;q1.opacity=0;}
        anims.push(cols[k].animate([q0,q1],o));});
    }catch(e){anims.forEach(function(a){try{a.cancel();}catch(x){}});corpoFicha.classList.remove('fb-anim');['meio','lado'].forEach(function(k){cols[k].style.width='';});return;}
    var feito=false;
    var reg={fim:function(){if(feito)return;feito=true;
      anims.forEach(function(a){try{a.cancel();}catch(x){}});
      corpoFicha.classList.remove('fb-anim');['meio','lado'].forEach(function(k){cols[k].style.width='';});
      posDivisor();
      if(trilho&&!trilho.hidden&&trilho.animate)try{trilho.animate([{opacity:0},{opacity:1}],{duration:200,easing:EASE});}catch(x){}}};
    animCol=reg;
    anims[0].onfinish=function(){if(animCol===reg)animCol=null;reg.fim();};
  }

  /* 25/12/2026 (Dr. Victor: "quero poder regular o tamanho de cada uma: boto o cursor do mouse e deixo uma um pouco
     mais fechada, outra mais aberta"): DIVISÓRIA entre o Processo e o Painel lateral, só no computador e com as duas
     colunas à vista. Arrastar muda a largura das duas (mínimos: Processo 380 px, Painel lateral 280 px); duplo clique
     (ou Enter) volta ao padrão; com o foco nela, setas ← → (Shift = passo maior), Home e End. A proporção fica em %
     em localStorage 'saga-ficha-divisao' (acompanha a conta pelo sagaSinc: no celular não há divisória e numa tela
     menor os mínimos seguram). */
  var CHAVE_DIV='saga-ficha-divisao',MIN_MEIO=380,MIN_LADO=280,divisor=null,arrasto=null;
  var CSS_DIV='.ficha-corpo{position:relative}'+
    '@container ficha (min-width:761px){.ficha-corpo[data-fb-colunas="ambas"][data-fb-div]{grid-template-columns:minmax('+MIN_MEIO+'px,var(--fb-m)) minmax('+MIN_LADO+'px,var(--fb-l))}}'+
    '.fb-divisor{position:absolute;top:0;bottom:0;width:14px;margin-left:-7px;z-index:6;cursor:col-resize;touch-action:none;outline:none;display:none}'+
    '.ficha-corpo[data-fb-colunas="ambas"]:not(.fb-anim)>.fb-divisor{display:block}'+
    '@container ficha (max-width:760px){.ficha-corpo>.fb-divisor{display:none!important}}'+
    '.fb-divisor::before{content:"";position:absolute;top:8px;bottom:8px;left:6px;width:2px;border-radius:2px;background:var(--gold);opacity:0;transition:opacity .22s '+EASE+'}'+
    '.fb-divisor>i{position:sticky;top:calc(50vh - 22px);display:block;margin:12px 0 0 3px;width:8px;height:44px;border-radius:999px;border:1px solid var(--border);background:var(--panel-solid,var(--panel));box-shadow:0 2px 8px rgba(0,0,0,.18);opacity:0;transform:scaleY(.7);transition:opacity .22s '+EASE+',transform .26s '+EASE+'}'+
    '.fb-divisor>i::after{content:"";position:absolute;left:2px;right:2px;top:15px;bottom:15px;border-left:1px solid var(--muted);border-right:1px solid var(--muted);opacity:.7}'+
    '.fb-divisor:hover::before,.fb-divisor:focus-visible::before,.fb-divisor.fb-div-on::before{opacity:.55}'+
    '.fb-divisor:hover>i,.fb-divisor:focus-visible>i,.fb-divisor.fb-div-on>i{opacity:1;transform:none}'+
    '.fb-divisor:focus-visible>i{outline:2px solid var(--gold);outline-offset:2px}'+
    '.ficha-corpo.fb-anim{overflow-x:clip}'+
    '.ficha-corpo.fb-anim>.coluna-principal{display:block!important;grid-column:1!important;grid-row:1!important;will-change:clip-path,opacity}'+
    '.ficha-corpo.fb-anim>.coluna-lateral{grid-column:2!important;grid-row:1!important;will-change:clip-path,opacity}'+
    '.ficha-corpo.fb-anim[data-fb-colunas="meio"]>.coluna-lateral{display:block!important}'+
    '.ficha-corpo.fb-anim>.fb-trilho{display:none!important}'+
    'html.saga-sem-movimento .fb-divisor::before,html.saga-sem-movimento .fb-divisor>i{transition:none}';
  function lerDiv(){try{var v=parseFloat(localStorage.getItem(CHAVE_DIV));return v>0&&v<1?v:null;}catch(e){return null;}}
  function gravarDiv(v){try{if(v==null)localStorage.removeItem(CHAVE_DIV);else localStorage.setItem(CHAVE_DIV,String(Math.round(v*10000)/10000));}catch(e){}}
  function aplicarDiv(v){if(!corpoFicha)return;
    if(v==null){corpoFicha.removeAttribute('data-fb-div');corpoFicha.style.removeProperty('--fb-m');corpoFicha.style.removeProperty('--fb-l');}
    else{corpoFicha.setAttribute('data-fb-div','');corpoFicha.style.setProperty('--fb-m',v.toFixed(4)+'fr');corpoFicha.style.setProperty('--fb-l',(1-v).toFixed(4)+'fr');}
    posDivisor();}
  function gapPx(){var g=parseFloat(getComputedStyle(corpoFicha).columnGap);return isNaN(g)?0:g;}
  function proporcaoAgora(){var t=trilhosPx();return t.length>=2&&t[0]+t[1]>0?t[0]/(t[0]+t[1]):.65;}
  function limites(){var t=trilhosPx(),tot=t.length>=2?t[0]+t[1]:0;if(tot<=MIN_MEIO+MIN_LADO)return [.5,.5];return [MIN_MEIO/tot,1-MIN_LADO/tot];}
  function posDivisor(){if(!divisor||!colMeio)return;
    if(corpoFicha.getAttribute('data-fb-colunas')!=='ambas'){return;}
    var t=trilhosPx();if(t.length<2)return;
    var pl=parseFloat(getComputedStyle(corpoFicha).paddingLeft)||0;
    divisor.style.left=(pl+t[0]+gapPx()/2)+'px';
    var p=Math.round(proporcaoAgora()*100),lm=limites();
    divisor.setAttribute('aria-valuenow',String(p));divisor.setAttribute('aria-valuemin',String(Math.round(lm[0]*100)));divisor.setAttribute('aria-valuemax',String(Math.round(lm[1]*100)));
    divisor.setAttribute('aria-valuetext','Processo com '+p+'% da largura');}
  function mudarDiv(v,gravarJa){var lm=limites();v=Math.max(lm[0],Math.min(lm[1],v));aplicarDiv(v);if(gravarJa)gravarDiv(v);return v;}
  function padraoDiv(){aplicarDiv(null);gravarDiv(null);}
  function montarDivisor(){
    var st=document.createElement('style');st.id='fichaDivisorCss';st.textContent=CSS_DIV;document.head.appendChild(st);
    divisor=document.createElement('div');divisor.className='fb-divisor';divisor.setAttribute('role','separator');divisor.setAttribute('aria-orientation','vertical');
    divisor.setAttribute('tabindex','0');divisor.setAttribute('aria-controls','processContentFrame');
    divisor.setAttribute('aria-label','Divisória entre o Processo e o Painel lateral');
    divisor.title='Arraste para ajustar a largura do Processo e do Painel lateral · duplo clique volta ao padrão';
    divisor.innerHTML='<i aria-hidden="true"></i>';corpoFicha.appendChild(divisor);
    var v=lerDiv();if(v!=null)aplicarDiv(v);
    var raf=0,ultimoX=0;
    divisor.addEventListener('pointerdown',function(ev){if(ev.button!==0)return;ev.preventDefault();
      var r=corpoFicha.getBoundingClientRect(),pl=parseFloat(getComputedStyle(corpoFicha).paddingLeft)||0,pr=parseFloat(getComputedStyle(corpoFicha).paddingRight)||0;
      arrasto={x0:r.left+pl,tot:r.width-pl-pr-gapPx(),g:gapPx()};try{divisor.setPointerCapture(ev.pointerId);}catch(e){}
      divisor.classList.add('fb-div-on');});// a captura do ponteiro mantém o cursor e o preventDefault evita selecionar texto
    divisor.addEventListener('pointermove',function(ev){if(!arrasto)return;ultimoX=ev.clientX;if(raf)return;
      raf=requestAnimationFrame(function(){raf=0;if(!arrasto||arrasto.tot<=0)return;mudarDiv((ultimoX-arrasto.x0-arrasto.g/2)/arrasto.tot,false);});});
    function soltar(){if(!arrasto)return;arrasto=null;if(raf){cancelAnimationFrame(raf);raf=0;}
      divisor.classList.remove('fb-div-on');gravarDiv(proporcaoAgora());}
    divisor.addEventListener('pointerup',soltar);divisor.addEventListener('pointercancel',soltar);divisor.addEventListener('lostpointercapture',soltar);
    divisor.addEventListener('dblclick',function(ev){ev.preventDefault();padraoDiv();});
    divisor.addEventListener('keydown',function(ev){var k=ev.key,passo=ev.shiftKey?.1:.02,v0=lerDiv()||proporcaoAgora(),lm=limites();
      if(k==='ArrowLeft'||k==='ArrowDown'){ev.preventDefault();mudarDiv(v0-passo,true);}
      else if(k==='ArrowRight'||k==='ArrowUp'){ev.preventDefault();mudarDiv(v0+passo,true);}
      else if(k==='Home'){ev.preventDefault();mudarDiv(lm[0],true);}
      else if(k==='End'){ev.preventDefault();mudarDiv(lm[1],true);}
      else if(k==='Enter'){ev.preventDefault();padraoDiv();}});
    // a mesma escolha vinda de outro aparelho (sagaSinc) ou de outra aba
    global.addEventListener('saga-preferencias-chegaram',function(){aplicarDiv(lerDiv());});
    global.addEventListener('storage',function(e){if(e.key===CHAVE_DIV)aplicarDiv(lerDiv());});
    if(global.ResizeObserver)try{new ResizeObserver(function(){posDivisor();}).observe(corpoFicha);}catch(e){}
    global.addEventListener('resize',posDivisor);
  }
  function mudarColunas(c){if(P.colunas===c)return;P.colunas=c;gravar();aplicarColunas(true);}

  /* ---------- botão "Organizar a ficha" (02/12, proposta 1 escolhida pelo Dr. Victor) ----------
     A faixa "Blocos da ficha" saiu: no canto do cartão do cliente fica UM botão com menu (abrir/recolher todos os
     blocos e as colunas). Cada bloco continua abrindo e recolhendo pelo próprio título. */
  var CSS_ORG='.fb-org-wrap{position:absolute;right:18px;top:16px;z-index:40}'+
    '.fb-org-btn{display:inline-flex;align-items:center;gap:7px;padding:7px 12px;border:1px solid var(--border);border-radius:10px;background:var(--sb-sec,color-mix(in srgb,var(--text) 5%,transparent));color:var(--text);font:inherit;font-size:12.5px;cursor:pointer}'+
    '.fb-org-btn:hover{border-color:color-mix(in srgb,var(--gold) 45%,transparent)}.fb-org-btn:focus-visible{outline:2px solid var(--gold);outline-offset:2px}'+
    '.fb-org-btn .fb-org-seta{display:inline-block;transition:transform .24s cubic-bezier(.22,.78,.25,1)}.fb-org-btn[aria-expanded="true"] .fb-org-seta{transform:rotate(180deg)}'+
    /* 30/12/2026 (Dr. Victor: "esse menu está feinho, botão muito grande, tosco"): menu fino como os outros menus suspensos;
       itens de 30 px com ícone pequeno, fundo leve só ao passar o mouse; contorno de foco só pelo teclado; colunas num grupo de
       escolha de 26 px, cada opção numa linha, pílula fina da opção E e caixa concêntrica (raio 13 + 2 + 1 = 16 = pílula). */
    '#fichaOrgMenu.fb-org-menu{position:absolute;right:0;top:calc(100% + 6px);width:244px;max-width:calc(100vw - 24px);box-sizing:border-box;padding:6px;border:1px solid var(--border);border-radius:12px;background:var(--panel-solid,var(--panel));box-shadow:0 14px 34px rgba(0,0,0,.28);display:flex;flex-direction:column;gap:1px;z-index:50}'+
    '#fichaOrgMenu.fb-org-menu[hidden]{display:none}'+
    '#fichaOrgMenu .fb-org-rot{font-size:10.5px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);padding:6px 8px 3px;line-height:1.2}'+
    'html body #fichaOrgMenu .fb-org-it:not(#_a):not(#_b){display:flex;align-items:center;gap:8px;width:100%;min-height:30px;height:auto;padding:0 8px;margin:0;border:0;border-radius:8px;background:transparent;box-shadow:none;color:var(--text);font:inherit;font-size:12.5px;font-weight:400;line-height:1.2;text-align:left;cursor:pointer;outline:none;transition:background-color .18s cubic-bezier(.22,.78,.25,1)}'+
    'html body #fichaOrgMenu .fb-org-it:not(#_a):not(#_b):hover{background:color-mix(in srgb,var(--text) 8%,transparent)}'+
    'html body #fichaOrgMenu .fb-org-it:not(#_a):not(#_b):not(#_c):not(#_d):focus-visible{background:color-mix(in srgb,var(--text) 8%,transparent);outline:none!important;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--gold) 60%,transparent)}'+
    '#fichaOrgMenu .fb-org-it svg{flex:none;width:14px;height:14px;color:var(--muted)}'+
    '#fichaOrgMenu .fb-org-sep{height:1px;background:var(--border-soft);margin:5px 4px}'+
    'html body #fichaOrgMenu .fb-org-seg:not(#_a){display:flex;gap:2px;padding:2px;margin:2px 4px 4px;border:1px solid var(--border-soft);border-radius:999px;background:color-mix(in srgb,var(--text) 3%,transparent)}'+
    'html body #fichaOrgMenu .fb-org-seg button:not(#_a):not(#_b):not(#_c){flex:1 1 0;min-width:0;display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:26px;height:26px;padding:0 6px;margin:0;border:1px solid transparent;border-radius:999px;background:transparent;box-shadow:none;color:var(--muted);font:inherit;font-size:11.5px;font-weight:400;line-height:1;white-space:nowrap;cursor:pointer;outline:none;transition:background-color .2s cubic-bezier(.22,.78,.25,1),border-color .2s cubic-bezier(.22,.78,.25,1),color .2s}'+
    'html body #fichaOrgMenu .fb-org-seg button:not(#_a):not(#_b):not(#_c):hover{color:var(--text);background:color-mix(in srgb,var(--text) 7%,transparent)}'+
    'html body #fichaOrgMenu .fb-org-seg button.active:not(#_a):not(#_b):not(#_c){border-color:color-mix(in srgb,var(--gold) 70%,transparent);background:color-mix(in srgb,var(--gold) 14%,transparent);color:var(--text);font-weight:500}'+
    'html body #fichaOrgMenu .fb-org-seg button:not(#_a):not(#_b):not(#_c):focus-visible{outline:none!important;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--gold) 60%,transparent)}'+
    '#fichaOrgMenu .fb-org-seg svg{flex:none;width:13px;height:13px}'+
    '@media(max-width:760px),(pointer:coarse) and (max-height:500px){.fb-org-wrap{right:12px;top:12px}.fb-org-btn .fb-org-txt{display:none}.fb-org-btn{padding:9px 11px;min-height:40px}'+
      'html body #fichaOrgMenu .fb-org-it:not(#_a):not(#_b){min-height:40px;font-size:13.5px}html body #fichaOrgMenu .fb-org-seg button:not(#_a):not(#_b):not(#_c){min-height:36px;height:36px;font-size:12.5px}}'+
    'html.saga-sem-movimento .fb-org-btn .fb-org-seta{transition:none}';
  var ICO_ORG='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="16" cy="6" r="2" stroke="currentColor" stroke-width="1.6"/><circle cx="10" cy="12" r="2" stroke="currentColor" stroke-width="1.6"/><circle cx="18" cy="18" r="2" stroke="currentColor" stroke-width="1.6"/></svg>';
  var ICO_ABRIR='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 9l5 5 5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICO_RECOLHER='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M10 7l5 5-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function icoCol(m,l){return '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5" width="11" height="14" rx="2" stroke="currentColor" stroke-width="1.7"'+(m?'':' opacity=".35"')+'/><rect x="16" y="5" width="5" height="14" rx="1.5" stroke="currentColor" stroke-width="1.7"'+(l?'':' opacity=".35"')+'/></svg>';}
  var menuOrg=null,btnOrg=null;
  function montarBarra(){
    barra=document.getElementById('fichaBlocosBarra');if(barra){barra.hidden=true;barra.style.setProperty('display','none','important');}// a faixa antiga não aparece mais
    var cab=document.querySelector('.ficha-header');
    if(cab){
      var st=document.createElement('style');st.textContent=CSS_ORG;document.head.appendChild(st);
      if(getComputedStyle(cab).position==='static')cab.style.position='relative';
      var w=document.createElement('div');w.className='fb-org-wrap';
      w.innerHTML='<button type="button" class="fb-org-btn" aria-haspopup="true" aria-expanded="false" aria-controls="fichaOrgMenu" title="Abrir ou recolher os blocos e escolher as colunas">'+ICO_ORG+'<span class="fb-org-txt">Organizar a ficha</span><span class="fb-org-seta" aria-hidden="true">▾</span></button>'+
        '<div class="fb-org-menu" id="fichaOrgMenu" role="menu" hidden>'+
        '<div class="fb-org-rot">Blocos</div>'+
        '<button type="button" class="fb-org-it" role="menuitem" data-fb-acao="abrir">'+ICO_ABRIR+'<span>Abrir todos os blocos</span></button>'+
        '<button type="button" class="fb-org-it" role="menuitem" data-fb-acao="recolher">'+ICO_RECOLHER+'<span>Recolher todos os blocos</span></button>'+
        '<div class="fb-org-sep"></div><div class="fb-org-rot">Colunas</div>'+
        '<div class="fb-org-seg" role="group" aria-label="Colunas"><button type="button" data-fb-col="ambas" title="As duas colunas: Processo e Painel lateral">'+icoCol(1,1)+'<span>As duas</span></button><button type="button" data-fb-col="meio" title="Só a coluna do meio (Processo)">'+icoCol(1,0)+'<span>Processo</span></button><button type="button" data-fb-col="lado" title="Só a coluna lateral (Painel lateral)">'+icoCol(0,1)+'<span>Painel</span></button></div>'+
        '</div>';
      cab.appendChild(w);btnOrg=w.querySelector('.fb-org-btn');menuOrg=w.querySelector('.fb-org-menu');
      btnOrg.addEventListener('click',function(ev){menuAbrir(menuOrg.hidden,ev.detail===0);});
      menuOrg.addEventListener('click',function(ev){var x=ev.target.closest('[data-fb-acao],[data-fb-col]');if(!x)return;
        if(x.hasAttribute('data-fb-col')){mudarColunas(x.getAttribute('data-fb-col'));return;}
        var a=x.getAttribute('data-fb-acao');menuAbrir(false);if(a==='abrir')todos(true);else if(a==='recolher')todos(false);});
      document.addEventListener('mousedown',function(ev){if(menuOrg&&!menuOrg.hidden&&!w.contains(ev.target))menuAbrir(false);});
      document.addEventListener('keydown',function(ev){if(ev.key==='Escape'&&menuOrg&&!menuOrg.hidden){menuAbrir(false);btnOrg.focus();}});
    }
    // faixa fina para trazer de volta a coluna escondida
    trilho=document.createElement('button');trilho.type='button';trilho.className='fb-trilho';trilho.hidden=true;
    trilho.innerHTML='<i aria-hidden="true">‹</i><span></span>';trilho.addEventListener('click',function(){mudarColunas('ambas');});
    corpoFicha.appendChild(trilho);
  }
  function menuAbrir(abrir,teclado){if(!menuOrg)return;if(abrir===!menuOrg.hidden)return;btnOrg.setAttribute('aria-expanded',abrir?'true':'false');
    menuOrg.hidden=!abrir;// menu suspenso: o saga_guard faz a entrada e a saída suaves
    if(abrir&&teclado){var p=menuOrg.querySelector('.fb-org-it');if(p)try{p.focus({preventScroll:true});}catch(e){}}}// com o mouse o foco fica no botão (nada de contorno no 1º item)
  function organizar(){menuAbrir(true,true);}// compatibilidade: quem chamava "organizar" agora abre o menu

  /* ---------- pedidos de fora: abrir um bloco (links com &foco=..., outras telas) ---------- */
  function abrir(k,rolar){var b=B[k];if(!b)return;b.el.classList.remove('fb-oculto');
    if(P.colunas!=='ambas'){var o=ordemAtual(),col=o.meio.indexOf(k)>=0?'meio':'lado';if(P.colunas!==col){P.colunas='ambas';gravar();aplicarColunas(false);}}
    abrirFechar(k,true,true);if(rolar)setTimeout(function(){b.el.scrollIntoView({behavior:semMovimento()?'auto':'smooth',block:'start'});},60);}
  // qualquer elemento de dentro de um bloco fechado que alguém mande rolar até ele abre o bloco antes
  function abrirOndeEsta(el){var s=el&&el.closest&&el.closest('.fb-bloco');if(s){var k=s.getAttribute('data-bloco');if(B[k]&&(s.classList.contains('fb-fechado')||s.classList.contains('fb-oculto')))abrir(k,false);}}

  function iniciar(){
    corpoFicha=document.getElementById('processContentFrame');if(!corpoFicha)return;
    colMeio=corpoFicha.querySelector('.coluna-principal');colLado=corpoFicha.querySelector('.coluna-lateral');if(!colMeio||!colLado)return;
    BLOCOS.forEach(montar);
    montarBarra();montarDivisor();aplicarOrdem();aplicarColunas(false);
    // links que pedem um bloco
    try{var f=new URLSearchParams(location.search).get('foco');var mapa={pagamentos:'pagamentos',andamentos:'andamentos',comentarios:'comentarios',tarefas:'tarefas',documentos:'pastas',relatorios:'pastas'};if(f&&mapa[f])abrir(mapa[f],false);}catch(e){}
    // scrollIntoView em algo de dentro de um bloco fechado (ex.: SagaPagamentos.rolar, SagaAndamentos.rolar): abre antes
    var orig=Element.prototype.scrollIntoView;
    if(!orig._fichaBlocos){var novo=function(){try{abrirOndeEsta(this);}catch(e){}return orig.apply(this,arguments);};novo._fichaBlocos=true;Element.prototype.scrollIntoView=novo;}
  }
  global.SagaFichaBlocos={divisaoPadrao:padraoDiv,abrir:abrir,fechar:function(k){abrirFechar(k,false);},todos:todos,colunas:mudarColunas,organizar:organizar,BLOCOS:BLOCOS,sanfona:sanfona,sanfonaLigar:sanfonaLigar};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
})(window);
