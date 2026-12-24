/* Prints do Manual: planilhas do Jurídico e da Captação no CLARO (Azul), com o cabeçalho e o zebrado nos tons da cor do tema (23/12/2026).
   Sistema SIMULADO, dados INVENTADOS. Uso: node manual/prints/p_planilhas.js [juridico|captacao]  (SAIDA=<pasta> grava .png de conferência) */
'use strict';
const path=require('path');const RAIZ=path.resolve(__dirname,'..','..');
const NOMES=['Nair Esboço Braga','Ivo Fictício Sales','Rita Modelo Prado','Hugo Simulado Lins','Carla Teste Nunes','Marta Exemplo Leal','Lúcia Amostra Dias','Paulo Demo Freitas','Sônia Faz de Conta','Otávio Rascunho Paz','Beatriz Ensaio Mota','Gil Protótipo Ramos','Vera Inventada Luz','Caio Hipotético Sá'];
const STJ=[{id:'s1',nome:'Protocolado',fase:'juridico',ordem:1,ativo:true,cor:'#3fb98a'},{id:'s2',nome:'Documentação Recebida',fase:'juridico',ordem:2,ativo:true,cor:'#4b8af5'},{id:'s3',nome:'Em análise',fase:'juridico',ordem:3,ativo:true,cor:'#e0a93b'}];
const STC=[['Não iniciado','#8a94a6','Iniciado'],['Localizando','#e0a93b','Iniciado'],['Em contato','#4b8af5','Contactado'],['Conversando','#3fb98a','Contactado'],['Documentação pedida','#8b5cf6','Contactado']].map((s,i)=>({id:'c'+i,nome:s[0],cor:s[1],etapa:s[2],fase:'captacao',ordem:i+1,ativo:true}));
const cnj=n=>{const N=String(n).padStart(7,'0'),R='20264058000';const dv=98-Number(BigInt(N+R+'00')%97n);return N+String(dv).padStart(2,'0')+R;};
const EQ=[{id:'p1',nome_completo:'Victor Teste',ativo:true,tem_login:true},{id:'p2',nome_completo:'Helena Simulada',ativo:true,tem_login:true},{id:'p3',nome_completo:'Marcos Exemplo',ativo:true,tem_login:true}];
function dados(fase){
 const cols=fase==='juridico'
  ?[['Código','processo.codigo'],['Cliente','pessoa.nome'],['Número do processo','processo.numero'],['Situação','processo.status'],['Tese','processo.tese'],['Valor da causa','processo.valor_causa','moeda']]
  :[['Código','processo.codigo'],['Cliente','pessoa.nome'],['UF','pessoa.uf'],['Etapa do funil','processo.status'],['Captador','processo.captador'],['Captador anterior (planilha)',null],['Tese','processo.tese']];
 global.TABELA_EXTRA=function(t){
  if(t==='lista_colunas')return cols.map((c,i)=>({id:'k'+i,nome:c[0],tipo:c[2]||'texto',escopo:fase,campo_sistema:c[1],ordem:i+1,ordem_captacao:i+1,ativo:true,opcoes:null}));
  if(t==='status_funil')return fase==='juridico'?STJ:STC;
  if(t==='usuarios')return EQ;
  if(t==='teses')return [{id:'t1',nome:'PSS sobre precatórios',sigla:'PSS',ativo:true}];
  if(t==='processos')return NOMES.map((n,i)=>{const st=fase==='juridico'?STJ[i%3]:STC[i%5];
   return {id:'pr'+i,codigo:'VMM-0'+(9201+i)+'-PSS',fase,area_direito_id:null,numero_processo_cnj:fase==='juridico'?cnj(1001881-i*137):null,
    tese_id:'t1',status_id:st.id,status:st,pessoa_id:'pe'+i,responsavel_id:'p1',captador_id:fase==='captacao'?['p2','p3',null][i%3]:null,valor_causa:29810-i*1370,data_inicio:'2026-0'+(1+i%9)+'-1'+(i%9),
    campos:fase==='captacao'&&i%3===2?{k5:['Fulana (planilha)','Beltrano (planilha)'][i%2]}:{},excluido_logico:false,criado_em:'2026-01-'+String(23-i).padStart(2,'0'),
    pessoa:{id:'pe'+i,nome_completo:n,uf:'AL',codigo:'VMM-0'+(9201+i)},tese:{id:'t1',nome:'PSS sobre precatórios',sigla:'PSS'}};}).reverse();
  return null;};
}
function MARCAR(marcas){const L='#e8590c';marcas.forEach((m,i)=>{let r;
 if(m.sel==='@barra'){const b=(window.__mkBarra||[]).map(x=>x.getBoundingClientRect());if(!b.length){console.warn('sem barra');return;}const L0=Math.min(...b.map(x=>x.left)),R0=Math.max(...b.map(x=>x.right)),T0=Math.min(...b.map(x=>x.top)),B0=Math.max(...b.map(x=>x.bottom));r={left:L0,top:T0,width:R0-L0,height:B0-T0};}
 else{const el=document.querySelector(m.sel);if(!el){console.warn('sem '+m.sel);return;}r=el.getBoundingClientRect();}
 const pd=5;if(m.dentro){const w=document.querySelector(m.dentro).getBoundingClientRect();const L0=Math.max(r.left,w.left),R0=Math.min(r.right,w.right);r={left:L0,top:r.top,width:R0-L0,height:r.height};}
 const box=document.createElement('div');Object.assign(box.style,{position:'fixed',left:(r.left-pd)+'px',top:(r.top-pd)+'px',width:(r.width+2*pd)+'px',height:(r.height+2*pd)+'px',border:'3px solid '+L,borderRadius:'10px',zIndex:2147483000,pointerEvents:'none',boxSizing:'border-box'});document.documentElement.appendChild(box);
 let bx,by;if(m.lado==='esquerda'){bx=r.left-pd-34;by=r.top+r.height/2;}else{bx=r.left+r.width/2;by=r.top-pd-24;}
 const c=document.createElement('div');c.textContent=String(i+1);Object.assign(c.style,{position:'fixed',left:(bx-16)+'px',top:(by-16)+'px',width:'32px',height:'32px',borderRadius:'50%',background:L,color:'#fff',font:'700 17px/32px Montserrat,Arial,sans-serif',textAlign:'center',border:'2px solid #fff',boxShadow:'0 2px 6px rgba(0,0,0,.35)',zIndex:2147483002,pointerEvents:'none',boxSizing:'content-box'});document.documentElement.appendChild(c);});}
async function tirar(fase){
 dados(fase);const M=require(RAIZ+'/ferramentas/prints_aparencia.js');const {chromium}=require('playwright');
 M.PERFIL.preferencias={cor:'azul'};M.PERFIL.tema='light';
 const srv=await M.servidor(),base='http://127.0.0.1:'+srv.address().port+'/';const nav=await chromium.launch();
 const ctx=await nav.newContext({viewport:{width:1440,height:fase==='juridico'?900:1250},deviceScaleFactor:1.25});
 await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**',M.banco);
 await ctx.addInitScript(M.preparo(),{sessao:M.SESSAO,uid:M.UID,cor:'azul',claro:true,foto:null,letra:null,agora:Date.now()});
 await ctx.addInitScript(()=>{try{localStorage.setItem('saga-painel-acomp-oculto','1');}catch(e){}});
 const pg=await ctx.newPage();const erros=[];pg.on('pageerror',e=>erros.push(String(e.message).slice(0,160)));
 await pg.goto(base+'lista_processos_padrao_metalico.html?fase='+fase);await pg.waitForSelector('#listaView .sp-tabela tbody tr',{timeout:20000});await pg.waitForTimeout(1800);
 let marcas;
 if(fase==='juridico'){
  await pg.evaluate(()=>{const g=document.querySelector('button.sp-pill[data-protocolo="sim"]');window.scrollTo(0,g.getBoundingClientRect().top+scrollY-340);});
  marcas=[{sel:'button.sp-pill[data-protocolo="sim"]'},{sel:'button.sp-pill[data-protocolo="nao"]'},{sel:'button.sp-pill[data-protocolo="encerrado"]'},{sel:'button.sp-pill[data-protocolo="sacado"]'},{sel:'#listaView .sp-tabela thead tr',dentro:'#listaView .tabela-wrap',lado:'esquerda'}];
 }else{
  const caixas=await pg.$$('#listaView .sp-tabela tbody input[type=checkbox]');if(caixas[1])await caixas[1].click();if(caixas[2])await caixas[2].click();await pg.waitForTimeout(600);
  await pg.evaluate(()=>{const g=document.querySelector('#graficosProcessos');window.scrollTo(0,g.getBoundingClientRect().top+scrollY-100);});
  await pg.waitForTimeout(400);
  await pg.evaluate(()=>{const g=document.getElementById('graficosProcessos');const c=g&&g.children[g.children.length-1];if(c)c.id='mkCaptador';
   const th=[...document.querySelectorAll('#listaView .sp-tabela thead th')];const a=th.find(t=>/Captador anterior/i.test(t.textContent));if(a)a.id='mkAnterior';if(th[0])th[0].id='mkTodos';
   const busca=[...document.querySelectorAll('input[placeholder^="Buscar por nome"]')].find(x=>x.offsetParent);if(busca)busca.id='mkBusca';
   window.__mkBarra=[...document.querySelectorAll('button')].filter(x=>/^(Alterar|Exportar marcados)/.test(x.textContent.trim())&&x.offsetParent);});
  marcas=[{sel:'#mkCaptador',lado:'esquerda'},{sel:'#mkBusca'},{sel:'button[data-semcap]'},{sel:'@barra'},{sel:'#mkAnterior'},{sel:'#mkTodos',lado:'esquerda'}];
 }
 await pg.waitForTimeout(700);
 await pg.evaluate(MARCAR,marcas);
 const saida=process.env.SAIDA?path.join(process.env.SAIDA,fase+'.png'):path.join(RAIZ,'manual/img',fase==='juridico'?'juridico.jpg':'captacao_lista.jpg');
 await pg.screenshot(saida.endsWith('.png')?{path:saida}:{path:saida,type:'jpeg',quality:82});
 if(erros.length)console.log('erros:',erros);console.log('ok',saida);await nav.close();srv.close();}
(async()=>{const q=process.argv[2];for(const f of q?[q]:['juridico','captacao'])await tirar(f);})();
