/* Prints do Próximo passo do processo (cartão e caixa de comentários). */
const {tirar,fecha}=require('./base');const D=require('./dados_ficha');
const F='ficha_cliente_padrao_metalico_FINAL.html?pessoa_id=pe1&processo_id=pr1';
const iso=n=>new Date(Date.now()+n*86400000).toISOString();
const PASSO={exige:false,pode_comentar:true,pode_mudar:true,pode_tarefa:true,
 atual:{id:'ps1',proximo:'Pedir a expedição do requisitório',prazo:iso(6).slice(0,10),resp_nome:'Helena Inventada Lima',tarefa_id:'tf1',tarefa_concluida:false,autor_nome:'Victor Exemplo de Morais',criado_em:iso(-2),feito:'Conferi os cálculos homologados',revisar_desde:iso(-0.5),revisar_motivo:'Chegou intimação nova'},
 historico:[{criado_em:iso(-2),proximo:'Pedir a expedição do requisitório',prazo:iso(6).slice(0,10),autor_nome:'Victor Exemplo de Morais'},{criado_em:iso(-20),proximo:'Conferir os cálculos da União',autor_nome:'Helena Inventada Lima',substituido_em:iso(-2),substituido_por_nome:'Victor Exemplo de Morais',tarefa_concluida:true}],sugestao:null};
const R=Object.assign({},D.rpc,{processo_passo:PASSO});
(async()=>{
 await tirar(Object.assign({},D,{rpc:R,tela:F,arquivo:'ficha_proximo_passo',espera:3800,altura:1000,
  antes:async p=>{await p.evaluate(()=>{const e=document.getElementById('ppCartao');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-110);});await p.waitForTimeout(600);},
  marcas:[{sel:'#ppCartao .pp-txt',lado:'canto'},{sel:'#ppCartao .pp-meta',lado:'canto'},{sel:'#ppCartao .pp-aviso',lado:'canto'},{sel:'#ppCartao .pp-bts',lado:'canto'}],
  recorteSel:['#ppCartao'],recortePad:60}));
 await tirar(Object.assign({},D,{rpc:R,tela:F,arquivo:'ficha_comentarios',espera:3800,altura:1100,
  antes:async p=>{await p.evaluate(()=>{const e=document.querySelector('.input-comentario-wrap');e.scrollIntoView({block:'center'});});await p.waitForTimeout(500);
   const b=await p.$('.input-comentario-wrap .pp-abre');if(b){await b.click();await p.waitForTimeout(700);}
   await p.evaluate(()=>{const e=document.querySelector('.input-comentario-wrap');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-140);});await p.waitForTimeout(400);},
  marcas:[{sel:'.input-comentario-wrap .pp-abre',lado:'direita',dist:60},{sel:'.input-comentario-wrap .pp-corpo',lado:'canto'},{sel:'#btnMention',lado:'direita',dist:60},{sel:'#btnEnviarComentario',lado:'esquerda',dist:60}],
  recorteSel:['.input-comentario-wrap'],recortePad:50,log:false}));
 await fecha();})();
