const agora=new Date();const iso=n=>new Date(agora.getTime()+n*86400000).toISOString();
const PESSOA={id:'pe1',nome_completo:'Maria Exemplo da Silva',codigo:'VMM-09001',codigos_antigos:[],cpf:'00000000191',data_nascimento:'1958-03-12',situacao_vital:'vivo',dados_extra:{perfil:{situacao_funcional:'Aposentado',orgao:'Órgão Federal Exemplo'}},ativo:true,criado_em:iso(-200)};
const PROC={id:'pr1',codigo:'VMM-09001-PSS',codigos_antigos:[],pessoa_id:'pe1',tese_id:'t1',area_direito_id:'a1',status_id:'s1',situacao_acao_id:null,responsavel_id:'p1',numero_processo_cnj:'08001234520234058000',tipo_acao:'PSS',valor_causa:48210.55,data_inicio:'2023-05-10',excluido_logico:false,criado_em:iso(-200),atualizado_em:iso(-3),sigilo:false};
const PASTAS=[
 {id:'f1',pai_id:null,nome:'Documentos pessoais',ordem:1,papel:'pessoais'},{id:'f1a',pai_id:'f1',nome:'Maria Exemplo da Silva',ordem:1,papel:'pessoais_pessoa',dono_pessoa_id:'pe1'},
 {id:'f2',pai_id:null,nome:'Documentos processuais',ordem:2,papel:'processuais'},{id:'f2a',pai_id:'f2',nome:'PSS',ordem:1,papel:'processuais_tese',processo_id:'pr1'},
 {id:'f3',pai_id:null,nome:'Documentos probatórios',ordem:3,papel:'probatorios'},{id:'f3a',pai_id:'f3',nome:'PSS',ordem:1,papel:'probatorios_tese',processo_id:'pr1'},
 {id:'f4',pai_id:null,nome:'Petições',ordem:4},{id:'f5',pai_id:null,nome:'Pesquisa',ordem:5}];
const DOCS=[
 {id:'d1',processo_id:null,pessoa_id:'pe1',pasta_id:'f1a',nome_arquivo:'RG e CPF.pdf',caminho_storage:'x/1.pdf',tipo_documento:'pdf',tamanho_bytes:230000,versao:1,excluido_logico:false,criado_em:iso(-30),pessoal:true,dono_pessoa_id:'pe1'},
 {id:'d2',processo_id:'pr1',pessoa_id:'pe1',pasta_id:'f2a',nome_arquivo:'Contrato de honorários.pdf',caminho_storage:'x/2.pdf',tipo_documento:'pdf',tamanho_bytes:410000,versao:1,excluido_logico:false,criado_em:iso(-29)},
 {id:'d3',processo_id:'pr1',pessoa_id:'pe1',pasta_id:'f2a',nome_arquivo:'Procuração.pdf',caminho_storage:'x/3.pdf',tipo_documento:'pdf',tamanho_bytes:120000,versao:1,excluido_logico:false,criado_em:iso(-29)},
 {id:'d4',processo_id:'pr1',pessoa_id:'pe1',pasta_id:'f3a',nome_arquivo:'Requisitório.pdf',caminho_storage:'x/4.pdf',tipo_documento:'pdf',tamanho_bytes:300000,versao:1,excluido_logico:false,criado_em:iso(-20)}];
const FALT={total:7,tem:4,rotulo:'PSS',tese:'PSS',conferencia:{conferido_em:iso(-0.3),conferido_por:'sistema'},pessoas:[
 {pessoa_id:'pe1',nome:'Maria Exemplo da Silva',papel:'titular',total:7,tem:4,itens:[
  {id:'x1',nome:'RG e CPF',grupo:'pessoais',tem:true,docs:[{id:'d1',nome:'RG e CPF.pdf'}]},
  {id:'x2',nome:'Comprovante de residência',grupo:'pessoais',tem:false},
  {id:'x3',nome:'Contrato de honorários',grupo:'processuais',tem:true,docs:[{id:'d2',nome:'Contrato de honorários.pdf'}]},
  {id:'x4',nome:'Procuração',grupo:'processuais',tem:true,docs:[{id:'d3',nome:'Procuração.pdf'}]},
  {id:'x5',nome:'Declaração de inexistência de ação',grupo:'processuais',tem:false},
  {id:'x6',nome:'Requisitório ou espelho',grupo:'probatorios',tem:true,docs:[{id:'d4',nome:'Requisitório.pdf'}]},
  {id:'x7',nome:'Contracheque',grupo:'probatorios',tem:false}]}]};
const rpc={processos_da_pessoa:[{processo_id:'pr1',papel:'titular'}],eh_admin_sistema:true,documentos_faltando:FALT,docs_pastas_garantir:{ok:true},pastas_pesquisa_garantir:{ok:true},
 calculo_do_processo:{versao:3,situacao:'conferido',valor_restituir:18420.33},renata_ativa:true,peticao_pode:true,pagamentos_minhas_permissoes:{ver:true},atendimentos_listar:[],disparos_da_pessoa:[]};
const tab={pessoas:[PESSOA],processos:[PROC],pastas_cliente:PASTAS,documentos:DOCS,teses:[{id:'t1',nome:'PSS: restituição da contribuição',sigla:'PSS',ativo:true,cor:'#3b6fd8'}],
 areas_direito:[{id:'a1',nome:'Direito Previdenciário',ativo:true}],status_funil:[{id:'s1',nome:'Jurídico',fase:'juridico',cor:'#3b6fd8',ordem:1}],
 usuarios:[{id:'p1',nome_completo:'Victor Exemplo de Morais',auth_user_id:'00000000-0000-4000-8000-000000000001',eh_administrador:true,ativo:true,preferencias:{},tema:'light'}]};
module.exports={rpc,tab,FALT};
