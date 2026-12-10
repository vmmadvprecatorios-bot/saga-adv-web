/* SAGA · "O QUE FOI FEITO E QUAL O PRÓXIMO PASSO" FORA DA FICHA (09/12/2026, Dr. Victor, opção C, etapa 2b; bloco 610).
   Janela "Registrar a movimentação" (no meio da tela) que Minhas Tarefas e Intimações abrem depois de concluir uma tarefa ou
   intimação LIGADA A PROCESSO. Mesma regra da ficha (saga_ficha_passo.js): grava pela processo_passo_registrar; desde
   09/12/2026 (Dr. Victor; bloco 611) o próximo passo é OPCIONAL: fica recolhido em "+ Próximo passo e tarefa (opcional)"; desde 10/12 a janela NÃO abre sozinha (Intimações: link "Registrar o que foi feito" no aviso de concluída)
   (sagaRecolher) e a janela sempre fecha; com prazo pode virar tarefa; erro à vista.
   Uso: SagaPasso.abrir({processoId, origem:'tarefa'|'intimacao', titulo, subHtml, feito, prefixo, rotulo}).
   Sem o bloco 610 no banco, não abre nada (a tela segue como antes). Texto de fora sempre escapado. */
(function(){
  'use strict';
  if(window.SagaPasso)return;
  var esc=function(v){return window.sagaEsc?window.sagaEsc(v==null?'':String(v)):String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');};
  var erroTxt=function(e){return window.sagaErroBanco?window.sagaErroBanco(e):((e&&e.message)||String(e||'erro'));};
  var p2=function(n){return String(n).padStart(2,'0');};
  var iso=function(d){return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());};
  var hoje=function(){return iso(new Date());};
  var maisDias=function(n){var d=new Date();d.setDate(d.getDate()+n);return iso(d);};
  var dm=function(s){if(!s)return '';var x=String(s).slice(0,10).split('-');return x.length===3?x[2]+'/'+x[1]:'';};
  var S={ctx:null,desligado:false,fila:[]};
  function sb(){return window._sb||null;}

  function css(){
    if(document.getElementById('sagaPassoEstilo'))return;
    var s=document.createElement('style');s.id='sagaPassoEstilo';
    s.textContent=[
      '#spJanela{position:fixed;inset:0;z-index:2600;display:flex;align-items:safe center;justify-content:center;padding:16px;background:rgba(4,7,14,.62);opacity:0;visibility:hidden;transition:opacity .26s cubic-bezier(.22,.78,.25,1),visibility .26s}',
      '#spJanela.aberto{opacity:1;visibility:visible}',
      'html[data-saga-movimento="reduzido"] #spJanela{transition:none}',
      '#spJanela .sp-jan{width:100%;max-width:560px;max-height:100%;overflow-y:auto;box-sizing:border-box;border:1px solid var(--border);border-radius:18px;background:var(--panel-solid,var(--panel));color:var(--text);padding:18px 20px;display:grid;gap:10px;box-shadow:0 20px 60px rgba(0,0,0,.35)}',
      '#spJanela h3{margin:0;font-size:17px;color:var(--text)}',
      '#spJanela .sp-sub{margin:-4px 0 0;font-size:12.5px;color:var(--muted)}',
      '#spCorpo{display:grid;gap:10px}','#spJanela .sp-rot{font-size:11.5px;color:var(--muted);font-weight:500}',
      '#spJanela .sp-l{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:700;display:block;margin-bottom:4px}',
      '#spJanela textarea,#spJanela input[type=text]{width:100%;box-sizing:border-box}',
      '#spJanela textarea{min-height:64px;resize:vertical}',
      '#spJanela .sp-lin{display:flex;gap:8px 12px;flex-wrap:wrap;align-items:flex-end}',
      '#spJanela .sp-ck{display:inline-flex;gap:6px;align-items:center;font-size:12.5px;cursor:pointer}',
      '#spJanela .sp-antes{font-size:12px;color:var(--muted);border-left:3px solid var(--border);padding-left:8px;margin:0}',
      '#spJanela .sp-atalho{font-size:12px;color:var(--gold)}',
      '#spJanela .sp-abre{justify-self:start;font-size:12.5px;color:var(--muted);font-weight:500;display:inline-flex;gap:6px;align-items:center}',
      '#spJanela .sp-abre[aria-expanded="true"]{color:var(--gold)}#spJanela .sp-mais{display:inline-block;transition:transform .3s cubic-bezier(.22,.78,.25,1)}',
      '#spJanela .sp-abre[aria-expanded="true"] .sp-mais{transform:rotate(45deg)}html[data-saga-movimento="reduzido"] #spJanela .sp-mais{transition:none}',
      '#spPassoCorpo{display:grid;gap:10px;min-width:0}#spPassoCorpo[hidden]{display:none}',
      '#spJanela .sp-erro{border-radius:9px;padding:7px 10px;font-size:12px;background:color-mix(in srgb,var(--danger) 12%,var(--panel));border:1px solid color-mix(in srgb,var(--danger) 45%,var(--border))}',
      '#spJanela .sp-pe{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap}',
      '#spJanela .sp-salvar{font-weight:500;color:var(--gold)}',
      '#spToast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2700;background:var(--panel-solid,var(--panel));color:var(--text);border:1px solid var(--border);border-radius:12px;padding:10px 14px;font-size:13px;box-shadow:0 10px 30px rgba(0,0,0,.3);max-width:min(92vw,520px)}',
      '@media(max-width:700px){#spJanela .sp-lin{flex-direction:column;align-items:stretch}#spJanela .sp-ck,#spJanela button{min-height:40px}}'
    ].join('\n');
    document.head.appendChild(s);
  }
  function toast(t){var v=document.getElementById('spToast');if(v)v.remove();var d=document.createElement('div');d.id='spToast';d.setAttribute('role','status');d.textContent=t;document.body.appendChild(d);setTimeout(function(){if(d.parentNode)d.remove();},5000);}

  async function equipe(){
    try{if(window.sagaEquipe){var l=await window.sagaEquipe();return (l||[]).filter(function(u){return u.ativo!==false&&u.tem_login!==false&&!u.saiu;});}}catch(e){}
    return [];
  }
  function montar(){
    var j=document.getElementById('spJanela');if(j)return j;
    css();
    j=document.createElement('div');j.id='spJanela';j.setAttribute('role','dialog');j.setAttribute('aria-modal','true');j.setAttribute('aria-labelledby','spTitulo');j.setAttribute('data-saga-movimento-proprio','');
    j.innerHTML='<div class="sp-jan"><h3 id="spTitulo">Registrar a movimentação</h3><p class="sp-sub" id="spSub"></p><div id="spCorpo"></div>'+
      '<div class="sp-erro" id="spErro" role="alert" hidden></div>'+
      '<div class="sp-pe"><button type="button" id="spPular">Pular desta vez</button><button type="button" id="spFechar" hidden>Fechar sem registrar</button><button type="button" class="sp-salvar" id="spSalvar">Salvar</button></div></div>';
    document.body.appendChild(j);
    j.addEventListener('click',function(ev){if(ev.target===j&&podeFechar())fechar();});
    document.getElementById('spPular').addEventListener('click',fechar);
    document.getElementById('spFechar').addEventListener('click',fechar);
    document.getElementById('spSalvar').addEventListener('click',salvar);
    document.addEventListener('keydown',function(ev){if(ev.key==='Escape'&&j.classList.contains('aberto')){ev.stopPropagation();if(podeFechar())fechar();}},true);
    return j;
  }
  function podeFechar(){var c=S.ctx;return !c||!c.obrigatorio||c.falhou;}
  function fechar(){var j=document.getElementById('spJanela');if(j)j.classList.remove('aberto');var c=S.ctx;S.ctx=null;if(c&&c.resolver)c.resolver(c.resultado||null);
    var prox=S.fila.shift();if(prox)setTimeout(function(){abrir(prox.o).then(prox.r);},300);}

  async function abrir(o){
    o=o||{};
    if(!o.processoId||S.desligado||!sb())return null;
    if(S.ctx)return new Promise(function(r){S.fila.push({o:o,r:r});});
    var r;try{r=await sb().rpc('processo_passo',{p_processo:o.processoId});}catch(e){r={error:e};}
    if(r.error){var m=(r.error.message||'')+(r.error.code||'');if(/processo_passo|PGRST202|42883/.test(m)){S.desligado=true;return null;}toast('Não foi possível abrir o registro do próximo passo: '+erroTxt(r.error));return null;}
    var d=r.data||{};if(!d.pode_comentar)return null;
    var lista=await equipe();
    var j=montar();
    var ctx={o:o,d:d,obrigatorio:false,falhou:false}; // 611: opcional, sempre fecha
    var p=new Promise(function(res){ctx.resolver=res;});S.ctx=ctx;
    document.getElementById('spTitulo').textContent=o.titulo||'Registrar a movimentação';
    document.getElementById('spSub').innerHTML=(o.subHtml||esc('Diga o que foi feito. O próximo passo é opcional.'));
    var a=d.atual,resp=(a&&a.responsavel_id)||'';
    var opc=lista.map(function(u){return '<option value="'+esc(u.id)+'"'+(u.id===resp?' selected':'')+'>'+esc(u.nome_completo||u.nome||'')+'</option>';}).join('');
    var h='';
    if(o.rotulo)h+='<p class="sp-rot">'+esc(o.rotulo)+'</p>';
    if(a)h+='<p class="sp-antes">Próximo passo até agora: <b>'+esc(a.proximo)+'</b>'+(a.prazo?' · até '+esc(dm(a.prazo)):'')+'</p>';
    h+='<div><label class="sp-l" for="spFeito">O que foi feito</label><textarea id="spFeito" maxlength="4000">'+esc(o.feito||'')+'</textarea></div>';
    h+='<button type="button" class="sp-abre" id="spAbre" aria-expanded="false" aria-controls="spPassoCorpo"><span class="sp-mais" aria-hidden="true">+</span> Próximo passo e tarefa (opcional)</button>';
    h+='<div id="spPassoCorpo" hidden>';
    h+='<div><label class="sp-l" for="spProx">Próximo passo</label><input type="text" id="spProx" maxlength="1000" autocomplete="off" placeholder="O que vem agora?"></div>';
    h+='<div class="sp-lin"><div><label class="sp-l" for="spPrazo">Prazo</label><input type="date" id="spPrazo" min="'+hoje()+'"></div>'+
       (opc?'<div><label class="sp-l" for="spResp">Quem faz</label><select id="spResp"><option value="">Responsável do processo</option>'+opc+'</select></div>':'')+
       (d.pode_tarefa?'<label class="sp-ck"><input type="checkbox" id="spTarefa"> Criar a tarefa com esse prazo</label>':'')+'</div>';
    h+='<div class="sp-lin"><button type="button" class="sp-atalho" id="spAguardar">⏳ Aguardando o tribunal · conferir em 30 dias</button>'+
       (a?'<label class="sp-ck"><input type="checkbox" id="spContinua"> O próximo passo continua o mesmo</label>':'')+'</div></div>';
    document.getElementById('spCorpo').innerHTML=h;
    var prazo=document.getElementById('spPrazo'),tar=document.getElementById('spTarefa'),cont=document.getElementById('spContinua'),prox=document.getElementById('spProx');
    var abre=document.getElementById('spAbre'),pc=document.getElementById('spPassoCorpo');
    abre.addEventListener('click',function(){var abrir=pc.hidden;abre.setAttribute('aria-expanded',String(abrir));
      if(window.sagaRecolher)window.sagaRecolher(pc,!abrir);else pc.hidden=!abrir;if(abrir)setTimeout(function(){try{prox.focus({preventScroll:true});}catch(e){}},60);});
    var marcar=function(){if(tar&&!tar.dataset.mexeu)tar.checked=!!prazo.value;};
    prazo.addEventListener('change',marcar);prazo.addEventListener('input',marcar);
    if(tar)tar.addEventListener('change',function(){tar.dataset.mexeu='1';});
    if(cont)cont.addEventListener('change',function(){prox.disabled=cont.checked;prazo.disabled=cont.checked;if(tar)tar.disabled=cont.checked;});
    document.getElementById('spAguardar').addEventListener('click',function(){if(cont&&cont.checked){cont.checked=false;cont.dispatchEvent(new Event('change'));}
      prox.value='Aguardando o tribunal; conferir o andamento';prazo.value=maisDias(30);prazo.dispatchEvent(new Event('input',{bubbles:true}));prazo.dispatchEvent(new Event('change',{bubbles:true}));if(tar&&!tar.dataset.mexeu)tar.checked=true;});
    document.getElementById('spPular').hidden=ctx.obrigatorio;
    document.getElementById('spFechar').hidden=true;
    document.getElementById('spErro').hidden=true;
    document.getElementById('spSalvar').disabled=false;
    requestAnimationFrame(function(){j.classList.add('aberto');setTimeout(function(){var fe=document.getElementById('spFeito');if(fe)fe.focus();},80);});
    return p;
  }
  async function salvar(){
    var c=S.ctx;if(!c)return;
    var g=function(id){return document.getElementById(id);};
    var fechado=g('spPassoCorpo').hidden;
    var feito=(g('spFeito').value||'').trim(),cont=g('spContinua'),continua=!fechado&&!!(cont&&cont.checked),prox=(continua||fechado)?'':(g('spProx').value||'').trim();
    var prazo=(continua||fechado)?null:(g('spPrazo').value||null),resp=g('spResp')&&g('spResp').value?g('spResp').value:null,tar=g('spTarefa'),criar=!continua&&!fechado&&!!(tar&&tar.checked);
    var erro=g('spErro');erro.hidden=true;
    var msg=!feito?'Escreva o que foi feito (ou feche a janela).':criar&&!prazo?'Para criar a tarefa, escolha o prazo.':(prazo&&!prox)?'Escreva o próximo passo (ou apague o prazo).':'';
    if(msg){erro.textContent=msg;erro.hidden=false;return;}
    var b=g('spSalvar');b.disabled=true;
    var r;try{r=await sb().rpc('processo_passo_registrar',{p_processo:c.o.processoId,p_feito:feito,p_proximo:prox||null,p_prazo:prazo,p_responsavel:resp,
      p_criar_tarefa:criar,p_origem:c.o.origem||'tarefa',p_continua:continua,p_auto_prefixo:c.o.prefixo||null,p_concluir_tarefa:null});}catch(e){r={error:e};}
    b.disabled=false;
    if(r.error){c.falhou=true;erro.textContent='Não foi possível salvar: '+erroTxt(r.error)+'. Corrija e tente de novo'+(c.obrigatorio?', ou feche e avise o administrador.':'.');erro.hidden=false;g('spFechar').hidden=false;return;}
    c.resultado=r.data||{ok:true};
    fechar();
    toast('Registrado na ficha do processo'+(r.data&&r.data.tarefa_id?': a tarefa do próximo passo foi criada.':'.'));
  }
  window.SagaPasso={abrir:abrir};
})();
