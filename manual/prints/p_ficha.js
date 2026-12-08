const {tirar,fecha}=require('./base');const D=require('./dados_ficha');
const F='ficha_cliente_padrao_metalico_FINAL.html?pessoa_id=pe1&processo_id=pr1';
const LS={'saga-pastas-abertas-pe1':JSON.stringify(['f1','f1a','f2','f2a','f3','f3a'])};
(async()=>{
 await tirar(Object.assign({},D,{tela:F,arquivo:'ficha_docs_processo',espera:3500,altura:1700,ls:LS,
  antes:async p=>{await p.evaluate(()=>{const e=document.getElementById('docsFaltam');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-90);});await p.waitForTimeout(700);},
  marcas:[{sel:'#docsFaltam .fd-resumo-topo',lado:'canto-esq'},{sel:'#docsFaltam .fd-acoes',lado:'canto'},{sel:'[data-pasta-no="f1a"]',lado:'canto'},{sel:'[data-pasta-no="f2a"] .fd-exig',lado:'canto'}],
  recorteSel:['#docsFaltam','[data-pasta-no="f2a"] .fd-exig'],recortePad:40}));
 await fecha();})();
