/* Teste das CALCULADORAS TRIBUTÁRIAS (Modelos > Cálculos): Simples Nacional e CBS e IBS.
   1) contas: exemplos da cartilha da Receita (16/12/2026), casos feitos à mão e 40 mil casos sorteados;
   2) telas: Chromium + Supabase SIMULADO + números INVENTADOS.  node ferramentas/teste_calculadoras.js [--prints pasta] */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const RAIZ = path.resolve(__dirname, '..');
const SUPA = 'https://fmoskdxgjulagedzjxxk.supabase.co';
const ARGS = process.argv.slice(2);
const PRINTS = ARGS.includes('--prints') ? ARGS[ARGS.indexOf('--prints') + 1] : null;
let falhas = 0, ok = 0;
function confere(nome, cond, extra) { if (cond) { ok++; console.log('  ok  ', nome); } else { falhas++; console.log('  FALHOU', nome, extra !== undefined ? JSON.stringify(extra).slice(0, 300) : ''); } }

function contasCbs(){
const K=require(path.join(RAIZ,'saga_calc_cbs.js'));
const eq=(n,a,b,t=.005)=>{if(Math.abs(a-b)<=t)ok++;else{falhas++;console.log('  FALHOU',n,a,b)}};
const E=o=>({ano:2027,vendas:[],compras:[],loc:0,locC:0,tipoLoc:'ISS',regime:'X',modo:'repassa',...o});
const v=(valor,trat='pad')=>[{valor,trat}];
// exemplos da cartilha da Receita (16/12/2026)
let r=K.calcula(E({vendas:v(100)}));eq('cart cbs',r.cbs,10.4);eq('cart ibs',r.ibs,.1);eq('cart total',r.v.total,110.5);
r=K.calcula(E({vendas:v(150),compras:v(100)}));eq('loja debito',r.debito.cbs+r.debito.ibs,15.75);eq('loja credito',r.credito.cbs+r.credito.ibs,10.5);eq('loja recolhe',r.total,5.25);eq('loja total',r.v.total,165.75);
eq('60% cbs',K.daLinha(2027,'saude').c*100,4.16,1e-9);eq('60% ibs',K.daLinha(2027,'saude').i*100,.04,1e-9);
eq('30%',(K.daLinha(2027,'prof').c+K.daLinha(2027,'prof').i)*100,7.35,1e-9);eq('70%',(K.daLinha(2027,'alug').c+K.daLinha(2027,'alug').i)*100,3.15,1e-9);eq('40%',(K.daLinha(2027,'bar').c+K.daLinha(2027,'bar').i)*100,6.3,1e-9);
// órgão público: redutor de 39,7% só na CBS, sem somar com a redução da atividade (vale a maior)
eq('org pad',K.daLinha(2027,'pad',{},true).c*100,10.4*.603,1e-9);eq('org pad ibs',K.daLinha(2027,'pad',{},true).i*100,.1,1e-9);eq('org prof',K.daLinha(2027,'prof',{},true).c*100,10.4*.603,1e-9);eq('org saude',K.daLinha(2027,'saude',{},true).c*100,4.16,1e-9);eq('org zero',K.daLinha(2027,'zero',{},true).c,0);eq('org 2028',K.daLinha(2028,'pad',{},true).c*100,10.4,1e-9);
// escritório: R$ 100 mil, ISS 5%, cumulativo. Conta feita à mão
r=K.calcula(E({vendas:v(100000,'prof'),loc:5,regime:'C'}));eq('adv pis',r.hoje,3650);eq('adv base',r.v.base,91350);eq('adv deve',r.total,6714.23,.011);eq('adv iss',r.v.loc,91350*.05/.95);eq('adv total',r.v.total,102872.12,.02);
// comércio com ICMS: PIS/Cofins sem ICMS na base (Tema 69)
r=K.calcula(E({vendas:v(100000),loc:20,tipoLoc:'ICMS',regime:'N',credHoje:4000}));eq('icms pis',r.hoje,7400-4000);eq('icms base',r.v.base,72600);
// formas de preço
const e=E({vendas:v(100000),loc:5,regime:'C'}),[a,b,c]=K.formas(e);eq('repassa liq',a.v.base,a.v.liqHoje);eq('mantem total',b.v.total,100000);eq('soma',c.v.base+c.v.loc,100000);eq('soma cliente',c.v.total,100000+95000*.105);
eq('mantem iss',b.v.loc,(b.v.total-b.v.cbs-b.v.ibs)*.05);
// CBS e IBS não se misturam (art. 47, § 1º)
r=K.calcula(E({vendas:v(1000),simples:500}));eq('cbs zerada',r.cbs,0);eq('ibs continua',r.ibs,1);eq('sobra',r.sobra.cbs,396);
// exportação e alíquota zero mantêm crédito das compras
for(const t of['exp','zero']){r=K.calcula(E({vendas:v(1000,t),compras:v(1000)}));eq(t+' deve',r.total,0);eq(t+' sobra',r.sobra.cbs+r.sobra.ibs,105)}
r=K.calcula(E({vendas:v(1000,'exp'),regime:'C',loc:5}));eq('exp pis',r.hoje,0);eq('exp loc',r.v.loc,0);
// compra: ICMS sai da base do crédito
r=K.calcula(E({vendas:v(1000),compras:v(1000),locC:20}));eq('cred sem icms',r.credito.cbs,83.2);
// crédito do cliente
eq('cli bar',K.calcula(E({vendas:v(100,'bar')})).v.credCli,0);eq('cli pad',K.calcula(E({vendas:v(100)})).v.credCli,10.5);
// PIS informado
r=K.calcula(E({vendas:[{valor:600,trat:'pad'},{valor:400,trat:'zero'}],regime:'M',pisHoje:30}));eq('manual',r.hoje,30);eq('manual liq',r.v.liqHoje,970);
// transição
const p=K.projeta(E({vendas:v(1000),loc:10,tipoLoc:'ICMS',regime:'X',hip:{cbs:10.5,ibs:16}}));
[[10.4,.1,1],[10.4,.1,1],[10.5,1.6,.9],[10.5,3.2,.8],[10.5,4.8,.7],[10.5,6.4,.6],[10.5,16,0]].forEach(([x,y,l],i)=>{eq('t cbs'+i,p[i].aliq.cbs,x,1e-9);eq('t ibs'+i,p[i].aliq.ibs,y,1e-9);eq('t base'+i,p[i].v.base,900);eq('t loc'+i,p[i].v.loc,900*.1*l/(1-.1*l))});
eq('hip nao mexe 2027',K.aliquotas(2027,{cbs:12}).cbs,10.4,1e-9);eq('hip 2028',K.aliquotas(2028,{cbs:12}).cbs,11.9,1e-9);
// tese: ICMS/ISS sobre IBS e CBS
r=K.calcula(E({vendas:v(1000),loc:20,tipoLoc:'ICMS'}));{const B=800,T=84;eq('tese',r.v.tese,.2*(B+T)/.8-.2*B/.8)}
eq('estoque',K.estoque(100000).total,9250);eq('estoque parc',K.estoque(100000).parcela,770.83);
// aleatórios: tudo soma
const tr=Object.keys(K.TRAT),R=n=>Math.random()*n,P=a=>a[Math.floor(R(a.length))];let ruim=0;
for(let i=0;i<20000;i++){const n=1+Math.floor(R(4)),x=E({ano:2027+Math.floor(R(7)),vendas:[...Array(n)].map(()=>({valor:R(1e6),trat:P(tr)})),compras:[...Array(n)].map(()=>({valor:R(5e5),trat:P(tr)})),loc:R(25),locC:R(25),tipoLoc:P(['ISS','ICMS']),regime:P(['C','N','X']),modo:P(['repassa','mantem','soma']),orgao:R(1)>.5,simples:R(1000),credHoje:R(1000)}),q=K.calcula(x),w=q.v;
 if(Math.abs(w.base+w.cbs+w.ibs+w.loc-w.total)>.01||Math.abs(w.liqHoje+w.pis+w.locHoje-w.hoje)>.01||Math.abs(q.debito.cbs-q.credito.cbs-(q.cbs-q.sobra.cbs))>.006||(q.modo==='mantem'&&Math.abs(w.total-w.hoje)>.01)||(q.modo==='repassa'&&Math.abs(w.base-w.liqHoje)>.01)||!Number.isFinite(q.total)||q.total<0)ruim++}
eq('aleatorios',ruim,0);
}
function contasSimples(){
const S=require(path.join(RAIZ,'saga_calc_simples.js')),RO=['I','II','III','IV','V'];
const t=(n,c,x='')=>{c?ok++:(falhas++,console.log('  FALHOU',n,x))},perto=(a,b,d=.005)=>Math.abs(a-b)<=d+1e-9;
for(const y of[2026,2027])for(const a of RO)S.tabela(y,a).part.f.forEach((f,i)=>t(`soma 100 ${y} ${a} ${i+1}`,perto(f.reduce((x,v)=>x+v,0),100,.011),f.reduce((x,v)=>x+v,0)));
// 3) exemplos
const b={ano:2027,mes:3,atividade:'I',receita:1e5,rbt:1e6,folha:0,nova:false,n:1,regular:false,impedida:false},c=(o)=>S.calcula({...b,...o});
let x=c({});t('Fiscoplan comércio 8,45%',x.total===8450,x.total);
x=c({atividade:'III',rbt:6e5});t('Fiscoplan serviço',x.total===10560&&x.valores.CBS===1732.9&&x.valores.IBS===20.06&&x.valores.ISS===3432&&x.credito===1752.96,JSON.stringify(x.valores)+x.credito);
// teto do ISS contra os fatores da própria lei
for(const[y,a,f]of[[2026,'III',{IRPJ:6.02,CSLL:5.26,Cofins:19.28,PIS:4.18,CPP:65.26}],[2027,'III',{IRPJ:6.02,CSLL:5.26,CBS:23.2,CPP:65.26,IBS:.26}],[2026,'IV',{IRPJ:31.33,CSLL:32,Cofins:30.13,PIS:6.54}],[2027,'IV',{IRPJ:31.33,CSLL:32,CBS:36.27,IBS:.4}]]){
 const q=S.aliquotas(y,a,3.6e6,false),ef=(3.6e6*q.nominal/100-q.deduzir)/3.6e6;t('teto ISS '+a+y,q.trib.ISS===.05&&q.teto);for(const k in f)t(`fator ${y} ${a} ${k}`,perto(q.trib[k]/(ef-.05)*100,f[k],.011),q.trib[k]/(ef-.05)*100)}
t('teto não age abaixo de 14,92%',!S.aliquotas(2027,'III',2e6,false).teto);
// continuidade entre faixas (1ª a 5ª)
for(const y of[2026,2027])for(const a of RO)for(const l of S.LIM.slice(0,4)){const p=S.aliquotas(y,a,l,false).efetiva,q=S.aliquotas(y,a,l+.01,false).efetiva;t(`continuidade ${y} ${a} ${l}`,perto(p,q,.0002),p+' '+q)}
// 6ª faixa: federais da 6ª + ICMS da 5ª
x=S.aliquotas(2026,'I',4e6,false);t('6ª com ICMS',perto(x.efetiva,(4e6*.19-378000)/4e6+(4e6*.143-87300)/4e6*.335,1e-9));
t('6ª impedida',perto(S.aliquotas(2026,'I',4e6,true).efetiva,.0955,1e-9));
// fator R, empresa nova, janela, regime regular
t('R 28% exato vai ao III',c({atividade:'R',rbt:1e5,folha:28000}).anexo==='III');t('R 27,99% vai ao V',c({atividade:'R',rbt:1e5,folha:27990}).anexo==='V');t('R sem folha',c({atividade:'R'}).r===.01);
t('nova 2027 mês 2 = 1ª faixa',c({nova:true,n:2,atividade:'R',receita:5e4}).total===3000);
t('nova 2027 mês 3 = 1 mês x12',c({nova:true,n:3,rbt:5e4}).rbt12===6e5);t('nova 2027 mês 13 = 11 meses',perto(c({nova:true,n:13,rbt:11e4}).rbt12,12e4));
t('nova 2026 mês 1 = mês x12',c({ano:2026,nova:true,n:1,receita:5e4}).rbt12===6e5);t('nova 2026 mês 3 = 2 meses',c({ano:2026,nova:true,n:3,rbt:1e5}).rbt12===6e5);
t('nova 2026 R no mês 1 usa folha/receita do mês',c({ano:2026,nova:true,n:1,atividade:'R',receita:1e4,folha:3e3}).anexo==='III');
const j=(a,m)=>{const q=S.janela(a,m);return`${q.ini.mes}/${q.ini.ano}-${q.fim.mes}/${q.fim.ano}`};
t('janela dez/26',j(2026,12)==='12/2025-11/2026',j(2026,12));t('janela jan/27',j(2027,1)==='12/2025-11/2026',j(2027,1));t('janela mar/27',j(2027,3)==='2/2026-1/2027',j(2027,3));t('janela jan/26',j(2026,1)==='1/2025-12/2025',j(2026,1));
x=c({regular:true});t('regular tira CBS+IBS',perto(x.total+x.fora,8450,.011)&&!x.valores.CBS&&!x.valores.IBS,x.total+' '+x.fora);
// soma das parcelas = total em 20 mil casos
let pior=0;for(let i=0;i<20000;i++){const y=c({ano:2026+i%3,atividade:['I','II','III','IV','V','R'][i%6],receita:Math.round(Math.random()*4e7)/100,rbt:Math.random()*5e6,folha:Math.random()*1e6,regular:i%7===0,impedida:i%5===0});pior=Math.max(pior,Math.abs(Object.values(y.valores).reduce((a,v)=>a+v,0)-y.total))}
t('parcelas fecham',pior<.005,pior);
}
contasCbs(); console.log('Contas de CBS e IBS:', ok, 'ok,', falhas, 'falha(s)');
{ const a = ok, b = falhas; contasSimples(); console.log('Contas do Simples:', ok - a, 'ok,', falhas - b, 'falha(s)'); }

let pw; try { pw = require('playwright'); } catch (e) { console.log('Telas NÃO testadas: falta o Playwright.'); process.exit(falhas ? 1 : 2); }
const { chromium, devices } = pw;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.txt': 'text/plain', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
function servidor() { return new Promise(ok => { const s = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split('?')[0]); const f = path.join(RAIZ, path.normalize(u === '/' ? '/index.html' : u)); if (!f.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, b) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }); res.end(b); }); }); s.listen(0, '127.0.0.1', () => ok(s)); }); }
const UID = '00000000-0000-4000-8000-000000000001';
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const EXP = Math.floor(Date.now() / 1000) + 6 * 3600;
const JWT = b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64({ sub: UID, role: 'authenticated', exp: EXP, aud: 'authenticated', session_id: 's' }) + '.x';
const USUARIO = { id: UID, aud: 'authenticated', role: 'authenticated', email: 'teste@exemplo.invalid', app_metadata: {}, user_metadata: {} };
const SESSAO = { access_token: JWT, refresh_token: 'r', token_type: 'bearer', expires_in: 21600, expires_at: EXP, user: USUARIO };
const PERFIL = { id: 'p1', auth_user_id: UID, nome_completo: 'Pessoa de Teste', eh_administrador: true, ativo: true, preferencias: {} };
const PERMS = (() => { const t = fs.readFileSync(path.join(RAIZ, 'saga_ui.js'), 'utf8'); return [...new Set((t.match(/'[a-z_]+\.[a-z_]+'/g) || []).map(x => x.slice(1, -1)))]; })();

function rpc(nome) {
  switch (nome) {
    case 'saga_inicio': return { perfil: PERFIL, permissoes: PERMS, equipe: [{ id: 'p1', nome_completo: 'Pessoa de Teste', ativo: true, tem_login: true }], cores: null, marca: null };
    case 'login_regras': return { ok: true, isento: true, fim_dia: false, agora: new Date().toISOString(), dia_util: true, ini_min: 0, fim_min: 1439 };
    case 'ponto_trava': return { travar: false };
    case 'entrada_conferir': return { ok: true, liberado: true };
    case 'minhas_permissoes': return PERMS;
    case 'acesso_verificar': return { ok: true };
    case 'verificar_permissao': case 'eh_admin_sistema': return true;
    case 'calculos_lista': return { pode: true, admin: true, contas: { todos: 0, vinculados: 0, sem_ficha: 0, descartados: 0 }, total: 0, itens: [] };
    default: return null;
  }
}
const gravou = [];
async function banco(route) {
  const req = route.request(), u = new URL(req.url()), p = u.pathname;
  const cab = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Access-Control-Expose-Headers': 'Content-Range' };
  if (req.method() === 'OPTIONS') return route.fulfill({ status: 200, headers: cab, body: '' });
  if (req.postData()) gravou.push(p + ' ' + req.postData());
  const json = (o, st) => route.fulfill({ status: st || 200, headers: Object.assign({ 'Content-Type': 'application/json' }, cab), body: JSON.stringify(o) });
  if (p.startsWith('/auth/v1/user')) return json(USUARIO);
  if (p.startsWith('/auth/v1/token')) return json(SESSAO);
  if (p.startsWith('/rest/v1/rpc/')) return json(rpc(p.slice(13)));
  if (p.startsWith('/rest/v1/')) { const t = p.slice(9), um = /vnd\.pgrst\.object/.test(req.headers()['accept'] || ''); if (t === 'usuarios') return json(um ? PERFIL : [PERFIL]); return json(um ? null : []); }
  return json({});
}
function semente({ chave, sessao, uid }) {
  if (sessionStorage.getItem('__s')) return; sessionStorage.setItem('__s', '1');
  localStorage.setItem(chave, JSON.stringify(sessao));
  localStorage.setItem('saga-sessao-conferida', JSON.stringify({ u: uid, ate: Date.now() + 12 * 3600000, em: Date.now(), semCorte: true }));
  localStorage.setItem('saga-ultima-atividade', String(Date.now()));
}
const SIMPLES = 'calculadora_simples.html', IVA = 'calculadora_cbs_ibs.html';
(async () => {
  const srv = await servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/';
  const nav = await chromium.launch();
  async function abrir(tela, dev, tema) {
    const ctx = await nav.newContext(Object.assign({ viewport: { width: 1440, height: 1000 } }, dev || {}));
    await ctx.route(SUPA + '/**', banco);
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, body: '' }));
    await ctx.addInitScript(semente, { chave: 'sb-fmoskdxgjulagedzjxxk-auth-token', sessao: SESSAO, uid: UID });
    if (tema) await ctx.addInitScript(t => localStorage.setItem('saga-tema', t), tema);
    const page = await ctx.newPage(); const erros = [];
    page.on('pageerror', e => erros.push(String(e.message || e)));
    page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) erros.push(m.text()); });
    await page.goto(base + tela, { waitUntil: 'load' }); await page.waitForTimeout(900);
    return { ctx, page, erros };
  }
  const foto = async (page, n, inteira) => { if (PRINTS) { fs.mkdirSync(PRINTS, { recursive: true }); await page.screenshot({ path: path.join(PRINTS, n + '.png'), fullPage: !!inteira }); } };
  const digita = async (page, sel, v) => { await page.click(sel); await page.keyboard.type(v); await page.waitForTimeout(60); };
  const cabe = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  const cortadas = page => page.$$eval('#calc .rolar', l => l.filter(d => d.offsetParent && d.scrollWidth > d.clientWidth + 1).map(d => d.closest('.painel').id));
  const preencheS = async page => { await page.selectOption('#calc #ano', '2027'); await page.selectOption('#calc #mes', '1'); await page.selectOption('#calc #ativ', 'III'); await digita(page, '#calc #rec', '10000000'); await digita(page, '#calc #rbt', '60000000'); };
  const preencheC = async page => { await page.selectOption('#vendas select', 'prof'); await digita(page, '#vendas input', '10000000'); };

  console.log('Modelos > Cálculos:');
  let { ctx, page, erros } = await abrir('biblioteca_padrao_metalico_FINAL.html?aba=calculos');
  await page.waitForSelector('#ccSecao .ccs-calc a', { state: 'visible', timeout: 15000 });
  confere('dois atalhos no alto da seção', (await page.$$eval('.ccs-calc a', l => l.map(a => a.getAttribute('href')))).join() === SIMPLES + ',' + IVA);
  confere('+ Novo cálculo do PSS continua ali', await page.isVisible('#ccsNovo'));
  await foto(page, '1_modelos_calculos');
  await page.click('.ccs-calc a >> nth=0'); await page.waitForURL('**/' + SIMPLES + '*'); await page.waitForTimeout(1200);
  confere('o atalho abre a calculadora com o menu e a barra', await page.isVisible('#calc #rec') && await page.isVisible('#sidebarSaga') && await page.isVisible('#topbarSaga'));
  confere('Modelos aceso no menu', await page.evaluate(() => !!document.querySelector('#sidebarSaga [data-tela="modelos"].active')));
  await preencheS(page);
  confere('reais formatados enquanto digita', await page.inputValue('#calc #rec') === '100.000,00', await page.inputValue('#calc #rec'));
  confere('DAS de R$ 100 mil, 12 meses de R$ 600 mil, Anexo III: R$ 10.560,00', /10\.560,00/.test(await page.textContent('#das')), await page.textContent('#das'));
  await foto(page, '2_simples', true);
  await page.click('#voltar'); await page.waitForURL('**aba=calculos*'); await page.waitForSelector('.ccs-calc a', { state: 'visible' });
  confere('Voltar para Cálculos', true);
  await page.click('.ccs-calc a >> nth=0'); await page.waitForURL('**/' + SIMPLES + '*');
  await page.waitForFunction(() => /10\.560,00/.test(document.querySelector('#das').textContent), null, { timeout: 6000 }).catch(() => {}); /* o SAGA anima os números até o valor final */
  confere('sai e volta: o que foi digitado continua', await page.inputValue('#calc #rec') === '100.000,00' && /10\.560,00/.test(await page.textContent('#das')));
  confere('sem erros na página', !erros.length, erros);
  await ctx.close();

  console.log('CBS e IBS:');
  ({ ctx, page, erros } = await abrir(IVA));
  await preencheC(page);
  confere('escritório de R$ 100 mil: R$ 6.714,23', /6\.714,23/.test(await page.textContent('#tot')), await page.textContent('#tot'));
  await page.fill('#loc', ''); await page.type('#loc', '3.5'); confere('ponto vira vírgula no percentual', await page.inputValue('#loc') === '3,5', await page.inputValue('#loc'));
  await page.click('#mais-v'); await page.waitForTimeout(80); await digita(page, '#vendas .linha:nth-child(2) input', '500000');
  await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(1000);
  confere('F5 traz as linhas de volta', (await page.$$eval('#vendas input', l => l.map(i => i.value))).join('|') === '100.000,00|5.000,00', await page.$$eval('#vendas input', l => l.map(i => i.value)));
  await page.click('#vendas .linha:nth-child(2) .tira'); await page.fill('#loc', '5'); await page.waitForTimeout(100);
  confere('tirar a linha refaz a conta', /6\.714,23/.test(await page.textContent('#tot')), await page.textContent('#tot'));
  await foto(page, '3_cbs', true);
  confere('uma linha só: sem o botão Tirar', await page.isHidden('#vendas .tira'));
  await page.evaluate(() => scrollTo(0, 1200)); await page.waitForTimeout(400); await foto(page, '4_cbs_rolada');
  confere('sem erros na página', !erros.length, erros);
  await ctx.close();

  console.log('Claro, escuro e celular:');
  for (const [tela, pre] of [[SIMPLES, preencheS], [IVA, preencheC]]) for (const tema of ['light', 'dark']) for (const cel of [false, true]) {
    ({ ctx, page, erros } = await abrir(tela, cel ? devices['iPhone 13'] && { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true } : null, tema));
    await pre(page); await page.waitForTimeout(200);
    const nome = tela.replace('.html', '') + '_' + tema + (cel ? '_celular' : '');
    confere(nome + ': tema certo, cabe na largura, sem erro', await page.evaluate(() => document.body.dataset.theme) === tema && await cabe(page) && !(await cortadas(page)).length && !erros.length, [await page.evaluate(() => [document.body.dataset.theme, document.documentElement.scrollWidth, innerWidth]), await cortadas(page), erros]);
    await foto(page, nome, true); await ctx.close();
  }
  confere('nada do que foi digitado foi para o banco', !gravou.some(g => /100\.000|10000000|600\.000|calc_simples|calc_cbs/.test(g)), gravou.slice(0, 5));
  await nav.close(); srv.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error('PAROU:', e); process.exit(1); });
