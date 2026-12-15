/* =====================================================================
   SAGA ADV · RELATÓRIOS DA RENATA (14/12/2026, Dr. Victor pelo Diário 6:
   "a Renata aparece como uma PESSOA da equipe, com relatório de trabalho
   como uma colaboradora mandaria"; desenho aprovado em 14/12).
   Carregado por 1 linha no fim do agentes_aprovar.html. Põe sozinho:
     - "Relatórios da Renata" no menu Mais (modo por caso) e ao lado do
       "Relatório (PDF)" (jeito antigo);
     - ?renata=1 abre a lista; ?renata=<id> abre aquele relatório (o clique
       no aviso do sino chega assim).
   Banco (bloco 624): tabela agente_relatorios_renata (RLS: só quem aprova
   as agentes), renata_relatorio_gerar(tipo, data, manual) e
   renata_relatorios_situacao(). Os NÚMEROS vêm prontos do banco (gerados
   às 18h de cada dia útil e no último dia útil da semana); aqui só se
   escreve o texto, na primeira pessoa da Renata, que conta o que ela fez e
   o que a Luísa fez até 14/12/2026 (desde 15/12 a triagem e os autos são da própria Renata). Cliente só pelo código VMM.
   Uma frase por parágrafo (TEXTO DAS AGENTES EM PARÁGRAFOS).
   ===================================================================== */
(function(){
  'use strict';
  if(window.SagaRenataRelatorios)return;

  var esc=window.sagaEsc||function(v){var d=document.createElement('div');d.textContent=v==null?'':String(v);return d.innerHTML.replace(/"/g,'&quot;').replace(/'/g,'&#39;');};
  function $(id){return document.getElementById(id);}
  function sb(){return window._sb;}
  function erroTxt(e){return window.sagaErroBanco?window.sagaErroBanco(e):((e&&e.message)||String(e||'erro desconhecido'));}
  function hojeMaceio(){return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Maceio',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}
  function dataBR(iso){if(!iso)return '';var p=String(iso).slice(0,10).split('-');return p[2]+'/'+p[1]+'/'+p[0];}
  function dataCurta(iso){if(!iso)return '';var p=String(iso).slice(0,10).split('-');return p[2]+'/'+p[1];}
  var DIAS=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
  function diaSemana(iso){var d=new Date(String(iso).slice(0,10)+'T12:00:00Z');return DIAS[d.getUTCDay()];}
  function horaBR(v){if(!v)return '—';var d=new Date(v);if(isNaN(d))return '—';return d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Maceio'});}
  function quandoBR(v){if(!v)return '—';var d=new Date(v);if(isNaN(d))return '—';
    return d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',timeZone:'America/Maceio'})+' às '+horaBR(v);}
  function n(v){return Number(v||0);}
  function pl(q,um,varios){return n(q)+' '+(n(q)===1?um:varios);}
  function uuidOk(s){return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(s||''));}

  var NOME_PECA={impulso:'impulso processual',manifestacao:'manifestação',inicial_pss:'inicial do PSS',cumprimento:'cumprimento de sentença',recurso:'recurso',outra:'petição'};
  var NOME_ENTREGA={analise_autos:'análise dos autos',relatorio_cliente:'relatório ao cliente',levantamento:'levantamento',peticao:'petição',peca_nao_feita:'peça devolvida',
    classificacao_intimacao:'triagem de intimação',classificacao_pedido:'classificação de pedido',triagem:'triagem',relatorio_manutencao:'conferência dos dados',extrato_honorarios:'extrato dos honorários'};
  var PLURAL_ENTREGA={analise_autos:'análises dos autos',relatorio_cliente:'relatórios ao cliente',levantamento:'levantamentos',extrato_honorarios:'extratos dos honorários'};
  function nomePeca(p){return NOME_PECA[p]||'petição';}
  function nomeEntrega(t){return NOME_ENTREGA[t]||String(t||'entrega').replace(/_/g,' ');}
  function linkCaso(pid,cod){
    if(!pid||!uuidOk(pid))return '<b>'+esc(cod||'sem processo')+'</b>';
    return '<a href="agentes_aprovar.html?caso='+encodeURIComponent(pid)+'" data-rr-caso>'+esc(cod||'o caso')+' ↗</a>';
  }

  /* ---------- estilo (só variáveis do tema) ---------- */
  var css=document.createElement('style');
  css.textContent=
    '.rr-mo{align-items:flex-start;padding-top:4vh}.rr-mo .md{max-width:1100px;width:calc(100% - 32px);max-height:100%;overflow:auto}'+
    '.rr-grade{display:grid;grid-template-columns:270px minmax(0,1fr);gap:var(--saga-espaco-blocos,14px);align-items:start}'+
    '.rr-lista{display:flex;flex-direction:column;gap:6px}'+
    '.rr-item{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;text-align:left;padding:8px 12px;border-radius:12px;border:1px solid var(--border);background:var(--panel2,var(--panel));height:auto;font-size:13px;color:var(--text)}'+
    '.rr-item.active{border-color:var(--gold);background:color-mix(in srgb,var(--gold) 10%,transparent)}'+
    '.rr-item small{font-size:11.5px;color:var(--muted);font-weight:400}'+
    '.rr-item.semanal{border-left:3px solid var(--gold)}'+
    '.rr-selo{display:inline-block;font-size:11px;font-weight:500;padding:1px 8px;border-radius:999px;border:1px solid var(--border);color:var(--muted);margin-left:6px;white-space:nowrap}'+
    '.rr-selo.semana{border-color:color-mix(in srgb,var(--gold) 60%,transparent);color:var(--gold)}'+
    '.rr-selo.erro{border-color:color-mix(in srgb,var(--danger) 60%,transparent);color:color-mix(in srgb,var(--danger) 62%,var(--text))}'+
    '.rr-selo.vazio{opacity:.9}'+
    '.rr-rel{border:1px solid var(--border);border-radius:14px;background:var(--panel2,var(--panel));padding:16px 18px;min-width:0}'+
    '.rr-rel h3{margin:0 0 2px;font-size:18px;color:var(--text)}.rr-rel .rr-sub{margin:0 0 10px;font-size:12px;color:var(--muted)}'+
    '.rr-rel h4{margin:16px 0 6px;font-size:12px;font-weight:600;color:var(--gold);letter-spacing:.06em;text-transform:uppercase}'+
    '.rr-rel p{margin:0 0 8px;color:var(--text);font-size:13.5px;line-height:1.55}'+
    '.rr-rel ul{margin:0 0 8px;padding-left:20px}.rr-rel li{margin:3px 0;font-size:13.5px;color:var(--text);line-height:1.5}'+
    '.rr-rel a{color:var(--gold);text-decoration:none;white-space:nowrap}.rr-rel a:hover{text-decoration:underline}'+
    '.rr-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:8px;margin:6px 0 4px}'+
    '.rr-kpi{border:1px solid var(--border);border-radius:10px;padding:7px 10px}.rr-kpi span{display:block;font-size:11px;color:var(--muted);font-weight:500}.rr-kpi b{display:block;font-size:19px;color:var(--text);font-variant-numeric:lining-nums tabular-nums}'+
    '.rr-aviso{border-radius:10px;padding:8px 12px;font-size:12.5px;border:1px solid;margin:0 0 10px}'+
    '.rr-aviso.amarelo{border-color:color-mix(in srgb,var(--warning) 55%,transparent);background:color-mix(in srgb,var(--warning) 10%,transparent);color:color-mix(in srgb,var(--warning) 62%,var(--text))}'+
    '.rr-aviso.vermelho{border-color:color-mix(in srgb,var(--danger) 55%,transparent);background:color-mix(in srgb,var(--danger) 10%,transparent);color:color-mix(in srgb,var(--danger) 62%,var(--text))}'+
    '.rr-aviso.cinza{border-color:var(--border);color:var(--muted)}'+
    '.rr-falha{color:color-mix(in srgb,var(--danger) 62%,var(--text))}.rr-falha.passageira{color:color-mix(in srgb,var(--warning) 62%,var(--text))}'+
    '.rr-vazio{padding:16px;text-align:center;color:var(--muted);font-size:12.5px}'+
    '.rr-acoes{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px}'+
    '.rr-voltar{display:none}'+
    '@media (max-width:760px){.rr-mo{padding-top:0}.rr-mo .md{width:100%;border-radius:0}.rr-grade{grid-template-columns:minmax(0,1fr)}'+
      '.rr-grade.lendo .rr-lista,.rr-grade.lendo #rrPag{display:none}.rr-grade:not(.lendo) .rr-rel{display:none}.rr-voltar{display:inline-flex}.rr-rel{padding:12px}}';
  document.head.appendChild(css);

  function versao(){var me=document.querySelector('script[src*="saga_renata_relatorios.js"]');var m=me&&me.getAttribute('src').match(/\?v=(\d+)/);return m?'?v='+m[1]:'';}
  function carregar(arq,glob){
    if(window[glob])return Promise.resolve();
    return new Promise(function(ok,falha){var s=document.createElement('script');s.src=arq+versao();s.onload=function(){ok();};s.onerror=function(){falha(new Error('não consegui carregar o '+arq));};document.head.appendChild(s);});
  }

  /* ---------- estado ---------- */
  var S={lista:null,erro:null,sel:null,rel:null,relErro:null,sit:null,sitErro:null,pag:null,lendo:false};

  /* ---------- janela ---------- */
  function montar(){
    if($('rrJanela'))return $('rrJanela');
    var mo=document.createElement('div');mo.className='mo rr-mo';mo.id='rrJanela';
    mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','rrTitulo');mo.setAttribute('data-saga-movimento-proprio','');
    mo.innerHTML='<div class="md">'+
      '<div class="md-cab"><h2 id="rrTitulo">Relatórios da Renata</h2>'+
        '<p style="margin:2px 0 0;font-size:12.5px;color:var(--muted)">No fim de cada dia útil, a Renata conta o que ela fez (triagem, autos, pedidos, documentos), o que deu errado e o que espera pelo senhor. No último dia útil da semana, vem também o resumo da semana. Os números saem do próprio SAGA, sem gastar o uso das agentes.</p></div>'+
      '<div class="md-corpo" style="display:flex;flex-direction:column;gap:10px">'+
        '<div id="rrSit"></div>'+
        '<div class="rr-grade" id="rrGrade"><div><div class="rr-lista" id="rrLista"><div class="rr-vazio">Carregando…</div></div><div id="rrPag"></div></div>'+
        '<div class="rr-rel" id="rrRel"><div class="rr-vazio">Escolha um relatório na lista.</div></div></div>'+
      '</div>'+
      '<div class="md-rod"><button class="btn" type="button" data-rr-fechar>Fechar</button><button class="btn" type="button" id="rrAtualizar">Atualizar</button></div>'+
    '</div>';
    document.body.appendChild(mo);
    mo.addEventListener('click',function(e){
      if(e.target===mo||e.target.closest('[data-rr-fechar]')){fechar();return;}
      var b;
      if((b=e.target.closest('[data-rr-id]'))){abrirRelatorio(b.dataset.rrId);return;}
      if(e.target.closest('[data-rr-voltar]')){$('rrGrade').classList.remove('lendo');return;}
      if(e.target.closest('[data-rr-pdf]')){pdf();return;}
      if((b=e.target.closest('[data-rr-gerar]'))){gerar(b);return;}
    });
    $('rrAtualizar').addEventListener('click',function(){recarregar(S.sel);});
    return mo;
  }
  function abrir(id){var mo=montar();requestAnimationFrame(function(){mo.classList.add('aberto');});recarregar(id);}
  function fechar(){var mo=$('rrJanela');if(mo)mo.classList.remove('aberto');}
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){var m=$('rrJanela');if(m&&m.classList.contains('aberto')&&!document.querySelector('.saga-cal-painel.aberto'))fechar();}});

  function recarregar(abrirId){
    if(!sb()){S.erro=new Error('a ligação com o banco ainda não abriu');desenharLista();return;}
    S.lendo=true;
    var pLista=Promise.resolve(sb().from('agente_relatorios_renata').select('id,tipo,de,ate,situacao,erro,versao,gerado_em,gerado_por').eq('ativo',true)
      .order('ate',{ascending:false}).order('tipo',{ascending:false}).limit(400));
    var pSit=Promise.resolve(sb().rpc('renata_relatorios_situacao'));
    Promise.all([pLista,pSit]).then(function(rs){
      S.lendo=false;
      var r=rs[0],s=rs[1];
      if(r.error){S.erro=r.error;S.lista=null;}else{S.erro=null;S.lista=r.data||[];}
      if(s.error){S.sitErro=s.error;S.sit=null;}else{S.sitErro=null;S.sit=s.data||{};}
      desenharSit();desenharLista();
      var alvo=abrirId&&uuidOk(abrirId)?abrirId:(S.sel&&S.lista&&S.lista.some(function(x){return x.id===S.sel;})?S.sel:(S.lista&&S.lista[0]&&S.lista[0].id));
      if(alvo&&!(window.matchMedia&&matchMedia('(max-width:760px)').matches&&!abrirId))abrirRelatorio(alvo);
      else if(!alvo)$('rrRel').innerHTML='<div class="rr-vazio">'+(S.erro?'':'Ainda não há relatórios. O primeiro sai às 18h do próximo dia útil.')+'</div>';
    },function(e){S.lendo=false;S.erro=e;desenharLista();});
  }

  /* ---------- faixa da situação (erros sempre à vista) ---------- */
  function desenharSit(){
    var el=$('rrSit');if(!el)return;
    if(S.sitErro){el.innerHTML='<div class="rr-aviso vermelho"><b>Não consegui ler a situação dos relatórios.</b> Motivo: '+esc(erroTxt(S.sitErro))+'.</div>';return;}
    var s=S.sit||{},h='';
    var jobs=s.agendadores||[],cfg=s.config||{};
    if(cfg.ativo===false)h+='<div class="rr-aviso cinza">Os relatórios automáticos estão <b>desligados</b> pelo administrador. Ainda dá para gerar à mão.</div>';
    else if(!jobs.length)h+='<div class="rr-aviso cinza">Os horários automáticos (18h e 18h05) ainda não foram ligados. Enquanto isso, dá para gerar à mão com "Gerar de novo".</div>';
    jobs.forEach(function(j){if(j.ultima_situacao==='failed')h+='<div class="rr-aviso vermelho"><b>O agendador '+esc(j.nome)+' falhou</b> em '+esc(quandoBR(j.ultima))+'. Motivo: '+esc(j.ultima_msg||'sem mensagem')+'. Ele tenta de novo no próximo dia útil.</div>';});
    var ue=s.ultimo_erro,ud=s.ultimo_diario;
    // relatório que continua com erro (nos últimos 7 dias): fica à vista até alguém gerar de novo
    if(ue&&(Date.now()-new Date(ue.gerado_em).getTime())<7*864e5)
      h+='<div class="rr-aviso vermelho"><b>O relatório de '+esc(dataBR(ue.ate))+' não saiu.</b> Motivo: '+esc(ue.erro||'erro sem mensagem')+'. Toque nele na lista e em "Gerar de novo"; se continuar, avise o administrador com esta mensagem.</div>';
    var hoje=hojeMaceio(),agora=new Date(),hm=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'America/Maceio',hour:'2-digit',minute:'2-digit',hour12:false}).format(agora).replace(':',''));
    if(jobs.length&&cfg.ativo!==false&&s.hoje_dia_util&&hm>=1830&&!(ud&&ud.ate===hoje))
      h+='<div class="rr-aviso amarelo">O relatório de hoje devia ter saído às 18h e ainda não apareceu. Confira a Saúde do sistema; dá para gerar à mão.</div>';
    el.innerHTML=h;
  }

  /* ---------- lista ---------- */
  function desenharLista(){
    var el=$('rrLista');if(!el)return;
    if(S.erro){el.innerHTML='<div class="rr-aviso vermelho"><b>Não consegui ler os relatórios.</b> Motivo: '+esc(erroTxt(S.erro))+'. Toque em "Atualizar".</div>';return;}
    if(!S.lista){el.innerHTML='<div class="rr-vazio">Carregando…</div>';return;}
    if(!S.lista.length){el.innerHTML='<div class="rr-vazio">Nenhum relatório ainda.</div>';return;}
    var lista=S.lista;
    if(window.SagaPaginacao){
      if(!S.pag)S.pag=SagaPaginacao.criar({tela:'renata-relatorios',padrao:10,rotulo:'relatórios',aoMudar:function(){desenharLista();}});
      S.pag.total(lista.length);lista=S.pag.fatia(lista);
    }
    el.innerHTML=lista.map(function(x){
      var sem=x.tipo==='semanal';
      var tit=sem?'Semana de '+dataCurta(x.de)+' a '+dataCurta(x.ate):(diaSemana(x.ate).replace(/^./,function(c){return c.toUpperCase();})+', '+dataBR(x.ate));
      var selo=sem?'<span class="rr-selo semana">semana</span>':'';
      if(x.situacao==='erro')selo+='<span class="rr-selo erro">não saiu</span>';
      else if(x.situacao==='vazio')selo+='<span class="rr-selo vazio">dia tranquilo</span>';
      return '<button type="button" class="rr-item'+(sem?' semanal':'')+(x.id===S.sel?' active':'')+'" data-rr-id="'+esc(x.id)+'"><b>'+esc(tit)+selo+'</b><small>'+
        (x.situacao==='erro'?'erro: '+esc(String(x.erro||'').slice(0,80)):'Gerado '+esc(quandoBR(x.gerado_em))+(x.gerado_por==='manual'?' (à mão)':''))+'</small></button>';
    }).join('');
    if(S.pag&&$('rrPag'))S.pag.render($('rrPag'));
  }

  /* ---------- um relatório ---------- */
  function abrirRelatorio(id){
    S.sel=id;S.rel=null;S.relErro=null;
    document.querySelectorAll('#rrLista .rr-item').forEach(function(b){b.classList.toggle('active',b.dataset.rrId===id);});
    var g=$('rrGrade');if(g)g.classList.add('lendo');
    var el=$('rrRel');if(el)el.innerHTML='<div class="rr-vazio">Carregando…</div>';
    Promise.resolve(sb().from('agente_relatorios_renata').select('*').eq('id',id).maybeSingle()).then(function(r){
      if(S.sel!==id)return;
      if(r.error){S.relErro=r.error;}else if(!r.data){S.relErro=new Error('este relatório não existe ou o senhor não tem acesso a ele');}else S.rel=r.data;
      desenharRelatorio();
    },function(e){if(S.sel!==id)return;S.relErro=e;desenharRelatorio();});
  }

  /* As frases da Renata (uma por parágrafo, itens em lista). Devolve [{titulo, blocos:[{p}|{ul:[...]}]}]. */
  function compor(rel){
    var d=rel.dados||{},sem=rel.tipo==='semanal',quando=sem?'nesta semana':'hoje',re=d.renata||{},lu=d.luisa||{},sec=[];
    var abert=[];
    abert.push({p:'Boa noite, Dr. Victor.'});
    if(d.renata_ativa===false)abert.push({p:'Minhas petições estão pausadas pelo senhor; segui com a triagem, os autos, os documentos, os levantamentos e os relatórios.'});
    sec.push({titulo:'',blocos:abert});

    // o que eu fiz
    var eu=[],li=[];
    (re.peticoes||[]).forEach(function(x){li.push('Escrevi a petição de '+esc(nomePeca(x.peca))+' do '+linkCaso(x.processo_id,x.codigo)+(x.situacao==='pendente'?', que espera o senhor':'')+'.');});
    (re.devolvidas||[]).forEach(function(x){li.push('Devolvi a peça do '+linkCaso(x.processo_id,x.codigo)+(x.motivo?': '+esc(String(x.motivo).replace(/^\s*(por que n[ãa]o fiz|o que houve|motivo)\s*:\s*/i,'')):'.'));});
    (re.outras||[]).forEach(function(x){li.push('Entreguei '+esc(nomeEntrega(x.tipo))+' do '+linkCaso(x.processo_id,x.codigo)+'.');});
    /* 15/12/2026 (bloco 644c): a triagem e a análise dos autos passaram a ser da Renata */
    var rtr=re.triagem||{};
    if(n(rtr.intimacoes))li.push('Triei '+pl(rtr.intimacoes,'intimação','intimações')+(n(rtr.juntadas)?'; juntei '+pl(rtr.juntadas,'a um trabalho que já estava em andamento','a trabalhos que já estavam em andamento'):'')+'.');
    if(n(rtr.pedidos))li.push('Classifiquei '+pl(rtr.pedidos,'pedido','pedidos')+'.');
    var ch=re.chat||{};
    if(n(ch.guardados)||n(ch.pastas))li.push('Guardei '+pl(ch.guardados,'documento','documentos')+' do grupo de documentos do Chat'+(n(ch.pastas)?' e organizei '+pl(ch.pastas,'pasta enviada pela equipe','pastas enviadas pela equipe'):'')+'.');
    if(n(ch.perguntas))li.push('Perguntei no grupo de quem eram '+pl(ch.perguntas,'arquivo sem dono claro','arquivos sem dono claro')+'.');
    if(n((lu.triagem||{}).manutencao))li.push('A conferência automática do sistema rodou ('+pl((lu.triagem||{}).manutencao,'relatório de manutenção','relatórios de manutenção')+').');
    if(n(re.recados))li.push('Respondi '+pl(re.recados,'recado','recados')+' do senhor.');
    if(li.length)eu.push({ul:li});
    else eu.push({p:sem?'Nesta semana não houve trabalho para mim.':'Hoje não houve trabalho para mim.'});
    var ce=re.com_ela||{},fila=[];
    if(n(ce.em_preparo))fila.push(pl(ce.em_preparo,'petição em preparo','petições em preparo'));
    if(n(ce.em_revisao))fila.push(n(ce.em_revisao)+' na conferência');
    if(n(ce.ajustar))fila.push(n(ce.ajustar)+' para ajustar');
    if(n(ce.na_fila))fila.push(pl(ce.na_fila,'na fila, já liberada pelo senhor','na fila, já liberadas pelo senhor'));
    if(fila.length)eu.push({p:'Comigo agora: '+fila.join(', ')+'.'});
    sec.push({titulo:'O que eu fiz '+quando,blocos:eu});

    // o que a Luísa fez
    var lb=[],ll=[],tr=lu.triagem||{},rv=lu.revisoes||{};
    if(n(tr.intimacoes))ll.push('Triou '+pl(tr.intimacoes,'intimação','intimações')+(n(tr.juntadas)?'; juntou '+pl(tr.juntadas,'a um trabalho que já estava em andamento','a trabalhos que já estavam em andamento'):'')+'.');
    if(n(tr.pedidos))ll.push('Classificou '+pl(tr.pedidos,'pedido','pedidos')+'.');
    if(n(rv.revisada)||n(rv.ajustar))ll.push('Revisou '+pl(n(rv.revisada)+n(rv.ajustar),'petição minha','petições minhas')+': '+pl(rv.revisada,'passou direto','passaram direto')+(n(rv.ajustar)?' e '+pl(rv.ajustar,'voltou para mim com ajuste','voltaram para mim com ajuste'):'')+'.');
    var porTipo={};(lu.entregas||[]).forEach(function(x){(porTipo[x.tipo]=porTipo[x.tipo]||[]).push(x);});
    Object.keys(porTipo).forEach(function(t){var xs=porTipo[t];
      ll.push('Entregou '+(xs.length===1?'1 '+esc(nomeEntrega(t)):xs.length+' '+esc(PLURAL_ENTREGA[t]||nomeEntrega(t)))+': '+xs.map(function(x){return linkCaso(x.processo_id,x.codigo);}).join(', ')+'.');});
    if(n(lu.recados))ll.push('Respondeu '+pl(lu.recados,'recado','recados')+' do senhor.');
    /* 15/12/2026: a Luísa foi para o Marketing; a parte dela só aparece quando houve trabalho dela no período (histórico) */
    if(ll.length){lb.push({ul:ll});sec.push({titulo:'O que a Luísa, minha assistente de IA, fez',blocos:lb});}

    // decisões do senhor (sempre no semanal; no diário só quando houve)
    var dc=d.decisoes||{},dz=n(dc.aprovadas)+n(dc.ajustes)+n(dc.reprovadas);
    if(sem||dz){
      var db=[];
      if(!dz)db.push({p:'O senhor não decidiu nenhuma entrega nossa nesta semana.'});
      else{
        db.push({p:'O senhor aprovou '+pl(dc.aprovadas,'entrega nossa','entregas nossas')+(n(dc.aprovadas)?', '+n(dc.de_primeira)+' de primeira':'')+'.'});
        if(n(dc.ajustes))db.push({p:'Mandou ajustar '+pl(dc.ajustes,'entrega','entregas')+'.'});
        if(n(dc.reprovadas))db.push({p:'Reprovou '+pl(dc.reprovadas,'entrega','entregas')+'.'});
        if(dc.horas_media!=null&&n(dc.aprovadas))db.push({p:'Em média, a aprovação levou '+String(dc.horas_media).replace('.',',')+' horas depois da entrega.'});
      }
      sec.push({titulo:'O que o senhor decidiu',blocos:db});
    }

    // o que deu errado
    var fl=d.falhas||[];
    if(fl.length){
      sec.push({titulo:'O que deu errado',blocos:[{ul:fl.map(function(f){
        var quem=f.onde==='rodada'?(f.agente==='renata'?'Uma rodada minha':'Uma rodada da Luísa'):
                 (f.agente==='renata'?'Na '+esc(f.onde)+', o meu trabalho':'Na '+esc(f.onde)+', o trabalho da Luísa');
        var dia=sem?' de '+esc(new Date(f.quando).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',timeZone:'America/Maceio'})):'';
        return '<span class="rr-falha'+(f.passageiro?' passageira':'')+'">'+quem+' falhou às '+esc(horaBR(f.quando))+dia+(f.motivo?': '+esc(String(f.motivo).replace(/[.\s]+$/,'')):'')+'.'+
          (f.passageiro?' É erro passageiro: tenta de novo sozinha.':'')+'</span>';})}]});
    }

    // o que espera pelo senhor
    var es=d.esperando||{},eb=[];
    if(!n(es.total))eb.push({p:'Nada espera pelo senhor agora.'});
    else{
      eb.push({p:pl(es.total,'item espera','itens esperam')+' pelo senhor'+(n(es.parados_3d)?', '+n(es.parados_3d)+' deles há mais de 3 dias':'')+'.'});
      eb.push({ul:(es.itens||[]).map(function(x){
        var o=x.tipo==='pedido_renata'?'Pedido de '+esc(nomePeca(x.subtipo))+' aguardando o "Pode fazer"':
              x.tipo==='protocolar'?'Petição de '+esc(nomePeca(x.subtipo))+' aprovada, aguardando o "Já protocolei"':
              'Entrega para decidir ('+esc(nomeEntrega(x.subtipo))+')';
        var lk=x.processo_id?linkCaso(x.processo_id,x.codigo):'<a href="agentes_aprovar.html?casos=sem" data-rr-caso>sem processo ↗</a>';
        return o+': '+lk+' · desde '+esc(dataCurta(new Date(x.desde).toLocaleDateString('en-CA',{timeZone:'America/Maceio'})))+'.';})});
      if(n(es.total)>(es.itens||[]).length)eb.push({p:'E mais '+(n(es.total)-(es.itens||[]).length)+' na tela Para aprovar.'});
    }
    sec.push({titulo:'O que espera pelo senhor',blocos:eb});

    sec.push({titulo:'',blocos:[{p:sem?'Na semana que vem sigo com o que o senhor liberar.':'Amanhã sigo com o que o senhor liberar.'},{p:'Renata'}]});
    return sec;
  }
  function htmlSecoes(sec){
    return sec.map(function(s){return (s.titulo?'<h4>'+esc(s.titulo)+'</h4>':'')+s.blocos.map(function(b){
      return b.ul?'<ul>'+b.ul.map(function(i){return '<li>'+i+'</li>';}).join('')+'</ul>':'<p>'+b.p+'</p>';}).join('');}).join('');
  }
  function tituloRel(rel){return rel.tipo==='semanal'?'Relatório da semana · '+dataBR(rel.de)+' a '+dataBR(rel.ate):'Relatório do dia · '+diaSemana(rel.ate)+', '+dataBR(rel.ate);}
  function kpis(rel){
    var d=rel.dados||{},re=d.renata||{},lu=d.luisa||{},ch=re.chat||{},tr=lu.triagem||{};
    function k(r,v){return '<div class="rr-kpi"><span>'+esc(r)+'</span><b>'+esc(String(v))+'</b></div>';}
    return '<div class="rr-kpis">'+k('Petições',(re.peticoes||[]).length)+k('Devolvidas',(re.devolvidas||[]).length)+k('Documentos guardados',n(ch.guardados))+
      k('Intimações triadas',n(tr.intimacoes)+n((re.triagem||{}).intimacoes))+k('Esperando o senhor',n((d.esperando||{}).total))+k('Falhas',(d.falhas||[]).length)+'</div>';
  }
  function desenharRelatorio(){
    var el=$('rrRel');if(!el)return;
    var voltar='<button class="btn rr-voltar" type="button" data-rr-voltar style="margin-bottom:8px">← Todos os relatórios</button>';
    if(S.relErro){el.innerHTML=voltar+'<div class="rr-aviso vermelho"><b>Não consegui abrir o relatório.</b> Motivo: '+esc(erroTxt(S.relErro))+'.</div>';return;}
    var rel=S.rel;if(!rel){el.innerHTML='<div class="rr-vazio">Carregando…</div>';return;}
    var h=voltar+'<h3>'+esc(tituloRel(rel))+'</h3><p class="rr-sub">Gerado '+esc(quandoBR(rel.gerado_em))+(rel.gerado_por==='manual'?' (à mão)':' (automático)')+(rel.versao>1?' · versão '+rel.versao:'')+'</p>';
    if(rel.situacao==='erro'){
      h+='<div class="rr-aviso vermelho"><b>Este relatório não saiu.</b> Motivo: '+esc(rel.erro||'erro sem mensagem')+'. O que fazer: toque em "Gerar de novo"; se continuar, avise o administrador com esta mensagem.</div>';
    }else{
      if(rel.situacao==='vazio')h+='<div class="rr-aviso cinza">'+(rel.tipo==='semanal'?'Semana':'Dia')+' tranquilo: nada foi feito e nada falhou, por isso não houve aviso no sino.</div>';
      h+=kpis(rel)+htmlSecoes(compor(rel));
    }
    h+='<div class="rr-acoes">'+(rel.situacao!=='erro'?'<button class="btn btn-ouro" type="button" data-rr-pdf>Salvar em PDF</button>':'')+
      '<button class="btn" type="button" data-rr-gerar title="Refaz o relatório com os números de agora (o aviso não se repete)">Gerar de novo</button><span id="rrGerarMsg" style="font-size:12px"></span></div>';
    el.innerHTML=h;
  }

  /* ---------- gerar de novo (quem aprova as agentes) ---------- */
  function gerar(b){
    var rel=S.rel||(S.lista||[]).filter(function(x){return x.id===S.sel;})[0];if(!rel)return;
    var msg=$('rrGerarMsg');b.disabled=true;if(msg){msg.style.color='var(--muted)';msg.textContent='Gerando…';}
    Promise.resolve(sb().rpc('renata_relatorio_gerar',{p_tipo:rel.tipo,p_data:rel.ate,p_manual:true})).then(function(r){
      b.disabled=false;
      if(r.error){if(msg){msg.style.color='var(--danger)';msg.textContent='Não gerou: '+erroTxt(r.error);}return;}
      var d=r.data||{};
      if(d.ok===false){if(msg){msg.style.color='var(--danger)';msg.textContent='Não gerou: '+(d.erro||'erro')+(d.codigo?' (código '+d.codigo+')':'');}recarregar(d.id||S.sel);return;}
      recarregar(d.id||S.sel);
    },function(e){b.disabled=false;if(msg){msg.style.color='var(--danger)';msg.textContent='Não gerou: '+erroTxt(e);}});
  }

  /* ---------- PDF (SagaPdf: página branca com a marca do escritório) ---------- */
  function pdf(){
    var rel=S.rel;if(!rel)return;
    carregar('saga_pdf.js','SagaPdf').then(function(){
      var d=rel.dados||{},re=d.renata||{},lu=d.luisa||{},ch=re.chat||{},tr=lu.triagem||{};
      function k(r,v,c){return '<div'+(c?' class="'+c+'"':'')+'><span>'+esc(r)+'</span><b>'+esc(String(v))+'</b></div>';}
      var h='<div class="kpis">'+k('Petições',(re.peticoes||[]).length,'forte')+k('Devolvidas',(re.devolvidas||[]).length)+k('Documentos guardados',n(ch.guardados))+
        k('Intimações triadas',n(tr.intimacoes)+n((re.triagem||{}).intimacoes))+k('Esperando o Dr. Victor',n((d.esperando||{}).total),'forte')+k('Falhas',(d.falhas||[]).length)+'</div>';
      // no PDF o link vira só o código
      var corpo=htmlSecoes(compor(rel)).replace(/<a [^>]*>([^<]*?) ↗<\/a>/g,'<b>$1</b>');
      h+=corpo.replace(/<h4>/g,'<div class="secao">').replace(/<\/h4>/g,'</div>');
      SagaPdf.imprimir({titulo:rel.tipo==='semanal'?'Relatório da semana · Renata':'Relatório do dia · Renata',
        subtitulo:(rel.tipo==='semanal'?dataBR(rel.de)+' a '+dataBR(rel.ate):diaSemana(rel.ate)+', '+dataBR(rel.ate))+' · uso interno',
        arquivo:'relatorio_renata_'+rel.tipo+'_'+rel.de+(rel.de!==rel.ate?'_'+rel.ate:''),paginas:[h]});
    }).catch(function(e){if(window.sagaAviso)sagaAviso('PDF não abriu: '+erroTxt(e),'error');else alert('PDF não abriu: '+erroTxt(e));});
  }

  /* ---------- botões na tela de Para aprovar ---------- */
  function item(){return '<button type="button" data-rr-abrir><b>Relatórios da Renata</b><span>O que a Renata fez em cada dia e na semana</span></button>';}
  function porNoMenu(){
    document.querySelectorAll('.cx-menu').forEach(function(m){
      if(m.querySelector('[data-rr-abrir]'))return;
      var rel=m.querySelector('[data-cx-acao="relatorio"]');if(!rel)return;   // só no menu "Mais"
      rel.insertAdjacentHTML('beforebegin',item());
    });
    var r=$('axBtnRelatorio');
    if(r&&!$('rrBtn')){r.insertAdjacentHTML('beforebegin','<button class="btn" type="button" id="rrBtn" data-rr-abrir>Relatórios da Renata</button>');}
    var ub=$('rrBtn');if(ub&&r){var d=r.offsetParent?'':'none';if(ub.style.display!==d)ub.style.display=d;}
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-rr-abrir]');if(!b)return;
    e.preventDefault();
    var mais=document.querySelector('[data-cx-menu="mais"][aria-expanded="true"]');if(mais)mais.click();
    abrir();
  });
  var agendado=false;
  new MutationObserver(function(){if(agendado)return;agendado=true;requestAnimationFrame(function(){agendado=false;porNoMenu();});}).observe(document.body,{childList:true,subtree:true});
  porNoMenu();
  try{var m=location.search.match(/[?&]renata=([^&]+)/);if(m){var v=decodeURIComponent(m[1]);setTimeout(function(){abrir(uuidOk(v)?v:null);},300);}}catch(e){}

  window.SagaRenataRelatorios={abrir:abrir,fechar:fechar,recarregar:recarregar,_compor:compor};
})();
