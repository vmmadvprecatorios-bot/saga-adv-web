/* Print da tela de Intimações com a linha "Triagem" no cartão (dados inventados). */
const {tirar,fecha}=require('./base');
const d=n=>new Date(Date.now()+n*86400000).toISOString();
const mk=(id,num,parte,orgao,tipo,dias,txt)=>({id,fonte:'djen',data_disponibilizacao:d(dias).slice(0,10),tribunal:'TRF5',orgao,classe:'CUMPRIMENTO DE SENTENÇA',tipo_comunicacao:'Intimação',tipo_documento:tipo,numero_processo:num.replace(/\D/g,''),numero_processo_mascara:num,partes:[{nome:parte,polo:'A'},{nome:'UNIÃO FEDERAL',polo:'P'}],advogados:[],resumo:null,link:null,processo_id:'pr'+id,situacao:'nova',concluida:false,historica:false,capturado_em:d(dias),texto:txt,prazo:null});
const I=[mk('1','0800123-45.2023.4.05.8000','MARIA EXEMPLO DA SILVA','99ª Vara Federal de Alagoas','Decisão',-1,'DECISÃO. Homologo os cálculos. Intime-se a parte exequente para, no prazo de 15 (quinze) dias úteis, manifestar-se.'),
 mk('2','0801234-11.2022.4.05.8000','JOÃO INVENTADO SOUZA','98ª Vara Federal de Alagoas','Despacho',-3,'DESPACHO. Vista à parte autora sobre os cálculos da União pelo prazo de 5 dias.'),
 mk('3','0805555-12.2021.4.05.8000','ANA FICTÍCIA ROCHA','97ª Vara Federal de Alagoas','Ato ordinatório',0,'ATO ORDINATÓRIO. Fica a parte intimada da expedição do requisitório.')];
const fut=n=>new Date(Date.now()+n*86400000).toISOString().slice(0,10);
const TRI={'1':{situacao:'aprovado',o_que_e:'Manifestar sobre os cálculos homologados',prazo:fut(18),prazo_dias:15,dias_uteis:12,providencia:'Conferir e manifestar'},
 '2':{situacao:'em_aprovacao',o_que_e:'Vista dos cálculos da União',prazo:fut(3),prazo_dias:5,dias_uteis:2,providencia:'Conferir os cálculos'},
 '3':{situacao:'aprovado',o_que_e:'Ciência da expedição do requisitório',dias_uteis:null}};
(async()=>{
 await tirar({tela:'monitoramento_multi_oab.html',arquivo:'intimacoes',espera:4200,altura:1000,
  tab:{intimacoes:I,tribunais_links:[{tribunal_chave:'TRF5',nome:'PJe TRF5',url:'https://exemplo.invalid',ordem:1}]},rpc:{intimacoes_triagem_info:TRI},
  marcas:[{sel:"//*[normalize-space(text())='Prazo vencendo (até 3 dias úteis)']/..",lado:'canto'},{sel:'.si-luisa',lado:'canto'},{sel:"//button[contains(normalize-space(),'Trazer para o SAGA em lote')]",lado:'canto'}]});
 await fecha();})();
