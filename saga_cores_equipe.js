/* =====================================================================
   SAGA ADV · Liberar cores, pessoa por pessoa (31/12/2026, Dr. Victor:
   "deixe mais fácil eu atribuir temas e cores para os colaboradores e que
   apareça para eles escolherem a que eles querem"; "não libere todas as
   cores para todo mundo, nem as de esportes").
   Configurações > Preferências > Equipe (só o administrador geral).
   Um cartão por colaborador com as cores liberadas para ele (o Azul fica
   sempre). "+ Liberar cor" abre a lista (busca, por grupo); marcar ou tirar
   grava na hora pela usuario_temas_salvar (modo "escolhidas"): a cor aparece
   nas Preferências da pessoa para ela escolher. Nada é liberado sozinho.
   Usa as funções da própria tela (amostraCor, nomeCor, coresDisponiveis,
   corNaLista, esc, showToast, erroTexto, state, _sb).
   ===================================================================== */
(function(){
  'use strict';
  var SEMPRE=['azul','vidro-azul'];
  var semAc=function(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();};
  var corId=function(id){return window.sagaCorId?sagaCorId(id):id;};
  var nomeCurto=function(u){return esc(String(u.nome_completo||'').split(' ')[0]);};
  // famílias (um cartão de cor = versão normal + vidro), na ordem dos grupos
  function familias(manter){
    var cores=coresDisponiveis().filter(function(c){return corNaLista(c,manter||[]);}),grupos=(window.SAGA_GRUPOS_CORES||[]).concat([{id:'',nome:'Outras'}]),out=[];
    grupos.forEach(function(g){var vistos={};
      cores.forEach(function(c){var gid=c.grupo||'';if(g.id?gid!==g.id:grupos.some(function(x){return x.id&&x.id===gid;}))return;
        var k=c.familia||c.id;if(vistos[k])return;vistos[k]=1;
        var ids=cores.filter(function(x){return (x.familia||x.id)===k;}).sort(function(a,b){return (a.vidro?1:0)-(b.vidro?1:0);}).map(function(x){return x.id;});
        out.push({k:k,nome:c.nome,grupo:g.nome,ids:ids,am:amostraCor(ids[0]),busca:semAc(c.nome+' '+g.nome)});});});
    return out;
  }
  function amostra(am){return '<span class="ce-am">'+am.slice(0,4).map(function(x){return '<i style="background:'+esc(x)+'"></i>';}).join('')+'</span>';}
  // ids liberados da pessoa (sem o Azul, que é sempre)
  function liberados(u){return u.temas_modo==='escolhidas'?(u.temas_liberados||[]).map(corId).filter(function(id){return SEMPRE.indexOf(id)<0;}):[];}

  function cartao(u,fams){
    var lib=liberados(u),emUso=corId((u.preferencias||{}).cor||'azul'),nome=nomeCurto(u);
    var famUso=fams.find(function(f){return f.ids.indexOf(emUso)>=0;});
    var linha=u.tema_cor_fixo?'Cor fixada pelo administrador: <b>'+esc(nomeCor(u.tema_cor_fixo))+'</b>. Enquanto estiver fixada, '+nome+' só usa essa cor.'
      :u.temas_modo==='todos'?'Hoje '+nome+' pode usar <b>todas</b> as cores.'
      :u.temas_modo==='escolhidas'?'Usa agora: <b>'+esc(nomeCor(emUso))+'</b>.'
      :'Segue a regra do escritório. Usa agora: <b>'+esc(nomeCor(emUso))+'</b>.';
    var chips='<span class="ce-chip ce-fixa" title="O Azul fica sempre liberado">'+amostra(amostraCor('azul'))+'Azul'+(famUso&&famUso.k===(fams.find(function(f){return f.ids.indexOf('azul')>=0;})||{}).k?'<em>em uso</em>':'')+'</span>';
    var libFams=fams.filter(function(f){return f.ids.some(function(id){return lib.indexOf(id)>=0;});});
    chips+=libFams.map(function(f){var uso=famUso&&famUso.k===f.k;return '<span class="ce-chip">'+amostra(f.am)+esc(f.nome)+(uso?'<em>em uso</em>':'')+
      '<button type="button" class="ce-tirar" data-ce-tirar="'+esc(f.k)+'" aria-label="Tirar '+esc(f.nome)+' das cores de '+nome+'" title="Tirar esta cor">×</button></span>';}).join('');
    var acao=u.tema_cor_fixo?'':u.temas_modo==='todos'?'<button type="button" class="btn-secondary btn-sm" data-ce-algumas>Liberar só algumas</button>'
      :'<button type="button" class="btn-secondary btn-sm ce-mais" data-ce-mais aria-haspopup="true" aria-expanded="false">+ Liberar cor</button>';
    return '<div class="ce-cartao" data-ce-u="'+esc(u.id)+'"><div class="ce-nome">'+esc(u.nome_completo||'')+'</div><div class="ce-linha">'+linha+'</div>'+
      (u.tema_cor_fixo||u.temas_modo==='todos'?'':'<div class="ce-chips">'+chips+'</div>')+'<div class="ce-acoes">'+acao+'</div></div>';
  }

  var equipe=[],fams=[];
  async function gravar(u,ids,cart){
    var cores=ids.filter(function(id){return SEMPRE.indexOf(id)<0;});
    cart&&cart.classList.add('ce-gravando');
    var r=await _sb.rpc('usuario_temas_salvar',{p_usuario:u.id,p_modo:'escolhidas',p_cores:cores});
    cart&&cart.classList.remove('ce-gravando');
    if(r.error){showToast('Não foi possível salvar as cores de '+esc(u.nome_completo||'')+'. Detalhes: '+esc(window.sagaErroBanco?sagaErroBanco(r.error):erroTexto(r.error)),'error');return false;}
    u.temas_modo='escolhidas';u.temas_liberados=(r.data&&r.data.cores)||cores;
    return true;
  }
  function redesenhar(u){var box=document.getElementById('coresEquipeFacil'),c=box&&box.querySelector('[data-ce-u="'+u.id+'"]');if(!c)return;
    var t=document.createElement('div');t.innerHTML=cartao(u,fams);c.replaceWith(t.firstChild);}

  // lista para escolher (abre embaixo do botão, dentro da tela)
  var pop=null;
  function fecharPop(){if(!pop)return;var p=pop;pop=null;var b=document.querySelector('[data-ce-mais][aria-expanded="true"]');if(b)b.setAttribute('aria-expanded','false');
    var red=localStorage.getItem('saga-movimento')==='reduzido';if(red){p.remove();return;}p.classList.remove('aberto');setTimeout(function(){p.remove();},220);}
  function abrirPop(btn,u){
    fecharPop();var cart=btn.closest('.ce-cartao');btn.setAttribute('aria-expanded','true');
    var p=document.createElement('div');p.className='ce-pop';p.setAttribute('role','dialog');p.setAttribute('aria-label','Liberar cores para '+(u.nome_completo||''));p.setAttribute('data-saga-sem-trava','');
    var desenhar=function(q){var lib=liberados(u),grupo='',h='';q=semAc(q||'');
      fams.forEach(function(f){if(f.ids.indexOf('azul')>=0)return;if(q&&f.busca.indexOf(q)<0)return;
        if(f.grupo!==grupo){grupo=f.grupo;h+='<div class="ce-pop-g">'+esc(grupo)+'</div>';}
        var on=f.ids.some(function(id){return lib.indexOf(id)>=0;});
        h+='<label class="ce-pop-it"><input type="checkbox" data-ce-fam="'+esc(f.k)+'"'+(on?' checked':'')+'>'+amostra(f.am)+'<span>'+esc(f.nome)+'</span></label>';});
      return h||'<div class="ce-pop-vazio">Nenhuma cor com esse nome.</div>';};
    p.innerHTML='<div class="ce-pop-topo"><input type="search" class="ce-pop-busca" placeholder="Procurar cor" aria-label="Procurar cor pelo nome"><button type="button" class="btn-secondary btn-sm" data-ce-pronto>Pronto</button></div>'+
      '<div class="ce-pop-dica">Marque as cores que '+nomeCurto(u)+' pode escolher. Grava na hora.</div><div class="ce-pop-lista">'+desenhar('')+'</div>';
    cart.appendChild(p);pop=p;
    // dentro da tela: abre para a esquerda perto da borda direita
    var r=p.getBoundingClientRect();if(r.right>window.innerWidth-8){p.style.left='auto';p.style.right='0';}
    requestAnimationFrame(function(){p.classList.add('aberto');});
    var busca=p.querySelector('.ce-pop-busca');busca.focus({preventScroll:true});
    busca.addEventListener('input',function(){p.querySelector('.ce-pop-lista').innerHTML=desenhar(busca.value);});
    p.addEventListener('click',function(e){if(e.target.closest('[data-ce-pronto]')){fecharPop();redesenhar(u);}});
    p.addEventListener('change',async function(e){var ch=e.target.closest('[data-ce-fam]');if(!ch)return;
      var f=fams.find(function(x){return x.k===ch.dataset.ceFam;});if(!f)return;
      var lib=liberados(u),novo=ch.checked?lib.concat(f.ids.filter(function(id){return lib.indexOf(id)<0;})):lib.filter(function(id){return f.ids.indexOf(id)<0;});
      ch.disabled=true;var ok=await gravar(u,novo,cart);ch.disabled=false;
      if(!ok){ch.checked=!ch.checked;return;}
      showToast(ch.checked?esc(f.nome)+' liberada para '+esc(u.nome_completo||'')+'.':esc(f.nome)+' tirada das cores de '+esc(u.nome_completo||'')+'.','success');
      var chips=cart.querySelector('.ce-chips');if(chips){var t=document.createElement('div');t.innerHTML=cartao(u,fams);chips.innerHTML=t.querySelector('.ce-chips').innerHTML;}
    });
  }
  document.addEventListener('click',function(e){if(pop&&!pop.contains(e.target)&&!e.target.closest('[data-ce-mais]')){var u=equipe.find(function(x){return pop&&x.id===pop.closest('.ce-cartao').dataset.ceU;});fecharPop();if(u)redesenhar(u);}},true);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&pop){var c=pop.closest('.ce-cartao'),b=c&&c.querySelector('[data-ce-mais]');var u=equipe.find(function(x){return c&&x.id===c.dataset.ceU;});fecharPop();if(u)redesenhar(u);var nb=document.querySelector('[data-ce-u="'+(u&&u.id)+'"] [data-ce-mais]');if(nb)nb.focus();e.stopPropagation();}},true);

  async function montar(){
    var painel=document.getElementById('painelCoresEquipe');if(!painel||!window.state||!state.adminGeral)return;
    var box=document.getElementById('coresEquipeFacil');
    if(!box){var tit=painel.querySelector('.panel-sub');box=document.createElement('div');box.id='coresEquipeFacil';
      box.innerHTML='<div class="ce-titulo">Liberar cores, pessoa por pessoa</div><div class="ce-dica">Clique em <b>+ Liberar cor</b> e marque as cores. Elas aparecem na hora nas Preferências da pessoa, para ela escolher a que quiser. O Azul fica sempre liberado; nenhuma outra cor é liberada sem você marcar.</div><div class="ce-lista"></div>';
      (tit?tit.parentNode.insertBefore(box,tit.nextSibling):painel.appendChild(box));
      box.addEventListener('click',async function(e){
        var c=e.target.closest('.ce-cartao');if(!c)return;var u=equipe.find(function(x){return x.id===c.dataset.ceU;});if(!u)return;
        var mais=e.target.closest('[data-ce-mais]');if(mais){if(pop&&pop.closest('.ce-cartao')===c){fecharPop();redesenhar(u);}else abrirPop(mais,u);return;}
        var tirar=e.target.closest('[data-ce-tirar]');if(tirar){var f=fams.find(function(x){return x.k===tirar.dataset.ceTirar;});if(!f)return;
          if(!(await window.sagaConfirmar('Tirar '+f.nome+'?','A cor sai da lista de '+(u.nome_completo||'')+'. Se ela estiver usando essa cor, volta para o Azul na próxima tela.','Tirar a cor')))return;
          if(await gravar(u,liberados(u).filter(function(id){return f.ids.indexOf(id)<0;}),c)){showToast(esc(f.nome)+' tirada das cores de '+esc(u.nome_completo||'')+'.','success');redesenhar(u);}return;}
        if(e.target.closest('[data-ce-algumas]')){
          if(!(await window.sagaConfirmar('Liberar só algumas cores?',(u.nome_completo||'')+' deixa de ter todas as cores e fica só com o Azul e a cor que usa agora. Depois você marca as outras em "+ Liberar cor".','Liberar só algumas')))return;
          var uso=corId((u.preferencias||{}).cor||'azul'),f2=fams.find(function(x){return x.ids.indexOf(uso)>=0;});
          if(await gravar(u,f2?f2.ids:[],c)){showToast('Pronto: agora você escolhe as cores de '+esc(u.nome_completo||'')+'.','success');redesenhar(u);}}
      });}
    var lista=box.querySelector('.ce-lista');
    if(window.sagaSituacao)sagaSituacao.carregando(lista,{texto:'Carregando a equipe…'});
    var r=await _sb.from('usuarios').select('id,nome_completo,tema_cor_fixo,temas_modo,temas_liberados,preferencias,eh_administrador').eq('ativo',true).not('auth_user_id','is',null).order('nome_completo');
    if(r.error){if(window.sagaSituacao)sagaSituacao.erro(lista,{titulo:'Não deu para ler a equipe',erro:r.error,tentar:montar});else lista.textContent='Não deu para ler a equipe: '+erroTexto(r.error);return;}
    if(window.sagaSituacao)sagaSituacao.limpar(lista);
    equipe=(r.data||[]).filter(function(u){return !u.eh_administrador&&(!state.eu||u.id!==state.eu.id);});
    var manter=[];equipe.forEach(function(u){manter=manter.concat(u.temas_liberados||[]);});
    fams=familias(manter);
    lista.innerHTML=equipe.map(function(u){return cartao(u,fams);}).join('')||'<div class="vazio">Nenhum colaborador com conta ainda.</div>';
  }
  window.SagaCoresEquipe={montar:montar};
  // acompanha a lista de sempre (montarCoresEquipe, da própria tela)
  if(typeof window.montarCoresEquipe==='function'){var orig=window.montarCoresEquipe;window.montarCoresEquipe=function(){var p=orig.apply(this,arguments);montar();return p;};}
  if(window.state&&state.adminGeral&&document.getElementById('painelCoresEquipe')&&!document.getElementById('painelCoresEquipe').hidden)montar();
})();
