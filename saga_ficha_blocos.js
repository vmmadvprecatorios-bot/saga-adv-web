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
  function aplicarColunas(animar){
    var faz=function(){corpoFicha.setAttribute('data-fb-colunas',P.colunas);
      if(menuOrg)menuOrg.querySelectorAll('[data-fb-col]').forEach(function(x){x.classList.toggle('active',x.getAttribute('data-fb-col')===P.colunas);});
      if(trilho){trilho.hidden=P.colunas==='ambas';trilho.querySelector('span').textContent=P.colunas==='meio'?'Painel lateral recolhido':'Processo recolhido';
        trilho.title=P.colunas==='meio'?'Abrir o painel lateral':'Abrir o processo';}};
    if(animar&&!semMovimento()&&document.startViewTransition){try{document.startViewTransition(faz);return;}catch(e){}}
    faz();}
  function mudarColunas(c){if(P.colunas===c)return;P.colunas=c;gravar();aplicarColunas(true);}

  /* ---------- botão "Organizar a ficha" (02/12, proposta 1 escolhida pelo Dr. Victor) ----------
     A faixa "Blocos da ficha" saiu: no canto do cartão do cliente fica UM botão com menu (abrir/recolher todos os
     blocos e as colunas). Cada bloco continua abrindo e recolhendo pelo próprio título. */
  var CSS_ORG='.fb-org-wrap{position:absolute;right:18px;top:16px;z-index:40}'+
    '.fb-org-btn{display:inline-flex;align-items:center;gap:7px;padding:7px 12px;border:1px solid var(--border);border-radius:10px;background:var(--sb-sec,color-mix(in srgb,var(--text) 5%,transparent));color:var(--text);font:inherit;font-size:12.5px;cursor:pointer}'+
    '.fb-org-btn:hover{border-color:color-mix(in srgb,var(--gold) 45%,transparent)}.fb-org-btn:focus-visible{outline:2px solid var(--gold);outline-offset:2px}'+
    '.fb-org-btn .fb-org-seta{display:inline-block;transition:transform .24s cubic-bezier(.22,.78,.25,1)}.fb-org-btn[aria-expanded="true"] .fb-org-seta{transform:rotate(180deg)}'+
    '.fb-org-menu{position:absolute;right:0;top:calc(100% + 6px);width:290px;max-width:calc(100vw - 32px);padding:10px;border:1px solid var(--border);border-radius:12px;background:var(--panel-solid,var(--panel));box-shadow:0 18px 40px rgba(0,0,0,.35);display:flex;flex-direction:column;gap:4px;z-index:50}'+
    '.fb-org-menu[hidden]{display:none}.fb-org-rot{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);padding:6px 10px 2px}'+
    '.fb-org-it{display:flex;align-items:center;gap:9px;width:100%;padding:9px 10px;border:0;border-radius:8px;background:transparent;color:var(--text);font:inherit;font-size:13px;text-align:left;cursor:pointer}'+
    '.fb-org-it:hover,.fb-org-it:focus-visible{background:color-mix(in srgb,var(--gold) 12%,transparent);outline:none}'+
    '.fb-org-seg{display:flex;gap:2px;padding:2px;margin:2px 6px 4px;border:1px solid var(--border-soft);border-radius:999px}'+
    '.fb-org-seg button{flex:1;padding:7px 4px;border:0;border-radius:999px;background:transparent;color:var(--muted);font:inherit;font-size:11.5px;cursor:pointer}'+
    '.fb-org-seg button.active{background:color-mix(in srgb,var(--gold) 22%,transparent);color:var(--text)}'+
    '.fb-org-sep{height:1px;background:var(--border-soft);margin:4px 6px}'+
    '@media(max-width:760px){.fb-org-wrap{right:12px;top:12px}.fb-org-btn .fb-org-txt{display:none}.fb-org-btn{padding:9px 11px;min-height:40px}.fb-org-it,.fb-org-seg button{min-height:40px}}'+
    'html.saga-sem-movimento .fb-org-btn .fb-org-seta{transition:none}';
  var ICO_ORG='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="16" cy="6" r="2" stroke="currentColor" stroke-width="1.6"/><circle cx="10" cy="12" r="2" stroke="currentColor" stroke-width="1.6"/><circle cx="18" cy="18" r="2" stroke="currentColor" stroke-width="1.6"/></svg>';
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
        '<button type="button" class="fb-org-it" role="menuitem" data-fb-acao="abrir">▾ Abrir todos os blocos</button>'+
        '<button type="button" class="fb-org-it" role="menuitem" data-fb-acao="recolher">▸ Recolher todos os blocos</button>'+
        '<div class="fb-org-sep"></div><div class="fb-org-rot">Colunas</div>'+
        '<div class="fb-org-seg" role="group" aria-label="Colunas"><button type="button" data-fb-col="ambas">As duas</button><button type="button" data-fb-col="meio">Só a do meio</button><button type="button" data-fb-col="lado">Só a lateral</button></div>'+
        '</div>';
      cab.appendChild(w);btnOrg=w.querySelector('.fb-org-btn');menuOrg=w.querySelector('.fb-org-menu');
      btnOrg.addEventListener('click',function(){menuAbrir(menuOrg.hidden);});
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
  function menuAbrir(abrir){if(!menuOrg)return;if(abrir===!menuOrg.hidden)return;btnOrg.setAttribute('aria-expanded',abrir?'true':'false');
    menuOrg.hidden=!abrir;// menu suspenso: o saga_guard faz a entrada e a saída suaves
    if(abrir){var p=menuOrg.querySelector('.fb-org-it');if(p)try{p.focus({preventScroll:true});}catch(e){}}}
  function organizar(){menuAbrir(true);}// compatibilidade: quem chamava "organizar" agora abre o menu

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
    montarBarra();aplicarOrdem();aplicarColunas(false);
    // links que pedem um bloco
    try{var f=new URLSearchParams(location.search).get('foco');var mapa={pagamentos:'pagamentos',andamentos:'andamentos',comentarios:'comentarios',tarefas:'tarefas',documentos:'pastas',relatorios:'pastas'};if(f&&mapa[f])abrir(mapa[f],false);}catch(e){}
    // scrollIntoView em algo de dentro de um bloco fechado (ex.: SagaPagamentos.rolar, SagaAndamentos.rolar): abre antes
    var orig=Element.prototype.scrollIntoView;
    if(!orig._fichaBlocos){var novo=function(){try{abrirOndeEsta(this);}catch(e){}return orig.apply(this,arguments);};novo._fichaBlocos=true;Element.prototype.scrollIntoView=novo;}
  }
  global.SagaFichaBlocos={abrir:abrir,fechar:function(k){abrirFechar(k,false);},todos:todos,colunas:mudarColunas,organizar:organizar,BLOCOS:BLOCOS,sanfona:sanfona,sanfonaLigar:sanfonaLigar};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
})(window);
