/* Print dos filtros de carreira, cargo e salário na Base única (dados inventados). */
const {tirar,fecha}=require('./base');
const V=o=>Object.assign({lista:'ativo',ente:'União',esfera:'federal',cargo:'MEDICO',orgao:'Ministério da Saúde',no_portal:true,valor:21500.5,tipo:'bruto',mes:202611},o);
const OPC={pronta:true,carreiras:[['pf','Polícia Federal',11783],['prf','Polícia Rodoviária Federal',11760],['receita','Receita Federal',9120],['medicos','Médicos e peritos médicos',11118],['professores','Professores',7628]].map(x=>({v:'c:'+x[0],nome:x[1],n:x[2]})),
 cargos:[['MEDICO',1980],['PROFESSOR DO MAGISTERIO SUPERIOR',1210]].map(x=>({v:'='+x[0],nome:x[0],n:x[1]}))};
const L=[{id:1,nome:'Maria Exemplo da Silva',doc:'***.111.222-**',uf:'AL',selos:[],situacao:'ativo',cargos:[V({})]},
 {id:2,nome:'João Inventado Souza',doc:'***.333.444-**',uf:'PE',selos:[],situacao:'ativo',cargos:[V({cargo:'PERITO MEDICO FEDERAL',orgao:'Ministério da Previdência Social',valor:24845.01})]},
 {id:3,nome:'Ana Fictícia Lima',doc:'***.555.666-**',uf:'AL',selos:[],situacao:'sem_portal',cargos:[V({ente:'Município de Maceió',esfera:'municipal',orgao:'Secretaria Municipal de Saúde',valor:20120.4,mes:202605})]}];
(async()=>{
 await tirar({tela:'teses.html?aba=base-unica',arquivo:'base_filtros_cargo',espera:3000,altura:1000,
  rpc:{eh_admin_sistema:true,base_painel:{totais:{},situacoes:{},fontes:[],rodada:{ok:true,inicio:'2026-12-25T07:15:00Z',fim:'2026-12-25T07:16:00Z',situacao:'ok'}},base_cargos_opcoes:OPC,base_buscar:{total:3,linhas:L}},
  antes:async p=>{await p.waitForSelector('#aba-base-unica [data-parte="pessoas"]',{timeout:15000});await p.click('#aba-base-unica [data-parte="pessoas"]');
   await p.waitForSelector('#buCs .mm-btn',{timeout:15000});await p.selectOption('#buSit','ativo');await p.selectOption('#buFaixa','4');await p.waitForTimeout(500);
   await p.click('#buCs .mm-btn');await p.waitForTimeout(300);await p.click('#buCs .mm-op:has-text("Médicos")');await p.waitForTimeout(600);
   await p.evaluate(()=>{const e=document.getElementById('buTexto');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-170);});await p.waitForTimeout(400);},
  marcas:[{sel:'#buCs .mm-btn',lado:'canto-esq'},{sel:'#buCs .mm-lista',lado:'esquerda',dist:50},{sel:'#buFaixa',lado:'canto'},{sel:'#buSit',lado:'canto'}]});
 await fecha();})();
