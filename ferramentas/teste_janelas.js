/* Janelas e campos (25/12/2026, polimento, rodada 4). Chromium + banco SIMULADO (nunca o banco real).
   Confere, no computador e no celular, no Azul claro e no Vidro escuro com foto: a janela tem fundo firme, os botões aparecem ao abrir
   e continuam no lugar quando o meio rola, o calendário fica dentro do campo, a caixinha é quadrada com o texto ao lado, os rótulos são
   todos iguais, a seta do menu fica encostada à direita e o campo de hora tem máscara (e grava HH:MM).
   node ferramentas/teste_janelas.js [--so=tarefa,processo] */
'use strict';
const { chromium, devices } = require('playwright'); const P = require('./prints_aparencia.js');
const SO = ((process.argv.find(a => a.startsWith('--so=')) || '').slice(5)).split(',').filter(Boolean);
const TELAS = [
  { id: 'tarefa', url: 'minhas_tarefas.html', abrir: 'button:has-text("Nova tarefa")', jan: '#modalTarefa .modal-tf', meio: '.tf-rolagem', rod: '.rodape-modal-tf', ok: '#btnSalvarTarefa' },
  { id: 'compromisso', url: 'calendario_padrao_metalico.html', abrir: 'button:has-text("Novo compromisso")', jan: '#modalCompromisso .modal-comp', meio: '.modal-comp-corpo', rod: '.modal-botoes', ok: '#btnSalvarComp' },
  { id: 'processo', url: 'lista_processos_padrao_metalico.html?fase=juridico', abrir: 'button:has-text("Novo Processo")', jan: '#modalNovoProcesso .modal', meio: '.modal-body', rod: '.modal-foot', ok: '.modal-foot .btn-primary' },
  { id: 'pedir', url: 'agentes_aprovar.html', abrir: 'button:has-text("Pedir às agentes")', jan: '#agpJanela .md', meio: '.md-corpo', rod: '.md-rod', ok: '#agpJOk' },
  { id: 'convite', url: 'gestao_colaboradores_padrao_metalico.html', abrir: 'button:has-text("Convidar")', jan: '#inviteModal .modal', meio: '.modal-body', rod: '.modal-foot', ok: '#sendInviteBtn' }
].filter(t => !SO.length || SO.includes(t.id));
const VIS = [{ n: 'computador, Azul claro', w: 1366, h: 700, claro: true }, { n: 'computador, Vidro escuro com foto', w: 1366, h: 700, cor: 'vidro-azul', foto: true }, { n: 'celular, claro', cel: true, claro: true }];
let ruim = 0; const ok = (c, n, x) => { console.log((c ? 'OK     ' : 'FALHOU ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) ruim++; };

async function caso(nav, base, t, v) {
  P.PERFIL.tema = v.claro ? 'light' : 'dark'; const perfil = Object.assign({}, P.PERFIL, { preferencias: v.cor ? { cor: v.cor } : {} });
  const ctx = await nav.newContext(v.cel ? Object.assign({}, devices['iPhone 13'], { deviceScaleFactor: 1 }) : { viewport: { width: v.w, height: v.h } });
  const nome = t.id + ' (' + v.n + '): ', erros = [];
  try {
    await ctx.route(/^https:\/\/(?!fmoskdxgjulagedzjxxk)/, r => r.abort());
    await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', r => {
      const u = new URL(r.request().url()), cab = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Content-Type': 'application/json' };
      if (r.request().method() !== 'OPTIONS' && u.pathname === '/rest/v1/usuarios') return r.fulfill({ status: 200, headers: cab, body: JSON.stringify(/vnd\.pgrst\.object/.test(r.request().headers().accept || '') ? perfil : [perfil]) });
      return P.banco(r);
    });
    await ctx.addInitScript(P.preparo(), { sessao: P.SESSAO, uid: P.UID, cor: v.cor || null, claro: !!v.claro, foto: v.foto ? P.FOTO : null, letra: null, agora: Date.now() });
    const p = await ctx.newPage(); p.on('pageerror', e => erros.push(e.message));
    await p.goto(base + t.url, { waitUntil: 'load' });
    await p.locator(t.abrir).filter({ visible: true }).first().click({ timeout: 15000 });
    for (let i = 0; i < 5 && !(await p.waitForSelector(t.jan, { state: 'visible', timeout: 2500 }).catch(() => 0)); i++) await p.locator(t.abrir).filter({ visible: true }).first().click({ timeout: 3000 }).catch(() => {}); // a tela liga o botão depois de ler as permissões
    await p.waitForSelector(t.jan, { state: 'visible', timeout: 1000 }); await p.waitForTimeout(900);
    const medir = () => p.evaluate(t => {
      const J = document.querySelector(t.jan), r = e => { const b = e.getBoundingClientRect(); return { x: b.left, y: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; }, vis = e => e.offsetWidth > 0 && getComputedStyle(e).visibility !== 'hidden';
      const M = J.querySelector(t.meio), bt = J.querySelector(t.ok), rb = r(bt), cs = getComputedStyle(J);
      const rot = [...J.querySelectorAll('label,.st-label,.so-rot')].filter(e => vis(e) && !e.querySelector('input[type=checkbox],input[type=radio]') && !e.closest('.switch') && e.parentElement.closest('label') === null).map(e => { const c = getComputedStyle(e); return [c.color, c.fontSize, c.fontWeight, c.textTransform].join('|'); });
      const setas = [...J.querySelectorAll('.chevron-dd,.seta-dropdown,.dropdown-tipo-seta,.select-custom-tf-seta,.st-trigger>i,.se-seta')].filter(vis).map(e => Math.round(r(e.parentElement).r - r(e).r));
      const cal = [...J.querySelectorAll('.saga-cal-btn')].filter(vis).map(b => { const c = r(b.parentElement.querySelector('.saga-cal-vis')), q = r(b); return q.x >= c.x && q.r <= c.r + 1; });
      const cx = [...J.querySelectorAll('input[type=checkbox]')].filter(vis).map(e => { const q = r(e), s = e.nextElementSibling, z = s && r(s); return { quad: Math.abs(q.w - q.h) < 1.5 && q.w >= 13, lado: !z || (z.x >= q.r - 1 && z.y < q.b) }; });
      const alvo = document.elementFromPoint((rb.x + rb.r) / 2, (rb.y + rb.b) / 2), rj = r(J);
      return { fundo: cs.backgroundImage + ' ' + cs.backgroundColor, dentro: rj.y >= -1 && rj.b <= innerHeight + 1 && rj.x >= -1 && rj.r <= innerWidth + 1, bot: rb, vista: bt === alvo || bt.contains(alvo), direita: rj.r - rb.r < 60,
        rola: M.scrollHeight - M.clientHeight, lado: M.scrollWidth - M.clientWidth, rot: [...new Set(rot)], nrot: rot.length, setas, cal, cx, nativos: J.querySelectorAll('input[type=time]').length };
    }, t);
    const a = await medir();
    ok(a.dentro, nome + 'a janela cabe na tela', a); ok(a.vista, nome + 'os botões aparecem ao abrir', a.bot); ok(a.direita, nome + 'os botões ficam juntos, à direita', a.bot);
    ok(/gradient|rgb\(/.test(a.fundo) && !/rgba\([^)]*, ?0?\.[0-8]\d*\)/.test(v.foto ? '' : a.fundo), nome + 'fundo firme', a.fundo);
    ok(a.lado <= 1, nome + 'o meio não rola para o lado', a.lado);
    ok(a.nrot > 0 && a.rot.length === 1, nome + 'rótulos todos iguais (' + a.nrot + ')', a.rot);
    ok(a.setas.every(s => s >= 5 && s <= 20), nome + 'setas encostadas à direita', a.setas);
    ok(a.cal.every(Boolean), nome + 'calendário dentro do campo', a.cal); ok(a.cx.every(c => c.quad && c.lado), nome + 'caixinha quadrada com o texto ao lado', a.cx);
    ok(!a.nativos, nome + 'nenhum campo de hora com a cara do navegador');
    if (a.rola > 4) {
      await p.evaluate(t => { const m = document.querySelector(t.jan + ' ' + t.meio); m.scrollTop = m.scrollHeight; }, t); await p.waitForTimeout(200);
      const b = await medir(); ok(b.vista && Math.abs(b.bot.y - a.bot.y) < 1, nome + 'com o meio rolado, os botões não saem do lugar', [a.bot.y, b.bot.y]);
    }
    if (t.id === 'tarefa') {
      const h = '#inputHoraPrazoTarefa', val = () => p.evaluate(h => { const e = document.querySelector(h); return [e.value, Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').get.call(e), e.classList.contains('saga-data-invalida')]; }, h);
      ok(await p.isDisabled(h), nome + 'sem data, a hora fica desligada'); if (await p.isVisible('#btnAtalhosPrazo')) await p.locator('#btnAtalhosPrazo').click(); /* 01/01/2027: atalhos de prazo num botão */ await p.locator('.atalho-data-pill[data-atalho="amanha"]').click(); await p.waitForTimeout(200);
      ok(await p.isEnabled(h), nome + 'com data, a hora liga');
      const digitar = async (x, sair) => { await p.evaluate(h => { document.querySelector(h).value = ''; }, h); await p.focus(h); await p.keyboard.type(x); if (sair) await p.evaluate(h => document.querySelector(h).blur(), h); return val(); };
      let x = await digitar('1430'); ok(x[0] === '14:30' && x[1] === '14:30', nome + 'hora 1430 vira 14:30', x);
      x = await digitar('830'); ok(x[0] === '08:30', nome + 'hora 830 vira 08:30', x);
      x = await digitar('9', true); ok(x[0] === '09:00', nome + 'hora 9 vira 09:00 ao sair', x);
      await p.evaluate(h => { window._mud = 0; document.querySelector(h).addEventListener('change', () => window._mud++); }, h); x = await digitar('2570', true); ok(await p.evaluate(() => window._mud) === 0, nome + 'hora que não existe não é avisada à tela'); ok(x[0] === '' && x[2], nome + 'hora que não existe fica marcada e não grava', x);
      await digitar('1015', true); ok(await p.evaluate(() => window._mud) === 1, nome + 'hora certa é avisada uma vez'); await p.evaluate(h => { document.querySelector(h).value = '16:45:00'; }, h); x = await val(); ok(x[0] === '16:45' && !x[2], nome + 'hora posta pela tela aparece', x);
    }
    if (t.id === 'processo') {
      await p.evaluate(t => { document.querySelector(t.jan + ' ' + t.meio).scrollTop = 0; }, t); await p.locator('#dropdownNovoResponsavel .dropdown-custom-valor').click(); await p.waitForTimeout(700);
      const l = await p.evaluate(() => { const a = document.querySelector('#listaNovoResponsavel').getBoundingClientRect(), f = document.querySelector('#modalNovoProcesso .modal-foot').getBoundingClientRect(); return [a.height, a.bottom, f.top]; });
      ok(l[0] > 0 && l[1] <= l[2] + 1, nome + 'a lista aberta fica inteira à vista', l);
    }
    if (t.id === 'pedir') { await p.locator('#agpJanela .agp-x').click(); await p.waitForTimeout(500); ok(!(await p.isVisible('#agpJanela')), nome + 'o X fecha'); }
    ok(!erros.length, nome + 'sem erro na página', erros);
  } catch (e) { ok(false, nome + 'o teste não rodou: ' + e.message.split('\n')[0]); }
  await ctx.close();
}
(async () => {
  const srv = await P.servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/', nav = await chromium.launch(); const fila = [];
  VIS.forEach(v => TELAS.forEach(t => fila.push([t, v])));
  await Promise.all([0, 1, 2].map(async () => { while (fila.length) { const [t, v] = fila.shift(); await caso(nav, base, t, v); } }));
  await nav.close(); srv.close(); console.log(ruim ? 'FALHOU: ' + ruim : 'TUDO CERTO'); process.exit(ruim ? 1 : 0);
})();
