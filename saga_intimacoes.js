/* =====================================================================
   SAGA · INTIMAÇÕES dentro de Tarefas / Intimações (T52)
   A própria intimação é o cartão: colunas por tribunal, situação, prazo e etiqueta,
   comentários com histórico, concluir, incorporar o processo ao SAGA, abrir no tribunal.
   Uso pela tela: SagaIntimacoes.iniciar({sb, meuId, ehAdmin, toast, aoMudar})
   ===================================================================== */
(function(global){
  'use strict';

  /* ---------- catálogo da justiça brasileira (número CNJ: NNNNNNN-DD.AAAA.J.TR.OOOO) ---------- */
  var UF_NOME={AC:'Acre',AL:'Alagoas',AP:'Amapá',AM:'Amazonas',BA:'Bahia',CE:'Ceará',DF:'Distrito Federal',ES:'Espírito Santo',GO:'Goiás',MA:'Maranhão',MT:'Mato Grosso',MS:'Mato Grosso do Sul',MG:'Minas Gerais',PA:'Pará',PB:'Paraíba',PR:'Paraná',PE:'Pernambuco',PI:'Piauí',RJ:'Rio de Janeiro',RN:'Rio Grande do Norte',RS:'Rio Grande do Sul',RO:'Rondônia',RR:'Roraima',SC:'Santa Catarina',SP:'São Paulo',SE:'Sergipe',TO:'Tocantins'};
  var UF_PREP={AC:'do',AL:'de',AP:'do',AM:'do',BA:'da',CE:'do',DF:'do',ES:'do',GO:'de',MA:'do',MT:'de',MS:'de',MG:'de',PA:'do',PB:'da',PR:'do',PE:'de',PI:'do',RJ:'do',RN:'do',RS:'do',RO:'de',RR:'de',SC:'de',SP:'de',SE:'de',TO:'do'};
  var UF_COD=['','AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SE','SP','TO'];
  var REGIAO={Norte:['AC','AM','AP','PA','RO','RR','TO'],Nordeste:['AL','BA','CE','MA','PB','PE','PI','RN','SE'],'Centro-Oeste':['DF','GO','MT','MS'],Sudeste:['ES','MG','RJ','SP'],Sul:['PR','RS','SC']};
  function regiaoDe(uf){for(var r in REGIAO)if(REGIAO[r].indexOf(uf)!==-1)return r;return '';}
  var TRF_UFS={1:['AC','AM','AP','BA','DF','GO','MA','MT','PA','PI','RO','RR','TO'],2:['RJ','ES'],3:['SP','MS'],4:['RS','PR','SC'],5:['AL','CE','PB','PE','RN','SE'],6:['MG']};
  var TRT_UF={1:'RJ',2:'SP',3:'MG',4:'RS',5:'BA',6:'PE',7:'CE',8:'PA',9:'PR',10:'DF',11:'AM',12:'SC',13:'PB',14:'RO',15:'SP',16:'MA',17:'ES',18:'GO',19:'AL',20:'SE',21:'RN',22:'PI',23:'MT',24:'MS'};
  var TRF5_ORIGEM={'80':'AL','81':'CE','82':'PB','83':'PE','84':'RN','85':'SE'};
  // 11/11 (Dr. Victor, T149): estado da Justiça Federal de 1º grau pela origem do número (OOOO), em todos os TRFs.
  // A intimação da JF do RJ ou do ES vai para a coluna do TRF-2 e ganha a etiqueta do estado (RJ, ES).
  var SECAO_JF={1:{'30':'AC','31':'AP','32':'AM','33':'BA','34':'DF','35':'GO','36':'MT','37':'MA','39':'PA','40':'PI','41':'RO','42':'RR','43':'TO'},
    2:{'50':'ES','51':'RJ'},3:{'60':'MS','62':'MS','61':'SP','63':'SP'},4:{'70':'PR','71':'RS','72':'SC'},5:TRF5_ORIGEM,6:{'38':'MG'}};
  var RAMOS=[
    {id:'stf',nome:'STF · Supremo Tribunal Federal'},{id:'stj',nome:'STJ · Superior Tribunal de Justiça'},
    {id:'federal',nome:'Justiça Federal'},{id:'estadual',nome:'Justiça Estadual'},{id:'trabalho',nome:'Justiça do Trabalho'},
    {id:'eleitoral',nome:'Justiça Eleitoral'},{id:'militar',nome:'Justiça Militar'},{id:'outros',nome:'Outros (CNJ e não identificados)'}];
  // Todos os tribunais do Brasil (para o filtro já vir completo)
  var CATALOGO=(function(){
    var l=[{sigla:'STF',ramo:'stf'},{sigla:'STJ',ramo:'stj'},{sigla:'TST',ramo:'trabalho'},{sigla:'TSE',ramo:'eleitoral'},{sigla:'STM',ramo:'militar'},{sigla:'CNJ',ramo:'outros'}];
    for(var f=1;f<=6;f++)l.push({sigla:'TRF'+f,ramo:'federal',ufs:TRF_UFS[f]});
    UF_COD.slice(1).forEach(function(uf){l.push({sigla:'TJ'+uf,ramo:'estadual',ufs:[uf]});});
    for(var t=1;t<=24;t++)l.push({sigla:'TRT'+t,ramo:'trabalho',ufs:[TRT_UF[t]]});
    UF_COD.slice(1).forEach(function(uf){l.push({sigla:'TRE-'+uf,ramo:'eleitoral',ufs:[uf]});});
    ['MG','RS','SP'].forEach(function(uf){l.push({sigla:'TJM'+uf,ramo:'militar',ufs:[uf]});});
    return l;
  })();
  // Consulta processual de cada tribunal: tabela tribunais_links, editável em "Links dos tribunais"
  var SISTEMAS=['PJe','PJe 2º grau','eproc','e-SAJ','Projudi','PJe-JT','Creta','Outro'];

  function chaveTrib(s){return String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');}
  // Só a apresentação muda: as chaves e os links continuam sem hífen.
  function formatarSiglaTribunal(s){
    var chave=chaveTrib(s),numero=chave.match(/^([A-Z]+)(\d+)$/),uf=chave.slice(2);
    if(numero)return numero[1]+'-'+numero[2];
    if(chave.slice(0,2)==='TJ'&&(UF_NOME[uf]||uf==='DFT'))return 'TJ-'+uf;
    return String(s||'').toUpperCase();
  }
  function ufDoTexto(t){
    t=String(t||'');
    var m=t.match(/\b(?:SJ|Se[çc][ãa]o Judici[áa]ria (?:d[aeo]s? )?)?(AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)\b/);
    if(m)return m[1];
    for(var uf in UF_NOME){if(t.indexOf(UF_NOME[uf])!==-1)return uf;}
    return '';
  }
  // Justiça da intimação: pelo número CNJ (ramo e tribunal) e pelo nome do órgão (estado)
  function justicaDe(i){
    if(i._just)return i._just;
    var n=String(i.numero_processo||'').replace(/\D/g,''),J=n.length===20?n.charAt(13):'',TR=n.length===20?Number(n.substr(14,2)):0,OO=n.length===20?n.substr(16,4):'';
    var sigla=(i.tribunal||'').toUpperCase(),ramo='outros',uf='',secaoUf='';
    // sem número CNJ e sigla de seção (JFRJ, JFES...): vai para o TRF da região
    var mSec=/^(?:JF|SJ)([A-Z]{2})$/.exec(chaveTrib(sigla));
    if(mSec&&J!=='4'){for(var r in TRF_UFS)if(TRF_UFS[r].indexOf(mSec[1])!==-1){sigla='TRF'+r;ramo='federal';secaoUf=mSec[1];uf=mSec[1];break;}}
    if(J==='1'){ramo='stf';sigla=sigla||'STF';}
    else if(J==='3'){ramo='stj';sigla=sigla||'STJ';}
    else if(J==='4'){ramo='federal';sigla=TR>=1&&TR<=6?'TRF'+TR:(sigla||'TRF'+TR);
      secaoUf=OO!=='0000'?((SECAO_JF[TR]||{})[OO.slice(0,2)]||''):'';
      uf=secaoUf||(TRF_UFS[TR]&&TRF_UFS[TR].length===1?TRF_UFS[TR][0]:'');}
    else if(J==='5'){ramo='trabalho';sigla=sigla||(TR?'TRT'+TR:'TST');uf=TRT_UF[TR]||'';}
    else if(J==='6'){ramo='eleitoral';sigla=sigla||(TR?'TRE-'+UF_COD[TR]:'TSE');uf=UF_COD[TR]||'';}
    else if(J==='7'){ramo='militar';sigla=sigla||'STM';}
    else if(J==='8'){ramo='estadual';uf=UF_COD[TR]||'';sigla=sigla||('TJ'+uf);}
    else if(J==='9'){ramo='militar';uf=UF_COD[TR]||'';sigla=sigla||('TJM'+uf);}
    else if(J==='2'){ramo='outros';sigla=sigla||'CNJ';}
    else if(!secaoUf){var c=CATALOGO.filter(function(x){return chaveTrib(x.sigla)===chaveTrib(sigla);})[0];if(c){ramo=c.ramo;if(c.ufs&&c.ufs.length===1)uf=c.ufs[0];}}
    uf=ufDoTexto(i.orgao)||uf;
    var nomeRamo={federal:'Justiça Federal',estadual:'Justiça Estadual',trabalho:'Justiça do Trabalho',eleitoral:'Justiça Eleitoral',militar:'Justiça Militar',stf:'Supremo Tribunal Federal',stj:'Superior Tribunal de Justiça',outros:''}[ramo];
    var rotulo=nomeRamo&&uf&&['federal','estadual','trabalho','eleitoral','militar'].indexOf(ramo)!==-1?nomeRamo+' '+UF_PREP[uf]+' '+UF_NOME[uf]:(nomeRamo||'Justiça não identificada');
    i._just={ramo:ramo,sigla:formatarSiglaTribunal(sigla)||'—',uf:uf,regiao:regiaoDe(uf),rotulo:rotulo,chave:chaveTrib(sigla),secao:secaoUf?'JF'+secaoUf:''};
    return i._just;
  }

  function siglaExibida(sigla){return sigla==='—'?'Tribunal não informado':sigla;}

  var ETIQUETAS=[['Réplica','#e5484d'],['Contestação','#f97316'],['Agravo','#8b5cf6'],['Apelação','#6366f1'],['Embargos','#ec4899'],['Recurso','#7c3aed'],
    ['Manifestação','#0ea5e9'],['Impugnação','#f59e0b'],['Cumprimento','#14b8a6'],['Ciência','#64748b'],['Audiência','#2563eb'],['Pagamento','#16a34a']];
  var catalogoEtiquetas=null,menuEtiqueta=null,catalogoTeses=null,menuTesesIncorporar=null;
  function corEtiqueta(nome){var e=catalogoEtiquetas&&catalogoEtiquetas.todas().find(function(x){return x.nome===nome;});return e?e.cor:'#c9a96e';}

  var SITUACOES=[
    {chave:'nova',nome:'Nova',plural:'Novas',cor:'var(--info)'},
    {chave:'analise',nome:'Em análise',plural:'Em análise',cor:'var(--warning)'},
    {chave:'providenciada',nome:'Providenciada',plural:'Providenciadas',cor:'var(--success)'},
    {chave:'arquivada',nome:'Arquivada',plural:'Arquivadas',cor:'var(--muted)'}];

  /* ---------- estado ---------- */
  var S={links:[],sb:null,meuId:null,ehAdmin:false,toast:null,aoMudar:null,itens:[],colunas:[],oabs:[],usuarios:[],processos:{},teses:[],
    pode:{gerenciar:false,criarProc:false},horas:[7,13],aberta:null,carregado:false,
    f:{faixa:'',organizar:'tribunal',conclusao:'abertas',situacao:'',periodo:'tudo',busca:'',ramo:'',tribunal:'',regiao:'',orgao:'',advogado:'',oab:'',triagem:'',processo:null},
    limite:{},concluidasAbertas:{},novasTribunais:{},colunasFixas:{},colunasTodas:false,colunasEntrando:{}};
  // 11/11 (Dr. Victor): tribunal sem intimação aberta fica oculto no quadro e volta sozinho quando chega intimação nova
  try{var _co=JSON.parse(localStorage.getItem('saga-intim-colunas')||'null');if(_co){S.colunasFixas=_co.fixas||{};S.colunasTodas=!!_co.todas;}}catch(e){}
  function guardarColunasIntim(){try{localStorage.setItem('saga-intim-colunas',JSON.stringify({fixas:S.colunasFixas,todas:S.colunasTodas}));}catch(e){}}
  try{
    var salvo=JSON.parse(localStorage.getItem('saga-intim-filtros')||'null');
    if(salvo){
      ['periodo','advogado','triagem'].forEach(function(k){if(salvo[k]!=null)S.f[k]=salvo[k];});
      // Antes, "situacao" guardava abertas/concluídas e "organizar" podia ser colunas.
      var conclusao=salvo.conclusao||salvo.situacao;
      if(['abertas','concluidas','todas'].indexOf(conclusao)!==-1)S.f.conclusao=conclusao;
      if(SITUACOES.some(function(c){return c.chave===salvo.situacao;}))S.f.situacao=salvo.situacao;
    }
  }catch(e){}
  function guardarFiltros(){try{localStorage.setItem('saga-intim-filtros',JSON.stringify({organizar:'tribunal',conclusao:S.f.conclusao,situacao:S.f.situacao,periodo:S.f.periodo,advogado:S.f.advogado,triagem:S.f.triagem}));}catch(e){}}
  guardarFiltros();

  function esc(v){var d=document.createElement('div');d.textContent=v==null?'':String(v);return d.innerHTML.replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
  function toast(m,t){if(S.toast)S.toast(m,t==='error'?'erro':t);}
  function motivoIntimacao(e){
    return (e&&(window.sagaErroBanco?window.sagaErroBanco(e):e.message))||'O sistema não informou o motivo.';
  }
  function dataBR(d,semData){if(!d)return semData||'—';var p=String(d).slice(0,10).split('-');return p[2]+'/'+p[1]+'/'+p[0];}
  function hojeISO(){var d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);}
  // 12/11 (Dr. Victor): intimação que chega pelo e-mail costuma ter a data do tribunal de ontem; "hoje" e o período
  // contam também o dia em que ela CHEGOU no SAGA (capturado_em), senão a que acabou de chegar some do filtro
  function diaChegada(i){if(!i||!i.capturado_em)return '';var d=new Date(i.capturado_em);if(isNaN(d))return '';return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);}
  function ehDeHoje(i,h){h=h||hojeISO();return i.data_disponibilizacao===h||diaChegada(i)===h;}
  function diasAtras(n){var d=new Date();d.setDate(d.getDate()-n);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);}
  function iniciais(n){return String(n||'?').split(' ').filter(Boolean).slice(0,2).map(function(p){return p[0];}).join('').toUpperCase();}
  function usuario(id){return S.usuarios.filter(function(u){return u.id===id;})[0];}
  function nomeUsuario(id){if(typeof id==='string'&&id.indexOf('ext:')===0){var e=externos()[id];return e?e.nome:'';}var u=usuario(id);return u?u.nome_completo:'';}
  /* Advogados de fora (parceiros sem acesso ao SAGA): OAB cadastrada sem usuário ligado, identificada pelo nome. */
  function chaveOab(num,uf){return String(num||'').replace(/\D/g,'')+'/'+String(uf||'').toUpperCase();}
  function chaveExterno(nome){return 'ext:'+String(nome||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/\s+/g,' ');}
  function externos(){
    if(S._extCache&&S._extCache.base===S.oabs)return S._extCache.mapa;
    var m={},porOab={};(S.oabs||[]).forEach(function(o){if(o.usuario_vinculado_id||!o.nome_advogado)return;var k=chaveExterno(o.nome_advogado);(m[k]=m[k]||{nome:o.nome_advogado,oabs:[]}).oabs.push(chaveOab(o.numero_oab,o.uf_oab));porOab[chaveOab(o.numero_oab,o.uf_oab)]=k;});
    S._extCache={base:S.oabs,mapa:m,porOab:porOab};return m;
  }
  function ehAdvogado(u){return !!(u&&u.ativo&&u.auth_user_id&&(u.possui_registro_oab||u.numero_oab));}
  function primeiroNome(id){return (nomeUsuario(id)||'').split(' ')[0];}
  function cnj(i){var v=i.numero_processo_mascara||i.numero_processo||'';if(!v)return 'Sem número';return window.sagaFmt&&sagaFmt.cnj?sagaFmt.cnj(v):v;} // 14/11: sempre com pontos e traço (o Ctrl+F acha como na ficha)
  function partesAtivas(i){var a=(i.partes||[]).filter(function(p){return p.polo==='A';}).map(function(p){return p.nome;});if(!a.length)a=(i.partes||[]).map(function(p){return p.nome;});return a.join(', ');}
  // Todas as partes (titular e herdeiros) de cada processo: a intimação aparece para todos, sem duplicar
  async function carregarPartes(ids){
    try{
      var r=await S.sb.from('processos_partes').select('processo_id,pessoa_id,principal,ordem').in('processo_id',ids).eq('ativo',true).order('ordem');
      var pids=[...new Set((r.data||[]).map(function(x){return x.pessoa_id;}))],nomes={};
      if(pids.length){var rp=await S.sb.from('pessoas').select('id,nome_completo').in('id',pids);(rp.data||[]).forEach(function(x){nomes[x.id]=x.nome_completo;});}
      (r.data||[]).forEach(function(x){(S.partes[x.processo_id]=S.partes[x.processo_id]||[]).push({pessoa_id:x.pessoa_id,principal:x.principal,nome:nomes[x.pessoa_id]||'—'});});
    }catch(e){}
  }
  function clienteDe(i){
    var p=i.processo_id&&S.processos[i.processo_id];if(!p||!p.pessoa)return '';
    var n=((S.partes||{})[i.processo_id]||[]).length;
    return p.pessoa.nome_completo+(n>1?' e mais '+(n-1):'');
  }
  function linksDe(chave){return S.links.filter(function(l){return l.tribunal_chave===chave;});}
  function linkProvisorio(l){return /configurar/i.test(l.nome||'')||/google\.[a-z.]+\/search/i.test(l.link||'');}
  function linksDaIntimacao(i){
    var j=justicaDe(i),sec=j.secao?linksDe(j.secao).map(function(l){return Object.assign({},l,{_secao:true});}):[];
    var todos=sec.concat(linksDe(j.chave));
    return todos.filter(function(l){return !linkProvisorio(l);}).concat(todos.filter(linkProvisorio));
  }
  function coluna(id){return S.colunas.filter(function(c){return c.id===id;})[0];}
  function colunaDaSituacao(chave){return S.colunas.filter(function(c){return c.chave===chave;})[0];}
  function situacaoDe(i){
    var c=coluna(i.coluna_id),chave=i.situacao||(c&&c.chave);
    return SITUACOES.filter(function(s){return s.chave===chave;})[0]||SITUACOES[0];
  }
  function corSituacao(s){var c=colunaDaSituacao(s.chave);return c&&c.cor||s.cor;}
  function etiquetaSituacao(i){var s=situacaoDe(i);return '<span class="si-tag si-situacao" style="--c:'+esc(corSituacao(s))+'">'+esc(s.nome)+'</span>';}
  function opcoesSituacao(valor,ignorarAtual){return SITUACOES.filter(function(s){return !ignorarAtual||s.chave!==valor;}).map(function(s){
    return '<option value="'+esc(s.chave)+'"'+(s.chave===valor?' selected':'')+(!colunaDaSituacao(s.chave)?' disabled':'')+'>'+esc(s.nome)+'</option>';
  }).join('');}
  async function marcarSituacao(id,chave,silencio){
    if(!S.pode.editar)return false;
    var c=colunaDaSituacao(chave);
    if(!c){toast('Situação indisponível. Atualize a tela e tente novamente.','error');return false;}
    // Mantém a gravação existente e o histórico: o servidor obtém a situação pela coluna padrão.
    var ok=await atualizar(id,{coluna_id:c.id},silencio);
    var i=aberta();if(i&&i.id===id)preencherJanela(i);
    return ok;
  }
  function advogadosDe(i){var ids=(i.advogados_ids||[]).slice();if(!ids.length&&i.responsavel_id)ids=[i.responsavel_id];externos();var po=S._extCache.porOab;(i.advogados||[]).forEach(function(a){var k=po[chaveOab(a.numero_oab,a.uf_oab)];if(k)ids.push(k);});return ids.filter(function(x,k){return ids.indexOf(x)===k;});}
  function urgencia(i){
    if(i.concluida)return null;
    var sug=!i.prazo&&semPrazoAberta(i)&&i._sug,p=i.prazo||(sug?i._sug.vencimento:'');
    if(!p)return null;var h=hojeISO(),cls,txt;
    if(p<h){cls='atrasado';txt=(sug?'Sugerido · venceu ':'Atrasado · ')+dataBR(p);}
    else if(p===h){cls='hoje';txt=sug?'Sugerido · vence hoje':'Vence hoje';}
    else{var d=(new Date(p+'T12:00:00')-new Date(h+'T12:00:00'))/86400000;cls=d<=3?'perto':'longe';txt=(sug?'Sugerido · ':'Prazo ')+dataBR(p);}
    // curto: o texto do cartão (01/01/2027); o tracejado diz que é sugestão e o title explica
    var dc=dataBR(p).slice(0,5),curto=p<h?'Venceu '+dc:p===h?'Vence hoje':'Prazo '+dc;
    return {cls:cls+(sug?' sug':''),txt:txt,curto:curto,titulo:sug?'Prazo sugerido pelo SAGA ('+i._sug.dias+(i._sug.dias===1?' dia útil: ':' dias úteis: ')+i._sug.motivo+'). Abra a intimação para confirmar.':txt};
  }
  var ICO_COPIAR='<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><rect x="9" y="9" width="11" height="11" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M5 15V5a2 2 0 012-2h10" stroke="currentColor" stroke-width="1.8"/></svg>';

  /* ---------- estilos ---------- */
  var CSS=''+
  '.si-barra{display:flex;flex-direction:column;gap:9px;margin:0 0 14px;padding:12px;border:1px solid var(--border-soft);border-radius:14px;background:var(--panel)}'+
  '.si-linha{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.si-linha[hidden]{display:none}'+
  '.si-linha select,.si-linha input{height:34px;padding:0 10px;border:1px solid var(--border);border-radius:9px;background:var(--panel-2,var(--panel));color:var(--text);font:inherit;font-size:11.5px;max-width:240px}'+
  '.si-linha input{flex:1;min-width:180px;max-width:none}'+
  '.si-rot{font-size:9.5px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:var(--muted)}'+
  '.si-seg{display:inline-flex;gap:3px;padding:3px;border:1px solid var(--border-soft);border-radius:10px}'+
  '.si-seg button{height:28px;padding:0 11px;border-radius:7px;font-size:11px;font-weight:700;color:var(--muted);border:0;background:none;cursor:pointer}'+
  '.si-seg button.active{background:var(--gold);color:#fff}'+
  '.si-btn{height:34px;padding:0 13px;border-radius:9px;border:1px solid var(--border);background:var(--panel);color:var(--text);font:inherit;font-size:11.5px;font-weight:700;cursor:pointer;white-space:nowrap}'+
  '.si-btn:hover{border-color:var(--gold)}.si-btn.pri{background:var(--gold);border-color:var(--gold);color:#fff}.si-btn[disabled]{opacity:.55;cursor:default}'+
  '.si-so-novas{border-color:var(--info);color:var(--info);background:color-mix(in srgb,var(--info) 8%,var(--panel))}.si-so-novas[aria-pressed="true"]{border-color:var(--gold);color:var(--gold);background:color-mix(in srgb,var(--gold) 18%,var(--panel));box-shadow:inset 0 0 0 1px var(--gold)}'+
  '.si-btn.sm{height:28px;padding:0 10px;font-size:10.5px}'+
  '.si-quadro{display:flex;gap:14px;overflow-x:auto;padding-bottom:10px;align-items:flex-start}'+
  '.si-col{flex:0 0 auto;width:272px;background:var(--panel);border:1px solid var(--border-soft);border-radius:15px;padding:12px;display:flex;flex-direction:column;gap:9px;max-height:calc(100vh - 250px);transition:border-color .15s,background .15s}'+
  '.si-col-cab{display:flex;align-items:center;gap:7px;font-size:12.5px;font-weight:700}'+
  '.si-col-cab .ponto{width:9px;height:9px;border-radius:50%;background:var(--c);flex:0 0 auto}'+
  '.si-col-cab .nome{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
  '.si-col-cab .si-so-novas{height:25px;padding:0 6px;font-size:9px;flex:0 0 auto}'+
  '.si-col-cab .qtd{font-size:10px;padding:1px 7px;border-radius:8px;background:color-mix(in srgb,var(--text) 8%,transparent);color:var(--muted)}'+
  '.si-alca{border:0;background:none;color:var(--muted);cursor:grab;padding:0 2px;font-size:15px;line-height:1;flex:0 0 auto;border-radius:5px}.si-alca:hover{color:var(--gold)}.si-alca:active{cursor:grabbing}.si-alca:focus-visible{outline:2px solid var(--gold);outline-offset:1px}'+
  '.si-mov-col{display:none;gap:2px;flex:0 0 auto}.si-mov-col button{width:24px;height:24px;border:1px solid var(--border);border-radius:7px;background:var(--panel);color:var(--text);font-size:14px;line-height:1;cursor:pointer}'+
  '@media (max-width:860px),(pointer:coarse){.si-mov-col{display:inline-flex}}'+
  '.si-col.arrastando-col{opacity:.45}.si-col.alvo-antes{box-shadow:-4px 0 0 0 var(--gold)}.si-col.alvo-depois{box-shadow:4px 0 0 0 var(--gold)}'+
  '.si-graficos{--g1:#5483B3;--g2:#2E8B8B;--g3:#7DA0CA;--g4:#477C8B;--g5:#91B3B9;--g6:#3F6FB0;--g7:#6FB7B0;--g8:#A9C7E8;--g-venc:#f08a4b;--g-hoje:#f5b84c;--g-ok:#5483B3;--g-sem:#8a94a8;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:14px}'+
  '[data-theme="light"] .si-graficos{--g1:#052659;--g2:#245568;--g3:#5483B3;--g4:#2E8B8B;--g5:#123747;--g6:#477C8B;--g7:#3F6FB0;--g8:#7DA0CA;--g-venc:#d6452d;--g-hoje:#e08a00;--g-ok:#2563EB}'+
  '.si-graf{background:var(--panel);border:1px solid var(--border-soft);border-radius:15px;padding:13px 14px;min-width:0}.si-graf h4{margin:0 0 8px;font-size:10px;letter-spacing:.7px;text-transform:uppercase;color:var(--muted);font-weight:700}'+
  '.si-graf-corpo{display:flex;align-items:center;gap:12px;min-width:0}.si-rosca{position:relative;width:104px;height:104px;flex:0 0 auto}.si-rosca svg{width:100%;height:100%;display:block}'+
  '.si-rosca .trilho{fill:none;stroke:color-mix(in srgb,var(--text) 9%,transparent);stroke-width:14}.si-rosca .si-fatia{fill:none;stroke-width:14;cursor:pointer;transition:opacity .2s,stroke-width .2s}.si-rosca .si-fatia.sem-clique{cursor:default}.si-rosca .si-fatia:hover{stroke-width:16}.si-rosca.filtrada .si-fatia:not(.ativa){opacity:.3}'+
  '.si-rosca .centro{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;font-size:20px;font-weight:700;line-height:1;color:var(--text)}.si-rosca .centro small{font-size:8.5px;font-weight:600;letter-spacing:.4px;color:var(--muted);margin-top:3px;text-transform:uppercase}'+
  '.si-leg-lista{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}.si-leg{display:flex;align-items:center;gap:7px;width:100%;padding:3px 5px;border:0;border-radius:7px;background:none;color:var(--text);font:inherit;font-size:11px;text-align:left;min-width:0}'+
  'button.si-leg{cursor:pointer}button.si-leg:hover,button.si-leg:focus-visible{background:color-mix(in srgb,var(--text) 7%,transparent);outline:0}.si-leg.ativa{background:color-mix(in srgb,var(--gold) 14%,transparent);font-weight:700}'+
  '.si-leg i{width:9px;height:9px;border-radius:3px;flex:0 0 auto;background:var(--c)}.si-leg span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.si-leg b{font-variant-numeric:tabular-nums;color:var(--muted);font-size:10.5px}'+
  '@media(max-width:1180px){.si-graficos{grid-template-columns:repeat(2,minmax(0,1fr))}}'+
  '@media(max-width:640px){.si-graficos{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:4px}.si-graf{flex:0 0 86%;scroll-snap-align:start}}'+
  '.si-col-sub{font-size:10px;color:var(--muted);margin-top:-5px}'+
  '.si-cards{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:9px;min-height:40px;overscroll-behavior:auto contain;padding-right:2px}'+
  '.si-mais{font-size:11px;font-weight:600;color:var(--gold);padding:6px;text-decoration:underline;border:0;background:none;cursor:pointer}'+
  '.si-arquivo{border-top:1px dashed var(--border-soft);padding-top:7px}'+
  '.si-arquivo>button{width:100%;text-align:left;font-size:10.5px;font-weight:700;color:var(--muted);border:0;background:none;cursor:pointer;padding:4px 2px}'+
  '.si-arquivo .lista{display:none;flex-direction:column;gap:8px;margin-top:6px}.si-arquivo.aberto .lista{display:flex}'+
  '.si-card{position:relative;border:1px solid var(--border-soft);border-left:3px solid var(--c,#8a94a8);border-radius:12px;padding:10px 11px;background:color-mix(in srgb,var(--text) 5%,transparent);cursor:pointer;transition:border-color .15s,transform .15s}'+
  // 01/01/2027 (lentidão com muitas intimações): cartão fora da tela não é calculado nem desenhado até chegar perto,
  // como em Minhas Tarefas (o Ctrl+F continua achando). Nada do cartão passa da borda dele.
  '.si-quadro .si-card{content-visibility:auto;contain-intrinsic-size:auto 150px;flex-shrink:0}'+
  '.si-card:hover{border-color:var(--gold);transform:translateY(-1px)}'+
  '.si-desfazer{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:3000;display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;max-width:calc(100vw - 32px);padding:11px 14px;border-radius:12px;border:1px solid var(--border);background:var(--panel-solid,var(--panel));color:var(--text);box-shadow:0 14px 40px rgba(0,0,0,.35);font-size:12.5px;animation:siDesfazerIn .28s cubic-bezier(.34,1.45,.64,1)}'+
  '.si-desfazer button{flex:0 0 auto;border:0;background:transparent;color:var(--gold);font:inherit;font-weight:700;cursor:pointer;padding:4px 6px}'+
  '@keyframes siDesfazerIn{from{opacity:0;transform:translate(-50%,10px)}to{opacity:1;transform:translate(-50%,0)}}'+
  '@media (min-resolution:100000dppx){.si-desfazer{animation:none}}'+
  '.si-lig{text-decoration:none;cursor:pointer}.si-lig:hover{border-color:var(--gold);filter:brightness(1.15)}'+
  '.si-card.concluida{opacity:.6}.si-card.concluida .si-proc span,.si-card.concluida .si-cli{text-decoration:line-through}'+
  '.si-topo{display:flex;align-items:center;gap:6px;font-size:9.5px;color:var(--muted);font-weight:700}'+
  '.si-topo .data{margin-left:auto;font-weight:600}.si-topo .data+.si-mover{margin-left:2px}'+
  '.si-chk{width:16px;height:16px;border-radius:5px;border:1.5px solid var(--border);background:none;cursor:pointer;flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;padding:0}'+
  '.si-chk.on{background:var(--success);border-color:var(--success);color:#fff}'+
  '.si-luisa{margin-top:5px;font-size:11px;line-height:1.35;color:var(--c,var(--muted));overflow-wrap:anywhere}.si-luisa b{font-weight:700}.si-luisa em{color:var(--muted);font-style:normal}'+
  '.si-luisa-erro{border-color:color-mix(in srgb,var(--danger) 40%,transparent)!important;color:var(--danger)}'+
  // 21/11 (check-up 2ª rodada): no celular cada botão pequeno do cartão ganha área de toque de 40 px, sem mudar o desenho
  '@media (pointer:coarse){.si-chk,.si-mover,.si-copiar,.si-lig,.si-mov-col,[data-mover-col],.si-ag-mais{position:relative}.si-chk::after,.si-mover::after,.si-copiar::after,.si-mov-col::after,[data-mover-col]::after{content:"";position:absolute;left:50%;top:50%;width:40px;height:40px;transform:translate(-50%,-50%)}.si-chk{width:22px;height:22px}.si-lig{padding:6px 9px;font-size:10.5px}.si-lig::after{content:"";position:absolute;inset:-6px -2px}}'+
  '.si-tag{display:inline-block;font-size:9.5px;font-weight:700;padding:1px 6px;border-radius:6px;background:color-mix(in srgb,var(--c,#8a94a8) 15%,transparent);color:var(--c,#8a94a8);white-space:nowrap}'+
  '.si-trib{padding:1px 6px;border-radius:6px;background:color-mix(in srgb,var(--text) 10%,transparent);color:var(--text);white-space:nowrap}'+
  '.si-uf{white-space:nowrap;padding:1px 6px;border-radius:999px;border:1px solid color-mix(in srgb,var(--info) 45%,transparent);background:color-mix(in srgb,var(--info) 12%,transparent);color:var(--text);font-weight:700;letter-spacing:.04em}'+
  '.si-ocultas{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 10px;font-size:11.5px;color:var(--muted)}'+
  '.si-ocultas .chip-coluna-oculta,.si-ocultas .btn-colunas-ocultas{height:26px;padding:0 10px;border-radius:999px;border:1px solid var(--border-soft);background:transparent;color:var(--text);font-size:11px;font-weight:500;cursor:pointer}'+
  '.si-col.si-col-entrando{animation:siColEntra .34s cubic-bezier(.22,.78,.25,1) both}'+
  '@keyframes siColEntra{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:none}}'+
  'html.saga-sem-movimento .si-col.si-col-entrando{animation:none}'+
  '.si-just{font-size:10px;color:var(--muted);margin-top:4px}'+
  '.si-proc{display:flex;align-items:center;gap:5px;font-size:11.5px;font-weight:700;margin-top:5px;font-variant-numeric:tabular-nums}'+
  '.si-proc span,.si-cli,.si-res,.si-doc{user-select:text;-webkit-user-select:text;cursor:text}'+
  '.si-copiar{width:21px;height:21px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;color:var(--muted);border:1px solid transparent;background:none;cursor:pointer;flex:0 0 auto;padding:0}'+
  '.si-copiar:hover{color:var(--gold);border-color:var(--border)}'+
  '.si-cli{font-size:12px;font-weight:600;margin-top:2px}'+
  '.si-doc{font-size:10.5px;color:var(--muted);margin-top:3px}'+
  '.si-res{font-size:11px;margin-top:5px;opacity:.85;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'+
  '.si-rod{display:flex;align-items:center;gap:5px;margin-top:8px;flex-wrap:wrap}'+
  '.si-advs{display:flex;align-items:center;gap:5px;font-size:10.5px;font-weight:700;margin-top:6px;color:var(--text)}'+
  '.si-av{display:inline-flex}.si-av i{width:19px;height:19px;border-radius:50%;background:var(--c,var(--gold));color:#fff;font-style:normal;font-size:8px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;border:1.5px solid var(--panel);margin-left:-5px}.si-av i:first-child{margin-left:0}'+
  '.si-prazo{font-size:9.5px;font-weight:700;padding:2px 7px;border-radius:7px}'+
  '.si-prazo.atrasado{background:color-mix(in srgb,var(--danger) 18%,transparent);color:var(--danger)}'+
  '.si-prazo.hoje{background:color-mix(in srgb,#f97316 18%,transparent);color:#f97316}'+
  '.si-prazo.perto{background:color-mix(in srgb,var(--warning) 18%,transparent);color:var(--warning)}'+
  '.si-prazo.longe{background:color-mix(in srgb,var(--success) 15%,transparent);color:var(--success)}'+
  '.si-prazo.sug{background:transparent;border:1px dashed currentColor;padding:1px 6px;font-weight:600}'+
  '.si-vazio{padding:22px 10px;text-align:center;color:var(--muted);font-size:11.5px}'+
  '.si-tit-injetado{font-size:9.5px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:var(--gold);margin:2px 0 -2px}'+
  '.si-tabela{overflow-x:auto;border:1px solid var(--border-soft);border-radius:14px;background:var(--panel);margin-bottom:16px}'+
  '.si-tabela table{width:100%;border-collapse:collapse;min-width:980px}'+
  '.si-tabela th{text-align:left;font-size:9.5px;letter-spacing:.7px;text-transform:uppercase;padding:11px 10px;border-bottom:1px solid var(--border-soft);color:var(--muted);white-space:nowrap}'+
  '.si-tabela td{padding:9px 10px;font-size:11.5px;border-bottom:1px solid var(--border-soft);vertical-align:top}'+
  '.si-tabela tr{cursor:pointer}.si-tabela tbody tr:hover td{background:color-mix(in srgb,var(--gold) 5%,transparent)}'+
  '.si-tabela tr.concluida td{opacity:.6}.si-tabela tr.concluida .si-cli{text-decoration:line-through}'+
  '.si-sub{font-size:10px;color:var(--muted);margin-top:2px}'+
  '.si-titulo-secao{font-family:"Cormorant Garamond",serif;font-size:20px;font-weight:600;margin:6px 0 10px}'+
  /* janelas */
  '.si-ov{display:none;position:fixed;inset:0;z-index:1800;align-items:flex-start;justify-content:center;padding:26px 14px;background:rgba(4,7,14,.6);backdrop-filter:blur(5px);overflow-y:auto;overscroll-behavior:contain}'+
  '.si-ov.open{display:flex}'+
  '.si-modal{width:100%;max-width:1040px;border:1px solid var(--border);border-radius:18px;background:var(--panel-solid,var(--panel));box-shadow:var(--shadow);color:var(--text)}'+
  '.si-modal.peq{max-width:640px}'+
  '.si-lote-modal{max-width:1320px;max-height:calc(100dvh - 52px);display:flex;flex-direction:column}.si-lote-modal .si-mh{flex-shrink:0}.si-lote-modal .si-mb{overflow-y:auto;min-height:0;overscroll-behavior:contain}.si-lote-andamento{padding:0 16px;flex-shrink:0}.si-lote-campos{border:0;padding:0;margin:0;min-width:0}.si-lote-comum{display:grid;grid-template-columns:minmax(0,2fr) minmax(180px,1fr);gap:12px;padding:12px;border:1px solid var(--border-soft);border-radius:10px;margin:12px 0}.si-lote-lista{display:grid;gap:12px}.si-lote-item{display:grid;grid-template-columns:minmax(170px,1fr) minmax(180px,1fr) minmax(220px,1.4fr) minmax(150px,.8fr);gap:12px;align-items:start;padding:14px;border:1px solid var(--border-soft);border-radius:12px;background:var(--panel)}.si-lote-item>div{min-width:0;overflow-wrap:anywhere}.si-lote-identidade label{display:flex;gap:6px;align-items:flex-start;font-size:12px}.si-lote-item .si-campo{margin:0}.si-lote-sugestoes{display:grid;gap:5px;font-size:11px;margin-top:5px}.si-lote-sugestoes button{height:auto;white-space:normal;text-align:left;overflow-wrap:anywhere}.si-lote-status{font-size:11px;margin-top:6px}.si-lote-erro{color:var(--danger)}.si-lote-resultado{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:9px 0;border-bottom:1px solid var(--border-soft);font-size:12px;overflow-wrap:anywhere}.si-lote-relatorio h3{margin:15px 0 8px}.si-lote-relatorio p{font-size:12px;color:var(--muted);margin-bottom:10px}.si-lote-progresso{width:100%;height:16px;accent-color:var(--info)}.si-lote-mensagem{font-size:12px;line-height:1.6;margin:12px 0;overflow-wrap:anywhere}.si-lote-selecao{display:flex;flex-wrap:wrap;align-items:center;gap:12px;font-size:12px;margin:12px 0}.si-lote-modal .si-mf{flex-shrink:0;background:var(--panel-solid,var(--panel));border-radius:0 0 18px 18px;z-index:2}.si-lote-modal input[type=checkbox]{width:16px;height:16px;flex:0 0 auto}.si-lote-modal button:active{transform:scale(.98)}@media(max-width:1000px){.si-lote-item{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}@media(max-width:600px){.si-lote-item,.si-lote-comum{grid-template-columns:minmax(0,1fr)}.si-lote-modal .si-mb{padding:12px}.si-lote-modal .si-mf{padding:10px}.si-lote-modal .si-mf button{white-space:normal;height:auto;min-height:34px}}'+
  '.si-mh{display:flex;justify-content:space-between;gap:12px;padding:16px 20px 11px;border-bottom:1px solid var(--border-soft)}'+
  '.si-mh h2{font-family:"Cormorant Garamond",serif;font-size:22px;font-weight:600;margin:0}.si-mh p{font-size:11px;color:var(--muted);margin:3px 0 0}'+
  '.si-x{width:30px;height:30px;border:1px solid var(--border-soft);border-radius:9px;color:var(--muted);background:none;cursor:pointer;flex:0 0 auto}'+
  '.si-mb{padding:16px 20px}.si-mf{display:flex;justify-content:flex-end;gap:8px;padding:11px 20px 15px;border-top:1px solid var(--border-soft);flex-wrap:wrap}'+
  '.si-grid{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(290px,1fr);gap:18px}'+
  '.si-texto{white-space:pre-wrap;word-break:break-word;font-size:12.5px;line-height:1.6;max-height:46vh;overflow:auto;padding:13px;border:1px solid var(--border-soft);border-radius:12px;background:color-mix(in srgb,var(--text) 4%,transparent);overscroll-behavior:contain}'+
  '.si-texto mark{background:color-mix(in srgb,var(--warning) 30%,transparent);color:inherit;border-radius:3px;padding:0 2px;font-weight:700}'+
  '.si-sec{font-size:10.5px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:var(--gold);margin:14px 0 7px}'+
  '.si-campo{display:flex;flex-direction:column;gap:4px;margin-bottom:10px;min-width:0}'+
  '.si-campo label{font-size:9.5px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:var(--muted)}'+
  '.si-campo input,.si-campo select,.si-campo textarea{width:100%;height:36px;padding:0 10px;border:1px solid var(--border);border-radius:9px;background:var(--panel-2,var(--panel));color:var(--text);font:inherit;font-size:12px;outline:0}'+
  '.si-etq-btn{width:100%;height:36px;display:flex;align-items:center;gap:8px;padding:0 10px;border:1px solid var(--border);border-radius:9px;background:var(--panel-2,var(--panel));color:var(--text);font:inherit;font-size:12px;cursor:pointer;text-align:left}'+
  '.si-etq-btn:hover,.si-etq-btn[aria-expanded="true"]{border-color:var(--gold)}.si-etq-btn .si-etq-seta{margin-left:auto;color:var(--muted)}'+
  '.si-etq-bola{width:10px;height:10px;border-radius:50%;background:var(--c,#8a94a8);flex:0 0 auto}'+
  '.si-etq-menu{display:none;margin-top:4px;max-height:230px;overflow-y:auto;overscroll-behavior:contain;border:1px solid var(--border);border-radius:10px;padding:4px;background:var(--panel-solid,var(--panel))}.si-etq-menu.aberto{display:block}'+
  '.si-etq-opc{display:flex;align-items:center;gap:9px;width:100%;padding:8px 9px;border:0;border-radius:7px;background:none;color:var(--text);font:inherit;font-size:12px;cursor:pointer;text-align:left}'+
  '.si-etq-opc:hover,.si-etq-opc:focus-visible{background:color-mix(in srgb,var(--gold) 12%,transparent);outline:0}.si-etq-opc.atual{font-weight:700}'+
  '.si-etq-previa{display:flex;flex-direction:column;align-items:flex-start;gap:4px;margin-top:6px}'+
  '.si-campo textarea{height:auto;min-height:62px;padding:8px 10px;resize:vertical}'+
  '.si-campo input:focus,.si-campo select:focus,.si-campo textarea:focus{border-color:var(--gold)}'+
  '.si-g2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.si-etiqueta-linha{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}@media(max-width:600px){.si-g2.si-etiqueta-linha{grid-template-columns:minmax(0,1fr)}}'+
  '.si-acoes{display:flex;gap:6px;flex-wrap:wrap}'+
  '.si-dados{display:flex;flex-direction:column;gap:7px;font-size:11.5px}.si-dados .l{font-size:9.5px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:var(--muted)}'+
  '.si-hist{display:flex;flex-direction:column;gap:7px;max-height:30vh;overflow:auto;margin-bottom:9px;overscroll-behavior:contain}'+
  '.si-hi{border-left:3px solid var(--c,#8a94a8);padding:6px 9px;border-radius:8px;background:color-mix(in srgb,var(--c,#8a94a8) 9%,transparent);font-size:11.5px}'+
  '.si-hi .q{font-size:10px;color:var(--muted);margin-bottom:2px}.si-hi .t{white-space:pre-wrap;word-break:break-word}'+
  '.si-proc-box{border:1px solid var(--border-soft);border-radius:11px;padding:10px;font-size:11.5px}'+
  '.si-proc-box.ok{border-color:color-mix(in srgb,var(--success) 45%,transparent);background:color-mix(in srgb,var(--success) 7%,transparent)}'+
  // 12/11 (Dr. Victor; T110 parte 3): o resumo do agente e o próximo passo junto da intimação
  '.si-agente{margin-top:10px;border:1px solid var(--border-soft);border-radius:11px;padding:10px 12px;font-size:11.5px;line-height:1.5;background:color-mix(in srgb,var(--gold) 5%,transparent);min-height:44px}'+
  '.si-agente h5{margin:0 0 6px;font-size:10px;letter-spacing:.6px;text-transform:uppercase;color:var(--muted);font-weight:600;display:flex;gap:8px;align-items:center;flex-wrap:wrap}'+
  '.si-agente h5 small{text-transform:none;letter-spacing:0;font-weight:500}'+
  '.si-agente dl{margin:0;display:grid;grid-template-columns:max-content 1fr;gap:4px 10px}.si-agente dt{color:var(--muted);font-weight:600}.si-agente dd{margin:0;color:var(--text);white-space:pre-wrap;word-break:break-word}'+
  '.si-agente .si-ag-aviso{margin-top:8px;padding:6px 8px;border-radius:8px;background:color-mix(in srgb,var(--warning) 10%,transparent);color:var(--text)}'+
  '.si-agente .si-ag-mais{margin-top:8px;background:none;border:0;padding:0;color:var(--gold);font:inherit;font-size:11px;cursor:pointer;text-decoration:underline}'+
  '.si-agente .si-ag-resumo{margin-top:8px;white-space:pre-wrap;color:var(--text)}'+
  '.si-agente.sem{background:transparent;color:var(--muted)}'+
  '@media(max-width:760px){.si-agente dl{grid-template-columns:1fr}.si-agente dd{margin-bottom:4px}}'+
  '.si-proc-box.falta{border-color:color-mix(in srgb,var(--warning) 45%,transparent);background:color-mix(in srgb,var(--warning) 7%,transparent)}'+
  '.si-res-list{display:flex;flex-direction:column;gap:5px;max-height:200px;overflow:auto;margin-top:6px}'+
  '.si-res-list button{text-align:left;padding:7px 9px;border:1px solid var(--border-soft);border-radius:8px;font:inherit;font-size:11.5px;background:none;color:var(--text);cursor:pointer}'+
  '.si-res-list button:hover{border-color:var(--gold)}'+
  '.si-oab{display:grid;grid-template-columns:minmax(0,1.4fr) auto auto auto;gap:9px;align-items:center;padding:9px 0;border-bottom:1px solid var(--border-soft);font-size:11.5px}'+
  '.si-oab-nova{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,.8fr) minmax(0,.6fr) auto;gap:8px;align-items:end;margin-top:11px}.si-oab-nova .si-campo{margin-bottom:0}'+
  '.si-chave{position:relative;width:38px;height:22px;border-radius:12px;border:0;background:color-mix(in srgb,var(--text) 18%,transparent);cursor:pointer;flex:0 0 auto}'+
  '.si-chave::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:transform .25s cubic-bezier(.3,1.4,.5,1)}'+
  '.si-chave.on{background:var(--success)}.si-chave.on::after{transform:translateX(16px)}'+
  '.si-horas{display:flex;gap:5px;flex-wrap:wrap}.si-horas button{width:44px;height:29px;border-radius:8px;border:1px solid var(--border);font-size:11px;font-weight:700;color:var(--muted);background:none;cursor:pointer}'+
  '.si-horas button.on{border-color:var(--gold);color:var(--gold);background:color-mix(in srgb,var(--gold) 10%,transparent)}'+
  '.si-menu{position:fixed;z-index:1900;min-width:170px;background:var(--panel-solid,var(--panel));border:1px solid var(--border);border-radius:10px;padding:5px;box-shadow:0 14px 34px rgba(0,0,0,.35)}'+
  '.si-menu button{display:block;width:100%;text-align:left;padding:8px 10px;border-radius:7px;font:inherit;font-size:11.5px;border:0;background:none;color:var(--text);cursor:pointer}'+
  '.si-menu button:hover{background:color-mix(in srgb,var(--gold) 9%,transparent)}.si-menu button.perigo{color:var(--danger)}'+
  '.si-mover{width:21px;height:21px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;color:var(--muted);border:1px solid transparent;background:none;cursor:pointer;padding:0;font-size:12px;margin-left:auto}'+
  '.si-mover:hover{color:var(--gold);border-color:var(--border)}'+
  '.si-menu .tit{font-size:9.5px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:var(--muted);padding:6px 10px 3px}'+
  '.si-menu button.atual{color:var(--gold);font-weight:700}'+
  // 01/01/2027 (protótipo aprovado): janela da intimação mais limpa
  '.si-jan{display:flex;flex-direction:column;max-height:100%}.si-jan .si-mb{overflow-y:auto;min-height:0;overscroll-behavior:contain}.si-jan .si-mh,.si-jan .si-mf{flex-shrink:0}'+
  '.si-jan .si-mh{align-items:flex-start;flex-wrap:wrap}.si-mh-txt{min-width:0;flex:1 1 320px}.si-mh-acoes{display:flex;align-items:center;gap:4px;flex-wrap:wrap}'+
  '.si-jan .si-mh h2{font-size:21px;overflow-wrap:anywhere}'+
  '.si-jan .si-mh{position:relative;padding-right:60px}.si-jan .si-mh .si-x{position:absolute;top:14px;right:18px}'+
  '.si-jan-esq>#siProcesso:not(:empty){margin-bottom:6px}.si-jan-esq>.si-sec:first-of-type{margin-top:8px}'+
  '.si-quefazer{padding:12px 14px;border-radius:14px;background:color-mix(in srgb,var(--gold) 6%,transparent);border:1px solid color-mix(in srgb,var(--gold) 16%,transparent)}'+
  '.si-quefazer #siLuisaBox .si-agente{margin:0 0 8px}.si-quefazer #siTriagem:not(:empty){margin-top:8px}'+
  '.si-detalhes{margin-top:12px}'+
  '.si-det{display:grid;grid-template-columns:86px minmax(0,1fr);align-items:center;column-gap:10px;margin:0;padding:7px 0;border-bottom:1px solid color-mix(in srgb,var(--text) 7%,transparent)}'+
  '.si-det>label{margin:0!important}.si-det-v{min-width:0}.si-det-et{display:flex;align-items:center;gap:6px}.si-det-et>#siEtiquetaCampo{flex:1;min-width:0}'+
  '#siCor{flex:0 0 auto;width:28px;height:28px;padding:2px;border-radius:999px;cursor:pointer}'+
  '.si-grava{margin:8px 0 0;font-size:11px}.si-grava.erro{color:var(--danger)}'+
  '.si-dados-box{margin-top:12px}.si-dados-box>summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:6px}.si-dados-box>summary::-webkit-details-marker{display:none}.si-dados-box>summary::after{content:"⌄";font-size:13px}.si-dados-box[open]>summary::after{transform:rotate(180deg)}'+
  'body.si-so-leitura #siCor{pointer-events:none;opacity:.6}'+
  '.si-jan .si-proc-box.ok{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;padding:9px 12px}.si-jan .si-proc-box.ok>div{margin:0!important}.si-jan .si-proc-box.ok>.si-acoes{margin-left:auto!important}'+
  '.si-jan #siAgente>h5{cursor:pointer;display:flex;align-items:center;gap:6px;margin:0}.si-jan #siAgente>h5::after{content:"⌄";margin-left:auto;font-size:13px;transition:transform .25s cubic-bezier(.22,.78,.25,1)}.si-jan #siAgente.aberto>h5::after{transform:rotate(180deg)}'+
  '.si-jan #siAgente:not(.aberto)>:not(h5):not(.si-ag-aviso){display:none}.si-jan #siAgente.aberto>h5{margin-bottom:6px}'+
  '.si-porque>summary{cursor:pointer;font-size:11.5px;color:var(--muted);list-style:none;margin:2px 0}.si-porque>summary::-webkit-details-marker{display:none}.si-porque>summary::after{content:" ⌄"}.si-porque[open]>summary{color:var(--text)}'+
  '#siJanela .saga-editor{display:flex;flex-direction:column}#siJanela .saga-editor .saga-editor-barra{order:2}#siJanela .saga-editor:not(:focus-within) .saga-editor-barra{display:none}'+
  // 01/01/2027 (protótipo aprovado): cartão mais limpo (selo do tribunal, prazo à direita, rodapé com o menu "⋯")
  '.si-card .si-topo{gap:6px;font-size:10.5px;font-weight:600}.si-card .si-topo .data{font-weight:500}'+
  '.si-card .si-topo .si-prazo{margin-left:auto}'+
  '.si-card .si-tribchip.saga-trib{height:auto;padding:1px 7px;border-radius:999px;font-size:10px;font-weight:600;gap:3px}.si-card .si-tribchip.saga-trib svg{width:9px;height:9px}'+
  '.si-card .si-proc{margin-top:6px}.si-card .si-doc b{font-weight:600;color:var(--text)}'+
  '.si-card .si-rod{padding-top:8px;border-top:1px solid color-mix(in srgb,var(--text) 8%,transparent)}'+
  '.si-rod-fim{margin-left:auto;display:inline-flex;align-items:center;gap:6px}'+
  '.si-mais-acoes{border:0;background:none;padding:0 6px;height:22px;border-radius:999px;font:inherit;font-size:16px;line-height:1;color:var(--muted);cursor:pointer}.si-mais-acoes:hover{color:var(--text);background:color-mix(in srgb,var(--text) 8%,transparent)}'+
  '@media (pointer:coarse){.si-mais-acoes{min-width:40px;height:32px}}'+
  '.si-menu a{display:block;padding:8px 10px;border-radius:7px;font-size:11.5px;color:var(--text);text-decoration:none}.si-menu a:hover{background:color-mix(in srgb,var(--gold) 9%,transparent)}'+
  '.si-link{display:grid;grid-template-columns:minmax(0,.7fr) minmax(0,1.1fr) minmax(0,.8fr) minmax(0,2fr) auto;gap:7px;align-items:center;padding:6px 0;border-bottom:1px solid var(--border-soft)}'+
  '.si-link input,.si-link select{height:32px;padding:0 8px;border:1px solid var(--border);border-radius:8px;background:var(--panel-2,var(--panel));color:var(--text);font:inherit;font-size:11.5px;min-width:0}'+
  '.si-link.falta{background:color-mix(in srgb,var(--warning) 7%,transparent);border-radius:8px;padding:6px}'+
  'body.si-so-leitura .si-chk,body.si-so-leitura .si-mover,body.si-so-leitura #siConcluir,body.si-so-leitura #siSalvarPrazo,body.si-so-leitura #siComentar,body.si-so-leitura #siComent,body.si-so-leitura #siMoverCom,body.si-so-leitura #siMoverCom+span{display:none !important}'+
  'body.si-so-leitura #siPrazo~.sp-prazos{display:none}'+
  '.si-sug-prazo{border:1px solid color-mix(in srgb,var(--gold) 45%,transparent);background:color-mix(in srgb,var(--gold) 8%,transparent);border-radius:11px;padding:10px 12px;margin:0 0 12px;font-size:12px}'+
  '.si-sug-prazo .si-sug-tit{font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}.si-sug-prazo .si-sug-data{font-size:15px;font-weight:600;margin:2px 0}'+
  '.si-sug-prazo .si-acoes{margin-top:8px}'+
  'body.si-so-leitura #siColuna,body.si-so-leitura #siPrazo,body.si-so-leitura #siEtiquetaCampo .se-botao,body.si-so-leitura #siCor{pointer-events:none;opacity:.7}'+
  '@media(max-width:860px){.si-link{grid-template-columns:1fr 1fr}'+
  '}'+
  '@media(max-width:860px){.si-grid{grid-template-columns:1fr}.si-col{width:84vw;max-height:calc(100vh - 210px)}.si-linha select{max-width:none;flex:1}.si-g2,.si-oab-nova{grid-template-columns:1fr 1fr}.si-oab{grid-template-columns:minmax(0,1fr) auto}}';
  function injetarCss(){if(document.getElementById('siEstilo'))return;var st=document.createElement('style');st.id='siEstilo';st.textContent=CSS;document.head.appendChild(st);}

  /* ---------- dados ---------- */
  async function carregar(){
    var sb=S.sb;
    var r=await Promise.all([
      sb.from('intimacoes').select('id,fonte,data_disponibilizacao,tribunal,orgao,classe,tipo_comunicacao,tipo_documento,numero_processo,numero_processo_mascara,partes,advogados,resumo,link,advogados_ids,processo_id,responsavel_id,situacao,coluna_id,ordem,prazo,etiqueta,etiqueta_cor,concluida,concluida_em,historica,capturado_em,triagem,triagem_nota,triagem_em,triagem_por_id,tarefa_id,processo_candidatos,recurso_id,repetida_de').order('data_disponibilizacao',{ascending:false}).order('capturado_em',{ascending:false}).limit(3000),
      sb.from('intimacoes_colunas').select('*').order('ordem').order('criado_em'),
      sb.from('monitoramento_config').select('*').eq('tipo_alvo','oab').order('criado_em'),
      sb.from('usuarios').select('id,nome_completo,ativo,auth_user_id,numero_oab,uf_oab,possui_registro_oab').order('nome_completo'),
      sb.from('tribunais_links').select('*').order('tribunal_chave').order('ordem').order('nome'),
      catalogoEtiquetas.carregar()]);
    S.links=r[4].data||[];
    S.erroLeitura=r[0].error||null;
    if(r[0].error)return false; // a tela mostra o aviso (monitoramento_multi_oab.html, rodada 3)
    // 20/11 (bloco 280): a do CNJ que repete uma do e-mail não aparece como item: fica ligada à do e-mail (S.repetidas)
    S.repetidas={};
    S.itens=(r[0].data||[]).filter(function(i){if(i.repetida_de){(S.repetidas[i.repetida_de]=S.repetidas[i.repetida_de]||[]).push(i);return false;}return true;});S.colunas=r[1].data||[];S.oabs=r[2].data||[];S.usuarios=r[3].data||[];
    pedirSugestoes();
    var ids=[...new Set(S.itens.map(function(i){return i.processo_id;}).filter(Boolean))];
    S.processos={};
    S.partes={};
    if(ids.length){
      var p=await sb.from('processos').select('id,numero_processo_cnj,pessoa_id,responsavel_id,pessoa:pessoas(nome_completo)').in('id',ids);(p.data||[]).forEach(function(x){S.processos[x.id]=x;});
      await carregarPartes(ids);
    }
    // 10/11 (bloco 142): intimação de um recurso (agravo, apelação...) cai no processo principal; o cartão diz qual recurso
    S.recursos={};
    var rids=[...new Set(S.itens.map(function(i){return i.recurso_id;}).filter(Boolean))];
    if(rids.length){try{
      var rr=await Promise.all([sb.from('processos_recursos').select('id,processo_id,numero,tipo_id').in('id',rids),
        sb.from('etiquetas_catalogo').select('id,nome,cor').eq('categoria','recurso_tipo')]);
      var tiposRec={};(rr[1].data||[]).forEach(function(t){tiposRec[t.id]=t;});
      (rr[0].data||[]).forEach(function(x){x.tipo=tiposRec[x.tipo_id]||null;S.recursos[x.id]=x;});
    }catch(e){}}
    S.carregado=true;
    carregarTriagem();
    return true;
  }
  // 21/11 (ideia 7 do check-up; bloco 356): classificação da Luísa e prazo no cartão. UMA chamada para a lista inteira
  // (em lotes de 1.000), depois da 1ª imagem: a tela não espera por ela. Erro fica à vista (aviso + quadro na janela).
  var LUISA='Triagem'; /* 15/12/2026: a triagem passou da Luísa para a Renata; o cartão diz só "Triagem" */
  function erroTriagem(e){var t=(e&&(e.code||'')+' '+(e.message||''))||'';
    return /PGRST202|Could not find the function|42883/i.test(t)?'a classificação da '+LUISA+' ainda não foi ligada no banco (bloco 356)':'erro ao ler a classificação da '+LUISA+' ('+(window.sagaErroBanco?window.sagaErroBanco(e):((e&&e.code)||'banco')+': '+((e&&e.message)||'sem detalhe'))+')';}
  // 01/01/2027 (lentidão): a classificação da triagem e as sugestões de prazo chegam sozinhas logo depois de abrir e cada
  // uma refazia o quadro inteiro. Agora as que chegam juntas (até 150 ms uma da outra) fazem UM redesenho só.
  var mudouSozinhoT=0;
  function mudouSozinho(){clearTimeout(mudouSozinhoT);mudouSozinhoT=setTimeout(function(){mudouSozinhoT=0;if(S.aoMudar)S.aoMudar();},150);}
  function carregarTriagem(){
    if(!S.sb)return;
    var h=hojeISO(),ids=S.itens.filter(function(i){return !i.concluida||ehDeHoje(i,h);}).map(function(i){return i.id;});
    if(!ids.length){S.tri={};return;}
    var meu=S.triPedido=(S.triPedido||0)+1;
    (async function(){
      var novo={},erro='';
      try{
        for(var k=0;k<ids.length;k+=1000){
          var r=await S.sb.rpc('intimacoes_triagem_info',{p_ids:ids.slice(k,k+1000)});
          if(r.error){erro=erroTriagem(r.error);break;}
          Object.assign(novo,r.data||{});
        }
      }catch(e){erro=erroTriagem({message:String(e&&e.message||e)});}
      if(meu!==S.triPedido)return;
      S.tri=novo;S.triErro=erro;S.triHora=new Date();
      if(erro&&S.triAvisado!==erro){S.triAvisado=erro;toast(esc('Intimações: '+erro+'. Use Atualizar no alto da tela para tentar novamente. O resto da tela funciona normalmente.'),'error');}
      mudouSozinho();
      var aberta=document.getElementById('siLuisaBox');if(aberta&&aberta.dataset.int){var ia=S.itens.find(function(x){return x.id===aberta.dataset.int;});if(ia)renderLuisa(ia);}
    })();
  }
  function triDe(i){return (S.tri&&S.tri[i.id])||null;}
  function diasUteisTxt(n){return n<0?'vencido há '+(-n)+(n===-1?' dia útil':' dias úteis'):n===0?'vence hoje':'falta'+(n===1?' 1 dia útil':'m '+n+' dias úteis');}
  function corDias(n){return n==null?'var(--muted)':n<=0?'#e5484d':n<=3?'#d99a1e':'#2fae7a';}
  // 31/12 (Intimações no jeito novo): o prazo que vale = o da equipe, senão o da triagem, senão o sugerido pelo texto
  function prazoEfetivo(i){var t=triDe(i);return i.prazo||(t&&t.prazo)||(i._sug&&i._sug.vencimento)||'';}
  function vencendo(i){var t=triDe(i);return !i.concluida&&!!t&&t.dias_uteis!=null&&t.dias_uteis>=0&&t.dias_uteis<=3;}
  var ACAO_LUISA={tarefa:'criar a tarefa',concluir_intimacao:'só ciência (concluir a intimação)',nada:'nada a fazer'};
  var PECA_LUISA={impulso:'impulso processual',manifestacao:'manifestação',inicial_pss:'inicial do PSS',cumprimento:'cumprimento de sentença',recurso:'recurso ou resposta a recurso',outra:'petição'};
  // linha discreta do cartão (sempre à vista, também no celular)
  function htmlLuisa(i){
    var t=triDe(i);if(!t||t.situacao==='sem_triagem')return '';
    var cinza=function(txt,tit){return '<div class="si-luisa" style="--c:var(--muted)"'+(tit?' title="'+esc(tit)+'"':'')+'><b>'+LUISA+':</b> '+esc(txt)+'</div>';};
    if(t.situacao==='aguardando')return cinza('aguardando a classificação');
    if(t.situacao==='ignorado')return cinza('sem providência',t.ignorado_motivo||'');
    if(t.situacao==='reprovado')return cinza('classificação recusada pelo Dr. Victor');
    var pz='';
    if(t.prazo){pz=' · prazo '+(t.prazo_dias&&t.prazo_de!=='pessoa'?t.prazo_dias+(t.prazo_dias===1?' dia útil, ':' dias úteis, '):'')+'até '+dataBR(t.prazo)+(t.prazo_de==='pessoa'?' (da equipe)':'');
      if(!i.concluida&&t.dias_uteis!=null)pz+=' · '+diasUteisTxt(t.dias_uteis);}
    var tit=[t.providencia?'O que fazer: '+t.providencia:'',t.peca?'Petição pedida à Renata: '+(t.peca_titulo||PECA_LUISA[t.peca]||'petição'):'',t.situacao==='em_aprovacao'?'Sugestão da '+LUISA+', esperando a aprovação em Para aprovar.':''].filter(Boolean).join('\n');
    return '<div class="si-luisa" style="--c:'+(i.concluida?'var(--muted)':corDias(t.dias_uteis))+'" title="'+esc(tit)+'"><b>'+LUISA+':</b> '+esc((t.o_que_e||'classificada')+pz)+(t.situacao==='em_aprovacao'?' <em>(sugestão)</em>':'')+'</div>';
  }
  // quadro da janela da intimação
  async function renderLuisa(i){
    var box=document.getElementById('siLuisaBox');if(!box)return;
    box.dataset.int=i.id;
    var t=triDe(i);
    if(!t&&!S.triErro){
      box.innerHTML='<div class="si-agente sem"><h5>Classificação da triagem</h5>Procurando…</div>';
      var r=await S.sb.rpc('intimacoes_triagem_info',{p_ids:[i.id]});
      box=document.getElementById('siLuisaBox');if(!box||box.dataset.int!==i.id)return;
      if(r.error){box.innerHTML='<div class="si-agente sem si-luisa-erro"><h5>Classificação da triagem</h5>'+esc(erroTriagem(r.error))+'. Abra a intimação novamente mais tarde. Se a falha continuar, avise o administrador.</div>';return;}
      t=(r.data||{})[i.id]||null;if(t){S.tri=S.tri||{};S.tri[i.id]=t;}
    }
    if(S.triErro&&!t){box.innerHTML='<div class="si-agente sem si-luisa-erro"><h5>Classificação da triagem</h5>'+esc(S.triErro)+'. Abra a intimação novamente para tentar ler a classificação.</div>';return;}
    if(!t||t.situacao==='sem_triagem'){box.innerHTML='';return;}
    var h='<h5>Classificação da '+LUISA+' <small>'+({aguardando:'aguardando',em_aprovacao:'sugestão esperando a aprovação',triado:'aprovada',ignorado:'sem providência',reprovado:'recusada'}[t.situacao]||esc(t.situacao))+'</small></h5>';
    if(t.situacao==='aguardando'){box.innerHTML='<div class="si-agente sem">'+h+'A '+LUISA+' ainda não leu esta intimação. Ela classifica as novas de hora em hora.</div>';return;}
    if(t.situacao==='ignorado'){box.innerHTML='<div class="si-agente sem">'+h+esc(t.ignorado_motivo||'Sem providência para o escritório.')+'</div>';return;}
    var linha=function(rot,v){return v?'<dt>'+esc(rot)+'</dt><dd>'+v+'</dd>':'';};
    var pz='';
    if(t.prazo){pz=esc((t.prazo_dias&&t.prazo_de!=='pessoa'?t.prazo_dias+(t.prazo_dias===1?' dia útil, ':' dias úteis, '):'')+'até '+dataBR(t.prazo))+
      (!i.concluida&&t.dias_uteis!=null?' <span class="si-tag" style="--c:'+corDias(t.dias_uteis)+'">'+esc(diasUteisTxt(t.dias_uteis))+'</span>':'');}
    var dec=[t.acao?ACAO_LUISA[t.acao]||t.acao:'',t.peca?'pedir a petição à Renata ('+(t.peca_titulo||PECA_LUISA[t.peca]||'petição')+')':''].filter(Boolean).join(' e ');
    var avisos=[];
    if(t.prazo_de==='pessoa'&&t.prazo_luisa)avisos.push('Vale o prazo que a equipe pôs ('+dataBR(t.prazo)+'); a triagem sugeriu '+dataBR(t.prazo_luisa)+'.');
    if(t.calculo_prazo)avisos.push('A contagem do SAGA não inclui os feriados próprios do tribunal: confira o prazo.');
    box.innerHTML='<div class="si-agente">'+h+'<dl>'+linha('Tipo de ato',esc(t.o_que_e||''))+linha('O que fazer',esc(t.providencia||''))+linha('Prazo',pz)+linha('Conferir',esc(t.conferir||''))+linha('Ela decidiu',esc(dec))+'</dl>'+
      avisos.map(function(a){return '<div class="si-ag-aviso">'+esc(a)+'</div>';}).join('')+
      (t.entrega_id&&S.pode.aprovar?'<div class="si-acoes" style="margin-top:8px"><a class="si-btn sm" style="display:inline-flex;align-items:center;text-decoration:none" href="agentes_aprovar.html" title="Abrir Para aprovar (Ctrl+clique abre em outra aba)">Ver em Para aprovar ↗</a></div>':'')+
      '<div class="si-sub" style="margin-top:6px">É sugestão da agente: quem decide é a equipe.</div></div>';
  }
  async function iniciar(o){
    await Promise.all([import('./saga_etiquetas.js'),import('./saga_teses.js'),import('./saga_mencoes.js')]);
    injetarCss();
    S.sb=o.sb;S.meuId=o.meuId;S.ehAdmin=!!o.ehAdmin;S.toast=o.toast;S.aoMudar=o.aoMudar;
    var p=await Promise.all([
      (window.sagaPermissaoRpc?window.sagaPermissaoRpc(S.sb,{p_usuario_id:S.meuId,p_modulo:'monitoramento_oab',p_acao:'gerenciar'}):S.sb.rpc('verificar_permissao',{p_usuario_id:S.meuId,p_modulo:'monitoramento_oab',p_acao:'gerenciar'})),
      (window.sagaPermissaoRpc?window.sagaPermissaoRpc(S.sb,{p_usuario_id:S.meuId,p_modulo:'processos',p_acao:'criar'}):S.sb.rpc('verificar_permissao',{p_usuario_id:S.meuId,p_modulo:'processos',p_acao:'criar'})),
      (window.sagaPermissaoRpc?window.sagaPermissaoRpc(S.sb,{p_usuario_id:S.meuId,p_modulo:'movimentacoes_cnj',p_acao:'editar'}):S.sb.rpc('verificar_permissao',{p_usuario_id:S.meuId,p_modulo:'movimentacoes_cnj',p_acao:'editar'})),
      (window.sagaPermissaoRpc?window.sagaPermissaoRpc(S.sb,{p_usuario_id:S.meuId,p_modulo:'movimentacoes_cnj',p_acao:'gerenciar_todas'}):S.sb.rpc('verificar_permissao',{p_usuario_id:S.meuId,p_modulo:'movimentacoes_cnj',p_acao:'gerenciar_todas'})),
      (window.sagaPermissaoRpc?window.sagaPermissaoRpc(S.sb,{p_usuario_id:S.meuId,p_modulo:'processos',p_acao:'visualizar'}):S.sb.rpc('verificar_permissao',{p_usuario_id:S.meuId,p_modulo:'processos',p_acao:'visualizar'})),
      (window.sagaPermissaoRpc?window.sagaPermissaoRpc(S.sb,{p_usuario_id:S.meuId,p_modulo:'tarefas',p_acao:'visualizar'}):S.sb.rpc('verificar_permissao',{p_usuario_id:S.meuId,p_modulo:'tarefas',p_acao:'visualizar'}))]);
    S.pode.gerenciar=p[0].data===true;S.pode.criarProc=p[1].data===true;S.pode.todas=p[3].data===true||S.ehAdmin;S.pode.verFicha=p[4].data===true||S.ehAdmin;S.pode.verTarefas=p[5].data===true||S.ehAdmin;S.pode.editar=p[2].data===true||S.pode.todas;
    if(!S.pode.editar)document.body.classList.add('si-so-leitura');
    S.pode.aprovar=S.ehAdmin;if(!S.ehAdmin&&window.sagaPode)window.sagaPode('agentes.aprovar').then(function(v){S.pode.aprovar=!!v;}).catch(function(){});
    if(S.ehAdmin){var c=await S.sb.from('configuracoes_sistema').select('extra').limit(1).maybeSingle();if(c.data&&c.data.extra&&Array.isArray(c.data.extra.monitoramento_horas))S.horas=c.data.extra.monitoramento_horas.map(Number);}
    catalogoEtiquetas=SagaEtiquetas.criar({sb:S.sb,admin:S.ehAdmin,
      reserva:ETIQUETAS.map(function(e,k){return {id:'reserva-'+k,nome:e[0],cor:e[1],ativo:true,reserva:true};}),
      erro:function(){toast('Não foi possível carregar as etiquetas de intimações. A lista de reserva está em uso. Atualize a tela para tentar carregar as etiquetas cadastradas.','error');}
    });
    catalogoTeses=SagaTeses.criar({sb:S.sb,admin:S.ehAdmin,erro:function(msg){toast(esc(msg),'error');}});
    montarJanelas();
    return carregar();
  }
  function mudou(){pedirSugestoes();if(S.aoMudar)S.aoMudar();}
  // Prazo sugerido nas intimações abertas sem prazo: lê o texto só delas (em lotes) e calcula com saga_prazos.js
  function semPrazoAberta(i){return !i.prazo&&!i.concluida&&!i.triagem;}
  function pedirSugestoes(){
    if(!window.SagaPrazos||!S.sb)return;
    var faltam=S.itens.filter(function(i){return semPrazoAberta(i)&&i._sug===undefined;});
    if(!faltam.length)return;
    faltam.forEach(function(i){i._sug=null;});
    (async function(){
      try{
        await SagaPrazos.carregar(S.sb);
        for(var k=0;k<faltam.length;k+=100){
          var lote=faltam.slice(k,k+100),r=await S.sb.from('intimacoes').select('id,texto').in('id',lote.map(function(i){return i.id;}));
          var tx={};(r.data||[]).forEach(function(x){tx[x.id]=x.texto||'';});
          lote.forEach(function(i){i._sug=SagaPrazos.sugerir({texto:tx[i.id]||i.resumo||'',tipo:i.tipo_documento||i.tipo_comunicacao,orgao:i.orgao,disponibilizacao:i.data_disponibilizacao});});
        }
      }catch(e){}
      mudouSozinho();
    })();
  }
  function prazoOuSugerido(i){return i.prazo||(semPrazoAberta(i)&&i._sug?i._sug.vencimento:'');}
  function seloPrazo(u){return u?'<span class="si-prazo '+u.cls+'"'+(u.titulo?' title="'+esc(u.titulo)+'"':'')+'>'+esc(u.txt)+'</span>':'';}

  /* ---------- filtros ---------- */
  function filtradas(semConclusao,semNovasTribunal){
    var f=S.f,b=f.busca.trim().toLowerCase(),bd=b.replace(/\D/g,'');
    var desde=f.periodo==='hoje'?hojeISO():f.periodo==='tudo'?null:diasAtras(Number(f.periodo));
    var hoje=hojeISO(),faixa=f.faixa||'';
    if(faixa)desde=null; // a faixa de números do topo manda no período e na conclusão
    return S.itens.filter(function(i){
      var j=justicaDe(i);
      if(f.processo&&i.processo_id!==f.processo)return false;
      if(faixa){
        if(faixa==='hoje'&&!ehDeHoje(i,hoje))return false;           // todas de hoje, inclusive as concluídas (riscadas)
        if(faixa==='abertas'&&i.concluida)return false;
        if(faixa==='vencidas'&&(i.concluida||!i.prazo||i.prazo>=hoje))return false;
        if(faixa==='vencendo'&&!vencendo(i))return false;
        if(faixa==='fora'&&(i.concluida||i.processo_id))return false;
        if(faixa.indexOf('dia:')===0&&(i.concluida||prazoEfetivo(i)!==faixa.slice(4)))return false; // 31/12: barra do dia (Intimações no jeito novo)
      }else{
        if(!semConclusao&&f.conclusao==='abertas'&&i.concluida)return false;
        if(!semConclusao&&f.conclusao==='concluidas'&&!i.concluida)return false;
      }
      if(f.situacao&&situacaoDe(i).chave!==f.situacao)return false;
      if(f.triagem&&(f.triagem==='sem'?!!i.triagem:i.triagem!==f.triagem))return false;
      if(!semNovasTribunal&&S.novasTribunais[j.chave]&&situacaoDe(i).chave!=='nova')return false;
      if(desde&&!f.processo&&String(i.data_disponibilizacao||'')<desde&&diaChegada(i)<desde)return false;
      if(f.ramo&&j.ramo!==f.ramo)return false;
      if(f.tribunal&&j.chave!==f.tribunal)return false;
      if(f.regiao){if(f.regiao.indexOf('uf:')===0){if(j.uf!==f.regiao.slice(3))return false;}else if(j.regiao!==f.regiao)return false;}
      if(f.orgao&&i.orgao!==f.orgao)return false;
      if(f.advogado&&advogadosDe(i).indexOf(f.advogado)===-1&&i.responsavel_id!==f.advogado)return false;
      if(f.oab){
        if(f.oab.indexOf('fonte:')===0){if(i.fonte!==f.oab.slice(6))return false;}
        else{var alvo=f.oab.slice(4);if(!(i.advogados||[]).some(function(a){return String(a.numero_oab||'').replace(/\D/g,'')+'/'+String(a.uf_oab||'').toUpperCase()===alvo;}))return false;}
      }
      if(b){
        var t=[cnj(i),partesAtivas(i),clienteDe(i),i.tribunal,i.orgao,i.tipo_documento,i.classe,i.resumo,i.etiqueta,j.sigla,j.rotulo,advogadosDe(i).map(nomeUsuario).join(' ')].join(' ').toLowerCase();
        if(t.indexOf(b)===-1&&!(bd.length>=4&&String(i.numero_processo||'').indexOf(bd)!==-1))return false;
      }
      return true;
    });
  }
  function opts(lista,valor,todos){return '<option value="">'+esc(todos)+'</option>'+lista.map(function(o){return '<option value="'+esc(o[0])+'"'+(o[0]===valor?' selected':'')+'>'+esc(o[1])+'</option>';}).join('');}
  function lerMaisFiltros(){try{return localStorage.getItem('saga-intimacoes-mais-filtros')==='1';}catch(e){return false;}}
  function montarFiltros(el){
    var f=S.f,base=S.itens,cont={};
    base.forEach(function(i){var j=justicaDe(i);cont['r:'+j.ramo]=(cont['r:'+j.ramo]||0)+1;cont['t:'+j.chave]=(cont['t:'+j.chave]||0)+1;});
    var ramos=RAMOS.map(function(r){return [r.id,r.nome+(cont['r:'+r.id]?' ('+cont['r:'+r.id]+')':'')];});
    // tribunais: o catálogo completo + os que chegaram e não estão nele (entram sozinhos)
    var tribs=CATALOGO.filter(function(c){return !f.ramo||c.ramo===f.ramo;}).map(function(c){return {chave:chaveTrib(c.sigla),sigla:c.sigla};});
    base.forEach(function(i){var j=justicaDe(i);if((!f.ramo||j.ramo===f.ramo)&&!tribs.some(function(t){return t.chave===j.chave;}))tribs.push({chave:j.chave,sigla:j.sigla});});
    tribs.sort(function(a,b){return (cont['t:'+b.chave]?1:0)-(cont['t:'+a.chave]?1:0)||a.sigla.localeCompare(b.sigla,'pt-BR',{numeric:true});});
    var tribOpts=tribs.map(function(t){return [t.chave,siglaExibida(formatarSiglaTribunal(t.sigla))+(cont['t:'+t.chave]?' ('+cont['t:'+t.chave]+')':'')];});
    // Cascata: cada filtro só mostra o que cabe dentro do anterior (justiça > tribunal > região/estado > órgão)
    if(f.tribunal&&!tribs.some(function(t){return t.chave===f.tribunal;}))f.tribunal='';
    var ufsPermitidas={},catTrib=CATALOGO.filter(function(c){return chaveTrib(c.sigla)===f.tribunal;})[0];
    if(f.tribunal&&catTrib&&catTrib.ufs)catTrib.ufs.forEach(function(u){ufsPermitidas[u]=1;});
    else if(!f.tribunal)CATALOGO.filter(function(c){return !f.ramo||c.ramo===f.ramo;}).forEach(function(c){(c.ufs||[]).forEach(function(u){ufsPermitidas[u]=1;});});
    base.forEach(function(i){var j=justicaDe(i);if(j.uf&&(!f.ramo||j.ramo===f.ramo)&&(!f.tribunal||j.chave===f.tribunal))ufsPermitidas[j.uf]=1;});
    if(!f.ramo&&!f.tribunal)Object.keys(UF_NOME).forEach(function(u){ufsPermitidas[u]=1;});
    var ufsLista=Object.keys(ufsPermitidas).sort();
    var regioes=Object.keys(REGIAO).filter(function(r){return REGIAO[r].some(function(u){return ufsPermitidas[u];});});
    var regOpts=(ufsLista.length>1&&regioes.length>1?regioes.map(function(r){return [r,'Região '+r];}):[]).concat(ufsLista.map(function(uf){return ['uf:'+uf,uf+' · '+UF_NOME[uf]];}));
    if(f.regiao&&!regOpts.some(function(o){return o[0]===f.regiao;}))f.regiao='';
    var orgaos=[...new Set(base.filter(function(i){var j=justicaDe(i);
      if(f.ramo&&j.ramo!==f.ramo)return false;if(f.tribunal&&j.chave!==f.tribunal)return false;
      if(f.regiao){if(f.regiao.indexOf('uf:')===0){if(j.uf!==f.regiao.slice(3))return false;}else if(j.regiao!==f.regiao)return false;}
      return true;}).map(function(i){return i.orgao;}).filter(Boolean))].sort();
    if(f.orgao&&orgaos.indexOf(f.orgao)===-1)f.orgao='';
    var advs={};S.oabs.forEach(function(o){if(o.usuario_vinculado_id)advs[o.usuario_vinculado_id]=1;else if(o.nome_advogado)advs[chaveExterno(o.nome_advogado)]=1;});base.forEach(function(i){advogadosDe(i).forEach(function(a){advs[a]=1;});});
    var oabOpts=S.oabs.map(function(o){return ['oab:'+o.numero_oab+'/'+o.uf_oab,'OAB '+o.numero_oab+'/'+o.uf_oab+(o.usuario_vinculado_id?' · '+primeiroNome(o.usuario_vinculado_id):'')];})
      .concat([['fonte:djen','Origem: CNJ (Diário Eletrônico)'],['fonte:email','Origem: e-mail (radar)']]);
    // 25/12 (polimento, rodada 5): ações numa linha, filtros do dia a dia na outra e o resto em "Mais filtros"
    var nMais=['ramo','regiao','orgao','advogado','oab','triagem'].filter(function(k){return !!f[k];}).length,maisAberto=lerMaisFiltros();
    el.innerHTML='<div class="si-barra">'+
      '<div class="si-linha si-acoes">'+
        (S.pode.gerenciar?'<button class="si-btn pri" type="button" data-acao="buscar">Buscar agora</button>':'')+
        (S.pode.criarProc?'<button class="si-btn pri" type="button" data-acao="lote">Trazer para o SAGA em lote</button>':'')+
        '<button class="si-btn" type="button" data-acao="andamentos" title="Andamentos dos processos do Jurídico trazidos do CNJ (DataJud)">Andamentos do CNJ</button>'+
        (S.pode.gerenciar?'<button class="si-btn" type="button" data-acao="links">Links dos tribunais</button><button class="si-btn" type="button" data-acao="oabs">OABs monitoradas</button>':'')+
        '<button class="si-btn" type="button" data-acao="ordem-padrao" title="Voltar à ordem padrão dos tribunais">Ordem padrão</button>'+
      '</div>'+
      '<div class="si-linha">'+
        '<input data-f="busca" placeholder="Processo, parte, vara, etiqueta ou texto..." value="'+esc(f.busca)+'">'+
        '<label class="si-rot" for="siFiltroSituacao">Situação</label><select id="siFiltroSituacao" data-f="situacao" title="Situação">'+opts(SITUACOES.map(function(s){return [s.chave,s.plural];}),f.situacao,'Todas')+'</select>'+
        '<button class="si-btn si-so-novas" type="button" data-acao="so-novas" aria-pressed="'+(f.situacao==='nova')+'">Só as novas</button>'+
        '<div class="si-seg" data-seg="conclusao" aria-label="Conclusão"><button type="button" data-v="abertas" class="'+(f.conclusao==='abertas'?'active':'')+'">Abertas</button><button type="button" data-v="concluidas" class="'+(f.conclusao==='concluidas'?'active':'')+'">Concluídas</button><button type="button" data-v="todas" class="'+(f.conclusao==='todas'?'active':'')+'">Todas</button></div>'+
        '<select data-f="periodo" title="Período">'+[['hoje','Chegaram ou foram publicadas hoje'],['7','Últimos 7 dias'],['30','Últimos 30 dias'],['tudo','Todo o período']].map(function(o){return '<option value="'+o[0]+'"'+(o[0]===f.periodo?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select>'+
        '<select data-f="tribunal" title="Tribunal">'+opts(tribOpts,f.tribunal,'Todos os tribunais')+'</select>'+
        '<button class="si-btn" type="button" data-acao="mais-filtros" aria-controls="siMaisFiltros" aria-expanded="'+maisAberto+'">Mais filtros'+(nMais?' <b>'+nMais+'</b>':'')+'</button>'+
        '<button class="si-btn" type="button" data-acao="limpar">Limpar filtros</button>'+
      '</div>'+
      '<div class="si-linha" id="siMaisFiltros"'+(maisAberto?'':' hidden')+'>'+
        '<select data-f="ramo" title="Justiça">'+opts(ramos,f.ramo,'Toda a justiça')+'</select>'+
        '<select data-f="regiao" title="Região ou estado">'+opts(regOpts,f.regiao,'Todas as regiões e estados')+'</select>'+
        '<select data-f="orgao" title="Órgão (vara, turma)">'+opts(orgaos.map(function(o){return [o,o];}),f.orgao,'Todos os órgãos')+'</select>'+
        '<select data-f="advogado" title="Advogado">'+opts(Object.keys(advs).map(function(id){return [id,nomeUsuario(id)||'Advogado'];}),f.advogado,'Todos os advogados')+'</select>'+
        '<select data-f="oab" title="OAB ou origem">'+opts(oabOpts,f.oab,'Todas as OABs e origens')+'</select>'+
        '<select data-f="triagem" title="Triagem">'+opts([['sem','Sem triagem'],['tarefa','Viraram tarefa'],['vista','Vistas (nada a fazer)']],f.triagem,'Triagem: todas')+'</select>'+
      '</div>'+
      (f.processo?'<div class="si-linha" style="font-size:11.5px">Mostrando só as intimações deste processo · <button class="si-btn sm" type="button" data-acao="tirar-processo">Ver todas</button></div>':'')+
    '</div>';
    el.querySelectorAll('[data-seg]').forEach(function(g){g.addEventListener('click',function(e){var b=e.target.closest('[data-v]');if(!b)return;S.f[g.dataset.seg]=b.dataset.v;guardarFiltros();mudou();});});
    el.querySelectorAll('select[data-f]').forEach(function(s){s.addEventListener('change',function(){
      S.f[s.dataset.f]=s.value;
      if(s.dataset.f==='ramo'){S.f.tribunal='';S.f.regiao='';S.f.orgao='';}
      if(s.dataset.f==='tribunal'){S.f.regiao='';S.f.orgao='';}
      if(s.dataset.f==='regiao')S.f.orgao='';
      guardarFiltros();mudou();});});
    var bt=null;el.querySelector('input[data-f="busca"]').addEventListener('input',function(){var v=this.value;clearTimeout(bt);bt=setTimeout(function(){S.f.busca=v;mudou();var i=el.querySelector('input[data-f="busca"]');if(i){i.focus();i.setSelectionRange(v.length,v.length);}},220);});
    el.onclick=function(e){
      var a=e.target.closest('[data-acao]');if(!a)return;
      if(a.dataset.acao==='lote')abrirLote();
      else if(a.dataset.acao==='oabs')abrirOabs();
      else if(a.dataset.acao==='links')abrirLinks();
      else if(a.dataset.acao==='mais-filtros'){
        var abrir=a.getAttribute('aria-expanded')!=='true',lm=el.querySelector('#siMaisFiltros');a.setAttribute('aria-expanded',String(abrir));
        try{localStorage.setItem('saga-intimacoes-mais-filtros',abrir?'1':'0');}catch(x){}
        if(global.sagaRecolher)global.sagaRecolher(lm,!abrir);else lm.hidden=!abrir;
      }
      else if(a.dataset.acao==='andamentos'){if(window.SagaAndamentos)window.SagaAndamentos.janela({sb:S.sb});}
      else if(a.dataset.acao==='buscar')buscarAgora(null,a);
      else if(a.dataset.acao==='ordem-padrao'){try{localStorage.removeItem(chaveOrdem());}catch(x){}mudou();toast('Ordem padrão dos tribunais restaurada.','sucesso');}
      else if(a.dataset.acao==='so-novas'){S.f.situacao=S.f.situacao==='nova'?'':'nova';guardarFiltros();mudou();}
      else if(a.dataset.acao==='limpar'){S.f.faixa='';S.f.situacao='';S.novasTribunais={};['ramo','tribunal','regiao','orgao','advogado','oab','busca','triagem'].forEach(function(k){S.f[k]='';});S.f.processo=null;guardarFiltros();mudou();}
      else if(a.dataset.acao==='tirar-processo'){S.f.processo=null;mudou();}
    };
  }

  /* ---------- cartão ---------- */
  function htmlAdvogados(i){
    var ids=advogadosDe(i);if(!ids.length)return '';
    var cores=['#3b6fd8','#c2185b','#2fae7a','#e0a93b','#7c3aed','#0ea5e9'];
    var av=ids.slice(0,4).map(function(id){var k=S.usuarios.map(function(u){return u.id;}).indexOf(id);return '<i data-saga-usuario="'+esc(id)+'" style="--c:'+cores[(k<0?0:k)%cores.length]+'" title="'+esc(nomeUsuario(id))+'">'+esc(iniciais(nomeUsuario(id)))+'</i>';}).join('');
    var nomes=ids.map(primeiroNome).filter(Boolean);
    var txt=nomes.length<=2?nomes.join(' + '):nomes.slice(0,2).join(' + ')+' + '+(nomes.length-2);
    return '<div class="si-advs"><span class="si-av">'+av+'</span><span title="'+esc(ids.map(nomeUsuario).join(', '))+'">'+esc(txt)+'</span></div>';
  }
  // 01/01/2027 (Dr. Victor aprovou o protótipo "cartões e janelas de Tarefas e Intimações"): cartão mais limpo. No alto
  // uma linha só: o selo do tribunal com a seção ("TRF-5 · AL", que abre a consulta), a data e o PRAZO à direita
  // (tracejado quando é só a sugestão do SAGA). Depois a classificação da triagem, o NÚMERO DO PROCESSO e o cliente
  // (sempre à vista, cada um com copiar), o ato e a vara numa linha e o resumo. No rodapé: concluir, situação, virou
  // tarefa/vista, etiqueta, responsáveis e o menu "⋯" (Ficha, Tarefas do processo, tribunal, situação e concluir).
  // Saiu "Justiça Federal de Alagoas" (repetia o tribunal; fica no título do selo).
  function avsCompactos(i){
    var ids=advogadosDe(i);if(!ids.length)return '';
    var cores=['#3b6fd8','#c2185b','#2fae7a','#e0a93b','#7c3aed','#0ea5e9'];
    return '<span class="si-av" title="'+esc(ids.map(nomeUsuario).join(', '))+'">'+ids.slice(0,3).map(function(id){var k=S.usuarios.map(function(u){return u.id;}).indexOf(id);return '<i data-saga-usuario="'+esc(id)+'" style="--c:'+cores[(k<0?0:k)%cores.length]+'">'+esc(iniciais(nomeUsuario(id)))+'</i>';}).join('')+'</span>';
  }
  function seloTribunalCartao(i,j){
    var num=i.numero_processo||cnj(i),ti=window.SagaTribunais&&SagaTribunais.tribunal&&SagaTribunais.tribunal(num);
    var rot=siglaExibida(j.sigla)+(j.ramo==='federal'&&j.uf?' · '+j.uf:'');
    if(ti&&SagaTribunais.icone)return SagaTribunais.icone(num,{rotulo:rot,classe:'si-tribchip'});
    return '<span class="si-trib" title="'+esc(j.rotulo)+'">'+esc(rot)+'</span>';
  }
  function cartao(i,opc){
    opc=opc||{};
    var j=justicaDe(i),cor=corSituacao(situacaoDe(i)),u=urgencia(i),cli=clienteDe(i);
    var el=document.createElement('div');
    el.className='si-card'+(i.concluida?' concluida':'');
    el.style.setProperty('--c',i.concluida?'var(--muted)':cor);
    el.dataset.int=i.id;
    el.innerHTML='<div class="si-topo">'+seloTribunalCartao(i,j)+
        '<span class="data" title="'+esc(j.rotulo+' · '+(i.fonte==='email'?'veio por e-mail':'veio pelo CNJ')+' · '+dataBR(i.data_disponibilizacao,'sem data'))+'">'+dataBR(i.data_disponibilizacao,'Sem data').slice(0,5)+'</span>'+(u?seloPrazo({cls:u.cls,txt:u.curto,titulo:u.titulo}):'')+'</div>'+
      htmlLuisa(i)+
      '<div class="si-proc"><span>'+esc(cnj(i))+'</span><button class="si-copiar" type="button" data-copiar="'+esc(cnj(i))+'" title="Copiar o número do processo" aria-label="Copiar o número do processo">'+ICO_COPIAR+'</button></div>'+
      htmlRecurso(i)+
      '<div class="si-cli">'+esc(cli||partesAtivas(i)||'Parte não identificada')+(cli&&window.sagaIconeCopiar?sagaIconeCopiar(cli,'Nome'):'')+'</div>'+
      '<div class="si-doc">'+(i.tipo_documento?'<b>'+esc(i.tipo_documento)+'</b>':'')+(i.tipo_documento&&i.orgao?' · ':'')+esc(i.orgao||'')+'</div>'+
      (i.resumo&&!opc.compacto?'<div class="si-res">'+esc(resumoCurto(i.resumo))+'</div>':'')+
      '<div class="si-rod"><button class="si-chk'+(i.concluida?' on':'')+'" type="button" data-chk title="'+(i.concluida?'Reabrir':'Concluir')+'" aria-label="'+(i.concluida?'Reabrir a intimação':'Concluir a intimação')+'">'+(i.concluida?'✓':'')+'</button>'+
        etiquetaSituacao(i)+
        (i.triagem==='tarefa'?(i.tarefa_id&&S.pode.verTarefas?'<a class="si-tag si-lig" data-lig style="--c:#4b8af5" href="minhas_tarefas.html?tarefa='+encodeURIComponent(i.tarefa_id)+'" title="Abre a tarefa criada desta intimação numa aba nova">Virou tarefa ↗</a>':'<span class="si-tag" style="--c:#4b8af5">Virou tarefa</span>'):i.triagem==='vista'?'<span class="si-tag" style="--c:#8a94a8">Vista</span>':'')+
        (i.etiqueta?'<span class="si-tag" style="--c:'+esc(i.etiqueta_cor||corEtiqueta(i.etiqueta))+'">'+esc(i.etiqueta)+'</span>':'')+
        (i.processo_id?'':'<span class="si-tag" style="--c:#8b5cf6" title="Sem processo ligado: abra a intimação para incorporar ou ligar a um processo">Fora do SAGA</span>')+
        '<span class="si-rod-fim">'+avsCompactos(i)+'<button class="si-mais-acoes" type="button" data-mais title="Mais ações" aria-label="Mais ações desta intimação">⋯</button></span>'+
      '</div>';
    return el;
  }
  // Menu "⋯" do cartão: atalhos do processo (para todos que veem) e, para quem edita, a situação e o concluir
  function menuCartao(btn,id){
    fecharMenus();var i=S.itens.filter(function(x){return x.id===id;})[0];if(!i)return;
    var num=i.numero_processo||cnj(i),ti=window.SagaTribunais&&SagaTribunais.tribunal&&SagaTribunais.tribunal(num),h='';
    if(i.processo_id){
      if(S.pode.verFicha)h+='<a data-lig href="ficha_cliente_padrao_metalico_FINAL.html?processo_id='+encodeURIComponent(i.processo_id)+'">Abrir a ficha ↗</a>';
      if(S.pode.verTarefas)h+='<a data-lig href="minhas_tarefas.html?processo='+encodeURIComponent(i.processo_id)+'">Tarefas do processo ↗</a>';
    }
    if(ti)h+='<a href="#" data-trib-num="'+esc(String(num).replace(/\D/g,''))+'">Abrir no '+esc(ti.sigla)+' ↗</a>';
    if(S.pode.editar){
      h+='<div class="tit">Marcar situação</div>'+SITUACOES.map(function(s){var atual=s.chave===situacaoDe(i).chave;return '<button type="button" data-situacao="'+s.chave+'" class="'+(atual?'atual':'')+'"'+(!colunaDaSituacao(s.chave)?' disabled':'')+'>'+(atual?'✓ ':'')+esc(s.nome)+'</button>';}).join('')+
        '<div class="tit">Conclusão</div><button type="button" data-k>'+(i.concluida?'Reabrir':'Concluir')+'</button>';
    }
    if(!h)h='<div class="tit">Nada a fazer aqui: abra a intimação</div>';
    var m=document.createElement('div');m.className='si-menu si-menu-cartao';m.setAttribute('role','menu');m.innerHTML=h;
    abrirMenuEm(m,btn);
    m.addEventListener('click',function(e){
      if(e.target.closest('[data-lig]')){setTimeout(fecharMenus,0);return;}
      if(e.target.closest('[data-trib-num]')){setTimeout(fecharMenus,0);return;}
      var b=e.target.closest('[data-situacao]'),k=e.target.closest('[data-k]');if(!b&&!k)return;fecharMenus();
      if(k){alternarConcluida(id);return;}
      if(b.dataset.situacao===situacaoDe(i).chave)return;
      marcarSituacao(id,b.dataset.situacao).then(function(ok){if(ok)toast('Situação atualizada.','sucesso');});
    });
  }
  // 10/11 (bloco 142): "Agravo de instrumento do processo 0000000-00..." embaixo do número do recurso
  function htmlRecurso(i){
    var rec=i.recurso_id&&S.recursos&&S.recursos[i.recurso_id];if(!rec)return '';
    var pr=S.processos&&S.processos[i.processo_id],num=pr&&pr.numero_processo_cnj?(window.sagaFmt?sagaFmt.cnj(pr.numero_processo_cnj):pr.numero_processo_cnj):'';
    var cor=rec.tipo&&/^#[0-9a-f]{6}$/i.test(rec.tipo.cor||'')?rec.tipo.cor:'#c0841a';
    return '<div class="si-rec" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:3px;font-size:10.5px;color:var(--muted)">'
      +'<span class="si-tag" style="--c:'+esc(cor)+'">'+esc(rec.tipo?rec.tipo.nome:'Recurso')+'</span>'
      +(num?'<span>do processo '+esc(num)+'</span>':'')+'</div>';
  }
  function ligarCartoes(raiz){
    raiz.addEventListener('click',function(e){
      // T161: atalhos para a ficha e as tarefas: deixam o link abrir (Ctrl+clique em outra aba) sem abrir a intimação
      if(e.target.closest('[data-lig]')){e.stopPropagation();return;}
      var cp=e.target.closest('[data-copiar]');if(cp){e.stopPropagation();copiar(cp.dataset.copiar);return;}
      var mv=e.target.closest('[data-mover]');if(mv){e.stopPropagation();var cm=mv.closest('[data-int]');if(cm)menuMover(mv,cm.dataset.int);return;}
      var mx=e.target.closest('[data-mais]');if(mx){e.stopPropagation();var cx=mx.closest('[data-int]');if(cx)menuCartao(mx,cx.dataset.int);return;}
      var ck=e.target.closest('[data-chk]');if(ck){e.stopPropagation();var c=ck.closest('[data-int]');if(c)alternarConcluida(c.dataset.int);return;}
      var s=window.getSelection&&String(window.getSelection()).trim();if(s)return;
      var card=e.target.closest('[data-int]');if(card&&raiz.contains(card)){e.stopPropagation();abrir(card.dataset.int);}
    });
  }
  function copiar(txt){
    function ok(){toast('Número copiado: '+esc(txt),'sucesso');}
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(ok,function(){toast(esc(txt));});else toast(esc(txt));
  }

  var arrastandoCol=null;
  function ligarOrdemColunas(q){
    q.addEventListener('dragstart',function(e){
      var h=e.target.closest&&e.target.closest('[data-alca]');if(!h)return;
      arrastandoCol=h.dataset.alca;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','coluna:'+arrastandoCol);
      var c=h.closest('.si-col');if(c){c.classList.add('arrastando-col');try{e.dataTransfer.setDragImage(c,20,20);}catch(x){}}
    });
    q.addEventListener('dragend',function(){arrastandoCol=null;q.querySelectorAll('.arrastando-col,.alvo-antes,.alvo-depois').forEach(function(x){x.classList.remove('arrastando-col','alvo-antes','alvo-depois');});});
    q.addEventListener('dragover',function(e){
      if(!arrastandoCol)return;var c=e.target.closest('.si-col');if(!c||c.dataset.col===arrastandoCol)return;
      e.preventDefault();var r=c.getBoundingClientRect(),depois=e.clientX>r.left+r.width/2;
      q.querySelectorAll('.alvo-antes,.alvo-depois').forEach(function(x){if(x!==c)x.classList.remove('alvo-antes','alvo-depois');});
      c.classList.toggle('alvo-antes',!depois);c.classList.toggle('alvo-depois',depois);
    });
    q.addEventListener('drop',function(e){
      if(!arrastandoCol)return;var c=e.target.closest('.si-col');if(!c||c.dataset.col===arrastandoCol)return;
      e.preventDefault();var r=c.getBoundingClientRect(),depois=e.clientX>r.left+r.width/2,id=arrastandoCol;arrastandoCol=null;
      var arr=(S.ordemAtual||[]).filter(function(x){return x!==id;}),k=arr.indexOf(c.dataset.col)+(depois?1:0);
      moverColuna(id,k);
    });
    q.addEventListener('keydown',function(e){
      var h=e.target.closest&&e.target.closest('[data-alca]');if(!h||(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'))return;
      e.preventDefault();var id=h.dataset.alca,k=(S.ordemAtual||[]).indexOf(id);S.focarAlca=id;moverColuna(id,k+(e.key==='ArrowRight'?1:-1));
    });
    q.addEventListener('click',function(e){
      var b=e.target.closest('[data-mover-col]');if(!b)return;e.stopPropagation();
      var id=b.dataset.moverCol,k=(S.ordemAtual||[]).indexOf(id);moverColuna(id,k+Number(b.dataset.dir));
    });
  }
  /* ---------- quadro (só intimações) ---------- */
  // 01/01/2027 (Dr. Victor aprovou: "pode fazer assim"): cada coluna desenha 30 cartões; os próximos 30 entram sozinhos
  // quando a pessoa rola até perto do fim da coluna (ou pelo "Mostrar mais"), SEM redesenhar o quadro. As concluídas só são
  // montadas com "Ver concluídas" aberto (antes as ~500 ficavam montadas por baixo, escondidas: 20 mil pedaços de tela).
  var POR_COL=30;
  function emPartes(alvo,itens,lim,lembrar){
    var i=0;
    function lote(ate){var f=document.createDocumentFragment();for(;i<Math.min(ate,itens.length);i++)f.appendChild(cartao(itens[i]));return f;}
    alvo.appendChild(lote(lim));
    if(i>=itens.length)return;
    var m=document.createElement('button'),obs=null;m.type='button';m.className='si-mais';
    function rot(){var r=itens.length-i;m.textContent='Mostrar mais '+Math.min(POR_COL,r)+' de '+r;}
    function mais(){
      alvo.insertBefore(lote(i+POR_COL),m);if(lembrar)lembrar(i);
      if(i>=itens.length){if(obs)obs.disconnect();m.remove();return;}
      rot();if(obs){obs.unobserve(m);obs.observe(m);}
    }
    rot();alvo.appendChild(m);
    m.addEventListener('click',function(e){e.stopPropagation();mais();});
    if('IntersectionObserver' in window){obs=new IntersectionObserver(function(es){if(es[es.length-1].isIntersecting)mais();},{rootMargin:'300px 0px'});obs.observe(m);}
  }
  /* Ordem padrão dos tribunais: STF, STJ, TST/TSE/STM, Turmas Recursais, TNU, TRF-1..6, TRT, TRE, TJ por estado, outros */
  function semAcento(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
  function colunaEspecial(i){
    var o=semAcento(i.orgao);
    if(o.indexOf('turma nacional de uniformiza')!==-1)return {chave:'TNU',nome:'TNU',sub:'Turma Nacional de Uniformização'};
    if(o.indexOf('turma recursal')!==-1)return {chave:'TURMASRECURSAIS',nome:'Turmas Recursais',sub:'Juizados Especiais'};
    return null;
  }
  var UF_ORDEM=UF_COD.slice(1).slice().sort();
  function ordemPadrao(chave){
    var fixos={STF:0,STJ:1,TST:2,TSE:3,STM:4,TURMASRECURSAIS:5,TNU:6},m;
    if(fixos[chave]!=null)return fixos[chave];
    if((m=chave.match(/^TRF(\d+)$/)))return 10+Number(m[1]);
    if((m=chave.match(/^TRT(\d+)$/)))return 30+Number(m[1]);
    if((m=chave.match(/^TRE([A-Z]{2})$/)))return 60+UF_ORDEM.indexOf(m[1])/100;
    if((m=chave.match(/^TJM/)))return 150;
    if((m=chave.match(/^TJ([A-Z]{2,3})$/))){var u=m[1]==='DFT'?'DF':m[1];var k=UF_ORDEM.indexOf(u);return 100+(k<0?99:k)/100;}
    return 300;
  }
  function chaveOrdem(){return 'saga-intim-ordem-colunas-'+(S.meuId||'');}
  function ordemSalva(){try{var a=JSON.parse(localStorage.getItem(chaveOrdem())||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}}
  function guardarOrdem(ids){try{localStorage.setItem(chaveOrdem(),JSON.stringify(ids));}catch(e){}}
  function ordenarColunas(gs){
    gs.sort(function(a,b){return ordemPadrao(a.chave)-ordemPadrao(b.chave)||a.nome.localeCompare(b.nome,'pt-BR',{numeric:true});});
    var salva=ordemSalva();if(!salva.length)return gs;
    var por={};gs.forEach(function(g){por[g.id]=g;});var out=[];
    salva.forEach(function(id){if(por[id]){out.push(por[id]);delete por[id];}});
    // colunas novas (que a pessoa ainda não posicionou) entram na posição padrão em relação às vizinhas
    gs.filter(function(g){return por[g.id];}).forEach(function(g){
      var r=ordemPadrao(g.chave),k=-1;for(var x=0;x<out.length;x++){if(ordemPadrao(out[x].chave)>r){k=x;break;}}
      if(k<0)out.push(g);else out.splice(k,0,g);
    });
    return out;
  }
  function grupos(lista){
    var g={};
    lista.forEach(function(i){
      var j=justicaDe(i),esp=colunaEspecial(i),chave=esp?esp.chave:j.chave;
      (g[chave]=g[chave]||{id:'t:'+chave,chave:chave,nome:esp?esp.nome:j.sigla,sub:esp?esp.sub:(j.ramo==='federal'||j.ramo==='estadual'||j.ramo==='trabalho'?j.rotulo.replace(/ (de|do|da) .*/,''):''),cor:'var(--info)',itens:[]}).itens.push(i);
    });
    var colunas=ordenarColunas(Object.keys(g).map(function(k){return g[k];}));
    colunas.forEach(function(coluna){coluna.nome=siglaExibida(coluna.nome);});
    return colunas;
  }
  function moverColuna(id,nova){
    var arr=(S.ordemAtual||[]).filter(function(x){return x!==id;});
    nova=Math.max(0,Math.min(arr.length,nova));arr.splice(nova,0,id);
    guardarOrdem(arr.concat(ordemSalva().filter(function(x){return arr.indexOf(x)===-1;})));
    mudou();
  }
  function ordenar(l){return l.slice().sort(function(a,b){
    var pa=prazoOuSugerido(a)||'9999',pb=prazoOuSugerido(b)||'9999';if(pa!==pb)return pa<pb?-1:1;
    return String(b.data_disponibilizacao||'').localeCompare(String(a.data_disponibilizacao||''));});}
  function renderQuadro(el){
    var lista=filtradas(true,true),f=S.f;
    var mostrarAbertas=f.faixa?f.faixa!=='' :f.conclusao!=='concluidas',mostrarConcl=true,abreConcl=function(id){return !!S.concluidasAbertas[id]||f.faixa==='hoje';};
    // Guarda onde a pessoa estava (cada coluna, o lado do quadro e a página) para não jogá-la ao topo ao redesenhar
    var rol={y:window.scrollY,x:0,cols:{},pos:{}},qAntigo=el.querySelector('.si-quadro');
    if(qAntigo)rol.x=qAntigo.scrollLeft;
    el.querySelectorAll('.si-col').forEach(function(cc){var cs=cc.querySelector('.si-cards');if(cs)rol.cols[cc.dataset.col]=cs.scrollTop;rol.pos[cc.dataset.col]=cc.getBoundingClientRect().left;});
    el.innerHTML='';
    var q=document.createElement('div');q.className='si-quadro';el.appendChild(q);
    var gs=grupos(lista),ocultos=[];
    if(mostrarAbertas&&!f.faixa&&!S.colunasTodas)gs=gs.filter(function(g){
      if(S.colunasFixas[g.id]||g.itens.some(function(i){return !i.concluida;}))return true;
      ocultos.push(g);return false;});
    S.ordemAtual=gs.map(function(g){return g.id;});
    if(ocultos.length||S.colunasTodas){
      var lo=document.createElement('div');lo.className='si-ocultas';
      lo.innerHTML=S.colunasTodas
        ?'<span>Mostrando todos os tribunais, inclusive os sem intimação aberta.</span><button type="button" class="btn-colunas-ocultas" data-ocultas="esconder">Ocultar os sem intimação aberta</button>'
        :'<span>'+ocultos.length+(ocultos.length===1?' tribunal sem intimação aberta (oculto):':' tribunais sem intimação aberta (ocultos):')+'</span>'+
          ocultos.map(function(g){return '<button type="button" class="chip-coluna-oculta" data-mostrar-col="'+esc(g.id)+'" title="Mostrar a coluna '+esc(g.nome)+'">'+esc(g.nome)+'</button>';}).join('')+
          '<button type="button" class="btn-colunas-ocultas" data-ocultas="todas">Mostrar todos</button>';
      lo.addEventListener('click',function(e){
        var c=e.target.closest('[data-mostrar-col]');
        if(c){S.colunasFixas[c.dataset.mostrarCol]=true;S.colunasEntrando[c.dataset.mostrarCol]=true;guardarColunasIntim();renderQuadro(el);return;}
        var b=e.target.closest('[data-ocultas]');if(!b)return;
        if(b.dataset.ocultas==='todas'){S.colunasTodas=true;ocultos.forEach(function(g){S.colunasEntrando[g.id]=true;});}else{S.colunasTodas=false;S.colunasFixas={};}
        guardarColunasIntim();renderQuadro(el);
      });
      el.insertBefore(lo,q);
    }
    if(!gs.length){q.innerHTML='<div class="si-vazio">'+(ocultos.length?'Nenhuma intimação aberta com esses filtros.':'Nenhuma intimação com esses filtros.')+'</div>';return;}
    gs.forEach(function(g){
      if(S.novasTribunais[g.chave])g.itens=g.itens.filter(function(i){return situacaoDe(i).chave==='nova';});
      var abertas=mostrarAbertas?ordenar(g.itens.filter(function(i){return !i.concluida;})):[];
      var concl=mostrarConcl?g.itens.filter(function(i){return i.concluida;}).sort(function(a,b){return String(b.concluida_em||'').localeCompare(String(a.concluida_em||''));}):[];
      var c=document.createElement('div');c.className='si-col'+(S.colunasEntrando[g.id]?' si-col-entrando':'');c.dataset.col=g.id;
      var lim=S.limite[g.id]||POR_COL;
      c.innerHTML='<div class="si-col-cab"><span class="si-alca" role="button" tabindex="0" draggable="true" data-alca="'+esc(g.id)+'" title="Arraste para mudar a ordem (ou use as setas do teclado)" aria-label="Mover a coluna '+esc(g.nome)+' (arraste ou use as setas esquerda e direita)">⠿</span><span class="ponto" style="--c:'+esc(g.cor)+'"></span><span class="nome" title="'+esc(g.nome)+'">'+esc(g.nome)+'</span><span class="qtd">'+(abertas.length+(f.conclusao==='abertas'?0:concl.length))+'</span>'+
        '<span class="si-mov-col"><button type="button" data-mover-col="'+esc(g.id)+'" data-dir="-1" aria-label="Mover a coluna '+esc(g.nome)+' para a esquerda">‹</button><button type="button" data-mover-col="'+esc(g.id)+'" data-dir="1" aria-label="Mover a coluna '+esc(g.nome)+' para a direita">›</button></span>'+'<button class="si-btn si-so-novas" type="button" data-novas-tribunal="'+esc(g.chave)+'" aria-label="Só as novas de '+esc(g.nome)+'" aria-pressed="'+!!S.novasTribunais[g.chave]+'">Só as novas</button>'+'</div>'+
        (g.sub?'<div class="si-col-sub">'+esc(g.sub)+'</div>':'')+'<div class="si-cards"></div>';
      var cards=c.querySelector('.si-cards');
      c.querySelector('[data-novas-tribunal]').addEventListener('click',function(e){e.stopPropagation();S.novasTribunais[g.chave]=!S.novasTribunais[g.chave];mudou();});
      emPartes(cards,abertas,lim,function(n){S.limite[g.id]=n;});
      if(!abertas.length&&!concl.length)cards.innerHTML='<div class="si-vazio">Nenhuma intimação</div>';
      if(concl.length){
        var arq=document.createElement('div');arq.className='si-arquivo'+(abreConcl(g.id)?' aberto':'');
        arq.innerHTML='<button type="button">'+(abreConcl(g.id)?'Ocultar':'Ver')+' concluídas ('+concl.length+')</button><div class="lista"></div>';
        if(abreConcl(g.id))emPartes(arq.querySelector('.lista'),concl,POR_COL);
        arq.firstChild.addEventListener('click',function(e){e.stopPropagation();S.concluidasAbertas[g.id]=!S.concluidasAbertas[g.id];S.foco=S.concluidasAbertas[g.id]?g.id:null;renderQuadro(el);});
        cards.appendChild(arq);
      }
      q.appendChild(c);
    });
    S.colunasEntrando={};
    ligarCartoes(q);
    ligarOrdemColunas(q);
    // Devolve a rolagem de cada coluna, do quadro e da página
    q.scrollLeft=rol.x;
    q.querySelectorAll('.si-col').forEach(function(cc){
      var cs=cc.querySelector('.si-cards');if(!cs)return;
      if(rol.cols[cc.dataset.col]!=null)cs.scrollTop=rol.cols[cc.dataset.col];
      // Se acabou de abrir o bloco "concluídas" pelo botão, rola um pouco (no máximo 60% da altura) para mostrar o começo dele
      if(S.foco&&cc.dataset.col===S.foco){
        var arq=cc.querySelector('.si-arquivo.aberto'),cr=cs.getBoundingClientRect();
        if(arq){var r=arq.getBoundingClientRect();if(r.bottom>cr.bottom)cs.scrollTop+=Math.min(r.bottom-cr.bottom,Math.round(cr.height*0.6));}
      }
    });
    S.foco=null;
    if(Math.abs(window.scrollY-rol.y)>1)window.scrollTo(window.scrollX,rol.y);
    // as colunas que mudaram de lugar deslizam do lugar antigo para o novo
    if(!(window.matchMedia&&(window.sagaMq?sagaMq():{matches:false,addEventListener:function(){}}).matches)){
      q.querySelectorAll('.si-col').forEach(function(cc){
        var antes=rol.pos[cc.dataset.col];if(antes==null||!cc.animate)return;
        var d=antes-cc.getBoundingClientRect().left;
        if(Math.abs(d)>1)cc.animate([{transform:'translateX('+d+'px)'},{transform:'translateX(0)'}],{duration:300,easing:'cubic-bezier(.34,1.3,.64,1)'});
      });
    }
    if(S.focarAlca){var fa=q.querySelector('[data-alca="'+S.focarAlca+'"]');if(fa)fa.focus({preventScroll:true});S.focarAlca=null;}
  }

  /* ---------- "Tudo junto": intimações dentro das colunas das tarefas (por tribunal) ---------- */
  function injetarNoKanbanTarefas(wrapper){
    if(!wrapper)return;
    var lista=ordenar(filtradas(true).filter(function(i){return !i.concluida;}));
    var porChave={};lista.forEach(function(i){var k=justicaDe(i).chave;(porChave[k]=porChave[k]||[]).push(i);});
    var usadas={};
    wrapper.querySelectorAll('.coluna-kanban-tarefas').forEach(function(colEl){
      var t=colEl.querySelector('.coluna-kanban-titulo'),k=chaveTrib(t?t.textContent:'');
      var its=porChave[k];if(!its||!its.length)return;usadas[k]=1;
      var alvo=colEl.querySelector('.lista-cards-coluna');if(!alvo)return;
      var bloco=document.createElement('div');bloco.className='si-injetado';bloco.style.cssText='display:flex;flex-direction:column;gap:9px';
      bloco.innerHTML='<div class="si-tit-injetado">Intimações ('+its.length+')</div>';
      its.forEach(function(i){bloco.appendChild(cartao(i,{compacto:true}));});
      alvo.insertBefore(bloco,alvo.firstChild);
      var cont=colEl.querySelector('.contagem-coluna-kanban');if(cont)cont.textContent=String(Number(cont.textContent||0)+its.length);
      ligarCartoes(bloco);
    });
    var resto=lista.filter(function(i){return !usadas[justicaDe(i).chave];});
    if(resto.length){
      var c=document.createElement('div');c.className='si-col';c.style.maxHeight='calc(100vh - 280px)';
      c.innerHTML='<div class="si-col-cab"><span class="ponto" style="--c:#4b8af5"></span><span class="nome">Intimações · outros tribunais</span><span class="qtd">'+resto.length+'</span></div><div class="si-col-sub">Tribunais sem coluna nas tarefas</div><div class="si-cards"></div>';
      var cards=c.querySelector('.si-cards');resto.slice(0,80).forEach(function(i){cards.appendChild(cartao(i,{compacto:true}));});
      var antes=wrapper.querySelector('.btn-add-coluna-nova');
      if(antes)wrapper.insertBefore(c,antes);else wrapper.appendChild(c);
      ligarCartoes(c);
    }
  }

  /* ---------- lista ---------- */
  function renderLista(el,comTitulo){
    var lista=ordenar(filtradas(false)),f=S.f;
    var linhas=lista.slice(0,600).map(function(i){
      var j=justicaDe(i),u=urgencia(i),cli=clienteDe(i);
      return '<tr data-int="'+esc(i.id)+'" class="'+(i.concluida?'concluida':'')+'"><td><button class="si-chk'+(i.concluida?' on':'')+'" type="button" data-chk title="'+(i.concluida?'Reabrir':'Concluir')+'">'+(i.concluida?'✓':'')+'</button></td>'+
        '<td style="white-space:nowrap">'+dataBR(i.data_disponibilizacao,'Sem data')+'</td>'+
        '<td style="white-space:nowrap"><span class="si-proc" style="margin:0"><span>'+esc(cnj(i))+'</span><button class="si-copiar" type="button" data-copiar="'+esc(cnj(i))+'" title="Copiar">'+ICO_COPIAR+'</button>'+(window.SagaTribunais&&SagaTribunais.icone?SagaTribunais.icone(i.numero_processo||cnj(i)):'')+'</span><div class="si-sub">'+esc(i.classe||'')+'</div></td>'+
        '<td><div class="si-cli">'+esc(cli||partesAtivas(i)||'Parte não identificada')+(cli&&window.sagaIconeCopiar?sagaIconeCopiar(cli,'Nome'):'')+'</div>'+(cli?'<div class="si-sub">Cliente do SAGA</div>':'')+'</td>'+
        '<td><b>'+esc(siglaExibida(j.sigla))+'</b><div class="si-sub">'+esc(j.rotulo)+'</div><div class="si-sub">'+esc(i.orgao||'')+'</div></td>'+
        '<td>'+esc(i.tipo_documento||i.tipo_comunicacao||'')+'</td>'+
        '<td>'+esc(advogadosDe(i).map(primeiroNome).join(' + ')||'Não informados')+'</td>'+
        '<td>'+(i.etiqueta?'<span class="si-tag" style="--c:'+esc(i.etiqueta_cor||corEtiqueta(i.etiqueta))+'">'+esc(i.etiqueta)+'</span> ':'')+seloPrazo(u)+'</td>'+
        '<td>'+etiquetaSituacao(i)+'</td></tr>';
    }).join('');
    el.innerHTML=(comTitulo?'<div class="si-titulo-secao">Intimações</div>':'')+'<div class="si-tabela"><table><thead><tr><th></th><th>Disponibilizada</th><th>Processo</th><th>Parte / cliente</th><th>Justiça</th><th>Documento</th><th>Advogados</th><th>Etiqueta e prazo</th><th>Situação</th></tr></thead><tbody>'+
      (linhas||'<tr><td colspan="9"><div class="si-vazio">Nenhuma intimação com esses filtros.</div></td></tr>')+'</tbody></table></div>'+
      (lista.length>600?'<div class="si-sub">Mostrando 600 de '+lista.length+'. Use os filtros para achar as demais.</div>':'');
    ligarCartoes(el.querySelector('tbody'));
  }

  /* ---------- ações ---------- */
  async function atualizar(id,campos,silencio){
    var i=S.itens.filter(function(x){return x.id===id;})[0];if(!i)return false;
    var antes=Object.assign({},i);
    Object.keys(campos).forEach(function(k){i[k]=campos[k];});
    if(campos.coluna_id){var c=coluna(campos.coluna_id);if(c&&c.chave)i.situacao=c.chave;}
    if('concluida' in campos)i.concluida_em=campos.concluida?new Date().toISOString():null;
    if(campos.concluida===false){i.triagem=null;i.triagem_nota=null;i.triagem_em=null;i.triagem_por_id=null;}
    mudou();
    var r=await S.sb.rpc('intimacao_atualizar',{p_id:id,p_campos:campos});
    if(r.error){Object.assign(i,antes);mudou();toast('Não foi possível salvar as alterações da intimação. Confira os campos e tente novamente. '+esc(motivoIntimacao(r.error)),'error');return false;}
    if(!silencio&&S.aberta===id)carregarHistorico(id);
    return true;
  }
  // 12/11 (Dr. Victor; T160): ao concluir, o cartão (ou a linha da lista) é riscado na hora e, quando o banco confirma,
  // "queima" e recolhe (sagaRiscar, saga_guard.js); some do quadro e vai para "concluídas" da coluna, que acende de leve
  // (não abre sozinho). Na lista, a linha que continua aparecendo pelos filtros só fica riscada. O aviso com
  // "Desfazer" continua. Se o banco recusar, o risco é desfeito e nada some.
  var concluindoIntim={};
  function elementosDaIntimacao(id){
    return Array.prototype.filter.call(document.querySelectorAll('[data-int]'),function(el){return el.dataset.int===id&&!!el.offsetParent&&!el.closest('.si-arquivo');});
  }
  function pulsarConcluidas(id){
    if(!window.sagaRiscar)return;
    grupos(filtradas(true)).forEach(function(g){
      if(!g.itens.some(function(x){return x.id===id;}))return;
      var col=Array.prototype.filter.call(document.querySelectorAll('.si-col[data-col]'),function(c){return c.dataset.col===g.id;})[0];
      var b=col&&col.querySelector('.si-arquivo>button');
      if(b&&b.offsetParent)requestAnimationFrame(function(){sagaRiscar.pulsar(b);});
    });
  }
  async function alternarConcluida(id){
    var i=S.itens.filter(function(x){return x.id===id;})[0];if(!i||concluindoIntim[id])return;
    var alvos=!i.concluida&&window.sagaRiscar?elementosDaIntimacao(id):[];
    if(alvos.length){
      concluindoIntim[id]=true;
      try{
        var antes=i.concluida;i.concluida=true;
        var ficaNaLista=filtradas(false).some(function(x){return x.id===id;});
        i.concluida=antes;
        alvos.forEach(function(el){var c=el.querySelector('[data-chk]');if(c){c.classList.add('on');c.textContent='✓';}});
        var rpc=Promise.resolve(S.sb.rpc('intimacao_atualizar',{p_id:id,p_campos:{concluida:true}})).catch(function(e){return {error:e};});
        await Promise.all(alvos.map(function(el){
          var linha=el.tagName==='TR';
          return sagaRiscar(el,{texto:linha?'td:nth-child(3),td:nth-child(4),td:nth-child(6)':'.si-proc span,.si-cli',esperar:rpc.then(function(r){return !r.error;}),recolher:!(linha&&ficaNaLista)});
        }));
        var r=await rpc;
        if(r.error){mudou();toast('Não foi possível arquivar a intimação. Clique em Concluir novamente. '+esc(motivoIntimacao(r.error)),'error');return;}
        i.concluida=true;i.concluida_em=new Date().toISOString();
        mudou();pulsarConcluidas(id);avisoDesfazer(id,i);
        if(S.aberta===id){carregarHistorico(id);preencherJanela(i);}
      }finally{delete concluindoIntim[id];}
      return;
    }
    var ok=await atualizar(id,{concluida:!i.concluida});
    if(ok&&i.concluida){mudou();pulsarConcluidas(id);avisoDesfazer(id,i);}
    else if(ok)toast('Intimação reaberta.','sucesso');
    if(S.aberta===id)preencherJanela(i);
  }
  // 09/12 (Dr. Victor, opção C; bloco 610): registrar o que foi feito e o próximo passo da intimação de processo.
  // Desde 10/12 (Dr. Victor) NÃO abre sozinha: só pelo link discreto "Registrar o que foi feito" no aviso de concluída.
  function pedirProximoPasso(i,agora){
    if(!i||!i.processo_id||!window.SagaPasso)return;
    var nome=(i.tipo_documento||i.tipo_comunicacao||'intimação')+(i.data_disponibilizacao?' de '+String(i.data_disponibilizacao).slice(0,10).split('-').reverse().join('/'):'');
    setTimeout(function(){SagaPasso.abrir({processoId:i.processo_id,origem:'intimacao',titulo:'Intimação tratada: e agora?',
      subHtml:'Você concluiu a intimação <b>'+esc(nome)+'</b>. Diga o que foi feito (o próximo passo é opcional).',
      rotulo:cnj(i),feito:'Tratei a intimação ('+nome+').'});},agora?0:700);
  }
  function avisoDesfazer(id,i){
    var velho=document.getElementById('siDesfazer');if(velho)velho.remove();
    var d=document.createElement('div');d.id='siDesfazer';d.className='si-desfazer';d.setAttribute('role','status');
    var podeReg=!!(i&&i.processo_id&&window.SagaPasso);
    d.innerHTML='<span>Intimação concluída. Ela ficou no fim da coluna, em "concluídas".</span>'+(podeReg?'<button type="button" data-si-registrar>Registrar o que foi feito</button>':'')+'<button type="button" data-si-desfazer>Desfazer</button>';
    d.querySelector('[data-si-desfazer]').onclick=function(){d.remove();alternarConcluida(id);};
    if(podeReg)d.querySelector('[data-si-registrar]').onclick=function(){d.remove();pedirProximoPasso(i,true);};
    document.body.appendChild(d);
    setTimeout(function(){if(d.parentNode)d.remove();},podeReg?12000:8000);
  }

  /* ---------- etiqueta: menu suspenso (clicar abre as opções; escolher troca sem apagar nada) ---------- */
  function pintarEtiqueta(){if(menuEtiqueta)menuEtiqueta.atualizar();}
  function definirEtiqueta(nome,cor){
    document.getElementById('siEtiqueta').value=nome||'';
    if(cor)document.getElementById('siCor').value=SagaEtiquetas.cor(cor);
    pintarEtiqueta();if(menuEtiqueta)menuEtiqueta.fechar();
  }
  function ligarEtiqueta(){
    menuEtiqueta=catalogoEtiquetas.montar(document.getElementById('siEtiquetaCampo'),{
      valor:function(){
        var nome=document.getElementById('siEtiqueta').value;
        var e=catalogoEtiquetas.todas().find(function(x){return x.nome===nome;});
        return nome?{id:e&&e.id,nome:nome,cor:document.getElementById('siCor').value}:null;
      },
      podeEditar:function(){return S.pode.editar;},
      escolher:function(e){definirEtiqueta(e?e.nome:'',e?e.cor:null);if(S.gravarEtiqueta)S.gravarEtiqueta();},
      alterou:function(anterior,p){
        if(anterior&&document.getElementById('siEtiqueta').value===anterior.nome)definirEtiqueta(p.p_nome,p.p_cor);
      }
    });
    document.getElementById('siCor').addEventListener('input',pintarEtiqueta);
  }
  /* ---------- janela aberta: a rolagem fica só nela (o fundo não rola) ---------- */
  function ligarTravaDoFundo(){
    var h=document.documentElement;
    function ajustar(){
      var aberta=document.querySelector('.si-ov.open');
      if(aberta&&!h.dataset.siTravado){h.dataset.siTravado='1';h.dataset.siOverflow=h.style.overflow||'';h.style.overflow='hidden';}
      else if(!aberta&&h.dataset.siTravado){h.style.overflow=h.dataset.siOverflow||'';delete h.dataset.siTravado;delete h.dataset.siOverflow;}
    }
    var obs=new MutationObserver(ajustar);
    document.querySelectorAll('.si-ov').forEach(function(o){obs.observe(o,{attributes:true,attributeFilter:['class']});});
  }

  /* ---------- janelas ---------- */
  function montarJanelas(){
    if(document.getElementById('siJanela'))return;
    var w=document.createElement('div');
    w.innerHTML=
    // 01/01/2027 (Dr. Victor aprovou o protótipo): janela mais limpa. No alto o título com o número, o tribunal, o
    // documento e copiar. À esquerda: o processo no SAGA numa linha, o texto da intimação e os comentários. À direita:
    // "O que fazer" (classificação da triagem + prazo sugerido + criar tarefa / dar vista) e os detalhes, que GRAVAM NA
    // HORA (situação, prazo, etiqueta com a cor ao lado). Embaixo, Fechar e Concluir intimação. Os ids não mudaram.
    '<div class="si-ov" id="siJanela"><div class="si-modal si-jan">'+
      '<div class="si-mh"><div class="si-mh-txt"><h2 id="siTitulo">Intimação</h2><p id="siSub"></p></div>'+
        '<div class="si-mh-acoes"><button class="si-btn" type="button" id="siTribunal">Abrir processo no tribunal</button><a class="si-btn" id="siDoc" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;text-decoration:none">Documento ↗</a><button class="si-btn" type="button" id="siCopiarNum">Copiar número</button><button class="si-x" type="button" data-fechar aria-label="Fechar a intimação">✕</button></div></div>'+
      '<div class="si-mb"><div class="si-grid">'+
        '<div class="si-jan-esq">'+
          '<div id="siProcesso"></div>'+
          '<div class="si-sec">Texto da intimação</div>'+
          '<div class="si-texto" id="siTexto"></div>'+
          '<div class="si-sec">Comentários e histórico</div>'+
          '<div class="si-hist" id="siHist"></div>'+
          '<div class="si-campo"><textarea id="siComent" placeholder="Escreva um comentário... use @ para marcar um colega"></textarea></div>'+
          '<div class="si-acoes" style="align-items:center"><button class="si-btn pri" type="button" id="siComentar">Comentar</button><span class="si-sub" style="margin:0">e marcar como</span><select id="siMoverCom" style="height:34px;padding:0 9px;border:1px solid var(--border);border-radius:9px;background:var(--panel-2,var(--panel));color:var(--text);font:inherit;font-size:11.5px"></select></div>'+
        '</div>'+
        '<div class="si-jan-dir">'+
          '<div class="si-quefazer"><div class="si-sec" style="margin-top:0">O que fazer</div><div id="siLuisaBox"></div><div id="siSugPrazo"></div><div id="siTriagem"></div></div>'+
          '<div class="si-detalhes">'+
            '<div class="si-campo si-det"><label for="siColuna">Situação</label><select id="siColuna"></select></div>'+
            '<div class="si-campo si-det"><label for="siPrazo">Prazo</label><div class="si-det-v"><input id="siPrazo" type="date"></div></div>'+
            '<div class="si-campo si-det si-etiqueta-linha"><label>Etiqueta</label><div class="si-det-v si-det-et"><input id="siEtiqueta" type="hidden"><div id="siEtiquetaCampo"></div><input id="siCor" type="color" title="Cor da etiqueta (aparece no selo do cartão)" aria-label="Cor da etiqueta"></div></div>'+
            '<div class="si-sub si-grava" id="siGrava" role="status" aria-live="polite">Cada escolha grava na hora.</div>'+
            '<button class="si-btn" type="button" id="siSalvarPrazo" hidden>Salvar prazo e etiqueta</button>'+
          '</div>'+
          '<details class="si-dados-box"><summary class="si-sec">Dados da publicação</summary><div class="si-dados" id="siDados"></div></details>'+
        '</div>'+
      '</div></div>'+
      '<div class="si-mf"><button class="si-btn" type="button" data-fechar>Fechar</button><button class="si-btn pri" type="button" id="siConcluir">Concluir intimação</button></div>'+
    '</div></div>'+
    '<div class="si-ov" id="siOabs"><div class="si-modal peq">'+
      '<div class="si-mh"><div><h2>OABs monitoradas</h2><p>Cada OAB fica ligada a um advogado. Para as OABs suplementares, inclua o mesmo advogado de novo com o número e a UF da suplementar. Advogado parceiro sem acesso ao SAGA: escolha "Outro advogado" e escreva o nome.</p></div><button class="si-x" type="button" data-fechar>✕</button></div>'+
      '<div class="si-mb"><div id="siOabLista"></div>'+
        '<div class="si-oab-nova"><div class="si-campo"><label for="siOnAdv">Advogado</label><select id="siOnAdv"></select><input id="siOnNome" placeholder="Nome do advogado parceiro" style="display:none;margin-top:6px"></div><div class="si-campo"><label for="siOnNum">Número da OAB</label><input id="siOnNum" inputmode="numeric" placeholder="Ex.: 15318"></div><div class="si-campo"><label for="siOnUf">UF</label><select id="siOnUf">'+Object.keys(UF_NOME).map(function(u){return '<option'+(u==='AL'?' selected':'')+'>'+u+'</option>';}).join('')+'</select></div><button class="si-btn pri" type="button" id="siOnAdd" style="height:36px">Incluir</button></div>'+
        '<div class="si-sub" style="margin-top:8px">Ao incluir, o sistema busca as intimações dos últimos 30 dias dessa OAB.</div>'+
        '<div id="siHorasWrap" style="display:none"><div class="si-sec">Horários da busca automática (todos os dias, inclusive sábado, domingo e feriado)</div><div class="si-horas" id="siHoras"></div></div>'+
      '</div><div class="si-mf"><button class="si-btn" type="button" data-fechar>Fechar</button></div>'+
    '</div></div>';
    w.insertAdjacentHTML('beforeend','<div class="si-ov" id="siLinks"><div class="si-modal">'+
      '<div class="si-mh"><div><h2>Links dos tribunais</h2><p>Consulta processual de cada justiça (PJe, eproc, e-SAJ...). O botão "Abrir processo no tribunal" da intimação copia o número e abre este link. Um tribunal pode ter vários (1º grau, 2º grau, Juizado).</p></div><button class="si-x" type="button" data-fechar>✕</button></div>'+
      '<div class="si-mb"><div id="siLinksSem"></div><div id="siLinksLista"></div>'+
        '<div class="si-sec">Colar da planilha</div><div class="si-campo"><textarea id="siLinksColar" placeholder="Uma linha por link: TRIBUNAL ; NOME ; SISTEMA ; LINK  (pode colar direto do Excel ou do Google Planilhas)"></textarea></div>'+
        '<div class="si-acoes"><button class="si-btn pri" type="button" id="siLinksImportar">Importar</button></div>'+
      '</div><div class="si-mf"><button class="si-btn" type="button" data-fechar>Fechar</button></div></div></div>');
    w.insertAdjacentHTML('beforeend','<div class="si-ov" id="siLote"><div class="si-modal si-lote-modal" role="dialog" aria-modal="true" aria-labelledby="siLoteTitulo">'+
      '<div class="si-mh"><div><h2 id="siLoteTitulo">Trazer para o SAGA em lote</h2><p>Um item por número de processo. Todas as intimações do mesmo número serão ligadas juntas.</p></div><button class="si-x" type="button" data-fechar aria-label="Fechar lote">✕</button></div>'+
      '<div class="si-lote-andamento"><p class="si-lote-mensagem" id="siLoteMensagem" role="status" aria-live="polite"></p><progress class="si-lote-progresso" id="siLoteProgresso" aria-label="Progresso do lote" hidden></progress></div><div class="si-mb"><p class="si-sub" id="siLoteAviso"></p><fieldset class="si-lote-campos" id="siLoteCampos"><div class="si-lote-comum"><div id="siLoteTeseTodos"></div><div class="si-campo"><label for="siLoteRespTodos">Responsável dos marcados</label><select id="siLoteRespTodos"></select></div><button class="si-btn" type="button" id="siLoteAplicar">Aplicar a todos os marcados</button></div><div class="si-lote-selecao"><label><input type="checkbox" id="siLoteTodos"> Marcar todas / Desmarcar</label><span id="siLoteSelecionados"></span></div><div class="si-lote-lista" id="siLoteLista"></div></fieldset><div class="si-lote-relatorio" id="siLoteRelatorio"></div></div>'+
      '<div class="si-mf"><button class="si-btn" type="button" id="siLoteAtualizar">Atualizar intimações</button><button class="si-btn" type="button" data-fechar>Fechar</button><button class="si-btn" type="button" id="siLoteParar" hidden>Parar após o processo atual</button><button class="si-btn pri" type="button" id="siLoteCriar">Conferir e criar</button></div></div></div>');
    while(w.firstChild)document.body.appendChild(w.firstChild);
    document.querySelectorAll('.si-ov').forEach(function(o){
      o.addEventListener('click',function(e){if(e.target===o||e.target.closest('[data-fechar]')){if(o.id==='siLote'&&lote&&lote.ocupado){loteMensagem('Aguarde a conferência ou pare após o processo atual antes de fechar.');return;}o.classList.remove('open');if(o.id==='siJanela')S.aberta=null;}});
    });
    ligarTravaDoFundo();
    document.addEventListener('keydown',function(e){if(e.key==='Escape'){var o=document.querySelector('.si-ov.open');if(o){if(o.id==='siLote'&&lote&&lote.ocupado)return;o.classList.remove('open');if(o.id==='siJanela')S.aberta=null;}}});
    document.getElementById('siCopiarNum').addEventListener('click',function(){var i=aberta();if(i)copiar(cnj(i));});
    document.getElementById('siTribunal').addEventListener('click',function(e){e.stopPropagation();abrirNoTribunal(this);});
    document.getElementById('siLinksImportar').addEventListener('click',importarLinks);
    document.getElementById('siLinks').addEventListener('click',async function(e){
      var sv=e.target.closest('[data-salvar]'),ex=e.target.closest('[data-excluir]');
      if(sv)salvarLink(sv.closest('.si-link'));
      if(ex){var row=ex.closest('.si-link');if(!(await confirmar('Excluir link','Excluir este link do tribunal?','Excluir link')))return;var r=await S.sb.from('tribunais_links').delete().eq('id',row.dataset.id);if(r.error){toast('Não foi possível excluir o link do tribunal. Clique em Excluir link novamente. '+esc(motivoIntimacao(r.error)),'error');return;}await recarregarLinks();}
    });
    document.getElementById('siConcluir').addEventListener('click',function(){var i=aberta();if(i)alternarConcluida(i.id);});
    document.getElementById('siColuna').addEventListener('change',function(){var i=aberta();if(i)marcarSituacao(i.id,this.value);});
    ligarEtiqueta();
    document.getElementById('siSalvarPrazo').addEventListener('click',async function(){
      var i=aberta();if(!i)return;
      var et=document.getElementById('siEtiqueta').value.trim();
      var ok=await atualizar(i.id,{prazo:document.getElementById('siPrazo').value||null,etiqueta:et||null,etiqueta_cor:et?document.getElementById('siCor').value:null});
      if(ok)toast('Prazo e etiqueta salvos'+(i.processo_id?'; aparecem também na ficha do cliente.':'.'),'sucesso');
    });
    // 01/01/2027 (protótipo aprovado): prazo, etiqueta e cor GRAVAM NA HORA (sem "Salvar prazo e etiqueta"); o aviso
    // fica na própria janela (#siGrava): "Gravado." ou o motivo da recusa em vermelho, e o valor volta ao de antes
    function gravarNaHora(campos,rotulo){
      var i=aberta();if(!i||!S.pode.editar)return;
      var muda=Object.keys(campos).some(function(k){return (i[k]||null)!==(campos[k]||null);});if(!muda)return;
      var gv=document.getElementById('siGrava');if(gv){gv.classList.remove('erro');gv.textContent='Gravando '+rotulo+'…';}
      atualizar(i.id,campos).then(function(ok){
        if(S.aberta!==i.id||!gv)return;
        if(ok){var fem=/^a /.test(rotulo),nm=rotulo.replace(/^(o|a) /,'');gv.textContent=nm.charAt(0).toUpperCase()+nm.slice(1)+' gravad'+(fem?'a':'o')+(i.processo_id?'; aparece também na ficha do cliente.':'.');}
        else{gv.classList.add('erro');gv.textContent='Não foi possível gravar '+rotulo+': o banco recusou (o motivo está no aviso). O valor voltou ao de antes.';
          document.getElementById('siPrazo').value=i.prazo||'';definirEtiqueta(i.etiqueta||'',i.etiqueta_cor||(i.etiqueta?corEtiqueta(i.etiqueta):'#e5484d'));}
      });
    }
    document.getElementById('siProcesso').addEventListener('click',function(ev){var h=ev.target.closest('#siAgente>h5');if(!h)return;var b=h.parentNode,ab=!b.classList.contains('aberto');b.classList.toggle('aberto',ab);h.setAttribute('aria-expanded',String(ab));});
    var _tPrazo=null;
    document.getElementById('siPrazo').addEventListener('change',function(){
      clearTimeout(_tPrazo);var v=this.value||null;_tPrazo=setTimeout(function(){gravarNaHora({prazo:v},'o prazo');},350);
    });
    document.getElementById('siCor').addEventListener('change',function(){
      var et=document.getElementById('siEtiqueta').value.trim();if(et)gravarNaHora({etiqueta_cor:this.value},'a cor da etiqueta');
    });
    S.gravarEtiqueta=function(){var et=document.getElementById('siEtiqueta').value.trim();gravarNaHora({etiqueta:et||null,etiqueta_cor:et?document.getElementById('siCor').value:null},'a etiqueta');};
    document.getElementById('siComentar').addEventListener('click',async function(){
      var i=aberta(),t=document.getElementById('siComent');if(!i||!t.value.trim()||this.disabled)return;
      var texto=t.value,ids=SagaMencoes.marcados(t),mv=document.getElementById('siMoverCom').value,button=this;
      button.disabled=true;t.readOnly=true;
      try{
        var r=await S.sb.rpc('intimacao_comentar',{p_id:i.id,p_texto:texto});if(r.error)throw r.error;
        if(ids.length){try{var aviso=await S.sb.rpc('marcar_colegas',{p_tabela:'intimacoes',p_registro_id:i.id,p_usuarios:ids,p_trecho:texto});if(aviso.error)throw aviso.error;}catch(e){toast('Comentário salvo. Não foi possível avisar os colegas. Se precisar, avise pelo chat. '+esc(motivoIntimacao(e)),'error');}}
        if(S.aberta!==i.id)return;
        t.value='';SagaMencoes.limpar(t);
        if(mv&&mv!==situacaoDe(i).chave){if(await marcarSituacao(i.id,mv,true))toast('Comentário e situação salvos.','sucesso');}
        carregarHistorico(i.id);
      }catch(e){toast('Não foi possível salvar o comentário. Clique em Comentar novamente. '+esc(motivoIntimacao(e)),'error');}
      finally{button.disabled=false;t.readOnly=false;}
    });
    document.getElementById('siOnAdd').addEventListener('click',incluirOab);
    document.getElementById('siOnAdv').addEventListener('change',function(){var outro=this.value==='__outro',n=document.getElementById('siOnNome');n.style.display=outro?'':'none';if(outro)n.focus();var u=usuario(this.value);if(u&&u.numero_oab){document.getElementById('siOnNum').value=String(u.numero_oab).replace(/\D/g,'');if(u.uf_oab)document.getElementById('siOnUf').value=String(u.uf_oab).toUpperCase();}});
    document.getElementById('siOabLista').addEventListener('click',function(e){
      var a=e.target.closest('[data-oab-ativo]'),b=e.target.closest('[data-oab-buscar]'),c=e.target.closest('[data-oab-remover]');
      if(a)alternarOab(a.dataset.oabAtivo);else if(b)buscarAgora(b.dataset.oabBuscar,b);else if(c)removerOab(c.dataset.oabRemover);
    });
    document.getElementById('siHoras').addEventListener('click',function(e){var b=e.target.closest('[data-hora]');if(b)salvarHoras(Number(b.dataset.hora));});
  }
  function aberta(){return S.itens.filter(function(x){return x.id===S.aberta;})[0];}
  // atalhos de prazo em dias úteis (saga_prazos.js): contam a partir da disponibilização no Diário
  function ligarPrazos(){
    if(!window.SagaPrazos)return;
    if(S.prazosCtl){S.prazosCtl.redesenhar();return;}
    S.prazosCtl=SagaPrazos.ligar(document.getElementById('siPrazo'),{sb:S.sb,modo:'intimacao',inicio:function(){var i=aberta();return i&&i.data_disponibilizacao;},sugestao:function(){return S.prazoTexto;}});
  }
  function ligarPrazoTarefa(i){
    var c=document.getElementById('siTrPrazo');if(!window.SagaPrazos||!c)return;
    SagaPrazos.ligar(c,{sb:S.sb,modo:'intimacao',inicio:i.data_disponibilizacao,sugestao:S.aberta===i.id?S.prazoTexto:null});
    // sem prazo salvo: a tarefa já vem com o prazo sugerido
    if(!c.value&&S.sugestao&&S.sugestao.id===i.id){c.value=S.sugestao.vencimento;c.dispatchEvent(new Event('change',{bubbles:true}));}
  }
  // Ao abrir uma intimação sem prazo, o SAGA calcula o prazo de resposta e o advogado só confirma
  async function sugerirPrazo(i,texto){
    var w=document.getElementById('siSugPrazo');if(!w||!window.SagaPrazos)return;
    w.replaceChildren();S.sugestao=null;
    if(i.prazo||i.concluida||i.triagem)return;
    await SagaPrazos.carregar(S.sb);if(S.aberta!==i.id||i.prazo)return;
    var g=SagaPrazos.sugerir({texto:texto,tipo:i.tipo_documento||i.tipo_comunicacao,orgao:i.orgao,disponibilizacao:i.data_disponibilizacao});
    S.sugestao=Object.assign({id:i.id},g);mostrarSugProv(i);
    w.innerHTML='<div class="si-sug-prazo" role="status"><div class="si-sug-tit">Prazo sugerido pelo SAGA</div>'+
      '<div class="si-sug-data">Vence '+esc(SagaPrazos.dataBR(g.vencimento))+' · '+g.dias+(g.dias===1?' dia útil':' dias úteis')+'</div>'+
      '<details class="si-porque"><summary>Por que esta data?</summary><div class="si-sub" style="margin:0">Motivo: '+esc(g.motivo)+'. '+(i.data_disponibilizacao?'Disponibilizada em '+dataBR(i.data_disponibilizacao)+', publicada em ':'Data de disponibilização não informada. Publicada em ')+esc(SagaPrazos.dataBR(g.publicacao))+'; contagem sem sábados, domingos, feriados do escritório e recesso (20/12 a 20/01). Confira feriados e suspensões do tribunal.</div></details>'+
      (S.pode.editar?'<div class="si-acoes"><button class="si-btn pri sm" type="button" data-sug="ok">Confirmar prazo</button><button class="si-btn sm" type="button" data-sug="mudar">Ajustar prazo</button></div>':'')+'</div>';
    if(window.sagaRecolher){w.firstElementChild.hidden=true;window.sagaRecolher(w.firstElementChild,false);}
    w.onclick=async function(e){
      var b=e.target.closest('[data-sug]');if(!b||b.disabled)return;
      var at=aberta();if(!at||!S.sugestao||S.sugestao.id!==at.id)return;
      var campo=document.getElementById('siPrazo');
      if(b.dataset.sug==='mudar'){campo.value=S.sugestao.vencimento;campo.dispatchEvent(new Event('change',{bubbles:true}));fechar();campo.focus();toast('Ajuste a data (ou use os atalhos): ela grava sozinha.');return;}
      b.disabled=true;
      var ok=await atualizar(at.id,{prazo:S.sugestao.vencimento});
      if(ok){campo.value=S.sugestao.vencimento;campo.dispatchEvent(new Event('change',{bubbles:true}));fechar();toast('Prazo confirmado: '+SagaPrazos.dataBR(at.prazo)+'.','sucesso');carregarHistorico(at.id);}
      else b.disabled=false;
    };
    function fechar(){var caixa=w.firstElementChild;if(!caixa)return;if(window.sagaRecolher)window.sagaRecolher(caixa,true,function(){w.replaceChildren();});else w.replaceChildren();}
  }
  // 04/12 (Dr. Victor): o texto do tribunal organizado (cabeçalho, título, itens em parágrafos, fecho) pelo
  // saga_texto_intimacao.js; só na exibição. As palavras destacadas continuam (marcarHtml no texto já escapado).
  // cartão: o ato sem o cabeçalho do tribunal ("DESPACHO · 1- Intime-se..."), guardado por texto
  var _curtos={};
  function resumoCurto(r){
    if(!window.SagaTextoIntimacao)return r;
    if(!(r in _curtos)){try{_curtos[r]=SagaTextoIntimacao.curto(r)||r;}catch(e){_curtos[r]=r;}}
    return _curtos[r];
  }
  function textoOrganizado(t){
    return window.SagaTextoIntimacao?SagaTextoIntimacao.html(t,{marcar:marcarHtml}):destacar(t);
  }
  function destacar(t){return marcarHtml(esc(t));}
  function marcarHtml(h){
    return h.replace(/(prazo (?:comum )?(?:de|em) \d+\s*(?:\([^)]{1,30}\))?\s*(?:dias(?: úteis)?|horas))/gi,'<mark>$1</mark>')
      .replace(/(\b(?:intime-se|intimem-se|cite-se|manifeste-se|manifestar-se)\b)/gi,'<mark>$1</mark>');
  }
  async function abrir(id){
    var i=S.itens.filter(function(x){return x.id===id;})[0];
    if(!i){var r=await S.sb.from('intimacoes').select('*').eq('id',id).maybeSingle();if(!r.data){toast('Não foi possível abrir a intimação. Atualize a lista ou confira seu acesso com o administrador. '+esc(r.error?motivoIntimacao(r.error):'A intimação não apareceu na consulta.'),'error');return;}i=r.data;S.itens.push(i);}
    if(S.aberta!==i.id){var campo=document.getElementById('siComent');campo.value='';SagaMencoes.limpar(campo);}
    S.aberta=i.id;
    preencherJanela(i);
    document.getElementById('siJanela').classList.add('open');
    var t=document.getElementById('siTexto');t.textContent='Carregando o texto...';
    var r2=await S.sb.from('intimacoes').select('texto').eq('id',i.id).maybeSingle();
    if(S.aberta===i.id)t.innerHTML=r2.data&&r2.data.texto?textoOrganizado(r2.data.texto):'<span class="si-sub">Sem texto.</span>';
    if(S.aberta===i.id&&window.SagaPrazos){
      var txt=(r2.data&&r2.data.texto)||i.resumo||'';
      S.prazoTexto=SagaPrazos.prazoDoTexto(r2.data&&r2.data.texto);ligarPrazos();
      // o que fazer (providência e etiqueta da tarefa), sugerido pelo texto: aparece na triagem e no Criar tarefa
      var ps=SagaPrazos.providencia&&SagaPrazos.providencia({texto:txt,tipo:i.tipo_documento||i.tipo_comunicacao,orgao:i.orgao});
      S.provSug=ps?Object.assign({id:i.id},ps):null;mostrarSugProv(i);
      sugerirPrazo(i,txt);
    }
    carregarHistorico(i.id);
  }
  function preencherJanela(i){
    if(window.SagaTexto)SagaTexto.ligar(document.getElementById('siComent'));
    SagaMencoes.anexar(document.getElementById('siComent'),{sb:S.sb,tabela:'intimacoes',registroId:i.id});
    var j=justicaDe(i);
    document.getElementById('siTitulo').textContent=(i.tipo_documento||i.tipo_comunicacao||'Intimação')+' · '+cnj(i);
    document.getElementById('siSub').textContent=[siglaExibida(j.sigla)+' · '+j.rotulo,i.orgao,i.data_disponibilizacao?'disponibilizada em '+dataBR(i.data_disponibilizacao):'data de disponibilização não informada'].filter(Boolean).join(' · ');
    var lk=document.getElementById('siDoc');var lkU=(window.sagaUrlSegura?sagaUrlSegura(i.link,{http:true}):(/^https?:\/\//i.test(String(i.link||''))?i.link:''));if(lkU){lk.href=lkU;lk.style.display='inline-flex';}else lk.style.display='none';
    var bt=document.getElementById('siTribunal'),l=linksDaIntimacao(i);
    // 04/12: o botão não fica mais apagado sem explicação: sem link, o clique diz o motivo e onde cadastrar
    bt.disabled=false;bt.classList.toggle('si-sem-link',!l.length);bt.textContent=l.length>1?'Abrir processo no tribunal ▾':'Abrir processo no tribunal';
    bt.title=j.sigla==='—'?siglaExibida(j.sigla):(l.length?'Copia o número e abre a consulta do '+j.sigla:'Link do '+j.sigla+' ainda não cadastrado ('+(S.pode.gerenciar?'cadastre em "Links dos tribunais"':'peça ao administrador')+')');
    document.getElementById('siConcluir').textContent=i.concluida?'Reabrir a intimação':'Concluir intimação';
    document.getElementById('siConcluir').className='si-btn pri';
    S.gravaEt=null;var gv=document.getElementById('siGrava');if(gv){gv.textContent='Cada escolha grava na hora.';gv.classList.remove('erro');}
    document.getElementById('siMoverCom').innerHTML='<option value="">mesma situação</option>'+opcoesSituacao(situacaoDe(i).chave,true);
    document.getElementById('siColuna').innerHTML=opcoesSituacao(situacaoDe(i).chave);
    document.getElementById('siColuna').disabled=!S.pode.editar;
    document.getElementById('siPrazo').value=i.prazo||'';
    S.prazoTexto=null;S.sugestao=null;if(S.provSug&&S.provSug.id!==i.id)S.provSug=null;document.getElementById('siSugPrazo').replaceChildren();ligarPrazos();
    definirEtiqueta(i.etiqueta||'',i.etiqueta_cor||(i.etiqueta?corEtiqueta(i.etiqueta):'#e5484d'));
    var partes=(i.partes||[]).map(function(p){return '<span class="si-cli">'+esc(p.nome)+'</span>'+(p.nome&&window.sagaIconeCopiar?sagaIconeCopiar(p.nome,'Nome'):'')+(p.polo?' <span class="si-sub" style="display:inline">('+(p.polo==='A'?'polo ativo':p.polo==='P'?'polo passivo':esc(p.polo))+')</span>':'');}).join('<br>');
    var advs=(i.advogados||[]).map(function(a){return esc(a.nome)+' (OAB '+esc(a.numero_oab)+'/'+esc(a.uf_oab)+')';}).join('<br>');
    var dados=[['Justiça',esc(siglaExibida(j.sigla)+' · '+j.rotulo)],['Classe',esc(i.classe||'Não informada')],['Partes intimadas',partes||'Não informadas'],['Advogados',advs||'Não informados'],['Do escritório',esc(advogadosDe(i).map(nomeUsuario).join(', ')||'Nenhum advogado do escritório identificado')],['Origem',i.fonte==='email'?'E-mail (radar)':'CNJ · Diário de Justiça Eletrônico Nacional']];
    var reps=(S.repetidas&&S.repetidas[i.id])||[];
    if(reps.length)dados.push(['Também chegou pelo CNJ',reps.map(function(x){return (x.data_disponibilizacao?'em '+esc(dataBR(x.data_disponibilizacao)):'Data não informada')+' (repetida desta, sem tarefa nem aviso novo)'+((window.sagaUrlSegura?sagaUrlSegura(x.link,{http:true}):(/^https?:\/\//i.test(String(x.link||''))?x.link:''))?' · <a href="'+esc((window.sagaUrlSegura?sagaUrlSegura(x.link,{http:true}):(/^https?:\/\//i.test(String(x.link||''))?x.link:'')))+'" target="_blank" rel="noopener">documento oficial ↗</a>':'');}).join('<br>')]);
    document.getElementById('siDados').innerHTML=dados.map(function(d){return '<div><div class="l">'+d[0]+'</div><div>'+d[1]+'</div></div>';}).join('');
    renderProcesso(i);
    renderTriagem(i);
    renderLuisa(i);
  }
  async function carregarHistorico(id){
    var r=await S.sb.from('intimacoes_comentarios').select('*').eq('intimacao_id',id).order('criado_em',{ascending:false});
    if(S.aberta!==id)return;
    var cores={comentario:'#4b8af5',coluna:'#8a94a8',prazo:'#e0a93b',etiqueta:'#ec4899',concluida:'#2fae7a',reaberta:'#f97316',processo:'#8b5cf6',tarefa:'#4b8af5',vista:'#8a94a8'};
    var h=document.getElementById('siHist'),l=r.data||[];
    h.innerHTML=l.length?l.map(function(c){return '<div class="si-hi" style="--c:'+(cores[c.tipo]||'#8a94a8')+'"><div class="q">'+esc(nomeUsuario(c.usuario_id)||'Sistema')+' · '+new Date(c.criado_em).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'2-digit',hour:'2-digit',minute:'2-digit'})+'</div><div class="t">'+(window.SagaTexto&&/^\s*<(p|ul|ol)[\s>]/i.test(c.texto||'')?SagaTexto.html(c.texto):SagaMencoes.destacar(c.texto||''))+'</div></div>';}).join(''):'<div class="si-sub">Nenhum comentário ainda.</div>';
  }

  /* Incorporação em lote: um item e uma chamada por número completo. */
  var lote=null,loteTentados=new Map();
  function numeroLote(i){
    var n=String(i.numero_processo||'').replace(/\D/g,'');
    if(n.length===20)return n;
    n=String(i.numero_processo_mascara||'').replace(/\D/g,'');return n.length===20?n:'';
  }
  function mascaraLote(n){return n.slice(0,7)+'-'+n.slice(7,9)+'.'+n.slice(9,13)+'.'+n[13]+'.'+n.slice(14,16)+'.'+n.slice(16);}
  function responsaveisLote(atual,comManter){
    return (comManter?'<option value="__manter__">Não alterar responsável</option>':'')+'<option value="">Sem responsável</option>'+S.usuarios.filter(function(u){return u.ativo&&u.auth_user_id;}).map(function(u){return '<option value="'+esc(u.id)+'"'+(u.id===atual?' selected':'')+'>'+esc(u.nome_completo)+'</option>';}).join('');
  }
  function loteMensagem(texto){document.getElementById('siLoteMensagem').textContent=texto;}
  function selecionadosLote(){return lote.grupos.filter(function(g){return g.marcado&&!loteTentados.has(g.numero);});}
  function atualizarSelecaoLote(){
    var disponiveis=lote.grupos.filter(function(g){return !loteTentados.has(g.numero);}),n=selecionadosLote().length;
    var todos=document.getElementById('siLoteTodos');todos.checked=!!disponiveis.length&&n===disponiveis.length; todos.indeterminate=n>0&&n<disponiveis.length;
    document.getElementById('siLoteSelecionados').textContent=n+(n===1?' processo marcado. ':' processos marcados. ')+disponiveis.length+(disponiveis.length===1?' processo disponível.':' processos disponíveis.');
    document.getElementById('siLoteCriar').disabled=lote.ocupado||!n;
  }
  function mostrarFichaLote(g,p){
    g.sugestoes.replaceChildren();
    var t=document.createElement('span');t.textContent='✓ Vai para a ficha que já existe: '+SagaFichas.descrever(p)+'. ';g.sugestoes.appendChild(t);
    var b=document.createElement('button');b.type='button';b.className='si-btn sm';b.textContent='Criar ficha nova (outra pessoa)';
    b.onclick=function(){g.pessoaId=null;g.fichaAuto=false;g.fichaNova=true;g.sugestoes.textContent='Será criada uma ficha nova para este processo.';};
    g.sugestoes.appendChild(b);
  }
  async function sugerirClienteLote(g,estado){
    if(lote!==estado||estado.ocupado||g.pessoaId||loteTentados.has(g.numero))return;
    var nome=g.nome.trim(),pedido=++g.busca;
    if(nome.length<3){g.sugestoes.replaceChildren();return;}
    try{
      var r=await S.sb.from('pessoas').select('id,nome_completo,cpf').ilike('nome_completo','%'+nome+'%').limit(6);
      if(lote!==estado||pedido!==g.busca||estado.ocupado||g.pessoaId||!g.sugestoes.isConnected)return;
      g.sugestoes.replaceChildren();
      if(r.error){g.sugestoes.textContent='Não foi possível buscar clientes. Confira o termo e tente novamente no campo. '+motivoIntimacao(r.error);return;}
      (r.data||[]).forEach(function(p){
        var b=document.createElement('button');b.type='button';b.className='si-btn sm';b.textContent='Usar cliente existente: '+p.nome_completo+(p.cpf?' · CPF '+(window.sagaFmt?sagaFmt.cpf(p.cpf):p.cpf):'');
        b.onclick=function(){g.busca++;clearTimeout(g.timer);g.pessoaId=p.id;g.nome=p.nome_completo;g.input.value=g.nome;g.sugestoes.textContent='✓ Usando cliente já cadastrado. Edite o nome para desfazer.';};g.sugestoes.appendChild(b);
      });
      if(!(r.data||[]).length)g.sugestoes.textContent='Nenhum cliente parecido encontrado. Será usado um novo cadastro se o processo não existir.';
    }catch(e){if(lote===estado&&pedido===g.busca)g.sugestoes.textContent='Não foi possível buscar clientes. Confira a conexão e tente novamente no campo. '+motivoIntimacao(e);}
  }
  function renderRelatorioLote(){
    var root=document.getElementById('siLoteRelatorio'),resultados=Array.from(loteTentados.values());root.replaceChildren();
    if(!resultados.length)return;
    var titulo=document.createElement('h3');titulo.textContent='Relatório desta sessão';root.appendChild(titulo);
    var ligados=resultados.filter(function(r){return r.tipo==='ligado';}).length,novos=resultados.filter(function(r){return r.tipo==='novo';}).length,falhas=resultados.filter(function(r){return r.tipo==='erro';}).length;
    var resumo=document.createElement('p');resumo.textContent=novos+(novos===1?' processo criado ou localizado':' processos criados ou localizados')+' · '+ligados+(ligados===1?' ligação confirmada com processo existente':' ligações confirmadas com processos existentes')+' · '+falhas+(falhas===1?' processo com falha':' processos com falha');root.appendChild(resumo);
    resultados.forEach(function(r){
      var linha=document.createElement('div');linha.className='si-lote-resultado';
      var texto=document.createElement('span');texto.textContent=mascaraLote(r.numero)+': '+r.mensagem;linha.appendChild(texto);
      if(r.processoId){var a=document.createElement('a');a.className='si-btn sm';a.href='ficha_cliente_padrao_metalico_FINAL.html?processo_id='+encodeURIComponent(r.processoId);a.target='_blank';a.rel='noopener';a.textContent='Abrir ficha do cliente';linha.appendChild(a);}
      root.appendChild(linha);
    });
  }
  function travarLote(ocupado){
    lote.ocupado=ocupado;document.getElementById('siLoteCampos').disabled=ocupado;document.getElementById('siLoteAtualizar').disabled=ocupado;
    document.querySelectorAll('#siLote [data-fechar]').forEach(function(b){b.disabled=ocupado;});atualizarSelecaoLote();
  }
  async function recarregarDepoisDoLote(){
    try{var ok=await carregar();mudou();if(!ok)throw new Error();}
    catch(e){loteMensagem('O relatório foi preservado, mas as intimações não foram atualizadas. Use Atualizar intimações.');}
  }
  async function conferirLote(){
    if(!S.pode.criarProc||!lote||lote.ocupado)return;
    var marcados=selecionadosLote();if(!marcados.length)return;
    var incompleto=marcados.find(function(g){return !g.nome.trim()||!g.teseId;});
    if(incompleto){loteMensagem('Preencha cliente, área e tipo de ação dos processos marcados antes de conferir.');incompleto.row.scrollIntoView({block:'center',behavior:'smooth'});return;}
    travarLote(true);loteMensagem('Conferindo processos já cadastrados...');
    try{
      var numeros=marcados.flatMap(function(g){return [g.numero,mascaraLote(g.numero)];});
      var r=await S.sb.from('processos').select('id,numero_processo_cnj').in('numero_processo_cnj',numeros);
      var encontrados=new Map();(r.error?[]:r.data||[]).forEach(function(p){var n=String(p.numero_processo_cnj||'').replace(/\D/g,'');if(n.length===20)encontrados.set(n,p.id);});
      S.itens.forEach(function(i){if(i.processo_id&&numeroLote(i))encontrados.set(numeroLote(i),i.processo_id);});
      marcados.forEach(function(g){g.existente=encontrados.get(g.numero)||null;});
      // Fichas repetidas (08/11): quem já tem ficha no SAGA usa a ficha existente (o processo vira mais um cartão nela)
      var reaproveitadas=[];
      if(window.SagaFichas){
        loteMensagem('Procurando clientes que já têm ficha...');
        for(var g0 of marcados){
          if(g0.existente||g0.pessoaId||g0.fichaNova)continue;
          var ja=await SagaFichas.procurar(S.sb,{nome:g0.nome});
          if(ja.length){g0.pessoaId=ja[0].id;g0.fichaAuto=true;reaproveitadas.push(ja[0].nome_completo);mostrarFichaLote(g0,ja[0]);}
        }
      }
      var semFicha={};marcados.forEach(function(g){if(!g.existente&&!g.pessoaId)semFicha[window.SagaFichas?SagaFichas.normalizar(g.nome):g.nome]=1;});
      var ligados=marcados.filter(function(g){return g.existente;}).length,novos=marcados.length-ligados,clientes=Object.keys(semFicha).length;
      var resumo=marcados.length+(marcados.length===1?' processo selecionado.':' processos selecionados.')+' Previsão: '+
        novos+(novos===1?' processo novo, ':' processos novos, ')+clientes+(clientes===1?' cliente novo e ':' clientes novos e ')+
        ligados+(ligados===1?' apenas ligado a existentes.':' apenas ligados a existentes.');
      if(reaproveitadas.length){
        resumo+=' '+reaproveitadas.length+(reaproveitadas.length===1?' processo vai para uma ficha que já existe (':' processos vão para fichas que já existem (')+
          reaproveitadas.slice(0,5).join(', ')+(reaproveitadas.length>5?'…':'')+'). Se a ficha for de outra pessoa com o mesmo nome, cancele e use "Criar ficha nova" na linha.';
      }
      resumo+=' O mesmo cliente repetido neste lote fica com uma ficha só.';
      resumo+=' O banco também pode localizar um processo que não esteja visível nesta conferência; nesse caso, apenas ligará as intimações.';
      if(r.error)resumo+=' A consulta de processos existentes não ficou disponível; as quantidades de novos são estimadas.';
      loteMensagem(resumo);
      if(!(await confirmar('Conferir e criar',resumo+' Continuar?','Confirmar lote')))return;
      await executarLote(marcados);
    }catch(e){loteMensagem('O lote não pôde continuar. Confira o relatório antes de prosseguir. '+motivoIntimacao(e));}
    finally{travarLote(false);}
  }
  async function executarLote(marcados){
    lote.parar=false;var feitos=0,total=marcados.length;
    var progress=document.getElementById('siLoteProgresso'),stop=document.getElementById('siLoteParar');progress.max=total;progress.value=0;progress.hidden=false;stop.hidden=false;stop.disabled=false;
    try{
      for(var g of marcados){
        if(lote.parar)break;
        if(loteTentados.has(g.numero))continue;
        var registro={numero:g.numero,tipo:'executando',mensagem:'Em andamento'};loteTentados.set(g.numero,registro);
        g.status.textContent='Em andamento...';loteMensagem('Processando '+(feitos+1)+' de '+total+'. É possível parar após o processo atual.');
        try{
          var r=await S.sb.rpc('intimacao_incorporar',{p_id:g.itens[0].id,p_pessoa_id:g.pessoaId||null,p_cliente_nome:g.nome.trim(),p_tese_id:g.teseId,p_responsavel_id:g.responsavel||null});
          if(r.error)throw r.error;if(!r.data)throw new Error('O banco não devolveu o processo. Confira antes de tentar em outra sessão.');
          // o mesmo cliente mais adiante neste lote usa a ficha que acabou de ser criada (não duplica)
          if(!g.pessoaId&&window.SagaFichas){try{var rp=await S.sb.from('processos').select('pessoa_id').eq('id',r.data).maybeSingle();var pid=rp.data&&rp.data.pessoa_id;if(pid){g.pessoaId=pid;marcados.forEach(function(h){if(h!==g&&!h.pessoaId&&!h.fichaNova&&!h.existente&&SagaFichas.mesmoNome(h.nome,g.nome))h.pessoaId=pid;});}}catch(x){}}
          registro.processoId=r.data;registro.tipo=g.existente===r.data?'ligado':'novo';registro.mensagem=registro.tipo==='ligado'?'Ligado a processo existente':'Processo criado ou localizado pelo banco';
          S.itens.forEach(function(i){if(numeroLote(i)===g.numero)i.processo_id=r.data;});g.marcado=false;g.checkbox.checked=false;
        }catch(e){registro.tipo='erro';registro.mensagem='Não foi possível concluir o processamento. Confira o processo antes de tentar em outra sessão. '+motivoIntimacao(e);g.marcado=true;g.checkbox.checked=true;}
        g.row.querySelectorAll('input,button,select').forEach(function(el){el.disabled=true;});g.status.textContent=registro.mensagem;g.status.classList.toggle('si-lote-erro',registro.tipo==='erro');
        feitos++;progress.value=feitos;renderRelatorioLote();
      }
      loteMensagem((lote.parar?'Lote parado. ':'Lote concluído. ')+feitos+(feitos===1?' processo tratado':' processos tratados')+' de um total de '+total+'. Os processos ainda não iniciados continuam disponíveis. Cada número é consultado uma vez nesta sessão.');
    }finally{stop.hidden=true;await recarregarDepoisDoLote();document.getElementById('siLoteRelatorio').scrollIntoView({block:'nearest',behavior:'smooth'});}
  }
  async function abrirLote(){
    if(!S.pode.criarProc||(lote&&lote.ocupado))return;
    if(!(await catalogoTeses.carregar()))return;
    if(lote){lote.grupos.forEach(function(g){clearTimeout(g.timer);g.menu.destruir();});if(lote.menuTodos)lote.menuTodos.destruir();}
    var visiveis=new Set(filtradas().map(function(i){return i.id;})),grupos=new Map(),semNumero=0;
    S.itens.filter(function(i){return !i.processo_id;}).forEach(function(i){
      var numero=numeroLote(i);if(!numero){semNumero++;return;}
      if(!grupos.has(numero))grupos.set(numero,{numero:numero,itens:[],marcado:false,pessoaId:null,teseId:null,busca:0});
      var g=grupos.get(numero);g.itens.push(i);if(visiveis.has(i.id))g.marcado=true;
    });
    lote={grupos:Array.from(grupos.values()),ocupado:false,parar:false};var estado=lote;
    var root=document.getElementById('siLoteLista');root.replaceChildren();
    document.getElementById('siLoteAviso').textContent=lote.grupos.length+(lote.grupos.length===1?' processo diferente':' processos diferentes')+' fora do SAGA. '+semNumero+(semNumero===1?' intimação':' intimações')+' fora da lista por falta do número completo. Os filtros atuais definem a marcação inicial.';
    lote.menuTodos=catalogoTeses.montar(document.getElementById('siLoteTeseTodos'),{});
    document.getElementById('siLoteRespTodos').innerHTML=responsaveisLote(null,true);
    lote.grupos.forEach(function(g,index){
      g.itens.sort(function(a,b){return String(b.data_disponibilizacao||'').localeCompare(String(a.data_disponibilizacao||''));});
      var i=g.itens[0],ativo=(i.partes||[]).find(function(p){return p.polo==='A';})||(i.partes||[])[0];
      g.nome=ativo&&ativo.nome||'';g.responsavel=i.responsavel_id||S.meuId;
      var row=document.createElement('article');row.className='si-lote-item';row.dataset.numero=g.numero;g.row=row;
      row.innerHTML='<div class="si-lote-identidade"><label><input type="checkbox" class="si-lote-marcar"> <b>'+mascaraLote(g.numero)+'</b></label><div class="si-sub">'+g.itens.length+(g.itens.length===1?' intimação':' intimações')+' · '+esc(i.tribunal||'Tribunal não informado')+' · '+esc(dataBR(i.data_disponibilizacao,'Sem data'))+'</div><div class="si-sub">Polo ativo: '+esc(g.nome||'Não informado')+'</div><p class="si-lote-status" role="status"></p></div><div class="si-lote-cliente si-campo"><label for="siLoteCliente'+index+'">Cliente</label><input id="siLoteCliente'+index+'" type="text" maxlength="200"><div class="si-lote-sugestoes"></div></div><div class="si-lote-tese"></div><div class="si-campo"><label for="siLoteResp'+index+'">Responsável</label><select id="siLoteResp'+index+'">'+responsaveisLote(g.responsavel,false)+'</select></div>';
      root.appendChild(row);g.status=row.querySelector('.si-lote-status');g.checkbox=row.querySelector('.si-lote-marcar');g.input=row.querySelector('input[type=text]');g.input.value=g.nome;g.sugestoes=row.querySelector('.si-lote-sugestoes');
      var anterior=loteTentados.get(g.numero);if(anterior){g.marcado=anterior.tipo==='erro';g.checkbox.disabled=true;g.status.textContent=anterior.mensagem;g.status.classList.toggle('si-lote-erro',anterior.tipo==='erro');}
      g.checkbox.checked=g.marcado;g.checkbox.onchange=function(){g.marcado=this.checked;atualizarSelecaoLote();};
      g.menu=catalogoTeses.montar(row.querySelector('.si-lote-tese'),{mudou:function(v){g.teseId=v.teseId;}});
      row.querySelector('select').onchange=function(){g.responsavel=this.value;};
      g.input.oninput=function(){g.nome=this.value;g.pessoaId=null;g.fichaNova=false;g.fichaAuto=false;g.busca++;g.sugestoes.replaceChildren();clearTimeout(g.timer);g.timer=setTimeout(function(){sugerirClienteLote(g,estado);},250);};
      g.input.onfocus=function(){sugerirClienteLote(g,estado);};
      if(anterior)row.querySelectorAll('input,button,select').forEach(function(el){el.disabled=true;});
    });
    document.getElementById('siLoteTodos').onchange=function(){var valor=this.checked;lote.grupos.forEach(function(g){if(!loteTentados.has(g.numero)){g.marcado=valor;g.checkbox.checked=valor;}});atualizarSelecaoLote();};
    document.getElementById('siLoteAplicar').onclick=function(){
      var v=lote.menuTodos.valor(),resp=document.getElementById('siLoteRespTodos').value;
      selecionadosLote().forEach(function(g){if(v.teseId||v.areaId!=='*'){g.menu.definir(v);g.teseId=v.teseId;}if(resp!=='__manter__'){g.responsavel=resp;g.row.querySelector('select').value=resp;}});loteMensagem('Área, tipo de ação e responsável aplicados somente aos marcados.');
    };
    document.getElementById('siLoteCriar').onclick=conferirLote;
    document.getElementById('siLoteParar').onclick=function(){lote.parar=true;this.disabled=true;loteMensagem('Parada solicitada. Aguardando o processo atual terminar.');};
    document.getElementById('siLoteAtualizar').onclick=async function(){if(lote.ocupado)return;travarLote(true);try{await recarregarDepoisDoLote();}finally{travarLote(false);}};
    document.getElementById('siLoteProgresso').hidden=true;document.getElementById('siLoteParar').hidden=true;
    loteMensagem('Confira os clientes para evitar novos cadastros desnecessários.');renderRelatorioLote();travarLote(false);
    document.getElementById('siLote').classList.add('open');
    // Três buscas simultâneas, sem disparar uma consulta para cada intimação repetida.
    var fila=lote.grupos.slice();Array.from({length:Math.min(3,fila.length)},async function(){while(fila.length&&lote===estado){await sugerirClienteLote(fila.shift(),estado);}});
  }

  /* ---------- triagem (T70): virar tarefa ou dar por vista ---------- */
  function renderTriagem(i){
    var w=document.getElementById('siTriagem');if(!w)return;
    if(i.triagem==='tarefa'){
      w.innerHTML='<div class="si-proc-box ok"><b>✓ Virou tarefa</b><div class="si-sub">Triada por '+esc(primeiroNome(i.triagem_por_id)||'pessoa não identificada')+(i.triagem_em?' em '+esc(new Date(i.triagem_em).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'2-digit',hour:'2-digit',minute:'2-digit'})):'')+'. Quando a tarefa for concluída, a ficha do cliente registra sozinha.</div>'+
        (i.tarefa_id?'<div class="si-acoes" style="margin-top:8px"><a class="si-btn sm" style="display:inline-flex;align-items:center;text-decoration:none" href="minhas_tarefas.html?tarefa='+esc(i.tarefa_id)+'">Abrir a tarefa</a></div>':'')+'</div>';
      return;
    }
    if(i.triagem==='vista'){
      w.innerHTML='<div class="si-proc-box ok"><b>✓ Vista: nada a fazer</b><div style="margin-top:4px">'+esc(i.triagem_nota||'')+'</div><div class="si-sub">Por '+esc(primeiroNome(i.triagem_por_id)||'pessoa não identificada')+'. Para triar de novo, clique em Reabrir.</div></div>';
      return;
    }
    if(!S.pode.editar){w.innerHTML='<div class="si-sub">Ainda não triada.</div>';return;}
    w.innerHTML='<div class="si-proc-box falta"><b>O que fazer com esta intimação?</b><div class="si-sub">Tem algo a fazer (ex.: réplica)? Crie a tarefa. Não exige nada do escritório? Dê por vista. As duas saem das abertas e ficam registradas'+(i.processo_id?' na ficha do cliente':'')+'.</div>'+
      '<div id="siTriSug"></div>'+
      '<div class="si-acoes" style="margin-top:8px"><button class="si-btn pri sm" type="button" data-tri="tarefa">Criar tarefa</button><button class="si-btn sm" type="button" data-tri="vista">Vista (nada a fazer)</button></div><div id="siTriForm"></div></div>';
    w.onclick=function(e){var b=e.target.closest('[data-tri]');if(!b)return;if(b.dataset.tri==='tarefa')formTarefa(i);else formVista(i);};
    mostrarSugProv(i);
  }
  // "Sugestão do SAGA: Fazer réplica, até 01/12" na caixa da triagem (o advogado confere no Criar tarefa)
  function mostrarSugProv(i){
    var w=document.getElementById('siTriSug');if(!w)return;
    var s=S.provSug&&S.provSug.id===i.id&&!i.etiqueta?S.provSug:null;
    if(!s||i.triagem){w.replaceChildren();return;}
    var pz=i.prazo||(S.sugestao&&S.sugestao.id===i.id?S.sugestao.vencimento:null);
    var novo=!w.firstElementChild;
    w.innerHTML='<div class="si-sub si-tri-sug" style="margin-top:7px">Sugestão do SAGA: <b>'+esc(s.titulo)+'</b>'+(pz&&window.SagaPrazos?', até '+esc(SagaPrazos.dataBR(pz)):'')+' ('+esc(s.motivo)+'). Em Criar tarefa já vem preenchido; é só conferir.</div>';
    if(novo&&window.sagaRecolher){var c=w.firstElementChild;c.hidden=true;window.sagaRecolher(c,false);}
  }
  function camposTarefa(i,comResponsavel){
    var p=i.processo_id&&S.processos[i.processo_id],padrao=(p&&p.responsavel_id)||i.responsavel_id||advogadosDe(i)[0]||S.meuId;
    var sug=!i.etiqueta&&S.provSug&&S.provSug.id===i.id?S.provSug:null;
    var titulo=(i.etiqueta||(sug?sug.titulo:'Providenciar'))+' · '+cnj(i);
    return '<div class="si-campo" style="margin-top:10px"><label for="siTrTit">O que fazer</label><input id="siTrTit" maxlength="200" value="'+esc(titulo)+'">'+
      (sug?'<div class="si-sub" style="margin:3px 0 0">Sugerido pelo SAGA: '+esc(sug.motivo)+(sug.etiqueta?'; etiqueta '+esc(sug.etiqueta):'')+'. Pode mudar.</div>':'')+'</div>'+
      '<div class="si-g2"><div class="si-campo"><label for="siTrPrazo">Prazo</label><input id="siTrPrazo" type="date" value="'+esc(i.prazo||'')+'"></div>'+
      (comResponsavel?'<div class="si-campo"><label for="siTrResp">Responsável</label><select id="siTrResp">'+S.usuarios.filter(function(u){return u.ativo&&u.auth_user_id;}).map(function(u){return '<option value="'+esc(u.id)+'"'+(u.id===padrao?' selected':'')+'>'+esc(u.nome_completo)+'</option>';}).join('')+'</select></div>':'')+'</div>'+
      '<div class="si-campo"><label>Etiqueta da tarefa</label><div id="siTrEtiqueta"></div></div>'+
      '<div class="si-campo"><label for="siTrDesc">Detalhes (opcional)</label><textarea id="siTrDesc" placeholder="Descreva a providência necessária"></textarea></div>';
  }
  function montarEtiquetaTarefa(i,rascunho){
    var chave=function(n){return String(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLocaleLowerCase('pt-BR');};
    var achar=function(nome){return nome?catalogoEtiquetas.todas().find(function(e){return e.ativo===true&&!e.reserva&&chave(e.nome)===chave(nome);})||null:null;};
    var sug=S.provSug&&S.provSug.id===i.id?S.provSug:null;
    var selecionada=rascunho?rascunho.etiqueta:(achar(i.etiqueta)||(!i.etiqueta&&sug?achar(sug.etiqueta):null));
    catalogoEtiquetas.montar(document.getElementById('siTrEtiqueta'),{valor:function(){return selecionada;},escolher:function(e){selecionada=e;}});
    return function(){return selecionada;};
  }
  function dadosTarefa(resp){return {titulo:document.getElementById('siTrTit').value.trim(),prazo:document.getElementById('siTrPrazo').value||null,responsavel:document.getElementById(resp).value||null,descricao:document.getElementById('siTrDesc').value.trim()};}
  async function criarTarefaDaIntimacao(i,dados,etiqueta){
    if(etiqueta&&etiqueta.reserva)throw new Error('Recarregue o catálogo e escolha uma etiqueta cadastrada ou Sem etiqueta.');
    var desc=(dados.descricao?dados.descricao+'\n\n':'')+'Intimação: '+[(i.tipo_documento||i.tipo_comunicacao||'Intimação'),cnj(i),justicaDe(i).sigla,'disponibilizada em '+dataBR(i.data_disponibilizacao)].join(' · ');
    var r=await S.sb.rpc('intimacao_criar_tarefa',{p_id:i.id,p_titulo:dados.titulo,p_descricao:desc,p_prazo:dados.prazo,p_responsavel_id:dados.responsavel});
    if(r.error)throw r.error;
    Object.assign(i,{triagem:'tarefa',tarefa_id:r.data,triagem_por_id:S.meuId,triagem_em:new Date().toISOString(),concluida:true,concluida_em:new Date().toISOString(),situacao:'providenciada',prazo:dados.prazo||i.prazo});
    var col=colunaDaSituacao('providenciada');if(col)i.coluna_id=col.id;
    if(etiqueta){
      try{var e=await S.sb.from('tarefas').update({etiqueta_id:etiqueta.id,cor_etiqueta:SagaEtiquetas.cor(etiqueta.cor)}).eq('id',r.data);if(e.error)throw e.error;}
      catch(err){toast('Tarefa criada. Não foi possível salvar a etiqueta. Abra a tarefa e escolha a etiqueta novamente. '+esc(motivoIntimacao(err)),'error');}
    }
    return r.data;
  }
  function formTarefa(i,rascunho){
    if(!S.pode.editar||i.triagem)return;
    var processoForm=document.getElementById('siProcForm');if(processoForm)processoForm.replaceChildren();
    var f=document.getElementById('siTriForm');
    f.innerHTML=camposTarefa(i,true)+'<div class="si-acoes"><button class="si-btn pri sm" type="button" id="siTrOk">Criar a tarefa</button><button class="si-btn sm" type="button" id="siTrCancela">Cancelar</button></div>';
    var etiqueta=montarEtiquetaTarefa(i,rascunho);ligarPrazoTarefa(i);
    if(rascunho){document.getElementById('siTrTit').value=rascunho.titulo;document.getElementById('siTrPrazo').value=rascunho.prazo||'';document.getElementById('siTrResp').value=rascunho.responsavel||'';document.getElementById('siTrDesc').value=rascunho.descricao;}
    document.getElementById('siTrTit').focus();
    document.getElementById('siTrCancela').onclick=function(){f.innerHTML='';};
    document.getElementById('siTrOk').onclick=async function(){
      var dados=dadosTarefa('siTrResp');if(!dados.titulo){toast('Escreva o que precisa ser feito.','error');return;}
      var button=this;button.disabled=true;
      try{await criarTarefaDaIntimacao(i,dados,etiqueta());toast('Tarefa criada. A intimação saiu das abertas'+(i.processo_id?' e ficou registrada na ficha do cliente.':'.'),'sucesso');preencherJanela(i);carregarHistorico(i.id);mudou();}
      catch(e){toast('Não foi possível criar a tarefa. Confira os campos e clique em Criar tarefa novamente. '+esc(motivoIntimacao(e)),'error');}
      finally{button.disabled=false;}
    };
  }
  function formVista(i){
    var f=document.getElementById('siTriForm');
    f.innerHTML='<div class="si-campo" style="margin-top:10px"><label for="siViNota">O que foi o ato (curto)</label><textarea id="siViNota" maxlength="1000" placeholder="Ex.: despacho de mero expediente; intimação da parte contrária; pauta de julgamento"></textarea></div>'+
      '<div class="si-acoes"><button class="si-btn pri sm" type="button" id="siViOk">Dar por vista</button><button class="si-btn sm" type="button" id="siViCancela">Cancelar</button></div>';
    document.getElementById('siViNota').focus();
    document.getElementById('siViCancela').onclick=function(){f.innerHTML='';};
    document.getElementById('siViOk').onclick=async function(){
      var n=document.getElementById('siViNota').value.trim();if(!n){toast('Explique em poucas palavras o que foi o ato.','error');return;}
      this.disabled=true;
      var r=await S.sb.rpc('intimacao_dar_vista',{p_id:i.id,p_nota:n});
      this.disabled=false;
      if(r.error){toast('Não foi possível marcar a intimação como vista. Confira a nota e tente novamente. '+esc(motivoIntimacao(r.error)),'error');return;}
      Object.assign(i,{triagem:'vista',triagem_nota:n,triagem_por_id:S.meuId,triagem_em:new Date().toISOString(),concluida:true,concluida_em:new Date().toISOString(),situacao:'arquivada'});
      var col=colunaDaSituacao('arquivada');if(col)i.coluna_id=col.id;
      toast('Intimação dada por vista e arquivada'+(i.processo_id?'; registrada na ficha do cliente.':'.'),'sucesso');
      preencherJanela(i);carregarHistorico(i.id);mudou();
    };
  }

  // Pedir ao agente de petições (bloco 130): só para quem tem a permissão "agente.pedir" (lida da lista guardada pelo saga_ui)
  function podePedirAgente(){
    try{var c=JSON.parse(localStorage.getItem('saga-permissoes')||'null');return !!(c&&Array.isArray(c.perms)&&c.perms.indexOf('agente.pedir')!==-1);}catch(e){return false;}
  }
  /* ---------- processo: já cadastrado, incorporar ou ligar ---------- */
  function renderProcesso(i){
    var w=document.getElementById('siProcesso'),p=i.processo_id&&S.processos[i.processo_id];
    if(i.processo_id){
      var pts=(S.partes||{})[i.processo_id]||[];
      var quem=pts.length>1?pts.map(function(x){return '<a class="si-cli" style="display:block;color:inherit" href="ficha_cliente_padrao_metalico_FINAL.html?pessoa_id='+esc(x.pessoa_id)+'&processo_id='+esc(i.processo_id)+'">'+esc(x.nome==='—'?'Nome não informado':x.nome)+(x.principal?' <small>(titular)</small>':'')+'</a>';}).join(''):'<span class="si-cli">'+esc(p&&p.pessoa?p.pessoa.nome_completo:'Cliente')+'</span>';
      w.innerHTML='<div class="si-proc-box ok"><b title="Processo já cadastrado no SAGA">✓ No SAGA'+(pts.length>1?' · '+pts.length+' clientes':'')+'</b><div style="margin-top:4px">'+quem+'</div>'+
        '<div class="si-acoes" style="margin-top:8px"><a class="si-btn sm" style="display:inline-flex;align-items:center;text-decoration:none" href="ficha_cliente_padrao_metalico_FINAL.html?processo_id='+esc(i.processo_id)+'">Abrir ficha do cliente</a>'+
        (S.pode.verTarefas?'<a class="si-btn sm" style="display:inline-flex;align-items:center;text-decoration:none" href="minhas_tarefas.html?processo='+esc(i.processo_id)+'" title="Ver as tarefas deste processo (Ctrl+clique abre em outra aba)">Tarefas do processo</a>':'')+
        (podePedirAgente()?'<button class="si-btn sm" type="button" id="siPedirAgente">Pedir ao agente</button>':'')+'</div></div>'+
        '<div class="si-agente" id="siAgente" aria-live="polite">Procurando o resumo do agente...</div>';
      carregarResumoAgente(i);
      var bAg=document.getElementById('siPedirAgente');
      if(bAg)bAg.addEventListener('click',async function(){
        var ok=window.sagaConfirmar?await sagaConfirmar('Pedir ao agente?','O agente de petições analisa esta intimação na próxima vez que o Dr. Victor abrir o agente no computador. O resultado volta para a ficha do processo.','Pedir ao agente',false):confirm('Pedir ao agente para analisar esta intimação?');
        if(!ok)return;
        bAg.disabled=true;
        var r=await S.sb.rpc('pedir_ao_agente',{p_processo:i.processo_id,p_tipo:'analisar_intimacao',p_observacao:null,p_intimacao:i.id});
        bAg.disabled=false;
        if(r.error){toast('Não foi possível enviar o pedido ao agente. Clique em Pedir ao agente novamente. '+esc(motivoIntimacao(r.error)),'error');return;}
        toast(r.data&&r.data.ja_existia?'Esta intimação já estava na fila do agente.':'Pedido enviado ao agente.','ok');
      });
      return;
    }
    if((i.processo_candidatos||[]).length>1){renderEscolherProcesso(i,w);return;}
    w.innerHTML='<div class="si-proc-box falta"><b>Este processo não está no sistema.</b><div class="si-sub">Deseja incorporar? O SAGA cria o processo (e o cliente, se ainda não existir) com o número e o tribunal desta intimação.</div>'+
      '<div class="si-acoes" style="margin-top:8px">'+(S.pode.criarProc?'<button class="si-btn pri sm" type="button" data-p="incorporar">Incorporar ao SAGA</button>':'')+(S.pode.criarProc&&S.pode.editar&&!i.triagem?'<button class="si-btn pri sm" type="button" data-p="incorporar-tarefa">Incorporar e criar tarefa</button>':'')+((S.pode.gerenciar||S.pode.todas)?'<button class="si-btn sm" type="button" data-p="ligar">Ligar a um processo existente</button>':'')+'</div><div id="siProcForm"></div></div>';
    w.onclick=function(e){var b=e.target.closest('[data-p]');if(!b)return;if(b.dataset.p==='incorporar'||b.dataset.p==='incorporar-tarefa')formIncorporar(i,b.dataset.p==='incorporar-tarefa');else if(b.dataset.p==='ligar')formLigar(i);};
  }
  // 12/11 (Dr. Victor; T110 parte 3): junto da intimação, a situação e o próximo passo que o agente deixou na ficha do
  // processo (processos_obsidian). Assim a equipe sabe o que fazer sem ler os autos de novo. Sem a ficha: avisa que o
  // agente ainda não leu o processo. Intimação mais nova que o resumo: avisa para pedir a atualização ao agente.
  var pedidoResumo=0;
  function dataDoTexto(t){var m=String(t||'').match(/(\d{2})\/(\d{2})\/(\d{4})/);return m?m[3]+'-'+m[2]+'-'+m[1]:'';}
  async function carregarResumoAgente(i){
    var meu=++pedidoResumo,box=document.getElementById('siAgente');if(!box)return;
    var r=await S.sb.from('processos_obsidian').select('situacao,proximo_passo,prazo,ultima_movimentacao,resumo,estrategia,pendencias,ficha_atualizada_em,recebido_em').eq('processo_id',i.processo_id).maybeSingle();
    box=document.getElementById('siAgente');if(meu!==pedidoResumo||!box)return;
    if(r.error){box.classList.add('sem');box.textContent='Não foi possível carregar o resumo do agente. Feche a janela e abra a intimação novamente. '+motivoIntimacao(r.error);return;}
    var o=r.data;
    if(!o){box.classList.add('sem');box.innerHTML='<h5>Resumo do agente</h5>O agente ainda não leu este processo: não há o resumo estratégico nem o próximo passo. '+(podePedirAgente()?'Use <b>Pedir ao agente</b> acima ou baixe os autos e solte na pasta 01 Entrada.':'Avise o Dr. Victor para mandar os autos ao agente.');return;}
    var quando=o.ficha_atualizada_em||(o.recebido_em?dataBR(o.recebido_em):'');
    var dResumo=dataDoTexto(o.ficha_atualizada_em)||(o.recebido_em?String(o.recebido_em).slice(0,10):''),dInt=String(i.data_disponibilizacao||'').slice(0,10);
    var linha=function(rot,v){return v?'<dt>'+esc(rot)+'</dt><dd>'+esc(v)+'</dd>':'';};
    var extra=[o.resumo?'Resumo\n'+o.resumo:'',o.estrategia?'Estratégia\n'+o.estrategia:'',o.pendencias?'Pendências\n'+o.pendencias:''].filter(Boolean).join('\n\n');
    box.classList.remove('sem');
    box.innerHTML='<h5>Resumo do agente'+(quando?' <small>atualizado em '+esc(quando)+'</small>':'')+'</h5>'+
      '<dl>'+linha('Situação',o.situacao)+linha('Próximo passo',o.proximo_passo)+linha('Prazo',o.prazo)+linha('Última movimentação',o.ultima_movimentacao)+'</dl>'+
      (dInt&&dResumo&&dInt>dResumo?'<div class="si-ag-aviso">Esta intimação chegou depois do último resumo ('+esc(dataBR(dInt))+'). Confira se o próximo passo mudou'+(podePedirAgente()?' ou use <b>Pedir ao agente</b> para atualizar':'')+'.</div>':'')+
      (extra?'<div class="si-ag-resumo" id="siAgExtra" hidden>'+esc(extra)+'</div><button type="button" class="si-ag-mais" id="siAgMais" aria-expanded="false">Ver o resumo completo</button>':'');
    var mais=document.getElementById('siAgMais');
    if(mais)mais.onclick=function(){var ex=document.getElementById('siAgExtra'),abrir=ex.hidden;
      if(global.sagaRecolher)global.sagaRecolher(ex,!abrir);else ex.hidden=!abrir;
      mais.textContent=abrir?'Esconder o resumo completo':'Ver o resumo completo';mais.setAttribute('aria-expanded',String(abrir));};
  }
  // Mais de um processo cadastrado com o mesmo número: a pessoa escolhe qual é (o sistema não adivinha)
  async function renderEscolherProcesso(i,w){
    w.innerHTML='<div class="si-proc-box falta"><b>Mais de um cadastro com este número</b><div class="si-sub">Escolha a qual deles esta intimação pertence. Se forem herdeiros do mesmo processo, o ideal é deixar um só processo e cadastrar os herdeiros como partes na ficha.</div><div id="siCand" class="si-sub" style="margin-top:8px">Carregando…</div></div>';
    var r=await S.sb.from('processos').select('id,numero_processo_cnj,pessoa_id,responsavel_id,pessoa:pessoas(nome_completo)').in('id',i.processo_candidatos).eq('excluido_logico',false);
    var box=document.getElementById('siCand');if(!box)return;
    var lista=r.data||[];
    if(!lista.length){box.textContent='Nenhum dos cadastros está mais ativo.';return;}
    box.innerHTML=lista.map(function(p){return '<div class="si-acoes" style="align-items:center;margin-top:6px"><span class="si-cli" style="flex:1">'+esc(p.pessoa?p.pessoa.nome_completo:'Cliente')+' <small style="color:var(--muted)">· '+esc(nomeUsuario(p.responsavel_id)||'sem responsável')+'</small></span><button class="si-btn pri sm" type="button" data-esc="'+esc(p.id)+'">É este</button></div>';}).join('');
    box.onclick=async function(e){
      var b=e.target.closest('[data-esc]');if(!b)return;b.disabled=true;
      var rr=await S.sb.rpc('intimacao_escolher_processo',{p_id:i.id,p_processo:b.dataset.esc});
      if(rr.error){b.disabled=false;toast('Não foi possível ligar a intimação ao processo. Confira o processo escolhido e tente novamente. '+esc(motivoIntimacao(rr.error)),'error');return;}
      var sel=lista.find(function(x){return x.id===b.dataset.esc;});
      i.processo_id=b.dataset.esc;i.processo_candidatos=[];if(sel){S.processos[sel.id]=sel;if(!i.responsavel_id)i.responsavel_id=sel.responsavel_id;}
      await carregarPartes([i.processo_id]);
      toast('Intimação ligada ao processo escolhido.','sucesso');
      renderProcesso(i);mudou();
    };
  }
  async function formIncorporar(i,comTarefa){
    if(!S.pode.criarProc||i.processo_id||(comTarefa&&(!S.pode.editar||i.triagem)))return;
    var triagemForm=document.getElementById('siTriForm');if(triagemForm)triagemForm.replaceChildren();
    var f=document.getElementById('siProcForm');
    if(!(await catalogoTeses.carregar()))return;
    var nome=((i.partes||[]).filter(function(p){return p.polo==='A';})[0]||(i.partes||[])[0]||{}).nome||'';
    f.innerHTML='<div class="si-campo" style="margin-top:10px"><label>Cliente</label><input id="siIncCli" value="'+esc(nome)+'" placeholder="Nome do cliente"><div class="si-res-list" id="siIncSug"></div></div>'+
      '<div id="siIncAreasTeses" style="margin:10px 0"></div>'+
      '<div class="si-campo"><label>Responsável</label><select id="siIncResp">'+(function(){var ativos=S.usuarios.filter(function(u){return u.ativo&&u.auth_user_id;});var padrao=ativos.some(function(u){return u.id===i.responsavel_id;})?i.responsavel_id:S.meuId;return ativos.map(function(u){return '<option value="'+esc(u.id)+'"'+(u.id===padrao?' selected':'')+'>'+esc(u.nome_completo)+'</option>';}).join('');})()+'</select></div>'+
      (comTarefa?camposTarefa(i,false):'')+'<div class="si-acoes"><button class="si-btn pri sm" type="button" id="siIncOk">'+(comTarefa?'Incorporar e criar tarefa':'Incorporar')+'</button></div>';
    if(menuTesesIncorporar)menuTesesIncorporar.destruir();
    menuTesesIncorporar=catalogoTeses.montar(document.getElementById('siIncAreasTeses'),{teseInputId:'siIncTese'});
    var etiqueta=comTarefa?montarEtiquetaTarefa(i):null;if(comTarefa)ligarPrazoTarefa(i);
    var escolhida=null,tm=null,buscaCliente=0;
    async function sugerir(){
      var campo=document.getElementById('siIncCli');if(!campo)return;var v=campo.value.trim(),pedido=++buscaCliente;var s=document.getElementById('siIncSug');
      if(v.length<3){s.innerHTML='';return;}
      var r=await S.sb.from('pessoas').select('id,nome_completo,cpf').ilike('nome_completo','%'+v+'%').limit(6);
      if(pedido!==buscaCliente||!s.isConnected)return;
      s.innerHTML=(r.data||[]).length?'<div class="si-sub">Já existe no SAGA? Clique para usar o cliente cadastrado:</div>'+(r.data||[]).map(function(p){return '<button type="button" data-pes="'+esc(p.id)+'">'+esc(p.nome_completo)+(p.cpf?' · CPF '+esc((window.sagaFmt?sagaFmt.cpf(p.cpf):p.cpf)):'')+'</button>';}).join(''):'<div class="si-sub">Cliente novo: será cadastrado com este nome.</div>';
    }
    document.getElementById('siIncCli').addEventListener('input',function(){escolhida=null;buscaCliente++;clearTimeout(tm);tm=setTimeout(sugerir,250);});
    document.getElementById('siIncSug').addEventListener('click',function(e){var b=e.target.closest('[data-pes]');if(!b)return;buscaCliente++;clearTimeout(tm);escolhida=b.dataset.pes;document.getElementById('siIncCli').value=b.textContent.split(' · ')[0];this.innerHTML='<div class="si-sub">✓ Usando o cliente já cadastrado.</div>';});
    sugerir();
    document.getElementById('siIncOk').addEventListener('click',async function(){
      var tese=document.getElementById('siIncTese').value,cliente=document.getElementById('siIncCli').value.trim();
      if(!tese){toast('Escolha o tipo de ação.','error');return;}
      if(!cliente){toast('Informe o cliente.','error');return;}
      var dados=comTarefa?dadosTarefa('siIncResp'):null,et=comTarefa?etiqueta():null;
      if(comTarefa&&!dados.titulo){toast('Escreva o que precisa ser feito.','error');return;}
      if(et&&et.reserva){toast('Escolha uma etiqueta cadastrada ou Sem etiqueta antes de salvar.','error');return;}
      // Cliente repetido (08/11 e 11/11, T152): se a pessoa já tem ficha, usa a existente; ficha separada só com o motivo escrito
      var decisao={acao:'nova',motivo:null,parecidas:[]};
      if(!escolhida&&window.SagaFichas){
        decisao=await SagaFichas.decidir(S.sb,{nome:cliente,usar:'Usar esta ficha'});
        if(decisao.acao==='cancelar')return;
        if(decisao.acao==='usar'){escolhida=decisao.pessoa.id;cliente=decisao.pessoa.nome_completo;document.getElementById('siIncCli').value=cliente;}
      }
      var button=this,incorporado=false;button.disabled=true;
      try{
        var responsavel=document.getElementById('siIncResp').value||null;
        var r=await S.sb.rpc('intimacao_incorporar',{p_id:i.id,p_pessoa_id:escolhida,p_cliente_nome:cliente,p_tese_id:tese,p_responsavel_id:responsavel});
        if(r.error)throw r.error;
        incorporado=true;i.processo_id=r.data;i.responsavel_id=responsavel;
        if(decisao.motivo){try{var rpp=await S.sb.from('processos').select('pessoa_id').eq('id',r.data).maybeSingle();if(rpp.data&&rpp.data.pessoa_id)await SagaFichas.registrar(S.sb,rpp.data.pessoa_id,decisao.motivo,decisao.parecidas);}catch(x){}}
        S.processos[r.data]={id:r.data,pessoa_id:escolhida,responsavel_id:responsavel,pessoa:{nome_completo:cliente}};
        if(comTarefa){await criarTarefaDaIntimacao(i,dados,et);toast('Processo incorporado e tarefa criada. Tudo ficou registrado na ficha do cliente.','sucesso');preencherJanela(i);carregarHistorico(i.id);mudou();}
        else{toast('Processo incorporado ao SAGA, já no Jurídico. A intimação está na ficha do cliente.','sucesso');preencherJanela(i);carregarHistorico(i.id);mudou();}
      }catch(e){
        if(incorporado){
          toast('Processo criado. Não foi possível criar a tarefa. Use Criar tarefa para tentar novamente. '+esc(motivoIntimacao(e)),'error');
          renderProcesso(i);renderTriagem(i);formTarefa(i,Object.assign({},dados,{etiqueta:et}));carregarHistorico(i.id);mudou();
        }else toast('Não foi possível cadastrar o processo a partir da intimação. Confira os dados e tente novamente. '+esc(motivoIntimacao(e)),'error');
      }finally{button.disabled=false;}
    });
  }

  function formLigar(i){
    var f=document.getElementById('siProcForm');
    f.innerHTML='<div class="si-campo" style="margin-top:10px"><label>Número do processo ou nome do cliente</label><input id="siLigBusca" placeholder="Digite ao menos 3 letras ou números"></div><div class="si-res-list" id="siLigRes"></div>';
    var tm=null;
    async function buscar(){
      var t=document.getElementById('siLigBusca').value.trim(),w=document.getElementById('siLigRes');if(t.length<3){w.innerHTML='';return;}
      var dig=t.replace(/\D/g,''),ach={},cs=[];
      if(dig.length>=4)cs.push(S.sb.from('processos').select('id,numero_processo_cnj,pessoa:pessoas(nome_completo)').eq('excluido_logico',false).ilike('numero_processo_cnj','%'+dig.slice(0,7)+'%').limit(15));
      if(/[a-zà-ÿ]/i.test(t))cs.push(S.sb.from('pessoas').select('id').ilike('nome_completo','%'+t+'%').limit(10).then(function(r){var ids=(r.data||[]).map(function(p){return p.id;});if(!ids.length)return {data:[]};return S.sb.from('processos').select('id,numero_processo_cnj,pessoa:pessoas(nome_completo)').eq('excluido_logico',false).in('pessoa_id',ids).limit(20);}));
      (await Promise.all(cs)).forEach(function(r){(r.data||[]).forEach(function(p){ach[p.id]=p;});});
      var l=Object.values(ach);
      w.innerHTML=l.length?l.map(function(p){return '<button type="button" data-proc="'+esc(p.id)+'"><span class="si-cli">'+esc(p.pessoa?p.pessoa.nome_completo:'Cliente')+'</span><div class="si-sub">'+esc(p.numero_processo_cnj?(window.sagaFmt?sagaFmt.cnj(p.numero_processo_cnj):p.numero_processo_cnj):'Sem número')+'</div></button>';}).join(''):'<div class="si-sub">Nenhum processo encontrado.</div>';
    }
    document.getElementById('siLigBusca').addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(buscar,250);});
    document.getElementById('siLigRes').addEventListener('click',async function(e){
      var b=e.target.closest('[data-proc]');if(!b)return;
      var r=await S.sb.rpc('intimacao_vincular_processo',{p_id:i.id,p_processo:b.dataset.proc,p_responsavel:null});
      if(r.error){toast('Não foi possível ligar a intimação ao processo. Confira o processo escolhido e tente novamente. '+esc(motivoIntimacao(r.error)),'error');return;}
      toast('Intimação ligada ao processo.','sucesso');await carregar();mudou();var n=S.itens.filter(function(x){return x.id===i.id;})[0];if(n)preencherJanela(n);
    });
  }

  /* ---------- situação pelo menu (todas as visões e celular) ---------- */
  function menuMover(btn,id){
    if(!S.pode.editar)return;
    fecharMenus();var i=S.itens.filter(function(x){return x.id===id;})[0];if(!i)return;
    var m=document.createElement('div');m.className='si-menu';
    m.innerHTML='<div class="tit">Marcar situação</div>'+SITUACOES.map(function(s){var atual=s.chave===situacaoDe(i).chave;return '<button type="button" data-situacao="'+s.chave+'" class="'+(atual?'atual':'')+'"'+(!colunaDaSituacao(s.chave)?' disabled':'')+'>'+(atual?'✓ ':'')+esc(s.nome)+'</button>';}).join('')+
      '<div class="tit">Conclusão</div><button type="button" data-k>'+(i.concluida?'Reabrir':'Concluir')+'</button>';
    abrirMenuEm(m,btn);
    m.addEventListener('click',function(e){
      var b=e.target.closest('[data-situacao]'),k=e.target.closest('[data-k]');if(!b&&!k)return;fecharMenus();
      if(k){alternarConcluida(id);return;}
      if(b.dataset.situacao===situacaoDe(i).chave)return;
      marcarSituacao(id,b.dataset.situacao).then(function(ok){if(ok)toast('Situação atualizada.','sucesso');});
    });
  }
  // 02/12 (Dr. Victor: o menu "Abrir processo no tribunal" abria ~300 px à esquerda, fora da janela): o menu era alinhado
  // pela borda DIREITA do botão (menu largo + botão estreito no canto esquerdo = menu para fora) e as contas não
  // descontavam a letra Grande/Maior (zoom). Agora: esq=true alinha pela borda esquerda do botão; as contas são em
  // pixels da tela (escala medida no próprio menu); o menu fica dentro da janela aberta (se couber) e dentro da tela.
  function abrirMenuEm(m,btn,esq){
    m.style.maxHeight='calc(100dvh - 16px)';m.style.overflowY='auto';
    document.body.appendChild(m);m.style.left='0px';m.style.top='0px';
    var esc0=m.offsetWidth?m.getBoundingClientRect().width/m.offsetWidth:1;if(!(esc0>0))esc0=1;
    m.style.boxSizing='border-box';m.style.maxWidth=Math.max(160,(innerWidth-16)/esc0)+'px';
    var r=btn.getBoundingClientRect(),mr=m.getBoundingClientRect(),esc=m.offsetWidth?mr.width/m.offsetWidth:1;if(!(esc>0))esc=1;
    var w=mr.width||180,h=mr.height,mg=8,L=mg,R=innerWidth-mg;
    var caixa=btn.closest&&btn.closest('.si-modal,[role="dialog"]');
    if(caixa){var cr=caixa.getBoundingClientRect();if(cr.width>=w+2*mg){L=Math.max(L,cr.left+mg);R=Math.min(R,cr.right-mg);}}
    var x=esq?r.left:r.right-w;x=Math.max(L,Math.min(x,R-w));
    var y=r.bottom+4;if(y+h>innerHeight-mg)y=r.top-h-4>=mg?r.top-h-4:Math.max(mg,innerHeight-h-mg);
    m.style.left=x/esc+'px';m.style.top=y/esc+'px';
  }

  /* ---------- links da consulta de cada tribunal (T53) ---------- */
  function abrirNoTribunal(btn){
    var i=aberta();if(!i)return;var l=linksDaIntimacao(i);
    if(!l.length){var jx=justicaDe(i);copiar(cnj(i));toast('O número foi copiado, mas '+(jx.sigla==='—'?'não deu para saber o tribunal deste número':'o link do '+esc(siglaExibida(jx.sigla))+' ainda não está cadastrado')+'. '+(S.pode.gerenciar?'Cadastre em Intimações &gt; Links dos tribunais.':'Peça ao administrador para cadastrar em Links dos tribunais.'),'error');return;}
    if(l.length===1){copiar(cnj(i));var u0=(window.sagaUrlSegura?sagaUrlSegura(l[0].link,{http:true}):(/^https?:\/\//i.test(String(l[0].link||''))?l[0].link:''));if(u0)window.open(u0,'_blank','noopener');return;}
    fecharMenus();var m=document.createElement('div');m.className='si-menu';
    var jj=justicaDe(i),misto=l.some(function(x){return x._secao;})&&l.some(function(x){return !x._secao;});
    m.innerHTML='<div class="tit">'+(jj.sigla==='—'?'Abrir no tribunal':'Abrir no '+esc(jj.sigla))+(jj.secao?' · '+esc(jj.uf):'')+'</div>'+l.map(function(x,k){return '<button type="button" data-l="'+k+'">'+esc(x.nome)+(misto?' · '+esc(x._secao?'Justiça Federal '+(UF_PREP[jj.uf]||'')+' '+(UF_NOME[jj.uf]||jj.uf):siglaExibida(jj.sigla)+' (2º grau)'):'')+(x.sistema?' · '+esc(x.sistema):'')+'</button>';}).join('');
    abrirMenuEm(m,btn,true);
    m.addEventListener('click',function(e){var b=e.target.closest('[data-l]');if(!b)return;fecharMenus();copiar(cnj(i));var u1=(window.sagaUrlSegura?sagaUrlSegura(l[Number(b.dataset.l)].link,{http:true}):(/^https?:\/\//i.test(String(l[Number(b.dataset.l)].link||''))?l[Number(b.dataset.l)].link:''));if(u1)window.open(u1,'_blank','noopener');});
  }
  function abrirLinks(){renderLinks();document.getElementById('siLinks').classList.add('open');}
  function renderLinks(){
    var vistos={};S.itens.forEach(function(i){var j=justicaDe(i);if(j.chave&&j.chave!=='—')vistos[j.chave]=j.sigla;
      // 11/11: no e-Proc (TRF-2, TRF-4) cada seção (JFRJ, JFES, JFRS...) tem o seu endereço
      if(j.secao&&j.chave!=='TRF6'&&!linksDe(j.chave).some(function(l){return /^pje/i.test(l.sistema||'');}))vistos[j.secao]=j.secao;});
    var semLink=Object.keys(vistos).filter(function(k){return !linksDe(k).length;}).sort();
    var opSist=function(v){return '<option value="">Sistema</option>'+SISTEMAS.map(function(x){return '<option'+(x===v?' selected':'')+'>'+x+'</option>';}).join('');};
    var linha=function(l,falta){return '<div class="si-link'+(falta?' falta':'')+'" data-id="'+esc(l.id||'')+'">'+
      '<input data-k="tribunal_chave" value="'+esc(formatarSiglaTribunal(l.tribunal_chave))+'" placeholder="Tribunal ou seção (ex.: TRF-5, JFRJ)">'+
      '<input data-k="nome" value="'+esc(l.nome||'')+'" placeholder="Nome (ex.: PJe 1º grau, JEF)">'+
      '<select data-k="sistema">'+opSist(l.sistema||'')+'</select>'+
      '<input data-k="link" value="'+esc(l.link||'')+'" placeholder="https://... (link da consulta processual)">'+
      '<span style="display:flex;gap:4px"><button class="si-btn sm" type="button" data-salvar>Salvar</button>'+(l.id?'<button class="si-btn sm" type="button" data-excluir title="Excluir">✕</button>':'')+'</span></div>';};
    document.getElementById('siLinksSem').innerHTML=semLink.length?'<div class="si-sec" style="margin-top:0">Tribunais que já mandaram intimação e ainda não têm link</div>'+semLink.map(function(k){return linha({tribunal_chave:k,nome:'Consulta processual'},true);}).join(''):'';
    document.getElementById('siLinksLista').innerHTML='<div class="si-sec">Links cadastrados ('+S.links.length+')</div>'+
      '<div style="font-size:11px;color:var(--muted);margin:-2px 0 8px">Seção da Justiça Federal no e-Proc: use JF + estado (ex.: JFRJ, JFES, JFRS). O link da seção abre primeiro nos processos de 1º grau daquele estado. Os marcados "(configurar)" ainda esperam o link certo.</div>'+
      (S.links.length?S.links.map(function(l){return linha(l,linkProvisorio(l));}).join(''):'<div class="si-vazio">Nenhum link cadastrado ainda.</div>')+
      '<div class="si-sec">Incluir link</div>'+linha({nome:'Consulta processual'});
  }
  async function salvarLink(row){
    var d={};row.querySelectorAll('[data-k]').forEach(function(el){d[el.dataset.k]=el.value.trim();});
    d.tribunal_chave=chaveTrib(d.tribunal_chave);
    if(!d.tribunal_chave||!/^https?:\/\//i.test(d.link)){toast('Informe o tribunal e um endereço completo que comece com https:// ou http://.','error');return;}
    d.nome=d.nome||'Consulta processual';d.sistema=d.sistema||null;d.atualizado_em=new Date().toISOString();
    var id=row.dataset.id,r=id?await S.sb.from('tribunais_links').update(d).eq('id',id):await S.sb.from('tribunais_links').insert(d);
    if(r.error){toast('Não foi possível salvar o link do tribunal. Confira o endereço e tente novamente. '+esc(motivoIntimacao(r.error)),'error');return;}
    toast('Link salvo.','sucesso');await recarregarLinks();
  }
  async function recarregarLinks(){var r=await S.sb.from('tribunais_links').select('*').order('tribunal_chave').order('ordem').order('nome');S.links=r.data||[];renderLinks();if(S.aberta){var i=aberta();if(i)preencherJanela(i);}}
  async function importarLinks(){
    var t=document.getElementById('siLinksColar').value.trim();if(!t)return;
    var linhas=t.split(/\r?\n/).map(function(l){return l.split(/\t|;/).map(function(x){return x.trim();});}).filter(function(c){return c.some(function(x){return /^https?:\/\//i.test(x);});});
    var novos=linhas.map(function(c){var link=c.filter(function(x){return /^https?:\/\//i.test(x);})[0];var resto=c.filter(function(x){return x&&x!==link;});
      var sist=resto.filter(function(x){return SISTEMAS.some(function(s){return s.toLowerCase()===x.toLowerCase();});})[0]||null;
      var outros=resto.filter(function(x){return x!==sist;});
      return {tribunal_chave:chaveTrib(outros[0]||''),nome:outros[1]||'Consulta processual',sistema:sist,link:link};}).filter(function(x){return x.tribunal_chave;});
    if(!novos.length){toast('Nenhuma linha trouxe o tribunal e o endereço do site. Cole uma linha por link no formato TRIBUNAL ; NOME ; SISTEMA ; LINK.','error');return;}
    var r=await S.sb.from('tribunais_links').insert(novos);
    if(r.error){toast('Não foi possível importar os links dos tribunais. Confira as linhas coladas e tente novamente. '+esc(motivoIntimacao(r.error)),'error');return;}
    document.getElementById('siLinksColar').value='';toast(novos.length+(novos.length===1?' link importado.':' links importados.'),'sucesso');await recarregarLinks();
  }

  /* ---------- menus ---------- */
  function fecharMenus(){document.querySelectorAll('.si-menu').forEach(function(m){m.remove();});}
  document.addEventListener('click',function(e){if(!e.target.closest('.si-menu'))fecharMenus();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')fecharMenus();});
  function confirmar(t,m,b){return global.sagaConfirmar?global.sagaConfirmar(t,m,b):Promise.resolve(window.confirm(m));}
  /* ---------- OABs e busca no CNJ ---------- */
  function abrirOabs(){renderOabs();document.getElementById('siOabs').classList.add('open');}
  function renderOabs(){
    var w=document.getElementById('siOabLista');
    var nomeDe=function(o){return o.usuario_vinculado_id?nomeUsuario(o.usuario_vinculado_id):(o.nome_advogado||'');};
    var lista=S.oabs.slice().sort(function(a,b){return (nomeDe(a)||'~').localeCompare(nomeDe(b)||'~','pt-BR')||String(a.criado_em).localeCompare(String(b.criado_em));});
    w.innerHTML=lista.length?lista.map(function(o){
      var adv=nomeDe(o),ext=!o.usuario_vinculado_id&&!!o.nome_advogado;
      return '<div class="si-oab"><div><b>OAB '+esc(o.numero_oab)+'/'+esc(o.uf_oab)+'</b> · '+(adv?esc(adv)+(ext?' <span class="si-sub" style="display:inline">(parceiro, sem acesso)</span>':''):'<span style="color:var(--danger)">Advogado não vinculado</span>')+
        '<div class="si-sub">'+(o.ultima_verificacao_em?'Última busca: '+new Date(o.ultima_verificacao_em).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'Nenhuma busca realizada')+'</div>'+
        (o.ultimo_erro?'<div class="si-sub" style="color:var(--danger)">A última busca falhou. Clique em Buscar para tentar novamente. '+esc(o.ultimo_erro)+'</div>':'')+'</div>'+
        '<button class="si-chave'+(o.ativo?' on':'')+'" type="button" data-oab-ativo="'+esc(o.id)+'" title="'+(o.ativo?'Monitorando: clique para pausar':'Pausada: clique para monitorar')+'"></button>'+
        '<button class="si-btn sm" type="button" data-oab-buscar="'+esc(o.id)+'">Buscar</button>'+
        '<button class="si-btn sm" type="button" data-oab-remover="'+esc(o.id)+'" title="Parar de monitorar">✕</button></div>';
    }).join(''):'<div class="si-vazio">Nenhuma OAB cadastrada.</div>';
    var selAdv=document.getElementById('siOnAdv'),antes=selAdv.value;
    selAdv.innerHTML='<option value="">Escolha...</option>'+S.usuarios.filter(ehAdvogado).map(function(u){return '<option value="'+esc(u.id)+'">'+esc(u.nome_completo)+'</option>';}).join('')+'<option value="__outro">Outro advogado (parceiro, sem acesso ao SAGA)</option>';
    if(antes&&selAdv.querySelector('option[value="'+antes+'"]'))selAdv.value=antes;
    document.getElementById('siHorasWrap').style.display=S.ehAdmin?'':'none';
    document.getElementById('siHoras').innerHTML=[6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22].map(function(h){return '<button type="button" data-hora="'+h+'" class="'+(S.horas.indexOf(h)!==-1?'on':'')+'">'+h+'h</button>';}).join('');
  }
  async function incluirOab(){
    var adv=document.getElementById('siOnAdv').value,num=document.getElementById('siOnNum').value.replace(/\D/g,''),uf=document.getElementById('siOnUf').value;
    var outro=adv==='__outro',nomeExt=document.getElementById('siOnNome').value.replace(/\s+/g,' ').trim();
    if(!adv||!num||!uf){toast('Escolha o advogado e informe o número e a UF da OAB.','error');return;}
    if(outro&&nomeExt.length<3){toast('Escreva o nome do advogado parceiro.','error');document.getElementById('siOnNome').focus();return;}
    if(S.oabs.some(function(o){return o.numero_oab===num&&o.uf_oab===uf;})){toast('Essa OAB já está na lista.','error');return;}
    var r=await S.sb.from('monitoramento_config').insert({tipo_alvo:'oab',numero_oab:num,uf_oab:uf,usuario_vinculado_id:outro?null:adv,nome_advogado:outro?nomeExt.slice(0,120):nomeUsuario(adv),criado_por_id:S.meuId,ativo:true,frequencia_horas:12}).select('id').single();
    if(r.error){toast('Não foi possível incluir a OAB. Confira o advogado, o número e a UF e tente novamente. '+esc(motivoIntimacao(r.error)),'error');return;}
    document.getElementById('siOnNum').value='';if(outro)document.getElementById('siOnNome').value='';
    toast('OAB incluída. Buscando as intimações dos últimos 30 dias…','sucesso');
    await carregar();renderOabs();mudou();buscarAgora(r.data.id);
  }
  async function alternarOab(id){
    var o=S.oabs.filter(function(x){return x.id===id;})[0];if(!o)return;
    var r=await S.sb.from('monitoramento_config').update({ativo:!o.ativo,atualizado_em:new Date().toISOString()}).eq('id',id);
    if(r.error){toast('Não foi possível mudar o monitoramento da OAB. Clique novamente no botão de ativar ou pausar. '+esc(motivoIntimacao(r.error)),'error');return;}
    o.ativo=!o.ativo;renderOabs();
  }
  async function removerOab(id){
    var o=S.oabs.filter(function(x){return x.id===id;})[0];if(!o)return;
    if(!(await confirmar('Remover OAB','Parar de monitorar a OAB '+o.numero_oab+'/'+o.uf_oab+'? As intimações já buscadas continuam no sistema.','Remover')))return;
    var r=await S.sb.from('monitoramento_config').delete().eq('id',id);
    if(r.error){toast('Não foi possível remover a OAB monitorada. Confira a OAB e tente novamente. '+esc(motivoIntimacao(r.error)),'error');return;}
    S.oabs=S.oabs.filter(function(x){return x.id!==id;});renderOabs();mudou();
  }
  async function salvarHoras(h){
    var k=S.horas.indexOf(h);if(k===-1)S.horas.push(h);else S.horas.splice(k,1);
    S.horas.sort(function(a,b){return a-b;});renderOabs();
    var c=await S.sb.from('configuracoes_sistema').select('id,extra').limit(1).maybeSingle();
    if(c.error||!c.data){toast('Não foi possível carregar os horários de busca. Abra OABs monitoradas novamente antes de tentar salvar. '+esc(c.error?motivoIntimacao(c.error):'A configuração dos horários não apareceu na consulta.'),'error');return;}
    var r=await S.sb.from('configuracoes_sistema').update({extra:Object.assign({},c.data.extra||{},{monitoramento_horas:S.horas})}).eq('id',c.data.id);
    if(r.error)toast('Não foi possível salvar os horários de busca. Confira os horários e tente novamente. '+esc(motivoIntimacao(r.error)),'error');
    else toast(S.horas.length?'Busca automática '+S.horas.map(function(x){return (x===1?'à ':'às ')+x+'h';}).join(', ')+' todos os dias.':'Busca automática desligada. Use o botão de busca para consultar o CNJ.','sucesso');
  }
  async function buscarAgora(configId,btn){
    var txt=btn?btn.textContent:'';if(btn){btn.disabled=true;btn.textContent='Buscando no CNJ...';}
    try{
      var r=await S.sb.functions.invoke('monitoramento-djen',{body:{acao:'buscar',config_id:configId||null}});
      var d=r.data||{};
      if(r.error||!d.ok){toast('Não foi possível buscar as intimações no CNJ. Tente a busca novamente em OABs monitoradas. '+esc(d.mensagem||motivoIntimacao(r.error)),'error');return;}
      var novos=0,erros=[];(d.resultado||[]).forEach(function(x){if(x.erro)erros.push(x.oab+': '+x.erro);else novos+=x.novos||0;});
      toast(novos?novos+(novos===1?' intimação nova encontrada.':' intimações novas encontradas.'):'Nenhuma intimação nova.','sucesso');
      if(erros.length)toast((erros.length===1?'A busca falhou para uma OAB.':'A busca falhou para '+erros.length+' OABs.')+' Use Buscar na OAB correspondente para tentar novamente. '+esc(erros.join(' · ')),'error');
      await carregar();mudou();if(document.getElementById('siOabs').classList.contains('open'))renderOabs();
    }finally{if(btn){btn.disabled=false;btn.textContent=txt;}}
  }

  /* ---------- gráficos de rosca (T81) ---------- */
  var RAIO=40,CIRC=2*Math.PI*RAIO;
  function listaSem(chave){var s=S.f[chave];S.f[chave]='';var l=filtradas(true,true).filter(function(i){return !i.concluida;});S.f[chave]=s;return l;}
  function topo(mapa,max){
    var arr=Object.keys(mapa).map(function(k){return mapa[k];}).sort(function(a,b){return b.n-a.n||a.nome.localeCompare(b.nome,'pt-BR');});
    if(arr.length>max){var resto=arr.slice(max-1).reduce(function(s,x){return s+x.n;},0);arr=arr.slice(0,max-1);arr.push({nome:'Outros',n:resto,sem:true});}
    arr.forEach(function(x,k){if(!x.cor)x.cor='var(--g'+(k+1)+')';});
    return arr;
  }
  function dadosGraficos(){
    var h=hojeISO(),m;
    m={};listaSem('tribunal').forEach(function(i){var j=justicaDe(i);(m[j.chave]=m[j.chave]||{nome:j.sigla,v:j.chave,n:0}).n++;});
    var porTrib=topo(m,7);
    porTrib.forEach(function(item){item.nome=siglaExibida(item.nome);});
    m={};SITUACOES.forEach(function(s){m[s.chave]={nome:s.plural,v:s.chave,n:0,cor:corSituacao(s)};});
    listaSem('situacao').forEach(function(i){m[situacaoDe(i).chave].n++;});
    var porSit=Object.keys(m).map(function(k){return m[k];}).filter(function(x){return x.n>0;});
    var lAdv=listaSem('advogado');
    m={};lAdv.forEach(function(i){var ids=advogadosDe(i);if(!ids.length){(m['-']=m['-']||{nome:'Sem advogado',n:0,sem:true}).n++;return;}ids.forEach(function(id){(m[id]=m[id]||{nome:primeiroNome(id)||'—',v:id,n:0}).n++;});});
    var porAdv=topo(m,7);
    porAdv.forEach(function(item){if(item.nome==='—')item.nome='Nome não informado';});
    var l=filtradas(true,true).filter(function(i){return !i.concluida;}),pz={venc:0,hoje:0,vir:0,sug:0,sem:0};
    l.forEach(function(i){if(!i.prazo){if(semPrazoAberta(i)&&i._sug)pz.sug++;else pz.sem++;}else if(i.prazo<h)pz.venc++;else if(i.prazo===h)pz.hoje++;else pz.vir++;});
    var prazos=[{nome:'Vencidos',n:pz.venc,cor:'var(--g-venc)',sem:true},{nome:'Vencem hoje',n:pz.hoje,cor:'var(--g-hoje)',sem:true},{nome:'A vencer',n:pz.vir,cor:'var(--g-ok)',sem:true},{nome:'Sugerido (a confirmar)',n:pz.sug,cor:'var(--g3)',sem:true},{nome:'Sem prazo',n:pz.sem,cor:'var(--g-sem)',sem:true}].filter(function(x){return x.n>0;});
    return [{k:'tribunal',titulo:'Por tribunal',itens:porTrib,atual:S.f.tribunal},{k:'situacao',titulo:'Por situação',itens:porSit,atual:S.f.situacao},{k:'advogado',titulo:'Por advogado',itens:porAdv,atual:S.f.advogado,total:lAdv.length,dica:'Intimação com mais de um advogado conta para cada um'},{k:'prazos',titulo:'Prazos',itens:prazos,atual:''}];
  }
  function htmlRosca(g){
    var soma=g.itens.reduce(function(s,x){return s+x.n;},0),total=g.total!=null?g.total:soma,acc=0,folga=total>g.itens.length?2.2:0;
    var arcos=g.itens.map(function(x){
      var len=soma?x.n/soma*CIRC:0,vis=Math.max(0,len-(g.itens.length>1?folga:0)),clic=g.k!=='prazos'&&!x.sem&&x.v!=null;
      var s='<circle class="si-fatia'+(clic?'':' sem-clique')+(clic&&g.atual===x.v?' ativa':'')+'" cx="50" cy="50" r="'+RAIO+'" transform="rotate(-90 50 50)" style="stroke:'+esc(x.cor)+'" data-sg-cor="'+esc(x.cor)+'" data-sg-len="'+len.toFixed(3)+'" data-sg-acc="'+acc.toFixed(3)+'" data-sg-sep="'+(g.itens.length>1&&folga?1:0)+'" stroke-dasharray="'+vis.toFixed(2)+' '+(CIRC-vis).toFixed(2)+'" stroke-dashoffset="'+(-acc).toFixed(2)+'"'+(clic?' data-graf="'+g.k+'" data-v="'+esc(x.v)+'"':'')+'><title>'+esc(x.nome)+': '+x.n+'</title></circle>';
      acc+=len;return s;
    }).join('');
    var legenda=g.itens.map(function(x){
      var clic=g.k!=='prazos'&&!x.sem&&x.v!=null,cont='<i style="--c:'+esc(x.cor)+'"></i><span title="'+esc(x.nome)+'">'+esc(x.nome)+'</span><b>'+x.n+'</b>';
      return clic?'<button type="button" class="si-leg'+(g.atual===x.v?' ativa':'')+'" data-graf="'+g.k+'" data-v="'+esc(x.v)+'" aria-pressed="'+(g.atual===x.v)+'">'+cont+'</button>':'<div class="si-leg">'+cont+'</div>';
    }).join('')||'<div class="si-leg"><span style="color:var(--muted)">Nada aberto</span></div>';
    return '<div class="si-graf" data-g="'+g.k+'"'+(g.dica?' title="'+esc(g.dica)+'"':'')+'><h4>'+esc(g.titulo)+'</h4><div class="si-graf-corpo"><div class="si-rosca'+(g.atual?' filtrada':'')+'"><svg viewBox="0 0 100 100" role="img" aria-label="'+esc(g.titulo)+': '+total+' abertas"><circle class="trilho" cx="50" cy="50" r="'+RAIO+'"></circle>'+arcos+'</svg><div class="centro"><span class="n">'+total+'</span><small>abertas</small></div></div><div class="si-leg-lista">'+legenda+'</div></div></div>';
  }
  function contarRosca(el,alvo){
    if(!alvo||(window.matchMedia&&(window.sagaMq?sagaMq():{matches:false,addEventListener:function(){}}).matches)){el.textContent=alvo;return;}
    var ini=null;el.textContent='0';
    function passo(ts){if(ini===null)ini=ts;var k=Math.min(1,(ts-ini)/600),e=1-Math.pow(1-k,3);el.textContent=Math.round(alvo*e);if(k<1)requestAnimationFrame(passo);}
    requestAnimationFrame(passo);
  }
  // 19/11 (Dr. Victor): acabamento, formato e cores escolhidos em Preferências > Gráficos (sagaGraficos, saga_guard.js)
  function pintarRoscasIntim(el){
    if(!el||!window.sagaGraficos||!sagaGraficos.anel)return;
    el.querySelectorAll('.si-fatia[data-sg-cor]').forEach(function(c){
      sagaGraficos.anel(c,{cor:c.dataset.sgCor,len:+c.dataset.sgLen,acc:+c.dataset.sgAcc,circ:CIRC,r:RAIO,separar:c.dataset.sgSep==='1',ref:c.closest('.si-graf')});
    });
  }
  document.addEventListener('saga-graficos-mudou',function(){document.querySelectorAll('.si-graficos').forEach(pintarRoscasIntim);});
  function renderGraficos(el){
    if(!el)return;
    var gs=dadosGraficos();
    el.className='si-graficos';
    el.innerHTML=gs.map(htmlRosca).join('');
    pintarRoscasIntim(el);
    S.sigGraf=S.sigGraf||{};
    var reduz=window.matchMedia&&(window.sagaMq?sagaMq():{matches:false,addEventListener:function(){}}).matches;
    gs.forEach(function(g){
      var card=el.querySelector('[data-g="'+g.k+'"]'),sig=JSON.stringify(g.itens.map(function(x){return [x.nome,x.n];}));
      if(S.sigGraf[g.k]===sig)return;          // só anima quando os números mudaram
      S.sigGraf[g.k]=sig;
      var n=card.querySelector('.centro .n');if(n)contarRosca(n,Number(n.textContent));
      if(reduz)return;
      card.querySelectorAll('.si-fatia').forEach(function(c,k){
        if(!c.animate)return;var d=c.getAttribute('stroke-dasharray').split(' ');
        c.animate([{strokeDasharray:'0 '+CIRC},{strokeDasharray:d[0]+' '+d[1]}],{duration:650,delay:k*60,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
      });
    });
    el.onclick=function(e){
      var a=e.target.closest('[data-graf]:not(html)');if(!a)return;
      var k=a.dataset.graf,v=a.dataset.v;S.f[k]=S.f[k]===v?'':v;
      if(k==='tribunal'){S.f.regiao='';S.f.orgao='';}
      guardarFiltros();mudou();
    };
  }
  function contagens(){
    var l=S.itens.filter(function(i){return !i.concluida;}),h=hojeISO();
    return {abertas:l.length,hoje:S.itens.filter(function(i){return ehDeHoje(i,h);}).length,
      atrasadas:l.filter(function(i){return i.prazo&&i.prazo<h;}).length,vencendo:l.filter(vencendo).length,triErro:S.triErro||'',semProcesso:l.filter(function(i){return !i.processo_id;}).length};
  }

  // 12/11 (Dr. Victor: "a intimação não aparece"): quantas intimações ABERTAS os filtros escondem agora
  function escondidasPorFiltro(){
    var abertas=S.itens.filter(function(i){return !i.concluida;});
    var vis={};filtradas(false,false).forEach(function(i){vis[i.id]=1;});
    var fora=abertas.filter(function(i){return !vis[i.id];});
    var f=S.f,motivos=[];
    if(f.faixa)motivos.push('o número do topo escolhido');
    if(f.periodo&&f.periodo!=='tudo')motivos.push('o período');
    if(f.situacao)motivos.push('a situação');
    if(f.triagem)motivos.push('a triagem');
    if(f.advogado)motivos.push('o advogado/responsável');
    if(f.ramo||f.tribunal||f.regiao||f.orgao)motivos.push('a justiça/tribunal');
    if(f.oab)motivos.push('a OAB/origem');
    if(f.busca)motivos.push('a busca');
    if(f.processo)motivos.push('o processo');
    if(f.conclusao==='concluidas')motivos.push('"só concluídas"');
    if(Object.keys(S.novasTribunais).some(function(k){return S.novasTribunais[k];}))motivos.push('"Só as novas"');
    return {qtd:fora.length,motivos:motivos};
  }
  function limparTodosFiltros(){S.f.faixa='';S.f.situacao='';S.f.periodo='tudo';S.f.conclusao='abertas';S.novasTribunais={};['ramo','tribunal','regiao','orgao','advogado','oab','busca','triagem'].forEach(function(k){S.f[k]='';});S.f.processo=null;guardarFiltros();mudou();}
  // Chegou intimação nova depois que a tela abriu? (a tela não se redesenha sozinha para não atrapalhar quem está mexendo)
  async function novasDesdeCarga(){
    if(!S.sb||!S.itens)return 0;
    var ult='';S.itens.forEach(function(i){if(i.capturado_em&&i.capturado_em>ult)ult=i.capturado_em;});
    if(!ult)return 0;
    var r=await S.sb.from('intimacoes').select('id',{count:'exact',head:true}).gt('capturado_em',ult).is('repetida_de',null);
    if(r.error)throw r.error;
    return r.count||0;
  }

  // 17/11 (Dr. Victor): ao VOLTAR para a tela (botão do mouse, seta do navegador) os filtros voltam como estavam (SagaVolta)
  function estadoFiltros(){return JSON.parse(JSON.stringify(S.f));}
  function voltarFiltros(f){if(!f||typeof f!=='object')return;Object.keys(S.f).forEach(function(k){if(f[k]!==undefined)S.f[k]=f[k];});guardarFiltros();}
  global.SagaIntimacoes={temDadosGraficos:function(){return dadosGraficos().some(function(g){return g.itens.some(function(x){return x.n>0;});});},estadoFiltros:estadoFiltros,voltarFiltros:voltarFiltros,escondidasPorFiltro:escondidasPorFiltro,limparTodosFiltros:limparTodosFiltros,novasDesdeCarga:novasDesdeCarga,iniciar:iniciar,carregar:carregar,montarFiltros:montarFiltros,renderQuadro:renderQuadro,renderLista:renderLista,renderGraficos:renderGraficos,
    injetarNoKanbanTarefas:injetarNoKanbanTarefas,abrir:abrir,contagens:contagens,justicaDe:justicaDe,
    faixa:function(){return S.f.faixa||'';},
    // 31/12 (Intimações no jeito novo, saga_intimacoes_palco.js): só leitura, para o quadro do alto
    palcoItens:function(){var h=hojeISO();return (S.itens||[]).map(function(i){var t=triDe(i),j=justicaDe(i);return {id:i.id,concluida:!!i.concluida,prazo:prazoEfetivo(i),sugerido:!i.prazo&&!(t&&t.prazo)&&!!(i._sug&&i._sug.vencimento),dias_uteis:t&&t.dias_uteis!=null?t.dias_uteis:null,vencendo:vencendo(i),hoje:ehDeHoje(i,h),chegou:i.capturado_em||'',nova:situacaoDe(i).chave==='nova',sigla:siglaExibida(j.sigla),cnj:cnj(i),cliente:clienteDe(i)||partesAtivas(i)||'',ato:resumoCurto(i.resumo||i.tipo_documento||i.tipo_comunicacao||'Intimação'),fora:!i.processo_id};});},definirFaixa:function(k){S.f.faixa=S.f.faixa===k?'':(k||'');mudou();},
    filtrarProcesso:function(id){S.f.processo=id||null;},filtrarTribunal:function(t){S.f.tribunal=t||'';},pronto:function(){return S.carregado;},erroLeitura:function(){return S.erroLeitura;}};
})(window);
