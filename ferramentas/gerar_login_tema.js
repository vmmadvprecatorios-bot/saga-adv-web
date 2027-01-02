#!/usr/bin/env node
/* GERADOR DA COR DO LOGIN (26/12/2026, Dr. Victor: "ajustar a tela de login para a mesma cor do tema selecionado").
   A tela de login não carrega o saga_tema.css nem o saga_guard.js (são do sistema por dentro). Este gerador abre o
   saga_tema.css de verdade no Chromium, lê as cores de CADA cor do SAGA (claro e escuro) e grava saga_login_tema.js:
     - a tabela das cores (fundo, texto, apagado, destaque, brilho, painel, borda, letra do botão);
     - o motor do Vidro (sagaVidroLivre e as sementes) COPIADO do saga_guard.js, para desenhar montanhas, cidade e grade;
     - o código que aplica tudo no <html> do login ANTES do 1º desenho (só o que está guardado neste navegador).
   Rodar de novo quando mudar uma cor (saga_tema.css), as sementes do Vidro (saga_guard.js) ou a lista SAGA_CORES:
     node ferramentas/gerar_login_tema.js
   Nada sai para a internet. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const RAIZ = path.resolve(__dirname, '..');
const ler = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');

// 1) lista das cores (SAGA_CORES do saga_ui.js)
const ui = ler('saga_ui.js');
const ini = ui.indexOf('global.SAGA_CORES=[') + 'global.SAGA_CORES='.length;
let prof = 0, fim = ini;
for (; fim < ui.length; fim++) { const ch = ui[fim]; if (ch === '[') prof++; else if (ch === ']') { prof--; if (!prof) { fim++; break; } } }
const CORES = (0, eval)('(' + ui.slice(ini, fim) + ')');
// 2) motor do Vidro (o mesmo bloco do saga_guard.js)
const guarda = ler('saga_guard.js');
const vi = guarda.indexOf('  (function(){\n    function hsl2rgb');
const vf = guarda.indexOf('\n  })();', vi) + '\n  })();'.length;
if (vi < 0 || vf < vi) throw new Error('Não achei o motor do Vidro (sagaVidroLivre) no saga_guard.js');
const MOTOR = guarda.slice(vi, vf);

function servidor() { return new Promise(ok => { const s = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  if (u === '/_cores.html') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end('<!DOCTYPE html><html><head><link rel="stylesheet" href="saga_tema.css"><script>window.global=window;' + MOTOR + '</script></head><body data-theme="dark"><i id="t"></i></body></html>'); }
  const f = path.join(RAIZ, path.normalize(u)); if (!f.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, b) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': /\.css$/.test(f) ? 'text/css' : 'application/octet-stream' }); res.end(b); });
}); s.listen(0, '127.0.0.1', () => ok(s)); }); }

(async () => {
  const srv = await servidor(), nav = await chromium.launch(), p = await nav.newPage();
  await p.goto('http://127.0.0.1:' + srv.address().port + '/_cores.html');
  const tabela = await p.evaluate(lista => {
    const html = document.documentElement, b = document.body, t = document.getElementById('t');
    const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true });
    const hex = c => { if (!c) return null; t.style.color = ''; t.style.color = c; if (!t.style.color) return null;
      cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = getComputedStyle(t).color; cx.fillRect(0, 0, 1, 1);
      const m = cx.getImageData(0, 0, 1, 1).data, h = '#' + [m[0], m[1], m[2]].map(v => ('0' + v.toString(16)).slice(-2)).join('');
      if (m[3] >= 254) return h.toUpperCase();
      return (h + ('0' + m[3].toString(16)).slice(-2)).toUpperCase(); };
    const lum = h => { const n = parseInt(h.slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0); };
    const con = (a, c) => { const x = lum(a), y = lum(c); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    const solido = h => h && h.slice(0, 7);
    const out = {};
    lista.forEach(c => {
      html.removeAttribute('style'); html.removeAttribute('data-cor');
      if (c.id !== 'azul') html.setAttribute('data-cor', c.id);
      const sem = window.SAGA_VIDRO_SEMENTES[c.id] || window.SAGA_VIDRO_CLARO[c.id];
      if (sem) window.sagaVidroAplicarLivre(sem.cor, sem);
      const r = {};
      ['dark', 'light'].forEach(tm => {
        b.setAttribute('data-theme', tm); const cs = getComputedStyle(b), v = n => cs.getPropertyValue(n).trim();
        const fundo = solido(hex(v('--navy-1'))), painel = solido(hex(v('--panel-solid')) || hex(v('--panel'))), texto = solido(hex(v('--text')));
        const dest = solido(hex(v('--gold'))), claro = solido(hex(v('--gold-light'))), brilho = solido(hex(v('--vd-brilho'))) || dest;
        let lb = solido(hex(v('--t-letra-botao')));
        if (!lb) lb = con(dest, '#FFFFFF') >= con(dest, fundo) ? '#FFFFFF' : fundo;
        if (con(lb, dest) < 4.6) lb = ['#FFFFFF', fundo, '#000000'].sort((x, y) => con(y, dest) - con(x, dest))[0];
        // link pequeno sobre o cartão: o destaque, puxado para o texto até ler bem (mín. 4,5)
        let link = dest; for (let i = 1; i <= 10 && con(link, painel) < 5.3; i++) { t.style.color = ''; t.style.color = 'color-mix(in srgb,' + texto + ' ' + (i * 10) + '%,' + dest + ')'; link = hex(getComputedStyle(t).color); }
        r[tm === 'dark' ? 'e' : 'c'] = [fundo, texto, solido(hex(v('--muted'))), solido(link), solido(brilho), painel, hex(v('--border')), lb, dest];
      });
      out[c.id] = { v: c.vidro ? 1 : 0, e: r.e, c: r.c };
    });
    return out;
  }, CORES.map(c => ({ id: c.id, vidro: !!c.vidro })));
  await nav.close(); srv.close();
  const linhas = Object.keys(tabela).map(k => JSON.stringify(k) + ':' + JSON.stringify(tabela[k])).join(',\n');
  const saida = `/* COR DO LOGIN (26/12/2026). ARQUIVO GERADO por ferramentas/gerar_login_tema.js: não editar à mão.
   Põe no login a cor que a pessoa usa NESTE navegador (cor do tema, claro/escuro, Metalizado, Preto e branco e, no Vidro,
   o fundo e o véu da foto), ANTES do 1º desenho. Só lê o que está guardado no navegador (nunca o banco): sem escolha
   guardada = Azul. Tabela: [fundo, texto, apagado, link, brilho, painel, borda, letra do botão, destaque]. */
(function(){
var CORES={
${linhas}};
var html=document.documentElement,LS=null;try{LS=window.localStorage;}catch(e){}
function g(k){try{return LS?LS.getItem(k):null;}catch(e){return null;}}
var tema=g('saga-tema')==='light'?'light':'dark',cor=g('saga-cor-salva')||g('saga-cor')||'azul';
if(cor==='vidro-livre')cor='vidro-azul';if(!CORES[cor])cor='azul';
var d=CORES[cor],p=d[tema==='light'?'c':'e'],claro=tema==='light',s=html.style;
html.setAttribute('data-theme',tema);html.setAttribute('data-login-cor',cor);s.colorScheme=claro?'light':'dark';s.background=p[0];
s.setProperty('--fundo',p[0]);s.setProperty('--texto',p[1]);s.setProperty('--apagado',p[2]);s.setProperty('--destaque',p[3]);
s.setProperty('--brilho',p[4]);s.setProperty('--painel',p[5]);s.setProperty('--borda',p[6]);s.setProperty('--botao',p[8]);s.setProperty('--botao-texto',p[7]);
s.setProperty('--anel','color-mix(in srgb,'+p[8]+' 24%,transparent)');s.setProperty('--info',p[3]);
var metal=false;try{var mc=JSON.parse(g('saga-metal-cores')||'null');metal=!!(mc&&mc[cor]);if(!mc&&g('saga-metal')==='1')metal=true;}catch(e){}
if(metal)html.classList.add('login-metal');
if(cor==='pb'||cor==='vidro-pb')html.classList.add('login-pb');
if(d.v){html.classList.add('login-vidro');
  var fixo=g('saga-fundo-fixo')?g('saga-fundo-fixo-img'):null,f=fixo?'imagem':(g('saga-vidro-fundo')||'montanhas'),img=fixo||(f==='imagem'?g('saga-vidro-imagem'):null);
  if(f==='imagem'&&!img)f='montanhas';if(['montanhas','cidade','grade','imagem','limpo'].indexOf(f)<0)f='montanhas';
  html.setAttribute('data-login-fundo',f);
  try{
${MOTOR.replace(/^/gm, '  ')}
    var sem=window.SAGA_VIDRO_SEMENTES[cor]||window.SAGA_VIDRO_CLARO[cor]||window.SAGA_VIDRO_SEMENTES['vidro-azul'],v=window.sagaVidroLivre(sem.cor,sem)[claro?'c':'e'],cam;
    if(f==='montanhas')cam=v.montes+' center bottom/cover no-repeat,'+v.halo+','+v.ceu;
    else if(f==='cidade')cam=v.cidade+' center bottom/cover no-repeat,'+v.halo+','+v.ceu;
    else if(f==='grade'){cam=v.halo+','+v.ceu;s.setProperty('--login-grade',v.grade);}
    else if(f==='limpo')cam=p[0];
    else{var veu=g('saga-vidro-veu'),u='url("'+String(img).replace(/["\\\\\\n\\r]/g,'')+'") center/cover no-repeat';html.classList.add('login-foto');
      cam=(veu==='forte'?(claro?v.veuf:v.veu)+',':veu!=='sem'?(function(){var n=parseInt(g('saga-vidro-veu-int'),10),c=g('saga-vidro-veu-cor');if(!(n>=0&&n<=100))n=35;c=/^#[0-9a-f]{6}$/i.test(c||'')?c:p[0];var q=function(x,m){return ' '+Math.round(Math.min(m,x)*10)/10+'%';};return 'linear-gradient(180deg,color-mix(in srgb,'+c+(claro?q(n*18/35,92):q(n*32/35,95))+',transparent),color-mix(in srgb,'+c+(claro?q(n*30/35,92):q(n*52/35,95))+',transparent)),';})():'')+u+','+v.ceu;}
    s.setProperty('--login-camada',cam);
  }catch(e){}
}
})();
`;
  fs.writeFileSync(path.join(RAIZ, 'saga_login_tema.js'), saida);
  console.log('saga_login_tema.js gravado: ' + Object.keys(tabela).length + ' cores, ' + Math.round(saida.length / 1024) + ' KB');
})().catch(e => { console.error(e); process.exit(1); });
