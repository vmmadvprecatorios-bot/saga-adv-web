/* Dados INVENTADOS para os prints da parte "Meu dia" do Manual (nenhum dado real). */
'use strict';
const hoje=new Date(),A=hoje.getFullYear(),M=hoje.getMonth(),DIA=hoje.getDate();
const dia=n=>{const d=new Date(A,M,DIA+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const iso=(n,h)=>new Date(A,M,DIA+n,h||9).toISOString();

const PAINEL={admin:true,escritorio:true,
 tarefas:{cinco_dias:6,atrasadas:3,hoje:2,abertas:27,esc_cinco_dias:19,esc_atrasadas:8,esc_hoje:7},
 intimacoes:{cinco_dias:4,atrasadas:1,abertas:23,hoje:5,sem_processo:2},
 agenda:{prazos_cinco_dias:2,hoje:3},pedidos_saga:2,
 juridico:{ativos:412,encerrados:96,sacados:58,parados_30:37,parados_90:12,sem_data:4,sem_resumo:61,sem_numero:18,protocolar_novamente:3},
 captacao:{funil:[{nome:'Não iniciado',qtd:120,cor:'#8a94a6'},{nome:'Localizando',qtd:84,cor:'#d4a017'},{nome:'Em contato',qtd:56,cor:'#3b82f6'},{nome:'Conversando',qtd:31,cor:'#0ea5e9'},{nome:'Documentação pedida',qtd:18,cor:'#a855f7'},{nome:'Documentos em mãos',qtd:9,cor:'#22c55e'},{nome:'Sem sucesso',qtd:40,cor:'#ef4444'}],
  buscas_a_fazer:7,cartas_na_fila:25,emails_na_fila:12,emails_erro:1},
 dinheiro:{a_receber:1845000,recebido_mes:126500,parcelas_atrasadas:2,parcelas_5_dias:4},
 equipe:{pedidos_entrada:1,sugestoes_novas:3},
 produtividade:[{nome:'Helena Inventada Lima',tarefas_7:14,intimacoes_7:9,processos_7:21,tarefas_30:52,intimacoes_30:38,processos_30:80},
  {nome:'Carla Fictícia Souza',tarefas_7:9,intimacoes_7:4,processos_7:12,tarefas_30:41,intimacoes_30:19,processos_30:55},
  {nome:'Victor Exemplo de Morais',tarefas_7:7,intimacoes_7:11,processos_7:16,tarefas_30:30,intimacoes_30:44,processos_30:62}]};
const SAUDE={robos:[{nome:'Radar do CNJ',situacao:'verde'},{nome:'Robô do e-mail',situacao:'verde'},{nome:'Andamentos do CNJ',situacao:'amarelo',resumo:'erro passageiro'},{nome:'Robô do Meta',situacao:'verde'},{nome:'Relatórios do ponto',situacao:'verde'},{nome:'Cópia de segurança',situacao:'verde'},{nome:'Avisos diários',situacao:'verde'},{nome:'Radar de e-mail (Claude)',situacao:'cinza'}]};

/* ---------- Minhas Tarefas ---------- */
const COLUNAS=[{id:'c1',nome:'TRF-1',ordem:1},{id:'c2',nome:'TRF-2',ordem:2},{id:'c3',nome:'TRF-3',ordem:3},{id:'c4',nome:'TRF-4',ordem:4},{id:'c5',nome:'TRF-5',ordem:5},{id:'c6',nome:'TRF-6',ordem:6},{id:'c7',nome:'Sem número do processo',ordem:7},{id:'c8',nome:'Interno',ordem:8}];
const ETIQ=[{id:'e1',nome:'Dar impulso processual',cor:'#e2a23b',ativo:true,ordem:1},{id:'e2',nome:'Prazo',cor:'#e5534b',ativo:true,ordem:2},{id:'e3',nome:'Cálculo',cor:'#4b8af5',ativo:true,ordem:3},{id:'e4',nome:'Documentos',cor:'#22a06b',ativo:true,ordem:4},{id:'e5',nome:'Contato com cliente',cor:'#a371f7',ativo:true,ordem:5}];
const proc=(id,num,nome,tese)=>({id,numero_processo_cnj:num,pessoa:{nome_completo:nome},status:{nome:'Protocolada'},tese:{nome:tese}});
const P1=proc('pr1','08001234520234058000','Maria Exemplo da Silva','PSS');
const P2=proc('pr2','50012345620234025101','João Inventado Souza','PSS');
const P3=proc('pr3','08005678920224058300','Ana Fictícia Rocha','IR sobre RRA');
const P4=proc('pr4','50098765420214025001','Pedro Modelo Alves','PSS');
const P5=proc('pr5','08004321120234058000','Lúcia Hipotética Prado','28,86%');
let nt=0;const tar=(titulo,col,x)=>Object.assign({id:'t'+(++nt),titulo,descricao:'',tipo:'processual',processo_id:null,processo:null,responsavel_id:'p1',criado_por_id:'p1',delegado_por_id:null,data_prazo:null,hora_prazo:null,prioridade:'media',status:'pendente',concluida:false,concluida_em:null,etiqueta_id:null,cor_etiqueta:null,subtarefas:[],coluna_id:col,ordem_kanban:nt,criado_em:iso(-10),anexos:[],comentarios:[],compartilhadas:[],extras:[]},x||{});
const comP=(p,x)=>Object.assign({processo_id:p.id,processo:p},x);
const TAREFAS=[
 tar('Dar impulso processual: Maria Exemplo da Silva','c5',comP(P1,{etiqueta_id:'e1',cor_etiqueta:'#e2a23b',data_prazo:dia(3)})),
 tar('Protocolar manifestação sobre o cálculo','c5',comP(P3,{etiqueta_id:'e2',cor_etiqueta:'#e5534b',data_prazo:dia(1),prioridade:'alta',status:'em_andamento'})),
 tar('Conferir o requisitório','c5',comP(P5,{etiqueta_id:'e3',cor_etiqueta:'#4b8af5',data_prazo:dia(-2),subtarefas:[{texto:'Baixar o espelho',feito:true},{texto:'Conferir os valores',feito:false}]})),
 tar('Responder à intimação do TRF-2','c2',comP(P2,{etiqueta_id:'e2',cor_etiqueta:'#e5534b',data_prazo:dia(4),responsavel_id:'p2',criado_por_id:'p1'})),
 tar('Dar impulso processual: Pedro Modelo Alves','c2',comP(P4,{etiqueta_id:'e1',cor_etiqueta:'#e2a23b',data_prazo:dia(8)})),
 tar('Manutenção: completar dados (4)','c8',{tipo:'interna',descricao:'Processos com dados a completar.',data_prazo:dia(5),etiqueta_id:'e4',cor_etiqueta:'#22a06b'}),
 tar('Ligar para a cliente e pedir o comprovante','c8',{tipo:'interna',etiqueta_id:'e5',cor_etiqueta:'#a371f7',data_prazo:dia(0),responsavel_id:'p3',criado_por_id:'p1'}),
 tar('Pedido do Saga IA: trazer a certidão de óbito','c8',{tipo:'interna',data_prazo:dia(6)}),
];
const TAB_TAREFAS={tarefas:TAREFAS,tarefas_colunas:COLUNAS,etiquetas_catalogo:ETIQ,usuarios:[{id:'p1',nome_completo:'Victor Exemplo de Morais',ativo:true,auth_user_id:'00000000-0000-4000-8000-000000000001'},{id:'p2',nome_completo:'Helena Inventada Lima',ativo:true,auth_user_id:'u2'},{id:'p3',nome_completo:'Carla Fictícia Souza',ativo:true,auth_user_id:'u3'}],ponto_feriados:[],tarefas_status:[]};
const RPC_TAREFAS={tarefa_etiqueta_impulso_id:'e1',usuarios_que_veem_tarefas:['p1','p2','p3'],pode_gerenciar_status_tarefa:true,pode_gerenciar_colunas:true};

/* ---------- Agenda ---------- */
const q=(d,h)=>new Date(A,M,d,h).toISOString();
const PROCA={codigo:'VMM-09001-PSS',numero_processo_cnj:'0800123-45.2023.4.05.8000',tit_f:{nome_completo:'Maria Exemplo da Silva',codigo:'VMM-09001'}};
let nc=0;const ev=(d,h,tipo,titulo,x)=>Object.assign({id:'c'+(++nc),titulo,tipo,data_hora_inicio:q(d,h),data_hora_fim:q(d,h+1),local_ou_link:null,observacao:null,criado_por_id:'p1',responsavel_id:'p1',processo_id:null,concluido:false,visibilidade:'escritorio',repete:'nao',repete_ate:null,ocorrencias_concluidas:[],pessoa_id:null,cli_f:null,proc_f:null,proc_area:null},x||{});
const COMPROMISSOS=[ev(2,9,'retorno','Retorno: Maria Exemplo da Silva',{processo_id:'pr1',proc_f:PROCA,concluido:true}),ev(4,14,'Audiencia','Audiência de conciliação',{processo_id:'pr1',proc_f:PROCA}),ev(5,11,'Reuniao','Reunião com o parceiro',{visibilidade:'particular'}),
 ev(9,15,'Atendimento','Atendimento: João Inventado Souza',{pessoa_id:'pe2',cli_f:{nome_completo:'João Inventado Souza',codigo:'VMM-09002'}}),ev(10,9,'retorno','Retorno: Ana Fictícia Rocha'),ev(11,10,'Reuniao','Reunião da equipe do Jurídico'),
 ev(16,14,'Audiencia','Audiência de instrução'),ev(17,9,'Pericia','Perícia médica',{visibilidade:'particular'}),ev(18,10,'retorno','Retorno: Lúcia Hipotética Prado'),ev(23,11,'retorno','Retorno: Pedro Modelo Alves'),ev(24,15,'Prazo Processual','Prazo: contrarrazões',{processo_id:'pr1',proc_f:PROCA})];
const TAB_AGENDA={compromissos:sp=>sp.get('repete')==='eq.nao'?COMPROMISSOS:[],tarefas:[{id:'t1',titulo:'Protocolar manifestação',tipo:'processual',data_prazo:new Date(A,M,12).toISOString().slice(0,10),responsavel_id:'p1',concluida:false}],
 processos:[{id:'pr1',numero_processo_cnj:'08001234520234058000',teses:{nome:'PSS'}}]};
const segunda=(()=>{const d=new Date();d.setHours(0,0,0,0);return d;})();
function horarios(){const l=[];for(let i=1;i<=7;i++){const d=new Date(segunda);d.setDate(d.getDate()+i);if(d.getDay()===0||d.getDay()===6)continue;
 [9,9.5,10,10.5,14,14.5,15,15.5].forEach((h,k)=>{const a=new Date(d);a.setHours(Math.floor(h),h%1?30:0);const b=new Date(a.getTime()+30*60000);l.push({inicio:a.toISOString(),fim:b.toISOString(),situacao:(i+k)%4===0?'ocupado':'livre'});});}return l;}
const RPC_AGENDA={agenda_prazos_intimacoes:[],agenda_sou_atendente:true,eh_admin_sistema:true,meu_perfil_id:'p1',
 atendimento_atendentes:[{id:'p1',nome:'Victor Exemplo de Morais',tem_horarios:true,duracao_min:30,local_presencial:'Escritório'},{id:'p2',nome:'Helena Inventada Lima',tem_horarios:true,duracao_min:30,local_presencial:'Escritório'}],
 busca_global:{pessoas:[{id:'pe1',nome_completo:'Maria Exemplo da Silva'}]},atendimento_horarios:()=>horarios(),
 atendimento_contatos_cliente:{telefones:[{numero:'82900000000',whatsapp:true,onde:'Ficha do cliente'}],emails:[{email:'maria@exemplo.invalid',onde:'Ficha do cliente'}]}};

/* ---------- Sino ---------- */
const nt0=(id,tipo,resumo,h,x)=>Object.assign({id,tipo,resumo,referencia_tabela:null,referencia_id:null,lida:false,criado_em:new Date(Date.now()-h*3600000).toISOString(),usuario_id:'p1'},x||{});
const NOTIFS=[nt0('n1','tarefa_prazo','Prazo amanhã: Protocolar manifestação sobre o cálculo',0.3),nt0('n2','tarefa_repasse','Helena Inventada Lima passou para você: Conferir o requisitório',2),
 nt0('n3','movimentacao_cnj','Nova intimação: 0800123-45.2023.4.05.8000 (Maria Exemplo da Silva)',0.8),nt0('n4','movimentacao_cnj','Nova intimação: 5001234-56.2023.4.02.5101 (João Inventado Souza)',3),
 nt0('n5','compromisso_hoje','Daqui a 30 min: Audiência de conciliação',0.5),nt0('n6','mencao','Carla Fictícia Souza marcou você num comentário',5),
 nt0('n7','chat_mensagem','Helena Inventada Lima: Bom dia! Chegaram os documentos.',0.2)];

/* ---------- Notas ---------- */
let nn=0;const nota=(tipo,titulo,x)=>Object.assign({id:'no'+(++nn),dono_id:'p1',tipo,titulo,conteudo:null,itens:[],cor:null,fixada:false,arquivada:false,etiquetas:[],ordem:nn,criado_em:iso(-20),atualizado_em:iso(-nn),pessoa_id:null,processo_id:null},x||{});
const NOTAS=[
 nota('texto','Roteiro do atendimento inicial',{conteudo:'<p>Confirmar nome completo, CPF e órgão de origem.</p><p>Perguntar se recebeu precatório ou RPV.</p><p>Explicar os documentos que precisamos.</p>',cor:'#4b8af5',fixada:true,etiquetas:['Atendimento']}),
 nota('lista','Documentos para a petição do PSS',{itens:[{texto:'RG e CPF',ok:true},{texto:'Comprovante de residência',ok:true},{texto:'Requisitório ou espelho',ok:false},{texto:'Procuração assinada',ok:false}],cor:'#22a06b',etiquetas:['PSS']}),
 nota('texto','Ideias para a reunião de sexta',{conteudo:'<p>Revisar os processos parados há mais de 90 dias.</p><p>Combinar as metas da Captação para o mês.</p>',cor:'#e2a23b'}),
 nota('lista','Pendências da semana',{itens:[{texto:'Conferir as intimações de segunda',ok:true},{texto:'Ligar para a cliente Ana',ok:false},{texto:'Atualizar a planilha do Jurídico',ok:false}],cor:'#a371f7'}),
 nota('texto','Modelo de mensagem de boas-vindas',{dono_id:'p2',conteudo:'<p>Olá! Seja bem-vindo(a) ao escritório. A partir de hoje, a nossa equipe acompanha o seu processo.</p>',cor:'#14b8a6',etiquetas:['Atendimento']}),
 nota('texto','Endereços dos tribunais',{dono_id:'p3',conteudo:'<p>Lista dos endereços e horários de atendimento das varas federais.</p>',cor:'#ec4899'}),
];
const TAB_NOTAS={notas:NOTAS,notas_compartilhadas:[{nota_id:'no5',usuario_id:'p1',pode_editar:false},{nota_id:'no6',usuario_id:'p1',pode_editar:true},{nota_id:'no1',usuario_id:'p2',pode_editar:false}],notas_credenciais:[],
 usuarios:sp=>sp.get('auth_user_id')?[{id:'p1',nome_completo:'Victor Exemplo de Morais'}]:[{id:'p1',nome_completo:'Victor Exemplo de Morais',ativo:true},{id:'p2',nome_completo:'Helena Inventada Lima',ativo:true},{id:'p3',nome_completo:'Carla Fictícia Souza',ativo:true}]};

module.exports={dia,iso,PAINEL,SAUDE,TAB_TAREFAS,RPC_TAREFAS,TAB_AGENDA,RPC_AGENDA,NOTIFS,TAB_NOTAS};
