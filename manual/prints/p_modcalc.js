const {tirar,fecha}=require('./base');
const d=n=>new Date(Date.now()+n*86400000).toISOString();
const L={pode:true,admin:true,total:4,contas:{todos:4,vinculados:2,sem_ficha:1,descartados:1},itens:[
 {origem:'processo',processo_id:'pr1',nome:'Maria Exemplo da Silva',codigo:'VMM-09001-PSS',numero:'08001234520234058000',versao:2,situacao:'rascunho',por:'Helena Inventada Lima',atualizado_em:d(0),total:1457.74},
 {origem:'processo',processo_id:'pr2',nome:'João Inventado Souza',codigo:'VMM-09002-PSS',numero:'08012341120224058000',versao:4,situacao:'conferido',por:'Victor Exemplo de Morais',atualizado_em:d(-2),total:9820.10},
 {origem:'avulso',id:'av1',nome:'Cliente em análise (sem ficha)',titulo:'Simulação PSS',observacao:'conferir se vale entrar com a ação',docs:2,versao:1,situacao:'rascunho',por:'Helena Inventada Lima',atualizado_em:d(-1),total:3120.00},
 {origem:'avulso',id:'av2',nome:'Teste antigo',versao:1,situacao:'descartado',descartado_em:d(-6),descarte_motivo:'feito em duplicidade',por:'Carla Fictícia Souza',atualizado_em:d(-6),total:0}]};
(async()=>{
 await tirar({tela:'biblioteca_padrao_metalico_FINAL.html?aba=calculos',arquivo:'modelos_calculos',espera:3500,altura:950,rpc:{calculos_lista:L,peticao_pode:true},log:false,
  marcas:[{sel:'#ccsFiltros',lado:'canto'},{sel:'#ccsNovo',lado:'esquerda',dist:46},{sel:'[data-linha="0"]',lado:'canto-esq'},{sel:'[data-linha="2"] .ccs-acoes',lado:'canto'},{sel:'#ccSecao .ccs-calc',lado:'canto'}]});
 await fecha();})();
