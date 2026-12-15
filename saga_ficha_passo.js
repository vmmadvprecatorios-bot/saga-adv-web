/* SAGA · PRÓXIMO PASSO DO PROCESSO NA FICHA (09/12/2026, Dr. Victor, opção C; bloco 610).
   "Toda movimentação na ficha diz o que foi feito e qual o próximo passo."
   - Cartão "Próximo passo deste processo" no alto do módulo Processo: o passo vigente, prazo, quem faz, se virou tarefa,
     quem definiu e depois de quê; aviso amarelo "revisar" quando chegou intimação/andamento importante depois dele;
     botões "Feito · registrar o que foi feito", "Mudar o próximo passo" (só quem altera o processo) e "Histórico (N)".
   - Caixa "Comentários e histórico": o comentário é LIVRE (09/12/2026, Dr. Victor; bloco 611). Embaixo dele, a linha discreta
     "+ Próximo passo e tarefa (opcional)" abre e fecha (sagaRecolher) Próximo passo, prazo, quem faz, "Criar a tarefa com esse prazo",
     "Aguardando o tribunal" e "Continua o mesmo". Fechada ou vazia: grava só o comentário, pelo caminho de sempre.
   - Janela "Registrar a movimentação" (no meio da tela): só pelos botões do cartão ("Feito · registrar", "Mudar o próximo passo").
     Desde 10/12 (Dr. Victor) NÃO abre sozinha depois de mudar a situação, a fase, contato, tarefa ou intimação.
   - O que tem próximo passo grava pela processo_passo_registrar (o banco confere permissão e trava); erro sempre à vista.
   - Sem o bloco 610 no banco, o cartão some e a ficha segue como antes (a caixa de comentário volta ao normal).
   Usa o que a ficha já tem: _sb, state, perms, getActiveProcess, showToast, openModal/closeModal, carregarDetalhesProcesso,
   renderActiveProcess, salvarSituacaoAcao, mudarFaseProcesso, concluirTarefa, concluirIntimacaoFicha, submitComment. */
(function(){
  'use strict';
  if(window.SagaFichaPasso)return;
  var esc=function(v){return window.sagaEsc?window.sagaEsc(v==null?'':String(v)):String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');};
  var erroTxt=function(e){return window.sagaErroBanco?window.sagaErroBanco(e):((e&&e.message)||String(e||'erro'));};
  var S={cache:{},pedido:0,desligado:false,histAberto:false,erro:'',janelaCtx:null};
  var sb=function(){return window._sb||(typeof _sb!=='undefined'?_sb:null);};
  var proc=function(){try{return getActiveProcess();}catch(e){return null;}};
  var hoje=function(){var d=new Date(),p=function(n){return String(n).padStart(2,'0');};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());};
  var maisDias=function(n){var d=new Date();d.setDate(d.getDate()+n);var p=function(x){return String(x).padStart(2,'0');};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());};
  var dm=function(iso){if(!iso)return '';var s=String(iso).slice(0,10).split('-');return s.length===3?s[2]+'/'+s[1]:'';};
  var dmHora=function(iso){var d=new Date(iso);if(isNaN(d))return '';var p=function(n){return String(n).padStart(2,'0');};return p(d.getDate())+'/'+p(d.getMonth()+1);};
  var primeiro=function(n){if(!n)return '';return window.sagaNomeExibicao?window.sagaNomeExibicao(n):String(n).split(' ')[0];};
  function diasUteisAte(iso){
    if(!iso)return null;var a=new Date(hoje()+'T12:00:00'),b=new Date(String(iso).slice(0,10)+'T12:00:00');if(isNaN(b))return null;
    var sinal=b>=a?1:-1,n=0,d=new Date(a);while((sinal>0?d<b:d>b)){d.setDate(d.getDate()+sinal);var w=d.getDay();if(w!==0&&w!==6)n+=sinal;}return n;
  }
  function prazoChip(iso){
    if(!iso)return '';var n=diasUteisAte(iso),cls=n==null?'':n<0?'pp-ruim':n<=3?'pp-at':'';
    var t=n==null?'':n<0?' · atrasado '+(-n)+(n===-1?' dia útil':' dias úteis'):n===0?' · é hoje':' · faltam '+n+(n===1?' dia útil':' dias úteis');
    return '<span class="pp-chip '+cls+'">até '+esc(dm(iso))+esc(t)+'</span>';
  }

  /* ---------- estilo (só variáveis do tema) ---------- */
  function css(){
    if(document.getElementById('ppEstilo'))return;
    var s=document.createElement('style');s.id='ppEstilo';
    s.textContent=[
      '#ppCartao{margin:0 0 12px}',
      '.pp-card{border:1px solid var(--border);border-left:4px solid var(--gold);border-radius:12px;padding:12px 14px;background:var(--panel);display:grid;gap:6px;min-width:0}',
      '.pp-card.pp-vazio{border-left-color:var(--muted)}.pp-card.pp-revisar{border-left-color:var(--warning)}',
      '.pp-rot{font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--gold);font-weight:700;display:flex;gap:8px;align-items:center;flex-wrap:wrap}',
      '.pp-card.pp-vazio .pp-rot{color:var(--muted)}',
      '.pp-txt{font-size:14px;color:var(--text);font-weight:600;line-height:1.45;overflow-wrap:anywhere}',
      '.pp-meta{font-size:11.5px;color:var(--muted);display:flex;flex-wrap:wrap;gap:5px 10px;align-items:center;font-weight:500}',
      '.pp-chip{border:1px solid var(--border);border-radius:999px;padding:1px 8px;font-size:11px;color:var(--text);white-space:nowrap}',
      '.pp-chip.pp-ok{border-color:color-mix(in srgb,var(--success) 60%,var(--border))}',
      '.pp-chip.pp-at{border-color:color-mix(in srgb,var(--warning) 70%,var(--border));color:color-mix(in srgb,var(--warning) 62%,var(--text))}',
      '.pp-chip.pp-ruim{border-color:color-mix(in srgb,var(--danger) 70%,var(--border));color:color-mix(in srgb,var(--danger) 62%,var(--text))}',
      '.pp-aviso{border-radius:9px;padding:7px 10px;font-size:12px;background:color-mix(in srgb,var(--warning) 14%,var(--panel));border:1px solid color-mix(in srgb,var(--warning) 45%,var(--border));color:var(--text)}',
      '.pp-erro{border-radius:9px;padding:7px 10px;font-size:12px;background:color-mix(in srgb,var(--danger) 12%,var(--panel));border:1px solid color-mix(in srgb,var(--danger) 45%,var(--border));color:var(--text)}',
      '.pp-bts{display:flex;gap:4px;flex-wrap:wrap}','.pp-bts button{font-size:12.5px}','.pp-bts .pp-b-feito{color:var(--gold);font-weight:500}',
      '.pp-hist{display:grid;gap:6px;font-size:11.5px;color:var(--muted);border-top:1px dashed var(--border);padding-top:8px}',
      '.pp-hist[hidden],#ppCartao[hidden]{display:none}','.pp-hist-item{display:grid;gap:2px}.pp-hist-item b{color:var(--text);font-weight:600}',
      '.pp-comp{display:grid;gap:7px;margin:8px 0 4px;min-width:0}',
      '.pp-comp .pp-l,.pp-jan-l{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:700}',
      '.pp-lin{display:flex;gap:8px 12px;flex-wrap:wrap;align-items:center;min-width:0}',
      '.pp-lin .form-field{margin:0}',
      '.pp-ck{display:inline-flex;gap:6px;align-items:center;font-size:12px;color:var(--text);cursor:pointer}',
      '.pp-comp input[type=text],.pp-jan input[type=text],.pp-jan textarea{width:100%;box-sizing:border-box}',
      '.pp-jan textarea{min-height:64px;resize:vertical}',
      '.pp-jan .pp-antes{font-size:12px;color:var(--muted);border-left:3px solid var(--border);padding-left:8px}',
      '.pp-atalho{font-size:12px;color:var(--gold)}','.pp-jan .pp-antes{margin:0 0 10px}',
      '#ppJanela .modal{max-width:560px;max-height:100%;display:flex;flex-direction:column}#ppJanela .modal-body{overflow-y:auto}',
      '.pp-abre{justify-self:start;font-size:12.5px;color:var(--muted);font-weight:500;display:inline-flex;gap:6px;align-items:center}',
      '.pp-abre[aria-expanded="true"]{color:var(--gold)}.pp-abre .pp-mais{display:inline-block;transition:transform .3s cubic-bezier(.22,.78,.25,1)}',
      '.pp-abre[aria-expanded="true"] .pp-mais{transform:rotate(45deg)}html[data-saga-movimento="reduzido"] .pp-abre .pp-mais{transition:none}',
      '.pp-corpo{display:grid;gap:7px;min-width:0}.pp-corpo[hidden]{display:none}',
      '@media(max-width:700px){.pp-abre{min-height:40px}.pp-lin{flex-direction:column;align-items:stretch}.pp-lin .pp-ck{min-height:40px}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------- dados ---------- */
  async function buscar(pid){
    var c=sb();if(!c||!pid)return null;
    var r;try{r=await c.rpc('processo_passo',{p_processo:pid});}catch(e){r={error:e};}
    if(r.error){
      var m=(r.error.message||'')+(r.error.code||'');
      if(/processo_passo|PGRST202|42883/.test(m)){S.desligado=true;return null;}
      S.erro=erroTxt(r.error);return S.cache[pid]||null;
    }
    S.erro='';S.desligado=false;S.cache[pid]=r.data||null;return S.cache[pid];
  }
  function dados(){var p=proc();return p?S.cache[p.id]||null:null;}

  /* ---------- cartão ---------- */
  function alvoCartao(){
    var sum=document.getElementById('processStatusTags');if(!sum)return null;
    var c=document.getElementById('ppCartao');
    if(!c){c=document.createElement('div');c.id='ppCartao';c.setAttribute('aria-live','polite');sum.parentNode.insertBefore(c,sum);}
    return c;
  }
  function htmlCartao(d){
    if(S.desligado)return '';
    if(!d)return S.erro?'<div class="pp-erro">Não foi possível ler o próximo passo: '+esc(S.erro)+'</div>':'';
    var a=d.atual,h='';
    if(!a){
      var sug=d.sugestao;
      h='<div class="pp-card pp-vazio"><div class="pp-rot">➜ Próximo passo deste processo · ainda não definido</div>'+
        (sug&&sug.texto?'<div class="pp-txt">'+esc(sug.texto)+'</div><div class="pp-meta">'+(sug.prazo?prazoChip(sug.prazo):'')+(sug.resp_nome?'<span class="pp-chip">'+esc(primeiro(sug.resp_nome))+'</span>':'')+'<span>'+(sug.fonte==='tarefa'?'é a tarefa aberta deste processo':'veio do resumo do agente')+' (sugestão; confirme ao registrar)</span></div>':
          '<div class="pp-meta">'+'Se quiser, defina o próximo passo pelo "+ Próximo passo e tarefa (opcional)" da caixa de comentários ou pelo botão abaixo.'+'</div>');
    }else{
      var rev=!!a.revisar_desde;
      h='<div class="pp-card'+(rev?' pp-revisar':'')+'"><div class="pp-rot">➜ Próximo passo deste processo</div>'+
        '<div class="pp-txt">'+esc(a.proximo)+'</div>'+
        '<div class="pp-meta">'+(a.prazo?prazoChip(a.prazo):'')+(a.resp_nome?'<span class="pp-chip">'+esc(primeiro(a.resp_nome))+'</span>':'')+
          (a.tarefa_id?(a.tarefa_concluida?'<span class="pp-chip pp-ok">✓ tarefa concluída</span>':'<a class="pp-chip pp-ok" href="minhas_tarefas.html?tarefa='+encodeURIComponent(a.tarefa_id)+'">✓ virou tarefa ↗</a>'):'')+
          '<span>definido por '+esc(primeiro(a.autor_nome)||'—')+' em '+esc(dmHora(a.criado_em))+(a.feito?', depois de: "'+esc(String(a.feito).slice(0,110))+(String(a.feito).length>110?'…':'')+'"':'')+'</span></div>'+
        (rev?'<div class="pp-aviso"><b>'+esc(a.revisar_motivo||'Chegou novidade')+'</b> depois deste próximo passo. Confira se ele continua valendo.</div>':'');
    }
    var bts='<div class="pp-bts">';
    if(d.pode_comentar)bts+='<button type="button" class="pp-b-feito" data-pp="feito">Feito · registrar o que foi feito</button>';
    if(d.pode_mudar)bts+='<button type="button" data-pp="mudar">'+(a?'Mudar o próximo passo':'Definir o próximo passo')+'</button>';
    if(d.historico&&d.historico.length)bts+='<button type="button" data-pp="hist" aria-expanded="'+S.histAberto+'">Histórico ('+d.historico.length+')</button>';
    bts+='</div>';
    var hist='';
    if(d.historico&&d.historico.length){
      hist='<div class="pp-hist" id="ppHist"'+(S.histAberto?'':' hidden')+'>'+d.historico.map(function(x){
        return '<div class="pp-hist-item"><span><b>'+esc(dmHora(x.criado_em))+' · '+esc(x.proximo)+'</b>'+(x.prazo?' · até '+esc(dm(x.prazo)):'')+'</span>'+
          '<span>definido por '+esc(primeiro(x.autor_nome)||'—')+(x.substituido_em?'; trocado em '+esc(dmHora(x.substituido_em))+(x.substituido_por_nome?' ('+esc(primeiro(x.substituido_por_nome))+')':''):'')+(x.tarefa_concluida?'; tarefa concluída':'')+'</span></div>';
      }).join('')+'</div>';
    }
    return h+bts+hist+'</div>';
  }
  function desenhar(){
    css();var c=alvoCartao();if(!c)return;
    var p=proc();if(!p||S.desligado){c.innerHTML='';c.hidden=true;return;}
    c.hidden=false;c.innerHTML=htmlCartao(dados());
    c.querySelectorAll('[data-pp]').forEach(function(b){b.addEventListener('click',function(){
      var k=b.dataset.pp;
      if(k==='hist'){S.histAberto=!S.histAberto;b.setAttribute('aria-expanded',String(S.histAberto));var hh=document.getElementById('ppHist');if(hh){if(window.sagaRecolher)window.sagaRecolher(hh,!S.histAberto);else hh.hidden=!S.histAberto;}return;}
      if(k==='feito')abrirJanela({origem:'ficha',titulo:'Registrar o que foi feito',sub:'Diga o que foi feito neste processo. O próximo passo é opcional.'});
      if(k==='mudar')abrirJanela({origem:'mudou',titulo:'Mudar o próximo passo',sub:'Só o próximo passo muda; não conta como movimentação do processo.',soProximo:true});
    });});
    desenharComposer();
  }
  async function atualizar(){
    var p=proc();if(!p)return;var meu=++S.pedido;
    desenhar();
    await buscar(p.id);
    if(meu!==S.pedido)return;
    desenhar();
  }

  /* ---------- campos da caixa de comentário ---------- */
  function opcoesResp(sel){
    var lista=[];try{lista=(state.responsaveis||[]).filter(function(u){return u.ativo!==false;});}catch(e){}
    // 14/12 (COLABORADOR DESLIGADO): responsável que saiu não é escolhido sozinho; a pessoa escolhe quem faz
    var vazio=sel&&!lista.some(function(u){return u.id===sel;})?'<option value="" selected>Escolha quem faz</option>':'';
    return vazio+lista.map(function(u){return '<option value="'+esc(u.id)+'"'+(u.id===sel?' selected':'')+'>'+esc(u.nome_completo||'')+'</option>';}).join('');
  }
  function respPadrao(){var p=proc(),eu=null;try{eu=state.usuario.internoId;}catch(e){}return (p&&p.responsavelId)||eu||'';}
  function htmlCampos(pref,d,o){
    o=o||{};var a=d&&d.atual;
    var aberto=!!o.aberto;
    return '<div class="pp-comp" data-pp-campos="'+pref+'">'+
      (o.semBotao?'':'<button type="button" class="pp-abre" id="'+pref+'Abre" aria-expanded="'+aberto+'" aria-controls="'+pref+'Corpo"><span class="pp-mais" aria-hidden="true">+</span> Próximo passo e tarefa (opcional)</button>')+
      '<div class="pp-corpo" id="'+pref+'Corpo"'+(aberto?'':' hidden')+'>'+
      '<label class="pp-l" for="'+pref+'Prox">Próximo passo</label>'+
      '<input type="text" id="'+pref+'Prox" maxlength="1000" autocomplete="off" placeholder="O que vem agora? Ex.: cobrar o contracheque e fazer o cálculo">'+
      '<div class="pp-lin"><div class="form-field"><label class="pp-l" for="'+pref+'Prazo">Prazo</label><input type="date" id="'+pref+'Prazo" min="'+hoje()+'"></div>'+
      '<div class="form-field"><label class="pp-l" for="'+pref+'Resp">Quem faz</label><select id="'+pref+'Resp">'+opcoesResp(respPadrao())+'</select></div>'+
      (d&&d.pode_tarefa?'<label class="pp-ck"><input type="checkbox" id="'+pref+'Tarefa"> Criar a tarefa com esse prazo</label>':'')+'</div>'+
      '<div class="pp-lin"><button type="button" class="pp-atalho" data-pp-aguardar="'+pref+'" title="Preenche: aguardando o tribunal, conferir em 30 dias">⏳ Aguardando o tribunal · conferir em 30 dias</button>'+
      (a?'<label class="pp-ck"><input type="checkbox" id="'+pref+'Continua"> O próximo passo continua o mesmo ('+esc(String(a.proximo).slice(0,60))+(String(a.proximo).length>60?'…':'')+')</label>':'')+'</div></div>'+
      (o.concluirTarefa?'<label class="pp-ck"><input type="checkbox" id="'+pref+'ConcluirTarefa" checked> Concluir também a tarefa "'+esc(o.concluirTarefa.titulo)+'"</label>':'')+
      '</div>';
  }
  function ligarCampos(pref){
    var prazo=document.getElementById(pref+'Prazo'),tar=document.getElementById(pref+'Tarefa'),cont=document.getElementById(pref+'Continua'),prox=document.getElementById(pref+'Prox');
    if(prazo&&tar){var marcar=function(){if(prazo.value&&!tar.dataset.mexeu)tar.checked=true;if(!prazo.value&&!tar.dataset.mexeu)tar.checked=false;};prazo.addEventListener('change',marcar);prazo.addEventListener('input',marcar);tar.addEventListener('change',function(){tar.dataset.mexeu='1';});}
    if(cont&&prox){cont.addEventListener('change',function(){prox.disabled=cont.checked;if(prazo)prazo.disabled=cont.checked;if(tar)tar.disabled=cont.checked;});}
    var abre=document.getElementById(pref+'Abre'),corpo=document.getElementById(pref+'Corpo');
    if(abre&&corpo)abre.addEventListener('click',function(){
      var abrir=corpo.hidden;abre.setAttribute('aria-expanded',String(abrir));
      if(window.sagaRecolher)window.sagaRecolher(corpo,!abrir);else corpo.hidden=!abrir;
      if(abrir&&prox)setTimeout(function(){try{prox.focus({preventScroll:true});}catch(e){}},60);
    });
    var ag=document.querySelector('[data-pp-aguardar="'+pref+'"]');
    if(ag)ag.addEventListener('click',function(){if(cont&&cont.checked){cont.checked=false;cont.dispatchEvent(new Event('change'));}
      if(prox)prox.value='Aguardando o tribunal; conferir o andamento';if(prazo){prazo.value=maisDias(30);prazo.dispatchEvent(new Event('input',{bubbles:true}));prazo.dispatchEvent(new Event('change',{bubbles:true}));}
      if(tar&&!tar.dataset.mexeu)tar.checked=true;});
  }
  function lerCampos(pref){
    var g=function(id){return document.getElementById(pref+id);};
    var cont=g('Continua'),tar=g('Tarefa'),ct=g('ConcluirTarefa'),corpo=g('Corpo');
    if(corpo&&corpo.hidden)return {proximo:'',prazo:null,resp:null,criarTarefa:false,continua:false,concluirTarefa:!!(ct&&ct.checked),fechado:true};
    return {proximo:g('Prox')?g('Prox').value.trim():'',prazo:g('Prazo')&&g('Prazo').value?g('Prazo').value:null,
      resp:g('Resp')&&g('Resp').value?g('Resp').value:null,criarTarefa:!!(tar&&tar.checked&&!tar.disabled),continua:!!(cont&&cont.checked),concluirTarefa:!!(ct&&ct.checked)};
  }
  function desenharComposer(){
    var wrap=document.querySelector('.input-comentario-wrap'),input=document.getElementById('commentInput');if(!wrap||!input)return;
    var velho=wrap.querySelector('[data-pp-campos="ppC"]');
    var d=dados();
    if(S.desligado||!d){if(velho)velho.remove();return;}
    var chave=(proc()||{}).id+'|'+(d.atual?d.atual.id:'')+'|'+d.exige;
    if(velho&&velho.dataset.chave===chave)return;
    var guard=velho?lerCampos('ppC'):null;
    if(velho)velho.remove();
    var acoes=wrap.querySelector('.acoes-comentario');
    var div=document.createElement('div');div.innerHTML=htmlCampos('ppC',d);var el=div.firstChild;el.dataset.chave=chave;
    wrap.insertBefore(el,acoes||null);
    ligarCampos('ppC');
    if(guard&&guard.proximo&&document.getElementById('ppCProx'))document.getElementById('ppCProx').value=guard.proximo;
    try{var ph='Escreva um comentário (ou o que foi feito)... use @ para marcar um colega';input.placeholder=ph;var ar=wrap.querySelector('.saga-editor-area');if(ar){ar.setAttribute('data-ph',ph);ar.setAttribute('aria-label','Comentário');}}catch(e){}
    var bt=document.getElementById('btnEnviarComentario');if(bt)bt.textContent='Registrar';
  }

  /* ---------- gravar ---------- */
  async function registrar(pid,feito,campos,extra){
    extra=extra||{};
    var args={p_processo:pid,p_feito:feito||null,p_proximo:campos.continua?null:(campos.proximo||null),p_prazo:campos.continua?null:campos.prazo,
      p_responsavel:campos.continua?null:campos.resp,p_criar_tarefa:!campos.continua&&campos.criarTarefa,p_origem:extra.origem||'ficha',
      p_continua:campos.continua,p_auto_prefixo:extra.prefixo||null,p_concluir_tarefa:extra.concluirTarefaId||null};
    var r;try{r=await sb().rpc('processo_passo_registrar',args);}catch(e){r={error:e};}
    return r;
  }
  function validar(d,feito,campos,soProximo){
    if(soProximo&&!campos.proximo)return 'Escreva o próximo passo.';
    if(!soProximo&&!feito)return 'Escreva o que foi feito.';
    if(campos.criarTarefa&&!campos.prazo)return 'Para criar a tarefa, escolha o prazo.';
    if(campos.prazo&&!campos.proximo&&!campos.continua)return 'Escreva o próximo passo (ou apague o prazo).';
    return '';
  }
  async function depois(pid){
    try{await carregarDetalhesProcesso(pid);renderActiveProcess();}catch(e){}
    await atualizar();
  }

  /* caixa de comentário: vira "o que foi feito" + próximo passo */
  var submitOriginal=null;
  async function submitComNovo(){
    var d=dados();var p=proc();
    if(S.desligado||!d||!p||!document.querySelector('[data-pp-campos="ppC"]'))return submitOriginal.apply(this,arguments);
    var input=document.getElementById('commentInput'),texto=input?input.value.trim():'';
    var campos=lerCampos('ppC');
    if(texto&&!campos.proximo&&!campos.continua&&!campos.prazo&&submitOriginal){
      // 611: só o comentário, do jeito de sempre (sem "Feito:" e sem próximo passo)
      var ok0=await submitOriginal.apply(this,arguments);
      if(ok0===true){try{if(input._sagaTexto&&input._sagaTexto.limpar)input._sagaTexto.limpar();}catch(e){}fecharComposer();}
      return ok0;
    }
    if(!texto&&campos.proximo&&d.pode_mudar){/* só o próximo passo */}
    else{var msg=validar(d,texto,campos,false);if(msg){showToast(msg,'warning');var f=!texto?input:document.getElementById('ppCProx');if(f)f.focus();return false;}}
    var marcados=window.SagaMencoes&&input?SagaMencoes.marcados(input):[];
    var bt=document.getElementById('btnEnviarComentario');if(bt)bt.disabled=true;
    try{
      var r=await registrar(p.id,texto,campos,{origem:texto?'ficha':'mudou'});
      if(r.error){showToast('Não foi possível registrar: '+esc(erroTxt(r.error)),'error');return false;}
      if(marcados.length){var av=await sb().rpc('marcar_colegas',{p_tabela:'processos',p_registro_id:p.id,p_usuarios:marcados,p_trecho:texto});if(av.error)showToast('Registrado, mas não foi possível avisar os colegas: '+esc(erroTxt(av.error)),'warning');}
      if(input){input.value='';try{if(input._sagaTexto&&input._sagaTexto.limpar)input._sagaTexto.limpar();}catch(e){}}
      var c=document.querySelector('[data-pp-campos="ppC"]');if(c)c.remove();
      await depois(p.id);
      showToast(campos.continua||!campos.proximo?'Registrado.':'Registrado: o próximo passo foi atualizado'+(r.data&&r.data.tarefa_id?' e a tarefa foi criada.':'.'),'success');
      return true;
    }finally{if(bt)bt.disabled=false;}
  }

  function fecharComposer(){
    var corpo=document.getElementById('ppCCorpo'),abre=document.getElementById('ppCAbre');
    ['ppCProx','ppCPrazo'].forEach(function(id){var e=document.getElementById(id);if(e)e.value='';});
    var ct=document.getElementById('ppCContinua');if(ct&&ct.checked){ct.checked=false;ct.dispatchEvent(new Event('change'));}
    var tr=document.getElementById('ppCTarefa');if(tr){tr.checked=false;delete tr.dataset.mexeu;}
    if(corpo&&!corpo.hidden){if(abre)abre.setAttribute('aria-expanded','false');if(window.sagaRecolher)window.sagaRecolher(corpo,true);else corpo.hidden=true;}
  }

  /* ---------- janela "Registrar a movimentação" ---------- */
  function garantirJanela(){
    var j=document.getElementById('ppJanela');if(j)return j;
    j=document.createElement('div');j.className='modal-overlay';j.id='ppJanela';j.setAttribute('role','dialog');j.setAttribute('aria-modal','true');j.setAttribute('aria-labelledby','ppJanTitulo');
    j.innerHTML='<div class="modal pp-jan"><div class="modal-head"><div class="modal-title-stack"><h3 id="ppJanTitulo">Registrar a movimentação</h3><p id="ppJanSub"></p></div><button class="modal-close" type="button" id="ppJanFechar" aria-label="Fechar">✕</button></div>'+
      '<div class="modal-body" id="ppJanCorpo"></div><div class="modal-foot"><button class="btn-secondary" type="button" id="ppJanPular">Pular desta vez</button><button class="btn-primary" type="button" id="ppJanSalvar">Salvar</button></div></div>';
    document.body.appendChild(j);
    j.addEventListener('click',function(ev){if(ev.target===j&&podeFechar())fecharJanela();});
    document.getElementById('ppJanFechar').addEventListener('click',function(){if(podeFechar())fecharJanela();});
    document.getElementById('ppJanPular').addEventListener('click',fecharJanela);
    document.getElementById('ppJanSalvar').addEventListener('click',salvarJanela);
    document.addEventListener('keydown',function(ev){if(ev.key==='Escape'&&j.classList.contains('open')&&podeFechar()){ev.stopPropagation();fecharJanela();}},true);
    return j;
  }
  function podeFechar(){return true;}
  function fecharJanela(){var j=document.getElementById('ppJanela');if(j)j.classList.remove('open');S.janelaCtx=null;}
  async function abrirJanela(ctx){
    var p=proc();if(!p)return;
    ctx=ctx||{};ctx.pid=p.id;
    await buscar(p.id);var d=dados();
    if(S.desligado||!d)return;
    if(!d.pode_comentar)return;
    if(ctx.soProximo&&!d.pode_mudar){showToast('Só quem pode alterar este processo muda o próximo passo.','warning');return;}
    ctx.obrigatorio=false; // 611: o próximo passo é opcional; a janela sempre fecha
    var tar=d.atual&&d.atual.tarefa_id&&!d.atual.tarefa_concluida&&ctx.origem==='ficha'?{id:d.atual.tarefa_id,titulo:d.atual.tarefa_titulo||d.atual.proximo}:null;
    ctx.tarefaVigente=tar;
    S.janelaCtx=ctx;
    var j=garantirJanela();
    document.getElementById('ppJanTitulo').textContent=ctx.titulo||'Registrar a movimentação';
    document.getElementById('ppJanSub').innerHTML=ctx.subHtml||esc(ctx.sub||'Diga o que foi feito. O próximo passo é opcional.');
    var corpo='';
    if(d.atual)corpo+='<p class="pp-antes">Próximo passo até agora: <b>'+esc(d.atual.proximo)+'</b>'+(d.atual.prazo?' · até '+esc(dm(d.atual.prazo)):'')+'</p>';
    if(!ctx.soProximo)corpo+='<div class="form-field"><label class="pp-jan-l" for="ppJFeito">O que foi feito</label><textarea id="ppJFeito" maxlength="4000">'+esc(ctx.feito||'')+'</textarea></div>';
    corpo+=htmlCampos('ppJ',d,{concluirTarefa:tar,aberto:!!ctx.soProximo,semBotao:!!ctx.soProximo});
    corpo+='<div class="pp-erro" id="ppJErro" role="alert" hidden></div>';
    document.getElementById('ppJanCorpo').innerHTML=corpo;
    ligarCampos('ppJ');
    if(ctx.soProximo){var cc=document.getElementById('ppJContinua');if(cc)cc.closest('label').remove();}
    document.getElementById('ppJanPular').hidden=ctx.obrigatorio;
    document.getElementById('ppJanPular').textContent=(ctx.origem==='ficha'||ctx.origem==='mudou')?'Cancelar':'Pular desta vez';
    document.getElementById('ppJanFechar').hidden=ctx.obrigatorio;
    document.getElementById('ppJanSalvar').disabled=false;
    j.classList.add('open');
    setTimeout(function(){var f=document.getElementById(ctx.soProximo?'ppJProx':'ppJFeito');if(f)f.focus();},60);
  }
  async function salvarJanela(){
    var ctx=S.janelaCtx;if(!ctx)return;var d=dados();
    var feito=ctx.soProximo?'':((document.getElementById('ppJFeito')||{}).value||'').trim();
    var campos=lerCampos('ppJ');
    var erro=document.getElementById('ppJErro');erro.hidden=true;
    var msg=validar(d,feito,campos,!!ctx.soProximo);
    if(msg){erro.textContent=msg;erro.hidden=false;return;}
    var b=document.getElementById('ppJanSalvar');b.disabled=true;
    var r=await registrar(ctx.pid,feito,campos,{origem:ctx.origem,prefixo:ctx.prefixo,concluirTarefaId:ctx.tarefaVigente&&campos.concluirTarefa?ctx.tarefaVigente.id:null});
    b.disabled=false;
    if(r.error){
      ctx.falhou=true;erro.innerHTML='Não foi possível salvar: '+esc(erroTxt(r.error))+'. Corrija e tente de novo'+(ctx.obrigatorio?', ou feche e avise o administrador.':'.');erro.hidden=false;
      document.getElementById('ppJanFechar').hidden=false;return;
    }
    fecharJanela();
    await depois(ctx.pid);
    showToast('Registrado na ficha'+(r.data&&r.data.tarefa_id?': a tarefa do próximo passo foi criada.':'.'),'success');
  }

  /* ---------- ganchos nas ações da ficha ---------- */
  function nomeSituacao(id){try{var s=(state.situacoesAcao||[]).find(function(x){return x.id===id;});return s?s.nome:'sem situação';}catch(e){return '';}}
  function embrulhar(nome,fn){
    var orig=window[nome];if(typeof orig!=='function'||orig.__pp)return;
    var novo=fn(orig);novo.__pp=true;window[nome]=novo;
  }
  function ligarGanchos(){
    embrulhar('submitComment',function(orig){submitOriginal=orig;return function(){return submitComNovo.apply(this,arguments);};});
    // o botão "Comentar" foi ligado antes deste arquivo, direto na função antiga: o clique passa por aqui primeiro
    var bt=document.getElementById('btnEnviarComentario');
    if(bt&&!bt.dataset.pp){bt.dataset.pp='1';bt.addEventListener('click',function(ev){
      if(S.desligado||!document.querySelector('[data-pp-campos="ppC"]'))return;
      ev.stopImmediatePropagation();ev.preventDefault();submitComNovo();
    },true);}
    // 10/12 (Dr. Victor): a janela NÃO abre mais sozinha depois de situação, fase, contato, tarefa ou intimação.
    // O registro fica na caixa de comentários (+ Próximo passo e tarefa) e nos botões do cartão. Religar: window.SAGA_PASSO_AUTO = true.
    if(window.SAGA_PASSO_AUTO===true){
    embrulhar('salvarSituacaoAcao',function(orig){return async function(pid,sid,texto){
      var ok=await orig.apply(this,arguments);
      if(ok===true&&pid){
        var t=(texto||'').trim();
        setTimeout(function(){abrirJanela(t?{origem:'contato',titulo:'Registrar a movimentação',sub:'Você registrou um contato com o cliente. Complete o que foi feito (o próximo passo é opcional).',feito:'Contato com o cliente: '+t,prefixo:'Contato com a cliente:'}
          :{origem:'situacao',titulo:'Registrar a movimentação',subHtml:'Você mudou a situação da ação para <b>'+esc(nomeSituacao(sid))+'</b>. Diga o que foi feito (o próximo passo é opcional).',feito:'Situação da ação: '+nomeSituacao(sid)+'.',prefixo:'Situação da ação:'});},280);
      }
      return ok;
    };});
    embrulhar('mudarFaseProcesso',function(orig){return async function(fase){
      var p=proc(),antes=p&&p.fase;
      var ret=await orig.apply(this,arguments);
      var dep=proc();
      if(dep&&antes!==dep.fase&&dep.fase===fase){var rot=fase==='juridico'?'Jurídico':'Captação';
        setTimeout(function(){abrirJanela({origem:'fase',titulo:'Registrar a movimentação',subHtml:'Você levou o processo para <b>'+rot+'</b>. Diga o que foi feito (o próximo passo é opcional).',feito:'Levei o processo para '+rot+'.'});},280);}
      return ret;
    };});
    embrulhar('concluirTarefa',function(orig){return async function(id){
      var p=proc(),t=p&&(p.tarefas||[]).find(function(x){return x.id===id;}),tit=t&&t.titulo;
      var ok=await orig.apply(this,arguments);
      if(ok===true&&tit)setTimeout(function(){abrirJanela({origem:'tarefa',titulo:'Tarefa concluída: e agora?',subHtml:'Você concluiu a tarefa <b>'+esc(tit)+'</b>. Diga o que foi feito (o próximo passo é opcional).',feito:'Concluí a tarefa "'+tit+'".',prefixo:'Tarefa concluída: "'+tit+'"'});},300);
      return ok;
    };});
    embrulhar('concluirIntimacaoFicha',function(orig){return async function(id){
      var p=proc(),it=p&&(p.intimacoes||[]).find(function(x){return x.id===id;});
      var ok=await orig.apply(this,arguments);
      if(ok===true){var nome=it?((it.tipo_documento||'intimação')+(it.data_disponibilizacao?' de '+dm(it.data_disponibilizacao):'')):'intimação';
        setTimeout(function(){abrirJanela({origem:'intimacao',titulo:'Intimação tratada: e agora?',subHtml:'Você concluiu a intimação <b>'+esc(nome)+'</b>. Diga o que foi feito (o próximo passo é opcional).',feito:'Tratei a intimação ('+nome+').'});},300);}
      return ok;
    };});
    }
    embrulhar('renderActiveProcess',function(orig){return function(){var r=orig.apply(this,arguments);try{var p=proc();if(p&&S.ultimo!==p.id){S.ultimo=p.id;S.histAberto=false;atualizar();}else desenhar();}catch(e){}return r;};});
  }

  window.SagaFichaPasso={atualizar:atualizar,desenhar:desenhar,abrir:abrirJanela,_S:S};
  function iniciar(){ligarGanchos();if(proc())atualizar();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
})();
