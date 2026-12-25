/* SAGA · Autos no SAGA e "Analisar agora" (01/12/2026, Dr. Victor pelo Diário 5; blocos 487 e 488)
   Tela Processos > Autos para baixar: em cada processo, "Subir autos" (PDF dos autos inteiros ou de uma peça). O PDF é lido
   NESTE computador (SagaLeitorDocs: texto e, nas páginas escaneadas, a imagem; nada vai para site de fora), o número do
   processo é conferido, o índice das peças é montado pelo rodapé do PJe/e-Proc e o texto lido fica guardado ao lado do PDF
   (documentos-clientes/<processo>/autos/<documento>.json.gz). O PDF vai para a pasta do cliente "Autos > Processo <número>".
   "Analisar agora" chama a Renata na hora (desde 15/12/2026; antes a Luísa) (função do servidor agente-agora); a proposta dela vai para Para aprovar.
   Pedidos da Renata (autos em camadas) aparecem no alto, com "Subir a peça".
   Uso (autos_baixar.html): SagaAutos.carregar() · htmlTopo() · seloLinha(processo_id) · botoesLinha(item) · clique(evento) */
(function(){
  'use strict';
  var BUCKET = 'documentos-clientes', MAX_PAG = 4000;
  var S = { dados: null, erro: null, eu: null, janela: null };
  function sb(){ return window._sb; }
  function esc(v){ return window.sagaEsc ? window.sagaEsc(v) : String(v == null ? '' : v).replace(/[&<>"'`]/g, function(c){ return '&#' + c.charCodeAt(0) + ';'; }); }
  function erroTxt(e){ return (window.sagaErroBanco ? window.sagaErroBanco(e) : (e && e.message)) || 'erro desconhecido'; }
  function toast(m, t){ if(window.toast) return window.toast(m, t); alert(m); }
  function $(id){ return document.getElementById(id); }
  function dataBR(d){ if(!d) return ''; var s = String(d).slice(0, 10).split('-'); return s[2] + '/' + s[1] + '/' + s[0]; }
  function dataHoraBR(d){ if(!d) return ''; var x = new Date(d); return x.toLocaleDateString('pt-BR') + ' às ' + x.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); }
  function digitos(s){ return String(s || '').replace(/\D/g, ''); }
  function cnj(n){ try{ if(window.sagaFmt && sagaFmt.cnj) return sagaFmt.cnj(n); }catch(e){} return n || ''; }
  function semAcento(s){ return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function ficha(x){ return x.pessoa_id ? 'ficha_cliente_padrao_metalico_FINAL.html?pessoa_id=' + encodeURIComponent(x.pessoa_id) + (x.processo_id ? '&processo_id=' + encodeURIComponent(x.processo_id) : '') : null; }

  /* ---------- estilo (só variáveis do tema) ---------- */
  function estilo(){
    if($('saAutosCss')) return;
    var st = document.createElement('style'); st.id = 'saAutosCss';
    st.textContent =
      '.sa-bloco{border:1px solid var(--border-soft);border-radius:16px;background:var(--panel);padding:14px 16px;margin-bottom:12px}' +
      '.sa-bloco h2{font-family:"Cormorant Garamond",serif;font-size:21px;font-weight:600;margin:0 0 2px}' +
      '.sa-bloco>small{display:block;color:var(--muted);font-size:11.5px;margin-bottom:8px;line-height:1.5}' +
      '.sa-it{display:flex;gap:12px;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;border-top:1px solid var(--border-soft);padding:10px 0}' +
      '.sa-it:first-of-type{border-top:0}.sa-it .sa-nome{font-weight:600;font-size:13px}.sa-it .sa-nome a{color:inherit}' +
      '.sa-det{color:var(--muted);font-size:11.5px;line-height:1.5;margin-top:2px}' +
      '.sa-acoes{display:flex;gap:6px;flex-wrap:wrap;align-items:center}' +
      '.sa-selo{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;padding:2px 8px;border-radius:999px;border:1px solid var(--border-soft);color:var(--muted);margin:4px 4px 0 0;line-height:1.5}' +
      '.sa-selo.ok{color:var(--success,#2f9e6a);border-color:color-mix(in srgb,var(--success,#2f9e6a) 45%,transparent)}' +
      '.sa-selo.amarelo{color:var(--warning,#c58b12);border-color:color-mix(in srgb,var(--warning,#c58b12) 45%,transparent)}' +
      '.sa-selo.vermelho{color:var(--danger,#d4574b);border-color:color-mix(in srgb,var(--danger,#d4574b) 50%,transparent)}' +
      '.sa-selo.ouro{color:var(--text);border-color:color-mix(in srgb,var(--gold) 55%,transparent);background:color-mix(in srgb,var(--gold) 12%,transparent)}' +
      '.sa-erro{border:1px solid color-mix(in srgb,var(--danger,#d4574b) 50%,transparent);background:color-mix(in srgb,var(--danger,#d4574b) 8%,transparent);border-radius:10px;padding:7px 10px;font-size:11.5px;margin-top:6px;line-height:1.5}' +
      '.sa-fundo{position:fixed;inset:0;z-index:9000;background:rgba(5,10,20,.55);display:flex;align-items:safe center;justify-content:center;padding:16px;opacity:0;visibility:hidden;transition:opacity .26s cubic-bezier(.22,.78,.25,1),visibility .26s}' +
      '.sa-fundo.aberto{opacity:1;visibility:visible}' +
      '.sa-jan{width:min(620px,100%);max-height:100%;overflow:auto;overscroll-behavior:contain;background:var(--panel-solid,var(--panel));border:1px solid var(--border-soft);border-radius:18px;padding:18px 20px;box-shadow:0 20px 60px rgba(0,0,0,.35);transform:translateY(8px) scale(.985);transition:transform .32s cubic-bezier(.22,.78,.25,1)}' +
      '.sa-fundo.aberto .sa-jan{transform:none}' +
      'html.sem-movimento .sa-fundo,html.sem-movimento .sa-jan{transition:none}' +
      '.sa-jan h3{font-family:"Cormorant Garamond",serif;font-size:23px;font-weight:600;margin:0}' +
      '.sa-jan .sa-sub{color:var(--muted);font-size:12px;margin:3px 0 12px;line-height:1.5}' +
      '.sa-campo{display:flex;flex-direction:column;gap:4px;margin-bottom:10px;font-size:12px}' +
      '.sa-campo input[type=text],.sa-campo input[type=password],.sa-campo input[type=number],.sa-campo textarea{height:34px;border-radius:10px;border:1px solid var(--border-soft);background:var(--panel);padding:0 10px;font:inherit;color:inherit}' +
      '.sa-campo textarea{height:64px;padding:8px 10px;resize:vertical}' +
      '.sa-escolha{display:flex;gap:4px;padding:3px;border:1px solid var(--border-soft);border-radius:11px;width:max-content;max-width:100%;flex-wrap:wrap}' +
      '.sa-escolha button{height:30px;padding:0 12px;border-radius:8px;font-size:12px;color:var(--muted);border:1px solid transparent}' +
      '.sa-escolha button.active{color:var(--text);background:color-mix(in srgb,var(--gold) 14%,transparent);border-color:color-mix(in srgb,var(--gold) 45%,transparent)}' +
      '.sa-arq{display:block;border:1.5px dashed var(--border-soft);border-radius:14px;padding:18px;text-align:center;font-size:12.5px;color:var(--muted);cursor:pointer}' +
      '.sa-arq.sobre{border-color:var(--gold)}.sa-arq b{color:var(--text)}' +
      '.sa-prog{font-size:12px;margin-top:10px;color:var(--muted)}.sa-barra{height:6px;border-radius:99px;background:var(--border-soft);overflow:hidden;margin-top:6px}' +
      '.sa-barra i{display:block;height:100%;width:0;background:var(--gold);transition:width .25s}' +
      '.sa-res{font-size:12.5px;line-height:1.6;margin-top:10px}.sa-res ul{margin:4px 0 0 18px}' +
      '.sa-rod{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:14px}' +
      '.sa-aviso{border:1px solid color-mix(in srgb,var(--warning,#c58b12) 50%,transparent);background:color-mix(in srgb,var(--warning,#c58b12) 9%,transparent);border-radius:10px;padding:8px 10px;font-size:12px;line-height:1.5;margin-top:8px}' +
      '.sa-fora{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:0 0 12px}' +
      '.sa-busca-res{display:flex;flex-direction:column;gap:4px;max-height:260px;overflow:auto;margin-top:6px}.sa-busca-res button{text-align:left;font-size:12.5px}' +
      '.sa-opcoes{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin-top:10px}.sa-opcoes .btn{display:block;height:auto;min-height:0;max-height:none;text-align:left;white-space:normal;line-height:1.4;padding:10px 12px}.sa-opcoes .btn .sa-det{display:block;margin-top:4px}' +
      '.sa-campo textarea{width:100%;min-height:90px;resize:vertical}' +
      '.sa-fila{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;font-size:12px;line-height:1.5;color:var(--muted);border:1px solid var(--border-soft);border-radius:12px;padding:8px 12px;margin:0 0 12px}.sa-fila b{color:var(--text)}.sa-fila-lim{margin-left:auto}.sa-fila-lim.perto{color:var(--warning,#c58b12)}' +
      '@media (max-width:700px){.sa-acoes .btn{min-height:40px}}';
    document.head.appendChild(st);
  }

  /* ---------- dados ---------- */
  async function carregar(){
    var r = await sb().rpc('autos_envios_painel');
    if(r.error){ S.erro = erroTxt(r.error); S.dados = S.dados || null; return; }
    S.erro = null; S.dados = r.data || {};
  }
  function envios(){ return (S.dados && S.dados.envios) || []; }
  function envioDe(pid){ return envios().filter(function(x){ return x.processo_id === pid && ['cancelado'].indexOf(x.situacao) < 0; })[0] || null; }
  /* 15/12/2026 (bloco 642): a análise na hora é da Renata: ligado/configurado vêm da configuração dela; limite e permissão continuam os gerais */
  function agora(){ var l = (S.dados && S.dados.agora) || {}, r = (S.dados && S.dados.agora_renata) || {}; return Object.assign({}, l, { ligado: !!r.ligado, configurado: !!r.configurado, ligado_cfg: !!r.ligado_cfg }); }
  function agoraRenata(){ return (S.dados && S.dados.agora_renata) || {}; }

  var SIT = {
    na_fila: ['Autos no SAGA, esperando a Renata', 'ouro'], analisando: ['A Renata está analisando', 'amarelo'], proposta: ['Proposta em Para aprovar', 'ouro'],
    ajustar: ['Voltou para ajuste', 'amarelo'], aprovado: ['Autos analisados', 'ok'], reprovado: ['Análise reprovada', 'vermelho'],
    erro: ['Erro na análise', 'vermelho'], cancelado: ['Tirado da análise', '']
  };
  function seloEnvio(x){
    var s = SIT[x.situacao] || [x.situacao, ''], t = s[0];
    if(x.situacao === 'aprovado' && x.aprovado_em) t += ' em ' + dataBR(x.aprovado_em) + (x.aprovado_por ? ' (aprovado por ' + x.aprovado_por + ')' : '');
    if(x.situacao === 'analisando' && x.analise_inicio) t += ' desde ' + dataHoraBR(x.analise_inicio);
    return '<span class="sa-selo ' + s[1] + '">' + esc(t) + '</span>';
  }
  function detalheEnvio(x){
    var p = [];
    p.push(x.tipo === 'peca' ? 'Peça' + (x.peca_data ? ' de ' + dataBR(x.peca_data) : '') + (x.peca_descricao ? ': ' + x.peca_descricao : '') : 'Autos inteiros');
    if(x.paginas) p.push(x.paginas + ' páginas' + (x.paginas_imagem ? ' (' + x.paginas_imagem + ' lidas pela imagem)' : ''));
    if(x.pecas_no_indice) p.push(x.pecas_no_indice + ' peças no índice');
    p.push('subido por ' + (x.enviado_por || '?') + ' em ' + dataHoraBR(x.enviado_em));
    if(x.analisado_em) p.push('analisado em ' + dataHoraBR(x.analisado_em));
    return p.join(' · ');
  }
  function htmlChamada(x){
    var c = x.ultima_chamada; if(!c) return '';
    if(c.situacao === 'erro') return '<div class="sa-erro"><b>O "Analisar agora" falhou</b> em ' + esc(dataHoraBR(c.em)) + ': ' + esc(c.erro || 'motivo desconhecido') + '. A análise continua na fila (varredura das 21h30) ou tente de novo.</div>';
    if(c.situacao === 'enviada' && (x.situacao === 'na_fila' || x.situacao === 'analisando' || x.situacao === 'ajustar'))
      return '<div class="sa-det">Renata chamada por ' + esc(c.por || '?') + ' em ' + esc(dataHoraBR(c.em)) + (c.motivo === 'ajustar' ? ' (ajuste)' : '') + ': a proposta chega em Para aprovar em alguns minutos.</div>';
    return '';
  }
  function podeChamar(x){ var a = agora(); return a.pode_chamar && ['na_fila', 'erro', 'analisando'].indexOf(x.situacao) >= 0; }
  function botoesEnvio(x){
    var a = agora(), h = '';
    if(podeChamar(x)){
      if(a.ligado) h += '<button class="btn btn-p btn-ouro" type="button" data-sa-agora="' + esc(x.id) + '" title="Inicia a análise com a Renata e usa parte do limite da assinatura">Analisar agora</button>';
      else h += '<button class="btn btn-p" type="button" disabled title="A análise imediata ainda não foi configurada">Analisar agora (desligado)</button>';
    }
    if(x.situacao === 'proposta' || x.situacao === 'ajustar') h += '<a class="btn btn-p" href="agentes_aprovar.html">Para aprovar ↗</a>';
    if(['na_fila', 'erro', 'analisando'].indexOf(x.situacao) >= 0) h += '<button class="btn btn-p" type="button" data-sa-cancelar="' + esc(x.id) + '">Tirar da análise</button>';
    return h;
  }

  /* ---------- partes da tela ---------- */
  function htmlTopo(){
    estilo();
    var h = '', a = agora();
    if(S.erro) h += '<div class="sa-erro" style="margin-bottom:12px"><b>Não foi possível carregar os autos enviados ao SAGA.</b> Motivo: ' + esc(S.erro) + '. Tente "Atualizar".</div>';
    if(!S.dados) return h;
    if(S.dados.pode_subir){ h += '<div data-sa-fila>' + filaHtml() + '</div>'; if(!FILA.lido){ FILA.lido = true; setTimeout(function(){ var el = document.querySelector('[data-sa-fila]'); if(el) montarFila(el); }, 0); } }
    if(S.dados.pode_subir) h += '<div class="sa-fora"><button class="btn btn-p btn-ouro" type="button" data-sa-fora>+ Pedido imediato</button>' +
      '<span class="sa-det">Qualquer processo do sistema, da lista ou fora dela: enviar os autos para a Renata analisar, pedir uma peça ou fazer um pedido livre à Renata, com "Fazer agora".</span></div>';
    var ped = S.dados.pedidos || [];
    if(ped.length) h += '<section class="sa-bloco"><h2>A Renata pediu (' + ped.length + ')</h2><small>Peças que a Renata precisa ler para completar a análise. Baixe-as no tribunal e envie por esta tela.</small>' +
      ped.map(function(p){ var f = ficha(p);
        return '<div class="sa-it"><div style="min-width:0;flex:1"><div class="sa-nome">' + (f ? '<a href="' + esc(f) + '">' + esc(p.cliente || 'Cliente') + '</a>' : esc(p.cliente || 'Cliente')) + (p.codigo ? ' · ' + esc(p.codigo) : '') + '</div>' +
          '<div class="sa-det"><span class="num-cnj">' + esc(cnj(p.numero)) + '</span>' + (window.SagaTribunais && SagaTribunais.icone ? SagaTribunais.icone(p.numero,{copiar:true}) : '') + '</div>' +
          '<div style="font-size:12.5px;margin-top:4px"><b>' + esc(p.o_que) + '</b>' + (p.desde ? ' (desde ' + esc(dataBR(p.desde)) + (p.ate ? ' até ' + esc(dataBR(p.ate)) : '') + ')' : '') + '</div>' +
          (p.motivo ? '<div class="sa-det">Por quê: ' + esc(p.motivo) + '</div>' : '') +
          '<div class="sa-det">Pedido de ' + esc(p.agente === 'luisa' ? 'Luísa' : (p.agente || 'Renata')) + ' em ' + esc(dataHoraBR(p.criado_em)) + '</div></div>' +
          '<div class="sa-acoes">' + (S.dados.pode_subir ? '<button class="btn btn-p btn-ouro" type="button" data-sa-subir-pedido="' + esc(p.id) + '">Enviar peça</button>' : '') +
          '<button class="btn btn-p" type="button" data-sa-dispensar-pedido="' + esc(p.id) + '">Dispensar</button></div></div>';
      }).join('') + '</section>';
    var ativos = envios().filter(function(x){ return ['na_fila', 'analisando', 'proposta', 'ajustar', 'erro'].indexOf(x.situacao) >= 0; });
    var feitos = envios().filter(function(x){ return ['aprovado', 'reprovado'].indexOf(x.situacao) >= 0; });
    var ar = agoraRenata();
    var cfg = a.pode_configurar ? '<div class="sa-acoes">' +
      '<button class="btn btn-p" type="button" data-sa-config-renata>' + (ar.ligado ? 'Renata agora: ligado' : 'Renata agora: configurar') + '</button></div>' : '';
    var linhaAgora = a.ligado ? 'Analisar agora: ' + (S.dados.chamadas_hoje || 0) + ' de ' + a.limite_dia + ' chamadas hoje.' : (a.configurado ? 'A análise imediata está configurada, mas desligada.' : 'A análise imediata ainda não foi configurada. A Luísa analisa os arquivos às 21h30.');
    if(ativos.length || feitos.length || cfg){
      h += '<section class="sa-bloco"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-start"><div><h2>Autos no SAGA</h2>' +
        '<small>A Renata analisa os autos enviados por esta tela. O resumo e a estratégia aparecem em Para aprovar. ' + esc(linhaAgora) + '</small></div>' + cfg + '</div>' +
        (ativos.length ? ativos.map(htmlEnvio).join('') : '<div class="sa-det">Nenhum arquivo de autos aguardando análise.</div>') +
        (feitos.length ? '<details style="margin-top:6px"><summary style="cursor:pointer;font-size:12px">Analisados nos últimos 15 dias (' + feitos.length + ')</summary>' + feitos.map(htmlEnvio).join('') + '</details>' : '') +
        '</section>';
    }
    return h;
  }
  function htmlEnvio(x){
    var f = ficha(x);
    return '<div class="sa-it" data-sa-envio="' + esc(x.id) + '"><div style="min-width:0;flex:1"><div class="sa-nome">' + (f ? '<a href="' + esc(f) + '">' + esc(x.cliente || 'Cliente') + '</a>' : esc(x.cliente || 'Cliente')) + (x.codigo ? ' · ' + esc(x.codigo) : '') + '</div>' +
      '<div class="sa-det"><span class="num-cnj">' + esc(cnj(x.numero)) + '</span>' + (window.SagaTribunais && SagaTribunais.icone ? SagaTribunais.icone(x.numero,{copiar:true}) : '') + '</div>' +
      '<div>' + seloEnvio(x) + (x.numero_confere === 'nao' ? '<span class="sa-selo vermelho">Número do PDF diferente (envio confirmado)</span>' : (x.numero_confere === 'nao_achado' ? '<span class="sa-selo amarelo">Número do processo não encontrado no PDF</span>' : '')) + '</div>' +
      '<div class="sa-det">' + esc(detalheEnvio(x)) + '</div>' +
      (x.situacao === 'erro' && x.erro ? '<div class="sa-erro"><b>A análise deste arquivo não deu certo.</b> Motivo: ' + esc(x.erro) + '</div>' : '') +
      htmlChamada(x) + '</div><div class="sa-acoes">' + botoesEnvio(x) + '</div></div>';
  }
  function seloLinha(pid){
    var x = envioDe(pid); if(!x) return '';
    return seloEnvio(x).replace('sa-selo', 'selo sa-selo');
  }
  function botoesLinha(item){
    if(!S.dados) return '';
    var x = envioDe(item.processo_id), h = '';
    if(x && ['na_fila', 'analisando', 'proposta', 'ajustar', 'erro'].indexOf(x.situacao) >= 0) return botoesEnvio(x);
    if(S.dados.pode_subir) h += '<button class="btn btn-p btn-ouro" type="button" data-sa-subir="' + esc(item.processo_id) + '">Enviar autos</button>' +
      '<button class="btn btn-p" type="button" data-sa-pedir="' + esc(item.processo_id) + '">Pedir agora</button>';
    return h;
  }

  /* ---------- janela ---------- */
  function abrirJanela(html, aoAbrir){
    estilo(); fecharJanela(true);
    var f = document.createElement('div'); f.className = 'sa-fundo'; f.id = 'saFundo';
    f.setAttribute('role', 'dialog'); f.setAttribute('aria-modal', 'true');
    f.innerHTML = '<div class="sa-jan">' + html + '</div>';
    document.body.appendChild(f);
    f.addEventListener('click', function(e){ if(e.target === f && !S.ocupado) fecharJanela(); if(e.target.closest('[data-sa-fechar]') && !S.ocupado) fecharJanela(); });
    requestAnimationFrame(function(){ f.classList.add('aberto'); if(aoAbrir) aoAbrir(f); });
  }
  function fecharJanela(agoraSem){
    var f = $('saFundo'); if(!f) return;
    if(agoraSem || document.documentElement.classList.contains('sem-movimento')){ f.remove(); return; }
    f.classList.remove('aberto'); setTimeout(function(){ f.remove(); }, 300);
  }
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && $('saFundo') && !S.ocupado) fecharJanela(); });

  /* ---------- "Quem faz o quê" (02/12/2026, Dr. Victor pelo Diário 5): desde 15/12/2026 a Renata faz tudo o que não é marketing; a Luísa cuida do Marketing ---------- */
  var QUEM_ESTILO = '.sa-quem{border:1px solid var(--border-soft);border-radius:12px;padding:8px 10px;margin:8px 0 10px;font-size:12px;line-height:1.5}' +
    '.sa-quem>summary{cursor:pointer;color:var(--muted);font-size:11.5px;list-style-position:inside}.sa-quem[open]>summary{margin-bottom:6px}' +
    '.sa-quem-ag{border-left:3px solid var(--border-soft);padding:4px 8px;margin:4px 0;border-radius:6px}' +
    '.sa-quem-ag.sug{border-left-color:var(--gold);background:color-mix(in srgb,var(--gold) 9%,transparent)}' +
    '.sa-quem-ag b{color:var(--text)}.sa-quem-sug{font-size:10.5px;color:var(--gold);margin-left:6px;white-space:nowrap}' +
    '.sa-quem-nao{color:var(--muted);margin-top:4px}.sa-quem-av{margin-top:6px}';
  function quemEstilo(){ if(document.getElementById('saQuemEst')) return; var st = document.createElement('style'); st.id = 'saQuemEst'; st.textContent = QUEM_ESTILO; document.head.appendChild(st); }
  function quemFazHtml(sug, opc){
    quemEstilo(); opc = opc || {};
    function ag(k, nome, txt){ return '<div class="sa-quem-ag' + (sug === k ? ' sug' : '') + '" data-quem="' + k + '"><b>' + nome + '</b>: ' + txt +
      '<span class="sa-quem-sug"' + (sug === k ? '' : ' hidden') + '>indicada para este pedido</span></div>'; }
    var corpo = ag('renata', 'RENATA', 'faz tudo o que não é marketing: triagem das intimações, análise dos autos, levantamentos, relatório ao cliente, grupo de documentos do Chat e TODAS as petições (hoje pausadas; quando voltarem: as petições passam pela conferência automática do SAGA): impulso processual, manifestação, réplica, inicial do PSS, cumprimento de sentença e recursos (apelação, agravo, embargos, contrarrazões, memoriais). Quando a peça precisa dos autos e eles não estão no SAGA, ela pede o que subir, nunca inventa.') +
      ag('luisa', 'LUÍSA', 'cuida do MARKETING (artes e textos das campanhas, pelo ChatGPT); não vê clientes nem processos e não aprova nada.') +
      '<div class="sa-quem-nao">Nenhuma das duas assina, protocola ou manda nada para fora: tudo volta para Para aprovar, e o senhor aprova.</div>';
    if(opc.aberto === 'so') return '<div class="sa-quem" data-sa-quem>' + corpo + '</div>';
    return '<details class="sa-quem" data-sa-quem' + (opc.aberto ? ' open' : '') + '><summary>Quem faz o quê</summary>' + corpo + '</details>';
  }
  /* destaca a agente indicada dentro de um quadro já na tela */
  function quemSugerir(raiz, sug){
    var q = raiz && raiz.querySelector('[data-sa-quem]'); if(!q) return;
    q.querySelectorAll('[data-quem]').forEach(function(x){ var s = x.dataset.quem === sug; x.classList.toggle('sug', s); var m = x.querySelector('.sa-quem-sug'); if(m) m.hidden = !s; });
  }
  /* recurso pedido com outro tipo: sugere o tipo Recurso e lembra dos autos (não proíbe) */
  var RE_RECURSO = /\b(recurso|apela[cç][aã]o|agravo|embargos|contrarraz|contra-raz|memoriais)/i;
  function quemAvisoTexto(txt, tipo){ return (tipo !== 'recurso' && RE_RECURSO.test(String(txt || ''))) ? '<div class="sa-aviso sa-quem-av">Parece um recurso ou uma resposta a recurso: escolha o tipo "Recurso ou resposta a recurso". A Renata faz, mas precisa dos autos (a decisão ou o recurso da outra parte): se ainda não estão no SAGA, envie junto; sem eles ela devolve dizendo o que subir.</div>' : ''; }
  function abrirQuemFaz(){
    abrirJanela('<h3>Quem faz o quê</h3><div class="sa-sub">Todo pedido jurídico vai para a Renata.</div>' + quemFazHtml(null, { aberto: 'so' }) +
      '<div class="sa-det" style="margin-top:6px">Ler autos, organizar, levantar ou escrever: peça à Renata. Arte ou texto de campanha: é com a Luísa, no Marketing.</div>' +
      '<div class="sa-rod"><button class="btn" type="button" data-sa-fechar>Fechar</button></div>');
  }

  /* ---------- ler o PDF ---------- */
  var TIPOS = [['SENTENCA', 'Sentença'], ['ACORDAO', 'Acórdão'], ['DECISAO', 'Decisão'], ['DESPACHO', 'Despacho'], ['ATO ORDINATORIO', 'Ato ordinatório'],
    ['CERTIDAO', 'Certidão'], ['INTIMACAO', 'Intimação'], ['PETICAO INICIAL', 'Petição inicial'], ['CONTESTACAO', 'Contestação'], ['REPLICA', 'Réplica'],
    ['CONTRARRAZOES', 'Contrarrazões'], ['APELACAO', 'Apelação'], ['EMBARGOS', 'Embargos'], ['AGRAVO', 'Agravo'], ['RECURSO', 'Recurso'],
    ['IMPUGNACAO', 'Impugnação'], ['CALCULO', 'Cálculo'], ['PLANILHA', 'Planilha de cálculo'], ['REQUISICAO', 'Requisição (RPV/precatório)'],
    ['REQUISITORIO', 'Requisitório'], ['PRECATORIO', 'Precatório'], ['ALVARA', 'Alvará'], ['OFICIO', 'Ofício'], ['MANDADO', 'Mandado'], ['LAUDO', 'Laudo'],
    ['PARECER', 'Parecer'], ['PROCURACAO', 'Procuração'], ['PETICAO', 'Petição'], ['TERMO', 'Termo']];
  function tipoDaPagina(t){
    var c = semAcento(String(t || '').slice(0, 700)).toUpperCase();
    for(var i = 0; i < TIPOS.length; i++) if(new RegExp('\\b' + TIPOS[i][0] + '\\b').test(c)) return TIPOS[i][1];
    return '';
  }
  function dataDaPagina(t){
    var m = String(t || '').match(/(?:assinad[oa][^\n]{0,120}?|em\s)(\d{2})\/(\d{2})\/(\d{4})/i) || String(t || '').match(/\b(\d{2})\/(\d{2})\/(20\d{2})\b/);
    return m ? m[3] + '-' + m[2] + '-' + m[1] : null;
  }
  function montarIndice(paginas){
    var idx = [], atual = null;
    paginas.forEach(function(p){
      var t = p.texto || '', m = t.match(/Num\.\s*(\d{5,})\s*-\s*P[áa]g\.\s*(\d+)/i), ev = t.match(/\bEVENTO\s*:?\s*(\d{1,4})\b/i);
      var chave = m ? 'pje' + m[1] : (ev ? 'ev' + ev[1] : null), novo = false;
      if(chave){ novo = !atual || atual._chave !== chave; }
      else { var tp = tipoDaPagina(t.slice(0, 260)); novo = !atual || (tp && tp !== atual.tipo && /^\s*\S/.test(t)); }
      if(novo){
        var linha = (t.split('\n').map(function(l){ return l.trim(); }).filter(function(l){ return l.length > 6 && !/^(poder judici|justi[cç]a federal|tribunal|minist[eé]rio|p[áa]gina)/i.test(l); })[0] || '').slice(0, 90);
        atual = { _chave: chave || ('p' + p.n), pagina: p.n, ate: p.n, tipo: tipoDaPagina(t) || 'Documento', data: dataDaPagina(t), titulo: linha, imagem: !!p.imagem };
        if(m) atual.num = m[1]; if(ev) atual.evento = ev[1];
        idx.push(atual);
      } else atual.ate = p.n;
    });
    return idx.slice(0, 600).map(function(x){ var o = Object.assign({}, x); delete o._chave; return o; });
  }
  function conferirNumero(paginas, numero){
    var alvo = digitos(numero), achados = {};
    paginas.slice(0, 12).forEach(function(p){
      (String(p.texto || '').match(/\b\d{7}\s*-?\s*\d{2}\s*\.?\s*\d{4}\s*\.?\s*\d\s*\.?\s*\d{2}\s*\.?\s*\d{4}\b/g) || []).forEach(function(s){ var d = digitos(s); if(d.length === 20) achados[d] = (achados[d] || 0) + 1; });
    });
    var ks = Object.keys(achados).sort(function(a, b){ return achados[b] - achados[a]; });
    if(!ks.length) return { confere: 'nao_achado', lido: null };
    if(alvo && achados[alvo]) return { confere: 'sim', lido: alvo };
    return { confere: alvo ? 'nao' : 'nao_achado', lido: ks[0] };
  }
  async function carregarLeitor(){
    if(window.SagaLeitorDocs) return;
    await new Promise(function(ok, falha){ var s = document.createElement('script'); s.src = 'saga_leitor_docs.js?v=' + (window.SAGA_VERSAO || Date.now()); s.onload = ok; s.onerror = function(){ falha(new Error('o leitor de documentos não carregou')); }; document.head.appendChild(s); });
  }
  async function gz(obj){
    var dados = new Blob([JSON.stringify(obj)], { type: 'application/json' });
    if(!window.CompressionStream) throw new Error('este navegador não compacta arquivos (use o Chrome ou o Edge atualizados)');
    return await new Response(dados.stream().pipeThrough(new CompressionStream('gzip'))).blob();
  }
  async function meuId(){
    if(S.eu) return S.eu;
    if(window.sagaPerfil){ try{ var p = await window.sagaPerfil(); if(p && p.id) return (S.eu = p.id); }catch(e){} }
    var u = await sb().auth.getUser(); var uid = u.data && u.data.user && u.data.user.id;
    var r = await sb().from('usuarios').select('id').eq('auth_user_id', uid).maybeSingle();
    if(r.error || !r.data) throw new Error('não achei o seu cadastro de usuário');
    return (S.eu = r.data.id);
  }

  /* ---------- Subir autos ---------- */
  function abrirSubir(alvo, pedido, refazer){
    S.sub = { alvo: alvo, pedido: pedido || null, refazer: refazer || null, tipo: pedido ? 'peca' : 'inteiro', arquivo: null, leitura: null };
    var rf = refazer || null, agNome = rf ? 'Renata' : '';
    var agoraOk = rf ? (rf.agente === 'renata' ? agoraRenata().ligado : agora().ligado) : false;
    abrirJanela(
      '<h3>' + (rf ? 'Anexar autos e refazer' : (pedido ? 'Enviar peça' : 'Enviar autos')) + '</h3>' +
      (rf ? '<div class="sa-sub">Entrega: <b>' + esc(rf.titulo || '') + '</b><br>Os autos ficam só de apoio: a ' + agNome + ' lê o que precisar para refazer (não vira uma análise nova dos autos). O resultado volta para Para aprovar.</div>' +
        quemFazHtml(rf.agente) +
        '<div class="sa-campo"><label for="saRefTxt">O que a ' + agNome + ' deve refazer</label><textarea id="saRefTxt" maxlength="4000" placeholder="Ex.: leia a sentença de 20/11 e refaça os pedidos"></textarea></div>' +
        caixaAgora('saRefAgora', rf.agente, agoraOk) : '') +
      '<div class="sa-sub">' + esc(alvo.cliente || 'Cliente') + (alvo.codigo ? ' · ' + esc(alvo.codigo) : '') + ' · <span class="num-cnj">' + esc(cnj(alvo.numero)) + '</span>' + (window.SagaTribunais && SagaTribunais.icone ? SagaTribunais.icone(alvo.numero,{copiar:true}) : '') + '' +
        (pedido ? '<br>A Renata pediu: <b>' + esc(pedido.o_que) + '</b>' : '') + '</div>' +
      '<div class="sa-campo"><span>O que é este PDF?</span><div class="sa-escolha" id="saTipo"><button type="button" data-t="inteiro"' + (pedido ? '' : ' class="active"') + '>Autos inteiros</button><button type="button" data-t="peca"' + (pedido ? ' class="active"' : '') + '>Uma peça ou parte</button></div></div>' +
      '<div id="saPecaCampos"' + (pedido ? '' : ' hidden') + '><div class="sa-campo"><label for="saPecaData">Data da peça (se souber)</label><input type="date" id="saPecaData"></div>' +
        '<div class="sa-campo"><label for="saPecaDesc">Descrição da peça</label><input type="text" id="saPecaDesc" maxlength="300" placeholder="Ex.: intimação de 25/11 sobre o cálculo" value="' + esc(pedido ? pedido.o_que : '') + '"></div></div>' +
      '<label class="sa-arq" id="saArq" for="saArqIn"><b>Escolha o PDF</b> ou solte aqui<br><span id="saArqNome">O PDF é lido neste computador (inclusive páginas escaneadas); nada vai para site de fora.</span></label>' +
      '<input type="file" id="saArqIn" accept="application/pdf,.pdf" hidden>' +
      '<div id="saProg" hidden><div class="sa-prog" id="saProgTxt">Lendo…</div><div class="sa-barra"><i id="saProgBar"></i></div></div>' +
      '<div class="sa-res" id="saRes"></div>' +
      '<div class="sa-rod"><button class="btn" type="button" data-sa-fechar>Cancelar</button><button class="btn btn-ouro" type="button" id="saEnviar" disabled>' + (rf ? 'Anexar e mandar refazer' : 'Salvar e enviar para análise') + '</button></div>',
      function(f){
        f.querySelector('#saTipo').addEventListener('click', function(e){ var b = e.target.closest('[data-t]'); if(!b || S.ocupado) return;
          f.querySelectorAll('#saTipo button').forEach(function(x){ x.classList.toggle('active', x === b); }); S.sub.tipo = b.dataset.t;
          var pc = $('saPecaCampos'); if(window.sagaRecolher) try{ sagaRecolher(pc, S.sub.tipo !== 'peca'); }catch(er){ pc.hidden = S.sub.tipo !== 'peca'; } else pc.hidden = S.sub.tipo !== 'peca'; });
        var zona = $('saArq'), inp = $('saArqIn');
        inp.addEventListener('change', function(){ if(inp.files && inp.files[0]) escolherArquivo(inp.files[0]); });
        ['dragover', 'dragenter'].forEach(function(k){ zona.addEventListener(k, function(e){ e.preventDefault(); zona.classList.add('sobre'); }); });
        ['dragleave', 'drop'].forEach(function(k){ zona.addEventListener(k, function(){ zona.classList.remove('sobre'); }); });
        zona.addEventListener('drop', function(e){ e.preventDefault(); var a = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if(a) escolherArquivo(a); });
        $('saEnviar').addEventListener('click', enviar);
      });
  }
  function progresso(txt, frac){ $('saProg').hidden = false; $('saProgTxt').textContent = txt; if(frac != null) $('saProgBar').style.width = Math.round(Math.max(0, Math.min(1, frac)) * 100) + '%'; }
  async function escolherArquivo(arq){
    if(S.ocupado) return;
    if(!/\.pdf$/i.test(arq.name || '') && arq.type !== 'application/pdf'){ $('saRes').innerHTML = '<div class="sa-erro">Escolha um arquivo PDF.</div>'; return; }
    S.sub.arquivo = arq; S.sub.leitura = null; $('saEnviar').disabled = true;
    $('saArqNome').textContent = arq.name + ' · ' + (arq.size / 1048576).toFixed(1).replace('.', ',') + ' MB';
    $('saRes').innerHTML = ''; S.ocupado = true;
    try{
      await carregarLeitor();
      var total = null;
      var r = await SagaLeitorDocs.lerArquivo(arq, { maxPaginas: MAX_PAG, progresso: function(m){
        var mm = String(m).match(/página (\d+) de (\d+)/); if(mm){ total = +mm[2]; progresso('Lendo a página ' + mm[1] + ' de ' + mm[2] + (/imagem/.test(m) ? ' (escaneada: lendo a imagem, demora mais)' : '') + '…', +mm[1] / +mm[2]); }
        else progresso(String(m)); } });
      var pags = r.paginas || [];
      var conf = conferirNumero(pags, S.sub.alvo.numero), idx = montarIndice(pags);
      S.sub.leitura = { paginas: pags, metodo: r.metodo, paginas_imagem: r.paginas_imagem || 0, total: r.total_paginas || pags.length, cortado: !!r.cortado, conf: conf, indice: idx };
      progresso('Leitura pronta.', 1);
      var tiposCont = {}; idx.forEach(function(x){ tiposCont[x.tipo] = (tiposCont[x.tipo] || 0) + 1; });
      var vazias = pags.filter(function(p){ return String(p.texto || '').replace(/\s/g, '').length < 20; }).length;
      var h = '<div><b>' + pags.length + ' páginas lidas</b>' + (r.paginas_imagem ? ' (' + r.paginas_imagem + ' escaneadas, lidas pela imagem: os números podem ter erro)' : '') + '. ' +
        idx.length + ' peças no índice: ' + esc(Object.keys(tiposCont).slice(0, 8).map(function(k){ return k + ' ' + tiposCont[k]; }).join(', ')) + '.</div>';
      if(r.cortado) h += '<div class="sa-aviso">O PDF tem mais de ' + MAX_PAG + ' páginas: só as primeiras ' + MAX_PAG + ' foram lidas. Divida o PDF no Editor de PDF e envie em partes.</div>';
      if(vazias > pags.length * 0.3) h += '<div class="sa-aviso">' + vazias + ' páginas ficaram com pouco texto legível. A Renata vai avisar se faltar algo.</div>';
      if(conf.confere === 'sim') h += '<div style="margin-top:6px"><span class="sa-selo ok">Número do processo conferido no PDF</span></div>';
      else if(conf.confere === 'nao') h += '<div class="sa-erro"><b>Atenção: o número encontrado no PDF é ' + esc(cnj(conf.lido)) + '</b>, diferente deste processo (' + esc(cnj(S.sub.alvo.numero)) + '). Confira se escolheu o arquivo certo.' +
        '<label style="display:flex;gap:8px;align-items:center;margin-top:6px"><input type="checkbox" id="saConfirmo"> Conferi: o PDF é deste processo (ex.: autos de recurso ou de origem)</label></div>';
      else h += '<div class="sa-aviso">O número do processo não foi encontrado nas primeiras páginas. Confira se é o arquivo certo antes de enviar.</div>';
      $('saRes').innerHTML = h; $('saEnviar').disabled = false;
    }catch(e){
      $('saRes').innerHTML = '<div class="sa-erro"><b>Não foi possível ler o PDF. Confira o arquivo e tente de novo.</b> Motivo: ' + esc(erroTxt(e)) + '</div>';
    }finally{ S.ocupado = false; }
  }
  async function enviar(){
    var s = S.sub; if(!s || !s.leitura || S.ocupado) return;
    var L = s.leitura, alvo = s.alvo, confirmo = false;
    if(L.conf.confere === 'nao'){ var cx = $('saConfirmo'); confirmo = !!(cx && cx.checked); if(!confirmo){ toast('Marque que conferiu o arquivo (o número do PDF é de outro processo).', 'error'); return; } }
    var pecaData = s.tipo === 'peca' ? ($('saPecaData').value || null) : null, pecaDesc = s.tipo === 'peca' ? $('saPecaDesc').value.trim() : null;
    if(s.tipo === 'peca' && !pecaData && !pecaDesc && !s.pedido){ toast('Informe a data ou descreva a peça.', 'error'); return; }
    var refTxt = s.refazer ? $('saRefTxt').value.trim() : '', refAgora = !!(s.refazer && $('saRefAgora') && $('saRefAgora').checked);
    if(s.refazer && refTxt.length < 5){ toast('Escreva o que a agente deve refazer.', 'error'); $('saRefTxt').focus(); return; }
    S.ocupado = true; $('saEnviar').disabled = true;
    var caminho = null, docId = null;
    try{
      progresso('Criando a pasta Autos do cliente…', 0.05);
      var pa = await sb().rpc('autos_pasta_garantir', { p_processo: alvo.processo_id }); if(pa.error) throw pa.error;
      var eu = await meuId();
      var nome = String(s.arquivo.name || 'autos.pdf').replace(/[\\/:*?"<>|]+/g, '-');
      if(!/^autos/i.test(nome)) nome = (s.tipo === 'peca' ? 'Peça dos autos - ' : 'Autos - ') + nome;
      caminho = alvo.processo_id + '/' + (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now()) + '_' + nome.replace(/[^a-zA-Z0-9._-]/g, '_');
      progresso('Guardando o PDF na pasta do cliente (' + (s.arquivo.size / 1048576).toFixed(1).replace('.', ',') + ' MB)…', 0.15);
      var up = await sb().storage.from(BUCKET).upload(caminho, s.arquivo, { contentType: 'application/pdf' });
      if(up.error){
        var m = erroTxt(up.error);
        if(/size|large|413|exceed/i.test(String(up.error.message || '') + m)) throw new Error('o PDF (' + (s.arquivo.size / 1048576).toFixed(0) + ' MB) passa do limite de envio do lugar de arquivos. Divida no Editor de PDF e suba em partes (ou peça ao administrador para aumentar o limite no Supabase)');
        throw up.error;
      }
      var ins = await sb().from('documentos').insert({ processo_id: alvo.processo_id, pessoa_id: alvo.pessoa_id, usuario_id: eu, nome_arquivo: nome, caminho_storage: caminho,
        tipo_documento: 'pdf', tamanho_bytes: s.arquivo.size, pasta_id: pa.data, visivel_portal_cliente: false, excluido_logico: false }).select('id').single();
      if(ins.error){ await sb().storage.from(BUCKET).remove([caminho]); throw ins.error; }
      docId = ins.data.id;
      progresso('Guardando o texto lido…', 0.7);
      var tx = await gz({ v: 1, documento_id: docId, total_paginas: L.total, paginas: L.paginas.map(function(p){ return String(p.texto || ''); }) });
      var cTexto = alvo.processo_id + '/autos/' + docId + '.json.gz';
      var up2 = await sb().storage.from(BUCKET).upload(cTexto, tx, { contentType: 'application/gzip', upsert: true });
      if(up2.error) throw new Error('o PDF ficou na pasta, mas o texto lido não foi guardado: ' + erroTxt(up2.error));
      progresso('Mandando para a Renata…', 0.9);
      var rg = await sb().rpc('autos_envio_registrar', { p_processo: alvo.processo_id, p_documento: docId, p_tipo: s.tipo, p_texto_caminho: cTexto,
        p_paginas: L.paginas.length, p_paginas_imagem: L.paginas_imagem, p_metodo: L.metodo, p_numero_lido: L.conf.lido, p_numero_confere: L.conf.confere,
        p_indice: L.indice, p_peca_data: pecaData, p_peca_descricao: pecaDesc || null, p_pedido: s.pedido ? s.pedido.id : null, p_confirmo_numero: confirmo });
      if(rg.error) throw new Error('o PDF ficou na pasta, mas não entrou na fila da Renata: ' + erroTxt(rg.error));
      if(s.refazer){
        progresso('Mandando refazer…', 0.95);
        var ax = await sb().rpc('agente_entrega_anexar_autos', { p_entrega: s.refazer.id, p_envio: rg.data.id, p_texto: refTxt });
        if(ax.error) throw new Error('os autos foram guardados, mas o pedido de refazer não foi gravado: ' + erroTxt(ax.error) + ' (tente de novo pelo botão do cartão)');
        var d = ax.data || {}, quem = 'Renata', ch = null;
        progresso('Pronto.', 1); S.ocupado = false; fecharJanela();
        if(refAgora){
          if(d.chamar === 'renata' && d.peca_id) ch = await chamarAgente({ peca_id: d.peca_id });
          else if(d.chamar === 'luisa_pedido' && d.pedido_id) ch = await chamarAgente({ pedido_id: d.pedido_id });
          else if(d.chamar === 'luisa_autos' && d.envio_analise) ch = await chamarAgente({ envio_id: d.envio_analise, motivo: 'ajustar', entrega_id: d.entrega_id });
        }
        if(ch) avisoChamada(ch, d.agente);
        else toast('Autos anexados e pedido de refazer gravado. A ' + quem + ' refaz na próxima rodada' + (d.chamar === 'rodada' ? ' (este tipo de entrega não tem chamada na hora)' : '') + '.', 'success');
        if(s.refazer.aoTerminar) await s.refazer.aoTerminar();
        return;
      }
      progresso('Pronto.', 1);
      S.ocupado = false; fecharJanela();
      toast('Autos guardados na pasta do cliente e na fila da Renata.' + (agora().ligado && agora().pode_chamar ? ' Toque em "Analisar agora" para ela começar já.' : ''), 'success');
      if(window.SagaAutos.aoMudar) await window.SagaAutos.aoMudar();
    }catch(e){
      S.ocupado = false; $('saEnviar').disabled = false;
      $('saRes').insertAdjacentHTML('beforeend', '<div class="sa-erro"><b>Não foi possível concluir o envio do arquivo.</b> Motivo: ' + esc(erroTxt(e)) + '</div>');
    }
  }

  /* ---------- Analisar agora ---------- */
  async function analisarAgora(envioId, motivo, entregaId){
    var r;
    try{ r = await sb().functions.invoke('agente-agora', { body: { envio_id: envioId, motivo: motivo || 'analisar', entrega_id: entregaId || null } }); }
    catch(e){ return { ok: false, erro: erroTxt(e) }; }
    if(r.error){
      var m = erroTxt(r.error);
      try{ if(r.error.context && r.error.context.json){ var j = await r.error.context.json(); if(j && j.erro) m = j.erro; } }catch(e){}
      return { ok: false, erro: m };
    }
    return r.data && r.data.ok ? r.data : { ok: false, erro: (r.data && r.data.erro) || 'resposta inesperada' };
  }

  async function chamarAgente(corpo){
    var x;
    try{ x = await sb().functions.invoke('agente-agora', { body: corpo }); }catch(e){ return { ok: false, erro: erroTxt(e) }; }
    var d = x.data;
    if(x.error){ d = null; try{ if(x.error.context && typeof x.error.context.json === 'function') d = await x.error.context.json(); }catch(e){} }
    if(d && d.ok) return d;
    return { ok: false, erro: (d && d.erro) || (x.error && erroTxt(x.error)) || 'resposta inesperada' };
  }

  /* ---------- "Fazer agora" com FILA (bloco 535, 02/12/2026): uma por vez por agente; ocupada = entra na fila ---------- */
  function nomeAg(a){ return 'Renata'; } /* 15/12/2026: todo "Fazer agora" é da Renata */
  function caixaAgora(id, quem, ligado){
    if(ligado === false) return '<div class="sa-det" style="margin-top:6px">O "Fazer agora" da ' + nomeAg(quem) + ' não está ligado: ela faz na rodada normal.</div>';
    return '<label class="sa-det sa-agora-cx" style="display:flex;gap:6px;align-items:flex-start;margin-top:8px;text-transform:none;letter-spacing:0;font-weight:400"><input type="checkbox" id="' + id + '" style="flex:none;width:16px;height:16px;padding:0;margin:2px 0 0">' +
      '<span>Fazer agora: chamar a ' + nomeAg(quem) + ' na hora (gasta da cota do Claude; se ela estiver ocupada, entra na fila e começa assim que terminar). Sem marcar, ela faz na rodada normal.</span></label>';
  }
  function avisoChamada(x, quem){
    var n = nomeAg((x && x.agente) || quem);
    if(x && x.ok && x.fila) toast('A ' + n + ' está ocupada: o pedido entrou na fila dela' + (x.posicao ? ' (posição ' + x.posicao + ')' : '') + '. Ela começa assim que terminar o que está fazendo.', 'success');
    else if(x && x.ok) toast('A ' + n + ' foi chamada agora. O resultado chega em Para aprovar (avisa no sino).', 'success');
    else toast('Ficou gravado, mas a ' + n + ' não foi chamada na hora: ' + ((x && x.erro) || 'erro desconhecido') + '. Ela faz na rodada normal.', 'error');
    if(window.SagaAutos && SagaAutos.atualizarFila) SagaAutos.atualizarFila();
  }
  async function chamar(corpo, quem){ var x = await chamarAgente(corpo); avisoChamada(x, quem); return x; }
  var FILA = { dados: null, erro: null, lido: false };
  var MOTIVO_FILA = { analisar: 'análise dos autos', ajustar: 'ajuste da análise', pedido: 'pedido', peca: 'petição', entrega: 'ajuste de entrega', recado: 'recado', lote: 'petições liberadas' };
  function filaHtml(){
    var d = FILA.dados; if(FILA.erro) return '<div class="sa-erro" style="margin:0 0 10px">Não consegui ler a fila do "Fazer agora": ' + esc(FILA.erro) + '</div>';
    if(!d) return '';
    function um(a){
      var x = d[a] || {}, f = x.fazendo, fl = x.fila || [], h = '<b>' + nomeAg(a) + '</b>: ';
      h += f ? 'fazendo agora ' + esc(MOTIVO_FILA[f.motivo] || f.motivo) + (f.codigo ? ' · ' + esc(f.codigo) : '') + ' (desde ' + esc(dataHoraBR(f.desde).slice(-5)) + ')' : 'livre';
      if(fl.length) h += ' · <b>na fila: ' + fl.length + '</b> (' + fl.slice(0, 3).map(function(q){ return esc(MOTIVO_FILA[q.motivo] || q.motivo) + (q.codigo ? ' ' + esc(q.codigo) : ''); }).join('; ') + (fl.length > 3 ? '…' : '') + ')';
      if(x.erro) h += ' · <span style="color:var(--danger,#d4574b)">última chamada com erro: ' + esc(x.erro.erro || '') + '</span>';
      return '<span class="sa-fila-ag">' + h + '</span>';
    }
    var perto = d.limite && d.hoje >= d.limite - 3;
    return '<div class="sa-fila" role="status">' + um('renata') +
      '<span class="sa-fila-lim' + (perto ? ' perto' : '') + '">Chamadas hoje: ' + esc(d.hoje) + ' de ' + esc(d.limite) + (perto ? (d.hoje >= d.limite ? ' (limite atingido: o resto fica para a rodada normal)' : ' (perto do limite)') : '') + '</span></div>';
  }
  async function atualizarFila(){
    var r = await sb().rpc('agente_fila_situacao');
    if(r.error){ if(r.error.code === '42501'){ FILA.dados = null; FILA.erro = null; } else { FILA.erro = erroTxt(r.error); } }
    else { FILA.dados = r.data; FILA.erro = null; }
    document.querySelectorAll('[data-sa-fila]').forEach(function(el){ el.innerHTML = filaHtml(); });
  }
  var filaTimer = null;
  function montarFila(el){
    estilo(); if(!el) return;
    el.setAttribute('data-sa-fila', ''); el.innerHTML = filaHtml(); atualizarFila();
    if(!filaTimer) filaTimer = setInterval(function(){ if(!document.hidden && document.querySelector('[data-sa-fila]')) atualizarFila(); }, 30000);
  }

  /* ---------- configurar (só o administrador) ---------- */
  function abrirConfigRenata(){
    var a = agoraRenata();
    abrirJanela('<h3>Fazer agora: Renata</h3><div class="sa-sub">O "Fazer agora" e o "Analisar agora" chamam a tarefa da Renata no Claude na hora. Cole aqui o <b>endereço</b> (Fire URL) e a <b>chave</b> do gatilho de API da tarefa da Renata (no Claude: a tarefa > Adicionar gatilho > API > Gerar chave). A chave fica no cofre do SAGA; aqui só aparecem os 4 últimos caracteres. O limite de chamadas por dia é o geral do "Fazer agora".</div>' +
      '<div class="sa-campo"><label for="saCfRUrl">Endereço para chamar a Renata</label><input type="text" id="saCfRUrl" placeholder="https://api.anthropic.com/v1/claude_code/routines/trig_.../fire"' + (a.rotina ? ' value="https://api.anthropic.com/v1/claude_code/routines/' + esc(a.rotina) + '/fire"' : '') + '></div>' +
      '<div class="sa-campo"><label for="saCfRToken">Chave' + (a.token_final ? ' (guardada: termina em ' + esc(a.token_final) + '; deixe vazio para manter)' : '') + '</label><input type="password" id="saCfRToken" autocomplete="off"></div>' +
      '<div class="sa-campo"><span>Situação</span><div class="sa-escolha" id="saCfRLig"><button type="button" data-l="1"' + (a.ligado_cfg ? ' class="active"' : '') + '>Ligado</button><button type="button" data-l="0"' + (a.ligado_cfg ? '' : ' class="active"') + '>Desligado</button></div></div>' +
      '<div class="sa-res" id="saCfRRes"></div><div class="sa-rod"><button class="btn" type="button" data-sa-fechar>Cancelar</button><button class="btn btn-ouro" type="button" id="saCfROk">Salvar</button></div>',
      function(f){
        f.querySelector('#saCfRLig').addEventListener('click', function(e){ var b = e.target.closest('[data-l]'); if(!b) return; f.querySelectorAll('#saCfRLig button').forEach(function(x){ x.classList.toggle('active', x === b); }); });
        $('saCfROk').addEventListener('click', async function(){
          var url = $('saCfRUrl').value.trim(), tk = $('saCfRToken').value.trim(), lig = !!f.querySelector('#saCfRLig .active[data-l="1"]');
          this.disabled = true;
          var r = await sb().rpc('agente_agora_renata_salvar', { p_fire_url: url || null, p_token: tk || null, p_ligado: lig });
          this.disabled = false;
          if(r.error){ $('saCfRRes').innerHTML = '<div class="sa-erro">Não foi possível salvar a configuração da Renata: ' + esc(erroTxt(r.error)) + '</div>'; return; }
          fecharJanela(); toast('Configuração do "Fazer agora" da Renata salva.', 'success'); if(window.SagaAutos.aoMudar) await window.SagaAutos.aoMudar();
        });
      });
  }
  function abrirConfig(){
    var a = agora();
    abrirJanela('<h3>Analisar agora</h3><div class="sa-sub">O botão chama a tarefa da Luísa no Claude na hora. Cole aqui o <b>endereço</b> (Fire URL) e a <b>chave</b> do gatilho de API da tarefa "Luísa: análise de autos" (no Claude: a tarefa > Adicionar gatilho > API > Gerar chave). A chave fica no cofre do SAGA; aqui só aparecem os 4 últimos caracteres. Cada chamada gasta da cota da assinatura do Claude.</div>' +
      '<div class="sa-campo"><label for="saCfgUrl">Endereço para iniciar a análise</label><input type="text" id="saCfgUrl" placeholder="https://api.anthropic.com/v1/claude_code/routines/trig_.../fire"' + (a.rotina ? ' value="https://api.anthropic.com/v1/claude_code/routines/' + esc(a.rotina) + '/fire"' : '') + '></div>' +
      '<div class="sa-campo"><label for="saCfgToken">Chave' + (a.token_final ? ' (guardada: termina em ' + esc(a.token_final) + '; deixe vazio para manter)' : '') + '</label><input type="password" id="saCfgToken" autocomplete="off"></div>' +
      '<div class="sa-campo"><label for="saCfgLim">Chamadas por dia (1 a 30)</label><input type="number" id="saCfgLim" min="1" max="30" value="' + esc(a.limite_dia || 10) + '"></div>' +
      '<div class="sa-campo"><span>Situação</span><div class="sa-escolha" id="saCfgLig"><button type="button" data-l="1"' + (a.ligado_cfg ? ' class="active"' : '') + '>Ligado</button><button type="button" data-l="0"' + (a.ligado_cfg ? '' : ' class="active"') + '>Desligado</button></div></div>' +
      '<div class="sa-res" id="saCfgRes"></div><div class="sa-rod"><button class="btn" type="button" data-sa-fechar>Cancelar</button><button class="btn btn-ouro" type="button" id="saCfgOk">Salvar</button></div>',
      function(f){
        f.querySelector('#saCfgLig').addEventListener('click', function(e){ var b = e.target.closest('[data-l]'); if(!b) return; f.querySelectorAll('#saCfgLig button').forEach(function(x){ x.classList.toggle('active', x === b); }); });
        $('saCfgOk').addEventListener('click', async function(){
          var url = $('saCfgUrl').value.trim(), tk = $('saCfgToken').value.trim(), lim = parseInt($('saCfgLim').value, 10), lig = !!f.querySelector('#saCfgLig .active[data-l="1"]');
          this.disabled = true;
          var r = await sb().rpc('agente_agora_config_salvar', { p_fire_url: url || null, p_token: tk || null, p_limite: lim || null, p_ligado: lig });
          this.disabled = false;
          if(r.error){ $('saCfgRes').innerHTML = '<div class="sa-erro">Não foi possível salvar a configuração da análise: ' + esc(erroTxt(r.error)) + '</div>'; return; }
          fecharJanela(); toast('Configuração do "Analisar agora" salva.', 'success'); if(window.SagaAutos.aoMudar) await window.SagaAutos.aoMudar();
        });
      });
  }
  function abrirMotivo(titulo, sub, rotulo, aoOk){
    abrirJanela('<h3>' + esc(titulo) + '</h3><div class="sa-sub">' + esc(sub) + '</div><div class="sa-campo"><label for="saMot">' + esc(rotulo) + '</label><textarea id="saMot" maxlength="500"></textarea></div>' +
      '<div class="sa-res" id="saMotRes"></div><div class="sa-rod"><button class="btn" type="button" data-sa-fechar>Cancelar</button><button class="btn btn-ouro" type="button" id="saMotOk">Confirmar</button></div>',
      function(){ setTimeout(function(){ $('saMot').focus(); }, 80);
        $('saMotOk').addEventListener('click', async function(){ var t = $('saMot').value.trim(); if(t.length < 5){ $('saMotRes').innerHTML = '<div class="sa-erro">Escreva um motivo com pelo menos 5 caracteres.</div>'; return; }
          this.disabled = true; var e = await aoOk(t); this.disabled = false;
          if(e){ $('saMotRes').innerHTML = '<div class="sa-erro">' + esc(e) + '</div>'; return; }
          fecharJanela(); if(window.SagaAutos.aoMudar) await window.SagaAutos.aoMudar(); }); });
  }

  /* ---------- Processo fora da lista (02/12, Dr. Victor: "atualizar um processo que NÃO está na lista e mandar para a Renata ou a Luísa") ---------- */
  var PECAS = { impulso: 'Impulso processual', manifestacao: 'Manifestação', cumprimento: 'Cumprimento de sentença', recurso: 'Recurso ou resposta a recurso (apelação, agravo, embargos, contrarrazões, memoriais)', outra: 'Outra peça' };
  /* Busca própria e leve (02/12): a busca do topo (busca_global) também olha telefones e anotações e passava do limite
     de 8 s da tela pelo CPF (~30 s) e pelo código (~6 s). Aqui: código VMM pela codigo_achar, número do processo,
     CPF e nome direto nas tabelas (cada um só vê o que já pode ver). Erro aparece na tela com o motivo. */
  function fmtCnj(d){ return d.length === 20 ? d.slice(0,7) + '-' + d.slice(7,9) + '.' + d.slice(9,13) + '.' + d.slice(13,14) + '.' + d.slice(14,16) + '.' + d.slice(16) : d; }
  // pedaço do número no formato guardado (0000000-00.0000.0.00.0000): os sinais entram nas mesmas posições
  function fmtCnjParcial(d){ var o = '', sep = { 7: '-', 9: '.', 13: '.', 14: '.', 16: '.' }; for(var i = 0; i < d.length && i < 20; i++){ if(i && sep[i]) o += sep[i]; o += d[i]; } return o; }
  function fmtCpf(d){ return d.length === 11 ? d.slice(0,3) + '.' + d.slice(3,6) + '.' + d.slice(6,9) + '-' + d.slice(9) : d; }
  async function buscarProcessos(q){
    var t = String(q || '').trim(), dig = t.replace(/\D/g, ''), pids = [], pesIds = [], ok = function(r){ if(r.error) throw r.error; return r.data || []; };
    if(/^vmm/i.test(t) || (dig.length > 0 && dig.length <= 5 && dig === t.replace(/\s/g, ''))){
      ok(await sb().rpc('codigo_achar', { p_termo: t })).forEach(function(c){ if(c.processo_id) pids.push(c.processo_id); else if(c.pessoa_id) pesIds.push(c.pessoa_id); });
    } else if(dig.length >= 6 && /^[\d.\-\s]+$/.test(t)){
      // número do processo inteiro ou um pedaço (com ou sem pontos); 11 dígitos também pode ser CPF: procura os dois
      var pedido = [sb().from('processos').select('id').eq('excluido_logico', false).limit(15)
        .or('numero_processo_cnj.ilike.*' + fmtCnjParcial(dig) + '*,numero_processo_cnj.ilike.*' + dig + '*')];
      if(dig.length === 11) pedido.push(sb().from('pessoas').select('id').in('cpf', [dig, fmtCpf(dig)]).limit(5));
      var rs = await Promise.all(pedido);
      ok(rs[0]).forEach(function(p){ pids.push(p.id); });
      if(rs[1]) ok(rs[1]).forEach(function(p){ pesIds.push(p.id); });
    } else {
      var padrao = '%' + t.replace(/[%_,()]/g, ' ').trim().split(/\s+/).join('%') + '%';
      ok(await sb().from('pessoas').select('id').ilike('nome_completo', padrao).limit(12)).forEach(function(p){ pesIds.push(p.id); });
    }
    var consulta = sb().from('processos').select('id,codigo,numero_processo_cnj,pessoa_id,pessoas!processos_pessoa_id_fkey(nome_completo)').eq('excluido_logico', false).limit(20);
    if(pids.length && pesIds.length) consulta = consulta.or('id.in.(' + pids.join(',') + '),pessoa_id.in.(' + pesIds.join(',') + ')');
    else if(pids.length) consulta = consulta.in('id', pids);
    else if(pesIds.length) consulta = consulta.in('pessoa_id', pesIds);
    else return [];
    return ok(await consulta).map(function(p){
      return { processo_id: p.id, pessoa_id: p.pessoa_id, cliente: p.pessoas && p.pessoas.nome_completo, codigo: p.codigo, numero: p.numero_processo_cnj };
    });
  }
  function rotulo(x){ return [x.codigo, x.cliente, x.numero ? cnj(x.numero) : 'sem número'].filter(Boolean).join(' · '); }
  function abrirFora(alvoJa){
    var ultima = 0;
    abrirJanela('<h3>Pedido imediato</h3><div class="sa-sub">' + (alvoJa ? 'Escolha o que fazer neste processo.' : 'Ache o processo pelo nome do cliente, CPF, código VMM ou número.') + ' Nada sai do escritório sem a sua aprovação: a resposta chega em Para aprovar.</div>' +
      '<div class="sa-campo"><label for="saForaQ">Buscar</label><input type="text" id="saForaQ" maxlength="120" placeholder="Ex.: VMM-01234, nome ou número do processo" autocomplete="off"></div>' +
      '<div class="sa-busca-res" id="saForaRes"></div><div id="saForaEsc"></div>' +
      '<div class="sa-rod"><button class="btn" type="button" data-sa-fechar>Fechar</button></div>',
      function(f){
        var q = f.querySelector('#saForaQ'), box = f.querySelector('#saForaRes'), t = null, lista = [];
        if(alvoJa){ q.closest('.sa-campo').hidden = true; escolhido(f, alvoJa); return; }
        q.focus();
        q.addEventListener('input', function(){
          clearTimeout(t); var v = q.value.trim();
          if(v.length < 3){ box.innerHTML = ''; return; }
          t = setTimeout(async function(){
            var n = ++ultima; box.innerHTML = '<div class="sa-det">Buscando…</div>';
            try{ lista = await buscarProcessos(v); }catch(er){ if(n === ultima) box.innerHTML = '<div class="sa-erro">Não consegui buscar: ' + esc(erroTxt(er)) + '</div>'; return; }
            if(n !== ultima) return;
            box.innerHTML = lista.length ? lista.map(function(x, i){ return '<button class="btn btn-p" type="button" data-i="' + i + '">' + esc(rotulo(x)) + '</button>'; }).join('') : '<div class="sa-det">Nenhum processo achado.</div>';
          }, 350);
        });
        box.addEventListener('click', function(e){ var b = e.target.closest('[data-i]'); if(!b) return; escolhido(f, lista[+b.dataset.i]); });
      });
  }
  function escolhido(f, alvo){
    f.querySelector('#saForaRes').innerHTML = '';
    var env = envioDe(alvo.processo_id), aberto = env && ['na_fila', 'analisando', 'proposta', 'ajustar', 'erro'].indexOf(env.situacao) >= 0;
    f.querySelector('#saForaEsc').innerHTML = '<div class="sa-sub" style="margin-top:10px"><b>' + esc(rotulo(alvo)) + '</b>' +
      (aberto ? '<br>Este processo já tem autos com a Renata: ' + seloEnvio(env) : '') + '</div>' +
      quemFazHtml(null) +
      '<div class="sa-opcoes">' +
        '<button class="btn" type="button" data-op="autos"><b>Enviar autos para a Renata analisar</b><br><span class="sa-det">Autos inteiros ou uma peça; a análise (resumo e estratégia) vai para Para aprovar.</span></button>' +
        '<button class="btn" type="button" data-op="peca"><b>Pedir uma peça à Renata</b><br><span class="sa-det">Já entra liberada (pedido seu); pode chamar a Renata na hora. A petição passa pela conferência automática e vai para Para aprovar.</span></button>' +
        '<button class="btn" type="button" data-op="livre"><b>Pedido livre à Renata</b><br><span class="sa-det">Ex.: atualizar o resumo, conferir algo, levantar o que falta. Pode chamar na hora.</span></button>' +
      '</div><div id="saForaForm"></div>';
    f.querySelector('.sa-opcoes').addEventListener('click', function(e){
      var b = e.target.closest('[data-op]'); if(!b) return;
      f.querySelectorAll('.sa-opcoes [data-op]').forEach(function(x){ x.classList.toggle('active', x === b); });
      quemSugerir(f, 'renata');
      if(b.dataset.op === 'autos'){ fecharJanela(); abrirSubir(alvo); return; }
      formFora(f, alvo, b.dataset.op);
    });
  }
  function formFora(f, alvo, op){
    var box = f.querySelector('#saForaForm');
    box.innerHTML = (op === 'peca'
      ? '<div class="sa-campo"><label for="saFPeca">Peça</label><select id="saFPeca">' + Object.keys(PECAS).map(function(k){ return '<option value="' + k + '">' + PECAS[k] + '</option>'; }).join('') + '</select></div>' +
        '<div class="sa-campo"><label for="saFTit">Título</label><input type="text" id="saFTit" maxlength="200" placeholder="Ex.: Manifestação sobre o cálculo da União"></div>'
      : '') +
      '<div class="sa-campo"><label for="saFTxt">' + (op === 'peca' ? 'O que a petição deve pedir (instrução para a Renata)' : 'O que a Renata deve fazer') + '</label><textarea id="saFTxt" maxlength="4000"></textarea></div>' +
      '<div class="sa-campo"><label for="saFPrazo">Prazo (opcional)</label><input type="date" id="saFPrazo"></div>' +
      (op === 'livre' ? caixaAgora('saFAgora', 'renata', agora().ligado) : '') +
      (op === 'peca' ? caixaAgora('saFAgora', 'renata', agoraRenata().ligado) : '') +
      '<div id="saFAviso"></div><div class="sa-res" id="saFRes"></div>' +
      '<div class="sa-rod"><button class="btn btn-ouro" type="button" id="saFOk">' + (op === 'peca' ? 'Mandar para a Renata' : 'Mandar para a Renata') + '</button></div>';
    box.querySelector('#saFOk').addEventListener('click', async function(){
      var ok = this, txt = box.querySelector('#saFTxt').value.trim(), prazo = box.querySelector('#saFPrazo').value || null, res = box.querySelector('#saFRes');
      if(!txt){ res.innerHTML = '<div class="sa-erro">Escreva o que precisa ser feito.</div>'; return; }
      ok.disabled = true; S.ocupado = true; res.innerHTML = '<div class="sa-det">Gravando…</div>';
      try{
        if(op === 'peca'){
          var peca = box.querySelector('#saFPeca').value, tit = box.querySelector('#saFTit').value.trim() || (PECAS[peca].split(' (')[0] + ': ' + (alvo.cliente || alvo.codigo || 'processo'));
          var chamarR = box.querySelector('#saFAgora') && box.querySelector('#saFAgora').checked;
          var r = await sb().rpc('agente_peca_pedir', { p_processo: alvo.processo_id, p_peca: peca, p_titulo: tit, p_instrucoes: txt, p_prazo: prazo, p_prioridade: chamarR ? 'urgente' : 'normal', p_origem: 'tela' });
          if(r.error) throw r.error;
          S.ocupado = false; fecharJanela();
          toast((r.data && r.data.ja_existia) ? 'Já havia um pedido aberto desta peça: a sua instrução foi juntada a ele.' : 'Pedido na fila da Renata (já liberado). A petição chega em Para aprovar.', 'success');
          if(chamarR && r.data && r.data.id){
            await chamar({ peca_id: r.data.id }, 'renata');
          }
        } else {
          var r2 = await sb().rpc('agente_pedido_criar', { p_agente: 'renata', p_tipo: 'levantamento', p_modelo: 'livre', p_titulo: null, p_texto: txt,
            p_filtro: { processos: [alvo.processo_id] }, p_prazo: prazo, p_processo: alvo.processo_id });
          if(r2.error) throw r2.error;
          var chamar = box.querySelector('#saFAgora') && box.querySelector('#saFAgora').checked;
          S.ocupado = false; fecharJanela();
          toast('Pedido feito à Renata: ' + ((r2.data && r2.data.titulo) || 'pedido livre') + '. A resposta chega em Para aprovar > Levantamentos.', 'success');
          if(chamar){
            await chamar({ pedido_id: r2.data.id }, 'renata');
          }
        }
        if(window.SagaAutos.aoMudar) await window.SagaAutos.aoMudar();
      }catch(er){ S.ocupado = false; ok.disabled = false; res.innerHTML = '<div class="sa-erro">Não consegui gravar: ' + esc(erroTxt(er)) + '</div>'; }
    });
    var t = box.querySelector('#saFTxt'); if(t) t.focus();
    if(op === 'peca'){
      var avisar = function(){ box.querySelector('#saFAviso').innerHTML = quemAvisoTexto(box.querySelector('#saFTxt').value + ' ' + box.querySelector('#saFTit').value, box.querySelector('#saFPeca').value); };
      box.querySelector('#saFTxt').addEventListener('input', avisar); box.querySelector('#saFTit').addEventListener('input', avisar); box.querySelector('#saFPeca').addEventListener('change', avisar);
    }
  }

  /* ---------- cliques ---------- */
  function clique(e, itens){
    var b;
    if((b = e.target.closest('[data-sa-subir]'))){
      var it = (itens || []).filter(function(x){ return x.processo_id === b.dataset.saSubir; })[0];
      if(it) abrirSubir({ processo_id: it.processo_id, pessoa_id: it.pessoa_id, cliente: it.cliente, codigo: it.codigo, numero: it.numero });
      return true;
    }
    if((b = e.target.closest('[data-sa-subir-pedido]'))){
      var p = ((S.dados && S.dados.pedidos) || []).filter(function(x){ return x.id === b.dataset.saSubirPedido; })[0];
      if(p) abrirSubir({ processo_id: p.processo_id, pessoa_id: p.pessoa_id, cliente: p.cliente, codigo: p.codigo, numero: p.numero }, p);
      return true;
    }
    if((b = e.target.closest('[data-sa-agora]'))){
      b.disabled = true; var txt = b.textContent; b.textContent = 'Chamando a Renata…';
      analisarAgora(b.dataset.saAgora, 'analisar').then(async function(r){
        b.disabled = false; b.textContent = txt;
        avisoChamada(r, 'renata');
        if(window.SagaAutos.aoMudar) await window.SagaAutos.aoMudar();
      });
      return true;
    }
    if((b = e.target.closest('[data-sa-cancelar]'))){
      var id = b.dataset.saCancelar;
      abrirMotivo('Tirar da análise', 'Sai da fila da Renata e o arquivo é apagado do SAGA (os autos não ficam guardados).', 'Motivo', async function(t){
        var r = await sb().rpc('autos_envio_cancelar', { p_envio: id, p_motivo: t }); return r.error ? 'Não foi possível cancelar a análise: ' + erroTxt(r.error) : null; });
      return true;
    }
    if((b = e.target.closest('[data-sa-dispensar-pedido]'))){
      var pid = b.dataset.saDispensarPedido;
      abrirMotivo('Dispensar o pedido', 'O pedido sai da lista; ela fica sabendo pelo motivo.', 'Motivo', async function(t){
        var r = await sb().rpc('autos_pedido_dispensar', { p_pedido: pid, p_motivo: t }); return r.error ? 'Não foi possível dispensar o pedido: ' + erroTxt(r.error) : null; });
      return true;
    }
    if(e.target.closest('[data-sa-config]')){ abrirConfig(); return true; }
    if(e.target.closest('[data-sa-config-renata]')){ abrirConfigRenata(); return true; }
    if((b = e.target.closest('[data-sa-pedir]'))){
      var ip = (itens || []).filter(function(x){ return x.processo_id === b.dataset.saPedir; })[0];
      if(ip) abrirFora({ processo_id: ip.processo_id, pessoa_id: ip.pessoa_id, cliente: ip.cliente, codigo: ip.codigo, numero: ip.numero });
      return true;
    }
    if(e.target.closest('[data-sa-fora]')){ abrirFora(); return true; }
    return false;
  }

  /* "Anexar autos e refazer" no cartão de Para aprovar (bloco 513) */
  async function anexarERefazer(alvo, entrega, aoTerminar){
    estilo();
    if(!S.dados) await carregar();
    abrirSubir(alvo, null, { id: entrega.id, titulo: entrega.titulo, agente: 'renata', aoTerminar: aoTerminar });
  }
  window.SagaAutos = { caixaAgora: caixaAgora, chamar: chamar, avisoChamada: avisoChamada, montarFila: montarFila, atualizarFila: atualizarFila, quemFazHtml: quemFazHtml, quemSugerir: quemSugerir, quemAvisoTexto: quemAvisoTexto, abrirQuemFaz: abrirQuemFaz, carregar: carregar, htmlTopo: htmlTopo, anexarERefazer: anexarERefazer, seloLinha: seloLinha, botoesLinha: botoesLinha, clique: clique,
    analisarAgora: analisarAgora, envioDe: envioDe, aoMudar: null, _montarIndice: montarIndice, _conferirNumero: conferirNumero };
})();
