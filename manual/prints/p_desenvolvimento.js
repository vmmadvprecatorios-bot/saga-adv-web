/* Print da aba Desenvolvimento (Administração) para o Manual: sistema SIMULADO, dados inventados. */
const {tirar,fecha}=require('./base');
const hoje=new Date().toISOString().slice(0,10),ontem=new Date(Date.now()-86400000).toISOString().slice(0,10);
const AREAS=[{id:'a1',nome:'Moldura e aparência',ativo:true},{id:'a2',nome:'Agenda',ativo:true},{id:'a3',nome:'Ponto',ativo:true},{id:'a4',nome:'Agentes',ativo:true}];
const base={descricao:null,quem:null,inicio:null,blocos_sql:null,commits:null,ativo:true,historico:[],n_historico:0,criado_em:new Date().toISOString(),atualizado_em:new Date().toISOString()};
const ET=[
 {id:'e1',titulo:'Escolher o tema de dezembro',area_id:'a1',situacao:'esperando',importancia:'media',o_que_falta:'O senhor escolher entre as duas propostas'},
 {id:'e2',titulo:'Relatório semanal das agentes por e-mail',area_id:'a4',situacao:'esperando',importancia:'alta',o_que_falta:'O senhor dizer se quer o envio automático'},
 {id:'e3',titulo:'Filtro dos eventos da Agenda',area_id:'a2',situacao:'feito',importancia:'media',concluido_em:ontem},
 {id:'e4',titulo:'Banco de horas do mês',area_id:'a3',situacao:'andamento',importancia:'alta',o_que_falta:'Conferir os saldos com a folha'},
 {id:'e5',titulo:'Aviso de aniversário dos clientes',area_id:'a2',situacao:'pendente',importancia:'baixa'},
 {id:'e6',titulo:'Tema de Carnaval',area_id:'a1',situacao:'ideia',importancia:'baixa'}
].map(e=>Object.assign({},base,e,{area:(AREAS.find(a=>a.id===e.area_id)||{}).nome}));
const painel={estado:{texto:'Ponto 100% no SAGA desde 23/11.\n\n- aba Desenvolvimento no ar\n- falta: tema de dezembro (esperando o senhor)',em:new Date().toISOString()},areas:AREAS,etapas:ET,sessoes:[{id:'s1',dia:ontem,titulo:'Filtro da Agenda',resumo:'Filtro publicado.',ativo:true}]};
(async()=>{await tirar({tela:'desenvolvimento.html',arquivo:'desenvolvimento',espera:2500,altura:1000,
 rpc:{dev_painel:painel,dev_etapa:c=>ET.find(e=>e.id===c.p_id)},
 marcas:[{sel:'#dvEstadoTexto',lado:'canto'},{sel:'#dvEspLista',lado:'canto'},{sel:'#dvNumeros',lado:'canto-esq'},{sel:['#dvBusca','#dvArea','#dvSit'],lado:'canto-esq'},{sel:'#dvVisoes',lado:'canto'},{sel:['#dvNova','#dvSessao','#dvAreas'],lado:'canto'}]});await fecha();})();
