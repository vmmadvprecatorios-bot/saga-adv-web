/* SAGA ADV · Ponto > Férias e licenças por PERÍODO (02/12/2026, Dr. Victor; bloco 521).
   O gestor escolhe o colaborador e o período (de/até) e o banco marca todos os dias como Férias ou Licença
   (ponto_afastamento_salvar); dá para editar o período e desfazer (ponto_afastamento_desfazer). O cálculo
   do ponto já trata esses dias como sempre tratou um dia de Férias/Licença. Só quem cuida do ponto da equipe. */
(function(){
  'use strict';
  var esc=window.sagaEsc||function(t){return String(t==null?'':t).replace(/[&<>"'`]/g,function(c){return '&#'+c.charCodeAt(0)+';';});};
  var lista=[],editando=null,desfazendo=null;
  function dbr(k){return k?k.split('-').reverse().join('/'):'';}
  function erro(e){return esc(window.sagaErroBanco?window.sagaErroBanco(e):(e&&e.message)||'erro');}
  function pode(){return !!(window.state&&state.pode&&state.pode.gerencia);}
  function nomeDe(id){var c=(state.colabs||[]).find(function(x){return x.id===id;});return c?c.nome:'—';}

  function garantirBloco(){
    var aba=document.getElementById('aba-cadastro');if(!aba)return null;
    var b=document.getElementById('afastBloco');
    if(!b){
      b=document.createElement('div');b.id='afastBloco';b.style.marginTop='22px';
      b.innerHTML='<div class="toolbar"><div class="secao-titulo" style="margin:0">Férias e licenças</div>'+
        '<button class="btn-primary btn-sm" id="afastNovo" type="button" style="margin-left:auto">+ Lançar férias ou licença</button></div>'+
        '<p class="sub" style="margin:0 0 10px">Escolha a pessoa e o período: o sistema marca todos os dias como Férias (ou Licença), sem precisar marcar dia a dia. Dá para editar o período ou desfazer.</p>'+
        '<div class="tabela-wrap"><table class="banco"><thead><tr><th>Colaborador</th><th>Tipo</th><th>Período</th><th>Dias</th><th>Observação</th><th></th></tr></thead><tbody id="afastTb"></tbody></table></div>';
      var ref=aba.querySelector('.tabela-wrap');
      ref.parentNode.insertBefore(b,ref.nextSibling);
      document.getElementById('afastNovo').addEventListener('click',function(){abrirForm(null);});
      document.getElementById('afastTb').addEventListener('click',function(ev){
        var bt=ev.target.closest('[data-af]');if(!bt)return;
        var id=bt.dataset.id,acao=bt.dataset.af;
        if(acao==='editar')abrirForm(lista.find(function(x){return x.id===id;}));
        else if(acao==='desfazer'){desfazendo=id;desenhar();}
        else if(acao==='nao'){desfazendo=null;desenhar();}
        else if(acao==='sim')desfazer(id);
      });
    }
    return b;
  }
  function desenhar(){
    var tb=document.getElementById('afastTb');if(!tb)return;
    if(!lista.length){tb.innerHTML='<tr><td colspan="6"><span class="sub">Nenhuma férias ou licença lançada.</span></td></tr>';return;}
    tb.innerHTML=lista.map(function(a){
      var dias=a.dias_marcados+' dia(s)'+(a.dias_pulados?'<div class="sub">'+a.dias_pulados+' não marcado(s): já tinham ponto ou outra situação, ou fora do contrato</div>':'');
      var acoes=desfazendo===a.id
        ?'<span class="sub">Desfazer este período?</span> <button class="btn-secondary btn-sm" data-af="sim" data-id="'+esc(a.id)+'" type="button">Sim, desfazer</button> <button class="btn-secondary btn-sm" data-af="nao" data-id="'+esc(a.id)+'" type="button">Não</button>'
        :'<button class="btn-secondary btn-sm" data-af="editar" data-id="'+esc(a.id)+'" type="button">Editar</button> <button class="btn-secondary btn-sm" data-af="desfazer" data-id="'+esc(a.id)+'" type="button">Desfazer</button>';
      return '<tr><td><div class="cli">'+esc(nomeDe(a.colaborador_id))+'</div></td><td>'+esc(a.tipo)+'</td><td>'+dbr(a.data_ini)+' a '+dbr(a.data_fim)+'</td><td>'+dias+'</td><td>'+esc(a.observacao||'')+'</td><td style="white-space:nowrap">'+acoes+'</td></tr>';
    }).join('');
  }
  async function carregar(){
    if(!pode())return;
    if(!garantirBloco())return;
    var r=await _sb.from('ponto_afastamentos').select('*').eq('ativo',true).order('data_ini',{ascending:false}).limit(300);
    if(r.error){document.getElementById('afastTb').innerHTML='<tr><td colspan="6" style="color:var(--red,#e05252)">Não foi possível ler as férias e licenças: '+erro(r.error)+'</td></tr>';return;}
    lista=r.data||[];desenhar();
  }
  function modal(){
    var m=document.getElementById('modalAfast');if(m)return m;
    m=document.createElement('div');m.className='modal-overlay';m.id='modalAfast';
    m.innerHTML='<div class="modal" style="max-width:560px"><div class="modal-head"><div><h2 id="afTitulo">Lançar férias ou licença</h2><p>Todos os dias do período são marcados de uma vez.</p></div><button class="modal-close" id="afX" type="button" aria-label="Fechar">×</button></div>'+
      '<div class="modal-body"><div class="campo"><label for="afColab">Colaborador</label><select id="afColab"></select></div>'+
      '<div class="grid2"><div class="campo"><label for="afTipo">Tipo</label><select id="afTipo"><option>Férias</option><option>Licença</option></select></div><div></div></div>'+
      '<div class="grid2"><div class="campo"><label for="afIni">De</label><input id="afIni" type="date"></div><div class="campo"><label for="afFim">Até</label><input id="afFim" type="date"></div></div>'+
      '<div class="campo"><label for="afObs">Observação (opcional)</label><input id="afObs" maxlength="200"></div>'+
      '<div id="afErro" role="alert" style="color:var(--red,#e05252);margin-top:6px"></div></div>'+
      '<div class="modal-foot"><button class="btn-secondary" id="afCancelar" type="button">Cancelar</button><button class="btn-primary" id="afSalvar" type="button">Salvar</button></div></div>';
    document.body.appendChild(m);
    ['afX','afCancelar'].forEach(function(i){document.getElementById(i).addEventListener('click',function(){fecharModal('modalAfast');});});
    document.getElementById('afSalvar').addEventListener('click',salvar);
    return m;
  }
  function abrirForm(a){
    editando=a||null;modal();
    var sel=document.getElementById('afColab');
    sel.innerHTML=(state.colabsPonto||state.colabs||[]).map(function(c){return '<option value="'+esc(c.id)+'">'+esc(c.nome)+'</option>';}).join('');
    document.getElementById('afTitulo').textContent=a?'Editar período':'Lançar férias ou licença';
    sel.value=a?a.colaborador_id:sel.value;sel.disabled=!!a;
    document.getElementById('afTipo').value=a?a.tipo:'Férias';
    document.getElementById('afIni').value=a?a.data_ini:'';document.getElementById('afFim').value=a?a.data_fim:'';
    document.getElementById('afObs').value=a?(a.observacao||''):'';
    document.getElementById('afErro').textContent='';
    abrirModal('modalAfast');
  }
  async function salvar(){
    var e=document.getElementById('afErro'),bt=document.getElementById('afSalvar');e.textContent='';
    var ini=document.getElementById('afIni').value,fim=document.getElementById('afFim').value;
    if(!ini||!fim){e.textContent='Escolha a data inicial e a final.';return;}
    if(fim<ini){e.textContent='A data final não pode ser antes da inicial.';return;}
    bt.disabled=true;
    var r=await _sb.rpc('ponto_afastamento_salvar',{p_id:editando?editando.id:null,p_colaborador:document.getElementById('afColab').value,
      p_tipo:document.getElementById('afTipo').value,p_ini:ini,p_fim:fim,p_obs:document.getElementById('afObs').value.trim()||null});
    bt.disabled=false;
    if(r.error){e.innerHTML='Não foi possível salvar: '+erro(r.error);return;}
    fecharModal('modalAfast');
    var d=r.data||{};showToast((editando?'Período atualizado: ':'Lançado: ')+d.dias_marcados+' dia(s) marcado(s)'+(d.dias_pulados?'; '+d.dias_pulados+' não marcado(s) (já tinham ponto ou outra situação)':'')+'.','success');
    carregar();if(window.carregarRoscaEquipePonto)try{carregarRoscaEquipePonto();}catch(x){}
  }
  async function desfazer(id){
    var r=await _sb.rpc('ponto_afastamento_desfazer',{p_id:id});desfazendo=null;
    if(r.error){showToast('Não foi possível desfazer: '+erro(r.error),'error');desenhar();return;}
    showToast('Período desfeito: '+((r.data||{}).dias_liberados||0)+' dia(s) liberado(s).','success');
    carregar();if(window.carregarRoscaEquipePonto)try{carregarRoscaEquipePonto();}catch(x){}
  }
  var orig=window.renderCadastro;
  if(typeof orig==='function'){window.renderCadastro=async function(){var v=await orig.apply(this,arguments);try{await carregar();}catch(x){console.error('Férias e licenças:',x);}return v;};}
  window.SagaPontoAfastamentos={carregar:carregar};
})();
