/* SAGA · NOTIFICAÇÕES NESTE APARELHO (bloco 590, 08/12/2026, Dr. Victor: SAGA como aplicativo com notificações).
   Carregado por 1 linha no fim do configuracoes_padrao_metalico.html. Põe o quadro em Preferências > Avisos e sons:
   Ativar (pede a permissão no PRÓPRIO toque, exigência do iPhone), Enviar um teste para mim, os aparelhos da pessoa
   (Desligar não apaga) e QUAIS avisos ela quer no aparelho (padrão: os mesmos do sino). iPhone fora do app instalado:
   passo a passo de instalar pelo Safari. Erros à vista com o motivo. E o cartão "Notificações nos aparelhos" na
   Saúde do sistema (só o administrador geral). Funções do banco: push_* (SECURITY DEFINER, só a própria pessoa). */
(function(){
  'use strict';
  if(window.SagaPush)return;
  // os mesmos grupos do sino (GRUPOS_NOTIF do saga_ui.js e _push_grupo do banco)
  var GRUPOS=[['chat','Chat'],['tarefas','Tarefas'],['agenda','Agenda'],['mencao','Menções'],['intimacoes','Intimações'],
    ['andamentos','Andamentos do CNJ'],['agentes','Para aprovar'],['pedidos_claude','Pedidos do Saga IA'],['captacao','Captação'],
    ['parados','Processos parados e retornos'],['relatorios','Relatórios'],['buscas','Pedidos de busca'],['notas','Notas'],
    ['marketing','Marketing'],['site_contatos','Contatos do site'],['teses','Teses e radar'],['ponto','Ponto'],['pagamentos','Pagamentos'],['premios','Prêmio da Captação'],
    ['sugestoes','Sugestões de melhoria'],['disparos','Disparos de e-mail'],['acessos_pedido','Pedidos de entrada'],
    ['acessos','Entradas no sistema'],['seguranca','Segurança'],['saude','Saúde do sistema'],['armazenamento','Armazenamento'],['outros','Outros avisos']];
  var S={sub:null,aparelhos:[],prefs:null,ocupado:false};
  function e(v){return window.sagaEsc?window.sagaEsc(v):String(v==null?'':v).replace(/[&<>"'`]/g,function(c){return '&#'+c.charCodeAt(0)+';';});}
  function erroTxt(x){return window.sagaErroBanco?window.sagaErroBanco(x):(x&&x.message)||String(x);}
  function sb(){return window._sb;}
  var UA=navigator.userAgent||'';
  var ehIOS=/iPhone|iPad|iPod/.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  function noApp(){try{return navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;}catch(x){return false;}}
  function suporta(){return 'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&window.isSecureContext;}
  function nomeAparelho(){
    var d=(typeof window.descreverAparelho==='function')?window.descreverAparelho(UA).nome:(ehIOS?'iPhone':'Aparelho');
    return d+(noApp()?' · app instalado':'');
  }
  function b64uParaBytes(s){s=String(s).replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';var b=atob(s),o=new Uint8Array(b.length);for(var i=0;i<b.length;i++)o[i]=b.charCodeAt(i);return o;}
  function quando(iso){if(!iso)return '—';var d=new Date(iso);return d.toLocaleDateString('pt-BR')+' às '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});}

  function montar(){
    var sec=document.getElementById('aba-preferencias');if(!sec||document.getElementById('pushPainel'))return;
    var ref=document.getElementById('prAvisos');ref=ref&&ref.closest('.panel');
    var div=document.createElement('div');div.className='panel';div.id='pushPainel';div.setAttribute('data-pr','avisos');
    div.innerHTML='<style>#pushPainel [hidden]{display:none!important}</style><div class="panel-title">Notificações neste aparelho</div>'+
      '<div class="panel-sub">Os avisos do sino chegam também no celular ou no computador, <b>mesmo com o SAGA fechado</b>. Vale para cada aparelho: ligue em cada um que você usa.</div>'+
      '<div id="pushSituacao" aria-live="polite"></div>'+
      '<div class="push-botoes" style="display:flex;flex-wrap:wrap;gap:8px;margin:12px 0">'+
        '<button type="button" class="btn-primary" id="pushAtivar">Ativar</button>'+
        '<button type="button" class="btn-secondary" id="pushTeste">Enviar um teste para mim</button>'+
        '<button type="button" class="btn-secondary" id="pushDesligarEste" hidden>Desligar neste aparelho</button></div>'+
      '<div id="pushTesteRes" aria-live="polite"></div>'+
      '<div class="t" style="margin:16px 0 6px">Quais avisos chegam no aparelho</div>'+
      '<div class="seg" id="pushModo" role="radiogroup" aria-label="Quais avisos"><button type="button" data-modo="sino" role="radio">Os mesmos do sino</button><button type="button" data-modo="escolhidos" role="radio">Escolher</button></div>'+
      '<div id="pushGrupos" style="margin-top:8px"></div>'+
      '<div class="t" style="margin:16px 0 6px">Meus aparelhos</div><div id="pushAparelhos"><div class="s">Carregando…</div></div>';
    if(ref&&ref.parentNode)ref.parentNode.insertBefore(div,ref);else sec.appendChild(div);
    document.getElementById('pushAtivar').addEventListener('click',ativar);
    document.getElementById('pushTeste').addEventListener('click',teste);
    document.getElementById('pushDesligarEste').addEventListener('click',function(){desligarEste();});
    document.getElementById('pushModo').addEventListener('click',function(ev){var b=ev.target.closest('[data-modo]');if(b)salvarModo(b.getAttribute('data-modo'));});
    situacao();carregar();
  }

  function aviso(tipo,html){
    var cor=tipo==='erro'?'var(--danger)':tipo==='atencao'?'var(--warning)':tipo==='ok'?'var(--success)':'var(--muted)';
    return '<div class="push-aviso" data-sem-justificar style="border-left:3px solid '+cor+';padding:8px 12px;margin:8px 0;background:var(--panel-2);border-radius:8px;line-height:1.5">'+html+'</div>';
  }
  function passoIphone(){
    return aviso('atencao','<b>No iPhone, as notificações só funcionam com o SAGA instalado na Tela de Início</b> (iOS 16.4 ou mais novo):'+
      '<ol style="margin:6px 0 0 18px;padding:0"><li>Abra o SAGA no <b>Safari</b>.</li><li>Toque em <b>Compartilhar</b> (o quadrado com a seta para cima).</li>'+
      '<li>Toque em <b>Adicionar à Tela de Início</b> e depois em <b>Adicionar</b> (nome: SAGA).</li>'+
      '<li>Feche o Safari e abra o SAGA pelo <b>ícone novo</b> na Tela de Início; entre com seu login.</li>'+
      '<li>Volte aqui (Configurações › Preferências › Avisos e sons) e toque em <b>Ativar</b>; depois em <b>Permitir</b>.</li></ol>');
  }
  async function situacao(){
    var el=document.getElementById('pushSituacao'),bA=document.getElementById('pushAtivar'),bT=document.getElementById('pushTeste'),bD=document.getElementById('pushDesligarEste');
    if(!el)return;
    S.sub=null;
    bT.hidden=!S.aparelhos.some(function(a){return a.situacao==='ativa';});
    if(ehIOS&&!noApp()){el.innerHTML=passoIphone();bA.hidden=true;bD.hidden=true;return;}
    if(!suporta()){
      el.innerHTML=aviso('erro','<b>Este navegador não recebe notificações do SAGA</b> (sem suporte a notificações push'+(window.isSecureContext?'':' ou página sem https')+'). Use o Chrome, o Edge, o Firefox ou o Safari atualizados.');
      bA.hidden=true;bD.hidden=true;return;
    }
    var perm=Notification.permission;
    try{var reg=await navigator.serviceWorker.getRegistration('./');if(reg&&reg.pushManager)S.sub=await reg.pushManager.getSubscription();}catch(x){}
    if(perm==='denied'){
      el.innerHTML=aviso('erro','<b>As notificações do SAGA estão bloqueadas neste aparelho</b> (permissão negada). Para liberar: '+
        (ehIOS?'Ajustes do iPhone › Notificações › SAGA › Permitir Notificações.':'clique no cadeado ao lado do endereço do site › Notificações › Permitir; depois recarregue a página.')+
        ' Depois toque em Ativar de novo.');
      bA.hidden=false;bD.hidden=true;return;
    }
    var meu=S.sub&&S.aparelhos.filter(function(a){return a.este;})[0];
    if(S.sub&&perm==='granted'&&(!meu||meu.situacao==='ativa')){
      el.innerHTML=aviso('ok','<b>Ligadas neste aparelho</b> ('+e(nomeAparelho())+'). Os avisos chegam aqui mesmo com o SAGA fechado.');
      bA.hidden=true;bD.hidden=false;
    }else if(S.sub&&meu&&meu.situacao!=='ativa'){
      el.innerHTML=aviso('atencao','<b>Desligadas neste aparelho.</b> '+e(meu.motivo||'')+' Toque em Ativar para ligar de novo.');
      bA.hidden=false;bD.hidden=true;
    }else{
      el.innerHTML=aviso('','<b>Desligadas neste aparelho.</b> Toque em <b>Ativar</b> e depois em <b>Permitir</b> na pergunta do navegador.'+
        (!noApp()&&!ehIOS?' Dica: no computador, você pode instalar o SAGA como aplicativo pelo ícone de instalar na barra de endereço do Chrome ou do Edge.':''));
      bA.hidden=false;bD.hidden=true;
    }
  }

  async function ativar(){
    if(S.ocupado)return;
    var el=document.getElementById('pushSituacao'),bA=document.getElementById('pushAtivar');
    if(!suporta()){situacao();return;}
    S.ocupado=true;bA.disabled=true;bA.textContent='Ativando…';
    try{
      // a pergunta precisa sair do PRÓPRIO toque (iPhone): primeiro a permissão, depois o resto
      var perm=Notification.permission==='granted'?'granted':await Notification.requestPermission();
      if(perm!=='granted'){throw new Error(perm==='denied'?'Você tocou em "Não permitir" (ou as notificações estão bloqueadas neste aparelho). Veja acima como liberar.':'A pergunta do navegador foi fechada sem resposta: toque em Ativar de novo e escolha Permitir.');}
      var reg=await navigator.serviceWorker.register('sw.js',{scope:'./'});
      await navigator.serviceWorker.ready;
      var ch=await sb().rpc('push_chave_publica');
      if(ch.error)throw new Error('Não consegui ler a chave do SAGA: '+erroTxt(ch.error));
      if(!ch.data)throw new Error('As notificações ainda não foram preparadas no servidor (falta a chave). Avise o administrador.');
      var sub=await reg.pushManager.getSubscription();
      if(sub){
        // assinatura antiga de outra chave: troca
        var k=sub.options&&sub.options.applicationServerKey;
        if(k){var a=new Uint8Array(k),b=b64uParaBytes(ch.data),igual=a.length===b.length;for(var i=0;igual&&i<a.length;i++)if(a[i]!==b[i])igual=false;if(!igual){await sub.unsubscribe();sub=null;}}
      }
      if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64uParaBytes(ch.data)});
      var j=sub.toJSON();
      var r=await sb().rpc('push_assinar',{p_endpoint:j.endpoint,p_p256dh:j.keys&&j.keys.p256dh,p_auth:j.keys&&j.keys.auth,p_aparelho:nomeAparelho(),p_codigo:window.sagaAparelhoCodigo?String(window.sagaAparelhoCodigo()):null});
      if(r.error)throw new Error('O SAGA não guardou este aparelho: '+erroTxt(r.error));
      try{localStorage.setItem('saga-push-aparelho','1');}catch(x){}
      await carregar();
      document.getElementById('pushTesteRes').innerHTML=aviso('ok','Pronto: notificações ligadas. Toque em <b>Enviar um teste para mim</b> para conferir.');
    }catch(x){
      el.insertAdjacentHTML('beforeend',aviso('erro','<b>Não deu para ativar:</b> '+e(x&&x.message||x)+(x&&x.name&&!/^Error$/.test(x.name)?' (código '+e(x.name)+')':'')));
    }finally{S.ocupado=false;bA.disabled=false;bA.textContent='Ativar';}
  }

  async function desligarEste(){
    var meu=S.aparelhos.filter(function(a){return a.este&&a.situacao==='ativa';})[0];
    try{
      if(meu){var r=await sb().rpc('push_desativar',{p_id:meu.id});if(r.error)throw new Error(erroTxt(r.error));}
      if(S.sub){try{await S.sub.unsubscribe();}catch(x){}}
      try{localStorage.removeItem('saga-push-aparelho');}catch(x){}
      await carregar();
    }catch(x){document.getElementById('pushSituacao').insertAdjacentHTML('beforeend',aviso('erro','<b>Não deu para desligar:</b> '+e(x.message||x)));}
  }

  async function teste(){
    var out=document.getElementById('pushTesteRes'),b=document.getElementById('pushTeste');
    b.disabled=true;out.innerHTML=aviso('','Enviando o teste…');
    try{
      var r=await sb().rpc('push_teste');
      if(r.error)throw new Error(erroTxt(r.error));
      out.innerHTML=aviso('','Teste enviado para '+r.data+' aparelho'+(r.data===1?'':'s')+'. Conferindo se chegou ao serviço de notificações…');
      var fim=Date.now()+25000,lista=[];
      while(Date.now()<fim){
        await new Promise(function(ok){setTimeout(ok,2500);});
        var q=await sb().rpc('push_meus_envios',{p_limite:r.data});
        if(q.error)throw new Error(erroTxt(q.error));
        lista=(q.data||[]).filter(function(x){return /teste/.test(x.titulo||'');});
        if(lista.length&&lista.every(function(x){return x.situacao!=='pendente'&&x.situacao!=='enviando';}))break;
      }
      out.innerHTML=lista.map(function(x){
        if(x.situacao==='enviado')return aviso('ok','<b>'+e(x.aparelho||'Aparelho')+':</b> entregue ao serviço de notificações às '+e(quando(x.enviado_em))+'. Deve aparecer em segundos.');
        if(x.situacao==='pendente'||x.situacao==='enviando')return aviso('atencao','<b>'+e(x.aparelho||'Aparelho')+':</b> ainda na fila'+(x.erro?' (última tentativa: '+e(x.erro)+')':'')+'. O SAGA tenta de novo sozinho em 1 minuto.');
        return aviso('erro','<b>'+e(x.aparelho||'Aparelho')+':</b> não chegou. '+e(x.erro||'Sem detalhe'));
      }).join('')||aviso('atencao','Ainda não houve resposta do servidor. Confira de novo em 1 minuto (Saúde do sistema mostra os erros).');
      carregar();
    }catch(x){out.innerHTML=aviso('erro','<b>Não deu para enviar o teste:</b> '+e(x.message||x));}
    finally{b.disabled=false;}
  }

  async function carregar(){
    if(!sb())return;
    var ep=null;
    try{var reg=suporta()?await navigator.serviceWorker.getRegistration('./'):null;var s=reg&&reg.pushManager?await reg.pushManager.getSubscription():null;ep=s?s.endpoint:null;}catch(x){}
    var res=await Promise.all([sb().rpc('push_meus_aparelhos',{p_endpoint:ep}),sb().rpc('push_minhas_preferencias')]);
    var lista=document.getElementById('pushAparelhos');
    if(res[0].error){lista.innerHTML=aviso('erro','Não consegui ler os seus aparelhos: '+e(erroTxt(res[0].error)));}
    else{
      S.aparelhos=res[0].data||[];
      lista.innerHTML=S.aparelhos.length?S.aparelhos.map(function(a){
        var sit=a.situacao==='ativa'?'<span style="color:var(--success)">ligado</span>':a.situacao==='recusada'?'<span style="color:var(--danger)">recusado pelo serviço</span>':'<span style="color:var(--muted)">desligado</span>';
        return '<div class="linha-opcao"><div><div class="t">'+e(a.aparelho||'Aparelho')+(a.este?' <span class="selo">este aparelho</span>':'')+' · '+sit+'</div>'+
          '<div class="s">Ligado em '+e(quando(a.criado_em))+' · último aviso: '+e(quando(a.ultimo_envio_em))+
          (a.situacao!=='ativa'&&a.motivo?'<br>'+e(a.motivo):'')+(a.situacao==='ativa'&&a.ultimo_erro?'<br><span style="color:var(--warning)">Último erro ('+e(quando(a.ultimo_erro_em))+'): '+e(a.ultimo_erro)+'</span>':'')+'</div></div>'+
          (a.situacao==='ativa'?'<button type="button" class="btn-secondary btn-sm" data-push-desligar="'+e(a.id)+'">Desligar</button>':'')+'</div>';
      }).join(''):'<div class="s">Nenhum aparelho ligado ainda.</div>';
      lista.querySelectorAll('[data-push-desligar]').forEach(function(b){b.addEventListener('click',async function(){
        b.disabled=true;var id=b.getAttribute('data-push-desligar');var r=await sb().rpc('push_desativar',{p_id:id});
        if(r.error){b.disabled=false;lista.insertAdjacentHTML('afterbegin',aviso('erro','Não deu para desligar: '+e(erroTxt(r.error))));return;}
        var este=S.aparelhos.filter(function(a){return a.id===id&&a.este;})[0];if(este&&S.sub){try{await S.sub.unsubscribe();}catch(x){}}
        carregar();
      });});
    }
    if(res[1].error){document.getElementById('pushGrupos').innerHTML=aviso('erro','Não consegui ler a sua escolha: '+e(erroTxt(res[1].error)));}
    else{S.prefs=res[1].data||{modo:'sino',grupos:[],sino_desligados:[]};pintarGrupos();}
    situacao();
  }
  function pintarGrupos(){
    var p=S.prefs,modo=p.modo||'sino';
    document.querySelectorAll('#pushModo [data-modo]').forEach(function(b){var on=b.getAttribute('data-modo')===modo;b.classList.toggle('active',on);b.setAttribute('aria-checked',on?'true':'false');});
    var el=document.getElementById('pushGrupos');
    if(modo==='sino'){
      var desl=p.sino_desligados||[];
      el.innerHTML='<div class="s">Chegam no aparelho os mesmos avisos que aparecem no sino'+(desl.length?' (sem '+(desl.length===1?'o grupo':'os '+desl.length+' grupos')+' que você desligou no sino, logo abaixo)':'')+'.</div>';return;
    }
    var on=p.grupos||[];
    el.innerHTML='<div class="push-grade" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:4px 16px">'+GRUPOS.map(function(g){
      return '<label style="display:flex;align-items:center;gap:8px;min-height:36px;cursor:pointer"><input type="checkbox" data-push-grupo="'+g[0]+'"'+(on.indexOf(g[0])>=0?' checked':'')+'> '+e(g[1])+'</label>';}).join('')+'</div>';
    el.querySelectorAll('[data-push-grupo]').forEach(function(c){c.addEventListener('change',function(){
      var gs=[];el.querySelectorAll('[data-push-grupo]').forEach(function(x){if(x.checked)gs.push(x.getAttribute('data-push-grupo'));});
      salvar('escolhidos',gs);});});
  }
  function salvarModo(modo){
    var gs=S.prefs&&S.prefs.grupos&&S.prefs.grupos.length?S.prefs.grupos:GRUPOS.map(function(g){return g[0];}).filter(function(k){return (S.prefs&&S.prefs.sino_desligados||[]).indexOf(k)<0;});
    salvar(modo,gs);
  }
  async function salvar(modo,gs){
    var antes=S.prefs;S.prefs=Object.assign({},S.prefs,{modo:modo,grupos:gs});pintarGrupos();
    var r=await sb().rpc('push_preferencias_salvar',{p_modo:modo,p_grupos:gs});
    if(r.error){S.prefs=antes;pintarGrupos();document.getElementById('pushGrupos').insertAdjacentHTML('afterbegin',aviso('erro','Não salvou: '+e(erroTxt(r.error))));return;}
    if(typeof window.showToast==='function')window.showToast('Avisos do aparelho atualizados.','success');
  }

  // ----- Saúde do sistema (administrador geral): cartão "Notificações nos aparelhos" -----
  function cartaoSaude(el){
    if(!el||!sb()||typeof window.sdSit!=='function')return;
    function pinta(s,resumo,erro,acao,ult){
      var velho=el.querySelector('[data-robo="push"]');if(velho)velho.remove();
      el.insertAdjacentHTML('beforeend','<article class="sd-card sd-'+s+'" data-robo="push"><div class="sd-card-topo"><b>Notificações nos aparelhos</b>'+window.sdSit(s)+'</div>'+
        '<div class="sd-corpo" tabindex="0"><div class="sd-res">'+e(resumo)+'</div>'+(erro?'<div class="sd-erro"><b>Erro:</b> '+e(erro)+'</div>':'')+
        (acao?'<div class="sd-acao"><span>O que acontece agora:</span> '+e(acao)+'</div>':'')+
        '<dl class="sd-tempos"><dt>Último envio</dt><dd>'+(window.sdQuando?window.sdQuando(ult):e(quando(ult)))+'</dd><dt>Próxima</dt><dd>na hora de cada aviso do sino (e a cada minuto, o que ficou na fila)</dd></dl></div></article>');}
    Promise.resolve(sb().rpc('push_saude')).then(function(r){
      if(r.error){pinta('vermelho','Não consegui ler a situação das notificações.',erroTxt(r.error),'Nova leitura em 1 minuto.',null);return;}
      var d=r.data||{};
      var res=(d.aparelhos_ativos||0)+' aparelhos ligados ('+(d.pessoas||0)+' pessoas) · '+(d.enviados_24h||0)+' avisos entregues em 24 h'+(d.recusados_7d?' · '+d.recusados_7d+' aparelhos recusados pelo serviço em 7 dias (desligados sozinhos)':'')+'.';
      if(!d.tem_chaves){pinta('cinza','As notificações ainda não foram preparadas (falta a chave no cofre).','','Gerar as chaves pela função push-enviar (bloco 590).',null);return;}
      if(d.ligado===false){pinta('cinza','Desligadas de propósito (push_config.ligado = false).','','Nenhum aviso vai para os aparelhos.',d.ultimo_envio);return;}
      if(d.erro_gatilho){pinta('vermelho',res,d.erro_gatilho.erro+' ('+quando(d.erro_gatilho.em)+')','Os avisos continuam no sino; os do aparelho podem ter falhado. Ver o erro e corrigir.',d.ultimo_envio);return;}
      if(d.erros_24h>=5||d.atrasados>0){pinta('vermelho',res,(d.erros_24h?d.erros_24h+' avisos não chegaram em 24 h. ':'')+(d.atrasados?d.atrasados+' esperando há mais de 10 min. ':'')+(d.ultimo_erro?'Último: '+d.ultimo_erro.erro:''),'O SAGA tenta 3 vezes (1, 5 e 15 min) e depois desiste daquele aviso.',d.ultimo_envio);return;}
      if(d.erros_24h>0||d.tentando>0){pinta('amarelo',res,(d.ultimo_erro?d.ultimo_erro.erro:''),d.tentando?d.tentando+' avisos em nova tentativa (1, 5 e 15 min).':'Erros passageiros nas últimas 24 h.',d.ultimo_envio);return;}
      pinta(d.aparelhos_ativos?'verde':'cinza',res,'',d.aparelhos_ativos?'':'Ninguém ligou as notificações ainda (Preferências › Avisos e sons).',d.ultimo_envio);
    },function(x){pinta('vermelho','Não consegui ler a situação das notificações.',erroTxt(x),'Nova leitura em 1 minuto.',null);});
  }

  window.SagaPush={montar:montar,carregar:carregar,cartaoSaude:cartaoSaude};
  function iniciar(){
    if(!document.getElementById('aba-preferencias'))return;
    var tenta=0;(function espera(){if(sb()&&window.sagaPerfil){window.sagaPerfil().then(montar,montar);return;}if(++tenta<100)setTimeout(espera,100);})();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
})();
