/* =====================================================================
   SAGA · Resumo "Por responsável" no alto das planilhas do Jurídico e da Captação
   02/01/2027 (Dr. Victor: "quero um resumo geral: quantos processos estão vinculados a mim e os status
   de cada um, quantos à Hevelyn, a outros colaboradores, e quantos estão vazios; eles vão poder filtrar
   os que estão sem ninguém e atribuir para si mesmos").
   - Conta na própria tela, com a lista que a planilha JÁ baixou (state.baseProcessos): nenhum pedido a mais
     ao banco e cada pessoa só conta o que já pode ver (a regra de leitura do banco vale na lista).
   - Jurídico: pessoa = responsável; colunas = os grupos da vw_processos_andamento (ativos protocolados,
     ativos não protocolados, encerrados, sacados; SagaPlanilha.grupoDe/protocolado).
   - Captação: pessoa = captador; colunas = as etapas do funil da Captação (status_funil).
   - Clicar num número FILTRA a planilha (pessoa + situação) pelos filtros de sempre da tela
     (state.filtroResponsavel / filtroCaptador / filtroStatus e o protocolo da planilha): "Limpar filtros"
     e o SagaVolta já cuidam deles.
   - Conta TODOS os processos da fase, sem os filtros (é o resumo geral); o número escolhido fica marcado.
   - Tela nova: primeiro só o administrador geral vê (tela_nova_regra / tela_nova_salvar, chave 'por_responsavel').
   ===================================================================== */
(function(){
  'use strict';
  // FASE_FIXA e o state são da tela e nascem num <script> depois deste arquivo: tudo começa no DOMContentLoaded
  function iniciar(){
  if(typeof FASE_FIXA==='undefined'||(FASE_FIXA!=='juridico'&&FASE_FIXA!=='captacao'))return;
  var TELA='por_responsavel',CHAVE_REGRA='saga-tela-nova-'+TELA,CHAVE_OCULTO='saga-processos-resp-oculto-'+FASE_FIXA;
  var CAP=FASE_FIXA==='captacao',CAMPO=CAP?'captador_id':'responsavel_id',FILTRO=CAP?'filtroCaptador':'filtroResponsavel';
  var souAdmin=false,regraTodos=false,oculto=false,montado=false;
  try{var g=JSON.parse(localStorage.getItem(CHAVE_REGRA)||'null');if(g){regraTodos=!!g.todos;}souAdmin=!!localStorage.getItem(CHAVE_REGRA+'-adm');oculto=localStorage.getItem(CHAVE_OCULTO)==='1';}catch(e){}
  function ativo(){return souAdmin||regraTodos;}
  function h(v){return (window.sagaEsc||function(s){return String(s).replace(/[&<>"'`]/g,function(c){return '&#'+c.charCodeAt(0)+';';});})(v==null?'':String(v));}
  function fmt(n){return Number(n||0).toLocaleString('pt-BR');}

  function estilo(){
    if(document.getElementById('prRespEstilo'))return;
    var s=document.createElement('style');s.id='prRespEstilo';
    s.textContent=
      '.pr-resp-secao{margin:0 0 var(--saga-espaco-blocos,14px)}'+
      '.pr-resp-barra{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px}'+
      '.pr-resp-barra h3{margin:0;font-size:14px;font-weight:600;color:var(--text);letter-spacing:.2px}'+
      '.pr-resp-barra .pr-resp-nota{font-size:11.5px;color:var(--muted)}'+
      '.pr-resp-barra .pr-resp-adm{margin-left:auto;font-size:11.5px;color:var(--muted)}'+
      '.pr-resp-corpo{background:var(--panel);border:1px solid var(--border);border-radius:14px;overflow-x:auto}'+
      '.pr-resp-tab{width:100%;border-collapse:collapse;font-size:13px;font-variant-numeric:lining-nums tabular-nums}'+
      '.pr-resp-tab th{font-size:10.5px;text-transform:uppercase;letter-spacing:.4px;color:var(--muted);font-weight:500;text-align:center;padding:9px 6px;border-bottom:1px solid var(--border);white-space:nowrap}'+
      '.pr-resp-tab th:first-child,.pr-resp-tab td:first-child{text-align:left;padding-left:14px}'+
      '.pr-resp-tab td{text-align:center;padding:3px 4px;border-bottom:1px solid color-mix(in srgb,var(--border) 60%,transparent)}'+
      '.pr-resp-tab tbody tr:last-child td{border-bottom:0}'+
      '.pr-resp-tab tfoot td{border-top:1px solid var(--border);border-bottom:0;color:var(--muted)}'+
      '.pr-resp-nome{display:flex;align-items:center;gap:8px;min-width:170px;color:var(--text);font-weight:500}'+
      '.pr-resp-nome small{color:var(--muted);font-weight:400}'+
      '.pr-resp-tab tr.pr-resp-eu td{background:color-mix(in srgb,var(--gold) 10%,transparent)}'+
      '.pr-resp-tab tr.pr-resp-eu .pr-resp-nome{color:var(--gold-light,var(--gold));font-weight:600}'+
      '.pr-resp-tab tr.pr-resp-sem .pr-resp-nome{color:color-mix(in srgb,var(--warning,#d4a017) 62%,var(--text))}'+
      '.pr-resp-tab tr.pr-resp-saiu .pr-resp-nome{color:var(--muted)}'+
      '.pr-resp-pt{width:9px;height:9px;border-radius:50%;flex:0 0 9px;background:var(--muted)}'+
      '.pr-resp-eu .pr-resp-pt{background:var(--gold)}.pr-resp-sem .pr-resp-pt{background:var(--warning,#d4a017)}'+
      'html body .pr-resp-tab button.pr-rn:not(#_d){all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;min-width:44px;height:28px;padding:0 10px;border-radius:999px;cursor:pointer;color:var(--text);border:1px solid transparent;transition:background .2s,border-color .2s}'+
      'html body .pr-resp-tab button.pr-rn:not(#_d):hover{background:color-mix(in srgb,var(--gold) 12%,transparent)}'+
      'html body .pr-resp-tab button.pr-rn:not(#_d):focus-visible{outline:2px solid var(--gold);outline-offset:1px}'+
      'html body .pr-resp-tab button.pr-rn.active:not(#_d){border-color:var(--gold);background:color-mix(in srgb,var(--gold) 16%,transparent);font-weight:600}'+
      'html body .pr-resp-tab button.pr-rn.pr-rt:not(#_d){font-weight:600}'+
      '.pr-resp-tab .pr-rz{color:color-mix(in srgb,var(--muted) 70%,transparent)}'+
      '.pr-resp-pegar{display:inline-flex;gap:8px;align-items:center;font-size:12px;color:var(--muted)}'+
      '@media(max-width:760px),(pointer:coarse) and (max-height:500px){'+
        '.pr-resp-corpo{background:transparent;border:0;overflow:visible}'+
        '.pr-resp-tab,.pr-resp-tab tbody,.pr-resp-tab tfoot,.pr-resp-tab tr,.pr-resp-tab td{display:block;width:auto!important;min-width:0!important;max-width:100%}'+
        '.pr-resp-tab thead{display:none}'+
        '.pr-resp-secao,.pr-resp-corpo{max-width:100%;min-width:0}.pr-resp-barra .pr-resp-nota{display:none}.pr-resp-barra .pr-resp-adm{margin-left:0;flex:1 0 100%}'+
        '.pr-resp-tab tr{background:var(--panel);border:1px solid var(--border);border-radius:14px;padding:8px 10px;margin-bottom:8px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px 6px}'+
        '.pr-resp-tab tr.pr-resp-eu{border-color:color-mix(in srgb,var(--gold) 55%,var(--border))}'+
        '.pr-resp-tab tr.pr-resp-eu td{background:transparent}'+
        '.pr-resp-tab td,.pr-resp-tab tr:hover td{border:0!important;padding:0;text-align:left;background:transparent!important}'+
        '.pr-resp-tab td:first-child{grid-column:1/-1;padding:0 0 4px}'+
        '.pr-resp-tab td[data-rot]{display:flex;flex-direction:column;align-items:flex-start;min-width:0}'+
        '.pr-resp-tab td[data-rot]::before{content:attr(data-rot);font-size:10.5px;line-height:1.25;color:var(--muted);padding-left:10px;white-space:normal;overflow-wrap:anywhere}'+
        '.pr-resp-nome{min-width:0;flex-wrap:wrap}'+
        'html body .pr-resp-tab button.pr-rn:not(#_d){height:40px;min-width:48px;justify-content:flex-start}'+
        '.pr-resp-tab .pr-rz{display:inline-flex;height:40px;align-items:center;padding-left:10px}'+
      '}';
    document.head.appendChild(s);
  }

  // ---------- as colunas (situações) de cada fase ----------
  function colunas(){
    if(!CAP)return [
      {k:'sim',nome:'Ativos protocolados',curto:'Protocolados'},{k:'nao',nome:'Ativos não protocolados',curto:'Não protocolados'},
      {k:'encerrado',nome:'Encerrados',curto:'Encerrados'},{k:'sacado',nome:'Sacados',curto:'Sacados'}];
    var vistos={},out=[];
    (state.statusList||[]).filter(function(s){return (s.fase||'')==='captacao';}).sort(function(a,b){return (a.ordem||0)-(b.ordem||0);})
      .forEach(function(s){if(vistos[s.id])return;vistos[s.id]=1;out.push({k:String(s.id),nome:s.nome,curto:s.nome,id:s.id});});
    return out;
  }
  function colunaDe(p){
    if(CAP)return String(p.status_id||'');
    var sp=window.SagaPlanilha;if(!sp||!sp.grupoDe)return '';
    var gr=sp.grupoDe(p);return gr==='ativo'?(sp.protocolado(p)?'sim':'nao'):gr;
  }
  function nomePessoa(id){
    var u=(state.responsaveis||[]).find(function(x){return String(x.id)===String(id);});if(u)return u.nome_completo;
    return (window.sagaNomePessoa&&window.sagaNomePessoa(id))||'Pessoa sem cadastro';
  }
  function saiu(id){
    if(window.sagaSaiu)try{return !!window.sagaSaiu(id);}catch(e){}
    return !(state.responsaveis||[]).some(function(x){return String(x.id)===String(id);});
  }

  // ---------- a conta (toda a fase, sem os filtros) ----------
  function contar(){
    var base=state.baseProcessos||[],cs=colunas(),por={},eu=String(state.meuInternoId||'');
    function linha(id){var k=id||'';if(!por[k]){por[k]={id:k,total:0,c:{}};cs.forEach(function(c){por[k].c[c.k]=0;});}return por[k];}
    if(eu)linha(eu);linha('');
    base.forEach(function(p){var l=linha(p[CAMPO]?String(p[CAMPO]):''),k=colunaDe(p);l.total++;if(l.c[k]!=null)l.c[k]++;});
    var meus=por[eu],sem=por[''],outros=Object.keys(por).filter(function(k){return k&&k!==eu;}).map(function(k){return por[k];})
      .filter(function(l){return l.total>0;}).sort(function(a,b){return b.total-a.total||nomePessoa(a.id).localeCompare(nomePessoa(b.id),'pt-BR');});
    var tot={total:base.length,c:{}};cs.forEach(function(c){tot.c[c.k]=base.filter(function(p){return colunaDe(p)===c.k;}).length;});
    return {cs:cs,linhas:(meus?[meus]:[]).concat(outros,[sem]),tot:tot,eu:eu};
  }

  // ---------- o que está escolhido agora ----------
  function filtroPessoa(){return state[FILTRO]||null;}
  function colunaAtual(){
    if(CAP){var f=state.filtroStatus;return f&&f.id&&!f.ids?String(f.id):'';}
    var sp=window.SagaPlanilha,p=sp&&sp.protocoloAtual?sp.protocoloAtual():'';return ['sim','nao','encerrado','sacado'].indexOf(p)!==-1?p:'';
  }
  function pessoaAtual(){var f=filtroPessoa();if(!f||f.ids)return null;return f.sem?'':String(f.id||'');}

  function botao(l,col,n,ativa,rot){
    if(!n)return '<span class="pr-rz" aria-label="'+h(rot+': nenhum')+'">–</span>';
    return '<button type="button" class="pr-rn'+(col?'':' pr-rt')+(ativa?' active':'')+'" data-pr-pessoa="'+h(l.id)+'" data-pr-col="'+h(col)+'" aria-pressed="'+ativa+'" title="'+h(rot+': '+fmt(n)+' · clique para ver na planilha')+'">'+fmt(n)+'</button>';
  }
  function desenhar(){
    var sec=document.getElementById('prResp');
    if(!ativo()||!state.permissoes||!state.permissoes.visualizar){if(sec)sec.hidden=true;return;}
    if(!montar())return;sec=document.getElementById('prResp');sec.hidden=false;
    var btn=document.getElementById('prRespToggle'),corpo=document.getElementById('prRespCorpo');
    btn.textContent=oculto?'Mostrar resumo':'Ocultar resumo';btn.setAttribute('aria-expanded',String(!oculto));
    linhaAdm();
    if(oculto){corpo.hidden=true;return;}
    corpo.hidden=false;
    if(!(state.baseProcessos||[]).length&&state.loading){corpo.innerHTML='<div class="vazio" style="padding:14px">Carregando…</div>';return;}
    var r=contar(),pa=pessoaAtual(),ca=colunaAtual(),quem=CAP?'Captador':'Responsável';
    var html='<table class="pr-resp-tab"><thead><tr><th scope="col">'+quem+'</th><th scope="col">Total</th>'+r.cs.map(function(c){return '<th scope="col" title="'+h(c.nome)+'">'+h(c.curto)+'</th>';}).join('')+'</tr></thead><tbody>';
    r.linhas.forEach(function(l){
      var eu=l.id&&l.id===r.eu,sem=!l.id,sai=!eu&&!sem&&saiu(l.id),nome=eu?'Meus':sem?'Sem ninguém':nomePessoa(l.id);
      var cls=eu?'pr-resp-eu':sem?'pr-resp-sem':sai?'pr-resp-saiu':'';
      var sub=eu?'<small>'+h((window.sagaNomeExibicao?sagaNomeExibicao(nomePessoa(l.id)):nomePessoa(l.id)))+'</small>':sai?'<small>(saiu)</small>':sem?'<small>'+(CAP?'sem captador':'sem responsável')+'</small>':'';
      var ativaLinha=pa!==null&&pa===l.id;
      html+='<tr class="'+cls+'"><td><span class="pr-resp-nome"><i class="pr-resp-pt" aria-hidden="true"></i>'+h(nome)+' '+sub+'</span></td>'+
        '<td data-rot="Total">'+botao(l,'',l.total,ativaLinha&&!ca,nome+' · total')+'</td>'+
        r.cs.map(function(c){return '<td data-rot="'+h(c.curto)+'">'+botao(l,c.k,l.c[c.k],ativaLinha&&ca===c.k,nome+' · '+c.nome)+'</td>';}).join('')+'</tr>';
    });
    html+='</tbody><tfoot><tr><td><span class="pr-resp-nome" style="color:var(--muted);font-weight:400">Todos</span></td><td data-rot="Total">'+fmt(r.tot.total)+'</td>'+
      r.cs.map(function(c){return '<td data-rot="'+h(c.curto)+'">'+(r.tot.c[c.k]?fmt(r.tot.c[c.k]):'–')+'</td>';}).join('')+'</tr></tfoot></table>';
    corpo.innerHTML=html;
  }
  function montar(){
    if(montado)return !!document.getElementById('prResp');
    var ref=document.querySelector('.pr-graficos-secao');if(!ref)return false;
    estilo();
    var sec=document.createElement('section');sec.id='prResp';sec.className='pr-resp-secao';sec.setAttribute('aria-label',CAP?'Resumo por captador':'Resumo por responsável');
    sec.innerHTML='<div class="pr-resp-barra"><h3>'+(CAP?'Por captador':'Por responsável')+'</h3><span class="pr-resp-nota">todos os processos '+(CAP?'da Captação':'do Jurídico')+', sem os filtros · clique num número para ver na planilha</span>'+
      '<span class="pr-resp-adm" id="prRespAdm" hidden></span><button type="button" class="pr-toggle" id="prRespToggle" aria-controls="prRespCorpo"></button></div>'+
      '<div class="pr-resp-corpo" id="prRespCorpo" data-saga-sem-cascata></div>';
    ref.parentNode.insertBefore(sec,ref);montado=true;
    sec.addEventListener('click',function(ev){
      if(ev.target.closest('#prRespToggle')){trocarOculto();return;}
      if(ev.target.closest('#prRespLiberar')){trocarRegra();return;}
      var b=ev.target.closest('button.pr-rn');if(b)filtrar(b.getAttribute('data-pr-pessoa'),b.getAttribute('data-pr-col'));
    });
    return true;
  }
  function trocarOculto(){
    oculto=!oculto;try{localStorage.setItem(CHAVE_OCULTO,oculto?'1':'0');}catch(e){}
    var corpo=document.getElementById('prRespCorpo'),btn=document.getElementById('prRespToggle');
    btn.textContent=oculto?'Mostrar resumo':'Ocultar resumo';btn.setAttribute('aria-expanded',String(!oculto));
    if(oculto){if(window.sagaRecolher)sagaRecolher(corpo,true);else corpo.hidden=true;}
    else{desenhar();corpo.hidden=true;if(window.sagaRecolher)sagaRecolher(corpo,false);else corpo.hidden=false;}
  }

  // ---------- clicar num número filtra a planilha ----------
  function filtrar(pessoa,col){
    var pa=pessoaAtual(),ca=colunaAtual(),igual=pa===pessoa&&ca===(col||'');
    if(igual){state[FILTRO]=null;}
    else{var nome=pessoa?nomePessoa(pessoa):(CAP?'Sem captador':'Sem responsável');
      state[FILTRO]=pessoa?{id:pessoa,nome:nome,nome_completo:nome}:{id:null,sem:true,nome:nome,nome_completo:nome};}
    if(CAP){
      var c=colunas().find(function(x){return x.k===col;});
      state.filtroStatus=igual||!c?null:{id:c.id,nome:c.nome};
      var lb=document.getElementById('labelFiltroStatus');if(lb)lb.textContent=state.filtroStatus?state.filtroStatus.nome:'Status';
      if(typeof renderDropdownsStatus==='function')try{renderDropdownsStatus();}catch(e){}
    }else{
      var lr=document.getElementById('labelFiltroResponsavel');if(lr){var f=state.filtroResponsavel;lr.textContent=f?(f.sem?'Sem responsável':String(f.nome_completo||'').split(' ')[0]):'Responsável';}
      if(typeof renderDropdownsResponsavel==='function')try{renderDropdownsResponsavel();}catch(e){}
      var alvo=igual?'':(col||''),atual=window.SagaPlanilha&&SagaPlanilha.protocoloAtual?SagaPlanilha.protocoloAtual():'';
      if(alvo!==atual&&!(alvo===''&&['sim','nao','encerrado','sacado'].indexOf(atual)===-1)){var bt=document.querySelector('#spBarra [data-protocolo="'+alvo+'"]');if(bt){bt.click();}}
    }
    if(typeof aplicarFiltros==='function')aplicarFiltros();
    var lista=document.getElementById('listaView')||document.querySelector('.barra-filtros');
    if(lista&&lista.scrollIntoView&&!igual){var y=lista.getBoundingClientRect().top;if(y>window.innerHeight*.7)lista.scrollIntoView({behavior:'smooth',block:'start'});}
  }

  // ---------- "Atribuir a mim", "Atribuir a…" e "Devolver" (bloco 738: processos_atribuir) ----------
  // Decisões do Dr. Victor (02/01/2027): Captação = captador; Jurídico = responsável (a trava do Jurídico deixa a equipe
  // do Jurídico pegar para si só o processo SEM responsável); só o administrador atribui a outra pessoa e devolve.
  function ligarLote(){
    function botao(bar,attr,texto,cls,fn,depois){var b=document.createElement('button');b.type='button';b.className=cls+' sp-btn';b.setAttribute(attr,'');b.textContent=texto;b.onclick=fn;if(depois)depois.after(b);else{var ref=bar.querySelector('[data-lote-alterar],[data-lote-exportar]');if(ref)bar.insertBefore(b,ref);else bar.appendChild(b);}return b;}
    var vigia=new MutationObserver(function(){
      var bar=document.getElementById('spLote');if(!bar)return;
      var tirar=function(){['data-pr-pegar','data-pr-atribuir','data-pr-devolver'].forEach(function(a){var x=bar.querySelector('['+a+']');if(x)x.remove();});};
      if(bar.classList.contains('sp-lote-fora')||!ativo()||!state.permissoes||!state.permissoes.editar){tirar();return;}
      var f=filtroPessoa(),sem=!!(f&&f.sem),pessoa=!!(f&&!f.sem&&!f.ids&&f.id);
      var quer=sem?['data-pr-pegar'].concat(souAdmin?['data-pr-atribuir']:[]):pessoa&&souAdmin?['data-pr-atribuir','data-pr-devolver']:[];
      var tem=['data-pr-pegar','data-pr-atribuir','data-pr-devolver'].filter(function(a){return bar.querySelector('['+a+']');});
      if(tem.join()===quer.join())return;
      tirar();var ult=null;
      if(quer.indexOf('data-pr-pegar')!==-1)ult=botao(bar,'data-pr-pegar','Atribuir a mim','btn-primary',function(){atribuir('eu');});
      if(quer.indexOf('data-pr-atribuir')!==-1)ult=botao(bar,'data-pr-atribuir','Atribuir a…','btn-secondary',function(){atribuir('outro');},ult);
      if(quer.indexOf('data-pr-devolver')!==-1)botao(bar,'data-pr-devolver','Devolver para sem ninguém','btn-secondary',function(){atribuir('devolver');},ult);
    });
    function olhar(){var bar=document.getElementById('spLote');if(bar){vigia.observe(bar,{childList:true,attributes:true,attributeFilter:['class']});return true;}return false;}
    if(!olhar()){var t=setInterval(function(){if(olhar())clearInterval(t);},800);}
  }
  // os marcados: as caixinhas da página ou, com "Marcar todos os N do filtro", todos os do filtro
  function marcados(){
    var bar=document.getElementById('spLote'),n=bar?parseInt((bar.querySelector('b')||{}).textContent,10)||0:0;
    var naTela=[].slice.call(document.querySelectorAll('#listaView .chk-linha:checked')).map(function(c){return c.value;});
    if(n>naTela.length&&typeof processoNoEscopo==='function'){var todos=(state.baseProcessos||[]).filter(function(p){return processoNoEscopo(p);}).map(function(p){return String(p.id);});if(todos.length===n)return todos;}
    return naTela;
  }
  function escolherPessoa(titulo,texto){
    return new Promise(function(ok){
      var d=document.createElement('div');d.className='saga-perg';
      var eq=(state.responsaveis||[]).slice().sort(function(a,b){return String(a.nome_completo).localeCompare(String(b.nome_completo),'pt-BR');});
      d.innerHTML='<form class="saga-perg-cx" role="dialog" aria-modal="true" aria-labelledby="prRespPesTit" novalidate><h3 id="prRespPesTit"></h3><p></p><label for="prRespPes">Para quem</label>'+
        '<select id="prRespPes"><option value="" selected disabled>Escolha a pessoa…</option>'+eq.map(function(u){return '<option value="'+h(u.id)+'">'+h(u.nome_completo)+'</option>';}).join('')+'</select>'+
        '<div class="saga-perg-erro" role="alert"></div><div class="saga-perg-rod"><button type="button" class="btn btn-secondary" data-r="0">Cancelar</button><button type="submit" class="btn btn-primary" data-r="1">Atribuir</button></div></form>';
      var f=d.firstChild,sel=f.querySelector('select');f.querySelector('h3').textContent=titulo;f.querySelector('p').textContent=texto;
      function fim(v){document.removeEventListener('keydown',tecla,true);d.remove();ok(v);}
      function tecla(e){if(e.key==='Escape'){e.preventDefault();fim(null);}}
      f.addEventListener('submit',function(e){e.preventDefault();if(!sel.value){f.querySelector('.saga-perg-erro').textContent='Escolha a pessoa.';return;}fim(sel.value);});
      d.addEventListener('click',function(e){if(e.target.closest('[data-r="0"]')||e.target===d)fim(null);});
      document.addEventListener('keydown',tecla,true);document.body.appendChild(d);setTimeout(function(){sel.focus();},30);
    });
  }
  async function atribuir(modo){
    var ids=marcados(),n=ids.length;if(!n)return;
    var rot=fmt(n)+(n===1?' processo':' processos'),quem=CAP?'captador':'responsável',para=null;
    if(modo==='eu'){
      if(!(await sagaConfirmar('Atribuir '+rot+' a você?','Você passa a ser o '+quem+'. Só os que estão sem ninguém mudam; cada um fica no Registro de atividades.','Atribuir a mim',false)))return;
    }else if(modo==='outro'){
      para=await escolherPessoa('Atribuir '+rot,'A pessoa escolhida passa a ser o '+quem+' '+(n===1?'dele':'deles')+'. Cada um fica no Registro de atividades.');if(!para)return;
    }else{
      if(!(await sagaConfirmar('Devolver '+rot+' para "sem ninguém"?','Eles ficam sem '+quem+' e aparecem em "Sem ninguém" para a equipe pegar. Cada um fica no Registro de atividades.','Devolver',true)))return;
    }
    var feitos=0,pulados=[],erro=null;
    for(var i=0;i<ids.length;i+=500){
      try{var r=await _sb.rpc('processos_atribuir',{p_ids:ids.slice(i,i+500),p_para:para,p_devolver:modo==='devolver'});if(r.error)throw r.error;
        feitos+=Number(r.data&&r.data.feitos||0);pulados=pulados.concat((r.data&&r.data.pulados)||[]);}
      catch(e){erro=window.sagaErroBanco?sagaErroBanco(e):(e&&e.message)||'erro';break;}
    }
    // a lista na tela acompanha sem baixar tudo de novo; o banco é lido de novo na próxima abertura
    if(feitos){var fora={};pulados.forEach(function(x){fora[String(x.id)]=1;});var alvo=modo==='devolver'?null:(para||state.meuInternoId);
      var ok={};ids.forEach(function(id){if(!fora[id])ok[id]=1;});
      (state.baseProcessos||[]).forEach(function(p){if(ok[String(p.id)]){p[CAMPO]=alvo;if(!CAP)p.responsavel=alvo?{id:alvo,nome_completo:nomePessoa(alvo)}:null;}});
      }
    var lp=document.querySelector('#spLote [data-lote-limpar]');if(lp)lp.click();
    if(typeof aplicarFiltros==='function')aplicarFiltros();
    var motivos={};pulados.forEach(function(x){motivos[x.motivo]=(motivos[x.motivo]||0)+1;});
    var txt=(feitos?fmt(feitos)+(feitos===1?' processo atribuído':' processos atribuídos').replace('atribuído',modo==='devolver'?'devolvido':'atribuído'):'Nenhum processo mudou')+
      (pulados.length?'. Ficaram como estavam: '+Object.keys(motivos).map(function(m){return motivos[m]+' ('+m+')';}).join('; '):'')+(erro?'. Erro: '+erro:'');
    if(erro||(!feitos&&pulados.length))await sagaConfirmar(feitos?'Parte não mudou':'Não foi possível atribuir',txt,'Entendi',false);
    else if(window.showToast)showToast(h(txt),'success');else if(window.sagaAviso)sagaAviso(txt);
  }

  // ---------- tela nova: primeiro só o administrador ----------
  function linhaAdm(){
    var a=document.getElementById('prRespAdm');if(!a)return;
    a.hidden=!souAdmin;if(!souAdmin){a.innerHTML='';return;}
    a.innerHTML=(regraTodos?'Liberado para a equipe':'Por enquanto só você vê')+' · <button type="button" class="pr-toggle" id="prRespLiberar">'+(regraTodos?'Voltar a só eu ver':'Liberar para a equipe')+'</button>';
  }
  async function trocarRegra(){
    var novo=!regraTodos;
    if(window.sagaConfirmar&&!(await window.sagaConfirmar(novo?'Liberar o resumo por responsável para a equipe?':'Voltar o resumo por responsável só para você?',
      novo?'Todos passam a ver, no alto do Jurídico e da Captação, quantos processos estão com cada pessoa e quantos estão sem ninguém (cada um conta só o que já pode ver). Dá para voltar quando quiser.':'A equipe deixa de ver o quadro.',novo?'Liberar':'Voltar',false)))return;
    var r=await window._sb.rpc('tela_nova_salvar',{p_tela:TELA,p_todos:novo});
    if(r.error){var m='Não foi possível mudar: '+(window.sagaErroBanco?sagaErroBanco(r.error):r.error.message);if(window.sagaAviso)sagaAviso(m,'error');return;}
    regraTodos=!!(r.data&&r.data[TELA]);try{localStorage.setItem(CHAVE_REGRA,JSON.stringify({todos:regraTodos}));}catch(e){}
    linhaAdm();
  }
  function regra(){
    if(!window._sb)return;
    Promise.all([
      window.sagaPerfil?Promise.resolve(window.sagaPerfil()).catch(function(){return null;}):Promise.resolve(null),
      Promise.resolve(window._sb.rpc('tela_nova_regra')).catch(function(){return {error:true};})
    ]).then(function(rs){
      var adm=!!(rs[0]&&rs[0].eh_administrador),todos=!!(rs[1]&&!rs[1].error&&rs[1].data&&rs[1].data[TELA]===true);
      var antes=ativo();souAdmin=adm;regraTodos=todos;
      try{localStorage.setItem(CHAVE_REGRA,JSON.stringify({todos:todos}));if(adm)localStorage.setItem(CHAVE_REGRA+'-adm','1');else localStorage.removeItem(CHAVE_REGRA+'-adm');}catch(e){}
      if(antes!==ativo()||souAdmin)desenhar();
    });
  }

  // redesenha junto com os gráficos (a tela chama renderGraficosProcessos a cada filtro e a cada carga)
  function ligar(){
    var orig=window.renderGraficosProcessos;
    if(typeof orig==='function'&&!orig._prResp){
      var nova=function(){var r=orig.apply(this,arguments);try{desenhar();}catch(e){console.error('Resumo por responsável:',e);}return r;};
      nova._prResp=true;window.renderGraficosProcessos=nova;
    }
    ligarLote();
  }
  // o renderGraficosProcessos é da tela e nasce num <script> depois deste arquivo: liga no DOMContentLoaded
  ligar();regra();desenhar();
  window.SagaPorResponsavel={desenhar:desenhar,ativo:ativo,contar:contar};
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
})();
