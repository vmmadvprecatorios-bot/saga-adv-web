const {tirar,fecha}=require('./base');const D=require('./dados_ficha');const C=require('./dados_calc');
const F='ficha_cliente_padrao_metalico_FINAL.html?pessoa_id=pe1&processo_id=pr1';
const R=Object.assign({},D.rpc,{calculo_do_processo:C.calculo_do_processo});
const M={1:[{sel:'.cl-passos',lado:'canto'},{sel:'#clLeitor',lado:'canto'},{sel:'#clFiltro',lado:'canto'},{sel:'#clc_prc',lado:'esquerda',dist:46}],
 2:[{sel:'.cl-passos',lado:'canto'}],
 3:[{sel:'#calcModal .cl-grandes',lado:'canto'},{sel:"//*[starts-with(normalize-space(),'Como chegamos')][1]",lado:'direita',dist:40},{sel:"//button[contains(normalize-space(),'Planilhas do cálculo')]",lado:'cima',dist:40},{sel:"//button[starts-with(normalize-space(),'Conferi: salvar')]",lado:'cima',dist:40}]};
const abrir=async(p,passo)=>{await p.click('[data-calculo-pss]');await p.waitForTimeout(2200);if(passo>1){await p.click('[data-cl-passo="'+passo+'"]');await p.waitForTimeout(1500);}};
(async()=>{
 await tirar(Object.assign({},D,{rpc:R,tela:F,arquivo:'calculo_botao',espera:3500,altura:1000,
  antes:async p=>{await p.evaluate(()=>{const e=document.querySelector('[data-calculo-pss]');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-260);});await p.waitForTimeout(600);},
  marcas:[{sel:'[data-calculo-pss]',lado:'direita',dist:46}]}));
 for(const [n,arq] of [[1,'calculo_passo1'],[2,'calculo_passo2'],[3,'calculo_passo3']])
  await tirar(Object.assign({},D,{rpc:R,tela:F,arquivo:arq,espera:3500,altura:1000,antes:async p=>abrir(p,n),marcas:M[n]}));
 await fecha();})();
