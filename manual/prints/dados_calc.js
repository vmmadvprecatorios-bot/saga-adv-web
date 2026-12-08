const o=(arq,pag,tr)=>({arquivo:arq,pagina:pag,trecho:tr});
const ENT={beneficiario:'MARIA EXEMPLO DA SILVA',processo_execucao:'0800123-45.2023.4.05.8000',assunto:'Contribuição ao PSS sobre RRA',nm_meses:84,vendeu_prc:'Não',prc:'PRC900001-AL',
 data_base:'31/12/2022',data_pagamento:'26/12/2023',liq_principal:52310.40,liq_juros:18920.15,honorarios_req:0,pss_recolhido:5754.14,total_requisitorio:71230.55,loa:71230.55,principal_ate_1997:21400.10,principal_total_demonstrativo:52310.40,
 exercicios:'01/1995 a 12/2001',data_atualizacao:new Date().toLocaleDateString('pt-BR'),datas_retencao:'dezembro de 2023',pct_contratuais:0.25,pct_sucumbencia:0,pct_sarmento:0.114,pct_victor:0.136,pct_valdenor:0,
 _origem:{beneficiario:o('Requisitório.pdf',1,'Beneficiário: MARIA EXEMPLO DA SILVA'),processo_execucao:o('Requisitório.pdf',1,'Processo de execução 0800123-45.2023.4.05.8000'),prc:o('Requisitório.pdf',1,'Precatório PRC900001-AL'),
  data_base:o('Requisitório.pdf',1,'Data-base de cálculo 31/12/2022'),liq_principal:o('Requisitório.pdf',2,'Valor principal R$ 52.310,40'),liq_juros:o('Requisitório.pdf',2,'Valor dos juros R$ 18.920,15'),
  pss_recolhido:o('Espelho do TRF.pdf',1,'Contribuição PSS R$ 5.754,14'),total_requisitorio:o('Requisitório.pdf',2,'Valor total requisitado R$ 71.230,55'),data_pagamento:o('Espelho do TRF.pdf',1,'Depósito em 26/12/2023')},
 _conferidos:{beneficiario:true,processo_execucao:true,prc:true,data_base:true,liq_principal:true,liq_juros:true,data_pagamento:true,pss_recolhido:true}};
module.exports={calculo_do_processo:{pode:true,atual:{versao:2,situacao:'rascunho',criado_por_nome:'Helena Inventada Lima',criado_em:new Date().toISOString(),entradas:ENT}},ENT};
