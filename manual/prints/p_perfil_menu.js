/* Print do menu de várias escolhas (cargo) em Clientes por perfil (dados inventados). */
const {tirar,fecha}=require('./base');
const CARGOS=[{v:'agente administrativo',nome:'Agente Administrativo',n:41},{v:'analista tributario',nome:'Analista Tributário',n:12},{v:'auditor fiscal da receita federal',nome:'Auditor-Fiscal da Receita Federal',n:27},{v:'professor',nome:'Professor',n:63},{v:'tecnico em enfermagem',nome:'Técnico em Enfermagem',n:8},{v:'tecnico administrativo',nome:'Técnico Administrativo',n:19},{v:'tecnico do seguro social',nome:'Técnico do Seguro Social',n:22}];
const OPC={com_perfil:120,total_pessoas:300,situacao_funcional:[{v:'ativo',nome:'Ativo',n:50,id:'s1'},{v:'aposentado',nome:'Aposentado',n:60,id:'s2'}],orgao:[{v:'ufal',nome:'UFAL',n:30},{v:'inss',nome:'INSS',n:22}],cargo:CARGOS,uf:[{v:'AL',n:200},{v:'PE',n:30}],teses:[{id:'11111111-1111-4111-8111-111111111111',nome:'PSS',n:90}]};
(async()=>{
 await tirar({tela:'clientes_perfil.html',arquivo:'perfil_menu_varios',espera:3000,altura:1000,
  rpc:{clientes_perfil_opcoes:OPC,eh_admin_sistema:true,exportacao_posso:true,clientes_perfil_buscar:{total:2,linhas:[{pessoa_id:'pe1',nome:'Maria Exemplo da Silva',cpf:'00000000191',perfil:{situacao_funcional:'aposentado',orgao:'UFAL',cargo:'Técnico Administrativo'},processos:[]},{pessoa_id:'pe2',nome:'João Inventado Souza',cpf:'00000000272',perfil:{situacao_funcional:'aposentado',orgao:'INSS',cargo:'Técnico do Seguro Social'},processos:[]}]}},
  antes:async p=>{await p.waitForSelector('#mmCargo .mm-btn',{timeout:15000});await p.click('#mmCargo .mm-btn');await p.waitForTimeout(300);
   await p.fill('#mmCargo .mm-busca','tecnico');await p.waitForTimeout(250);
   await p.click('#mmCargo .mm-op:has-text("Técnico Administrativo")');await p.waitForTimeout(400);
   await p.click('#mmCargo .mm-op:has-text("Técnico do Seguro Social")');await p.waitForTimeout(400);
   await p.evaluate(()=>{const e=document.getElementById('mmCargo');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-200);});await p.waitForTimeout(300);},
  marcas:[{sel:'#mmCargo .mm-btn',lado:'canto-esq'},{sel:'#mmCargo .mm-busca',lado:'canto'},{sel:'#mmCargo .mm-lista',lado:'esquerda',dist:50}]});
 await fecha();})();
