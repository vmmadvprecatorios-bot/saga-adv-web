/* Dados INVENTADOS da ficha de Maria Exemplo da Silva, mais completos que os do dados_ficha.js (contatos, 2º processo,
   herdeiro, andamentos do CNJ, linha do tempo, documentos pessoais). Usado pelo p_ficha2.js. Nada real. */
const agora=new Date();const iso=n=>new Date(agora.getTime()+n*86400000).toISOString();
const UID='00000000-0000-4000-8000-000000000001';
const PESSOA={id:'pe1',nome_completo:'Maria Exemplo da Silva',codigo:'VMM-09001',codigos_antigos:[],cpf:'00000000191',data_nascimento:'1958-03-12',situacao_vital:'vivo',
 dados_extra:{perfil:{situacao_funcional:'Aposentado',orgao:'Órgão Federal Exemplo'},etiquetas_por_processo:{pr1:[{texto:'Requisitório expedido',cor:'#2f9e44'}]}},ativo:true,criado_em:iso(-200)};
const HERD={id:'pe2',nome_completo:'João Exemplo Herdeiro',codigo:null,cpf:'00000000272',situacao_vital:'vivo',dados_extra:{},ativo:true,criado_em:iso(-150)};
const PROC={id:'pr1',codigo:'VMM-09001-PSS',codigos_antigos:[],pessoa_id:'pe1',tese_id:'t1',area_direito_id:'a1',status_id:'s1',situacao_acao_id:'sa1',responsavel_id:'p1',numero_processo_cnj:'08001234520234058000',tipo_acao:'PSS',valor_causa:48210.55,data_inicio:'2023-05-10',excluido_logico:false,criado_em:iso(-200),atualizado_em:iso(-3),sigilo:false};
const PROC2={id:'pr2',codigo:'VMM-09001-PASEP',codigos_antigos:[],pessoa_id:'pe1',tese_id:'t2',area_direito_id:'a1',status_id:'s2',situacao_acao_id:null,responsavel_id:'p2',numero_processo_cnj:null,tipo_acao:'PASEP',valor_causa:null,data_inicio:null,excluido_logico:false,criado_em:iso(-120),atualizado_em:iso(-10),sigilo:false};
const PASTAS=[
 {id:'f2',pai_id:null,nome:'Documentos processuais',ordem:2,papel:'processuais'},{id:'f2a',pai_id:'f2',nome:'PSS',ordem:1,papel:'processuais_tese',processo_id:'pr1'},
 {id:'f4',pai_id:null,nome:'Petições',ordem:4},{id:'f5',pai_id:null,nome:'Pesquisa',ordem:5}];
const doc=(id,o)=>Object.assign({id,processo_id:null,pessoa_id:'pe1',pasta_id:null,caminho_storage:'x/'+id+'.pdf',tipo_documento:'pdf',tamanho_bytes:230000,versao:1,excluido_logico:false,criado_em:iso(-30)},o);
const DOCS=[
 doc('d1',{nome_arquivo:'RG cliente.jpg',tipo_documento:'jpg',pessoal:true,dono_pessoa_id:'pe1',criado_em:iso(-40)}),
 doc('d2',{nome_arquivo:'Comprovante de residência.pdf',pessoal:true,dono_pessoa_id:'pe1',criado_em:iso(-38)}),
 doc('d3',{nome_arquivo:'RG herdeiro.pdf',processo_id:'pr2',pessoal:true,dono_pessoa_id:'pe2',criado_em:iso(-35)}),
 doc('d4',{nome_arquivo:'Contrato de honorários.pdf',processo_id:'pr1',pasta_id:'f2a',criado_em:iso(-29)}),
 doc('d5',{nome_arquivo:'Extrato do requisitório.pdf',processo_id:'pr1',criado_em:iso(-20)})];
const TEL=[{id:'tl1',pessoa_id:'pe1',numero:'82900000000',tipo:'celular',principal:true,whatsapp:true,validado:true,validado_em:iso(-10),validado_por_id:'p1',criado_em:iso(-60),origem:'manual'},
 {id:'tl2',pessoa_id:'pe1',numero:'82911111111',tipo:'celular',principal:false,whatsapp:true,validado:false,criado_em:iso(-50),origem:'manual'},
 {id:'tl3',pessoa_id:'pe1',numero:'8233333333',tipo:'fixo',principal:false,whatsapp:false,validado:false,criado_em:iso(-40),origem:'manual'}];
const EML=[{id:'em1',pessoa_id:'pe1',email:'maria.exemplo@exemplo.invalid',principal:true,validado:false,criado_em:iso(-60),origem:'manual'}];
const END=[{id:'en1',pessoa_id:'pe1',endereco:'Rua das Flores Exemplo, 10',cidade:'Maceió',uf:'AL',cep:'57000000',tipo:'residencial',principal:true,validado:false,criado_em:iso(-60),origem:'manual'}];
const ETQ=[{id:'sa1',nome:'Protocolada',cor:'#2f9e44',ativo:true,ordem:1,conta_protocolada:true,conta_encerrada:false,categoria:'situacao_acao'},
 {id:'sa2',nome:'Possibilidade: contatar o cliente',cor:'#f08c00',ativo:true,ordem:2,conta_protocolada:false,conta_encerrada:false,categoria:'situacao_acao'},
 {id:'pp1',nome:'Herdeiro',cor:'#2f9e44',ativo:true,ordem:1,categoria:'papel_parte'},
 {id:'et1',nome:'Requisitório expedido',cor:'#2f9e44',ativo:true,ordem:1,categoria:'processual'}];
const AND={numeros:[{numero:'08001234520234058000',tribunal:'trf5',encontrado:true,consultado_em:iso(-0.4),erro:null}],robo:{ativo:true},andamentos:[
 {id:'m1',data_hora:iso(-6),nome:'Expedição de requisição de pequeno valor',texto:'Expedição de requisição de pequeno valor',categoria:'requisicao',importante:true,grau:'G1',orgao:'1ª Vara Federal Exemplo/AL',novo:true},
 {id:'m2',data_hora:iso(-15),nome:'Juntada de petição',texto:'Juntada de petição — cálculos',categoria:'juntada',importante:false,grau:'G1',orgao:'1ª Vara Federal Exemplo/AL'},
 {id:'m3',data_hora:iso(-40),nome:'Trânsito em julgado',categoria:'transito',importante:true,grau:'G1'},
 {id:'m4',data_hora:iso(-70),nome:'Sentença',categoria:'sentenca',importante:true,grau:'G1'}]};
const LT={tem_mais:true,itens:[
 {tipo:'andamento',id:'m1',titulo:'CNJ: Expedição de requisição de pequeno valor',quando:iso(-6),importante:true,texto:'1ª Vara Federal Exemplo/AL · 1º grau'},
 {tipo:'intimacao',id:'i1',titulo:'Intimação TRF5: ato ordinatório',quando:iso(-7),importante:true,texto:'Fica a parte autora intimada para ciência da expedição da requisição.'},
 {tipo:'comentario',id:'c1',titulo:'Comentário',quando:iso(-8),quem:'p2',texto:'Liguei para a cliente e expliquei o prazo de pagamento da RPV.'},
 {tipo:'tarefa_concluida',id:'tf1',titulo:'Tarefa concluída: Conferir os cálculos da União',quando:iso(-12),quem:'p1'},
 {tipo:'documento',id:'d5',titulo:'Documento: Extrato do requisitório.pdf',quando:iso(-20),quem:'p3'},
 {tipo:'situacao',id:'h1',titulo:'Situação da ação: Protocolada',quando:iso(-90),quem:'p1'}]};
const filtra=(lista)=>(sp)=>lista.filter(r=>{for(const [k,v] of sp.entries()){if(['select','order','limit','offset'].includes(k))continue;if(r[k]===undefined)continue;
 const m=v.match(/^(eq|in|is|neq)\.(.*)$/);if(!m)continue;const op=m[1],val=m[2];
 if(op==='eq'&&String(r[k])!==val)return false;if(op==='neq'&&String(r[k])===val)return false;
 if(op==='in'){const l=val.replace(/^\(|\)$/g,'').split(',').map(x=>x.replace(/^"|"$/g,''));if(!l.includes(String(r[k])))return false;}
 if(op==='is'&&val==='null'&&r[k]!==null)return false;}return true;});
const PARTES=[{id:'pt1',processo_id:'pr2',pessoa_id:'pe2',papel_id:'pp1',herdeiro_de_id:'pe1',principal:false,quota:50,documentos:{},ordem:1,ativo:true}];
const rpc={processos_da_pessoa:[{processo_id:'pr1',papel:'titular'},{processo_id:'pr2',papel:'titular'}],eh_admin_sistema:true,docs_pastas_garantir:{ok:true},pastas_pesquisa_garantir:{ok:true},
 documentos_faltando:require('./dados_ficha').FALT,calculo_do_processo:{versao:3,situacao:'conferido',valor_restituir:18420.33},renata_ativa:true,peticao_pode:true,contrato_pode:true,
 pagamentos_minhas_permissoes:{ver:true},atendimentos_listar:[],disparos_da_pessoa:[],datajud_andamentos:AND,processo_linha_tempo:LT,
 origem_opcoes:{origens:[],campanhas:[]},pastas_sugeridas_listar:['Documentos pessoais','Documentos processuais','Documentos probatórios','Petições','Planilhas','Relatórios','Relatórios processuais','Outras'].map((n,i)=>({id:'ps'+i,nome:n,ordem:i+1,ativo:true}))};
const tab={pessoas:filtra([PESSOA,HERD]),processos:filtra([PROC,PROC2]),pastas_cliente:PASTAS,documentos:filtra(DOCS),
 documentos_vinculos:filtra([{documento_id:'d3',processo_id:'pr1',ativo:true}]),
 processos_partes:filtra(PARTES),pessoas_telefones:TEL,pessoas_emails:EML,pessoas_enderecos:END,etiquetas_catalogo:filtra(ETQ),
 tribunais_links:[{tribunal_chave:'TRF5',nome:'TRF-5 (PJe)',sistema:'PJe',link:'https://pje.exemplo.invalid/consulta',ordem:1}],
 teses:[{id:'t1',nome:'PSS: restituição da contribuição',sigla:'PSS',ativo:true,cor:'#3b6fd8',area_direito_id:'a1'},{id:'t2',nome:'PASEP',sigla:'PASEP',ativo:true,cor:'#f08c00',area_direito_id:'a1'}],
 areas_direito:[{id:'a1',nome:'Direito Previdenciário',ativo:true,ordem:1}],
 status_funil:[{id:'s1',nome:'Jurídico',fase:'juridico',cor:'#3b6fd8',ordem:1},{id:'s2',nome:'Em contato',fase:'captacao',cor:'#f08c00',ordem:2}],
 usuarios:[{id:'p1',nome_completo:'Victor Exemplo de Morais',auth_user_id:UID,eh_administrador:true,ativo:true,preferencias:{},tema:'light'},{id:'p2',nome_completo:'Helena Inventada Lima',ativo:true},{id:'p3',nome_completo:'Carla Fictícia Souza',ativo:true}]};
module.exports={rpc,tab};
