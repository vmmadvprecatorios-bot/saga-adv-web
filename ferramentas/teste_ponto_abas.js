#!/usr/bin/env node
/* AS OUTRAS ABAS DO PONTO NO JEITO DO MEU PONTO NOVO (30/12/2026): confere, com o banco SIMULADO e uma equipe INVENTADA, que cada aba
   ganha o palco e que os botões de sempre continuam funcionando (aprovar, enviar justificativa, pedir home office, fechar o banco,
   relatórios, acessos, cadastro), sem passar da largura no celular. Uso: node ferramentas/teste_ponto_abas.js */

const TZ='America/Maceio';
const HOJE=new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const UID='00000000-0000-4000-8000-000000000001';
const PES=[['c1','Ana Inventada','CLT','Assistente',480,1080],['c2','Bruno Fictício','CLT','Captador',480,1080],['c3','Carla Exemplo','Estágio','Estagiária',780,1080],
 ['c4','Diego Simulado','CLT','Advogado',540,1140],['c5','Elisa Modelo','Diretoria','Advogada',0,0],['c6','Fábio Teste','CLT','Administrativo',480,1080]];
const COLABS=PES.map(([id,nome,regime,cargo],i)=>({id,codigo:'C00'+(i+2),nome,regime,cargo,usuario_id:'p'+(i+1),ativo:true,data_admissao:'2025-01-01',admissao:'2025-01-01',usuarios:{auth_user_id:i===0?UID:'u'+i},email:nome.split(' ')[0].toLowerCase()+'@exemplo.test'}));
const JORN=PES.filter(p=>p[2]!=='Diretoria').map(([id,,, ,e,s])=>({id:'j'+id,colaborador_id:id,vigente_desde:null,entrada_min:e,saida_min:s,carga_min:id==='c3'?300:480,pausa_min:id==='c3'?0:60}));
function dias(){const r=[];const [a,m]=HOJE.split('-').map(Number);for(let d=1;;d++){const k=a+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');if(k>HOJE)break;const w=new Date(k+'T12:00:00Z').getUTCDay();if(w>0&&w<6)r.push(k);}return r;}
let seed=7;const rnd=n=>{seed=(seed*9301+49297)%233280;return Math.floor(seed/233280*n);};
const hh=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const M=[];
dias().forEach(k=>{PES.forEach(([id,,reg,,e,s])=>{
  if(id==='c6'&&k===HOJE)return; // Fábio ainda não entrou hoje
  if(id==='c2'&&rnd(10)===0)return; // uma falta de vez em quando
  const hoje=k===HOJE,ag=(()=>{const t=new Intl.DateTimeFormat('en-GB',{timeZone:TZ,hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date()).split(':');return Math.min(+t[0]*60+ +t[1],15*60+20);})();let slots;
  if(reg==='Diretoria')slots=[[490+rnd(40),0],[720+rnd(20),1],[800+rnd(20),2],...(hoje?[]:[[1110+rnd(60),3]])];
  else if(id==='c3')slots=[[e-5+rnd(25),0],...(hoje?[]:[[s+rnd(10),7]])];
  else{const atr=id==='c2'&&rnd(4)===0?15+rnd(20):rnd(9);slots=[[e-4+atr,0],[720+rnd(10),1],[780+rnd(12),2],...(hoje?[]:[[s+rnd(14),7]])];}
  slots.forEach(([mi,slot])=>{if(hoje&&mi>ag)return;M.push({id:'m'+id+k+slot,colaborador_id:id,data:k,slot,momento:k+'T'+hh(mi)+':00-03:00',origem:'web',modalidade:'presencial'});});
});});
const JUST=[{id:'jj1',colaborador_id:'c2',data:HOJE,tipo:'atraso',slot:0,horario:'08:00',descricao:'Trânsito parado na Fernandes Lima por causa de um acidente.',status:'pendente',criado_em:HOJE+'T09:10:00-03:00'},
 {id:'jj2',colaborador_id:'c6',data:HOJE,tipo:'esquecimento',slot:7,horario:'18:05',descricao:'Esqueci de bater a saída ontem.',status:'pendente',criado_em:HOJE+'T08:20:00-03:00'},
 {id:'jj3',colaborador_id:'c1',data:HOJE,tipo:'atestado',descricao:'Consulta médica pela manhã.',status:'aprovada',criado_em:HOJE+'T07:50:00-03:00'}];
const HO=[{id:'h1',usuario_id:'p4',data_referencia:HOJE,data_fim:HOJE,status:'pendente',comentario:'Prazo de petição, preciso de silêncio.',usuario:{nome_completo:'Diego Simulado'}},
 {id:'h2',usuario_id:'p3',data_referencia:HOJE,status:'pendente',comentario:'Prova da faculdade à tarde.',usuario:{nome_completo:'Carla Exemplo'}}];
const BANCO=PES.map(([id],i)=>({colaborador_id:id,mes:'2026-11',saldo_min:[135,-45,20,310,0,-90][i],saldo_total:[135,-45,20,310,0,-90][i]}));
const FILTRAR=(t,l,u)=>{for(const [k,v] of u.searchParams){if(['select','order','limit','offset'].includes(k))continue;const m=v.match(/^(eq|gte|lte|gt|lt|neq|in)\.(.*)$/);if(!m||!l.length||!(k in l[0]))continue;const [_,op,val]=m;
  l=l.filter(x=>{const a=x[k]==null?'':String(x[k]);if(op==='eq')return a===val;if(op==='neq')return a!==val;if(op==='gte')return a>=val;if(op==='lte')return a<=val;if(op==='gt')return a>val;if(op==='lt')return a<val;if(op==='in')return val.replace(/[()]/g,'').split(',').includes(a);return true;});}return l;};
global.EQUIPE={HOJE,COLABS,FILTRAR};
global.RPC_EXTRA=n=>{switch(n){case 'ponto_meu_colaborador':return 'c1';case 'ponto_ve_equipe':case 'ponto_aprova':case 'ponto_gerencia':case 'ponto_exporta':case 'eh_admin_sistema':return true;case 'ponto_palco_regra':return {todos:true};
 case 'relatorio_atividades_dias':return [];case 'relatorio_atividades':return [];case 'ponto_meu_ip':return '0.0.0.0';
 case 'acessos_entradas_dia':return COLABS.filter(c=>c.id!=='c6').map((c,i)=>({colaborador_id:c.id,entrou:HOJE+'T0'+(7+(i%2))+':5'+i+':00-03:00',ip:'200.0.0.'+(10+i),rede:'escritório'}));
 case 'ponto_gravar_fechamento':case 'ponto_gravar_transporte':return {ok:true};case 'acessos_painel':return {linhas:COLABS.map((c,i)=>({data:HOJE,nome:c.nome,colaborador_id:c.id,entrou:c.id==='c6'?null:HOJE+'T'+['07:50','07:51','12:52','08:53','07:54'][i]+':00-03:00',ponto_entrada:c.id==='c6'?null:HOJE+'T'+['08:02','07:58','12:52','09:03','08:19'][i]+':00-03:00',entradas:c.id==='c6'?[]:[{evento:'senha',aparelho:'Computador '+(i+1),ip:'200.0.0.10',momento:HOJE+'T08:00:00-03:00'}]}))};case 'aparelhos_painel':return {ips:[{ip:'200.0.0.10',autorizado:true,pessoas:['Ana'],entradas:30,ultima:HOJE+'T08:00:00-03:00'},{ip:'200.0.0.10',autorizado:true,pessoas:['Diego'],entradas:4,ultima:HOJE+'T09:00:00-03:00'},{ip:'177.9.9.9',autorizado:false,pessoas:['Bruno'],entradas:2,ultima:HOJE+'T10:00:00-03:00'}],aparelhos:[{id:'ap1',nome_auto:'Chrome no Windows',autorizado:false,ativo:true,so_admin:false,ip_liberado:true,ips:['200.0.0.10'],usuarios:['Carla Exemplo']},{id:'ap2',nome_auto:'Safari no iPhone',autorizado:false,ativo:true,so_admin:false,ip_liberado:false,ips:['177.9.9.9'],usuarios:['Bruno Fictício']}]};default:return null;}};
global.TABELA_EXTRA=t=>{
 if(t==='ponto_colaboradores')return COLABS;
 if(t==='ponto_regimes')return [{nome:'CLT',livre:false},{nome:'Estágio',livre:false},{nome:'Diretoria',livre:true}];
 if(t==='ponto_jornadas')return JORN;
 if(t==='ponto_config')return [{id:true,tolerancia_min:10,limite_alerta:3,inicio_contagem:'2026-11-23',dia_fechamento:25}];
 if(t==='ponto_marcacoes')return M;
 if(t==='ponto_banco_horas')return BANCO;
 if(t==='ponto_justificativas')return JUST;
 if(t==='solicitacoes_home_office')return HO;
 if(t==='ponto_dias')return [];
 if(t==='ponto_redes_escritorio')return [{id:'r1',ip:'200.0.0.10',nome:'Escritório',criado_em:'2026-11-12T20:10:00Z',criado_por_id:null,ativo:true}];
 return null;};
const P=require('./prints_aparencia.js');const {chromium,devices}=require('playwright');
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA')+' '+m);if(!c)falhas++;};
async function abrir(b,base,aba,o={}){
  const r0=global.RPC_EXTRA;const reg=o.todos===undefined?{todos:true}:{todos:o.todos};const admin=o.admin!==false;
  const c=await b.newContext(o.ctx||{viewport:{width:1440,height:900}});const pedidos=[];
  await c.route('https://fmoskdxgjulagedzjxxk.supabase.co/**',rt=>{const rq=rt.request(),u=new URL(rq.url());if(rq.method()!=='OPTIONS')pedidos.push(rq.method()+' '+u.pathname);
    const cab={'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Access-Control-Expose-Headers':'Content-Range'};
    if(rq.method()!=='OPTIONS'&&/rpc\/(eh_admin_sistema|ponto_ve_equipe|ponto_aprova|ponto_gerencia|ponto_exporta)$/.test(u.pathname))return rt.fulfill({status:200,headers:cab,body:JSON.stringify(admin)});
    if(rq.method()!=='OPTIONS'&&/rpc\/ponto_palco_regra$/.test(u.pathname))return rt.fulfill({status:200,headers:cab,body:JSON.stringify(reg)});
    if(rq.method()!=='OPTIONS'&&/rpc\/decidir_justificativa$/.test(u.pathname))return rt.fulfill({status:200,headers:cab,body:JSON.stringify({ok:true,mensagem:'Decidida (simulado)'})});
    if(rq.method()!=='OPTIONS'&&/rpc\/enviar_justificativa$/.test(u.pathname))return rt.fulfill({status:200,headers:cab,body:JSON.stringify({ok:true,mensagem:'Enviada (simulado)'})});
    if(rq.method()==='GET'&&u.pathname.startsWith('/rest/v1/')&&!u.pathname.includes('/rpc/')){const t=u.pathname.slice(9);const l=global.TABELA_EXTRA(t);if(l){const f=global.EQUIPE.FILTRAR(t,l,u);const unico=/vnd\.pgrst\.object/.test(rq.headers()['accept']||'');cab['Content-Range']='0-'+Math.max(0,f.length-1)+'/'+f.length;
      if(unico)return f.length?rt.fulfill({status:200,headers:cab,body:JSON.stringify(f[0])}):rt.fulfill({status:406,headers:cab,body:'{"code":"PGRST116"}'});return rt.fulfill({status:200,headers:cab,body:JSON.stringify(f)});}}
    if(rq.method()==='POST'&&u.pathname.startsWith('/rest/v1/solicitacoes_home_office'))return rt.fulfill({status:201,headers:cab,body:'[{"id":"novo"}]'});
    return P.banco(rt);});
  await c.addInitScript(P.preparo(),{sessao:P.SESSAO,uid:P.UID,cor:null,claro:false,foto:null,letra:null,agora:Date.now()});
  const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));await p.goto(base+'ponto_eletronico_padrao_metalico.html?aba='+aba);await p.waitForTimeout(4200);
  return {p,c,er,pedidos};}
(async()=>{const srv=await P.servidor();const base='http://127.0.0.1:'+srv.address().port+'/';const b=await chromium.launch();let x;
 // EQUIPE
 x=await abrir(b,base,'equipe');
 ok(await x.p.isVisible('#paEquipe'),'Equipe: palco à vista');
 ok((await x.p.textContent('#paEquipe .pp-num')).trim().match(/^[34] de 5$/),'Equipe: presentes 3 ou 4 de 5, conforme a hora (Carla entra depois do meio-dia) ('+(await x.p.textContent('#paEquipe .pp-num')).trim()+')');
 ok(await x.p.$$eval('#paEqLinhas .pa-lin',l=>l.length)===6,'Equipe: uma linha do tempo por pessoa');
 ok((await x.p.textContent('#paEqPedTit')).includes('4'),'Equipe: 4 pedidos à esquerda');
 await x.p.click('#paEquipe [data-decidir="aprovar"]');await x.p.waitForTimeout(600);ok(x.pedidos.some(r=>/decidir_justificativa/.test(r)),'Equipe: Aprovar usa a decisão de sempre');
 await x.p.click('#paEqLinhas .pa-lin');await x.p.waitForTimeout(900);ok(await x.p.evaluate(()=>!!document.querySelector('.modal-overlay.open')),'Equipe: clicar na pessoa abre o mês dela');
 await x.p.keyboard.press('Escape');await x.p.waitForTimeout(400);
 ok(await x.p.evaluate(()=>document.querySelector('#paEqTabela #tbEquipe')&&document.querySelector('#paEqTabela .pp-rec-corpo').hidden),'Equipe: tabela de sempre dentro do bloco recolhido');
 ok(!x.er.length,'Equipe: sem erro '+x.er.join('|'));await x.c.close();
 // JUSTIFICATIVAS
 x=await abrir(b,base,'just');
 ok(await x.p.isVisible('#paJust .pa-chipg'),'Justificativas: escolhas à vista');
 await x.p.click('#paJust [data-tipo="Atraso justificado"]');ok(await x.p.inputValue('#jTipo')==='Atraso justificado','Justificativas: a escolha preenche o tipo de sempre');
 await x.p.evaluate(()=>{document.getElementById('jData').value=window.state.hoje;});await x.p.fill('#jDesc','teste').catch(async()=>{await x.p.evaluate(()=>{var d=document.getElementById('jDesc');d.value='teste';d.dispatchEvent(new Event('input'));});});
 await x.p.click('#jEnviar');await x.p.waitForTimeout(900);ok(x.pedidos.some(r=>/enviar_justificativa/.test(r)),'Justificativas: Enviar usa o envio de sempre');
 ok(await x.p.evaluate(()=>!!document.querySelector('#paJustTodas #listaJust')),'Justificativas: histórico no bloco recolhido');
 ok(!x.er.length,'Justificativas: sem erro '+x.er.join('|'));await x.c.close();
 // HOME OFFICE
 x=await abrir(b,base,'ho');
 await x.p.click('#paHo [data-pa-cm="1"]');const ks=await x.p.$$eval('#paHo [data-pa-calsel] button[data-pa-k]',l=>l.map(b=>b.dataset.paK));await x.p.click('#paHo [data-pa-k="'+ks[5]+'"]');await x.p.click('#paHo [data-pa-k="'+ks[6]+'"]');
 const v1=await x.p.inputValue('#hoData').catch(()=>x.p.evaluate(()=>document.getElementById('hoData').value)),v2=await x.p.evaluate(()=>document.getElementById('hoAte').value);
 ok(v1&&v2&&v2>v1,'Home office: o calendário preenche início e fim ('+v1+' a '+v2+')');
 await x.p.click('#hoEnviar');await x.p.waitForTimeout(900);ok(x.pedidos.some(r=>/POST \/rest\/v1\/solicitacoes_home_office/.test(r)),'Home office: Pedir usa o envio de sempre');
 ok(!x.er.length,'Home office: sem erro '+x.er.join('|'));await x.c.close();
 // BANCO
 x=await abrir(b,base,'banco');
 ok(await x.p.isVisible('#paBanco')&&await x.p.$$eval('#paBancoGraf .pa-div',l=>l.length)===5,'Banco: palco e um saldo por pessoa (5, sem a Diretoria)');
 const f=await x.p.$('#paBanco [data-pa-fech]');if(f){await f.click();await x.p.waitForTimeout(600);ok(await x.p.evaluate(()=>!!document.querySelector('.modal-overlay.open, .saga-perg, [role=dialog]')),'Banco: "Refazer/Fechar" pede a confirmação de sempre');await x.p.keyboard.press('Escape');}
 ok(!x.er.length,'Banco: sem erro '+x.er.join('|'));await x.c.close();
 // RELATÓRIOS DO PONTO
 x=await abrir(b,base,'relponto');
 ok(await x.p.isVisible('#prConteudo .pa-palco'),'Relatórios do ponto: palco à vista');
 await x.p.click('#prModo [data-modo="semana"]');await x.p.waitForTimeout(1500);ok(await x.p.isVisible('#prConteudo .pa-palco'),'Relatórios do ponto: Semanal também arrumado');
 await x.p.click('#prModo [data-modo="mes"]');await x.p.waitForTimeout(1500);ok(await x.p.$$eval('#prConteudo .pa-palco',l=>l.length)===1,'Relatórios do ponto: Fechamento arrumado, sem palco repetido');
 ok(!x.er.length,'Relatórios do ponto: sem erro '+x.er.join('|'));await x.c.close();
 // ACESSOS
 x=await abrir(b,base,'banco');
 await x.p.click('#paBancoGraf [data-pa-bd]');await x.p.waitForTimeout(1800);
 const bd=await x.p.evaluate(()=>({aberto:document.getElementById('paBdModal').classList.contains('open'),nums:document.getElementById('paBdNums').innerText,linhas:document.querySelectorAll('#paBdLista tbody tr').length}));
 ok(bd.aberto&&/Saldo do período/.test(bd.nums)&&bd.linhas>0,'Banco de horas: clicar no colaborador abre os dias ('+bd.linhas+' dias)');
 await x.p.click('#paBdTipo [data-t="neg"]');await x.p.waitForTimeout(300);
 ok(await x.p.evaluate(()=>[...document.querySelectorAll('#paBdLista tbody tr td:nth-child(4)')].every(td=>/−/.test(td.textContent))),'Banco de horas: "Só negativos" mostra só dias com sinal −');
 ok(!x.er.length,'Banco de horas (detalhe): sem erro '+x.er.join('|'));await x.c.close();
 x=await abrir(b,base,'acessos');
 ok((await x.p.textContent('#paAcessos .pp-num')).trim()==='5 de 6','Acessos: 5 de 6 entraram');
 await x.p.click('#paAcessos [data-pa-modo]');await x.p.waitForTimeout(1200);ok(await x.p.evaluate(()=>!!document.querySelector('#acModo .pill.active[data-modo="7"]')),'Acessos: o botão do quadro muda para os últimos 7 dias');
 const acs=await x.p.evaluate(()=>({lib:[...document.querySelectorAll('#tbApLiberadas tr')].map(t=>t.textContent),nao:[...document.querySelectorAll('#tbApIps tr')].map(t=>t.textContent),aps:[...document.querySelectorAll('#tbAparelhos tr')].map(t=>({t:t.textContent,aut:!!t.querySelector('[data-ap-aut]')}))}));
 ok(acs.lib.length===1&&/200\.0\.0\.10/.test(acs.lib[0])&&/34/.test(acs.lib[0]),'Acessos: internet liberada aparece UMA vez, com as entradas somadas ('+acs.lib.join(' / ').slice(0,120)+')');
 ok(acs.nao.length===1&&/177\.9\.9\.9/.test(acs.nao[0])&&!acs.nao.some(t=>/200\.0\.0\.10/.test(t)),'Acessos: embaixo só a internet ainda não liberada');
 ok(acs.aps.length===2&&/iPhone/.test(acs.aps[0].t)&&acs.aps[0].aut&&!acs.aps[1].aut,'Acessos: computador que entrou por internet liberada não pede "Autorizar"; o que precisa vem primeiro');
 ok(!x.er.length,'Acessos: sem erro '+x.er.join('|'));await x.c.close();
 // CADASTRO
 x=await abrir(b,base,'cadastro');
 const n=await x.p.$$eval('#paCadHub [data-pa-g]',l=>l.length);ok(n>=5,'Cadastro: quadros à vista ('+n+')');
 const fer=await x.p.$('#paCadHub [data-pa-g]:nth-child(3)');await fer.click();await x.p.waitForTimeout(300);
 ok(await x.p.evaluate(()=>{var g=[...document.querySelectorAll('.pa-grupo')].filter(x=>!x.hidden);return g.length===1&&!!g[0].querySelector('#tbFeriados');}),'Cadastro: um quadro de cada vez (Feriados)');
 await x.p.click('#paCadHub [data-pa-g="0"]');await x.p.click('[data-edcolab]');await x.p.waitForTimeout(700);ok(await x.p.evaluate(()=>!!document.querySelector('.modal-overlay.open')),'Cadastro: Editar colaborador abre a janela de sempre');
 ok(!x.er.length,'Cadastro: sem erro '+x.er.join('|'));await x.c.close();
 // equipe sem a chave e sem ser administrador: fica tudo como antes
 x=await abrir(b,base,'just',{admin:false,todos:false});ok(!(await x.p.$('#paJust'))&&await x.p.isVisible('#aba-just > .panel'),'Sem a chave: Justificativas como antes');await x.c.close();
 // larguras
 for(const a of ['equipe','just','ho','banco','relponto','acessos','cadastro'])for(const w of [360,390,768]){x=await abrir(b,base,a,{ctx:{viewport:{width:w,height:900},hasTouch:true,isMobile:true}});
   const r=await x.p.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.clientWidth]);ok(r[0]<=r[1]+1,a+' em '+w+' px sem passar da largura ('+r+')');await x.c.close();}
 await b.close();srv.close();console.log(falhas?'FALHOU ('+falhas+')':'TUDO CERTO');process.exit(falhas?1:0);})();
