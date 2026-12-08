const {tirar,fecha}=require('./base');
const cores=[['#1d3c6e','#9ec5ff','#f4d9b0'],['#2a1d4e','#c39bff','#ffd6e8'],['#0f3b2e','#7fe0b0','#e9f7c4'],['#3b1d12','#ff9a62','#ffe3b3'],['#102030','#5fb6d9','#e0f4ff'],['#2b2b2b','#aaaaaa','#f0f0f0']];
const svg=i=>{const c=cores[i%cores.length];return "<svg xmlns='http://www.w3.org/2000/svg' width='480' height='300'><defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='"+c[0]+"'/><stop offset='1' stop-color='"+c[1]+"'/></linearGradient></defs><rect width='480' height='300' fill='url(#g)'/><circle cx='360' cy='80' r='34' fill='"+c[2]+"'/><path d='M0 300 L120 170 L210 240 L320 140 L480 260 L480 300Z' fill='"+c[0]+"' opacity='.85'/></svg>";};
const arq=(n)=>Array.from({length:n},(_,i)=>({name:'fundo-'+(i+1)+'.jpg',id:'i'+i,created_at:new Date(Date.now()-i*3600e3).toISOString(),metadata:{size:120000}}));
const storage=(p,m,corpo)=>{if(/object\/list\//.test(p)){const pre=(corpo&&corpo.prefix)||'';if(/fundos-escritorio/.test(p))return /mini/.test(pre)?arq(4):arq(4);return arq(5);}
 if(/object\/sign\//.test(p)&&m==='POST'){const ps=(corpo&&corpo.paths)||[];return ps.map((x,i)=>({path:x,signedURL:'/object/sign/x/'+i+'.svg?token=t',error:null}));}return [];};
const imagem=p=>{const m=/\/(\d+)\.svg/.exec(p);return svg(m?+m[1]:0);};
const FOTO='data:image/svg+xml;base64,'+Buffer.from(svg(0)).toString('base64');
const base={tela:'configuracoes_padrao_metalico.html?aba=preferencias',espera:4000,storage,imagem,rpc:{eh_admin_sistema:true,fundos_equipe:{regra:{modo:'livre'},pessoas:[]}}};
(async()=>{
 // Aparência (claro, papel tingido) com Normal/Vidro e Metalizado
 await tirar(Object.assign({},base,{arquivo:'preferencias_cores',altura:1000,
  marcas:[{sel:"//button[normalize-space()='Aparência']/..",lado:'canto'},{sel:"//button[normalize-space()='Claro']/..",lado:'canto-esq'},{sel:"//*[normalize-space(text())='Clássicos' or normalize-space(text())='CLÁSSICOS']",lado:'direita',dist:46},{sel:"(//*[contains(concat(' ',@class,' '),' saga-cor-op ')])[2]",lado:'canto'}]}));
 // Vidro com galeria
 await tirar(Object.assign({},base,{arquivo:'preferencias_vidro',altura:1100,cor:'vidro-azul',perfil:{preferencias:{cor:'vidro-azul'}},ls:{'saga-vidro-fundo':'imagem','saga-vidro-imagem':FOTO},
  antes:async p=>{await p.waitForTimeout(1000);await p.locator('button',{hasText:/^Vidro$/}).first().click();await p.waitForTimeout(1800);},
  marcas:[{sel:'#prVidroFundo',lado:'canto'},{sel:'#pgGaleria',lado:'canto'},{sel:'#prVidroFosco',lado:'canto'}]}));
 await fecha();})();
// Atualizações do SAGA
(async()=>{await new Promise(r=>setTimeout(r,100));})();
