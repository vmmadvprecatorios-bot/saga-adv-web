/* =====================================================================
   SAGA · E-MAILS QUE O ROBÔ NÃO ENTENDEU, EM PARA APROVAR (19/12/2026, Dr. Victor pelo Diário 6; bloco 639)
   "Quero que os e-mails que o robô não entendeu entrem na aba Para aprovar, porque lá eu consigo ver o que houve."
   Cada e-mail não entendido pelo Robô do e-mail (radar_email_mensagens) vira um cartão: no caso do processo
   (o número CNJ do e-mail achou o processo) ou em "Sem processo". Mostra remetente, assunto, data, o motivo,
   um trecho do texto (sem CPF; e-mail de senha nunca tem texto guardado) e "Abrir no Gmail".
   Decisões (radar_email_decidir): "É intimação: lançar" (janela com os campos tirados do e-mail; grava pela
   intimacao_email_receber, o mesmo caminho do robô, e segue a triagem da Renata), "Não é intimação" (= "Já tratei"
   do Radar do e-mail; motivo opcional) e "Ver depois" / "Trazer de volta". Decidir aqui ou no Radar é a mesma marca.
   Nada se apaga; tudo vai para o Registro de atividades. Só quem aprova as agentes (e o administrador).
   Usado pelo saga_para_aprovar_casos.js (carregar/html). Carregado por 1 linha no fim do agentes_aprovar.html.
   ===================================================================== */
(function(){
  'use strict';
  if(window.SagaRadarAprovar) return;
  function esc(v){ return window.sagaEsc ? window.sagaEsc(v) : String(v == null ? '' : v).replace(/[&<>"'`]/g, function(c){ return '&#' + c.charCodeAt(0) + ';'; }); }
  function erroTxt(e){ return (window.sagaErroBanco ? window.sagaErroBanco(e) : (e && e.message)) || 'erro desconhecido'; }
  function url(u){ return window.sagaUrlSegura ? window.sagaUrlSegura(u) : ''; }
  function dig(s){ return String(s || '').replace(/\D/g, ''); }
  function fmtCnj(n){ return window.sagaFmt && sagaFmt.cnj ? sagaFmt.cnj(n) : (n || ''); }
  function dhBR(t){ if(!t) return ''; var d = new Date(t); if(isNaN(d)) return ''; return d.toLocaleString('pt-BR', { timeZone: 'America/Maceio', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', ''); }
  function isoDia(t){ var d = t ? new Date(t) : new Date(); if(isNaN(d)) d = new Date(); return d.toLocaleDateString('sv-SE', { timeZone: 'America/Maceio' }); }
  function toast(m, t){ if(window.toast) window.toast(m, t); }
  function trib(n){ return n ? (window.sagaIconeCopiar ? sagaIconeCopiar(fmtCnj(n), 'Número do processo') : '') + (window.SagaTribunais && SagaTribunais.icone ? SagaTribunais.icone(n) : '') : ''; }
  var S = { lista: [], erro: null, ocupado: false, atual: null };

  /* ---------- tribunal tirado do número (J.TR) ou do endereço de quem mandou ---------- */
  var UF_TJ = { '01': 'AC', '02': 'AL', '03': 'AP', '04': 'AM', '05': 'BA', '06': 'CE', '07': 'DF', '08': 'ES', '09': 'GO', '10': 'MA', '11': 'MT', '12': 'MS', '13': 'MG', '14': 'PA', '15': 'PB', '16': 'PR', '17': 'PE', '18': 'PI', '19': 'RJ', '20': 'RN', '21': 'RS', '22': 'RO', '23': 'RR', '24': 'SC', '25': 'SE', '26': 'SP', '27': 'TO' };
  function tribunal(numero, remetente){
    var n = dig(numero);
    if(n.length === 20){
      var j = n.charAt(13), tr = n.substr(14, 2);
      if(j === '4') return 'TRF' + Number(tr);
      if(j === '8' && UF_TJ[tr]) return 'TJ' + UF_TJ[tr];
      if(j === '5') return 'TRT' + Number(tr);
    }
    var m = /@(?:[a-z0-9-]+\.)*?([a-z]{2,6}\d?)\.jus\.br$/i.exec(String(remetente || ''));
    return m ? m[1].toUpperCase() : '';
  }

  /* ---------- carregar ---------- */
  async function carregar(){
    var r = await window._sb.rpc('radar_email_pendentes');
    if(r.error){
      var falta = r.error.code === 'PGRST202' || /could not find the function/i.test(r.error.message || '');
      S.lista = []; S.erro = falta ? null : r.error;
      return { lista: [], erro: S.erro };
    }
    S.erro = null; S.lista = Array.isArray(r.data) ? r.data : [];
    return { lista: S.lista, erro: null };
  }
  function achar(id){ return S.lista.filter(function(m){ return m.msgid === id; })[0] || null; }

  /* ---------- cartão ---------- */
  function html(m, opt){
    opt = opt || {};
    var lk = url(m.link), num = m.numero || m.numero_email;
    var semTexto = !m.trecho;
    return '<div class="ped rea-ped" data-rea-id="' + esc(m.msgid) + '"><div class="cab-ent"><div style="min-width:0;flex:1">' +
      '<div class="oque">E-mail do tribunal que o robô não entendeu</div>' +
      '<div class="det"><b>' + esc(m.assunto || '(sem assunto)') + '</b></div>' +
      '<div class="det">De ' + esc(m.remetente || '?') + ' · chegou em ' + esc(dhBR(m.recebido_em || m.primeira_vez)) + '</div>' +
      (!opt.noCaso && m.cliente ? '<div class="det">Processo achado pelo número do e-mail: <b>' + esc(m.cliente) + '</b>' + (m.codigo ? ' · ' + esc(m.codigo) : '') + '</div>' : '') +
      (num ? '<div class="det">Número no e-mail: <span class="num-cnj">' + esc(fmtCnj(num)) + '</span>' + trib(num) + (m.processo_id ? '' : ' <span class="selo amarelo">não achei este processo no SAGA</span>') + '</div>' : '') +
      '<div class="det"><b>Por que o robô não entendeu:</b> ' + esc(String(m.motivo || 'sem motivo registrado').replace(/\s*\(código [A-Z_]+\)\s*$/, '')) + '</div>' +
      (semTexto ? '<div class="recebido" data-sem-justificar>O texto deste e-mail não ficou guardado no SAGA (chegou antes de 19/12 ou é um aviso de senha). Abra no Gmail para ler.</div>'
                : '<div class="recebido rea-trecho">' + esc(m.trecho) + (m.trecho.length >= 600 ? '…' : '') + '</div>') +
      '<div class="selos">' + (m.situacao === 'erro' ? '<span class="selo vermelho">Erro ao ler</span>' : '<span class="selo amarelo">Não entendido</span>') +
        (m.depois_em ? '<span class="selo">Deixado para depois em ' + esc(dhBR(m.depois_em)) + '</span>' : '') + '</div>' +
      '</div></div><div class="acoes">' +
      (lk ? '<a class="lnk" href="' + esc(lk) + '" target="_blank" rel="noopener">Abrir no Gmail ↗</a>' : '') +
      '<button class="btn btn-ouro" type="button" data-rea="lancar" data-id="' + esc(m.msgid) + '">É intimação: lançar</button>' +
      '<button class="btn" type="button" data-rea="nao" data-id="' + esc(m.msgid) + '">Não é intimação</button>' +
      (m.depois_em ? '<button class="btn" type="button" data-rea="agora" data-id="' + esc(m.msgid) + '">Trazer de volta</button>'
                   : '<button class="btn" type="button" data-rea="depois" data-id="' + esc(m.msgid) + '">Ver depois</button>') +
      '</div></div>';
  }

  /* ---------- janela (lançar / não é intimação) ---------- */
  var css = document.createElement('style');
  css.textContent =
    '#reaJanela .md{max-width:620px;max-height:100%}#reaJanela .md-corpo{overflow:auto}' +
    '#reaJanela .rea-grade{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px 12px}' +
    '#reaJanela .rea-campo{display:flex;flex-direction:column;gap:4px;min-width:0}' +
    '#reaJanela .rea-campo input{height:36px;border-radius:10px;border:1px solid var(--border-soft);background:var(--panel);padding:0 10px;font-size:12.5px;width:100%;box-sizing:border-box}' +
    '#reaJanela .rea-dica{font-size:11.5px;color:var(--muted);line-height:1.5}' +
    '#reaJanela .rea-erro{font-size:12.5px;line-height:1.5;padding:9px 12px;border-radius:10px;border:1px solid color-mix(in srgb,var(--danger,#e5484d) 55%,transparent);color:color-mix(in srgb,var(--danger,#e5484d) 62%,var(--text))}' +
    '.rea-trecho{white-space:pre-line;overflow-wrap:anywhere}.rea-ped .det{text-align:left;overflow-wrap:anywhere;hyphens:manual}' +
    '@media(max-width:640px){#reaJanela .rea-grade{grid-template-columns:minmax(0,1fr)}#reaJanela .md-rod .btn{flex:1 1 auto;min-height:40px}}';
  document.head.appendChild(css);
  function janela(){
    var j = document.getElementById('reaJanela');
    if(j) return j;
    document.body.insertAdjacentHTML('beforeend', '<div class="mo" id="reaJanela" role="dialog" aria-modal="true" aria-labelledby="reaTitulo" data-saga-movimento-proprio><div class="md">' +
      '<div class="md-cab"><h2 id="reaTitulo"></h2><p id="reaSub"></p></div><div class="md-corpo" id="reaCorpo"></div>' +
      '<div class="md-rod"><button class="btn" type="button" data-rea-fechar>Cancelar</button><button class="btn btn-ouro" type="button" id="reaOk"></button></div></div></div>');
    j = document.getElementById('reaJanela');
    j.addEventListener('click', function(e){ if(e.target === j || e.target.closest('[data-rea-fechar]')) fechar(); });
    j.querySelector('#reaOk').addEventListener('click', confirmar);
    j.addEventListener('input', function(e){
      if(e.target.id !== 'reaNum') return;
      var d = dig(e.target.value).slice(0, 20), f = '', p = '#######-##.####.#.##.####', k = 0;
      for(var i = 0; i < p.length && k < d.length; i++){ f += p.charAt(i) === '#' ? d.charAt(k++) : p.charAt(i); }
      e.target.value = f;
      var t = document.getElementById('reaTrib'); if(t && d.length === 20 && !t.dataset.mexido) t.value = tribunal(d, S.atual && S.atual.remetente);
    });
    j.addEventListener('change', function(e){ if(e.target.id === 'reaTrib') e.target.dataset.mexido = '1'; });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && j.classList.contains('aberto')) fechar(); });
    return j;
  }
  function fechar(){ var j = document.getElementById('reaJanela'); if(j) j.classList.remove('aberto'); S.atual = null; }
  function abrir(modo, m){
    var j = janela(); S.atual = m; S.modo = modo;
    var num = m.numero || m.numero_email || '';
    if(modo === 'lancar'){
      document.getElementById('reaTitulo').textContent = 'Lançar como intimação';
      document.getElementById('reaSub').textContent = 'Confira o que veio do e-mail. A intimação entra em Intimações e segue o caminho de sempre (triagem da Renata). Se ela já tiver chegado pelo CNJ, nada é repetido.';
      document.getElementById('reaCorpo').innerHTML =
        '<div class="rea-dica">E-mail: <b>' + esc(m.assunto || '') + '</b> · de ' + esc(m.remetente || '') + '</div>' +
        '<div class="rea-grade">' +
          '<div class="rea-campo"><label for="reaNum">Número do processo</label><input id="reaNum" inputmode="numeric" autocomplete="off" placeholder="0000000-00.0000.0.00.0000" value="' + esc(num ? fmtCnj(num) : '') + '">' +
            (num ? '' : '<span class="rea-dica">O e-mail não trazia o número no padrão CNJ: abra no Gmail e copie.</span>') + '</div>' +
          '<div class="rea-campo"><label for="reaData">Data da publicação</label><input id="reaData" type="date" value="' + esc(isoDia(m.recebido_em)) + '"></div>' +
          '<div class="rea-campo"><label for="reaTrib">Tribunal</label><input id="reaTrib" autocomplete="off" maxlength="60" value="' + esc(tribunal(num, m.remetente)) + '"></div>' +
          '<div class="rea-campo"><label for="reaTipo">Tipo</label><input id="reaTipo" autocomplete="off" maxlength="200" value="Intimação"></div>' +
        '</div>' +
        '<label for="reaTexto">Texto da intimação</label><textarea id="reaTexto" maxlength="60000">' + esc(m.trecho || '') + '</textarea>' +
        (m.trecho ? '<span class="rea-dica">O trecho guardado tem até 600 letras: complete com o texto do Gmail se precisar.</span>' : '<span class="rea-dica">O texto não ficou guardado: copie do Gmail o que o e-mail diz.</span>') +
        '<div id="reaMsg" aria-live="polite"></div>';
      document.getElementById('reaOk').textContent = 'Lançar a intimação';
    } else {
      document.getElementById('reaTitulo').textContent = 'Não é intimação';
      document.getElementById('reaSub').textContent = 'O e-mail sai de Para aprovar e da lista do Radar do e-mail. Nada é apagado: a decisão fica no Registro de atividades.';
      document.getElementById('reaCorpo').innerHTML = '<div class="rea-dica">E-mail: <b>' + esc(m.assunto || '') + '</b> · de ' + esc(m.remetente || '') + '</div>' +
        '<label for="reaMotivo">Motivo (opcional)</label><textarea id="reaMotivo" maxlength="300" placeholder="Ex.: aviso do sistema do tribunal, propaganda, cópia de algo que já tratamos"></textarea><div id="reaMsg" aria-live="polite"></div>';
      document.getElementById('reaOk').textContent = 'Confirmar';
    }
    document.getElementById('reaOk').disabled = false;
    j.classList.add('aberto');
    setTimeout(function(){ var f = document.getElementById(modo === 'lancar' ? (num ? 'reaTexto' : 'reaNum') : 'reaMotivo'); if(f) try{ f.focus({ preventScroll: true }); }catch(x){} }, 60);
  }
  async function confirmar(){
    var m = S.atual; if(!m || S.ocupado) return;
    var msg = document.getElementById('reaMsg'), ok = document.getElementById('reaOk'), args;
    if(S.modo === 'lancar'){
      var n = dig(document.getElementById('reaNum').value), tx = document.getElementById('reaTexto').value.trim();
      if(n.length !== 20){ msg.innerHTML = '<div class="rea-erro">Escreva o número do processo com os 20 dígitos (padrão CNJ).</div>'; return; }
      if(!tx){ msg.innerHTML = '<div class="rea-erro">Escreva o texto da intimação (o que o e-mail diz).</div>'; return; }
      args = { p_msgid: m.msgid, p_decisao: 'lancar', p_motivo: null, p_dados: { numero: n, data: document.getElementById('reaData').value, tribunal: document.getElementById('reaTrib').value.trim(), tipo: document.getElementById('reaTipo').value.trim(), texto: tx } };
    } else {
      args = { p_msgid: m.msgid, p_decisao: 'nao_intimacao', p_motivo: document.getElementById('reaMotivo').value.trim() || null, p_dados: null };
    }
    S.ocupado = true; ok.disabled = true; msg.innerHTML = '';
    var r; try{ r = await window._sb.rpc('radar_email_decidir', args); }catch(x){ r = { error: x }; }
    S.ocupado = false;
    if(r.error){ ok.disabled = false; msg.innerHTML = '<div class="rea-erro">Não consegui gravar: ' + esc(erroTxt(r.error)) + '</div>'; return; }
    fechar();
    var d = r.data || {};
    if(d.decisao === 'lancada') toast(d.situacao === 'nova' ? 'Intimação lançada' + (d.processo_no_saga ? ' e ligada ao processo' : ' (o processo não está no SAGA: ela aparece em Intimações para incorporar)') + '. Ela segue para a triagem da Renata.' : (d.situacao === 'ja_no_cnj' ? 'Essa intimação já tinha chegado pelo CNJ: nada repetido. O e-mail saiu da lista.' : 'Essa intimação já estava nas Intimações: nada repetido. O e-mail saiu da lista.'), 'success');
    else toast('Marcado como "não é intimação". O e-mail saiu de Para aprovar e do Radar do e-mail.', 'success');
    recarregar();
  }
  async function depois(m, b, modo){
    b.disabled = true;
    var r; try{ r = await window._sb.rpc('radar_email_decidir', { p_msgid: m.msgid, p_decisao: modo, p_motivo: null, p_dados: null }); }catch(x){ r = { error: x }; }
    if(r.error){ b.disabled = false; toast('Não consegui gravar: ' + erroTxt(r.error), 'error'); return; }
    toast(modo === 'depois' ? 'Deixado para depois: o cartão continua aqui, embaixo.' : 'Trazido de volta para "Esperando você".', 'success');
    recarregar();
  }
  function recarregar(){ if(window.SagaCasos && SagaCasos.recarregar) SagaCasos.recarregar(); else if(window.carregar) window.carregar(); }

  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-rea]'); if(!b) return;
    e.stopPropagation();
    var m = achar(b.dataset.id); if(!m){ toast('Este e-mail não está mais na lista: atualize a tela.', 'error'); return; }
    var a = b.dataset.rea;
    if(a === 'lancar') abrir('lancar', m);
    else if(a === 'nao') abrir('nao', m);
    else depois(m, b, a);
  }, true);

  window.SagaRadarAprovar = { carregar: carregar, html: html, lista: function(){ return S.lista; }, tribunal: tribunal };
})();
