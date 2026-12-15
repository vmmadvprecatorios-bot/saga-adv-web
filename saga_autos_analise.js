/* SAGA · Análise dos autos em Para aprovar (01/12/2026, Dr. Victor pelo Diário 5; blocos 487 e 488)
   Desenha o cartão da entrega tipo 'analise_autos' (a proposta da Renata, antes da Luísa: resumo, situação, próximo passo, estratégia,
   linha do tempo, dados que vão para a ficha, peças sugeridas para a Renata, o que conferir) e, quando o Dr. Victor
   manda ajustar, chama a Renata NA HORA de novo (função do servidor agente-agora, motivo 'ajustar').
   Carregado por 1 linha no fim do agentes_aprovar.html; usa SagaAutos.analisarAgora (saga_autos_subir.js) se houver. */
(function(){
  'use strict';
  function esc(v){ return window.sagaEsc ? window.sagaEsc(v) : String(v == null ? '' : v).replace(/[&<>"'`]/g, function(c){ return '&#' + c.charCodeAt(0) + ';'; }); }
  function dataBR(d){ if(!d) return ''; var s = String(d); if(/^\d{4}-\d{2}-\d{2}/.test(s)){ var p = s.slice(0, 10).split('-'); return p[2] + '/' + p[1] + '/' + p[0]; } return s; }
  var PECA = { impulso: 'Impulso processual', manifestacao: 'Manifestação', inicial_pss: 'Inicial do PSS', cumprimento: 'Cumprimento de sentença', recurso: 'Recurso ou resposta a recurso', outra: 'Outra peça' };
  var CAMPOS = { valor_causa: 'Valor da causa', valor_precatorio: 'Valor do precatório', valor_principal: 'Valor principal', valor_correcao_selic: 'Correção (SELIC)',
    valor_honorarios_total: 'Honorários (total)', percentual_honorarios: '% de honorários', valor_honorarios_sentenca: 'Honorários da sentença', valor_recebido: 'Valor recebido',
    data_sentenca: 'Data da sentença', data_protocolo: 'Data do protocolo', data_recebimento: 'Data do recebimento', situacao_vital: 'Situação vital',
    data_falecimento: 'Data do falecimento', uf: 'UF', municipio: 'Município', endereco: 'Endereço', telefone: 'Telefone', email: 'E-mail' };
  function estilo(){
    if(document.getElementById('saAnaCss')) return;
    var st = document.createElement('style'); st.id = 'saAnaCss';
    st.textContent = '.saa{margin-top:8px;display:flex;flex-direction:column;gap:8px}.saa h4{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:0 0 3px;font-weight:600}' +
      '.saa p{margin:0;font-size:12.5px;line-height:1.6;text-align:justify}.saa ul{margin:2px 0 0 18px;font-size:12.5px;line-height:1.55}' +
      '.saa .saa-tl li{margin:2px 0}.saa .saa-tl b{font-variant-numeric:lining-nums tabular-nums}' +
      '.saa .saa-caixa{border:1px solid var(--border-soft);border-radius:12px;padding:9px 12px;background:color-mix(in srgb,var(--gold) 4%,transparent)}' +
      '.saa .saa-conf{border-color:color-mix(in srgb,var(--warning,#c58b12) 45%,transparent);background:color-mix(in srgb,var(--warning,#c58b12) 7%,transparent)}' +
      '.saa details summary{cursor:pointer;font-size:12px}';
    document.head.appendChild(st);
  }
  function bloco(titulo, html, cls){ return html ? '<div class="saa-caixa' + (cls ? ' ' + cls : '') + '"><h4>' + esc(titulo) + '</h4>' + html + '</div>' : ''; }
  function par(t){ return t ? '<p>' + esc(t).replace(/\n{2,}/g, '</p><p>').replace(/\n/g, '<br>') + '</p>' : ''; }
  function dadosHtml(f){
    var linhas = [], dp = f.dados_processo || {}, dc = f.dados_cliente || {};
    Object.keys(dp).forEach(function(k){ if(k === 'colunas') return; linhas.push([CAMPOS[k] || k, dp[k]]); });
    if(dp.colunas && typeof dp.colunas === 'object') Object.keys(dp.colunas).forEach(function(k){ linhas.push([k + ' (coluna)', dp.colunas[k]]); });
    Object.keys(dc).forEach(function(k){ if(k === 'perfil') return; linhas.push([CAMPOS[k] || k, dc[k]]); });
    if(dc.perfil && typeof dc.perfil === 'object') Object.keys(dc.perfil).forEach(function(k){ linhas.push(['Perfil: ' + k.replace(/_/g, ' '), dc.perfil[k]]); });
    if(f.situacao_acao) linhas.push(['Situação da ação', f.situacao_acao]);
    if(Array.isArray(f.etiquetas)) linhas.push(['Etiquetas (substituem as do processo)', f.etiquetas.join(', ')]);
    if(!linhas.length) return '';
    return '<ul>' + linhas.map(function(l){ return '<li>' + esc(l[0]) + ': <b>' + esc(typeof l[1] === 'object' ? JSON.stringify(l[1]) : l[1]) + '</b></li>'; }).join('') + '</ul>' +
      '<p style="font-size:11.5px;color:var(--muted);margin-top:4px">Só preenche o que está vazio na ficha; o que for diferente vira aviso para você decidir.</p>';
  }
  function html(e){
    estilo();
    var c = e.conteudo || {}, f = c.ficha || {}, env = c.envio || {}, h = '<div class="saa">';
    h += '<div style="font-size:11.5px;color:var(--muted)">' + esc(env.tipo === 'peca' ? 'Peça dos autos' + (env.peca_data ? ' de ' + dataBR(env.peca_data) : '') + (env.peca_descricao ? ': ' + env.peca_descricao : '') : 'Autos inteiros') +
      (env.paginas ? ' · ' + esc(env.paginas) + ' páginas' : '') + (c.paginas_lidas ? ' · lidas pela ' + (/^(luisa|triagem)$/.test(String(e.agente || '')) ? 'Luísa' : 'Renata') + ': ' + esc(Array.isArray(c.paginas_lidas) ? c.paginas_lidas.join(', ') : c.paginas_lidas) : '') +
      ' · <a class="lnk" href="autos_baixar.html">Autos para baixar ↗</a></div>';
    if(e.resumo) h += par(e.resumo);
    h += bloco('Resumo do processo', par(f.resumo));
    var sit = [];
    if(f.situacao) sit.push('<li>Situação: <b>' + esc(f.situacao) + '</b></li>');
    if(f.proximo_passo) sit.push('<li>Próximo passo: <b>' + esc(f.proximo_passo) + '</b></li>');
    if(f.prazo) sit.push('<li>Prazo: <b>' + esc(dataBR(f.prazo)) + '</b></li>');
    if(f.ultima_movimentacao) sit.push('<li>Última movimentação: ' + esc(f.ultima_movimentacao) + '</li>');
    if(f.tribunal || f.justica) sit.push('<li>' + esc([f.tribunal, f.justica].filter(Boolean).join(' · ')) + '</li>');
    h += bloco('Onde está', sit.length ? '<ul>' + sit.join('') + '</ul>' : '');
    h += bloco('Estratégia', par(f.estrategia));
    h += bloco('Pendências', par(f.pendencias));
    var tl = Array.isArray(f.linha_tempo) ? f.linha_tempo : [];
    if(tl.length){
      var li = tl.map(function(t){ if(typeof t === 'string') return '<li>' + esc(t) + '</li>';
        return '<li><b>' + esc(dataBR(t.data || '')) + '</b> ' + esc(t.evento || t.descricao || t.texto || '') + (t.pagina ? ' <span style="color:var(--muted)">(p. ' + esc(t.pagina) + ')</span>' : '') + '</li>'; }).join('');
      h += bloco('Linha do tempo (' + tl.length + ')', tl.length > 8 ? '<details><summary>Ver a linha do tempo</summary><ul class="saa-tl">' + li + '</ul></details>' : '<ul class="saa-tl">' + li + '</ul>');
    }
    h += bloco('Vai para a ficha', dadosHtml(f));
    var pc = Array.isArray(c.pecas_sugeridas) ? c.pecas_sugeridas : [];
    if(pc.length) h += bloco('Peças sugeridas para a Renata', '<ul>' + pc.map(function(p){ return '<li><b>' + esc(p.titulo) + '</b> (' + esc(PECA[p.peca] || p.peca) + (p.prazo ? ', prazo ' + esc(dataBR(p.prazo)) : '') + ')' + (p.instrucoes ? ': ' + esc(p.instrucoes) : '') + '</li>'; }).join('') + '</ul>' +
      '<p style="font-size:11.5px;color:var(--muted);margin-top:4px">Ao aprovar, entram em "Pedidos para a Renata" esperando o seu "Pode fazer".</p>');
    if(c.pedir_depois) h += bloco('Vai precisar depois', par(typeof c.pedir_depois === 'string' ? c.pedir_depois : JSON.stringify(c.pedir_depois)));
    h += bloco('Conferir', par(c.conferir), 'saa-conf');
    h += '<dl class="campos"><dt>Ao aprovar</dt><dd>o resumo, a estratégia e a linha do tempo vão para a ficha (Resumo do agente), os dados vazios são preenchidos, o processo ganha a etiqueta "Autos analisados" e sai de Autos para baixar' + (pc.length ? '; as peças vão para a Renata esperando o seu "Pode fazer"' : '') + '. "Mandar ajustar" devolve a análise para a Luísa refazer, com o seu comentário.</dd></dl>';
    if(e.resultado && e.resultado.ficha && e.resultado.ficha.divergencias && e.resultado.ficha.divergencias.length)
      h += bloco('Ficou diferente do SAGA (não foi trocado)', '<ul>' + e.resultado.ficha.divergencias.map(function(d){ return '<li>' + esc(d.campo) + ': no SAGA ' + esc(d.no_saga) + ', na análise ' + esc(d.agente) + '</li>'; }).join('') + '</ul>', 'saa-conf');
    return h + '</div>';
  }
  async function chamarAjuste(ent){
    if(!ent || ent.tipo !== 'analise_autos') return;
    var envio = ent.acao && ent.acao.envio_id; if(!envio) return;
    var fn = window.SagaAutos && SagaAutos.analisarAgora;
    var r;
    if(fn) r = await fn(envio, 'ajustar', ent.id);
    else {
      try{ var x = await window._sb.functions.invoke('agente-agora', { body: { envio_id: envio, motivo: 'ajustar', entrega_id: ent.id } });
        r = x.error ? { ok: false, erro: (window.sagaErroBanco ? sagaErroBanco(x.error) : x.error.message) } : (x.data || { ok: false, erro: 'resposta inesperada' }); }
      catch(e){ r = { ok: false, erro: e && e.message }; }
    }
    var t = window.toast || function(m){ alert(m); };
    if(r && r.ok) t('A Renata foi chamada para ajustar agora: a versão nova chega aqui em alguns minutos.', 'success');
    else t('O ajuste ficou registrado, mas a Renata não foi chamada na hora (' + ((r && r.erro) || 'erro desconhecido') + '): ela refaz na rodada das 21h05 ou use "Analisar agora" em Autos para baixar.', 'error');
  }
  window.SagaAutosAnalise = { html: html, chamarAjuste: chamarAjuste };
  /* a lista pode ter sido desenhada antes deste arquivo chegar: redesenha se houver análise dos autos na tela */
  try{ if(typeof window.desenhar === 'function' && window.P && (window.P.lista || []).some(function(e){ return e.tipo === 'analise_autos'; })) window.desenhar(); }catch(e){}
})();
