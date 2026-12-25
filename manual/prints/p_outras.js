/* Prints do Manual (outras telas) no sistema SIMULADO, dados INVENTADOS, com a barra de cima nova (logo VMM).
   Uso: node manual/prints/p_outras.js [nome ...]   (sem nome: todos). LOG=1 mostra o que a tela pede ao banco. */
'use strict';
const {tirar,fecha}=require('./base');
const agora=Date.now(),iso=m=>new Date(agora-m*60000).toISOString();
const LOG=!!process.env.LOG;
const cnj=(n,r)=>{const N=String(n).padStart(7,'0'),R=r||'20244058000';const dv=98-Number(BigInt(N+R+'00')%97n);return N+String(dv).padStart(2,'0')+R;};
const P={};

/* ---------- Chat ---------- */
const CHAT=async()=>{
 const G1='11111111-1111-4111-8111-111111111111',G2='22222222-2222-4222-8222-222222222222',I1='33333333-3333-4333-8333-333333333333';
 const conv=[
  {id:G1,tipo:'grupo',nome_grupo:'Envio de Documentos',finalidade:'documentos',criado_em:iso(9000),criado_por_id:'p1',participantes:[{usuario_id:'p1',papel:'admin'},{usuario_id:'p2'},{usuario_id:'p3'}]},
  {id:G2,tipo:'grupo',nome_grupo:'Equipe VMM (exemplo)',criado_em:iso(8000),criado_por_id:'p1',participantes:[{usuario_id:'p1',papel:'admin'},{usuario_id:'p2'},{usuario_id:'p3'}]},
  {id:I1,tipo:'individual',criado_em:iso(7000),criado_por_id:'p1',participantes:[{usuario_id:'p1'},{usuario_id:'p2'}]}];
 const usuarios=[{id:'p1',auth_user_id:'00000000-0000-4000-8000-000000000001',nome_completo:'Victor Exemplo de Morais',nome:'Victor',eh_administrador:true,ativo:true},{id:'p2',nome_completo:'Helena Inventada Lima',ativo:true},{id:'p3',nome_completo:'Carla Fictícia Souza',ativo:true}];
 const msgs=[
  {id:'m1',conteudo:'Documentos da cliente VMM-09999 enviados pela pasta.',editada:false,criado_em:iso(40),autor_id:'p3',conversa_id:G1,autor:{id:'p3',nome_completo:'Carla Fictícia Souza'},anexos:[]},
  {id:'m2',conteudo:'Bom dia, equipe!',editada:false,criado_em:iso(120),autor_id:'p1',conversa_id:G2,autor:{id:'p1',nome_completo:'Victor Exemplo de Morais'},anexos:[]},
  {id:'m3',conteudo:'Perfeito, já confiro.',editada:false,criado_em:iso(15),autor_id:'p2',conversa_id:I1,autor:{id:'p2',nome_completo:'Helena Inventada Lima'},anexos:[]}];
 const BASE={tela:'chat_interno_padrao_metalico.html',espera:2800,log:LOG,
  rpc:{chat_nao_lidas:[{conversa_id:I1,qtd:1}],chat_pacotes_da_conversa:[],chat_pacote_meu_rascunho:null},
  tab:{chat_conversas:conv,chat_participantes:conv.flatMap(c=>c.participantes.map(p=>Object.assign({conversa_id:c.id},p))),chat_mensagens:msgs,usuarios:q=>q.get('auth_user_id')?[usuarios[0]]:usuarios,chat_read_receipts:[],chat_reacoes:[],chat_marcacoes:[]}};
 return BASE;
};
P.chat=async()=>{const B=await CHAT();
 await tirar(Object.assign({},B,{arquivo:'chat',altura:900,marcas:[{sel:'#inputBuscaConversa',lado:'direita',dist:36},{sel:'.btn-novo-chat',lado:'cima'}]}));
};
/* Celular (iPhone 390 px): a lista de conversas em tela inteira; e o menu da foto com "Esta tela". */
P.chat_celular=async()=>{const B=await CHAT();
 await tirar(Object.assign({},B,{arquivo:'chat_celular',largura:390,altura:844,escala:2,celular:true,marcas:[{sel:'#inputBuscaConversa',lado:'canto'},{sel:'.btn-novo-chat',lado:'canto'}]}));
};
P.topo_celular=async()=>{const B=await CHAT();
 await tirar(Object.assign({},B,{arquivo:'topo_celular',largura:390,altura:844,escala:2,celular:true,
  antes:async p=>{await p.click('#topbarSaga .avatar');await p.waitForTimeout(700);},
  marcas:[{sel:'#topbarSaga .avatar',lado:'canto-esq'},{sel:'[data-cel="ajudaBtn"]',lado:'canto'},{sel:'[data-cel="themeToggle"]',lado:'canto'},{sel:'[data-cel="cadeadoBtn"]',lado:'canto'}]}));
};

/* ---------- Clientes por perfil (aberto por uma tese) ---------- */
P.clientes_perfil=async()=>{
 const TESE='11111111-1111-4111-8111-111111111111',T2='22222222-2222-4222-8222-222222222222';
 const OPC={com_perfil:120,total_pessoas:300,situacao_funcional:[{v:'ativo',nome:'Ativo',n:50,id:'s1'},{v:'aposentado',nome:'Aposentado',n:60,id:'s2'},{v:'pensionista',nome:'Pensionista',n:10,id:'s3'}],
  orgao:[{v:'ufal',nome:'UFAL',n:30},{v:'inss',nome:'INSS',n:22}],cargo:[{v:'professor',nome:'Professor',n:30},{v:'tecnico administrativo',nome:'Técnico Administrativo',n:19}],uf:[{v:'AL',n:200},{v:'PE',n:30}],
  teses:[{id:TESE,nome:'PSS sobre precatórios',n:90},{id:T2,nome:'IR sobre RRA',n:40}]};
 const NOMES=['Ana Exemplo Barros','Bruno Fictício Costa','Clara Inventada Dias','Davi Simulado Lopes','Elisa Modelo Rocha','Fábio Teste Moura','Gina Amostra Neves','Hélio Rascunho Pinto','Íris Ensaio Queiroz','Jonas Demo Ramos'];
 const PERF=[['aposentado','UFAL','Professor'],['ativo','INSS','Técnico do Seguro Social'],['aposentado','UFAL','Técnico Administrativo'],['pensionista','INSS',null]];
 const linhas=NOMES.map((n,i)=>{const pf=PERF[i%4];return {pessoa_id:'pe'+i,nome:n,cpf:'0000000'+String(1000+i*37).slice(0,4),uf:'AL',municipio:'Maceió',idade:58+i,ano_ingresso:1985+i,ano_aposentadoria:pf[0]==='ativo'?null:2012+i%9,
  perfil:{situacao_funcional:pf[0],orgao:pf[1],cargo:pf[2]},processos:[{id:'pr'+i,tese:'IR sobre RRA',grupo:'ativo',numero:'0800'+String(1234+i)+'2023405800'+(i%10)}]};});
 await tirar({tela:'clientes_perfil.html?tese='+TESE,arquivo:'clientes_perfil',espera:3200,altura:1000,log:LOG,
  rpc:{clientes_perfil_opcoes:OPC,eh_admin_sistema:true,exportacao_posso:true,clientes_perfil_buscar:{total:linhas.length,linhas}},
  marcas:[{sel:'#ctxTese',lado:'canto-esq'},{sel:'#mmNao',lado:'canto'},{sel:'#pillsFase',lado:'canto'},{sel:'#btnPdf',lado:'cima',dist:20}]});
};

/* ---------- Teses e oportunidades ---------- */
P.teses=async()=>{
 const teses=[{id:'t1',nome:'PSS sobre precatórios',sigla:'PSS',ativo:true,cor:'#3b82f6'},{id:'t2',nome:'IR sobre RRA',sigla:'IRRRA',ativo:true,cor:'#10b981'},{id:'t3',nome:'Auxílio-alimentação de aposentados',sigla:'AUXA',ativo:true,cor:'#f59e0b'}];
 const cat=[{id:'c1',nome:'Favorável',cor:'#16a34a',categoria:'tese_situacao',ordem:1,ativo:true},{id:'c2',nome:'Em julgamento',cor:'#d97706',categoria:'tese_situacao',ordem:2,ativo:true},{id:'c3',nome:'Atenção',cor:'#dc2626',categoria:'tese_situacao',ordem:3,ativo:true}];
 const atu=[
  {id:'a1',tese_id:'t1',situacao_id:'c1',titulo:'Tribunal confirma a devolução do PSS cobrado a mais (exemplo)',corpo:'Texto inventado para o Manual. A decisão mantém o entendimento favorável aos servidores aposentados e abre caminho para novos pedidos.',fixada:true,ativo:true,autor_id:'p1',criado_em:iso(60*24),atualizado_em:iso(60*24)},
  {id:'a2',tese_id:'t2',situacao_id:'c2',titulo:'IR sobre RRA: julgamento marcado para o próximo mês (exemplo)',corpo:'Texto inventado. O tema volta à pauta e o escritório acompanha.',fixada:false,ativo:true,autor_id:'p1',criado_em:iso(60*24*3),atualizado_em:iso(60*24*3)},
  {id:'a3',tese_id:'t3',situacao_id:'c3',titulo:'Auxílio-alimentação: mudança na regra para novos pedidos (exemplo)',corpo:'Texto inventado. Conferir os documentos antes de propor a ação.',fixada:false,ativo:true,autor_id:'p2',criado_em:iso(60*24*8),atualizado_em:iso(60*24*8)}];
 await tirar({tela:'teses.html',arquivo:'teses',espera:3200,altura:900,log:LOG,
  rpc:{teses_minhas_permissoes:{criar:true,editar:true,excluir:true,produtos:true,radar:true}},
  tab:{teses,areas_direito:[{id:'ar1',nome:'Direito Público',ativo:true,ordem:1}],etiquetas_catalogo:cat,teses_atualizacoes:atu,teses_leituras:[{atualizacao_id:'a3'}],
   usuarios:q=>q.get('auth_user_id')?[{id:'p1'}]:[{id:'p1',nome_completo:'Victor Exemplo de Morais'},{id:'p2',nome_completo:'Helena Inventada Lima'}]},
  antes:async p=>{await p.evaluate(()=>document.querySelectorAll('.pill[data-aba]').forEach(b=>{if(!['atualizacoes','prateleira','radar'].includes(b.dataset.aba))b.style.display='none';}));},
  marcas:[{sel:'[data-aba="atualizacoes"]',lado:'canto'},{sel:'[data-aba="prateleira"]',lado:'canto'},{sel:'[data-aba="radar"]',lado:'canto'},{sel:'#btnAcharClientes',lado:'esquerda',dist:40},{sel:'#btnNovo',lado:'cima',dist:22}]});
};

/* ---------- Painel de permissões ---------- */
P.permissoes=async()=>{
 const mods=['processos','tarefas','movimentacoes_cnj','compromissos','financeiro','documentos','pessoas','buscas','sugestoes','materiais_marketing'];
 const acoes=['visualizar','criar','editar','excluir'];
 const perms=[];mods.forEach(m=>acoes.forEach(a=>perms.push({id:m+'.'+a,modulo:m,acao:a})));
 const papeis=[{id:'r1',nome:'Jurídico',descricao:'Equipe do Jurídico',cor:'#3b82f6',editavel:true,eh_papel_padrao:false},{id:'r2',nome:'Captação',descricao:'Equipe da Captação',cor:'#10b981',editavel:true,eh_papel_padrao:true},{id:'r3',nome:'Administrativo',descricao:'Apoio administrativo',cor:'#f59e0b',editavel:true,eh_papel_padrao:false}];
 const pp=[];perms.forEach((p,i)=>{if(p.acao!=='excluir'){pp.push({papel_id:'r1',permissao_id:p.id});if(i%3)pp.push({papel_id:'r2',permissao_id:p.id});if(i%2)pp.push({papel_id:'r3',permissao_id:p.id});}});
 const us=[{id:'p1',nome_completo:'Victor Exemplo de Morais',cargo_titulo:'Advogado',ativo:true,auth_user_id:'00000000-0000-4000-8000-000000000001',eh_administrador:true,usuarios_papeis:[]},
  {id:'p2',nome_completo:'Helena Inventada Lima',cargo_titulo:'Advogada',ativo:true,eh_administrador:false,usuarios_papeis:[{papel_id:'r1'}]},
  {id:'p3',nome_completo:'Carla Fictícia Souza',cargo_titulo:'Captação',ativo:true,eh_administrador:false,usuarios_papeis:[{papel_id:'r2'}]},
  {id:'p4',nome_completo:'Diego Exemplo Rocha',cargo_titulo:'Administrativo',ativo:true,eh_administrador:false,usuarios_papeis:[{papel_id:'r3'}]}];
 await tirar({tela:'painel_admin_permissoes.html',arquivo:'permissoes',espera:3200,altura:900,log:LOG,
  rpc:{meu_perfil_id:'p1'},
  tab:{papeis,permissoes:perms,papeis_permissoes:pp,usuarios:q=>q.get('id')?[{id:'p1',nome_completo:'Victor Exemplo de Morais',eh_administrador:true}]:us,usuarios_permissoes_extra:[]},
  marcas:[{sel:'[data-view="collaborators"]',lado:'canto'},{sel:'[data-view="modules"]',lado:'canto'},{sel:'[data-view="profiles"]',lado:'canto'}]});
};

/* ---------- Colaboradores ---------- */
P.colaboradores=async()=>{
 const us=[{id:'p1',nome_completo:'Victor Exemplo de Morais',email:'victor@exemplo.invalid',cargo_titulo:'Advogado',ativo:true,auth_user_id:'00000000-0000-4000-8000-000000000001',eh_administrador:true,criado_em:'2026-01-02T12:00:00Z',usuarios_papeis:[]},
  {id:'p2',nome_completo:'Helena Inventada Lima',email:'helena@exemplo.invalid',cargo_titulo:'Advogada',ativo:true,auth_user_id:'a2',eh_administrador:false,criado_em:'2026-02-10T12:00:00Z',usuarios_papeis:[{papel_id:'r1',papeis:{id:'r1',nome:'Jurídico',cor:'#3b82f6'}}]},
  {id:'p3',nome_completo:'Carla Fictícia Souza',email:'carla@exemplo.invalid',cargo_titulo:'Captação',ativo:true,auth_user_id:'a3',eh_administrador:false,criado_em:'2026-03-05T12:00:00Z',usuarios_papeis:[{papel_id:'r2',papeis:{id:'r2',nome:'Captação',cor:'#10b981'}}]},
  {id:'p4',nome_completo:'Diego Exemplo Rocha',email:'diego@exemplo.invalid',cargo_titulo:'Administrativo',ativo:true,auth_user_id:null,eh_administrador:false,criado_em:'2026-04-01T12:00:00Z',usuarios_papeis:[{papel_id:'r3',papeis:{id:'r3',nome:'Administrativo',cor:'#f59e0b'}}]}];
 await tirar({tela:'gestao_colaboradores_padrao_metalico.html',arquivo:'colaboradores',espera:3200,altura:900,log:LOG,
  tab:{usuarios:q=>q.get('auth_user_id')?[{id:'p1',eh_administrador:true}]:us,ponto_colaboradores:[{usuario_id:'p2',regime:'clt'},{usuario_id:'p3',regime:'clt'}],papeis:[{id:'r1',nome:'Jurídico',cor:'#3b82f6'},{id:'r2',nome:'Captação',cor:'#10b981'},{id:'r3',nome:'Administrativo',cor:'#f59e0b'}]},
  marcas:[{sel:'#btnConvidarColaborador',lado:'baixo',dist:34},{sel:'[data-aba-col="equipe"]',lado:'canto'},{sel:'[data-aba-col="acesso"]',lado:'direita',dist:36}]});
};

const USU3=[{id:'p1',nome_completo:'Victor Exemplo de Morais',eh_administrador:true},{id:'p2',nome_completo:'Helena Inventada Lima',eh_administrador:false},{id:'p3',nome_completo:'Carla Fictícia Souza',eh_administrador:false}];
const usuTab=q=>q.get('auth_user_id')?[{id:'p1'}]:USU3;

/* ---------- Sugestões de melhoria ---------- */
P.sugestoes=async()=>{
 const areas=[{id:'ar1',nome:'Minhas Tarefas',cor:'#3b82f6',ordem:1,ativo:true},{id:'ar2',nome:'Ficha do cliente',cor:'#10b981',ordem:2,ativo:true},{id:'ar3',nome:'Ideia de aba nova',cor:'#c9a84c',ordem:3,ativo:true}];
 const sg=[
  {id:'s1',numero:12,area_id:'ar1',titulo:'Filtro de tarefas por tribunal no celular',descricao:'Seria ótimo poder filtrar as tarefas por tribunal também na tela do celular.',imagens:[],situacao:'nova',apoios:['p2'],criado_por_id:'p3',criado_em:iso(60*5),historico:[]},
  {id:'s2',numero:11,area_id:'ar2',titulo:'Mostrar o código do cliente no topo da ficha',descricao:'Facilita copiar o código para mandar à equipe.',imagens:[],situacao:'em_analise',apoios:['p1','p3'],criado_por_id:'p2',criado_em:iso(60*30),historico:[]},
  {id:'s3',numero:10,area_id:'ar3',titulo:'Aba para controlar os prazos de recursos',descricao:'Uma aba só com os prazos de recursos de todos os processos.',imagens:[],situacao:'aprovada',apoios:['p2'],criado_por_id:'p3',criado_em:iso(60*72),historico:[]},
  {id:'s4',numero:9,area_id:'ar1',titulo:'Cor diferente para tarefa urgente',descricao:'Destacar a tarefa urgente com uma borda vermelha.',imagens:[],situacao:'concluida',resposta:'Feito! Já está no ar.',respondido_por_id:'p1',respondido_em:iso(60*20),apoios:[],criado_por_id:'p2',criado_em:iso(60*24*6),historico:[]},
  {id:'s5',numero:8,area_id:'ar2',titulo:'Botão para imprimir a ficha inteira',descricao:'Imprimir a ficha do cliente com todos os blocos.',imagens:[],situacao:'em_desenvolvimento',apoios:['p1'],criado_por_id:'p3',criado_em:iso(60*24*9),historico:[]}];
 await tirar({tela:'sugestoes.html',arquivo:'sugestoes',espera:3200,altura:900,log:LOG,
  rpc:{sugestao_pode_responder:true,eh_admin_sistema:true},
  tab:{usuarios:usuTab,etiquetas_catalogo:areas,sugestoes:sg,sugestoes_comentarios:[{sugestao_id:'s2'}]},
  marcas:[{sel:'#sgNova',lado:'cima',dist:22},{sel:'#sgVisoes',lado:'canto'},{sel:'#sgResumo',lado:'canto-esq'},{sel:'#sgFQuem',lado:'canto'}]});
};

/* ---------- Pedidos de busca ---------- */
P.pedidos_busca=async()=>{
 const ped=[
  {id:'b1',pessoa_id:'pe1',alvo_id:null,nome:'Maria Exemplo da Silva',cpf:'00000000191',fontes:['Lemit'],observacao:'Cliente mudou de telefone.',urgente:true,situacao:'a_fazer',pedido_por_id:'p3',criado_em:iso(50),leituras:[]},
  {id:'b2',pessoa_id:'pe2',alvo_id:'x1',nome:'Ana Exemplo Barros',parentesco:'Filha',cpf:'00000000272',fontes:['Data Solution'],situacao:'a_fazer',pedido_por_id:'p1',criado_em:iso(180),leituras:[]},
  {id:'b3',pessoa_id:'pe3',alvo_id:null,nome:'João Inventado Souza',cpf:'00000000353',fontes:['Lemit','Data Solution'],situacao:'em_andamento',pedido_por_id:'p3',atendido_por_id:'p2',iniciado_em:iso(30),criado_em:iso(400),leituras:[]},
  {id:'b4',pessoa_id:'pe4',alvo_id:null,nome:'Rita Modelo Prado',cpf:'00000000434',fontes:['Lemit'],situacao:'pronto',pedido_por_id:'p1',atendido_por_id:'p2',concluido_em:iso(90),criado_em:iso(60*26),leituras:[{id:'l1',fonte:'Lemit',arquivo_nome:'consulta.pdf',dados:{telefones:['(82) 90000-0000']},lido_por_id:'p2',lido_em:iso(95)}]},
  {id:'b5',pessoa_id:'pe5',alvo_id:null,nome:'Hugo Simulado Lins',cpf:'',fontes:['Data Solution'],situacao:'nao_encontrado',pedido_por_id:'p3',atendido_por_id:'p2',concluido_em:iso(60*30),criado_em:iso(60*50),leituras:[]}];
 const tabPed=q=>{const sit=q.get('situacao')||'';return ped.filter(p=>sit.includes(p.situacao));};
 await tirar({tela:'pedidos_busca.html',arquivo:'pedidos_busca',espera:3200,altura:900,log:LOG,
  rpc:{minhas_permissoes:['buscas.atender','buscas.ver','processos.visualizar'],eh_admin_sistema:true},
  tab:{usuarios:usuTab,pedidos_busca:tabPed,pessoas:[{id:'pe2',nome_completo:'Pedro Exemplo Barros',cpf:'00000000515'}]},
  marcas:[{sel:'[data-visao="todos"]',lado:'canto-esq'},{sel:'[data-visao="meus"]',lado:'canto'},{sel:'#pbBusca',lado:'canto'}]});
};

/* ---------- Relatórios dos clientes ---------- */
P.relatorios=async()=>{
 const d=n=>new Date(agora-n*86400000).toISOString();
 const NOM=['Ana Exemplo Barros','Bruno Fictício Costa','Clara Inventada Dias','Davi Simulado Lopes','Elisa Modelo Rocha','Fábio Teste Moura','Gina Amostra Neves','Hélio Rascunho Pinto'];
 const lista=NOM.map((n,i)=>({processo_id:'pr'+i,pessoa_id:'pe'+i,nome:n,codigo:'VMM-0'+(4101+i)+'-PSS',numero:cnj(801234+i*311),tese:i%3?'PSS sobre precatórios':'IR sobre RRA',
  ultimo_envio:[d(20),d(100),d(150),null,d(45),d(200),d(10),null][i],ultimo_canal:'whatsapp',envios:i%3+1,docs_sem_envio:i===4?1:0,responsavel_id:i%2?'p2':'p1',responsavel:i%2?'Helena Inventada Lima':'Victor Exemplo de Morais',
  aberto:i===1?{id:'r1',situacao:'pedido',criado_em:d(3),responsavel_id:'p2',responsavel:'Helena Inventada Lima',solicitante:'cliente'}:i===3?{id:'r2',situacao:'em_preparacao',criado_em:d(6),responsavel_id:'p2',responsavel:'Helena Inventada Lima',solicitante:'interno'}:i===5?{id:'r3',situacao:'pronto',criado_em:d(2),responsavel_id:'p1',responsavel:'Victor Exemplo de Morais',solicitante:'cliente'}:null}));
 await tirar({tela:'relatorios_clientes.html',arquivo:'relatorios',espera:3200,altura:900,log:LOG,
  rpc:{relatorios_config:{verde:90,amarelo:120,aviso_dias:5},relatorios_painel:lista,eh_admin_sistema:true},
  antes:async p=>{await p.evaluate(()=>{const t=document.querySelectorAll('#area tbody tr')[1];if(t){[...t.children].forEach((c,i)=>c.id='mkC'+i);}
    const a=[...document.querySelectorAll('#area tbody tr')].find(r=>/Pedido|preparação|Pronto/.test(r.children[4]&&r.children[4].textContent));if(a)a.children[4].id='mkAberto';});},
  marcas:[{sel:'#btnPedir',lado:'cima',dist:22},{sel:'#kpis',lado:'canto-esq'},{sel:'.barra .pills',lado:'canto-esq'},{sel:'#mkC3',lado:'canto'},{sel:'#mkAberto',lado:'canto'}]});
};

/* ---------- Financeiro (mesmos dados inventados do p_financeiro_filtros.js) ---------- */
function dadosFin(){
 const TESES=[['PSS','#4b8af5'],['IR sobre RRA','#e0a93b'],['Reexpedição','#3fb98a']];
 const NOMES=['Ana Exemplo Lima','Bruno Fictício Rocha','Carla Inventada Souza','Davi Teste Melo','Elisa Modelo Prado','Fábio Simulado Reis','Gina Exemplo Torres','Hugo Fictício Alves','Íris Inventada Dias','João Teste Barros','Lia Modelo Castro','Mário Simulado Pinto'];
 const PROC=[],ESC=[],RAT=[];
 for(let i=0;i<24;i++){const t=TESES[i%3],id='pr'+i,c=18000+i*3700,pct=t[0]==='Reexpedição'?20:25;const exp=Math.round(c*pct)/100;const rec=i%4===0?exp:null;
  PROC.push({processo_id:id,pessoa_id:'pe'+i,cliente:NOMES[i%12]+(i>=12?' 2':''),cpf:null,numero_processo_cnj:cnj(700100+i*97),tese:t[0],tese_cor:t[1],status:'Protocolado',fase:'juridico',
   valor_causa:c,percentual_honorarios:pct,valor_honorarios_sentenca:null,valor_recebido:rec,data_recebimento:rec?new Date(agora-(i+1)*5*86400000).toISOString().slice(0,10):null,valor_expectativa:exp,etapa:rec?'recebido':'expectativa',base_rateio:exp,valor_distribuido:0,valor_pago_rateio:0,
   valor_restante:rec?0:exp,etapa_restante:rec?'recebido':'expectativa',valor_honorarios_total:null,honorarios_conferir:false,expectativa_origem:'causa_percentual'});
  ESC.push({processo_id:id,cliente:'',fase:'juridico',tese:t[0],tese_cor:t[1],valor_causa:c,pct_total:pct,pct_vmm:13.6,pct_sarmento:t[0]==='PSS'?11.4:null,pct_ancref:null,pct_parceiros:null,pct_equipe:null});
  const dono={id:'rd'+i,processo_id:id,usuario_id:'p1',percentual:13.6,origem:'manual',pago:false,criado_em:iso(1000-i)};RAT.push(dono);
  RAT.push({id:'re'+i+'a',processo_id:id,usuario_id:'p2',percentual:0.25,origem:'equipe',parte_de_id:dono.id,pago:i%8===0,criado_em:iso(999-i)});
  RAT.push({id:'re'+i+'b',processo_id:id,usuario_id:'p3',percentual:0.25,origem:'equipe',parte_de_id:dono.id,pago:i%8===0,criado_em:iso(998-i)});
  RAT.push({id:'rj'+i,processo_id:id,usuario_id:'p2',percentual:1.31,origem:'juridico',parte_de_id:dono.id,pago:false,criado_em:iso(997-i)});}
 return {PROC,ESC,RAT};
}
function optFin(extra){const D=dadosFin();return Object.assign({espera:3000,altura:900,log:LOG,
  rpc:{eh_admin_sistema:true,financeiro_honorarios_participantes:D.ESC,distribuicao_regra:{dono_id:'p1',equipe_pp:0.5,juridico_pct:10},distribuicao_equipe_ids:['p2','p3'],distribuicao_juridico_padrao:['p2'],pagamentos_painel:[]},
  tab:{vw_financeiro_processos:q=>Number(q.get('offset')||0)>0?[]:D.PROC,financeiro_lancamentos:[{id:'l1',tipo:'despesa',descricao:'Custas de cópia (exemplo)',valor:120,data:new Date(agora-4*86400000).toISOString().slice(0,10),status:'confirmado',categoria:'Custas'}],financeiro_rateio:D.RAT,usuarios:USU3}},extra);}
P.financeiro=async()=>{
 await tirar(optFin({tela:'financeiro.html',arquivo:'financeiro',
  marcas:[{sel:'#btnNovoLancamento',lado:'cima',dist:18},{sel:'#btnAtualizar',lado:'cima',dist:18}]}));
};
P.financeiro_distribuicao=async()=>{
 await tirar(optFin({tela:'financeiro.html?aba=distribuicao',arquivo:'financeiro_distribuicao',ls:{'saga-financeiro-roscas-ocultas':'1'},
  antes:async p=>{await p.click('[data-aba="distribuicao"]');await p.waitForTimeout(800);},
  marcas:[{sel:'[data-aba="distribuicao"]',lado:'canto'},{sel:['#regraDistribuicao .panel-title','#regraDistribuicao > .sub'],lado:'canto'},{sel:'#rgSalvar',lado:'cima',dist:22},{sel:'#gradeDistribuicao .dist-card',lado:'canto-esq'}]}));
};

/* ---------- Captação (mesmos dados inventados do p_planilhas.js) ---------- */
function optCapt(extra){
 const NOMES=['Nair Esboço Braga','Ivo Fictício Sales','Rita Modelo Prado','Hugo Simulado Lins','Carla Teste Nunes','Marta Exemplo Leal','Lúcia Amostra Dias','Paulo Demo Freitas','Sônia Faz de Conta','Otávio Rascunho Paz','Beatriz Ensaio Mota','Gil Protótipo Ramos','Vera Inventada Luz','Caio Hipotético Sá'];
 const STC=[['Não iniciado','#8a94a6','Iniciado'],['Localizando','#e0a93b','Iniciado'],['Em contato','#4b8af5','Contactado'],['Conversando','#3fb98a','Contactado'],['Documentação pedida','#8b5cf6','Contactado']].map((x,i)=>({id:'c'+i,nome:x[0],cor:x[1],etapa:x[2],fase:'captacao',ordem:i+1,ativo:true}));
 const cols=[['Código','processo.codigo'],['Cliente','pessoa.nome'],['UF','pessoa.uf'],['Etapa do funil','processo.status'],['Captador','processo.captador'],['Tese','processo.tese']];
 const EQ=[{id:'p1',nome_completo:'Victor Exemplo de Morais',ativo:true,tem_login:true},{id:'p2',nome_completo:'Helena Inventada Lima',ativo:true,tem_login:true},{id:'p3',nome_completo:'Carla Fictícia Souza',ativo:true,tem_login:true}];
 const procs=NOMES.map((n,i)=>{const st=STC[i%5];return {id:'pr'+i,codigo:'VMM-0'+(9201+i)+'-PSS',fase:'captacao',area_direito_id:'ad1',numero_processo_cnj:null,tese_id:'t1',status_id:st.id,status:st,pessoa_id:'pe'+i,responsavel_id:'p1',captador_id:['p2','p3',null][i%3],valor_causa:29810-i*1370,data_inicio:'2026-0'+(1+i%9)+'-1'+(i%9),
  campos:{},excluido_logico:false,criado_em:'2026-01-'+String(23-i).padStart(2,'0'),data_retorno:i<5?new Date(agora+(i-2)*86400000).toISOString().slice(0,10):null,
  pessoa:{id:'pe'+i,nome_completo:n,uf:'AL',codigo:'VMM-0'+(9201+i)},tese:{id:'t1',nome:'PSS sobre precatórios',sigla:'PSS'}};}).reverse();
 return Object.assign({tela:'lista_processos_padrao_metalico.html?fase=captacao',espera:3500,altura:900,log:LOG,ls:{'saga-painel-acomp-oculto':'1'},
  tab:{lista_colunas:cols.map((c,i)=>({id:'k'+i,nome:c[0],tipo:'texto',escopo:'captacao',campo_sistema:c[1],ordem:i+1,ordem_captacao:i+1,ativo:true,opcoes:null})),
   status_funil:STC,usuarios:q=>q.get('auth_user_id')?[{id:'p1',nome_completo:'Victor Exemplo de Morais',eh_administrador:true}]:EQ,teses:[{id:'t1',nome:'PSS sobre precatórios',sigla:'PSS',ativo:true,area_direito_id:'ad1'}],
   areas_direito:[{id:'ad1',nome:'Direito Tributário',ativo:true,ordem:1}],processos:procs}},extra);}
P.captacao_topo=async()=>{
 await tirar(optCapt({arquivo:'captacao_topo',
  marcas:[{sel:'#btnNovoProcesso',lado:'baixo',dist:30},{sel:'#btnViewLista',lado:'baixo',dist:30},{sel:'#btnViewKanban',lado:'baixo',dist:30},{sel:'#painelAcompanhamento',lado:'esquerda',dist:30}]}));
};

P.captacao_kanban=async()=>{
 await tirar(optCapt({arquivo:'captacao_kanban',
  antes:async p=>{await p.click('#btnViewKanban');await p.waitForTimeout(1500);
   await p.evaluate(()=>{const k=document.getElementById('kanbanView');window.scrollTo(0,k.getBoundingClientRect().top+scrollY-200);});await p.waitForTimeout(400);},
  marcas:[{sel:'.coluna-kanban .coluna-cabecalho',lado:'canto'},{sel:'(//div[contains(@class,"coluna-kanban")])[2]//div[contains(@class,"card-kanban")]',lado:'direita',dist:30}]}));
};
P.novo_processo=async()=>{
 await tirar(optCapt({arquivo:'novo_processo',altura:1000,
  rpc:{origem_opcoes:{origens:[{id:'o1',nome:'Instagram',categoria:'origem_rede'},{id:'o2',nome:'Indicação',categoria:'origem_outra'}],campanhas:[{id:'cp1',nome:'Imposto de renda 2027',codigo:'IR27'}]}},
  antes:async p=>{await p.click('#btnNovoProcesso');await p.waitForTimeout(1200);},
  marcas:[{sel:'#inputNovoPessoa',lado:'canto'},{sel:'#inputNovoNumero',lado:'canto'},{sel:'#novoOrigemCampo',lado:'canto'}]}));
};

/* ---------- Ponto ---------- */
const HOJE=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Maceio',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
function marcasPonto(){const l=[];const [A,M,D]=HOJE.split('-').map(Number);
 for(let d=1;d<D;d++){const dt=new Date(Date.UTC(A,M-1,d));if(dt.getUTCDay()%6===0)continue;const dia=HOJE.slice(0,8)+String(d).padStart(2,'0');
  ['c1','c2','c3'].forEach((c,j)=>{const hs=c==='c1'?['08:30','12:10','13:40','18:20']:['07:5'+j,'12:0'+j,'13:0'+j,'18:0'+(d%5)];hs.forEach((h,k)=>l.push({colaborador_id:c,data:dia,slot:c==='c1'?k:[0,1,2,7][k],momento:dia+'T'+h+':00-03:00',origem:'tela'}));});}
 return l;}
function optPonto(clt,extra){
 const COLABS=[{id:'c1',codigo:'C010',nome:'Victor Exemplo de Morais',regime:'Diretoria',usuario_id:'p1',ativo:true,data_admissao:'2025-01-01',cargo:'Advogado',usuarios:{auth_user_id:'00000000-0000-4000-8000-000000000001'}},
  {id:'c2',codigo:'C002',nome:'Helena Inventada Lima',regime:'CLT',usuario_id:'p2',ativo:true,data_admissao:'2025-01-01',cargo:'Advogada',usuarios:{auth_user_id:'u2'}},
  {id:'c3',codigo:'C003',nome:'Carla Fictícia Souza',regime:'CLT',usuario_id:'p3',ativo:true,data_admissao:'2025-03-01',cargo:'Captação',usuarios:{auth_user_id:'u3'}}];
 if(clt){COLABS[1].usuarios={auth_user_id:'00000000-0000-4000-8000-000000000001'};COLABS[0].usuarios={auth_user_id:'u1'};}
 return Object.assign({tela:'ponto_eletronico_padrao_metalico.html',espera:3500,altura:900,log:LOG,perfil:clt?{eh_administrador:false,nome_completo:'Helena Inventada Lima',nome:'Helena'}:{},
  rpc:{ponto_meu_colaborador:clt?'c2':'c1',ponto_ve_equipe:!clt,ponto_aprova:!clt,ponto_gerencia:!clt,ponto_exporta:!clt,relatorio_atividades_dias:[],relatorio_atividades:[],ponto_gravar_fechamento:{ok:true},ponto_gravar_transporte:{ok:true},eh_admin_sistema:!clt},
  tab:{ponto_colaboradores:COLABS,ponto_regimes:[{nome:'Diretoria',livre:true},{nome:'CLT',livre:false}],
   ponto_jornadas:[{id:'j2',colaborador_id:'c2',vigente_desde:null,entrada_min:480,saida_min:1080,carga_min:480,pausas:2,pausa_min:15},{id:'j3',colaborador_id:'c3',vigente_desde:null,entrada_min:480,saida_min:1080,carga_min:480}],
   ponto_config:[{id:true,tolerancia_min:10,limite_alerta:3,inicio_contagem:'2026-11-23',dia_fechamento:25}],ponto_marcacoes:q=>{const c=(q.get('colaborador_id')||'').replace('eq.','');const d0=q.get('data')||'',d=d0.startsWith('eq.')?d0.slice(3):'';return marcasPonto().filter(x=>(!c||x.colaborador_id===c)&&(!d||x.data===d));},ponto_dias:[],ponto_banco_horas:[]}},extra);}
P.ponto=async()=>{
 await tirar(optPonto(false,{arquivo:'ponto',
  marcas:[{sel:'[data-botao="iniciar"]',lado:'canto-esq'},{sel:'[data-botao="encerrar"]',lado:'canto'},{sel:'[data-aba="just"]',lado:'canto'},{sel:'[data-aba="ho"]',lado:'canto'}]}));
};
P.ponto_colab=async()=>{
 await tirar(optPonto(true,{arquivo:'ponto_colab',
  marcas:[{sel:'[data-botao="entrada"]',lado:'baixo',dist:40},{sel:'[data-botao="inicio_pausa"]',lado:'baixo',dist:40},{sel:'[data-botao="fim_pausa"]',lado:'baixo',dist:40},{sel:'[data-botao="saida"]',lado:'baixo',dist:40}]}));
};

P.ponto_acessos=async()=>{
 const m=h=>HOJE+'T'+h+':00-03:00';
 const linhas=[
  {data:HOJE,nome:'Helena Inventada Lima',entrou:m('07:52'),ponto_entrada:m('07:55'),entradas:[{evento:'senha',aparelho:'Windows · Chrome',ip:'203.0.113.10',momento:m('07:52')},{evento:'abriu',aparelho:'iPhone · Safari',ip:'198.51.100.23',momento:m('12:40')}],recusas:0},
  {data:HOJE,nome:'Carla Fictícia Souza',entrou:m('08:03'),ponto_entrada:m('08:01'),entradas:[{evento:'google',aparelho:'Windows · Edge',ip:'203.0.113.10',momento:m('08:03')}],recusas:0},
  {data:HOJE,nome:'Diego Exemplo Rocha',entrou:m('08:20'),ponto_entrada:m('08:41'),entradas:[{evento:'senha',aparelho:'Windows · Chrome',ip:'203.0.113.11',momento:m('08:20')}],recusas:1,recusa_motivo:'internet não autorizada',recusa_primeira:m('08:12')},
  {data:HOJE,nome:'Bruna Modelo Teixeira',entrou:null,ponto_entrada:null,entradas:[],recusas:0}];
 await tirar(optPonto(false,{arquivo:'ponto_acessos',
  rpc:{ponto_meu_colaborador:'c1',ponto_ve_equipe:true,ponto_aprova:true,ponto_gerencia:true,ponto_exporta:true,eh_admin_sistema:true,relatorio_atividades_dias:[],relatorio_atividades:[],ponto_gravar_fechamento:{ok:true},ponto_gravar_transporte:{ok:true},
   acessos_painel:{linhas},aparelhos_painel:{ips:[{ip:'203.0.113.10',autorizado:true,pessoas:['Helena Inventada Lima','Carla Fictícia Souza'],entradas:42,ultima:m('08:03')},{ip:'203.0.113.11',autorizado:false,pessoas:['Diego Exemplo Rocha'],entradas:1,ultima:m('08:20')}],aparelhos:[]}},
  antes:async p=>{await p.click('[data-aba="acessos"]');await p.waitForTimeout(1200);},
  marcas:[{sel:'[data-aba="acessos"]',lado:'canto'},{sel:'#acModo',lado:'canto-esq'},{sel:['(//tbody[@id="tbAcessos"]/../thead//th)[2]','(//tbody[@id="tbAcessos"]/../thead//th)[4]'],lado:'canto'},{sel:['(//tbody[@id="tbAcessos"]/../thead//th)[5]','(//tbody[@id="tbAcessos"]/../thead//th)[7]'],lado:'canto'}]}));
};

/* ---------- Marketing ---------- */
const ARTE=(t,c1,c2)=>'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></linearGradient></defs><rect width="600" height="600" fill="url(#g)"/><text x="300" y="290" font-family="Arial" font-size="44" font-weight="700" fill="#fff" text-anchor="middle">'+t+'</text><text x="300" y="350" font-family="Arial" font-size="24" fill="#fff" text-anchor="middle">arte inventada</text></svg>';
P.marketing=async()=>{
 const d=n=>new Date(agora-n*86400000).toISOString();
 const temas=[{id:'tm1',nome:'Imposto de renda',ordem:1,ativo:true,tese_id:'t2'},{id:'tm2',nome:'PSS',ordem:2,ativo:true,tese_id:'t1'}];
 const camp=[{id:'cp1',nome:'Imposto de renda 2027',codigo:'IR27',status:'em_andamento',tema_id:'tm1',orcamento_previsto:1500,data_inicio:d(40).slice(0,10),data_fim:d(-20).slice(0,10),responsavel_id:'p3',criado_em:d(40)},
  {id:'cp2',nome:'PSS dos aposentados',codigo:'PSS26',status:'planejada',tema_id:'tm2',orcamento_previsto:800,responsavel_id:'p3',criado_em:d(10)}];
 const mats=[
  {id:'m1',nome:'Post IR 2027 · carrossel',nome_arquivo:'ir27_carrossel.png',caminho_storage:'a/ir27.svg',tipo_arquivo:'image/svg+xml',tipo_material:'arte',status_fluxo:'em_revisao',campanha_id:'cp1',tema_id:'tm1',usuario_id:'p3',versao:1,legenda:'Você pode ter IR a receber de volta.',criado_em:d(1),atualizado_em:d(1)},
  {id:'m2',nome:'Story PSS',nome_arquivo:'pss_story.png',caminho_storage:'a/pss.svg',tipo_arquivo:'image/svg+xml',tipo_material:'arte',status_fluxo:'aprovado',campanha_id:'cp2',tema_id:'tm2',usuario_id:'p3',versao:2,legenda:'Aposentado: confira o PSS.',criado_em:d(5),atualizado_em:d(3)},
  {id:'m3',nome:'Post IR 2027 · vídeo curto',nome_arquivo:'ir27_capa.png',caminho_storage:'a/ir27b.svg',tipo_arquivo:'image/svg+xml',tipo_material:'arte',status_fluxo:'publicado',campanha_id:'cp1',tema_id:'tm1',usuario_id:'p3',versao:1,legenda:'',criado_em:d(12),atualizado_em:d(8)}];
 const cores={'ir27.svg':['IR 2027','#1d4ed8','#0ea5e9'],'pss.svg':['PSS','#047857','#10b981'],'ir27b.svg':['Vídeo IR','#7c3aed','#ec4899']};
 await tirar({tela:'marketing_campanhas_padrao_metalico.html',arquivo:'marketing',espera:3500,altura:900,log:LOG,ls:{'saga-marketing-roscas-ocultas':'1'},
  rpc:{origem_opcoes:{origens:[],campanhas:[]},marketing_resultados:[],marketing_painel:null},
  tab:{usuarios:q=>q.get('auth_user_id')?[{id:'p1'}]:USU3.map(u=>Object.assign({ativo:true},u)),campanhas:camp,campanhas_lancamentos:[{id:'l1',campanha_id:'cp1',valor:600,data_lancamento:d(15).slice(0,10),categoria:'Anúncios'}],materiais_marketing:mats,materiais_marketing_comentarios:[],marketing_temas:temas,
   etiquetas_catalogo:[{id:'e1',nome:'Instagram',cor:'#e1306c',ordem:1,ativo:true,categoria:'mkt_canal'}],teses:[{id:'t1',nome:'PSS sobre precatórios',ativo:true},{id:'t2',nome:'IR sobre RRA',ativo:true}]},
  storage:(p,m,corpo)=>/\/object\/sign\//.test(p)&&corpo&&corpo.paths?corpo.paths.map(x=>({path:x,signedURL:'/object/sign/marketing-materiais/'+x+'?token=t'})):undefined,
  imagem:p=>{const k=Object.keys(cores).find(x=>p.includes(x));const c=cores[k]||['Arte','#334','#667'];return ARTE(c[0],c[1],c[2]);},
  marcas:[{sel:'#btnNovo',lado:'cima',dist:18},{sel:'[data-aba="artes"]',lado:'cima',dist:18},{sel:'[data-aba="campanhas"]',lado:'cima',dist:18},{sel:'[data-aba="painel"]',lado:'cima',dist:18}]});
};

/* ---------- Disparos de e-mail ---------- */
P.disparos=async()=>{
 const em=m=>new Date(agora+m*60000).toISOString();
 const dados={admin:true,pode_enviar:true,turno:'manha',proxima_rodada:em(8),
  config:{ativo:true,manha_ini:'08:00:00',manha_fim:'12:00:00',tarde_ini:'13:00:00',tarde_fim:'18:00:00',so_dias_uteis:false},
  ultima_rodada:{inicio:em(-2),ok:true,mensagem:'2 enviado(s) de 2 reservado(s).'},
  contagem:{fila:2,enviados:31,erros:1,cancelados:0,aguardando_tentativa:1,sem_anexo:0},
  contas:[{id:'k1',email:'ana.exemplo@exemplo.invalid',ativo:true,situacao:'erro_login',erros_seguidos:3,ultimo_erro_em:em(-50),ultimo_erro:'erro 535: 5.7.8 Username and Password not accepted.'},
   {id:'k2',email:'contato@exemplo.invalid',ativo:true,situacao:'ok',pausada_ate:em(60*20),pausa_motivo:'O provedor recusou por excesso de envios: pausado até amanhã 08:00. Considere baixar o limite deste remetente.'},
   {id:'k3',email:'equipe@exemplo.invalid',ativo:true,situacao:'ok'}],
  modelos:[{id:'md1',ativo:true},{id:'md2',ativo:true}],identidades:[{id:'i1',nome:'VMM',padrao:true,ativo:true}],
  itens:[
   {id:'d1',pessoa_id:'pe1',processo_id:'pr1',cliente:'Maria Exemplo da Silva',codigo:'VMM-00001-PSS',tese:'PSS',para:'maria@exemplo.invalid',modelo:'PSS · primeiro contato',situacao:'na_fila',conta_escolhida:null,tentativas:0,criado_por:'Helena Inventada Lima',criado_em:em(-30),pode_mexer:true},
   {id:'d2',pessoa_id:'pe2',processo_id:'pr2',cliente:'João Inventado Pereira',codigo:'VMM-00002-PSS',tese:'PSS',para:'joao@exemplo.invalid',modelo:'PSS · primeiro contato',situacao:'na_fila',conta_escolhida:'equipe@exemplo.invalid',tentativas:1,proxima_tentativa_em:em(25),erro:'Tentativa 1 de 3 falhou: falha de ligação com o servidor de e-mail (passageira). ETIMEDOUT · tenta de novo em 30 min.',erro_em:em(-5),criado_por:'Helena Inventada Lima',criado_em:em(-90),pode_mexer:true}]};
 await tirar({tela:'disparos_email.html',arquivo:'disparos',espera:3200,altura:900,log:LOG,
  rpc:{disparos_painel:dados},
  antes:async p=>{await p.evaluate(()=>{const e=document.querySelector('#area .err.amarelo');if(e)e.id='mkErr';});},
  marcas:[{sel:'#btnNovo',lado:'cima',dist:18},{sel:'#faixa',lado:'canto-esq'},{sel:'[data-aba="erros"]',lado:'baixo',dist:28},{sel:'[data-aba="contas"]',lado:'baixo',dist:28},{sel:'[data-aba="modelos"]',lado:'baixo',dist:28},{sel:'#mkErr',lado:'esquerda',dist:24}]});
};

(async()=>{const q=process.argv.slice(2);for(const k of (q.length?q:Object.keys(P))){try{await P[k]();}catch(e){console.log('FALHOU',k,e.message);}}await fecha();})();
