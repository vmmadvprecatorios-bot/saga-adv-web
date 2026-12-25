/* Print do filtro dos eventos da Agenda (dados inventados). */
const {tirar,fecha}=require('./base');
const hoje=new Date(),A=hoje.getFullYear(),M=hoje.getMonth();const q=(d,h)=>new Date(A,M,d,h).toISOString();
const PROC={codigo:'VMM-09001-PSS',numero_processo_cnj:'0800123-45.2023.4.05.8000',tit_f:{nome_completo:'Maria Exemplo da Silva',codigo:'VMM-09001'}};
let n=0;const ev=(d,h,tipo,titulo,x)=>Object.assign({id:'c'+(++n),titulo,tipo,data_hora_inicio:q(d,h),data_hora_fim:q(d,h+1),local_ou_link:null,observacao:null,criado_por_id:'p1',responsavel_id:'p1',processo_id:null,concluido:false,visibilidade:'escritorio',repete:'nao',repete_ate:null,ocorrencias_concluidas:[],pessoa_id:null,cli_f:null,proc_f:null,proc_area:null},x||{});
const C=[ev(2,9,'retorno','Retorno: Maria Exemplo da Silva',{processo_id:'pr1',proc_f:PROC,concluido:true}),ev(4,14,'Audiencia','Audiência de conciliação',{processo_id:'pr1',proc_f:PROC}),ev(5,11,'Reuniao','Reunião com o parceiro',{visibilidade:'particular'}),
 ev(9,15,'Atendimento','Atendimento: João Inventado Souza',{pessoa_id:'pe2',cli_f:{nome_completo:'João Inventado Souza',codigo:'VMM-09002'}}),ev(10,9,'retorno','Retorno: Ana Fictícia Rocha'),ev(11,10,'Reuniao','Reunião da equipe do Jurídico'),
 ev(16,14,'Audiencia','Audiência de instrução'),ev(17,9,'Pericia','Perícia médica',{visibilidade:'particular'}),ev(18,10,'retorno','Retorno: Lúcia Hipotética Prado'),ev(23,11,'retorno','Retorno: Pedro Modelo Alves')];
const T=[{id:'t1',titulo:'Protocolar manifestação',tipo:'processual',data_prazo:new Date(A,M,12).toISOString().slice(0,10),responsavel_id:'p1',concluida:false}];
(async()=>{
 await tirar({tela:'calendario_padrao_metalico.html',arquivo:'agenda_filtros',espera:3000,altura:1000,
  tab:{compromissos:sp=>sp.get('repete')==='eq.nao'?C:[],tarefas:T},rpc:{agenda_prazos_intimacoes:[]},
  antes:async p=>{await p.click('#btnFiltrosAg');await p.waitForTimeout(600);await p.click('[data-tipo="Audiencia"]');await p.click('[data-tipo="retorno"]');await p.waitForTimeout(500);
   await p.evaluate(()=>{const e=document.getElementById('btnFiltrosAg');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-120);});await p.waitForTimeout(300);},
  marcas:[{sel:'#btnFiltrosAg',lado:'canto'},{sel:'#agFiltroBusca',lado:'canto'},{sel:'[data-tipo="retorno"]',lado:'canto'},{sel:'[data-g="situacao"][data-v="abertos"]',lado:'canto'},{sel:'[data-g="vis"][data-v="particular"]',lado:'canto'},{sel:'#agFiltros [data-limpar]',lado:'canto'}]});
 await fecha();})();
