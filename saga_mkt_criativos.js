/* =====================================================================
   MARKETING: UMA CAMPANHA, UM CARTÃO (27/12/2026, Dr. Victor pelo Diário 8; bloco 719)
   - Aba "Artes e vídeos": visão "Por campanha" (padrão): um cartão por campanha (capa, quantas artes,
     quantas esperam análise, ajustes e comentários novos); artes sem campanha juntas em "Sem campanha".
   - O cartão abre a janela da arte com as ABAS dos criativos (Feed, Stories...: materiais_marketing.aba;
     sem aba, o carrossel ou a arte sozinha), as miniaturas das páginas na ordem e setas para passar.
     Cada página continua com os PRÓPRIOS comentários, ponto marcado, versões e decisão.
   - Decidir o criativo inteiro de uma vez (material_decidir_varios), renomear a aba (material_aba_salvar).
   - Excluir: só o administrador, com motivo e confirmação; é exclusão LÓGICA (material_excluir) e dá para
     desfazer ("Excluídas" na faixa das pastas; material_restaurar).
   - Envio pela tela: campo "Criativo (aba)": várias imagens no mesmo criativo viram as páginas, na ordem.
   - REJEITADOS E ARQUIVADOS (bloco 720): três abas na tela de artes: "Em andamento", "Rejeitados" (criativo com
     todas as páginas rejeitadas) e "Arquivados" (arquivado_em; agrupados por tese e mês, por mês ou por dia).
     Arquivar não muda a situação da arte: desarquivar devolve o criativo para onde estava.
   Carregado por 1 linha no fim do marketing_campanhas_padrao_metalico.html; usa as funções da própria tela.
   ===================================================================== */
(function(){
'use strict';
if(typeof state==='undefined'||typeof renderArtes!=='function')return;

var BALAO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M5 5.5h14a1.5 1.5 0 011.5 1.5v8a1.5 1.5 0 01-1.5 1.5H10l-4.5 3.5V16.5H5A1.5 1.5 0 013.5 15V7A1.5 1.5 0 015 5.5z"/></svg>';
var ICO_CAMP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="12" height="14" rx="2"/><path d="M18 7.5h1a1.5 1.5 0 011.5 1.5v9A1.5 1.5 0 0119 19.5h-1"/></svg>';
var SETA_E='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
var SETA_D='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
var LIXEIRA='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 7h15M9.5 7V5h5v2M6.5 7l1 12h9l1-12"/></svg>';

/* ---------- estilos (só variáveis do tema) ---------- */
var css=document.createElement('style');
css.textContent=[
'.mkc-card{position:relative;display:flex;flex-direction:column;background:var(--panel);border:1px solid var(--border-soft);border-radius:14px;overflow:hidden;cursor:pointer;transition:border-color .22s var(--curva),transform .22s var(--curva),box-shadow .22s var(--curva)}',
'.mkc-card:hover,.mkc-card:focus-visible{border-color:var(--gold);transform:translateY(-2px);box-shadow:0 10px 24px rgba(0,0,0,.18);outline:0}',
'html.saga-sem-movimento .mkc-card:hover{transform:none}',
'.mkc-capa{position:relative;aspect-ratio:4/3;background:color-mix(in srgb,var(--text) 6%,transparent);overflow:hidden;display:grid;grid-template-columns:2fr 1fr;gap:2px}',
'.mkc-capa.uma{grid-template-columns:1fr}',
'.mkc-capa .lado{display:grid;grid-template-rows:1fr 1fr;gap:2px;min-height:0}',
'.mkc-capa .q{position:relative;min-width:0;min-height:0;overflow:hidden}',
'.mkc-capa .mq-img{width:100%;height:100%;object-fit:cover;display:block}',
'.mkc-capa .mais{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(8,12,20,.55);color:#fff;font-weight:700;font-size:14px}',
'.mkc-selo{position:absolute;left:8px;top:8px;font-size:10px;font-weight:600;padding:3px 9px;border-radius:999px;color:#fff;background:color-mix(in srgb,var(--c) 88%,#000);box-shadow:0 2px 8px rgba(0,0,0,.25);z-index:1}',
'.mkc-corpo{padding:11px 12px 12px;display:flex;flex-direction:column;gap:5px;min-width:0}',
'.mkc-nome{font-family:"Cormorant Garamond",serif;font-size:18px;font-weight:600;line-height:1.2;word-break:break-word}',
'.mkc-sub{display:flex;align-items:center;gap:6px;font-size:10.5px;color:var(--muted);min-width:0}',
'.mkc-sub span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
'.mkc-num{font-size:11.5px;color:var(--muted)}.mkc-num b{color:var(--text);font-weight:600}',
'.mkc-chips{display:flex;flex-wrap:wrap;gap:5px;margin-top:2px}',
'.mkc-chip{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;font-weight:600;padding:2px 8px;border-radius:999px;color:var(--text);background:color-mix(in srgb,var(--c) 15%,transparent);border:1px solid color-mix(in srgb,var(--c) 45%,transparent);white-space:nowrap}',
'.mkc-chip svg{width:11px;height:11px}',
'.mkc-abas{display:flex;flex-wrap:wrap;gap:4px;margin-top:3px}',
'.mkc-aba{font-size:10px;padding:1px 7px;border-radius:999px;border:1px solid var(--border-soft);color:var(--muted);white-space:nowrap}',
'.mq-grade.p .mkc-abas,.mq-grade.p .mkc-num{display:none}',
'.mq-grade.p .mkc-capa{aspect-ratio:1/1}',
'.mkc-excl{border-style:dashed}',
'.mkc-excl .mkc-corpo .motivo{font-size:10.5px;color:var(--muted);word-break:break-word}',
/* janela: abas dos criativos, páginas e setas */
'.mkx-topo{display:flex;flex-direction:column;gap:8px;margin-bottom:12px;min-width:0}',
'#modalVerMaterial .mv-grid>*{min-width:0}',
'.mq-thumb,.mini-tab{position:relative}.mkc-pags{position:absolute;right:8px;bottom:8px;font-size:11px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;background:rgba(0,0,0,.62);color:#fff;letter-spacing:.02em;pointer-events:none}.mini-tab .mkc-pags{right:2px;bottom:2px;padding:3px 5px;font-size:10px}',
'#segVisao{max-width:100%;overflow-x:auto;scrollbar-width:none}#segVisao::-webkit-scrollbar{display:none}#segVisao button{flex:0 0 auto}',
'.mkx-cri .btn-sm{max-width:100%;white-space:normal}',
'.mkx-abas{display:flex;gap:4px;overflow-x:auto;padding:3px;border:1px solid var(--border-soft);border-radius:19px;background:var(--panel);scrollbar-width:thin;align-self:flex-start;max-width:100%}',
'.mkx-abas button{flex:0 0 auto;height:30px;padding:0 12px;border-radius:15px;font-size:12px;color:var(--muted);display:inline-flex;align-items:center;gap:6px;white-space:nowrap;border:1px solid transparent}',
'.mkx-abas button .n{font-size:10px;color:var(--muted)}',
'.mkx-abas button .pt{width:7px;height:7px;border-radius:50%;background:var(--c)}',
'.mkx-cri{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:11px;color:var(--muted)}',
'.mkx-cri .rot{font-weight:600;color:var(--text);margin-right:2px}',
'.mkx-cri .sep{flex:1 1 auto}',
'.mv-palco{position:relative}',
'.mkx-seta{position:absolute;top:0;bottom:0;margin:auto 0;z-index:2;width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--panel-solid) 86%,transparent);border:1px solid var(--border);color:var(--text);box-shadow:0 4px 14px rgba(0,0,0,.25)}',
'.mkx-seta svg{width:17px;height:17px}',
'.mkx-seta.e{left:8px}.mkx-seta.d{right:8px}',
'.mkx-seta[disabled]{opacity:.35;cursor:default}',
'.mkx-pag-info{position:absolute;right:10px;bottom:10px;z-index:2;font-size:10.5px;font-weight:700;padding:2px 9px;border-radius:999px;color:#fff;background:rgba(8,12,20,.62)}',
'.mkx-pags{display:flex;gap:8px;overflow-x:auto;padding:10px 2px 4px;scrollbar-width:thin}',
'.mkx-pag{position:relative;flex:0 0 auto;width:64px;height:80px;border-radius:9px;overflow:hidden;border:2px solid transparent;background:color-mix(in srgb,var(--text) 6%,transparent);padding:0;transition:border-color .2s var(--curva)}',
'.mkx-pag.active{border-color:var(--gold)}',
'.mkx-pag .mq-img{width:100%;height:100%;object-fit:cover;display:block}',
'.mkx-pag .mini-ico{min-height:0;font-size:9px}',
'.mkx-pag .play{width:22px;height:22px}.mkx-pag .play svg{width:9px;height:9px}',
'.mkx-pag .num{position:absolute;left:4px;top:4px;min-width:18px;height:18px;border-radius:9px;background:rgba(8,12,20,.7);color:#fff;font-size:10px;font-weight:700;line-height:18px;text-align:center;padding:0 4px}',
'.mkx-pag .st{position:absolute;left:0;right:0;bottom:0;height:4px;background:var(--c)}',
'.mkx-pag .com{position:absolute;right:4px;top:4px;display:inline-flex;align-items:center;gap:2px;font-size:9.5px;font-weight:700;color:#fff;background:rgba(8,12,20,.7);border-radius:9px;padding:1px 5px}',
'.mkx-pag .com svg{width:9px;height:9px}',
'.mkx-pag .aj{position:absolute;right:4px;bottom:7px;width:18px;height:18px;border-radius:50%;background:#f97316;color:#fff;font-size:11px;font-weight:800;line-height:18px;text-align:center;box-shadow:0 1px 4px rgba(0,0,0,.35)}',
'.mm-ordem{display:inline-flex;gap:2px}',
'.mm-ordem button{width:24px;height:24px;border-radius:12px;font-size:11px;color:var(--muted)}',
'.mm-pg{font-size:10px;font-weight:700;color:var(--muted);min-width:18px;text-align:center}',
'.mk-estados{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:4px 0 12px}',
'.mk-estados .seg button .n{font-size:10.5px;color:var(--muted);margin-left:2px}',
'.mk-estados .sep{flex:1 1 auto}',
'.mk-estados .info{font-size:11px;color:var(--muted)}',
'.mkc-arq{position:absolute;right:8px;top:8px;z-index:2;height:26px;padding:0 10px;border-radius:13px;font-size:11px;background:color-mix(in srgb,var(--panel-solid) 88%,transparent);border:1px solid var(--border);color:var(--text)}',
'.mkc-marca{position:absolute;right:8px;top:8px;z-index:2;width:26px;height:26px;display:flex;align-items:center;justify-content:center;border-radius:8px;background:color-mix(in srgb,var(--panel-solid) 88%,transparent);border:1px solid var(--border)}',
'.mkc-marca input{margin:0}',
'.mkc-card.escolhido{border-color:var(--gold);box-shadow:0 0 0 2px color-mix(in srgb,var(--gold) 45%,transparent)}',
'.mka-grupo{margin:0 0 18px}',
'.mka-grupo>h3{font-family:"Cormorant Garamond",serif;font-size:20px;font-weight:600;margin:6px 0 8px;display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}',
'.mka-grupo>h3 small{font-family:inherit;font-size:11px;color:var(--muted);font-weight:500}',
'.mka-sub{margin:0 0 12px}',
'.mka-sub>h4{font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600;margin:4px 0 8px}',
'.mka-semtese{font-size:11.5px;color:var(--muted);margin:-2px 0 10px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
'.mkc-card .acoes-arq{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}',
'.mkc-card .quando{font-size:10.5px;color:var(--muted)}',
'@media(max-width:760px),(pointer:coarse) and (max-height:500px){.mkc-arq,.mkc-marca{height:40px;min-width:40px}}',
'@media(max-width:760px),(pointer:coarse) and (max-height:500px){.mkx-seta{width:40px;height:40px}.mkx-pag{width:56px;height:70px}.mkx-abas button{height:40px;padding:0 14px}.mm-ordem button{width:40px;height:40px}}'
].join('\n');
document.head.appendChild(css);

/* ---------- utilidades ---------- */
var podeApagar=function(){return !!(window.sagaPodeApagar&&window.sagaPodeApagar());};
function chaveCamp(m){return m.campanha_id||'sem';}
function rotuloCriativo(lista){
  var m=lista[0];if(m.aba)return m.aba;
  if(m.carrossel_id){var t=String(m.nome_arquivo||'').replace(/\s·\s\d+\sde\s\d+$/,'');return t.length>28?t.slice(0,27)+'…':t||'Carrossel';}
  var n=String(m.nome_arquivo||'Arte');return n.length>28?n.slice(0,27)+'…':n;
}
function chaveCriativo(m){return m.aba?'a:'+String(m.aba).toLowerCase():m.carrossel_id?'c:'+m.carrossel_id:'m:'+m.id;}
// ordem das páginas dentro do criativo: grupo (carrossel) mais antigo primeiro, depois a ordem da página
function ordenarPaginas(lista){
  var ini={};lista.forEach(function(m){var g=m.carrossel_id||m.id;if(!ini[g]||m.criado_em<ini[g])ini[g]=m.criado_em;});
  return lista.slice().sort(function(a,b){var ga=ini[a.carrossel_id||a.id],gb=ini[b.carrossel_id||b.id];
    if(ga!==gb)return ga<gb?-1:1;return (a.carrossel_ordem||0)-(b.carrossel_ordem||0)||(a.criado_em<b.criado_em?-1:a.criado_em>b.criado_em?1:0);});
}
// criativos (abas) de uma lista de artes da mesma campanha
function criativosDe(lista){
  var g={},ordem=[];
  lista.forEach(function(m){var k=chaveCriativo(m);if(!g[k]){g[k]=[];ordem.push(k);}g[k].push(m);});
  return ordem.map(function(k){var p=ordenarPaginas(g[k]);return {chave:k,paginas:p,nome:rotuloCriativo(p),ini:p.reduce(function(s,m){return !s||m.criado_em<s?m.criado_em:s;},'')};})
    .sort(function(a,b){return a.ini<b.ini?-1:a.ini>b.ini?1:0;});
}
function campanhasDe(lista){
  var g={},ordem=[];
  lista.forEach(function(m){var k=chaveCamp(m);if(!g[k]){g[k]=[];ordem.push(k);}g[k].push(m);});
  return ordem.map(function(k){
    var ms=g[k],ult=ms.reduce(function(s,m){var t=m.atualizado_em||m.criado_em;return t>s?t:s;},'');
    return {chave:k,camp:k==='sem'?null:campDe(k),artes:ms,ultima:ult};
  }).sort(function(a,b){if(a.chave==='sem')return 1;if(b.chave==='sem')return -1;return a.ultima<b.ultima?1:a.ultima>b.ultima?-1:0;});
}
/* comentários novos: desde a última vez que a pessoa abriu a campanha (neste navegador e na conta, pelo sagaSinc) */
var CH_VISTOS='saga-mkt-vistos';
function vistos(){try{return JSON.parse(localStorage.getItem(CH_VISTOS)||'{}')||{};}catch(e){return {};}}
function marcarVisto(k){var v=vistos();v[k]=new Date().toISOString();var ks=Object.keys(v);if(ks.length>200)ks.sort(function(a,b){return v[a]<v[b]?-1:1;}).slice(0,ks.length-200).forEach(function(x){delete v[x];});try{localStorage.setItem(CH_VISTOS,JSON.stringify(v));}catch(e){}}
function comentariosNovos(k,artes){
  var visto=vistos()[k],limite=visto||new Date(Date.now()-3*864e5).toISOString(),ids={};
  artes.forEach(function(m){ids[m.id]=1;});
  return state.comentarios.filter(function(c){return ids[c.material_id]&&c.usuario_id!==state.meuId&&c.texto&&/^(comentario|ajuste|reprovado)$/.test(c.acao)&&c.criado_em>limite;}).length;
}
function nComentarios(m){return histDe(m.id).filter(function(c){return c.acao==='comentario';}).length;}

/* ---------- separar as excluídas (só o administrador recebe do banco) ---------- */
var renderTudoOrig=renderTudo;
renderTudo=function(){
  var todos=state.materiais||[];
  state.excluidas=todos.filter(function(m){return m.excluido_logico===true;});
  state.materiais=todos.filter(function(m){return m.excluido_logico!==true;});
  calcularEstados();
  if(state.pasta&&state.pasta.tipo==='excluidas'&&!state.excluidas.length)state.pasta={tipo:'tudo'};
  renderTudoOrig();
};

/* ---------- Em andamento · Rejeitados · Arquivados ---------- */
if(!state.estadoArt)state.estadoArt='andamento';
state.escolher=false;state.escolhidos={};
function calcularEstados(){
  var est={},ativas=[];
  state.materiais.forEach(function(m){if(m.arquivado_em)est[m.id]='arquivados';else ativas.push(m);});
  campanhasDe(ativas).forEach(function(g){criativosDe(g.artes).forEach(function(c){
    var rej=c.paginas.every(function(p){return p.status_fluxo==='reprovado';});
    c.paginas.forEach(function(p){est[p.id]=rej?'rejeitados':'andamento';});
  });});
  state.estadoArtes=est;
}
function estadoDe(m){return (state.estadoArtes&&state.estadoArtes[m.id])||'andamento';}
var bateBuscaOrig=bateBusca;
bateBusca=function(m){if(bateBuscaOrig(m))return true;var b=state.busca.trim().toLowerCase();return !!b&&!!m.aba&&m.aba.toLowerCase().indexOf(b)!==-1;};

/* ---------- visão "Por campanha" (padrão) ---------- */
(function(){var v=lerGuardado('saga-mkt-visao');if(v==='campanhas'||!v||(v==='quadros'&&!lerGuardado('saga-mkt-visao-v2'))){state.visaoArt='campanhas';}guardar('saga-mkt-visao-v2','1');})();
var renderBarraOrig=renderBarraArtes;
renderBarraArtes=function(base){
  var sv=document.getElementById('segVisao');
  if(!sv.dataset.mkc){sv.dataset.mkc='1';sv.dataset.montado='';sv.setAttribute('data-saga-faixa','');}
  grupoFixo(sv,[['campanhas','Por campanha',ICO_CAMP],['quadros','Quadros',ICO.quadros],['kanban','Por situação',ICO.kanban],['lista','Lista',ICO.lista]].map(function(o){return '<button type="button" data-visao="'+o[0]+'">'+o[2]+o[1]+'</button>';}).join(''),'data-visao',state.visaoArt);
  // a barra original esconde o tamanho fora dos "Quadros": aqui também vale para "Por campanha"
  var vis=state.visaoArt;if(vis==='campanhas')state.visaoArt='quadros';
  try{renderBarraOrig(base);}finally{state.visaoArt=vis;}
  sv.querySelectorAll('[data-visao]').forEach(function(b){b.classList.toggle('active',b.dataset.visao===state.visaoArt);});
  if(state.pasta&&state.pasta.tipo==='excluidas'){mkRecolher(document.getElementById('pillsSit'),true);}
};
// guarda a escolha "Por campanha" (o código da tela só conhece quadros/kanban/lista)
document.getElementById('segVisao').addEventListener('click',function(e){var b=e.target.closest('[data-visao]');if(b&&b.dataset.visao==='campanhas')guardar('saga-mkt-visao','campanhas');});

function capaHtml(artes){
  var cri=criativosDe(artes),fotos=[];
  cri.forEach(function(c){c.paginas.forEach(function(m){fotos.push(m);});});
  var vis=fotos.filter(function(m){var v=visual(m);return (v.tipo==='imagem'||v.tipo==='video'||v.tipo==='drive'||v.tipo==='youtube');});
  var lista=(vis.length?vis:fotos).slice(0,3),resto=fotos.length-lista.length;
  if(lista.length<3)return '<div class="mkc-capa uma"><div class="q">'+miniatura(lista[0],'mq-img')+'</div></div>';
  return '<div class="mkc-capa"><div class="q">'+miniatura(lista[0],'mq-img')+'</div><div class="lado"><div class="q">'+miniatura(lista[1],'mq-img')+'</div><div class="q">'+miniatura(lista[2],'mq-img')+(resto>0?'<span class="mais">+'+resto+'</span>':'')+'</div></div></div>';
}
function cartaoCampanha(g){
  var c=g.camp,t=c?temaDe(c.tema_id):null,artes=g.artes,cri=criativosDe(artes);
  var nRev=artes.filter(function(m){return m.status_fluxo==='em_revisao';}).length,nAj=artes.filter(function(m){return m.status_fluxo==='ajuste';}).length;
  var nAp=artes.filter(function(m){return m.status_fluxo==='aprovado'||m.status_fluxo==='publicado';}).length,nNov=comentariosNovos(g.chave,artes);
  var selo=nRev?['Esperando análise','#e0a93b']:nAj?['Ajuste pedido','#f97316']:nAp===artes.length?['Tudo aprovado','#2fae7a']:null;
  var nome=c?c.nome:'Sem campanha',s=c?statusInfo(c.status):null;
  var chips=[];
  if(nRev)chips.push('<span class="mkc-chip" style="--c:#e0a93b">'+nRev+' esperando análise</span>');
  if(nAj)chips.push('<span class="mkc-chip" style="--c:#f97316">'+nAj+' com ajuste</span>');
  if(nAp)chips.push('<span class="mkc-chip" style="--c:#2fae7a">'+nAp+' aprovada'+(nAp===1?'':'s')+'</span>');
  if(nNov)chips.push('<span class="mkc-chip" style="--c:#4b8af5" title="Comentários desde a última vez que você abriu esta campanha">'+BALAO+nNov+' comentário'+(nNov===1?' novo':'s novos')+'</span>');
  var nRej=artes.filter(function(m){return m.status_fluxo==='reprovado';}).length;
  if(nRej&&state.estadoArt!=='rejeitados')chips.push('<span class="mkc-chip" style="--c:#e5484d">'+nRej+' rejeitada'+(nRej===1?'':'s')+'</span>');
  if(state.estadoArt==='rejeitados')selo=['Rejeitado','#e5484d'];
  var arqIds=idsArquivaveis(artes),canto='';
  if(arqIds.length&&ehAprovador()){
    canto=state.escolher?'<label class="mkc-marca" title="Escolher para arquivar"><input type="checkbox" data-mk-escolher="'+esc(g.chave)+'"'+(state.escolhidos[g.chave]?' checked':'')+' aria-label="'+esc('Escolher '+nome+' para arquivar')+'"></label>'
      :'<button class="mkc-arq" type="button" data-mk-arqcamp="'+esc(g.chave)+'" title="'+esc('Arquivar os criativos rejeitados ou publicados desta campanha ('+arqIds.length+' página'+(arqIds.length===1?'':'s')+')')+'">Arquivar</button>';
  }
  return '<article class="mkc-card'+(state.escolher&&state.escolhidos[g.chave]?' escolhido':'')+'" data-mk-camp="'+esc(g.chave)+'" tabindex="0" role="button" aria-label="'+esc(nome+': '+artes.length+' artes'+(nRev?', '+nRev+' esperando análise':''))+'">'
    +'<div style="position:relative">'+capaHtml(artes)+(selo?'<span class="mkc-selo" style="--c:'+selo[1]+'">'+esc(selo[0])+'</span>':'')+canto+'</div>'
    +'<div class="mkc-corpo"><div class="mkc-nome">'+esc(nome)+'</div>'
    +'<div class="mkc-sub">'+(t?'<span class="bolinha" style="--c:'+esc(t.cor||'#c9a84c')+'"></span><span>'+esc(t.nome)+'</span>':'<span>'+(c?'Sem pasta':'Artes que ainda não estão em campanha')+'</span>')+(s?'<span>·</span><span>'+esc(s.nome)+'</span>':'')+'</div>'
    +'<div class="mkc-num"><b>'+artes.length+'</b> arte'+(artes.length===1?'':'s')+' · <b>'+cri.length+'</b> criativo'+(cri.length===1?'':'s')+'</div>'
    +(chips.length?'<div class="mkc-chips">'+chips.join('')+'</div>':'')
    +'<div class="mkc-abas">'+cri.slice(0,5).map(function(k){return '<span class="mkc-aba">'+esc(k.nome)+' · '+k.paginas.length+'</span>';}).join('')+(cri.length>5?'<span class="mkc-aba">+'+(cri.length-5)+'</span>':'')+'</div>'
    +'</div></article>';
}
function cartaoExcluida(m){
  var c=campDe(m.campanha_id);
  return '<article class="mkc-card mkc-excl" data-mk-excl="'+esc(m.id)+'"><div class="mkc-capa uma"><div class="q">'+miniatura(m,'mq-img')+'</div></div>'
    +'<div class="mkc-corpo"><div class="mq-nome">'+esc(m.nome_arquivo)+'</div><div class="mkc-sub"><span>'+esc(c?c.nome:'Sem campanha')+(m.aba?' · '+m.aba:'')+'</span></div>'
    +'<div class="motivo">Excluída em '+esc(dataHoraBR(m.excluido_em))+(m.excluido_por_id?' por '+esc(nomeUsuario(m.excluido_por_id)||'—'):'')+'<br>Motivo: '+esc(m.excluido_motivo||'—')+'</div>'
    +'<div style="margin-top:6px"><button class="btn-secondary btn-sm" type="button" data-mk-restaurar="'+esc(m.id)+'">Restaurar</button></div></div></article>';
}

var materiaisDaPastaOrig=materiaisDaPasta;
materiaisDaPasta=function(p){p=p||state.pasta;if(p.tipo==='excluidas')return state.excluidas||[];return materiaisDaPastaOrig(p).filter(function(m){return estadoDe(m)===state.estadoArt;});};
function contarEstados(){
  var n={andamento:0,rejeitados:0,arquivados:0},est=state.estadoArt;
  // conta CRIATIVOS (cada aba de um cartão), não páginas
  ['andamento','rejeitados','arquivados'].forEach(function(k){state.estadoArt=k;n[k]=campanhasDe(materiaisDaPasta().filter(bateBusca)).reduce(function(s,g){return s+criativosDe(g.artes).length;},0);});
  state.estadoArt=est;return n;
}
var renderCabOrig=renderCab;
renderCab=function(){
  if(state.pasta.tipo!=='excluidas')return renderCabOrig();
  document.getElementById('mkCab').innerHTML='<div class="mk-cab-txt"><h2>Artes excluídas</h2><p>Só o administrador vê. Nada foi apagado: os arquivos, os comentários e as versões continuam guardados. "Restaurar" devolve a arte para a campanha.</p></div>';
};
var renderPastasOrig=renderPastas;
renderPastas=function(){
  renderPastasOrig();
  var n=(state.excluidas||[]).length,el=document.getElementById('mkPastas');
  if(!el||!n||!podeApagar())return;
  var ativo=state.pasta.tipo==='excluidas';
  el.insertAdjacentHTML('beforeend','<span class="sep"></span><button class="pasta-chip'+(ativo?' active':'')+'" type="button" data-pasta="excluidas" title="Artes excluídas (só o administrador vê)"><span class="ico">'+LIXEIRA+'</span><span class="t">Excluídas</span><span class="n">'+n+'</span></button>');
};

var renderArtesOrig=renderArtes;

// Quadros, Por situação e Lista: UM quadrado por criativo (não um por página). A página que pede atenção representa o
// criativo; o clique abre a janela do criativo (abas, páginas e setas), como no cartão da campanha.
var PRIO_SIT={em_revisao:0,ajuste:1,rascunho:2,aprovado:3,publicado:4,reprovado:5};
function umPorCriativo(lista){
  var out=[];
  campanhasDe(lista).forEach(function(g){criativosDe(g.artes).forEach(function(c){
    var rep=c.paginas.slice().sort(function(a,b){return (PRIO_SIT[a.status_fluxo]??9)-(PRIO_SIT[b.status_fluxo]??9);})[0];
    var r=Object.assign({},rep);
    if(c.paginas.length>1||rep.carrossel_id){r.nome_arquivo=String(rep.nome_arquivo||'').replace(/\s·\s\d+\sde\s\d+$/,'')||c.nome;}
    r._pags=c.paginas.length;out.push(r);
  });});
  return out;
}
async function renderUmPorCriativo(){
  var orig=materiaisDaPasta,n={};
  materiaisDaPasta=function(p){var l=umPorCriativo(orig(p));l.forEach(function(m){n[m.id]=m._pags;});return l;};
  var pr;try{pr=renderArtesOrig();}finally{materiaisDaPasta=orig;}
  await pr;
  var g=document.getElementById('gradeArtes');if(!g)return;
  g.querySelectorAll('[data-mat]').forEach(function(el){var k=n[el.dataset.mat];if(!(k>1))return;
    var lugar=el.querySelector('.mq-thumb')||el.querySelector('.mini-tab');if(!lugar||lugar.querySelector('.mkc-pags'))return;
    lugar.insertAdjacentHTML('beforeend','<span class="mkc-pags" title="'+k+' páginas neste criativo">'+k+' páginas</span>');});
}
renderArtes=async function(){
  if(!state.pode.verMateriais)return renderArtesOrig();
  var excl=state.pasta.tipo==='excluidas';
  renderEstados(excl);
  if(!excl&&state.estadoArt==='arquivados')return renderArquivados();
  if(state.visaoArt!=='campanhas'&&!excl)return renderUmPorCriativo();
  var tk=++state.tkArtes;
  renderCab();
  var base=materiaisDaPasta().filter(bateBusca);
  renderBarraArtes(base);
  var g=document.getElementById('gradeArtes');
  if(!base.length){g.innerHTML=excl?'<div class="panel vazio">Nenhuma arte excluída.</div>':state.estadoArt==='rejeitados'?'<div class="panel vazio">Nenhum criativo rejeitado'+(state.busca.trim()?' com essa busca':'')+'. Quando um criativo inteiro é rejeitado, ele sai de "Em andamento" e vem para cá.</div>':vazioArtes();return;}
  var lista=excl||state.filtroSit==='todos'?base:base.filter(function(m){return m.status_fluxo===state.filtroSit;});
  var grupos=excl?null:campanhasDe(lista);
  // a capa e a contagem usam a campanha inteira (dentro da pasta), não só as da situação escolhida
  if(grupos)grupos.forEach(function(gr){gr.artes=base.filter(function(m){return chaveCamp(m)===gr.chave;});});
  var cam=[];(excl?lista:[].concat.apply([],grupos.map(function(gr){return criativosDe(gr.artes).reduce(function(s,c){return s.concat(c.paginas);},[]).slice(0,3);}))).forEach(function(m){if(m.caminho_storage&&/imagem|video/.test(tipoArquivo(m)))cam.push(m.caminho_storage);});
  await garantirUrls(cam);
  if(tk!==state.tkArtes)return;
  if(excl)g.innerHTML='<div class="mq-grade '+state.tamArt+'">'+lista.map(cartaoExcluida).join('')+'</div>';
  else g.innerHTML=grupos.length?'<div class="mq-grade '+state.tamArt+'">'+grupos.map(cartaoCampanha).join('')+'</div>':'<div class="panel vazio">Nenhuma campanha com artes nesta situação.</div>';
  ligarFallbackImgs(g);
};

function abrirCampanhaArtes(k){
  var artes=state.materiais.filter(function(m){return chaveCamp(m)===k&&estadoDe(m)===state.estadoArt;});
  if(!artes.length)return;
  // abre no 1º criativo; se houver algo esperando análise, na 1ª página que espera
  var cri=criativosDe(artes),alvo=null;
  cri.some(function(c){return c.paginas.some(function(m){if(m.status_fluxo==='em_revisao'||m.status_fluxo==='ajuste'){alvo=m;return true;}return false;});});
  abrirMaterial((alvo||cri[0].paginas[0]).id);
}
var grade=document.getElementById('gradeArtes');
grade.addEventListener('click',function(e){
  var r=e.target.closest('[data-mk-restaurar]');if(r){e.stopPropagation();restaurar([r.dataset.mkRestaurar]);return;}
  var ac=e.target.closest('[data-mk-arqcamp]');if(ac){e.stopPropagation();arquivarCampanhas([ac.dataset.mkArqcamp]);return;}
  var de=e.target.closest('[data-mk-desarq]');if(de){e.stopPropagation();var dd=de.dataset.mkDesarq.split(',');desarquivarIds(dd,'o criativo',false);return;}
  var te=e.target.closest('[data-mk-tema]');if(te){e.stopPropagation();abrirCampanha(te.dataset.mkTema);return;}
  var ab=e.target.closest('[data-mk-abrir]');if(ab){abrirMaterial(ab.dataset.mkAbrir);return;}
  var mc=e.target.closest('.mkc-marca');if(mc){e.stopPropagation();var cb=mc.querySelector('input');if(e.target!==cb)cb.checked=!cb.checked;state.escolhidos[cb.dataset.mkEscolher]=cb.checked;var card=mc.closest('.mkc-card');if(card)card.classList.toggle('escolhido',cb.checked);renderEstados(false);return;}
  var c=e.target.closest('[data-mk-camp]');if(!c)return;
  if(state.escolher){var cx=c.querySelector('[data-mk-escolher]');if(cx){cx.checked=!cx.checked;state.escolhidos[cx.dataset.mkEscolher]=cx.checked;c.classList.toggle('escolhido',cx.checked);renderEstados(false);}return;}
  abrirCampanhaArtes(c.dataset.mkCamp);
});
grade.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){if(e.target.closest('button,input,label'))return;var c=e.target.closest('.mkc-card[data-mk-camp]');if(c){e.preventDefault();if(state.escolher)return;abrirCampanhaArtes(c.dataset.mkCamp);return;}var a=e.target.closest('.mkc-card[data-mk-abrir]');if(a){e.preventDefault();abrirMaterial(a.dataset.mkAbrir);}}});

/* ---------- janela: abas dos criativos, páginas e setas ---------- */
var corpo=document.querySelector('#modalVerMaterial .modal-body');
var topo=document.createElement('div');topo.className='mkx-topo';topo.id='mkxTopo';
topo.innerHTML='<div class="mkx-abas" id="mkxAbas" role="tablist" aria-label="Criativos da campanha"></div><div class="mkx-cri" id="mkxCri"></div>';
corpo.insertBefore(topo,corpo.firstChild);
var pv=document.getElementById('mvPreview'),palco=document.createElement('div');palco.className='mv-palco';
pv.parentNode.insertBefore(palco,pv);palco.appendChild(pv);
palco.insertAdjacentHTML('beforeend','<button type="button" class="mkx-seta e" id="mkxAnt" aria-label="Página anterior">'+SETA_E+'</button><button type="button" class="mkx-seta d" id="mkxProx" aria-label="Próxima página">'+SETA_D+'</button><span class="mkx-pag-info" id="mkxInfo"></span>');
palco.insertAdjacentHTML('afterend','<div class="mkx-pags" id="mkxPags" aria-label="Páginas do criativo"></div>');
var ctx={camp:null,cri:[],atual:null,pagina:-1};

function contexto(id){
  var m=state.materiais.find(function(x){return x.id===id;});if(!m)return null;
  var k=chaveCamp(m),e=estadoDe(m),artes=state.materiais.filter(function(x){return chaveCamp(x)===k&&estadoDe(x)===e;}),cri=criativosDe(artes);
  var ci=cri.findIndex(function(c){return c.paginas.some(function(p){return p.id===id;});});
  return {m:m,camp:k,estado:e,cri:cri,ci:ci,pi:ci<0?-1:cri[ci].paginas.findIndex(function(p){return p.id===id;})};
}
async function renderContexto(id){
  var x=contexto(id);if(!x){topo.hidden=true;return;}
  ctx=x;marcarVisto(x.camp);
  var c=x.camp==='sem'?null:campDe(x.camp),cr=x.cri[x.ci],pags=cr.paginas;
  document.getElementById('mvTitulo').textContent=c?c.nome:'Sem campanha';
  var sub=document.getElementById('mvSub');sub.textContent=cr.nome+(pags.length>1?' · página '+(x.pi+1)+' de '+pags.length:'')+' · '+x.m.nome_arquivo+' · '+sub.textContent.split(' · ').slice(1).join(' · ');
  // abas
  var ab=document.getElementById('mkxAbas');
  ab.innerHTML=x.cri.map(function(k,i){
    var esp=k.paginas.filter(function(p){return p.status_fluxo==='em_revisao';}).length,aj=k.paginas.some(function(p){return p.status_fluxo==='ajuste';});
    var cor=aj?'#f97316':esp?'#e0a93b':k.paginas.every(function(p){return p.status_fluxo==='aprovado'||p.status_fluxo==='publicado';})?'#2fae7a':'';
    return '<button type="button" role="tab" data-mkx-cri="'+i+'" aria-selected="'+(i===x.ci)+'"'+(i===x.ci?' class="active"':'')+'>'+(cor?'<span class="pt" style="--c:'+cor+'"></span>':'')+esc(k.nome)+'<span class="n">'+k.paginas.length+'</span></button>';
  }).join('');
  topo.hidden=false;
  ab.hidden=x.cri.length<2&&pags.length<2;
  // ações do criativo
  var ap=ehAprovador(),acs=[];
  if(ap&&pags.length>1&&x.estado!=='arquivados'){
    var temRev=pags.some(function(p){return ['em_revisao','ajuste','reprovado','rascunho'].indexOf(p.status_fluxo)>=0;});
    if(temRev)acs.push('<button class="btn-primary btn-sm" type="button" data-mkx-dec="aprovado">Aprovar o criativo inteiro</button>');
    if(pags.some(function(p){return ['em_revisao','aprovado','rascunho'].indexOf(p.status_fluxo)>=0;}))acs.push('<button class="btn-secondary btn-sm" type="button" data-mkx-dec="ajuste">Pedir ajuste no criativo</button>');
    if(pags.some(function(p){return ['em_revisao','ajuste','aprovado','rascunho'].indexOf(p.status_fluxo)>=0;}))acs.push('<button class="btn-danger btn-sm" type="button" data-mkx-dec="reprovado">Rejeitar o criativo</button>');
    if(pags.some(function(p){return p.status_fluxo==='aprovado';}))acs.push('<button class="btn-secondary btn-sm" type="button" data-mkx-dec="publicado">Marcar o criativo publicado</button>');
  }
  var podeRen=ap||pags.every(function(p){return souDono(p);});
  var extras=[];
  if(ap&&x.estado==='arquivados')extras.push('<button class="btn-primary btn-sm" type="button" data-mkx="desarquivar">Desarquivar o criativo</button>');
  else if(ap&&pags.every(function(p){return p.status_fluxo==='reprovado'||p.status_fluxo==='publicado';}))extras.push('<button class="btn-secondary btn-sm" type="button" data-mkx="arquivar">Arquivar o criativo</button>');
  if(podeRen)extras.push('<button class="btn-secondary btn-sm" type="button" data-mkx="renomear">Renomear a aba</button>');
  if(podeApagar())extras.push('<button class="btn-danger btn-sm" type="button" data-mkx="excluir-criativo">Excluir o criativo</button>');
  var resumo=pags.length>1?pags.filter(function(p){return p.status_fluxo==='aprovado'||p.status_fluxo==='publicado';}).length+' de '+pags.length+' aprovadas':'';
  document.getElementById('mkxCri').innerHTML=(acs.length||extras.length||resumo)?'<span class="rot">'+esc(cr.nome)+'</span>'+(resumo?'<span>'+esc(resumo)+'</span>':'')+'<span class="sep"></span>'+acs.join('')+extras.join(''):'';
  // páginas
  var cam=pags.filter(function(p){return p.caminho_storage&&/imagem|video/.test(tipoArquivo(p));}).map(function(p){return p.caminho_storage;});
  await garantirUrls(cam);
  if(state.matAberto!==id)return;
  var el=document.getElementById('mkxPags');
  el.hidden=pags.length<2;
  el.innerHTML=pags.map(function(p,i){
    var f=FLUXO[p.status_fluxo]||FLUXO.rascunho,nc=nComentarios(p);
    return '<button type="button" class="mkx-pag'+(i===x.pi?' active':'')+'" data-mkx-pag="'+esc(p.id)+'" aria-label="'+esc('Página '+(i+1)+': '+f.nome+(nc?', '+nc+' comentário'+(nc===1?'':'s'):''))+'" title="'+esc('Página '+(i+1)+' · '+f.nome+(p.versao>1?' · versão '+p.versao:''))+'">'
      +miniatura(p,'mq-img')+'<span class="num">'+(i+1)+'</span>'+(nc?'<span class="com">'+BALAO+nc+'</span>':'')+(p.status_fluxo==='ajuste'?'<span class="aj" title="Ajuste pedido">!</span>':'')+'<span class="st" style="--c:'+f.cor+'"></span></button>';
  }).join('');
  ligarFallbackImgs(el);
  var at=el.querySelector('.mkx-pag.active');if(at&&at.scrollIntoView)at.scrollIntoView({block:'nearest',inline:'nearest'});
  var a=document.getElementById('mkxAnt'),p2=document.getElementById('mkxProx'),info=document.getElementById('mkxInfo');
  a.hidden=p2.hidden=info.hidden=pags.length<2;a.disabled=x.pi<=0;p2.disabled=x.pi>=pags.length-1;info.textContent=(x.pi+1)+' de '+pags.length;
}
var abrirMaterialOrig=abrirMaterial;
abrirMaterial=async function(id,o){
  var r=abrirMaterialOrig(id,o);
  try{await renderContexto(id);}catch(e){}
  return r;
};
function irPagina(d){
  if(!ctx||ctx.ci<0)return;var pags=ctx.cri[ctx.ci].paginas,j=ctx.pi+d;
  if(j<0||j>=pags.length)return;abrirMaterial(pags[j].id);
}
document.getElementById('mkxAnt').addEventListener('click',function(){irPagina(-1);});
document.getElementById('mkxProx').addEventListener('click',function(){irPagina(1);});
document.getElementById('mkxPags').addEventListener('click',function(e){var b=e.target.closest('[data-mkx-pag]');if(b&&b.dataset.mkxPag!==state.matAberto)abrirMaterial(b.dataset.mkxPag);});
document.getElementById('mkxAbas').addEventListener('click',function(e){
  var b=e.target.closest('[data-mkx-cri]');if(!b)return;var c=ctx.cri[Number(b.dataset.mkxCri)];if(!c)return;
  var alvo=c.paginas.find(function(p){return p.status_fluxo==='em_revisao'||p.status_fluxo==='ajuste';})||c.paginas[0];
  if(alvo.id!==state.matAberto)abrirMaterial(alvo.id);
});
document.getElementById('modalVerMaterial').addEventListener('keydown',function(e){
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  var t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;
  if(t&&t.closest&&t.closest('[role=tablist]'))return;
  e.preventDefault();irPagina(e.key==='ArrowLeft'?-1:1);
});
document.getElementById('mkxCri').addEventListener('click',function(e){
  var d=e.target.closest('[data-mkx-dec]');if(d){decidirCriativo(d.dataset.mkxDec,d);return;}
  var b=e.target.closest('[data-mkx]');if(!b)return;
  if(b.dataset.mkx==='renomear')renomearAba();else if(b.dataset.mkx==='excluir-criativo')excluir('criativo');
  else if(b.dataset.mkx==='arquivar')arquivarIds(ctx.cri[ctx.ci].paginas.map(function(p){return p.id;}),'o criativo "'+ctx.cri[ctx.ci].nome+'"',true);
  else if(b.dataset.mkx==='desarquivar')desarquivarIds(ctx.cri[ctx.ci].paginas.map(function(p){return p.id;}),'o criativo "'+ctx.cri[ctx.ci].nome+'"',true);
});

async function decidirCriativo(acao,btn){
  var pags=ctx.cri[ctx.ci].paginas,ids=pags.map(function(p){return p.id;}),txt=document.getElementById('mvTexto').value.trim();
  if((acao==='ajuste'||acao==='reprovado')&&!txt){showToast('Escreva no comentário (embaixo, à direita) o que precisa mudar no criativo.','error');var ta=document.getElementById('mvTexto');ta.focus();return;}
  var nomes={aprovado:['Aprovar o criativo inteiro','Aprovar'],ajuste:['Pedir ajuste no criativo inteiro','Pedir ajuste'],reprovado:['Rejeitar o criativo inteiro','Rejeitar'],publicado:['Marcar o criativo como publicado','Marcar publicado']}[acao];
  if(!(await sagaConfirmar(nomes[0],'Vale para as '+ids.length+' páginas de "'+ctx.cri[ctx.ci].nome+'". As que já estão nessa situação, ou que não podem ir para ela, ficam como estão. Quem enviou recebe um aviso só.'+(txt?' O comentário vai para cada página.':''),nomes[1],acao==='reprovado')))return;
  btn.disabled=true;
  var r=await _sb.rpc('material_decidir_varios',{p_ids:ids,p_acao:acao,p_texto:txt||null});
  if(r.error&&/material_decidir_varios|PGRST202|42883/.test((r.error.message||'')+(r.error.code||''))){
    // sem o bloco 719 no banco: decide página por página
    var feitos=0,erros=[];
    for(var i=0;i<pags.length;i++){var p=pags[i];if(p.status_fluxo===acao)continue;var q=await _sb.rpc('material_decidir',{p_material:p.id,p_acao:acao,p_texto:txt||null});if(q.error)erros.push((i+1)+': '+erroTexto(q.error));else feitos++;}
    r={data:{feitos:feitos,pulados:erros.map(function(e){return {motivo:e};})},error:null};
  }
  btn.disabled=false;
  if(r.error){showToast('Não foi possível decidir o criativo. Tente de novo. Detalhes: '+esc(erroTexto(r.error)),'error');return;}
  var d=r.data||{},np=(d.pulados||[]).length;
  var mudou=acao==='reprovado'&&d.feitos?' O criativo foi para "Rejeitados".':'';
  showToast(esc((d.feitos||0)+' página'+(d.feitos===1?'':'s')+' decidida'+(d.feitos===1?'':'s')+(np?'; '+np+' ficou'+(np===1?'':'ram')+' como estava'+(np===1?'':'m'):'')+'.'+mudou),d.feitos?'success':'warning');
  document.getElementById('mvTexto').value='';state.pino=null;state.marcando=false;
  await carregarTudo();await abrirMaterial(state.matAberto);
}
async function renomearAba(){
  var cr=ctx.cri[ctx.ci],ids=cr.paginas.map(function(p){return p.id;});
  var novo=await sagaPerguntar('Renomear a aba','Nome do criativo ou formato (ex.: Feed, Stories, Reels). Vale para as '+ids.length+' página'+(ids.length===1?'':'s')+'.',{rotulo:'Nome da aba',valor:cr.paginas[0].aba||cr.nome,botao:'Renomear',obrigatorio:true});
  if(novo==null)return;novo=String(novo).trim().slice(0,60);if(!novo)return;
  var r=await _sb.rpc('material_aba_salvar',{p_ids:ids,p_aba:novo});
  if(r.error){showToast('Não foi possível renomear a aba. Detalhes: '+esc(erroTexto(r.error)),'error');return;}
  showToast('Aba renomeada para "'+esc(novo)+'".','success');await carregarTudo();await abrirMaterial(state.matAberto);
}

/* ---------- excluir (lógico, só o administrador) e restaurar ---------- */
async function excluir(escopo){
  if(!podeApagar()){showToast('Só o administrador pode excluir artes.','error');return;}
  var m=state.materiais.find(function(x){return x.id===state.matAberto;});if(!m)return;
  var cr=ctx&&ctx.ci>=0?ctx.cri[ctx.ci]:null,ids=escopo==='criativo'&&cr?cr.paginas.map(function(p){return p.id;}):[m.id];
  var oque=escopo==='criativo'?'o criativo "'+cr.nome+'" ('+ids.length+' página'+(ids.length===1?'':'s')+')':'a arte "'+m.nome_arquivo+'"';
  var motivo=await sagaPerguntar(escopo==='criativo'?'Excluir o criativo':'Excluir a arte','Por que excluir '+oque+'? O motivo fica no Registro de atividades.',{rotulo:'Motivo',dica:'Ex.: arte de teste; criativo refeito em outra campanha',botao:'Continuar',obrigatorio:true,linhas:2});
  if(motivo==null)return;motivo=String(motivo).trim();
  if(motivo.length<5){showToast('Escreva o motivo da exclusão (pelo menos 5 letras).','error');return;}
  if(!(await sagaConfirmar(escopo==='criativo'?'Excluir o criativo':'Excluir a arte','Excluir '+oque+'? Ela sai das listas, mas nada é apagado: os arquivos, os comentários e as versões ficam guardados e o senhor pode restaurar em "Excluídas".','Excluir',true)))return;
  var r=await _sb.rpc('material_excluir',{p_ids:ids,p_motivo:motivo});
  if(r.error){showToast('Não foi possível excluir. Detalhes: '+esc(erroTexto(r.error)),'error');return;}
  var outra=null;
  if(cr&&escopo!=='criativo'){outra=cr.paginas.find(function(p){return ids.indexOf(p.id)<0;});}
  if(!outra&&ctx&&ctx.cri){ctx.cri.some(function(c){var p=c.paginas.find(function(z){return ids.indexOf(z.id)<0;});if(p){outra=p;return true;}return false;});}
  showToast((r.data||0)+(r.data===1?' arte excluída.':' artes excluídas.')+' <button class="lnk" type="button" data-mk-desfazer="'+esc(ids.join(','))+'">Desfazer</button>','success');
  await carregarTudo();
  if(outra)await abrirMaterial(outra.id);else fecharModal('modalVerMaterial');
}
async function restaurar(ids){
  var r=await _sb.rpc('material_restaurar',{p_ids:ids});
  if(r.error){showToast('Não foi possível restaurar. Detalhes: '+esc(erroTexto(r.error)),'error');return;}
  showToast((r.data||0)+(r.data===1?' arte restaurada.':' artes restauradas.'),'success');await carregarTudo();
}
document.getElementById('toastWrap').addEventListener('click',function(e){var b=e.target.closest('[data-mk-desfazer]');if(!b)return;b.disabled=true;restaurar(b.dataset.mkDesfazer.split(','));});
// o "Excluir" da página passa a ser a exclusão lógica (com motivo e confirmação)
excluirMaterial=function(){return excluir('arte');};
var bEx=document.getElementById('mvExcluir');if(bEx)bEx.textContent='Excluir esta página';

/* ---------- envio pela tela: criativo (aba) e ordem das páginas ---------- */
var mm=document.querySelector('#modalMaterial .grid3');
if(mm){
  mm.insertAdjacentHTML('afterend','<div class="campo"><label for="mmAba">Criativo (aba)</label><input id="mmAba" maxlength="60" list="mmAbaLista" placeholder="Ex.: Feed, Stories, Reels" autocomplete="off"><datalist id="mmAbaLista"></datalist><span class="ajuda">Opcional. As imagens deste envio entram juntas nessa aba do cartão da campanha, como páginas, na ordem da lista (use ▲ ▼ para mudar).</span></div>');
}
function abasDaCampanha(){
  var camp=document.getElementById('mmCampanha').value||null,v={};
  state.materiais.forEach(function(m){if((m.campanha_id||null)===camp&&m.aba)v[m.aba]=1;});
  document.getElementById('mmAbaLista').innerHTML=Object.keys(v).map(function(a){return '<option value="'+esc(a)+'">';}).join('');
}
var abrirEnvioOrig=abrirEnvio;
abrirEnvio=function(pre){abrirEnvioOrig(pre);var a=document.getElementById('mmAba');if(a)a.value='';abasDaCampanha();};
document.getElementById('mmCampanha').addEventListener('change',abasDaCampanha);
renderItens=function(){
  var el=document.getElementById('mmLista'),n0=state.itens.length;
  el.innerHTML=state.itens.map(function(x,i){
    var k=x.link?linkInfo(x.link).tipo:tipoDoArquivo(x.arq);
    var rot=x.link?(k==='drive'?'Drive':k==='youtube'?'YouTube':'Link'):(k==='arte'?'Imagem':k==='video'?'Vídeo':'Arquivo');
    var st=x.st==='ok'?'<span class="st ok">Enviado</span>':x.st==='enviando'?'<span class="st">Enviando…</span>':x.st==='erro'?'<span class="st erro">'+esc(x.msg||'Erro')+'</span>':'<span class="st">'+(x.arq?tamanho(x.arq.size):'link')+'</span>';
    var livre=x.st===''||x.st==='erro';
    return '<div class="arq">'+(n0>1?'<span class="mm-pg" title="Página">'+(i+1)+'</span>':'')+'<span class="k">'+rot+'</span><input class="n" data-nome="'+i+'" value="'+esc(x.nome)+'" maxlength="200" aria-label="Nome do item"'+(livre?'':' disabled')+'>'+st
      +(livre&&n0>1?'<span class="mm-ordem"><button type="button" data-mover="'+i+'" data-d="-1" aria-label="Subir"'+(i===0?' disabled':'')+'>▲</button><button type="button" data-mover="'+i+'" data-d="1" aria-label="Descer"'+(i===n0-1?' disabled':'')+'>▼</button></span>':'')
      +(livre?'<button type="button" data-tirar="'+i+'" title="Tirar da lista" aria-label="Tirar da lista">✕</button>':'')+'</div>';
  }).join('');
  el.querySelectorAll('[data-tirar]').forEach(function(b){b.addEventListener('click',function(){state.itens.splice(Number(b.dataset.tirar),1);renderItens();});});
  el.querySelectorAll('[data-mover]').forEach(function(b){b.addEventListener('click',function(){var i=Number(b.dataset.mover),j=i+Number(b.dataset.d);if(j<0||j>=state.itens.length)return;var t=state.itens[i];state.itens[i]=state.itens[j];state.itens[j]=t;renderItens();});});
  el.querySelectorAll('[data-nome]').forEach(function(inp){inp.addEventListener('input',function(){var it=state.itens[Number(inp.dataset.nome)];if(it)it.nome=inp.value;});});
  var n=state.itens.filter(function(x){return x.st==='';}).length,btn=document.getElementById('mmEnviar');
  btn.textContent=n>1?'Enviar '+n+' itens para aprovação':'Enviar para aprovação';
};
function uuid(){if(window.crypto&&crypto.randomUUID)return crypto.randomUUID();return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(c){var r=Math.random()*16|0;return (c==='x'?r:(r&3|8)).toString(16);});}
// o botão "Enviar" foi ligado pela tela à função antiga: troca o botão por uma cópia ligada à nova
(function(){var b=document.getElementById('mmEnviar');if(!b)return;var n=b.cloneNode(true);b.parentNode.replaceChild(n,b);n.addEventListener('click',function(){enviarMateriais();});})();
enviarMateriais=async function(){
  var fila=state.itens.filter(function(x){return x.st==='';});
  if(!fila.length){showToast('Escolha ao menos um arquivo ou cole um link.','error');return;}
  if(fila.some(function(x){return !String(x.nome||'').trim();})){showToast('Informe um nome para cada item da lista.','error');return;}
  var d=lerData('mmData','Publicar em');if(!d.ok)return;
  var tipoSel=document.getElementById('mmTipo').value,camp=document.getElementById('mmCampanha').value||null,tema=document.getElementById('mmTema').value||null;
  if(tema==='__nova')tema=null;
  var canal=document.getElementById('mmCanal').value||null;if(canal==='__nova'||canal==='__gerenciar')canal=null;
  var legenda=document.getElementById('mmLegenda').value.trim()||null,ok=0,btn=document.getElementById('mmEnviar');
  var abaEl=document.getElementById('mmAba'),aba=abaEl?abaEl.value.trim().slice(0,60):'';
  var cc=campDe(camp);if(cc&&cc.tema_id)tema=cc.tema_id;
  // páginas: o mesmo criativo quando há aba e mais de um item (a 1ª página avisa quem aprova)
  var carrossel=aba&&fila.length>1?uuid():null;
  btn.disabled=true;
  for(var i=0;i<fila.length;i++){
    var x=fila[i];x.st='enviando';renderItens();
    var base={nome_arquivo:String(x.nome).trim().slice(0,200),campanha_id:camp,tema_id:tema,canal_id:canal,publicar_em:d.iso,legenda:legenda,usuario_id:state.meuId,status_fluxo:'em_revisao'};
    if(aba)base.aba=aba;
    if(carrossel){base.carrossel_id=carrossel;base.carrossel_ordem=i+1;}
    try{
      if(x.link){
        var rl=await _sb.from('materiais_marketing').insert(Object.assign(base,{caminho_storage:null,link_externo:x.link,tipo_material:tipoSel==='auto'?'video':tipoSel,tipo_arquivo:null}));
        if(rl.error)throw rl.error;
      }else{
        var caminho=caminhoNovo(x.arq.name);
        var up=await _sb.storage.from('marketing-materiais').upload(caminho,x.arq,{contentType:x.arq.type||undefined});
        if(up.error)throw up.error;
        var ri=await _sb.from('materiais_marketing').insert(Object.assign(base,{caminho_storage:caminho,tipo_material:tipoSel==='auto'?tipoDoArquivo(x.arq):tipoSel,tipo_arquivo:x.arq.type||null,tamanho_bytes:x.arq.size||null}));
        if(ri.error){await _sb.storage.from('marketing-materiais').remove([caminho]);throw ri.error;}
      }
      x.st='ok';ok++;
    }catch(e){x.st='erro';x.msg=erroTexto(e);}
    renderItens();
  }
  btn.disabled=false;
  var falhas=fila.length-ok;
  if(ok){trocarAba('artes');await carregarTudo();}
  if(!falhas){fecharModal('modalMaterial');showToast(ok>1?ok+' itens enviados para aprovação. Quem aprova foi avisado.':'Enviado para aprovação. Quem aprova foi avisado.','success');}
  else showToast(ok+(ok===1?' item enviado':' itens enviados')+' e '+falhas+(falhas===1?' item com erro.':' itens com erro.')+' Veja o motivo na lista e tente de novo nos itens com erro.','error');
};
var mmh=document.querySelector('#modalMaterial .modal-head p');if(mmh)mmh.textContent='Cada arquivo ou link vira uma página com aprovação e comentários próprios; com "Criativo (aba)", entram juntos na aba do cartão da campanha.';


/* ---------- abas Em andamento · Rejeitados · Arquivados, arquivar e desarquivar ---------- */
var estBox=document.createElement('div');estBox.className='mk-estados';estBox.id='mkEstados';
var cab=document.getElementById('mkCab');cab.parentNode.insertBefore(estBox,cab.nextSibling);
var NOMES_EST={andamento:'Em andamento',rejeitados:'Rejeitados',arquivados:'Arquivados'};
function idsArquivaveis(artes){
  var ids=[];criativosDe(artes).forEach(function(c){if(c.paginas.every(function(p){return !p.arquivado_em&&(p.status_fluxo==='reprovado'||p.status_fluxo==='publicado');}))c.paginas.forEach(function(p){ids.push(p.id);});});
  return ids;
}
function renderEstados(excl){
  if(excl){estBox.hidden=true;return;}
  estBox.hidden=false;
  var n=contarEstados(),ap=ehAprovador();
  var nEsc=Object.keys(state.escolhidos).filter(function(k){return state.escolhidos[k];}).length;
  var html='<div class="seg" data-saga-seg role="tablist" aria-label="Situação dos criativos">'+['andamento','rejeitados','arquivados'].map(function(k){
    return '<button type="button" role="tab" data-mk-estado="'+k+'" aria-selected="'+(k===state.estadoArt)+'"'+(k===state.estadoArt?' class="active"':'')+' title="'+n[k]+' criativo'+(n[k]===1?'':'s')+'">'+NOMES_EST[k]+'<span class="n">'+n[k]+'</span></button>';}).join('')+'</div><span class="sep"></span>';
  if(state.estadoArt==='arquivados'){
    html+='<div class="seg" data-saga-seg aria-label="Agrupar os arquivados">'+[['tese','Por tese'],['mes','Por mês'],['dia','Por dia']].map(function(o){return '<button type="button" data-mk-agrupar="'+o[0]+'"'+(o[0]===agrupar()?' class="active"':'')+'>'+o[1]+'</button>';}).join('')+'</div>';
    if(podeApagar()&&state.arqConfig)html+='<span class="info">Arquivamento automático: '+(state.arqConfig.ativo?'rejeitados parados há mais de '+state.arqConfig.dias+' dias':'desligado')+'</span><button class="btn-secondary btn-sm" type="button" data-mk-arqconfig>Mudar</button>';
  }else if(ap&&state.visaoArt==='campanhas'){
    if(state.escolher)html+='<span class="info">'+nEsc+' campanha'+(nEsc===1?'':'s')+' escolhida'+(nEsc===1?'':'s')+'</span><button class="btn-primary btn-sm" type="button" data-mk-arqesc'+(nEsc?'':' disabled')+'>Arquivar as escolhidas</button><button class="btn-secondary btn-sm" type="button" data-mk-escolher-sair>Cancelar</button>';
    else html+='<button class="btn-secondary btn-sm" type="button" data-mk-escolher-entrar title="Escolher várias campanhas e arquivar de uma vez os criativos rejeitados ou publicados">Escolher várias para arquivar</button>';
  }
  estBox.innerHTML=html;
}
estBox.addEventListener('click',async function(e){
  var b=e.target.closest('[data-mk-estado]');
  if(b){if(b.dataset.mkEstado===state.estadoArt)return;state.estadoArt=b.dataset.mkEstado;state.escolher=false;state.escolhidos={};
    if(state.estadoArt==='arquivados'&&!state.arqConfig)await lerConfigArquivo();renderPastas();renderArtes();if(typeof renderGraficosMarketing==='function')renderGraficosMarketing();return;}
  var a=e.target.closest('[data-mk-agrupar]');if(a){guardar('saga-mkt-arq-agrupar',a.dataset.mkAgrupar);renderArtes();return;}
  if(e.target.closest('[data-mk-escolher-entrar]')){state.escolher=true;state.escolhidos={};renderArtes();return;}
  if(e.target.closest('[data-mk-escolher-sair]')){state.escolher=false;state.escolhidos={};renderArtes();return;}
  if(e.target.closest('[data-mk-arqesc]')){arquivarCampanhas(Object.keys(state.escolhidos).filter(function(k){return state.escolhidos[k];}));return;}
  if(e.target.closest('[data-mk-arqconfig]'))mudarConfigArquivo();
});
function agrupar(){var v=lerGuardado('saga-mkt-arq-agrupar');return v==='mes'||v==='dia'?v:'tese';}
async function lerConfigArquivo(){try{var r=await _sb.rpc('mkt_arquivo_config');if(!r.error)state.arqConfig=r.data;}catch(e){}}
async function mudarConfigArquivo(){
  var c=state.arqConfig||{ativo:true,dias:30};
  var v=await sagaPerguntar('Arquivamento automático','Os criativos REJEITADOS que ficam parados vão sozinhos para "Arquivados" depois deste prazo. Nunca arquiva o que espera análise, está em ajuste ou aprovado. Deixe em branco para desligar.',{rotulo:'Dias parado (1 a 365)',valor:c.ativo?String(c.dias):'',botao:'Salvar'});
  if(v==null)return;v=String(v).replace(/\D/g,'');
  var ativo=!!v,dias=v?Number(v):c.dias||30;
  if(ativo&&(dias<1||dias>365)){showToast('O prazo vai de 1 a 365 dias.','error');return;}
  var r=await _sb.rpc('mkt_arquivo_config_salvar',{p_ativo:ativo,p_dias:dias});
  if(r.error){showToast('Não foi possível salvar. Detalhes: '+esc(erroTexto(r.error)),'error');return;}
  state.arqConfig=r.data;showToast(ativo?'Arquivamento automático: rejeitados parados há mais de '+dias+' dias.':'Arquivamento automático desligado.','success');renderEstados(false);
}
async function arquivarIds(ids,oque,naJanela){
  if(!ids.length){showToast('Nada a arquivar: só criativo rejeitado ou publicado vai para "Arquivados".','warning');return;}
  if(!(await sagaConfirmar('Arquivar','Arquivar '+oque+' ('+ids.length+' página'+(ids.length===1?'':'s')+')? Sai das abas de trabalho e vai para "Arquivados". Nada é apagado: imagens, versões, comentários e decisões ficam guardados, e "Desarquivar" devolve tudo para a situação em que estava.','Arquivar',false)))return;
  var r=await _sb.rpc('material_arquivar',{p_ids:ids,p_motivo:null});
  if(r.error){showToast('Não foi possível arquivar. Detalhes: '+esc(erroTexto(r.error)),'error');return;}
  var d=r.data||{},np=(d.puladas||[]).length;
  showToast(esc((d.arquivadas||0)+' página'+(d.arquivadas===1?' arquivada':'s arquivadas')+(np?'; '+np+' ficou'+(np===1?'':'ram')+' como estava'+(np===1?'':'m')+' (só rejeitada ou publicada é arquivada)':'')+'.')+' <button class="lnk" type="button" data-mk-desarq-toast="'+esc(ids.join(','))+'">Desfazer</button>',d.arquivadas?'success':'warning');
  state.escolher=false;state.escolhidos={};
  await carregarTudo();
  if(naJanela){var outra=null;if(ctx&&ctx.cri)ctx.cri.some(function(c){var p=c.paginas.find(function(z){return ids.indexOf(z.id)<0;});if(p){outra=p;return true;}return false;});
    if(outra)await abrirMaterial(outra.id);else fecharModal('modalVerMaterial');}
}
async function desarquivarIds(ids,oque,naJanela){
  var r=await _sb.rpc('material_desarquivar',{p_ids:ids});
  if(r.error){showToast('Não foi possível desarquivar. Detalhes: '+esc(erroTexto(r.error)),'error');return;}
  var n=(r.data&&r.data.desarquivadas)||0;
  showToast(esc(n+' página'+(n===1?' desarquivada':'s desarquivadas')+': voltou'+(n===1?'':'aram')+' para a situação em que estava'+(n===1?'':'m')+'.'),'success');
  await carregarTudo();
  if(naJanela&&ids[0])await abrirMaterial(ids[0]);
}
async function arquivarCampanhas(chaves){
  var ids=[],nomes=[];
  chaves.forEach(function(k){var artes=state.materiais.filter(function(m){return chaveCamp(m)===k&&estadoDe(m)===state.estadoArt;});var i=idsArquivaveis(artes);if(i.length){ids=ids.concat(i);var c=k==='sem'?null:campDe(k);nomes.push(c?c.nome:'Sem campanha');}});
  await arquivarIds(ids,nomes.length===1?'os criativos rejeitados ou publicados de "'+nomes[0]+'"':'os criativos rejeitados ou publicados de '+nomes.length+' campanhas',false);
}
document.getElementById('toastWrap').addEventListener('click',function(e){var b=e.target.closest('[data-mk-desarq-toast]');if(!b)return;b.disabled=true;desarquivarIds(b.dataset.mkDesarqToast.split(','),'',false);});

/* aba Arquivados: um cartão por criativo, agrupados por tese (e mês), por mês ou por dia */
function teseDaArte(m){var c=campDe(m.campanha_id),t=temaDe(c?c.tema_id:m.tema_id);return t&&t.tese_id?teseDe(t.tese_id):null;}
function diaMaceio(ts){var d=new Date(ts);var p=d.toLocaleDateString('en-CA',{timeZone:'America/Maceio'});return p;}
function cartaoArquivado(it){
  var c=it.camp,pags=it.cri.paginas,p0=pags[0],f=FLUXO[p0.status_fluxo]||FLUXO.rascunho,auto=pags.some(function(p){return p.arquivado_auto;});
  var mista=pags.some(function(p){return p.status_fluxo!==p0.status_fluxo;});
  return '<article class="mkc-card" data-mk-abrir="'+esc(p0.id)+'" tabindex="0" role="button" aria-label="'+esc((c?c.nome:'Sem campanha')+', '+it.cri.nome+', arquivado')+'">'
    +'<div style="position:relative">'+capaHtml(pags)+'<span class="mkc-selo" style="--c:'+(mista?'#8a94a8':f.cor)+'">'+esc(mista?'Situações diferentes':f.nome)+'</span></div>'
    +'<div class="mkc-corpo"><div class="mkc-nome">'+esc(c?c.nome:'Sem campanha')+'</div>'
    +'<div class="mkc-sub"><span>'+esc(it.cri.nome)+' · '+pags.length+' página'+(pags.length===1?'':'s')+'</span></div>'
    +'<div class="quando">Arquivado em '+esc(dataHoraBR(it.quando))+(auto?' (automático)':'')+'</div>'
    +(ehAprovador()?'<div class="acoes-arq"><button class="btn-secondary btn-sm" type="button" data-mk-desarq="'+esc(pags.map(function(p){return p.id;}).join(','))+'">Desarquivar</button></div>':'')
    +'</div></article>';
}
async function renderArquivados(){
  var tk=++state.tkArtes;
  renderCab();
  var base=materiaisDaPasta().filter(bateBusca);
  var bar=document.querySelector('#aba-artes .mk-barra');if(bar)bar.hidden=true;
  var g=document.getElementById('gradeArtes');
  if(!base.length){g.innerHTML='<div class="panel vazio">'+(state.busca.trim()?'Nenhum arquivado com essa busca.':'Nada arquivado ainda. Arquive um criativo rejeitado ou publicado pelo botão "Arquivar" (no cartão ou dentro dele).')+'</div>';return;}
  var itens=[];
  campanhasDe(base).forEach(function(gr){criativosDe(gr.artes).forEach(function(cr){
    var q=cr.paginas.reduce(function(s,p){return p.arquivado_em>s?p.arquivado_em:s;},'');
    itens.push({camp:gr.camp,chave:gr.chave,cri:cr,quando:q,tese:teseDaArte(cr.paginas[0])});
  });});
  itens.sort(function(a,b){return a.quando<b.quando?1:a.quando>b.quando?-1:0;});
  var cam=[];itens.forEach(function(it){it.cri.paginas.slice(0,3).forEach(function(m){if(m.caminho_storage&&/imagem|video/.test(tipoArquivo(m)))cam.push(m.caminho_storage);});});
  await garantirUrls(cam);
  if(tk!==state.tkArtes)return;
  var modo=agrupar();
  function porChave(lista,fk){var o={},ord=[];lista.forEach(function(it){var k=fk(it);if(!o[k]){o[k]=[];ord.push(k);}o[k].push(it);});return ord.map(function(k){return {k:k,itens:o[k]};});}
  function mesDe(it){return diaMaceio(it.quando).slice(0,7);}
  function grade(lista){return '<div class="mq-grade '+state.tamArt+'">'+lista.map(cartaoArquivado).join('')+'</div>';}
  var html='';
  if(modo==='tese'){
    var gs=porChave(itens,function(it){return it.tese?it.tese.id:'_sem';});
    gs.sort(function(a,b){if(a.k==='_sem')return 1;if(b.k==='_sem')return -1;var na=a.itens[0].tese.nome,nb=b.itens[0].tese.nome;return na.localeCompare(nb,'pt-BR');});
    html=gs.map(function(gr){
      var nome=gr.k==='_sem'?'Sem tese':gr.itens[0].tese.nome,semT='';
      if(gr.k==='_sem'){var cs={};gr.itens.forEach(function(it){if(it.camp)cs[it.camp.id]=it.camp;});var l=Object.keys(cs).map(function(id){return cs[id];});
        semT='<div class="mka-semtese">A tese vem do tema da campanha.'+(l.length?' Escolher o tema:':'')+l.map(function(c){return '<button class="btn-secondary btn-sm" type="button" data-mk-tema="'+esc(c.id)+'">'+esc(c.nome)+'</button>';}).join('')+'</div>';}
      return '<section class="mka-grupo"><h3>'+esc(nome)+' <small>'+gr.itens.length+' criativo'+(gr.itens.length===1?'':'s')+'</small></h3>'+semT
        +porChave(gr.itens,mesDe).map(function(sm){return '<div class="mka-sub"><h4>Arquivados em '+esc(nomeMes(sm.k,true))+'</h4>'+grade(sm.itens)+'</div>';}).join('')+'</section>';
    }).join('');
  }else{
    var fk=modo==='mes'?mesDe:function(it){return diaMaceio(it.quando);};
    html=porChave(itens,fk).map(function(gr){var t=modo==='mes'?'Arquivados em '+nomeMes(gr.k,true):'Arquivados em '+dataBR(gr.k);
      return '<section class="mka-grupo"><h3>'+esc(t)+' <small>'+gr.itens.length+' criativo'+(gr.itens.length===1?'':'s')+'</small></h3>'+grade(gr.itens)+'</section>';}).join('');
  }
  g.innerHTML=html;
  ligarFallbackImgs(g);
}
var renderCabOrig2=renderCab;
renderCab=function(){
  renderCabOrig2();
  var bar=document.querySelector('#aba-artes .mk-barra');if(bar&&state.estadoArt!=='arquivados')bar.hidden=false;
  if(state.pasta.tipo==='excluidas')return;
  var h=document.querySelector('#mkCab h2');
  if(h&&state.estadoArt==='rejeitados')h.insertAdjacentText('beforeend',' · rejeitados');
  else if(h&&state.estadoArt==='arquivados')h.insertAdjacentText('beforeend',' · arquivados');
};

window.SagaMktCriativos={criativosDe:criativosDe,campanhasDe:campanhasDe,contexto:contexto};
})();
