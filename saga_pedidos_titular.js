/* =====================================================================
   SAGA · Pedidos do titular (25/12/2026, auditoria de LGPD etapa 7, achado L5; bloco 681)
   Administração > Pedidos do titular (pedidos_titular.html), SÓ o administrador geral (o banco recusa os outros).
   Registra o pedido da pessoa (acesso, correção, "não me procurem mais", anonimizar, informação), com o prazo de
   15 dias; mostra ONDE o SAGA tem dados dela (só contagens; nada é copiado) e marca "Não enviar mais".
   NADA é apagado nem anonimizado aqui: isso é a parte 2, com a decisão do Dr. Victor.
   Funções: titular_pedidos_listar, titular_achar, titular_pedido_salvar, titular_relatorio, titular_nao_enviar.
   ===================================================================== */
(function(){
  'use strict';
  var TIPOS=[
    {v:'acesso',n:'O que vocês têm sobre mim (acesso)'},
    {v:'nao_contatar',n:'Não me procurem mais'},
    {v:'correcao',n:'Corrigir um dado'},
    {v:'anonimizar',n:'Apagar ou anonimizar meus dados'},
    {v:'informacao',n:'Com quem vocês compartilham'},
    {v:'outro',n:'Outro pedido'}
  ];
  var TIPO_CURTO={acesso:'Acesso',nao_contatar:'Não procurar',correcao:'Correção',anonimizar:'Anonimizar',informacao:'Compartilhamento',outro:'Outro'};
  var SIT={aberto:'Aberto',em_andamento:'Em andamento',respondido:'Respondido',recusado:'Recusado'};
  var CANAIS=['E-mail','WhatsApp','Telefone','Carta','Presencial','Pelo site','Outro'];
  var D={dados:null,erro:null,filtro:'abertos',achado:null};

  function $(id){return document.getElementById(id);}
  function esc(v){return window.sagaEsc?window.sagaEsc(v==null?'':String(v)):String(v==null?'':v).replace(/[&<>"'`]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;'}[c];});}
  function erroTxt(e){return window.sagaErroBanco?window.sagaErroBanco(e):((e&&e.message)||String(e));}
  function toast(msg,tipo){var w=$('toastWrap');if(!w)return;var t=document.createElement('div');t.className='toast '+(tipo||'');t.textContent=msg;w.appendChild(t);setTimeout(function(){t.remove();},5200);}
  function dataBr(d){if(!d)return '';var m=String(d).match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[3]+'/'+m[2]+'/'+m[1]:'';}
  function dataHoraBr(d){if(!d)return '';try{var x=new Date(d);return x.toLocaleDateString('pt-BR',{timeZone:'America/Maceio'})+' '+x.toLocaleTimeString('pt-BR',{timeZone:'America/Maceio',hour:'2-digit',minute:'2-digit'});}catch(e){return '';}}
  function hojeIso(){try{return new Date().toLocaleDateString('sv-SE',{timeZone:'America/Maceio'});}catch(e){return new Date().toISOString().slice(0,10);}}
  function num(n){return Number(n||0).toLocaleString('pt-BR');}
  function cpfMask(v){var d=String(v||'').replace(/\D/g,'').slice(0,11);var o=d;if(d.length>9)o=d.slice(0,3)+'.'+d.slice(3,6)+'.'+d.slice(6,9)+'-'+d.slice(9);else if(d.length>6)o=d.slice(0,3)+'.'+d.slice(3,6)+'.'+d.slice(6);else if(d.length>3)o=d.slice(0,3)+'.'+d.slice(3);return o;}
  function prazoTxt(p){
    if(p.situacao==='respondido'||p.situacao==='recusado')return {t:'Encerrado em '+dataBr(String(p.respondido_em||'').slice(0,10)||''),c:''};
    var d=Number(p.dias);
    if(d<0)return {t:'Venceu há '+(-d)+(d===-1?' dia':' dias')+' ('+dataBr(p.prazo)+')',c:'vermelho'};
    if(d===0)return {t:'Vence hoje ('+dataBr(p.prazo)+')',c:'vermelho'};
    return {t:'Faltam '+d+(d===1?' dia':' dias')+' ('+dataBr(p.prazo)+')',c:d<=3?'amarelo':''};
  }
  function selo(s){return '<span class="pt-selo pt-s-'+esc(s)+'">'+esc(SIT[s]||s)+'</span>';}

  // ---------- dados ----------
  async function carregar(){
    var r=await _sb.rpc('titular_pedidos_listar',{p_filtro:D.filtro});
    if(r.error){D.erro=r.error;D.dados=null;}else{D.erro=null;D.dados=r.data||{};}
    desenhar();
  }
  function desenhar(){
    $('ptCarga').hidden=true;
    if(D.erro){
      var negado=D.erro.code==='42501';
      $('ptCorpo').hidden=true;$('ptNovo').hidden=true;
      $('ptCarga').hidden=false;
      $('ptCarga').innerHTML='<div class="erro-caixa"><b>'+(negado?'Só o administrador geral atende os pedidos do titular.':'Não consegui carregar os pedidos.')+'</b>'+esc(erroTxt(D.erro))+'</div>';
      return;
    }
    $('ptCorpo').hidden=false;$('ptNovo').hidden=false;
    var c=D.dados.contagem||{};
    $('ptNumeros').innerHTML=
      '<div class="pt-num"><b>'+num(c.abertos)+'</b><span>Abertos</span></div>'+
      '<div class="pt-num'+(c.vencendo?' amarelo':'')+'"><b>'+num(c.vencendo)+'</b><span>Vencem em até 3 dias</span></div>'+
      '<div class="pt-num'+(c.vencidos?' vermelho':'')+'"><b>'+num(c.vencidos)+'</b><span>Prazo vencido</span></div>'+
      '<div class="pt-num"><b>'+num(c.encerrados)+'</b><span>Respondidos ou recusados</span></div>';
    var l=D.dados.pedidos||[];
    if(!l.length){
      $('ptLista').innerHTML='<div class="vazio"><b>'+(D.filtro==='abertos'?'Nenhum pedido aberto.':'Nenhum pedido aqui.')+'</b>Quando alguém pedir os próprios dados, para não ser mais procurado ou para apagar os dados, registre em "+ Novo pedido".</div>';
      return;
    }
    $('ptLista').innerHTML='<div class="pt-lista">'+l.map(function(p){
      var pz=prazoTxt(p);
      var quem=[p.codigo,p.cpf].filter(Boolean).join(' · ')||'sem ficha ligada';
      return '<div class="pt-linha" role="button" tabindex="0" data-id="'+esc(p.id)+'">'+
        '<div class="pt-nome">'+esc(p.nome)+'<small>'+esc(quem)+' · recebido em '+esc(dataBr(p.recebido_em))+(p.canal?' por '+esc(p.canal):'')+'</small></div>'+
        '<div class="pt-tipos">'+(p.tipos||[]).map(function(t){return esc(TIPO_CURTO[t]||t);}).join(', ')+(p.nao_enviar_em?' · <b>Não enviar mais</b>':'')+'</div>'+
        '<div class="pt-prazo '+pz.c+'">'+esc(pz.t)+'</div>'+
        '<div>'+selo(p.situacao)+'</div></div>';
    }).join('')+'</div>';
  }

  // ---------- janela ----------
  function abrir(html){
    $('ptJCaixa').innerHTML=html;
    var mo=$('ptJanela');mo.classList.add('aberto');
    var f=mo.querySelector('[data-foco]');if(f)setTimeout(function(){f.focus();},60);
  }
  function fechar(){$('ptJanela').classList.remove('aberto');D.achado=null;}
  function erroJanela(m){var e=$('ptJErro');if(e)e.textContent=m||'';}

  function janelaNovo(){
    D.achado=null;
    abrir('<div class="md-cab"><h2 id="ptJTitulo">Novo pedido do titular</h2><p>Escreva o CPF de quem pediu e clique em "Procurar no SAGA" para ligar o pedido à ficha ou à Base única. O prazo de resposta é de 15 dias a partir do dia em que o pedido chegou.</p></div>'+
      '<div class="md-corpo">'+
        '<div class="md-grade">'+
          '<div class="md-campo"><label for="ptCpf">CPF</label><input id="ptCpf" inputmode="numeric" autocomplete="off" placeholder="000.000.000-00" data-foco></div>'+
          '<div class="md-campo"><label for="ptNome">Nome de quem pediu</label><input id="ptNome" autocomplete="off"></div>'+
        '</div>'+
        '<div><button class="btn" type="button" id="ptProcurar">Procurar no SAGA</button></div>'+
        '<div id="ptAchados"></div>'+
        '<div class="md-campo"><label>O que a pessoa pediu</label><div class="pt-tipos-esc">'+TIPOS.map(function(t){return '<label><input type="checkbox" name="ptTipo" value="'+t.v+'"> '+esc(t.n)+'</label>';}).join('')+'</div></div>'+
        '<div class="md-grade">'+
          '<div class="md-campo"><label for="ptCanal">Por onde chegou</label><select id="ptCanal"><option value="">Escolha</option>'+CANAIS.map(function(c){return '<option>'+esc(c)+'</option>';}).join('')+'</select></div>'+
          '<div class="md-campo"><label for="ptRecebido">Chegou em</label><input id="ptRecebido" type="date" value="'+hojeIso()+'" max="'+hojeIso()+'"></div>'+
        '</div>'+
        '<div class="md-campo inteiro"><label for="ptOque">Com as palavras da pessoa (resumo)</label><textarea id="ptOque" placeholder="Ex.: pediu por e-mail para não receber mais cartas"></textarea></div>'+
        '<div class="md-erro" id="ptJErro" role="alert"></div>'+
      '</div>'+
      '<div class="md-rod"><button class="btn" type="button" data-pt-fechar>Cancelar</button><button class="btn btn-ouro" type="button" id="ptSalvarNovo">Registrar o pedido</button></div>');
    var cpf=$('ptCpf');cpf.addEventListener('input',function(){var p=cpf.selectionStart,a=cpf.value.length;cpf.value=cpfMask(cpf.value);var d=cpf.value.length-a;try{cpf.setSelectionRange(p+d,p+d);}catch(e){}});
    $('ptProcurar').addEventListener('click',procurar);
    $('ptSalvarNovo').addEventListener('click',salvarNovo);
  }
  async function procurar(){
    erroJanela('');
    var cpf=$('ptCpf').value.replace(/\D/g,''),nome=$('ptNome').value.trim();
    if(!cpf&&!nome){erroJanela('Escreva o CPF (ou, se não tiver, o nome completo) para procurar');return;}
    if(cpf&&cpf.length!==11){erroJanela('O CPF precisa de 11 números');return;}
    $('ptAchados').innerHTML='<div class="dv-resumo">Procurando…</div>';
    var r=await _sb.rpc('titular_achar',{p_cpf:cpf||null,p_nome:nome||null});
    if(r.error){$('ptAchados').innerHTML='';erroJanela('Não consegui procurar: '+erroTxt(r.error));return;}
    var f=(r.data&&r.data.fichas)||[],b=(r.data&&r.data.bases)||[];
    if(!f.length&&!b.length){$('ptAchados').innerHTML='<div class="pt-aviso">Não achei essa pessoa nas fichas nem na Base única. Dá para registrar o pedido assim mesmo: a resposta é que o SAGA não tem dados dela (confira antes pelo nome).</div>';return;}
    var h='<div class="md-campo"><label>Achados no SAGA (escolha um)</label><div class="pt-achados">';
    f.forEach(function(x,i){h+='<label class="pt-achado"><input type="radio" name="ptAchado" value="f:'+esc(x.id)+'"'+(i===0?' checked':'')+' data-nome="'+esc(x.nome)+'"><span>Ficha: '+esc(x.nome)+' '+(x.codigo?'· '+esc(x.codigo):'')+'<small>'+esc(x.cpf||'sem CPF')+' · achada pelo '+esc(x.como)+(x.excluida?' · ficha excluída':'')+'</small></span></label>';});
    b.forEach(function(x,i){h+='<label class="pt-achado"><input type="radio" name="ptAchado" value="b:'+esc(x.id)+'"'+(!f.length&&i===0?' checked':'')+' data-nome="'+esc(x.nome||'')+'"><span>Base única: '+esc(x.nome||'sem nome')+'<small>'+esc(x.cpf||'sem CPF')+' · achada pelo '+esc(x.como)+(x.ficha_id?' · ligada a uma ficha':'')+'</small></span></label>';});
    h+='<label class="pt-achado"><input type="radio" name="ptAchado" value=""><span>Nenhum destes</span></label></div></div>';
    $('ptAchados').innerHTML=h;
    var n=$('ptNome');if(!n.value.trim()){var s=document.querySelector('input[name=ptAchado]:checked');if(s&&s.dataset.nome)n.value=s.dataset.nome;}
  }
  async function salvarNovo(){
    erroJanela('');
    var p={nome:$('ptNome').value.trim(),cpf:$('ptCpf').value.replace(/\D/g,'')||null,canal:$('ptCanal').value||null,
      o_que_pediu:$('ptOque').value.trim()||null,recebido_em:$('ptRecebido').value||null,
      tipos:[].slice.call(document.querySelectorAll('input[name=ptTipo]:checked')).map(function(i){return i.value;})};
    var a=document.querySelector('input[name=ptAchado]:checked');
    if(a&&a.value){var k=a.value.split(':');if(k[0]==='f')p.pessoa_id=k[1];else p.base_id=k[1];}
    if(!p.nome){erroJanela('Escreva o nome de quem fez o pedido');return;}
    if(p.cpf&&p.cpf.length!==11){erroJanela('O CPF precisa de 11 números');return;}
    if(!p.tipos.length){erroJanela('Marque o que a pessoa pediu');return;}
    var bt=$('ptSalvarNovo');bt.disabled=true;
    var r=await _sb.rpc('titular_pedido_salvar',{p:p});
    bt.disabled=false;
    if(r.error){erroJanela('Não consegui registrar: '+erroTxt(r.error));return;}
    fechar();toast('Pedido registrado. Prazo para responder: '+dataBr(r.data.prazo));
    D.filtro='abertos';marcarFiltro();carregar();
  }

  function pedidoPorId(id){return ((D.dados&&D.dados.pedidos)||[]).find(function(x){return String(x.id)===String(id);});}
  function janelaPedido(id){
    var p=pedidoPorId(id);if(!p)return;
    var pz=prazoTxt(p),fechado=p.situacao==='respondido'||p.situacao==='recusado';
    var quem=[p.codigo,p.cpf].filter(Boolean).join(' · ');
    abrir('<div class="md-cab"><h2 id="ptJTitulo">'+esc(p.nome)+'</h2><p>'+selo(p.situacao)+' · '+esc(quem||'sem ficha ligada')+' · recebido em '+esc(dataBr(p.recebido_em))+(p.canal?' por '+esc(p.canal):'')+' · <span class="pt-prazo '+pz.c+'">'+esc(pz.t)+'</span></p></div>'+
      '<div class="md-corpo">'+
        '<div class="md-campo"><label>O que pediu</label><div>'+(p.tipos||[]).map(function(t){var x=TIPOS.find(function(y){return y.v===t;});return esc(x?x.n:t);}).join('<br>')+'</div>'+(p.o_que_pediu?'<p style="margin-top:6px">'+esc(p.o_que_pediu)+'</p>':'')+'</div>'+
        '<div class="pt-barra">'+
          '<button class="btn" type="button" id="ptRel">Ver o que o SAGA tem desta pessoa</button>'+
          (p.nao_enviar_em?'<span class="dv-resumo" style="margin:0">Marcado "Não enviar mais" em '+esc(dataHoraBr(p.nao_enviar_em))+'</span>':'<button class="btn" type="button" id="ptNaoEnviar">Marcar "Não enviar mais"</button>')+
        '</div>'+
        '<div id="ptRelCaixa"></div>'+
        ((p.tipos||[]).indexOf('anonimizar')>=0?'<div class="pt-aviso">Apagar ou anonimizar ainda não é feito por esta tela (parte 2, depende da decisão do Dr. Victor sobre o que pode sair). Processo em andamento e documento de processo ficam guardados porque a lei manda; responda isso à pessoa.</div>':'')+
        '<div class="md-grade">'+
          '<div class="md-campo"><label for="ptSit">Situação</label><select id="ptSit">'+Object.keys(SIT).map(function(s){return '<option value="'+s+'"'+(s===p.situacao?' selected':'')+'>'+esc(SIT[s])+'</option>';}).join('')+'</select></div>'+
        '</div>'+
        '<div class="md-campo inteiro"><label for="ptResp">Resposta dada à pessoa</label><textarea id="ptResp" placeholder="O que foi respondido, quando e por onde">'+esc(p.resposta||'')+'</textarea></div>'+
        '<div class="md-campo inteiro"><label>Histórico</label><div class="pt-hist">'+(p.historico||[]).slice().reverse().map(function(h){return '<div>'+esc(h.o_que||'')+'<br><small>'+esc(dataHoraBr(h.em))+(h.por&&window.sagaNomePessoa&&window.sagaNomePessoa(h.por)?' · '+esc(window.sagaNomePessoa(h.por)):'')+'</small></div>';}).join('')+'</div></div>'+
        '<div class="md-erro" id="ptJErro" role="alert"></div>'+
      '</div>'+
      '<div class="md-rod"><button class="btn" type="button" data-pt-fechar>Fechar</button><button class="btn btn-ouro" type="button" id="ptSalvar">Salvar</button></div>');
    $('ptRel').addEventListener('click',function(){relatorio(p);});
    var ne=$('ptNaoEnviar');if(ne)ne.addEventListener('click',function(){naoEnviar(p,ne);});
    $('ptSalvar').addEventListener('click',function(){salvar(p);});
  }
  async function relatorio(p){
    var cx=$('ptRelCaixa');cx.innerHTML='<div class="dv-resumo">Procurando em todo o SAGA… (pode levar alguns segundos)</div>';
    var r=await _sb.rpc('titular_relatorio',{p_pedido:p.id});
    if(r.error){cx.innerHTML='<div class="erro-caixa"><b>Não consegui montar o relatório.</b>'+esc(erroTxt(r.error))+'</div>';return;}
    var d=r.data||{},fi=d.fichas||[],onde=d.onde||[],ba=d.bases||[];
    var h='<div class="pt-aviso">';
    if(!fi.length&&!ba.length)h+='<b>Não achei dados desta pessoa no SAGA</b> (nem ficha, nem Base única). ';
    fi.forEach(function(f){h+='<b>Ficha '+esc(f.codigo||'')+'</b>: '+num(f.processos)+' processo(s), '+num(f.processos_ativos)+' em andamento'+(f.tem_perfil?', com perfil funcional':'')+(f.excluida?', ficha excluída':'')+'. ';});
    h+='</div>';
    if(onde.length)h+='<table class="pt-rel"><tbody>'+onde.map(function(o){return '<tr><td>'+esc(o.onde)+'</td><td>'+num(o.quantos)+'</td></tr>';}).join('')+'</tbody></table>';
    if(ba.length)h+='<table class="pt-rel"><tbody>'+ba.map(function(b){return '<tr><td>Base única: '+esc((b.fontes||[]).join(', ')||'sem fonte')+(b.nao_enviar?' · <b>Não enviar mais</b>':'')+'</td><td>'+esc(b.situacao||'')+'</td></tr>';}).join('')+'</tbody></table>';
    h+='<table class="pt-rel"><tbody><tr><td>Registro de atividades (linhas que citam a pessoa)</td><td>'+num(d.registro&&d.registro.linhas)+'</td></tr></tbody></table>';
    if(d.obs)h+='<p class="dv-resumo" style="margin-top:8px">'+esc(d.obs)+'</p>';
    h+='<div><button class="btn" type="button" id="ptRelPdf">Salvar o relatório em PDF</button></div>';
    cx.innerHTML=h;
    $('ptRelPdf').addEventListener('click',function(){pdf(p,d);});
  }
  function pdf(p,d){
    if(!window.SagaPdf){toast('O gerador de PDF não carregou: recarregue a tela','error');return;}
    var fi=d.fichas||[],onde=d.onde||[],ba=d.bases||[];
    var h='<p>Pedido nº '+esc(p.id)+' · recebido em '+esc(dataBr(p.recebido_em))+(p.canal?' por '+esc(p.canal):'')+' · prazo '+esc(dataBr(p.prazo))+'</p>'+
      '<p>Titular: '+esc(p.nome)+(p.cpf?' · CPF '+esc(p.cpf):'')+'</p>';
    if(fi.length)h+='<table class="tab"><thead><tr><th>Ficha</th><th>Processos</th><th>Em andamento</th></tr></thead><tbody>'+fi.map(function(f){return '<tr><td>'+esc(f.codigo||'')+'</td><td>'+num(f.processos)+'</td><td>'+num(f.processos_ativos)+'</td></tr>';}).join('')+'</tbody></table>';
    h+='<table class="tab"><thead><tr><th>Onde o SAGA tem dados</th><th>Quantos</th></tr></thead><tbody>'+
      (onde.length?onde.map(function(o){return '<tr><td>'+esc(o.onde)+'</td><td>'+num(o.quantos)+'</td></tr>';}).join(''):'<tr><td>Nenhum registro ligado a uma ficha</td><td>0</td></tr>')+
      ba.map(function(b){return '<tr><td>Base única ('+esc((b.fontes||[]).join(', '))+')</td><td>1</td></tr>';}).join('')+
      '<tr><td>Registro de atividades</td><td>'+num(d.registro&&d.registro.linhas)+'</td></tr></tbody></table>';
    if(d.obs)h+='<p>'+esc(d.obs)+'</p>';
    h+='<p>Uso interno do escritório. Para responder ao titular, descreva os dados de cada lugar em linguagem simples.</p>';
    window.SagaPdf.imprimir({titulo:'Pedido do titular nº '+p.id,subtitulo:'Onde o SAGA tem dados da pessoa (LGPD, art. 18)',arquivo:'pedido_titular_'+p.id,paginas:[h]});
  }
  async function naoEnviar(p,bt){
    var ok=window.sagaConfirmar?await window.sagaConfirmar('Marcar "Não enviar mais"?','A pessoa deixa de receber cartas, e-mails e informativos do escritório. Ela continua na Base única e nada é apagado.','Marcar',false):true;
    if(!ok)return;
    bt.disabled=true;
    var r=await _sb.rpc('titular_nao_enviar',{p_pedido:p.id,p_o_que_disse:null});
    bt.disabled=false;
    if(r.error){erroJanela('Não consegui marcar: '+erroTxt(r.error));return;}
    toast('Marcado "Não enviar mais"');
    await carregar();janelaPedido(p.id);
  }
  async function salvar(p){
    erroJanela('');
    var sit=$('ptSit').value,resp=$('ptResp').value.trim();
    if((sit==='respondido'||sit==='recusado')&&!resp){erroJanela('Escreva a resposta dada à pessoa antes de encerrar o pedido');return;}
    var bt=$('ptSalvar');bt.disabled=true;
    var r=await _sb.rpc('titular_pedido_salvar',{p:{id:p.id,situacao:sit,resposta:resp}});
    bt.disabled=false;
    if(r.error){erroJanela('Não consegui salvar: '+erroTxt(r.error));return;}
    fechar();toast('Pedido salvo');carregar();
  }

  function marcarFiltro(){[].forEach.call(document.querySelectorAll('#ptFiltro .pill'),function(b){b.classList.toggle('active',b.dataset.f===D.filtro);});}
  function ligar(){
    $('ptNovo').addEventListener('click',janelaNovo);
    $('ptFiltro').addEventListener('click',function(e){var b=e.target.closest('.pill');if(!b)return;D.filtro=b.dataset.f;marcarFiltro();carregar();});
    $('ptLista').addEventListener('click',function(e){var l=e.target.closest('.pt-linha');if(l)janelaPedido(l.dataset.id);});
    $('ptLista').addEventListener('keydown',function(e){if(e.key!=='Enter'&&e.key!==' ')return;var l=e.target.closest('.pt-linha');if(l){e.preventDefault();janelaPedido(l.dataset.id);}});
    $('ptJanela').addEventListener('click',function(e){if(e.target===$('ptJanela')||e.target.closest('[data-pt-fechar]'))fechar();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&$('ptJanela').classList.contains('aberto'))fechar();});
  }
  window.SagaPedidosTitular={carregar:carregar,estado:function(){return D;}};
  (async function(){
    if(window.SagaUI&&SagaUI.carregar)await SagaUI.carregar('pedidos_titular');
    var ss=await _sb.auth.getSession();if(!ss.data||!ss.data.session){location.href='login_padrao_metalico.html';return;}
    ligar();
    if(window.sagaEquipe)window.sagaEquipe().catch(function(){});
    await carregar();
    document.addEventListener('saga-atualizar',carregar);
  })();
})();
