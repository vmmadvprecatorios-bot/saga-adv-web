/* =====================================================================
   SAGA · Fluxogramas em MAPA MENTAL (28/12/2026, Dr. Victor: "na horizontal, no estilo do MindMeister")
   Lê o MESMO desenho dos fluxogramas ({v,nos,ligs}, bloco 687): nada muda no banco.
   - Monta uma árvore a partir das setas: o título do fluxograma no centro, à esquerda; cada caixa sem seta
     chegando (o "início") vira um ramo; as anotações soltas (Texto) vão para o ramo "Observações".
   - Caixa que recebe mais de uma seta fica no 1º caminho; as outras setas viram ligações tracejadas.
   - Horizontal: os ramos saem para a direita com curvas; cor por ramo (variáveis do tema).
   - Abrir e recolher cada ramo (botão na ponta da caixa), arrastar a vista, zoom suave (roda, pinça),
     "Ajustar", tudo com a curva do sistema cubic-bezier(.22,.78,.25,1); "Efeitos de movimento" desligado: na hora.
   - Edição (quando o host deixa): selecionar, Tab = filho, Enter = irmão, arrastar uma caixa até outra = mudar de ramo.
   ===================================================================== */
(function(){
  'use strict';
  var NS='http://www.w3.org/2000/svg';
  var CENTRO='__centro',NOTAS='__notas';
  var RAMOS=['var(--gold)','var(--success,#16a34a)','color-mix(in srgb,#4a8fe0 80%,var(--text))','var(--warning,#d9a400)','color-mix(in srgb,#a46ee0 80%,var(--text))','var(--danger,#e5484d)','color-mix(in srgb,#21a6a6 80%,var(--text))'];
  var RAMOS_PDF=['#a07a2c','#2f8a52','#2f6fb5','#b5860b','#7a4fb5','#c0392b','#1f8a8a'];
  // cor própria da caixa (a mesma lista do editor): 2 verde, 3 amarela (a confirmar), 4 vermelha, 5 azul
  var COR_NO={1:'var(--gold)',2:'var(--success,#16a34a)',3:'var(--warning,#d9a400)',4:'var(--danger,#e5484d)',5:'color-mix(in srgb,#4a8fe0 80%,var(--text))'};
  var COR_NO_PDF={1:'#a07a2c',2:'#2f8a52',3:'#b5860b',4:'#c0392b',5:'#2f6fb5'};
  var FONTE='600 13px Montserrat, Arial, sans-serif',FONTE_C='600 21px "Cormorant Garamond", Georgia, serif';
  var GAP_Y=14,GAP_X=46,MAXW=230,PAD=14;
  var DUR=380;

  function el(n,a){var e=document.createElementNS(NS,n);for(var k in a)if(a[k]!=null)e.setAttribute(k,a[k]);return e;}
  function parado(){try{return localStorage.getItem('saga-movimento')==='reduzido';}catch(e){return false;}}
  // curva do sistema cubic-bezier(.22,.78,.25,1)
  function bez(x1,y1,x2,y2){
    function cx(t){return 3*x1*t*(1-t)*(1-t)+3*x2*t*t*(1-t)+t*t*t;}
    function cy(t){return 3*y1*t*(1-t)*(1-t)+3*y2*t*t*(1-t)+t*t*t;}
    return function(x){if(x<=0)return 0;if(x>=1)return 1;var a=0,b=1,t=x;for(var i=0;i<22;i++){var v=cx(t);if(Math.abs(v-x)<1e-4)break;if(v<x)a=t;else b=t;t=(a+b)/2;}return cy(t);};
  }
  var CURVA=bez(.22,.78,.25,1);

  // ---------- medir texto ----------
  var _cv=null;
  function largura(txt,fonte){if(!_cv)_cv=document.createElement('canvas').getContext('2d');_cv.font=fonte;return _cv.measureText(txt).width;}
  function quebrar(txt,max,fonte){
    var linhas=[];String(txt||'').split('\n').forEach(function(par){
      var pal=par.split(/\s+/).filter(Boolean),a='';
      if(!pal.length)return;
      pal.forEach(function(w){var t=a?a+' '+w:w;if(a&&largura(t,fonte)>max){linhas.push(a);a=w;}else a=t;
        while(largura(a,fonte)>max&&a.length>4){var k=a.length-1;while(k>1&&largura(a.slice(0,k),fonte)>max)k--;linhas.push(a.slice(0,k));a=a.slice(k);}});
      if(a)linhas.push(a);
    });
    if(!linhas.length)linhas.push('');
    return linhas.slice(0,9);
  }

  // ---------- árvore a partir das setas ----------
  function arvore(S,titulo){
    var por={},ent={},sai={};
    S.nos.forEach(function(n){por[n.id]=n;ent[n.id]=0;sai[n.id]=[];});
    S.ligs.forEach(function(l){if(por[l.de]&&por[l.para]){ent[l.para]++;sai[l.de].push(l);}});
    var T={},extras=[],raizes=[],notas=[];
    function no(id,dados){T[id]=Object.assign({id:id,filhos:[],pai:null,lig:null,prof:0,ramo:0},dados);return T[id];}
    no(CENTRO,{txt:titulo||'Fluxograma',t:'centro',c:0});
    S.nos.forEach(function(n){if(ent[n.id]===0){if(n.t==='texto'&&!sai[n.id].length)notas.push(n);else raizes.push(n);}});
    var visto={};
    function bfs(lista){
      var fila=[];
      lista.forEach(function(n){if(visto[n.id])return;visto[n.id]=1;var x=no(n.id,{t:n.t,txt:n.txt,c:n.c,src:n});x.pai=CENTRO;T[CENTRO].filhos.push(n.id);fila.push(n.id);});
      while(fila.length){
        var id=fila.shift();
        sai[id].forEach(function(l){
          if(visto[l.para]){extras.push(l);return;}
          visto[l.para]=1;var n=por[l.para];var x=no(n.id,{t:n.t,txt:n.txt,c:n.c,src:n});x.pai=id;x.lig=l;T[id].filhos.push(n.id);fila.push(n.id);
        });
      }
    }
    bfs(raizes);
    // o que sobrou (voltas fechadas sem início): começa pela 1ª caixa que faltou
    var guarda=0;
    while(guarda++<500){var falta=S.nos.find(function(n){return !visto[n.id]&&notas.indexOf(n)<0;});if(!falta)break;bfs([falta]);}
    if(notas.length){
      var g=no(NOTAS,{t:'grupo',txt:'Observações',c:0});g.pai=CENTRO;T[CENTRO].filhos.push(NOTAS);
      notas.forEach(function(n){var x=no(n.id,{t:'texto',txt:n.txt,c:n.c,src:n});x.pai=NOTAS;g.filhos.push(n.id);});
    }
    // profundidade e ramo (cor)
    (function marca(id,p,r){var x=T[id];x.prof=p;x.ramo=r;x.filhos.forEach(function(f,i){marca(f,p+1,p===0?i:r);});})(CENTRO,0,0);
    return {T:T,extras:extras};
  }

  // ---------- tamanho e posição ----------
  function medir(x){
    var c=x.t==='centro',fonte=c?FONTE_C:FONTE,max=c?260:(x.t==='texto'?240:MAXW);
    var extra=x.t==='decisao'?24:0;
    var ls=quebrar(x.txt,max-extra,fonte),lh=c?24:17;
    var w=0;ls.forEach(function(s){w=Math.max(w,largura(s,fonte));});
    x.linhas=ls;x.lh=lh;x.w=Math.ceil(Math.max(c?140:70,w+PAD*2+extra));x.h=Math.ceil(ls.length*lh+(c?26:18));
    x.rot=(x.lig&&x.lig.txt)?String(x.lig.txt):'';
    x.rotW=x.rot?Math.ceil(largura(x.rot,'700 11px Montserrat, Arial, sans-serif')+16):0;
  }
  function layout(A,recolhidos){
    var T=A.T;Object.keys(T).forEach(function(id){medir(T[id]);});
    function aberto(x){return x.filhos.length&&!recolhidos[x.id];}
    function altura(x){
      if(!aberto(x)){x.ah=x.h;return x.h;}
      var s=0;x.filhos.forEach(function(f,i){s+=altura(T[f])+(i?GAP_Y:0);});
      x.ah=Math.max(x.h,s);return x.ah;
    }
    altura(T[CENTRO]);
    var vis={};
    function pos(x,left,top){
      x.x=left;x.y=top+(x.ah-x.h)/2;vis[x.id]=x;
      if(!aberto(x))return;
      var maxRot=0;x.filhos.forEach(function(f){maxRot=Math.max(maxRot,T[f].rotW);});
      var gx=(x.prof===0?GAP_X+26:GAP_X)+maxRot+(x.filhos.length?10:0);
      var s=0;x.filhos.forEach(function(f,i){s+=T[f].ah+(i?GAP_Y:0);});
      var y=top+(x.ah-s)/2;
      x.filhos.forEach(function(f){var c=T[f];pos(c,left+x.w+gx,y);y+=c.ah+GAP_Y;});
    }
    pos(T[CENTRO],0,0);
    return vis;
  }
  function descendentes(T,id){var n=0;(function c(i){T[i].filhos.forEach(function(f){n++;c(f);});})(id);return n;}

  // ---------- desenho de um quadro (compartilhado: tela, miniatura, exportação) ----------
  function corRamo(x,pdf){if(x.t==='centro')return pdf?'#1f3e6d':'var(--gold)';var l=pdf?RAMOS_PDF:RAMOS;return l[x.ramo%l.length];}
  function corDaCaixa(x,pdf){return (pdf?COR_NO_PDF:COR_NO)[x.c]||null;}
  function curva(x1,y1,x2,y2){var dx=Math.max(24,(x2-x1)*.55);return 'M'+x1+' '+y1+'C'+(x1+dx)+' '+y1+' '+(x2-dx)+' '+y2+' '+x2+' '+y2;}
  function espessura(prof){return prof<=1?4.6:prof===2?3.2:2.2;}
  function corDoRotulo(t,base,pdf){
    var s=String(t||'').trim().toLowerCase();
    if(/^(sim|s)$/.test(s))return pdf?'#2f8a52':'var(--success,#16a34a)';
    if(/^(n[aã]o|n)$/.test(s))return pdf?'#c0392b':'var(--danger,#e5484d)';
    return base;
  }
  function grupoCaixa(x,opc){
    var pdf=opc.pdf,cr=corRamo(x,pdf),cp=corDaCaixa(x,pdf),base=cp||cr;
    var g=el('g',{class:'fm-no'+(x.t==='centro'?' fm-centro':'')+(x.t==='texto'?' fm-nota':'')+(x.t==='decisao'?' fm-dec':''),'data-id':x.id});
    var rx=(x.t==='inicio'||x.t==='centro'||x.t==='grupo')?x.h/2:10;
    var fill,stroke=base,sw=x.t==='centro'?2.4:(x.prof===1?2:1.5);
    if(pdf)fill=x.t==='centro'?'#e9eef6':(x.t==='texto'?'#ffffff':mistura(base,x.prof===1?.22:.12));
    else fill=x.t==='centro'?'color-mix(in srgb,var(--gold) 20%,var(--panel-solid))':(x.t==='texto'?'var(--panel-solid)':'color-mix(in srgb,'+base+' '+(x.prof===1?24:13)+'%,var(--panel-solid))');
    var r=el('rect',{class:'fm-f',width:x.w,height:x.h,rx:Math.min(rx,x.h/2),fill:fill,stroke:stroke,'stroke-width':sw});
    if(x.t==='texto')r.setAttribute('stroke-dasharray','5 4');
    g.appendChild(r);
    var tx=PAD;
    if(x.t==='decisao'){ // losango pequeno com "?" à esquerda: é uma pergunta
      var cy=x.h/2,cx=PAD+7;
      g.appendChild(el('path',{d:'M'+cx+' '+(cy-8)+'L'+(cx+8)+' '+cy+'L'+cx+' '+(cy+8)+'L'+(cx-8)+' '+cy+'Z',fill:base,class:'fm-losango'}));
      var q=el('text',{x:cx,y:cy+4,'text-anchor':'middle',class:'fm-q'});q.textContent='?';
      q.setAttribute('fill',pdf?'#ffffff':'var(--panel-solid)');q.setAttribute('font-size','11');q.setAttribute('font-weight','800');q.setAttribute('font-family','Montserrat, Arial, sans-serif');
      g.appendChild(q);tx+=24;
    }
    var c=x.t==='centro',meio=tx+(x.w-tx-PAD)/2;
    x.linhas.forEach(function(s,i){
      var t=el('text',{x:c?x.w/2:meio,y:x.h/2+(i-(x.linhas.length-1)/2)*x.lh+(c?7:4.5),'text-anchor':'middle',class:'fm-t'});
      t.textContent=s;
      if(x.t==='texto')t.setAttribute('font-style','italic');
      if(pdf){t.setAttribute('fill','#1d2430');t.setAttribute('font-family',c?'Georgia, serif':'Arial, sans-serif');t.setAttribute('font-size',c?'21':'13');t.setAttribute('font-weight',x.t==='texto'?'500':'600');}
      g.appendChild(t);
    });
    if(!pdf&&!opc.mini&&x.src&&linkOk(x.src.link)){ // caixa com link: selo no canto de cima, abre o documento ou a resposta
      var lk=el('g',{class:'fm-link','data-link':x.id,role:'link','aria-label':'Abrir o link desta caixa',transform:'translate('+(x.w-6)+' 2)'});
      var tt=el('title',{});tt.textContent='Abrir: '+String(x.src.link).slice(0,120);lk.appendChild(tt);
      lk.appendChild(el('circle',{r:10,fill:base,class:'fm-link-f'}));
      lk.appendChild(el('path',{d:'M-3.5 3.5L3.5-3.5M-.5-3.5H3.5V.5',stroke:'var(--panel-solid)','stroke-width':1.8,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'}));
      lk.appendChild(el('circle',{r:18,fill:'transparent',class:'fm-link-toque'}));
      g.appendChild(lk);
    }
    return g;
  }
  // link de uma caixa: só tela do próprio SAGA (nome.html?...) ou https
  function linkOk(u){u=String(u||'').trim();if(!u)return '';if(/^[a-z0-9_]+\.html(\?[^\s<>"'`]*)?(#[^\s<>"'`]*)?$/i.test(u))return u;
    if(window.sagaUrlSegura)return sagaUrlSegura(u)||'';return /^https:\/\/[^\s<>"'`]+$/i.test(u)?u:'';}
  function mistura(hex,a){var n=parseInt(hex.slice(1),16),r=n>>16&255,g=n>>8&255,b=n&255;r=Math.round(255-(255-r)*a);g=Math.round(255-(255-g)*a);b=Math.round(255-(255-b)*a);return 'rgb('+r+','+g+','+b+')';}
  function pontaPai(p){return {x:p.x+p.w,y:p.y+p.h/2};}
  function pontaFilho(c){return {x:c.x,y:c.y+c.h/2};}
  function rotuloEm(x,c){ // pílula do rótulo (Sim, Não, TRF-5) logo antes da caixa filha
    return {x:c.x-x.rotW-6,y:c.y+c.h/2-10,w:x.rotW,h:20};
  }
  function grupoRotulo(x,box,cor,pdf){
    var g=el('g',{class:'fm-rot'});
    g.appendChild(el('rect',{x:box.x,y:box.y,width:box.w,height:box.h,rx:10,fill:pdf?'#ffffff':'var(--panel-solid)',stroke:cor,'stroke-width':1.4}));
    var t=el('text',{x:box.x+box.w/2,y:box.y+14,'text-anchor':'middle',class:'fm-rt'});t.textContent=x.rot;t.setAttribute('fill',cor);
    if(pdf){t.setAttribute('font-family','Arial, sans-serif');t.setAttribute('font-size','11');t.setAttribute('font-weight','700');}
    g.appendChild(t);return g;
  }
  function defs(pdf){
    var d=el('defs',{});
    var mk=el('marker',{id:pdf?'fmSetaPdf':'fmSeta',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:7,markerHeight:7,orient:'auto-start-reverse'});
    var p=el('path',{d:'M0 0L10 5L0 10z'});p.style.fill=pdf?'#7a8494':'var(--muted)';mk.appendChild(p);d.appendChild(mk);
    return d;
  }
  function caminhoExtra(a,b){ // ligação tracejada: da ponta de a até a entrada de b (pode voltar para trás)
    var x1=a.x+a.w,y1=a.y+a.h/2,x2=b.x,y2=b.y+b.h/2;
    if(x2>x1+30)return curva(x1,y1,x2-2,y2);
    var alto=Math.max(a.y+a.h,b.y+b.h)+40;
    return 'M'+x1+' '+y1+'C'+(x1+60)+' '+y1+' '+(x1+60)+' '+alto+' '+((x1+x2)/2)+' '+alto+'S'+(x2-60)+' '+y2+' '+(x2-2)+' '+y2;
  }

  // ---------- quadro parado (miniatura, PNG, PDF) ----------
  function estatico(S,titulo,opc){
    opc=opc||{};
    var A=arvore(S,titulo),vis=layout(A,{}),T=A.T;
    var a=1e9,b=1e9,c=-1e9,d=-1e9;
    Object.keys(vis).forEach(function(id){var x=vis[id];a=Math.min(a,x.x);b=Math.min(b,x.y);c=Math.max(c,x.x+x.w);d=Math.max(d,x.y+x.h);});
    var pad=opc.pad==null?28:opc.pad;
    var s=el('svg',{xmlns:NS,viewBox:(a-pad)+' '+(b-pad)+' '+(c-a+2*pad)+' '+(d-b+2*pad),preserveAspectRatio:'xMidYMid meet','aria-hidden':opc.mini?'true':null,class:'fm-svg-est'});
    s.appendChild(defs(opc.pdf));
    if(opc.fundo)s.appendChild(el('rect',{x:a-pad,y:b-pad,width:c-a+2*pad,height:d-b+2*pad,fill:opc.fundo}));
    var gE=el('g',{}),gX=el('g',{}),gR=el('g',{}),gN=el('g',{});
    Object.keys(vis).forEach(function(id){
      var x=vis[id];if(!x.pai||!vis[x.pai])return;var p=vis[x.pai],cor=corRamo(x,opc.pdf);
      var a1=pontaPai(p),b1=pontaFilho(x);
      gE.appendChild(el('path',{d:curva(a1.x,a1.y,b1.x,b1.y),fill:'none',stroke:cor,'stroke-width':espessura(x.prof),'stroke-linecap':'round',class:'fm-l'}));
      if(x.rot&&!opc.mini)gR.appendChild(grupoRotulo(x,rotuloEm(x,x),corDoRotulo(x.rot,cor,opc.pdf),opc.pdf));
    });
    if(!opc.mini)A.extras.forEach(function(l){var p=vis[l.de],q=vis[l.para];if(!p||!q)return;
      gX.appendChild(el('path',{d:caminhoExtra(p,q),fill:'none',stroke:opc.pdf?'#7a8494':'var(--muted)','stroke-width':1.6,'stroke-dasharray':'6 5','marker-end':'url(#'+(opc.pdf?'fmSetaPdf':'fmSeta')+')'}));});
    Object.keys(vis).forEach(function(id){gN.appendChild(grupoCaixa(vis[id],opc));});
    s.appendChild(gE);s.appendChild(gX);s.appendChild(gN);s.appendChild(gR);
    return {svg:s,lim:{x:a,y:b,w:c-a,h:d-b},pad:pad};
  }

  // =====================================================================
  //                     QUADRO VIVO (tela)
  // =====================================================================
  function criar(svg,opc){
    var M={svg:svg,opc:opc,V:{x:40,y:40,k:1},VT:null,P:{},alvo:null,anim:null,rec:{},drag:null,ponteiros:{},inercia:null};
    var chaveRec='saga-fluxo-mapa-'+(opc.id||'novo');
    try{var r0=JSON.parse(localStorage.getItem(chaveRec)||'null');if(r0&&typeof r0==='object')M.rec=r0;}catch(e){}
    svg.replaceChildren();svg.classList.add('fm-svg');
    svg.appendChild(defs(false));
    var mundo=el('g',{class:'fm-mundo'});
    var gE=el('g',{class:'fm-ge'}),gX=el('g',{class:'fm-gx'}),gN=el('g',{class:'fm-gn'}),gR=el('g',{class:'fm-gr'}),gB=el('g',{class:'fm-gb'});
    mundo.appendChild(gE);mundo.appendChild(gX);mundo.appendChild(gN);mundo.appendChild(gR);mundo.appendChild(gB);svg.appendChild(mundo);
    var dom={no:{},lig:{},rot:{},bot:{}};

    function guardarRec(){try{var k=Object.keys(M.rec).filter(function(i){return M.rec[i];});if(k.length)localStorage.setItem(chaveRec,JSON.stringify(M.rec));else localStorage.removeItem(chaveRec);}catch(e){}}
    function montar(){
      M.A=arvore(opc.doc(),opc.titulo());
      // recolhido de caixa que já não existe sai
      Object.keys(M.rec).forEach(function(i){if(!M.A.T[i])delete M.rec[i];});
      M.vis=layout(M.A,M.rec);
    }
    function caixaDe(id){return M.vis&&M.vis[id];}

    // ---------- animação de posições ----------
    function alvoAtual(){var o={};Object.keys(M.vis).forEach(function(id){var x=M.vis[id];o[id]={x:x.x,y:x.y,o:1};});return o;}
    function atualizar(semAnimar){
      var antes=M.P,tinha=!!Object.keys(antes).length;
      montar();
      var alvo=alvoAtual();
      var sai={};
      Object.keys(antes).forEach(function(id){if(!alvo[id]){ // some: vai para o pai mais próximo que continua à vista
        var T=M.A.T,p=T[id]?T[id].pai:null;while(p&&!alvo[p])p=T[p]?T[p].pai:null;
        var d=p&&alvo[p]?{x:alvo[p].x+M.vis[p].w-20,y:alvo[p].y}:{x:antes[id].x,y:antes[id].y};
        sai[id]={de:antes[id],para:{x:d.x,y:d.y,o:0}};}});
      var de={};
      Object.keys(alvo).forEach(function(id){
        if(antes[id])de[id]=antes[id];
        else{ // entra: nasce na ponta do pai
          var p=M.A.T[id].pai;var pp=p&&(antes[p]||alvo[p]);
          de[id]=pp&&tinha?{x:pp.x+(M.vis[p]?M.vis[p].w-20:0),y:pp.y,o:0}:{x:alvo[id].x,y:alvo[id].y,o:tinha?0:1};
        }
      });
      sincronizarDom(sai);
      if(semAnimar||parado()||!tinha){M.P=alvo;M.anim=null;limparSaindo(sai);pintar();return;}
      M.anim={t0:performance.now(),de:de,alvo:alvo,sai:sai};
      tick();
    }
    function limparSaindo(sai){Object.keys(sai).forEach(function(id){['no','lig','rot','bot'].forEach(function(k){if(dom[k][id]){dom[k][id].remove();delete dom[k][id];}});});}
    function sincronizarDom(sai){
      // cria/refaz os grupos das caixas à vista (o texto pode ter mudado)
      Object.keys(dom.no).forEach(function(id){if(!M.vis[id]&&!sai[id]){['no','lig','rot','bot'].forEach(function(k){if(dom[k][id]){dom[k][id].remove();delete dom[k][id];}});}});
      Object.keys(M.vis).forEach(function(id){
        var x=M.vis[id];
        var novo=grupoCaixa(x,{});
        if(dom.no[id])dom.no[id].replaceWith(novo);else gN.appendChild(novo);
        dom.no[id]=novo;
        if(x.pai){
          if(!dom.lig[id]){dom.lig[id]=el('path',{class:'fm-l',fill:'none','stroke-linecap':'round'});gE.appendChild(dom.lig[id]);}
          dom.lig[id].setAttribute('stroke',corRamo(x));dom.lig[id].setAttribute('stroke-width',espessura(x.prof));
        }
        if(dom.rot[id]){dom.rot[id].remove();delete dom.rot[id];}
        if(x.rot){dom.rot[id]=grupoRotulo(x,{x:0,y:0,w:x.rotW,h:20},corDoRotulo(x.rot,corRamo(x)));gR.appendChild(dom.rot[id]);}
        if(dom.bot[id]){dom.bot[id].remove();delete dom.bot[id];}
        if(x.filhos.length&&x.t!=='centro'){
          var rec=!!M.rec[id],n=rec?descendentes(M.A.T,id):0;
          var b=el('g',{class:'fm-bot'+(rec?' fm-rec':''),'data-bot':id,role:'button','aria-label':rec?'Abrir o ramo ('+n+' caixas)':'Recolher o ramo'});
          var tl=rec?String(n):'',bw=rec?Math.max(22,largura(tl,'700 11px Montserrat, Arial, sans-serif')+12):18;
          b.appendChild(el('rect',{x:-bw/2,y:-9,width:bw,height:18,rx:9,class:'fm-bot-f',fill:rec?corRamo(x):'var(--panel-solid)',stroke:corRamo(x),'stroke-width':1.4}));
          if(rec){var t=el('text',{x:0,y:4,'text-anchor':'middle',class:'fm-bot-t'});t.textContent=tl;b.appendChild(t);}
          else b.appendChild(el('path',{d:'M-4 0H4',stroke:corRamo(x),'stroke-width':1.8,'stroke-linecap':'round'}));
          b.appendChild(el('circle',{r:16,fill:'transparent',class:'fm-bot-toque'}));
          dom.bot[id]=b;gB.appendChild(b);
        }
      });
      // seleção
      var sel=opc.sel?opc.sel():[];
      Object.keys(dom.no).forEach(function(id){dom.no[id].classList.toggle('sel',sel.indexOf(id)>=0);});
      // ligações extras (tracejadas)
      gX.replaceChildren();
      M.A.extras.forEach(function(l){if(!M.vis[l.de]||!M.vis[l.para])return;
        var p=el('path',{class:'fm-x','data-de':l.de,'data-para':l.para,fill:'none','marker-end':'url(#fmSeta)'});gX.appendChild(p);
        if(l.txt){var t=el('text',{class:'fm-xt','text-anchor':'middle'});t.textContent=l.txt;t.dataset.de=l.de;t.dataset.para=l.para;gX.appendChild(t);}
      });
    }
    function pos(id){return M.P[id];}
    function pintar(){
      mundo.setAttribute('transform','translate('+M.V.x+' '+M.V.y+') scale('+M.V.k+')');
      var sel=opc.sel?opc.sel():[];
      Object.keys(dom.no).forEach(function(id){
        var p=pos(id);if(!p)return;var x=M.vis[id]||(M.A.T[id]);
        dom.no[id].setAttribute('transform','translate('+p.x+' '+p.y+')');
        dom.no[id].style.opacity=p.o;
        if(dom.bot[id]&&x){dom.bot[id].setAttribute('transform','translate('+(p.x+x.w)+' '+(p.y+x.h/2)+')');dom.bot[id].style.opacity=p.o;}
        if(x&&x.pai){
          var pp=pos(x.pai),px=M.vis[x.pai]||M.A.T[x.pai];
          if(pp&&px&&dom.lig[id]){
            var a={x:pp.x+px.w,y:pp.y+px.h/2},b={x:p.x,y:p.y+x.h/2};
            dom.lig[id].setAttribute('d',curva(a.x,a.y,b.x,b.y));dom.lig[id].style.opacity=Math.min(p.o,pp.o);
            if(dom.rot[id]){dom.rot[id].setAttribute('transform','translate('+(p.x-x.rotW-6)+' '+(p.y+x.h/2-10)+')');dom.rot[id].style.opacity=p.o;}
          }
        }
      });
      gX.querySelectorAll('.fm-x').forEach(function(e){var a=pos(e.dataset.de),b=pos(e.dataset.para),xa=M.vis[e.dataset.de],xb=M.vis[e.dataset.para];if(!a||!b||!xa||!xb)return;
        e.setAttribute('d',caminhoExtra({x:a.x,y:a.y,w:xa.w,h:xa.h},{x:b.x,y:b.y,w:xb.w,h:xb.h}));e.style.opacity=Math.min(a.o,b.o)*.9;});
      gX.querySelectorAll('.fm-xt').forEach(function(t){var a=pos(t.dataset.de),b=pos(t.dataset.para),xa=M.vis[t.dataset.de];if(!a||!b||!xa)return;t.setAttribute('x',(a.x+xa.w+b.x)/2);t.setAttribute('y',(a.y+b.y)/2+xa.h/2-6);});
      if(opc.aoPintar)opc.aoPintar(M.V);
    }
    var raf=0;
    function tick(){if(raf)return;raf=requestAnimationFrame(passo);}
    function passo(agora){
      raf=0;var mais=false;
      if(M.anim){
        var A=M.anim,t=Math.min(1,(agora-A.t0)/DUR),e=CURVA(t),P={};
        Object.keys(A.alvo).forEach(function(id){var a=A.de[id],b=A.alvo[id];P[id]={x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e,o:a.o+(b.o-a.o)*e};});
        Object.keys(A.sai).forEach(function(id){var a=A.sai[id].de,b=A.sai[id].para;P[id]={x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e,o:a.o*(1-Math.min(1,e*1.6))};});
        M.P=P;
        if(t>=1){M.P=A.alvo;limparSaindo(A.sai);M.anim=null;}else mais=true;
      }
      if(M.VT){ // vista indo até o alvo (zoom e "Ajustar" suaves)
        var T=M.VT,t2=Math.min(1,(agora-T.t0)/T.dur),e2=CURVA(t2);
        M.V={x:T.de.x+(T.x-T.de.x)*e2,y:T.de.y+(T.y-T.de.y)*e2,k:T.de.k+(T.k-T.de.k)*e2};
        if(t2>=1)M.VT=null;else mais=true;
      }
      if(M.inercia){ // arrastou e soltou: a vista desliza e para devagar
        var I=M.inercia,dt=Math.min(40,agora-(I.t||agora));I.t=agora;
        M.V.x+=I.vx*dt;M.V.y+=I.vy*dt;var f=Math.pow(.92,dt/16);I.vx*=f;I.vy*=f;
        if(Math.abs(I.vx)+Math.abs(I.vy)<.02)M.inercia=null;else mais=true;
      }
      pintar();
      if(mais)tick();
    }
    function irPara(v,dur){
      M.inercia=null;
      if(parado()||dur===0){M.VT=null;M.V={x:v.x,y:v.y,k:v.k};pintar();return;}
      M.VT={de:{x:M.V.x,y:M.V.y,k:M.V.k},x:v.x,y:v.y,k:v.k,t0:performance.now(),dur:dur||420};tick();
    }
    function vistaAlvo(){return M.VT?{x:M.VT.x,y:M.VT.y,k:M.VT.k}:{x:M.V.x,y:M.V.y,k:M.V.k};}
    function zoom(f,cx,cy,dur){
      var r=svg.getBoundingClientRect();if(cx==null){cx=r.width/2;cy=r.height/2;}
      var v=vistaAlvo(),k=Math.min(2.6,Math.max(.15,v.k*f));
      irPara({x:cx-(cx-v.x)*k/v.k,y:cy-(cy-v.y)*k/v.k,k:k},dur==null?260:dur);
    }
    function limites(){
      var a=1e9,b=1e9,c=-1e9,d=-1e9;Object.keys(M.vis).forEach(function(id){var x=M.vis[id];a=Math.min(a,x.x);b=Math.min(b,x.y);c=Math.max(c,x.x+x.w+12);d=Math.max(d,x.y+x.h);});
      return {x:a,y:b,w:c-a,h:d-b};
    }
    function ajustar(dur){
      var r=svg.getBoundingClientRect();if(!r.width||!M.vis)return;
      var L=limites(),k=Math.min(1.15,(r.width-56)/L.w,(r.height-56)/L.h);k=Math.max(.15,k);
      irPara({x:(r.width-L.w*k)/2-L.x*k,y:(r.height-L.h*k)/2-L.y*k,k:k},dur);
    }
    // abrir: tamanho de leitura (nunca menor que 80%), o centro à esquerda; o "Ajustar" mostra o todo
    function inicio(dur){
      var r=svg.getBoundingClientRect();if(!r.width||!M.vis)return;
      var L=limites(),k=Math.min(1.1,(r.width-56)/L.w,(r.height-56)/L.h);
      var minimo=r.width<=760?.55:.8;
      if(k>=minimo){ajustar(dur);return;}
      k=r.width<=760?minimo:Math.min(1,Math.max(minimo,(r.height-56)/L.h));var c=M.vis[CENTRO]; // celular: o menor zoom legível, para caber mais à vista
      var y=L.h*k<=r.height-40?(r.height-L.h*k)/2-L.y*k:r.height/2-(c.y+c.h/2)*k;
      irPara({x:32-c.x*k,y:y,k:k},dur);
    }
    function centrar(id,dur){ // traz a caixa para dentro da tela, se estiver fora
      var x=M.vis[id];if(!x)return;var r=svg.getBoundingClientRect(),v=vistaAlvo();
      var sx=v.x+x.x*v.k,sy=v.y+x.y*v.k,sw=x.w*v.k,sh=x.h*v.k,m=40,dx=0,dy=0;
      if(sx<m)dx=m-sx;else if(sx+sw>r.width-m)dx=r.width-m-sx-sw;
      if(sy<m)dy=m-sy;else if(sy+sh>r.height-m)dy=r.height-m-sy-sh;
      if(dx||dy)irPara({x:v.x+dx,y:v.y+dy,k:v.k},dur);
    }
    function alternar(id,abrir){
      var x=M.A.T[id];if(!x||!x.filhos.length)return;
      var antes=M.vis[id]?{x:M.P[id]?M.P[id].x:0,y:M.P[id]?M.P[id].y:0}:null;
      if(abrir==null)abrir=!!M.rec[id];
      if(abrir)delete M.rec[id];else M.rec[id]=true;
      guardarRec();atualizar();
      // a caixa clicada fica parada na tela: a vista acompanha o quanto ela andou
      if(antes&&M.vis[id]){var v=vistaAlvo(),dx=(M.vis[id].x-antes.x)*v.k,dy=(M.vis[id].y-antes.y)*v.k;if(Math.abs(dx)+Math.abs(dy)>.5)irPara({x:v.x-dx,y:v.y-dy,k:v.k},DUR);}
      if(opc.aoMudarVista)opc.aoMudarVista();
    }
    function todos(abrir){
      var T=M.A.T;
      if(abrir)M.rec={};
      else Object.keys(T).forEach(function(id){if(T[id].prof>=1&&T[id].filhos.length&&T[id].t!=='grupo')M.rec[id]=true;});
      guardarRec();atualizar();setTimeout(function(){ajustar(DUR);},abrir?40:DUR*.4);
    }
    function ponto(ev){var r=svg.getBoundingClientRect();return {x:(ev.clientX-r.left-M.V.x)/M.V.k,y:(ev.clientY-r.top-M.V.y)/M.V.k};}
    function caixaNoPonto(p,exceto){
      var ids=Object.keys(M.vis);for(var i=ids.length-1;i>=0;i--){var x=M.vis[ids[i]];if(ids[i]===exceto)continue;if(p.x>=x.x&&p.x<=x.x+x.w&&p.y>=x.y&&p.y<=x.y+x.h)return ids[i];}return null;
    }
    function ehDescendente(T,id,de){var p=T[id];while(p){if(p.id===de)return true;p=p.pai?T[p.pai]:null;}return false;}

    // ---------- ponteiro: arrastar a vista, pinça, clicar, arrastar caixa ----------
    svg.addEventListener('pointerdown',function(ev){
      if(ev.button!==0&&ev.pointerType==='mouse')return;
      M.ponteiros[ev.pointerId]={x:ev.clientX,y:ev.clientY};
      var n=Object.keys(M.ponteiros).length;
      if(n===2){var pp=Object.values(M.ponteiros);M.drag=null;M.VT=null;M.inercia=null;M.pinca={d0:Math.hypot(pp[0].x-pp[1].x,pp[0].y-pp[1].y),k0:M.V.k,vx:M.V.x,vy:M.V.y,cx:(pp[0].x+pp[1].x)/2,cy:(pp[0].y+pp[1].y)/2};return;}
      try{svg.setPointerCapture(ev.pointerId);}catch(e){}
      M.VT=null;M.inercia=null;
      var bot=ev.target.closest('[data-bot]'),g=ev.target.closest('.fm-no'),lk=ev.target.closest('[data-link]');
      if(lk){M.drag={tipo:'link',id:lk.dataset.link};return;}
      if(bot){M.drag={tipo:'bot',id:bot.dataset.bot};return;}
      if(g){M.drag={tipo:'no',id:g.dataset.id,x0:ev.clientX,y0:ev.clientY,mexeu:false};return;}
      M.drag={tipo:'pan',cx:ev.clientX,cy:ev.clientY,vx:M.V.x,vy:M.V.y,mexeu:false,hist:[{t:performance.now(),x:ev.clientX,y:ev.clientY}]};
      svg.classList.add('fm-pegando');
    });
    svg.addEventListener('pointermove',function(ev){
      if(M.ponteiros[ev.pointerId])M.ponteiros[ev.pointerId]={x:ev.clientX,y:ev.clientY};
      if(M.pinca){var pp=Object.values(M.ponteiros);if(pp.length<2)return;var P=M.pinca,r=svg.getBoundingClientRect();
        var d=Math.hypot(pp[0].x-pp[1].x,pp[0].y-pp[1].y),k=Math.min(2.6,Math.max(.15,P.k0*d/P.d0));
        var cx=(pp[0].x+pp[1].x)/2-r.left,cy=(pp[0].y+pp[1].y)/2-r.top,c0x=P.cx-r.left,c0y=P.cy-r.top;
        M.V={k:k,x:cx-(c0x-P.vx)*k/P.k0,y:cy-(c0y-P.vy)*k/P.k0};pintar();return;}
      var D=M.drag;if(!D)return;
      if(D.tipo==='pan'){var dx=ev.clientX-D.cx,dy=ev.clientY-D.cy;if(Math.abs(dx)+Math.abs(dy)>3)D.mexeu=true;M.V.x=D.vx+dx;M.V.y=D.vy+dy;
        D.hist.push({t:performance.now(),x:ev.clientX,y:ev.clientY});if(D.hist.length>6)D.hist.shift();pintar();}
      else if(D.tipo==='no'){
        var mov=Math.hypot(ev.clientX-D.x0,ev.clientY-D.y0);
        if(!D.mexeu&&mov>6&&opc.podeEditar&&opc.podeEditar()&&D.id!==CENTRO&&D.id!==NOTAS){D.mexeu=true;dom.no[D.id]&&dom.no[D.id].classList.add('fm-arrastando');}
        if(D.mexeu){
          var p=ponto(ev),x=M.vis[D.id];if(!x)return;
          M.P[D.id]={x:p.x-x.w/2,y:p.y-x.h/2,o:.85};
          var alvo=caixaNoPonto(p,D.id);
          if(alvo&&(alvo===NOTAS||ehDescendente(M.A.T,alvo,D.id)))alvo=null;
          if(D.alvo!==alvo){if(D.alvo&&dom.no[D.alvo])dom.no[D.alvo].classList.remove('fm-alvo');D.alvo=alvo;if(alvo&&dom.no[alvo])dom.no[alvo].classList.add('fm-alvo');}
          pintar();
        }
      }
    });
    function soltar(ev){
      delete M.ponteiros[ev.pointerId];
      if(M.pinca){if(Object.keys(M.ponteiros).length<2)M.pinca=null;return;}
      var D=M.drag;M.drag=null;svg.classList.remove('fm-pegando');if(!D)return;
      if(D.tipo==='bot'){alternar(D.id);return;}
      if(D.tipo==='link'){var xl=M.A.T[D.id];if(xl&&xl.src&&opc.aoAbrirLink)opc.aoAbrirLink(linkOk(xl.src.link),D.id);return;}
      if(D.tipo==='pan'){
        if(!D.mexeu){if(opc.aoSelecionar)opc.aoSelecionar(null);return;}
        var h=D.hist,a=h[0],b=h[h.length-1],dt=b.t-a.t;
        if(!parado()&&dt>0&&dt<120&&performance.now()-b.t<60){M.inercia={vx:(b.x-a.x)/dt,vy:(b.y-a.y)/dt,t:performance.now()};tick();}
        return;
      }
      if(D.tipo==='no'){
        if(!D.mexeu){if(opc.aoSelecionar)opc.aoSelecionar(D.id===CENTRO||D.id===NOTAS?null:D.id);return;}
        if(dom.no[D.id])dom.no[D.id].classList.remove('fm-arrastando');
        if(D.alvo&&dom.no[D.alvo])dom.no[D.alvo].classList.remove('fm-alvo');
        var alvo=D.alvo;
        if(alvo&&opc.aoMudarRamo&&M.A.T[D.id].pai!==alvo){opc.aoMudarRamo(D.id,alvo===CENTRO?null:alvo);return;}
        atualizar(); // voltou para o lugar
      }
    }
    svg.addEventListener('pointerup',soltar);svg.addEventListener('pointercancel',soltar);
    svg.addEventListener('dblclick',function(ev){
      if(ev.target.closest('[data-bot]'))return;
      var g=ev.target.closest('.fm-no');
      if(g&&opc.aoEditar&&g.dataset.id!==CENTRO&&g.dataset.id!==NOTAS){opc.aoEditar(g.dataset.id);return;}
      if(!g)ajustar();
    });
    svg.addEventListener('wheel',function(ev){
      ev.preventDefault();var r=svg.getBoundingClientRect();
      if(ev.ctrlKey||ev.metaKey||Math.abs(ev.deltaY)>=Math.abs(ev.deltaX)&&!ev.shiftKey){
        var f=Math.exp(-ev.deltaY*(ev.deltaMode===1?.05:.0016));zoom(f,ev.clientX-r.left,ev.clientY-r.top,140);
      }else{var v=vistaAlvo();irPara({x:v.x-(ev.shiftKey?ev.deltaY:ev.deltaX),y:v.y,k:v.k},120);}
    },{passive:false});
    var ro=new ResizeObserver(function(){pintar();});ro.observe(svg);

    // ---------- teclado (o host chama; devolve true se tratou) ----------
    function teclado(ev){
      var sel=opc.sel?opc.sel():[],id=sel.length===1?sel[0]:null,T=M.A.T;
      var k=ev.key;
      if(!id){if(k==='ArrowRight'||k==='ArrowDown'){var f=T[CENTRO].filhos[0];if(f){opc.aoSelecionar(f);return true;}}return false;}
      var x=T[id];if(!x)return false;
      if(k===' '){if(x.filhos.length){alternar(id);return true;}return false;}
      if(k==='ArrowLeft'){if(x.pai&&x.pai!==CENTRO&&x.pai!==NOTAS){opc.aoSelecionar(x.pai);centrar(x.pai);}return true;}
      if(k==='ArrowRight'){if(x.filhos.length){if(M.rec[id])alternar(id,true);opc.aoSelecionar(x.filhos[0]);setTimeout(function(){centrar(x.filhos[0]);},M.rec[id]?DUR:0);}return true;}
      if(k==='ArrowUp'||k==='ArrowDown'){var irm=T[x.pai]?T[x.pai].filhos:[],i=irm.indexOf(id)+(k==='ArrowUp'?-1:1);if(i>=0&&i<irm.length){opc.aoSelecionar(irm[i]);centrar(irm[i]);}return true;}
      return false;
    }

    M.api={
      atualizar:function(sem){atualizar(sem);},
      ajustar:function(d){ajustar(d);},inicio:function(d){inicio(d);},zoom:function(f){zoom(f);},
      abrirTudo:function(){todos(true);},recolherTudo:function(){todos(false);},
      alternar:alternar,centrar:centrar,teclado:teclado,
      vista:function(){return Object.assign({},M.V);},
      arvore:function(){return M.A;},
      paiDe:function(id){var x=M.A&&M.A.T[id];return x?x.pai:null;},
      ligDoPai:function(id){var x=M.A&&M.A.T[id];return x?x.lig:null;},
      visiveis:function(){return Object.keys(M.vis||{});},
      recolhidos:function(){return Object.assign({},M.rec);},
      // posições da arrumação horizontal, tudo aberto (para o desenho livre e a miniatura ficarem iguais)
      posicoes:function(){var A=arvore(opc.doc(),opc.titulo()),v=layout(A,{}),o={};Object.keys(v).forEach(function(id){if(id!==CENTRO&&id!==NOTAS)o[id]={x:Math.round(v[id].x),y:Math.round(v[id].y),w:v[id].w,h:v[id].h};});return o;},
      destruir:function(){ro.disconnect();if(raf)cancelAnimationFrame(raf);svg.replaceChildren();svg.classList.remove('fm-svg');}
    };
    atualizar(true);
    requestAnimationFrame(function(){inicio(0);});
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){atualizar(true);});
    return M.api;
  }

  // ---------- mudanças no desenho feitas pelo mapa (o host guarda o "desfazer" antes) ----------
  // tirar uma caixa: os filhos passam para o pai dela (o caminho não se quebra)
  function religarAoTirar(S,id){
    var entra=S.ligs.filter(function(l){return l.para===id;}),saem=S.ligs.filter(function(l){return l.de===id;});
    var pai=entra.length?entra[0].de:null,novas=[];
    if(pai)saem.forEach(function(l){if(l.para!==pai&&!S.ligs.some(function(m){return m.de===pai&&m.para===l.para;}))novas.push({de:pai,para:l.para,txt:l.txt||(entra[0].txt||'')});});
    return novas;
  }

  window.SagaFluxoMapa={linkOk:linkOk,criar:criar,estatico:estatico,arvore:arvore,religarAoTirar:religarAoTirar,CENTRO:CENTRO,NOTAS:NOTAS};
})();
