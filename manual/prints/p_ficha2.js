/* Prints da ficha do cliente para o Manual (topo, processo, blocos, andamentos, linha do tempo, ler consulta,
   documentos pessoais, criar pastas). Sistema SIMULADO, dados inventados (dados_ficha2.js).
   Uso: node manual/prints/p_ficha2.js            (todas)
        node manual/prints/p_ficha2.js topo blocos (só algumas) */
const {tirar,fecha}=require('./base');const D=require('./dados_ficha2');
const F='ficha_cliente_padrao_metalico_FINAL.html?pessoa_id=pe1&processo_id=pr1';
const rolar=(sel,folga)=>async p=>{await p.evaluate(([s,f])=>{const e=document.querySelector(s);if(e)window.scrollTo(0,e.getBoundingClientRect().top+scrollY-f);},[sel,folga==null?110:folga]);await p.waitForTimeout(600);};
const base=o=>Object.assign({},D,{tela:F,espera:4000,largura:1440,altura:1000,escala:1.25},o);
const PRINTS={
 topo:()=>base({arquivo:'ficha_topo',
  antes:rolar('.ficha-header',90),
  marcas:[{sel:'[data-mod-alternar="topo"]',lado:'direita'},{sel:'#fichaCodigoCliente .ficha-codigo-par',lado:'direita'},{sel:['#ccTodos','#ccLerConsulta'],lado:'cima',dist:34},
   {sel:'.cc-grupo[data-cc] .cc-cab .client-contact-label',lado:'direita',dist:40},{sel:['[data-process-tab="pr1"]','#btnLocalizacao'],lado:'baixo',dist:40},{sel:['#btnNewProcess','#btnNovoRecurso'],lado:'baixo',dist:40}]}),
 processo:()=>base({arquivo:'ficha_processo',
  antes:rolar('#processStatusTags',150),
  marcas:[{sel:'#processStatusTags .ps-trib',lado:'esquerda',dist:40},{sel:'#btnOrigemProc',lado:'esquerda',dist:40},{sel:'#btnContatoCliente',lado:'baixo',dist:40},{sel:'#btnAddTag',lado:'baixo',dist:40}]}),
 blocos:()=>base({arquivo:'ficha_blocos',
  antes:async p=>{await p.click('#ccTodos');await p.waitForTimeout(700);await rolar('.ficha-header',90)(p);
   await p.click('.fb-org-btn');await p.waitForTimeout(600);
   await p.evaluate(()=>{window.SagaFichaBlocos&&SagaFichaBlocos.fechar('processo');});await p.waitForTimeout(700);},
  marcas:[{sel:['#fichaOrgMenu [data-fb-acao="abrir"]','#fichaOrgMenu [data-fb-acao="recolher"]'],lado:'esquerda',dist:40},{sel:'#fichaOrgMenu .fb-org-seg',lado:'esquerda',dist:40},
   {sel:'.fm-tit[data-mod="meio"] .fm-acoes',lado:'cima',dist:30},{sel:'[data-mod-alternar="meio"]',lado:'direita'},{sel:'[data-mod-alternar="lado"]',lado:'cima',dist:34},
   {sel:'[data-bloco="processo"] > .secao-titulo',lado:'baixo',dist:36}]}),
 andamentos:()=>base({arquivo:'ficha_andamentos',
  antes:async p=>{await p.evaluate(()=>SagaFichaBlocos.colunas('meio'));await p.waitForTimeout(900);await rolar('[data-bloco="andamentos"]',110)(p);await p.click('.and-quadro [data-and="ver"]').catch(()=>{});await p.waitForTimeout(700);await rolar('[data-bloco="andamentos"]',110)(p);},
  marcas:[{sel:'[data-bloco="andamentos"] > .secao-titulo',lado:'direita',dx:-300},{sel:'.and-quadro [data-and="atualizar"]',lado:'direita',dist:40},{sel:'.and-quadro .and-item.imp',lado:'direita',dist:40}]}),
 linha:()=>base({arquivo:'ficha_linha_tempo',
  antes:async p=>{await p.evaluate(()=>SagaFichaBlocos.abrir('linha_tempo',false));await p.waitForTimeout(1500);await rolar('[data-bloco="linha_tempo"]',100)(p);},
  marcas:[{sel:'.lt-tipos',lado:'cima',dist:30},{sel:'.lt-imp',lado:'esquerda',dist:40},{sel:'.lt-busca',lado:'cima',dist:30},{sel:'.lt-item:nth-child(2) .lt-cont',lado:'direita',dist:40},{sel:'[data-lt-mais]',lado:'direita',dist:40}]}),
 localizacao:()=>base({arquivo:'ficha_localizacao',
  antes:async p=>{await p.click('#ccLerConsulta');await p.waitForTimeout(900);
   await p.evaluate(async()=>{const mk=(linhas,n)=>new Promise(ok=>{const c=document.createElement('canvas');c.width=520;c.height=300;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,520,300);g.fillStyle='#1f3a68';g.fillRect(0,0,520,34);g.fillStyle='#fff';g.font='bold 16px Arial';g.fillText('CONSULTA DE EXEMPLO '+n+' (dados inventados)',12,23);g.fillStyle='#222';g.font='15px Arial';linhas.forEach((l,i)=>g.fillText(l,14,66+i*30));c.toBlob(b=>ok(new File([b],'print'+n+'.png',{type:'image/png'})),'image/png');});
    const a=await mk(['Nome: MARIA EXEMPLO DA SILVA','Telefones: (82) 90000-0000 / (82) 92222-2222','E-mail: maria.exemplo@exemplo.invalid'],1);
    const b=await mk(['ENDEREÇOS (exemplo)','Rua das Flores Exemplo, 10 - Maceió/AL','PARENTES (exemplo)','JOÃO EXEMPLO HERDEIRO - Filho'],2);
    const inp=document.querySelector('#loc2Zona input[type=file]');const dt=new DataTransfer();dt.items.add(a);dt.items.add(b);inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}));});
   await p.waitForTimeout(900);},
  marcas:[{sel:'#loc2LAlvo',lado:'esquerda',dist:40},{sel:'#loc2Zona',lado:'esquerda',dist:40},{sel:'#loc2Zona .loc2-print-x',lado:'cima',dist:30,pad:3},{sel:'#loc2Txt',lado:'esquerda',dist:40},{sel:'(//button[@data-salvar])[last()]',lado:'direita',dist:40}]}),
 pessoais:()=>base({arquivo:'ficha_docs_pessoais',escala:2,
  antes:rolar('#docsPessoais',160),
  marcas:[{sel:'#docsPessoais .dp-topo b',lado:'esquerda',dist:40},{sel:'#dpPuxarBtn',lado:'cima',dist:30},{sel:'#docsPessoais [data-doc-pessoal]',lado:'cima',dist:30},{sel:'[data-dp-tirar]',lado:'direita',dist:40},
   {sel:'#documentList',lado:'esquerda',dist:40}],
  recorteSel:['#docsPessoais','#documentList'],recortePad:90}),
 pastas:()=>base({arquivo:'ficha_criar_pastas',
  antes:async p=>{await p.click('#btnNovaPasta');await p.waitForTimeout(1200);},
  marcas:[{sel:'#pcLista',lado:'esquerda',dist:40},{sel:'#pcOrganizar',lado:'direita',dist:40},{sel:'#pastasCriarModal .pc-livre',lado:'esquerda',dist:40},{sel:'#pcCriar',lado:'direita',dist:40}]})
};
(async()=>{const quais=process.argv.slice(2);for(const k of Object.keys(PRINTS)){if(quais.length&&!quais.includes(k))continue;await tirar(PRINTS[k]());}await fecha();})();
