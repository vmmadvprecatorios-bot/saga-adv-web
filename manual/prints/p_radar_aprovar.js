/* Print do Manual: e-mails que o robô não entendeu em Para aprovar (19/12/2026). Sistema SIMULADO, dados inventados. */
const {tirar,fecha}=require('./base');const D=require('./dados_aprovar');
const h=new Date();const dh=(n,hr)=>{const d=new Date(h.getTime()+n*86400000);d.setHours(hr,5,0,0);return d.toISOString();};
const EM=[
 {msgid:'19c0000000000001',recebido_em:dh(-1,20),remetente:'projudi@tjgo.jus.br',assunto:'[PROJUDI]Informação de intimação/citação',situacao:'nao_entendida',leitor:'generico',
  motivo:'e-mail de tribunal sem número de processo (código NAO_ENTENDIDO)',trecho:'O Poder Judiciário do Estado de Goiás informa que está disponível uma intimação/citação referente ao processo nº. 5000001.11 em sua caixa de entrada no Sistema PROJUDI.',
  numero_email:null,processo_id:null,depois_em:null,link:'https://mail.google.com/mail/#all/19c0000000000001',texto_guardado:true},
 {msgid:'19c0000000000002',recebido_em:dh(-20,12),remetente:'eproc@jfrj.jus.br',assunto:'Movimentações Processuais - EPROC Seção Judiciária do Rio de Janeiro',situacao:'nao_entendida',leitor:'eproc',
  motivo:'e-Proc com número de processo que não é CNJ (código NAO_ENTENDIDO)',trecho:null,numero_email:null,processo_id:null,depois_em:null,link:'https://mail.google.com/mail/#all/19c0000000000002',texto_guardado:false}];
const R=Object.assign({},D.rpc,{radar_email_pendentes:EM});
(async()=>{
 await tirar(Object.assign({},D,{rpc:R,altura:1000,tela:'agentes_aprovar.html?casos=sem',arquivo:'agentes_emails',ls:{'saga-aprovar-graficos-ocultos':'1'},
  marcas:[{sel:'[data-cx-n="sem"]',lado:'canto'},{sel:'[data-rea-id="19c0000000000001"] .rea-trecho',lado:'canto'},{sel:'[data-rea-id="19c0000000000001"] .acoes',lado:'canto-esq'}]}));
 await tirar(Object.assign({},D,{rpc:R,altura:900,tela:'agentes_aprovar.html?casos=sem',arquivo:'agentes_emails_lancar',ls:{'saga-aprovar-graficos-ocultos':'1'},
  antes:async p=>{await p.click('[data-rea="lancar"][data-id="19c0000000000001"]');await p.waitForTimeout(700);await p.type('#reaNum','50000011120998090001');await p.waitForTimeout(200);},
  marcas:[{sel:'#reaNum',lado:'canto'},{sel:'#reaTrib',lado:'canto'},{sel:'#reaTexto',lado:'canto'},{sel:'#reaOk',lado:'canto-esq'}]}));
 await fecha();})();
