const {tirar,fecha}=require('./base');const D=require('./dados_aprovar');
const hoje=new Date();const dia=n=>new Date(hoje.getTime()+n*86400000).toISOString().slice(0,10);
const USO={config:{cotacao_usd:5.40,limite_dia_tokens:12e6,limite_semana_tokens:70e6,pode_editar:true,precos:{}},
 totais:{tokens:48.2e6,rodadas:118,custo_usd:42.02,saida:0.9e6,cache_lido:41.5e6,cache_gravado:4.1e6,entrada:1.7e6},hoje:{tokens:6.1e6,rodadas:14,custo_usd:5.1},semana:{tokens:48.2e6,rodadas:118,custo_usd:42.02},
 por_dia:[-6,-5,-4,-3,-2,-1,0].map((n,i)=>({dia:dia(n),luisa:[5.1,4.2,6.0,3.9,4.8,5.5,3.2][i]*1e6,renata:[2.2,3.9,2.5,4.1,3.0,2.6,2.9][i]*1e6})),
 por_rotina:[{agente:'luisa',rotina:'triagem',modelo_atual:'claude-sonnet-5-5',modelos:{'claude-sonnet-5-5':40,'claude-opus-5-5':22},rodadas:62,tokens:24.1e6,media_tokens:0.39e6,custo_usd:23.16},
  {agente:'renata',rotina:'renata',modelo_atual:'claude-sonnet-5-5',modelos:{'claude-sonnet-5-5':56},rodadas:56,tokens:24.1e6,media_tokens:0.43e6,custo_usd:18.86}],
 por_agente:[{agente:'luisa',tokens:24.1e6},{agente:'renata',tokens:24.1e6}],
 mais_caras:[{inicio:new Date(hoje.getTime()-86400000).toISOString(),agente:'luisa',rotina:'triagem',modelo:'claude-opus-5-5',gatilho:'agendada',itens_lidos:31,entregas:6,tokens:1.4e6,custo_usd:1.92}],
 ultima_coleta:new Date(hoje.getTime()-40*60000).toISOString(),janela:{status:'allowed',visto_em:new Date(hoje.getTime()-40*60000).toISOString(),renova_em:new Date(hoje.getTime()+3*3600000).toISOString()}};
const R=Object.assign({},D.rpc,{agentes_uso_painel:USO,agentes_uso_lista:{linhas:[],total:0}});
const Z=Object.assign({},D,{rpc:R,altura:1000});
(async()=>{
 // 1) lista por caso
 await tirar(Object.assign({},Z,{tela:'agentes_aprovar.html',arquivo:'agentes_aprovar',ls:{'saga-aprovar-graficos-ocultos':'1'},
  marcas:[{sel:'.cx-n1',lado:'canto-esq'},{sel:'.cx-visoes',lado:'canto'},{sel:'[data-cx-bloco="pr1"]',lado:'canto-esq'},{sel:'#cxTopo',lado:'baixo',dist:36}]}));
 // 2) caso aberto (cartão que expande)
 await tirar(Object.assign({},Z,{tela:'agentes_aprovar.html',arquivo:'agentes_caso',ls:{'saga-aprovar-graficos-ocultos':'1'},altura:1150,
  antes:async p=>{await p.click('[data-cx-caso="pr1"]');await p.waitForTimeout(900);await p.evaluate(()=>{const e=document.querySelector('[data-cx-bloco="pr1"]');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-90);});await p.waitForTimeout(400);},
  marcas:[{sel:'[data-cx-bloco="pr1"] .cx-trilha',lado:'canto'},{sel:'[data-cx-bloco="pr1"] .cx-cx.agora .cx-cxcab h3',lado:'canto'},{sel:'[data-cx-bloco="pr1"] [data-texto]',lado:'canto-esq'},{sel:'[data-cx-bloco="pr1"] .cx-cx.agora .acoes',lado:'canto'}]}));
 // 3) Pedir às agentes
 await tirar(Object.assign({},Z,{tela:'agentes_aprovar.html',arquivo:'agentes_pedir',ls:{'saga-aprovar-graficos-ocultos':'1'},
  antes:async p=>{await p.click('[data-cx-acao="pedir"]');await p.waitForTimeout(1200);},
  marcas:[{sel:'#agpAg',lado:'direita',dist:50},{sel:'#agpTipo',lado:'direita',dist:50},{sel:'#agpBusca',lado:'canto'},{sel:'#agpAgoraBox',lado:'canto-esq'}]}));
 // 4) Uso das agentes
 await tirar(Object.assign({},Z,{tela:'agentes_aprovar.html?uso=1',arquivo:'agentes_uso',ls:{'saga-aprovar-graficos-ocultos':'1'},espera:3500,
  marcas:[{sel:"//button[normalize-space()='30 dias']/..",lado:'canto'},{sel:'.au-kpis',lado:'canto-esq'},{sel:'#auRoscas',lado:'canto-esq'}]}));
 await fecha();})();
