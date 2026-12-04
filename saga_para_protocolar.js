/* saga_para_protocolar.js (blocos 508-509, 02/12/2026, Dr. Victor pelo Diário 5)
   Para aprovar > Petições > "Prontas para protocolar":
   - aprovada a petição, a tela monta na pasta do cliente "Para protocolar > <peça> · <código>" a petição final (PDF e Word)
     e os anexos que a Renata disse que a peça cita (cópias no armazenamento: agente_protocolo_preparar → copy → agente_protocolo_registrar);
   - "Já protocolei" (janela da página, agente_peca_protocolei) tira a petição final e a pasta "Para protocolar" e chama o robô
     (agente-agora, limpar_autos) que apaga os arquivos (decisão de 02/12: nenhuma petição fica guardada depois do protocolo;
     fica só a anotação na ficha); a Luísa recebe o pedido do relatório para o cliente;
   - "Ajustar" em cada etapa: pedido/fila/preparo/revisão (agente_peca_orientar) e depois de aprovada (agente_peca_ajustar_aprovada).
   Erros sempre à vista (vermelho com o motivo e "Montar de novo"/"Tentar de novo"). */
window.SagaParaProtocolar = (function(){
  'use strict';
  function sb(){ return window._sb; }
  function esc(v){ return window.sagaEsc ? window.sagaEsc(v) : String(v == null ? '' : v).replace(/[&<>"'`]/g, function(c){ return '&#' + c.charCodeAt(0) + ';'; }); }
  function erroTxt(e){ return (window.sagaErroBanco ? window.sagaErroBanco(e) : (e && e.message)) || String(e || 'erro desconhecido'); }
  function aviso(m, t){ if(typeof window.toast === 'function') window.toast(m, t); else if(t === 'error') alert(m); }
  function dataHora(iso){ if(!iso) return ''; var d = new Date(iso); return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); }
  async function rpc(n, a){ var r = await sb().rpc(n, a); if(r.error) throw r.error; return r.data; }
  var montando = {};

  function nomeSeguro(n){
    var s = String(n || 'arquivo').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/_+/g, '_');
    return s.slice(-120) || 'arquivo';
  }

  /* Monta a pasta "Para protocolar" de uma petição aprovada. Devolve a situação (agente_protocolo_info). */
  async function montar(pecaId, temTexto){
    if(montando[pecaId]) return null;
    montando[pecaId] = true;
    try{
      var p = await rpc('agente_protocolo_preparar', { p_peca: pecaId });
      if(p.ja_pronta) return p.info;
      var temPdf = (p.fontes || []).some(function(f){ return f.origem === 'peticao' && /\.pdf$/i.test(f.nome || ''); });
      if(!temPdf && temTexto && window.SagaPecaTexto){
        await SagaPecaTexto.gerarFinal(pecaId, 'pdf', { baixar: false });
        p = await rpc('agente_protocolo_preparar', { p_peca: pecaId });
      }
      var info = await rpc('agente_protocolo_info', { p_peca: pecaId }) || {};
      var ja = {}; (info.arquivos || []).forEach(function(a){ ja[a.caminho] = 1; });
      var arquivos = [], erros = [];
      for(var i = 0; i < (p.fontes || []).length; i++){
        var f = p.fontes[i];
        if(f.faltando){ erros.push('o anexo "' + (f.nome || '?') + '" não está mais nas pastas do cliente'); continue; }
        var destino = p.prefixo + (f.origem === 'peticao' ? '0-peticao-' : (i + 1) + '-') + String(f.documento_id).slice(0, 8) + '-' + nomeSeguro(f.nome);
        if(ja[destino]) continue;
        var c = await sb().storage.from('documentos-clientes').copy(f.caminho, destino);
        if(c.error){ erros.push('não consegui copiar "' + (f.nome || '?') + '": ' + erroTxt(c.error)); continue; }
        arquivos.push({ caminho: destino, nome: (f.origem === 'peticao' ? '' : '') + (f.nome || 'arquivo') });
      }
      var r = await rpc('agente_protocolo_registrar', { p_peca: pecaId, p_arquivos: arquivos, p_erros: erros });
      return r.info;
    } finally { delete montando[pecaId]; }
  }

  /* Depois de aprovar (decidir e aprovar em lote): monta a pasta de cada petição aprovada */
  async function aposAprovar(ents){
    for(var i = 0; i < (ents || []).length; i++){
      var en = ents[i]; if(!en || en.tipo !== 'peticao' || !en.peca) continue;
      try{
        var info = await montar(en.peca.id, !!en.peca.tem_texto);
        if(info && info.situacao === 'erro') aviso('Pasta "Para protocolar" de "' + en.titulo + '" montada com problema: ' + (info.erro || '') + '. Veja em Petições > Prontas para protocolar.', 'error');
        else if(info) aviso('Documentação para protocolo pronta na pasta "Para protocolar" do cliente (' + ((info.arquivos || []).length) + ' arquivo(s)).', 'success');
      } catch(e){ aviso('A petição foi aprovada, mas a pasta "Para protocolar" não foi montada: ' + erroTxt(e) + '. Toque em "Montar a pasta" em Petições > Prontas para protocolar.', 'error'); }
    }
  }

  /* Chama o robô que apaga do armazenamento as cópias tiradas (o agendador também chama a cada 15 min) */
  async function limpar(){
    try{
      var r = await sb().functions.invoke('agente-agora', { body: { acao: 'limpar_autos' } });
      if(r.error) throw r.error;
      var it = (r.data && r.data.itens) || [];
      var ruim = it.filter(function(x){ return !x.ok; });
      if(ruim.length) aviso('O robô não conseguiu apagar agora: ' + ruim.map(function(x){ return x.erro; }).join(' | ') + '. Ele tenta de novo sozinho (até 3 vezes).', 'error');
    } catch(e){ aviso('Não consegui chamar o robô que apaga a documentação de protocolo agora (' + erroTxt(e) + '). O agendador tenta de novo em até 15 min.', 'error'); }
  }

  function seloSituacao(pi){
    var s = pi && pi.situacao;
    if(s === 'pronta') return '<span class="selo ok">Pasta "Para protocolar" pronta: ' + (pi.arquivos || []).length + ' arquivo(s)</span>';
    if(s === 'montar') return '<span class="selo amarelo">Montando a pasta…</span>';
    if(s === 'erro') return '<span class="selo vermelho">Pasta montada com problema</span>';
    return '<span class="selo">Pasta para protocolo ainda não montada</span>';
  }

  function htmlItem(k, pode, FICHA, cnj, dataBR){
    var pi = k.protocolo || {}, f = k.pessoa_id ? FICHA + '?pessoa_id=' + encodeURIComponent(k.pessoa_id) + '&processo_id=' + encodeURIComponent(k.processo_id) : null;
    var d = k.prazo ? Math.floor((new Date(k.prazo + 'T12:00:00') - Date.now()) / 86400000) : null;
    var arqs = pi.arquivos || [], anexos = pi.anexos || [];
    var lista = arqs.length ? '<ul class="pp-arqs">' + arqs.map(function(a){
        return '<li><span>' + esc(a.nome) + '</span><button class="lnk" type="button" data-pp-baixar="' + esc(a.caminho) + '" data-nome="' + esc(a.nome) + '">Baixar ↓</button></li>'; }).join('') + '</ul>' : '';
    var problema = pi.situacao === 'erro' || (pi.situacao === 'montar' && !montando[k.peca_id])
      ? '<div class="erro-caixa" style="margin-top:6px"><b>' + (pi.situacao === 'erro' ? 'A pasta foi montada com problema.' : 'A montagem da pasta não terminou.') + '</b> ' + esc(pi.erro || 'Toque em "Montar de novo".') + '</div>' : '';
    var semAnexo = !anexos.length && pi.situacao === 'pronta' ? '<div class="det" style="margin-top:4px">A Renata não indicou anexos: só a petição está na pasta. Se a peça cita documentos, junte pelo sistema do tribunal ou peça o ajuste.</div>' : '';
    return '<div class="ped" data-pp-peca="' + esc(k.peca_id) + '"><div style="min-width:0;flex:1"><div class="oque">' + esc(k.titulo) + '</div>' +
      '<div class="det">' + (k.cliente ? '<b>' + esc(k.cliente) + '</b>' : '') + (k.codigo ? ' · ' + esc(k.codigo) : '') + (k.numero ? ' · <span class="num-cnj">' + esc(cnj(k.numero)) + '</span>' + (window.SagaTribunais && SagaTribunais.icone ? SagaTribunais.icone(k.numero,{copiar:true}) : '') : '') + '</div>' +
      '<div class="selos">' + (k.prazo ? '<span class="selo ' + (d < 0 ? 'vermelho' : (d <= 2 ? 'amarelo' : '')) + '">Protocolar até ' + esc(dataBR(k.prazo)) + '</span>' : '<span class="selo">Sem prazo</span>') +
        (k.aprovada_em ? '<span class="selo ok">Aprovada em ' + esc(dataHora(k.aprovada_em)) + '</span>' : '') + seloSituacao(pi) + '</div>' +
      problema + lista + semAnexo + '</div>' +
      '<div class="acoes">' + (f ? '<a class="lnk" href="' + esc(f) + '">Ficha ↗</a>' : '') +
        (arqs.length > 1 ? '<button class="lnk" type="button" data-pp-zip="' + esc(k.peca_id) + '">Baixar tudo (.zip) ↓</button>' : '') +
        (pode && (!pi.situacao || pi.situacao === 'erro' || (pi.situacao === 'montar' && !montando[k.peca_id])) ? '<button class="btn" type="button" data-pp-montar="' + esc(k.peca_id) + '" data-texto="' + (k.tem_texto ? '1' : '') + '">' + (pi.situacao ? 'Montar de novo' : 'Montar a pasta') + '</button>' : '') +
        (pode && k.entrega_id ? '<button class="btn" type="button" data-pp-ajustar="' + esc(k.entrega_id) + '" data-titulo="' + esc(k.titulo) + '">Ajustar</button>' : '') +
        (pode && k.entrega_id ? '<button class="btn btn-ouro" type="button" data-protocolei-f="' + esc(k.entrega_id) + '" data-titulo="' + esc(k.titulo) + '">Já protocolei</button>' : '') +
      '</div></div>';
  }

  /* Sub-aba "Prontas para protocolar" */
  function html(dados, FICHA, cnj, dataBR){
    var l = (dados && dados.falta_protocolar) || [], pode = !!(dados && dados.pode_aprovar);
    setTimeout(carregarErros, 0);
    return '<section class="grupo"><div class="grupo-cab"><div><h2>Prontas para protocolar</h2><small>Petições aprovadas. A pasta "Para protocolar" do cliente tem a petição final e os anexos que ela cita. Depois de protocolar no tribunal, toque em "Já protocolei": a ficha é anotada, a tarefa e a intimação são concluídas, a petição e a pasta "Para protocolar" são apagadas do SAGA (fica só a anotação) e a Luísa prepara o relatório para o cliente.</small></div></div>' +
      '<div id="ppErros"></div>' +
      (!l.length ? '<div class="vazio" style="padding:16px"><b>Nenhuma petição esperando o protocolo.</b></div>' : l.map(function(k){ return htmlItem(k, pode, FICHA, cnj, dataBR); }).join('')) + '</section>';
  }

  async function carregarErros(){
    var el = document.getElementById('ppErros'); if(!el) return;
    try{
      var l = await rpc('agente_protocolo_erros', {}) || [];
      el.innerHTML = l.length ? '<div class="erro-caixa"><b>O robô não conseguiu apagar estes arquivos do armazenamento (3 tentativas):</b><ul>' +
        l.map(function(x){ return '<li>' + esc(x.titulo) + (x.arquivo && x.arquivo !== x.titulo ? ' (' + esc(x.arquivo) + ')' : '') + (x.cliente ? ' · ' + esc(x.cliente) : '') + ': ' + esc(x.erro || '?') + ' <button class="lnk" type="button" data-pp-denovo="' + esc(x.id) + '">Tentar de novo</button></li>'; }).join('') + '</ul></div>' : '';
    } catch(e){ el.innerHTML = '<div class="aviso-amarelo">Não consegui conferir se ficou algum arquivo para apagar: ' + esc(erroTxt(e)) + '</div>'; }
  }

  /* janela própria (Ajustar) */
  function janela(titulo, sub, rotulo, botao, aoOk, quem){
    var mo = document.getElementById('ppJanela');
    if(!mo){
      mo = document.createElement('div'); mo.className = 'mo'; mo.id = 'ppJanela'; mo.setAttribute('role', 'dialog'); mo.setAttribute('aria-modal', 'true'); mo.setAttribute('data-saga-movimento-proprio', '');
      mo.innerHTML = '<div class="md"><div class="md-cab"><h2 id="ppJT"></h2><p id="ppJS"></p></div><div class="md-corpo"><label for="ppJTexto" id="ppJR"></label><textarea id="ppJTexto" maxlength="4000"></textarea><div id="ppJAgora"></div></div>' +
        '<div class="md-rod"><button class="btn" type="button" data-pp-fechar>Cancelar</button><button class="btn btn-ouro" type="button" id="ppJOk"></button></div></div>';
      document.body.appendChild(mo);
      mo.addEventListener('click', function(e){ if(e.target === mo || e.target.closest('[data-pp-fechar]')) mo.classList.remove('aberto'); });
      mo.addEventListener('keydown', function(e){ if(e.key === 'Escape') mo.classList.remove('aberto'); });
    }
    document.getElementById('ppJT').textContent = titulo; document.getElementById('ppJS').textContent = sub || '';
    document.getElementById('ppJR').textContent = rotulo; var ok = document.getElementById('ppJOk'); ok.textContent = botao;
    var tx = document.getElementById('ppJTexto'); tx.value = '';
    document.getElementById('ppJAgora').innerHTML = (quem && window.SagaAutos && SagaAutos.caixaAgora) ? SagaAutos.caixaAgora('ppAgora', quem) : '';
    ok.onclick = async function(){
      var t = tx.value.trim(); if(!t){ aviso('Escreva o que precisa ajustar.', 'error'); tx.focus(); return; }
      ok.disabled = true;
      var ag = !!(document.getElementById('ppAgora') && document.getElementById('ppAgora').checked);
      try{ await aoOk(t, ag); mo.classList.remove('aberto'); } catch(e){ aviso('Não consegui gravar: ' + erroTxt(e), 'error'); } finally { ok.disabled = false; }
    };
    mo.classList.add('aberto'); setTimeout(function(){ tx.focus(); }, 60);
  }
  function recarregar(){ if(typeof window.carregar === 'function') return window.carregar(); }

  async function baixar(caminho, nome){
    var r = await sb().storage.from('documentos-clientes').createSignedUrl(caminho, 300, { download: nome || true });
    if(r.error){ aviso('Não consegui baixar: ' + erroTxt(r.error), 'error'); return; }
    location.href = r.data.signedUrl;
  }
  async function baixarZip(pecaId, botao){
    try{
      if(botao) botao.disabled = true;
      var info = await rpc('agente_protocolo_info', { p_peca: pecaId }) || {};
      if(!window.PizZip){ await new Promise(function(ok, nao){ var s = document.createElement('script'); s.src = 'vendor/pizzip-3.1.6/pizzip.min.js'; s.onload = ok; s.onerror = function(){ nao(new Error('não carregou o compactador')); }; document.head.appendChild(s); }); }
      var z = new PizZip(), usados = {};
      for(var i = 0; i < (info.arquivos || []).length; i++){
        var a = info.arquivos[i], r = await sb().storage.from('documentos-clientes').download(a.caminho);
        if(r.error) throw new Error('"' + a.nome + '": ' + erroTxt(r.error));
        var n = a.nome || ('arquivo' + i); while(usados[n]) n = '(' + (i + 1) + ') ' + n; usados[n] = 1;
        z.file(n, new Uint8Array(await r.data.arrayBuffer()));
      }
      var blob = z.generate({ type: 'blob', compression: 'DEFLATE' }), url = URL.createObjectURL(blob), el = document.createElement('a');
      el.href = url; el.download = 'Para protocolar - ' + nomeSeguro(info.pasta || 'peticao') + '.zip'; document.body.appendChild(el); el.click(); el.remove();
      setTimeout(function(){ URL.revokeObjectURL(url); }, 4000);
    } catch(e){ aviso('Não consegui montar o .zip: ' + erroTxt(e), 'error'); }
    finally { if(botao) botao.disabled = false; }
  }

  document.addEventListener('click', function(e){
    var b;
    if((b = e.target.closest('[data-pp-baixar]'))){ baixar(b.dataset.ppBaixar, b.dataset.nome); return; }
    if((b = e.target.closest('[data-pp-zip]'))){ baixarZip(b.dataset.ppZip, b); return; }
    if((b = e.target.closest('[data-pp-montar]'))){
      b.disabled = true; b.textContent = 'Montando…';
      montar(b.dataset.ppMontar, b.dataset.texto === '1').then(function(info){
        if(info && info.situacao === 'erro') aviso('Montada com problema: ' + (info.erro || ''), 'error'); else aviso('Pasta "Para protocolar" pronta.', 'success');
      }).catch(function(err){ aviso('Não consegui montar a pasta: ' + erroTxt(err), 'error'); }).then(recarregar);
      return;
    }
    if((b = e.target.closest('[data-pp-denovo]'))){
      rpc('armazenamento_apagar_tentar_de_novo', { p_id: b.dataset.ppDenovo }).then(limpar).then(carregarErros).catch(function(err){ aviso('Não consegui: ' + erroTxt(err), 'error'); });
      return;
    }
    if((b = e.target.closest('[data-pp-ajustar]'))){
      var ent = b.dataset.ppAjustar;
      janela('Ajustar a petição aprovada', b.dataset.titulo, 'O que a Renata precisa mudar (ela refaz já liberada; a versão aprovada e a pasta "Para protocolar" são apagadas do SAGA)', 'Pedir o ajuste', async function(t, agora){
        var r = await rpc('agente_peca_ajustar_aprovada', { p_entrega: ent, p_texto: t });
        aviso(r.mensagem || 'Ajuste pedido.', 'success');
        var nova = r && (r.nova_peca || r.id || r.peca_id);
        if(agora && window.SagaAutos) { if(nova) await SagaAutos.chamar({ peca_id: nova }, 'renata'); else aviso('Ajuste gravado, mas não achei a peça nova para chamar a Renata na hora: ela faz na rodada normal.', 'error'); }
        await limpar(); await recarregar();
      }, 'renata');
      return;
    }
    if((b = e.target.closest('[data-pp-orientar]'))){
      var peca = b.dataset.ppOrientar;
      janela('Ajustar', b.dataset.titulo, 'O que a Renata precisa fazer diferente (vale como orientação obrigatória)', 'Mandar o ajuste', async function(t, agora){
        var r = await rpc('agente_peca_orientar', { p_peca: peca, p_texto: t });
        aviso(r.mensagem || 'Anotado.', 'success');
        if(agora && window.SagaAutos) await SagaAutos.chamar({ peca_id: peca }, 'renata');
        await recarregar();
      }, 'renata');
    }
  });

  /* botão "Ajustar" das peças em pedido, fila, preparo ou revisão */
  function botaoOrientar(k, pode){
    if(!pode || ['aguardando_aprovacao','depois','na_fila','em_preparo','ajustar','revisao_ajustar','em_revisao','erro'].indexOf(k.situacao) < 0) return '';
    return '<button class="btn" type="button" data-pp-orientar="' + esc(k.id) + '" data-titulo="' + esc(k.titulo) + '" title="Mandar uma orientação para a Renata nesta peça">Ajustar</button>';
  }

  return { montar: montar, aposAprovar: aposAprovar, limpar: limpar, html: html, botaoOrientar: botaoOrientar };
})();
