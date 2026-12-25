/* Prints do WhatsApp da equipe (dados inventados). */
const {tirar,fecha}=require('./base');const W=require('./dados_whatsapp');
const SVG='<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" fill="#dfe6ee"/><text x="160" y="105" font-size="20" text-anchor="middle" fill="#567">foto inventada</text></svg>';
const O={tela:'whatsapp_equipe.html',espera:3200,altura:1000,rpc:{whatsapp_painel:c=>W.painel(c.p||{}),whatsapp_conversa:c=>W.conversa(c.p_conversa),whatsapp_conversa_etiquetas:null},
 storage:(p,m)=>/sign/.test(p)?{signedURL:'/object/sign/x.svg?token=t'}:undefined,imagem:()=>SVG};
(async()=>{
 await tirar(Object.assign({},O,{arquivo:'whatsapp_equipe',
  marcas:[{sel:"//button[@data-wq-visao='funil']/..",lado:'canto'},{sel:'.wq-kpis',lado:'canto-esq'},{sel:'.wq-col',lado:'canto',dy:40},{sel:'#wqBusca',lado:'canto-esq'}]}));
 await tirar(Object.assign({},O,{arquivo:'whatsapp_conversa',
  antes:async p=>{await p.click('.wq-card[data-wq-abrir="c1"]');await p.waitForSelector('#wqConversa.aberto .wq-b');await p.waitForTimeout(600);},
  marcas:[{sel:'#wqConvCorpo',lado:'canto-esq'},{sel:'[data-wq-etqtog="t2"]',lado:'canto'},{sel:'[data-wq-responder]',lado:'canto'},{sel:'#wqConvRod',lado:'canto-esq'}]}));
 await fecha();})();
