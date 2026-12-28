/* =====================================================================
   SAGA · Consulta automática na Lemit (28/12/2026, Dr. Victor aprovou o plano "Captação automática"; bloco 730)
   Pedidos de busca > "Consulta automática", SÓ o administrador geral (o banco recusa os outros).
   A chave da Lemit vai direto para o cofre do banco (a tela só mostra os 4 últimos caracteres); quem consulta é a função
   do servidor consulta-lemit. Ordem obrigatória: guardar a chave, testar a ligação, consultar 1, ver o custo e só então ligar.
   ===================================================================== */
(function(){
  'use strict';
  var P=null,espera=null;
  function $(id){return document.getElementById(id);}
  function esc(v){return window.sagaEsc(v==null?'':String(v));}
  function erro(e){return String(window.sagaErroBanco?window.sagaErroBanco(e):((e&&e.message)||e));}
  function num(n){return Number(n||0).toLocaleString('pt-BR');}
  function reais(n){return n==null?'ainda não medido':Number(n).toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:4});}
  function quando(d){return d?new Date(d).toLocaleString('pt-BR',{timeZone:'America/Maceio',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'';}
  var SIT={gravada:['Já na ficha','ok'],conferir:['Conferir','av'],nao_achado:['Não encontrado','nt'],invalido:['CPF recusado','av'],bloqueado:['CPF bloqueado na Lemit','av'],passageiro:['Vai tentar de novo','av'],parou:['Parou','er'],falhou:['Falhou','er'],reservada:['Consultando…','nt']};

  function estado(c){
    if(!P.tem_chave)return ['nt','Falta guardar a chave da API da Lemit.'];
    if(c.saldo_erro)return ['er','A ligação com a Lemit falhou em '+esc(quando(c.testado_em))+': '+esc(c.saldo_erro)];
    if(!c.ligacao_ok_em)return ['av','Chave guardada (final '+esc(c.chave_final)+'). Teste a ligação.'];
    if(c.parado_em&&(!c.parado_ate||new Date(c.parado_ate)>new Date()))return ['er','Parou em '+esc(quando(c.parado_em))+': '+esc(c.parado_motivo)+(c.parado_ate?' Volta sozinha em '+esc(quando(c.parado_ate))+'.':' Resolva e clique em “Ligar”.')];
    if(!c.ligado)return ['nt','Desligada. A ligação com a Lemit está funcionando.'];
    if(P.usadas_hoje>=c.limite_dia)return ['av','Ligada. O limite de hoje foi atingido; continua amanhã.'];
    return ['ok',P.na_fila?'Ligada: consulta até 10 pessoas a cada 10 minutos, das 7h às 20h (domingo, das 8h às 20h).':'Ligada. Nenhum pedido esperando.'];
  }
  function resumo(x){
    var r=x.resumo;if(!r)return esc(x.mensagem||'');
    var p=[['telefone','telefone','telefones'],['email','e-mail','e-mails'],['endereco','endereço','endereços'],['parentes','parente','parentes']].filter(function(k){return r[k[0]]>0;}).map(function(k){return r[k[0]]+' '+(r[k[0]]===1?k[1]:k[2]);});
    return p.length?p.join(', '):'nada novo: já estava tudo na ficha';
  }
  function desenhar(){
    var c=P.config||{},s=estado(c),alvo=$('caCorpo');if(!alvo)return;
    var ligada=c.ligado&&!(c.parado_em&&(!c.parado_ate||new Date(c.parado_ate)>new Date())),pode=P.tem_chave&&c.ligacao_ok_em;
    alvo.innerHTML='<div class="ca-estado '+s[0]+'" role="status">'+s[1]+'</div>'
      +'<div class="ca-nums"><div><b>'+num(P.na_fila)+'</b><span>na fila, com CPF</span></div><div><b>'+num(P.usadas_hoje)+' de '+num(c.limite_dia)+'</b><span>consultas hoje</span></div>'
      +'<div><b>'+(c.saldo==null?'—':num(c.saldo))+'</b><span>saldo na Lemit'+(c.saldo_em?' ('+esc(quando(c.saldo_em))+')':'')+'</span></div><div><b class="p">'+esc(reais(c.custo_consulta))+'</b><span>custo de cada consulta</span></div></div>'
      +(P.sem_cpf?'<p class="ca-nota">'+num(P.sem_cpf)+(P.sem_cpf===1?' pedido está sem CPF e continua':' pedidos estão sem CPF e continuam')+' para uma pessoa atender.</p>':'')
      +'<form class="ca-linha" id="caFormChave"><div><label for="caChave">Chave da API da Lemit'+(c.chave_final?' (guardada, final '+esc(c.chave_final)+')':'')+'</label><input id="caChave" type="password" autocomplete="off" spellcheck="false" placeholder="'+(c.chave_final?'Colar outra para trocar':'Cole aqui')+'"></div><button class="btn" type="submit">Guardar</button></form>'
      +'<div class="ca-linha"><div><label for="caLimite">Limite de consultas por dia</label><input id="caLimite" inputmode="numeric" maxlength="4" value="'+esc(c.limite_dia)+'"></div><div><label for="caRepetir">Não pagar o mesmo CPF de novo por (dias)</label><input id="caRepetir" inputmode="numeric" maxlength="3" value="'+esc(c.repetir_dias)+'"></div><button class="btn" type="button" data-ca="limites">Salvar</button></div>'
      +'<div class="ca-acoes"><button class="btn" type="button" data-ca="testar"'+(P.tem_chave?'':' disabled')+'>Testar a ligação</button><button class="btn" type="button" data-ca="um"'+(pode&&P.na_fila?'':' disabled')+'>Consultar 1 pessoa</button>'
      +'<button class="btn btn-ouro" type="button" data-ca="'+(ligada?'desligar':'ligar')+'"'+(pode?'':' disabled')+'>'+(ligada?'Desligar':'Ligar')+'</button></div>'
      +'<h4>Últimas consultas</h4>'+((P.ultimas||[]).length?'<ul class="ca-lista">'+P.ultimas.map(function(x){var t=SIT[x.situacao]||[x.situacao,'nt'];
        return '<li><a href="ficha_cliente_padrao_metalico_FINAL.html?pessoa_id='+encodeURIComponent(x.pessoa_id)+'&aba=localizacao&pedido_busca='+encodeURIComponent(x.pedido_id)+'">'+esc(x.nome)+'</a> <small>'+esc(x.codigo||'')+(x.parentesco&&x.parentesco!=='Cliente'?' · '+esc(x.parentesco):'')+' · '+esc(quando(x.quando))+'</small><span class="ca-sit '+t[1]+'">'+esc(t[0])+'</span><p>'+resumo(x)+'</p></li>';}).join('')+'</ul>':'<p class="ca-nota">Nenhuma consulta ainda.</p>')
      +'<p class="ca-nota">Quando o CPF e o nome conferem, os contatos e os parentes entram direto na ficha, só onde falta. Se o nome não conferir, nada é gravado e o pedido vai para quem pediu conferir. Se a Lemit achar contato, a Data Solution não é consultada. Renda e score não entram no SAGA.</p>';
  }
  async function ler(quieto){
    var r=await _sb.rpc('consulta_auto_painel');
    if(r.error){if(!quieto||!P)$('caCorpo').innerHTML='<div class="ca-estado er" role="alert">Não foi possível ler a consulta automática: '+esc(erro(r.error))+'</div><div class="ca-acoes"><button class="btn" type="button" data-ca="reler">Tentar de novo</button></div>';else window.sagaAviso('Não foi possível atualizar: '+erro(r.error),'error');return false;}
    P=r.data;desenhar();return true;
  }
  async function chamar(nome,args,aviso){
    var r=await _sb.rpc(nome,args);
    if(r.error){window.sagaAviso('Não deu certo: '+erro(r.error),'error');return false;}
    if(aviso)window.sagaAviso(aviso,'success');
    if(r.data&&r.data.config){P=r.data;desenhar();}
    return true;
  }
  // a consulta roda no servidor: espera a resposta aparecer (até 1 minuto) e diz se não apareceu
  function aguardar(mudou,texto){
    var n=0;clearInterval(espera);var e=document.querySelector('#caCorpo .ca-estado');if(e){e.className='ca-estado nt';e.textContent=texto;}
    document.querySelectorAll('#caCorpo [data-ca]').forEach(function(b){b.disabled=true;});
    espera=setInterval(async function(){
      if(!$('caJanela').classList.contains('aberto')){clearInterval(espera);return;}
      n++;var r=await _sb.rpc('consulta_auto_painel');
      if(!r.error&&mudou(r.data)){clearInterval(espera);P=r.data;desenhar();if(window.carregar)window.carregar();}
      else if(n>=20){clearInterval(espera);await ler();window.sagaAviso('A resposta não chegou em 1 minuto. Veja a situação e tente de novo.','error');}
    },window.SAGA_CA_ESPERA||3000);
  }
  async function acao(b){
    var a=b.dataset.ca,c=P&&P.config||{};
    if(a==='reler'){await ler();return;}
    b.disabled=true;
    if(a==='limites'){var l=Number(String($('caLimite').value).replace(/\D/g,'')),d=Number(String($('caRepetir').value).replace(/\D/g,''));await chamar('consulta_auto_config_salvar',{p_limite_dia:l,p_repetir_dias:d},'Limites salvos.');}
    else if(a==='testar'){var antes=c.testado_em;if(await chamar('consulta_auto_agora',{p_quantos:0}))return aguardar(function(x){return x.config.testado_em!==antes;},'Falando com a Lemit…');}
    else if(a==='um'){
      if(await window.sagaConfirmar('Consultar 1 pessoa agora?','Gasta uma consulta do saldo da Lemit. Depois dela, o custo aparece aqui.','Consultar 1',false)){
        var u=(P.ultimas[0]||{}).quando;
        if(await chamar('consulta_auto_agora',{p_quantos:1}))return aguardar(function(x){var k=x.ultimas[0];return k&&k.quando!==u&&k.situacao!=='reservada'&&x.config.testado_em!==c.testado_em;},'Consultando 1 pessoa…');}
    }
    else if(a==='ligar'){
      var por=c.custo_consulta==null?'O custo de cada consulta ainda não foi medido (use “Consultar 1 pessoa”).':'Cada consulta custa '+reais(c.custo_consulta)+': até '+Number(c.custo_consulta*c.limite_dia).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})+' por dia no limite atual.';
      if(await window.sagaConfirmar('Ligar a consulta automática?','Há '+num(P.na_fila)+' na fila. '+por,'Ligar',false))await chamar('consulta_auto_config_salvar',{p_ligado:true},'Consulta automática ligada.');}
    else if(a==='desligar')await chamar('consulta_auto_config_salvar',{p_ligado:false},'Consulta automática desligada.');
    if(b.isConnected)b.disabled=false;
  }
  async function abrir(){$('caJanela').classList.add('aberto');if(!P)$('caCorpo').innerHTML='<p class="ca-nota">Carregando…</p>';await ler();}
  function fechar(){clearInterval(espera);$('caJanela').classList.remove('aberto');var i=$('caChave');if(i)i.value='';}
  function montar(){
    var st=document.createElement('style');
    st.textContent='.ca-estado{padding:10px 12px;border-radius:10px;border:1px solid var(--border);background:var(--panel);font-size:12.5px}.ca-estado.ok{border-color:var(--success,#16a34a)}.ca-estado.av{border-color:var(--warning,#d97706)}.ca-estado.er{border-color:var(--danger,#e5484d)}'
      +'.ca-nums{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.ca-nums>div{padding:9px 11px;border:1px solid var(--border-soft);border-radius:10px}.ca-nums b{display:block;font-size:18px;font-weight:600}.ca-nums b.p{font-size:14px;line-height:27px}.ca-nums span{font-size:11px;color:var(--muted)}'
      +'.ca-linha{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap}.ca-linha>div{flex:1 1 180px;min-width:0}.ca-linha label{display:block;margin-bottom:5px}.ca-linha input{width:100%;height:36px;border-radius:10px;border:1px solid var(--border-soft);background:var(--panel);padding:0 11px;font-size:12.5px}'
      +'.ca-acoes{display:flex;gap:8px;flex-wrap:wrap}.ca-nota{font-size:11.5px;color:var(--muted)}#caCorpo h4{font-size:12px;margin-top:4px}.ca-lista{list-style:none;display:flex;flex-direction:column;gap:6px}.ca-lista li{padding:8px 10px;border:1px solid var(--border-soft);border-radius:9px;font-size:12.5px;overflow-wrap:anywhere}.ca-lista a{color:var(--text);font-weight:600}.ca-lista small{color:var(--muted);font-size:11px}.ca-lista p{font-size:11.5px;color:var(--muted);margin-top:2px}'
      +'.ca-sit{float:right;margin-left:8px;font-size:11px;border:1px solid var(--border-soft);border-radius:999px;padding:1px 9px}.ca-sit.ok{border-color:var(--success,#16a34a)}.ca-sit.av{border-color:var(--warning,#d97706)}.ca-sit.er{border-color:var(--danger,#e5484d)}'
      +'@media(max-width:760px),(pointer:coarse) and (max-height:500px){.ca-nums{grid-template-columns:repeat(2,minmax(0,1fr))}.ca-linha input{height:42px;font-size:16px}}';
    document.head.appendChild(st);
    var j=document.createElement('div');j.className='mo';j.id='caJanela';j.setAttribute('role','dialog');j.setAttribute('aria-modal','true');j.setAttribute('aria-labelledby','caTitulo');
    j.innerHTML='<div class="md larga"><div class="md-cab"><div><h2 id="caTitulo">Consulta automática na Lemit</h2><p>Atende sozinha os pedidos de busca que têm CPF.</p></div><button class="md-x" type="button" data-ca-fechar aria-label="Fechar">✕</button></div><div class="md-corpo" id="caCorpo"></div></div>';
    document.body.appendChild(j);
    j.addEventListener('click',function(ev){if(ev.target===j||ev.target.closest('[data-ca-fechar]')){fechar();return;}var b=ev.target.closest('[data-ca]');if(b&&!b.disabled)acao(b);});
    j.addEventListener('submit',async function(ev){ev.preventDefault();var i=$('caChave'),v=i.value.trim();if(!v){window.sagaAviso('Cole a chave da Lemit.','error');i.focus();return;}
      var b=ev.target.querySelector('button');b.disabled=true;i.value='';if(!(await chamar('consulta_auto_config_salvar',{p_chave:v},'Chave guardada no cofre.'))&&b.isConnected)b.disabled=false;});
    document.addEventListener('keydown',function(ev){if(ev.key==='Escape'&&j.classList.contains('aberto')&&!document.querySelector('#sagaConfirma,.saga-perg'))fechar();});
    var cab=document.querySelector('.page-head'),bt=document.createElement('button');bt.type='button';bt.className='btn';bt.id='caAbrir';bt.textContent='Consulta automática';bt.addEventListener('click',abrir);cab.appendChild(bt);
  }
  // só o administrador geral vê; o banco também confere
  async function iniciar(){var p=null;try{p=await window.sagaPerfil();}catch(e){}if(p&&p.eh_administrador)montar();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
})();
