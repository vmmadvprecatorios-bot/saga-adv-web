/* =====================================================================
   SAGA · Saga IA (24/12/2026, Dr. Victor aprovou o plano; T115; bloco 648)
   Meu dia > Saga IA (saga_ia.html). Chat de IA dentro do SAGA, com o login de quem usa.
   Banco: saga_ia_situacao, saga_ia_conversas, saga_ia_conversa, saga_ia_conversa_salvar,
   saga_ia_chave_salvar e saga_ia_config_salvar (só o administrador), saga_ia_uso_painel.
   A pergunta vai para a função do servidor saga-ia (com o login da pessoa), que confere a permissão,
   os limites, chama a IA com as consultas do conector do SAGA e devolve a resposta aos poucos (SSE).
   Etapa 1: consulta. Etapa 2 (bloco 651): mudanças do dia a dia com o cartão Confirmar / Cancelar (a IA nunca muda
   nada sozinha: o pedido aparece aqui e só é feito quando a pessoa confirma; acao 'decidir' na função saga-ia).
   Etapa 3 (bloco 652): ANEXOS (PDF, foto/print, texto) lidos NESTE computador pelo SagaLeitorDocs (o arquivo não
   sobe; só o texto vai com a pergunta) e o modo PAINEL AO LADO (saga_ia.html?painel=1, aberto pelo botão da barra de cima).
   Todo texto que vem da IA ou do banco passa pela sagaEsc.
   ===================================================================== */
(function(){
  'use strict';
  var FUNC='https://fmoskdxgjulagedzjxxk.supabase.co/functions/v1/saga-ia';
  var NOME_MODELO={'claude-sonnet-5-6':'Sonnet 5.6','claude-haiku-5-5':'Haiku 5.5','claude-opus-5-6':'Opus 5.6','claude-sonnet-5':'Sonnet 5','claude-sonnet-5-5':'Sonnet 5.5'};
  var NOME_FERR={buscar:'busca',ver_cliente:'ficha do cliente',ver_processo:'processo',listar_intimacoes:'intimações',listar_tarefas:'tarefas',ver_agenda:'agenda',resumo_escritorio:'resumo do escritório',resumo_marketing:'marketing',equipe_e_opcoes:'equipe e opções',meus_pedidos_pendentes:'pedidos do Saga IA',ver_financeiro_processo:'financeiro do processo',ver_pagamentos_cliente:'pagamentos',contexto_do_processo:'contexto do processo',leituras_dos_documentos:'leituras dos documentos',contestacoes:'contestações',pastas_e_documentos:'pastas e documentos',localizacao_do_cliente:'localização',documentos_que_faltam:'documentos que faltam',horarios_de_atendimento:'horários de atendimento',premio_da_captacao:'prêmio',base_de_dados_das_teses:'base das teses',para_aprovar:'Para aprovar',ver_entrega_das_agentes:'entrega das agentes',
    anotar_no_processo:'anotação no processo',criar_tarefa:'tarefa nova',alterar_tarefa:'tarefa',concluir_tarefa:'concluir tarefa',pessoas_da_tarefa:'pessoas da tarefa',etiqueta_tarefa:'etiqueta da tarefa',
    concluir_intimacao:'concluir intimação',ligar_intimacao_ao_processo:'ligar intimação',tratar_intimacao:'intimação',criar_compromisso:'compromisso novo',alterar_compromisso:'compromisso',
    concluir_compromisso:'concluir compromisso',agendar_retorno:'retorno do processo',mudar_situacao_processo:'situação do processo',mudar_campo_processo:'dados do processo',
    etiqueta_processo:'etiqueta do processo',checklist_processo:'lista do processo',mudar_dados_cliente:'dados do cliente',avisar_colegas:'aviso aos colegas',nota:'nota',
    concluir_pedido:'concluir pedido',corrigir_comentario:'corrigir comentário'};
  var MUDA={};['anotar_no_processo','criar_tarefa','alterar_tarefa','concluir_tarefa','pessoas_da_tarefa','etiqueta_tarefa','concluir_intimacao','ligar_intimacao_ao_processo','tratar_intimacao','criar_compromisso','alterar_compromisso','concluir_compromisso','agendar_retorno','mudar_situacao_processo','mudar_campo_processo','etiqueta_processo','checklist_processo','mudar_dados_cliente','avisar_colegas','nota','concluir_pedido','corrigir_comentario'].forEach(function(n){MUDA[n]=1;});
  var SIT_PROP={pendente:'Esperando você',executada:'Feito',confirmada:'Fazendo…',cancelada:'Cancelado: nada mudou',expirada:'Não confirmado: nada mudou',erro:'O SAGA recusou'};
  var SUGESTOES=['Quais intimações estão abertas para mim?','O que tenho na agenda esta semana?','Quais tarefas minhas estão atrasadas?','Me dê um resumo do escritório hoje'];
  var S={sit:null,convs:[],conv:null,msgs:[],enviando:false,arquivadas:false,busca:'',anexos:[]};
  var PAINEL=document.documentElement.classList.contains('saga-ia-painel');
  var ANX_MAX=5,ANX_MB=25,ANX_PAG=60,ANX_LETRAS=40000,ANX_TOTAL=80000;

  function $(id){return document.getElementById(id);}
  function esc(v){return window.sagaEsc?window.sagaEsc(v==null?'':String(v)):String(v==null?'':v).replace(/[&<>"'`]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;'}[c];});}
  function erroTxt(e){return window.sagaErroBanco?window.sagaErroBanco(e):((e&&e.message)||String(e));}
  function toast(msg,tipo){var w=$('toastWrap');if(!w)return;var t=document.createElement('div');t.className='toast '+(tipo||'');t.textContent=msg;w.appendChild(t);setTimeout(function(){t.remove();},5200);}
  function usd(n){return 'US$ '+Number(n||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});}
  function brl(n){return 'R$ '+Number(n||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});}
  function cot(){return Number((S.sit&&S.sit.cotacao_usd)||5.5);}
  function quando(d){if(!d)return '';try{var x=new Date(d),h=new Date();var dia=x.toLocaleDateString('pt-BR',{timeZone:'America/Maceio'});if(dia===h.toLocaleDateString('pt-BR',{timeZone:'America/Maceio'}))return 'hoje, '+x.toLocaleTimeString('pt-BR',{timeZone:'America/Maceio',hour:'2-digit',minute:'2-digit'});return dia;}catch(e){return '';}}
  function nomesFerr(l){return (l||[]).map(function(n){return NOME_FERR[n]||n.replace(/_/g,' ');}).filter(function(v,i,a){return a.indexOf(v)===i;}).join(', ');}

  // ---------- texto da IA: markdown simples, tudo escapado ----------
  function linha(t){
    var h=esc(t);
    h=h.replace(/\[([^\]]{1,200})\]\((https?:\/\/[^)\s]+)\)/g,function(m,txt,url){
      var u=window.sagaUrlSegura?window.sagaUrlSegura(url.replace(/&amp;/g,'&')):url;if(!u)return txt;
      return '<a href="'+esc(u)+'" target="_blank" rel="noopener">'+txt+'</a>';
    });
    h=h.replace(/(^|[\s(])(https:\/\/[^\s<)]+)/g,function(m,a,url){
      var u=window.sagaUrlSegura?window.sagaUrlSegura(url.replace(/&amp;/g,'&')):url;if(!u)return m;
      return a+'<a href="'+esc(u)+'" target="_blank" rel="noopener">'+url+'</a>';
    });
    h=h.replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/`([^`]+)`/g,'<code>$1</code>');
    return h;
  }
  function textoIA(t){
    var ls=String(t||'').replace(/\r/g,'').split('\n'),h='',lista=null,par=[];
    function fp(){if(par.length){h+='<p>'+par.map(linha).join('<br>')+'</p>';par=[];}}
    function fl(){if(lista){h+='</'+lista+'>';lista=null;}}
    ls.forEach(function(l){
      var ul=l.match(/^\s*[-•*]\s+(.*)$/),ol=l.match(/^\s*\d+[.)]\s+(.*)$/),ti=l.match(/^\s*#{1,4}\s+(.*)$/);
      if(ul||ol){fp();var tipo=ul?'ul':'ol';if(lista!==tipo){fl();h+='<'+tipo+'>';lista=tipo;}h+='<li>'+linha((ul||ol)[1])+'</li>';return;}
      fl();
      if(ti){fp();h+='<h3>'+linha(ti[1])+'</h3>';return;}
      if(!l.trim()){fp();return;}
      par.push(l.trim());
    });
    fp();fl();return h;
  }

  // ---------- desenho ----------
  function desenharLista(){
    var el=$('iaLista');if(!el)return;
    if(!S.convs.length){el.innerHTML='<div class="ia-lado-rod">'+(S.arquivadas?'Nenhuma conversa arquivada.':'Nenhuma conversa ainda.')+'</div>';}
    else el.innerHTML=S.convs.map(function(c){
      return '<button type="button" class="ia-conv'+(S.conv&&S.conv.id===c.id?' active':'')+'" data-conv="'+esc(c.id)+'">'+esc(c.titulo||'Conversa')+'<small>'+esc(quando(c.atualizado_em))+'</small></button>';
    }).join('');
    $('iaQtd').textContent=S.convs.length?S.convs.length+(S.convs.length===1?' conversa':' conversas'):'';
    $('iaArqBtn').textContent=S.arquivadas?'Ver as abertas':'Ver arquivadas';
  }
  function desenharCab(){
    $('iaTitulo').textContent=S.conv?(S.conv.titulo||'Conversa'):'Nova conversa';
    $('iaRenomear').hidden=!S.conv;$('iaArquivar').hidden=!S.conv;
    $('iaArquivar').textContent=S.conv&&S.conv.arquivada?'Desarquivar':'Arquivar';
  }
  function htmlCartao(m){
    var p=m.proposta,sit=p.situacao||'pendente';
    var h='<div class="ia-cartao sit-'+esc(sit)+'" data-prop="'+esc(p.id)+'"><div class="ia-cartao-tit"><span>Pedido de mudança</span><span class="ia-cartao-sit">'+esc(SIT_PROP[sit]||sit)+'</span></div>';
    h+='<p class="ia-cartao-frase">'+esc(p.frase||p.titulo||'')+'</p>';
    if(p.detalhes&&p.detalhes.length)h+='<dl class="ia-cartao-det">'+p.detalhes.map(function(d){return '<dt>'+esc(d[0])+'</dt><dd>'+esc(d[1])+'</dd>';}).join('')+'</dl>';
    if(p.link&&sit==='executada'&&/^[a-z_]+\.html\?(tarefa|intimacao)=[0-9a-f-]{36}$/.test(p.link))h+='<div class="ia-cartao-link"><a href="'+esc(p.link)+'">'+esc(p.link_nome||'Abrir')+' ↗</a></div>';
    if(p.resultado&&sit==='erro')h+='<div class="ia-cartao-res">'+esc(p.resultado)+'</div>';
    if(sit==='pendente')h+='<div class="ia-cartao-bot"><button type="button" class="btn btn-primary" data-decidir="confirmar">Confirmar</button><button type="button" class="btn" data-decidir="cancelar">Cancelar</button><small>Nada muda no SAGA antes de você confirmar.</small></div>';
    return h+'</div>';
  }
  function htmlMsg(m){
    if(m.proposta)return htmlCartao(m);
    if(m.papel==='user')return '<div class="ia-msg eu">'+esc(m.texto)+'</div>';
    if(m.papel==='erro')return '<div class="ia-erro"><b>Não deu certo.</b> '+esc(m.texto)+'</div>';
    var h='<div class="ia-msg ia"><div class="ia-quem">Saga IA</div><div class="ia-corpo">'+(m.texto?textoIA(m.texto):'')+'</div>';
    if(m.andando)h+='<div class="ia-andando">'+esc(m.andando)+'</div>';
    if(m.ferramentas&&m.ferramentas.length){
      var mud=m.ferramentas.filter(function(n){return MUDA[n];}),con=m.ferramentas.filter(function(n){return !MUDA[n];});
      if(con.length)h+='<div class="ia-consultei">Consultei: '+esc(nomesFerr(con))+'</div>';
      if(mud.length)h+='<div class="ia-consultei">Mudei (com a sua confirmação): '+esc(nomesFerr(mud))+'</div>';
    }
    return h+'</div>';
  }
  function desenharMsgs(rolar){
    var el=$('iaMsgs');
    if(!S.msgs.length){
      el.innerHTML='<div class="ia-vazio"><b>Como posso ajudar?</b>Pergunte em português normal. Eu consulto o SAGA com o seu login e respondo aqui. Também faço mudanças do dia a dia (tarefas, intimações, agenda, anotações): antes de qualquer mudança aparece um cartão, e só mudo se você clicar em Confirmar. Nunca excluo nada.<div class="ia-sugs">'+
        SUGESTOES.map(function(s){return '<button type="button" class="btn btn-sm" data-sug="'+esc(s)+'">'+esc(s)+'</button>';}).join('')+'</div></div>';
      return;
    }
    el.innerHTML=S.msgs.map(htmlMsg).join('');
    if(rolar)rolarFim();
  }
  function rolarFim(){var u=$('iaMsgs').lastElementChild;if(u)u.scrollIntoView({block:'end',behavior:'auto'});}
  function desenharGasto(){
    var s=S.sit;if(!s)return;
    var t='Gasto de hoje: '+usd(s.dia_usd)+' (≈ '+brl(s.dia_usd*cot())+')';
    if(s.limite_dia_usd!=null)t+=' de '+usd(s.limite_dia_usd)+' por dia';
    if(s.mes_usd!=null)t+=' · escritório no mês: '+usd(s.mes_usd)+' de '+usd(s.teto_mes_usd);
    t+=' · '+(NOME_MODELO[s.modelo]||s.modelo||'');
    $('iaGasto').textContent=t;
  }

  // ---------- dados ----------
  async function situacao(){
    var r=await _sb.rpc('saga_ia_situacao');
    if(r.error)throw r.error;
    S.sit=r.data||{};desenharGasto();return S.sit;
  }
  async function carregarConversas(){
    var r=await _sb.rpc('saga_ia_conversas',{p_busca:S.busca||null,p_arquivadas:S.arquivadas});
    if(r.error){$('iaLista').innerHTML='<div class="ia-erro">Não foi possível ler as conversas: '+esc(erroTxt(r.error))+'</div>';return;}
    S.convs=r.data||[];desenharLista();
  }
  async function abrirConversa(id){
    if(S.enviando)return;
    var r=await _sb.rpc('saga_ia_conversa',{p_conversa:id});
    if(r.error){toast('Não foi possível abrir a conversa: '+erroTxt(r.error),'error');return;}
    var d=r.data||{};
    if(!d.conversa){toast('Conversa não encontrada.','error');return;}
    S.conv=d.conversa;S.msgs=(d.mensagens||[]).map(function(m){return {papel:m.papel,texto:m.texto,ferramentas:m.ferramentas,criado_em:m.criado_em};});
    var rp=await _sb.rpc('saga_ia_propostas',{p_conversa:id});
    if(!rp.error&&Array.isArray(rp.data)){
      rp.data.forEach(function(p){
        var c={papel:'cartao',criado_em:p.criado_em,proposta:{id:p.id,situacao:p.situacao,frase:p.titulo,titulo:p.titulo,resultado:p.resultado}};
        var i=S.msgs.length;while(i>0&&S.msgs[i-1].criado_em&&S.msgs[i-1].criado_em>p.criado_em)i--;
        S.msgs.splice(i,0,c);
      });
    }
    desenharCab();desenharLista();desenharMsgs(true);
    try{history.replaceState(history.state,'',location.pathname+(PAINEL?'?painel=1&':'?')+'conversa='+encodeURIComponent(id));if(PAINEL)sessionStorage.setItem('saga-ia-painel-conv',id);}catch(e){}
    if(window.innerWidth<=900)$('iaLado').classList.add('fechado');
    if(PAINEL){$('iaLado').classList.remove('aberto-painel');$('iaConvBtn').setAttribute('aria-expanded','false');}
  }
  function novaConversa(){
    if(S.enviando)return;
    S.conv=null;S.msgs=[];desenharCab();desenharLista();desenharMsgs();
    try{history.replaceState(history.state,'',location.pathname+(PAINEL?'?painel=1':''));if(PAINEL)sessionStorage.removeItem('saga-ia-painel-conv');}catch(e){}
    $('iaTexto').focus();
  }

  // ---------- anexos (lidos neste computador) ----------
  var _leitor=null;
  function leitor(){
    if(window.SagaLeitorDocs)return Promise.resolve(window.SagaLeitorDocs);
    if(!_leitor)_leitor=new Promise(function(ok,falha){
      var v='';try{var m=(document.querySelector('script[src*="saga_ia.js"]')||{}).src||'';v=(m.match(/[?&]v=(\d+)/)||[])[1]||'';}catch(e){}
      var sc=document.createElement('script');sc.src='saga_leitor_docs.js'+(v?'?v='+v:'');
      sc.onload=function(){window.SagaLeitorDocs?ok(window.SagaLeitorDocs):falha(new Error('o leitor de documentos não carregou'));};
      sc.onerror=function(){_leitor=null;sc.remove();falha(new Error('não foi possível carregar o leitor de documentos (saga_leitor_docs.js)'));};
      document.head.appendChild(sc);
    });
    return _leitor;
  }
  function desenharAnexos(){
    var el=$('iaAnexos');if(!el)return;
    el.hidden=!S.anexos.length;
    el.innerHTML=S.anexos.map(function(a){
      var info=a.estado==='lendo'?(a.msg||'lendo…'):a.estado==='erro'?a.msg:((a.paginas?a.paginas+(a.paginas===1?' página':' páginas'):'')+(a.cortado?' · só o começo':'')+(a.metodo==='imagem'||a.pagImagem?' · lido da imagem':''));
      return '<span class="ia-anx'+(a.estado==='erro'?' erro':'')+'" data-anx="'+esc(a.id)+'"><span title="'+esc(a.nome)+'">'+esc(a.nome)+'</span><small>'+esc(info)+'</small><button type="button" data-anx-tirar="'+esc(a.id)+'" aria-label="Tirar o anexo '+esc(a.nome)+'">×</button></span>';
    }).join('');
  }
  async function adicionarArquivos(lista){
    var arqs=Array.prototype.slice.call(lista||[]);
    for(var i=0;i<arqs.length;i++){
      var f=arqs[i];
      if(S.anexos.length>=ANX_MAX){toast('No máximo '+ANX_MAX+' anexos por pergunta.','error');break;}
      var a={id:'a'+Date.now()+'_'+i,nome:f.name||('print-'+(S.anexos.length+1)+'.png'),estado:'lendo',msg:'lendo…'};
      S.anexos.push(a);desenharAnexos();
      try{
        if(f.size>ANX_MB*1024*1024)throw new Error('o arquivo passa de '+ANX_MB+' MB');
        var L=await leitor();
        if(!L.ehDoc(f))throw new Error('tipo não lido: use PDF, foto, print ou .txt');
        var r=await L.lerArquivo(f,{maxPaginas:ANX_PAG,progresso:function(m){a.msg=String(m||'lendo…');desenharAnexos();}});
        var t=String(r.texto||'').replace(/\u0000/g,'').trim();
        a.cortado=t.length>ANX_LETRAS||(r.paginas&&r.paginas.length>=ANX_PAG);
        if(t.length>ANX_LETRAS)t=t.slice(0,ANX_LETRAS);
        a.texto=t;a.paginas=(r.paginas&&r.paginas.length)||1;a.metodo=r.metodo||'';a.pagImagem=r.paginas_imagem||0;
        a.estado=t?'pronto':'erro';if(!t)a.msg='o leitor não achou texto neste arquivo';
      }catch(e){a.estado='erro';a.msg='não deu para ler: '+((e&&e.message)||String(e));}
      if(S.anexos.indexOf(a)>=0)desenharAnexos();
    }
  }

  // ---------- enviar (SSE) ----------
  function expirarCartoes(){S.msgs.forEach(function(m){if(m.proposta&&m.proposta.situacao==='pendente')m.proposta.situacao='expirada';});}
  async function enviar(textoForcado){
    if(S.enviando)return;
    var ta=$('iaTexto');var texto=String(textoForcado!=null?textoForcado:ta.value).trim();
    if(S.anexos.some(function(a){return a.estado==='lendo';})){toast('Espere terminar a leitura dos anexos.','error');return;}
    var prontos=S.anexos.filter(function(a){return a.estado==='pronto';});
    if(!texto&&!prontos.length)return;
    var total=prontos.reduce(function(s,a){return s+a.texto.length;},0);
    if(total>ANX_TOTAL){toast('Os anexos passam de '+ANX_TOTAL.toLocaleString('pt-BR')+' letras no total: tire um deles.','error');return;}
    ta.value='';ajustarAltura();
    expirarCartoes();
    var lista=prontos.map(function(a){return a.nome+' ('+a.paginas+(a.paginas===1?' página)':' páginas)');}).join(', ');
    S.msgs.push({papel:'user',texto:(texto||'Veja o anexo.')+(lista?'\nAnexos: '+lista:'')});
    var anexos=prontos.map(function(a){return {nome:a.nome,paginas:a.paginas,metodo:a.metodo,texto:a.texto};});
    S.anexos=[];desenharAnexos();
    await fluxo({acao:'enviar',conversa_id:S.conv?S.conv.id:null,texto:texto,anexos:anexos.length?anexos:undefined},texto||'Veja o anexo.');
  }
  async function decidir(id,decisao){
    if(S.enviando)return;
    var c=S.msgs.filter(function(m){return m.proposta&&m.proposta.id===id;})[0];
    if(!c||c.proposta.situacao!=='pendente')return;
    c.proposta.situacao=decisao==='confirmar'?'confirmada':'cancelada';
    await fluxo({acao:'decidir',proposta_id:id,decisao:decisao},null,c);
  }
  async function fluxo(corpo,texto,cartao){
    S.enviando=true;$('iaEnviar').disabled=true;$('iaEnviar').textContent='Pensando…';
    var resp={papel:'assistant',texto:'',andando:cartao?'Fazendo…':'Pensando…',ferramentas:[]};S.msgs.push(resp);
    desenharMsgs(true);
    function atualizar(){desenharMsgs(true);}
    var pend=false;function agendar(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;atualizar();});}
    try{
      var ses=await _sb.auth.getSession();var tok=ses.data&&ses.data.session&&ses.data.session.access_token;
      if(!tok)throw new Error('O seu login venceu: entre de novo no SAGA');
      var r=await fetch(FUNC,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok,apikey:SUPABASE_KEY},body:JSON.stringify(corpo)});
      var tipo=r.headers.get('content-type')||'';
      if(!r.ok||tipo.indexOf('text/event-stream')<0){
        var t=await r.text(),d=null;try{d=JSON.parse(t);}catch(e){}
        throw new Error((d&&(d.erro||d.message||d.msg))||('A função do Saga IA respondeu '+r.status));
      }
      var leitor=r.body.getReader(),dec=new TextDecoder(),buf='',fim=null,erroSSE=null,prop=null;
      while(true){
        var p=await leitor.read();if(p.done)break;
        buf+=dec.decode(p.value,{stream:true});
        var partes=buf.split('\n\n');buf=partes.pop();
        partes.forEach(function(bl){
          var ev='',dados='';bl.split('\n').forEach(function(l){if(l.indexOf('event: ')===0)ev=l.slice(7);else if(l.indexOf('data: ')===0)dados+=l.slice(6);});
          var d={};try{d=JSON.parse(dados||'{}');}catch(e){}
          if(ev==='inicio'&&d.conversa_id&&!S.conv){S.conv={id:d.conversa_id,titulo:(texto||'').slice(0,80)};desenharCab();}
          else if(ev==='texto'){resp.texto+=d.t||'';resp.andando='';agendar();}
          else if(ev==='ferramenta'){resp.ferramentas.push(d.nome);resp.andando=(cartao&&!resp.texto&&resp.ferramentas.length===1?'Fazendo a mudança no SAGA…':'Consultando no SAGA: '+(NOME_FERR[d.nome]||d.nome)+'…');agendar();}
          else if(ev==='mudanca'&&cartao){cartao.proposta.situacao=d.ok?'executada':(d.cancelada?'cancelada':'erro');if(!d.ok&&!d.cancelada)cartao.proposta.resultado=String(d.texto||'');if(d.ok&&d.link){cartao.proposta.link=String(d.link);cartao.proposta.link_nome=String(d.link_nome||'Abrir');}resp.andando=d.ok?'Feito. Conferindo…':resp.andando;agendar();}
          else if(ev==='proposta'){prop={papel:'cartao',proposta:{id:d.id,situacao:'pendente',frase:d.frase,titulo:d.titulo,detalhes:d.detalhes||[]}};resp.andando='';}
          else if(ev==='erro'){erroSSE=d.erro||'Erro sem motivo';}
          else if(ev==='fim'){fim=d;}
        });
      }
      resp.andando='';
      if(!resp.texto&&!resp.ferramentas.length||(!resp.texto&&prop))S.msgs.splice(S.msgs.indexOf(resp),1);
      if(prop)S.msgs.push(prop);
      if(erroSSE){S.msgs.push({papel:'erro',texto:erroSSE});}
      else if(!fim){S.msgs.push({papel:'erro',texto:'A ligação caiu antes do fim da resposta. Tente de novo.'});}
      desenharMsgs(true);
    }catch(e){
      var i=S.msgs.indexOf(resp);if(i>=0)S.msgs.splice(i,1);
      if(cartao&&(cartao.proposta.situacao==='confirmada'||cartao.proposta.situacao==='cancelada'))cartao.proposta.situacao='pendente';
      S.msgs.push({papel:'erro',texto:(e&&e.message)||String(e)});desenharMsgs(true);
    }finally{
      if(cartao&&cartao.proposta.situacao==='confirmada')cartao.proposta.situacao='executada';
      S.enviando=false;$('iaEnviar').disabled=false;$('iaEnviar').textContent='Enviar';
      try{await situacao();}catch(e){}
      await carregarConversas();desenharCab();
      if(S.conv){try{history.replaceState(history.state,'',location.pathname+(PAINEL?'?painel=1&':'?')+'conversa='+encodeURIComponent(S.conv.id));if(PAINEL)sessionStorage.setItem('saga-ia-painel-conv',S.conv.id);}catch(e){}}
    }
  }
  function ajustarAltura(){var ta=$('iaTexto');ta.style.height='auto';ta.style.height=Math.min(220,ta.scrollHeight+2)+'px';}

  // ---------- janelas ----------
  function abrirJanela(html,larga){var c=$('iaJCaixa');c.className='md'+(larga?' md-larga':'');c.innerHTML=html;$('iaJanela').classList.add('aberto');}
  function fecharJanela(){$('iaJanela').classList.remove('aberto');}
  function renomear(){
    if(!S.conv)return;
    abrirJanela('<div class="md-cab"><h2 id="iaJTitulo">Renomear a conversa</h2></div><div class="md-corpo"><div class="md-campo"><label for="iaJNome">Nome</label><input id="iaJNome" maxlength="120" value="'+esc(S.conv.titulo||'')+'"></div><div class="md-erro" id="iaJErro"></div></div><div class="md-rod"><button class="btn" type="button" data-j="fechar">Cancelar</button><button class="btn btn-ouro" type="button" data-j="renomear">Salvar</button></div>');
    setTimeout(function(){var i=$('iaJNome');if(i){i.focus();i.select();}},60);
  }
  async function salvarNome(){
    var n=($('iaJNome').value||'').trim();if(!n){$('iaJErro').textContent='Escreva um nome.';return;}
    var r=await _sb.rpc('saga_ia_conversa_salvar',{p_conversa:S.conv.id,p_titulo:n,p_arquivada:null});
    if(r.error){$('iaJErro').textContent='Não foi possível salvar: '+erroTxt(r.error);return;}
    S.conv.titulo=n;fecharJanela();desenharCab();carregarConversas();
  }
  async function arquivar(){
    if(!S.conv)return;var arq=!S.conv.arquivada;
    var r=await _sb.rpc('saga_ia_conversa_salvar',{p_conversa:S.conv.id,p_titulo:null,p_arquivada:arq});
    if(r.error){toast('Não foi possível '+(arq?'arquivar':'desarquivar')+': '+erroTxt(r.error),'error');return;}
    toast(arq?'Conversa arquivada (fica em "Ver arquivadas").':'Conversa de volta às abertas.','success');
    novaConversa();carregarConversas();
  }
  function janelaConfig(){
    var s=S.sit||{},c=s.config||{};
    var mods=(c.modelos||s.modelos||['claude-sonnet-5-6','claude-haiku-5-5']);
    abrirJanela('<div class="md-cab"><h2 id="iaJTitulo">Configurar o Saga IA</h2><p>Só o administrador geral vê esta janela. A chave fica guardada no cofre do banco: depois de salva, ninguém lê pela tela (aparece só o final).</p></div>'+
      '<div class="md-corpo"><div class="md-grade">'+
      '<div class="md-campo inteiro"><label for="iaCChave">Chave da API da Anthropic</label><input id="iaCChave" type="password" autocomplete="off" spellcheck="false" placeholder="'+(s.chave?'Guardada, termina em '+esc(s.chave_final||'????')+'. Cole outra só para trocar':'Cole aqui a chave criada no console da Anthropic (começa com sk-ant-)')+'"><small>Crie em console.anthropic.com > API Keys. Ponha um limite de gasto lá também.</small></div>'+
      '<div class="md-campo"><label for="iaCModelo">Modelo</label><select id="iaCModelo">'+mods.map(function(m){return '<option value="'+esc(m)+'"'+(m===(c.modelo||s.modelo)?' selected':'')+'>'+esc(NOME_MODELO[m]||m)+'</option>';}).join('')+'</select><small>Piloto: Sonnet 5.6. Haiku 5.5 é bem mais barato.</small></div>'+
      '<div class="md-campo"><label for="iaCCot">Cotação do dólar (R$)</label><input id="iaCCot" inputmode="decimal" value="'+esc(String(c.cotacao_usd!=null?c.cotacao_usd:5.5).replace('.',','))+'"></div>'+
      '<div class="md-campo"><label for="iaCDia">Limite por dia de cada colaborador (US$)</label><input id="iaCDia" inputmode="decimal" value="'+esc(String(c.limite_dia_usd!=null?c.limite_dia_usd:1).replace('.',','))+'"><small>O administrador não tem limite por dia.</small></div>'+
      '<div class="md-campo"><label for="iaCMes">Teto do mês do escritório (US$)</label><input id="iaCMes" inputmode="decimal" value="'+esc(String(c.teto_mes_usd!=null?c.teto_mes_usd:150).replace('.',','))+'"><small>Aviso no sino a '+esc(c.aviso_pct||70)+'%. Chegou no teto, para para todos.</small></div>'+
      '<label class="md-check inteiro"><input type="checkbox" id="iaCAtivo"'+(c.ativo!==false&&s.ativo?' checked':'')+'> Saga IA ligado</label>'+
      '</div><div class="md-erro" id="iaJErro"></div></div>'+
      '<div class="md-rod"><button class="btn" type="button" data-j="fechar">Cancelar</button><button class="btn btn-ouro" type="button" data-j="config">Salvar</button></div>');
  }
  function numBr(v){var t=String(v||'').trim().replace(/\./g,'').replace(',','.');var n=Number(t);return isFinite(n)&&t!==''?n:null;}
  async function salvarConfig(){
    var e=$('iaJErro');e.textContent='';
    var ch=($('iaCChave').value||'').trim();
    var dia=numBr($('iaCDia').value),mes=numBr($('iaCMes').value),cot=numBr($('iaCCot').value);
    if(dia==null||mes==null||cot==null){e.textContent='Confira os valores: use números (ex.: 1 ou 1,50).';return;}
    var b=document.querySelector('[data-j="config"]');b.disabled=true;
    try{
      if(ch){var r1=await _sb.rpc('saga_ia_chave_salvar',{p_chave:ch});if(r1.error)throw r1.error;}
      var r2=await _sb.rpc('saga_ia_config_salvar',{p_cfg:{modelo:$('iaCModelo').value,limite_dia_usd:dia,teto_mes_usd:mes,cotacao_usd:cot,ativo:$('iaCAtivo').checked}});
      if(r2.error)throw r2.error;
      S.sit=r2.data||S.sit;desenharGasto();fecharJanela();toast(ch?'Chave guardada e configuração salva.':'Configuração salva.','success');
      if(!S.sit.chave||!S.sit.ativo)mostrarAviso();else{$('iaAviso').hidden=true;$('iaCorpo').hidden=false;}
    }catch(err){e.textContent='Não foi possível salvar: '+erroTxt(err);}
    finally{b.disabled=false;$('iaCChave').value='';}
  }
  function hojeIso(dd){var d=new Date();d.setDate(d.getDate()-(dd||0));return d.toLocaleDateString('sv-SE',{timeZone:'America/Maceio'});}
  function janelaUso(){
    abrirJanela('<div class="md-cab"><h2 id="iaJTitulo">Uso e gastos do Saga IA</h2><p>Custo calculado pelos preços da Anthropic, em dólar, com a conversão aproximada em reais. '+(S.sit&&S.sit.admin?'Você vê o escritório inteiro.':'Você vê só o seu uso.')+'</p></div>'+
      '<div class="md-corpo"><div class="pills" role="group" aria-label="Período" id="iaUsoPer"><button class="pill active" type="button" data-per="0">Hoje</button><button class="pill" type="button" data-per="6">7 dias</button><button class="pill" type="button" data-per="mes">Este mês</button><button class="pill" type="button" data-per="29">30 dias</button></div><div id="iaUsoCorpo" class="ia-rodape">Carregando…</div></div>'+
      '<div class="md-rod"><button class="btn" type="button" data-j="fechar">Fechar</button></div>',true);
    lerUso('0');
  }
  async function lerUso(per){
    document.querySelectorAll('#iaUsoPer .pill').forEach(function(b){b.classList.toggle('active',b.dataset.per===per);});
    var de=per==='mes'?hojeIso(0).slice(0,8)+'01':hojeIso(Number(per));
    var el=$('iaUsoCorpo');
    var r=await _sb.rpc('saga_ia_uso_painel',{p_de:de,p_ate:hojeIso(0)});
    if(r.error){el.innerHTML='<div class="ia-erro">Não foi possível ler o uso: '+esc(erroTxt(r.error))+'</div>';return;}
    var d=r.data||{},t=d.total||{},c=Number(d.cotacao_usd||cot());
    var h='<div class="ia-nums"><div class="ia-num"><b>'+esc(t.perguntas||0)+'</b><span>perguntas</span></div><div class="ia-num"><b>'+esc(usd(t.custo_usd))+'</b><span>≈ '+esc(brl((t.custo_usd||0)*c))+'</span></div><div class="ia-num"><b>'+esc(Number((t.tokens_entrada||0)+(t.cache_lido||0)+(t.cache_gravado||0)).toLocaleString('pt-BR'))+'</b><span>tokens lidos</span></div><div class="ia-num"><b>'+esc(t.erros||0)+'</b><span>com erro ou recusa</span></div></div>';
    function tab(tit,lin,cols){if(!lin||!lin.length)return '';return '<div class="ia-sub">'+esc(tit)+'</div><table class="ia-tab"><thead><tr>'+cols.map(function(x){return '<th>'+esc(x)+'</th>';}).join('')+'</tr></thead><tbody>'+lin.join('')+'</tbody></table>';}
    h+=tab('Por pessoa',(d.por_pessoa||[]).map(function(p){return '<tr><td>'+esc(p.nome)+'</td><td class="n">'+esc(p.perguntas)+'</td><td class="n">'+esc(usd(p.custo_usd))+'</td><td class="n">'+esc(brl(p.custo_usd*c))+'</td></tr>';}),['Pessoa','Perguntas','US$','R$']);
    h+=tab('Por dia',(d.por_dia||[]).map(function(p){var x=String(p.dia).split('-');return '<tr><td>'+esc(x[2]+'/'+x[1])+'</td><td class="n">'+esc(p.perguntas)+'</td><td class="n">'+esc(usd(p.custo_usd))+'</td><td class="n">'+esc(brl(p.custo_usd*c))+'</td></tr>';}),['Dia','Perguntas','US$','R$']);
    h+=tab('Por modelo',(d.por_modelo||[]).map(function(p){return '<tr><td>'+esc(NOME_MODELO[p.modelo]||p.modelo||'?')+'</td><td class="n">'+esc(p.perguntas)+'</td><td class="n">'+esc(usd(p.custo_usd))+'</td><td class="n">'+esc(brl(p.custo_usd*c))+'</td></tr>';}),['Modelo','Perguntas','US$','R$']);
    h+=tab('Erros e recusas (os mais novos)',(d.erros||[]).map(function(p){return '<tr><td>'+esc(quando(p.quando))+'</td><td>'+esc(p.nome||'')+'</td><td>'+esc(p.situacao)+'</td><td>'+esc(p.erro||'')+'</td></tr>';}),['Quando','Pessoa','Situação','Motivo']);
    if(!t.perguntas)h+='<div class="ia-rodape">Nenhuma pergunta neste período.</div>';
    el.innerHTML=h;
  }

  function mostrarAviso(){
    var s=S.sit||{},el=$('iaAviso'),h='';
    if(!s.pode)h='<div class="ia-aviso"><b>Seu usuário ainda não usa o Saga IA.</b>Nesta fase de teste só algumas pessoas usam. Peça ao administrador para liberar a permissão "Usar o Saga IA" no Painel de permissões.</div>';
    else if(!s.chave)h='<div class="ia-aviso"><b>Falta a chave da API.</b>'+(s.admin?'Clique em "Configurar" (no alto, à direita) e cole a chave criada no console da Anthropic.':'O administrador ainda não guardou a chave da API. Assim que ele guardar, o Saga IA funciona aqui.')+'</div>';
    else if(!s.ativo)h='<div class="ia-aviso"><b>O Saga IA está desligado.</b>'+(s.admin?'Ligue em "Configurar".':'O administrador desligou por enquanto.')+'</div>';
    el.innerHTML=h;el.hidden=!h;$('iaCorpo').hidden=!!h;
  }

  function ligar(){
    if(PAINEL)$('iaTexto').setAttribute('placeholder','Pergunte ou peça algo… (Enter envia)');
    $('iaEnviar').addEventListener('click',function(){enviar();});
    $('iaAnexar').addEventListener('click',function(){$('iaArquivo').click();});
    $('iaArquivo').addEventListener('change',function(){var f=this.files;adicionarArquivos(f).then(function(){});this.value='';});
    $('iaAnexos').addEventListener('click',function(e){var b=e.target.closest('[data-anx-tirar]');if(!b)return;S.anexos=S.anexos.filter(function(a){return a.id!==b.dataset.anxTirar;});desenharAnexos();});
    $('iaTexto').addEventListener('paste',function(e){var it=(e.clipboardData&&e.clipboardData.files)||[];if(it.length){e.preventDefault();adicionarArquivos(it);}});
    var chat=document.querySelector('.ia-chat');
    chat.addEventListener('dragover',function(e){if(e.dataTransfer&&Array.prototype.indexOf.call(e.dataTransfer.types||[],'Files')>=0){e.preventDefault();chat.classList.add('soltar');}});
    chat.addEventListener('dragleave',function(e){if(!chat.contains(e.relatedTarget))chat.classList.remove('soltar');});
    chat.addEventListener('drop',function(e){if(!e.dataTransfer||!e.dataTransfer.files||!e.dataTransfer.files.length)return;e.preventDefault();chat.classList.remove('soltar');adicionarArquivos(e.dataTransfer.files);});
    $('iaConvBtn').addEventListener('click',function(){var l=$('iaLado'),ab=!l.classList.contains('aberto-painel');l.classList.toggle('aberto-painel',ab);this.setAttribute('aria-expanded',ab?'true':'false');});
    var ta=$('iaTexto');
    ta.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();enviar();}});
    ta.addEventListener('input',ajustarAltura);
    $('iaNova').addEventListener('click',novaConversa);
    $('iaLista').addEventListener('click',function(e){var b=e.target.closest('[data-conv]');if(b)abrirConversa(b.dataset.conv);});
    $('iaMsgs').addEventListener('click',function(e){
      var b=e.target.closest('[data-sug]');if(b){enviar(b.dataset.sug);return;}
      var d=e.target.closest('[data-decidir]');if(d){var c=d.closest('[data-prop]');if(c)decidir(c.dataset.prop,d.dataset.decidir);}
    });
    var tm=null;$('iaBusca').addEventListener('input',function(){clearTimeout(tm);var v=this.value;tm=setTimeout(function(){S.busca=v.trim();carregarConversas();},300);});
    $('iaArqBtn').addEventListener('click',function(){S.arquivadas=!S.arquivadas;carregarConversas();});
    $('iaRenomear').addEventListener('click',renomear);
    $('iaArquivar').addEventListener('click',arquivar);
    $('iaConfigBtn').addEventListener('click',janelaConfig);
    $('iaUsoBtn').addEventListener('click',janelaUso);
    $('iaLado').addEventListener('click',function(e){if(window.innerWidth<=900&&e.target===$('iaLado'))this.classList.toggle('fechado');});
    $('iaJanela').addEventListener('click',function(e){
      if(e.target===this){fecharJanela();return;}
      var b=e.target.closest('[data-j]');var p=e.target.closest('[data-per]');
      if(p){lerUso(p.dataset.per);return;}
      if(!b)return;
      if(b.dataset.j==='fechar')fecharJanela();
      else if(b.dataset.j==='renomear')salvarNome();
      else if(b.dataset.j==='config')salvarConfig();
    });
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&$('iaJanela').classList.contains('aberto')){fecharJanela();return;}
      // painel ao lado: Esc e Alt+I com o foco aqui dentro fecham o painel da tela de fora
      if(PAINEL&&(e.key==='Escape'||(e.altKey&&!e.ctrlKey&&(e.key==='i'||e.key==='I')))){try{if(window.parent&&window.parent.sagaPainelIA){e.preventDefault();window.parent.sagaPainelIA.fechar();}}catch(x){}}
    });
  }

  window.SagaIA={estado:function(){return S;},textoIA:textoIA,adicionarArquivos:adicionarArquivos};

  (async function(){
    if(window.SagaUI&&SagaUI.carregar)await SagaUI.carregar('saga_ia');
    var s=await _sb.auth.getSession();if(!s.data||!s.data.session){location.href='login_padrao_metalico.html';return;}
    ligar();
    try{await situacao();}
    catch(e){$('iaCarga').innerHTML='<div class="ia-erro">Não foi possível abrir o Saga IA: '+esc(erroTxt(e))+'</div>';return;}
    $('iaCarga').hidden=true;
    $('iaConfigBtn').hidden=!S.sit.admin;$('iaUsoBtn').hidden=!S.sit.pode&&!S.sit.admin;
    mostrarAviso();
    if(!$('iaCorpo').hidden){
      await carregarConversas();desenharCab();desenharMsgs();
      var q=null;try{q=new URLSearchParams(location.search).get('conversa');if(!q&&PAINEL)q=sessionStorage.getItem('saga-ia-painel-conv');}catch(e){}
      if(q)abrirConversa(q);else $('iaTexto').focus();
    }
  })();
})();
