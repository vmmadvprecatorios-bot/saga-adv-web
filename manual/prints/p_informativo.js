/* Print do Informativo aos clientes (tela Cartas; dados inventados). Uso: node manual/prints/p_informativo.js */
const {tirar,fecha}=require('./base');
const BL=k=>[{tipo:'titulo_peca',texto:'Informativo '+k},{tipo:'paragrafo',texto:'Prezado(a) cliente,'}];
const PAINEL={total:9,por:{'email:pendente':3,'email:na_fila_email':1,'carta:pendente':4,'carta:impressa':0,'sem_contato:pendente':1},identidades:{vmm:6,ancref:2,sarmento:1},herdeiros:1,sem_herdeiro:1,cartas_de:5,cartas_ate:8,
 modelo_email:'m1',novos:0,atualizados:0,sairam:0,texto:{blocos:{vmm:BL('VMM'),sarmento:BL('SCS'),ancref:BL('ANCREF')}}};
const L=(n,nome,canal,ident,x)=>Object.assign({id:'i'+n,num:n,pessoa_id:'p'+n,titular_id:'t'+n,processo_id:'pr'+n,herdeiro:false,identidade:ident,canal,email:canal==='email'?'cliente'+n+'@exemplo.invalid':null,
 destinatario:nome,titular:nome,codigo:'VMM-0900'+n,logradouro:'Rua Inventada',numero:String(10*n),complemento:'',bairro:'Centro',cidade:'Maceió',uf:'AL',cep:'57000000',situacao:'pendente',motivo:null},x||{});
const LINHAS=[L(1,'Ana Fictícia Rocha','email','vmm'),L(2,'João Inventado Souza','email','vmm'),L(3,'Lúcia Hipotética Prado','email','ancref'),L(4,'Pedro Modelo Alves','email','vmm',{situacao:'na_fila_email'}),
 L(5,'Maria Exemplo da Silva','carta','vmm'),L(6,'Carlos Simulado Lins','carta','ancref',{herdeiro:true,titular:'Espólio Inventado Lins'}),L(7,'Rita Modelo Prado','carta','sarmento'),L(8,'Hugo Teste Nunes','carta','vmm'),
 L(9,'Titular Falecido Exemplo','sem_contato','vmm',{cep:null,logradouro:null,motivo:'Titular falecido sem herdeiro cadastrado: cadastre os herdeiros em Partes do processo e monte a lista de novo.'})];
const itens=c=>{const p=c.p||{};const l=LINHAS.filter(x=>(!p.canal||x.canal===p.canal)&&(!p.situacao||x.situacao===p.situacao)&&(!p.de||x.num>=p.de)&&(!p.ate||x.num<=p.ate));return {total:l.length,linhas:l.slice(p.offset||0,(p.offset||0)+(p.limite||50))};};
(async()=>{
 await tirar({tela:'cartas.html',arquivo:'informativo_clientes',espera:3000,altura:1100,
  rpc:{eh_admin_sistema:true,cartas_lotes_painel:[],cartas_fila_painel:{config:{},identidades:[],contatos:[],teses:[]},cartas_listar:{total:0,contagem:{},teses:[],linhas:[]},
   informativo_painel:PAINEL,informativo_montar:PAINEL,informativo_itens:itens},
  antes:async p=>{await p.waitForSelector('#btnInformativo',{timeout:15000});await p.click('#btnInformativo');await p.waitForTimeout(1200);
   await p.click('[data-inf="faixa"]');await p.waitForTimeout(900);},
  marcas:[{sel:'#infCorpo .inf-num',lado:'canto'},{sel:'[data-inf="email"]',lado:'canto'},{sel:'[data-inf="faixa"]',lado:'canto'},{sel:'[data-inf="imprimir"]',lado:'canto'},{sel:'[data-inf="etiquetas"]',lado:'canto'},{sel:'[data-inf="marcar"][data-st="impressa"]',lado:'canto'},{sel:'[data-inf-aba="sem_contato"]',lado:'canto'}]});
 await fecha();})();
