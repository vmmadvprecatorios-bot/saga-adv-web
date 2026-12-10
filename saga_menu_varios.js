/* =====================================================================
   SAGA · Menu de várias escolhas (SagaMenuVarios)
   10/12/2026, Dr. Victor: "no perfil do cliente tem que ter um menu suspenso com as opções dos clientes".
   Um componente só para os menus de perfil (situação, órgão, cargo/profissão, UF, teses):
   botão com o resumo do que foi escolhido, painel com busca, caixas de marcar, a quantidade
   de clientes de cada opção, "Limpar" e "Pronto". Com {livre:true}, o que a pessoa digita na
   busca e não está na lista vira uma opção ("Usar “…”"), para continuar aceitando um valor novo.
   Uso: var m=SagaMenuVarios.criar(elemento,{itens:[{v,nome,n,variantes}],ler:()=>array,
          gravar:(array)=>{}, aoMudar:()=>{}, vazio:'Todos', livre:false, buscaMin:8, rotuloLivre:'digitado'});
        m.rotulo() redesenha o botão; m.itens é a lista (pode receber itens novos).
   Texto de fora entra sempre pela sagaEsc. Movimento: o do sistema (sem troca seca na seta).
   ===================================================================== */
(function(){
  'use strict';
  if(window.SagaMenuVarios)return;
  var CSS='.mm{position:relative}'+
    '.mm-btn{width:100%;height:36px;border-radius:10px;border:1px solid var(--border-soft);background:var(--panel-solid);padding:0 30px 0 11px;font-size:12.5px;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;position:relative;color:var(--text)}'+
    '.mm-btn::after{content:"";position:absolute;right:12px;top:50%;width:6px;height:6px;border-right:1.5px solid var(--muted);border-bottom:1.5px solid var(--muted);transform:translateY(-70%) rotate(45deg);transition:transform .25s cubic-bezier(.22,.78,.25,1)}'+
    '.mm.aberto .mm-btn{border-color:var(--gold)}.mm.aberto .mm-btn::after{transform:translateY(-30%) rotate(225deg)}'+
    '.mm-btn.tem{border-color:color-mix(in srgb,var(--gold) 55%,var(--border-soft))}'+
    '.mm-painel{position:absolute;left:0;top:calc(100% + 5px);z-index:40;min-width:100%;width:max-content;max-width:min(380px,86vw);background:var(--panel-solid);border:1px solid var(--border);border-radius:12px;box-shadow:var(--shadow);padding:6px}'+
    '.mm-painel.mm-direita{left:auto;right:0}'+
    '.mm-busca{height:32px;margin:2px 2px 6px;width:calc(100% - 4px)}'+
    '.mm-lista{max-height:260px;overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column}'+
    '.mm-op{display:flex;align-items:center;gap:8px;padding:7px 8px;border-radius:8px;font-size:12px;cursor:pointer}'+
    '.mm-op:hover{background:color-mix(in srgb,var(--text) 6%,transparent)}'+
    '.mm-op input{accent-color:var(--gold);width:15px;height:15px;flex:0 0 auto}'+
    '.mm-op span{flex:1;min-width:0;overflow-wrap:anywhere}'+
    /* dentro de formulários com estilo próprio de rótulo e campo (ex.: .campo label em maiúsculas) */
    '.mm label.mm-op{flex-direction:row;font-size:12px;letter-spacing:0;text-transform:none;color:var(--text);font-weight:400}'+
    '.mm .mm-op input{min-height:0;padding:0;border-radius:4px}'+
    '.mm .mm-busca{min-height:32px;height:32px;padding:0 10px}'+
    '.mm-op small{color:var(--muted);font-variant-numeric:lining-nums tabular-nums;font-size:11px;font-weight:500}'+
    '.mm-op em{font-style:normal;font-size:10.5px;color:var(--muted);font-weight:500}'+
    '.mm-grupo{padding:6px 8px 2px;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}'+
    '.mm-usar{display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:8px;border-radius:8px;font-size:12px;color:var(--text);margin-bottom:4px;border:1px dashed color-mix(in srgb,var(--gold) 55%,var(--border-soft))}'+
    '.mm-usar:hover{background:color-mix(in srgb,var(--gold) 10%,transparent)}'+
    '.mm-usar b{font-weight:600;overflow-wrap:anywhere}'+
    '.mm-vazio{padding:10px 8px;font-size:11.5px;color:var(--muted)}'+
    '.mm-dica{padding:4px 8px 6px;font-size:11px;color:var(--muted)}'+
    '.mm-pe{display:flex;justify-content:space-between;gap:6px;border-top:1px solid var(--border-soft);margin-top:6px;padding-top:6px}'+
    '.mm-pe button{font-size:11.5px;color:var(--muted);padding:5px 8px;border-radius:7px}'+
    '.mm-pe button:hover{color:var(--text);background:color-mix(in srgb,var(--text) 6%,transparent)}'+
    '@media (max-width:760px){.mm-op,.mm-usar{min-height:40px}.mm-pe button{min-height:40px}.mm-painel{max-width:calc(100vw - 32px)}}';
  function css(){if(document.getElementById('sagaMenuVariosCss'))return;var s=document.createElement('style');s.id='sagaMenuVariosCss';s.textContent=CSS;document.head.appendChild(s);}
  function esc(v){return window.sagaEsc?window.sagaEsc(v):String(v==null?'':v).replace(/[&<>"'`]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;'}[c];});}
  function norm(t){return String(t==null?'':t).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/\s+/g,' ').trim();}
  function num(v){return Number(v||0).toLocaleString('pt-BR');}
  function fecharTodos(exceto){
    document.querySelectorAll('.mm.aberto').forEach(function(o){if(o===exceto)return;o.classList.remove('aberto');var p=o.querySelector('.mm-painel'),b=o.querySelector('.mm-btn');if(p)p.hidden=true;if(b)b.setAttribute('aria-expanded','false');});
  }
  document.addEventListener('click',function(e){if(!e.target.closest||!e.target.closest('.mm'))fecharTodos(null);});

  function criar(raiz,o){
    css();o=o||{};
    var api={itens:o.itens||[]};
    var vazio=o.vazio||raiz.getAttribute('data-vazio')||'Todos';
    var buscaMin=o.buscaMin==null?8:o.buscaMin;
    var ler=o.ler||function(){return [];},gravar=o.gravar||function(){};
    var aoMudar=o.aoMudar||function(){};
    raiz.classList.add('mm');
    raiz.innerHTML='<button class="mm-btn" type="button" aria-haspopup="true" aria-expanded="false"'+(o.rotuloAria?' aria-label="'+esc(o.rotuloAria)+'"':'')+'></button><div class="mm-painel" hidden></div>';
    var btn=raiz.querySelector('.mm-btn'),painel=raiz.querySelector('.mm-painel');
    function temBusca(){return !!o.livre||api.itens.length>buscaMin;}
    function montarPainel(){
      painel.innerHTML=(temBusca()?'<input class="ent mm-busca" type="search" autocomplete="off" placeholder="'+esc(o.livre?'Procurar ou digitar…':'Procurar…')+'" aria-label="Procurar opção">':'')+
        '<div class="mm-usar-l"></div><div class="mm-lista" role="group"></div>'+
        (o.dica?'<div class="mm-dica">'+esc(o.dica)+'</div>':'')+
        '<div class="mm-pe"><button type="button" data-mm-limpar>Limpar</button><button type="button" data-mm-fechar>Pronto</button></div>';
    }
    function achar(v){var nv=norm(v);return api.itens.find(function(x){return x.v===v;})||api.itens.find(function(x){return norm(x.v)===nv||norm(x.nome)===nv;});}
    function op(it,marcado,extra){
      return '<label class="mm-op"'+(it.variantes?' title="'+esc('Inclui estas formas de escrever: '+it.variantes.map(function(x){return x.nome+' ('+num(x.n)+')';}).join(' · '))+'"':'')+'><input type="checkbox" value="'+esc(it.v)+'"'+(marcado?' checked':'')+'><span>'+esc(it.nome)+(extra?' <em>'+esc(extra)+'</em>':'')+'</span>'+(it.n!=null?'<small>'+num(it.n)+'</small>':'')+'</label>';
    }
    function desenhar(filtro){
      var f=norm(filtro),sel=ler();
      // escolhidos que não estão na lista (digitados): aparecem no alto, para tirar com um clique
      var soltos=sel.filter(function(v){return !achar(v);});
      var vis=api.itens.filter(function(it){return !f||norm(it.nome).indexOf(f)>=0||(it.variantes&&it.variantes.some(function(x){return norm(x.nome).indexOf(f)>=0;}));});
      // com busca: o que começa com o texto vem antes
      if(f)vis=vis.slice().sort(function(a,b){var ia=norm(a.nome).indexOf(f)===0?0:1,ib=norm(b.nome).indexOf(f)===0?0:1;return ia-ib;});
      var usar=painel.querySelector('.mm-usar-l');
      var txt=String(filtro||'').replace(/[;,]/g,' ').replace(/\s+/g,' ').trim();
      if(o.livre&&txt&&!achar(txt)&&!sel.some(function(v){return norm(v)===norm(txt);})){
        usar.innerHTML='<button type="button" class="mm-usar" data-mm-usar="'+esc(txt)+'">+ Usar <b>“'+esc(txt)+'”</b>'+(o.rotuloLivre?' <em>'+esc(o.rotuloLivre)+'</em>':'')+'</button>';
      }else usar.innerHTML='';
      var h='';
      if(soltos.length)h+=soltos.map(function(v){return op({v:v,nome:v},true,o.rotuloLivre||'digitado');}).join('');
      h+=vis.map(function(it){return op(it,sel.indexOf(it.v)>=0);}).join('');
      painel.querySelector('.mm-lista').innerHTML=h||'<div class="mm-vazio">'+(api.itens.length?(o.livre?'Nenhuma opção com esse nome. Use o botão acima para procurar pelo que digitou.':'Nenhuma opção encontrada com esse nome.'):(o.livre?'Ainda não há opções. Digite para procurar.':'Nenhuma opção disponível.'))+'</div>';
    }
    function rotulo(){
      var sel=ler();
      if(!sel.length){btn.textContent=vazio;btn.classList.remove('tem');btn.removeAttribute('title');return;}
      var nomes=sel.map(function(v){var it=achar(v);return it?it.nome:v;});
      btn.textContent=nomes.length<=2?nomes.join(', '):nomes.length+' opções escolhidas';btn.classList.add('tem');btn.title=nomes.join(' · ');
    }
    function abrir(sim){
      fecharTodos(raiz);
      if(sim&&!painel.firstChild)montarPainel();
      if(sim&&!!painel.querySelector('.mm-busca')!==temBusca())montarPainel();
      raiz.classList.toggle('aberto',sim);painel.hidden=!sim;btn.setAttribute('aria-expanded',String(sim));
      // perto da borda direita (última coluna dos filtros): abre alinhado à direita, sem a tela rolar para o lado
      if(sim){painel.classList.remove('mm-direita');var rr=painel.getBoundingClientRect(),lim=document.documentElement.clientWidth-8;if(rr.right>lim)painel.classList.add('mm-direita');}
      if(sim){var b=painel.querySelector('.mm-busca');if(b)b.value='';desenhar('');if(b&&!window.matchMedia('(max-width:760px)').matches)setTimeout(function(){b.focus();},30);}
    }
    function mudar(nova){gravar(nova);rotulo();aoMudar(nova);}
    btn.addEventListener('click',function(e){e.stopPropagation();abrir(painel.hidden);});
    painel.addEventListener('click',function(e){
      e.stopPropagation();
      var b=painel.querySelector('.mm-busca'),f=b?b.value:'';
      if(e.target.closest('[data-mm-limpar]')){mudar([]);desenhar(f);}
      else if(e.target.closest('[data-mm-fechar]')){abrir(false);btn.focus();}
      else{var u=e.target.closest('[data-mm-usar]');if(u){var v=u.getAttribute('data-mm-usar');var s=ler().slice();if(s.indexOf(v)<0)s.push(v);mudar(s);if(b){b.value='';b.focus();}desenhar('');}}
    });
    painel.addEventListener('change',function(e){
      var cb=e.target;if(cb.type!=='checkbox')return;
      var s=ler().slice(),i=s.indexOf(cb.value);
      if(cb.checked&&i<0)s.push(cb.value);else if(!cb.checked&&i>=0)s.splice(i,1);
      mudar(s);
    });
    painel.addEventListener('input',function(e){if(e.target.classList.contains('mm-busca'))desenhar(e.target.value);});
    painel.addEventListener('keydown',function(e){
      if(e.key==='Escape'){e.stopPropagation();abrir(false);btn.focus();}
      else if(e.key==='Enter'&&e.target.classList.contains('mm-busca')){e.preventDefault();var u=painel.querySelector('[data-mm-usar]');if(u)u.click();}
    });
    api.rotulo=rotulo;api.desenhar=desenhar;api.abrir=abrir;
    api.definirItens=function(l){api.itens=l||[];rotulo();if(!painel.hidden){var b=painel.querySelector('.mm-busca');desenhar(b?b.value:'');}};
    rotulo();
    return api;
  }
  window.SagaMenuVarios={criar:criar,norm:norm};
})();
