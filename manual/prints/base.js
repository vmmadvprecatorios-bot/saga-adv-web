/* Prints do Manual do SAGA no sistema SIMULADO (banco falso, dados inventados; nada vai para a internet).
   Uso: node manual/prints/p_aprovar.js (e os outros p_*.js). Cada um grava em manual/img. Marcas laranja numeradas: marcas:[{sel, lado}]. */
/* Ferramenta de prints do Manual: SAGA com banco SIMULADO (dados inventados), marcas laranja numeradas. */
'use strict';
const http=require('http'),fs=require('fs'),path=require('path');
const {chromium}=require('playwright');
const RAIZ=path.resolve(__dirname,'..','..');
const SUPA='https://fmoskdxgjulagedzjxxk.supabase.co';
const TIPOS={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.txt':'text/plain','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.ttf':'font/ttf','.gz':'application/gzip','.wasm':'application/wasm'};
let SRV=null;
function servidor(){ if(SRV) return SRV; SRV=new Promise(ok=>{const s=http.createServer((req,res)=>{const u=decodeURIComponent(req.url.split('?')[0]);const f=path.join(RAIZ,path.normalize(u));
 fs.readFile(f,(e,b)=>{if(e){res.writeHead(404);return res.end();}res.writeHead(200,{'Content-Type':TIPOS[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});res.end(b);});});s.listen(0,'127.0.0.1',()=>ok(s));}); return SRV; }
const UID='00000000-0000-4000-8000-000000000001';
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');
const EXP=Math.floor(Date.now()/1000)+6*3600;
const JWT=b64({alg:'HS256',typ:'JWT'})+'.'+b64({sub:UID,role:'authenticated',exp:EXP,aud:'authenticated',email:'teste@exemplo.invalid',session_id:'sess-teste'})+'.x';
const USUARIO={id:UID,aud:'authenticated',role:'authenticated',email:'teste@exemplo.invalid',app_metadata:{provider:'email'},user_metadata:{},created_at:'2026-01-01T00:00:00Z'};
const SESSAO={access_token:JWT,refresh_token:'r',token_type:'bearer',expires_in:21600,expires_at:EXP,user:USUARIO};
const PERFIL0={id:'p1',auth_user_id:UID,nome_completo:'Victor Exemplo de Morais',nome:'Victor',email:'teste@exemplo.invalid',eh_administrador:true,ativo:true,preferencias:{},tema:'light'};
const PERMS=(()=>{const t=fs.readFileSync(path.join(RAIZ,'saga_ui.js'),'utf8');return [...new Set((t.match(/'[a-z_]+\.[a-z_]+'/g)||[]).map(x=>x.slice(1,-1)))];})();
const EQUIPE=[{id:'p1',nome_completo:'Victor Exemplo de Morais',ativo:true,tem_login:true},{id:'p2',nome_completo:'Helena Inventada Lima',ativo:true,tem_login:true},{id:'p3',nome_completo:'Carla Fictícia Souza',ativo:true,tem_login:true}];
let PERFIL=PERFIL0;
function rpcBase(nome){switch(nome){
 case 'saga_inicio':return {perfil:PERFIL,permissoes:PERMS,equipe:EQUIPE,cores:null,marca:null,fundo:null};
 case 'login_regras':return {ok:true,isento:true,fim_dia:false,agora:new Date().toISOString(),dia_util:true,ini_min:0,fim_min:1439};
 case 'ponto_trava':return {travar:false};case 'entrada_conferir':return {ok:true,liberado:true};case 'acesso_verificar':return {ok:true};
 case 'minhas_permissoes':return PERMS;case 'verificar_permissao':return true;case 'distribuicao_tenho_parte':return false;
 default:return undefined;}}
async function tirar(o){
 PERFIL=Object.assign({},PERFIL0,o.perfil||{});
 const s=await servidor();const base='http://127.0.0.1:'+s.address().port+'/';
 const nav=await chromium.launch();
 const ctx=await nav.newContext({viewport:{width:o.largura||1440,height:o.altura||900},deviceScaleFactor:o.escala||1.25,isMobile:!!o.celular,hasTouch:!!o.celular});
 const log=[];
 await ctx.route(SUPA+'/**',async route=>{const req=route.request();const u=new URL(req.url());
  const cab={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'*','Access-Control-Expose-Headers':'Content-Range'};
  if(req.method()==='OPTIONS')return route.fulfill({status:200,headers:cab,body:''});
  const json=(x,ex)=>route.fulfill({status:200,headers:Object.assign({'Content-Type':'application/json'},cab,ex||{}),body:JSON.stringify(x===undefined?null:x)});
  const p=u.pathname;
  if(p.startsWith('/auth/v1/settings'))return json({external:{google:true,email:true}});if(p.startsWith('/auth/v1/user'))return json(USUARIO);if(p.startsWith('/auth/v1/token'))return json(SESSAO);
  if(p.startsWith('/rest/v1/rpc/')){const n=p.slice(13);let corpo={};try{corpo=req.postDataJSON()||{};}catch(e){}
   let v=o.rpc&&o.rpc[n];if(typeof v==='function')v=v(corpo);if(v===undefined)v=rpcBase(n);if(o.log)log.push('rpc '+n+' '+JSON.stringify(corpo).slice(0,120)+(v===undefined?'  <SEM>':''));
   if(v&&v.__erro)return route.fulfill({status:400,headers:Object.assign({'Content-Type':'application/json'},cab),body:JSON.stringify(v.__erro)});
   return json(v===undefined?null:v);}
  if(p.startsWith('/rest/v1/')){const t=p.slice(9);const unico=/vnd\.pgrst\.object/.test(req.headers()['accept']||'');
   let l=o.tab&&o.tab[t];if(typeof l==='function')l=l(u.searchParams,req);if(l===undefined){l=t==='usuarios'?[PERFIL]:[];if(o.log)log.push('tab '+t+' '+u.search.slice(0,140)+'  <SEM>');}
   if(req.method()!=='GET'&&req.method()!=='HEAD')return json(Array.isArray(l)?l.slice(0,1):l);
   if(unico)return l.length?json(l[0]):route.fulfill({status:406,headers:cab,body:'{}'});
   return json(l,{'Content-Range':'0-'+Math.max(0,l.length-1)+'/'+l.length});}
  if(p.startsWith('/storage/')){let corpo=null;try{corpo=req.postDataJSON();}catch(e){}if(o.log)log.push('sto '+req.method()+' '+p+' '+JSON.stringify(corpo).slice(0,100));
   if(/\/object\/sign\//.test(p)&&req.method()==='GET'&&o.imagem){return route.fulfill({status:200,headers:Object.assign({'Content-Type':'image/svg+xml'},cab),body:o.imagem(p)});}
   const v=o.storage&&o.storage(p,req.method(),corpo);return v!==undefined?json(v):json([]);}
  if(p.startsWith('/functions/'))return json({ok:true});
  return route.fulfill({status:404,headers:cab,body:''});});
 await ctx.route(/api\.bcb\.gov\.br/,r=>{const u=new URL(r.request().url());const p=s=>{const [d,m,a]=(s||'').split('/');return new Date(+a,+m-1,+d);};let a=p(u.searchParams.get('dataInicial')),b=p(u.searchParams.get('dataFinal'));if(isNaN(a))a=new Date(2023,0,1);if(isNaN(b))b=new Date();const l=[];for(let d=new Date(a);d<=b;d.setDate(d.getDate()+1)){if(d.getDay()%6)l.push({data:String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear(),valor:'0.040168'});}r.fulfill({status:200,headers:{'Content-Type':'application/json','Access-Control-Allow-Origin':'*'},body:JSON.stringify(l)});});
 await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.fulfill({status:200,body:''}));
 await ctx.addInitScript(a=>{try{if(sessionStorage.getItem('__s'))return;sessionStorage.setItem('__s','1');
  if(!a.semSessao)localStorage.setItem('sb-fmoskdxgjulagedzjxxk-auth-token',JSON.stringify(a.sessao));
  localStorage.setItem('saga-sessao-conferida',JSON.stringify({u:a.uid,ate:Date.now()+12*3600000,em:Date.now(),semCorte:true}));
  localStorage.setItem('saga-ultima-atividade',String(Date.now()));localStorage.setItem('saga-tema',a.tema);
  localStorage.setItem('saga-cor-salva',a.cor);localStorage.setItem('saga-cor',a.cor);localStorage.setItem('saga-sidebar-colapsada','false');
  for(const k in a.ls)localStorage.setItem(k,a.ls[k]);}catch(e){}},{semSessao:!!o.semSessao,sessao:SESSAO,uid:UID,tema:o.tema||'light',cor:o.cor||'azul',ls:o.ls||{}});
 const page=await ctx.newPage();const erros=[];page.on('pageerror',e=>erros.push(String(e.message||e).slice(0,200)));
 await page.goto(base+o.tela,{waitUntil:'load'});
 await page.waitForFunction(()=>{const h=document.documentElement.classList;return !h.contains('saga-entrando')&&!h.contains('saga-carregando');},null,{timeout:20000}).catch(()=>{});
 await page.waitForTimeout(o.espera||1800);
 if(o.antes)await o.antes(page);
 await page.waitForTimeout(500);
 if(o.marcas&&o.marcas.length)await page.evaluate(marcas=>{
  const L='#e8590c';const sx=0,sy=0;const POS='fixed';
  marcas.forEach((m,i)=>{let r;if(m.caixa)r=m.caixa;else{const pega=s=>(s.startsWith('/')||s.startsWith('('))?document.evaluate(s,document,null,9,null).singleNodeValue:document.querySelector(s);const els=[].concat(m.sel).map(pega).filter(Boolean);if(!els.length){console.warn('sem '+m.sel);return;}
    const rs=els.map(e=>e.getBoundingClientRect());r={x:Math.min(...rs.map(a=>a.left)),y:Math.min(...rs.map(a=>a.top)),r:Math.max(...rs.map(a=>a.right)),b:Math.max(...rs.map(a=>a.bottom))};r={x:r.x,y:r.y,w:r.r-r.x,h:r.b-r.y};}
   const pd=m.pad==null?5:m.pad;const box=document.createElement('div');
   Object.assign(box.style,{position:POS,left:(r.x-pd+sx)+'px',top:(r.y-pd+sy)+'px',width:(r.w+2*pd)+'px',height:(r.h+2*pd)+'px',border:'3px solid '+L,borderRadius:'10px',zIndex:2147483000,pointerEvents:'none',boxSizing:'border-box'});
   document.documentElement.appendChild(box);
   const lado=m.lado||'baixo',d=m.dist||44;const cx=r.x+r.w/2+(m.dx||0),cy=r.y+r.h/2+(m.dy||0);let bx,by,ax1,ay1,ax2,ay2;
   if(lado==='baixo'){bx=cx;by=r.y+r.h+pd+d;ax1=bx;ay1=by-16;ax2=bx;ay2=r.y+r.h+pd+3;}
   if(lado==='cima'){bx=cx;by=r.y-pd-d;ax1=bx;ay1=by+16;ax2=bx;ay2=r.y-pd-3;}
   if(lado==='esquerda'){bx=r.x-pd-d;by=cy;ax1=bx+16;ay1=by;ax2=r.x-pd-3;ay2=by;}
   if(lado==='canto'){bx=r.x+r.w+pd-4;by=r.y-pd+4;ax1=ax2=bx;ay1=ay2=by;}
   if(lado==='canto-esq'){bx=r.x-pd+4;by=r.y-pd+4;ax1=ax2=bx;ay1=ay2=by;}
   if(lado==='direita'){bx=r.x+r.w+pd+d;by=cy;ax1=bx-16;ay1=by;ax2=r.x+r.w+pd+3;ay2=by;}
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('style','position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:2147483001;pointer-events:none;overflow:visible');
   const ang=Math.atan2(ay2-ay1,ax2-ax1),hx=ax2-9*Math.cos(ang),hy=ay2-9*Math.sin(ang);
   svg.innerHTML=(ax1===ax2&&ay1===ay2)?'':'<line x1="'+(ax1+sx)+'" y1="'+(ay1+sy)+'" x2="'+(hx+sx)+'" y2="'+(hy+sy)+'" stroke="'+L+'" stroke-width="3"/><polygon points="'+[[ax2,ay2],[hx-6*Math.sin(ang),hy+6*Math.cos(ang)],[hx+6*Math.sin(ang),hy-6*Math.cos(ang)]].map(p=>(p[0]+sx)+','+(p[1]+sy)).join(' ')+'" fill="'+L+'"/>';
   document.documentElement.appendChild(svg);
   const c=document.createElement('div');c.textContent=String(m.n||i+1);
   Object.assign(c.style,{position:'fixed',left:(bx-16+sx)+'px',top:(by-16+sy)+'px',width:'32px',height:'32px',borderRadius:'50%',background:L,color:'#fff',font:'700 17px/32px Montserrat,Arial,sans-serif',textAlign:'center',border:'2px solid #fff',boxShadow:'0 2px 6px rgba(0,0,0,.35)',zIndex:2147483002,pointerEvents:'none',boxSizing:'content-box'});
   document.documentElement.appendChild(c);});},o.marcas);
 const saida=o.arquivo.startsWith('/')?o.arquivo:path.join(RAIZ,'manual/img',o.arquivo+'.jpg');
 const opc={path:saida,type:'jpeg',quality:o.qualidade||82};if(o.recorte)opc.clip=o.recorte;
 if(o.recorteSel){opc.clip=await page.evaluate(([s,pd])=>{const pega=x=>(x.startsWith('/')||x.startsWith('('))?document.evaluate(x,document,null,9,null).singleNodeValue:document.querySelector(x);const rs=[].concat(s).map(pega).filter(Boolean).map(e=>e.getBoundingClientRect());
  const x=Math.max(0,Math.min(...rs.map(a=>a.left))-pd),y=Math.max(0,Math.min(...rs.map(a=>a.top))-pd);return {x,y,width:Math.min(innerWidth-x,Math.max(...rs.map(a=>a.right))+pd-x),height:Math.min(innerHeight-y,Math.max(...rs.map(a=>a.bottom))+pd-y)};},[o.recorteSel,o.recortePad==null?24:o.recortePad]);}if(o.inteira)opc.fullPage=true;
 await page.screenshot(opc);
 if(erros.length)console.log('  erros da página:',erros.slice(0,5));
 if(o.log)console.log(log.join('\n'));
 await nav.close();console.log('ok',saida);}
module.exports={tirar,fecha:async()=>{if(SRV)(await SRV).close();}};
