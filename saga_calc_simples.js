/* SAGA · Calculadora do Simples Nacional (Modelos > Cálculos). Contas em Simples (sem tela, testadas por ferramentas/teste_calculadoras.js); não lê nem grava nada no banco. Tabelas: LC 155/2016 (2026) e Resolução CGSN 196/2026 (2027 e 2028). Mudou a lei: atualizar NOM, PD, P26 e P27 */
/* Motor de cálculo: sem tela, para poder ser testado sozinho */
const Simples=(()=>{
const LIM=[180000,360000,720000,1800000,3600000,4800000];
// alíquota nominal (%) e parcela a deduzir por faixa; a 6ª faixa muda em 2027
const NOM={I:[4,7.3,9.5,10.7,14.3,19],II:[4.5,7.8,10,11.2,14.7,30],III:[6,11.2,13.5,16,21,33],IV:[4.5,9,10.2,14,22,33],V:[15.5,18,19.5,20.5,23,30.5]};
const NOM6_27={I:18.9,II:29.9,III:32.9,IV:32.9,V:30.4};
const PD={I:[0,5940,13860,22500,87300,378000],II:[0,5940,13860,22500,85500,720000],III:[0,9360,17640,35640,125640,648000],IV:[0,8100,12420,39780,183780,828000],V:[0,4500,9900,17100,62100,540000]};
const P26={
I:{c:['IRPJ','CSLL','Cofins','PIS','CPP','ICMS'],f:[[5.5,3.5,12.74,2.76,41.5,34],[5.5,3.5,12.74,2.76,41.5,34],[5.5,3.5,12.74,2.76,42,33.5],[5.5,3.5,12.74,2.76,42,33.5],[5.5,3.5,12.74,2.76,42,33.5],[13.5,10,28.27,6.13,42.1,0]]},
II:{c:['IRPJ','CSLL','Cofins','PIS','CPP','IPI','ICMS'],f:[[5.5,3.5,11.51,2.49,37.5,7.5,32],[5.5,3.5,11.51,2.49,37.5,7.5,32],[5.5,3.5,11.51,2.49,37.5,7.5,32],[5.5,3.5,11.51,2.49,37.5,7.5,32],[5.5,3.5,11.51,2.49,37.5,7.5,32],[8.5,7.5,20.96,4.54,23.5,35,0]]},
III:{c:['IRPJ','CSLL','Cofins','PIS','CPP','ISS'],f:[[4,3.5,12.82,2.78,43.4,33.5],[4,3.5,14.05,3.05,43.4,32],[4,3.5,13.64,2.96,43.4,32.5],[4,3.5,13.64,2.96,43.4,32.5],[4,3.5,12.82,2.78,43.4,33.5],[35,15,16.03,3.47,30.5,0]]},
IV:{c:['IRPJ','CSLL','Cofins','PIS','ISS'],f:[[18.8,15.2,17.67,3.83,44.5],[19.8,15.2,20.55,4.45,40],[20.8,15.2,19.73,4.27,40],[17.8,19.2,18.9,4.1,40],[18.8,19.2,18.08,3.92,40],[53.5,21.5,20.55,4.45,0]]},
V:{c:['IRPJ','CSLL','Cofins','PIS','CPP','ISS'],f:[[25,15,14.1,3.05,28.85,14],[23,15,14.1,3.05,27.85,17],[24,15,14.92,3.23,23.85,19],[21,15,15.74,3.41,23.85,21],[23,12.5,14.1,3.05,23.85,23.5],[35,15.5,16.44,3.56,29.5,0]]}};
const P27={
I:{c:['IRPJ','CSLL','CBS','CPP','ICMS','IBS'],f:[[5.5,3.5,15.33,41.5,34,.17],[5.5,3.5,15.33,41.5,34,.17],[5.5,3.5,15.33,42,33.5,.17],[5.5,3.5,15.33,42,33.5,.17],[5.5,3.5,15.33,42,33.5,.17],[13.58,10.06,34.02,42.34,0,0]]},
II:{c:['IRPJ','CSLL','CBS','CPP','IPI','ICMS','IBS'],f:[[5.5,3.5,13.85,37.5,7.5,32,.15],[5.5,3.5,13.85,37.5,7.5,32,.15],[5.5,3.5,13.85,37.5,7.5,32,.15],[5.5,3.5,13.85,37.5,7.5,32,.15],[5.5,3.5,13.85,37.5,7.5,32,.15],[8.53,7.53,25.22,23.59,35.13,0,0]]},
III:{c:['IRPJ','CSLL','CBS','CPP','ISS','IBS'],f:[[4,3.5,15.43,43.4,33.5,.17],[4,3.5,16.91,43.4,32,.19],[4,3.5,16.41,43.4,32.5,.19],[4,3.5,16.41,43.4,32.5,.19],[4,3.5,15.43,43.4,33.5,.17],[35.09,15.04,19.29,30.58,0,0]]},
IV:{c:['IRPJ','CSLL','CBS','ISS','IBS'],f:[[18.8,15.2,21.26,44.5,.24],[19.8,15.2,24.73,40,.27],[20.8,15.2,23.74,40,.26],[17.8,19.2,22.75,40,.25],[18.8,19.2,21.76,40,.24],[53.71,21.59,24.7,0,0]]},
V:{c:['IRPJ','CSLL','CBS','CPP','ISS','IBS'],f:[[25,15,16.96,28.85,14,.19],[23,15,16.96,27.85,17,.19],[24,15,17.95,23.85,19,.2],[21,15,18.94,23.85,21,.21],[23,12.5,16.96,23.85,23.5,.19],[35.1,15.54,19.78,29.58,0,0]]}};
const LOCAIS=['ICMS','ISS','IBS'];
const novo=ano=>ano>=2027;
const cent=v=>Math.round((v+Number.EPSILON)*100)/100;
function tabela(ano,anexo){const n=NOM[anexo].slice();if(novo(ano))n[5]=NOM6_27[anexo];return{nom:n,pd:PD[anexo],part:(novo(ano)?P27:P26)[anexo]}}
function faixaDe(rbt){const i=LIM.findIndex(l=>rbt<=l);return i<0?5:i}
// meses que entram na conta: em 2026, os 12 anteriores; de 2027 em diante, os 12 que antecedem o mês anterior
function janela(ano,mes){const fim=ano*12+(mes-1)-(novo(ano)?2:1),ini=fim-11,d=k=>({ano:Math.floor(k/12),mes:k%12+1});return{ini:d(ini),fim:d(fim)}}
// soma informada -> receita anualizada; null = sem base, usa a 1ª faixa
function anualiza(ano,n,soma,recMes){
  if(!n)return soma;
  if(novo(ano))return n<=2?null:n<=13?soma/(n-2)*12:soma;
  return n===1?recMes*12:n<=12?soma/(n-1)*12:soma}
function fatorR(ano,n,folha,receita){
  if(n&&novo(ano)&&n<=2)return .28;
  if(folha>0&&receita>0)return folha/receita;
  return folha>0?.28:.01}
function aliquotas(ano,anexo,rbt,impedida){
  const t=tabela(ano,anexo),r=rbt>0?rbt:1,i=faixaDe(r),ef=(k)=>(r*t.nom[k]/100-t.pd[k])/r,base=ef(i);
  const a={};t.part.c.forEach((c,j)=>a[c]=base*t.part.f[i][j]/100);
  if(i===5&&!impedida)t.part.c.forEach((c,j)=>{if(LOCAIS.includes(c))a[c]=ef(4)*t.part.f[4][j]/100});
  if(impedida)LOCAIS.forEach(c=>{if(c in a)a[c]=0});
  let teto=false;
  if(a.ISS>.05+1e-9){teto=true;const sobra=a.ISS-.05,outros=Object.keys(a).filter(c=>c!=='ISS'),s=outros.reduce((x,c)=>x+a[c],0);outros.forEach(c=>a[c]+=sobra*a[c]/s);a.ISS=.05}
  return{faixa:i+1,nominal:t.nom[i],deduzir:t.pd[i],rbt:r,trib:a,efetiva:Object.values(a).reduce((x,v)=>x+v,0),teto}}
function calcula(e){
  const n=e.nova?e.n:0,rbt0=anualiza(e.ano,n,e.rbt,e.receita),rbt=rbt0==null?0:rbt0;
  let anexo=e.atividade,r=null;
  if(anexo==='R'){r=fatorR(e.ano,n,e.folha,n===1&&!novo(e.ano)?e.receita:e.rbt);anexo=r>=.28?'III':'V'}
  const q=aliquotas(e.ano,anexo,rbt,e.impedida&&rbt>LIM[4]);
  let fora=0,val={};
  for(const c in q.trib){const v=q.trib[c]*e.receita;if(e.regular&&(c==='CBS'||c==='IBS')){fora+=v;continue}if(v>0)val[c]=v}
  const total=cent(Object.values(val).reduce((x,v)=>x+v,0));
  for(const c in val)val[c]=cent(val[c]);
  const maior=Object.keys(val).sort((x,y)=>val[y]-val[x])[0];
  if(maior)val[maior]=cent(val[maior]+total-Object.values(val).reduce((x,v)=>x+v,0));
  const credito=cent((q.trib.CBS||0)*e.receita)+cent((q.trib.IBS||0)*e.receita);
  return{...q,anexo,r,semBase:rbt0==null,rbt12:rbt,valores:val,total,fora:cent(fora),credito:cent(credito)}}
return{calcula,aliquotas,janela,tabela,LIM,novo}})();
if(typeof module!=='undefined')module.exports=Simples;
(function(){
'use strict';
if(typeof document==='undefined'||!document.getElementById('calc'))return;
/* Calculadora no SAGA: máscara de reais e de percentual enquanto digita, e volta com o que estava digitado.
   Nada vai para o banco: o que a pessoa digita fica só nesta aba (SagaVolta). */
var raiz=document.getElementById('calc'),$=function(i){return raiz.querySelector('#'+i);};
function mascara(t,s){
  if(t==='reais'){var d=String(s).replace(/\D/g,'').slice(0,15);return d?(parseInt(d,10)/100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}):'';}
  return String(s).replace(/\./g,',').replace(/[^\d,]/g,'').replace(/,(?=.*,)/g,'').slice(0,7);
}
raiz.addEventListener('input',function(e){var i=e.target,t=i.getAttribute&&i.getAttribute('data-m');if(!t)return;
  var fim=i.value.length-i.selectionEnd;i.value=mascara(t,i.value);var p=Math.max(0,i.value.length-fim);try{i.setSelectionRange(p,p);}catch(x){}},true);
function lerCampos(){var o={};raiz.querySelectorAll('input[id],select[id]').forEach(function(c){o[c.id]=c.type==='checkbox'?c.checked:c.value;});return o;}
function porCampos(o){Object.keys(o||{}).forEach(function(k){var c=$(k);if(!c||!/^(INPUT|SELECT)$/.test(c.tagName))return;
  if(c.type==='checkbox')c.checked=!!o[k];else if(c.tagName!=='SELECT'||[].some.call(c.options,function(p){return p.value===o[k];}))c.value=o[k];});}
const MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const R$=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}),pc=(v,d=2)=>v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d})+'%';
function num(s){s=(s||'').replace(/[^\d.,]/g,'');if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');return parseFloat(s)||0}
MES.forEach((m,i)=>$('mes').add(new Option(m[0].toUpperCase()+m.slice(1),i+1)));
{const h=new Date(),a=Math.min(2028,Math.max(2026,h.getFullYear()));$('ano').value=a;$('mes').value=h.getMonth()+1}
const DATIV={I:'Revenda de mercadorias.',II:'Venda do que a própria empresa fabrica.',III:'Manutenção, escolas, agências de viagem, corretagem de imóveis e de seguros, lotéricas e transporte municipal.',IV:'Também vigilância. O INSS da empresa sobre a folha (20% mais RAT) é pago à parte, fora do DAS.',R:'Também consultoria, representação comercial, publicidade e academias. Com folha de 28% da receita ou mais, vai para o Anexo III. Abaixo disso, Anexo V.'};
let resumo='';
function tela(){
  const ano=+$('ano').value,mes=+$('mes').value,at=$('ativ').value,nova=$('nova').checked,nv=Simples.novo(ano);
  const n=Math.min(13,Math.max(1,parseInt($('n').value)||1)),receita=num($('rec').value),rbt=num($('rbt').value),folha=num($('folha').value);
  $('d-ativ').textContent=DATIV[at];$('c-n').hidden=!nova;
  const semHist=nova&&(nv?n<=2:n===1),qtd=nova?(nv?n-2:Math.min(12,n-1)):12;
  $('c-rbt').hidden=semHist;$('c-reg').hidden=!nv;
  $('c-folha').hidden=at!=='R'||(semHist&&nv);
  const j=Simples.janela(ano,mes),nm=d=>MES[d.mes-1]+' de '+d.ano;
  if(nova&&!semHist){const f=j.fim,k=f.ano*12+f.mes-1-(qtd-1),i={ano:Math.floor(k/12),mes:k%12+1};
    $('l-rbt').textContent=qtd===1?'Receita de '+nm(f)+' (R$)':'Receita somada de '+qtd+' meses (R$)';
    $('d-rbt').textContent=(qtd===1?'':'De '+nm(i)+' a '+nm(f)+'. ')+'A calculadora transforma em 12 meses.'}
  else{$('l-rbt').textContent='Receita dos 12 meses (R$)';$('d-rbt').textContent='Some de '+nm(j.ini)+' a '+nm(j.fim)+'.'+(nv?' Em 2027 a conta passou a pular o mês anterior.':'')}
  $('l-folha').textContent=semHist?'Folha do mês (R$)':qtd===1?'Folha do mesmo mês (R$)':'Folha dos mesmos '+qtd+' meses (R$)';
  const e={ano,mes,atividade:at,receita,rbt,nova,n,folha,regular:nv&&$('reg').checked,impedida:$('sub').checked};
  const x=Simples.calcula(e),alto=x.rbt12>Simples.LIM[4];
  const loc=['I','II'].includes(x.anexo)?'ICMS':'ISS';
  $('c-sub').hidden=!alto;$('t-sub').textContent='Já está impedida de recolher '+loc+(nv?' e IBS':'')+' pelo Simples, por passar de R$ 3,6 milhões no ano';
  const ok=receita>0&&(semHist||rbt>0);
  for(const i of['res','p-tab','p-conta','copiar'])$(i).hidden=!ok;$('vazio').hidden=ok;$('p-r').hidden=!ok||at!=='R';
  $('avisos').hidden=true;if(!ok){resumo='';return}
  const aliq=x.total/receita*100,pa=MES[mes-1]+' de '+ano;
  $('t-das').textContent='DAS estimado de '+pa;$('das').textContent=R$(x.total);
  $('frase').textContent=pc(aliq)+' da receita do mês, pelo Anexo '+x.anexo+'.'+(e.regular?' Sem IBS e CBS, que são apurados por fora.':'');
  const fatos=[['Faixa',x.faixa+'ª'],['Alíquota da tabela',pc(x.nominal)],['Parcela a deduzir',R$(x.deduzir)],['Receita de 12 meses',x.semBase?'Sem histórico':R$(x.rbt12)]];
  $('fatos').innerHTML=fatos.map(f=>`<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('');
  const NOME={CPP:'INSS da empresa (CPP)',PIS:'PIS/Pasep'};
  $('tb').innerHTML=Object.entries(x.valores).map(([c,v])=>`<tr><td>${NOME[c]||c}</td><td>${pc(v/receita*100)}</td><td>${R$(v)}</td></tr>`).join('');
  $('tf').innerHTML=`<tr><td>Total</td><td>${pc(aliq)}</td><td>${R$(x.total)}</td></tr>`;
  let ct=x.semBase?`Nos dois primeiros meses de atividade vale a alíquota da 1ª faixa: ${pc(x.nominal)} sobre ${R$(receita)}.`:`(${R$(x.rbt)} × ${pc(x.nominal)} menos ${R$(x.deduzir)}) ÷ ${R$(x.rbt)} = ${pc((x.rbt*x.nominal/100-x.deduzir)/x.rbt*100,4)}. Essa alíquota é aplicada sobre a receita do mês, de ${R$(receita)}.`;
  if(nova&&!x.semBase)ct+=' Como a empresa é nova, a receita de 12 meses é a média mensal multiplicada por 12.';
  if(alto)ct+=e.impedida?` O ${loc}${nv?' e o IBS ficam':' fica'} fora, porque ${nv?'são pagos':'é pago'} pelas regras gerais.`:` Na 6ª faixa, o ${loc}${nv?' e o IBS são somados':' é somado'} à parte, pela conta da 5ª faixa.`;
  if(x.teto)ct+=' O ISS foi limitado a 5%, e a diferença foi para os outros tributos.';
  $('conta').textContent=ct;
  const av=[];
  if(x.anexo==='IV')av.push(['INSS da folha à parte.','No Anexo IV o DAS não inclui os 20% de INSS da empresa nem o RAT.']);
  if(alto)av.push(['Faixa de atenção.','Acima de R$ 3,6 milhões, confira no PGDAS-D: a conta muda conforme a receita acumulada no ano.']);
  if(x.rbt12>Simples.LIM[5])av.push(['Acima do limite.','A receita passa de R$ 4,8 milhões. Verifique se a empresa ainda pode ficar no Simples.']);
  if(e.regular)av.push(['IBS e CBS por fora.',`A parte retirada do DAS seria de ${R$(x.fora)}. O valor devido no regime regular é outro, e esta tela não o calcula.`]);
  else if(nv&&x.credito>0)av.push(['Se o cliente for empresa do regime regular:',`ele aproveita até ${R$(x.credito)} de crédito de IBS e CBS sobre essa receita. É só o que foi pago dentro do DAS, em geral menos do que o crédito de uma compra no regime regular.`]);
  $('avisos').innerHTML=av.map(a=>`<p><b>${a[0]}</b> ${a[1]}</p>`).join('');$('avisos').hidden=!av.length;
  let rr='';const semFolha=at==='R'&&!x.semBase&&!folha;
  if(at==='R'){
    const c3=Simples.aliquotas(ano,'III',x.rbt12,e.impedida&&alto),c5=Simples.aliquotas(ano,'V',x.rbt12,e.impedida&&alto);
    const tira=q=>q.efetiva-(e.regular?(q.trib.CBS||0)+(q.trib.IBS||0):0),v3=receita*tira(c3),v5=receita*tira(c5);
    $('cmp').innerHTML=`<div>Fator R<strong>${pc(x.r*100)}</strong></div><div>No Anexo III<strong>${R$(v3)}</strong></div><div>No Anexo V<strong>${R$(v5)}</strong></div>`;
    const base=semHist?receita:rbt,falta=Math.max(0,Math.ceil(Math.round((base*.28-folha)*1e6)/1e4)/100);
    rr=x.semBase?'Nos dois primeiros meses o fator é fixado em 28%, e a empresa fica no Anexo III.':x.r>=.28?`A folha chega a 28% da receita, então vale o Anexo III.${v5>v3?' Economia de '+R$(v5-v3)+' neste mês em relação ao Anexo V.':''}`:`Para chegar a 28%, faltaram ${R$(falta)} de folha no período. ${v5>v3?'No Anexo III, o DAS deste mês seria '+R$(v5-v3)+' menor. Antes de aumentar o pró-labore, compare com o INSS e o IRPF que ele gera.':'Nesta faixa, porém, o Anexo III não sai mais barato.'}`;
    if(semFolha)rr='A folha está em branco, por isso a conta usou o Anexo V. '+rr;$('t-r').textContent=rr}
  resumo=[`Simples Nacional, estimativa de ${pa}`,`Atividade: Anexo ${x.anexo}${x.r!=null?', Fator R de '+pc(x.r*100):''}`,`Receita do mês: ${R$(receita)}`,x.semBase?'Receita de 12 meses: sem histórico':`Receita de 12 meses: ${R$(x.rbt12)} (${x.faixa}ª faixa)`,`DAS estimado: ${R$(x.total)} (${pc(aliq)})`,...Object.entries(x.valores).map(([c,v])=>`  ${NOME[c]||c}: ${R$(v)}`),rr,...av.map(a=>a.join(' ')),'Estimativa. O valor oficial é o do PGDAS-D.'].filter(Boolean).join('\n')}
$('f').addEventListener('input',tela);$('f').addEventListener('change',tela);$('f').addEventListener('submit',e=>e.preventDefault());
$('copiar').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(resumo)}catch{const t=document.createElement('textarea');t.value=resumo;document.body.append(t);t.select();ok=document.execCommand('copy');t.remove()}$('copiar').textContent=ok?'Copiado':'Não copiou';setTimeout(()=>$('copiar').textContent='Copiar',1800)};
if(window.SagaVolta&&SagaVolta.registrar)SagaVolta.registrar('calc_simples',{ler:lerCampos,aplicar:porCampos,rolagem:[]});
tela();
if(window.SagaUI)SagaUI.carregar('modelos');
})();
