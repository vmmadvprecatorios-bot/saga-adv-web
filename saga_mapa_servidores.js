/* =====================================================================
   SAGA · Filtro de CARREIRA ou CARGO e de SALÁRIO dos servidores (25/12/2026, Dr. Victor; bloco 695)
   Comum ao Mapa dos servidores e à Base única. Um menu só (SagaMenuVarios): carreiras no alto ("c:medicos"),
   depois os cargos com a quantidade ("=MEDICO"); o que for digitado e não estiver na lista procura por "contém".
   Salário = último mês da folha (bruto; do servidor ativo do Estado o Portal só dá o líquido).
   Sem o bloco no banco, o filtro NÃO é mandado e a tela avisa (nunca lista sem filtrar calada).
   ===================================================================== */
(function(global){
  'use strict';
  if(global.SagaCargoSalario)return;
  var FAIXAS=[['','','Qualquer salário'],['','5000','Até R$ 5 mil'],['5000','10000','R$ 5 a 10 mil'],['10000','20000','R$ 10 a 20 mil'],['20000','30000','R$ 20 a 30 mil'],['30000','','Acima de R$ 30 mil']];
  var OPS={},estado=null,motivo='';
  function esc(v){return global.sagaEsc(v);}
  function $(id){return document.getElementById(id);}
  function vazio(){return {cargos:[],sal_de:'',sal_ate:''};}
  function arrumar(f){f=f||{};return {cargos:Array.isArray(f.cargos)?f.cargos.slice():[],sal_de:String(f.sal_de||''),sal_ate:String(f.sal_ate||'')};}
  function qtd(f){f=arrumar(f);return (f.cargos.length?1:0)+(f.sal_de?1:0)+(f.sal_ate?1:0);}
  function milhar(v){var d=String(v||'').replace(/\D/g,'').replace(/^0+(?=\d)/,'').slice(0,7);return d?Number(d).toLocaleString('pt-BR'):'';}
  function numero(v){return String(v||'').replace(/\D/g,'');}
  function reais(v){return v==null||v===''?'':Number(v).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});}
  function params(f){f=arrumar(f);var o={};if(f.cargos.length)o.cargos=f.cargos;if(f.sal_de)o.sal_de=+f.sal_de;if(f.sal_ate)o.sal_ate=+f.sal_ate;return o;}
  function nomeDe(v){var ls=Object.keys(OPS).map(function(k){return OPS[k];});for(var i=0;i<ls.length;i++){var x=ls[i].find(function(o){return o.v===v;});if(x)return x.nome;}return v.charAt(0)==='='?v.slice(1):v.replace(/^c:/,'carreira ');}
  function descricao(f){f=arrumar(f);var p=[];if(f.cargos.length)p.push('cargo: '+f.cargos.map(nomeDe).join(', '));
    if(f.sal_de&&f.sal_ate)p.push('salário de R$ '+milhar(f.sal_de)+' a R$ '+milhar(f.sal_ate));else if(f.sal_de)p.push('salário a partir de R$ '+milhar(f.sal_de));else if(f.sal_ate)p.push('salário até R$ '+milhar(f.sal_ate));return p;}
  async function opcoes(esfera){
    var k=esfera||'';if(OPS[k])return OPS[k];
    var r=await global._sb.rpc('base_cargos_opcoes',{p_esfera:esfera||null});
    if(r.error){estado=(r.error.code==='PGRST202'||/could not find the function/i.test(r.error.message||''))?'sem_bloco':'erro';motivo=global.sagaErroBanco?global.sagaErroBanco(r.error):r.error.message;return null;}
    var d=r.data||{};estado=d.pronta===false?'vazia':'ok';
    if(estado!=='ok')return null;
    OPS[k]=(d.carreiras||[]).map(function(c){return {v:c.v,nome:c.nome+' (carreira)',n:c.n};}).concat(d.cargos||[]);
    return OPS[k];
  }
  async function pronto(){if(estado!=='ok')await opcoes('');return estado==='ok';}
  function aviso(){
    return '<b>A lista abaixo NÃO está filtrada por cargo e salário:</b> '+(estado==='sem_bloco'?'esse filtro chega com o bloco 695.':estado==='vazia'?'a tabela dos cargos ainda não foi preparada (é feita toda noite, às 5h15).':'não deu para ler os cargos no banco: '+esc(motivo)+'. Troque um filtro para tentar de novo.');
  }
  function estilos(){
    if($('sagaCargoSalCss'))return;var s=document.createElement('style');s.id='sagaCargoSalCss';
    s.textContent='.cs-cargo{flex:1 1 230px;min-width:200px;max-width:340px}.cs-sal{display:inline-flex;gap:6px;align-items:center;flex-wrap:wrap}.cs-sal em{font-style:normal;font-size:12px;color:var(--muted)}'+
      '.cs-sal input[type=text].cs-val{width:112px!important;min-width:0!important}'+
      '@media(max-width:700px){.cs-cargo{flex:1 1 100%;max-width:none}.cs-cargo .mm-btn{height:40px}.cs-sal{flex:1 1 100%}#aba-mapa .ms-filtros .cs-sal select,#aba-base-unica .bu-filtros .cs-sal select{flex:1 1 100%}#aba-mapa .ms-filtros .cs-sal input.cs-val,#aba-base-unica .bu-filtros .cs-sal input.cs-val{flex:1 1 32%!important;width:auto!important}}';
    document.head.appendChild(s);
  }
  function faixaDe(f){var i=FAIXAS.findIndex(function(x){return x[0]===f.sal_de&&x[1]===f.sal_ate;});return i<0?'outra':String(i);}
  function htmlFaixas(f){var at=faixaDe(f);return FAIXAS.map(function(x,i){return '<option value="'+i+'"'+(at===String(i)?' selected':'')+'>'+esc(x[2])+'</option>';}).join('')+'<option value="outra"'+(at==='outra'?' selected':'')+' hidden>Faixa digitada</option>';}
  function html(pre,f){
    estilos();
    return '<div class="cs-cargo" id="'+pre+'Cs"></div><span class="cs-sal"><select id="'+pre+'Faixa" aria-label="Faixa de salário">'+htmlFaixas(f)+'</select>'+
      '<input type="text" class="cs-val" id="'+pre+'SalDe" inputmode="numeric" placeholder="de R$" value="'+esc(milhar(f.sal_de))+'" aria-label="Salário a partir de"><em>até</em>'+
      '<input type="text" class="cs-val" id="'+pre+'SalAte" inputmode="numeric" placeholder="R$" value="'+esc(milhar(f.sal_ate))+'" aria-label="Salário até"></span>';
  }
  // f é o próprio objeto do filtro da tela (muda no lugar); esfera() diz qual lista de cargos mostrar
  function ligar(pre,f,aoMudar,esfera){
    var el=$(pre+'Cs');if(!el)return null;
    var menu=global.SagaMenuVarios.criar(el,{itens:OPS[(esfera&&esfera())||'']||[],vazio:'Toda carreira ou cargo',rotuloAria:'Carreira ou cargo',livre:true,rotuloLivre:'contém',
      dica:'As carreiras juntam os vários nomes do mesmo cargo. Digite um pedaço para procurar.',
      ler:function(){return f.cargos;},gravar:function(a){f.cargos=a;},aoMudar:aoMudar});
    function carregar(){opcoes(esfera?esfera():'').then(function(l){if(l&&el.isConnected)menu.definirItens(l);});}
    carregar();
    ['De','Ate'].forEach(function(k){$(pre+'Sal'+k).addEventListener('input',function(){var v=milhar(this.value);if(v!==this.value)this.value=v;f[k==='De'?'sal_de':'sal_ate']=numero(v);$(pre+'Faixa').value=faixaDe(f);aoMudar();});});
    $(pre+'Faixa').addEventListener('change',function(){var x=FAIXAS[+this.value];if(!x)return;f.sal_de=x[0];f.sal_ate=x[1];$(pre+'SalDe').value=milhar(x[0]);$(pre+'SalAte').value=milhar(x[1]);aoMudar();});
    return {recarregar:carregar};
  }
  global.SagaCargoSalario={vazio:vazio,arrumar:arrumar,qtd:qtd,params:params,descricao:descricao,html:html,ligar:ligar,pronto:pronto,aviso:aviso,reais:reais};
})(window);

/* =====================================================================
   SAGA · Teses e oportunidades > Mapa dos servidores (blocos 400 a 403)
   Servidores federais, aposentados e pensionistas do Portal da Transparência (SIAPE),
   mês a mês: quem se aposentou, faleceu, ganhou pensão, saiu, entrou, teve abate-teto,
   PSS ou IR que parou. SÓ o administrador geral (o banco recusa os outros: siape_checar).
   Partes: Visão geral (gráfico por ano/mês, meses "em massa" à parte), Eventos (lista com
   filtros e a oportunidade de cada evento), Clientes do SAGA, Prováveis falecidos
   (conferência) e Carga e LGPD. Exporta CSV (Captação) e PDF (SagaPdf), com registro.
   CPF sempre mascarado (***.123.456-**): o Portal só mostra 6 dígitos.
   ===================================================================== */
(function(global){
  'use strict';
  var M={montado:false,painel:null,parte:'geral',pedido:0,
    g:{orgao:'',lista:'',cliente:'',uf:'',tipo:'aposentou',ano:null,dados:null},
    ev:null,cli:null,
    fal:{situacao:'sem',busca:'',pagina:1,dados:null,sel:{}}};
  var LIM=50,MAX_CSV=20000,MAX_PDF=1000;
  // 24/11 (Dr. Victor): paginação comum (saga_paginacao.js). A página continua em f.pagina; o tamanho fica na escolha da pessoa.
  var PAGS={};
  function pagDe(chave,aoMudar){if(!PAGS[chave])PAGS[chave]=SagaPaginacao.criar({tela:'mapa-'+chave,rotulo:chave==='fal'?'fichas':chave==='ab'?'servidores':chave==='ai'?'aposentados':chave==='hab'?'pessoas':'eventos',aoMudar:aoMudar});return PAGS[chave];}
  function rolarTopo(){var a=$('aba-mapa');if(a&&a.scrollIntoView)a.scrollIntoView({behavior:parado()?'auto':'smooth',block:'start'});}
  var FICHA='ficha_cliente_padrao_metalico_FINAL.html';
  var EVT={aposentou:'Aposentou',faleceu:'Faleceu e deixou pensão',pensao_nova:'Pensão nova',perdeu_aposentadoria:'Saiu dos aposentados sem pensão',
    perdeu_pensao:'Pensão encerrada',entrou:'Entrou na lista',saiu:'Saiu da lista',voltou:'Voltou à lista',mudou_orgao:'Mudou de órgão',
    mudou_cargo:'Mudou de cargo',mudou_situacao:'Mudou de situação',abate_teto_comecou:'Abate-teto começou',abate_teto_parou:'Abate-teto parou',
    pss_parou:'PSS parou',pss_voltou:'PSS voltou',ir_parou:'IR parou',ir_voltou:'IR voltou',abono_comecou:'Abono de permanência começou',abono_parou:'Abono de permanência parou'};
  var GRUPOS=[['De cada pessoa',['aposentou','faleceu','pensao_nova','perdeu_aposentadoria','perdeu_pensao']],
    ['Na folha (abate-teto, PSS, IR, abono)',['abate_teto_comecou','abate_teto_parou','pss_parou','pss_voltou','ir_parou','ir_voltou','abono_comecou','abono_parou']],
    ['Na lista (entradas, saídas, mudanças)',['entrou','saiu','voltou','mudou_orgao','mudou_cargo','mudou_situacao']]];
  var CLI_EVT=['faleceu','pensao_nova','aposentou','perdeu_aposentadoria','perdeu_pensao','abate_teto_comecou','pss_parou','ir_parou'];
  var LISTA={S:'Ativo',A:'Aposentado',P:'Pensionista'};
  var ALIAS={'inss':/seguro social|\binss\b/i,'policia federal':/pol[ií]cia federal/i,'policia rodoviaria federal':/rodovi[áa]ria/i,
    'ufal':/universidade federal de alagoas|\bufal\b/i,'receita federal':/receita|fazenda|economia/i,'ifal':/instituto federal de alagoas|\bifal\b/i};

  function esc(v){return global.sagaEsc?global.sagaEsc(v):String(v==null?'':v).replace(/[&<>"'`]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;'}[c];});}
  function erro(e){return esc(global.sagaErroBanco?global.sagaErroBanco(e):((e&&e.message)||String(e)));}
  function cor(c){return /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(String(c||''))?c:'var(--muted)';}
  function num(n){return Number(n||0).toLocaleString('pt-BR');}
  function $(id){return document.getElementById(id);}
  function sb(){return global._sb;}
  function sem(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();}
  function mesTxt(m){m=String(m||'');return m.length===6?m.slice(4)+'/'+m.slice(0,4):m;}
  function dataBR(d){if(!d)return '';var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(d));return m?m[3]+'/'+m[2]+'/'+m[1]:String(d);}
  function dataHora(d){if(!d)return '';try{return new Date(d).toLocaleString('pt-BR',{timeZone:'America/Maceio',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});}catch(e){return d;}}
  function cpfMask(c){c=String(c||'').replace(/\D/g,'');return c.length===6?'***.'+c.slice(0,3)+'.'+c.slice(3)+'-**':'—';}
  /* mês "mm/aaaa" digitado com máscara -> AAAAMM */
  function mesMascara(v){var d=String(v||'').replace(/\D/g,'').slice(0,6);return d.length>2?d.slice(0,2)+'/'+d.slice(2):d;}
  function mesNum(v){var m=/^(\d{2})\/(\d{4})$/.exec(String(v||''));if(!m)return 0;var mm=+m[1];if(mm<1||mm>12)return 0;return +(m[2]+m[1]);}
  function mesDeNum(n){n=String(n||'');return n.length===6?n.slice(4)+'/'+n.slice(0,4):'';}
  function versao(){var s=document.querySelector('script[src*="saga_ui.js"]');var m=s&&/\?v=(\d+)/.exec(s.getAttribute('src'));return m?m[1]:'';}
  function carregar(arq,glob){return new Promise(function(ok,falha){if(global[glob])return ok();var s=document.createElement('script');s.src=arq+'?v='+versao();s.onload=function(){ok();};s.onerror=function(){falha(new Error('Não carregou '+arq));};document.head.appendChild(s);});}
  function parado(){try{return localStorage.getItem('saga-movimento')==='reduzido';}catch(e){return false;}}

  var CSS=`
#aba-mapa .ms-aviso{border:1px solid var(--border-soft);border-left:3px solid var(--gold);border-radius:10px;padding:9px 12px;font-size:12px;color:var(--muted);margin-bottom:12px;background:var(--panel);line-height:1.5}
#aba-mapa .ms-aviso b{color:var(--text)}
#aba-mapa .ms-aviso.amar{border-left-color:#c98500}
#aba-mapa .ms-aviso.verm{border-left-color:var(--danger,#d6452d);color:var(--text)}
#aba-mapa .ms-partes{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
#aba-mapa .ms-corpo{transition:opacity .28s cubic-bezier(.22,.78,.25,1),transform .28s cubic-bezier(.22,.78,.25,1)}
#aba-mapa .ms-corpo.entrando{opacity:0;transform:translateY(6px)}
#aba-mapa .ms-nums{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:var(--saga-espaco-blocos,14px);margin-bottom:14px}
#aba-mapa .ms-num{border:1px solid var(--border-soft);border-radius:12px;padding:9px 10px;background:var(--panel);color:var(--text);font:inherit;text-align:left;min-height:64px;display:flex;flex-direction:column;gap:2px}
#aba-mapa button.ms-num{cursor:pointer}
#aba-mapa .ms-num.ms-num-on{border-color:var(--gold);background:color-mix(in srgb,var(--gold) 12%,var(--panel))}
#aba-mapa button.ms-num:hover,#aba-mapa button.ms-num:focus-visible{border-color:var(--gold);outline:0}
#aba-mapa .ms-num b{font-size:19px;font-variant-numeric:lining-nums tabular-nums}
#aba-mapa .ms-num span{font-size:11px;color:var(--muted);line-height:1.25}
#aba-mapa .ms-num small{font-size:10.5px;color:#c98500}
#aba-mapa .ms-bloco{border:1px solid var(--border-soft);border-radius:14px;background:var(--panel);padding:12px 14px;margin-bottom:14px}
#aba-mapa .ms-bloco h3{font-size:13px;font-weight:600;margin:0 0 8px;color:var(--text)}
#aba-mapa .ms-bloco p.sub{font-size:11.5px;color:var(--muted);margin:-4px 0 10px;line-height:1.45}
#aba-mapa .ms-filtros{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;align-items:center}
#aba-mapa .ms-filtros input:not([type=checkbox]),#aba-mapa .ms-filtros select{min-width:130px;font-size:12.5px;height:36px}
#aba-mapa .ms-filtros .ms-busca{flex:1 1 200px}
#aba-mapa .ms-filtros input.ms-mes{width:120px;min-width:0}
#aba-mapa .ms-filtros label.ms-chk{display:inline-flex;gap:6px;align-items:center;font-size:12px;color:var(--muted);white-space:nowrap}
#aba-mapa .ms-graf{overflow-x:auto}
#aba-mapa .ms-graf svg{display:block;min-width:520px;width:100%;height:220px}
#aba-mapa .ms-graf svg text{fill:var(--muted);font-size:10px;font-family:inherit}
#aba-mapa .ms-graf svg .ms-col{cursor:pointer}
#aba-mapa .ms-graf svg .ms-col:hover rect,#aba-mapa .ms-graf svg .ms-col:focus rect{opacity:.85}
#aba-mapa .ms-leg{display:flex;gap:14px;flex-wrap:wrap;font-size:11px;color:var(--muted);margin-top:6px}
#aba-mapa .ms-leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}
#aba-mapa .ms-rolagem{overflow-x:auto}
#aba-mapa .ms-tab{width:100%;border-collapse:collapse;font-size:12.5px}
#aba-mapa .ms-tab th{text-align:left;font-size:10.5px;color:var(--muted);text-transform:uppercase;letter-spacing:.4px;padding:7px 8px;border-bottom:1px solid var(--border-soft);white-space:nowrap}
#aba-mapa .ms-tab td{padding:7px 8px;border-bottom:1px solid var(--border-soft);vertical-align:top}
#aba-mapa .ms-tab td.n{font-variant-numeric:lining-nums tabular-nums;white-space:nowrap}
#aba-mapa .ms-tab a{color:var(--text);font-weight:600;text-decoration:none}#aba-mapa .ms-tab a:hover{text-decoration:underline}
#aba-mapa .ms-sub{display:block;font-size:10.5px;color:var(--muted);line-height:1.4}
#aba-mapa .ms-sub.amar{color:#c98500}
#aba-mapa .ms-chip{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--border-soft);border-radius:999px;padding:1px 8px;font-size:10.5px;white-space:nowrap;margin:0 3px 3px 0;background:transparent;color:var(--text);font-family:inherit;cursor:default}
#aba-mapa button.ms-chip{cursor:pointer}#aba-mapa button.ms-chip:hover{border-color:var(--gold)}
#aba-mapa .ms-chip i{width:8px;height:8px;border-radius:50%;background:var(--c,var(--muted));flex:0 0 auto}
#aba-mapa .ms-chip.cli{border-color:var(--gold);color:var(--gold)}
#aba-mapa .ms-chip.massa{border-color:#c98500;color:#c98500}
#aba-mapa .ms-chip.info{border-style:dashed}
#aba-mapa .hab-card{border:1px solid var(--border-soft);border-radius:12px;padding:12px 14px;margin-bottom:var(--saga-espaco-blocos,14px);background:var(--panel-2,var(--panel))}
#aba-mapa .hab-cab{display:flex;gap:8px;justify-content:space-between;align-items:center;flex-wrap:wrap}
#aba-mapa .hab-cab h4{margin:0;font-size:14px;font-weight:600;color:var(--text);overflow-wrap:anywhere}
#aba-mapa .hab-card .ms-sub{font-size:12px}
#aba-mapa .hab-card .ms-sub a{color:var(--gold)}
#aba-mapa #habNums{grid-template-columns:repeat(auto-fit,minmax(132px,1fr))}
#aba-mapa .hab-pens{font-size:12px;color:var(--text);margin-top:6px;display:flex;flex-direction:column;gap:2px}
#aba-mapa .hab-pens b{font-weight:500;color:var(--muted)}#aba-mapa .hab-pens small{color:var(--muted);font-size:11.5px}
#aba-mapa .hab-proc{border-top:1px solid var(--border-soft);margin-top:10px;padding-top:10px}#aba-mapa .hab-proc.fora .hab-num b{text-decoration:line-through}
#aba-mapa .hab-num{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:13px;color:var(--text)}
#aba-mapa .hab-proc details{margin-top:4px;font-size:12px;color:var(--text)}#aba-mapa .hab-proc summary{cursor:pointer;color:var(--gold)}
#aba-mapa .hab-botoes{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:6px}
#aba-mapa .hab-robo{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap}#aba-mapa .hab-robo>span{flex:1 1 260px}
#aba-mapa .ms-op{font-size:11.5px;color:var(--muted);line-height:1.45;max-width:340px}
#aba-mapa tr.ms-destaque td{background:color-mix(in srgb,var(--gold) 7%,transparent)}
#aba-mapa .ms-vazio{padding:24px;text-align:center;color:var(--muted);font-size:13px}
#aba-mapa .ms-pag{display:flex;gap:8px;align-items:center;justify-content:flex-end;margin-top:10px;font-size:12px;color:var(--muted);flex-wrap:wrap}
#aba-mapa .ms-acoes{display:flex;gap:8px;flex-wrap:wrap;margin-left:auto}
#aba-mapa .ms-carregando{opacity:.55;transition:opacity .2s cubic-bezier(.22,.78,.25,1)}
#aba-mapa .ms-selbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;border:1px solid var(--border-soft);border-radius:12px;padding:8px 10px;margin-bottom:10px;background:var(--panel);font-size:12.5px}
#aba-mapa .ms-selbar input[type=text]{min-width:160px;flex:1 1 160px}
#aba-mapa .ms-alerta{border:1px solid var(--border-soft);border-left:3px solid #c98500;border-radius:12px;padding:10px 12px;background:var(--panel);margin-bottom:14px;font-size:12.5px;line-height:1.5}
#aba-mapa .ms-alerta .linha{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;border-top:1px solid var(--border-soft);padding-top:8px;margin-top:8px}
#aba-mapa input[type=checkbox]{width:16px;height:16px}
#aba-mapa ul.ms-lista{margin:4px 0 0 18px;padding:0;font-size:12px;color:var(--muted);line-height:1.5}
#moMapa .ms-mlin{display:flex;gap:6px;align-items:center;margin-bottom:6px}
#moMapa .ms-mlin input[type=text]{flex:1 1 auto;min-width:0}
#moMapa .ms-mlin input[type=color]{width:36px;height:32px;padding:2px;border-radius:8px}
#moMapa .ms-mlin.fora{opacity:.55}
#moMapa .ms-merro{color:var(--danger,#d6452d);font-size:12px}
#moMapa .ms-op-ev{border:1px solid var(--border-soft);border-radius:12px;padding:10px;margin-bottom:10px}
#moMapa .ms-op-ev h4{font-size:13px;margin:0 0 6px}
#moMapa .ms-op-ev textarea{width:100%;min-height:54px}
#moMapa .ms-op-prod{max-height:150px;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:2px 10px;margin-top:6px;font-size:12px}
#moMapa .ms-op-prod label{display:flex;gap:6px;align-items:flex-start}
@media(max-width:700px){#aba-mapa .ms-tab thead{display:none}#aba-mapa .ms-tab tr{display:block;border-bottom:1px solid var(--border-soft);padding:6px 0}#aba-mapa .ms-tab td{display:block;border:0;padding:3px 4px}#aba-mapa .ms-tab td[data-r]::before{content:attr(data-r) ": ";color:var(--muted);font-size:10.5px}#aba-mapa .ms-filtros input:not([type=checkbox]),#aba-mapa .ms-filtros select{flex:1 1 45%;min-width:0;font-size:16px;height:40px}#aba-mapa .ms-filtros input.ms-mes{flex:1 1 40%;width:auto}#aba-mapa input[type=checkbox]{width:22px;height:22px}#aba-mapa .ms-acoes{margin-left:0}}
@media(prefers-reduced-motion:reduce){#aba-mapa .ms-corpo,#aba-mapa .ms-carregando{transition:none}}
html.saga-movimento-reduzido #aba-mapa .ms-corpo{transition:none}
`;
  function estilos(){if($('sagaMapaCss'))return;var s=document.createElement('style');s.id='sagaMapaCss';s.textContent=CSS;document.head.appendChild(s);}
  function aviso(msg,tipo){var w=$('msMsg');if(!w)return;w.className='ms-aviso'+(tipo==='erro'?' verm':tipo==='amar'?' amar':'');w.innerHTML=msg;w.hidden=!msg;}

  /* ---------- oportunidade de um evento ---------- */
  function produtos(){return (M.painel&&M.painel.produtos)||[];}
  function produtoPorId(id){return produtos().find(function(p){return p.id===id;});}
  function orgaoBate(prod,orgao){
    var os=prod&&prod.orgaos;if(!Array.isArray(os)||!os.length)return true;
    var o=sem(orgao);
    return os.some(function(x){var k=sem(x),re=ALIAS[k];return re?re.test(orgao||''):(o.indexOf(k)>=0);});
  }
  function oportunidade(l){
    var op=((M.painel&&M.painel.oportunidades)||{})[l.evento];if(!op)return null;
    var ps=(op.produtos||[]).map(produtoPorId).filter(function(p){return p&&orgaoBate(p,l.orgao);});
    return {texto:op.texto||'',informativo:!!op.informativo,produtos:ps};
  }
  function htmlOportunidade(l){
    var o=oportunidade(l);if(!o)return '<span class="ms-sub">—</span>';
    return '<div class="ms-op">'+(o.informativo?'<b>Só informativo.</b> ':'')+esc(o.texto)+'</div>'+
      (o.produtos.length?'<div style="margin-top:4px">'+o.produtos.map(function(p){return '<button type="button" class="ms-chip'+(o.informativo?' info':'')+'" data-produto="'+esc(p.id)+'" style="--c:'+cor(p.cor)+'" title="Abrir na Prateleira"><i></i>'+esc(p.nome)+'</button>';}).join('')+'</div>':'');
  }
  function abrirProduto(id){
    if(typeof global.trocarAba==='function')global.trocarAba('prateleira');
    setTimeout(function(){if(typeof global.abrirPasta==='function')global.abrirPasta(id);},parado()?0:230);
  }
  /* ---------- IR e aposentadoria por invalidez/incapacidade (24/11, bloco 427) ---------- */
  // Dr. Victor (24/11, LGPD aprovado): dentro do SAGA pode tratar estes dados públicos para achar quem
  // pode ter direito à ISENÇÃO DE IR; nada sai do sistema. Texto sempre neutro (nunca fala de doença),
  // só o administrador geral, cada CSV/PDF vai para o Registro de atividades.
  var NEUTRO='Possível isenção de IR a conferir com o cliente';
  function estadoAposIr(){return {uf:'',orgao:'',busca:'',cliente:'',sit:'',tipo:'',meses:24,apos_de:'',apos_ate:'',ordem:'recente',pagina:1,dados:null,pedido:0};}
  function paramsAposIr(A,extra){
    var p={uf:A.uf,orgao:A.orgao,busca:A.busca,cliente:A.cliente,apos_ir:A.sit||'qualquer',apos_tipo:A.tipo,ir_meses:A.meses,
      apos_de:A.apos_de,apos_ate:A.apos_ate,ordem:A.ordem==='nome'?'nome':'',pagina:A.pagina,limite:LIM};
    return Object.assign(p,extra||{});
  }
  var TIPO_AP={invalidez:'Aposentadoria por invalidez',incapacidade:'Aposentadoria por incapacidade'};
  function descricaoAposIr(A){
    var p=[];if(A.uf)p.push('UF '+A.uf);if(A.orgao){var o=(((M.painel||{}).orgaos)||[]).find(function(x){return x.cod===A.orgao;});p.push('órgão: '+(o?o.nome:A.orgao));}
    if(A.busca)p.push('busca: '+A.busca);if(A.cliente)p.push(A.cliente==='sim'?'clientes do SAGA':'não clientes');
    p.push({'':'ainda paga IR ou IR parou',paga:'ainda paga IR',parou:'IR parou nos últimos '+A.meses+' meses'}[A.sit]);
    if(A.tipo)p.push(TIPO_AP[A.tipo].toLowerCase());
    if(A.apos_de||A.apos_ate)p.push('aposentou '+(A.apos_de&&A.apos_ate?'de '+A.apos_de+' a '+A.apos_ate:A.apos_de?'a partir de '+A.apos_de:'até '+A.apos_ate));
    return p.join(' · ');
  }
  function parteAposIr(c){
    if(!M.ai)M.ai=estadoAposIr();var A=M.ai;
    function sel(id,lab,ops,at){return '<select id="'+id+'" aria-label="'+esc(lab)+'">'+ops.map(function(o){return '<option value="'+esc(o[0])+'"'+(String(o[0])===String(at)?' selected':'')+'>'+esc(o[1])+'</option>';}).join('')+'</select>';}
    function ano(id,lab,v){return '<input id="'+id+'" type="text" inputmode="numeric" maxlength="4" placeholder="'+esc(lab)+'" value="'+esc(v)+'" aria-label="'+esc(lab)+'" style="width:9em">';}
    c.innerHTML='<div class="ms-aviso"><b>IR e aposentadoria.</b> Servidores federais do Mapa aposentados <b>por invalidez ou por incapacidade</b> que <b>ainda pagam IR</b> (possível isenção não pedida) ou cujo <b>IR parou</b> nos últimos meses (possível restituição dos 5 anos antes do pedido). '+
        'Fonte: Portal da Transparência (tipo de aposentadoria e IR do mês); os meses em que o IR parou para a folha inteira ficam de fora. <b>'+NEUTRO+'</b>: a lista não diz o motivo e nada aqui é diagnóstico. Só o administrador vê; nada sai do SAGA além das exportações registradas.</div>'+
      '<div class="ms-filtros">'+
        '<input class="ms-busca" id="aiBusca" type="search" autocomplete="off" placeholder="Nome ou 6 dígitos do CPF" value="'+esc(A.busca)+'" aria-label="Buscar">'+
        sel('aiSit','Situação do IR',[['','Ainda paga IR ou IR parou'],['paga','Ainda paga IR'],['parou','IR parou']],A.sit)+
        sel('aiMeses','Parou em',[[12,'IR parou nos últimos 12 meses'],[24,'IR parou nos últimos 24 meses'],[36,'IR parou nos últimos 36 meses'],[60,'IR parou nos últimos 60 meses']],A.meses)+
        sel('aiTipo','Tipo de aposentadoria',[['','Invalidez e incapacidade'],['invalidez','Só invalidez'],['incapacidade','Só incapacidade']],A.tipo)+
        '<select id="aiUf" aria-label="UF">'+opcoesUf(A.uf)+'</select>'+
        '<select id="aiOrgao" aria-label="Órgão">'+opcoesOrgao(A.orgao)+'</select>'+
        sel('aiCli','Cliente',[['','Cliente do SAGA ou não'],['sim','Só clientes do SAGA'],['nao','Só quem não é cliente']],A.cliente)+
        ano('aiDe','Aposentou de (ano)',A.apos_de)+ano('aiAte','Aposentou até (ano)',A.apos_ate)+
        sel('aiOrdem','Ordem',[['recente','IR que parou mais recente primeiro'],['nome','Ordem do nome']],A.ordem)+
        '<button class="btn" type="button" id="aiLimpar">Limpar filtros</button></div>'+
      '<p class="ms-sub" style="margin:-4px 0 10px">Aposentados não têm UF no Portal: Alagoas aparece pelo órgão (UFAL e IFAL) e fica menor que o real.</p>'+
      '<div id="aiNums"></div>'+
      '<div class="ms-pag" style="justify-content:flex-start;margin:0 0 8px"><span id="aiTotal"></span><span class="ms-acoes"><button class="btn" type="button" id="aiCsv">Exportar para a Captação (CSV)</button><button class="btn" type="button" id="aiPdf">PDF</button></span></div>'+
      '<div id="aiLista"><div class="ms-vazio">Carregando…</div></div>';
    var tm=null;function mudou(){A.pagina=1;clearTimeout(tm);tm=setTimeout(carregarAposIr,350);}
    function soAno(el,k){el.oninput=function(){this.value=this.value.replace(/\D/g,'').slice(0,4);var v=this.value;if(!v||v.length===4){A[k]=v;mudou();}};}
    $('aiBusca').oninput=function(){A.busca=this.value.trim();mudou();};
    $('aiSit').onchange=function(){A.sit=this.value;mudou();};
    $('aiMeses').onchange=function(){A.meses=+this.value;mudou();};
    $('aiTipo').onchange=function(){A.tipo=this.value;mudou();};
    $('aiUf').onchange=function(){A.uf=this.value;mudou();};
    $('aiOrgao').onchange=function(){A.orgao=this.value;mudou();};
    $('aiCli').onchange=function(){A.cliente=this.value;mudou();};
    $('aiOrdem').onchange=function(){A.ordem=this.value;mudou();};
    soAno($('aiDe'),'apos_de');soAno($('aiAte'),'apos_ate');
    $('aiLimpar').onclick=function(){M.ai=estadoAposIr();parteAposIr(c);};
    $('aiCsv').onclick=function(){exportarAposIr(this);};
    $('aiPdf').onclick=function(){pdfAposIr(this);};
    $('aiNums').onclick=function(e){var b=e.target.closest('[data-ai]');if(!b)return;var k=b.dataset.ai;
      if(k==='todos'){A.sit='';A.tipo='';A.cliente='';}else if(k==='paga'||k==='parou')A.sit=A.sit===k?'':k;
      else if(k==='cli')A.cliente=A.cliente==='sim'?'':'sim';else A.tipo=A.tipo===k?'':k;
      A.pagina=1;parteAposIr(c);};
    carregarAposIr();
  }
  function htmlNumsAposIr(r,A,n){
    r=r||{};function bt(k,v,t,sub,on){return '<button type="button" class="ms-num'+(on?' ms-num-on':'')+'" data-ai="'+k+'"><b>'+v+'</b><span>'+t+'</span>'+(sub?'<small>'+sub+'</small>':'')+'</button>';}
    return '<div class="ms-nums">'+bt('todos',num((+r.paga||0)+(+r.parou||0)),'aposentados na lista','possível isenção a conferir',false)+
      bt('paga',num(r.paga),'ainda pagam IR','isenção não pedida?',A.sit==='paga')+
      bt('parou',num(r.parou),'IR parou','nos últimos '+n+' meses',A.sit==='parou')+
      bt('invalidez',num(r.invalidez),'por invalidez','',A.tipo==='invalidez')+
      bt('incapacidade',num(r.incapacidade),'por incapacidade','',A.tipo==='incapacidade')+
      bt('cli',num(r.clientes),'já são clientes do SAGA','',A.cliente==='sim')+'</div>';
  }
  async function carregarAposIr(){
    var A=M.ai,box=$('aiLista');if(!box)return;var meu=++A.pedido;box.classList.add('ms-carregando');
    var P=pagDe('ai',function(P){A.pagina=P.pagina;carregarAposIr();rolarTopo();});P.pagina=A.pagina||1;
    var extra={};
    var r=await SagaPaginacao.buscarEmPartes(function(off,lim){return sb().rpc('siape_apos_ir_listar',{p:paramsAposIr(A,{pagina:Math.floor(off/lim)+1,limite:lim})}).then(function(x){if(x.error)return x;extra=x.data||{};return {linhas:extra.linhas,total:extra.total};});},
      {offset:P.offset(),quantos:P.quantos(),lote:500,progresso:function(a,t){if(meu===A.pedido&&t>500)box.innerHTML='<div class="sg-pag-carregando">Carregando '+num(a)+' de '+num(t)+'…</div>';}});
    if(meu!==A.pedido)return;box.classList.remove('ms-carregando');
    if(r.error){
      var falta=r.error.code==='PGRST202'||/could not find the function/i.test(r.error.message||'');
      box.innerHTML=falta?'<div class="ms-aviso amar"><b>Esta lista ainda não está no banco:</b> chega com o bloco 427.</div>':'<div class="ms-aviso verm">Não deu para buscar a lista: '+erro(r.error)+'</div>';
      $('aiTotal').textContent='';$('aiNums').innerHTML='';return;
    }
    A.dados=Object.assign({},extra,{total:r.total,linhas:r.linhas});P.total(r.total);A.pagina=P.pagina;
    $('aiNums').innerHTML=htmlNumsAposIr(extra.resumo,A,extra.ir_meses||A.meses);
    $('aiTotal').innerHTML=num(r.total)+' aposentados'+(extra.ultimo_mes?' · <span class="ms-sub" style="display:inline">IR do Portal até '+esc(mesTxt(extra.ultimo_mes))+'</span>':'');
    desenharAposIr();
  }
  function situacaoIr(l){
    return l.paga?'<b>Ainda paga IR</b>'+(l.rem_irrf?' '+esc(reais(l.rem_irrf))+'<span class="ms-sub">em '+esc(mesTxt(l.rem_mes))+'</span>':'')
      :(l.parou_mes?'<b>IR parou</b> em '+esc(mesTxt(l.parou_mes))+'<span class="ms-sub">e continua sem IR</span>':'—');
  }
  function desenharAposIr(){
    var A=M.ai,box=$('aiLista'),ls=(A.dados||{}).linhas||[];
    if(!ls.length){box.innerHTML='<div class="ms-vazio">Nenhum aposentado com esses filtros.</div>';return;}
    box.innerHTML='<div class="ms-rolagem"><table class="ms-tab"><thead><tr><th>Aposentado no Portal</th><th>Aposentadoria</th><th>IR</th><th>No SAGA</th></tr></thead><tbody>'+
      ls.map(function(l){var cli=(l.clientes||[]).length;
        return '<tr'+(cli?' class="ms-destaque"':'')+'><td data-r="Aposentado"><b>'+esc(l.nome)+'</b><span class="ms-sub">'+esc(cpfMask(l.cpf6))+' · '+esc(l.orgao||'')+(l.uf?' · '+esc(l.uf):'')+'</span>'+(l.cargo?'<span class="ms-sub">'+esc(l.cargo)+'</span>':'')+'</td>'+
          '<td data-r="Aposentadoria">'+esc(TIPO_AP[l.tipo]||'')+(l.aposentadoria?'<span class="ms-sub">desde '+esc(dataBR(l.aposentadoria))+'</span>':'')+'</td>'+
          '<td data-r="IR">'+situacaoIr(l)+'<span class="ms-sub">'+esc(NEUTRO)+'</span></td>'+
          '<td data-r="No SAGA">'+(cli?l.clientes.map(function(k){return '<a href="'+FICHA+'?pessoa_id='+encodeURIComponent(k.pessoa_id)+'">'+esc(k.codigo||'Ficha')+'</a>';}).join(' '):'<span class="ms-sub">Não é cliente</span>')+'</td></tr>';
      }).join('')+'</tbody></table></div>'+PAGS.ai.html();
    PAGS.ai.ligar(box);
  }
  async function linhasAposIrTodas(limite){
    var r=await sb().rpc('siape_apos_ir_listar',{p:paramsAposIr(M.ai,{pagina:1,limite:limite})});
    if(r.error)throw r.error;return r.data||{};
  }
  async function exportarAposIr(b){
    var txt=b.textContent;b.disabled=true;b.textContent='Exportando…';
    try{
      var d=await linhasAposIrTodas(MAX_CSV),ls=d.linhas||[];
      if(!ls.length){aviso('Nada para exportar com esses filtros.','amar');return;}
      function c(v){v=String(v==null?'':v);if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';}
      var linhas=[['Nome no Portal','CPF (mascarado)','Órgão','UF','Cargo','Tipo de aposentadoria','Aposentou em','Situação do IR','IR do último mês','Mês','IR parou em','Observação','Cliente do SAGA'].map(c).join(';')];
      ls.forEach(function(l){linhas.push([l.nome,cpfMask(l.cpf6),l.orgao||'',l.uf||'',l.cargo||'',TIPO_AP[l.tipo]||'',dataBR(l.aposentadoria),l.paga?'ainda paga IR':(l.parou_mes?'IR parou':''),
        l.paga?l.rem_irrf:'',mesTxt(l.rem_mes),l.parou_mes?mesTxt(l.parou_mes):'',NEUTRO,(l.clientes||[]).map(function(k){return k.codigo||'';}).join(' | ')].map(c).join(';'));});
      var blob=new Blob(['﻿'+linhas.join('\r\n')],{type:'text/csv;charset=utf-8'});
      var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='ir-aposentadoria.csv';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);
      if(d.total>ls.length)aviso('Saíram os '+num(ls.length)+' primeiros de '+num(d.total)+' (limite do arquivo). Filtre mais para pegar o resto.','amar');
      var x=await sb().rpc('siape_registrar',{p_resumo:'Mapa dos servidores: exportou CSV de IR e aposentadoria ('+ls.length+' linhas; '+descricaoAposIr(M.ai)+')',p_acao:'consultou',p_depois:{filtros:paramsAposIr(M.ai,{pagina:1,limite:MAX_CSV}),linhas:ls.length}});
      if(x.error)aviso('O arquivo saiu, mas o registro da exportação falhou: '+erro(x.error),'erro');
    }catch(e){aviso('Não deu para exportar: '+erro(e),'erro');}
    finally{b.disabled=false;b.textContent=txt;}
  }
  async function pdfAposIr(b){
    b.disabled=true;
    try{
      await carregar('saga_pdf.js','SagaPdf');
      var d=await linhasAposIrTodas(MAX_PDF),ls=d.linhas||[],rs=d.resumo||{};
      if(!ls.length){aviso('Nada para pôr no PDF com esses filtros.','amar');return;}
      var h='<div class="kpis"><div class="forte"><span>Aposentados</span><b>'+num(d.total)+'</b></div><div><span>Ainda pagam IR</span><b>'+num(rs.paga)+'</b></div><div><span>IR parou</span><b>'+num(rs.parou)+'</b></div><div><span>Já são clientes</span><b>'+num(rs.clientes)+'</b></div></div>'+
        '<div class="obs">'+esc(descricaoAposIr(M.ai))+'. '+esc(NEUTRO)+'. Fonte: Portal da Transparência (tipo de aposentadoria e IR do mês). CPF mascarado pelo próprio Portal. Documento interno do escritório.</div>'+
        '<table class="tab"><thead><tr><th>Nome</th><th>CPF</th><th>Órgão · cargo</th><th>Aposentadoria</th><th>IR</th></tr></thead><tbody>'+
        ls.map(function(l){return '<tr><td>'+esc(l.nome)+'</td><td class="num">'+esc(cpfMask(l.cpf6))+'</td><td>'+esc((l.orgao||'')+(l.cargo?' · '+l.cargo:''))+'</td><td>'+esc((TIPO_AP[l.tipo]||'')+(l.aposentadoria?' · '+dataBR(l.aposentadoria):''))+'</td><td>'+(l.paga?'ainda paga ('+esc(mesTxt(l.rem_mes))+')':'parou em '+esc(mesTxt(l.parou_mes)))+'</td></tr>';}).join('')+'</tbody></table>';
      SagaPdf.imprimir({titulo:'IR e aposentadoria',subtitulo:'Mapa dos servidores · '+num(d.total)+' aposentados · '+NEUTRO.toLowerCase(),arquivo:'ir-aposentadoria',paisagem:true,paginas:[h]});
      sb().rpc('siape_registrar',{p_resumo:'Mapa dos servidores: gerou PDF de IR e aposentadoria ('+ls.length+' linhas; '+descricaoAposIr(M.ai)+')',p_acao:'consultou'}).then(function(x){if(x.error)aviso('O PDF saiu, mas o registro falhou: '+erro(x.error),'erro');});
    }catch(e){aviso('Não deu para montar o PDF: '+erro(e),'erro');}
    finally{b.disabled=false;}
  }

  function editarPublico(id){
    if(typeof global.trocarAba==='function')global.trocarAba('prateleira');
    setTimeout(function(){if(typeof global.formPublico==='function')global.formPublico(id);},parado()?0:230);
  }

  /* ---------- montagem ---------- */
  function htmlPartes(){
    var c=(M.painel&&M.painel.conferencia)||{};
    var bt=function(k,t){return '<button class="pill'+(M.parte===k?' active':'')+'" type="button" data-parte="'+k+'">'+t+'</button>';};
    return bt('geral','Visão geral')+bt('eventos','Eventos')+bt('clientes','Clientes do SAGA')+bt('habilitacoes','Habilitações')+bt('falecidos','Prováveis falecidos'+(c.sem?' ('+num(c.sem)+' a conferir)':''))+bt('abono','Abono e Tema 1.233')+bt('aposir','IR e aposentadoria')+bt('carga','Carga e LGPD');
  }
  function htmlPreparo(){
    var p=M.painel||{};
    if(p.preparado_erro)return '<div class="ms-aviso verm"><b>A última preparação das tabelas do Mapa falhou:</b> '+esc(p.preparado_erro)+'. A tela mostra o que foi preparado antes. O agendador tenta de novo às 3h50; se continuar, aparece em Configurações > Saúde do sistema.</div>';
    if(!p.preparado_em)return '<div class="ms-aviso amar"><b>As tabelas de trabalho do Mapa ainda não foram preparadas</b> (bloco 403). Sem elas, cada consulta conta os ~250 mil eventos na hora e pode passar do tempo da tela. Falta rodar o bloco 403 e depois <code>select public.siape_mapa_preparar();</code> no SQL Editor.</div>';
    return '';
  }
  function desenhar(){
    var pane=$('aba-mapa');if(!pane)return;var p=M.painel||{};
    pane.innerHTML='<div class="ms-aviso"><b>Finalidade (LGPD):</b> '+esc(p.finalidade||'')+'</div>'+htmlPreparo()+
      '<div class="ms-aviso" id="msMsg" hidden></div>'+
      '<div class="ms-partes" id="msPartes" role="group" aria-label="Partes do Mapa">'+htmlPartes()+'</div>'+
      '<div class="ms-corpo" id="msCorpo"></div>';
    $('msPartes').onclick=function(e){var b=e.target.closest('[data-parte]');if(b)trocarParte(b.dataset.parte);};
    pane.onclick=function(e){
      var pr=e.target.closest('[data-produto]');if(pr){e.preventDefault();abrirProduto(pr.dataset.produto);return;}
      var pu=e.target.closest('[data-publico]');if(pu){editarPublico(pu.dataset.publico);return;}
      var ir=e.target.closest('[data-ir-eventos]');if(ir){irParaEventos(JSON.parse(ir.dataset.irEventos));return;}
    };
    desenharParte();
  }
  function trocarParte(k){
    M.parte=k;var ps=$('msPartes');if(ps)ps.querySelectorAll('[data-parte]').forEach(function(b){b.classList.toggle('active',b.dataset.parte===k);});
    desenharParte();
  }
  function desenharParte(){
    var c=$('msCorpo');if(!c)return;
    if(!parado()){c.classList.add('entrando');requestAnimationFrame(function(){requestAnimationFrame(function(){c.classList.remove('entrando');});});}
    if(M.parte==='geral')parteGeral(c);
    else if(M.parte==='eventos')parteLista(c,M.ev);
    else if(M.parte==='clientes')parteClientes(c);
    else if(M.parte==='habilitacoes')parteHab(c);
    else if(M.parte==='falecidos')parteFalecidos(c);
    else if(M.parte==='abono')parteAbono(c);
    else if(M.parte==='aposir')parteAposIr(c);
    else parteCarga(c);
  }

  /* ---------- Visão geral ---------- */
  function opcoesOrgao(atual){return '<option value="">Todos os órgãos</option>'+(((M.painel||{}).orgaos)||[]).map(function(o){return '<option value="'+esc(o.cod)+'"'+(o.cod===atual?' selected':'')+'>'+esc(o.nome)+' ('+num(o.n)+')</option>';}).join('');}
  function opcoesUf(atual){return '<option value="">Toda UF</option>'+(((M.painel||{}).ufs)||[]).map(function(u){return '<option value="'+esc(u)+'"'+(u===atual?' selected':'')+'>'+esc(u)+'</option>';}).join('');}
  function opcoesLista(atual){return '<option value="">Ativos, aposentados e pensionistas</option>'+['S','A','P'].map(function(k){return '<option value="'+k+'"'+(k===atual?' selected':'')+'>'+LISTA[k]+'s</option>';}).join('');}
  function opcoesCliente(atual){return '<option value="">Cliente do SAGA ou não</option><option value="sim"'+(atual==='sim'?' selected':'')+'>Só clientes do SAGA</option><option value="nao"'+(atual==='nao'?' selected':'')+'>Só quem não é cliente</option>';}
  function opcoesTipo(atual,todos){
    return (todos?'<option value="">Todos os eventos de cada pessoa</option>':'')+GRUPOS.map(function(g){return '<optgroup label="'+esc(g[0])+'">'+g[1].map(function(k){return '<option value="'+k+'"'+(k===atual?' selected':'')+'>'+esc(EVT[k])+'</option>';}).join('')+'</optgroup>';}).join('');
  }
  function parteGeral(c){
    var p=M.painel||{},pes=p.pessoas||{},cl=p.clientes||{},tp=p.tipos||{},conf=p.conferencia||{};
    function n(k){return (pes[k]&&pes[k].total)||0;}
    function np(k){return (pes[k]&&pes[k].no_portal)||0;}
    var nums='<div class="ms-nums">'+
      '<div class="ms-num"><b>'+num(n('S')+n('A')+n('P'))+'</b><span>pessoas no Mapa ('+num(np('S')+np('A')+np('P'))+' ainda no Portal)</span></div>'+
      '<div class="ms-num"><b>'+num(n('S'))+'</b><span>ativos</span></div><div class="ms-num"><b>'+num(n('A'))+'</b><span>aposentados</span></div><div class="ms-num"><b>'+num(n('P'))+'</b><span>pensionistas</span></div>'+
      '<button type="button" class="ms-num" data-parte-ir="clientes"><b>'+num(cl.servidor)+'</b><span>fichas do SAGA achadas no Portal</span></button>'+
      '<button type="button" class="ms-num" data-parte-ir="falecidos"><b>'+num(cl.instituidor)+'</b><span>clientes que deixaram pensão (prováveis falecidos)</span>'+(conf.sem?'<small>'+num(conf.sem)+' a conferir</small>':'')+'</button></div>';
    var tipos='<div class="ms-bloco"><h3>Eventos por tipo</h3><p class="sub">Clique para ver a lista. "Em massa" = meses em que a folha inteira mudou de uma vez (ex.: '+esc(exemploMassa())+'): ficam à parte, fora da lista de cada pessoa.</p><div class="ms-nums" style="margin-bottom:0">'+
      GRUPOS.map(function(g){return g[1].map(function(k){var t=tp[k]||{};if(!t.total)return '';
        return '<button type="button" class="ms-num" data-ir-eventos="'+esc(JSON.stringify({eventos:[k]}))+'"><b>'+num((t.total||0)-(t.massa||0))+'</b><span>'+esc(EVT[k])+'</span>'+(t.massa?'<small>+ '+num(t.massa)+' em meses em massa</small>':'')+'</button>';}).join('');}).join('')+'</div></div>';
    c.innerHTML=htmlAlertaTeses()+nums+
      '<div class="ms-bloco"><h3>Eventos por ano e mês</h3><p class="sub">Clique num ano para ver os meses; clique num mês para ver as pessoas.</p>'+
      '<div class="ms-filtros"><select id="msGTipo" aria-label="Evento">'+opcoesTipo(M.g.tipo,false)+'</select><select id="msGOrgao" aria-label="Órgão">'+opcoesOrgao(M.g.orgao)+'</select>'+
      '<select id="msGLista" aria-label="Lista">'+opcoesLista(M.g.lista)+'</select><select id="msGUf" aria-label="UF">'+opcoesUf(M.g.uf)+'</select><select id="msGCli" aria-label="Cliente">'+opcoesCliente(M.g.cliente)+'</select>'+
      (M.g.ano?'<b style="font-size:13px">'+esc(M.g.ano)+', mês a mês</b><button class="btn" type="button" id="msGVoltar">← Todos os anos</button>':'')+'</div>'+
      '<div class="ms-graf" id="msGraf"><div class="ms-vazio">Carregando…</div></div><div class="ms-leg"><span><i style="background:var(--gold)"></i>de cada pessoa</span><span><i style="background:#c98500;opacity:.55"></i>em massa (mudança da folha inteira)</span></div></div>'+
      htmlMassa()+tipos;
    ['msGTipo','msGOrgao','msGLista','msGUf','msGCli'].forEach(function(id){$(id).onchange=function(){var k={msGTipo:'tipo',msGOrgao:'orgao',msGLista:'lista',msGUf:'uf',msGCli:'cliente'}[id];M.g[k]=this.value;if(k!=='tipo')M.g.dados=null;desenharGraf();};});
    var v=$('msGVoltar');if(v)v.onclick=function(){M.g.ano=null;parteGeral(c);};
    c.querySelectorAll('[data-parte-ir]').forEach(function(b){b.onclick=function(){trocarParte(b.dataset.parteIr);};});
    var mt=$('msMassaTab');if(mt)mt.onclick=function(e){var b=e.target.closest('[data-massa]');if(!b)return;var d=b.dataset.massa.split('|');irParaEventos({eventos:[d[1]],mes:+d[0],incluir_massa:true});};
    desenharGraf();
  }
  function exemploMassa(){var m=((M.painel||{}).massa||[])[0];return m?mesTxt(m.mes)+', '+EVT[m.evento]+' '+num(m.n):'04/2026, PSS parou 8.299';}
  function htmlMassa(){
    var ms=(M.painel||{}).massa||[],r=(M.painel||{}).massa_regra||{};
    if(!ms.length)return '';
    return '<div class="ms-bloco"><h3>Meses em massa ('+num(ms.length)+')</h3><p class="sub">Mudança da folha inteira, não de cada pessoa: pelo menos '+num(r.min||500)+' eventos iguais no mês e '+num(r.vezes||10)+' vezes o normal daquele evento. Aposentou, faleceu e pensão nova nunca entram aqui.</p>'+
      '<div class="ms-rolagem" style="max-height:260px;overflow:auto"><table class="ms-tab" id="msMassaTab"><thead><tr><th>Mês</th><th>Evento</th><th>Quantos</th><th></th></tr></thead><tbody>'+
      ms.map(function(m){return '<tr><td class="n" data-r="Mês">'+esc(mesTxt(m.mes))+'</td><td data-r="Evento">'+esc(EVT[m.evento]||m.evento)+'</td><td class="n" data-r="Quantos">'+num(m.n)+'</td><td><button class="btn" type="button" data-massa="'+esc(m.mes+'|'+m.evento)+'">Ver as pessoas</button></td></tr>';}).join('')+
      '</tbody></table></div></div>';
  }
  function htmlAlertaTeses(){
    var al=(M.painel||{}).alerta_teses||[];if(!al.length)return '';
    return '<div class="ms-alerta"><b>Atenção ao público de duas teses de execução.</b> Depois do cruzamento com o Portal, a Base de dados passou a dar quase 4.900 "aptos" em cada uma. O público delas hoje pede só a situação e o ano de ingresso, então vale para qualquer servidor federal do Brasil. Falta dizer de qual título coletivo, órgão e UF é cada execução. Nada foi mudado: confira e ajuste em "Editar público", se for o caso.'+
      al.map(function(t){var pub=t.publico||{},partes=[];
        if(pub.situacoes)partes.push('situação: '+pub.situacoes.join(', '));if(pub.ingresso_ate)partes.push('ingresso até '+pub.ingresso_ate);if(pub.orgaos)partes.push('órgão: '+pub.orgaos.join(', '));if(pub.ufs)partes.push('UF: '+pub.ufs.join(', '));
        return '<div class="linha"><div><b>'+esc(t.nome)+'</b><span class="ms-sub">'+num(t.apto)+' aptos · '+num(t.confirmar)+' a confirmar · '+num(t.tem)+' já têm · público: '+esc(partes.join('; ')||'sem regra')+'</span></div><button class="btn" type="button" data-publico="'+esc(t.produto_id)+'">Editar público</button></div>';}).join('')+'</div>';
  }
  function filtrosGraf(){return {orgao:M.g.orgao,lista:M.g.lista,uf:M.g.uf,cliente:M.g.cliente,sem_temporarios:true};}
  async function desenharGraf(){
    var box=$('msGraf');if(!box)return;
    if(!M.g.dados){
      var meu=++M.pedido;box.classList.add('ms-carregando');
      var r=await sb().rpc('siape_mapa_meses',{p:filtrosGraf()});
      if(meu!==M.pedido)return;box.classList.remove('ms-carregando');
      if(r.error){box.innerHTML='<div class="ms-aviso verm">Não deu para montar o gráfico: '+erro(r.error)+'</div>';return;}
      M.g.dados=r.data||[];
    }
    var tipo=M.g.tipo,dados=M.g.dados.filter(function(d){return d.evento===tipo;}),barras=[];
    if(M.g.ano){
      for(var mm=1;mm<=12;mm++){var chave=+(M.g.ano+String(mm).padStart(2,'0'));var d=dados.filter(function(x){return x.mes===chave;});
        barras.push({rot:String(mm).padStart(2,'0'),chave:chave,ind:d.filter(function(x){return !x.massa;}).reduce(function(s,x){return s+x.n;},0),massa:d.filter(function(x){return x.massa;}).reduce(function(s,x){return s+x.n;},0)});}
    }else{
      var anos={};dados.forEach(function(x){var a=String(x.mes).slice(0,4);if(+a<2013)return;var o=anos[a]||(anos[a]={ind:0,massa:0});if(x.massa)o.massa+=x.n;else o.ind+=x.n;});
      Object.keys(anos).sort().forEach(function(a){barras.push({rot:a,chave:a,ind:anos[a].ind,massa:anos[a].massa});});
    }
    if(!barras.length||!barras.some(function(b){return b.ind||b.massa;})){box.innerHTML='<div class="ms-vazio">Nenhum evento "'+esc(EVT[tipo])+'" com esses filtros'+(M.g.ano?' em '+esc(M.g.ano):'')+'.</div>';return;}
    var W=Math.max(520,barras.length*44),H=220,top=18,base=H-26,max=Math.max.apply(null,barras.map(function(b){return b.ind+b.massa;}))||1,bw=Math.min(30,(W-20)/barras.length-8);
    var svg='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(EVT[tipo])+' por '+(M.g.ano?'mês de '+esc(M.g.ano):'ano')+'">';
    barras.forEach(function(b,i){
      var x=10+i*((W-20)/barras.length)+((W-20)/barras.length-bw)/2,hi=(base-top)*b.ind/max,hm=(base-top)*b.massa/max;
      var titulo=(M.g.ano?b.rot+'/'+M.g.ano:b.rot)+': '+num(b.ind)+' de cada pessoa'+(b.massa?' + '+num(b.massa)+' em massa':'');
      svg+='<g class="ms-col" tabindex="0" role="button" data-col="'+esc(b.chave)+'" aria-label="'+esc(titulo)+'"><title>'+esc(titulo)+'</title>'+
        '<rect x="'+x+'" y="'+top+'" width="'+bw+'" height="'+(base-top)+'" fill="transparent"></rect>'+
        (hi?'<rect data-sg="coluna" x="'+x+'" y="'+(base-hi)+'" width="'+bw+'" height="'+hi+'" rx="3" style="fill:var(--gold)"></rect>':'')+
        (hm?'<rect data-sg-ignorar x="'+x+'" y="'+(base-hi-hm)+'" width="'+bw+'" height="'+hm+'" rx="3" style="fill:#c98500;opacity:.55"></rect>':'')+
        '<text x="'+(x+bw/2)+'" y="'+(base-hi-hm-4)+'" text-anchor="middle">'+num(b.ind+b.massa)+'</text>'+
        '<text x="'+(x+bw/2)+'" y="'+(H-10)+'" text-anchor="middle">'+esc(b.rot)+'</text></g>';
    });
    svg+='</svg>';box.innerHTML=svg;
    function clicar(g){var k=g.dataset.col;if(M.g.ano)irParaEventos({eventos:[tipo],mes:+k,incluir_massa:true,orgao:M.g.orgao,lista:M.g.lista,uf:M.g.uf,cliente:M.g.cliente});else{M.g.ano=k;parteGeral($('msCorpo'));}}
    box.querySelectorAll('[data-col]').forEach(function(g){g.onclick=function(){clicar(g);};g.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();clicar(g);}};});
  }

  /* ---------- lista de eventos (Eventos e Clientes do SAGA) ---------- */
  function estadoLista(chave,f){return {chave:chave,f:Object.assign({eventos:[],orgao:'',lista:'',uf:'',cs:CS().vazio(),de:0,ate:0,mes:0,cliente:'',falecido:false,sem_temporarios:true,incluir_massa:false,busca:'',datas:SD()?SD().vazio():{},pagina:1},f||{}),dados:null,pedido:0};}
  function SD(){return global.SagaServidoresDatas||null;}
  function CS(){return global.SagaCargoSalario;}
  function irParaEventos(f){M.ev=estadoLista('ev',f);trocarParte('eventos');}
  function paramsLista(L,extra){var f=L.f;var p={eventos:f.eventos,orgao:f.orgao,lista:f.lista,uf:f.uf,de:f.de||0,ate:f.ate||0,cliente:f.cliente,falecido:f.falecido,sem_temporarios:f.sem_temporarios,incluir_massa:f.incluir_massa,busca:f.busca,pagina:f.pagina,limite:LIM};if(f.mes)p.mes=f.mes;if(L.csOk)Object.assign(p,CS().params(f.cs));if(SD()&&SD().qtd(f.datas))Object.assign(p,SD().params(f.datas));return Object.assign(p,extra||{});}
  function parteLista(c,L,cabecalho){
    var f=L.f,pre=L.chave;
    c.innerHTML=(cabecalho||'')+'<div class="ms-filtros">'+
      '<input class="ms-busca" id="'+pre+'Busca" type="search" autocomplete="off" placeholder="Nome ou 6 dígitos do CPF" value="'+esc(f.busca)+'" aria-label="Buscar">'+
      '<select id="'+pre+'Tipo" aria-label="Evento">'+opcoesTipo(f.eventos.length===1?f.eventos[0]:'',true)+'</select>'+
      '<select id="'+pre+'Orgao" aria-label="Órgão">'+opcoesOrgao(f.orgao)+'</select>'+
      '<select id="'+pre+'Lista" aria-label="Lista">'+opcoesLista(f.lista)+'</select>'+
      '<select id="'+pre+'Uf" aria-label="UF">'+opcoesUf(f.uf)+'</select>'+
      CS().html(pre,f.cs=CS().arrumar(f.cs))+
      (pre==='cli'?'':'<select id="'+pre+'Cli" aria-label="Cliente">'+opcoesCliente(f.cliente)+'</select>')+
      '<input class="ms-mes" id="'+pre+'De" inputmode="numeric" maxlength="7" placeholder="de mm/aaaa" value="'+esc(mesDeNum(f.de))+'" aria-label="De (mês/ano)">'+
      '<input class="ms-mes" id="'+pre+'Ate" inputmode="numeric" maxlength="7" placeholder="até mm/aaaa" value="'+esc(mesDeNum(f.ate))+'" aria-label="Até (mês/ano)">'+
      '<label class="ms-chk"><input type="checkbox" id="'+pre+'Fal"'+(f.falecido?' checked':'')+'> Só prováveis falecidos</label>'+
      '<label class="ms-chk"><input type="checkbox" id="'+pre+'Temp"'+(f.sem_temporarios?' checked':'')+'> Sem vínculos temporários</label>'+
      '<label class="ms-chk"><input type="checkbox" id="'+pre+'Massa"'+(f.incluir_massa?' checked':'')+'> Incluir meses em massa</label>'+
      '<button class="btn" type="button" id="'+pre+'Limpar">Limpar filtros</button>'+(SD()?SD().html(pre+'Dt',f.datas||(f.datas=SD().vazio())):'')+'</div>'+
      (f.mes?'<div class="ms-aviso">Mostrando só '+esc(mesTxt(f.mes))+'. <button class="btn" type="button" id="'+pre+'TirarMes">Tirar o mês</button></div>':'')+
      '<div class="ms-pag" style="justify-content:flex-start;margin:0 0 8px"><span id="'+pre+'Total"></span><span class="ms-acoes"><button class="btn" type="button" id="'+pre+'Csv">Exportar para a Captação (CSV)</button><button class="btn" type="button" id="'+pre+'Pdf">PDF</button>'+(pre==='ev'?'<button class="btn" type="button" id="'+pre+'Op">Oportunidades por evento</button>':'')+'</span></div>'+
      '<div id="'+pre+'Lista2"><div class="ms-vazio">Carregando…</div></div>';
    var tm=null;function mudou(){f.pagina=1;clearTimeout(tm);tm=setTimeout(function(){carregarLista(L);},350);}
    $(pre+'Busca').oninput=function(){f.busca=this.value.trim();mudou();};
    CS().ligar(pre,f.cs,mudou,function(){return 'federal';});
    $(pre+'Tipo').onchange=function(){f.eventos=this.value?[this.value]:(pre==='cli'?CLI_EVT.slice():[]);mudou();};
    $(pre+'Orgao').onchange=function(){f.orgao=this.value;mudou();};
    $(pre+'Lista').onchange=function(){f.lista=this.value;mudou();};
    $(pre+'Uf').onchange=function(){f.uf=this.value;mudou();};
    if($(pre+'Cli'))$(pre+'Cli').onchange=function(){f.cliente=this.value;mudou();};
    ['De','Ate'].forEach(function(k){$(pre+k).oninput=function(){var v=mesMascara(this.value);if(v!==this.value)this.value=v;var n=mesNum(v);this.style.borderColor=(v.length===7&&!n)?'var(--danger,#d6452d)':'';if(v===''||n){f[k==='De'?'de':'ate']=n;mudou();}};});
    $(pre+'Fal').onchange=function(){f.falecido=this.checked;mudou();};
    $(pre+'Temp').onchange=function(){f.sem_temporarios=this.checked;mudou();};
    $(pre+'Massa').onchange=function(){f.incluir_massa=this.checked;mudou();};
    if(SD())SD().ligar(pre+'Dt',f.datas,mudou);
    $(pre+'Limpar').onclick=function(){var n=pre==='cli'?estadoCli():estadoLista('ev');if(pre==='cli')M.cli=n;else M.ev=n;desenharParte();};
    var tmz=$(pre+'TirarMes');if(tmz)tmz.onclick=function(){f.mes=0;desenharParte();};
    $(pre+'Csv').onclick=function(){exportarCsv(L,this);};
    $(pre+'Pdf').onclick=function(){exportarPdf(L,this);};
    var op=$(pre+'Op');if(op)op.onclick=organizarOportunidades;
    carregarLista(L);
  }
  async function carregarLista(L){
    var pre=L.chave,box=$(pre+'Lista2');if(!box)return;var meu=++L.pedido;box.classList.add('ms-carregando');
    var P=pagDe(pre,function(P){L.f.pagina=P.pagina;carregarLista(L);rolarTopo();});P.pagina=L.f.pagina||1;
    L.csOk=!CS().qtd(L.f.cs)||await CS().pronto();if(meu!==L.pedido)return;
    var extra={};
    var r=await SagaPaginacao.buscarEmPartes(function(off,lim){return sb().rpc('siape_mapa_eventos',{p:paramsLista(L,{pagina:Math.floor(off/lim)+1,limite:lim})}).then(function(x){if(x.error)return x;extra=x.data||{};return {linhas:extra.linhas,total:extra.total};});},
      {offset:P.offset(),quantos:P.quantos(),lote:500,progresso:function(a,t){if(meu===L.pedido&&t>500)box.innerHTML='<div class="sg-pag-carregando">Carregando '+num(a)+' de '+num(t)+'…</div>';}});
    if(meu!==L.pedido)return;box.classList.remove('ms-carregando');
    if(r.error){box.innerHTML='<div class="ms-aviso verm">Não deu para buscar os eventos: '+erro(r.error)+'</div>';$(pre+'Total').textContent='';return;}
    L.dados=Object.assign({},extra,{total:r.total,linhas:r.linhas});P.total(r.total);L.f.pagina=P.pagina;desenharLinhas(L);
    if(!L.csOk)box.insertAdjacentHTML('afterbegin','<div class="ms-aviso amar">'+CS().aviso()+'</div>');
    var temDatas=SD()&&SD().qtd(L.f.datas);
    if(temDatas&&!('datas_preparadas' in L.dados))box.insertAdjacentHTML('afterbegin','<div class="ms-aviso amar"><b>A lista abaixo NÃO está filtrada pelas datas:</b> o filtro por datas e tempo de serviço chega com o bloco 424.</div>');
    else if(temDatas&&L.dados.datas_preparadas===false)box.insertAdjacentHTML('afterbegin','<div class="ms-aviso amar">As datas entram na tabela do Mapa na próxima preparação da noite (3h50). Até lá o filtro por datas não acha ninguém.</div>');
  }
  function htmlPessoa(l){
    return '<b>'+esc(l.nome)+'</b><span class="ms-sub">'+esc(cpfMask(l.cpf6))+' · '+esc(LISTA[l.lista]||l.lista)+(l.no_portal?'':' · fora do Portal')+(l.temporario?' · temporário':'')+'</span>'+
      '<span class="ms-sub">'+esc(l.orgao||'')+(l.uf?' · '+esc(l.uf):'')+'</span>'+(l.cargo?'<span class="ms-sub">'+esc(l.cargo)+'</span>':'')+(l.bruto!=null?'<span class="ms-sub">'+esc(CS().reais(l.bruto))+' bruto'+(l.bruto_mes?' de '+esc(mesTxt(l.bruto_mes)):'')+'</span>':'')+
      (SD()&&SD().curto({ingresso:l.ingresso,tempo_servico:l.tempo_servico,tempo_estimativa:l.lista==='S'&&l.no_portal})?'<span class="ms-sub">'+esc(SD().curto({ingresso:l.ingresso,tempo_servico:l.tempo_servico,tempo_estimativa:l.lista==='S'&&l.no_portal}))+'</span>':'');
  }
  function htmlDetalhe(l){
    var d=l.detalhe||{},p=[];
    if(l.evento==='aposentou'&&d.data)p.push('aposentadoria em '+dataBR(d.data));
    if(l.evento==='pensao_nova'){if(d.inicio)p.push('início '+dataBR(d.inicio));if(d.instituidor||l.instituidor_nome)p.push('servidor: '+(d.instituidor||l.instituidor_nome));if(d.tipo)p.push(d.tipo);}
    if(d.desde)p.push('desde '+mesTxt(d.desde));
    if(d.saiu_mes)p.push('saiu da lista em '+mesTxt(d.saiu_mes));
    if(l.de||l.para)p.push((l.de||'')+(l.de&&l.para?' → ':'')+(l.para||''));
    return p.length?'<span class="ms-sub">'+esc(p.join(' · '))+'</span>':'';
  }
  function htmlClientes(l){
    var cs=l.clientes||[];if(!cs.length)return '<span class="ms-sub">Não é cliente</span>';
    return cs.map(function(k){return '<a href="'+FICHA+'?pessoa_id='+encodeURIComponent(k.pessoa_id)+'">'+esc(k.nome||'Ficha')+'</a><span class="ms-sub">'+esc(k.codigo||'')+(k.papel==='instituidor'?' · deixou esta pensão (provável falecido)':'')+(k.vital==='falecido'?' · ficha: falecido':'')+'</span>';}).join('');
  }
  function desenharLinhas(L){
    var pre=L.chave,box=$(pre+'Lista2'),d=L.dados||{},ls=d.linhas||[];
    var tot=$(pre+'Total');if(tot)tot.innerHTML=num(d.total)+' eventos'+(d.escondidos_massa?' · <span style="color:#c98500">'+num(d.escondidos_massa)+' de meses em massa fora da lista</span>':'');
    if(!ls.length){box.innerHTML='<div class="ms-vazio">Nenhum evento com esses filtros.</div>';return;}
    box.innerHTML='<div class="ms-rolagem"><table class="ms-tab"><thead><tr><th>Mês</th><th>Evento</th><th>Pessoa no Portal</th><th>No SAGA</th><th>Oportunidade</th></tr></thead><tbody>'+
      ls.map(function(l){var cli=(l.clientes||[]).length;
        return '<tr'+(cli?' class="ms-destaque"':'')+'><td class="n" data-r="Mês">'+esc(mesTxt(l.mes))+'</td>'+
          '<td data-r="Evento"><b>'+esc(EVT[l.evento]||l.evento)+'</b>'+(l.massa?' <span class="ms-chip massa">mês em massa</span>':'')+htmlDetalhe(l)+'</td>'+
          '<td data-r="Pessoa">'+htmlPessoa(l)+'</td><td data-r="No SAGA">'+htmlClientes(l)+'</td><td data-r="Oportunidade">'+htmlOportunidade(l)+'</td></tr>';
      }).join('')+'</tbody></table></div>'+
      PAGS[pre].html();
    PAGS[pre].ligar(box);
  }
  function descricao(L){
    var f=L.f,p=[];
    if(f.eventos.length)p.push(f.eventos.map(function(k){return EVT[k];}).join(', '));
    if(f.mes)p.push('mês '+mesTxt(f.mes));
    if(f.orgao){var o=(((M.painel||{}).orgaos)||[]).find(function(x){return x.cod===f.orgao;});p.push('órgão: '+(o?o.nome:f.orgao));}
    if(f.lista)p.push(LISTA[f.lista]+'s');if(f.uf)p.push('UF '+f.uf);if(L.csOk)p=p.concat(CS().descricao(f.cs));
    if(f.cliente)p.push(f.cliente==='sim'?'clientes do SAGA':'não clientes');if(f.falecido)p.push('prováveis falecidos');
    if(f.de)p.push('de '+mesTxt(f.de));if(f.ate)p.push('até '+mesTxt(f.ate));if(f.busca)p.push('busca: '+f.busca);
    if(f.incluir_massa)p.push('com meses em massa');if(!f.sem_temporarios)p.push('com temporários');
    if(SD())p=p.concat(SD().descricao(f.datas));
    return p.join(' · ')||'Sem filtro';
  }
  async function exportarCsv(L,b){
    var txt=b.textContent;b.disabled=true;b.textContent='Exportando…';
    try{
      if(CS().qtd(L.f.cs)&&!(L.csOk=await CS().pronto()))throw new Error('o filtro de cargo e salário não está disponível no banco agora, e o arquivo sairia sem filtrar');
      var r=await sb().rpc('siape_mapa_eventos',{p:paramsLista(L,{pagina:1,limite:MAX_CSV})});
      if(r.error)throw r.error;var d=r.data||{},ls=d.linhas||[];
      if(!ls.length){aviso('Nada para exportar com esses filtros.','amar');return;}
      function c(v){v=String(v==null?'':v);if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';}
      var linhas=[['Nome no Portal','CPF (mascarado)','Situação','Órgão','UF','Cargo','Salário bruto (último mês)','Mês do salário','Evento','Mês','Detalhe','Oportunidade','Teses','Cliente do SAGA','Código','Ingresso no serviço público','Ingresso no órgão','Aposentadoria','Pensão desde','Anos de serviço público (estimativa para ativos)'].map(c).join(';')];
      ls.forEach(function(l){var o=oportunidade(l)||{produtos:[]},cs=l.clientes||[],dt=document.createElement('div');dt.innerHTML=htmlDetalhe(l);
        linhas.push([l.nome,cpfMask(l.cpf6),LISTA[l.lista]||l.lista,l.orgao||'',l.uf||'',l.cargo||'',l.bruto==null?'':Number(l.bruto).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}),l.bruto_mes?mesTxt(l.bruto_mes):'',EVT[l.evento]||l.evento,mesTxt(l.mes),dt.textContent,(o.informativo?'Só informativo. ':'')+(o.texto||''),o.produtos.map(function(p){return p.nome;}).join(' | '),
          cs.map(function(k){return (k.nome||'')+(k.papel==='instituidor'?' (deixou a pensão)':'');}).join(' | '),cs.map(function(k){return k.codigo||'';}).join(' | '),dataBR(l.ingresso),dataBR(l.ingresso_orgao),dataBR(l.aposentadoria),dataBR(l.pensao_inicio),l.tempo_servico==null?'':Math.floor(+l.tempo_servico)].map(c).join(';'));});
      var blob=new Blob(['﻿'+linhas.join('\r\n')],{type:'text/csv;charset=utf-8'});
      var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='mapa-servidores.csv';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);
      if(d.total>ls.length)aviso('Saíram as '+num(ls.length)+' primeiras de '+num(d.total)+' linhas (limite do arquivo). Filtre mais para pegar o resto.','amar');
      var x=await sb().rpc('siape_registrar',{p_resumo:'Mapa dos servidores: exportou CSV ('+ls.length+' linhas; '+descricao(L)+')',p_acao:'consultou',p_depois:{filtros:paramsLista(L,{pagina:1,limite:MAX_CSV}),linhas:ls.length}});
      if(x.error)aviso('O arquivo saiu, mas o registro da exportação falhou: '+erro(x.error),'erro');
    }catch(e){aviso('Não deu para exportar: '+erro(e),'erro');}
    finally{b.disabled=false;b.textContent=txt;}
  }
  async function exportarPdf(L,b){
    b.disabled=true;
    try{
      await carregar('saga_pdf.js','SagaPdf');
      if(CS().qtd(L.f.cs)&&!(L.csOk=await CS().pronto()))throw new Error('o filtro de cargo e salário não está disponível no banco agora, e o arquivo sairia sem filtrar');
      var r=await sb().rpc('siape_mapa_eventos',{p:paramsLista(L,{pagina:1,limite:MAX_PDF})});
      if(r.error)throw r.error;var d=r.data||{},ls=d.linhas||[];
      if(!ls.length){aviso('Nada para pôr no PDF com esses filtros.','amar');return;}
      var h='<div class="kpis"><div class="forte"><span>Eventos</span><b>'+num(d.total)+'</b></div>'+(d.total>ls.length?'<div><span>No documento</span><b>'+num(ls.length)+' primeiros</b></div>':'')+'<div><span>Clientes do SAGA</span><b>'+num(ls.filter(function(l){return (l.clientes||[]).length;}).length)+'</b></div></div>'+
        '<div class="obs">'+esc(descricao(L))+'. CPF mascarado pelo próprio Portal da Transparência. Finalidade: '+esc((M.painel||{}).finalidade||'')+'</div>'+
        '<table class="tab"><thead><tr><th>Mês</th><th>Evento</th><th>Nome</th><th>CPF</th><th>Situação · órgão · cargo</th><th>No SAGA</th><th>Oportunidade</th></tr></thead><tbody>'+
        ls.map(function(l){var o=oportunidade(l)||{produtos:[]};return '<tr><td class="num">'+esc(mesTxt(l.mes))+'</td><td>'+esc(EVT[l.evento]||l.evento)+'</td><td>'+esc(l.nome)+'</td><td class="num">'+esc(cpfMask(l.cpf6))+'</td><td>'+esc((LISTA[l.lista]||'')+' · '+(l.orgao||'')+(l.cargo?' · '+l.cargo:'')+(l.bruto!=null?' · '+CS().reais(l.bruto):''))+'</td><td>'+esc((l.clientes||[]).map(function(k){return k.codigo||k.nome;}).join(', '))+'</td><td>'+esc(o.produtos.map(function(p){return p.nome;}).join(', ')||(o.texto||''))+'</td></tr>';}).join('')+'</tbody></table>';
      SagaPdf.imprimir({titulo:'Mapa dos servidores',subtitulo:'Portal da Transparência (SIAPE) · '+num(d.total)+' eventos',arquivo:'mapa-servidores',paisagem:true,paginas:[h]});
      sb().rpc('siape_registrar',{p_resumo:'Mapa dos servidores: gerou PDF ('+ls.length+' linhas; '+descricao(L)+')',p_acao:'consultou'}).then(function(x){if(x.error)aviso('O PDF saiu, mas o registro falhou: '+erro(x.error),'erro');});
    }catch(e){aviso('Não deu para montar o PDF: '+erro(e),'erro');}
    finally{b.disabled=false;}
  }

  /* ---------- Clientes do SAGA ---------- */
  function estadoCli(){var d=new Date();d.setMonth(d.getMonth()-24);return estadoLista('cli',{cliente:'sim',eventos:CLI_EVT.slice(),de:+(d.getFullYear()+String(d.getMonth()+1).padStart(2,'0'))});}
  async function parteClientes(c){
    if(!M.cli)M.cli=estadoCli();
    var cab='<div class="ms-bloco"><h3>Clientes do SAGA com evento no Portal</h3><p class="sub">Fichas do SAGA achadas no Portal com certeza (nome completo + 6 dígitos do CPF) que tiveram um evento. Faleceu e deixou pensão = habilitação dos herdeiros; aposentou = abono de permanência, Tema 1.233, férias e licença-prêmio; PSS ou IR que parou = conferir (aposentado por invalidez ou incapacidade: parte "IR e aposentadoria"). Sem os meses em massa.</p><div class="ms-nums" id="cliNums" style="margin-bottom:0"><div class="ms-vazio">Carregando…</div></div></div>';
    parteLista(c,M.cli,cab);
    var r=await sb().rpc('siape_mapa_clientes_resumo',{p_meses:12});var box=$('cliNums');if(!box)return;
    if(r.error){box.innerHTML='<div class="ms-aviso verm">Não deu para contar: '+erro(r.error)+'</div>';return;}
    var pe=(r.data&&r.data.por_evento)||{},de=r.data&&r.data.de;
    box.innerHTML=CLI_EVT.map(function(k){return '<button type="button" class="ms-num" data-cli-ev="'+k+'"><b>'+num(pe[k])+'</b><span>'+esc(EVT[k])+'</span><small style="color:var(--muted)">clientes desde '+esc(mesTxt(de))+'</small></button>';}).join('');
    box.onclick=function(e){var b=e.target.closest('[data-cli-ev]');if(!b)return;M.cli.f.eventos=[b.dataset.cliEv];M.cli.f.de=de;M.cli.f.pagina=1;parteClientes($('msCorpo'));};
  }

  /* ---------- Habilitações (25/12/2026, Dr. Victor; bloco 696): quem faleceu no Portal × processos achados no DJEN ----------
     Nada é gravado em ficha nem em processo: cada achado espera "É dessa pessoa" ou "Não é". Filho que perde a pensão (idade) e
     quem continua na folha ficam fora da lista (regra no banco, hab_carregar). */
  var HAB0={ver:'conferir',motivo:'',cliente:'',nivel:'',grupo:'',requisitorio:'',desde:'',busca:'',pagina:1};
  M.hab=Object.assign({},HAB0);
  var HAB_MOT={servidor_faleceu:'Servidor falecido, deixou pensão',pensionista:'Pensionista saiu da folha (provável falecimento)',aposentado_saiu:'Aposentado saiu da folha, sem pensão conhecida'};
  var HAB_NIV={seguro:['CPF confere','#2e9d62'],forte:['Nome igual, crédito contra a Fazenda','#3f7fd0'],conferir:['Conferir com cuidado','#c98500']};
  // 26/12 (Dr. Victor: "focar nos maiores salários"; bloco 704): grupo da carreira, tese provável e o que a publicação diz do requisitório
  var HAB_GRUPOS=[['','Todas as carreiras'],['foco','PF, PRF, Receita e INSS'],['pf','Polícia Federal'],['prf','Polícia Rodoviária Federal'],['receita','Receita Federal'],['inss','INSS'],['professores','Professores federais'],['auditores','Auditores do Trabalho e Agropecuários'],['procuradores','Procuradores e advogados públicos'],['medicos','Médicos'],['gestao','Gestão, CGU e Tesouro'],['diplomacia','Diplomatas'],['outros','Outros']];
  var HAB_REQ={eliminacao:'edital de eliminação: processo antigo arquivado',expedido:'requisitório já expedido',cita:'a publicação fala em requisitório',sem_sinal:'sem sinal de requisitório'};
  function habP(F){var p={ver:F.ver};if(F.motivo)p.motivo=F.motivo;if(F.cliente)p.cliente=F.cliente;if(F.ver==='conferir'&&F.nivel)p.nivel=F.nivel;if(F.grupo)p.grupo=F.grupo;if(F.requisitorio)p.requisitorio=F.requisitorio;if(mesNum(F.desde))p.desde=mesNum(F.desde);if(F.busca)p.busca=F.busca;return p;}
  function parteHab(c){
    var F=M.hab,op=function(l,a){return l.map(function(o){return '<option value="'+o[0]+'"'+(o[0]===a?' selected':'')+'>'+esc(o[1])+'</option>';}).join('');};
    c.innerHTML='<div class="ms-bloco"><h3>Habilitações: quem faleceu e pode ter processo</h3><p class="sub">Servidores, aposentados e pensionistas que saíram da folha por provável falecimento. Toda noite o robô procura o nome de cada um no Diário de Justiça (só Justiça Federal). O que ele acha é pista: pode ser homônimo. Confira antes de qualquer contato com a família.</p>'+
      '<div class="ms-nums" id="habNums"></div><div id="habRobo"></div>'+
      '<div class="ms-partes" id="habVer" role="group" aria-label="O que mostrar">'+[['conferir','Processos a conferir'],['confirmados','Confirmados'],['fila','Na fila da busca'],['sem','Sem processo achado'],['todos','Todas as pessoas']].map(function(o){return '<button type="button" class="pill'+(F.ver===o[0]?' active':'')+'" data-hver="'+o[0]+'">'+o[1]+'</button>';}).join('')+'</div>'+
      '<div class="ms-filtros"><input class="ms-busca" id="habBusca" type="search" autocomplete="off" placeholder="Nome do falecido ou da pensionista" aria-label="Buscar" value="'+esc(F.busca)+'">'+
      '<select id="habMotivo" aria-label="O que aconteceu">'+op([['','Todos os casos'],['servidor_faleceu','Servidor falecido com pensão'],['pensionista','Pensionista que saiu da folha'],['aposentado_saiu','Aposentado que saiu da folha']],F.motivo)+'</select>'+
      '<select id="habCliente" aria-label="Cliente do SAGA">'+op([['','Cliente do SAGA ou não'],['sim','Só clientes do SAGA'],['nao','Só quem não é cliente']],F.cliente)+'</select>'+
      '<select id="habNivel" aria-label="Certeza"'+(F.ver==='conferir'?'':' hidden')+'>'+op([['','Qualquer certeza'],['seguro','CPF confere'],['forte','Nome igual, crédito contra a Fazenda'],['conferir','Conferir com cuidado']],F.nivel)+'</select>'+
      '<select id="habGrupo" aria-label="Carreira">'+op(HAB_GRUPOS,F.grupo)+'</select>'+
      '<select id="habReq" aria-label="Requisitório">'+op([['','Com ou sem requisitório'],['sem_sinal','Sem sinal de requisitório'],['cita','Publicação fala em requisitório'],['expedido','Requisitório já expedido'],['eliminacao','Edital de eliminação (arquivado)']],F.requisitorio)+'</select>'+
      '<label class="ms-chk">Desde <input class="ms-mes" id="habDesde" inputmode="numeric" placeholder="mm/aaaa" maxlength="7" value="'+esc(F.desde)+'"></label>'+
      '<button class="btn" type="button" id="habLimpar">Limpar filtros</button></div>'+
      '<div id="habLista"><div class="ms-vazio">Carregando…</div></div></div>';
    function mudou(){F.pagina=1;carregarHab();}
    $('habVer').onclick=function(e){var b=e.target.closest('[data-hver]');if(!b)return;F.ver=b.dataset.hver;this.querySelectorAll('[data-hver]').forEach(function(x){x.classList.toggle('active',x===b);});$('habNivel').hidden=F.ver!=='conferir';mudou();};
    var tm=null;$('habBusca').oninput=function(){F.busca=this.value.trim();clearTimeout(tm);tm=setTimeout(mudou,350);};
    $('habMotivo').onchange=function(){F.motivo=this.value;mudou();};$('habCliente').onchange=function(){F.cliente=this.value;mudou();};$('habNivel').onchange=function(){F.nivel=this.value;mudou();};
    $('habGrupo').onchange=function(){F.grupo=this.value;mudou();};$('habReq').onchange=function(){F.requisitorio=this.value;mudou();};
    $('habDesde').oninput=function(){this.value=mesMascara(this.value);F.desde=this.value;if(!this.value||mesNum(this.value)){clearTimeout(tm);tm=setTimeout(mudou,350);}};
    $('habLimpar').onclick=function(){Object.assign(M.hab,HAB0);parteHab(c);};
    $('habLista').onclick=cliqueHab;$('habRobo').onclick=roboHab;
    carregarHab();
  }
  async function carregarHab(){
    var F=M.hab,box=$('habLista');if(!box)return;var meu=++M.pedido,cab=null;box.classList.add('ms-carregando');
    var P=pagDe('hab',function(P){M.hab.pagina=P.pagina;carregarHab();rolarTopo();});P.pagina=F.pagina||1;
    var r=await SagaPaginacao.buscarEmPartes(function(off,lim){return sb().rpc('hab_painel',{p:Object.assign(habP(F),{offset:off,limite:lim,numeros:!cab})}).then(function(x){if(x.error)return x;if((x.data||{}).numeros)cab=x.data;return {linhas:(x.data||{}).linhas,total:(x.data||{}).total};});},
      {offset:P.offset(),quantos:P.quantos(),lote:200});
    if(meu!==M.pedido||!$('habLista'))return;box=$('habLista');box.classList.remove('ms-carregando');
    if(r.error){box.innerHTML='<div class="ms-aviso verm">Não deu para abrir as habilitações: '+erro(r.error)+'</div>';return;}
    if(cab)numerosHab(cab);
    P.total(r.total);F.pagina=P.pagina;var ls=r.linhas||[];
    if(!ls.length){box.innerHTML='<div class="ms-vazio">'+(F.ver==='conferir'?'Nenhum processo a conferir com esses filtros. O robô procura todas as noites.':'Ninguém com esses filtros.')+'</div>';return;}
    box.innerHTML=ls.map(htmlHab).join('')+P.html();P.ligar(box);
  }
  function numerosHab(d){
    var n=d.numeros||{},r=d.robo||{};
    var bl=function(v,t,sub){return '<div class="ms-num"><b>'+num(v)+'</b><span>'+t+'</span>'+(sub?'<small>'+sub+'</small>':'')+'</div>';};
    $('habNums').innerHTML=bl(n.pessoas,'pessoas na lista',num(n.clientes)+' já são clientes')+bl(n.servidor_faleceu,'servidores falecidos com pensão')+bl(n.pensionista,'pensionistas que saíram da folha')+bl(n.aposentado_saiu,'aposentados que saíram da folha')+
      bl(n.buscadas,'nomes já procurados',num(n.fila)+' na fila')+bl(n.conferir,'processos a conferir',num(n.seguros)+' com CPF que confere')+bl(n.confirmados,'processos confirmados');
    var av=!r.ativo?['amar','A busca de processos está <b>desligada</b>.']:r.pausa?['amar','O Diário de Justiça pediu para esperar (erro 429: pedidos demais). O robô volta sozinho às '+esc(dataHora(r.pausa).slice(-5))+'.']:
      r.erro?['amar','Última falha da busca: '+esc(r.erro)+', em '+esc(dataHora(r.erro_em))+'. O robô tenta de novo sozinho.']:['','Busca ligada, das 22h às 6h. Nas últimas 24 horas procurou '+num(r.noite)+' nome(s). Última rodada: '+esc(dataHora(r.ultima)||'ainda não rodou')+'.'];
    $('habRobo').innerHTML='<div class="ms-aviso hab-robo '+av[0]+'"><span>'+av[1]+(n.erro?' '+num(n.erro)+' nome(s) falharam 3 vezes seguidas.':'')+'</span><button class="btn" type="button" data-hrobo="'+(r.ativo?0:1)+'">'+(r.ativo?'Desligar a busca':'Ligar a busca')+'</button></div>';
  }
  async function roboHab(e){
    var b=e.target.closest('[data-hrobo]');if(!b)return;b.disabled=true;
    var r=await sb().rpc('hab_robo_ligar',{p_ligar:b.dataset.hrobo==='1'});
    if(r.error){aviso('Não deu para mudar o robô: '+erro(r.error),'erro');b.disabled=false;return;}
    carregarHab();
  }
  function cnjTxt(v){v=String(v||'');return v.length===20?v.slice(0,7)+'-'+v.slice(7,9)+'.'+v.slice(9,13)+'.'+v.slice(13,14)+'.'+v.slice(14,16)+'.'+v.slice(16):v;}
  function htmlHab(l){
    var ps=l.pensionistas||[],ac=l.achados||[],cop=global.sagaIconeCopiar?global.sagaIconeCopiar(l.nome,'Nome'):'';
    return '<article class="hab-card" data-hab="'+esc(l.id)+'"><div class="hab-cab"><h4>'+esc(l.nome)+cop+'</h4><div>'+
      (l.pessoa_id?'<a class="ms-chip cli" href="'+FICHA+'?pessoa_id='+encodeURIComponent(l.pessoa_id)+'">Cliente '+esc(l.codigo||'')+' ↗</a>':'')+
      (l.homonimos?'<span class="ms-chip massa">'+num(l.homonimos)+' com o mesmo nome</span>':'')+'</div></div>'+
      '<span class="ms-sub"><b>'+esc(HAB_MOT[l.motivo]||'')+'</b>'+(l.mes?' · '+esc(mesTxt(l.mes)):'')+' · CPF '+esc(cpfMask(l.cpf6))+'</span>'+
      '<span class="ms-sub">'+esc([l.orgao,l.cargo].filter(Boolean).join(' · '))+'</span>'+
      ((l.teses||[]).length?'<span class="ms-sub"><b>Tese provável:</b> '+esc(l.teses.join(', '))+' (pela carreira; confira os documentos)</span>':'')+
      (ps.length?'<div class="hab-pens"><b>Quem ficou com a pensão:</b> '+ps.map(function(p){return '<span>'+esc(p.nome)+(global.sagaIconeCopiar?global.sagaIconeCopiar(p.nome,'Nome'):'')+' <small>'+esc([p.tipo,p.inicio?'desde '+dataBR(p.inicio):'',p.no_portal?'':'já fora da folha'].filter(Boolean).join(' · '))+'</small></span>';}).join('')+'</div>':'')+
      (ac.length?ac.map(htmlAchadoHab).join(''):'<span class="ms-sub">'+(l.situacao==='feito'?'Procurado em '+esc(dataHora(l.buscado_em))+': nenhum processo achado.':l.situacao==='erro'?'<span class="amar">A busca falhou 3 vezes: '+esc(l.erro||'')+'</span>':'Ainda não procurado: está na fila da noite.'+(l.erro?' Última falha: '+esc(l.erro)+'.':''))+'</span>')+'</article>';
  }
  function htmlAchadoHab(h){
    var nv=HAB_NIV[h.nivel]||HAB_NIV.conferir,url=global.sagaUrlSegura?global.sagaUrlSegura(h.link):'',ic='';
    try{ic=global.SagaTribunais?global.SagaTribunais.icone(h.numero,{copiar:true}):'';}catch(e){}
    return '<div class="hab-proc'+(h.decisao==='nao'?' fora':'')+'"><div class="hab-num"><b>'+esc(cnjTxt(h.numero))+'</b>'+ic+'<span class="ms-chip" style="--c:'+nv[1]+'"><i></i>'+nv[0]+'</span>'+
      (h.habilitacao?'<span class="ms-chip massa" title="A publicação fala em óbito, herdeiros ou habilitação">fala em óbito ou habilitação</span>':'')+(HAB_REQ[h.requisitorio]?'<span class="ms-chip" title="'+(h.requisitorio==='eliminacao'?'O tribunal avisou que vai eliminar o processo antigo e já arquivado; não é crédito novo. Os autos é que confirmam':'Pela classe e pelo trecho da publicação; os autos é que confirmam')+'">'+HAB_REQ[h.requisitorio]+'</span>':'')+(h.no_saga?'<span class="ms-chip cli">já está no SAGA'+(h.saga_codigo?': '+esc(h.saga_codigo):'')+'</span>':'')+'</div>'+
      '<span class="ms-sub">'+esc([h.tribunal,h.classe,h.orgao].filter(Boolean).join(' · '))+'</span><span class="ms-sub">'+num(h.publicacoes)+' publicação(ões), a última em '+esc(dataBR(h.data))+(h.autores>1?' · '+num(h.autores)+' autores no processo':'')+(url?' · <a href="'+esc(url)+'" target="_blank" rel="noopener">abrir a publicação ↗</a>':'')+'</span>'+
      '<span class="ms-sub">'+esc(h.motivo||'')+'</span>'+(h.trecho?'<details><summary>Ver o trecho da publicação</summary><p>'+esc(h.trecho)+'</p></details>':'')+
      '<div class="hab-botoes">'+(h.decisao?'<span class="ms-sub">'+(h.decisao==='confirmado'?'Confirmado':'Descartado'+(h.motivo_nao?': '+esc(h.motivo_nao):''))+' em '+esc(dataHora(h.decidido_em))+'</span><button class="btn" type="button" data-hdec="desfazer" data-hid="'+esc(h.id)+'">Desfazer</button>':
        '<button class="btn btn-ouro" type="button" data-hdec="confirmado" data-hid="'+esc(h.id)+'">É dessa pessoa</button><button class="btn" type="button" data-hdec="nao" data-hid="'+esc(h.id)+'">Não é</button>')+'</div></div>';
  }
  async function cliqueHab(e){
    var b=e.target.closest('[data-hdec]');if(!b)return;var d=b.dataset.hdec,m=null;
    if(d==='nao'){m=await global.sagaPerguntar('Não é dessa pessoa','O processo sai da lista, mas fica guardado.',{rotulo:'Motivo (opcional)',dica:'Ex.: CPF diferente nos autos',botao:'Descartar'});if(m===null)return;}
    b.disabled=true;var r=await sb().rpc('hab_decidir',{p_achado:Number(b.dataset.hid),p_decisao:d,p_motivo:m||null});
    if(r.error){aviso('Não deu para gravar: '+erro(r.error),'erro');b.disabled=false;return;}
    aviso(d==='confirmado'?'Processo confirmado. Está em "Confirmados".':d==='nao'?'Processo descartado.':'Decisão desfeita.');carregarHab();
  }

  /* ---------- Prováveis falecidos ---------- */
  function opcoesConf(){return ((M.painel&&M.painel.conferencia&&M.painel.conferencia.opcoes)||[]);}
  function confPorId(id){return opcoesConf().find(function(o){return o.id===id;});}
  function parteFalecidos(c){
    var F=M.fal,cf=(M.painel&&M.painel.conferencia)||{};
    function chip(k,t,n){return '<button type="button" class="pill'+(F.situacao===k?' active':'')+'" data-fsit="'+esc(k)+'">'+esc(t)+' ('+num(n)+')</button>';}
    c.innerHTML='<div class="ms-bloco"><h3>Prováveis falecidos</h3><p class="sub">Fichas do SAGA cujo nome e 6 dígitos do CPF aparecem como <b>servidor que deixou pensão</b> no Portal. Pode ser homônimo com CPF parecido: confira antes de qualquer contato. "Falecimento confirmado" pode marcar a ficha como falecida (só com a caixinha marcada).</p>'+
      '<div class="ms-partes" id="falSit">'+chip('sem','Ainda não conferidos',cf.sem)+chip('','Todos',(M.painel&&M.painel.clientes&&M.painel.clientes.instituidor)||0)+opcoesConf().filter(function(o){return o.ativo||o.qtd;}).map(function(o){return chip(o.id,o.nome,o.qtd);}).join('')+'</div>'+
      '<div class="ms-filtros"><input class="ms-busca" id="falBusca" type="search" autocomplete="off" placeholder="Nome ou código VMM" value="'+esc(F.busca)+'" aria-label="Buscar"><button class="btn" type="button" id="falOrg">Organizar situações</button><button class="btn" type="button" id="falCsv">Exportar (CSV)</button></div>'+
      '<div class="ms-selbar" id="falSel"></div><div id="falLista"><div class="ms-vazio">Carregando…</div></div></div>';
    $('falSit').onclick=function(e){var b=e.target.closest('[data-fsit]');if(!b)return;F.situacao=b.dataset.fsit;F.pagina=1;F.sel={};parteFalecidos(c);};
    var tm=null;$('falBusca').oninput=function(){F.busca=this.value.trim();F.pagina=1;clearTimeout(tm);tm=setTimeout(carregarFal,350);};
    $('falOrg').onclick=organizarSituacoes;$('falCsv').onclick=function(){exportarFal(this);};
    desenharSelFal();carregarFal();
  }
  async function carregarFal(){
    var F=M.fal,box=$('falLista');if(!box)return;var meu=++M.pedido;box.classList.add('ms-carregando');
    var P=pagDe('fal',function(P){M.fal.pagina=P.pagina;carregarFal();rolarTopo();});P.pagina=F.pagina||1;
    var r=await SagaPaginacao.buscarEmPartes(function(off,lim){return sb().rpc('siape_falecidos_listar',{p:{situacao:F.situacao,busca:F.busca,pagina:Math.floor(off/lim)+1,limite:lim}}).then(function(x){return x.error?x:{linhas:(x.data||{}).linhas,total:(x.data||{}).total};});},
      {offset:P.offset(),quantos:P.quantos(),lote:500});
    if(meu!==M.pedido)return;box.classList.remove('ms-carregando');
    if(r.error){box.innerHTML='<div class="ms-aviso verm">Não deu para buscar os prováveis falecidos: '+erro(r.error)+'</div>';return;}
    F.dados={total:r.total,linhas:r.linhas};P.total(r.total);F.pagina=P.pagina;desenharFal();
  }
  function desenharFal(){
    var F=M.fal,box=$('falLista'),d=F.dados||{},ls=d.linhas||[];if(!box)return;
    if(!ls.length){box.innerHTML='<div class="ms-vazio">Nenhuma ficha nesta situação.</div>';desenharSelFal();return;}
    var todos=ls.every(function(l){return F.sel[l.pessoa_id];});
    box.innerHTML='<div class="ms-rolagem"><table class="ms-tab"><thead><tr><th><input type="checkbox" id="falTodos" aria-label="Escolher todos desta página"'+(todos?' checked':'')+'></th><th>Ficha no SAGA</th><th>Pensão no Portal</th><th>Conferência</th></tr></thead><tbody>'+
      ls.map(function(l){var o=confPorId(l.situacao_id);
        return '<tr><td><input type="checkbox" data-fsel="'+esc(l.pessoa_id)+'" aria-label="Escolher '+esc(l.nome)+'"'+(F.sel[l.pessoa_id]?' checked':'')+'></td>'+
          '<td data-r="Ficha"><a href="'+FICHA+'?pessoa_id='+encodeURIComponent(l.pessoa_id)+'">'+esc(l.nome)+'</a><span class="ms-sub">'+esc(l.codigo||'')+' · '+num(l.processos)+' processo(s)'+(l.situacao_vital==='falecido'?' · ficha: falecido':'')+(l.data_falecimento?' em '+esc(dataBR(l.data_falecimento)):'')+'</span></td>'+
          '<td data-r="Pensão">'+(l.pensoes||[]).map(function(p){return '<span class="ms-sub"><b style="color:var(--text)">'+esc(p.pensionista)+'</b> · '+esc(cpfMask(p.cpf6))+' · '+esc(p.orgao||'')+(p.inicio?' · desde '+esc(dataBR(p.inicio)):'')+(p.tipo?' · '+esc(p.tipo):'')+(p.no_portal?'':' · <span class="amar">pensão já fora do Portal</span>')+'</span>';}).join('')+'</td>'+
          '<td data-r="Conferência">'+(o?'<span class="ms-chip" style="--c:'+cor(o.cor)+'"><i></i>'+esc(o.nome)+'</span>':'<span class="ms-sub amar">não conferido</span>')+(l.obs?'<span class="ms-sub">'+esc(l.obs)+'</span>':'')+(l.conferido_em?'<span class="ms-sub">'+esc(l.conferido_por||'')+' · '+esc(dataHora(l.conferido_em))+'</span>':'')+'</td></tr>';
      }).join('')+'</tbody></table></div>'+
      PAGS.fal.html();PAGS.fal.ligar(box);
    box.querySelectorAll('[data-fsel]').forEach(function(ch){ch.onchange=function(){if(ch.checked)F.sel[ch.dataset.fsel]=1;else delete F.sel[ch.dataset.fsel];desenharSelFal();};});
    $('falTodos').onchange=function(){var ch=this.checked;ls.forEach(function(l){if(ch)F.sel[l.pessoa_id]=1;else delete F.sel[l.pessoa_id];});desenharFal();};
    desenharSelFal();
  }
  function desenharSelFal(){
    var bar=$('falSel');if(!bar)return;var F=M.fal,n=Object.keys(F.sel).length;
    bar.innerHTML=n?'<b>'+num(n)+' escolhidas</b><select id="falAplicarSit" aria-label="Situação"><option value="">Escolha a situação…</option>'+opcoesConf().filter(function(o){return o.ativo;}).map(function(o){return '<option value="'+esc(o.id)+'" data-acao="'+esc(o.acao||'')+'">'+esc(o.nome)+'</option>';}).join('')+'</select>'+
      '<input type="text" id="falObs" maxlength="300" placeholder="Observação (opcional)" aria-label="Observação"><label class="ms-chk" id="falMarcarL" hidden><input type="checkbox" id="falMarcar"> marcar a ficha como falecida</label>'+
      '<button class="btn btn-ouro" type="button" id="falAplicar">Aplicar</button><button class="btn" type="button" id="falLimparSel">Limpar escolha</button>'
      :'<span class="ms-sub" style="display:inline">Escolha fichas na lista para marcar a conferência.</span>';
    if(!n)return;
    $('falAplicarSit').onchange=function(){var o=this.selectedOptions[0];$('falMarcarL').hidden=!(o&&o.dataset.acao==='falecido');};
    $('falLimparSel').onclick=function(){F.sel={};desenharFal();};
    $('falAplicar').onclick=async function(){
      var sit=$('falAplicarSit').value,b=this;if(!sit){aviso('Escolha a situação antes de aplicar.','amar');return;}
      b.disabled=true;b.textContent='Aplicando…';
      var r=await sb().rpc('siape_conferir',{p_pessoas:Object.keys(F.sel),p_situacao:sit,p_obs:$('falObs').value||null,p_marcar_ficha:!!($('falMarcar')&&$('falMarcar').checked&&!$('falMarcarL').hidden)});
      if(r.error){aviso('Não deu para marcar a conferência: '+erro(r.error),'erro');b.disabled=false;b.textContent='Aplicar';return;}
      var d=r.data||{},o=confPorId(sit);aviso(num(d.conferidas)+' ficha(s) marcadas como <b>'+esc(o?o.nome:'')+'</b>'+(d.fichas_falecido?'; '+num(d.fichas_falecido)+' ficha(s) agora com "falecido"':'')+'.');
      F.sel={};await recarregarPainel();if(M.parte==='falecidos')parteFalecidos($('msCorpo'));
    };
  }
  async function exportarFal(b){
    b.disabled=true;
    try{
      var F=M.fal,r=await sb().rpc('siape_falecidos_listar',{p:{situacao:F.situacao,busca:F.busca,pagina:1,limite:5000}});
      if(r.error)throw r.error;var ls=(r.data&&r.data.linhas)||[];if(!ls.length){aviso('Nada para exportar.','amar');return;}
      function c(v){v=String(v==null?'':v);if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';}
      var out=[['Ficha','Código','Processos','Pensionista no Portal','CPF do pensionista (mascarado)','Órgão','Pensão desde','Conferência','Observação'].map(c).join(';')];
      ls.forEach(function(l){var o=confPorId(l.situacao_id);(l.pensoes||[{}]).forEach(function(p){out.push([l.nome,l.codigo||'',l.processos,p.pensionista||'',cpfMask(p.cpf6),p.orgao||'',dataBR(p.inicio),o?o.nome:'não conferido',l.obs||''].map(c).join(';'));});});
      var blob=new Blob(['﻿'+out.join('\r\n')],{type:'text/csv;charset=utf-8'});var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='mapa-provaveis-falecidos.csv';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);
      var x=await sb().rpc('siape_registrar',{p_resumo:'Mapa dos servidores: exportou CSV dos prováveis falecidos ('+ls.length+' fichas)',p_acao:'consultou'});
      if(x.error)aviso('O arquivo saiu, mas o registro falhou: '+erro(x.error),'erro');
    }catch(e){aviso('Não deu para exportar: '+erro(e),'erro');}
    finally{b.disabled=false;}
  }

  /* ---------- janelas: situações da conferência e oportunidades ---------- */
  function janela(largo){
    var mo=$('moMapa');
    if(!mo){mo=document.createElement('div');mo.className='mo';mo.id='moMapa';mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-label','Mapa dos servidores');
      mo.innerHTML='<div class="md" id="mdMapa"></div>';document.body.appendChild(mo);
      mo.addEventListener('click',function(e){if(e.target===mo||e.target.closest('[data-fechar-mapa]'))fecharJanela();});
      document.addEventListener('keydown',function(e){if(e.key==='Escape'&&mo.classList.contains('aberto'))fecharJanela();});}
    $('mdMapa').className='md'+(largo?' largo':' estreito');
    return mo;
  }
  function fecharJanela(){var mo=$('moMapa');if(mo)mo.classList.remove('aberto');}
  function organizarSituacoes(){
    var mo=janela(false),os=opcoesConf().slice();
    $('mdMapa').innerHTML='<div class="md-cab"><div><h2>Situações da conferência</h2><p>Renomear, cor, ordem e tirar da lista (as fichas já marcadas guardam a situação). "A conferir" e "Falecimento confirmado" são do sistema: podem ser renomeadas, mas não saem.</p></div><button class="md-x" type="button" data-fechar-mapa aria-label="Fechar">✕</button></div>'+
      '<div class="md-corpo"><div id="msmLinhas">'+os.map(function(o,i){
        return '<div class="ms-mlin'+(o.ativo?'':' fora')+'" data-id="'+esc(o.id)+'"><input type="color" value="'+esc(/^#[0-9a-f]{6}$/i.test(o.cor)?o.cor:'#8a94a6')+'" aria-label="Cor"><input type="text" maxlength="60" value="'+esc(o.nome)+'" aria-label="Nome">'+
          '<button class="btn" type="button" data-sobe'+(i===0?' disabled':'')+' aria-label="Subir">▲</button><button class="btn" type="button" data-desce'+(i===os.length-1?' disabled':'')+' aria-label="Descer">▼</button>'+
          '<button class="btn" type="button" data-salvar>Salvar</button>'+(o.acao?'':'<button class="btn" type="button" data-ativo="'+(o.ativo?'0':'1')+'">'+(o.ativo?'Tirar da lista':'Voltar')+'</button>')+'</div>';
      }).join('')+'</div><div class="ms-mlin"><input type="color" id="msmNovaCor" value="#8a94a6" aria-label="Cor da nova situação"><input type="text" id="msmNova" maxlength="60" placeholder="Nova situação" aria-label="Nova situação"><button class="btn btn-ouro" type="button" id="msmCriar">+ Criar</button></div><div class="ms-merro" id="msmErro"></div></div>';
    mo.classList.add('aberto');
    function falhou(e){$('msmErro').textContent='Não deu para salvar: '+(global.sagaErroBanco?global.sagaErroBanco(e):(e.message||e));}
    async function depois(){await recarregarPainel();organizarSituacoes();if(M.parte==='falecidos')parteFalecidos($('msCorpo'));}
    $('msmCriar').onclick=async function(){var n=$('msmNova').value.trim();if(!n){$('msmErro').textContent='Escreva o nome da nova situação.';return;}
      var r=await sb().rpc('siape_conf_opcao_salvar',{p_id:null,p_nome:n,p_cor:$('msmNovaCor').value,p_ativo:true});if(r.error)return falhou(r.error);depois();};
    $('msmLinhas').onclick=async function(e){var lin=e.target.closest('[data-id]');if(!lin)return;var id=lin.dataset.id,o=os.find(function(x){return x.id===id;});
      var nome=lin.querySelector('input[type=text]').value,c=lin.querySelector('input[type=color]').value,r;
      if(e.target.closest('[data-salvar]'))r=await sb().rpc('siape_conf_opcao_salvar',{p_id:id,p_nome:nome,p_cor:c,p_ativo:o.ativo});
      else if(e.target.closest('[data-ativo]'))r=await sb().rpc('siape_conf_opcao_salvar',{p_id:id,p_nome:nome,p_cor:c,p_ativo:e.target.dataset.ativo==='1'});
      else if(e.target.closest('[data-sobe]')||e.target.closest('[data-desce]')){var i=os.indexOf(o),j=i+(e.target.closest('[data-sobe]')?-1:1);if(j<0||j>=os.length)return;os.splice(j,0,os.splice(i,1)[0]);
        r=await sb().rpc('siape_conf_opcoes_ordenar',{p_ids:os.map(function(x){return x.id;})});}
      else return;
      if(r.error)return falhou(r.error);depois();};
  }
  function organizarOportunidades(){
    var mo=janela(true),ops=JSON.parse(JSON.stringify((M.painel&&M.painel.oportunidades)||{})),ps=produtos();
    $('mdMapa').innerHTML='<div class="md-cab"><div><h2>Oportunidades por evento</h2><p>O que cada evento do Portal pode significar para o escritório e quais teses da Prateleira ligar. Tese que pede um órgão (ex.: PRF) só aparece nos eventos daquele órgão. "Só informativo" nunca vira filtro de captação (ex.: IR por doença grave, dado sensível).</p></div><button class="md-x" type="button" data-fechar-mapa aria-label="Fechar">✕</button></div>'+
      '<div class="md-corpo">'+GRUPOS.map(function(g){return g[1].map(function(k){var o=ops[k]||{texto:'',produtos:[],informativo:false};
        return '<div class="ms-op-ev" data-ev="'+k+'"><h4>'+esc(EVT[k])+'</h4><textarea maxlength="600" aria-label="Texto da oportunidade" placeholder="Sem oportunidade ligada">'+esc(o.texto||'')+'</textarea>'+
          '<label class="ms-chk" style="font-size:12px"><input type="checkbox" data-info'+(o.informativo?' checked':'')+'> Só informativo</label>'+
          '<details'+((o.produtos||[]).length?' open':'')+'><summary style="font-size:12px;cursor:pointer">Teses ligadas ('+num((o.produtos||[]).length)+')</summary><div class="ms-op-prod">'+ps.map(function(p){return '<label><input type="checkbox" value="'+esc(p.id)+'"'+((o.produtos||[]).indexOf(p.id)>=0?' checked':'')+'> '+esc(p.nome)+'</label>';}).join('')+'</div></details></div>';}).join('');}).join('')+
      '<div class="ms-merro" id="msoErro"></div></div><div class="md-rod"><button class="btn" type="button" data-fechar-mapa>Cancelar</button><button class="btn btn-ouro" type="button" id="msoSalvar">Salvar</button></div>';
    mo.classList.add('aberto');
    $('msoSalvar').onclick=async function(){
      var b=this,p={};document.querySelectorAll('#mdMapa [data-ev]').forEach(function(el){
        p[el.dataset.ev]={texto:el.querySelector('textarea').value.trim(),informativo:el.querySelector('[data-info]').checked,produtos:Array.prototype.map.call(el.querySelectorAll('.ms-op-prod input:checked'),function(i){return i.value;})};});
      b.disabled=true;b.textContent='Salvando…';
      var r=await sb().rpc('siape_oportunidades_salvar',{p:p});
      if(r.error){$('msoErro').textContent='Não deu para salvar: '+(global.sagaErroBanco?global.sagaErroBanco(r.error):r.error.message);b.disabled=false;b.textContent='Salvar';return;}
      M.painel.oportunidades=r.data||p;fecharJanela();aviso('Oportunidades por evento salvas.');if(M.ev&&M.ev.dados)desenharLinhas(M.ev);if(M.cli&&M.cli.dados&&M.parte==='clientes')desenharLinhas(M.cli);
    };
  }

  /* ---------- Carga e LGPD ---------- */
  /* ---------- Abono de permanência e Tema 1.233 (24/11, blocos 425 e 426) ---------- */
  // Abono provável = "Outras remunerações eventuais" igual ao PSS do mês no Portal. Tema 1.233 do STJ (Dr. Victor):
  // o abono integra a base do 13º e do 1/3 de férias. Tudo ESTIMATIVA a conferir; só servidores ATIVOS do Mapa.
  // 24/11 (bloco 428, Dr. Victor): o alvo é quem recebe o abono, pelos MAIORES SALÁRIOS (o reflexo no 1/3 e no 13º ninguém recebe: tema novo)
  var FAIXAS_SAL={ate10:['','10000','até R$ 10 mil'],de10a20:['10000','20000','R$ 10 a 20 mil'],de20a30:['20000','30000','R$ 20 a 30 mil'],acima30:['30000','','acima de R$ 30 mil']};
  function estadoAbono(){return {uf:'AL',orgao:'',cargo:'',busca:'',cliente:'',abono:'',faixa:'',ferias_sem:false,d13_sem:false,ordem:'salario',
    datas:SD()?SD().vazio():{},pagina:1,dados:null,pedido:0};}
  function reais(v){return Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});}
  function paramsAbono(A,extra){
    var p={uf:A.uf,orgao:A.orgao,cargo:A.cargo,busca:A.busca,cliente:A.cliente,abono:A.abono,ordem:A.ordem,pagina:A.pagina,limite:LIM};
    if(A.ferias_sem)p.ferias_sem=true;if(A.d13_sem)p.d13_sem=true;
    if(A.faixa&&FAIXAS_SAL[A.faixa]){if(FAIXAS_SAL[A.faixa][0])p.bruto_min=FAIXAS_SAL[A.faixa][0];if(FAIXAS_SAL[A.faixa][1])p.bruto_max=FAIXAS_SAL[A.faixa][1];}
    if(SD()&&SD().qtd(A.datas))Object.assign(p,SD().params(A.datas,true));
    return Object.assign(p,extra||{});
  }
  function descricaoAbono(A){
    var p=[];if(A.uf)p.push('UF '+A.uf);if(A.orgao){var o=(((M.painel||{}).orgaos)||[]).find(function(x){return x.cod===A.orgao;});p.push('órgão: '+(o?o.nome:A.orgao));}
    if(A.cargo)p.push('cargo: '+A.cargo);if(A.busca)p.push('busca: '+A.busca);if(A.cliente)p.push(A.cliente==='sim'?'clientes do SAGA':'não clientes');
    if(A.abono)p.push({recebe:'recebe abono',nao:'não recebe abono',poderia:'poderia aposentar (35+ anos) e não recebe abono'}[A.abono]);
    if(A.ferias_sem)p.push('1/3 de férias sem o abono');if(A.d13_sem)p.push('13º sem o abono');
    if(A.faixa&&FAIXAS_SAL[A.faixa])p.push('salário '+FAIXAS_SAL[A.faixa][2]);if(A.ordem==='salario')p.push('maiores salários primeiro');
    if(SD())p=p.concat(SD().descricao(A.datas));
    return p.join(' · ')||'Sem filtro';
  }
  function parteAbono(c){
    if(!M.ab)M.ab=estadoAbono();var A=M.ab;
    function sel(id,lab,ops,at){return '<select id="'+id+'" aria-label="'+esc(lab)+'">'+ops.map(function(o){return '<option value="'+esc(o[0])+'"'+(o[0]===at?' selected':'')+'>'+esc(o[1])+'</option>';}).join('')+'</select>';}
    c.innerHTML='<div class="ms-aviso"><b>Abono de permanência e Tema 1.233 (STJ).</b> O Portal não tem coluna "abono": ele vem em <b>"Outras remunerações eventuais"</b>, no mesmo valor do PSS do mês (abono provável). '+
        'Aqui aparece, por servidor ativo, se recebe o abono e se o <b>13º</b> e o <b>1/3 de férias</b> foram pagos sem ele nos últimos 5 anos, com a diferença <b>estimada</b>. '+
        '<b>O alvo é quem recebe o abono, pelos maiores salários</b>: como o tema é novo, ninguém recebe o reflexo no 1/3 de férias e no 13º sem ação judicial; a conta abaixo é só informativa. '+
        '"Poderia aposentar" usa só os anos de serviço público (o Portal não traz idade, sexo nem tempo fora do serviço público). <b>Tudo estimativa a conferir</b> no contracheque e na certidão de tempo.</div>'+
      '<div class="ms-filtros">'+
        '<input class="ms-busca" id="abBusca" type="search" autocomplete="off" placeholder="Nome ou 6 dígitos do CPF" value="'+esc(A.busca)+'" aria-label="Buscar">'+
        '<select id="abUf" aria-label="UF">'+opcoesUf(A.uf)+'</select>'+
        '<select id="abOrgao" aria-label="Órgão">'+opcoesOrgao(A.orgao)+'</select>'+
        '<input id="abCargo" type="search" autocomplete="off" placeholder="Cargo (pedaço)" value="'+esc(A.cargo)+'" aria-label="Cargo">'+
        sel('abAbono','Abono',[['','Recebendo abono ou não'],['recebe','Recebe abono'],['nao','Não recebe abono'],['poderia','Poderia aposentar (35+ anos) e não recebe']],A.abono)+
        sel('abFaixa','Salário',[['','Qualquer salário']].concat(Object.keys(FAIXAS_SAL).map(function(k){return [k,'Salário '+FAIXAS_SAL[k][2]];})),A.faixa)+
        sel('abCli','Cliente',[['','Cliente do SAGA ou não'],['sim','Só clientes do SAGA'],['nao','Só quem não é cliente']],A.cliente)+
        '<label class="ms-chk"><input type="checkbox" id="abFerias"'+(A.ferias_sem?' checked':'')+'> 1/3 de férias sem o abono</label>'+
        '<label class="ms-chk"><input type="checkbox" id="abD13"'+(A.d13_sem?' checked':'')+'> 13º sem o abono</label>'+
        sel('abOrdem','Ordem',[['salario','Maiores salários primeiro'],['valor','Maior diferença estimada primeiro'],['nome','Ordem do nome']],A.ordem)+
        '<button class="btn" type="button" id="abLimpar">Limpar filtros</button>'+(SD()?SD().html('abDt',A.datas):'')+'</div>'+
      '<div id="abNums"></div>'+
      '<div class="ms-pag" style="justify-content:flex-start;margin:0 0 8px"><span id="abTotal"></span><span class="ms-acoes"><button class="btn" type="button" id="abCsv">Exportar para a Captação (CSV)</button><button class="btn" type="button" id="abPdf">PDF</button></span></div>'+
      '<div id="abLista"><div class="ms-vazio">Carregando…</div></div>';
    var tm=null;function mudou(){A.pagina=1;clearTimeout(tm);tm=setTimeout(carregarAbono,350);}
    $('abBusca').oninput=function(){A.busca=this.value.trim();mudou();};
    $('abCargo').oninput=function(){A.cargo=this.value.trim();mudou();};
    $('abUf').onchange=function(){A.uf=this.value;mudou();};
    $('abOrgao').onchange=function(){A.orgao=this.value;mudou();};
    $('abAbono').onchange=function(){A.abono=this.value;mudou();};
    $('abCli').onchange=function(){A.cliente=this.value;mudou();};
    $('abFaixa').onchange=function(){A.faixa=this.value;mudou();};
    $('abOrdem').onchange=function(){A.ordem=this.value;mudou();};
    $('abFerias').onchange=function(){A.ferias_sem=this.checked;mudou();};
    $('abD13').onchange=function(){A.d13_sem=this.checked;mudou();};
    if(SD())SD().ligar('abDt',A.datas,mudou);
    $('abLimpar').onclick=function(){M.ab=estadoAbono();parteAbono(c);};
    $('abCsv').onclick=function(){exportarAbono(this);};
    $('abPdf').onclick=function(){pdfAbono(this);};
    $('abNums').onclick=function(e){var b=e.target.closest('[data-ab]');if(!b)return;var k=b.dataset.ab;
      if(k.indexOf('sal_')===0){var fx=k.slice(4);A.faixa=A.faixa===fx?'':fx;}
      else if(k==='todos'){A.abono='';A.ferias_sem=false;A.d13_sem=false;A.faixa='';}else if(k==='ferias')A.ferias_sem=!A.ferias_sem;else if(k==='d13')A.d13_sem=!A.d13_sem;else A.abono=A.abono===k?'':k;
      A.pagina=1;parteAbono(c);};
    carregarAbono();
  }
  function htmlNumsAbono(r,A){
    r=r||{};function bt(k,v,t,sub,on){return '<button type="button" class="ms-num'+(on?' ms-num-on':'')+'" data-ab="'+k+'"><b>'+v+'</b><span>'+t+'</span>'+(sub?'<small>'+sub+'</small>':'')+'</button>';}
    return '<div class="ms-nums">'+bt('todos',num(r.servidores),'servidores ativos no filtro','',false)+
      bt('recebe',num(r.recebem),'recebem abono (provável)','',A.abono==='recebe')+
      bt('poderia',num(r.poderia_sem_abono),'poderiam aposentar e não recebem','35+ anos de serviço · estimativa',A.abono==='poderia')+
      bt('ferias',num(r.ferias_sem),'com 1/3 de férias sem o abono','≈ '+reais(r.ferias_dif)+' (estimativa)',A.ferias_sem)+
      bt('d13',num(r.d13_sem),'com 13º sem o abono','≈ '+reais(r.d13_dif)+' (estimativa)',A.d13_sem)+
      (r.a_conferir?bt('todos',num(r.a_conferir),'com mês que não fechou','conferir no contracheque',false):'')+'</div>'+
      (r.faixas?'<div class="ms-nums" aria-label="Por salário">'+Object.keys(FAIXAS_SAL).map(function(k){return bt('sal_'+k,num(r.faixas[k]),'salário '+FAIXAS_SAL[k][2],'bruto do último mês',A.faixa===k);}).join('')+'</div>':'');
  }
  async function carregarAbono(){
    var A=M.ab,box=$('abLista');if(!box)return;var meu=++A.pedido;box.classList.add('ms-carregando');
    var P=pagDe('ab',function(P){A.pagina=P.pagina;carregarAbono();rolarTopo();});P.pagina=A.pagina||1;
    var extra={};
    var r=await SagaPaginacao.buscarEmPartes(function(off,lim){return sb().rpc('siape_abono_listar',{p:paramsAbono(A,{pagina:Math.floor(off/lim)+1,limite:lim})}).then(function(x){if(x.error)return x;extra=x.data||{};return {linhas:extra.linhas,total:extra.total};});},
      {offset:P.offset(),quantos:P.quantos(),lote:500,progresso:function(a,t){if(meu===A.pedido&&t>500)box.innerHTML='<div class="sg-pag-carregando">Carregando '+num(a)+' de '+num(t)+'…</div>';}});
    if(meu!==A.pedido)return;box.classList.remove('ms-carregando');
    if(r.error){
      var falta=r.error.code==='PGRST202'||/could not find the function/i.test(r.error.message||'');
      box.innerHTML=falta?'<div class="ms-aviso amar"><b>O abono ainda não está no banco:</b> chega com os blocos 425 e 426 e depois com a carga dos meses do Portal (numa noite).</div>':'<div class="ms-aviso verm">Não deu para buscar o abono: '+erro(r.error)+'</div>';
      $('abTotal').textContent='';$('abNums').innerHTML='';return;
    }
    if(extra.sem_carga){$('abNums').innerHTML='';$('abTotal').textContent='';
      box.innerHTML='<div class="ms-aviso amar"><b>A carga do abono ainda não foi feita.</b> Os meses do Portal (5 anos) são lidos numa noite, quando for a vez desta carga; depois disso esta lista mostra quem recebe o abono e o 13º e o 1/3 de férias sem ele.</div>';return;}
    A.dados=Object.assign({},extra,{total:r.total,linhas:r.linhas});P.total(r.total);A.pagina=P.pagina;
    $('abNums').innerHTML=htmlNumsAbono(extra.resumo,A)+((A.faixa||A.ordem==='salario')&&extra.resumo&&!extra.resumo.faixas?'<div class="ms-aviso amar"><b>A lista abaixo NÃO está filtrada nem ordenada pelo salário:</b> isso chega com o bloco 428.</div>':'');
    var cg=extra.carga||{};
    $('abTotal').innerHTML=num(r.total)+' servidores'+(cg.mes_de?' · <span class="ms-sub" style="display:inline">meses lidos '+esc(mesTxt(cg.mes_de))+' a '+esc(mesTxt(cg.mes_ate))+(cg.em?', carga de '+esc(dataHora(cg.em)):'')+'</span>':'');
    desenharAbono();
  }
  function desenharAbono(){
    var A=M.ab,box=$('abLista'),ls=(A.dados||{}).linhas||[];
    if(!ls.length){box.innerHTML='<div class="ms-vazio">Nenhum servidor com esses filtros.</div>';return;}
    box.innerHTML='<div class="ms-rolagem"><table class="ms-tab"><thead><tr><th>Servidor no Portal</th><th>Abono</th><th>1/3 de férias</th><th>13º</th><th>No SAGA</th><th></th></tr></thead><tbody>'+
      ls.map(function(l){var cli=(l.clientes||[]).length;
        var ab=l.recebe?'<b>Recebe</b> '+esc(reais(l.abono_valor))+(l.abono_desde?'<span class="ms-sub">desde '+(l.abono_desde_antes?'antes de ':'')+esc(mesTxt(l.abono_desde))+'</span>':'')
          :(l.abono_valor?'Não recebe agora<span class="ms-sub">último em '+esc(mesTxt(l.abono_ultimo_mes))+'</span>':'Não recebe'+((+l.tempo_servico||0)>=35?'<span class="ms-sub" style="color:#c98500">'+esc(SD()?SD().anos(l.tempo_servico):Math.floor(l.tempo_servico)+' anos')+' de serviço: poderia aposentar? (estimativa)</span>':''));
        var fe=l.ferias_sem?'<b>'+num(l.ferias_sem)+' sem o abono</b><span class="ms-sub">≈ '+esc(reais(l.ferias_dif))+' (estimativa)</span>':(l.ferias_meses?num(l.ferias_com||0)+' com o abono':'—');
        var d13=l.d13_sem?'<b>'+num(l.d13_sem)+' sem o abono</b><span class="ms-sub">≈ '+esc(reais(l.d13_dif))+' (estimativa)</span>':(l.d13_meses?num(l.d13_com||0)+' com o abono':'—');
        return '<tr'+(cli?' class="ms-destaque"':'')+'><td data-r="Servidor"><b>'+esc(l.nome)+'</b><span class="ms-sub">'+esc(cpfMask(l.cpf6))+' · '+esc(l.orgao||'')+(l.uf?' · '+esc(l.uf):'')+'</span>'+(l.cargo?'<span class="ms-sub">'+esc(l.cargo)+'</span>':'')+(l.rem_bruto!=null?'<span class="ms-sub">Salário bruto <b>'+esc(reais(l.rem_bruto))+'</b>'+(l.rem_mes?' em '+esc(mesTxt(l.rem_mes)):'')+'</span>':'')+
            (SD()?'<span class="ms-sub">'+esc(SD().curto({ingresso:l.ingresso,tempo_servico:l.tempo_servico,tempo_estimativa:true}))+'</span>':'')+'</td>'+
          '<td data-r="Abono">'+ab+'</td><td data-r="1/3 de férias">'+fe+'</td><td data-r="13º">'+d13+'</td>'+
          '<td data-r="No SAGA">'+(cli?l.clientes.map(function(k){return '<a href="'+FICHA+'?pessoa_id='+encodeURIComponent(k.pessoa_id)+'">'+esc(k.codigo||'Ficha')+'</a>';}).join(' '):'<span class="ms-sub">Não é cliente</span>')+'</td>'+
          '<td>'+(l.abono_valor||l.ferias_meses||l.d13_meses?'<button class="btn" type="button" data-ab-meses="'+(+l.id_portal)+'">Meses</button>':'')+'</td></tr>';
      }).join('')+'</tbody></table></div>'+PAGS.ab.html();
    PAGS.ab.ligar(box);
    box.querySelectorAll('[data-ab-meses]').forEach(function(b){b.onclick=function(){abrirMesesAbono(+b.dataset.abMeses,b.closest('tr').querySelector('b').textContent);};});
  }
  async function abrirMesesAbono(id,nome){
    var mo=janela(true),md=$('mdMapa');
    md.innerHTML='<div class="md-cab"><div><h2>'+esc(nome)+'</h2><p>Carregando os meses…</p></div><button class="md-x" type="button" data-fechar-mapa aria-label="Fechar">✕</button></div>';
    mo.classList.add('aberto');
    var r=await sb().rpc('siape_abono_pessoa',{p_id_portal:id});
    if(r.error){md.querySelector('p').innerHTML='Não deu para ler os meses: '+erro(r.error);return;}
    var a=r.data||{},ms=a.meses||[];
    var T={ferias:'1/3 de férias','13':'13º'},R={sem:'sem o abono',com:'com o abono','?':'não fechou: conferir'};
    md.innerHTML='<div class="md-cab"><div><h2>'+esc(nome)+'</h2><p>Abono provável '+(a.abono_valor?esc(reais(a.abono_valor)):'—')+(a.abono_desde?' · desde '+(a.abono_desde_antes?'antes de ':'')+esc(mesTxt(a.abono_desde)):'')+' · meses lidos '+esc(mesTxt(a.mes_de))+' a '+esc(mesTxt(a.mes_ate))+'</p></div><button class="md-x" type="button" data-fechar-mapa aria-label="Fechar">✕</button></div>'+
      '<div class="ms-aviso amar" style="margin-top:10px">Estimativa pelo Portal da Transparência: esperado = valor pago calculado com o abono. Conferir no contracheque antes de qualquer pedido.</div>'+
      (ms.length?'<div class="ms-rolagem"><table class="ms-tab"><thead><tr><th>Mês</th><th>O quê</th><th>Pago</th><th>Esperado com o abono</th><th>Diferença</th><th>Situação</th></tr></thead><tbody>'+
        ms.map(function(x){return '<tr><td class="n">'+esc(mesTxt(x.m))+'</td><td>'+esc(T[x.t]||x.t)+'</td><td class="n">'+esc(reais(x.pago))+'</td><td class="n">'+esc(reais(x.esperado))+'</td><td class="n">'+(x.dif?esc(reais(x.dif)):'—')+'</td><td>'+esc(R[x.r]||x.r||'')+'</td></tr>';}).join('')+'</tbody></table></div>'
        :'<div class="ms-vazio">Nenhum mês de férias ou 13º com abono na janela lida.</div>');
  }
  async function linhasAbonoTodas(limite){
    var r=await sb().rpc('siape_abono_listar',{p:paramsAbono(M.ab,{pagina:1,limite:limite})});
    if(r.error)throw r.error;return r.data||{};
  }
  async function exportarAbono(b){
    var txt=b.textContent;b.disabled=true;b.textContent='Exportando…';
    try{
      var d=await linhasAbonoTodas(MAX_CSV),ls=d.linhas||[];
      if(d.sem_carga||!ls.length){aviso(d.sem_carga?'A carga do abono ainda não foi feita.':'Nada para exportar com esses filtros.','amar');return;}
      function c(v){v=String(v==null?'':v);if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';}
      var linhas=[['Nome no Portal','CPF (mascarado)','Órgão','UF','Cargo','Ingresso no serviço público','Anos de serviço (estimativa)','Abono (provável)','Abono desde','1/3 de férias sem o abono','Diferença estimada férias','13º sem o abono','Diferença estimada 13º','Salário bruto (último mês)','Cliente do SAGA'].map(c).join(';')];
      ls.forEach(function(l){linhas.push([l.nome,cpfMask(l.cpf6),l.orgao||'',l.uf||'',l.cargo||'',dataBR(l.ingresso),l.tempo_servico==null?'':Math.floor(+l.tempo_servico),l.recebe?'recebe '+l.abono_valor:'não recebe',l.abono_desde?(l.abono_desde_antes?'antes de ':'')+mesTxt(l.abono_desde):'',
        l.ferias_sem||0,l.ferias_dif||0,l.d13_sem||0,l.d13_dif||0,l.rem_bruto==null?'':l.rem_bruto,(l.clientes||[]).map(function(k){return k.codigo||'';}).join(' | ')].map(c).join(';'));});
      var blob=new Blob(['﻿'+linhas.join('\r\n')],{type:'text/csv;charset=utf-8'});
      var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='abono-tema-1233.csv';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);
      if(d.total>ls.length)aviso('Saíram os '+num(ls.length)+' primeiros de '+num(d.total)+' (limite do arquivo). Filtre mais para pegar o resto.','amar');
      var x=await sb().rpc('siape_registrar',{p_resumo:'Mapa dos servidores: exportou CSV do abono/Tema 1.233 ('+ls.length+' linhas; '+descricaoAbono(M.ab)+')',p_acao:'consultou',p_depois:{filtros:paramsAbono(M.ab,{pagina:1,limite:MAX_CSV}),linhas:ls.length}});
      if(x.error)aviso('O arquivo saiu, mas o registro da exportação falhou: '+erro(x.error),'erro');
    }catch(e){aviso('Não deu para exportar: '+erro(e),'erro');}
    finally{b.disabled=false;b.textContent=txt;}
  }
  async function pdfAbono(b){
    b.disabled=true;
    try{
      await carregar('saga_pdf.js','SagaPdf');
      var d=await linhasAbonoTodas(MAX_PDF),ls=d.linhas||[],rs=d.resumo||{};
      if(d.sem_carga||!ls.length){aviso(d.sem_carga?'A carga do abono ainda não foi feita.':'Nada para pôr no PDF com esses filtros.','amar');return;}
      var h='<div class="kpis"><div class="forte"><span>Servidores</span><b>'+num(d.total)+'</b></div><div><span>Recebem abono</span><b>'+num(rs.recebem)+'</b></div><div><span>1/3 de férias sem o abono</span><b>'+num(rs.ferias_sem)+'</b></div><div><span>13º sem o abono</span><b>'+num(rs.d13_sem)+'</b></div><div><span>Diferença estimada</span><b>'+esc(reais((+rs.ferias_dif||0)+(+rs.d13_dif||0)))+'</b></div></div>'+
        '<div class="obs">'+esc(descricaoAbono(M.ab))+'. ESTIMATIVA pelo Portal da Transparência (abono provável = outras remunerações eventuais igual ao PSS); conferir no contracheque. CPF mascarado pelo próprio Portal.</div>'+
        '<table class="tab"><thead><tr><th>Nome</th><th>CPF</th><th>Órgão · cargo</th><th>Salário</th><th>Abono</th><th>Férias sem</th><th>13º sem</th><th>Diferença estimada</th></tr></thead><tbody>'+
        ls.map(function(l){return '<tr><td>'+esc(l.nome)+'</td><td class="num">'+esc(cpfMask(l.cpf6))+'</td><td>'+esc((l.orgao||'')+(l.cargo?' · '+l.cargo:''))+'</td><td class="num">'+(l.rem_bruto!=null?esc(reais(l.rem_bruto)):'')+'</td><td>'+(l.recebe?esc(reais(l.abono_valor)):'não recebe')+'</td><td class="num">'+num(l.ferias_sem)+'</td><td class="num">'+num(l.d13_sem)+'</td><td class="num">'+esc(reais((+l.ferias_dif||0)+(+l.d13_dif||0)))+'</td></tr>';}).join('')+'</tbody></table>';
      SagaPdf.imprimir({titulo:'Abono de permanência e Tema 1.233',subtitulo:'Mapa dos servidores · '+num(d.total)+' servidores (estimativa)',arquivo:'abono-tema-1233',paisagem:true,paginas:[h]});
      sb().rpc('siape_registrar',{p_resumo:'Mapa dos servidores: gerou PDF do abono/Tema 1.233 ('+ls.length+' linhas; '+descricaoAbono(M.ab)+')',p_acao:'consultou'}).then(function(x){if(x.error)aviso('O PDF saiu, mas o registro falhou: '+erro(x.error),'erro');});
    }catch(e){aviso('Não deu para montar o PDF: '+erro(e),'erro');}
    finally{b.disabled=false;}
  }

  function parteCarga(c){
    var p=M.painel||{},cg=p.cargas||{},mz=p.meses||{},al=p.alcance||{},orgs=al.orgaos||{};
    c.innerHTML='<div class="ms-bloco"><h3>De onde vêm os dados</h3><p class="sub">Portal da Transparência (SIAPE), cadastro e remuneração. Ativos desde '+esc(mesTxt(mz.de))+'; aposentados e pensionistas desde 01/2020; último mês carregado: '+esc(mesTxt(mz.ate))+'. '+num(cg.total)+' cargas mensais'+(cg.com_erro?', <b style="color:var(--danger,#d6452d)">'+num(cg.com_erro)+' com erro</b>':'')+'; última em '+esc(dataHora(cg.ultima))+'.</p>'+
      '<ul class="ms-lista"><li>Órgãos: '+esc(Object.keys(orgs).map(function(k){return orgs[k];}).join(', '))+'.</li><li>Cargos: '+esc(al.cargos||'')+'.</li><li>Quem trabalha em '+esc(al.uf||'')+' e órgãos com '+esc(al.nomes||'')+'.</li></ul>'+
      '<p class="sub" style="margin-top:8px">Tabelas da tela preparadas em '+(p.preparado_em?esc(dataHora(p.preparado_em)):'<b>ainda não preparadas</b>')+' (refeitas toda madrugada às 3h50).</p></div>'+
      '<div class="ms-bloco"><h3>Avisos da carga</h3><ul class="ms-lista">'+(p.notas_meses||[]).map(function(n){return '<li>'+(n.mes?'<b>'+esc(mesTxt(n.mes))+'</b> ('+esc(n.lista)+'): ':'')+esc(n.texto)+'</li>';}).join('')+'</ul>'+
      ((p.renomeacoes||[]).length?'<p class="sub" style="margin-top:10px">Mudanças de nome de órgão ou cargo para centenas de pessoas no mesmo mês foram tratadas como renomeação (não viraram evento):</p><div class="ms-rolagem" style="max-height:220px;overflow:auto"><table class="ms-tab"><tbody>'+(p.renomeacoes||[]).map(function(r){return '<tr><td class="n">'+esc(mesTxt(r.mes))+' · '+esc(LISTA[r.lista]||r.lista)+'</td><td>'+esc(String(r.texto||'').replace(/^renomeações ignoradas:\s*/,''))+'</td></tr>';}).join('')+'</tbody></table></div>':'')+'</div>'+
      '<div class="ms-bloco"><h3>LGPD</h3><ul class="ms-lista"><li><b>Finalidade:</b> '+esc(p.finalidade||'')+'</li><li><b>Mínimo necessário:</b> sem CPF completo (o Portal mostra só 6 dígitos), sem matrícula e sem endereço. Remuneração só como marca (abate-teto, PSS, IR que começou ou parou).</li><li><b>Quem vê:</b> só o administrador geral. Cada exportação (CSV, PDF) e cada conferência vai para o Registro de atividades (módulo Teses).</li><li><b>IR e aposentadoria (decisão do Dr. Victor, 24/11):</b> dentro do SAGA a lista de aposentados por invalidez ou incapacidade que ainda pagam IR, ou cujo IR parou, pode ser usada para oferecer a conferência da isenção de IR. O texto é sempre neutro (possível isenção a conferir com o cliente), nenhum motivo é gravado, só o administrador vê e cada exportação é registrada. Nada sai do SAGA. PSS que parou continua só como informação.</li><li><b>Quanto tempo:</b> enquanto a pessoa estiver no Portal ou for cliente. A regra de limpeza (24 meses fora da lista para quem não é cliente) ainda não está ligada.</li></ul></div>';
  }

  /* ---------- abrir ---------- */
  async function recarregarPainel(){
    var r=await sb().rpc('siape_mapa_painel');
    if(r.error){aviso('Não deu para atualizar os números: '+erro(r.error),'erro');return;}
    M.painel=r.data||{};var ps=$('msPartes');if(ps)ps.innerHTML=htmlPartes();
  }
  async function abrir(){
    var pane=$('aba-mapa');if(!pane)return;estilos();
    if(M.montado&&M.painel)return;
    pane.innerHTML='<div class="ms-vazio">Carregando o Mapa dos servidores…</div>';
    var r=await sb().rpc('siape_mapa_painel');
    if(r.error){pane.innerHTML='<div class="ms-aviso verm">Não deu para abrir o Mapa dos servidores: '+erro(r.error)+'</div>';return;}
    M.painel=r.data||{};M.montado=true;if(!M.ev)M.ev=estadoLista('ev');
    // voltar pelo menu, pela seta ou F5 traz o Mapa como estava (parte e filtros; SagaVolta)
    var vm=global.SagaVolta?global.SagaVolta.estado('mapa_servidores'):null;
    if(vm){if(/^(geral|eventos|clientes|habilitacoes|falecidos|abono|aposir|carga)$/.test(vm.parte))M.parte=vm.parte;
      ['ev','cli'].forEach(function(k){if(vm[k]&&typeof vm[k]==='object'){delete vm[k].cargo;M[k]=estadoLista(k,vm[k]);}});
      if(vm.hab&&typeof vm.hab==='object')Object.keys(HAB0).forEach(function(k){if(vm.hab[k]!=null)M.hab[k]=vm.hab[k];});}
    var q=new URLSearchParams(location.search),pt=q.get('mapa');if(pt&&/^(geral|eventos|clientes|habilitacoes|falecidos|abono|aposir|carga)$/.test(pt))M.parte=pt;
    desenhar();
    if(global.SagaVolta)global.SagaVolta.registrar('mapa_servidores',{ler:function(){return {parte:M.parte,ev:M.ev&&M.ev.f,cli:M.cli&&M.cli.f,hab:M.hab};},aplicar:function(){},rolagem:[]});
  }
  async function liberar(){
    try{var p=global.sagaPerfil?await global.sagaPerfil():null;var ok=!!(p&&p.eh_administrador);var bt=$('abaMapa');if(bt)bt.hidden=!ok;return ok;}catch(e){return false;}
  }
  global.SagaMapaServidores={abrir:abrir,liberar:liberar,_estado:M};
})(window);
