/* SAGA · Autos no SAGA e "Analisar agora" (01/12/2026, Dr. Victor pelo Diário 5; blocos 487 e 488)
   Tela Processos > Autos para baixar: em cada processo, "Subir autos" (PDF dos autos inteiros ou de uma peça). O PDF é lido
   NESTE computador (SagaLeitorDocs: texto e, nas páginas escaneadas, a imagem; nada vai para site de fora), o número do
   processo é conferido, o índice das peças é montado pelo rodapé do PJe/e-Proc e o texto lido fica guardado ao lado do PDF
   (documentos-clientes/<processo>/autos/<documento>.json.gz). O PDF vai para a pasta do cliente "Autos > Processo <número>".
   "Analisar agora" chama a Luísa na hora (função do servidor agente-agora); a proposta dela vai para Para aprovar.
   Pedidos da Luísa (autos em camadas) aparecem no alto, com "Subir a peça".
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
      '.sa-mod{height:32px;border-radius:10px;font-size:12px;padding:0 8px;max-width:100%}' +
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
  function agora(){ return (S.dados && S.dados.agora) || {}; }

  var SIT = {
    na_fila: ['Autos no SAGA, esperando a Luísa', 'ouro'], analisando: ['A Luísa está analisando', 'amarelo'], proposta: ['Proposta em Para aprovar', 'ouro'],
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
      return '<div class="sa-det">Luísa chamada por ' + esc(c.por || '?') + ' em ' + esc(dataHoraBR(c.em)) + (c.motivo === 'ajustar' ? ' (ajuste)' : '') + ': a proposta chega em Para aprovar em alguns minutos.</div>';
    return '';
  }
  function podeChamar(x){ var a = agora(); return a.pode_chamar && ['na_fila', 'erro', 'analisando'].indexOf(x.situacao) >= 0; }
  function botoesEnvio(x){
    var a = agora(), h = '';
    if(podeChamar(x)){
      if(a.ligado){
        var md = (x.modelo && x.modelo.modelo) || 'sonnet', nm = md === 'opus' ? 'Opus' : 'Sonnet';
        h += '<select class="sa-mod" data-sa-mod="' + esc(x.id) + '" aria-label="Qual Luísa analisa" title="' + esc('Automático: ' + nm + ((x.modelo && x.modelo.motivo) ? ' (' + x.modelo.motivo + ')' : '')) + '">' +
          '<option value="auto">Automático: ' + nm + '</option><option value="sonnet">Sonnet (simples)</option><option value="opus">Opus (complexo)</option></select>';
        h += '<button class="btn btn-p btn-ouro" type="button" data-sa-agora="' + esc(x.id) + '" title="Chama a Luísa agora (gasta da cota do Claude)">Analisar agora</button>';
      }
      else h += '<button class="btn btn-p" type="button" disabled title="O administrador ainda não configurou o gatilho da Luísa">Analisar agora (desligado)</button>';
    }
    if(x.situacao === 'proposta' || x.situacao === 'ajustar') h += '<a class="btn btn-p" href="agentes_aprovar.html">Para aprovar ↗</a>';
    if(['na_fila', 'erro', 'analisando'].indexOf(x.situacao) >= 0) h += '<button class="btn btn-p" type="button" data-sa-cancelar="' + esc(x.id) + '">Tirar da análise</button>';
    return h;
  }

  /* ---------- partes da tela ---------- */
  function htmlTopo(){
    estilo();
    var h = '', a = agora();
    if(S.erro) h += '<div class="sa-erro" style="margin-bottom:12px"><b>Não consegui carregar os autos subidos no SAGA.</b> Motivo: ' + esc(S.erro) + '. Tente "Atualizar".</div>';
    if(!S.dados) return h;
    var ped = S.dados.pedidos || [];
    if(ped.length) h += '<section class="sa-bloco"><h2>A Luísa pediu (' + ped.length + ')</h2><small>Peças que ela precisa ler para completar a análise de processos já analisados. Baixe no tribunal e suba aqui.</small>' +
      ped.map(function(p){ var f = ficha(p);
        return '<div class="sa-it"><div style="min-width:0;flex:1"><div class="sa-nome">' + (f ? '<a href="' + esc(f) + '">' + esc(p.cliente || 'Cliente') + '</a>' : esc(p.cliente || 'Cliente')) + (p.codigo ? ' · ' + esc(p.codigo) : '') + '</div>' +
          '<div class="sa-det"><span class="num-cnj">' + esc(cnj(p.numero)) + '</span></div>' +
          '<div style="font-size:12.5px;margin-top:4px"><b>' + esc(p.o_que) + '</b>' + (p.desde ? ' (desde ' + esc(dataBR(p.desde)) + (p.ate ? ' até ' + esc(dataBR(p.ate)) : '') + ')' : '') + '</div>' +
          (p.motivo ? '<div class="sa-det">Por quê: ' + esc(p.motivo) + '</div>' : '') +
          '<div class="sa-det">Pedido de ' + esc(p.agente || 'Luísa') + ' em ' + esc(dataHoraBR(p.criado_em)) + '</div></div>' +
          '<div class="sa-acoes">' + (S.dados.pode_subir ? '<button class="btn btn-p btn-ouro" type="button" data-sa-subir-pedido="' + esc(p.id) + '">Subir a peça</button>' : '') +
          '<button class="btn btn-p" type="button" data-sa-dispensar-pedido="' + esc(p.id) + '">Dispensar</button></div></div>';
      }).join('') + '</section>';
    var ativos = envios().filter(function(x){ return ['na_fila', 'analisando', 'proposta', 'ajustar', 'erro'].indexOf(x.situacao) >= 0; });
    var feitos = envios().filter(function(x){ return ['aprovado', 'reprovado'].indexOf(x.situacao) >= 0; });
    var cfg = a.pode_configurar ? '<button class="btn btn-p" type="button" data-sa-config>' + (a.ligado ? 'Analisar agora: ligado' : 'Analisar agora: configurar') + '</button>' : '';
    var linhaAgora = a.ligado ? 'Analisar agora: ' + (S.dados.chamadas_hoje || 0) + ' de ' + a.limite_dia + ' chamadas hoje.' : (a.configurado ? 'O "Analisar agora" está configurado, mas desligado.' : 'O "Analisar agora" ainda não foi configurado: a Luísa analisa na varredura das 21h30.');
    if(ativos.length || feitos.length || cfg){
      h += '<section class="sa-bloco"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-start"><div><h2>Autos no SAGA</h2>' +
        '<small>Autos que subiram aqui. A Luísa lê, faz o resumo e a estratégia e entrega em Para aprovar. ' + esc(linhaAgora) + '</small></div>' + cfg + '</div>' +
        (ativos.length ? ativos.map(htmlEnvio).join('') : '<div class="sa-det">Nenhum autos esperando a análise.</div>') +
        (feitos.length ? '<details style="margin-top:6px"><summary style="cursor:pointer;font-size:12px">Analisados nos últimos 15 dias (' + feitos.length + ')</summary>' + feitos.map(htmlEnvio).join('') + '</details>' : '') +
        '</section>';
    }
    return h;
  }
  function htmlEnvio(x){
    var f = ficha(x);
    return '<div class="sa-it" data-sa-envio="' + esc(x.id) + '"><div style="min-width:0;flex:1"><div class="sa-nome">' + (f ? '<a href="' + esc(f) + '">' + esc(x.cliente || 'Cliente') + '</a>' : esc(x.cliente || 'Cliente')) + (x.codigo ? ' · ' + esc(x.codigo) : '') + '</div>' +
      '<div class="sa-det"><span class="num-cnj">' + esc(cnj(x.numero)) + '</span></div>' +
      '<div>' + seloEnvio(x) + (x.numero_confere === 'nao' ? '<span class="sa-selo vermelho">Número do PDF diferente (confirmado por quem subiu)</span>' : (x.numero_confere === 'nao_achado' ? '<span class="sa-selo amarelo">Número não achado no PDF</span>' : '')) + '</div>' +
      '<div class="sa-det">' + esc(detalheEnvio(x)) + '</div>' +
      (x.situacao === 'erro' && x.erro ? '<div class="sa-erro"><b>A Luísa não conseguiu analisar.</b> Motivo: ' + esc(x.erro) + '</div>' : '') +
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
    if(S.dados.pode_subir) h += '<button class="btn btn-p btn-ouro" type="button" data-sa-subir="' + esc(item.processo_id) + '">Subir autos</button>';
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
  function abrirSubir(alvo, pedido){
    S.sub = { alvo: alvo, pedido: pedido || null, tipo: pedido ? 'peca' : 'inteiro', arquivo: null, leitura: null };
    abrirJanela(
      '<h3>' + (pedido ? 'Subir a peça pedida' : 'Subir autos') + '</h3>' +
      '<div class="sa-sub">' + esc(alvo.cliente || 'Cliente') + (alvo.codigo ? ' · ' + esc(alvo.codigo) : '') + ' · <span class="num-cnj">' + esc(cnj(alvo.numero)) + '</span>' +
        (pedido ? '<br>A Luísa pediu: <b>' + esc(pedido.o_que) + '</b>' : '') + '</div>' +
      '<div class="sa-campo"><span>O que é este PDF?</span><div class="sa-escolha" id="saTipo"><button type="button" data-t="inteiro"' + (pedido ? '' : ' class="active"') + '>Autos inteiros</button><button type="button" data-t="peca"' + (pedido ? ' class="active"' : '') + '>Uma peça ou parte</button></div></div>' +
      '<div id="saPecaCampos"' + (pedido ? '' : ' hidden') + '><div class="sa-campo"><label for="saPecaData">Data da peça (se souber)</label><input type="date" id="saPecaData"></div>' +
        '<div class="sa-campo"><label for="saPecaDesc">Que peça é</label><input type="text" id="saPecaDesc" maxlength="300" placeholder="Ex.: intimação de 25/11 sobre o cálculo" value="' + esc(pedido ? pedido.o_que : '') + '"></div></div>' +
      '<label class="sa-arq" id="saArq" for="saArqIn"><b>Escolha o PDF</b> ou solte aqui<br><span id="saArqNome">O PDF é lido neste computador (inclusive páginas escaneadas); nada vai para site de fora.</span></label>' +
      '<input type="file" id="saArqIn" accept="application/pdf,.pdf" hidden>' +
      '<div id="saProg" hidden><div class="sa-prog" id="saProgTxt">Lendo…</div><div class="sa-barra"><i id="saProgBar"></i></div></div>' +
      '<div class="sa-res" id="saRes"></div>' +
      '<div class="sa-rod"><button class="btn" type="button" data-sa-fechar>Cancelar</button><button class="btn btn-ouro" type="button" id="saEnviar" disabled>Guardar e mandar para a Luísa</button></div>',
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
      if(r.cortado) h += '<div class="sa-aviso">O PDF tem mais de ' + MAX_PAG + ' páginas: só as primeiras ' + MAX_PAG + ' foram lidas. Divida o PDF no Editor de PDF e suba em partes.</div>';
      if(vazias > pags.length * 0.3) h += '<div class="sa-aviso">' + vazias + ' páginas ficaram quase sem texto (imagem ruim?). A Luísa vai avisar se faltar algo.</div>';
      if(conf.confere === 'sim') h += '<div style="margin-top:6px"><span class="sa-selo ok">Número do processo conferido no PDF</span></div>';
      else if(conf.confere === 'nao') h += '<div class="sa-erro"><b>Atenção: o número achado no PDF é ' + esc(cnj(conf.lido)) + '</b>, diferente deste processo (' + esc(cnj(S.sub.alvo.numero)) + '). Confira se escolheu o arquivo certo.' +
        '<label style="display:flex;gap:8px;align-items:center;margin-top:6px"><input type="checkbox" id="saConfirmo"> Conferi: o PDF é deste processo (ex.: autos de recurso ou de origem)</label></div>';
      else h += '<div class="sa-aviso">Não achei o número do processo nas primeiras páginas. Confira se é o arquivo certo antes de mandar.</div>';
      $('saRes').innerHTML = h; $('saEnviar').disabled = false;
    }catch(e){
      $('saRes').innerHTML = '<div class="sa-erro"><b>Não consegui ler o PDF.</b> Motivo: ' + esc(erroTxt(e)) + '</div>';
    }finally{ S.ocupado = false; }
  }
  async function enviar(){
    var s = S.sub; if(!s || !s.leitura || S.ocupado) return;
    var L = s.leitura, alvo = s.alvo, confirmo = false;
    if(L.conf.confere === 'nao'){ var cx = $('saConfirmo'); confirmo = !!(cx && cx.checked); if(!confirmo){ toast('Marque que conferiu o arquivo (o número do PDF é de outro processo).', 'error'); return; } }
    var pecaData = s.tipo === 'peca' ? ($('saPecaData').value || null) : null, pecaDesc = s.tipo === 'peca' ? $('saPecaDesc').value.trim() : null;
    if(s.tipo === 'peca' && !pecaData && !pecaDesc && !s.pedido){ toast('Diga que peça é (a data ou o que é).', 'error'); return; }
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
      progresso('Mandando para a Luísa…', 0.9);
      var rg = await sb().rpc('autos_envio_registrar', { p_processo: alvo.processo_id, p_documento: docId, p_tipo: s.tipo, p_texto_caminho: cTexto,
        p_paginas: L.paginas.length, p_paginas_imagem: L.paginas_imagem, p_metodo: L.metodo, p_numero_lido: L.conf.lido, p_numero_confere: L.conf.confere,
        p_indice: L.indice, p_peca_data: pecaData, p_peca_descricao: pecaDesc || null, p_pedido: s.pedido ? s.pedido.id : null, p_confirmo_numero: confirmo });
      if(rg.error) throw new Error('o PDF ficou na pasta, mas não entrou na fila da Luísa: ' + erroTxt(rg.error));
      progresso('Pronto.', 1);
      S.ocupado = false; fecharJanela();
      toast('Autos guardados na pasta do cliente e na fila da Luísa.' + (agora().ligado && agora().pode_chamar ? ' Toque em "Analisar agora" para ela começar já.' : ''), 'success');
      if(window.SagaAutos.aoMudar) await window.SagaAutos.aoMudar();
    }catch(e){
      S.ocupado = false; $('saEnviar').disabled = false;
      $('saRes').insertAdjacentHTML('beforeend', '<div class="sa-erro"><b>Não deu para terminar.</b> Motivo: ' + esc(erroTxt(e)) + '</div>');
    }
  }

  /* ---------- Analisar agora ---------- */
  async function analisarAgora(envioId, motivo, entregaId, modelo){
    var r;
    try{ r = await sb().functions.invoke('agente-agora', { body: { envio_id: envioId, motivo: motivo || 'analisar', entrega_id: entregaId || null, modelo: modelo || 'auto' } }); }
    catch(e){ return { ok: false, erro: erroTxt(e) }; }
    if(r.error){
      var m = erroTxt(r.error);
      try{ if(r.error.context && r.error.context.json){ var j = await r.error.context.json(); if(j && j.erro) m = j.erro; } }catch(e){}
      return { ok: false, erro: m };
    }
    return r.data && r.data.ok ? r.data : { ok: false, erro: (r.data && r.data.erro) || 'resposta inesperada' };
  }

  /* ---------- configurar (só o administrador) ---------- */
  function abrirConfig(){
    var a = agora();
    abrirJanela('<h3>Analisar agora</h3><div class="sa-sub">O botão chama a tarefa da Luísa no Claude na hora. Cole aqui o <b>endereço</b> (Fire URL) e a <b>chave</b> do gatilho de API da tarefa "Luísa: análise de autos" (no Claude: a tarefa > Adicionar gatilho > API > Gerar chave). A chave fica no cofre do SAGA; aqui só aparecem os 4 últimos caracteres. Cada chamada gasta da cota da assinatura do Claude.</div>' +
      '<div class="sa-campo"><label for="saCfgUrl">Endereço do gatilho (Fire URL)</label><input type="text" id="saCfgUrl" placeholder="https://api.anthropic.com/v1/claude_code/routines/trig_.../fire"' + (a.rotina ? ' value="https://api.anthropic.com/v1/claude_code/routines/' + esc(a.rotina) + '/fire"' : '') + '></div>' +
      '<div class="sa-campo"><label for="saCfgToken">Chave' + (a.token_final ? ' (guardada: termina em ' + esc(a.token_final) + '; deixe vazio para manter)' : '') + '</label><input type="password" id="saCfgToken" autocomplete="off"></div>' +
      '<div class="sa-campo"><label for="saCfgLim">Chamadas por dia (1 a 30)</label><input type="number" id="saCfgLim" min="1" max="30" value="' + esc(a.limite_dia || 10) + '"></div>' +
      '<div class="sa-campo"><span>Situação</span><div class="sa-escolha" id="saCfgLig"><button type="button" data-l="1"' + (a.ligado_cfg ? ' class="active"' : '') + '>Ligado</button><button type="button" data-l="0"' + (a.ligado_cfg ? '' : ' class="active"') + '>Desligado</button></div></div>' +
      '<div class="sa-sub" style="margin-top:10px"><b>Luísa Opus</b> (processos do Dr. Camargo e casos complexos): outra tarefa no Claude, "Luísa: análise de autos (Opus)", com o seu gatilho. Vale a regra: cliente que veio do parceiro Sarmento, Camargo e Sarmento, ou etiqueta "Dr. Camargo" no processo. Sem ela, tudo vai pela Sonnet com aviso.</div>' +
      '<div class="sa-campo"><label for="saCfgUrlO">Endereço do gatilho da tarefa Opus</label><input type="text" id="saCfgUrlO" placeholder="https://api.anthropic.com/v1/claude_code/routines/trig_.../fire"' + (a.opus && a.opus.rotina ? ' value="https://api.anthropic.com/v1/claude_code/routines/' + esc(a.opus.rotina) + '/fire"' : '') + '></div>' +
      '<div class="sa-campo"><label for="saCfgTokenO">Chave da tarefa Opus' + (a.opus && a.opus.token_final ? ' (guardada: termina em ' + esc(a.opus.token_final) + '; deixe vazio para manter)' : '') + '</label><input type="password" id="saCfgTokenO" autocomplete="off"></div>' +
      '<div class="sa-res" id="saCfgRes"></div><div class="sa-rod"><button class="btn" type="button" data-sa-fechar>Cancelar</button><button class="btn btn-ouro" type="button" id="saCfgOk">Salvar</button></div>',
      function(f){
        f.querySelector('#saCfgLig').addEventListener('click', function(e){ var b = e.target.closest('[data-l]'); if(!b) return; f.querySelectorAll('#saCfgLig button').forEach(function(x){ x.classList.toggle('active', x === b); }); });
        $('saCfgOk').addEventListener('click', async function(){
          var url = $('saCfgUrl').value.trim(), tk = $('saCfgToken').value.trim(), lim = parseInt($('saCfgLim').value, 10), lig = !!f.querySelector('#saCfgLig .active[data-l="1"]');
          this.disabled = true;
          var r = await sb().rpc('agente_agora_config_salvar', { p_fire_url: url || null, p_token: tk || null, p_limite: lim || null, p_ligado: lig });
          this.disabled = false;
          if(r.error){ $('saCfgRes').innerHTML = '<div class="sa-erro">Não consegui salvar: ' + esc(erroTxt(r.error)) + '</div>'; return; }
          var uo = $('saCfgUrlO').value.trim(), to = $('saCfgTokenO').value.trim();
          if(uo || to){
            var ro = await sb().rpc('agente_agora_opus_salvar', { p_fire_url: uo || null, p_token: to || null });
            if(ro.error){ $('saCfgRes').innerHTML = '<div class="sa-erro">A Sonnet foi salva, mas a Opus não: ' + esc(erroTxt(ro.error)) + '</div>'; return; }
          }
          fecharJanela(); toast('Configuração do "Analisar agora" salva.', 'success'); if(window.SagaAutos.aoMudar) await window.SagaAutos.aoMudar();
        });
      });
  }
  function abrirMotivo(titulo, sub, rotulo, aoOk){
    abrirJanela('<h3>' + esc(titulo) + '</h3><div class="sa-sub">' + esc(sub) + '</div><div class="sa-campo"><label for="saMot">' + esc(rotulo) + '</label><textarea id="saMot" maxlength="500"></textarea></div>' +
      '<div class="sa-res" id="saMotRes"></div><div class="sa-rod"><button class="btn" type="button" data-sa-fechar>Cancelar</button><button class="btn btn-ouro" type="button" id="saMotOk">Confirmar</button></div>',
      function(){ setTimeout(function(){ $('saMot').focus(); }, 80);
        $('saMotOk').addEventListener('click', async function(){ var t = $('saMot').value.trim(); if(t.length < 5){ $('saMotRes').innerHTML = '<div class="sa-erro">Escreva o motivo (mínimo 5 letras).</div>'; return; }
          this.disabled = true; var e = await aoOk(t); this.disabled = false;
          if(e){ $('saMotRes').innerHTML = '<div class="sa-erro">' + esc(e) + '</div>'; return; }
          fecharJanela(); if(window.SagaAutos.aoMudar) await window.SagaAutos.aoMudar(); }); });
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
      b.disabled = true; var txt = b.textContent; b.textContent = 'Chamando a Luísa…';
      var sel = document.querySelector('[data-sa-mod="' + b.dataset.saAgora + '"]');
      analisarAgora(b.dataset.saAgora, 'analisar', null, sel ? sel.value : 'auto').then(async function(r){
        b.disabled = false; b.textContent = txt;
        if(r.ok){
          toast('A Luísa ' + (r.modelo === 'opus' ? '(Opus)' : '(Sonnet)') + ' foi chamada. A proposta chega em Para aprovar em alguns minutos (avisa no sino).', 'success');
          if(r.aviso) toast(r.aviso, 'error');
        }
        else toast('O "Analisar agora" falhou: ' + r.erro, 'error');
        if(window.SagaAutos.aoMudar) await window.SagaAutos.aoMudar();
      });
      return true;
    }
    if((b = e.target.closest('[data-sa-cancelar]'))){
      var id = b.dataset.saCancelar;
      abrirMotivo('Tirar da análise', 'Sai da fila da Luísa e o arquivo é apagado do SAGA (os autos não ficam guardados).', 'Motivo', async function(t){
        var r = await sb().rpc('autos_envio_cancelar', { p_envio: id, p_motivo: t }); return r.error ? 'Não consegui: ' + erroTxt(r.error) : null; });
      return true;
    }
    if((b = e.target.closest('[data-sa-dispensar-pedido]'))){
      var pid = b.dataset.saDispensarPedido;
      abrirMotivo('Dispensar o pedido da Luísa', 'O pedido sai da lista; ela fica sabendo pelo motivo.', 'Motivo', async function(t){
        var r = await sb().rpc('autos_pedido_dispensar', { p_pedido: pid, p_motivo: t }); return r.error ? 'Não consegui: ' + erroTxt(r.error) : null; });
      return true;
    }
    if(e.target.closest('[data-sa-config]')){ abrirConfig(); return true; }
    return false;
  }

  window.SagaAutos = { carregar: carregar, htmlTopo: htmlTopo, seloLinha: seloLinha, botoesLinha: botoesLinha, clique: clique,
    analisarAgora: analisarAgora, envioDe: envioDe, aoMudar: null, _montarIndice: montarIndice, _conferirNumero: conferirNumero };
})();
