/* Prints de marcar pessoas na Base única e distribuir para a Captação (dados inventados). */
const {tirar,fecha}=require('./base');
const V=o=>Object.assign({lista:'ativo',ente:'União',esfera:'federal',cargo:'AUDITOR FISCAL DA RECEITA FEDERAL',orgao:'Ministério da Fazenda',no_portal:true,valor:31240.7,tipo:'bruto',mes:202611},o);
const N=[['Maria Exemplo da Silva','***.111.222-**','PE',{}],['Clara Simulada Nunes','***.999.000-**','CE',{valor:30110}],['Pedro Modelo Rocha','***.777.888-**','BA',{lista:'aposentado',valor:29980.4}],['João Inventado Souza','***.333.444-**','AL',{lista:'aposentado',valor:28410}]];
const L=N.map((x,i)=>({id:i+1,nome:x[0],doc:x[1],uf:x[2],selos:[],cargos:[V(x[3])]})),T='11111111-1111-4111-8111-111111111111';
const rpc={eh_admin_sistema:true,base_painel:{totais:{},situacoes:{},fontes:[],rodada:{ok:true,inicio:'2026-12-25T07:15:00Z',fim:'2026-12-25T07:16:00Z',situacao:'ok'}},
 base_cargos_opcoes:{pronta:true,carreiras:[{v:'c:receita',nome:'Receita Federal',n:38424}],cargos:[]},base_buscar:{total:34047,linhas:L,ids:Array.from({length:50},(_,i)=>i+1)},
 base_distribuir_opcoes:{teses:[{id:T,nome:'PSS',sigla:'PSS'}],ultimas:[],equipe:[['a','Helena Inventada Lima',212],['b','Carla Fictícia Souza',187],['c','Bruna Exemplo Dias',95]].map(x=>({id:x[0],nome:x[1],abertas:x[2],cap:true}))},
 base_distribuir:{marcadas:50,aptas:48,pedidas:40,vao:40,com_ficha:0,sem_cpf:46,fora:[{motivo:'Já tem essa tese',n:2,nomes:['Rui Hipotético Alves','Ana Fictícia Lima']}]}};
const prep=async p=>{await p.waitForSelector('#aba-base-unica [data-parte="pessoas"]',{timeout:15000});await p.click('#aba-base-unica [data-parte="pessoas"]');
 await p.waitForSelector('#buTese optgroup',{state:'attached',timeout:15000});await p.selectOption('#buVinc','nao');await p.selectOption('#buTese','nao_tem:'+T);await p.selectOption('#buOrdem','salario');await p.waitForTimeout(800);
 await p.click('#buMarcar');await p.waitForTimeout(600);await p.evaluate(()=>{const e=document.getElementById('buTexto');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-150);});await p.waitForTimeout(400);};
(async()=>{
 await tirar({tela:'teses.html?aba=base-unica',arquivo:'base_distribuir_lista',espera:3000,altura:900,rpc,antes:prep,
  marcas:[{sel:'#buVinc',lado:'canto-esq'},{sel:'#buTese',lado:'canto'},{sel:'.bu-prim',lado:'canto-esq'},{sel:'#buDist',lado:'canto'}]});
 await tirar({tela:'teses.html?aba=base-unica',arquivo:'base_distribuir_janela',espera:3000,altura:900,rpc,antes:async p=>{await prep(p);await p.click('#buDist');await p.waitForSelector('#bdq_a');
  await p.fill('#bdq_a','10');await p.fill('#bdq_b','10');await p.fill('#bdq_c','20');await p.waitForTimeout(900);await p.evaluate(()=>document.activeElement.blur());},
  marcas:[{sel:'#moDistBase .bd-duas',lado:'canto'},{sel:'#bdEquipe',lado:'canto'},{sel:'#bdResumo',lado:'canto'},{sel:'#bdIr',lado:'canto'}]});
 await fecha();})();
