// CORES DE ESPORTES (31/12/2026, Dr. Victor aprovou a prévia "como está"): gera o bloco "ESPORTES" no fim do saga_tema.css.
// Uso: node ferramentas/gerar_esportes.js            (só confere o contraste e mostra os valores de SAGA_FUNDOS/FUNDOS e AMOSTRAS)
//      node ferramentas/gerar_esportes.js --gravar   (grava o bloco no saga_tema.css; não editar o bloco à mão)
// Ids: esp-<id> (normal) e vidro-esp-<id> (vidro). A base é a do Ônix (as regras do Ônix no saga_tema.css usam
// :is([data-cor="onix"],[data-cor="pb"],[data-cor^="esp-"])); por cima, este bloco põe o fundo preto ou grafite e a cor viva.
// Toque esporte: html.toque-esp.toque-<cor> (saga_guard.js, antes do 1º desenho; localStorage saga-toque-esporte).
// Mesma conta do App da Vida (contaEsporte): base sem cor (preto ou grafite; claro = cinza claro e branco), a cor viva
// só nos detalhes; no claro a cor viva usada como LETRA é uma versão escura dela (contraste >= 4,5, aqui 5).
'use strict';
const fs = require('fs'), path = require('path');
const lim = (x, a, b) => Math.max(a, Math.min(b, x));
const rgb = (h, s, l) => { h = ((h % 360) + 360) % 360; s = lim(s, 0, 1); l = lim(l, 0, 1); const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, t = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return t.map(v => Math.round((v + m) * 255)); };
const deHex = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), hx = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
const hsl = x => { const [r, g, b] = (Array.isArray(x) ? x : deHex(x)).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; if (!d) return [0, 0, l]; const h = mx === r ? 60 * (((g - b) / d) % 6) : mx === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4); return [h, d / (1 - Math.abs(2 * l - 1)), l]; };
const lum = c => { const a = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; };
const con = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const ajustar = (h, s, l, fundo, min, sobe) => { let c = rgb(h, s, l); for (let i = 0; i < 90 && con(c, fundo) < min; i++) { l += sobe ? .01 : -.01; c = rgb(h, s, l); } return c; };
const cinza = l => rgb(0, 0, l), BRANCO = [255, 255, 255], PRETO = [10, 10, 10];
const rgba = (c, a) => 'rgba(' + c.join(',') + ',' + a + ')';

const LARANJA = '#FF7A1F', CIANO = '#1FD2F2', ROXO = '#B45CFF';
const PALETAS = [
  { id: 'limao', nome: 'Verde-limão', base: 'preto', cores: ['#B4F000'] },
  { id: 'laranja', nome: 'Laranja vivo', base: 'grafite', cores: [LARANJA] },
  { id: 'sprint', nome: 'Vermelho sprint', base: 'preto', cores: ['#FF3D63'] },
  { id: 'raia', nome: 'Ciano de raia', base: 'grafite', cores: [CIANO] },
  { id: 'podio', nome: 'Amarelo pódio', base: 'preto', cores: ['#FFD21F'] },
  { id: 'eletrico', nome: 'Roxo elétrico', base: 'grafite', cores: [ROXO] },
  { id: 'multi', nome: 'Multiesporte', base: 'preto', cores: ['#8DF01E', LARANJA, CIANO, ROXO] },
  { id: 'triatlo', nome: 'Triatlo', base: 'grafite', cores: ['#FF5A52', '#FFC91F', '#2FD6B5', '#4FA8FF'] }];
// assuntos do SAGA (nas duas de várias cores): 1 prazos (e destaque geral), 2 tarefas, 3 intimações, 4 ponto
const BASES = {
  preto: { e: { f: '#050505', f2: '#0B0B0B', f3: '#111111', p: '#171717', p2: '#111111', top: '#0D0D0D' } },
  grafite: { e: { f: '#161616', f2: '#1C1C1C', f3: '#202020', p: '#282828', p2: '#202020', top: '#1C1C1C' } } };
const C = { f: '#ECECEC', f2: '#F2F2F2', f3: '#E4E4E4', p: '#FFFFFF', p2: '#F6F6F6', tx: '#0D0D0D', mu: '#3B3B3B' };
const ruins = [];
function vivas(cor, claro, fundoE) {
  const [h, s, l] = hsl(cor);
  const fill = claro ? ajustar(h, s, l, BRANCO, 1.55, false) : deHex(cor);
  const a = claro ? fill : rgb(h, s, Math.min(.8, l + .07));
  const t = claro ? ajustar(h, Math.min(s, .95), l, cinza(.88), 5, false) : ajustar(h, s, l, deHex(fundoE), 5.6, true);
  const o = con(BRANCO, fill) > 4.6 ? BRANCO : PRETO;
  return { e: fill, a, t, o };
}
const out = { paletas: [] };
let css = '';
const vars = (v, n) => v.map((x, i) => `--esp${i + 1}:${hx(x.e)};--esp${i + 1}a:${hx(x.a)};--esp${i + 1}t:${hx(x.t)};--esp${i + 1}o:${hx(x.o)}`).join(';');
for (const P of PALETAS) {
  const cores = P.cores.length > 1 ? P.cores : [P.cores[0], P.cores[0], P.cores[0], P.cores[0]];
  const B = BASES[P.base].e;
  const VE = cores.map(c => vivas(c, false, B.p)), VC = cores.map(c => vivas(c, true));
  // conferência
  VE.forEach((x, i) => { if (con(x.o, x.e) < 4.5) ruins.push(P.id + ' escuro letra sobre cor ' + (i + 1)); if (con(x.t, deHex(B.p)) < 4.5) ruins.push(P.id + ' escuro cor ' + (i + 1) + ' como letra'); });
  VC.forEach((x, i) => { if (con(x.o, x.e) < 4.5) ruins.push(P.id + ' claro letra sobre cor ' + (i + 1)); if (con(x.t, BRANCO) < 4.5 || con(x.t, deHex(C.f)) < 4.5) ruins.push(P.id + ' claro cor ' + (i + 1) + ' como letra'); });
  // aviso de erro e atenção que não se confundem com o tema
  const vermelho = /sprint|triatlo/.test(P.id), amarelo = /podio/.test(P.id), laranja = P.id === 'laranja';
  const dE = vermelho ? '#FFB07A' : laranja ? '#FF9FC0' : '#FF8A8A', dC = vermelho ? '#8F3A00' : laranja ? '#9C1048' : '#B3261E';
  const wE = amarelo ? '#FFB07A' : '#F7D79B', wC = amarelo ? '#9A4A00' : '#7A4D00';
  const sel = `html:is([data-cor="esp-${P.id}"],[data-cor="vidro-esp-${P.id}"])`, selV = `html[data-cor="vidro-esp-${P.id}"]`, BD = ':not(#_e)';
  const E = `--navy-1:${B.f};--navy-2:${B.f2};--navy-3:${B.f3};--panel:${B.p};--panel-2:${B.p2};--panel-solid:${B.p};--text:#FAFAFA;--muted:#C2C2C2;--border:rgba(255,255,255,.14);--border-soft:rgba(255,255,255,.08);--gold:${hx(VE[0].t)};--gold-light:${hx(VE[0].a)};--gold-deep:${hx(VE[0].e)};--info:${hx(VE[0].t)};--danger:${dE};--warning:${wE};--success:#74E3A1;--shadow:0 14px 40px rgba(0,0,0,.5)`;
  const Cv = `--navy-1:${C.f};--navy-2:${C.f2};--navy-3:${C.f3};--panel:${C.p};--panel-2:${C.p2};--panel-solid:${C.p};--text:${C.tx};--muted:${C.mu};--border:rgba(0,0,0,.16);--border-soft:rgba(0,0,0,.09);--gold:${hx(VC[0].t)};--gold-light:${hx(VC[0].t)};--gold-deep:${hx(VC[0].t)};--info:${hx(VC[0].t)};--danger:${dC};--warning:${wC};--success:#0B6B3A;--shadow:0 10px 28px rgba(0,0,0,.12)`;
  const imp = s => s.split(';').map(x => x + '!important').join(';');
  const latE = `linear-gradient(180deg,${B.p2} 0%,${B.f2} 100%)`;
  css += `${sel} body[data-theme="dark"]${BD}{${imp(E)};${vars(VE)};--t-top:${B.top};--t-topb:rgba(255,255,255,.08);--t-brand:#FAFAFA;--t-brandb:${hx(VE[0].t)};--t-ham:#FAFAFA;--t-av:${hx(VE[0].e)};--t-letra-botao:${hx(VE[0].o)};--t-lat:${latE};--t-sec:#A8A8A8;--t-item:#E6E6E6;--t-icon:#BDBDBD;--t-ativo:${hx(VE[0].e)};--t-zeb1:${B.p};--t-zeb2:${B.p2};--t-zebh:#2A2A2A;--t-hoje:#2E2E2E}\n`;
  css += `${sel} body[data-theme="light"]${BD}{${imp(Cv)};${vars(VC)};--t-top:${P.base === 'preto' ? '#0D0D0D' : '#242424'};--t-topb:rgba(0,0,0,.2);--t-brand:#FAFAFA;--t-brandb:${hx(VE[0].e)};--t-ham:#FAFAFA;--t-topmu:#C2C2C2;--t-av:${hx(VC[0].e)};--t-letra-botao:${hx(VC[0].o)};--t-lat:linear-gradient(180deg,#F7F7F7 0%,#EFEFEF 100%);--t-latb:rgba(0,0,0,.12);--t-sec:#4A4A4A;--t-item:#1F1F1F;--t-icon:#3B3B3B;--t-ativo:${hx(VC[0].t)};--t-hover:rgba(0,0,0,.06);--t-ativobg:${rgba(VC[0].e, .22)};--t-zeb1:#FFFFFF;--t-zeb2:#F6F6F6;--t-zebh:#ECECEC;--t-hoje:#E8E8E8}\n`;
  css += `${sel}:not([data-cor^="vidro"]):has(> body[data-theme="dark"]),${sel}:not([data-cor^="vidro"]) body[data-theme="dark"]{background:radial-gradient(1100px 600px at 75% -10%,${P.base === 'preto' ? '#141414' : '#262626'},${B.f} 60%) fixed!important}\n`;
  css += `${sel}:not([data-cor^="vidro"]):has(> body[data-theme="light"]),${sel}:not([data-cor^="vidro"]) body[data-theme="light"]{background:linear-gradient(180deg,#E2E2E2,${C.f}) fixed!important}\n`;
  // vidro: painéis translúcidos e fundo (montanhas) sem cor
  css += `${selV} body[data-theme="dark"]${BD}{--panel:rgba(${P.base === 'preto' ? '23,23,23' : '40,40,40'},.66)!important;--panel-2:rgba(${P.base === 'preto' ? '17,17,17' : '32,32,32'},.9)!important;--vd-fundo:${B.f};--vd-ceu:linear-gradient(180deg,${P.base === 'preto' ? '#030303' : '#0F0F0F'} 0%,${B.p2} 60%,#242424 100%);--vd-halo:rgba(255,255,255,.07);--vd-brilho:${hx(VE[0].e)};--vd-vidro:rgba(5,5,5,.78);--vd-vidro-forte:rgba(5,5,5,.88)}\n`;
  // com FOTO de fundo, no escuro, os painéis ficam mais firmes (como no Vidro Ônix): a foto clara aparecia atrás da letra apagada
  css += `${selV}[data-vidro-fundo="imagem"] body[data-theme="dark"]${BD}{--panel:rgba(${P.base === 'preto' ? '23,23,23' : '40,40,40'},.86)!important;--panel-2:rgba(${P.base === 'preto' ? '17,17,17' : '32,32,32'},.94)!important}\n`;
  css += `${selV} body[data-theme="light"]${BD}{--panel:rgba(255,255,255,.82)!important;--panel-2:rgba(255,255,255,.94)!important;--vd-fundo:${C.f};--vd-ceu:linear-gradient(180deg,#E0E0E0 0%,${C.f} 60%,#F7F7F7 100%);--vd-halo:rgba(255,255,255,.7);--vd-brilho:${hx(VC[0].e)};--vd-vidro:rgba(247,247,247,.92);--vd-vidro-forte:rgba(255,255,255,.95)}\n`;
  out.paletas.push({ id: P.id, nome: P.nome, base: P.base, escuro: VE.map(x => ({ cor: hx(x.e), letra: hx(x.t), sobre: hx(x.o) })), claro: VC.map(x => ({ cor: hx(x.e), letra: hx(x.t), sobre: hx(x.o) })), fundoE: B, perigo: { e: dE, c: dC }, atencao: { e: wE, c: wC },
    contraste: { escuro: VE.map(x => [+con(x.t, deHex(B.p)).toFixed(1), +con(x.o, x.e).toFixed(1)]), claro: VC.map(x => [+con(x.t, BRANCO).toFixed(1), +con(x.o, x.e).toFixed(1)]) } });
}
// TOQUE ESPORTE: o tema de hoje fica; só os detalhes ganham uma cor viva (exemplos da prévia)
const TOQUES = { raia: CIANO, limao: '#B4F000', laranja: LARANJA, sprint: '#FF3D63', podio: '#FFD21F', eletrico: ROXO };
for (const [k, cor] of Object.entries(TOQUES)) {
  const e = [0, 1, 2, 3].map(() => vivas(cor, false, '#1B2433')), c = [0, 1, 2, 3].map(() => vivas(cor, true));
  css += `html.toque-esp.toque-${k}:not([data-cor*="esp-"]) body[data-theme="dark"]{${vars(e)}}\nhtml.toque-esp.toque-${k}:not([data-cor*="esp-"]) body[data-theme="light"]{${vars(c)}}\n`;
}
// detalhes (valem nas paletas e no toque)
const D = 'html:is([data-cor^="esp-"],[data-cor^="vidro-esp-"],.toque-esp) body:not(#_x):not(#_y):not(#_z)';
const PRIN = '.btn-primary,.btn-primario,.btn-novo,.btn-novo-comp,.btn-novo-chat,.btn-confirmar-tf,.btn-confirmar-bib,.btn-aplicar-multi-filtro,.btn-nova-tarefa,.btn-new-process,.btn-acao-principal';
const N4 = ':not(#_a):not(#_b):not(#_c):not(#_d)';
css += `
/* item ativo do menu */
${D} #sidebarSaga :is(.nav-item.active,.nav-item.ativo){border-left:3px solid var(--esp1)!important;background:color-mix(in srgb,var(--esp1) 15%,transparent)!important}
${D} #sidebarSaga :is(.nav-item.active,.nav-item.ativo) :is(.nav-icon,svg){color:var(--esp1t)!important}
html:is([data-cor^="esp-"],[data-cor^="vidro-esp-"]) body[data-theme="dark"] #sidebarSaga :is(.nav-item.active,.nav-item.ativo) :is(.nav-icon,svg){color:var(--esp1)!important}
/* botão principal: cheio, letra preta (ou branca, se ler melhor) */
${D} :is(${PRIN})${N4}{background:var(--esp1)!important;border:1px solid var(--esp1)!important;color:var(--esp1o)!important;font-weight:700!important;padding-left:16px!important;padding-right:16px!important}
${D} :is(${PRIN})${N4} svg{color:var(--esp1o)!important}
${D} :is(${PRIN})${N4}:hover{background:color-mix(in srgb,var(--esp1) 86%,var(--text))!important}
/* escolha marcada: pílula com o contorno da cor viva */
${D} :is(.active,.ativo,.ativa,[aria-pressed="true"]):is(button,.pill,.segment,.filter-pill,.page-pill,.opcao-visao-tarefas,.btn-view,.tab-btn,.pg-seg button)${N4}{border-color:var(--esp1t)!important;background:color-mix(in srgb,var(--esp1) 16%,transparent)!important}
/* barras: mais grossas, trilha da mesma cor apagada */
${D} :is(.pg-vs-trilho,.pg-funil a span.trilho,.pg-pp-li span.trilho,.barra-tese-trilho,.linha-uf-trilho){height:9px!important;border-radius:999px!important;background:color-mix(in srgb,var(--esp1) 18%,transparent)!important}
${D} :is(.pg-vs-trilho i,.pg-funil a span.trilho i,.pg-pp-li span.trilho i,.barra-tese-fill){background:linear-gradient(90deg,var(--esp1a),var(--esp1))!important;border-radius:999px!important}
html:is([data-cor^="esp-"],[data-cor^="vidro-esp-"],.toque-esp) body[data-theme="dark"] :is(.pg-vs-trilho i,.pg-funil a span.trilho i){box-shadow:0 0 10px color-mix(in srgb,var(--esp1) 45%,transparent)}
/* número principal */
${D} .pg-prazo-num{color:var(--esp1t)!important;font-family:Montserrat,system-ui,sans-serif!important;font-weight:800!important;letter-spacing:-.04em;font-size:38px!important}
${D} .pg-prazo::before{background:var(--esp1)!important}
/* ✓ */
${D} :where(input[type="checkbox"]):where(:not(.switch input)):is(:checked,:indeterminate){background:var(--esp1)!important;border-color:var(--esp1)!important;color:var(--esp1o)!important}
${D} :is(.checkbox-conclusao.marcado,.checkbox-conclusao-card.marcado){background:var(--esp1)!important;border-color:var(--esp1)!important;color:var(--esp1o)!important}
/* foto da barra de cima */
${D} :is(#topbarSaga .avatar,#avatarTop){background:var(--esp1)!important;color:var(--esp1o)!important}
/* Multiesporte e Triatlo: cada assunto na sua cor (1 prazos, 2 tarefas, 3 intimações, 4 ponto) */
html:is([data-cor$="esp-multi"],[data-cor$="esp-triatlo"]) body #sidebarSaga .nav-item.active[data-tela="tarefas"]{--esp1:var(--esp2);--esp1t:var(--esp2t)}
html:is([data-cor$="esp-multi"],[data-cor$="esp-triatlo"]) body #sidebarSaga .nav-item.active[data-tela="monitoramento"]{--esp1:var(--esp3);--esp1t:var(--esp3t)}
html:is([data-cor$="esp-multi"],[data-cor$="esp-triatlo"]) body #sidebarSaga .nav-item.active[data-tela="ponto"]{--esp1:var(--esp4);--esp1t:var(--esp4t)}
html:is([data-cor$="esp-multi"],[data-cor$="esp-triatlo"]) body:has(#sidebarSaga .nav-item.active[data-tela="tarefas"]) > :not(#sidebarSaga):not(#topbarSaga){--esp1:var(--esp2);--esp1a:var(--esp2a);--esp1t:var(--esp2t);--esp1o:var(--esp2o);--gold:var(--esp2t)}
html:is([data-cor$="esp-multi"],[data-cor$="esp-triatlo"]) body:has(#sidebarSaga .nav-item.active[data-tela="ponto"]) :is(.main-content,main,#ppPalco,.page-head,.ponto-abas,.container,.conteudo){--esp1:var(--esp4);--esp1a:var(--esp4a);--esp1t:var(--esp4t);--esp1o:var(--esp4o);--gold:var(--esp4t)}
html:is([data-cor$="esp-multi"],[data-cor$="esp-triatlo"]) body .pg-cartao:has(h3 a[href^="ponto"]){--esp1:var(--esp2);--esp1a:var(--esp2a);--esp1t:var(--esp2t)}
html:is([data-cor$="esp-multi"],[data-cor$="esp-triatlo"]) body .pg-cartao:has(h3 a[href^="monitoramento"]){--esp1:var(--esp3);--esp1a:var(--esp3a);--esp1t:var(--esp3t)}
html:is([data-cor$="esp-multi"],[data-cor$="esp-triatlo"]) body .pg-cartao:has(h3 a[href*="captacao"]){--esp1:var(--esp4);--esp1a:var(--esp4a);--esp1t:var(--esp4t)}
html:is([data-cor$="esp-multi"],[data-cor$="esp-triatlo"]) body .pg-prazo.atraso{--esp1:var(--esp2);--esp1a:var(--esp2a);--esp1t:var(--esp2t)}
html:is([data-cor$="esp-multi"],[data-cor$="esp-triatlo"]) body .pg-prazo.hoje{--esp1:var(--esp3);--esp1a:var(--esp3a);--esp1t:var(--esp3t)}
/* anel do Ponto: grosso, ponta redonda, trilha da mesma cor apagada; o quadro fica neutro (a cor viva nunca é fundo) */
${D} .pp-anel .tr{stroke:color-mix(in srgb,var(--esp1) 18%,transparent)!important;stroke-width:9!important}
${D} :is(.pp-anel .ln,.pp-anel .luz){stroke:var(--esp1)!important}
${D} .pp-anel .ln{stroke-width:9!important}
html:is([data-cor^="esp-"],[data-cor^="vidro-esp-"],.toque-esp) body[data-theme="light"] .pp-anel .luz{opacity:.22!important}
${D} :is(.pp-num){color:var(--esp1t)!important}
html:is([data-cor^="esp-"],[data-cor^="vidro-esp-"],.toque-esp) body[data-theme="dark"]:not(#_x) .pp-num{color:var(--esp1)!important}
html:is([data-cor^="esp-"],[data-cor^="vidro-esp-"]) body:not(#_x) .pp-frente{background:var(--panel)!important;border-color:color-mix(in srgb,var(--esp1) 55%,var(--border))!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 0 34px color-mix(in srgb,var(--esp1) 14%,transparent)!important}
html:is([data-cor^="esp-"],[data-cor^="vidro-esp-"]) body[data-theme="light"]:not(#_x) .pp-frente{box-shadow:0 14px 34px -22px rgba(0,0,0,.45)!important}
html:is([data-cor^="esp-"],[data-cor^="vidro-esp-"]) body:not(#_x) .pp-lado{border-color:var(--border)!important}
/* botão principal do Meu ponto: a conversa do Ponto lê estas variáveis (31/12); definidas no #ppPalco para o Multiesporte/Triatlo usarem a cor do ponto */
${D} #ppPalco{--pp-bater-fundo:var(--esp1);--pp-bater-borda:1px solid var(--esp1);--pp-bater-sombra:none;--pp-bater-letra:var(--esp1o)}
${D} #ppPalco .pp-bater{background:var(--esp1)!important;border-color:var(--esp1)!important;color:var(--esp1o)!important;font-weight:700!important;box-shadow:none!important}
${D} .pp-dia.hoje .b i{background:var(--esp1)!important}
${D} .pp-dia .b i{background:color-mix(in srgb,var(--esp1) 40%,transparent)!important}
/* títulos na letra reta, só nas paletas de esportes */
html:is([data-cor^="esp-"],[data-cor^="vidro-esp-"]) body :is(main h1,.page-head h1,.pg-cartao h3){font-family:Montserrat,system-ui,sans-serif!important;font-weight:700!important;letter-spacing:-.015em}
html:is([data-cor^="esp-"],[data-cor^="vidro-esp-"]) body :is(main h1,.page-head h1){font-size:26px!important}
html:is([data-cor^="esp-"],[data-cor^="vidro-esp-"]) body .pg-cartao h3{font-size:15px!important}
`;
// valores para colar no saga_ui.js (SAGA_FUNDOS), saga_guard.js (FUNDOS) e configuracoes (AMOSTRAS)
const fundos = {}, amostras = {};
out.paletas.forEach(p => { const fE = p.fundoE.f, ids = ['esp-' + p.id, 'vidro-esp-' + p.id];
  ids.forEach(id => { fundos[id] = [fE, '#ECECEC']; });
  const am = p.escuro.length > 1 && p.escuro[1].cor !== p.escuro[0].cor ? [fE].concat(p.escuro.map(x => x.cor), [p.claro[0].letra]) : [fE, p.fundoE.p, p.escuro[0].cor, '#ECECEC', p.claro[0].cor, p.claro[0].letra];
  ids.forEach(id => { amostras[id] = am; }); });
const MARCA_INI = '/* ===== ESPORTES (31/12/2026): gerado por ferramentas/gerar_esportes.js --gravar; não editar à mão ===== */', MARCA_FIM = '/* ===== FIM ESPORTES ===== */';
const bloco = MARCA_INI + '\n' + css.trim() + '\n' + MARCA_FIM + '\n';
console.log((css.length / 1024).toFixed(1) + ' KB');
console.log(ruins.length ? 'PROBLEMAS:\n' + ruins.join('\n') : 'contraste: tudo >= 4,5');
out.paletas.forEach(p => console.log(p.id.padEnd(9), 'escuro', JSON.stringify(p.contraste.escuro), 'claro', JSON.stringify(p.contraste.claro), p.claro[0].letra));
console.log('FUNDOS ' + JSON.stringify(fundos));
console.log('AMOSTRAS ' + JSON.stringify(amostras));
if (process.argv.includes('--gravar')) {
  if (ruins.length) { console.error('Não gravei: contraste abaixo do mínimo.'); process.exit(1); }
  const arq = path.join(__dirname, '..', 'saga_tema.css'), antes = fs.readFileSync(arq, 'utf8');
  const a = antes.indexOf(MARCA_INI), b = antes.indexOf(MARCA_FIM);
  const novo = a >= 0 && b > a ? antes.slice(0, a) + bloco + antes.slice(b + MARCA_FIM.length + 1) : antes.replace(/\s*$/, '\n\n') + bloco;
  if (novo.length < antes.length * 0.9) { console.error('Não gravei: o arquivo encolheria demais.'); process.exit(1); }
  fs.writeFileSync(arq, novo); console.log('gravado no saga_tema.css');
}
