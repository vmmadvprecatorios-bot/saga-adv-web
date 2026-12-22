/* Print do Manual: Financeiro > Honorários por processo com os filtros Escritório e Tipo de ação (22/12/2026).
   Sistema SIMULADO, dados INVENTADOS. Uso: node manual/prints/p_financeiro_filtros.js */
const {tirar,fecha}=require('./base');
const TESES=[['PSS','#4b8af5'],['IR sobre RRA','#e0a93b'],['Reexpedição','#3fb98a']];
const NOMES=['Ana Exemplo Lima','Bruno Fictício Rocha','Carla Inventada Souza','Davi Teste Melo','Elisa Modelo Prado','Fábio Simulado Reis','Gina Exemplo Torres','Hugo Fictício Alves','Íris Inventada Dias','João Teste Barros','Lia Modelo Castro','Mário Simulado Pinto'];
const PROC=[],ESC=[];
for(let i=0;i<36;i++){const t=TESES[i%3],id='pr'+i,c=18000+i*3700,pct=t[0]==='Reexpedição'?20:25,ht=i%5===0?Math.round(c*0.24):null;
 const exp=ht!=null?ht:Math.round(c*pct)/100;
 PROC.push({processo_id:id,pessoa_id:'pe'+i,cliente:NOMES[i%12]+(i>=12?' '+(Math.floor(i/12)+1):''),cpf:null,numero_processo_cnj:null,tese:t[0],tese_cor:t[1],status:'Protocolado',fase:'juridico',
  valor_causa:c,percentual_honorarios:pct,valor_honorarios_sentenca:null,valor_recebido:i===4?1500:null,valor_expectativa:exp,etapa:i===4?'recebido':'expectativa',base_rateio:exp,valor_distribuido:0,valor_pago_rateio:0,
  valor_restante:exp-(i===4?1500:0),etapa_restante:'expectativa',valor_honorarios_total:ht,honorarios_conferir:false,honorarios_conferir_motivo:null,expectativa_origem:ht!=null?'honorarios_totais':'causa_percentual'});
 ESC.push({processo_id:id,cliente:'',fase:'juridico',tese:t[0],tese_cor:t[1],valor_causa:c,pct_total:pct,
  pct_vmm:t[0]==='PSS'?13.6:(i%2?pct:null),pct_sarmento:t[0]==='PSS'?11.4:null,pct_ancref:i%9===0?1:null,pct_parceiros:null,pct_equipe:null});}
const marcar=async(p,menu,nome)=>{if(!(await p.$(menu+'.aberto')))await p.click(menu+' .mm-btn');await p.waitForTimeout(300);await p.click(menu+' .mm-op:has-text("'+nome+'") input');await p.waitForTimeout(400);};
(async()=>{
 await tirar({tela:'financeiro.html?aba=processos',arquivo:'financeiro_filtros',altura:900,espera:2500,
  ls:{'saga-financeiro-roscas-ocultas':'1','saga-pag-financeiro-processos':'10'},
  rpc:{eh_admin_sistema:true,financeiro_honorarios_participantes:ESC,distribuicao_regra:{dono_id:'p1',equipe_pp:0.5,juridico_pct:10},distribuicao_equipe_ids:[],distribuicao_juridico_padrao:[],pagamentos_painel:[]},
  tab:{vw_financeiro_processos:(q)=>Number(q.get('offset')||0)>0?[]:PROC,financeiro_lancamentos:[],financeiro_rateio:[]},
  antes:async p=>{await marcar(p,'#ffEsc','VMM');await marcar(p,'#ffTese','PSS');await p.click('h1');await p.waitForTimeout(400);
   await p.evaluate(()=>{const e=document.getElementById('finFiltros');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-130);});await p.waitForTimeout(500);},
  marcas:[{sel:'#ffEsc .mm-btn',lado:'canto'},{sel:'#ffTese .mm-btn',lado:'canto'},{sel:'#resumoProcessos',lado:'canto'},{sel:'//th[normalize-space()="VMM"]',lado:'canto'},{sel:'#ffLimpar',lado:'canto'}]});
 await fecha();})();
