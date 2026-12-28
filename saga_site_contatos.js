/* =====================================================================
   SAGA ADV · Marketing > aba "Contatos do site" (26/12/2026, Dr. Victor; blocos 709 a 711)
   Quem pediu e-book, mandou o formulário de contato ou clicou no WhatsApp no site do escritório.
   Os envios chegam pela porta do servidor site-contatos-receber (assinada pelo servidor do site);
   esta tela só lê e organiza pelas funções site_contato* (a regra de acesso é do banco:
   site_contatos.visualizar / organizar / gerenciar). Carregada por 1 linha no fim de
   marketing_campanhas_padrao_metalico.html: põe o botão da aba e o painel #aba-site.
   - A mensagem do formulário (pode ser sigilosa ou de saúde) NÃO aparece na lista, só dentro da ficha.
   - Nenhum contato vira cliente sozinho: "Criar cliente" passa pelo SagaFichas.decidir e pelo Novo da Captação.
   - "Não enviar mais" põe o e-mail na lista de quem não recebe os Disparos (e na Base única, se houver ficha).
   - Apagar (pedido da pessoa) só o administrador, à mão, com o motivo; o registro guarda só que foi apagado.
   ===================================================================== */
(function(){
  'use strict';
  if(window.SagaSiteContatos)return;
  var abas=document.getElementById('abas'),conteudo=document.querySelector('.mk-abas-conteudo');
  if(!abas||!conteudo||typeof window.trocarAba!=='function')return;

  function $(id){return document.getElementById(id);}
  function esc(v){return window.sagaEsc?window.sagaEsc(v):String(v==null?'':v).replace(/[&<>"'`]/g,function(c){return '&#'+c.charCodeAt(0)+';';});}
  function erroTxt(e){return window.sagaErroBanco?window.sagaErroBanco(e):((e&&e.message)||String(e));}
  function sb(){return window._sb;}
  function toast(t,tipo){if(typeof window.showToast==='function')window.showToast(esc(t),tipo);else if(window.sagaAviso)window.sagaAviso(t,tipo);}
  function ler(k){try{return localStorage.getItem(k);}catch(e){return null;}}
  function gravar(k,v){try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}}
  function dataHora(iso){if(!iso)return '—';var d=new Date(iso);if(isNaN(d))return '—';return d.toLocaleDateString('pt-BR',{timeZone:'America/Maceio'})+' '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Maceio'});}
  function dataCurta(iso){if(!iso)return '—';var d=new Date(iso);return isNaN(d)?'—':d.toLocaleDateString('pt-BR',{timeZone:'America/Maceio'});}
  function hojeISO(desloc){var d=new Date(Date.now()-(desloc||0)*864e5);return d.toLocaleDateString('sv-SE',{timeZone:'America/Maceio'});}
  function haQuanto(iso){if(!iso)return '';var m=Math.round((Date.now()-new Date(iso).getTime())/60000);if(m<60)return 'há '+Math.max(m,1)+' min';var h=Math.round(m/60);if(h<48)return 'há '+h+' h';return 'há '+Math.round(h/24)+' dias';}
  function soDig(t){return String(t||'').replace(/\D/g,'');}
  function telFmt(t){var d=soDig(t);if(d.length>11&&d.indexOf('55')===0)d=d.slice(2);if(d.length===11)return '('+d.slice(0,2)+') '+d.slice(2,7)+'-'+d.slice(7);if(d.length===10)return '('+d.slice(0,2)+') '+d.slice(2,6)+'-'+d.slice(6);return t||'';}
  function corOk(c){return /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(String(c||''))?c:'#8a94a8';}
  function copiar(t,r){return t&&window.sagaIconeCopiar?window.sagaIconeCopiar(t,r):'';}
  // 26/12/2026, Dr. Victor: o site ainda não manda "ebook_aberto". Tudo o que depende dele fica ESCONDIDO (o código fica) até o site
  // começar a mandar e ele dar o OK: aí é só pôr true aqui. Hoje só o quadro "Pediram e-book e não abriram" depende disso.
  var MOSTRAR_EBOOK_ABERTO=false;
  var TIPOS={ebook_pedido:'Pediu e-book',ebook_aberto:'Abriu o e-book',formulario:'Formulário',whatsapp_clique:'WhatsApp',ebook:'E-book'};
  var PORTA='https://fmoskdxgjulagedzjxxk.supabase.co/functions/v1/site-contatos-receber';
  var ORIGEM_SITE='Site do escritório';

  var S={pode:null,cfg:null,situacoes:[],equipe:[],dados:null,painel:null,pag:null,carga:0,pronta:false,aberta:false,contato:null,roscas:null,
    f:{busca:'',periodo:'30',de:'',ate:'',situacao:'',responsavel:'',origem:'',ebook:'',area:'',campanha:'',testes:false}};
  var FILTRO0=JSON.stringify(S.f);

  /* ---------- quem pode (lembrado neste navegador, do mesmo login, para a aba não piscar) ---------- */
  function uidLocal(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^sb-.*-auth-token$/.test(k)){var j=JSON.parse(localStorage.getItem(k));return j&&j.user&&j.user.id;}}}catch(e){}return null;}
  function podeLembrado(){try{var j=JSON.parse(ler('saga-site-pode')||'null');return j&&j.uid===uidLocal()?!!j.v:null;}catch(e){return null;}}
  function lembrarPode(v){gravar('saga-site-pode',JSON.stringify({uid:uidLocal(),v:!!v}));}

  /* ---------- desenho ---------- */
  var css=document.createElement('style');css.id='sagaSiteContatosCss';
  css.textContent=[
    'html.mk-site-ativo .content>.toolbar,html.mk-site-ativo #kpis,html.mk-site-ativo #graficosMarketing{display:none!important}',
    '#aba-site [hidden]{display:none!important}',
    '.sc-barra{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}',
    '.sc-barra .sc-busca{flex:1 1 240px;min-width:200px;display:flex;align-items:center;gap:7px;padding:0 11px;border:1px solid var(--border-soft);border-radius:999px;background:var(--panel)}',
    '.sc-barra .sc-busca input{flex:1;border:0;background:none;height:34px;color:var(--text);min-width:0}',
    '.sc-barra select{height:34px;border-radius:10px;font-size:13px;width:auto;max-width:230px;padding-right:30px}','.sc-barra .sc-busca input{font-size:13px}','.sc-testes{display:flex;align-items:center;gap:6px;font-size:13px;color:var(--muted)}',
    '.sc-acoes{display:flex;gap:6px;margin-left:auto;flex-wrap:wrap}',
    '.sc-periodo{display:flex;gap:4px;flex-wrap:wrap;align-items:center}',
    '.sc-datas{display:flex;gap:6px;align-items:center}.sc-datas input{height:34px;border-radius:10px;width:150px}',
    '.sc-porta{display:block;padding:10px 14px;border-radius:13px;border:1px solid var(--border-soft);background:var(--panel);margin-bottom:12px;font-size:12.5px;color:var(--muted)}',
    '.sc-porta b{color:var(--text)}.sc-porta.amarelo{border-color:color-mix(in srgb,var(--warning,#e0a93b) 55%,var(--border-soft));color:var(--text)}.sc-porta.vermelho{border-color:color-mix(in srgb,var(--danger,#e5484d) 60%,var(--border-soft));color:var(--text)}',
    '.sc-num{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:var(--saga-espaco-blocos,14px);margin-bottom:var(--saga-espaco-blocos,14px)}',
    '.sc-num button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:3px;padding:13px 15px;border-radius:15px;border:1px solid var(--border-soft);background:var(--panel)}',
    '.sc-num button:hover,.sc-num button:focus-visible{border-color:var(--gold)}.sc-num b{font-size:24px;font-weight:600;color:var(--text);font-variant-numeric:lining-nums tabular-nums}',
    '.sc-num span{font-size:10.5px;letter-spacing:.6px;text-transform:uppercase;color:var(--muted)}.sc-num small{font-size:11.5px;color:var(--muted)}',
    '.sc-num .alerta b{color:var(--warning,#e0a93b)}',
    '#scRoscas{margin-bottom:var(--saga-espaco-blocos,14px)}',
    '.sc-tab{width:100%;border-collapse:separate;border-spacing:0;font-size:13px}',
    '.sc-tabwrap{border:1px solid var(--border-soft);border-radius:15px;background:var(--panel);overflow:hidden}',
    '.sc-tab th{text-align:left;font-size:10.5px;letter-spacing:.6px;text-transform:uppercase;color:var(--muted);font-weight:600;padding:10px 12px;border-bottom:1px solid var(--border-soft);background:var(--panel-solid)}',
    '.sc-tab td{padding:10px 12px;border-bottom:1px solid var(--border-soft);vertical-align:top;color:var(--text)}',
    '.sc-tab tbody tr{cursor:pointer}.sc-tab tbody tr:hover td{background:color-mix(in srgb,var(--gold) 6%,transparent)}.sc-tab tbody tr:last-child td{border-bottom:0}',
    '.sc-nome{font-weight:600}.sc-sub{display:block;font-size:11.5px;color:var(--muted);margin-top:2px;overflow-wrap:anywhere}',
    '.sc-selo{display:inline-block;font-size:10.5px;padding:1px 8px;border-radius:999px;border:1px solid var(--border-soft);color:var(--muted);margin:3px 4px 0 0;white-space:nowrap}',
    '.sc-selo.cli{border-color:color-mix(in srgb,#4cc38a 60%,transparent);color:color-mix(in srgb,#4cc38a 62%,var(--text))}',
    '.sc-selo.conf{border-color:color-mix(in srgb,var(--warning,#e0a93b) 60%,transparent);color:color-mix(in srgb,var(--warning,#e0a93b) 62%,var(--text))}',
    '.sc-selo.teste{border-style:dashed}.sc-selo.nao{border-color:color-mix(in srgb,var(--danger,#e5484d) 55%,transparent);color:color-mix(in srgb,var(--danger,#e5484d) 62%,var(--text))}',
    '.sc-sit{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}.sc-sit i{width:9px;height:9px;border-radius:3px;background:var(--c)}',
    '.sc-vazio{padding:28px 16px;text-align:center;color:var(--muted)}',
    '#scPag{margin-top:10px}',
    '@media(max-width:760px){.sc-tab thead{display:none}.sc-tab,.sc-tab tbody,.sc-tab tr,.sc-tab td{display:block;width:100%}',
    '.sc-tab tr{padding:10px 12px;border-bottom:1px solid var(--border-soft)}.sc-tab td{border:0;padding:2px 0}.sc-tab td[data-r]:before{content:attr(data-r) ": ";color:var(--muted);font-size:11px}',
    '.sc-barra select{max-width:none;flex:1 1 45%}.sc-acoes{margin-left:0;width:100%}.sc-acoes button{flex:1;min-height:40px}}',
    /* ficha */
    '#scFicha .modal{max-width:760px}#scFicha .modal-body{max-height:calc(100% - 140px)}',
    '.sc-ficha-grade{display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:16px}@media(max-width:760px){.sc-ficha-grade{grid-template-columns:1fr}}',
    '.sc-dl{display:grid;grid-template-columns:120px minmax(0,1fr);gap:6px 10px;font-size:13px;margin:0}.sc-dl dt{color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.5px;padding-top:2px}.sc-dl dd{margin:0;overflow-wrap:anywhere}',
    '.sc-cx{border:1px solid var(--border-soft);border-radius:13px;padding:12px 13px;background:color-mix(in srgb,var(--text) 3%,transparent);margin-bottom:12px}',
    '.sc-cx h3{font-size:10.5px;letter-spacing:.7px;text-transform:uppercase;color:var(--muted);margin:0 0 8px;font-weight:600}',
    '.sc-ev{padding:9px 0;border-top:1px solid var(--border-soft);font-size:13px}.sc-ev:first-of-type{border-top:0;padding-top:0}',
    '.sc-ev-cab{display:flex;gap:8px;flex-wrap:wrap;align-items:baseline}.sc-ev-cab b{font-weight:600}.sc-ev-cab small{color:var(--muted)}',
    '.sc-msg{white-space:pre-wrap;margin-top:6px;padding:9px 11px;border-radius:10px;border:1px solid var(--border-soft);background:var(--panel);overflow-wrap:anywhere}',
    '.sc-campo{display:flex;flex-direction:column;gap:4px;margin-bottom:10px}.sc-campo label{font-size:10.5px;text-transform:uppercase;letter-spacing:.5px;color:var(--muted)}.sc-campo select,.sc-campo input{height:36px;border-radius:10px}',
    '.sc-aviso{padding:9px 11px;border-radius:10px;font-size:12.5px;margin-bottom:10px;border:1px solid color-mix(in srgb,var(--warning,#e0a93b) 55%,transparent);color:var(--text)}',
    '.sc-hist{font-size:12px;color:var(--muted);margin:0;padding-left:16px}.sc-hist li{margin:3px 0}',
    '.sc-res{display:flex;flex-direction:column;gap:4px;margin-top:8px;max-height:260px;overflow:auto}.sc-res button{text-align:left;padding:8px 10px;border-radius:10px}',
    '.sc-res button small{color:var(--muted);margin-left:6px}',
    '.sc-pessoas{display:flex;flex-direction:column;gap:6px;max-height:260px;overflow:auto}.sc-pessoas label{display:flex;gap:8px;align-items:center;font-size:13px}',
    '.sc-chave{font-family:ui-monospace,Menlo,monospace;font-size:12px;overflow-wrap:anywhere}',
    '.modal-foot .sc-esq{margin-right:auto;display:flex;gap:8px;flex-wrap:wrap}'
  ].join('\n');
  document.head.appendChild(css);

  var btn=document.createElement('button');
  btn.className='tab-btn';btn.type='button';btn.dataset.aba='site';btn.hidden=podeLembrado()!==true;
  btn.innerHTML='Contatos do site <span class="qtd" id="qtdSite" title="Esperando o primeiro contato da equipe">0</span>';
  abas.appendChild(btn);
  var pane=document.createElement('section');pane.className='tab-pane';pane.id='aba-site';pane.inert=true;
  pane.innerHTML='<div id="scRaiz"></div>';
  conteudo.appendChild(pane);
  btn.addEventListener('click',function(){window.trocarAba('site');});

  var qs=new URLSearchParams(location.search);
  var querSite=qs.get('aba')==='site'||(!qs.get('aba')&&ler('saga-mkt-aba')==='site');
  var original=window.trocarAba;
  window.trocarAba=function(aba,naoGuardar){
    // a tela abre na aba lembrada: enquanto a permissão (lembrada) diz que pode, a 1ª troca da tela vai para cá
    if(querSite&&naoGuardar&&aba!=='site'&&podeLembrado()===true){aba='site';}
    querSite=false;
    original(aba,naoGuardar);
    document.documentElement.classList.toggle('mk-site-ativo',aba==='site');
    if(aba==='site'){abrir();try{var l=btn.offsetLeft-abas.clientWidth+btn.offsetWidth+12;if(l>abas.scrollLeft)abas.scrollLeft=l;}catch(e){}}
  };

  /* ---------- carga ---------- */
  function filtros(){
    var f=S.f,p={busca:f.busca.trim(),situacao:f.situacao,responsavel:f.responsavel,origem:f.origem,ebook:f.ebook,area:f.area,campanha:f.campanha,testes:f.testes};
    if(f.periodo==='hoje'){p.de=hojeISO(0);p.ate=hojeISO(0);}
    else if(f.periodo==='7'){p.de=hojeISO(6);}
    else if(f.periodo==='30'){p.de=hojeISO(29);}
    else if(f.periodo==='ano'){p.de=hojeISO(0).slice(0,4)+'-01-01';}
    else if(f.periodo==='escolher'){p.de=f.de||'';p.ate=f.ate||'';}
    return p;
  }

  async function conferirAcesso(){
    var r=await sb().rpc('site_contatos_config_ver');
    if(r.error){
      if(r.error.code==='42501'){S.pode=false;lembrarPode(false);btn.hidden=true;
        if(btn.classList.contains('active'))original(window.state&&window.state.pode&&window.state.pode.verMateriais===false?'campanhas':'artes',true);
        document.documentElement.classList.remove('mk-site-ativo');return false;}
      throw r.error;
    }
    S.pode=true;S.cfg=r.data||{};S.situacoes=S.cfg.situacoes||[];lembrarPode(true);btn.hidden=false;return true;
  }

  async function iniciar(){
    try{
      if(!(await conferirAcesso()))return;
      var r=await sb().rpc('site_contatos_painel',{p:{}});
      if(!r.error&&r.data){var q=$('qtdSite');if(q){q.textContent=String(r.data.esperando||0);}}
      if(btn.classList.contains('active'))abrir();
      var alvo=qs.get('contato');if(alvo&&/^[0-9a-f-]{36}$/i.test(alvo)){if(!btn.classList.contains('active'))window.trocarAba('site');abrirFicha(alvo);}
    }catch(e){
      S.pode=null;
      if(btn.classList.contains('active')){montar();window.sagaSituacao.erro($('scCorpo'),{titulo:'Não foi possível abrir os Contatos do site',erro:e,tentar:iniciar});}
      else if(window.console)console.warn('Contatos do site:',e);
    }
  }

  function abrir(){
    if(S.pode===false)return;
    montar();
    if(S.pode===true)carregar();
    else if(window.sagaSituacao)window.sagaSituacao.carregando($('scCorpo'),{texto:'Conferindo o seu acesso…'});
  }

  function montar(){
    if(S.pronta)return;S.pronta=true;
    var raiz=$('scRaiz');
    raiz.innerHTML=
      '<div id="scPorta" class="sc-porta" hidden></div>'+
      '<div class="sc-barra">'+
        '<div class="sc-busca"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.7"/><path d="M16.5 16.5L20 20" stroke="currentColor" stroke-width="1.7"/></svg>'+
          '<input id="scBusca" type="search" placeholder="Nome, e-mail, telefone ou campanha" title="Procura no nome, e-mail e cidade (sem acento), nos números do telefone e no código da campanha (utm_campaign)" autocomplete="off" aria-label="Buscar contato do site"></div>'+
        '<div class="sc-periodo pills" id="scPeriodo" aria-label="Período">'+
          [['hoje','Hoje'],['7','7 dias'],['30','30 dias'],['ano','Este ano'],['tudo','Tudo'],['escolher','Escolher']].map(function(o){return '<button type="button" class="pill" data-p="'+o[0]+'">'+o[1]+'</button>';}).join('')+'</div>'+
        '<div class="sc-datas" id="scDatas" hidden><input type="date" id="scDe" aria-label="De"><input type="date" id="scAte" aria-label="Até"></div>'+
      '</div>'+
      '<div class="sc-barra">'+
        '<select id="scSit" aria-label="Situação"></select><select id="scResp" aria-label="Responsável"></select>'+
        '<select id="scOrigem" aria-label="Origem"><option value="">Todas as origens</option><option value="ebook">E-book</option><option value="formulario">Formulário</option></select>'+
        '<select id="scEbook" aria-label="E-book"></select><select id="scArea" aria-label="Área"></select><select id="scCamp" aria-label="Campanha"></select>'+
        '<label class="sc-testes" id="scTestesL" hidden><input type="checkbox" id="scTestes"> Mostrar testes</label>'+
        '<div class="sc-acoes"><button type="button" class="btn-limpar-filtros" id="scLimpar" hidden>Limpar filtros</button>'+
          '<button type="button" class="btn-secondary" id="scAtualizar">Atualizar</button>'+
          '<button type="button" class="btn-secondary" id="scConfig" hidden>Configurar</button></div>'+
      '</div>'+
      '<div id="scCorpo"><div class="sc-num" id="scNum"></div><div id="scRoscas"></div><div class="sc-tabwrap"><div id="scLista"></div></div><div id="scPag"></div></div>';
    $('scBusca').addEventListener('input',function(){clearTimeout(S.tb);var v=this.value;S.tb=setTimeout(function(){S.f.busca=v;mudou();},300);});
    $('scPeriodo').addEventListener('click',function(e){var b=e.target.closest('[data-p]');if(!b)return;S.f.periodo=b.dataset.p;mudou();});
    $('scDe').addEventListener('change',function(){S.f.de=this.value;mudou();});
    $('scAte').addEventListener('change',function(){S.f.ate=this.value;mudou();});
    [['scSit','situacao'],['scResp','responsavel'],['scOrigem','origem'],['scEbook','ebook'],['scArea','area'],['scCamp','campanha']].forEach(function(x){
      $(x[0]).addEventListener('change',function(){S.f[x[1]]=this.value;mudou();});});
    $('scTestes').addEventListener('change',function(){S.f.testes=this.checked;mudou();});
    $('scLimpar').addEventListener('click',function(){S.f=JSON.parse(FILTRO0);mudou();});
    $('scAtualizar').addEventListener('click',function(){carregar();});
    $('scConfig').addEventListener('click',abrirConfig);
    $('scLista').addEventListener('click',function(e){if(e.target.closest('a,button'))return;var tr=e.target.closest('[data-id]');if(tr)abrirFicha(tr.dataset.id);});
    $('scLista').addEventListener('keydown',function(e){if(e.key!=='Enter'&&e.key!==' ')return;var tr=e.target.closest('[data-id]');if(tr&&e.target===tr){e.preventDefault();abrirFicha(tr.dataset.id);}});
    $('scNum').addEventListener('click',function(e){var b=e.target.closest('[data-n]');if(!b)return;
      var k=b.dataset.n;if(k==='esperando'){var nv=S.situacoes.find(function(s){return s.acao==='novo';});S.f.situacao=nv?nv.id:'';S.f.periodo='tudo';}
      else if(k==='cliente'){var cl=S.situacoes.find(function(s){return s.acao==='cliente';});S.f.situacao=cl?cl.id:'';}
      else if(k==='hoje'){S.f.periodo='hoje';}
      else if(k==='ebook'){S.f.origem='ebook';}
      mudou();});
    if(window.SagaRoscas)S.roscas=window.SagaRoscas.criar($('scRoscas'),{chave:'saga-mkt-site-graficos-ocultos',rotulo:'Gráficos dos contatos do site'});
    if(window.SagaVolta){
      var est=window.SagaVolta.estado('mkt-site');
      if(est&&est.f)S.f=Object.assign(JSON.parse(FILTRO0),est.f);
      window.SagaVolta.registrar('mkt-site',{ler:function(){return {f:S.f};},aplicar:function(){},rolagem:[]});
    }
    pintarFiltros();
  }

  function mudou(){if(S.pag)S.pag.inicio();pintarFiltros();carregar();}

  function opcoes(sel,lista,todos,atual){
    sel.innerHTML='<option value="">'+esc(todos)+'</option>'+lista.map(function(o){return '<option value="'+esc(o.v)+'"'+(String(o.v)===String(atual)?' selected':'')+'>'+esc(o.n)+'</option>';}).join('');
    if(atual&&!lista.some(function(o){return String(o.v)===String(atual);}))sel.insertAdjacentHTML('beforeend','<option value="'+esc(atual)+'" selected>'+esc(atual)+'</option>');
  }

  function pintarFiltros(){
    if(!S.pronta)return;var f=S.f,op=(S.painel&&S.painel.opcoes)||{};
    $('scBusca').value=f.busca;
    [].forEach.call($('scPeriodo').children,function(b){b.classList.toggle('active',b.dataset.p===f.periodo);});
    $('scDatas').hidden=f.periodo!=='escolher';$('scDe').value=f.de||'';$('scAte').value=f.ate||'';
    opcoes($('scSit'),S.situacoes.map(function(s){return {v:s.id,n:s.nome};}),'Todas as situações',f.situacao);
    var pes=[{v:'nenhum',n:'Sem responsável'}].concat(S.equipe.map(function(u){return {v:u.id,n:u.nome_completo};}));
    opcoes($('scResp'),pes,'Todos os responsáveis',f.responsavel);
    $('scOrigem').value=f.origem;
    opcoes($('scEbook'),(op.ebooks||[]).map(function(e){return {v:e.id,n:e.nome};}),'Todos os e-books',f.ebook);
    opcoes($('scArea'),(op.areas||[]).map(function(a){return {v:a,n:a};}),'Todas as áreas',f.area);
    opcoes($('scCamp'),[{v:'nenhuma',n:'Sem campanha'}].concat((op.campanhas||[]).map(function(c){return {v:c,n:c};})),'Todas as campanhas',f.campanha);
    $('scTestes').checked=!!f.testes;
    var cfg=S.cfg||{};$('scTestesL').hidden=!(cfg.gerencia||cfg.admin);$('scConfig').hidden=!(cfg.gerencia||cfg.admin);
    $('scLimpar').hidden=JSON.stringify(f)===FILTRO0;
  }

  async function carregar(){
    if(!S.pode||!S.pronta)return;
    if(!S.pag&&(await carregarPaginacao()))S.pag=window.SagaPaginacao.criar({tela:'mkt-site',padrao:50,rotulo:'contatos',aoMudar:function(){carregarLista();}});
    var n=++S.carga,corpo=$('scCorpo'),f=filtros();
    if(!S.dados)window.sagaSituacao.carregando(corpo,{texto:'Carregando os contatos do site…'});
    if(!S.equipe.length&&window.sagaEquipeAtiva){try{S.equipe=(await window.sagaEquipeAtiva())||[];}catch(e){S.equipe=[];}}
    var rp=sb().rpc('site_contatos_painel',{p:f}),rl=pedirLista(f),rc=sb().rpc('site_contatos_config_ver');
    var res=await Promise.all([rp,rl,rc]);
    if(n!==S.carga)return;
    var erro=res[0].error||res[1].error;
    if(erro){window.sagaSituacao.erro(corpo,{titulo:'Não foi possível ler os contatos do site',erro:erro,tentar:carregar,manter:!!S.dados});return;}
    window.sagaSituacao.limpar(corpo);
    S.painel=res[0].data||{};S.dados=res[1].data||{total:0,linhas:[]};
    if(!res[2].error&&res[2].data){S.cfg=res[2].data;S.situacoes=S.cfg.situacoes||S.situacoes;}
    var q=$('qtdSite');if(q)q.textContent=String(S.painel.esperando||0);
    pintarFiltros();pintarPorta();pintarNumeros();pintarRoscas();pintarLista();
  }
  function pedirLista(f){
    var p=Object.assign({},f||filtros());
    if(S.pag){p.limite=S.pag.quantos();p.offset=S.pag.offset();}
    return sb().rpc('site_contatos_listar',{p:p});
  }
  async function carregarLista(){
    var n=++S.carga,r=await pedirLista();if(n!==S.carga)return;
    if(r.error){window.sagaSituacao.erro($('scCorpo'),{titulo:'Não foi possível ler os contatos do site',erro:r.error,tentar:carregar,manter:true});return;}
    S.dados=r.data||{total:0,linhas:[]};pintarLista();
  }

  function pintarPorta(){
    var el=$('scPorta'),c=S.cfg||{};
    if(!(c.gerencia||c.admin)){el.hidden=true;return;}
    var h,cls='';
    if(c.fechada_ate&&new Date(c.fechada_ate)>new Date()){cls='vermelho';h='<b>Porta do site fechada até '+esc(dataHora(c.fechada_ate))+'</b> por excesso de tentativas com a assinatura errada. Confira a chave no servidor do site.';}
    else if(!c.tem_segredo){cls='amarelo';h='<b>A chave do site ainda não foi gerada.</b> Sem ela, o site não consegue mandar os contatos. Clique em <b>Configurar</b>.';}
    else if(!c.ultimo_recebido_em){cls='amarelo';h='<b>Chave gerada</b> (final '+esc(c.segredo_fim4||'')+'), mas o site ainda não mandou nenhum contato.';}
    else h='Último envio do site: <b>'+esc(dataHora(c.ultimo_recebido_em))+'</b> ('+esc(haQuanto(c.ultimo_recebido_em))+').';
    if(c.recusas_24h)h+=' Nas últimas 24 h a porta recusou <b>'+esc(c.recusas_24h)+'</b> envio(s): veja em Configurar.';
    el.className='sc-porta '+cls;el.innerHTML=h;el.hidden=false;
  }

  function pintarNumeros(){
    var p=S.painel||{};
    function cx(k,n,rot,sub,alerta){return '<button type="button" data-n="'+k+'"'+(alerta?' class="alerta"':'')+'><span>'+esc(rot)+'</span><b>'+esc(Number(n||0).toLocaleString('pt-BR'))+'</b>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</button>';}
    $('scNum').innerHTML=
      cx('todos',p.contatos,'Contatos no período','')+
      cx('hoje',p.novos_hoje,'Novos hoje','')+
      cx('esperando',p.esperando,'Esperando a equipe',p.esperando_desde?'o mais antigo '+haQuanto(p.esperando_desde):'',p.esperando>0)+
      cx('cliente',p.viraram_cliente,'Viraram cliente','')+
      (MOSTRAR_EBOOK_ABERTO?cx('ebook',p.nao_abriram,'Pediram e-book e não abriram',''):'')+
      cx('whatsapp',p.whatsapp,'Cliques no WhatsApp','sem dados da pessoa');
  }

  function pintarRoscas(){
    if(!S.roscas)return;var p=S.painel||{};
    var sitPor={};(p.por_situacao||[]).forEach(function(x){sitPor[x.id]=x.n;});
    S.roscas.atualizar([
      {id:'origem',titulo:'Por origem',rotulo:'contatos',itens:(p.por_origem||[]).map(function(x){return {id:x.id,nome:TIPOS[x.id]||x.id,valor:x.n};}),
        escolher:function(it){S.f.origem=it.id==='ebook'||it.id==='formulario'?it.id:'';mudou();}},
      {id:'situacao',titulo:'Por situação',rotulo:'contatos',itens:S.situacoes.filter(function(s){return sitPor[s.id];}).map(function(s){return {id:s.id,nome:s.nome,valor:sitPor[s.id],cor:corOk(s.cor)};}),
        escolher:function(it){S.f.situacao=it.id;mudou();}},
      {id:'ebook',titulo:'Por e-book',rotulo:'pedidos',itens:(p.por_ebook||[]).map(function(x){return {id:x.id,nome:x.nome||x.id,valor:x.n};}),
        escolher:function(it){S.f.ebook=it.id;mudou();}},
      {id:'campanha',titulo:'Por campanha',rotulo:'contatos',itens:(p.por_campanha||[]).map(function(x){return {id:x.id,nome:x.id==='nenhuma'?'Sem campanha':x.id,valor:x.n};}),
        escolher:function(it){S.f.campanha=it.id;mudou();}}
    ]);
  }

  function sitDe(id){return S.situacoes.find(function(s){return s.id===id;})||null;}
  function nomePessoa(id){if(!id)return '';var n=window.sagaNomeComSaida?window.sagaNomeComSaida(id):null;if(n)return n;var u=S.equipe.find(function(x){return x.id===id;});return u?u.nome_completo:'—';}
  function selos(c){
    return (c.pessoa_id?'<span class="sc-selo cli">Já tem ficha'+(c.ficha_codigo?' · '+esc(c.ficha_codigo):'')+'</span>':'')+
      (c.a_conferir?'<span class="sc-selo conf" title="'+esc(c.a_conferir)+'">A conferir</span>':'')+
      (c.nao_enviar?'<span class="sc-selo nao">Não enviar mais</span>':'')+
      (c.teste?'<span class="sc-selo teste">TESTE</span>':'');
  }
  function pintarLista(){
    var d=S.dados||{total:0,linhas:[]},el=$('scLista');
    if(S.pag)S.pag.total(d.total||0);
    if(!d.linhas.length){
      el.innerHTML='<div class="sc-vazio vazio">'+(JSON.stringify(S.f)===FILTRO0?'Nenhum contato do site nos últimos 30 dias.':'Nenhum contato com esses filtros.')+'</div>';
      $('scPag').innerHTML='';return;
    }
    el.innerHTML='<table class="sc-tab"><thead><tr><th>Pessoa</th><th>Contato</th><th>Veio de</th><th>Classificação</th><th>Situação</th><th>Responsável</th><th>Último</th></tr></thead><tbody>'+
      d.linhas.map(function(c){
        var s=sitDe(c.situacao_id),u=c.ultimo||{};
        return '<tr data-id="'+esc(c.id)+'" tabindex="0">'+
          '<td><span class="sc-nome">'+esc(c.nome||'(sem nome)')+'</span>'+(c.cidade?'<span class="sc-sub">'+esc(c.cidade)+'</span>':'')+'<div>'+selos(c)+'</div></td>'+
          '<td data-r="Contato">'+(c.email?'<span class="sc-sub">'+esc(c.email)+'</span>':'')+(c.telefone?'<span class="sc-sub">'+esc(telFmt(c.telefone))+'</span>':'')+'</td>'+
          '<td data-r="Veio de">'+esc(TIPOS[c.ultimo_tipo]||c.ultimo_tipo||'—')+(u.ebook?'<span class="sc-sub">'+esc(u.ebook)+'</span>':'')+(u.campanha?'<span class="sc-sub">Campanha: '+esc(u.campanha)+'</span>':'')+(c.total>1?'<span class="sc-sub">'+esc(c.total)+' contatos</span>':'')+'</td>'+
          '<td data-r="Classificação">'+esc(c.classificacao||'—')+'</td>'+
          '<td data-r="Situação">'+(s?'<span class="sc-sit" style="--c:'+esc(corOk(s.cor))+'"><i aria-hidden="true"></i>'+esc(s.nome)+'</span>':'—')+'</td>'+
          '<td data-r="Responsável">'+(c.responsavel_id?esc(nomePessoa(c.responsavel_id)):'<span class="sc-sub">ninguém</span>')+'</td>'+
          '<td data-r="Último">'+esc(dataHora(c.ultimo_em))+'</td></tr>';
      }).join('')+'</tbody></table>';
    if(S.pag)S.pag.render($('scPag'));
  }

  /* ---------- janela (no meio da tela, desenho das janelas do Marketing) ---------- */
  function janela(id,titulo,sub,corpo,rodape){
    var j=$(id);
    if(!j){j=document.createElement('div');j.className='modal-overlay';j.id=id;document.body.appendChild(j);
      j.addEventListener('mousedown',function(e){if(e.target===j)fechar(id);});
      document.addEventListener('keydown',function(e){if(e.key==='Escape'&&j.classList.contains('open')&&!document.getElementById('sagaPergunta')){fechar(id);}});}
    j.innerHTML='<div class="modal" role="dialog" aria-modal="true" aria-labelledby="'+id+'T"><div class="modal-head"><div><h2 id="'+id+'T">'+esc(titulo)+'</h2>'+(sub?'<p>'+sub+'</p>':'')+'</div>'+
      '<button class="modal-close" type="button" data-sc-fechar aria-label="Fechar">✕</button></div><div class="modal-body">'+corpo+'</div><div class="modal-foot">'+rodape+'</div></div>';
    j.querySelectorAll('[data-sc-fechar]').forEach(function(b){b.addEventListener('click',function(){fechar(id);});});
    j.classList.add('open');return j;
  }
  function fechar(id){var j=$(id);if(j)j.classList.remove('open');if(id==='scFicha')S.contato=null;}

  /* ---------- ficha do contato ---------- */
  async function abrirFicha(id){
    var r=await sb().rpc('site_contato_ver',{p_id:id});
    if(r.error){toast('Não foi possível abrir o contato: '+erroTxt(r.error),'error');return;}
    S.contato=r.data;desenharFicha();
  }
  function evHtml(e){
    var linhas=[];
    if(e.ebook||e.ebook_id)linhas.push('E-book: '+esc(e.ebook||e.ebook_id));
    if(e.area)linhas.push('Área: '+esc(e.area));
    if(e.assunto)linhas.push('Assunto: '+esc(e.assunto));
    if(e.como_conheceu)linhas.push('Como conheceu: '+esc(e.como_conheceu));
    if(e.pagina)linhas.push('Página: '+esc(e.pagina));
    var utm=[e.utm_source,e.utm_medium,e.utm_campaign].filter(Boolean);if(utm.length)linhas.push('Campanha: '+esc(utm.join(' · ')));
    if(e.consentimento_versao||e.consentimento_data)linhas.push('Consentimento: '+esc([e.consentimento_versao,e.consentimento_data?dataHora(e.consentimento_data):''].filter(Boolean).join(' · ')));
    if(e.aceita_informativos!=null)linhas.push('Informativos: '+(e.aceita_informativos?'aceitou':'não aceitou'));
    if(e.classificacao||e.pontuacao!=null)linhas.push('Classificação do site: '+esc([e.classificacao,e.pontuacao!=null?'pontuação '+e.pontuacao:''].filter(Boolean).join(' · ')));
    return '<div class="sc-ev"><div class="sc-ev-cab"><b>'+esc(TIPOS[e.tipo]||e.tipo)+'</b><small>'+esc(dataHora(e.data_hora))+(e.fonte&&e.fonte!=='site'?' · '+esc(e.fonte==='teste'?'TESTE':'veio da planilha antiga'):'')+'</small></div>'+
      (linhas.length?'<div class="sc-sub">'+linhas.join('<br>')+'</div>':'')+
      (e.mensagem?'<div class="sc-msg">'+esc(e.mensagem)+'</div>':'')+'</div>';
  }
  function desenharFicha(){
    var d=S.contato,c=d.contato,cfg=S.cfg||{},org=!!cfg.organiza,adm=!!cfg.admin,tel=soDig(c.telefone);
    var wa=tel.length>=10?(window.sagaUrlSegura?window.sagaUrlSegura('https://wa.me/'+(tel.length<=11?'55':'')+tel):''):'';
    var ficha=c.ficha;
    var dados='<dl class="sc-dl">'+
      '<dt>E-mail</dt><dd>'+(c.email?esc(c.email)+' '+copiar(c.email,'E-mail'):'—')+'</dd>'+
      '<dt>Telefone</dt><dd>'+(c.telefone?esc(telFmt(c.telefone))+' '+copiar(telFmt(c.telefone),'Telefone')+(wa?' <a href="'+esc(wa)+'" target="_blank" rel="noopener">Abrir no WhatsApp</a>':''):'—')+'</dd>'+
      '<dt>Cidade</dt><dd>'+esc(c.cidade||'—')+'</dd>'+
      '<dt>Informativos</dt><dd>'+(c.nao_enviar?'<b>Não enviar mais</b> desde '+esc(dataCurta(c.nao_enviar_em)):(c.aceita_informativos?'Aceita receber':'Não aceitou'))+'</dd>'+
      '<dt>Classificação</dt><dd>'+esc([c.classificacao,c.pontuacao!=null?'pontuação '+c.pontuacao:''].filter(Boolean).join(' · ')||'—')+'</dd>'+
      '<dt>1º contato</dt><dd>'+esc(dataHora(c.primeiro_em))+'</dd><dt>Último</dt><dd>'+esc(dataHora(c.ultimo_em))+'</dd>'+
      '<dt>Ficha</dt><dd>'+(ficha?'<a href="ficha_cliente_padrao_metalico_FINAL.html?pessoa_id='+encodeURIComponent(ficha.id)+'">'+esc(ficha.nome||'Ficha')+(ficha.codigo?' · '+esc(ficha.codigo):'')+' ↗</a>':'ainda não ligado a uma ficha')+'</dd></dl>';
    var parecidas=(!ficha&&d.fichas_parecidas&&d.fichas_parecidas.length)?'<div class="sc-cx"><h3>Fichas com o mesmo e-mail ou telefone</h3>'+d.fichas_parecidas.map(function(p){
      return '<div class="sc-ev"><b>'+esc(p.nome||'(sem nome)')+'</b> <small>'+esc(p.codigo||'')+'</small>'+(org?' <button type="button" class="btn-secondary" data-sc-ligar="'+esc(p.id)+'">Ligar a esta ficha</button>':'')+'</div>';}).join('')+'</div>':'';
    var organizar=org?'<div class="sc-cx"><h3>Organizar</h3><div class="sc-campo"><label for="scFSit">Situação</label><select id="scFSit">'+
        S.situacoes.map(function(s){return '<option value="'+esc(s.id)+'"'+(s.id===c.situacao_id?' selected':'')+'>'+esc(s.nome)+'</option>';}).join('')+'</select></div>'+
      '<div class="sc-campo"><label for="scFResp">Responsável</label><select id="scFResp"><option value="">Ninguém ainda</option>'+
        S.equipe.map(function(u){return '<option value="'+esc(u.id)+'"'+(u.id===c.responsavel_id?' selected':'')+'>'+esc(u.nome_completo)+'</option>';}).join('')+
        (c.responsavel_id&&!S.equipe.some(function(u){return u.id===c.responsavel_id;})?'<option value="'+esc(c.responsavel_id)+'" selected disabled>'+esc(nomePessoa(c.responsavel_id))+'</option>':'')+
      '</select></div><button type="button" class="btn-primary" id="scFSalvar">Salvar</button></div>':
      '<div class="sc-cx"><h3>Situação</h3>'+esc((sitDe(c.situacao_id)||{}).nome||'—')+'<br><span class="sc-sub">Responsável: '+esc(c.responsavel_id?nomePessoa(c.responsavel_id):'ninguém')+'</span></div>';
    var hist=(c.historico||[]).slice().reverse();
    var pedidos=(d.pedidos_titular||[]);
    var corpo=(c.a_conferir?'<div class="sc-aviso">A conferir: '+esc(c.a_conferir)+'.</div>':'')+
      '<div class="sc-ficha-grade"><div><div class="sc-cx"><h3>Dados</h3>'+dados+'</div>'+parecidas+
        '<div class="sc-cx"><h3>O que a pessoa fez no site ('+esc(d.eventos.length)+')</h3>'+(d.eventos.length?d.eventos.slice().reverse().map(evHtml).join(''):'<div class="vazio">Nada registrado.</div>')+'</div></div>'+
      '<div>'+organizar+
        (pedidos.length?'<div class="sc-cx"><h3>Pedidos do titular</h3>'+pedidos.map(function(p){return '<div class="sc-sub">Recebido em '+esc(dataCurta(p.recebido_em))+' · '+esc(p.situacao)+'</div>';}).join('')+'<a href="pedidos_titular.html">Abrir Pedidos do titular ↗</a></div>':'')+
        '<div class="sc-cx"><h3>Histórico</h3>'+(hist.length?'<ul class="sc-hist">'+hist.map(function(h){return '<li>'+esc(dataHora(h.em))+' · '+esc(nomePessoa(h.por))+': '+esc(h.o_que)+'</li>';}).join('')+'</ul>':'<div class="sc-sub">Nenhuma mudança ainda.</div>')+'</div>'+
      '</div></div>';
    var rod='<div class="sc-esq">'+
      (adm?'<button type="button" class="btn-danger" id="scFApagar">Apagar a pedido da pessoa</button>':'')+
      (adm?'<button type="button" class="btn-secondary" id="scFTitular">Pedido do titular</button>':'')+
      (org&&!c.nao_enviar?'<button type="button" class="btn-secondary" id="scFNao">Não enviar mais</button>':'')+
      (adm&&c.nao_enviar?'<button type="button" class="btn-secondary" id="scFVoltar">Voltar a enviar</button>':'')+
      '</div>'+
      (org&&!ficha?'<button type="button" class="btn-secondary" id="scFLigar">Ligar a uma ficha</button><button type="button" class="btn-primary" id="scFCriar">Criar cliente</button>':'')+
      (org&&ficha?'<button type="button" class="btn-secondary" id="scFDesligar">Tirar a ligação com a ficha</button>':'')+
      '<button type="button" class="btn-secondary" data-sc-fechar>Fechar</button>';
    var j=janela('scFicha',c.nome||'(sem nome)',selos(c)||'Contato do site',corpo,rod);
    function liga(id,fn){var b=j.querySelector('#'+id);if(b)b.addEventListener('click',fn);}
    liga('scFSalvar',salvarFicha);liga('scFNao',naoEnviar);liga('scFVoltar',voltarEnviar);liga('scFApagar',apagar);liga('scFTitular',pedidoTitular);
    liga('scFLigar',buscarFicha);liga('scFCriar',criarCliente);liga('scFDesligar',function(){ligarFicha(null);});
    j.querySelectorAll('[data-sc-ligar]').forEach(function(b){b.addEventListener('click',function(){ligarFicha(b.dataset.scLigar);});});
  }
  async function depois(msg){toast(msg,'success');var id=S.contato&&S.contato.contato.id;if(id)await abrirFicha(id);carregar();}
  async function salvarFicha(){
    var c=S.contato.contato,sit=$('scFSit').value,resp=$('scFResp').value;
    var r=await sb().rpc('site_contato_salvar',{p_id:c.id,p_situacao:sit||null,p_responsavel:resp||null,p_sem_responsavel:!resp});
    if(r.error){toast('Não foi possível salvar: '+erroTxt(r.error),'error');return;}
    depois('Contato atualizado.');
  }
  async function naoEnviar(){
    var c=S.contato.contato;
    var m=await window.sagaPerguntar('Não enviar mais','A pessoa continua no registro, mas sai de todos os envios: o e-mail entra na lista de quem não recebe os Disparos'+(c.pessoa_id?' e a ficha é marcada na Base única':'')+'.',{rotulo:'O que a pessoa disse (opcional)',dica:'Ex.: pediu por WhatsApp para não receber mais',botao:'Não enviar mais',linhas:2});
    if(m===null)return;
    var r=await sb().rpc('site_contato_nao_enviar',{p_id:c.id,p_motivo:m||null,p_desfazer:false});
    if(r.error){toast('Não foi possível registrar: '+erroTxt(r.error),'error');return;}
    depois('Registrado: esta pessoa não recebe mais envios.');
  }
  async function voltarEnviar(){
    var c=S.contato.contato;
    if(!(await window.sagaConfirmar('Voltar a enviar?','Só faça isso se a pessoa pediu para voltar a receber. A lista dos Disparos continua com o e-mail até você tirar de lá.','Voltar a enviar')))return;
    var r=await sb().rpc('site_contato_nao_enviar',{p_id:c.id,p_motivo:null,p_desfazer:true});
    if(r.error){toast('Não foi possível: '+erroTxt(r.error),'error');return;}
    depois('Contato liberado para envios.');
  }
  async function apagar(){
    var c=S.contato.contato;
    var m=await window.sagaPerguntar('Apagar este contato de vez','Use só quando a pessoa pediu a exclusão dos dados. Some o contato e tudo o que ele fez no site; no Registro de atividades fica só que foi apagado, quando, por quem e o motivo. Não dá para desfazer.',{rotulo:'Motivo',dica:'Ex.: a pessoa pediu a exclusão por e-mail em 26/12',botao:'Apagar de vez',obrigatorio:true});
    if(m===null)return;
    if(m.trim().length<5){toast('Escreva o motivo com um pouco mais de detalhe.','error');return;}
    var r=await sb().rpc('site_contato_apagar',{p_id:c.id,p_motivo:m});
    if(r.error){toast('Não foi possível apagar: '+erroTxt(r.error),'error');return;}
    fechar('scFicha');toast('Contato apagado.','success');carregar();
  }
  async function pedidoTitular(){
    var c=S.contato.contato;
    var tipos=[['acesso','Saber quais dados temos'],['correcao','Corrigir dados'],['nao_contatar','Não ser mais procurada'],['anonimizar','Apagar os dados'],['informacao','Outra informação'],['outro','Outro']];
    var j=janela('scTitular','Pedido do titular','Registra o pedido em Administração > Pedidos do titular, com o prazo de 15 dias, e liga a este contato.',
      '<div class="sc-campo"><label>O que a pessoa pediu</label><div class="sc-pessoas">'+tipos.map(function(t){return '<label><input type="checkbox" name="scTt" value="'+t[0]+'"> '+esc(t[1])+'</label>';}).join('')+'</div></div>'+
      '<div class="sc-campo"><label for="scTtCanal">Por onde pediu</label><select id="scTtCanal"><option value="site">Site</option><option value="email">E-mail</option><option value="whatsapp">WhatsApp</option><option value="telefone">Telefone</option><option value="presencial">Pessoalmente</option></select></div>'+
      '<div class="sc-campo"><label for="scTtOque">Detalhes (opcional)</label><textarea id="scTtOque" rows="3"></textarea></div><div class="sc-aviso" id="scTtErro" hidden></div>',
      '<button type="button" class="btn-secondary" data-sc-fechar>Cancelar</button><button type="button" class="btn-primary" id="scTtSalvar">Registrar o pedido</button>');
    j.querySelector('#scTtSalvar').addEventListener('click',async function(){
      var ts=[].map.call(j.querySelectorAll('input[name=scTt]:checked'),function(i){return i.value;}),err=j.querySelector('#scTtErro');
      if(!ts.length){err.textContent='Marque o que a pessoa pediu.';err.hidden=false;return;}
      this.disabled=true;
      var r=await sb().rpc('site_contato_pedido_titular',{p_id:c.id,p_tipos:ts,p_o_que:j.querySelector('#scTtOque').value||null,p_canal:j.querySelector('#scTtCanal').value,p_recebido:null});
      this.disabled=false;
      if(r.error){err.textContent='Não foi possível registrar: '+erroTxt(r.error);err.hidden=false;return;}
      fechar('scTitular');depois('Pedido registrado. Prazo para responder: '+dataCurta(r.data&&r.data.prazo));
    });
  }

  /* ---------- ligar a uma ficha e criar cliente (nunca sozinho) ---------- */
  function buscarFicha(){
    var c=S.contato.contato;
    var j=janela('scBuscaFicha','Ligar a uma ficha','Procure a ficha pelo nome, CPF, código VMM, telefone ou e-mail.',
      '<div class="sc-campo"><label for="scBF">Buscar ficha</label><input id="scBF" type="search" autocomplete="off" value="'+esc(c.nome||c.email||'')+'"></div><div class="sc-res" id="scBFRes" aria-live="polite"></div>',
      '<button type="button" class="btn-secondary" data-sc-fechar>Cancelar</button>');
    var inp=j.querySelector('#scBF'),res=j.querySelector('#scBFRes'),t=null,n=0;
    async function buscar(){
      var q=inp.value.trim(),k=++n;if(q.length<3){res.innerHTML='<div class="sc-sub">Digite pelo menos 3 letras.</div>';return;}
      var r=await sb().rpc('busca_global',{p_termo:q});if(k!==n)return;
      if(r.error){res.innerHTML='<div class="sc-aviso">Erro na busca: '+esc(erroTxt(r.error))+'</div>';return;}
      var ps=((r.data||{}).pessoas||[]).slice(0,12);
      res.innerHTML=ps.length?ps.map(function(p){return '<button type="button" class="btn-secondary" data-sc-p="'+esc(p.id)+'"><b>'+esc(p.nome_completo||'(sem nome)')+'</b><small>'+esc(p.codigo||'')+'</small></button>';}).join(''):'<div class="sc-sub">Nenhuma ficha achada. Use "Criar cliente".</div>';
    }
    inp.addEventListener('input',function(){clearTimeout(t);t=setTimeout(buscar,300);});buscar();
    res.addEventListener('click',function(e){var b=e.target.closest('[data-sc-p]');if(!b)return;fechar('scBuscaFicha');ligarFicha(b.dataset.scP);});
    setTimeout(function(){inp.focus();inp.select();},40);
  }
  async function ligarFicha(pessoa){
    var c=S.contato.contato,virou=false;
    if(pessoa)virou=await window.sagaConfirmar('Marcar como "Virou cliente"?','A ficha será ligada a este contato. Marque como "Virou cliente" só se a pessoa já contratou o escritório.','Sim, virou cliente');
    else if(!(await window.sagaConfirmar('Tirar a ligação com a ficha?','O contato continua aqui; só deixa de apontar para a ficha.','Tirar a ligação')))return;
    var r=await sb().rpc('site_contato_ligar_ficha',{p_id:c.id,p_pessoa:pessoa,p_virou_cliente:!!virou});
    if(r.error){toast('Não foi possível ligar: '+erroTxt(r.error),'error');return;}
    if(pessoa)await marcarOrigem(pessoa);
    depois(pessoa?'Contato ligado à ficha.':'Ligação tirada.');
  }
  // processo da ficha sem origem: oferece "Site do escritório" e a campanha do contato (pela função de sempre, com as regras da tela)
  async function marcarOrigem(pessoa){
    try{
      var ps=await sb().from('processos').select('id,codigo,origem_id').eq('pessoa_id',pessoa).eq('excluido_logico',false).is('origem_id',null);
      if(ps.error||!ps.data||!ps.data.length)return;
      var o=await sb().from('etiquetas_catalogo').select('id').eq('categoria','origem_outra').eq('nome',ORIGEM_SITE).eq('ativo',true).maybeSingle();
      if(o.error||!o.data)return;
      var camp=null,ev=(S.contato.eventos||[]).slice().reverse().find(function(e){return e.campanha_id;});if(ev)camp=ev.campanha_id;
      if(!(await window.sagaConfirmar('Marcar de onde veio?',ps.data.length+' processo(s) desta ficha estão sem "Como chegou". Marcar "'+ORIGEM_SITE+'"'+(camp?' com a campanha do site':'')+'?','Marcar a origem')))return;
      var falhas=0;
      for(var i=0;i<ps.data.length;i++){var r=await sb().rpc('processo_origem_salvar',{p_processo:ps.data[i].id,p_origem:o.data.id,p_campanha:camp});if(r.error)falhas++;}
      if(falhas)toast(falhas+' processo(s) não tiveram a origem marcada (sem permissão ou trava do Jurídico). Marque pela ficha.','error');
    }catch(e){toast('Não foi possível marcar a origem: '+erroTxt(e),'error');}
  }
  function carregarArquivo(nome,pronto){
    if(pronto())return Promise.resolve(true);
    return new Promise(function(ok){var s=document.createElement('script');s.src=nome+'?v='+encodeURIComponent(window.SAGA_VERSAO||'');s.onload=function(){ok(pronto());};s.onerror=function(){ok(false);};document.head.appendChild(s);});
  }
  function carregarFichas(){return carregarArquivo('saga_fichas.js',function(){return !!window.SagaFichas;});}
  function carregarPaginacao(){return carregarArquivo('saga_paginacao.js',function(){return !!window.SagaPaginacao;});}
  async function criarCliente(){
    var c=S.contato.contato;
    if(!(await carregarFichas())){toast('O módulo de fichas não carregou. Atualize a tela.','error');return;}
    var dec=await window.SagaFichas.decidir(sb(),{nome:(c.nome||'').trim(),cpf:'',usar:'Usar esta ficha'});
    if(!dec||dec.acao==='cancelar')return;
    if(dec.acao==='usar'&&dec.pessoa){await ligarFicha(dec.pessoa.id);return;}
    var copiado=c.telefone?telFmt(c.telefone):(c.email||'');
    if(copiado&&window.sagaCopiar)window.sagaCopiar(copiado,c.telefone?'Telefone':'E-mail');
    var url='lista_processos_padrao_metalico.html?fase=captacao&novo=1';
    if(window.sagaAbrirNovaAba)window.sagaAbrirNovaAba(url);else window.open(url,'_blank','noopener');
    janela('scCriado','Criar cliente','',
      '<p>Abri o <b>Novo</b> da Captação numa aba nova'+(copiado?' e copiei '+(c.telefone?'o telefone':'o e-mail')+' <b>'+esc(copiado)+'</b> para colar no cadastro':'')+'.</p>'+
      '<p>No cadastro, em <b>Como chegou</b>, escolha <b>'+esc(ORIGEM_SITE)+'</b>.</p><p class="sc-sub">Depois de salvar a ficha, volte aqui e clique em <b>Ligar a uma ficha</b>.</p>',
      '<button type="button" class="btn-primary" data-sc-fechar>Entendi</button>');
  }

  /* ---------- configurar (quem gerencia) ---------- */
  async function abrirConfig(){
    var r=await sb().rpc('site_contatos_config_ver');
    if(r.error){toast('Não foi possível abrir a configuração: '+erroTxt(r.error),'error');return;}
    S.cfg=r.data;var c=S.cfg;
    var todos=[];try{todos=(await window.sagaEquipeAtiva())||[];}catch(e){}
    var avisar=c.avisar||[];
    var j=janela('scConfigJ','Configurar os Contatos do site','A chave liga o servidor do site ao SAGA. Ela aparece uma vez só, quando é gerada.',
      '<div class="sc-cx"><h3>Chave do site</h3>'+
        (c.tem_segredo?'<p>Chave em uso: final <b class="sc-chave">'+esc(c.segredo_fim4||'????')+'</b>, gerada em '+esc(dataHora(c.segredo_em))+'.</p>':'<p><b>Ainda não há chave.</b> Gere a chave e cole no servidor do site (nunca no código, no navegador do visitante nem em mensagem).</p>')+
        '<p class="sc-sub">Endereço da porta: <span class="sc-chave">'+esc(PORTA)+'</span> '+copiar(PORTA,'Endereço')+'</p>'+
        '<button type="button" class="btn-secondary" id="scGerar">'+(c.tem_segredo?'Gerar chave nova':'Gerar a chave')+'</button></div>'+
      '<div class="sc-cx"><h3>Quem recebe o aviso de contato novo</h3><div class="sc-pessoas">'+todos.map(function(u){return '<label><input type="checkbox" name="scAv" value="'+esc(u.id)+'"'+(avisar.indexOf(u.id)>=0?' checked':'')+'> '+esc(u.nome_completo)+'</label>';}).join('')+'</div>'+
        '<button type="button" class="btn-secondary" id="scAvSalvar" style="margin-top:10px">Salvar quem recebe</button><p class="sc-sub">Quem vê a aba é decidido no Painel de permissões (Contatos do site).</p></div>'+
      '<div class="sc-cx"><h3>Envios recusados pela porta</h3>'+((c.recusas||[]).length?'<ul class="sc-hist">'+c.recusas.map(function(x){return '<li>'+esc(dataHora(x.em))+' · '+esc(x.codigo)+': '+esc(x.motivo)+'</li>';}).join('')+'</ul>':'<div class="sc-sub">Nenhum envio recusado.</div>')+'</div>'+
      (c.admin?'<div class="sc-cx"><h3>Dados TESTE</h3><p class="sc-sub">Apaga só os contatos, acontecimentos e cliques marcados como teste.</p><button type="button" class="btn-danger" id="scApagarTestes">Apagar os dados TESTE</button></div>':''),
      '<button type="button" class="btn-secondary" data-sc-fechar>Fechar</button>');
    j.querySelector('#scGerar').addEventListener('click',gerarChave);
    j.querySelector('#scAvSalvar').addEventListener('click',async function(){
      var ids=[].map.call(j.querySelectorAll('input[name=scAv]:checked'),function(i){return i.value;});
      var r=await sb().rpc('site_contatos_avisar_salvar',{p_ids:ids});
      if(r.error){toast('Não foi possível salvar: '+erroTxt(r.error),'error');return;}
      toast(ids.length?ids.length+' pessoa(s) recebem o aviso.':'Ninguém recebe o aviso agora.','success');
    });
    var at=j.querySelector('#scApagarTestes');
    if(at)at.addEventListener('click',async function(){
      if(!(await window.sagaConfirmar('Apagar os dados TESTE?','Só o que foi marcado como teste. Os contatos de verdade ficam.','Apagar os testes',true)))return;
      var r=await sb().rpc('site_contatos_apagar_testes');
      if(r.error){toast('Não foi possível apagar: '+erroTxt(r.error),'error');return;}
      toast('Testes apagados: '+(r.data.contatos||0)+' contato(s), '+(r.data.cliques||0)+' clique(s).','success');carregar();
    });
  }
  async function gerarChave(){
    var c=S.cfg||{};
    if(c.tem_segredo&&!(await window.sagaConfirmar('Gerar chave nova?','A chave atual deixa de valer na hora: o site só volta a mandar contatos depois que a chave nova for colada no servidor dele.','Gerar chave nova',true)))return;
    var r=await sb().rpc('site_segredo_gerar');
    if(r.error){toast('Não foi possível gerar: '+erroTxt(r.error),'error');return;}
    await window.sagaPerguntar('Chave do site','Copie agora e cole no servidor do site (variável de ambiente). Ela não aparece de novo; se perder, gere outra.',{rotulo:'Chave',valor:r.data,copiar:true});
    fechar('scConfigJ');carregar();
  }

  window.SagaSiteContatos={recarregar:carregar,abrirFicha:abrirFicha};
  iniciar();
})();
