/* Protótipo (08/12/2026): "Encaminhar documentos de um cliente" no grupo de documentos do Chat, banco SIMULADO, dados inventados.
   Uso: node manual/prints/p_chat_pacotes.js [pasta de saída] */
const {tirar,fecha}=require('./base');
const fs=require('fs'),path=require('path'),os=require('os');
const SAIDA=process.argv[2]||path.resolve(__dirname,'..','img');
const GRUPO='11111111-1111-4111-8111-111111111111';
const agora=Date.now(),iso=m=>new Date(agora-m*60000).toISOString();
const conv=[{id:GRUPO,tipo:'grupo',nome_grupo:'Envio de Documentos',finalidade:'documentos',criado_em:iso(9000),criado_por_id:'p1',
  participantes:[{usuario_id:'p1',papel:'admin'},{usuario_id:'p2',papel:'comentador'},{usuario_id:'p3',papel:'comentador'},{usuario_id:'p9',papel:'comentador'}]}];
const usuarios=[{id:'p1',auth_user_id:'00000000-0000-4000-8000-000000000001',nome_completo:'Victor Exemplo de Morais',nome:'Victor',eh_administrador:true,ativo:true},{id:'p2',nome_completo:'Helena Inventada Lima',ativo:true},{id:'p3',nome_completo:'Carla Fictícia Souza',ativo:true},{id:'p9',nome_completo:'Renata',ativo:true}];
const msgs=[
 {id:'m1',conteudo:'Bom dia! Vou mandar os documentos da Maria pela pasta agora.',editada:false,criado_em:iso(95),autor_id:'p3',conversa_id:GRUPO,autor:{id:'p3',nome_completo:'Carla Fictícia Souza'},anexos:[]},
 {id:'m2',conteudo:'Documentos de Maria Exemplo da Silva (VMM-09999)',editada:false,criado_em:iso(80),autor_id:'p3',conversa_id:GRUPO,autor:{id:'p3',nome_completo:'Carla Fictícia Souza'},anexos:[]},
 {id:'m3',conteudo:'Documentos de José Inventado Pereira (VMM-08888)',editada:false,criado_em:iso(30),autor_id:'p2',conversa_id:GRUPO,autor:{id:'p2',nome_completo:'Helena Inventada Lima'},anexos:[]}];
const pastas=[
 {id:'pk1',mensagem_id:'m2',situacao:'organizado',cliente:'Maria Exemplo da Silva',cliente_codigo:'VMM-09999',processo_codigo:'VMM-09999-PSS',tese:'PSS',autor:'Carla Fictícia Souza',
  pessoas:[{chave:'t',nome:'Maria Exemplo da Silva'},{chave:'p:x',nome:'Ana Exemplo da Silva',parentesco:'herdeira (filha)'}],
  arquivos:[{nome_arquivo:'IMG_2231.jpg',dono_nome:'Maria Exemplo da Silva',tipo_doc:'RG',na_ficha:true},{nome_arquivo:'conta_luz.pdf',dono_nome:'Maria Exemplo da Silva',tipo_doc:'Comprovante de residência',na_ficha:true},
   {nome_arquivo:'IMG_2232.jpg',dono_nome:'Ana Exemplo da Silva',tipo_doc:'RG',na_ficha:true},{nome_arquivo:'contracheque_out.pdf',dono_nome:'Maria Exemplo da Silva',tipo_doc:'Contracheque',na_ficha:true}],
  resumo:'Organizei os documentos de Maria Exemplo da Silva (VMM-09999-PSS).\n\nFalta da titular:\n- Procuração assinada\n- Requisitório ou espelho\n\nFalta da herdeira Ana Exemplo da Silva:\n- Certidão de nascimento'},
 {id:'pk2',mensagem_id:'m3',situacao:'enviado',cliente:'José <img src=x onerror=window.__xss=1> Pereira',cliente_codigo:'VMM-08888',processo_codigo:null,autor:'Helena Inventada Lima',
  pessoas:[{chave:'t',nome:'José Inventado Pereira'}],arquivos:[{nome_arquivo:'cnh_frente.jpg',dono_nome:'José Inventado Pereira',tipo_doc:'CNH'},{nome_arquivo:'certidao_casamento.pdf',dono_nome:'José Inventado Pereira',tipo_doc:'Certidão de casamento'}]}];
let arqN=0;
const rpc={
 chat_nao_lidas:[],chat_pacotes_da_conversa:pastas,chat_pacote_meu_rascunho:null,
 busca_global:()=>({pessoas:[{id:'pes1',nome_completo:'Maria Exemplo da Silva',codigo:'VMM-09999'},{id:'pes2',nome_completo:'Maria Exemplo Santos',codigo:'VMM-07777'}],processos:[]}),
 chat_pacote_opcoes:()=>({nome:'Maria Exemplo da Silva',codigo:'VMM-09999',
   processos:[{id:'pr1',codigo:'VMM-09999-PSS',tese:'PSS',fase:'Jurídico',etapa:'Documentação Recebida',numero:'08001234520264058000'},{id:'pr2',codigo:'VMM-09999-IRRRA',tese:'IR-RRA',fase:'Captação',etapa:'Documentação pedida'}],
   partes:[{processo_id:'pr1',pessoa_id:'her1',nome:'Ana Exemplo da Silva',papel:'herdeira (filha)'},{processo_id:'pr1',pessoa_id:'her2',nome:'Pedro Exemplo da Silva',papel:'herdeiro (filho)'}]}),
 chat_pacote_salvar:()=>({id:'novo1'}),chat_pacote_enviar:()=>({ok:true,mensagem_id:'m9',arquivos:4}),chat_pacote_arquivo_tirar:{ok:true},chat_pacote_arquivo_registrar:()=>({id:'a'+(++arqN),dono_chave:null}),chat_pacote_arquivo_marcar:{ok:true},
};
const tab={chat_conversas:conv,chat_participantes:conv[0].participantes,chat_mensagens:msgs.slice().reverse(),usuarios:(q)=>q.get('auth_user_id')?[usuarios[0]]:usuarios,chat_read_receipts:[],chat_reacoes:[],chat_marcacoes:[]};
async function injeta(page){
 const item=await page.$('[data-conversa-id], .item-conversa, .conversa-item, [onclick*="abrirConversa"]');if(item)await item.click();
 await page.waitForTimeout(1500);
}
(async()=>{
 const base={tela:'chat_interno_padrao_metalico.html',rpc,tab,espera:2500,altura:900,log:!!process.env.LOG};
 await tirar(Object.assign({},base,{arquivo:path.join(SAIDA,'proto_pasta_1_grupo.jpg'),antes:async page=>{await injeta(page);
   await page.click('[data-cp-ver="pk1"]').catch(()=>{});await page.waitForTimeout(500);
   await page.evaluate(()=>{const s=document.getElementById('mensagensScroll');if(s)s.scrollTop=s.scrollHeight;});}}));
 await tirar(Object.assign({},base,{arquivo:path.join(SAIDA,'proto_pasta_2_janela.jpg'),altura:1050,antes:async page=>{await injeta(page);
   await page.click('#cpBtnEncaminhar');await page.waitForTimeout(600);
   await page.fill('#cpBusca','maria exemplo');await page.waitForTimeout(900);
   await page.click('#cpLista button');await page.waitForTimeout(900);
   await page.check('#cpProcs input[value="pr1"]');await page.waitForTimeout(500);
   await page.check('#cpPessoas input[value="p:her1"]');await page.waitForTimeout(300);
   const dir=path.join(os.tmpdir(),'proto_arqs');fs.mkdirSync(dir,{recursive:true});
   const nomes=['IMG_2231.jpg','conta_luz.pdf','IMG_2232.jpg','contracheque_out.pdf'];nomes.forEach(n=>fs.writeFileSync(path.join(dir,n),'x'.repeat(180000)));
   await page.setInputFiles('#cpInput',nomes.map(n=>path.join(dir,n)));await page.waitForTimeout(1500);
   const sel=await page.$$('#cpArqs select[name=dono]'),t=await page.$$('#cpArqs select[name=tipo]');
   if(sel[0]){await sel[0].selectOption('t');await t[0].selectOption('RG');}
   if(sel[1]){await sel[1].selectOption('t');await t[1].selectOption('Comprovante de residência');}
   if(sel[2]){await sel[2].selectOption('p:her1');await t[2].selectOption('RG');}
   await page.fill('#cpObs','A cliente manda a procuração assinada amanhã.');await page.waitForTimeout(900);
   if(process.env.ENVIAR){await page.selectOption('#cpArqs select[name=dono] >> nth=3','t');await page.waitForTimeout(400);await page.click('#cpEnviar');await page.waitForTimeout(1200);}
   const x=await page.evaluate(()=>window.__xss||0);console.log('xss executou:',x);
  }}));
 await tirar(Object.assign({},base,{arquivo:path.join(SAIDA,'proto_pasta_3_celular.jpg'),largura:390,altura:844,escala:2,celular:true,antes:async page=>{await injeta(page);
   const b=await page.$('#cpBtnEncaminhar');if(b&&await b.isVisible())await b.click();await page.waitForTimeout(600);
   await page.fill('#cpBusca','maria exemplo');await page.waitForTimeout(900);await page.click('#cpLista button');await page.waitForTimeout(900);
   const dir=path.join(os.tmpdir(),'proto_arqs');await page.setInputFiles('#cpInput',[path.join(dir,'IMG_2231.jpg'),path.join(dir,'conta_luz.pdf')]);await page.waitForTimeout(1200);
   await page.evaluate(()=>{const c=document.querySelector('#cpModal .cp-caixa');c.scrollTop=c.scrollHeight;});await page.waitForTimeout(300);
  }}));
 await fecha();
})();
