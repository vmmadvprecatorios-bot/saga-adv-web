/* =====================================================================
   SAGA · Desenvolvimento (15/12/2026, Dr. Victor; desenho aprovado em 11/12; bloco 625)
   Administração > Desenvolvimento (desenvolvimento.html), SÓ o administrador geral (o banco recusa os outros).
   O conteúdo fica SÓ no banco (o repositório é público): estado agora, etapas, áreas do sistema e sessões.
   Funções: dev_painel, dev_etapa, dev_etapa_salvar, dev_estado_salvar, dev_sessao_registrar, dev_area_salvar,
   dev_areas_ordenar. Nada se apaga: cancelar = situação Cancelado; área tirada = ativo false.
   Visões: Lista (padrão, SagaPaginacao), Quadro por situação (arrastar muda a situação) e Linha do tempo
   (o que foi feito por dia + o resumo das sessões). Filtros (área, situação, busca) voltam pelo SagaVolta.
   ===================================================================== */
(function(){
  'use strict';
  var SITS=[
    {v:'esperando',n:'Esperando o Dr. Victor',curto:'Esperando o senhor'},
    {v:'andamento',n:'Em andamento'},
    {v:'pendente',n:'Pendente'},
    {v:'ideia',n:'Ideia'},
    {v:'espera',n:'Em espera'},
    {v:'feito',n:'Feito'},
    {v:'cancelado',n:'Cancelado'}
  ];
  var ORD={};SITS.forEach(function(s,i){ORD[s.v]=i;});
  var IMP={alta:'Alta',media:'Média',baixa:'Baixa'},IMP_ORD={alta:0,media:1,baixa:2};
  var NUMS=['feito','andamento','pendente','esperando'];
  var PADRAO={busca:'',area:'',sit:'todas',visao:'lista'};
  var D={dados:null,erro:null,f:Object.assign({},PADRAO),pag:null,pagT:null,janela:null,arrastando:null};

  function $(id){return document.getElementById(id);}
  function esc(v){return window.sagaEsc?window.sagaEsc(v==null?'':String(v)):String(v==null?'':v).replace(/[&<>"'`]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;'}[c];});}
  function semAcento(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();}
  function num(n){return Number(n||0).toLocaleString('pt-BR');}
  function erroTxt(e){return window.sagaErroBanco?window.sagaErroBanco(e):((e&&e.message)||String(e));}
  function toast(msg,tipo){var w=$('toastWrap');if(!w)return;var t=document.createElement('div');t.className='toast '+(tipo||'');t.textContent=msg;w.appendChild(t);setTimeout(function(){t.remove();},5200);}
  function sitNome(v){var s=SITS.find(function(x){return x.v===v;});return s?s.n:v;}
  function dataBr(d){if(!d)return '';var m=String(d).match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[3]+'/'+m[2]+'/'+m[1]:'';}
  function dataHoraBr(d){if(!d)return '';try{var x=new Date(d);return x.toLocaleDateString('pt-BR',{timeZone:'America/Maceio'})+' '+x.toLocaleTimeString('pt-BR',{timeZone:'America/Maceio',hour:'2-digit',minute:'2-digit'});}catch(e){return '';}}
  function diaDe(d){if(!d)return '';try{return new Date(d).toLocaleDateString('sv-SE',{timeZone:'America/Maceio'});}catch(e){return String(d).slice(0,10);}}
  function diaExtenso(iso){try{var p=iso.split('-');var x=new Date(+p[0],+p[1]-1,+p[2]);var s=x.toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long',year:'numeric'});return s.charAt(0).toUpperCase()+s.slice(1);}catch(e){return dataBr(iso);}}
  // texto em parágrafos: linha em branco separa parágrafo; linhas com "- " viram lista (tudo escapado)
  function paragrafos(t){
    var linhas=String(t||'').replace(/\r/g,'').split('\n'),h='',lista=false,par=[];
    function fechaPar(){if(par.length){h+='<p>'+par.map(esc).join('<br>')+'</p>';par=[];}}
    linhas.forEach(function(l){
      var li=l.match(/^\s*[-•]\s+(.*)$/);
      if(li){fechaPar();if(!lista){h+='<ul>';lista=true;}h+='<li>'+esc(li[1])+'</li>';return;}
      if(lista){h+='</ul>';lista=false;}
      if(!l.trim()){fechaPar();return;}
      par.push(l.trim());
    });
    fechaPar();if(lista)h+='</ul>';
    return h;
  }
  function selo(v){return '<span class="dv-selo dv-s-'+esc(v)+'">'+esc(sitNome(v))+'</span>';}

  // ---------- dados ----------
  async function carregar(){
    var r=await _sb.rpc('dev_painel');
    if(r.error){D.erro=erroTxt(r.error);D.dados=null;}else{D.erro=null;D.dados=r.data||{};}
    desenhar();
  }
  function etapas(){return (D.dados&&D.dados.etapas)||[];}
  function areas(){return (D.dados&&D.dados.areas)||[];}
  function areaNome(id){var a=areas().find(function(x){return x.id===id;});return a?a.nome:'';}
  function passaBase(e){
    var f=D.f;
    if(f.area){if(f.area==='_sem'?!!e.area_id:e.area_id!==f.area)return false;}
    if(f.busca){
      var alvo=semAcento([e.titulo,e.descricao,e.o_que_falta,e.quem,e.blocos_sql,e.commits,e.area,e.ultima_nota].join(' '));
      var ok=semAcento(f.busca).split(/\s+/).filter(Boolean).every(function(p){return alvo.indexOf(p)>=0;});
      if(!ok)return false;
    }
    return true;
  }
  function passaSit(e){
    var s=D.f.sit;
    if(s==='todas')return e.situacao!=='cancelado';
    if(s==='tudo')return true;
    if(s==='abertas')return e.situacao!=='feito'&&e.situacao!=='cancelado';
    return e.situacao===s;
  }
  function ordenar(l){
    return l.slice().sort(function(a,b){
      var d=(ORD[a.situacao]||0)-(ORD[b.situacao]||0);if(d)return d;
      if(a.situacao==='feito'){d=String(b.concluido_em||'').localeCompare(String(a.concluido_em||''));if(d)return d;}
      d=(IMP_ORD[a.importancia]||1)-(IMP_ORD[b.importancia]||1);if(d)return d;
      return String(b.atualizado_em||'').localeCompare(String(a.atualizado_em||''));
    });
  }
  function filtradas(){return ordenar(etapas().filter(function(e){return passaBase(e)&&passaSit(e);}));}

  // ---------- desenho ----------
  function desenhar(){
    var carga=$('dvCarga'),corpo=$('dvCorpo');
    if(D.erro){carga.hidden=false;corpo.hidden=true;
      carga.innerHTML='<div class="erro-caixa"><b>Não foi possível abrir a aba Desenvolvimento.</b>Motivo: '+esc(D.erro)+'<br>Esta aba é só do administrador geral. Se for o senhor e o erro continuar, clique em "Atualizar", no alto, e mande esta mensagem ao Diário de bordo.</div>';
      ['dvNova','dvSessao','dvAreas'].forEach(function(id){$(id).hidden=true;});return;}
    if(!D.dados)return;
    ['dvNova','dvSessao','dvAreas'].forEach(function(id){$(id).hidden=false;});
    carga.hidden=true;corpo.hidden=false;
    desenharEstado();desenharEsperando();desenharFiltros();desenharNumeros();desenharConteudo();
  }
  function desenharEstado(){
    var est=D.dados.estado;
    $('dvEstadoTexto').innerHTML=est&&est.texto?paragrafos(est.texto):'<p class="dv-mini">Ainda não há um estado escrito. Clique em "Editar" para escrever o resumo curto de onde o desenvolvimento está.</p>';
    $('dvEstadoQuando').textContent=est&&est.em?'atualizado em '+dataHoraBr(est.em):'';
  }
  function desenharEsperando(){
    var l=ordenar(etapas().filter(function(e){return e.situacao==='esperando';}));
    var box=$('dvEsperando');box.hidden=!l.length;
    $('dvEspN').textContent=l.length?num(l.length)+(l.length===1?' item':' itens'):'';
    $('dvEspLista').innerHTML=l.map(function(e){
      return '<div class="dv-esp-item"><div class="dv-esp-txt"><b><a class="dv-lnk" href="#" data-abrir="'+esc(e.id)+'">'+esc(e.titulo)+'</a></b>'+(e.area?' <span class="dv-mini">· '+esc(e.area)+'</span>':'')+
        (e.o_que_falta?'<span class="dv-falta">'+esc(e.o_que_falta)+'</span>':'')+'</div>'+
        '<button class="btn btn-ouro" type="button" data-resolvido="'+esc(e.id)+'">Resolvido</button></div>';
    }).join('');
  }
  function desenharFiltros(){
    var sa=$('dvArea'),v=D.f.area;
    sa.innerHTML='<option value="">Todas as áreas</option>'+areas().filter(function(a){return a.ativo||a.id===v;}).map(function(a){return '<option value="'+esc(a.id)+'">'+esc(a.nome)+(a.ativo?'':' (tirada)')+'</option>';}).join('')+'<option value="_sem">Sem área</option>';
    sa.value=v;if(sa.value!==v){D.f.area='';sa.value='';}
    var ss=$('dvSit');
    ss.innerHTML='<option value="todas">Todas (menos canceladas)</option><option value="abertas">Abertas (sem Feito e Cancelado)</option>'+SITS.map(function(s){return '<option value="'+s.v+'">'+esc(s.n)+'</option>';}).join('')+'<option value="tudo">Todas, inclusive canceladas</option>';
    ss.value=D.f.sit;
    if($('dvBusca').value!==D.f.busca)$('dvBusca').value=D.f.busca;
    document.querySelectorAll('#dvVisoes [data-visao]').forEach(function(b){b.classList.toggle('active',b.dataset.visao===D.f.visao);});
  }
  function desenharNumeros(){
    var base=etapas().filter(passaBase),cont={};
    base.forEach(function(e){cont[e.situacao]=(cont[e.situacao]||0)+1;});
    $('dvNumeros').innerHTML=NUMS.map(function(s){
      var nome=s==='esperando'?'Esperando o senhor':sitNome(s);
      return '<button class="dv-num'+(D.f.sit===s?' active':'')+'" type="button" data-num="'+s+'" aria-pressed="'+(D.f.sit===s)+'"><b>'+num(cont[s]||0)+'</b><span>'+esc(nome)+'</span></button>';
    }).join('');
  }
  function desenharConteudo(){
    var l=filtradas(),area=$('dvArea2'),pagEl=$('dvPag');
    var total=etapas().length;
    var temFiltro=D.f.busca||D.f.area||D.f.sit!=='todas';
    $('dvLimpar').hidden=!temFiltro;
    if(D.f.visao==='tempo'){desenharTempo();return;}
    $('dvResumo').innerHTML='Mostrando <b>'+num(l.length)+'</b> de <b>'+num(total)+'</b> etapas'+(temFiltro?' (com filtro)':'');
    if(!total){area.innerHTML='<div class="vazio"><b>Nenhuma etapa cadastrada ainda.</b>Clique em "+ Nova etapa" para começar. A lista "Em aberto" da página de continuidade entra aqui depois de passada a limpo.</div>';pagEl.innerHTML='';return;}
    if(D.f.visao==='quadro'){pagEl.innerHTML='';desenharQuadro(l);return;}
    if(!l.length){area.innerHTML='<div class="vazio"><b>Nenhuma etapa com esses filtros.</b><button class="btn" type="button" data-limpar>Limpar filtros</button></div>';pagEl.innerHTML='';return;}
    var parte=D.pag?D.pag.fatia(l):l;
    area.innerHTML='<div class="dv-lista" role="list">'+parte.map(linhaHtml).join('')+'</div>';
    if(D.pag)D.pag.render(pagEl);
  }
  function linhaHtml(e){
    var sub=e.o_que_falta||e.ultima_nota||e.descricao||'';
    if(sub.length>180)sub=sub.slice(0,177)+'…';
    var data=e.situacao==='feito'&&e.concluido_em?'feito '+dataBr(e.concluido_em):(e.atualizado_em?dataBr(diaDe(e.atualizado_em)):'');
    return '<div class="dv-linha" role="listitem" tabindex="0" data-abrir="'+esc(e.id)+'">'+
      '<div class="dv-tit">'+esc(e.titulo)+(e.importancia==='alta'?'<span class="dv-imp alta">importância alta</span>':e.importancia==='baixa'?'<span class="dv-imp">importância baixa</span>':'')+(sub?'<small>'+(e.o_que_falta?'Falta: ':'')+esc(sub)+'</small>':'')+'</div>'+
      '<div class="dv-area-txt">'+esc(e.area||'Sem área')+'</div><div>'+selo(e.situacao)+'</div><div class="dv-data">'+esc(data)+'</div></div>';
  }
  function colunasDoQuadro(){
    var s=D.f.sit;
    if(s==='todas')return SITS.filter(function(x){return x.v!=='cancelado';});
    if(s==='abertas')return SITS.filter(function(x){return x.v!=='feito'&&x.v!=='cancelado';});
    if(s==='tudo')return SITS;
    return SITS.filter(function(x){return x.v===s;});
  }
  function desenharQuadro(l){
    var cols=colunasDoQuadro();
    $('dvArea2').innerHTML='<div class="dv-quadro" id="dvQuadro">'+cols.map(function(c){
      var itens=l.filter(function(e){return e.situacao===c.v;});
      return '<section class="dv-col" data-col="'+c.v+'" aria-label="'+esc(c.n)+'"><div class="dv-col-cab">'+selo(c.v)+'<span>'+num(itens.length)+'</span></div>'+
        '<div class="dv-col-corpo">'+(itens.length?itens.map(function(e){
          return '<div class="dv-cartao" draggable="true" tabindex="0" data-abrir="'+esc(e.id)+'" data-id="'+esc(e.id)+'">'+esc(e.titulo)+(e.importancia==='alta'?'<span class="dv-imp alta">alta</span>':'')+'<small>'+esc(e.area||'Sem área')+(e.o_que_falta?' · Falta: '+esc(e.o_que_falta.length>90?e.o_que_falta.slice(0,88)+'…':e.o_que_falta):'')+'</small></div>';
        }).join(''):'<div class="dv-col-vazio">Arraste uma etapa para cá</div>')+'</div></section>';
    }).join('')+'</div>';
    if(window.SagaVolta&&SagaVolta.voltando===undefined){}
  }
  function desenharTempo(){
    var dias={};
    function dia(k){return dias[k]||(dias[k]={feitas:[],sessoes:[]});}
    etapas().filter(function(e){return e.situacao==='feito'&&e.concluido_em&&passaBase(e);}).forEach(function(e){dia(String(e.concluido_em).slice(0,10)).feitas.push(e);});
    var b=semAcento(D.f.busca);
    ((D.dados&&D.dados.sessoes)||[]).forEach(function(s){
      if(D.f.area)return;
      if(b){var alvo=semAcento([s.titulo,s.resumo,s.conversa,s.blocos_sql,s.commits].join(' '));if(!b.split(/\s+/).filter(Boolean).every(function(p){return alvo.indexOf(p)>=0;}))return;}
      dia(String(s.dia).slice(0,10)).sessoes.push(s);
    });
    var chaves=Object.keys(dias).sort().reverse();
    $('dvResumo').innerHTML='<b>'+num(chaves.length)+'</b> '+(chaves.length===1?'dia':'dias')+' com trabalho registrado'+(D.f.area?' (as sessões não têm área: com o filtro de área aparecem só as etapas feitas)':'');
    if(!chaves.length){$('dvArea2').innerHTML='<div class="vazio"><b>Nada registrado ainda.</b>As etapas marcadas como Feito e as sessões aparecem aqui, por dia.</div>';$('dvPag').innerHTML='';return;}
    var parte=D.pagT?D.pagT.fatia(chaves):chaves;
    $('dvArea2').innerHTML='<div class="dv-tempo">'+parte.map(function(k){
      var d=dias[k];
      return '<section class="dv-dia"><h3>'+esc(diaExtenso(k))+'</h3>'+
        d.sessoes.map(function(s){return '<div class="dv-dia-item"><span class="dv-rot">Sessão</span><a href="#" data-sessao="'+esc(s.id)+'">'+esc(s.titulo)+'</a>'+(s.resumo?'<div class="dv-mini" style="margin-top:2px">'+paragrafos(s.resumo)+'</div>':'')+
          ((s.blocos_sql||s.commits)?'<div class="dv-mini">'+(s.blocos_sql?'Blocos: '+esc(s.blocos_sql):'')+(s.blocos_sql&&s.commits?' · ':'')+(s.commits?'Commits: '+esc(s.commits):'')+'</div>':'')+'</div>';}).join('')+
        d.feitas.map(function(e){return '<div class="dv-dia-item"><span class="dv-rot">Feito</span><a href="#" data-abrir="'+esc(e.id)+'">'+esc(e.titulo)+'</a>'+(e.area?' <span class="dv-mini">· '+esc(e.area)+'</span>':'')+'</div>';}).join('')+
        '</section>';
    }).join('')+'</div>';
    if(D.pagT)D.pagT.render($('dvPag'));
  }

  // ---------- janelas ----------
  function abrirJanela(html,larga){
    var mo=$('dvJanela'),cx=$('dvJCaixa');
    cx.className='md'+(larga?' md-larga':'');cx.innerHTML=html;
    mo.classList.add('aberto');
    setTimeout(function(){var f=cx.querySelector('[data-foco]')||cx.querySelector('input,textarea,select');if(f)try{f.focus({preventScroll:true});}catch(e){}},80);
  }
  function fecharJanela(){$('dvJanela').classList.remove('aberto');D.janela=null;}
  function campo(id,rot,html,inteiro){return '<div class="md-campo'+(inteiro?' inteiro':'')+'"><label for="'+id+'">'+esc(rot)+'</label>'+html+'</div>';}
  function opcoes(lista,val){return lista.map(function(o){return '<option value="'+esc(o.v)+'"'+(o.v===val?' selected':'')+'>'+esc(o.n)+'</option>';}).join('');}

  async function abrirEtapa(id){
    var e={titulo:'',situacao:'pendente',importancia:'media',area_id:D.f.area&&D.f.area!=='_sem'?D.f.area:'',historico:[]};
    if(id){
      var r=await _sb.rpc('dev_etapa',{p_id:id});
      if(r.error){toast('Não foi possível abrir a etapa: '+erroTxt(r.error),'error');return;}
      e=r.data||e;
    }
    D.janela={tipo:'etapa',id:id||null,sitAntes:e.situacao};
    var areasOp=[{v:'',n:'Sem área'}].concat(areas().filter(function(a){return a.ativo||a.id===e.area_id;}).map(function(a){return {v:a.id,n:a.nome+(a.ativo?'':' (tirada)')};}));
    var hist=(e.historico||[]).slice().reverse();
    var histHtml=hist.length?'<div class="dv-hist">'+hist.map(function(h){
      var mud=h.mudou&&typeof h.mudou==='object'?Object.keys(h.mudou).map(function(k){var m=h.mudou[k]||{};return nomeCampo(k)+': '+valorCampo(k,m.de)+' → '+valorCampo(k,m.para);}).join('; '):'';
      return '<div class="dv-hist-item"><div class="q">'+esc(dataHoraBr(h.em))+(h.por?' · '+esc(h.por):'')+(h.origem&&h.origem!=='tela'?' · pelo '+esc(h.origem):'')+'</div>'+
        (h.acao==='criou'?'<div>Criou a etapa.</div>':'')+(mud?'<div>'+esc(mud)+'</div>':'')+(h.nota?'<div>'+paragrafos(h.nota)+'</div>':'')+'</div>';
    }).join('')+'</div>':'<div class="dv-mini">Sem histórico ainda.</div>';
    abrirJanela(
      '<div class="md-cab"><h2 id="dvJTitulo">'+(id?'Etapa':'Nova etapa')+'</h2><p>'+(id?'Criada em '+esc(dataHoraBr(e.criado_em))+(e.atualizado_por?' · última mudança por '+esc(e.atualizado_por)+' em '+esc(dataHoraBr(e.atualizado_em)):''):'Uma parte do trabalho do SAGA: o que é, a área, a situação e o que falta.')+'</p></div>'+
      '<div class="md-corpo"><div class="md-grade">'+
        campo('dvFTit','Título','<input id="dvFTit" maxlength="200" data-foco value="'+esc(e.titulo)+'">',true)+
        campo('dvFArea','Área do sistema','<select id="dvFArea">'+opcoes(areasOp,e.area_id||'')+'</select>')+
        campo('dvFSit','Situação','<select id="dvFSit">'+opcoes(SITS,e.situacao)+'</select>')+
        campo('dvFImp','Importância','<select id="dvFImp">'+opcoes([{v:'alta',n:'Alta'},{v:'media',n:'Média'},{v:'baixa',n:'Baixa'}],e.importancia)+'</select>')+
        campo('dvFQuem','Quem faz','<input id="dvFQuem" maxlength="200" placeholder="Ex.: Operador-chefe, Diário de bordo, Dr. Victor" value="'+esc(e.quem||'')+'">')+
        campo('dvFDesc','Descrição','<textarea id="dvFDesc" maxlength="8000">'+esc(e.descricao||'')+'</textarea>',true)+
        campo('dvFFalta','O que falta','<textarea id="dvFFalta" maxlength="4000">'+esc(e.o_que_falta||'')+'</textarea>',true)+
        campo('dvFIni','Começou em','<input id="dvFIni" type="date" value="'+esc(e.inicio||'')+'">')+
        campo('dvFFim','Feito em','<input id="dvFFim" type="date" value="'+esc(e.concluido_em||'')+'">')+
        campo('dvFBloco','Blocos SQL','<input id="dvFBloco" maxlength="300" placeholder="Ex.: 625, 626" value="'+esc(e.blocos_sql||'')+'">')+
        campo('dvFCommit','Commits','<input id="dvFCommit" maxlength="300" placeholder="Ex.: main 20506e6" value="'+esc(e.commits||'')+'">')+
        campo('dvFNota','Observação desta mudança (vai para o histórico)','<textarea id="dvFNota" maxlength="4000" style="min-height:60px"></textarea>',true)+
      '</div>'+(id?'<div class="md-campo"><label>Histórico ('+num(hist.length)+')</label>'+histHtml+'</div>':'')+
      '<div class="md-erro" id="dvJErro" role="alert"></div></div>'+
      '<div class="md-rod"><button class="btn" type="button" data-fechar>Cancelar</button><button class="btn btn-ouro" type="button" id="dvJSalvar">Salvar</button></div>',true);
  }
  function nomeCampo(k){return {titulo:'Título',area_id:'Área',situacao:'Situação',importancia:'Importância',descricao:'Descrição',o_que_falta:'O que falta',quem:'Quem faz',inicio:'Começou em',concluido_em:'Feito em',blocos_sql:'Blocos SQL',commits:'Commits',ordem:'Ordem',ativo:'Na lista'}[k]||k;}
  function valorCampo(k,v){
    if(v==null||v==='')return '(vazio)';
    if(k==='situacao')return sitNome(v);
    if(k==='importancia')return IMP[v]||v;
    if(k==='area_id')return areaNome(v)||'(área)';
    if(k==='inicio'||k==='concluido_em')return dataBr(v);
    if(k==='ativo')return v?'sim':'não';
    var s=String(v);return s.length>80?s.slice(0,78)+'…':s;
  }
  async function salvarEtapa(){
    var tit=$('dvFTit').value.trim();if(!tit){$('dvJErro').textContent='Escreva o título da etapa.';$('dvFTit').focus();return;}
    var d={titulo:tit,area_id:$('dvFArea').value||null,situacao:$('dvFSit').value,importancia:$('dvFImp').value,quem:$('dvFQuem').value,
      descricao:$('dvFDesc').value,o_que_falta:$('dvFFalta').value,inicio:$('dvFIni').value||null,concluido_em:$('dvFFim').value||null,
      blocos_sql:$('dvFBloco').value,commits:$('dvFCommit').value,nota:$('dvFNota').value};
    var b=$('dvJSalvar');b.disabled=true;
    var r=await _sb.rpc('dev_etapa_salvar',{p_id:D.janela.id,p_dados:d});
    b.disabled=false;
    if(r.error){$('dvJErro').textContent='Não foi possível salvar a etapa: '+erroTxt(r.error);return;}
    fecharJanela();toast(D.janela&&D.janela.id?'Etapa salva.':'Etapa salva.','success');await carregar();
  }

  function abrirResolvido(id){
    var e=etapas().find(function(x){return x.id===id;});if(!e)return;
    D.janela={tipo:'resolvido',id:id};
    abrirJanela('<div class="md-cab"><h2 id="dvJTitulo">Resolvido</h2><p>'+esc(e.titulo)+'</p></div>'+
      '<div class="md-corpo">'+(e.o_que_falta?'<div class="dv-mini">Esperava: '+esc(e.o_que_falta)+'</div>':'')+
      campo('dvRNota','A decisão do senhor (vai para o histórico)','<textarea id="dvRNota" maxlength="4000" data-foco placeholder="Ex.: pode fazer; escolhi a opção B"></textarea>')+
      '<div class="md-campo"><label>O que acontece agora</label><div class="dv-resol">'+
        [['pendente','Volta para a fila (Pendente)'],['andamento','Já pode começar (Em andamento)'],['feito','Já está feito'],['cancelado','Não fazer (Cancelado)']].map(function(o,i){
          return '<label><input type="radio" name="dvRSit" value="'+o[0]+'"'+(i===0?' checked':'')+'> '+esc(o[1])+'</label>';}).join('')+
      '</div></div><div class="md-erro" id="dvJErro" role="alert"></div></div>'+
      '<div class="md-rod"><button class="btn" type="button" data-fechar>Cancelar</button><button class="btn btn-ouro" type="button" id="dvRSalvar">Salvar</button></div>');
  }
  async function salvarResolvido(){
    var sit=(document.querySelector('input[name=dvRSit]:checked')||{}).value||'pendente';
    var nota=$('dvRNota').value.trim();
    var b=$('dvRSalvar');b.disabled=true;
    var r=await _sb.rpc('dev_etapa_salvar',{p_id:D.janela.id,p_dados:{situacao:sit,nota:'Resolvido pelo Dr. Victor'+(nota?': '+nota:'.')}});
    b.disabled=false;
    if(r.error){$('dvJErro').textContent='Não foi possível marcar como resolvido: '+erroTxt(r.error);return;}
    fecharJanela();toast('Marcado como resolvido: '+sitNome(sit)+'.','success');await carregar();
  }

  function abrirEstado(){
    var est=D.dados&&D.dados.estado;
    D.janela={tipo:'estado'};
    abrirJanela('<div class="md-cab"><h2 id="dvJTitulo">Estado agora</h2><p>Curto: onde o desenvolvimento está e qual é o próximo passo. Cada salvar guarda uma versão nova (a antiga fica no Registro de atividades).</p></div>'+
      '<div class="md-corpo">'+campo('dvEText','Texto','<textarea id="dvEText" maxlength="6000" data-foco style="min-height:200px">'+esc(est&&est.texto||'')+'</textarea>')+
      '<div class="dv-mini">Linha em branco separa parágrafos; linhas começando com "- " viram lista.</div><div class="md-erro" id="dvJErro" role="alert"></div></div>'+
      '<div class="md-rod"><button class="btn" type="button" data-fechar>Cancelar</button><button class="btn btn-ouro" type="button" id="dvESalvar">Salvar</button></div>',true);
  }
  async function salvarEstado(){
    var t=$('dvEText').value.trim();if(!t){$('dvJErro').textContent='Escreva o estado agora.';return;}
    var b=$('dvESalvar');b.disabled=true;
    var r=await _sb.rpc('dev_estado_salvar',{p_texto:t,p_origem:'tela'});
    b.disabled=false;
    if(r.error){$('dvJErro').textContent='Não foi possível salvar o estado agora: '+erroTxt(r.error);return;}
    fecharJanela();toast('Estado agora salvo.','success');await carregar();
  }

  function hojeIso(){return new Date().toLocaleDateString('sv-SE',{timeZone:'America/Maceio'});}
  function abrirSessao(id){
    var s=id?((D.dados&&D.dados.sessoes)||[]).find(function(x){return x.id===id;}):null;
    s=s||{dia:hojeIso(),titulo:'',resumo:'',conversa:'',blocos_sql:'',commits:''};
    D.janela={tipo:'sessao',id:id||null};
    abrirJanela('<div class="md-cab"><h2 id="dvJTitulo">'+(id?'Sessão':'Registrar sessão')+'</h2><p>Resumo de uma sessão de trabalho (aparece na Linha do tempo).</p></div>'+
      '<div class="md-corpo"><div class="md-grade">'+
        campo('dvSDia','Dia','<input id="dvSDia" type="date" value="'+esc(String(s.dia||'').slice(0,10))+'">')+
        campo('dvSConv','Conversa','<input id="dvSConv" maxlength="200" placeholder="Ex.: Colaborador desligado" value="'+esc(s.conversa||'')+'">')+
        campo('dvSTit','Título','<input id="dvSTit" maxlength="200" data-foco value="'+esc(s.titulo||'')+'">',true)+
        campo('dvSRes','O que foi feito','<textarea id="dvSRes" maxlength="8000" style="min-height:130px">'+esc(s.resumo||'')+'</textarea>',true)+
        campo('dvSBloco','Blocos SQL','<input id="dvSBloco" maxlength="300" value="'+esc(s.blocos_sql||'')+'">')+
        campo('dvSCommit','Commits','<input id="dvSCommit" maxlength="300" value="'+esc(s.commits||'')+'">')+
      '</div><div class="md-erro" id="dvJErro" role="alert"></div></div>'+
      '<div class="md-rod"><button class="btn" type="button" data-fechar>Cancelar</button><button class="btn btn-ouro" type="button" id="dvSSalvar">Salvar</button></div>',true);
  }
  async function salvarSessao(){
    var t=$('dvSTit').value.trim();if(!t){$('dvJErro').textContent='Escreva o título da sessão.';return;}
    var d={titulo:t,dia:$('dvSDia').value||null,resumo:$('dvSRes').value,conversa:$('dvSConv').value,blocos_sql:$('dvSBloco').value,commits:$('dvSCommit').value};
    if(D.janela.id)d.id=D.janela.id;
    var b=$('dvSSalvar');b.disabled=true;
    var r=await _sb.rpc('dev_sessao_registrar',{p_dados:d});
    b.disabled=false;
    if(r.error){$('dvJErro').textContent='Não foi possível salvar a sessão: '+erroTxt(r.error);return;}
    fecharJanela();toast('Sessão salva.','success');await carregar();
  }

  function htmlAreas(){
    var l=areas(),ativas=l.filter(function(a){return a.ativo;}),tiradas=l.filter(function(a){return !a.ativo;});
    return '<div class="md-cab"><h2 id="dvJTitulo">Áreas do sistema</h2><p>A lista que organiza as etapas. Tirar da lista não apaga: as etapas continuam com a área.</p></div>'+
      '<div class="md-corpo"><div>'+ativas.map(function(a,i){
        return '<div class="dv-area-lin" data-area="'+esc(a.id)+'"><input value="'+esc(a.nome)+'" maxlength="80" aria-label="Nome da área"><button class="ico" type="button" title="Salvar o nome" aria-label="Salvar o nome" data-ar-nome="'+esc(a.id)+'">✓</button>'+
          '<button class="ico" type="button" title="Subir" aria-label="Subir" data-ar-sobe="'+i+'"'+(i===0?' disabled':'')+'>▲</button><button class="ico" type="button" title="Descer" aria-label="Descer" data-ar-desce="'+i+'"'+(i===ativas.length-1?' disabled':'')+'>▼</button>'+
          '<button class="ico" type="button" title="Tirar da lista" aria-label="Tirar da lista" data-ar-tirar="'+esc(a.id)+'">✕</button></div>';
      }).join('')+'</div>'+
      '<div class="dv-area-lin"><input id="dvANova" maxlength="80" placeholder="Nova área" data-foco><button class="btn btn-ouro" type="button" id="dvACriar">+ Pôr na lista</button></div>'+
      (tiradas.length?'<div class="md-campo"><label>Tiradas da lista</label>'+tiradas.map(function(a){return '<div class="dv-area-lin tirada"><input value="'+esc(a.nome)+'" disabled aria-label="Área tirada"><button class="btn" type="button" data-ar-voltar="'+esc(a.id)+'">Voltar à lista</button></div>';}).join('')+'</div>':'')+
      '<div class="md-erro" id="dvJErro" role="alert"></div></div>'+
      '<div class="md-rod"><button class="btn" type="button" data-fechar>Fechar</button></div>';
  }
  function abrirAreas(){D.janela={tipo:'areas'};abrirJanela(htmlAreas());}
  async function acaoArea(fn){
    var r=await fn();
    if(r&&r.error){var el=$('dvJErro');if(el)el.textContent='Não foi possível mudar as áreas: '+erroTxt(r.error);return;}
    await carregar();
    if(D.janela&&D.janela.tipo==='areas'){$('dvJCaixa').innerHTML=htmlAreas();}
  }

  // ---------- eventos ----------
  function mudouFiltro(){if(D.pag)D.pag.inicio();if(D.pagT)D.pagT.inicio();desenharNumeros();desenharFiltros();desenharConteudo();}
  function ligar(){
    $('dvNova').addEventListener('click',function(){abrirEtapa(null);});
    $('dvSessao').addEventListener('click',function(){abrirSessao(null);});
    $('dvAreas').addEventListener('click',abrirAreas);
    $('dvEstadoEditar').addEventListener('click',abrirEstado);
    var tb=null;
    $('dvBusca').addEventListener('input',function(){var v=this.value;clearTimeout(tb);tb=setTimeout(function(){D.f.busca=v;mudouFiltro();},200);});
    $('dvArea').addEventListener('change',function(){D.f.area=this.value;mudouFiltro();});
    $('dvSit').addEventListener('change',function(){D.f.sit=this.value;mudouFiltro();});
    $('dvLimpar').addEventListener('click',limpar);
    $('dvVisoes').addEventListener('click',function(e){
      var b=e.target.closest('[data-visao]');if(!b||b.dataset.visao===D.f.visao)return;
      document.querySelectorAll('#dvVisoes [data-visao]').forEach(function(x){x.classList.toggle('active',x===b);});
      D.f.visao=b.dataset.visao;setTimeout(desenharConteudo,window.sagaMovimentoReduzido&&sagaMovimentoReduzido()?0:260);
    });
    $('dvNumeros').addEventListener('click',function(e){
      var b=e.target.closest('[data-num]');if(!b)return;
      D.f.sit=D.f.sit===b.dataset.num?'todas':b.dataset.num;mudouFiltro();
    });
    document.addEventListener('click',function(e){
      var a=e.target.closest('[data-abrir]');
      if(a&&!e.target.closest('#dvJanela')){e.preventDefault();abrirEtapa(a.dataset.abrir);return;}
      if(a&&e.target.closest('#dvJanela')){e.preventDefault();return;}
      var t=e.target.closest('button,[data-sessao]');if(!t)return;
      if(t.dataset.sessao){e.preventDefault();abrirSessao(t.dataset.sessao);return;}
      if(t.hasAttribute('data-limpar')){limpar();return;}
      if(t.dataset.resolvido){abrirResolvido(t.dataset.resolvido);return;}
      if(t.hasAttribute('data-fechar')){fecharJanela();return;}
      if(t.id==='dvJSalvar'){salvarEtapa();return;}
      if(t.id==='dvRSalvar'){salvarResolvido();return;}
      if(t.id==='dvESalvar'){salvarEstado();return;}
      if(t.id==='dvSSalvar'){salvarSessao();return;}
      if(t.id==='dvACriar'){var nome=$('dvANova').value.trim();if(!nome){$('dvJErro').textContent='Escreva o nome da área.';return;}acaoArea(function(){return _sb.rpc('dev_area_salvar',{p_id:null,p_nome:nome,p_ativo:null});});return;}
      if(t.dataset.arNome){var lin=t.closest('[data-area]'),nm=lin.querySelector('input').value.trim();if(!nm){$('dvJErro').textContent='O nome da área não pode ficar vazio.';return;}acaoArea(function(){return _sb.rpc('dev_area_salvar',{p_id:t.dataset.arNome,p_nome:nm,p_ativo:null});});return;}
      if(t.dataset.arTirar){acaoArea(function(){return _sb.rpc('dev_area_salvar',{p_id:t.dataset.arTirar,p_nome:null,p_ativo:false});});return;}
      if(t.dataset.arVoltar){acaoArea(function(){return _sb.rpc('dev_area_salvar',{p_id:t.dataset.arVoltar,p_nome:null,p_ativo:true});});return;}
      if(t.dataset.arSobe!=null||t.dataset.arDesce!=null){
        var ids=areas().filter(function(x){return x.ativo;}).map(function(x){return x.id;});
        var i=+(t.dataset.arSobe!=null?t.dataset.arSobe:t.dataset.arDesce),j=t.dataset.arSobe!=null?i-1:i+1;
        if(j<0||j>=ids.length)return;var tmp=ids[i];ids[i]=ids[j];ids[j]=tmp;
        ids=ids.concat(areas().filter(function(x){return !x.ativo;}).map(function(x){return x.id;}));
        acaoArea(function(){return _sb.rpc('dev_areas_ordenar',{p_ids:ids});});return;
      }
    });
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&$('dvJanela').classList.contains('aberto')){e.preventDefault();fecharJanela();return;}
      if(e.key==='Enter'&&!$('dvJanela').classList.contains('aberto')){var a=e.target.closest&&e.target.closest('.dv-linha[data-abrir],.dv-cartao[data-abrir]');if(a){e.preventDefault();abrirEtapa(a.dataset.abrir);}}
    });
    $('dvJanela').addEventListener('mousedown',function(e){if(e.target===this)this._fora=true;else this._fora=false;});
    $('dvJanela').addEventListener('click',function(e){if(e.target===this&&this._fora)fecharJanela();});
    // Quadro: arrastar muda a situação
    var area=$('dvArea2');
    area.addEventListener('dragstart',function(e){var c=e.target.closest&&e.target.closest('.dv-cartao');if(!c)return;D.arrastando=c.dataset.id;c.classList.add('arrastando');try{e.dataTransfer.setData('text/plain',c.dataset.id);e.dataTransfer.effectAllowed='move';}catch(x){}});
    area.addEventListener('dragend',function(e){var c=e.target.closest&&e.target.closest('.dv-cartao');if(c)c.classList.remove('arrastando');document.querySelectorAll('.dv-col.alvo').forEach(function(x){x.classList.remove('alvo');});});
    area.addEventListener('dragover',function(e){var col=e.target.closest&&e.target.closest('.dv-col');if(!col||!D.arrastando)return;e.preventDefault();document.querySelectorAll('.dv-col.alvo').forEach(function(x){if(x!==col)x.classList.remove('alvo');});col.classList.add('alvo');});
    area.addEventListener('drop',async function(e){
      var col=e.target.closest&&e.target.closest('.dv-col');if(!col||!D.arrastando)return;e.preventDefault();
      col.classList.remove('alvo');var id=D.arrastando;D.arrastando=null;
      var et=etapas().find(function(x){return x.id===id;});if(!et||et.situacao===col.dataset.col)return;
      var antes=et.situacao;et.situacao=col.dataset.col;desenharNumeros();desenharConteudo();desenharEsperando();
      var r=await _sb.rpc('dev_etapa_salvar',{p_id:id,p_dados:{situacao:col.dataset.col}});
      if(r.error){et.situacao=antes;desenharNumeros();desenharConteudo();desenharEsperando();toast('Não foi possível mudar a situação: '+erroTxt(r.error),'error');return;}
      toast('"'+et.titulo+'" agora está em '+sitNome(col.dataset.col)+'.','success');carregar();
    });
    document.addEventListener('saga-atualizar',carregar);
  }
  function limpar(){D.f=Object.assign({},PADRAO,{visao:D.f.visao});if(D.pag)D.pag.inicio();if(D.pagT)D.pagT.inicio();desenharFiltros();desenharNumeros();desenharConteudo();}

  window.SagaDesenvolvimento={carregar:carregar,estado:function(){return D;}};

  (async function(){
    if(window.SagaUI&&SagaUI.carregar)await SagaUI.carregar('desenvolvimento');
    var s=await _sb.auth.getSession();if(!s.data||!s.data.session){location.href='login_padrao_metalico.html';return;}
    if(window.SagaPaginacao){
      D.pag=SagaPaginacao.criar({tela:'desenvolvimento',rotulo:'etapas',padrao:50,aoMudar:function(){desenharConteudo();}});
      D.pagT=SagaPaginacao.criar({tela:'desenvolvimento-dias',rotulo:'dias',padrao:10,aoMudar:function(){desenharConteudo();}});
    }
    var est=window.SagaVolta?SagaVolta.estado('desenvolvimento'):null;
    if(est&&typeof est==='object'){D.f=Object.assign({},PADRAO,est);}
    ligar();
    await carregar();
    if(window.SagaVolta)SagaVolta.registrar('desenvolvimento',{ler:function(){return Object.assign({},D.f);},aplicar:function(o){D.f=Object.assign({},PADRAO,o||{});desenharFiltros();desenharNumeros();desenharConteudo();},rolagem:['#dvQuadro']});
    // ?etapa=<id> abre a etapa
    try{var q=new URLSearchParams(location.search).get('etapa');if(q)abrirEtapa(q);}catch(e){}
  })();
})();
