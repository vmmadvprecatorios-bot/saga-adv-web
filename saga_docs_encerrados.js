/* =====================================================================
   SAGA · Documentos de processos encerrados (26/12/2026, auditoria de LGPD, etapa 10; bloco 682)
   Dr. Victor (24/12): "a documentação só sai com um CLIQUE meu, depois que o processo termina";
   (26/12): "desde que eu não fique sem ter a informação".
   Configurações > Armazenamento, SÓ o administrador geral. Nada sai sozinho:
     1) "Baixar tudo (.zip)" traz para o computador TODOS os arquivos escolhidos (com as pastas e uma LISTA.txt);
     2) só então "Tirar do SAGA" fica liberado, e só para os arquivos que entraram no .zip;
     3) o registro de cada documento continua no SAGA (nome, pasta, tamanho, data); só o arquivo sai do armazenamento;
        o processo ganha uma anotação e o Registro de atividades uma linha.
   Documento ligado a outro processo ou pessoal de quem ainda tem processo em andamento fica (com o motivo).
   ===================================================================== */
(function(){
'use strict';
var BUCKET='documentos-clientes';
var S={pag:null,busca:'',abertos:{},zips:{}};
function $(id){return document.getElementById(id);}
function esc(v){return window.sagaEsc?window.sagaEsc(v):String(v==null?'':v).replace(/[&<>"'`]/g,function(c){return '&#'+c.charCodeAt(0)+';';});}
function sb(){return window._sb;}
function mb(b){b=+b||0;return b>=1073741824?(b/1073741824).toLocaleString('pt-BR',{maximumFractionDigits:2})+' GB':(b/1048576).toLocaleString('pt-BR',{maximumFractionDigits:1})+' MB';}
function erroTxt(e){return window.sagaErroBanco?window.sagaErroBanco(e):((e&&e.message)||String(e));}
function aviso(t,tipo){if(window.showToast)return window.showToast(t,tipo);if(window.sagaAviso)return window.sagaAviso(t,tipo);}

var ESTILO='.de-wrap .de-resumo{display:flex;flex-wrap:wrap;gap:14px;margin:10px 0 12px;color:var(--muted);font-size:12.5px}'
 +'.de-wrap .de-resumo b{color:var(--text);font-size:15px}'
 +'.de-barra{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 10px}'
 +'.de-barra input{flex:1 1 220px;min-width:0;font-size:13px}'
 +'.de-lista{display:flex;flex-direction:column;gap:8px}'
 +'.de-proc{border:1px solid var(--border-soft);border-radius:12px;background:color-mix(in srgb,var(--text) 2%,transparent)}'
 +'.de-cab{display:grid;grid-template-columns:1fr auto auto;gap:12px;align-items:center;padding:10px 12px}'
 +'.de-cab .de-nome{min-width:0}.de-cab .de-nome b{display:block;overflow-wrap:anywhere}.de-cab small{color:var(--muted);font-size:11.5px}'
 +'.de-cab .de-num{font-variant-numeric:lining-nums tabular-nums;color:var(--muted);font-size:12px;text-align:right;white-space:nowrap}'
 +'.de-corpo{padding:0 12px 12px;border-top:1px solid var(--border-soft)}'
 +'.de-docs{list-style:none;margin:10px 0;padding:0;max-height:320px;overflow:auto;overscroll-behavior:contain}'
 +'.de-docs li{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;padding:5px 2px;border-bottom:1px solid var(--border-soft);font-size:12.5px;max-width:none;text-align:left}'
 +'.de-docs li:last-child{border-bottom:0}.de-docs .de-pasta{display:block;color:var(--muted);font-size:11px}'
 +'.de-docs li.fica{color:var(--muted)}.de-docs li.fica em{font-style:normal;color:color-mix(in srgb,var(--warning) 62%,var(--text));font-size:11px;display:block}'
 +'.de-passos{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:8px}'
 +'.de-msg{margin-top:8px;font-size:12.5px}.de-msg.erro{color:var(--danger)}.de-msg.ok{color:var(--success)}'
 +'.de-amarelo{border:1px solid color-mix(in srgb,var(--warning) 45%,transparent);background:color-mix(in srgb,var(--warning) 10%,transparent);border-radius:10px;padding:10px 12px;margin:0 0 10px;font-size:12.5px}'
 +'@media (max-width:760px){.de-cab{grid-template-columns:1fr auto}.de-cab .de-num{grid-column:1/-1;text-align:left}}';

function montar(){
  var aba=$('aba-armazenamento');if(!aba||$('deWrap'))return;
  var st=document.createElement('style');st.textContent=ESTILO;document.head.appendChild(st);
  var p=document.createElement('div');p.className='panel largo de-wrap';p.id='deWrap';
  p.innerHTML='<div class="panel-title">Documentos de processos encerrados</div>'
    +'<p class="panel-sub">Os documentos de um processo encerrado ou sacado só saem do SAGA com o seu clique. Primeiro o SAGA baixa tudo num .zip para o seu computador; só depois libera tirar. A ficha, o processo e a lista com o nome de cada documento continuam no SAGA.</p>'
    +'<div id="dePend"></div>'
    +'<div class="de-resumo" id="deResumo"><span>Clique em "Ver os processos" para ler.</span></div>'
    +'<div class="de-barra"><button class="btn-secondary btn-sm" type="button" id="deAbrir">Ver os processos</button>'
    +'<input type="search" id="deBusca" placeholder="Cliente ou código" title="Procure pelo nome do cliente ou pelo código VMM" hidden></div>'
    +'<div class="de-lista" id="deLista"></div><div id="dePag"></div>';
  aba.appendChild(p);
  $('deAbrir').addEventListener('click',function(){$('deBusca').hidden=false;carregar(true);});
  var t=null;$('deBusca').addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){S.busca=$('deBusca').value.trim();if(S.pag)S.pag.inicio();carregar(false);},350);});
}

async function carregar(primeira){
  var lista=$('deLista');
  if(window.SagaPaginacao&&!S.pag)S.pag=SagaPaginacao.criar({tela:'docs-encerrados',rotulo:'processos',aoMudar:function(){carregar(false);}});
  if(window.sagaSituacao)sagaSituacao.carregando(lista,{texto:'Lendo os processos encerrados…'});else lista.innerHTML='<div class="vazio">Lendo…</div>';
  var lim=S.pag?S.pag.quantos():50,off=S.pag?S.pag.offset():0;
  var r=await sb().rpc('docs_encerrados_painel',{p_busca:S.busca||null,p_limite:lim>2000?2000:lim,p_offset:off});
  if(r.error){if(window.sagaSituacao)sagaSituacao.erro(lista,{titulo:'Não foi possível ler os processos encerrados',erro:r.error,tentar:function(){carregar(false);}});else lista.innerHTML='<div class="de-msg erro">'+esc(erroTxt(r.error))+'</div>';return;}
  if(window.sagaSituacao)sagaSituacao.limpar(lista);
  var d=r.data||{};
  $('deResumo').innerHTML='<span><b>'+(d.total||0).toLocaleString('pt-BR')+'</b> processos encerrados com documentos</span>'
    +'<span><b>'+(+d.total_docs||0).toLocaleString('pt-BR')+'</b> arquivos · <b>'+mb(d.total_bytes)+'</b></span>'
    +(d.ja_tirados?'<span>Já tirados: <b>'+(+d.ja_tirados).toLocaleString('pt-BR')+'</b> arquivos ('+mb(d.ja_tirados_bytes)+')</span>':'');
  var l=d.linhas||[];
  lista.innerHTML=l.length?l.map(htmlProc).join(''):'<div class="vazio">Nenhum processo encerrado com documentos'+(S.busca?' para esta busca':'')+'.</div>';
  l.forEach(function(x){ligarProc(x);});
  if(S.pag){S.pag.total(d.total||0);S.pag.render($('dePag'));}
  pendentes();
}

function htmlProc(x){
  var sit=x.grupo==='sacado'?'Sacado':(x.situacao||'Encerrado');
  return '<div class="de-proc" data-de="'+esc(x.processo_id)+'"><div class="de-cab"><div class="de-nome"><b>'+esc(x.cliente||'Cliente sem nome')+'</b><small>'+esc(x.codigo||x.cod_cliente||'')+' · '+esc(sit)+'</small></div>'
    +'<div class="de-num">'+(+x.docs).toLocaleString('pt-BR')+' arquivo'+(+x.docs===1?'':'s')+' · '+mb(x.bytes)+'</div>'
    +'<button class="btn-secondary btn-sm" type="button" data-de-ver>Ver documentos</button></div>'
    +'<div class="de-corpo" hidden></div></div>';
}

function ligarProc(x){
  var el=document.querySelector('.de-proc[data-de="'+(window.CSS&&window.CSS.escape?window.CSS.escape(x.processo_id):x.processo_id)+'"]');if(!el)return;
  el.querySelector('[data-de-ver]').addEventListener('click',function(){
    var c=el.querySelector('.de-corpo');var abrir=c.hidden;
    if(abrir){c.hidden=false;abrirDocs(x,el,c);}else c.hidden=true;
    this.textContent=abrir?'Fechar':'Ver documentos';
  });
}

async function abrirDocs(x,el,c){
  c.innerHTML='<div class="de-msg">Lendo os documentos…</div>';
  var r=await sb().rpc('docs_encerrado_lista',{p_processo:x.processo_id});
  if(r.error){c.innerHTML='<div class="de-msg erro">Não foi possível ler os documentos: '+esc(erroTxt(r.error))+'</div>';return;}
  var docs=(r.data&&r.data.docs)||[],sai=docs.filter(function(d){return d.pode;});
  S.zips[x.processo_id]=null;
  c.innerHTML='<ul class="de-docs">'+docs.map(function(d){
      return '<li class="'+(d.pode?'':'fica')+'">'+(d.pode?'<input type="checkbox" checked data-de-doc="'+esc(d.id)+'" aria-label="Incluir '+esc(d.nome)+'">':'<span aria-hidden="true">·</span>')
        +'<span>'+esc(d.nome)+(d.pasta?'<span class="de-pasta">'+esc(d.pasta)+'</span>':'')+(d.pode?'':'<em>Fica no SAGA: '+esc(d.motivo||'')+'</em>')+'</span>'
        +'<span class="de-num">'+mb(d.tamanho)+'</span></li>';}).join('')+'</ul>'
    +(sai.length?'<div class="de-passos"><button class="btn-primary btn-sm" type="button" data-de-zip>1. Baixar tudo (.zip)</button>'
      +'<button class="btn-danger btn-sm" type="button" data-de-tirar disabled title="Baixe o .zip primeiro">2. Tirar do SAGA</button></div>'
      :'<div class="de-msg">Nenhum documento deste processo pode sair: todos estão ligados a outro processo ou são pessoais de quem ainda tem processo em andamento.</div>')
    +'<div class="de-msg" data-de-msg></div>';
  var msg=c.querySelector('[data-de-msg]');
  c.querySelectorAll('[data-de-doc]').forEach(function(cb){cb.addEventListener('change',function(){S.zips[x.processo_id]=null;var b=c.querySelector('[data-de-tirar]');if(b){b.disabled=true;b.title='Baixe o .zip de novo: a escolha mudou';}});});
  var bz=c.querySelector('[data-de-zip]');if(bz)bz.addEventListener('click',function(){baixarZip(x,docs,c,msg,bz);});
  var bt=c.querySelector('[data-de-tirar]');if(bt)bt.addEventListener('click',function(){tirar(x,c,msg,bt);});
}

function escolhidos(c,docs){var ids={};c.querySelectorAll('[data-de-doc]').forEach(function(cb){if(cb.checked)ids[cb.getAttribute('data-de-doc')]=1;});return docs.filter(function(d){return d.pode&&ids[d.id];});}

async function baixarZip(x,docs,c,msg,bz){
  var lista=escolhidos(c,docs);if(!lista.length){msg.className='de-msg erro';msg.textContent='Marque ao menos um documento.';return;}
  var total=lista.reduce(function(s,d){return s+(+d.tamanho||0);},0);
  if(total>1500*1048576){msg.className='de-msg erro';msg.textContent='São '+mb(total)+' de uma vez: desmarque parte dos documentos e baixe em duas vezes (o navegador não monta um .zip tão grande).';return;}
  bz.disabled=true;msg.className='de-msg';
  var arqs=[],falhas=[];
  for(var i=0;i<lista.length;i++){
    var d=lista[i];msg.textContent='Baixando '+(i+1)+' de '+lista.length+' ('+mb(total)+' no total)…';
    try{
      var r=await sb().storage.from(BUCKET).download(d.caminho);
      if(r.error)throw r.error;
      var by=new Uint8Array(await r.data.arrayBuffer());
      if(d.tamanho&&by.length!==+d.tamanho)throw new Error('o arquivo baixado tem '+by.length+' bytes e o SAGA registra '+d.tamanho+': não conferiu, fica no SAGA');
      arqs.push({nome:(d.pasta?d.pasta.replace(/\s*›\s*/g,'/')+'/':'')+(d.nome||'documento'),bytes:by,doc:d});
    }catch(e){falhas.push({d:d,e:e});}
  }
  var linhas=['Documentos do processo '+(x.codigo||'')+' · '+(x.cliente||''),'Baixado do SAGA em '+new Date().toLocaleString('pt-BR'),''];
  arqs.forEach(function(a){linhas.push(a.nome+'  ('+mb(a.doc.tamanho)+', guardado em '+new Date(a.doc.criado_em).toLocaleDateString('pt-BR')+')');});
  if(falhas.length){linhas.push('','NÃO entraram no .zip (continuam no SAGA):');falhas.forEach(function(f){linhas.push(f.d.nome+': '+erroTxt(f.e));});}
  if(!arqs.length){bz.disabled=false;msg.className='de-msg erro';msg.textContent='Nenhum arquivo pôde ser baixado: '+erroTxt(falhas[0].e)+'. Nada foi tirado.';return;}
  arqs.push({nome:'LISTA.txt',bytes:new TextEncoder().encode(linhas.join('\r\n'))});
  var blob=zipar(arqs),nome=('Documentos '+(x.codigo||x.cod_cliente||'processo')+' '+(x.cliente||'')).replace(/[\\/:*?"<>|·]+/g,' ').replace(/\s+/g,' ').trim()+'.zip';
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nome;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},4000);
  S.zips[x.processo_id]=arqs.filter(function(q){return q.doc;}).map(function(q){return q.doc.id;});
  bz.disabled=false;bz.textContent='Baixar de novo (.zip)';
  var bt=c.querySelector('[data-de-tirar]');bt.disabled=false;bt.title='';
  msg.className='de-msg '+(falhas.length?'erro':'ok');
  var conf=arqs.filter(function(q){return q.doc;}).reduce(function(t,q){return t+q.bytes.length;},0);
  msg.textContent='.zip baixado ('+nome+') com '+S.zips[x.processo_id].length+' arquivo(s), '+mb(conf)+' (quantidade e tamanho de cada um conferidos com o SAGA)'+(falhas.length?'. '+falhas.length+' não puderam ser baixados e continuam no SAGA (motivo na LISTA.txt): '+erroTxt(falhas[0].e):'')+'. Confira que o .zip abriu no seu computador antes de tirar.';
}

async function tirar(x,c,msg,bt){
  var ids=S.zips[x.processo_id]||[];if(!ids.length){msg.className='de-msg erro';msg.textContent='Baixe o .zip primeiro.';return;}
  var ok=window.sagaConfirmar?await window.sagaConfirmar('Tirar '+ids.length+' documento(s) do SAGA?','Os arquivos de '+(x.cliente||'este cliente')+' ('+(x.codigo||'')+') saem do armazenamento do SAGA. Você já baixou o .zip com todos eles. A ficha, o processo e a lista com o nome de cada documento continuam no SAGA, e o processo ganha uma anotação. Isso não se desfaz pelo SAGA: só voltando os arquivos do .zip.','Tirar do SAGA',true):false;
  if(!ok)return;
  bt.disabled=true;msg.className='de-msg';msg.textContent='Tirando…';
  var r=await sb().rpc('docs_encerrado_tirar',{p_processo:x.processo_id,p_ids:ids,p_baixou:true});
  if(r.error){bt.disabled=false;msg.className='de-msg erro';msg.textContent='Nada foi tirado: '+erroTxt(r.error);return;}
  var fim=await tirarArquivos(r.data.ids||[],r.data.caminhos||[]);
  S.zips[x.processo_id]=null;
  msg.className='de-msg '+(fim.falhas?'erro':'ok');
  msg.textContent=fim.ok+' arquivo(s) tirado(s) do SAGA ('+mb(r.data.bytes)+'). '+(fim.falhas?fim.falhas+' ficaram marcados para tirar de novo (aviso amarelo no alto): '+fim.motivo:'A lista com os nomes continua no SAGA e o processo ganhou a anotação.');
  setTimeout(function(){carregar(false);},fim.falhas?6000:2500);
}

async function tirarArquivos(ids,caminhos){
  var ok=[],falhas=0,motivo='';
  for(var i=0;i<caminhos.length;i+=100){
    var parteC=caminhos.slice(i,i+100),parteI=ids.slice(i,i+100);
    var r=await sb().storage.from(BUCKET).remove(parteC);
    if(r.error){falhas+=parteC.length;motivo=erroTxt(r.error);continue;}
    parteI.forEach(function(id){ok.push(id);});
  }
  if(ok.length){var c=await sb().rpc('docs_encerrado_confirmar',{p_ids:ok});if(c.error){falhas+=ok.length;motivo=erroTxt(c.error);return {ok:0,falhas:falhas,motivo:motivo};}}
  return {ok:ok.length,falhas:falhas,motivo:motivo};
}

async function pendentes(){
  var box=$('dePend');if(!box)return;
  var r=await sb().rpc('docs_encerrado_pendentes');
  if(r.error){box.innerHTML='<div class="de-amarelo">Não foi possível conferir se há arquivos a tirar de novo: '+esc(erroTxt(r.error))+'</div>';return;}
  var l=r.data||[];if(!l.length){box.innerHTML='';return;}
  box.innerHTML='<div class="de-amarelo">'+l.length+' arquivo(s) já marcados como tirados ainda estão no armazenamento (a retirada parou no meio). <button class="btn-secondary btn-sm" type="button" id="dePendBtn">Tirar de novo</button></div>';
  $('dePendBtn').addEventListener('click',async function(){this.disabled=true;var f=await tirarArquivos(l.map(function(x){return x.id;}),l.map(function(x){return x.caminho;}));aviso(f.falhas?'Ainda faltam '+f.falhas+': '+esc(f.motivo):f.ok+' arquivo(s) tirados',f.falhas?'error':'success');pendentes();});
}

/* .zip simples (sem compressão), com pastas */
var _crc=null;
function crc32(b){if(!_crc){_crc=new Uint32Array(256);for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;_crc[n]=c>>>0;}}var x=0xFFFFFFFF;for(var i=0;i<b.length;i++)x=_crc[(x^b[i])&255]^(x>>>8);return (x^0xFFFFFFFF)>>>0;}
function zipar(arqs){
  var enc=new TextEncoder(),partes=[],central=[],off=0,usados={};
  var d=new Date(),hora=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1),dia=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate();
  arqs.forEach(function(a){
    var nome=a.nome.replace(/[\\:*?"<>|]+/g,'_'),k=1,base=nome.replace(/(\.[^./]+)$/,''),ext=(nome.match(/(\.[^./]+)$/)||[''])[0];
    while(usados[nome.toLowerCase()])nome=base+' ('+(++k)+')'+ext;usados[nome.toLowerCase()]=1;
    var nb=enc.encode(nome),crc=crc32(a.bytes),tam=a.bytes.length,h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,hora,true);h.setUint16(12,dia,true);
    h.setUint32(14,crc,true);h.setUint32(18,tam,true);h.setUint32(22,tam,true);h.setUint16(26,nb.length,true);h.setUint16(28,0,true);
    partes.push(new Uint8Array(h.buffer),nb,a.bytes);
    var c=new DataView(new ArrayBuffer(46));
    c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(10,0,true);c.setUint16(12,hora,true);c.setUint16(14,dia,true);
    c.setUint32(16,crc,true);c.setUint32(20,tam,true);c.setUint32(24,tam,true);c.setUint16(28,nb.length,true);c.setUint32(42,off,true);
    central.push(new Uint8Array(c.buffer),nb);off+=30+nb.length+tam;
  });
  var tamC=central.reduce(function(s,x){return s+x.length;},0),f=new DataView(new ArrayBuffer(22));
  f.setUint32(0,0x06054b50,true);f.setUint16(8,arqs.length,true);f.setUint16(10,arqs.length,true);f.setUint32(12,tamC,true);f.setUint32(16,off,true);
  return new Blob(partes.concat(central,[new Uint8Array(f.buffer)]),{type:'application/zip'});
}

window.SagaDocsEncerrados={montar:montar,carregar:carregar,_zipar:zipar};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',montar);else montar();
})();
