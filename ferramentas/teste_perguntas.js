/* Perguntas, confirmações e textos (25/12/2026, polimento, rodada 6). Chromium + banco SIMULADO.
   Confere que nenhuma tela usa confirm()/prompt()/alert() do navegador e que a janela sagaPerguntar funciona.
   node ferramentas/teste_perguntas.js [--cel] [--escuro] */
'use strict';
const fs = require('fs'), path = require('path'); const { chromium, devices } = require('playwright'); const P = require('./prints_aparencia.js');
const CEL = process.argv.includes('--cel'), ESC = process.argv.includes('--escuro'), RAIZ = path.join(__dirname, '..');
let ruim = 0; const ok = (c, n, x) => { console.log((c ? 'OK     ' : 'FALHOU ') + n + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); if (!c) ruim++; };
// 1) código: caixinha do navegador só como reserva de quem já usa a janela do SAGA
const achados = [];
fs.readdirSync(RAIZ).filter(f => /\.html$|^saga_.*\.js$/.test(f)).forEach(f => fs.readFileSync(path.join(RAIZ, f), 'utf8').split('\n').forEach((l, i, t) => {
  if (/^\s*(\/\/|\*|\/\*)/.test(l)) return;
  if (/(^|[^\w.])(window\.|global\.)?(confirm|prompt)\(/.test(l) && !/sagaConfirmar/.test(l + (t[i - 1] || ''))) achados.push(f + ':' + (i + 1));
}));
ok(!achados.length, 'código: nenhuma caixinha do navegador', achados);
(async () => {
  const srv = await P.servidor(), base = 'http://127.0.0.1:' + srv.address().port + '/', nav = await chromium.launch(); P.PERFIL.tema = ESC ? 'dark' : 'light';
  async function abrir(url, semSessao) {
    const ctx = await nav.newContext(CEL ? Object.assign({}, devices['iPhone 13'], { deviceScaleFactor: 1 }) : { viewport: { width: 1366, height: 800 } });
    await ctx.route(/^https:\/\/(?!fmoskdxgjulagedzjxxk)/, r => r.abort()); await ctx.route('https://fmoskdxgjulagedzjxxk.supabase.co/**', r => P.banco(r));
    if (!semSessao) await ctx.addInitScript(P.preparo(), { sessao: P.SESSAO, uid: P.UID, cor: null, claro: !ESC, foto: null, letra: null, agora: Date.now() });
    const p = await ctx.newPage(); p.erros = []; p.nativas = 0; p.on('pageerror', e => p.erros.push(e.message)); p.on('dialog', d => { p.nativas++; d.dismiss(); });
    await p.goto(base + url, { waitUntil: 'load' }); await p.waitForTimeout(2200); return p;
  }
  const fila = [];
  fila.push(async () => {
    const p = await abrir('treinamentos.html'), pedir = (op, tit) => p.evaluate(([op, tit]) => { window._r = 'esperando'; sagaPerguntar(tit || 'Título <img src=x onerror=window.xss=1>', 'Texto "com" aspas', op).then(v => { window._r = v; }); }, [op, tit]), r = () => p.evaluate(() => window._r);
    await pedir({ dica: 'Ex.' }); await p.waitForTimeout(200);
    const m = await p.evaluate(() => { const c = document.querySelector('.saga-perg-cx').getBoundingClientRect(), cs = getComputedStyle(document.querySelector('.saga-perg-cx')); return { meio: Math.abs((c.top + c.bottom) / 2 - innerHeight / 2), dentro: c.left >= 0 && c.right <= innerWidth && c.bottom <= innerHeight, foco: document.activeElement.id, img: document.querySelectorAll('.saga-perg img').length, fundo: cs.backgroundImage }; });
    ok(m.meio < 4 && m.dentro, 'pergunta: no meio e dentro da tela', m); ok(m.foco === 'sagaPergCampo', 'pergunta: o campo já nasce com o foco', m.foco); ok(!m.img && !(await p.evaluate(() => window.xss)), 'pergunta: texto com HTML aparece como texto'); ok(/gradient/.test(m.fundo), 'pergunta: fundo firme do tema');
    await p.keyboard.type('Nome novo'); await p.keyboard.press('Enter'); await p.waitForTimeout(80); ok(await r() === 'Nome novo', 'pergunta: Enter salva o que foi escrito', await r());
    await pedir({ valor: 'abc' }); await p.waitForTimeout(120); await p.keyboard.press('Escape'); await p.waitForTimeout(80); ok(await r() === null, 'pergunta: Esc cancela', await r());
    await pedir({ obrigatorio: true }); await p.waitForTimeout(120); await p.click('.saga-perg [data-r="1"]'); await p.waitForTimeout(80); ok(await r() === 'esperando' && /Preencha/.test(await p.textContent('.saga-perg-erro')), 'pergunta: campo obrigatório vazio não passa'); await p.click('.saga-perg [data-r="0"]'); await p.waitForTimeout(80); ok(await r() === null, 'pergunta: Cancelar cancela');
    await pedir({ copiar: true, linhas: 5, valor: '1\n2' }); await p.waitForTimeout(120); ok(await p.evaluate(() => { const c = document.getElementById('sagaPergCampo'); return c.readOnly && c.selectionEnd - c.selectionStart === 3 && document.querySelector('.saga-perg [data-r="1"]').offsetWidth === 0; }), 'copiar: texto selecionado e só o botão Fechar'); await p.keyboard.press('Escape');
    await p.evaluate(() => sagaAviso('Falhou <b>x</b>', 'error')); ok(await p.evaluate(() => { const a = document.querySelector('.saga-aviso-canto.erro'); return a && a.textContent === 'Falhou <b>x</b>' && !a.children.length; }), 'aviso: aparece no canto, como texto');
    ok(!p.nativas && !p.erros.length, 'treinamentos: sem caixinha do navegador e sem erro', p.erros); await p.context().close();
  });
  [['treinamentos.html', 'novaArea()', /Nova área/], ['ponto_eletronico_padrao_metalico.html', 'autorizarEsteComputador()', /Autorizar este computador/], ['teses.html', "novaOpcao(Object.assign(document.createElement('select'),{innerHTML:'<option value=\"__nova\">x</option>'}),'x')", /Nova opção/]].forEach(([t, f, re]) => fila.push(async () => {
    const p = await abrir(t); await p.evaluate(f => { eval(f); }, f); await p.waitForTimeout(300);
    ok(re.test(await p.textContent('.saga-perg h3').catch(() => '')) && !p.nativas, t + ': pergunta no desenho do SAGA', p.erros); await p.click('.saga-perg [data-r="0"]').catch(() => 0); await p.waitForTimeout(100); ok(!(await p.$('.saga-perg')), t + ': cancelar fecha'); await p.context().close();
  }));
  fila.push(async () => { const p = await abrir('configuracoes_padrao_metalico.html?aba=armazenamento'); const x = await p.textContent('#aba-armazenamento'); ok(!/NaN|undefined/.test(x), 'Armazenamento: sem "NaN% usado"', x.match(/.{20}(NaN|undefined).{10}/)); ok(/sem o tamanho usado|Lido às|Não foi possível/.test(x), 'Armazenamento: diz o motivo'); await p.context().close(); });
  fila.push(async () => { const p = await abrir('premios.html?aba=meu'); const x = await p.evaluate(() => document.querySelector('main').innerText); ok(!/valer em \.|números de servem/.test(x), 'Prêmio: a frase não sai com buracos'); await p.context().close(); });
  fila.push(async () => { const p = await abrir('login_padrao_metalico.html', true); await p.evaluate(() => { const c = document.getElementById('manterConectado'); c.checked = true; for (let e = c; e; e = e.parentElement) if (e.hidden) e.hidden = false; }); const s = await p.evaluate(() => { const c = getComputedStyle(document.getElementById('manterConectado')); return [c.appearance, c.width, c.backgroundColor]; }); ok(s[0] === 'none' && s[1] === '16px', 'Login: caixinha no desenho do sistema', s); await p.context().close(); });
  await Promise.all([0, 1, 2].map(async () => { while (fila.length) { const f = fila.shift(); try { await f(); } catch (e) { ok(false, 'erro no teste', String(e.message).slice(0, 300)); } } }));
  await nav.close(); srv.close(); console.log(ruim ? ruim + ' FALHA(S)' : 'TUDO CERTO'); process.exit(ruim ? 1 : 0);
})();
