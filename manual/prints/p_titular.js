/* Prints de Pedidos do titular (Administração) para o Manual: sistema SIMULADO, dados inventados. */
const {tirar,fecha}=require('./base');
const iso=ms=>new Date(ms).toISOString().slice(0,10),D=864e5,agora=Date.now();
const PED=[
 {id:3,nome:'Ana Inventada da Silva',cpf:'***.222.333-**',codigo:'VMM-08888',pessoa_id:'f9',tipos:['acesso','nao_contatar'],canal:'E-mail',o_que_pediu:'Pediu por e-mail para saber o que o escritório tem e para não receber mais cartas.',recebido_em:iso(agora-3*D),prazo:iso(agora+12*D),dias:12,situacao:'aberto',historico:[{em:new Date(agora-3*D).toISOString(),por:'p1',o_que:'Pedido registrado'}]},
 {id:2,nome:'Bruno Exemplo Costa',cpf:'***.444.555-**',codigo:null,tipos:['correcao'],canal:'WhatsApp',o_que_pediu:'O telefone da carta está errado.',recebido_em:iso(agora-13*D),prazo:iso(agora+2*D),dias:2,situacao:'em_andamento',historico:[]},
 {id:1,nome:'Carla Fictícia Souza',cpf:null,codigo:null,tipos:['anonimizar'],canal:'Carta',recebido_em:iso(agora-30*D),prazo:iso(agora-15*D),dias:-15,situacao:'respondido',resposta:'Respondido por carta: não há dados dela no SAGA.',historico:[]}
];
const ab=PED.filter(p=>['aberto','em_andamento'].includes(p.situacao));
const RPC={
 titular_pedidos_listar:c=>({contagem:{abertos:ab.length,vencendo:1,vencidos:0,encerrados:1},pedidos:c.p_filtro==='todos'?PED:c.p_filtro==='encerrados'?PED.filter(p=>!ab.includes(p)):ab}),
 titular_relatorio:{fichas:[{id:'f9',codigo:'VMM-08888',processos:2,processos_ativos:1,tem_perfil:true}],onde:[{onde:'Telefones da ficha',quantos:2},{onde:'Endereços da ficha',quantos:1},{onde:'Localização: contatos',quantos:5},{onde:'Cartas',quantos:3}],bases:[{id:5,situacao:'ativo',fontes:['ficha','listagem'],nao_enviar:false}],registro:{linhas:4},obs:'Processo em andamento e documentos de processo ficam guardados (a lei manda).'}
};
(async()=>{
 await tirar({tela:'pedidos_titular.html',arquivo:'pedidos_titular',espera:2200,altura:760,rpc:RPC,
  marcas:[{sel:'#ptNovo',lado:'canto'},{sel:'#ptNumeros',lado:'canto-esq'},{sel:'#ptFiltro',lado:'canto'},{sel:'.pt-linha .pt-prazo',lado:'canto'}]});
 await tirar({tela:'pedidos_titular.html',arquivo:'pedidos_titular_pedido',espera:2200,altura:980,rpc:RPC,
  antes:async p=>{await p.click('.pt-linha');await p.waitForTimeout(700);await p.click('#ptRel');await p.waitForTimeout(900);},
  marcas:[{sel:'#ptRel',lado:'canto'},{sel:'#ptNaoEnviar',lado:'canto'},{sel:'#ptRelPdf',lado:'direita'},{sel:'#ptSit',lado:'canto'},{sel:'#ptResp',lado:'canto'}]});
 await fecha();
})();
