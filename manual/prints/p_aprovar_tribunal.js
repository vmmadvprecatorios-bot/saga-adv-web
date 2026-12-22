/* Print do Manual: filtro por tribunal em Para aprovar (21/12/2026). Sistema SIMULADO, dados inventados. */
const {tirar,fecha}=require('./base');const D=require('./dados_aprovar');
const h=new Date();const dh=(n,hr)=>{const d=new Date(h.getTime()+n*86400000);d.setHours(hr,5,0,0);return d.toISOString();};
const EM=[
 {msgid:'19d0000000000001',recebido_em:dh(-1,20),remetente:'projudi@tjgo.jus.br',assunto:'[PROJUDI]Informação de intimação/citação',situacao:'nao_entendida',leitor:'generico',
  motivo:'e-mail de tribunal sem número de processo (código NAO_ENTENDIDO)',trecho:'Há uma intimação na sua caixa do PROJUDI.',numero_email:null,processo_id:null,depois_em:null,link:null,texto_guardado:true},
 {msgid:'19d0000000000002',recebido_em:dh(-2,12),remetente:'eproc@jfrj.jus.br',assunto:'Movimentações Processuais - EPROC',situacao:'nao_entendida',leitor:'eproc',
  motivo:'e-Proc com número que não é CNJ (código NAO_ENTENDIDO)',trecho:null,numero_email:null,processo_id:null,depois_em:null,link:null,texto_guardado:false}];
const R=Object.assign({},D.rpc,{radar_email_pendentes:EM});
(async()=>{
 await tirar(Object.assign({},D,{rpc:R,altura:900,tela:'agentes_aprovar.html',arquivo:'agentes_tribunal',ls:{'saga-aprovar-graficos-ocultos':'1'},
  antes:async p=>{await p.click('.cx-trib .mm-btn');await p.waitForTimeout(400);await p.click('.cx-trib .mm-op:has(input[value="TRF5"])');await p.waitForTimeout(500);},
  marcas:[{sel:'.cx-trib .mm-btn',lado:'canto'},{sel:'.cx-trib .mm-op:has(input[value="TRF5"])',lado:'canto-esq'},{sel:'#area .cx-trib-selo',lado:'canto'},{sel:'[data-cx-limpar]',lado:'canto'}]}));
 await fecha();})();
