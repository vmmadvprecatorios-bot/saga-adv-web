/* =====================================================================
   SAGA · WhatsApp da equipe (bloco 595; 09/12/2026, Dr. Victor pelo Diário 6)
   Painel SÓ LEITURA das conversas dos números de trabalho (caminho oficial, coexistência:
   as colaboradoras continuam respondendo pelo celular e pelo WhatsApp Web; nada sai pelo SAGA).
   Visões: Por colaboradora (uma coluna por número), Funil (etapas do menu editável
   etiquetas_catalogo 'whatsapp_etapa', arrastar entre colunas) e Lista (SagaPaginacao).
   Dados: whatsapp_painel / whatsapp_conversa (SECURITY INVOKER: a RLS decide);
   mudar etapa / ligar ficha: whatsapp_conversa_etapa / whatsapp_conversa_ficha (permissão Organizar);
   números, chaves e etapas: whatsapp_numero_salvar, whatsapp_chave_salvar, whatsapp_etapa_salvar,
   whatsapp_etapas_ordenar, whatsapp_saude (permissão Gerenciar).
   Texto de fora sempre por sagaEsc; cor do banco só #rrggbb; links pelo sagaUrlSegura.
   ===================================================================== */
(function(){
  'use strict';
  var FICHA='ficha_cliente_padrao_metalico_FINAL.html';
  var W={dados:null,erro:null,carregando:false,visao:'colab',numero:'',etapa:'',etiqueta:'',esperando:'',ficha:'',dias:7,busca:'',
         aberta:null,conv:null,convErro:null,pag:null,ultimaCarga:0,arrastando:null};
  function $(id){return document.getElementById(id);}
  var esc=window.sagaEsc||function(v){var d=document.createElement('div');d.textContent=v==null?'':String(v);return d.innerHTML.replace(/"/g,'&quot;').replace(/'/g,'&#39;').replace(/`/g,'&#96;');};
  function corOk(c){return /^#[0-9a-f]{6}$/i.test(c||'')?c:'#8a94a6';}
  function num(n){return Number(n||0).toLocaleString('pt-BR');}
  function erroTxt(e){return (window.sagaErroBanco?window.sagaErroBanco(e):(e&&e.message)||String(e));}
  function toast(msg,tipo){var w=$('toastWrap');if(!w)return;var t=document.createElement('div');t.className='toast '+(tipo||'');t.textContent=msg;w.appendChild(t);setTimeout(function(){t.remove();},5200);}
  function tel(d){if(/^lid:/.test(String(d||'')))return 'telefone escondido pelo WhatsApp';d=String(d||'').replace(/\D/g,'');if(d.length>=12&&d.slice(0,2)==='55')d=d.slice(2);
    if(d.length===11)return '('+d.slice(0,2)+') '+d.slice(2,7)+'-'+d.slice(7);if(d.length===10)return '('+d.slice(0,2)+') '+d.slice(2,6)+'-'+d.slice(6);return d;}
  function dur(seg){seg=Math.max(0,Math.round(seg||0));if(seg<60)return seg+' s';var m=Math.round(seg/60);if(m<60)return m+' min';var h=Math.floor(m/60),r=m%60;if(h<24)return h+' h'+(r?' '+r+' min':'');var d=Math.floor(h/24);return d+(d===1?' dia':' dias')+(h%24?' '+(h%24)+' h':'');}
  function desde(iso){return iso?(Date.now()-new Date(iso).getTime())/1000:0;}
  function hora(iso){if(!iso)return '';var d=new Date(iso),h=new Date();var mesmo=d.toDateString()===h.toDateString();
    return mesmo?d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}).replace(':','h'):d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+' '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}).replace(':','h');}
  function diaTxt(iso){var d=new Date(iso),h=new Date(),o=new Date();o.setDate(h.getDate()-1);
    if(d.toDateString()===h.toDateString())return 'hoje';if(d.toDateString()===o.toDateString())return 'ontem';return d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'});}
  // cor do "esperando há": até 30 min verde, até 2 h amarelo, mais vermelho
  function nivel(seg){return seg<=1800?'ok':(seg<=7200?'am':'vm');}
  function nomeConv(c){return c.pessoa_nome||c.nome_agenda||c.nome_perfil||tel(c.wa_id);}
  function numeroDe(id){return (W.dados&&W.dados.numeros||[]).find(function(n){return n.id===id;})||null;}
  function pode(a){return !!(W.dados&&W.dados.pode&&W.dados.pode[a]);}

  // ---------- carregar ----------
  function filtros(extra){
    var p={periodo_dias:W.dias};
    if(W.numero)p.numero=W.numero;if(W.etapa)p.etapa=W.etapa;if(W.etiqueta)p.etiqueta=W.etiqueta;if(W.ficha)p.ficha=W.ficha;
    if(W.esperando==='sim')p.esperando='sim';else if(W.esperando)p.esperando='sim',p.minutos=+W.esperando;
    if(W.busca.trim())p.busca=W.busca.trim();
    return Object.assign(p,extra||{});
  }
  async function carregar(silencioso){
    if(W.carregando)return;W.carregando=true;
    if(!silencioso){var a=$('wqArea');if(a&&!W.dados)a.innerHTML='<div class="wq-vazio">Carregando as conversas…</div>';}
    var lista=W.visao==='lista';
    var lim=lista?W.pag.quantos():500, off=lista?W.pag.offset():0;
    var r=await window._sb.rpc('whatsapp_painel',{p:filtros({limite:lim,offset:off})});
    W.carregando=false;W.ultimaCarga=Date.now();
    if(r.error){W.erro=erroTxt(r.error);W.erroEm=new Date();desenhar();return;}
    W.erro=null;W.dados=r.data||{};
    if(lista)W.pag.total(+W.dados.total||0);
    desenhar();
    if(W.aberta)carregarConversa(W.aberta,true);
  }

  // ---------- desenhar ----------
  function htmlIndicadores(){
    var d=W.dados||{},ns=d.numeros||[];
    var esp=ns.reduce(function(s,n){return s+(+n.esperando||0);},0);
    var antiga=null;ns.forEach(function(n){if(n.mais_antiga&&(!antiga||n.mais_antiga<antiga))antiga=n.mais_antiga;});
    var medias=ns.filter(function(n){return n.media_hoje_seg!=null;});
    var somaR=ns.reduce(function(s,n){return s+(+n.respondidas_hoje||0);},0);
    var media=somaR?ns.reduce(function(s,n){return s+(+n.media_hoje_seg||0)*(+n.respondidas_hoje||0);},0)/somaR:null;
    var hoje=ns.reduce(function(s,n){return s+(+n.conversas_hoje||0);},0);
    var rec=ns.reduce(function(s,n){return s+(+n.recebidas_hoje||0);},0);
    var con=ns.filter(function(n){return n.situacao==='conectado';}).length;
    var segAntiga=antiga?desde(antiga):0;
    return '<div class="wq-kpis">'+
      kpi(num(esp),'clientes esperando resposta',esp?'vm':'')+
      kpi(antiga?dur(segAntiga):'—','esperando há mais tempo',antiga?nivel(segAntiga):'')+
      kpi(media!=null?dur(media):'—','tempo médio de resposta hoje','')+
      kpi(num(hoje),'conversas hoje · '+num(rec)+' mensagens recebidas','')+
      kpi(num(con)+' de '+num(ns.length),'números conectados',ns.length&&con<ns.length?'am':'')+
    '</div>';
    function kpi(v,l,c){return '<div class="wq-kpi '+c+'"><b>'+esc(v)+'</b><span>'+esc(l)+'</span></div>';}
  }
  function htmlAvisos(){
    var d=W.dados||{},h='';
    (d.numeros||[]).forEach(function(n){
      if(n.situacao==='desconectado'||n.situacao==='erro')
        h+='<div class="wq-aviso '+(n.situacao==='erro'?'vm':'am')+'"><b>'+esc(n.nome)+' · '+esc(tel(n.telefone))+': '+(n.situacao==='erro'?'erro na ligação':'desconectado')+' desde '+esc(hora(n.situacao_em))+'.</b> '+esc(n.situacao_detalhe||'Sem detalhe.')+' As mensagens deste número não estão chegando ao SAGA até ele ser ligado de novo.</div>';
      else if(n.situacao==='aguardando')
        h+='<div class="wq-aviso cinza"><b>'+esc(n.nome)+':</b> '+(n.porta==='nao_oficial'?'cadastrado, falta ler o QR Code ("Números e chaves" &gt; Conectar).':'cadastrado, aguardando a primeira mensagem da Meta. Se já passou o cadastro na Meta e nada chegou em 1 hora, veja "Números e chaves".')+'</div>';
    });
    var p=d.porta;
    if(p&&p.ultimo_erro&&p.ultimo_erro_em&&desde(p.ultimo_erro_em)<86400)
      h+='<div class="wq-aviso vm"><b>Erro na porta do WhatsApp em '+esc(hora(p.ultimo_erro_em))+':</b> '+esc(p.ultimo_erro)+'. '+(pode('gerenciar')?'Detalhes em "Números e chaves" › Situação.':'Avise o administrador.')+'</div>';
    if(p&&p.ligado===false)h+='<div class="wq-aviso am"><b>Recebimento desligado.</b> As mensagens da Meta não estão sendo gravadas.</div>';
    return h;
  }
  function htmlFiltros(){
    var d=W.dados||{},ns=d.numeros||[],et=d.etapas||[];
    var pills='<button class="pill'+(W.numero?'':' active')+'" type="button" data-wq-num="">Todas</button>'+ns.map(function(n){
      return '<button class="pill'+(W.numero===n.id?' active':'')+'" type="button" data-wq-num="'+esc(n.id)+'">'+esc(n.nome)+(+n.esperando?' <b>'+num(n.esperando)+'</b>':'')+'</button>';}).join('');
    return '<div class="wq-barra">'+
      '<div class="pills" role="group" aria-label="Visão">'+['colab:Por colaboradora','funil:Funil','lista:Lista'].map(function(x){var k=x.split(':');return '<button class="pill'+(W.visao===k[0]?' active':'')+'" type="button" data-wq-visao="'+k[0]+'">'+k[1]+'</button>';}).join('')+'</div>'+
      (ns.length>1?'<div class="pills wq-rolar" role="group" aria-label="Colaboradora">'+pills+'</div>':'')+
      '</div><div class="wq-barra">'+
      '<input class="ent" id="wqBusca" type="search" autocomplete="off" placeholder="Buscar cliente, código VMM ou telefone" value="'+esc(W.busca)+'">'+
      sel('wqEsperando','Resposta',[['','Todas as conversas'],['sim','Esperando resposta'],['30','Esperando há mais de 30 min'],['60','Esperando há mais de 1 h'],['240','Esperando há mais de 4 h']],W.esperando)+
      sel('wqEtapa','Etapa',[['','Todas as etapas']].concat(et.map(function(e){return [e.id,e.nome+' ('+num(e.quantas)+')'];})),W.etapa)+
      ((d.etiquetas||[]).length?sel('wqEtiqueta','Etiqueta',[['','Todas as etiquetas']].concat((d.etiquetas||[]).map(function(e){return [e.id,e.nome];})),W.etiqueta):'')+
      sel('wqFicha','Ficha',[['','Com e sem ficha'],['com','Com ficha no SAGA'],['sem','Sem ficha no SAGA']],W.ficha)+
      sel('wqDias','Período',[['1','Hoje'],['7','Últimos 7 dias'],['30','Últimos 30 dias'],['180','Últimos 6 meses']],String(W.dias))+
      (temFiltro()?'<button class="btn" type="button" data-wq-limpar>Limpar filtros</button>':'')+
      '</div>';
    function sel(id,rot,ops,v){return '<label class="wq-sel"><span class="sr">'+rot+'</span><select id="'+id+'" aria-label="'+rot+'">'+ops.map(function(o){return '<option value="'+esc(o[0])+'"'+(String(o[0])===String(v)?' selected':'')+'>'+esc(o[1])+'</option>';}).join('')+'</select></label>';}
  }
  function temFiltro(){return !!(W.numero||W.etapa||W.etiqueta||W.esperando||W.ficha||W.busca.trim()||W.dias!==7);}
  function htmlCartao(c,arrastavel){
    var esp=c.esperando_desde?desde(c.esperando_desde):0,nv=c.esperando_desde?nivel(esp):'ok';
    var n=numeroDe(c.numero_id);
    var etq=c.etapa_nome&&W.visao!=='funil'?'<span class="wq-etq" style="--etq:'+corOk(c.etapa_cor)+'">'+esc(c.etapa_nome)+'</span>':'';
    var ficha=c.pessoa_id?'<span class="wq-cod">'+esc(c.pessoa_codigo||'ficha')+'</span>':(c.pessoa_varias>1?'<span class="wq-sem">'+num(c.pessoa_varias)+' fichas com este telefone</span>':'<span class="wq-sem">sem ficha</span>');
    return '<div class="wq-card '+(c.esperando_desde?nv:'resp')+(W.aberta===c.id?' sel':'')+'" role="button" tabindex="0" data-wq-abrir="'+esc(c.id)+'"'+(arrastavel?' draggable="true"':'')+' aria-label="Abrir a conversa com '+esc(nomeConv(c))+'">'+
      '<div class="wq-nome"><span>'+esc(nomeConv(c))+'</span>'+ficha+'</div>'+
      '<div class="wq-msg">'+(c.ultima_msg_de==='equipe'?'<span class="wq-quem">Equipe:</span> ':'')+esc(c.ultima_msg_resumo||'')+'</div>'+
      '<div class="wq-rod"><span class="wq-esp">'+(c.esperando_desde?'esperando há '+esc(dur(esp)):(c.ultima_msg_de==='equipe'?'respondida':'sem pendência'))+'</span><span>'+esc(hora(c.ultima_msg_em))+'</span></div>'+
      '<div class="wq-rod2">'+etq+htmlEtiquetas(c.etiquetas)+(W.visao!=='colab'&&n?'<span class="wq-de">'+esc(n.nome)+'</span>':'')+'</div>'+
    '</div>';
  }
  function htmlEtiquetas(ids){
    var todas=(W.dados&&W.dados.etiquetas)||[];
    return (ids||[]).map(function(id){var e=todas.find(function(x){return x.id===id;});return e?'<span class="wq-etq tag" style="--etq:'+corOk(e.cor)+'">'+esc(e.nome)+'</span>':'';}).join('');
  }
  function htmlColab(){
    var d=W.dados,ns=(d.numeros||[]).filter(function(n){return !W.numero||n.id===W.numero;});
    if(!ns.length)return htmlSemNumeros();
    return '<div class="wq-quadro">'+ns.map(function(n){
      var cs=(d.conversas||[]).filter(function(c){return c.numero_id===n.id;});
      var esp=cs.filter(function(c){return c.esperando_desde;}),resp=cs.filter(function(c){return !c.esperando_desde;});
      return '<section class="wq-col"><header><h3><span class="wq-dot '+esc(n.situacao)+'" title="'+esc(situacaoTxt(n.situacao))+'"></span>'+esc(n.nome)+'</h3>'+
        '<div class="wq-sub">'+esc(tel(n.telefone))+' · '+esc(situacaoTxt(n.situacao))+'</div>'+
        '<div class="wq-met"><span>esperando <b>'+num(n.esperando)+'</b></span><span>resposta média hoje <b>'+(n.media_hoje_seg!=null?esc(dur(n.media_hoje_seg)):'—')+'</b></span><span>7 dias <b>'+(n.media_7d_seg!=null?esc(dur(n.media_7d_seg)):'—')+'</b></span><span>conversas hoje <b>'+num(n.conversas_hoje)+'</b></span></div></header>'+
        '<div class="wq-lista">'+(esp.length?esp.map(function(c){return htmlCartao(c,false);}).join(''):'<div class="wq-vazio pequeno">Ninguém esperando resposta.</div>')+
        (resp.length?'<div class="wq-sec">Respondidas e sem pendência</div>'+resp.map(function(c){return htmlCartao(c,false);}).join(''):'')+'</div></section>';
    }).join('')+'</div>';
  }
  function htmlFunil(){
    var d=W.dados,et=d.etapas||[];
    if(!(d.numeros||[]).length)return htmlSemNumeros();
    var arr=pode('organizar');
    return (arr?'<p class="wq-dica">Arraste o cartão para outra coluna para mudar a etapa (no celular, abra a conversa e escolha a etapa).</p>':'')+
      '<div class="wq-quadro funil">'+et.map(function(e){
      var cs=(d.conversas||[]).filter(function(c){return c.etapa_id===e.id;});
      return '<section class="wq-col" data-wq-etapa="'+esc(e.id)+'"><header><h3><span class="wq-dot" style="background:'+corOk(e.cor)+'"></span>'+esc(e.nome)+' <small>'+num(cs.length)+'</small></h3></header>'+
        '<div class="wq-lista">'+(cs.length?cs.map(function(c){return htmlCartao(c,arr);}).join(''):'<div class="wq-vazio pequeno">Nenhuma conversa nesta etapa.</div>')+'</div></section>';
    }).join('')+'</div>'+
    ((d.conversas||[]).length>=500?'<p class="wq-dica">Mostrando as 500 conversas mais urgentes. Use os filtros para ver as outras.</p>':'');
  }
  function htmlLista(){
    var d=W.dados,cs=d.conversas||[];
    if(!(d.numeros||[]).length)return htmlSemNumeros();
    if(!cs.length)return '<div class="wq-vazio"><b>Nenhuma conversa com esses filtros.</b>'+(temFiltro()?'<button class="btn" type="button" data-wq-limpar>Limpar filtros</button>':'')+'</div>';
    return '<div class="wq-tabela"><table><thead><tr><th>Cliente</th><th>Número da equipe</th><th>Etapa</th><th>Última mensagem</th><th>Situação</th><th>Quando</th></tr></thead><tbody>'+
      cs.map(function(c){var n=numeroDe(c.numero_id),esp=c.esperando_desde?desde(c.esperando_desde):0;
        return '<tr data-wq-abrir="'+esc(c.id)+'" tabindex="0" role="button" class="'+(W.aberta===c.id?'sel':'')+'"><td><b>'+esc(nomeConv(c))+'</b>'+(c.pessoa_codigo?' <span class="wq-cod">'+esc(c.pessoa_codigo)+'</span>':(c.pessoa_id?'':' <span class="wq-sem">sem ficha</span>'))+'<div class="wq-tel">'+esc(tel(c.wa_id))+'</div></td>'+
          '<td>'+esc(n?n.nome:'')+'</td><td>'+(c.etapa_nome?'<span class="wq-etq" style="--etq:'+corOk(c.etapa_cor)+'">'+esc(c.etapa_nome)+'</span>':'')+'</td>'+
          '<td class="wq-msg">'+(c.ultima_msg_de==='equipe'?'<span class="wq-quem">Equipe:</span> ':'')+esc(c.ultima_msg_resumo||'')+'</td>'+
          '<td class="'+(c.esperando_desde?'wq-'+nivel(esp):'')+'">'+(c.esperando_desde?'esperando há '+esc(dur(esp)):'respondida')+'</td><td>'+esc(hora(c.ultima_msg_em))+'</td></tr>';}).join('')+
      '</tbody></table></div><div id="wqPag"></div>';
  }
  function htmlSemNumeros(){
    return '<div class="wq-vazio"><b>Nenhum número de trabalho ligado ainda.</b>O painel mostra as conversas assim que o primeiro número for ligado à Meta (coexistência) e cadastrado aqui.'+
      (pode('gerenciar')?'<br><button class="btn btn-ouro" type="button" data-wq-gerenciar>Números e chaves</button>':'<br>Peça ao administrador para ligar os números.')+'</div>';
  }
  function situacaoTxt(s){return {conectado:'conectado',desconectado:'desconectado',erro:'erro na ligação',aguardando:'aguardando'}[s]||s||'';}
  function desenhar(){
    var a=$('wqArea');if(!a)return;
    $('wqGerenciar').hidden=!pode('gerenciar');
    if(W.erro&&!W.dados){a.innerHTML='<div class="erro-caixa"><b>Não foi possível carregar o WhatsApp da equipe.</b> Motivo: '+esc(W.erro)+'<br>O SAGA tenta de novo em 1 minuto. Se continuar, envie esta mensagem ao administrador.</div>';return;}
    if(!W.dados)return;
    var foco=document.activeElement&&document.activeElement.id==='wqBusca',pos=foco?document.activeElement.selectionStart:0;
    var corpo=W.visao==='funil'?htmlFunil():(W.visao==='lista'?htmlLista():htmlColab());
    a.innerHTML=(W.erro?'<div class="wq-aviso am"><b>A última atualização falhou ('+esc(hora(W.erroEm&&W.erroEm.toISOString()))+'):</b> '+esc(W.erro)+'. Mostrando os dados anteriores; nova tentativa em 1 minuto.</div>':'')+
      htmlAvisos()+htmlIndicadores()+htmlFiltros()+'<div class="wq-corpo">'+corpo+'</div>';
    if(W.visao==='lista'&&$('wqPag'))W.pag.render($('wqPag'));
    if(foco){var b=$('wqBusca');b.focus();try{b.setSelectionRange(pos,pos);}catch(e){}}
  }

  // ---------- conversa (só leitura) ----------
  async function abrirConversa(id){
    W.aberta=id;W.conv=null;W.convErro=null;
    document.querySelectorAll('[data-wq-abrir]').forEach(function(x){x.classList.toggle('sel',x.getAttribute('data-wq-abrir')===id);});
    var tb=document.getElementById('topbarSaga');if(tb){var bx=tb.getBoundingClientRect();$('wqConversa').style.top=Math.max(0,Math.round(bx.bottom))+'px';}
    $('wqConversa').classList.add('aberto');$('wqConversa').setAttribute('aria-hidden','false');
    $('wqConvCorpo').innerHTML='<div class="wq-vazio pequeno">Carregando a conversa…</div>';$('wqConvCab').innerHTML='';
    await carregarConversa(id,false);
  }
  async function carregarConversa(id,silencioso){
    var r=await window._sb.rpc('whatsapp_conversa',{p_conversa:id,p_antes:null,p_limite:80});
    if(W.aberta!==id)return;
    if(r.error){W.convErro=erroTxt(r.error);if(!silencioso)$('wqConvCorpo').innerHTML='<div class="erro-caixa"><b>Não foi possível abrir a conversa.</b> Motivo: '+esc(W.convErro)+'</div>';return;}
    var rolar=$('wqConvCorpo'),noFim=!W.conv||rolar.scrollHeight-rolar.scrollTop-rolar.clientHeight<40;
    W.conv=r.data||{};W.conv.todas=(W.conv.mensagens||[]).slice();W.conv.temMais=(W.conv.mensagens||[]).length>=80;
    desenharConversa();
    if(noFim){rolar.scrollTop=rolar.scrollHeight;W.prenderFim=true;}
  }
  // a conversa fica presa no fim (fotos que chegam depois não a empurram) até a pessoa rolar para cima
  document.addEventListener('scroll',function(e){if(e.target&&e.target.id==='wqConvCorpo'){var el=e.target;W.prenderFim=el.scrollHeight-el.scrollTop-el.clientHeight<60;}},true);
  async function maisAntigas(){
    var c=W.conv;if(!c||!c.todas.length)return;
    var r=await window._sb.rpc('whatsapp_conversa',{p_conversa:W.aberta,p_antes:c.todas[0].enviada_em,p_limite:80});
    if(r.error){toast('Não foi possível trazer as mensagens antigas: '+erroTxt(r.error),'error');return;}
    var novas=(r.data&&r.data.mensagens)||[];var el=$('wqConvCorpo'),alt=el.scrollHeight;W.prenderFim=false;
    c.todas=novas.concat(c.todas);c.temMais=novas.length>=80;desenharConversa();el.scrollTop=el.scrollHeight-alt;
  }
  function fecharConversa(){W.aberta=null;$('wqConversa').classList.remove('aberto');$('wqConversa').setAttribute('aria-hidden','true');
    document.querySelectorAll('[data-wq-abrir].sel').forEach(function(x){x.classList.remove('sel');});pararAudio();}
  function desenharConversa(){
    var c=W.conv.conversa||{},ms=W.conv.todas||[],n=numeroDe(c.numero_id)||{};
    var et=(W.dados&&W.dados.etapas)||[];
    var nome=nomeConv(c);
    var cpN=window.sagaIconeCopiar?window.sagaIconeCopiar(nome,'Nome'):'';
    var fichaHtml=c.pessoa_id?'<a class="lnk" href="'+FICHA+'?pessoa_id='+encodeURIComponent(c.pessoa_id)+'">Abrir a ficha ↗</a>':'';
    var org=pode('organizar');
    $('wqConvCab').innerHTML=
      '<div class="wq-cc-topo"><div><h2>'+esc(nome)+cpN+(c.pessoa_codigo?' <span class="wq-cod">'+esc(c.pessoa_codigo)+'</span>':'')+'</h2>'+
      '<div class="wq-sub">'+esc(tel(c.wa_id))+(c.nome_perfil&&c.nome_perfil!==nome?' · no WhatsApp: '+esc(c.nome_perfil):'')+' · número de '+esc(n.nome||c.numero_nome||'')+'</div></div>'+
      '<button class="ico" type="button" data-wq-fechar aria-label="Fechar a conversa" title="Fechar (Esc)">✕</button></div>'+
      '<div class="wq-cc-acoes">'+fichaHtml+
        (org?(c.pessoa_id?'<button class="btn" type="button" data-wq-ligar>Trocar a ficha</button>':'<button class="btn" type="button" data-wq-ligar>Ligar a uma ficha</button><button class="btn" type="button" data-wq-cadastrar>Cadastrar cliente</button>'):'')+
        '<div class="wq-resp"><button class="btn" type="button" data-wq-responder aria-haspopup="menu" aria-expanded="false">Responder ▾</button><div class="wq-menu" id="wqMenuResp" role="menu" hidden>'+
          (n.perfil_chrome?'<button type="button" role="menuitem" data-wq-resp="perfil"><b>Pelo número de '+esc(n.nome||'')+'</b><small>Copia o telefone do cliente. Abra o perfil do Chrome «'+esc(n.perfil_chrome)+'» (WhatsApp Web desse número) e cole na busca.</small></button>':
            '<button type="button" role="menuitem" data-wq-resp="perfil"><b>Pelo número de '+esc(n.nome||'')+'</b><small>Falta cadastrar o perfil do Chrome deste número em "Números e chaves". Por enquanto, copia o telefone.</small></button>')+
          '<button type="button" role="menuitem" data-wq-resp="meu"><b>Pelo meu WhatsApp</b><small>Abre a conversa no WhatsApp Web deste navegador: o cliente vê o SEU número, não o da colaboradora.</small></button>'+
          '<div class="wq-menu-nota">Responder pelo próprio SAGA (API oficial) fica para a próxima etapa.</div></div></div>'+
      '</div>'+
      '<div class="wq-cc-etapa"><label for="wqConvEtapa">Etapa</label>'+(org?'<select id="wqConvEtapa">'+et.map(function(e){return '<option value="'+esc(e.id)+'"'+(e.id===c.etapa_id?' selected':'')+'>'+esc(e.nome)+'</option>';}).join('')+'</select>':
        '<span class="wq-etq" style="--etq:'+corOk(c.etapa_cor)+'">'+esc((et.find(function(e){return e.id===c.etapa_id;})||{}).nome||'—')+'</span>')+
      (c.esperando_desde?'<span class="wq-esp-cab wq-'+nivel(desde(c.esperando_desde))+'">esperando resposta há '+esc(dur(desde(c.esperando_desde)))+'</span>':'')+
      (c.respostas?'<span class="wq-sub">média desta conversa: '+esc(dur(c.resposta_seg_soma/c.respostas))+'</span>':'')+'</div>'+
      (((W.dados&&W.dados.etiquetas)||[]).length?'<div class="wq-cc-etq"><span class="wq-rot">Etiquetas</span>'+(org?((W.dados.etiquetas||[]).map(function(e){var on=(c.etiquetas||[]).indexOf(e.id)>=0;
        return '<button type="button" class="wq-etq tag pill'+(on?' active':'')+'" style="--etq:'+corOk(e.cor)+'" aria-pressed="'+on+'" data-wq-etqtog="'+esc(e.id)+'">'+esc(e.nome)+'</button>';}).join(''))
        :(htmlEtiquetas(c.etiquetas)||'<span class="wq-sub">nenhuma</span>'))+'</div>':'');
    var porId={};ms.forEach(function(m){porId[m.meta_msg_id]=m;});
    var h=(W.conv.temMais?'<div class="wq-mais"><button class="btn" type="button" data-wq-antigas>Mostrar mensagens mais antigas</button></div>':'');
    var dia='';
    ms.forEach(function(m){
      var d=diaTxt(m.enviada_em);if(d!==dia){dia=d;h+='<div class="wq-dia">'+esc(d)+'</div>';}
      if(m.tipo==='reaction'){h+='<div class="wq-reacao '+(m.direcao==='saida'?'eq':'cli')+'">'+(m.direcao==='saida'?'Equipe reagiu ':'Cliente reagiu ')+esc(m.texto||'')+(m.responde_a&&porId[m.responde_a]?' a “'+esc(String(porId[m.responde_a].texto||'').slice(0,60))+'”':'')+' · '+esc(hora(m.enviada_em))+'</div>';return;}
      var cit=m.responde_a&&porId[m.responde_a]?'<div class="wq-cit">'+esc(String(porId[m.responde_a].texto||resumoTipo(porId[m.responde_a])).slice(0,140))+'</div>':'';
      var selos=(m.origem==='historico'?'<span class="wq-selo">histórico</span>':'')+(m.apagada_em?'<span class="wq-selo vm">apagada no WhatsApp</span>':'')+(m.editada_em?'<span class="wq-selo">editada</span>':'');
      var rodape=(m.direcao==='saida'?(m.origem==='celular'?'pelo celular/Web · ':(m.origem==='api'?'pelo SAGA · ':'')):'')+esc(hora(m.enviada_em))+
        (m.resposta_seg!=null?' · respondeu em '+esc(dur(m.resposta_seg)):'')+(m.status==='read'?' · lida':'');
      h+='<div class="wq-b '+(m.direcao==='saida'?'eq':'cli')+'">'+cit+htmlMidia(m)+(m.texto?'<div class="wq-txt">'+esc(m.texto)+'</div>':'')+(selos?'<div>'+selos+'</div>':'')+'<small>'+rodape+'</small></div>';
    });
    if(!ms.length)h+='<div class="wq-vazio pequeno">Nenhuma mensagem guardada ainda.</div>';
    $('wqConvCorpo').innerHTML=h;
    $('wqConvRod').innerHTML='Só leitura. A resposta continua pelo celular ou pelo WhatsApp Web de '+esc(n.nome||'quem cuida deste número')+'.'+
      ((W.conv.etapas||[]).length?' Última mudança de etapa: '+esc((W.conv.etapas[0].para||'')+' por '+(W.conv.etapas[0].por||W.conv.etapas[0].robo||'?')+' em '+hora(W.conv.etapas[0].em))+'.':'');
    carregarMidias();
  }
  function resumoTipo(m){return {image:'Foto',audio:'Áudio',video:'Vídeo',document:'Documento',sticker:'Figurinha',location:'Localização',contacts:'Contato'}[m.tipo]||'Mensagem';}
  function htmlMidia(m){
    var md=m.midia;if(!md&&['image','audio','video','document','sticker'].indexOf(m.tipo)<0)return '';
    md=md||{};
    var rot=resumoTipo(m)+(md.nome?' · '+md.nome:'');
    if(md.erro)return '<div class="wq-midia am">'+esc(rot)+': não foi baixado ('+esc(md.erro)+'). Veja no celular.</div>';
    if(!md.caminho)return '<div class="wq-midia cinza">'+esc(rot)+': baixando da Meta…</div>';
    if(m.tipo==='image'||m.tipo==='sticker')return '<div class="wq-midia"><img alt="'+esc(rot)+'" data-wq-img="'+esc(md.caminho)+'"></div>';
    if(m.tipo==='audio')return '<div class="wq-midia"><button class="btn" type="button" data-wq-ouvir="'+esc(md.caminho)+'">▶ Ouvir o áudio</button></div>';
    return '<div class="wq-midia"><button class="btn" type="button" data-wq-arquivo="'+esc(md.caminho)+'">Abrir '+esc(rot)+'</button></div>';
  }
  var _assinadas={};
  async function urlAssinada(caminho){
    var g=_assinadas[caminho];if(g&&g.ate>Date.now())return g.url;
    var r=await window._sb.storage.from('whatsapp-midias').createSignedUrl(caminho,600);
    if(r.error||!r.data)throw new Error(erroTxt(r.error||'sem endereço'));
    _assinadas[caminho]={url:r.data.signedUrl,ate:Date.now()+540000};return r.data.signedUrl;
  }
  function carregarMidias(){
    document.querySelectorAll('#wqConvCorpo img[data-wq-img]').forEach(function(img){
      img.addEventListener('load',function(){var el=$('wqConvCorpo');if(W.prenderFim)el.scrollTop=el.scrollHeight;},{once:true});
      urlAssinada(img.getAttribute('data-wq-img')).then(function(u){img.src=window.sagaUrlSegura?window.sagaUrlSegura(u):u;})
        .catch(function(e){img.replaceWith(Object.assign(document.createElement('div'),{className:'wq-midia am',textContent:'Foto: não abriu ('+e.message+')'}));});
    });
  }
  var _audio=null,_audioBtn=null;
  function pararAudio(){if(_audio){_audio.pause();_audio=null;}if(_audioBtn){_audioBtn.textContent='▶ Ouvir o áudio';_audioBtn=null;}}
  async function ouvir(btn){
    if(_audioBtn===btn){pararAudio();return;}pararAudio();
    try{var u=await urlAssinada(btn.getAttribute('data-wq-ouvir'));_audio=new Audio(u);_audioBtn=btn;btn.textContent='■ Parar';
      _audio.onended=pararAudio;_audio.onerror=function(){pararAudio();toast('Este navegador não conseguiu tocar o áudio. Use "Abrir" no celular.','error');};await _audio.play();}
    catch(e){pararAudio();toast('Não foi possível tocar o áudio: '+e.message,'error');}
  }

  // ---------- organizar ----------
  async function mudarEtapa(conv,etapa,origemEl){
    var c=(W.dados.conversas||[]).find(function(x){return x.id===conv;});
    var antes=c?{id:c.etapa_id,nome:c.etapa_nome,cor:c.etapa_cor}:null;
    var e=(W.dados.etapas||[]).find(function(x){return x.id===etapa;});
    if(c&&e){c.etapa_id=e.id;c.etapa_nome=e.nome;c.etapa_cor=e.cor;desenhar();}
    var r=await window._sb.rpc('whatsapp_conversa_etapa',{p_conversa:conv,p_etapa:etapa});
    if(r.error){if(c&&antes){c.etapa_id=antes.id;c.etapa_nome=antes.nome;c.etapa_cor=antes.cor;desenhar();}
      toast('Não foi possível mudar a etapa: '+erroTxt(r.error),'error');return false;}
    toast('Etapa: '+(e?e.nome:'mudada')+'.','success');carregar(true);return true;
  }
  async function trocarEtiqueta(btn){
    var c=W.conv&&W.conv.conversa;if(!c)return;
    var id=btn.getAttribute('data-wq-etqtog'),atual=(c.etiquetas||[]).slice(),i=atual.indexOf(id);
    if(i>=0)atual.splice(i,1);else atual.push(id);
    btn.classList.toggle('active',i<0);btn.setAttribute('aria-pressed',String(i<0));
    var r=await window._sb.rpc('whatsapp_conversa_etiquetas',{p_conversa:c.id,p_ids:atual});
    if(r.error){btn.classList.toggle('active',i>=0);btn.setAttribute('aria-pressed',String(i>=0));toast('Não foi possível mudar a etiqueta: '+erroTxt(r.error),'error');return;}
    c.etiquetas=atual;var lc=(W.dados.conversas||[]).find(function(x){return x.id===c.id;});if(lc)lc.etiquetas=atual;
    carregar(true);
  }
  async function ligarFicha(){
    var c=W.conv&&W.conv.conversa;if(!c)return;
    abrirJanela('Ligar a conversa a uma ficha','<p class="wq-sub">Procure pelo nome, CPF, código VMM ou telefone. A ficha escolhida passa a aparecer nesta conversa.</p>'+
      '<input class="ent" id="wqFichaBusca" type="search" autocomplete="off" placeholder="Nome, CPF, código ou telefone" value="'+esc(c.nome_agenda||c.nome_perfil||'')+'"><div id="wqFichaRes" class="wq-fres"></div>',
      [['Cancelar','fechar'],(c.pessoa_id?['Desligar da ficha','desligar']:null)].filter(Boolean),async function(acao){
        if(acao==='desligar'){var r=await window._sb.rpc('whatsapp_conversa_ficha',{p_conversa:c.id,p_pessoa:null,p_como:'manual'});
          if(r.error){return 'Não foi possível desligar: '+erroTxt(r.error);}toast('Conversa desligada da ficha.','success');carregarConversa(c.id);carregar(true);}
      });
    var t=null,b=$('wqFichaBusca');
    async function buscar(){var v=b.value.trim();var res=$('wqFichaRes');if(v.length<3){res.innerHTML='<div class="wq-sub">Escreva pelo menos 3 letras ou números.</div>';return;}
      res.innerHTML='<div class="wq-sub">Procurando…</div>';
      var r=await window._sb.rpc('busca_global',{p_termo:v});
      if(r.error){res.innerHTML='<div class="erro-caixa">Erro na busca: '+esc(erroTxt(r.error))+'</div>';return;}
      var ps=(r.data&&r.data.pessoas)||[];
      res.innerHTML=ps.length?ps.slice(0,12).map(function(p){return '<button type="button" class="wq-fitem" data-wq-escolher="'+esc(p.id)+'"><b>'+esc(p.nome_completo||'(sem nome)')+'</b> <span class="wq-cod">'+esc(p.codigo||'')+'</span></button>';}).join(''):'<div class="wq-sub">Nenhuma ficha achada. Use "Cadastrar cliente".</div>';
    }
    b.addEventListener('input',function(){clearTimeout(t);t=setTimeout(buscar,300);});buscar();
    $('wqFichaRes').addEventListener('click',async function(e){var x=e.target.closest('[data-wq-escolher]');if(!x)return;
      var r=await window._sb.rpc('whatsapp_conversa_ficha',{p_conversa:c.id,p_pessoa:x.getAttribute('data-wq-escolher'),p_como:'manual'});
      if(r.error){toast('Não foi possível ligar à ficha: '+erroTxt(r.error),'error');return;}
      fecharJanela();toast('Conversa ligada à ficha.','success');carregarConversa(c.id);carregar(true);});
  }
  async function cadastrar(){
    var c=W.conv&&W.conv.conversa;if(!c)return;
    var nome=(c.nome_agenda||c.nome_perfil||'').trim();
    if(!window.SagaFichas){toast('O módulo de fichas não carregou. Atualize a tela.','error');return;}
    var dec=await window.SagaFichas.decidir(window._sb,{nome:nome,cpf:'',usar:'Usar esta ficha'});
    if(!dec||dec.acao==='cancelar')return;
    if(dec.acao==='usar'&&dec.pessoa){var r=await window._sb.rpc('whatsapp_conversa_ficha',{p_conversa:c.id,p_pessoa:dec.pessoa.id,p_como:'manual'});
      if(r.error){toast('Não foi possível ligar à ficha: '+erroTxt(r.error),'error');return;}toast('Conversa ligada à ficha já existente.','success');carregarConversa(c.id);carregar(true);return;}
    // ficha nova: o cadastro é o "Novo" da Captação (com a conferência de ficha repetida); depois, ligar aqui
    if(/^lid:/.test(c.wa_id)){toast('O WhatsApp ainda não mostrou o telefone deste contato: procure pelo nome no WhatsApp Web.','warning');return;}
    if(window.sagaCopiar)window.sagaCopiar(tel(c.wa_id),'Telefone');
    window.open('lista_processos_padrao_metalico.html?fase=captacao&novo=1','_blank','noopener');
    abrirJanela('Cadastrar cliente','<p>Abri o <b>Novo</b> da Captação numa aba nova. O telefone <b>'+esc(tel(c.wa_id))+'</b> já está copiado: cole no cadastro.</p><p class="wq-sub">Depois de salvar a ficha, volte aqui e clique em <b>Ligar a uma ficha</b>.</p>',[['Entendi','fechar']]);
  }
  function responder(qual){
    var c=W.conv&&W.conv.conversa;if(!c)return;fecharMenu();
    var n=numeroDe(c.numero_id)||{};
    if(qual==='meu'){var u=window.sagaUrlSegura?window.sagaUrlSegura('https://wa.me/'+String(c.wa_id).replace(/\D/g,'')):'';if(u)window.open(u,'_blank','noopener');return;}
    if(/^lid:/.test(c.wa_id)){toast('O WhatsApp ainda não mostrou o telefone deste contato.','warning');return;}
    if(window.sagaCopiar)window.sagaCopiar(String(c.wa_id).replace(/\D/g,''),'Telefone');
    toast(n.perfil_chrome?'Telefone copiado. Abra o perfil do Chrome «'+n.perfil_chrome+'» e cole na busca do WhatsApp Web.':'Telefone copiado. Cadastre o perfil do Chrome deste número em "Números e chaves".','success');
  }
  function fecharMenu(){var m=$('wqMenuResp');if(m&&!m.hidden){m.hidden=true;var b=document.querySelector('[data-wq-responder]');if(b)b.setAttribute('aria-expanded','false');}}

  // ---------- janela genérica (formulário no meio da tela) ----------
  var _jCb=null;
  function abrirJanela(titulo,corpo,botoes,cb){
    _jCb=cb||null;$('wqJTitulo').textContent=titulo;$('wqJCorpo').innerHTML=corpo;$('wqJErro').textContent='';
    $('wqJRod').innerHTML=(botoes||[]).map(function(b){return '<button class="btn'+(b[1]==='ok'?' btn-ouro':'')+(b[1]==='desligar'?' perigo':'')+'" type="button" data-wq-j="'+esc(b[1])+'">'+esc(b[0])+'</button>';}).join('');
    $('wqJanela').classList.add('aberto');setTimeout(function(){var f=$('wqJCorpo').querySelector('input,select,textarea,button');if(f)f.focus();},60);
  }
  function fecharJanela(){$('wqJanela').classList.remove('aberto');_jCb=null;if(typeof pararQr==='function')pararQr();}

  // ---------- gerenciar: números, chaves, etapas, situação ----------
  var G={aba:'numeros'};
  async function abrirGerenciar(aba){
    G.aba=aba||G.aba;
    abrirJanela('Números e chaves','<div class="pills" role="tablist">'+[['numeros','Números'],['ponte','Computador do escritório'],['acessos','Quem vê'],['etapas','Etapas do funil'],['etiquetas','Etiquetas'],['chaves','Chaves da Meta'],['situacao','Situação']].map(function(x){return '<button class="pill'+(G.aba===x[0]?' active':'')+'" type="button" data-wq-gaba="'+x[0]+'">'+x[1]+'</button>';}).join('')+'</div><div id="wqG" class="wq-g">Carregando…</div>',[['Fechar','fechar']]);
    $('wqJanela').querySelector('.md').classList.add('larga');
    await desenharGerenciar();
  }
  async function desenharGerenciar(){
    var g=$('wqG');if(!g)return;
    if(G.aba==='numeros'){
      var eq=window.sagaEquipe?await window.sagaEquipe():[];
      var ns=(W.dados&&W.dados.numeros)||[];
      g.innerHTML='<p class="wq-sub">Dois jeitos de ligar um número de trabalho: pelo <b>computador do escritório</b> (QR Code, como um WhatsApp Web; não precisa de CNPJ) ou pela <b>porta oficial da Meta</b> (precisa do CNPJ verificado). Só números de TRABALHO, nunca o pessoal.</p>'+
        (ns.length?'<table class="wq-gt"><thead><tr><th>Número</th><th>Colaboradora</th><th>Como liga</th><th>Situação</th><th>Perfil do Chrome</th><th></th></tr></thead><tbody>'+ns.map(function(n){var pc=n.porta==='nao_oficial';
          return '<tr><td><b>'+esc(n.nome)+'</b><div class="wq-tel">'+esc(tel(n.telefone))+'</div></td><td>'+esc(window.sagaNomePessoa&&n.colaborador_id?(window.sagaNomePessoa(n.colaborador_id)||''):'')+'</td><td>'+(pc?'Computador do escritório':'Meta (oficial)')+'</td><td><span class="wq-dot '+esc(n.situacao)+'"></span>'+esc(situacaoTxt(n.situacao))+'</td><td>'+esc(n.perfil_chrome||'—')+'</td><td class="wq-gt-bt"><button class="btn" type="button" data-wq-nedit="'+esc(n.id)+'">Editar</button>'+
            (pc?'<button class="btn" type="button" data-wq-qr="'+esc(n.id)+'">'+(n.situacao==='conectado'?'Ver ligação':'Conectar (QR Code)')+'</button>'+(n.situacao==='conectado'?'<button class="btn perigo" type="button" data-wq-desconectar="'+esc(n.id)+'">Desconectar</button>':''):'')+'</td></tr>';}).join('')+'</tbody></table>':'<div class="wq-vazio pequeno">Nenhum número cadastrado.</div>')+
        '<h4 id="wqNTit">Cadastrar número</h4><div class="wq-form" id="wqNForm" data-id="">'+
        campo('wqNTel','Telefone (com DDI e DDD)','55 82 99999-0001')+campo('wqNNome','Nome no painel','Ana · Captação')+
        '<label>Colaboradora<select id="wqNColab"><option value="">(ninguém)</option>'+eq.filter(function(u){return u.ativo!==false||ns.some(function(n){return n.colaborador_id===u.id;});}).map(function(u){return '<option value="'+esc(u.id)+'">'+esc(u.nome_completo)+'</option>';}).join('')+'</select></label>'+
        '<label>Como liga<select id="wqNPorta"><option value="nao_oficial">Computador do escritório (QR Code)</option><option value="oficial">Porta oficial da Meta (com CNPJ)</option></select></label>'+
        '<div class="wq-form-meta" id="wqNMeta" hidden>'+campo('wqNPid','Phone number ID (da Meta)','só números')+campo('wqNWaba','ID da conta WhatsApp (WABA)','só números')+'</div>'+campo('wqNPerfil','Perfil do Chrome deste número','ex.: WhatsApp Ana')+
        '<div class="wq-form-rod"><button class="btn btn-ouro" type="button" data-wq-nsalvar>Salvar número</button><button class="btn" type="button" data-wq-nlimpar>Novo</button></div></div>';
      var pS=$('wqNPorta');if(pS)pS.addEventListener('change',function(){$('wqNMeta').hidden=pS.value!=='oficial';});
      var t=$('wqNTel');if(t)t.addEventListener('input',function(){var d=t.value.replace(/\D/g,'').slice(0,13);t.value=d.replace(/^(\d{2})(\d{2})(\d{4,5})(\d{4})$/,'$1 $2 $3-$4')||d;});
    } else if(G.aba==='ponte'){
      var rp=await window._sb.rpc('whatsapp_ponte_situacao');
      if(rp.error){g.innerHTML='<div class="erro-caixa">Não foi possível ler a situação do computador do escritório: '+esc(erroTxt(rp.error))+'</div>';return;}
      var sp=rp.data||{},vistoSeg=sp.visto_em?(new Date(sp.agora).getTime()-new Date(sp.visto_em).getTime())/1000:null;
      var cls=vistoSeg==null?'cinza':(vistoSeg<120?'vd':(vistoSeg<3600?'am':'vm'));
      g.innerHTML='<p class="wq-sub">O programa "Ponte do WhatsApp do SAGA" roda num computador do escritório, liga os números pelo QR Code e só MANDA as conversas ao SAGA. Nada fica guardado nele além da sessão de cada número. Ele se identifica com uma CHAVE gerada aqui.</p>'+
        '<div class="wq-aviso '+cls+'"><b>'+(vistoSeg==null?'O computador ainda não falou com o SAGA.':(vistoSeg<120?'Computador ligado':'Sem notícia do computador há '+dur(vistoSeg)))+'</b>'+
        (sp.visto_em?' · último contato '+esc(hora(sp.visto_em))+(sp.maquina?' · '+esc(sp.maquina):'')+(sp.versao?' · '+esc(sp.versao):''):'')+
        (sp.erro?'<div>Último erro ('+esc(hora(sp.erro_em))+'): '+esc(sp.erro)+'</div>':'')+
        (vistoSeg!=null&&vistoSeg>=120?'<div>Fim de semana desligado é normal. Em dia de semana: confira se o computador está ligado e com internet. As mensagens que chegarem enquanto ele estiver desligado aparecem quando ele voltar.</div>':'')+'</div>'+
        '<div class="wq-chave"><div><b>Chave do computador</b><div class="wq-sub">'+(sp.tem_chave?'Atual termina em '+esc(sp.chave_fim4)+' (gerada '+esc(hora(sp.chave_em))+'). Gerar outra faz a atual parar de valer.':'Ainda não gerada.')+'</div></div>'+
        '<button class="btn'+(sp.tem_chave?'':' btn-ouro')+'" type="button" data-wq-pchave>'+(sp.tem_chave?'Gerar chave nova':'Gerar a chave')+'</button></div><div id="wqPChave"></div>'+
        '<h4>Como instalar (uma vez)</h4><ol class="wq-passos"><li>No computador do escritório: instalar o Node.js (versão LTS) do site oficial nodejs.org.</li>'+
        '<li>Copiar a pasta <code>ponte-whatsapp</code> do SAGA para <code>C:\\SAGA\\ponte-whatsapp</code>, abrir o PowerShell nessa pasta e rodar <code>npm ci</code>.</li>'+
        '<li>Copiar <code>config.exemplo.json</code> para <code>config.json</code> e colar nele a chave gerada aqui (no próprio computador; nunca por mensagem).</li>'+
        '<li>No PowerShell como administrador: <code>powershell -ExecutionPolicy Bypass -File .\\instalar_tarefa.ps1</code> (liga a ponte sozinha quando o computador ligar).</li>'+
        '<li>Aqui em "Números": cadastrar o número com "Computador do escritório" e clicar em "Conectar (QR Code)". A colaboradora lê o QR com o WhatsApp Business do número dela (Aparelhos conectados &gt; Conectar aparelho).</li></ol>';
    } else if(G.aba==='acessos'){
      var eq2=window.sagaEquipe?await window.sagaEquipe():[];
      var ra=await window._sb.rpc('whatsapp_acessos');
      if(ra.error){g.innerHTML='<div class="erro-caixa">Não foi possível ler quem vê cada número: '+esc(erroTxt(ra.error))+'</div>';return;}
      var ac=ra.data||[],ns2=(W.dados&&W.dados.numeros)||[];
      g.innerHTML='<p class="wq-sub">O senhor e quem tem a permissão "WhatsApp da equipe" (Painel de permissões) veem todos os números. Aqui o senhor libera UM número para uma pessoa, por exemplo, para cobrir uma colega que faltou. Com data, o acesso acaba sozinho no fim do dia.</p>'+
        (ns2.length?ns2.map(function(n){var da=ac.filter(function(a){return a.numero_id===n.id;});
          return '<div class="wq-ac"><b>'+esc(n.nome)+'</b> <span class="wq-tel">'+esc(tel(n.telefone))+'</span><div>'+(da.length?da.map(function(a){return '<span class="wq-etq'+(a.vencido?'':' tag')+'" style="--etq:#4b8af5">'+esc(a.nome)+(a.ate?' · até '+esc(new Date(a.ate+'T12:00:00').toLocaleDateString('pt-BR')):'')+(a.vencido?' (venceu)':'')+'</span><button class="ico" type="button" title="Tirar o acesso" aria-label="Tirar o acesso de '+esc(a.nome)+'" data-wq-actirar="'+esc(n.id)+'|'+esc(a.usuario_id)+'">✕</button>';}).join(''):'<span class="wq-sub">Só quem tem a permissão geral.</span>')+'</div>'+
            '<div class="wq-ac-novo"><select data-wq-acpessoa="'+esc(n.id)+'" aria-label="Pessoa"><option value="">Liberar para…</option>'+eq2.filter(function(u){return u.ativo!==false;}).map(function(u){return '<option value="'+esc(u.id)+'">'+esc(u.nome_completo)+'</option>';}).join('')+'</select>'+
            '<input type="date" data-wq-acate="'+esc(n.id)+'" aria-label="Até quando (opcional)"><button class="btn" type="button" data-wq-acsalvar="'+esc(n.id)+'">Liberar</button></div></div>';}).join(''):'<div class="wq-vazio pequeno">Cadastre um número primeiro.</div>');
    } else if(G.aba==='etapas'||G.aba==='etiquetas'){
      var ehEtq=G.aba==='etiquetas';
      var et=(W.dados&&(ehEtq?W.dados.etiquetas:W.dados.etapas))||[];
      g.innerHTML='<p class="wq-sub">'+(ehEtq?'Etiquetas das conversas: cada conversa pode ter várias. Renomear e mudar a cor vale na hora; tirar da lista guarda o histórico.':'As colunas do Funil (no estilo da Captação). Renomear e mudar a cor vale na hora; tirar da lista guarda o histórico (as conversas dessa etapa aparecem em "Todas as etapas").')+'</p>'+
        et.map(function(e,i){return '<div class="wq-et" data-id="'+esc(e.id)+'"><input type="color" value="'+corOk(e.cor)+'" aria-label="Cor de '+esc(e.nome)+'" data-wq-ecor><input class="ent" value="'+esc(e.nome)+'" maxlength="40" aria-label="Nome da etapa" data-wq-enome>'+
          '<button class="ico" type="button" data-wq-esobe="'+i+'" aria-label="Subir"'+(i?'':' disabled')+'>▲</button><button class="ico" type="button" data-wq-edesce="'+i+'" aria-label="Descer"'+(i<et.length-1?'':' disabled')+'>▼</button>'+
          '<button class="btn" type="button" data-wq-esalvar>Salvar</button><button class="ico" type="button" data-wq-etirar title="Tirar da lista" aria-label="Tirar da lista">✕</button></div>';}).join('')+
        '<div class="wq-et"><input class="ent" id="wqENova" maxlength="40" placeholder="'+(ehEtq?'Nome da etiqueta nova':'Nome da etapa nova')+'"><button class="btn btn-ouro" type="button" data-wq-enova>'+(ehEtq?'+ Etiqueta':'+ Etapa')+'</button></div>';
    } else if(G.aba==='chaves'){
      var r=await window._sb.rpc('whatsapp_chaves_situacao');
      if(r.error){g.innerHTML='<div class="erro-caixa">Não foi possível ler a situação das chaves: '+esc(erroTxt(r.error))+'</div>';return;}
      var s=r.data||{};
      g.innerHTML='<p class="wq-sub">As chaves ficam no cofre do banco. Aqui aparecem só os 4 últimos caracteres. Cole a chave nova e clique em Salvar: ela nunca aparece de novo, nem no registro.</p>'+
        [['app_secret','Segredo do app (App Secret)','Confere que o aviso veio mesmo da Meta.'],['verify_token','Token de verificação do webhook','Você inventa (16+ letras e números) e cola o mesmo no painel da Meta.'],['token','Chave de acesso (token do usuário do sistema)','Para baixar fotos, áudios e documentos. Permissões: whatsapp_business_messaging e whatsapp_business_management.']].map(function(k){
          return '<div class="wq-chave"><div><b>'+esc(k[1])+'</b><div class="wq-sub">'+esc(k[2])+'</div><div class="wq-sub">Atual: '+(s[k[0]]?esc(s[k[0]]):'<span class="wq-vm">não cadastrada</span>')+'</div></div>'+
            '<input class="ent" type="password" autocomplete="off" data-wq-chave="'+k[0]+'" placeholder="Cole a chave nova"><button class="btn" type="button" data-wq-csalvar="'+k[0]+'">Salvar</button></div>';}).join('')+
        '<p class="wq-sub">Endereço do webhook para colar na Meta: <code>https://fmoskdxgjulagedzjxxk.supabase.co/functions/v1/whatsapp-receber</code> (campos: messages, smb_message_echoes, history, smb_app_state_sync, account_update).</p>';
    } else {
      var q=await window._sb.rpc('whatsapp_saude');
      if(q.error){g.innerHTML='<div class="erro-caixa">Não foi possível ler a situação da porta: '+esc(erroTxt(q.error))+'</div>';return;}
      var d=q.data||{},cf=d.config||{};
      g.innerHTML='<p>Último aviso da Meta: <b>'+(cf.ultimo_recebimento_em?esc(hora(cf.ultimo_recebimento_em)):'nenhum ainda')+'</b> · erros nas últimas 24 h: <b class="'+(+d.erros_24h?'wq-vm':'')+'">'+num(d.erros_24h)+'</b></p>'+
        '<table class="wq-gt"><thead><tr><th>Quando</th><th>O quê</th><th>Detalhe</th></tr></thead><tbody>'+(d.eventos||[]).map(function(e){
          return '<tr class="'+(e.ok?'':'wq-erro-l')+'"><td>'+esc(hora(e.em))+'</td><td>'+esc(e.tipo)+'</td><td>'+esc(e.detalhe||'')+'</td></tr>';}).join('')+'</tbody></table>';
    }
    function campo(id,rot,ph){return '<label>'+esc(rot)+'<input class="ent" id="'+id+'" autocomplete="off" placeholder="'+esc(ph)+'"></label>';}
  }
  async function salvarNumero(){
    var f=$('wqNForm'),id=f.getAttribute('data-id')||null;
    var porta=$('wqNPorta').value==='oficial'?'oficial':'nao_oficial';
    var dados={telefone:$('wqNTel').value,nome:$('wqNNome').value,colaborador_id:$('wqNColab').value,porta:porta,perfil_chrome:$('wqNPerfil').value};
    if(porta==='oficial'){dados.meta_phone_number_id=$('wqNPid').value.replace(/\D/g,'');dados.meta_waba_id=$('wqNWaba').value.replace(/\D/g,'');}
    var r=await window._sb.rpc('whatsapp_numero_salvar',{p_id:id,p_dados:dados});
    if(r.error){$('wqJErro').textContent='Não foi possível salvar o número: '+erroTxt(r.error);return;}
    toast('Número salvo.','success');await carregar(true);desenharGerenciar();
  }
  function editarNumero(id){
    var n=numeroDe(id);if(!n)return;
    $('wqNTit').textContent='Editar '+n.nome;$('wqNForm').setAttribute('data-id',id);
    $('wqNTel').value=n.telefone;$('wqNTel').disabled=true;$('wqNNome').value=n.nome||'';$('wqNColab').value=n.colaborador_id||'';
    $('wqNPorta').value=n.porta==='oficial'?'oficial':'nao_oficial';$('wqNMeta').hidden=n.porta!=='oficial';
    $('wqNPid').value=n.porta==='oficial'?(n.meta_phone_number_id||''):'';$('wqNWaba').value=n.meta_waba_id||'';$('wqNPerfil').value=n.perfil_chrome||'';
  }
  // ---------- computador do escritório: chave e QR Code ----------
  function pedirChavePonte(){
    $('wqPChave').innerHTML='<div class="wq-aviso am"><b>Gerar uma chave nova?</b> A chave atual (se houver) para de valer na hora: a ponte só volta a funcionar com a nova colada no config.json do computador. '+
      '<div class="wq-form-rod"><button class="btn btn-ouro" type="button" data-wq-pchavesim>Sim, gerar</button><button class="btn" type="button" data-wq-pchavenao>Cancelar</button></div></div>';
  }
  async function gerarChavePonte(){
    var sp=$('wqPChave');
    var r=await window._sb.rpc('whatsapp_ponte_chave_gerar');
    if(r.error){$('wqJErro').textContent='Não foi possível gerar a chave: '+erroTxt(r.error);return;}
    var ch=String(r.data||'');
    sp.innerHTML='<div class="wq-aviso am"><b>Copie agora: esta chave não aparece de novo.</b> Cole no config.json do computador do escritório (campo "chave"). Não mande por WhatsApp, e-mail nem chat.'+
      '<div class="wq-chave-nova"><input class="ent" readonly id="wqPChaveTxt" value="'+esc(ch)+'" aria-label="Chave nova"><button class="btn" type="button" data-wq-pcopiar>Copiar</button></div></div>';
    $('wqPChaveTxt').select();
  }
  var QR={id:null,timer:null};
  function pararQr(){if(QR.timer)clearTimeout(QR.timer);QR.timer=null;QR.id=null;}
  async function abrirQr(id,pedir){
    var n=numeroDe(id);if(!n)return;
    pararQr();QR.id=id;
    abrirJanela('Conectar '+n.nome,'<div class="wq-qr"><div class="wq-qr-img" id="wqQrImg"><span class="wq-sub">Pedindo o QR Code ao computador do escritório…</span></div>'+
      '<div class="wq-qr-txt"><p><b>No celular do número '+esc(tel(n.telefone))+':</b></p><ol class="wq-passos"><li>Abrir o WhatsApp Business.</li><li>Menu (⋮) ou Configurações &gt; <b>Aparelhos conectados</b> &gt; <b>Conectar aparelho</b>.</li><li>Apontar a câmera para o QR Code ao lado.</li></ol>'+
      '<div id="wqQrSit" class="wq-sub" aria-live="polite"></div><p class="wq-sub">O QR muda sozinho a cada ~20 s. Só o celular deste número pode ler: outro celular é desconectado na hora.</p></div></div>',[['Voltar aos números','voltar'],['Fechar','fechar']],function(a){if(a==='voltar'){pararQr();setTimeout(function(){abrirGerenciar('numeros');},0);}return null;});
    if(pedir){var r=await window._sb.rpc('whatsapp_ponte_pedir',{p_numero:id,p_pedido:'conectar'});
      if(r.error){$('wqQrSit').innerHTML='<span class="wq-vm">Não foi possível pedir a ligação: '+esc(erroTxt(r.error))+'</span>';return;}}
    lerQr();
  }
  async function lerQr(){
    var id=QR.id;if(!id||!$('wqJanela').classList.contains('aberto')){pararQr();return;}
    var r=await window._sb.rpc('whatsapp_ponte_qr',{p_numero:id});
    if(QR.id!==id)return;
    var img=$('wqQrImg'),sit=$('wqQrSit');if(!img||!sit){pararQr();return;}
    if(r.error){sit.innerHTML='<span class="wq-vm">Erro ao ler o QR Code: '+esc(erroTxt(r.error))+'</span>';}
    else{var d=r.data||{},semPonte=!d.ponte_visto_em||(new Date(d.agora)-new Date(d.ponte_visto_em))>90000;
      if(d.situacao==='conectado'){img.innerHTML='<div class="wq-qr-ok">✓</div>';sit.innerHTML='<b class="wq-vd">Conectado.</b> '+esc(d.detalhe||'')+' As conversas começam a chegar ao painel em alguns minutos (o histórico recente vem junto).';pararQr();carregar(true);return;}
      if(d.qr&&/^data:image\/png;base64,[A-Za-z0-9+\/=]+$/.test(d.qr)){var im=img.querySelector('img');if(!im){img.innerHTML='<img alt="QR Code para conectar o número">';im=img.querySelector('img');}if(im.getAttribute('src')!==d.qr)im.setAttribute('src',d.qr);sit.textContent='Aguardando a leitura…';}
      else if(d.situacao==='erro'){img.innerHTML='<span class="wq-vm">✕</span>';sit.innerHTML='<span class="wq-vm">'+esc(d.detalhe||'Erro na ligação')+'</span>';}
      else if(semPonte){img.innerHTML='<span class="wq-sub">Sem QR</span>';sit.innerHTML='<span class="wq-am">O computador do escritório não está respondendo'+(d.ponte_visto_em?' (último contato '+esc(hora(d.ponte_visto_em))+')':'')+'. Ligue o computador e confira a aba "Computador do escritório".</span>';}
      else if(d.pedido==='conectar'){sit.textContent='Pedido enviado. O computador do escritório pega o pedido em até 15 s…';}
      else if(d.situacao==='desconectado'){img.innerHTML='<span class="wq-sub">Sem QR</span>';sit.innerHTML=esc(d.detalhe||'Desconectado.')+' <button class="btn" type="button" data-wq-qrnovo>Pedir QR de novo</button>';}
    }
    QR.timer=setTimeout(lerQr,3000);
  }
  function pedirDesconectar(t){
    var n=numeroDe(t.getAttribute('data-wq-desconectar'));if(!n)return;
    $('wqJErro').textContent='';
    var cx=document.createElement('div');cx.className='wq-aviso am';cx.setAttribute('data-wq-confdesc','');
    cx.innerHTML='<b>Desconectar '+esc(n.nome)+'?</b> As conversas deste número param de chegar ao SAGA até ler o QR Code de novo. O que já chegou fica guardado.'+
      '<div class="wq-form-rod"><button class="btn perigo" type="button" data-wq-descsim="'+esc(n.id)+'">Sim, desconectar</button><button class="btn" type="button" data-wq-descnao>Cancelar</button></div>';
    var velho=document.querySelector('[data-wq-confdesc]');if(velho)velho.remove();
    t.closest('table').insertAdjacentElement('afterend',cx);
  }
  async function desconectarPonte(id){
    var n=numeroDe(id);if(!n)return;
    var cx=document.querySelector('[data-wq-confdesc]');if(cx)cx.remove();
    var r=await window._sb.rpc('whatsapp_ponte_pedir',{p_numero:id,p_pedido:'desconectar'});
    if(r.error){$('wqJErro').textContent='Não foi possível pedir a desconexão: '+erroTxt(r.error);return;}
    toast('Pedido enviado: o computador do escritório desconecta em até 15 s.','success');
  }
  async function etapaAcao(t){
    var linha=t.closest('.wq-et'),id=linha&&linha.getAttribute('data-id'),r,cat=G.aba==='etiquetas'?'whatsapp_etiqueta':'whatsapp_etapa',lista=(G.aba==='etiquetas'?W.dados.etiquetas:W.dados.etapas)||[];
    if(t.hasAttribute('data-wq-enova')){var nm=$('wqENova').value.trim();if(nm.length<2){$('wqJErro').textContent='Escreva o nome da etapa nova.';return;}
      r=await window._sb.rpc('whatsapp_etapa_salvar',{p_id:null,p_nome:nm,p_cor:null,p_ativo:true,p_categoria:cat});}
    else if(t.hasAttribute('data-wq-esalvar'))r=await window._sb.rpc('whatsapp_etapa_salvar',{p_id:id,p_nome:linha.querySelector('[data-wq-enome]').value,p_cor:linha.querySelector('[data-wq-ecor]').value,p_ativo:true,p_categoria:cat});
    else if(t.hasAttribute('data-wq-etirar')){var et0=lista.find(function(e){return e.id===id;});
      if(!await confirmar((cat==='whatsapp_etiqueta'?'Tirar a etiqueta "':'Tirar a etapa "')+(et0?et0.nome:'')+'" da lista? O histórico fica guardado.'))return;
      r=await window._sb.rpc('whatsapp_etapa_salvar',{p_id:id,p_nome:null,p_cor:null,p_ativo:false,p_categoria:cat});}
    else{var ids=lista.map(function(e){return e.id;}),i=+(t.getAttribute('data-wq-esobe')||t.getAttribute('data-wq-edesce')),j=t.hasAttribute('data-wq-esobe')?i-1:i+1;
      var x=ids[i];ids[i]=ids[j];ids[j]=x;r=await window._sb.rpc('whatsapp_etapas_ordenar',{p_ids:ids});}
    if(r.error){$('wqJErro').textContent='Não foi possível mudar as etapas: '+erroTxt(r.error);return;}
    $('wqJErro').textContent='';await carregar(true);desenharGerenciar();
  }
  function confirmar(txt){return new Promise(function(ok){
    var d=document.createElement('div');d.className='mo aberto';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('data-saga-movimento-proprio','');
    d.innerHTML='<div class="md"><div class="md-corpo"><p>'+esc(txt)+'</p></div><div class="md-rod"><button class="btn" type="button" data-n>Cancelar</button><button class="btn perigo" type="button" data-s>Confirmar</button></div></div>';
    document.body.appendChild(d);d.querySelector('[data-n]').focus();
    d.addEventListener('click',function(e){var s=e.target.closest('[data-s]'),n=e.target.closest('[data-n]');if(s||n||e.target===d){d.classList.remove('aberto');setTimeout(function(){d.remove();},300);ok(!!s);}});
  });}
  async function acessoAcao(t){
    var r;
    if(t.hasAttribute('data-wq-actirar')){var pr=t.getAttribute('data-wq-actirar').split('|');
      if(!await confirmar('Tirar o acesso desta pessoa a este número?'))return;
      r=await window._sb.rpc('whatsapp_acesso_salvar',{p_numero:pr[0],p_usuario:pr[1],p_ativo:false,p_ate:null,p_pode_responder:false});}
    else{var nid=t.getAttribute('data-wq-acsalvar'),pes=document.querySelector('[data-wq-acpessoa="'+nid+'"]').value,ate=document.querySelector('[data-wq-acate="'+nid+'"]').value||null;
      if(!pes){$('wqJErro').textContent='Escolha a pessoa.';return;}
      r=await window._sb.rpc('whatsapp_acesso_salvar',{p_numero:nid,p_usuario:pes,p_ativo:true,p_ate:ate,p_pode_responder:false});}
    if(r.error){$('wqJErro').textContent='Não foi possível mudar o acesso: '+erroTxt(r.error);return;}
    $('wqJErro').textContent='';toast('Acesso atualizado.','success');desenharGerenciar();
  }
  async function salvarChave(qual){
    var inp=document.querySelector('[data-wq-chave="'+qual+'"]');var v=inp.value.trim();
    if(v.length<16){$('wqJErro').textContent='A chave parece curta demais (mínimo 16 caracteres).';return;}
    var r=await window._sb.rpc('whatsapp_chave_salvar',{p_qual:qual,p_valor:v});inp.value='';
    if(r.error){$('wqJErro').textContent='Não foi possível guardar a chave: '+erroTxt(r.error);return;}
    toast('Chave guardada no cofre.','success');desenharGerenciar();
  }

  // ---------- eventos ----------
  var _tb=null;
  function mudouFiltro(){if(W.pag)W.pag.inicio();carregar();}
  document.addEventListener('input',function(e){
    if(e.target.id==='wqBusca'){clearTimeout(_tb);var v=e.target.value;_tb=setTimeout(function(){W.busca=v;mudouFiltro();},350);}
  });
  document.addEventListener('change',function(e){
    var id=e.target.id;
    if(id==='wqEsperando'){W.esperando=e.target.value;mudouFiltro();}
    else if(id==='wqEtapa'){W.etapa=e.target.value;mudouFiltro();}
    else if(id==='wqEtiqueta'){W.etiqueta=e.target.value;mudouFiltro();}
    else if(id==='wqFicha'){W.ficha=e.target.value;mudouFiltro();}
    else if(id==='wqDias'){W.dias=+e.target.value||7;mudouFiltro();}
    else if(id==='wqConvEtapa'&&W.aberta){mudarEtapa(W.aberta,e.target.value).then(function(ok){if(ok)carregarConversa(W.aberta,true);});}
  });
  document.addEventListener('click',async function(e){
    var t=e.target.closest('button,[data-wq-abrir],a');
    if(!e.target.closest('.wq-resp'))fecharMenu();
    if(!t)return;
    if(t.hasAttribute('data-wq-visao')){var v=t.getAttribute('data-wq-visao');if(v===W.visao)return;
      document.querySelectorAll('[data-wq-visao]').forEach(function(x){x.classList.toggle('active',x===t);});W.visao=v;if(W.pag)W.pag.inicio();setTimeout(carregar,260);return;}
    if(t.hasAttribute('data-wq-num')){var nu=t.getAttribute('data-wq-num');document.querySelectorAll('[data-wq-num]').forEach(function(x){x.classList.toggle('active',x===t);});W.numero=nu;setTimeout(mudouFiltro,260);return;}
    if(t.hasAttribute('data-wq-limpar')){W.numero='';W.etapa='';W.etiqueta='';W.esperando='';W.ficha='';W.busca='';W.dias=7;mudouFiltro();return;}
    if(t.hasAttribute('data-wq-abrir')){if(e.target.closest('[data-copiar]'))return;abrirConversa(t.getAttribute('data-wq-abrir'));return;}
    if(t.hasAttribute('data-wq-fechar')){fecharConversa();return;}
    if(t.hasAttribute('data-wq-antigas')){maisAntigas();return;}
    if(t.hasAttribute('data-wq-ouvir')){ouvir(t);return;}
    if(t.hasAttribute('data-wq-arquivo')){try{var u=await urlAssinada(t.getAttribute('data-wq-arquivo'));window.open(window.sagaUrlSegura?window.sagaUrlSegura(u):u,'_blank','noopener');}catch(x){toast('Não foi possível abrir o arquivo: '+x.message,'error');}return;}
    if(t.hasAttribute('data-wq-responder')){var m=$('wqMenuResp');m.hidden=!m.hidden;t.setAttribute('aria-expanded',String(!m.hidden));return;}
    if(t.hasAttribute('data-wq-resp')){responder(t.getAttribute('data-wq-resp'));return;}
    if(t.hasAttribute('data-wq-etqtog')){trocarEtiqueta(t);return;}
    if(t.hasAttribute('data-wq-ligar')){ligarFicha();return;}
    if(t.hasAttribute('data-wq-cadastrar')){cadastrar();return;}
    if(t.hasAttribute('data-wq-gerenciar')||t.id==='wqGerenciar'){abrirGerenciar('numeros');return;}
    if(t.hasAttribute('data-wq-gaba')){G.aba=t.getAttribute('data-wq-gaba');document.querySelectorAll('[data-wq-gaba]').forEach(function(x){x.classList.toggle('active',x===t);});$('wqJErro').textContent='';desenharGerenciar();return;}
    if(t.hasAttribute('data-wq-nsalvar')){salvarNumero();return;}
    if(t.hasAttribute('data-wq-nlimpar')){desenharGerenciar();return;}
    if(t.hasAttribute('data-wq-nedit')){editarNumero(t.getAttribute('data-wq-nedit'));return;}
    if(t.hasAttribute('data-wq-qr')){var nq=numeroDe(t.getAttribute('data-wq-qr'));abrirQr(t.getAttribute('data-wq-qr'),!(nq&&nq.situacao==='conectado'));return;}
    if(t.hasAttribute('data-wq-qrnovo')){abrirQr(QR.id,true);return;}
    if(t.hasAttribute('data-wq-desconectar')){pedirDesconectar(t);return;}
    if(t.hasAttribute('data-wq-descsim')){desconectarPonte(t.getAttribute('data-wq-descsim'));return;}
    if(t.hasAttribute('data-wq-descnao')){var cd=document.querySelector('[data-wq-confdesc]');if(cd)cd.remove();return;}
    if(t.hasAttribute('data-wq-pchave')){pedirChavePonte();return;}
    if(t.hasAttribute('data-wq-pchavesim')){gerarChavePonte();return;}
    if(t.hasAttribute('data-wq-pchavenao')){$('wqPChave').innerHTML='';return;}
    if(t.hasAttribute('data-wq-pcopiar')){var ct=$('wqPChaveTxt');if(ct){if(window.sagaCopiar)window.sagaCopiar(ct.value,'Chave');else{ct.select();document.execCommand('copy');}}return;}
    if(t.closest('.wq-et')&&(t.hasAttribute('data-wq-enova')||t.hasAttribute('data-wq-esalvar')||t.hasAttribute('data-wq-etirar')||t.hasAttribute('data-wq-esobe')||t.hasAttribute('data-wq-edesce'))){etapaAcao(t);return;}
    if(t.hasAttribute('data-wq-csalvar')){salvarChave(t.getAttribute('data-wq-csalvar'));return;}
    if(t.hasAttribute('data-wq-acsalvar')||t.hasAttribute('data-wq-actirar')){acessoAcao(t);return;}
    if(t.hasAttribute('data-wq-j')){var a=t.getAttribute('data-wq-j');if(a==='fechar'){fecharJanela();return;}
      if(_jCb){var msg=await _jCb(a);if(msg){$('wqJErro').textContent=msg;return;}}fecharJanela();return;}
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'){if($('wqJanela').classList.contains('aberto')){e.preventDefault();fecharJanela();return;}
      if($('wqMenuResp')&&!$('wqMenuResp').hidden){fecharMenu();return;}if(W.aberta){fecharConversa();return;}}
    if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('[data-wq-abrir]')){e.preventDefault();abrirConversa(e.target.getAttribute('data-wq-abrir'));}
  });
  $('wqJanela').addEventListener('click',function(e){if(e.target===$('wqJanela'))fecharJanela();});
  // arrastar entre colunas do Funil (só quem pode Organizar)
  document.addEventListener('dragstart',function(e){var c=e.target.closest&&e.target.closest('.wq-card[draggable]');if(!c)return;W.arrastando=c.getAttribute('data-wq-abrir');c.classList.add('arrastando');try{e.dataTransfer.setData('text/plain',W.arrastando);e.dataTransfer.effectAllowed='move';}catch(x){}});
  document.addEventListener('dragend',function(){document.querySelectorAll('.arrastando,.solta').forEach(function(x){x.classList.remove('arrastando','solta');});W.arrastando=null;});
  document.addEventListener('dragover',function(e){var col=e.target.closest&&e.target.closest('[data-wq-etapa]');if(!col||!W.arrastando)return;e.preventDefault();document.querySelectorAll('.solta').forEach(function(x){if(x!==col)x.classList.remove('solta');});col.classList.add('solta');});
  document.addEventListener('drop',function(e){var col=e.target.closest&&e.target.closest('[data-wq-etapa]');if(!col||!W.arrastando)return;e.preventDefault();var id=W.arrastando;W.arrastando=null;col.classList.remove('solta');mudarEtapa(id,col.getAttribute('data-wq-etapa'));});
  document.addEventListener('saga-atualizar',function(){carregar();});
  // atualiza sozinho a cada minuto com a aba à vista (e ao voltar para a aba depois de 1 min)
  setInterval(function(){if(!document.hidden&&!$('wqJanela').classList.contains('aberto'))carregar(true);},60000);
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&Date.now()-W.ultimaCarga>60000)carregar(true);});
  // o "esperando há" anda sozinho entre as cargas
  setInterval(function(){if(!document.hidden&&W.dados&&!W.carregando&&!$('wqJanela').classList.contains('aberto')&&!document.querySelector('.wq-card.arrastando'))desenhar();},30000);

  // ---------- início ----------
  async function iniciar(){
    W.pag=window.SagaPaginacao?window.SagaPaginacao.criar({tela:'whatsapp_equipe',rotulo:'conversas',aoMudar:function(){carregar();}}):{quantos:function(){return 50;},offset:function(){return 0;},total:function(){},inicio:function(){},render:function(){}};
    var est=window.SagaVolta&&window.SagaVolta.estado?window.SagaVolta.estado('whatsapp_equipe'):null;
    if(est)aplicarEstado(est,true);
    var q=new URLSearchParams(location.search);
    if(q.get('visao')&&/^(colab|funil|lista)$/.test(q.get('visao')))W.visao=q.get('visao');
    if(q.get('esperando')==='sim')W.esperando='sim';
    await carregar();
    if(window.SagaVolta)window.SagaVolta.registrar('whatsapp_equipe',{ler:function(){return {visao:W.visao,numero:W.numero,etapa:W.etapa,etiqueta:W.etiqueta,esperando:W.esperando,ficha:W.ficha,dias:W.dias,busca:W.busca};},
      aplicar:function(o){aplicarEstado(o,false);},rolagem:['.wq-quadro','.wq-tabela']});
    if(q.get('conversa'))abrirConversa(q.get('conversa'));
  }
  function aplicarEstado(o,antes){
    o=o||{};W.visao=/^(colab|funil|lista)$/.test(o.visao)?o.visao:'colab';W.numero=o.numero||'';W.etapa=o.etapa||'';W.etiqueta=o.etiqueta||'';W.esperando=o.esperando||'';W.ficha=o.ficha||'';W.dias=+o.dias||7;W.busca=o.busca||'';
    if(!antes)carregar();
  }
  window.SagaWhatsappEquipe={iniciar:iniciar,carregar:carregar,abrirConversa:abrirConversa,estado:function(){return W;}};
})();
