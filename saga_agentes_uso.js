/* =====================================================================
   SAGA ADV · USO DAS AGENTES (04/12/2026, Dr. Victor: "um painel dentro do
   sistema para eu medir a utilização de tokens da Luísa e da Renata").
   Carregado por 1 linha no fim do agentes_aprovar.html. Põe sozinho:
     - "Uso das agentes" no menu Mais (modo por caso) e ao lado do
       "Relatório (PDF)" (jeito antigo);
     - ?uso=1 abre a janela direto.
   Banco (blocos 558 e 559): agentes_uso_painel(de, até), agentes_uso_lista(...),
   agentes_uso_config_salvar(cfg). Só leitura para quem aprova as agentes;
   configuração só o administrador. Só NÚMEROS: nenhum dado de cliente.
   Custo = EQUIVALENTE ao preço da API (a assinatura não cobra por token,
   mas o uso conta no limite da janela de 5 h e da semana).
   ===================================================================== */
(function(){
  'use strict';
  if(window.SagaAgentesUso)return;

  var esc=window.sagaEsc||function(v){var d=document.createElement('div');d.textContent=v==null?'':String(v);return d.innerHTML.replace(/"/g,'&quot;').replace(/'/g,'&#39;');};
  function $(id){return document.getElementById(id);}
  function sb(){return window._sb;}
  function erroTxt(e){return window.sagaErroBanco?window.sagaErroBanco(e):((e&&e.message)||String(e||'erro desconhecido'));}
  function hojeMaceio(){return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Maceio',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}
  function addDias(iso,n){var d=new Date(iso+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
  function dataBR(iso){if(!iso)return '';var p=String(iso).slice(0,10).split('-');return p[2]+'/'+p[1]+'/'+p[0];}
  function horaBR(v){if(!v)return '—';var d=new Date(v);if(isNaN(d))return '—';
    return d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',timeZone:'America/Maceio'})+' '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Maceio'});}
  function num(n){return Number(n||0).toLocaleString('pt-BR');}
  function tok(n){n=Number(n||0);if(n>=1e9)return (n/1e9).toLocaleString('pt-BR',{maximumFractionDigits:2})+' bi';
    if(n>=1e6)return (n/1e6).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mi';if(n>=1e4)return Math.round(n/1e3).toLocaleString('pt-BR')+' mil';return num(n);}
  function usd(v){return 'US$ '+Number(v||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});}
  function brl(v,cot){return Number(v||0)*Number(cot||0)?'R$ '+(Number(v||0)*Number(cot)).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}):'R$ 0,00';}
  var NOME_AG={luisa:'Luísa',renata:'Renata',outro:'Outra'};
  var NOME_ROT={triagem:'Triagem (de hora em hora)',autos:'Análise de autos',renata:'Petições',fazer_agora:'Fazer agora',outra:'Outra rodada'};
  function nomeRot(r){return NOME_ROT[r]||r;}
  function nomeModelo(m){if(!m)return '—';var x=String(m).replace(/\[.*\]$/,'');
    var t={'claude-opus-5-5':'Opus 5.5','claude-sonnet-5-5':'Sonnet 5.5','claude-haiku-5-5':'Haiku 5.5','claude-fable-5-2':'Fable 5.2','claude-opus-5':'Opus 5','claude-sonnet-5':'Sonnet 5'}[x];return t||x;}
  function ehCaro(m){return /opus|fable|mythos/.test(String(m||''));}

  /* ---------- estilo (só variáveis do tema) ---------- */
  var css=document.createElement('style');
  css.textContent=
    '.au-mo{align-items:flex-start;padding-top:4vh}.au-mo .md{max-width:1080px;width:calc(100% - 32px);max-height:100%;overflow:auto}'+
    '.au-explica{border-left:3px solid var(--gold);background:color-mix(in srgb,var(--gold) 7%,transparent);border-radius:8px;padding:8px 12px;font-size:12.5px;color:var(--text);margin:0}'+
    '.au-linha{display:flex;flex-wrap:wrap;gap:8px;align-items:center}'+
    '.au-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}'+
    '.au-kpi{border:1px solid var(--border);border-radius:10px;padding:9px 12px;background:var(--panel2,var(--panel))}'+
    '.au-kpi span{display:block;font-size:11px;color:var(--muted);font-weight:500}.au-kpi b{display:block;font-size:20px;color:var(--text);font-variant-numeric:lining-nums tabular-nums;margin-top:2px}'+
    '.au-kpi small{display:block;font-size:11.5px;color:var(--muted);margin-top:2px}'+
    '.au-barra{height:6px;border-radius:3px;background:color-mix(in srgb,var(--text) 10%,transparent);margin-top:6px;overflow:hidden}.au-barra i{display:block;height:100%;background:var(--gold);border-radius:3px;transition:width .42s cubic-bezier(.22,.78,.25,1)}'+
    '.au-barra.alto i{background:var(--warning)}.au-barra.estourou i{background:var(--danger)}'+
    '.au-aviso{border-radius:8px;padding:8px 12px;font-size:12.5px;border:1px solid}'+
    '.au-aviso.amarelo{border-color:color-mix(in srgb,var(--warning) 55%,transparent);background:color-mix(in srgb,var(--warning) 10%,transparent);color:color-mix(in srgb,var(--warning) 62%,var(--text))}'+
    '.au-aviso.vermelho{border-color:color-mix(in srgb,var(--danger) 55%,transparent);background:color-mix(in srgb,var(--danger) 10%,transparent);color:color-mix(in srgb,var(--danger) 62%,var(--text))}'+
    '.au-aviso.cinza{border-color:var(--border);color:var(--muted)}'+
    '.au-sec{font-size:12px;font-weight:600;color:var(--gold);letter-spacing:.06em;text-transform:uppercase;margin:6px 0 0}'+
    '.au-tab-wrap{overflow-x:auto}.au-tab{width:100%;border-collapse:collapse;font-size:12.5px}'+
    '.au-tab th{text-align:left;font-size:11px;color:var(--muted);font-weight:500;padding:6px 8px;border-bottom:1px solid var(--border);white-space:nowrap}'+
    '.au-tab td{padding:6px 8px;border-bottom:1px solid color-mix(in srgb,var(--border) 60%,transparent);vertical-align:top}'+
    '.au-tab td.n,.au-tab th.n{text-align:right;font-variant-numeric:lining-nums tabular-nums;white-space:nowrap}'+
    '.au-mod{display:inline-block;font-size:11.5px;font-weight:500;padding:1px 8px;border-radius:999px;border:1px solid var(--border);white-space:nowrap}'+
    '.au-mod.caro{border-color:color-mix(in srgb,var(--warning) 60%,transparent);color:color-mix(in srgb,var(--warning) 62%,var(--text))}'+
    '.au-graf{display:grid;grid-template-columns:minmax(0,1fr);gap:10px}'+
    '.au-linha-graf{border:1px solid var(--border);border-radius:10px;padding:10px 12px;background:var(--panel2,var(--panel))}'+
    '.au-linha-graf h4{margin:0 0 6px;font-size:13px;font-weight:600;color:var(--text)}'+
    '.au-linha-graf svg{width:100%;height:180px;display:block}.au-leg{display:flex;gap:14px;font-size:12px;color:var(--muted);margin-top:4px}.au-leg i{display:inline-block;width:12px;height:3px;border-radius:2px;margin-right:5px;vertical-align:middle}'+
    '.au-cfg{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px}.au-cfg label{display:flex;flex-direction:column;gap:3px;font-size:11.5px;color:var(--muted)}'+
    '.au-erro{border:1px solid color-mix(in srgb,var(--danger) 55%,transparent);background:color-mix(in srgb,var(--danger) 10%,transparent);border-radius:8px;padding:8px 12px;font-size:12.5px;color:color-mix(in srgb,var(--danger) 62%,var(--text))}'+
    '.au-vazio{padding:16px;text-align:center;color:var(--muted);font-size:12.5px}'+
    '.au-filtros{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.au-filtros select{min-width:140px}'+
    '@media (max-width:640px){.au-mo{padding-top:0}.au-mo .md{width:100%;border-radius:0}.au-kpi b{font-size:17px}.au-linha-graf svg{height:150px}}';
  document.head.appendChild(css);

  /* ---------- scripts que a tela não carrega (roscas e PDF) ---------- */
  function versao(){var me=document.querySelector('script[src*="saga_agentes_uso.js"]');var m=me&&me.getAttribute('src').match(/\?v=(\d+)/);return m?'?v='+m[1]:'';}
  function carregar(arq,glob){
    if(window[glob])return Promise.resolve();
    return new Promise(function(ok,falha){var s=document.createElement('script');s.src=arq+versao();s.onload=function(){ok();};s.onerror=function(){falha(new Error('não consegui carregar o '+arq));};document.head.appendChild(s);});
  }

  /* ---------- estado ---------- */
  var S={de:null,ate:null,per:'30d',dados:null,erro:null,lendo:false,agente:'',rotina:'',ordem:'inicio',pag:null,roscas:null,lista:null,listaErro:null};
  var PERIODOS=[['hoje','Hoje'],['7d','7 dias'],['30d','30 dias'],['mes','Este mês'],['mes_passado','Mês passado']];
  function periodo(k){
    var h=hojeMaceio(),d=new Date(h+'T12:00:00Z');
    if(k==='hoje')return [h,h];
    if(k==='7d')return [addDias(h,-6),h];
    if(k==='mes')return [h.slice(0,8)+'01',h];
    if(k==='mes_passado'){var i=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()-1,1)),f=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),0));return [i.toISOString().slice(0,10),f.toISOString().slice(0,10)];}
    return [addDias(h,-29),h];
  }

  /* ---------- janela ---------- */
  function montar(){
    if($('auJanela'))return $('auJanela');
    var mo=document.createElement('div');mo.className='mo au-mo';mo.id='auJanela';
    mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','auTitulo');mo.setAttribute('data-saga-movimento-proprio','');
    mo.innerHTML='<div class="md">'+
      '<div class="md-cab"><h2 id="auTitulo">Uso das agentes</h2>'+
        '<p class="au-explica">Quanto as agentes usaram do Claude em cada rodada (a Luísa até 14/12/2026; desde 15/12 todo o trabalho jurídico é da Renata). <b>O custo é EQUIVALENTE</b>: é quanto essas rodadas custariam pagando por token na API. A assinatura do Claude não cobra por token, mas todo esse uso conta no <b>limite da janela de 5 horas e da semana</b>: quanto mais as agentes gastam, mais cedo o limite chega para todos. "Tokens" são os pedaços de texto que o Claude lê e escreve; a maior parte é "cache lido" (o que ele relê da própria conversa), que é bem mais barato.</p></div>'+
      '<div class="md-corpo" style="display:flex;flex-direction:column;gap:12px">'+
        '<div class="au-linha"><div class="pills" role="group" aria-label="Período" id="auPer">'+PERIODOS.map(function(p){return '<button class="pill'+(p[0]===S.per?' active':'')+'" type="button" data-per="'+p[0]+'">'+p[1]+'</button>';}).join('')+'</div>'+
          '<label class="au-linha" style="gap:6px;font-size:12px;color:var(--muted)">De <input type="date" id="auDe"></label><label class="au-linha" style="gap:6px;font-size:12px;color:var(--muted)">até <input type="date" id="auAte"></label></div>'+
        '<div id="auCorpo"><div class="au-vazio">Carregando…</div></div>'+
      '</div>'+
      '<div class="md-rod"><button class="btn" type="button" data-au-fechar>Fechar</button><button class="btn" type="button" id="auAtualizar">Atualizar</button><button class="btn btn-ouro" type="button" id="auPdf">Salvar em PDF</button></div>'+
    '</div>';
    document.body.appendChild(mo);
    var p=periodo(S.per);S.de=p[0];S.ate=p[1];$('auDe').value=S.de;$('auAte').value=S.ate;
    mo.addEventListener('click',function(e){if(e.target===mo||e.target.closest('[data-au-fechar]'))fechar();});
    $('auPer').addEventListener('click',function(e){var b=e.target.closest('[data-per]');if(!b)return;
      this.querySelectorAll('.pill').forEach(function(x){x.classList.toggle('active',x===b);});
      S.per=b.dataset.per;var q=periodo(S.per);S.de=q[0];S.ate=q[1];$('auDe').value=S.de;$('auAte').value=S.ate;recarregar();});
    ['auDe','auAte'].forEach(function(id){$(id).addEventListener('change',function(){var de=$('auDe').value,ate=$('auAte').value;
      if(!de||!ate||ate<de)return;S.de=de;S.ate=ate;S.per='';$('auPer').querySelectorAll('.pill').forEach(function(x){x.classList.remove('active');});recarregar();});});
    $('auAtualizar').addEventListener('click',recarregar);
    $('auPdf').addEventListener('click',pdf);
    return mo;
  }
  function abrir(){var mo=montar();requestAnimationFrame(function(){mo.classList.add('aberto');});recarregar();}
  function fechar(){var mo=$('auJanela');if(mo)mo.classList.remove('aberto');}
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){var m=$('auJanela');if(m&&m.classList.contains('aberto')&&!document.querySelector('.saga-cal-painel.aberto'))fechar();}});

  function recarregar(){
    if(!sb()){S.erro=new Error('a ligação com o banco ainda não abriu');desenhar();return;}
    S.lendo=true;if(S.pag)S.pag.inicio();
    Promise.resolve(sb().rpc('agentes_uso_painel',{p_de:S.de,p_ate:S.ate})).then(function(r){
      S.lendo=false;if(r.error){S.erro=r.error;S.dados=null;}else{S.erro=null;S.dados=r.data||{};}
      desenhar();carregarLista();
    },function(e){S.lendo=false;S.erro=e;desenhar();});
  }

  /* ---------- desenho ---------- */
  function kpi(rot,val,sub,barra){return '<div class="au-kpi"><span>'+esc(rot)+'</span><b>'+val+'</b>'+(sub?'<small>'+sub+'</small>':'')+(barra||'')+'</div>';}
  function barra(v,lim){if(!lim)return '';var p=Math.min(100,Math.round(100*v/lim));return '<div class="au-barra'+(v>=lim?' estourou':p>=80?' alto':'')+'" title="'+p+'% do limite de aviso"><i style="width:'+p+'%"></i></div>';}
  function desenhar(){
    var el=$('auCorpo');if(!el)return;
    if(S.erro){el.innerHTML='<div class="au-erro"><b>Não consegui ler o uso das agentes.</b> Motivo: '+esc(erroTxt(S.erro))+'. Toque em "Atualizar". Se continuar, avise o administrador com esta mensagem.</div>';return;}
    var d=S.dados;if(!d){el.innerHTML='<div class="au-vazio">Carregando…</div>';return;}
    var cfg=d.config||{},cot=cfg.cotacao_usd,t=d.totais||{},ho=d.hoje||{},se=d.semana||{};
    var h='';
    h+=avisos(d);
    h+='<div class="au-kpis">'+
      kpi('Tokens no período',tok(t.tokens),num(t.rodadas)+(t.rodadas==1?' rodada':' rodadas')+' · média '+tok(t.rodadas?t.tokens/t.rodadas:0)+' por rodada')+
      kpi('Custo equivalente',esc(brl(t.custo_usd,cot)),esc(usd(t.custo_usd))+' · dólar a R$ '+Number(cot||0).toLocaleString('pt-BR',{minimumFractionDigits:2}))+
      kpi('Hoje',tok(ho.tokens),num(ho.rodadas)+' rodadas · '+esc(usd(ho.custo_usd))+(cfg.limite_dia_tokens?' · aviso em '+tok(cfg.limite_dia_tokens):''),barra(ho.tokens,cfg.limite_dia_tokens))+
      kpi('Últimos 7 dias',tok(se.tokens),num(se.rodadas)+' rodadas · '+esc(usd(se.custo_usd))+(cfg.limite_semana_tokens?' · aviso em '+tok(cfg.limite_semana_tokens):''),barra(se.tokens,cfg.limite_semana_tokens))+
    '</div>';
    h+='<div class="au-kpis">'+
      kpi('Escrito (saída)',tok(t.saida),'o que elas escreveram')+kpi('Cache lido',tok(t.cache_lido),'releitura da conversa (barato)')+
      kpi('Cache gravado',tok(t.cache_gravado),'texto novo guardado para reler')+kpi('Entrada nova',tok(t.entrada),'texto novo sem cache')+'</div>';
    // gráficos
    h+='<div class="au-sec">Gráficos</div><div class="au-graf"><div id="auRoscas"></div>'+linhaDia(d.por_dia||[])+'</div>';
    // por rotina
    var pr=d.por_rotina||[];
    h+='<div class="au-sec">Por rotina (e o modelo de cada uma)</div>';
    h+=pr.length?'<div class="au-tab-wrap"><table class="au-tab"><thead><tr><th>Agente</th><th>Rotina</th><th>Modelo agora</th><th class="n">Rodadas</th><th class="n">Tokens</th><th class="n">Média por rodada</th><th class="n">Custo equivalente</th></tr></thead><tbody>'+
      pr.map(function(r){var outros=Object.keys(r.modelos||{}).filter(function(m){return m!==r.modelo_atual&&m!=='?';});
        return '<tr><td>'+esc(NOME_AG[r.agente]||r.agente)+'</td><td>'+esc(nomeRot(r.rotina))+'</td><td><span class="au-mod'+(ehCaro(r.modelo_atual)?' caro':'')+'" title="'+esc(r.modelo_atual||'')+'">'+esc(nomeModelo(r.modelo_atual))+'</span>'+
          (outros.length?' <small style="color:var(--muted)">antes: '+esc(outros.map(nomeModelo).join(', '))+'</small>':'')+'</td>'+
          '<td class="n">'+num(r.rodadas)+'</td><td class="n">'+tok(r.tokens)+'</td><td class="n">'+tok(r.media_tokens)+'</td><td class="n">'+esc(brl(r.custo_usd,cot))+'<br><small style="color:var(--muted)">'+esc(usd(r.custo_usd))+'</small></td></tr>';}).join('')+
      '</tbody></table></div>'+notaModelo(pr):'<div class="au-vazio">Nenhuma rodada coletada neste período.</div>';
    // mais caras
    var mc=d.mais_caras||[];
    h+='<div class="au-sec">As rodadas mais caras</div>';
    h+=mc.length?'<div class="au-tab-wrap"><table class="au-tab"><thead><tr><th>Quando</th><th>Agente · rotina</th><th>Modelo</th><th>O que fez</th><th class="n">Tokens</th><th class="n">Custo equivalente</th></tr></thead><tbody>'+
      mc.map(function(r){return '<tr><td>'+esc(horaBR(r.inicio))+'</td><td>'+esc((NOME_AG[r.agente]||r.agente)+' · '+nomeRot(r.rotina))+'</td><td><span class="au-mod'+(ehCaro(r.modelo)?' caro':'')+'">'+esc(nomeModelo(r.modelo))+'</span></td><td>'+fez(r)+'</td>'+
        '<td class="n">'+tok(r.tokens)+'</td><td class="n">'+esc(brl(r.custo_usd,cot))+'<br><small style="color:var(--muted)">'+esc(usd(r.custo_usd))+'</small></td></tr>';}).join('')+'</tbody></table></div>':'<div class="au-vazio">Nenhuma rodada no período.</div>';
    // todas as rodadas
    h+='<div class="au-sec">Todas as rodadas</div><div class="au-filtros">'+
      '<select id="auFAg" aria-label="Agente"><option value="">As duas agentes</option><option value="luisa">Luísa</option><option value="renata">Renata</option></select>'+
      '<select id="auFRot" aria-label="Rotina"><option value="">Todas as rotinas</option>'+Object.keys(NOME_ROT).map(function(k){return '<option value="'+k+'">'+esc(NOME_ROT[k])+'</option>';}).join('')+'</select>'+
      '<select id="auFOrd" aria-label="Ordem"><option value="inicio">Mais recentes primeiro</option><option value="custo">Mais caras primeiro</option><option value="tokens">Mais tokens primeiro</option></select></div>'+
      '<div id="auLista"><div class="au-vazio">Carregando…</div></div><div id="auPag"></div>';
    // configuração
    h+=cfg.pode_editar?htmlConfig(cfg):'<p style="font-size:12px;color:var(--muted);margin:0">A cotação do dólar, os preços e os limites de aviso são definidos pelo administrador.</p>';
    el.innerHTML=h;
    $('auFAg').value=S.agente;$('auFRot').value=S.rotina;$('auFOrd').value=S.ordem;
    ['auFAg','auFRot','auFOrd'].forEach(function(id){$(id).addEventListener('change',function(){S.agente=$('auFAg').value;S.rotina=$('auFRot').value;S.ordem=$('auFOrd').value;if(S.pag)S.pag.inicio();carregarLista();});});
    if(cfg.pode_editar)ligarConfig();
    roscas(d);
  }
  function fez(r){var p=[];if(r.gatilho)p.push(esc(r.gatilho));if(r.itens_lidos!=null)p.push(num(r.itens_lidos)+' itens lidos');if(r.entregas!=null)p.push(num(r.entregas)+' entregas');
    if(r.situacao_rodada&&r.situacao_rodada!=='ok')p.push('<span style="color:var(--danger)">rodada: '+esc(r.situacao_rodada)+'</span>');
    return p.length?p.join(' · '):'<span style="color:var(--muted)" title="A rodada não registrou o que fez (registrar_rodada) ou não foi possível ligar pelo horário">sem registro da rodada</span>';}
  function notaModelo(pr){
    var caras=pr.filter(function(r){return ehCaro(r.modelo_atual);});
    if(!caras.length)return '';
    return '<p class="au-aviso amarelo" style="margin:6px 0 0">'+esc(caras.map(function(r){return (NOME_AG[r.agente]||r.agente)+' · '+nomeRot(r.rotina);}).join('; '))+
      ': '+(caras.length===1?'roda':'rodam')+' no modelo mais caro ('+esc(nomeModelo(caras[0].modelo_atual))+'). Dá para testar um mais econômico (Sonnet 5.5 custa metade; o Haiku 5.5, bem menos) nas rotinas mais simples. A troca é feita na tarefa agendada de cada agente, com o seu OK.</p>';
  }
  function avisos(d){
    var cfg=d.config||{},h='',j=d.janela;
    var ult=d.ultima_coleta?new Date(d.ultima_coleta):null,ha=ult?(Date.now()-ult.getTime())/36e5:null;
    if(!ult)h+='<div class="au-aviso cinza">Ainda não há nenhuma coleta. A tarefa "Coleta do uso das agentes" (de hora em hora) grava os números aqui; enquanto ela não rodar, o painel fica vazio.</div>';
    else if(ha>3)h+='<div class="au-aviso vermelho"><b>A coleta está parada.</b> A última foi em '+esc(horaBR(d.ultima_coleta))+' (há '+Math.round(ha)+' h). Ela devia rodar de hora em hora: confira a tarefa "Coleta do uso das agentes" no Diário de bordo.</div>';
    if(j&&j.status){
      var ren=j.renova_em?horaBR(j.renova_em):'';
      if(/rejected/.test(j.status))h+='<div class="au-aviso vermelho"><b>Limite da janela de 5 horas atingido</b> (visto em '+esc(horaBR(j.visto_em))+'). As rodadas param até '+esc(ren||'a janela renovar')+'.</div>';
      else if(/warning/.test(j.status)||j.overage)h+='<div class="au-aviso amarelo"><b>Perto do limite da janela de 5 horas</b>'+(j.overage?' (usando o uso extra)':'')+'. Renova em '+esc(ren||'—')+'. Visto em '+esc(horaBR(j.visto_em))+'.</div>';
      else h+='<div class="au-aviso cinza">Janela de 5 horas: dentro do limite na última rodada ('+esc(horaBR(j.visto_em))+')'+(ren?'; renova em '+esc(ren):'')+'.</div>';
    }
    var ho=d.hoje||{},se=d.semana||{};
    if(cfg.limite_dia_tokens&&ho.tokens>=cfg.limite_dia_tokens)h+='<div class="au-aviso amarelo"><b>Hoje já passou do limite de aviso</b>: '+tok(ho.tokens)+' de '+tok(cfg.limite_dia_tokens)+'.</div>';
    if(cfg.limite_semana_tokens&&se.tokens>=cfg.limite_semana_tokens)h+='<div class="au-aviso amarelo"><b>Os últimos 7 dias passaram do limite de aviso</b>: '+tok(se.tokens)+' de '+tok(cfg.limite_semana_tokens)+'.</div>';
    return h;
  }
  function linhaDia(pd){
    if(!pd.length)return '';
    var W=640,H=180,L=46,R=10,T=10,B=24,mx=1;
    pd.forEach(function(x){mx=Math.max(mx,Number(x.luisa||0),Number(x.renata||0));});
    var n=pd.length,dx=n>1?(W-L-R)/(n-1):0;
    function px(i){return L+(n>1?i*dx:(W-L-R)/2);}function py(v){return T+(H-T-B)*(1-Number(v||0)/mx);}
    function serie(k){return pd.map(function(x,i){return px(i).toFixed(1)+','+py(x[k]).toFixed(1);}).join(' ');}
    function pontos(k,cor){return pd.map(function(x,i){return '<circle cx="'+px(i).toFixed(1)+'" cy="'+py(x[k]).toFixed(1)+'" r="2.6" fill="'+cor+'"><title>'+esc(dataBR(x.dia)+' · '+NOME_AG[k]+': '+tok(x[k])+' tokens')+'</title></circle>';}).join('');}
    var grade='';[0,.5,1].forEach(function(f){var y=T+(H-T-B)*(1-f);grade+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y+'" y2="'+y+'" stroke="var(--border)" stroke-width="1"/><text x="'+(L-6)+'" y="'+(y+4)+'" text-anchor="end" font-size="10" fill="var(--muted)">'+esc(tok(mx*f))+'</text>';});
    var passo=Math.max(1,Math.ceil(n/8)),rot='';pd.forEach(function(x,i){if(i%passo===0||(i===n-1&&(n-1)%passo>=passo/2))rot+='<text x="'+px(i).toFixed(1)+'" y="'+(H-6)+'" text-anchor="middle" font-size="10" fill="var(--muted)">'+esc(dataBR(x.dia).slice(0,5))+'</text>';});
    var cL='var(--gold)',cR='var(--warning)';
    return '<div class="au-linha-graf" data-sg-ignorar><h4>Tokens por dia</h4><svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" role="img" aria-label="Tokens por dia, Luísa e Renata">'+grade+rot+
      '<polyline fill="none" stroke="'+cL+'" stroke-width="2" points="'+serie('luisa')+'"/><polyline fill="none" stroke="'+cR+'" stroke-width="2" points="'+serie('renata')+'"/>'+pontos('luisa',cL)+pontos('renata',cR)+'</svg>'+
      '<div class="au-leg"><span><i style="background:'+cL+'"></i>Luísa</span><span><i style="background:'+cR+'"></i>Renata</span></div></div>';
  }
  function roscas(d){
    var root=$('auRoscas');if(!root)return;
    carregar('saga_roscas.js','SagaRoscas').then(function(){
      if(!$('auRoscas'))return;
      S.roscas=window.SagaRoscas.criar($('auRoscas'),{chave:'saga-uso-agentes-graficos-ocultos',rotulo:'Gráficos do uso das agentes'});
      var pa=d.por_agente||[],pr=d.por_rotina||[];
      S.roscas.atualizar([
        {id:'ag',titulo:'Tokens por agente (em milhões)',rotulo:'milhões',itens:pa.map(function(a){return {id:a.agente,nome:NOME_AG[a.agente]||a.agente,valor:Math.round(Number(a.tokens||0)/1e5)/10};})},
        {id:'custo',titulo:'Custo equivalente por rotina (US$)',rotulo:'US$',itens:pr.map(function(r){return {id:r.agente+'.'+r.rotina,nome:(NOME_AG[r.agente]||r.agente)+' · '+nomeRot(r.rotina),valor:Math.round(Number(r.custo_usd||0)*100)/100};})}]);
    }).catch(function(e){root.innerHTML='<div class="au-erro">Gráfico não carregou: '+esc(erroTxt(e))+'.</div>';});
  }

  /* ---------- lista paginada ---------- */
  function carregarLista(){
    var el=$('auLista');if(!el||!sb())return;
    if(!S.pag&&window.SagaPaginacao)S.pag=SagaPaginacao.criar({tela:'uso-agentes',padrao:50,rotulo:'rodadas',aoMudar:function(){carregarLista();}});
    var off=S.pag?S.pag.offset():0,q=S.pag?S.pag.quantos():50;
    var pedir=function(o,l){return Promise.resolve(sb().rpc('agentes_uso_lista',{p_de:S.de,p_ate:S.ate,p_agente:S.agente||null,p_rotina:S.rotina||null,p_ordem:S.ordem,p_offset:o,p_limite:l})).then(function(r){return r.error?{error:r.error}:{linhas:(r.data||{}).linhas||[],total:(r.data||{}).total||0};});};
    var p=window.SagaPaginacao?SagaPaginacao.buscarEmPartes(pedir,{offset:off,quantos:q,lote:500}):pedir(off,q);
    Promise.resolve(p).then(function(r){
      if(!$('auLista'))return;
      if(r.error){$('auLista').innerHTML='<div class="au-erro"><b>Não consegui ler as rodadas.</b> Motivo: '+esc(erroTxt(r.error))+'.</div>';return;}
      S.lista=r.linhas;var cot=((S.dados||{}).config||{}).cotacao_usd;
      if(S.pag){S.pag.total(r.total);S.pag.render($('auPag'));}
      $('auLista').innerHTML=r.linhas.length?'<div class="au-tab-wrap"><table class="au-tab"><thead><tr><th>Quando</th><th>Agente · rotina</th><th>Modelo</th><th class="n">Escrito</th><th class="n">Cache lido</th><th class="n">Cache gravado</th><th class="n">Total</th><th class="n">Custo equivalente</th><th>O que fez</th></tr></thead><tbody>'+
        r.linhas.map(function(x){return '<tr><td>'+esc(horaBR(x.inicio))+'</td><td>'+esc((NOME_AG[x.agente]||x.agente)+' · '+nomeRot(x.rotina))+'</td><td><span class="au-mod'+(ehCaro(x.modelo)?' caro':'')+'">'+esc(nomeModelo(x.modelo))+'</span></td>'+
          '<td class="n">'+tok(x.saida)+'</td><td class="n">'+tok(x.cache_lido)+'</td><td class="n">'+tok(x.cache_gravado)+'</td><td class="n">'+tok(x.tokens)+'</td>'+
          '<td class="n">'+esc(brl(x.custo_usd,cot))+'<br><small style="color:var(--muted)">'+esc(usd(x.custo_usd))+(x.custo_calculado?' · calculado':'')+'</small></td><td>'+fez(x)+'</td></tr>';}).join('')+'</tbody></table></div>'
        :'<div class="au-vazio">Nenhuma rodada com estes filtros.</div>';
    },function(e){if($('auLista'))$('auLista').innerHTML='<div class="au-erro"><b>Não consegui ler as rodadas.</b> Motivo: '+esc(erroTxt(e))+'.</div>';});
  }

  /* ---------- configuração (só o administrador) ---------- */
  var MODELOS=['claude-opus-5-5','claude-sonnet-5-5','claude-haiku-5-5','claude-fable-5-2'];
  function htmlConfig(cfg){
    var pr=cfg.precos||{},mods=MODELOS.concat(Object.keys(pr).filter(function(m){return MODELOS.indexOf(m)<0;}));
    function n(v){return v==null?'':String(v).replace('.',',');}
    return '<details class="au-cfgbox"><summary class="au-sec" style="cursor:pointer">Configuração (só o administrador)</summary><div style="display:flex;flex-direction:column;gap:10px;margin-top:8px">'+
      '<div class="au-cfg"><label>Cotação do dólar (R$)<input id="auCot" inputmode="decimal" value="'+esc(n(cfg.cotacao_usd))+'"></label>'+
      '<label>Aviso por dia (milhões de tokens)<input id="auLimD" inputmode="decimal" value="'+esc(n(cfg.limite_dia_tokens?cfg.limite_dia_tokens/1e6:''))+'"></label>'+
      '<label>Aviso por semana (milhões de tokens)<input id="auLimS" inputmode="decimal" value="'+esc(n(cfg.limite_semana_tokens?cfg.limite_semana_tokens/1e6:''))+'"></label></div>'+
      '<p style="font-size:12px;color:var(--muted);margin:0">Preço em US$ por milhão de tokens (usado só quando a rodada não traz o custo). Cache gravado = o de 1 hora, que é o que as tarefas agendadas usam.</p>'+
      '<div class="au-tab-wrap"><table class="au-tab" id="auPrecos"><thead><tr><th>Modelo</th><th class="n">Entrada</th><th class="n">Saída</th><th class="n">Cache lido</th><th class="n">Cache gravado</th></tr></thead><tbody>'+
      mods.map(function(m){var p=pr[m]||{};return '<tr data-m="'+esc(m)+'"><td>'+esc(nomeModelo(m))+'</td>'+['entrada','saida','cache_lido','cache_gravado'].map(function(k){return '<td class="n"><input inputmode="decimal" data-k="'+k+'" value="'+esc(n(p[k]))+'" style="width:80px;text-align:right" aria-label="'+esc(nomeModelo(m)+' '+k)+'"></td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table></div><div class="au-linha"><button class="btn btn-ouro" type="button" id="auCfgSalvar">Salvar configuração</button><span id="auCfgMsg" style="font-size:12px"></span></div></div></details>';
  }
  function dec(v){v=String(v==null?'':v).trim().replace(/\./g,'').replace(',','.');if(v==='')return null;var x=Number(v);return isFinite(x)?x:NaN;}
  function ligarConfig(){
    var b=$('auCfgSalvar');if(!b)return;
    b.addEventListener('click',function(){
      var msg=$('auCfgMsg'),cot=dec($('auCot').value),ld=dec($('auLimD').value),ls=dec($('auLimS').value);
      if(cot==null||isNaN(cot)||isNaN(ld)||isNaN(ls)){msg.style.color='var(--danger)';msg.textContent='Confira os números (use vírgula para os centavos).';return;}
      var precos={},ruim=false;
      document.querySelectorAll('#auPrecos tr[data-m]').forEach(function(tr){var o={};tr.querySelectorAll('input').forEach(function(i){var x=dec(i.value);if(isNaN(x))ruim=true;o[i.dataset.k]=x==null?0:x;});precos[tr.dataset.m]=o;});
      if(ruim){msg.style.color='var(--danger)';msg.textContent='Algum preço não é número.';return;}
      b.disabled=true;msg.style.color='var(--muted)';msg.textContent='Salvando…';
      Promise.resolve(sb().rpc('agentes_uso_config_salvar',{p_cfg:{cotacao_usd:cot,limite_dia_tokens:ld==null?0:Math.round(ld*1e6),limite_semana_tokens:ls==null?0:Math.round(ls*1e6),precos:precos}})).then(function(r){
        b.disabled=false;
        if(r.error){msg.style.color='var(--danger)';msg.textContent='Não salvou: '+erroTxt(r.error);return;}
        msg.style.color='var(--success)';msg.textContent='Salvo.';setTimeout(recarregar,600);
      },function(e){b.disabled=false;msg.style.color='var(--danger)';msg.textContent='Não salvou: '+erroTxt(e);});
    });
  }

  /* ---------- PDF ---------- */
  function pdf(){
    var d=S.dados;if(!d){return;}
    carregar('saga_pdf.js','SagaPdf').then(function(){
      var cfg=d.config||{},cot=cfg.cotacao_usd,t=d.totais||{};
      function k(r,v,c){return '<div'+(c?' class="'+c+'"':'')+'><span>'+esc(r)+'</span><b>'+esc(v)+'</b></div>';}
      var h='<div class="obs"><p><b>Custo equivalente.</b> É quanto essas rodadas custariam pagando por token na API. A assinatura do Claude não cobra por token, mas o uso conta no limite da janela de 5 horas e da semana.</p></div>';
      h+='<div class="secao">Resumo do período</div><div class="kpis">'+k('Rodadas',num(t.rodadas),'forte')+k('Tokens',tok(t.tokens),'forte')+k('Média por rodada',tok(t.rodadas?t.tokens/t.rodadas:0))+
        k('Custo equivalente (R$)',brl(t.custo_usd,cot))+k('Custo equivalente (US$)',usd(t.custo_usd))+'</div>';
      h+='<div class="secao">Por rotina</div><table class="tab"><thead><tr><th>Agente · rotina</th><th>Modelo agora</th><th class="num">Rodadas</th><th class="num">Tokens</th><th class="num">Média</th><th class="num">Custo (R$)</th><th class="num">Custo (US$)</th></tr></thead><tbody>'+
        (d.por_rotina||[]).map(function(r){return '<tr><td>'+esc((NOME_AG[r.agente]||r.agente)+' · '+nomeRot(r.rotina))+'</td><td>'+esc(nomeModelo(r.modelo_atual))+'</td><td class="num">'+num(r.rodadas)+'</td><td class="num">'+tok(r.tokens)+'</td><td class="num">'+tok(r.media_tokens)+'</td><td class="num">'+esc(brl(r.custo_usd,cot))+'</td><td class="num">'+esc(usd(r.custo_usd))+'</td></tr>';}).join('')+'</tbody></table>';
      h+='<div class="secao">Por dia</div><table class="tab"><thead><tr><th>Dia</th><th class="num">Luísa</th><th class="num">Renata</th><th class="num">Rodadas</th><th class="num">Custo (US$)</th></tr></thead><tbody>'+
        (d.por_dia||[]).map(function(x){return '<tr><td>'+esc(dataBR(x.dia))+'</td><td class="num">'+tok(x.luisa)+'</td><td class="num">'+tok(x.renata)+'</td><td class="num">'+num(x.rodadas)+'</td><td class="num">'+esc(usd(x.custo_usd))+'</td></tr>';}).join('')+'</tbody></table>';
      h+='<div class="secao">As rodadas mais caras</div><table class="tab"><thead><tr><th>Quando</th><th>Agente · rotina</th><th>Modelo</th><th class="num">Tokens</th><th class="num">Custo (US$)</th></tr></thead><tbody>'+
        (d.mais_caras||[]).map(function(r){return '<tr><td>'+esc(horaBR(r.inicio))+'</td><td>'+esc((NOME_AG[r.agente]||r.agente)+' · '+nomeRot(r.rotina))+'</td><td>'+esc(nomeModelo(r.modelo))+'</td><td class="num">'+tok(r.tokens)+'</td><td class="num">'+esc(usd(r.custo_usd))+'</td></tr>';}).join('')+'</tbody></table>';
      SagaPdf.imprimir({titulo:'Uso das agentes',subtitulo:'Luísa e Renata · '+dataBR(S.de)+' a '+dataBR(S.ate),arquivo:'uso_das_agentes_'+S.de+'_'+S.ate,paginas:[h]});
    }).catch(function(e){if(window.sagaAviso)sagaAviso('PDF não abriu: '+erroTxt(e),'error');else alert('PDF não abriu: '+erroTxt(e));});
  }

  /* ---------- botões na tela de Para aprovar ---------- */
  function item(){return '<button type="button" data-au-abrir><b>Uso das agentes</b><span>Tokens das agentes, custo equivalente e o modelo de cada rotina</span></button>';}
  function porNoMenu(){
    document.querySelectorAll('.cx-menu').forEach(function(m){
      if(m.querySelector('[data-au-abrir]'))return;
      var rel=m.querySelector('[data-cx-acao="relatorio"]');if(!rel)return;   // só no menu "Mais"
      rel.insertAdjacentHTML('afterend',item());
    });
    var r=$('axBtnRelatorio');
    if(r&&!$('auBtn')){r.insertAdjacentHTML('afterend','<button class="btn" type="button" id="auBtn" data-au-abrir>Uso das agentes</button>');}
    var ub=$('auBtn');if(ub&&r){var d=r.offsetParent?'':'none';if(ub.style.display!==d)ub.style.display=d;}   // no modo por caso o botão fica só no menu Mais
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-au-abrir]');if(!b)return;
    e.preventDefault();
    var mais=document.querySelector('[data-cx-menu="mais"][aria-expanded="true"]');if(mais)mais.click();
    abrir();
  });
  var agendado=false;
  new MutationObserver(function(){if(agendado)return;agendado=true;requestAnimationFrame(function(){agendado=false;porNoMenu();});}).observe(document.body,{childList:true,subtree:true});
  porNoMenu();
  try{if(/[?&]uso=1\b/.test(location.search))setTimeout(abrir,300);}catch(e){}

  window.SagaAgentesUso={abrir:abrir,fechar:fechar,recarregar:recarregar};
})();
