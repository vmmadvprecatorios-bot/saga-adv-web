/* Print das Habilitações no Mapa dos servidores (dados inventados). */
const {tirar,fecha}=require('./base');
const A=(id,numero,o)=>Object.assign({id,numero,tribunal:'TRF5',classe:'CUMPRIMENTO DE SENTENÇA CONTRA A FAZENDA PÚBLICA',orgao:'1ª Vara Federal',data:'2026-09-14',link:'https://exemplo.invalid/publicacao',trecho:'Trecho de exemplo.',autores:1,publicacoes:3,nivel:'seguro',requisitorio:'sem_sinal',motivo:'Os 6 dígitos do CPF aparecem no texto da publicação.',credito:true},o||{});
const L=[{id:1,nome:'João Inventado Souza',cpf6:'333444',motivo:'servidor_faleceu',mes:202508,orgao:'Departamento de Polícia Federal',cargo:'AGENTE DE POLICIA FEDERAL',grupo:'pf',teses:['GOE'],homonimos:0,situacao:'feito',pensionistas:[{nome:'Maria Exemplo Souza',tipo:'Cônjuge',inicio:'2025-08-10',no_portal:true}],achados:[A(1,'00000010120204058000',{habilitacao:true})]},
 {id:2,nome:'Ana Fictícia Lima',cpf6:'555666',motivo:'pensionista',mes:202603,orgao:'Ministério da Saúde',homonimos:2,situacao:'feito',pensionistas:[],achados:[A(2,'00000020120204058000',{nivel:'conferir',motivo:'Nome comum (há outras pessoas com o mesmo nome): confira o CPF nos autos.'})]}];
(async()=>{
 await tirar({tela:'teses.html?aba=mapa',arquivo:'mapa_habilitacoes',espera:3000,altura:1100,
  rpc:{eh_admin_sistema:true,siape_mapa_painel:{preparado:{},preparado_em:'2026-12-25T07:00:00Z',pessoas:{},orgaos:[],ufs:[],oportunidades:{},config:{},cargas:[],finalidade:'identificar oportunidades e clientes com dados públicos do Portal da Transparência.'},
   hab_painel:{total:2,linhas:L,numeros:{pessoas:48210,clientes:1420,servidor_faleceu:21000,pensionista:13600,aposentado_saiu:13610,buscadas:960,fila:47250,conferir:2,seguros:1,confirmados:0},robo:{ativo:true,ultima:'2026-12-25T08:52:00Z',noite:960}}},
  antes:async p=>{await p.waitForSelector('#msPartes [data-parte="habilitacoes"]',{timeout:15000});await p.click('#msPartes [data-parte="habilitacoes"]');await p.waitForSelector('.hab-card',{timeout:15000});await p.waitForTimeout(600);
   await p.evaluate(()=>{const e=document.getElementById('habNums');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-190);});await p.waitForTimeout(400);},
  marcas:[{sel:'#habNums .ms-num',lado:'canto-esq'},{sel:'#habVer',lado:'canto'},{sel:'#habMotivo',lado:'canto'},{sel:'.hab-proc .hab-num',lado:'canto'},{sel:'.hab-botoes',lado:'canto'}]});
 await fecha();})();
