/* Teste do saga_texto_intimacao.js com textos INVENTADOS (nunca texto real de cliente).
   node ferramentas/teste_texto_intimacao.js  -> sai com código 1 se algo falhar */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..');
const win={};win.window=win;
const ctx=vm.createContext({window:win,document:{getElementById:()=>1,head:{appendChild(){}}},console});
vm.runInContext(fs.readFileSync(path.join(raiz,'saga_texto.js'),'utf8'),ctx);
vm.runInContext(fs.readFileSync(path.join(raiz,'saga_texto_intimacao.js'),'utf8'),ctx);
const T=win.SagaTextoIntimacao;
let falhas=0;
function ok(cond,msg){if(!cond){falhas++;console.log('FALHOU: '+msg);}else console.log('ok: '+msg);}

// 1) CLASSE com a palavra SENTENÇA não é o título do ato
const t1='PODER JUDICIÁRIO JUSTIÇA FEDERAL DA 5ª REGIÃO PROCESSO: 0809999-11.2025.4.05.8000 CLASSE: CUMPRIMENTO DE SENTENÇA CONTRA A FAZENDA PÚBLICA (12078) EXEQUENTE: FULANA INVENTADA DE TESTE Advogado do(a) EXEQUENTE: CICRANO EXEMPLO - AL00000 EXECUTADO: UNIÃO FEDERAL DESPACHO 1. Intime-se a parte executada para, querendo, impugnar a execução no prazo de 30 (trinta) dias. 2. Decorrido o prazo, voltem conclusos. Maceió, 01/12/2026. Juiz(a) Federal';
const a1=T.analisar(t1);
ok(a1.titulo==='DESPACHO','título do ato é DESPACHO (veio: '+a1.titulo+')');
ok(a1.cab.some(l=>/^CLASSE:\s*CUMPRIMENTO DE SENTENÇA CONTRA A FAZENDA PÚBLICA/.test(l)),'linha CLASSE inteira no cabeçalho');
ok(a1.cab.some(l=>/^EXECUTADO:/.test(l)),'EXECUTADO fica no cabeçalho, em linha própria');
ok(a1.corpo.length>=2&&/^1\. Intime-se/.test(a1.corpo[0]),'corpo começa no item 1');

// 2) SENTENÇA de verdade continua sendo título
const t2='PROCESSO: 0801111-22.2024.4.05.8001 CLASSE: PROCEDIMENTO COMUM CÍVEL AUTOR: PESSOA FICTÍCIA RÉU: INSTITUTO EXEMPLO SENTENÇA I - RELATÓRIO Trata-se de ação inventada para teste. II - FUNDAMENTAÇÃO 1. O pedido é procedente por razões de teste. 2. Não há preliminares. III - DISPOSITIVO Julgo procedente o pedido. Maceió, 02/12/2026.';
const a2=T.analisar(t2);
ok(a2.titulo==='SENTENÇA','SENTENÇA de verdade é o título (veio: '+a2.titulo+')');
const secs=a2.corpo.filter(p=>p&&p.sec).map(p=>p.sec);
ok(secs.includes('II - FUNDAMENTAÇÃO'),'"II - FUNDAMENTAÇÃO" em linha própria (seções: '+JSON.stringify(secs)+')');
const iFund=a2.corpo.findIndex(p=>p&&p.sec==='II - FUNDAMENTAÇÃO');
ok(iFund>=0&&typeof a2.corpo[iFund+1]==='string'&&/^1\. O pedido/.test(a2.corpo[iFund+1]),'item 1 começa parágrafo depois da seção');
ok(a2.corpo.some(p=>typeof p==='string'&&/^2\. Não há/.test(p)),'item 2 em parágrafo próprio');
ok(secs.includes('III - DISPOSITIVO'),'"III - DISPOSITIVO" em linha própria');

// 3) EMBARGOS DE DECLARAÇÃO / DECISÃO dentro do cabeçalho
const t3='PROCESSO: 0802222-33.2023.4.05.8000 CLASSE: EMBARGOS À EXECUÇÃO ASSUNTO: REVISÃO DE DECISÃO ADMINISTRATIVA EMBARGANTE: UNIÃO EMBARGADO: PESSOA INVENTADA DECISÃO Recebo os embargos. Intimem-se.';
const a3=T.analisar(t3);
ok(a3.titulo==='DECISÃO','DECISÃO depois do cabeçalho é o título (veio: '+a3.titulo+')');
ok(a3.cab.some(l=>/^ASSUNTO: REVISÃO DE DECISÃO ADMINISTRATIVA$/.test(l)),'ASSUNTO com DECISÃO no meio fica inteiro');

console.log(falhas?('\n'+falhas+' falha(s)'):'\nTudo certo');
process.exit(falhas?1:0);
