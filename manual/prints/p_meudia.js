/* Prints do Manual, parte "Meu dia" (Painel geral, Minhas Tarefas, Agenda, sino, menu da foto, Notas), no sistema SIMULADO.
   Uso: node manual/prints/p_meudia.js            (todas)
        node manual/prints/p_meudia.js tarefas agenda   (só as escolhidas) */
'use strict';
const {tirar,fecha}=require('./base');const D=require('./dados_meudia');
const so=process.argv.slice(2);const quero=n=>!so.length||so.includes(n);

const PRINTS={
 dashboard:()=>tirar({tela:'dashboard_padrao_metalico.html',arquivo:'dashboard',espera:2600,altura:1500,
  rpc:{painel_geral:D.PAINEL,saude_painel:D.SAUDE,roteiro_painel_geral:{ok:false}},
  antes:async p=>{await p.evaluate(()=>{const e=document.getElementById('pgPrazos');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-110);});await p.waitForTimeout(400);},
  marcas:[{sel:'#pgPrazos',lado:'canto'},{sel:'#pgRobos',lado:'canto'},{sel:'#pgCartoes .pg-cartao:nth-child(3)',lado:'canto'},{sel:'#pgProd',lado:'canto'},{sel:'#pgMaisBt',lado:'canto'}]}),

 tarefas_celular:()=>tirar({tela:'minhas_tarefas.html',arquivo:'tarefas_celular',espera:4000,largura:390,altura:844,escala:2,celular:true,tab:D.TAB_TAREFAS,rpc:D.RPC_TAREFAS,
  marcas:[{sel:'#btnFiltrosCel',lado:'canto'}]}),
 tarefas:()=>tirar({tela:'minhas_tarefas.html',arquivo:'tarefas',espera:4000,altura:900,tab:D.TAB_TAREFAS,rpc:D.RPC_TAREFAS,
  marcas:[{sel:'#btnNovaTarefa',lado:'canto'},{sel:'#btnResumoTarefas',lado:'canto'},{sel:'#dropFiltroEtiqueta',lado:'canto'},{sel:'#btnTogglePainelFiltros',lado:'canto'},{sel:'(//*[contains(@class,"card-tarefa") or contains(@class,"cartao-tarefa")][.//*[contains(text(),"Manutenção")]])[last()]',lado:'canto'}]}),

 tarefas_colunas:()=>tirar({tela:'minhas_tarefas.html',arquivo:'tarefas_colunas',espera:4000,altura:900,tab:D.TAB_TAREFAS,rpc:D.RPC_TAREFAS,
  recorte:{x:235,y:300,width:1000,height:600},
  marcas:[{sel:'.chip-coluna-oculta',lado:'cima',dist:22},{sel:'[data-ocultas="todas"]',lado:'canto'},{sel:'(//*[contains(@class,"numero-processo-card")])[1]',lado:'direita',dist:40},{sel:'[data-coluna-id="c2"] .coluna-kanban-header',lado:'canto'}]}),
 tarefas_etiquetas:()=>tirar({tela:'minhas_tarefas.html',arquivo:'tarefas_etiquetas',espera:4000,altura:900,tab:D.TAB_TAREFAS,rpc:D.RPC_TAREFAS,
  antes:async p=>{await p.click('#dropFiltroEtiqueta .dropdown-custom-valor');await p.waitForTimeout(700);},
  recorteSel:['#dropFiltroEtiqueta','#listaMultiEtiqueta'],recortePad:60,
  marcas:[{sel:'[data-et="e1"] .mef-nome',lado:'esquerda',dist:40},{sel:'[data-et="e1"] .mef-n',lado:'cima',dist:30},{sel:['(//*[@data-mover="e2"])[1]','[data-editar="e2"]'],lado:'direita',dist:34},{sel:'.mef-nova',lado:'esquerda',dist:40}]}),
 nova_tarefa:()=>tirar({tela:'minhas_tarefas.html',arquivo:'nova_tarefa',espera:4000,altura:1300,tab:D.TAB_TAREFAS,rpc:D.RPC_TAREFAS,
  antes:async p=>{await p.click('#btnNovaTarefa');await p.waitForTimeout(700);await p.fill('#inputTituloTarefa','Protocolar manifestação sobre o cálculo');
   await p.click('.opcao-tipo-tarefa[data-tipo="processo"]');await p.click('#btnTfMais');await p.click('#modalTarefa >> text="10"').catch(()=>{});await p.waitForTimeout(600);},
  marcas:[{sel:'#inputTituloTarefa',lado:'canto'},{sel:'.toggle-tipo-tarefa',lado:'canto'},{sel:'#selectColunaTarefaCustom',lado:'canto'},{sel:'//input[@id="inputDataPrazoTarefa"]/..',lado:'canto'},{sel:'#btnSalvarTarefa',lado:'canto'}]}),

 agenda:()=>tirar({tela:'calendario_padrao_metalico.html',arquivo:'agenda',espera:4000,altura:1000,tab:D.TAB_AGENDA,rpc:D.RPC_AGENDA,
  marcas:[{sel:'#btnNovoCompromisso',lado:'canto-esq'},{sel:'#btnMarcarAtendimento',lado:'canto'},{sel:'#btnMeusHorarios',lado:'canto'},{sel:'#btnEscopoEscritorio',lado:'canto'}]}),
 marcar_atendimento:()=>tirar({tela:'calendario_padrao_metalico.html',arquivo:'marcar_atendimento',espera:4000,altura:1350,tab:D.TAB_AGENDA,rpc:D.RPC_AGENDA,
  antes:async p=>{await p.click('#btnMarcarAtendimento');await p.waitForTimeout(800);await p.fill('[data-s="cliTermo"]','Maria');await p.waitForTimeout(900);
   await p.click('[data-cli="pe1"]');await p.waitForTimeout(900);await p.click('.sat-slot.livre >> nth=2');await p.click('[data-mod="telepresencial"]');await p.waitForTimeout(300);await p.click('[data-canal="whatsapp"]');await p.waitForTimeout(700);},
  marcas:[{sel:'[data-s="cliSel"]',lado:'canto'},{sel:'[data-s="resp"]',lado:'canto'},{sel:'.sat-slot.active',lado:'cima',dist:24},{sel:'[data-s="segMod"]',lado:'canto'},{sel:'.sat-pe [data-a="salvar"]',lado:'canto'}]}),

 sino:()=>tirar({tela:'dashboard_padrao_metalico.html',arquivo:'sino',espera:3000,altura:900,rpc:{painel_geral:D.PAINEL,saude_painel:D.SAUDE,roteiro_painel_geral:{ok:false}},tab:{notificacoes:D.NOTIFS},
  antes:async p=>{await p.click('#notifBtn');await p.waitForTimeout(900);},recorte:{x:560,y:0,width:880,height:560},
  marcas:[{sel:'#notifBtn',lado:'canto-esq'}]}),
 menu_foto:()=>tirar({tela:'dashboard_padrao_metalico.html',arquivo:'menu_foto',espera:3000,altura:900,rpc:{painel_geral:D.PAINEL,saude_painel:D.SAUDE,roteiro_painel_geral:{ok:false}},
  antes:async p=>{await p.click('#avatarTop');await p.waitForTimeout(700);},recorte:{x:840,y:0,width:600,height:460},
  marcas:[{sel:['#avatarTop','#avatarPop'],lado:'esquerda',dist:46}]}),

 notas:()=>tirar({tela:'notas.html',arquivo:'notas',espera:3500,altura:900,tab:D.TAB_NOTAS,
  marcas:[{sel:'#btnNova',lado:'esquerda',dist:40},{sel:'#pillsVisao',lado:'canto'},{sel:'[data-f="comp"]',lado:'canto'}]}),
};

(async()=>{
 for(const n of Object.keys(PRINTS)){if(!quero(n))continue;try{await PRINTS[n]();}catch(e){console.log('FALHOU',n,e.message);}}
 await fecha();})();
