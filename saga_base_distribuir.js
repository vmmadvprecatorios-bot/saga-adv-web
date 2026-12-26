/* SAGA ADV · Base única > Pessoas: marcar pessoas e distribuir para a Captação (26/12/2026, Dr. Victor; blocos 713 a 715).
   Só o administrador geral (o banco recusa os outros). Cada pessoa vira um cartão em "Não iniciado", já com o colaborador;
   ficha repetida nunca é criada; quem não pode ir fica de fora com o motivo; dá para desfazer sem apagar nada. */
(function(global){
  'use strict';
  var LOTE=100,H=null,S={ids:[],op:null,dist:null,fila:null,ocupado:false,pedido:0,tm:null};
  function $(id){return document.getElementById(id);}
  function esc(v){return global.sagaEsc(v);}
  function num(n){return Number(n||0).toLocaleString('pt-BR');}
  function erro(e){return esc(global.sagaErroBanco?global.sagaErroBanco(e):((e&&e.message)||String(e)));}
  function pl(n,um,varios){return num(n)+' '+(n===1?um:varios);}
  function quando(d){try{return new Date(d).toLocaleString('pt-BR',{timeZone:'America/Maceio',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});}catch(e){return '';}}
  var CSS='#moDistBase .bd-duas{display:grid;grid-template-columns:1fr 1fr;gap:12px}'+
    '#moDistBase .campo select{width:100%}'+
    '#moDistBase .bd-l{display:grid;grid-template-columns:1fr 92px;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid var(--border-soft);font-size:13px;color:var(--text)}'+
    '#moDistBase .bd-l span{display:block;color:var(--muted);font-size:11px;margin-top:1px}'+
    '#moDistBase .bd-l input{text-align:center;height:34px;width:100%;font-variant-numeric:lining-nums tabular-nums}'+
    '#moDistBase .bd-todos{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12.5px;color:var(--text)}#moDistBase .bd-todos input{width:74px;height:32px;text-align:center}'+
    '#moDistBase .bd-cx{border:1px solid var(--border-soft);border-left:3px solid var(--gold);border-radius:10px;padding:9px 12px;font-size:12.5px;line-height:1.55;color:var(--text)}'+
    '#moDistBase .bd-cx.verm{border-left-color:var(--danger)}#moDistBase .bd-cx.amar{border-left-color:var(--warning)}'+
    '#moDistBase .bd-cx p{margin:0 0 3px}#moDistBase .bd-cx ul{margin:2px 0 0 18px;padding:0}'+
    '#moDistBase .md-corpo{gap:14px;min-height:0}#moDistBase .md{max-height:100%}#moDistBase .md-corpo>*{flex:0 0 auto}'+
    '#moDistBase .bd-d{padding:9px 0;border-bottom:1px solid var(--border-soft);display:flex;gap:10px;align-items:center;justify-content:space-between;font-size:12.5px;line-height:1.5;color:var(--text)}#moDistBase .bd-d span{display:block;color:var(--muted);font-size:11.5px}'+
    '@media(max-width:560px){#moDistBase .bd-duas{grid-template-columns:1fr}#moDistBase .bd-l input{height:40px}}';
  function janela(){
    var mo=$('moDistBase');if(mo)return mo;
    var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
    mo=document.createElement('div');mo.className='mo';mo.id='moDistBase';mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-label','Distribuir para a Captação');
    mo.innerHTML='<div class="md" id="mdDistBase"></div>';document.body.appendChild(mo);
    mo.addEventListener('click',function(e){if(e.target===mo||e.target.closest('[data-bd-fechar]'))fechar();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&mo.classList.contains('aberto')&&!e.defaultPrevented)fechar();});
    return mo;
  }
  function fechar(){if(S.ocupado)return;var mo=$('moDistBase');if(mo)mo.classList.remove('aberto');clearTimeout(S.tm);S.pedido++;}
  function cab(t,sub){return '<div class="md-cab"><div><h2>'+esc(t)+'</h2>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div><button class="md-x" type="button" data-bd-fechar aria-label="Fechar">✕</button></div>';}
  async function opcoes(novo){
    if(S.op&&!novo)return S.op;
    var r=await global._sb.rpc('base_distribuir_opcoes');if(r.error)throw r.error;S.op=r.data||{};return S.op;
  }

  /* ---------- distribuir ---------- */
  async function abrir(h){
    H=h;S.ids=h.ids.slice();S.dist=null;S.fila=null;
    var mo=janela(),md=$('mdDistBase');
    md.innerHTML=cab('Distribuir para a Captação','Carregando…');mo.classList.add('aberto');
    var o;try{o=await opcoes(true);}catch(e){md.innerHTML=cab('Distribuir para a Captação')+'<div class="md-corpo"><div class="bd-cx verm">Não deu para abrir: '+erro(e)+'</div></div>';return;}
    var cap=(o.equipe||[]).filter(function(u){return u.cap;}),outros=(o.equipe||[]).filter(function(u){return !u.cap;});
    function linha(u){return '<div class="bd-l"><label for="bdq_'+esc(u.id)+'">'+esc(u.nome)+'<span>'+pl(u.abertas,'ficha em aberto','fichas em aberto')+'</span></label><input id="bdq_'+esc(u.id)+'" data-cap="'+esc(u.id)+'" type="text" inputmode="numeric" maxlength="3" placeholder="0" autocomplete="off"></div>';}
    md.innerHTML=cab('Distribuir para a Captação',pl(S.ids.length,'pessoa marcada','pessoas marcadas')+(h.filtro?' · '+h.filtro:''))+
      '<div class="md-corpo"><div class="bd-duas"><div class="campo"><label for="bdTese">Tese do cartão</label><select id="bdTese"><option value="">Escolha a tese</option>'+
      (o.teses||[]).map(function(t){return '<option value="'+esc(t.id)+'"'+(t.id===h.tese?' selected':'')+'>'+esc(t.nome)+'</option>';}).join('')+'</select></div>'+
      '<div class="campo"><label for="bdOrdem">Quem vem primeiro</label><select id="bdOrdem"><option value="salario">Maior salário</option><option value="">Na ordem em que marquei</option></select></div></div>'+
      '<div class="bd-todos"><label for="bdTodos">A mesma quantidade para todos da Captação:</label><input id="bdTodos" type="text" inputmode="numeric" maxlength="3" autocomplete="off"></div>'+
      '<div id="bdEquipe">'+cap.map(linha).join('')+(outros.length?'<details><summary style="cursor:pointer;padding:9px 0;font-size:12.5px;color:var(--muted)">Outros colaboradores ('+outros.length+')</summary>'+outros.map(linha).join('')+'</details>':'')+'</div>'+
      '<div class="bd-cx" id="bdResumo" role="status">Escolha a tese e a quantidade de cada colaborador.</div></div>'+
      '<div class="md-rod"><button class="btn" type="button" data-bd-fechar>Cancelar</button><button class="btn btn-ouro" type="button" id="bdIr" disabled>Distribuir</button></div>';
    md.querySelectorAll('.bd-l input,#bdTodos').forEach(function(i){i.addEventListener('input',function(){
      i.value=i.value.replace(/\D/g,'').replace(/^0+(?=\d)/,'');
      if(i.id==='bdTodos')cap.forEach(function(u){$('bdq_'+u.id).value=i.value;});
      conferir(350);});});
    $('bdTese').onchange=$('bdOrdem').onchange=function(){conferir(0);};
    $('bdIr').onclick=distribuir;
    if(h.tese)conferir(0);
  }
  function partes(){return Array.prototype.map.call($('mdDistBase').querySelectorAll('[data-cap]'),function(i){return {captador_id:i.dataset.cap,quantidade:+i.value||0};}).filter(function(p){return p.quantidade>0;});}
  function conferir(ms){clearTimeout(S.tm);$('bdIr').disabled=true;S.pedido++;S.tm=setTimeout(previa,ms);}
  async function previa(){
    var meu=++S.pedido,box=$('bdResumo'),bt=$('bdIr'),te=$('bdTese').value;
    if(!te){box.className='bd-cx';box.textContent='Escolha a tese e a quantidade de cada colaborador.';return;}
    var r=await global._sb.rpc('base_distribuir',{p_ids:S.ids,p_tese:te,p_partes:partes()});
    if(meu!==S.pedido||!$('bdResumo'))return;
    if(r.error){box.className='bd-cx verm';box.innerHTML='Não deu para conferir: '+erro(r.error);return;}
    var d=r.data||{},passa=d.pedidas>d.aptas,muito=d.pedidas>500,sobra=d.aptas-d.pedidas,h=[];
    if(!d.pedidas)h.push('<b>'+pl(d.aptas,'pessoa pode ir','pessoas podem ir')+'</b> para a Captação. Escolha a quantidade de cada colaborador.');
    else if(passa)h.push('<b>As quantidades somam '+num(d.pedidas)+'</b>, mas só '+pl(d.aptas,'pessoa pode ir','pessoas podem ir')+'. Diminua a quantidade ou marque mais pessoas.');
    else if(muito)h.push('<b>As quantidades somam '+num(d.pedidas)+'</b>: o limite é 500 por distribuição.');
    else{h.push('<b>'+pl(d.pedidas,'cartão novo','cartões novos')+'</b> em "Não iniciado" na Captação.');if(sobra)h.push(pl(sobra,'pessoa marcada fica na base, sem distribuir.','pessoas marcadas ficam na base, sem distribuir.'));}
    if(d.com_ficha)h.push(pl(d.com_ficha,'já tem ficha no SAGA: recebe só o cartão novo, na mesma ficha.','já têm ficha no SAGA: recebem só o cartão novo, na mesma ficha.'));
    if(d.sem_cpf)h.push(pl(d.sem_cpf,'está só com 6 números do CPF: quem receber completa o CPF na ficha.','estão só com 6 números do CPF: quem receber completa o CPF na ficha.'));
    var f=d.fora||[];
    box.className='bd-cx'+(passa||muito?' amar':'');
    box.innerHTML=h.map(function(x){return '<p>'+x+'</p>';}).join('')+(f.length?'<p style="margin-top:6px"><b>Ficam de fora:</b></p><ul>'+f.map(function(x){return '<li>'+num(x.n)+' · '+esc(x.motivo)+' <span style="color:var(--muted)">('+(x.nomes||[]).map(esc).join(', ')+(x.n>(x.nomes||[]).length?'…':'')+')</span></li>';}).join('')+'</ul>':'');
    bt.disabled=!d.pedidas||passa||muito;bt.textContent=d.pedidas&&!passa&&!muito?'Distribuir '+num(d.pedidas):'Distribuir';
  }
  // divide em partes de até 100 (o banco leva ~4 s em cada), revezando os colaboradores
  function emPartes(ps){
    var fila=[],resta=ps.map(function(p){return {captador_id:p.captador_id,n:p.quantidade};}),lote={},q=0,algum=true;
    function fecha(){if(q)fila.push(Object.keys(lote).map(function(k){return {captador_id:k,quantidade:lote[k]};}));lote={};q=0;}
    while(algum){algum=false;resta.forEach(function(p){if(p.n>0){p.n--;algum=true;lote[p.captador_id]=(lote[p.captador_id]||0)+1;if(++q===LOTE)fecha();}});}
    fecha();return fila;
  }
  async function distribuir(){
    var ps=partes(),total=ps.reduce(function(a,p){return a+p.quantidade;},0),bt=$('bdIr'),te=$('bdTese'),box=$('bdResumo');
    if(!S.fila){
      var nomes=ps.map(function(p){var u=(S.op.equipe||[]).filter(function(x){return x.id===p.captador_id;})[0]||{};return u.nome+': '+num(p.quantidade);}).join('; ');
      if(!await global.sagaConfirmar('Distribuir '+pl(total,'pessoa','pessoas')+' para a Captação?','Tese '+te.options[te.selectedIndex].text+'. '+nomes+'. Cada colaborador recebe um aviso no sino. Dá para desfazer depois.','Distribuir '+num(total),false))return;
      S.fila=emPartes(ps);S.feitas=0;S.total=total;
    }
    S.ocupado=true;$('mdDistBase').querySelectorAll('input,select,button').forEach(function(x){x.disabled=true;});
    while(S.fila.length){
      box.className='bd-cx';box.innerHTML='<b>Distribuindo…</b> '+num(S.feitas)+' de '+num(S.total)+'. Não feche a tela.';
      var lote=S.fila[0],r;
      try{r=await global._sb.rpc('base_distribuir',{p_ids:S.ids,p_tese:te.value,p_partes:lote,p_confirmar:true,p_filtro:H.filtro||null,p_dist:S.dist,p_fim:S.fila.length===1,p_ordem:$('bdOrdem').value||null});}catch(e){r={error:e};}
      if(r.error){
        S.ocupado=false;box.className='bd-cx verm';
        box.innerHTML='<b>Parou em '+num(S.feitas)+' de '+num(S.total)+'.</b> Motivo: '+erro(r.error)+(S.feitas?'<br>O que já foi distribuído está na Captação. Use "Continuar" para terminar.':'<br>Nada foi distribuído.');
        $('mdDistBase').querySelectorAll('[data-bd-fechar]').forEach(function(x){x.disabled=false;});bt.disabled=false;
        if(S.feitas)bt.textContent='Continuar';
        else{S.fila=null;$('mdDistBase').querySelectorAll('input,select').forEach(function(x){x.disabled=false;});}
        return;
      }
      S.dist=r.data.distribuicao_id;S.feitas+=lote.reduce(function(a,p){return a+p.quantidade;},0);S.fila.shift();
    }
    S.ocupado=false;S.fila=null;fechar();
    H.pronto(S.feitas);
  }

  /* ---------- distribuições feitas ---------- */
  async function feitas(h){
    H=h||H;var mo=janela(),md=$('mdDistBase');
    md.innerHTML=cab('Distribuições feitas','Carregando…');mo.classList.add('aberto');
    var o;try{o=await opcoes(true);}catch(e){md.innerHTML=cab('Distribuições feitas')+'<div class="md-corpo"><div class="bd-cx verm">Não deu para abrir: '+erro(e)+'</div></div>';return;}
    var l=o.ultimas||[];
    md.innerHTML=cab('Distribuições feitas','As 15 mais novas')+'<div class="md-corpo">'+(l.length?'<div>'+l.map(function(d){
      return '<div class="bd-d"><div><b>'+pl(d.total,'pessoa','pessoas')+' · '+esc(d.tese)+'</b><span>'+esc(quando(d.em))+(d.filtro?' · '+esc(d.filtro):'')+'</span><span>'+(d.partes||[]).map(function(p){return esc(p.nome)+': '+num(p.n);}).join(' · ')+'</span>'+
        (d.desfeito_em?'<span>Desfeita em '+esc(quando(d.desfeito_em))+': '+pl((d.desfeito||{}).saem||0,'cartão saiu','cartões saíram')+((d.desfeito||{}).ficam?', '+pl(d.desfeito.ficam,'ficou','ficaram')+' (já tinham trabalho)':'')+'</span>':'')+'</div>'+
        (d.desfeito_em?'':'<button class="btn" type="button" data-bd-desf="'+(+d.id)+'">Desfazer</button>')+'</div>';}).join('')+'</div>':'<div class="vazio">Nenhuma distribuição feita ainda.</div>')+'</div>'+
      '<div class="md-rod"><button class="btn" type="button" data-bd-fechar>Fechar</button></div>';
    md.querySelectorAll('[data-bd-desf]').forEach(function(b){b.onclick=async function(){
      var id=+b.dataset.bdDesf;b.disabled=true;
      var p=await global._sb.rpc('base_distribuicao_desfazer',{p_id:id});
      if(p.error){b.disabled=false;global.sagaAviso('Não deu para conferir: '+(global.sagaErroBanco?global.sagaErroBanco(p.error):p.error.message),'error');return;}
      var ok=await global.sagaConfirmar('Desfazer esta distribuição?',pl(p.data.saem,'cartão sai','cartões saem')+' da Captação e a pessoa volta a ficar só na base.'+(p.data.ficam?' '+pl(p.data.ficam,'cartão que já teve trabalho fica','cartões que já tiveram trabalho ficam')+' como está':'')+(p.data.ficam?'.':'')+' Nada é apagado.','Desfazer',true);
      if(!ok){b.disabled=false;return;}
      var r=await global._sb.rpc('base_distribuicao_desfazer',{p_id:id,p_confirmar:true});
      if(r.error){b.disabled=false;global.sagaAviso('Não deu para desfazer: '+(global.sagaErroBanco?global.sagaErroBanco(r.error):r.error.message),'error');return;}
      feitas();if(H&&H.mudou)H.mudou();
    };});
  }
  global.SagaBaseDistribuir={abrir:abrir,feitas:feitas,opcoes:opcoes};
})(window);
