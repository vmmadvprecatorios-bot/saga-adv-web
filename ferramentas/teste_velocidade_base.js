// Velocidade, etapa 3 (26/12/2026): node ferramentas/teste_velocidade_base.js (banco simulado, ~1 min)
// 1) versão por arquivo: muda quem mudou e quem o carrega, e só eles; 2) aba escondida não pergunta os números do menu;
// 3) as duas conferências de acesso saem juntas e a tela só aparece depois das duas; recusa, login vencido e falha como antes.
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),path=require('path');
const P=require('./prints_aparencia.js');let falhas=0;const ok=(c,t,x)=>{if(!c)falhas++;console.log((c?'OK     ':'FALHOU ')+t+(c||x===undefined?'':' · '+JSON.stringify(x).slice(0,300)))};
const CAB={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'*','Content-Type':'application/json'};
const py=`
import sys,glob,re,json
sys.path.insert(0,'ferramentas');sys.dont_write_bytecode=True
import versoes_arquivos as V
L=lambda f:open(f,encoding='utf-8').read()
A={f:L(f) for f in glob.glob('*.js')+glob.glob('*.css')+['manual/conteudo.js'] if re.fullmatch(V.NOME,f)}
T={f:L(f) for f in glob.glob('*.html')}
b=V.versoes(A,T);r={}
for m in ['saga_leitor_docs.js','saga_pagamentos.js','saga_calendario.js','saga_tema.css','saga_guard.js']:
    c=dict(A);c[m]+='/*x*/';n=V.versoes(c,T);r[m]=[k for k in n if n[k]!=b[k]]
r['repete']=V.versoes(A,T)==b;r['doze']=all(re.fullmatch(r'\\d{12}',x) for x in b.values());print(json.dumps(r))`;
(async()=>{
const r=JSON.parse(execFileSync('python3',['-c',py],{cwd:path.join(__dirname,'..'),encoding:'utf8'}));
ok(r.repete&&r.doze,'a mesma cópia dá sempre a mesma versão, com 12 números');
ok(r['saga_pagamentos.js'].join()==='saga_pagamentos.js','mudou só o saga_pagamentos.js: só ele troca de versão',r['saga_pagamentos.js']);
ok(r['saga_tema.css'].join()==='saga_tema.css'&&r['saga_guard.js'].join()==='saga_guard.js','mudou o tema ou o saga_guard.js: só ele',[r['saga_tema.css'],r['saga_guard.js']]);
ok(['saga_leitor_docs.js','saga_calculos.js','saga_peticoes.js','saga_ia.js','saga_ui.js','saga_extrato_honorarios.js','saga_peticao_docs.js'].every(x=>r['saga_leitor_docs.js'].includes(x)),'mudou o leitor de documentos: trocam ele e quem o carrega',r['saga_leitor_docs.js']);
ok(r['saga_calendario.js'].includes('saga_ui.js'),'mudou o calendário: troca também o saga_ui.js, que o carrega',r['saga_calendario.js']);
const nav=await chromium.launch(),srv=await P.servidor(),base='http://127.0.0.1:'+srv.address().port+'/';
async function abrir(o){const ctx=await nav.newContext({viewport:{width:1280,height:800}}),ped=[],t0=Date.now();
 await ctx.route(/^https:\/\/(?!fmoskdxgjulagedzjxxk)/,x=>x.abort());
 await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**',async x=>{const q=x.request(),n=new URL(q.url()).pathname.replace('/rest/v1/rpc/','');if(q.method()==='OPTIONS')return P.banco(x);
  ped.push([n,Date.now()-t0]);const vez=ped.filter(z=>z[0]===n).length;
  const resp=async(corpo,status)=>{await new Promise(s=>setTimeout(s,300));ped.push(['fim '+n,Date.now()-t0]);return x.fulfill({status:status||200,headers:CAB,body:JSON.stringify(corpo)}).catch(()=>0)};
  if(n==='login_regras'){if(o.falha&&vez===1)return resp({message:'erro',code:'XX000'},500);return resp(Object.assign({ok:true,isento:true,fim_dia:false,agora:new Date().toISOString()},o.regras||{}))}
  if(n==='acesso_verificar'){if(o.falha&&vez===1)return resp({message:'erro',code:'XX000'},500);return resp(o.acesso||{ok:true})}
  return P.banco(x).catch(()=>0)});
 await ctx.addInitScript(P.preparo(),{sessao:P.SESSAO,uid:P.UID,cor:null,claro:false,foto:null,letra:null,agora:Date.now()});
 // a marca da sessão: conferida há 1 min, ou de um colaborador que passou do corte das 20h (login vencido)
 await ctx.addInitScript(([u,v])=>{try{localStorage.setItem('saga-sessao-conferida',JSON.stringify(v?{u,ate:Date.now()-6e4,em:Date.now()-9e6,corte:Date.now()-6e4}:{u,ate:Date.now()+36e5,em:Date.now()-6e4,semCorte:true}))}catch(e){}},[P.UID,!!(o.regras&&o.regras.sessao_vencida)]);
 await ctx.addInitScript(()=>{document.addEventListener('saga-sessao-ok',()=>{window.__ok=(window.__ok||0)+1})});
 const p=await ctx.newPage(),foi=[];p.on('request',q=>{if(q.isNavigationRequest())foi.push(q.url())});if(o.antes)await o.antes(p);await p.goto(base+'notas.html').catch(()=>0);return{ctx,p,ped,foi}}
const um=(ped,n)=>(ped.find(z=>z[0]===n)||[0,-1])[1];
await Promise.all([
(async()=>{const a=await abrir({});await a.p.waitForFunction(()=>window.__ok,null,{timeout:9000}).catch(()=>0);
 const l=um(a.ped,'login_regras'),v=um(a.ped,'acesso_verificar');ok(l>0&&v>0&&v<um(a.ped,'fim login_regras'),'as duas conferências são pedidas juntas',a.ped);
 ok(await a.p.evaluate(()=>window.__ok)===1,'a tela é liberada');await a.p.waitForTimeout(1500);
 ok(['login_regras','acesso_verificar'].every(n=>a.ped.filter(z=>z[0]===n).length===1),'cada conferência é pedida uma vez só');
 ok(await a.p.evaluate(()=>/^\d{12}$/.test(window.SAGA_VERSAO||'')),'a tela sabe a versão da publicação (SAGA_VERSAO)');await a.ctx.close()})(),
(async()=>{const a=await abrir({falha:true});await a.p.waitForFunction(()=>window.__ok,null,{timeout:9000}).catch(()=>0);
 ok(['login_regras','acesso_verificar'].every(n=>a.ped.filter(z=>z[0]===n).length===2)&&await a.p.evaluate(()=>window.__ok)===1,'pedido adiantado que falhou é feito de novo antes de liberar',a.ped.filter(z=>/login_reg|acesso_v/.test(z[0])));await a.ctx.close()})(),
(async()=>{const a=await abrir({acesso:{ok:false,motivo:'horario',mensagem:'Fora do horário'}});await a.p.waitForTimeout(4500).catch(()=>0);
 ok(a.foi.some(u=>/login_padrao_metalico.html\?motivo=acesso/.test(u)),'acesso recusado: vai para o login com o motivo',a.foi);await a.ctx.close()})(),
(async()=>{const a=await abrir({regras:{isento:false,fim_dia:true,fim_dia_min:1200,sessao_vencida:true}});await a.p.waitForTimeout(4500).catch(()=>0);
 ok(a.foi.some(u=>/motivo=fim_dia/.test(u)),'login de antes do corte: sai com o motivo certo',a.foi);ok(um(a.ped,'acesso_verificar')<0,'login de antes do corte: o acesso nem chega a ser conferido');await a.ctx.close()})(),
(async()=>{const a=await abrir({antes:p=>p.addInitScript(()=>{const v=window.setInterval;window.__min=[];window.setInterval=function(f,t){if(t===60000)window.__min.push(f);return v.apply(this,arguments)};let e=false;Object.defineProperty(document,'hidden',{get:()=>e});window.__esconder=x=>{e=x;document.dispatchEvent(new Event('visibilitychange'))}})});
 await a.p.waitForFunction(()=>window.__ok,null,{timeout:9000}).catch(()=>0);await a.p.waitForTimeout(2500);
 const nomes=['resumo_do_dia','chat_nao_lidas','menu_contadores'],conta=()=>a.ped.filter(z=>nomes.includes(z[0])).length;
 const minuto=()=>a.p.evaluate(()=>window.__min.forEach(f=>{try{f()}catch(e){}}));
 await a.p.evaluate(()=>window.__esconder(true));await a.p.waitForTimeout(700);let n=conta();await minuto();await a.p.waitForTimeout(700);ok(conta()===n,'aba escondida: um minuto passa e nada é perguntado',conta()-n);
 n=conta();await a.p.evaluate(()=>window.__esconder(false));await a.p.waitForTimeout(1300);ok(conta()>=n+3,'voltou para a aba: os números são conferidos na hora',conta()-n);
 n=conta();await minuto();await a.p.waitForTimeout(700);ok(conta()>=n+3,'aba à vista: continua conferindo a cada minuto',conta()-n);await a.ctx.close()})()]);
await nav.close();srv.close();console.log(falhas?falhas+' FALHA(S)':'TUDO CERTO');process.exit(falhas?1:0)})();
