/* SAGA · Calculadora de CBS e IBS (Modelos > Cálculos). Contas em Ivac (sem tela, testadas por ferramentas/teste_calculadoras.js); não lê nem grava nada no banco. Alíquotas: Resolução do Senado 61/2026 e LC 214/2025. O Senado fixou o ano seguinte: atualizar as alíquotas no motor */
/* Motor de cálculo: sem tela, para poder ser testado sozinho */
const Ivac=(()=>{
// red = redução da alíquota (%); cred = o cliente do regime regular aproveita crédito; pis = paga PIS/Cofins hoje; loc = tem ICMS/ISS dentro do preço
const TRAT={
pad:{red:0,cred:1,pis:1,loc:1},prof:{red:30,cred:1,pis:1,loc:1},saude:{red:60,cred:1,pis:1,loc:1},r60:{red:60,cred:1,pis:1,loc:1},
zero:{red:100,cred:0,pis:0,loc:1},bar:{red:40,cred:0,pis:1,loc:1},hotel:{red:40,cred:0,pis:1,loc:1},transp:{red:40,cred:1,pis:1,loc:1},
alug:{red:70,cred:1,pis:1,loc:0},exp:{red:100,cred:0,pis:0,loc:0}};
const REDUTOR=39.7,ESTOQUE=.0925,PC={C:.0365,N:.0925,X:0};
const IBS={2027:null,2028:null,2029:.1,2030:.2,2031:.3,2032:.4,2033:1},LOCAL={2027:1,2028:1,2029:.9,2030:.8,2031:.7,2032:.6,2033:0};
const cent=v=>Math.round((v+Math.sign(v)*1e-9)*100)/100;
// alíquotas cheias do ano, em %. Em 2027 a referência é fixa (Res. SF 61/2026); depois, vale a hipótese informada
function aliquotas(ano,h={}){const ref=ano===2027?10.5:(h.cbs??10.5);return IBS[ano]==null?{cbs:ref-.1,ibs:.1}:{cbs:ref,ibs:(h.ibs??16)*IBS[ano]}}
function daLinha(ano,trat,h,orgao){const a=aliquotas(ano,h),r=TRAT[trat].red,rc=orgao&&ano===2027&&r<100?Math.max(r,REDUTOR):r;return{c:a.cbs*(1-rc/100)/100,i:a.ibs*(1-r/100)/100}}
// base (preço sem nenhum tributo) conforme a forma de compor o preço
function base(modo,V,N,s,t){return modo==='repassa'?N:modo==='soma'?V*(1-s):V/(1/(1-s)+t)}
function vendas(e,modo,ano=e.ano){
  const h=e.hip||{},tot=e.vendas.reduce((x,l)=>x+(TRAT[l.trat].pis?l.valor:0),0);
  const z={hoje:0,locHoje:0,pis:0,liqHoje:0,base:0,cbs:0,ibs:0,loc:0,total:0,credCli:0,linhas:[]};
  for(const l of e.vendas){const T=TRAT[l.trat],s0=T.loc?(e.loc||0)/100:0,s=s0*LOCAL[ano],V=l.valor,L0=V*s0;
    let p=0;if(T.pis){if(e.regime==='M')p=tot?(e.pisHoje||0)*V/tot:0;else p=PC[e.regime]*(V-(e.tipoLoc==='ICMS'?L0:0))}
    const N=V-L0-p,a=daLinha(ano,l.trat,h,e.orgao),t=a.c+a.i,B=base(modo,V,N,s,t),cbs=B*a.c,ibs=B*a.i,L=B*s/(1-s),r={trat:l.trat,hoje:V,base:B,cbs,ibs,loc:L,total:B+cbs+ibs+L,aliq:t*100};
    z.hoje+=V;z.locHoje+=L0;z.pis+=p;z.liqHoje+=N;z.base+=B;z.cbs+=cbs;z.ibs+=ibs;z.loc+=L;z.total+=r.total;z.credCli+=T.cred?cbs+ibs:0;z.linhas.push(r);
    z.tese=(z.tese||0)+(s?(cbs+ibs)*s/(1-s):0)}
  return z}
function compras(e,ano=e.ano){const z={valor:0,cbs:0,ibs:0};
  for(const l of e.compras){const T=TRAT[l.trat],b=l.valor*(1-(T.loc?(e.locC||0)/100:0)),a=daLinha(ano,l.trat,e.hip||{},false);z.valor+=l.valor;z.cbs+=b*a.c;z.ibs+=b*a.i}
  z.cbs+=e.simples||0;return z}
function calcula(e,ano=e.ano,modo=e.regime==='X'?'soma':e.modo){
  const v=vendas(e,modo,ano),c=compras(e,ano),dc=cent(v.cbs),di=cent(v.ibs),cc=cent(c.cbs),ci=cent(c.ibs);
  const cbs=Math.max(0,cent(dc-cc)),ibs=Math.max(0,cent(di-ci)),pisCred=e.regime==='N'?e.credHoje||0:0;
  return{ano,modo,v,c,debito:{cbs:dc,ibs:di},credito:{cbs:cc,ibs:ci},cbs,ibs,total:cent(cbs+ibs),sobra:{cbs:Math.max(0,cent(cc-dc)),ibs:Math.max(0,cent(ci-di))},
    hoje:cent(Math.max(0,v.pis-pisCred)),aliq:aliquotas(ano,e.hip)}}
const formas=e=>['repassa','mantem','soma'].map(m=>({modo:m,v:vendas(e,m)}));
// mantém a receita líquida de hoje e muda só o ano
const projeta=e=>[2027,2028,2029,2030,2031,2032,2033].map(a=>calcula(e,a,'repassa'));
const estoque=v=>({total:cent(v*ESTOQUE),parcela:cent(v*ESTOQUE/12)});
return{calcula,formas,projeta,estoque,aliquotas,daLinha,TRAT,REDUTOR,LOCAL}})();
if(typeof module!=='undefined')module.exports=Ivac;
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
const R$=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}),pc=(v,d=2)=>v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d})+'%';
function num(s){s=(s||'').replace(/[^\d.,]/g,'');if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');return parseFloat(s)||0}
const taxa=(s,max)=>Math.min(max,num(s));
const OV={pad:'Regra geral, sem redução',prof:'Advogado, contador e afins (30%)',saude:'Saúde ou educação (60%)',r60:'Remédio, alimento, agro (60%)',zero:'Cesta básica, frutas, ovos (zero)',bar:'Bar ou restaurante (40%)',hotel:'Hotel, pousada ou parque (40%)',transp:'Ônibus entre cidades (40%)',alug:'Aluguel de imóvel (70%)',exp:'Exportação (imune)'};
const OC={pad:'Regra geral, sem redução',prof:'Advogado, contador e afins (30%)',r60:'Itens com redução de 60%',transp:'Ônibus entre cidades (40%)',alug:'Aluguel pago a empresa (70%)'};
function linha(id,ops,nome){
  const cx=$(id),d=document.createElement('div');d.className='linha';
  const s=document.createElement('select');s.setAttribute('aria-label','Tipo de '+nome);for(const k in ops)s.add(new Option(ops[k],k));
  const usados=[...cx.querySelectorAll('select')].map(x=>x.value),livre=Object.keys(ops).find(k=>!usados.includes(k));if(livre)s.value=livre;
  const i=document.createElement('input');i.type='text';i.inputMode='decimal';i.placeholder='0,00';i.setAttribute('aria-label','Valor de '+nome+' em reais');i.setAttribute('data-m','reais');
  const b=document.createElement('button');b.type='button';b.textContent='Tirar';b.className='btn tira';b.setAttribute('aria-label','Tirar esta '+nome);b.onclick=()=>{d.remove();ajusta(cx);tela();(cx.querySelector('select')||$('ano')).focus()};
  d.append(s,i,b);cx.append(d);ajusta(cx);return s}
const ajusta=cx=>cx.classList.toggle('uma',cx.children.length===1);
const le=id=>[...$(id).children].map(d=>({trat:d.querySelector('select').value,valor:num(d.querySelector('input').value)})).filter(l=>l.valor>0);
let resumo='';
function tela(){
  const ano=+$('ano').value,tipo=$('tipo').value,regime=$('regime').value,X=regime==='X',M=regime==='M';
  $('loc').hidden=tipo==='0';$('c-cred').hidden=regime!=='N';$('c-pis').hidden=!M;$('c-modo').hidden=X;$('c-org').hidden=ano!==2027;$('c-est').hidden=regime!=='C'||ano>2028;$('d-ano').hidden=ano===2027;
  raiz.querySelector('label[for=modo]').textContent='Preço em '+ano;
  $('d-vendas').textContent=X?'Preço já sem IBS e CBS, com o ISS ou o ICMS dentro.':'Preço de hoje, com PIS, Cofins e ISS ou ICMS dentro. O percentual ao lado de cada atividade é a redução da alíquota.';
  const e={ano,vendas:le('vendas'),compras:le('compras'),loc:tipo==='0'?0:taxa($('loc').value,40),locC:taxa($('locc').value,40),tipoLoc:tipo==='ICMS'?'ICMS':'ISS',regime,modo:$('modo').value,orgao:ano===2027&&$('orgao').checked,simples:num($('simples').value),credHoje:num($('cred').value),pisHoje:num($('pis').value),hip:{cbs:taxa($('hc').value,30),ibs:taxa($('hi').value,30)}};
  const ok=e.vendas.length>0;for(const i of['res','p-tab','p-conta','copiar'])$(i).hidden=!ok;$('vazio').hidden=ok;
  const temLoc=ok&&e.loc>0&&ano<2033,est=!$('c-est').hidden?num($('est').value):0;
  $('p-hoje').hidden=!ok||X;$('p-forma').hidden=!ok||X;$('p-tr').hidden=!ok||e.orgao;$('p-est').hidden=!est;$('avisos').hidden=true;$('p-tese').hidden=true;
  let E;if(est){E=Ivac.estoque(est);$('cmp-e').innerHTML=`<div>Crédito total<strong>${R$(E.total)}</strong></div><div>Por mês, em 12 meses<strong>${R$(E.parcela)}</strong></div>`}
  if(!ok){resumo='';return}
  const x=Ivac.calcula(e),v=x.v,sobra=x.sobra.cbs+x.sobra.ibs,deb=x.debito.cbs+x.debito.ibs,cre=x.credito.cbs+x.credito.ibs,nl=tipo==='0'?'ICMS ou ISS':tipo;
  raiz.querySelectorAll('.a').forEach(s=>s.textContent=ano);
  $('t-das').textContent=`CBS e IBS a pagar no mês, em ${ano}`;$('tot').textContent=R$(x.total);
  $('frase').textContent=`CBS de ${R$(x.cbs)} e IBS de ${R$(x.ibs)}.${cre?` Já descontados ${R$(cre)} de créditos das compras.`:' Sem créditos de compras.'}`;
  const al=v.linhas.length===1?pc(v.linhas[0].aliq):pc(v.base?deb/v.base*100:0);
  $('fatos').innerHTML=[[v.linhas.length===1?'Alíquota da venda':'Alíquota média',al],['Alíquota cheia do ano',pc(x.aliq.cbs+x.aliq.ibs)],['Base de cálculo',R$(v.base)],['Total para o cliente',R$(v.total)]].map(f=>`<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('');
  const L=(n,a,b)=>`<tr><td>${n}</td><td>${a}</td><td>${b}</td></tr>`;
  $('tb').innerHTML=L('Débito das vendas',R$(x.debito.cbs),R$(x.debito.ibs))+L('Crédito das compras',R$(x.credito.cbs),R$(x.credito.ibs))+(sobra?L('Crédito que sobra',R$(x.sobra.cbs),R$(x.sobra.ibs)):'');$('tf').innerHTML=L('A pagar',R$(x.cbs),R$(x.ibs));
  let hj='';
  if(!X){
    const var_=(v.total/v.hoje-1)*100,fc=v.total-v.credCli;
    $('tb-h').innerHTML=L('Tributo sobre a venda, antes dos créditos',R$(v.pis),R$(deb))+L('A pagar, depois dos créditos',R$(x.hoje),R$(x.total))+(v.locHoje?L(nl+' dentro do preço',R$(v.locHoje),R$(v.loc)):'')+L('Total que o cliente paga',R$(v.hoje),R$(v.total))+(v.credCli?L('Custo do cliente que usa o crédito','',R$(fc)):'')+L('Fica para a empresa',R$(v.liqHoje),R$(v.base));
    const m=Math.abs(var_)<.005?'O cliente paga o mesmo que hoje.':`O cliente paga ${pc(Math.abs(var_))} ${var_>0?'a mais':'a menos'} que hoje.`,d=v.base-v.liqHoje;
    hj=m+(Math.abs(d)>=.01?` A empresa fica com ${R$(Math.abs(d))} ${d>0?'a mais':'a menos'} por mês.`:' A empresa fica com o mesmo valor líquido.')+(v.credCli?' O cliente que é empresa do regime regular recupera o IBS e a CBS da nota. O consumidor final não.':'');
    $('t-hoje').textContent=hj+' O crédito das compras devolve o tributo pago ao fornecedor, por isso não conta como ganho.';
    const NF={repassa:'Tira o PIS e a Cofins, soma IBS e CBS',mantem:'O cliente paga o mesmo total de hoje',soma:'Soma IBS e CBS sobre o preço de hoje'};
    $('tb-f').innerHTML=Ivac.formas(e).map(o=>`<tr${o.modo===x.modo?' class="sel"':''}><td>${NF[o.modo]}</td><td>${R$(o.v.total)}</td><td>${R$(o.v.base)}</td></tr>`).join('')}
  if(temLoc&&v.tese>=.005){$('p-tese').hidden=false;$('n-tese').textContent=tipo;
    $('t-tese').textContent=`A conta acima calcula o ${tipo} sem IBS e CBS na base. Se o fisco exigir a inclusão, o ${tipo} sobe cerca de ${R$(v.tese)} por mês. O ponto está em discussão na Justiça, com decisões nos dois sentidos.`}
  if(!e.orgao){$('n-tr').textContent=(tipo==='0'?'ICMS ou ISS':tipo)+' no preço';
    $('tb-t').innerHTML=Ivac.projeta(e).map(p=>`<tr${p.ano===ano?' class="sel"':''}><td>${p.ano}</td><td>${pc(p.aliq.cbs)}</td><td>${pc(p.aliq.ibs)}</td><td>${R$(p.total)}</td><td>${R$(p.v.loc)}</td></tr>`).join('')}
  const k1=v.linhas[0],um=v.linhas.length===1;
  $('conta').textContent=(X?'':`Do preço de hoje, de ${R$(v.hoje)}, saem ${R$(v.pis)} de PIS e Cofins${v.locHoje?` e ${R$(v.locHoje)} de ${tipo}`:''}. `)+({repassa:'O que resta é a base.',mantem:'Para o cliente pagar o mesmo total, a base precisa ser menor.',soma:X?'A base é o preço informado, sem os tributos.':'Nesta forma, o valor do PIS e da Cofins continua no preço e entra na base.'}[x.modo]+` Em ${ano}, a base é de ${R$(v.base)}, sem ${temLoc?tipo+', ':''}IBS e CBS. `)+(um?`Sobre ela, a alíquota de ${pc(k1.aliq,3)} dá ${R$(deb)}. `:`Cada atividade usa a sua alíquota, e a soma dá ${R$(deb)}. `)+(v.loc?`O ${tipo} de ${R$(v.loc)} volta para dentro do preço. `:'')+`O cliente paga ${R$(v.total)}. ${cre?`Os créditos das compras são abatidos, CBS com CBS e IBS com IBS.`:''}`;
  const T=new Set(e.vendas.map(l=>l.trat)),av=[];
  if(sobra)av.push(['Sobra crédito.',`Os créditos passam dos débitos em ${R$(sobra)}. O saldo pode ser usado nos meses seguintes ou pedido em ressarcimento. Crédito de CBS não paga IBS, nem o contrário.`]);
  if(T.has('prof'))av.push(['Redução de 30%.','A sociedade precisa ter só sócios habilitados e fiscalizados por conselho, sem sócio pessoa jurídica, sem participar de outra empresa e sem atividade diferente da profissão. Os sócios têm de prestar o serviço diretamente.']);
  if(T.has('saude')||T.has('r60')||T.has('zero'))av.push(['Confira a lista da lei.','A redução só vale para o item que está nos anexos da LC 214/2025 ou na regra própria dele, pelo código NCM ou NBS.']);
  if(T.has('bar'))av.push(['Bar e restaurante.','Bebida alcoólica e produto de terceiros só revendido ficam na regra geral. Lance-os em outra linha. O cliente não aproveita crédito.']);
  if(T.has('hotel'))av.push(['Hotel e parque.','O cliente não aproveita crédito dessa nota.']);
  if(T.has('alug'))av.push(['Aluguel.','Em regra, pessoa física só paga IBS e CBS se, no ano anterior, recebeu mais de R$ 240 mil de aluguel (valor corrigido pelo IPCA) e alugou mais de três imóveis. No aluguel residencial, há ainda um abatimento mensal por imóvel, que esta conta não faz.']);
  if(e.orgao)av.push(['Órgão público.','A CBS cai 39,7% em 2027. A calculadora não soma essa redução com a da atividade e usa a maior, porque a lei só permite somar quando diz isso de forma expressa. O desconto não vale para compra presencial dispensada de licitação nem para fornecedor do Simples.']);
  if(regime==='N'&&!e.credHoje)av.push(['Créditos de hoje em branco.','Sem eles, o PIS e a Cofins de hoje aparecem maiores do que são.']);
  if(M&&!e.pisHoje)av.push(['PIS e Cofins em branco.','Informe o valor do mês para a comparação fazer sentido.']);
  if(!X&&e.compras.length)av.push(['Valor das compras.','As notas de 2026 ainda têm PIS e Cofins dentro do preço. Se usar esses valores, o crédito sai um pouco maior que o real.']);
  if(ano>2027)av.push(['Projeção.',`A alíquota de ${ano} ainda não foi fixada pelo Senado.`]);
  $('avisos').innerHTML=av.map(a=>`<p><b>${a[0]}</b> ${a[1]}</p>`).join('');$('avisos').hidden=!av.length;
  resumo=[`CBS e IBS, estimativa mensal para ${ano}`,...v.linhas.map(l=>`Venda: ${OV[l.trat]}, ${R$(l.hoje)}, alíquota de ${pc(l.aliq)}`),`Base de cálculo: ${R$(v.base)}`,`Débito: ${R$(deb)}. Créditos: ${R$(cre)}`,`A pagar: ${R$(x.total)} (CBS ${R$(x.cbs)}, IBS ${R$(x.ibs)})`,...(X?[]:[`PIS e Cofins hoje: ${R$(x.hoje)}`,`Total para o cliente: ${R$(v.hoje)} hoje, ${R$(v.total)} em ${ano}`,hj]),...($('p-tese').hidden?[]:[$('t-tese').textContent]),...(E?[`Crédito sobre o estoque: ${R$(E.total)}, em 12 parcelas de ${R$(E.parcela)}. Inventário em 31/12/2026.`]:[]),...av.map(a=>a.join(' ')),'Estimativa. Confira com a contabilidade antes de usar.'].join('\n')}
linha('vendas',OV,'venda');linha('compras',OC,'compra');
$('mais-v').onclick=()=>{linha('vendas',OV,'venda').focus();tela()};$('mais-c').onclick=()=>{linha('compras',OC,'compra').focus();tela()};
$('f').addEventListener('input',tela);$('f').addEventListener('change',tela);$('f').addEventListener('submit',e=>e.preventDefault());$('hc').addEventListener('input',tela);$('hi').addEventListener('input',tela);
$('copiar').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(resumo)}catch{const t=document.createElement('textarea');t.value=resumo;document.body.append(t);t.select();ok=document.execCommand('copy');t.remove()}$('copiar').textContent=ok?'Copiado':'Não copiou';setTimeout(()=>$('copiar').textContent='Copiar',1800)};
const LV=[['vendas',OV,'venda'],['compras',OC,'compra']];
function lerTudo(){const o={campos:lerCampos()};LV.forEach(([id])=>o[id]=[...$(id).children].map(d=>[d.querySelector('select').value,d.querySelector('input').value]));return o}
function porTudo(o){if(!o)return;LV.forEach(([id,ops,nome])=>{const ls=(o[id]||[]).filter(l=>l&&ops[l[0]]);if(!ls.length)return;$(id).textContent='';ls.forEach(l=>{const s=linha(id,ops,nome);s.value=l[0];s.parentNode.querySelector('input').value=mascara('reais',l[1])})});porCampos(o.campos)}
if(window.SagaVolta&&SagaVolta.registrar)SagaVolta.registrar('calc_cbs',{ler:lerTudo,aplicar:porTudo,rolagem:[]});
tela();
if(window.SagaUI)SagaUI.carregar('modelos');
})();
