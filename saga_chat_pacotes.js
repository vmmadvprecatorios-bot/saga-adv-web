/* SAGA · Chat > grupo de documentos: "ENCAMINHAR DOCUMENTOS DE UM CLIENTE" (08/12/2026, Dr. Victor pelo Diário 6; bloco 585)
   A colaboradora monta uma PASTA: escolhe o cliente (só quem já tem ficha), o processo/tese (ou "documentos pessoais, vale para
   todos"), as pessoas dos documentos (titular, partes do processo, "outra pessoa" só como anotação), anexa os arquivos (vários,
   soltar, Ctrl+V, foto do celular) e marca de quem é cada um (e o tipo, se quiser). Enquanto não envia é RASCUNHO (fecha e volta,
   continua lá). Ao enviar, entra no grupo UMA mensagem-pasta (cartão "Documentos de <cliente> (<código>) · <processo> · N arquivos")
   e a Renata, na rodada das 18h35, já sabe o dono de cada arquivo, guarda na pasta certa da ficha e responde no próprio cartão.
   Tudo grava pelas funções chat_pacote_* do banco (RLS, escrita só por função). Os arquivos ficam no lugar privado do Chat
   (chat-anexos/<conversa>/pacotes/<pasta>/...); a cópia para a ficha é a de sempre. Nada se apaga (tirar da pasta = desativar).
   Uso pela tela do Chat: SagaChatPacotes.ligar({ conversa: fn, ehGrupo: fn, aoEnviar: fn }), .carregar(conversaId), .cartao(m). */
window.SagaChatPacotes = (function(){
  'use strict';
  var TIPOS_DOC = ['RG', 'CPF', 'CNH', 'Certidão de nascimento', 'Certidão de casamento', 'Certidão de óbito', 'Comprovante de residência',
    'Contrato', 'Procuração', 'Declaração', 'Contracheque', 'Requisitório / espelho', 'Ficha financeira', 'Extrato', 'Laudo', 'Outro'];
  var MAX_ARQ = 30, MAX_MB = 25;
  var G = { cfg: null, porMsg: {}, conversaCarregada: null, p: null, busca: 0, salvando: null, ok: true };
  function sb(){ return window._sb; }
  function esc(v){ return window.sagaEsc ? window.sagaEsc(v) : String(v == null ? '' : v).replace(/[&<>"'`]/g, function(c){ return '&#' + c.charCodeAt(0) + ';'; }); }
  function $(id){ return document.getElementById(id); }
  function reduzido(){ try{ return localStorage.getItem('saga-movimento') === 'reduzido'; }catch(e){ return false; } }
  function erroTxt(e){ return (window.sagaErroBanco ? window.sagaErroBanco(e) : (e && e.message)) || 'erro'; }
  function cnj(n){ try{ return window.sagaFmt && sagaFmt.cnj ? sagaFmt.cnj(n) : n; }catch(e){ return n; } }
  function nomeSeguro(n){ return String(n || 'arquivo').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9._-]/g, '_').slice(-120); }
  function tam(b){ b = +b || 0; return b > 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; }
  function hora(d){ try{ return new Date(d).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); }catch(e){ return ''; } }

  /* ---------------------------------------------------------------- estilo */
  function css(){
    if($('sagaChatPacotesCss')) return;
    var s = document.createElement('style'); s.id = 'sagaChatPacotesCss';
    s.textContent = [
      '.cp-ico{vertical-align:-2px;margin-right:6px;color:var(--gold-light,var(--gold))}',
      '.cp-btn-encaminhar{position:relative}.cp-btn-encaminhar[hidden]{display:none!important}',
      '.cp-btn-encaminhar .cp-rasc{position:absolute;top:5px;right:5px;width:7px;height:7px;border-radius:50%;background:var(--gold);display:none}.cp-btn-encaminhar .cp-rasc.tem{display:block}',
      '#cpModal{position:fixed;inset:0;z-index:1300;display:flex;align-items:safe center;justify-content:center;padding:24px 16px;overscroll-behavior:contain;background:color-mix(in srgb,#000 55%,transparent);opacity:0;visibility:hidden;transition:opacity .32s cubic-bezier(.22,.78,.25,1),visibility .32s}',
      '#cpModal [hidden],.cp-cartao [hidden]{display:none!important}',
      '#cpModal.aberto{opacity:1;visibility:visible}#cpModal.sem-movimento{transition:none}',
      '#cpModal .cp-caixa{background:var(--panel-solid,var(--panel));color:var(--text);border:1px solid var(--border);border-radius:16px;width:min(720px,100%);box-sizing:border-box;max-height:100%;overflow:auto;padding:18px 20px 14px;box-shadow:0 20px 60px rgba(0,0,0,.35);overscroll-behavior:contain;display:flex;flex-direction:column;gap:4px}',
      '#cpModal h3{margin:0;font-size:17px}#cpModal .cp-sub{color:var(--muted);font-size:12.5px;margin:2px 0 6px}',
      '#cpModal .cp-passo{border-top:1px solid var(--border);padding:12px 0 6px}#cpModal .cp-passo:first-of-type{border-top:0}',
      '#cpModal .cp-tit{font-size:12px;font-weight:600;letter-spacing:.02em;color:var(--gold);margin-bottom:6px;display:flex;gap:8px;align-items:baseline}',
      '#cpModal .cp-tit small{font-weight:400;color:var(--muted);letter-spacing:0}',
      '#cpModal input[type=text],#cpModal select,#cpModal textarea{width:100%;box-sizing:border-box}',
      '#cpModal textarea{min-height:54px;resize:vertical}',
      '#cpModal .cp-lista{display:flex;flex-direction:column;gap:4px;margin-top:6px;max-height:200px;overflow:auto}',
      '#cpModal .cp-lista button{display:flex;justify-content:space-between;gap:8px;text-align:left;font:inherit;font-size:12.5px;padding:7px 10px;border-radius:10px;border:1px solid var(--border);background:transparent;color:var(--text);cursor:pointer}',
      '#cpModal .cp-lista button small,#cpModal .cp-vazio{color:var(--muted);font-size:12px}',
      '#cpModal .cp-escolhido{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px;padding:8px 10px;border:1px solid var(--border);border-radius:10px}',
      '#cpModal .cp-opcoes{display:flex;flex-direction:column;gap:5px}',
      '#cpModal .cp-opcoes label{display:flex;gap:8px;align-items:flex-start;font-size:13px;padding:6px 8px;border:1px solid var(--border);border-radius:10px;cursor:pointer}',
      '#cpModal .cp-opcoes label small{color:var(--muted);display:block;font-size:11.5px}',
      '#cpModal .cp-outra{display:grid;grid-template-columns:1fr 160px auto;gap:6px;margin-top:6px}',
      '@media(max-width:560px){#cpModal .cp-outra{grid-template-columns:1fr}}',
      '#cpModal .cp-zona{border:1.5px dashed color-mix(in srgb,var(--gold) 55%,var(--border));border-radius:12px;padding:14px;text-align:center;font-size:12.5px;color:var(--muted);cursor:pointer}',
      '#cpModal .cp-zona.sobre{background:color-mix(in srgb,var(--gold) 10%,transparent);color:var(--text)}',
      '#cpModal .cp-arqs{display:flex;flex-direction:column;gap:6px;margin-top:8px}',
      '#cpModal .cp-arq{display:grid;grid-template-columns:minmax(0,1fr) 180px 170px auto;gap:6px;align-items:center;padding:6px 8px;border:1px solid var(--border);border-radius:10px;font-size:12.5px}',
      '#cpModal .cp-arq .cp-nome{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#cpModal .cp-arq .cp-nome small{color:var(--muted);margin-left:6px}',
      '#cpModal .cp-arq.sem-dono{border-color:color-mix(in srgb,#eab308 60%,var(--border))}',
      '#cpModal .cp-arq .cp-subindo{color:var(--muted);font-size:11.5px}',
      '@media(max-width:640px){#cpModal .cp-arq{grid-template-columns:1fr auto}#cpModal .cp-arq select{grid-column:1/-1}#cpModal .cp-arq [data-cp-tirar]{grid-row:1;grid-column:2}}',
      '#cpModal .cp-rodape{display:flex;gap:8px;justify-content:space-between;align-items:center;flex-wrap:wrap;border-top:1px solid var(--border);padding-top:10px;margin-top:4px}',
      '#cpModal .cp-estado{font-size:12px;color:var(--muted)}#cpModal .cp-estado.erro{color:#dc2626}',
      '#cpModal .cp-botoes{display:flex;gap:8px;flex-wrap:wrap}',
      '#cpModal .cp-falta{font-size:12px;color:color-mix(in srgb,#eab308 62%,var(--text))}',
      '.cp-cartao{border:1px solid color-mix(in srgb,var(--gold) 45%,var(--border));border-radius:14px;padding:10px 12px;background:color-mix(in srgb,var(--gold) 6%,var(--panel));max-width:520px;font-size:13px}',
      '.cp-cartao .cp-c-tit{font-weight:600;display:flex;gap:8px;align-items:center;flex-wrap:wrap}.cp-cartao .cp-c-nome{flex:1 1 auto;min-width:0;overflow-wrap:anywhere}',
      '.cp-cartao .cp-c-linha{color:var(--muted);font-size:12px;margin-top:2px}',
      '.cp-selo{display:inline-block;font-size:11px;font-weight:600;padding:2px 9px;border-radius:999px;border:1px solid}',
      '.cp-selo.aguarda{color:color-mix(in srgb,#eab308 62%,var(--text));border-color:color-mix(in srgb,#eab308 50%,transparent);background:color-mix(in srgb,#eab308 10%,transparent)}',
      '.cp-selo.ok{color:#16a34a;border-color:color-mix(in srgb,#16a34a 45%,transparent);background:color-mix(in srgb,#16a34a 9%,transparent)}',
      '.cp-cartao .cp-c-arqs{margin-top:8px;display:flex;flex-direction:column;gap:4px}',
      '.cp-cartao .cp-c-arq{display:flex;justify-content:space-between;gap:8px;font-size:12px;padding:4px 0;border-top:1px dashed var(--border)}',
      '.cp-cartao .cp-c-arq span:last-child{color:var(--muted);text-align:right}',
      '.cp-cartao .cp-c-abrir{font:inherit;font-size:12px;padding:0;border:0;background:none;color:var(--text);text-decoration:underline;text-decoration-color:color-mix(in srgb,var(--text) 35%,transparent);cursor:pointer;text-align:left}',
      '.cp-cartao .cp-c-resumo{margin-top:8px;font-size:12.5px;white-space:pre-line;border-top:1px solid var(--border);padding-top:6px}',
      '.cp-cartao .cp-c-ver{font:inherit;font-size:11.5px;padding:3px 10px;border-radius:999px;border:1px solid var(--border);background:transparent;color:var(--text);cursor:pointer;margin-top:6px}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------------------------------------------------------- cartão no grupo */
  function carregar(conversaId){
    G.conversaCarregada = conversaId; G.porMsg = {};
    if(!G.ok) return Promise.resolve();
    return Promise.resolve(sb().rpc('chat_pacotes_da_conversa', { p_conversa: conversaId })).then(function(r){
      if(r.error){ if(/chat_pacotes_da_conversa/.test(r.error.message || '')) G.ok = false; else console.warn('Pastas do grupo: ' + erroTxt(r.error)); return; }
      (r.data || []).forEach(function(p){ if(p.mensagem_id) G.porMsg[p.mensagem_id] = p; });
    }).catch(function(e){ console.warn('Pastas do grupo: ' + erroTxt(e)); });
  }
  function cartao(m){
    var p = m && G.porMsg[m.id]; if(!p) return '';
    var arqs = p.arquivos || [], n = arqs.length;
    var selo = p.situacao === 'organizado' ? '<span class="cp-selo ok">Organizado</span>' : '<span class="cp-selo aguarda">Aguardando a Renata</span>';
    var proc = p.processo_codigo ? p.processo_codigo + (p.tese ? ' · ' + p.tese : '') : 'Documentos pessoais (vale para todos os processos)';
    var lista = arqs.map(function(a){
      return '<div class="cp-c-arq"><span>' + (a.anexo_id ? '<button type="button" class="cp-c-abrir" data-cp-abrir="' + esc(a.anexo_id) + '" title="Abrir ou baixar">' + esc(a.nome_arquivo) + '</button>' : esc(a.nome_arquivo)) + '</span><span>' + esc([a.dono_nome, a.tipo_doc].filter(Boolean).join(' · ')) + (a.na_ficha ? ' · ✓ na ficha' : '') + '</span></div>';
    }).join('');
    var pessoas = (p.pessoas || []).map(function(x){ return x.nome + (x.parentesco ? ' (' + x.parentesco + ')' : (x.chave === 't' ? ' (titular)' : '')); }).join(', ');
    return '<div class="cp-cartao" data-saga-sem-placa data-cp-pasta="' + esc(p.id) + '">'
      + '<div class="cp-c-tit"><span class="cp-c-nome">' + ICONE + 'Documentos de ' + esc(p.cliente || 'cliente') + (p.cliente_codigo ? ' (' + esc(p.cliente_codigo) + ')' : '') + '</span>' + selo + '</div>'
      + '<div class="cp-c-linha">' + esc(proc) + ' · ' + n + (n === 1 ? ' arquivo' : ' arquivos') + ' · por ' + esc(p.autor || '') + '</div>'
      + (pessoas ? '<div class="cp-c-linha">Pessoas: ' + esc(pessoas) + '</div>' : '')
      + (p.observacao ? '<div class="cp-c-linha">Observação: ' + esc(p.observacao) + '</div>' : '')
      + '<button type="button" class="cp-c-ver" data-cp-ver="' + esc(p.id) + '">Ver os arquivos</button>'
      + '<div class="cp-c-arqs" hidden>' + lista + '</div>'
      + (p.situacao === 'organizado' && p.resumo ? '<div class="cp-c-resumo"><b>Renata:</b>\n' + esc(p.resumo) + '</div>' : '')
      + '</div>';
  }
  document.addEventListener('click', function(e){
    var ab = e.target.closest && e.target.closest('[data-cp-abrir]');
    if(ab){ if(typeof window.abrirAnexo === 'function') window.abrirAnexo(ab.getAttribute('data-cp-abrir')); return; }
    var b = e.target.closest && e.target.closest('[data-cp-ver]'); if(!b) return;
    var lista = b.parentNode.querySelector('.cp-c-arqs'); if(!lista) return;
    var abrir = lista.hidden;
    if(window.sagaRecolher) window.sagaRecolher(lista, !abrir); else lista.hidden = !abrir;
    b.textContent = abrir ? 'Esconder os arquivos' : 'Ver os arquivos';
  });

  /* ---------------------------------------------------------------- botão na barra do grupo */
  var ICONE = '<svg class="cp-ico" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.5 13h5.5M12.5 10.5L15 13l-2.5 2.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function ligar(cfg){
    G.cfg = cfg || {}; css();
    var anexar = $('btnAnexar'); if(!anexar || $('cpBtnEncaminhar')) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'cpBtnEncaminhar'; b.className = 'btn-anexar cp-btn-encaminhar'; b.hidden = true;
    b.title = 'Encaminhar documentos de um cliente';
    b.setAttribute('aria-label', 'Encaminhar documentos de um cliente');
    b.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.5 13h5.5M12.5 10.5L15 13l-2.5 2.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="cp-rasc" id="cpBtnRasc"></span>';
    anexar.parentNode.insertBefore(b, anexar.nextSibling);
    b.addEventListener('click', function(){ abrir(); });
    atualizarBotao();
  }
  function conversa(){ return G.cfg && G.cfg.conversa ? G.cfg.conversa() : null; }
  function atualizarBotao(){
    var b = $('cpBtnEncaminhar'); if(!b) return;
    var c = conversa(), vale = !!(c && G.cfg.ehGrupo && G.cfg.ehGrupo(c) && G.ok);
    b.hidden = !vale; if(!vale) return;
    Promise.resolve(sb().rpc('chat_pacote_meu_rascunho', { p_conversa: c.id })).then(function(r){
      var x = $('cpBtnRasc'); if(!x) return;
      if(r.error){ if(/chat_pacote_meu_rascunho/.test(r.error.message || '')){ G.ok = false; b.hidden = true; } return; }
      var d = r.data, tem = !!(d && d.id); x.classList.toggle('tem', tem);
      b.title = tem ? 'Encaminhar documentos de um cliente (rascunho com ' + (d.arquivos || 0) + ' arquivo(s))' : 'Encaminhar documentos de um cliente';
    });
  }

  /* ---------------------------------------------------------------- janela */
  function modal(){
    var m = $('cpModal'); if(m) return m;
    css();
    m = document.createElement('div'); m.id = 'cpModal'; m.setAttribute('data-saga-movimento-proprio', '1');
    m.innerHTML = '<div class="cp-caixa" role="dialog" aria-modal="true" aria-labelledby="cpTitulo">'
      + '<h3 id="cpTitulo">Encaminhar documentos de um cliente</h3>'
      + '<div class="cp-sub">Diga de quem é cada arquivo: a Renata guarda na pasta certa da ficha no fim do dia e responde o que falta. Enquanto não enviar, fica salvo como rascunho.</div>'
      + '<div class="cp-passo"><div class="cp-tit">1. Cliente <small>só quem já tem ficha</small></div>'
      +   '<div id="cpBuscaBloco"><input type="text" id="cpBusca" autocomplete="off" placeholder="Nome, código (VMM-...), CPF ou número do processo"><div class="cp-lista" id="cpLista"></div></div>'
      +   '<div class="cp-escolhido" id="cpEscolhido" hidden></div></div>'
      + '<div class="cp-passo" id="cpPassoProc" hidden><div class="cp-tit">2. Processo / tese</div><div class="cp-opcoes" id="cpProcs"></div></div>'
      + '<div class="cp-passo" id="cpPassoPessoas" hidden><div class="cp-tit">3. Pessoas dos documentos <small>o titular e, se houver, herdeiros ou outras partes</small></div>'
      +   '<div class="cp-opcoes" id="cpPessoas"></div>'
      +   '<div class="cp-outra"><input type="text" id="cpOutraNome" placeholder="Outra pessoa (nome completo)"><input type="text" id="cpOutraPar" placeholder="Parentesco (ex.: filha)"><button type="button" id="cpOutraAdd">+ Pôr na lista</button></div>'
      +   '<div class="cp-vazio" style="margin-top:4px">"Outra pessoa" vai só como anotação para a Renata: ninguém é cadastrado sozinho.</div></div>'
      + '<div class="cp-passo" id="cpPassoArqs" hidden><div class="cp-tit">4. Arquivos <small>vários de uma vez; solte aqui, cole com Ctrl+V ou tire a foto no celular</small></div>'
      +   '<div class="cp-zona" id="cpZona" tabindex="0">Clique para escolher, solte os arquivos aqui ou cole com Ctrl+V</div>'
      +   '<input type="file" id="cpInput" multiple accept="image/*,application/pdf,.pdf,.doc,.docx,.odt,.xls,.xlsx,.txt,.rtf,.heic,.heif" hidden>'
      +   '<div class="cp-arqs" id="cpArqs"></div></div>'
      + '<div class="cp-passo" id="cpPassoObs" hidden><div class="cp-tit">5. Observação <small>opcional</small></div><textarea id="cpObs" maxlength="1500" placeholder="Ex.: a cliente manda o contracheque amanhã"></textarea></div>'
      + '<div class="cp-rodape"><div class="cp-estado" id="cpEstado"></div><div class="cp-botoes">'
      +   '<button type="button" id="cpFechar">Fechar (fica o rascunho)</button>'
      +   '<button type="button" class="pri" id="cpEnviar" disabled>Enviar ao grupo</button></div></div>'
      + '</div>';
    m.addEventListener('click', function(e){ if(e.target === m) fechar(); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && m.classList.contains('aberto')) fechar(); });
    document.body.appendChild(m);
    var t = null;
    $('cpBusca').addEventListener('input', function(){ clearTimeout(t); t = setTimeout(buscar, 350); });
    $('cpLista').addEventListener('click', function(e){
      var b = e.target.closest('button'); if(!b) return;
      escolherCliente({ id: b.getAttribute('data-pes'), nome: b.getAttribute('data-nome'), codigo: b.getAttribute('data-codigo') }, b.getAttribute('data-proc') || null);
    });
    $('cpProcs').addEventListener('change', function(e){ if(e.target.name === 'cpProc'){ G.p.processo_id = e.target.value || null; carregarPessoas().then(salvar); } });
    $('cpPessoas').addEventListener('change', function(e){
      if(!e.target.matches('input[type=checkbox]')) return;
      var k = e.target.value, x = (G.p.pessoasTodas || []).filter(function(y){ return y.chave === k; })[0];
      if(e.target.checked && x && !G.p.pessoas.some(function(y){ return y.chave === k; })) G.p.pessoas.push(x);
      if(!e.target.checked) G.p.pessoas = G.p.pessoas.filter(function(y){ return y.chave !== k || y.chave === 't'; });
      desenharArquivos(); salvar();
    });
    $('cpOutraAdd').onclick = function(){
      var n = $('cpOutraNome').value.trim().replace(/\s+/g, ' '), par = $('cpOutraPar').value.trim();
      if(n.split(' ').length < 2){ estado('Escreva o nome completo da outra pessoa.', true); return; }
      var k = 'o:' + Date.now().toString(36);
      var x = { chave: k, pessoa_id: null, nome: n.slice(0, 120), parentesco: par.slice(0, 60) || 'outra pessoa', outra: true };
      G.p.pessoasTodas.push(x); G.p.pessoas.push(x); $('cpOutraNome').value = ''; $('cpOutraPar').value = '';
      desenharPessoas(); desenharArquivos(); salvar();
    };
    var zona = $('cpZona');
    zona.addEventListener('click', function(){ $('cpInput').click(); });
    zona.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); $('cpInput').click(); } });
    $('cpInput').addEventListener('change', function(){ adicionar([].slice.call(this.files || [])); this.value = ''; });
    ['dragenter', 'dragover'].forEach(function(ev){ zona.addEventListener(ev, function(e){ e.preventDefault(); zona.classList.add('sobre'); }); });
    ['dragleave', 'drop'].forEach(function(ev){ zona.addEventListener(ev, function(){ zona.classList.remove('sobre'); }); });
    zona.addEventListener('drop', function(e){ e.preventDefault(); adicionar([].slice.call((e.dataTransfer && e.dataTransfer.files) || [])); });
    m.addEventListener('paste', function(e){
      if(!G.p || !G.p.id) return;
      var fs = [].slice.call((e.clipboardData && e.clipboardData.files) || []); if(!fs.length) return;
      e.preventDefault(); adicionar(fs);
    });
    $('cpArqs').addEventListener('change', function(e){
      var linha = e.target.closest('[data-cp-arq]'); if(!linha) return;
      var a = G.p.arquivos.filter(function(x){ return x.id === linha.getAttribute('data-cp-arq'); })[0]; if(!a) return;
      if(e.target.name === 'dono') a.dono_chave = e.target.value || null;
      if(e.target.name === 'tipo') a.tipo_doc = e.target.value || null;
      linha.classList.toggle('sem-dono', !a.dono_chave);
      marcarArquivo(a);
    });
    $('cpArqs').addEventListener('click', function(e){
      var b = e.target.closest('[data-cp-tirar]'); if(!b) return;
      var id = b.getAttribute('data-cp-tirar');
      Promise.resolve(sb().rpc('chat_pacote_arquivo_tirar', { p_arquivo: id })).then(function(r){
        if(r.error){ estado('Não foi possível tirar o arquivo: ' + erroTxt(r.error), true); return; }
        G.p.arquivos = G.p.arquivos.filter(function(x){ return x.id !== id; }); desenharArquivos(); estadoSalvo();
      });
    });
    $('cpObs').addEventListener('input', function(){ G.p.observacao = this.value; clearTimeout(G.obsT); G.obsT = setTimeout(salvar, 700); });
    $('cpFechar').onclick = fechar;
    $('cpEnviar').onclick = enviar;
    return m;
  }
  function estado(t, erro){ var e = $('cpEstado'); if(!e) return; e.textContent = t || ''; e.classList.toggle('erro', !!erro); }
  function estadoSalvo(){ estado(G.p && G.p.id ? 'Rascunho salvo às ' + hora(new Date()) + '.' : ''); conferir(); }
  function fechar(){ var m = $('cpModal'); if(m) m.classList.remove('aberto'); atualizarBotao(); }
  function mostrar(id, sim){ var e = $(id); if(!e) return; if(sim === !e.hidden) return; if(window.sagaRecolher && !reduzido()) window.sagaRecolher(e, !sim); else e.hidden = !sim; }

  async function abrir(){
    var c = conversa(); if(!c) return;
    var m = modal();
    G.p = { id: null, conversa_id: c.id, pessoa_id: null, cliente: null, processo_id: null, pessoas: [], pessoasTodas: [], arquivos: [], observacao: '' };
    $('cpBusca').value = ''; $('cpLista').innerHTML = ''; $('cpEscolhido').hidden = true; $('cpBuscaBloco').hidden = false;
    ['cpPassoProc', 'cpPassoPessoas', 'cpPassoArqs', 'cpPassoObs'].forEach(function(id){ $(id).hidden = true; });
    $('cpObs').value = ''; $('cpArqs').innerHTML = ''; estado('');
    m.classList.toggle('sem-movimento', reduzido());
    requestAnimationFrame(function(){ m.classList.add('aberto'); setTimeout(function(){ try{ $('cpBusca').focus(); }catch(e){} }, 80); });
    // rascunho guardado volta como estava
    var r = await sb().rpc('chat_pacote_meu_rascunho', { p_conversa: c.id, p_completo: true });
    if(r.error){ estado('Não foi possível ler o seu rascunho: ' + erroTxt(r.error), true); return; }
    var d = r.data;
    if(d && d.id){
      Object.assign(G.p, { id: d.id, pessoa_id: d.pessoa_id, processo_id: d.processo_id || null, pessoas: d.pessoas || [], observacao: d.observacao || '',
        arquivos: (d.arquivos || []).map(function(a){ return { id: a.id, nome: a.nome_arquivo, tamanho: a.tamanho_bytes, dono_chave: a.dono_chave, tipo_doc: a.tipo_doc }; }) });
      $('cpObs').value = G.p.observacao;
      await escolherCliente({ id: d.pessoa_id, nome: d.cliente, codigo: d.cliente_codigo }, d.processo_id || '', true);
      estado('Rascunho de ' + hora(d.atualizado_em) + ' aberto de novo.');
    }
  }
  async function buscar(){
    var t = $('cpBusca').value.trim(), n = ++G.busca, lista = $('cpLista');
    if(t.length < 2){ lista.innerHTML = ''; return; }
    lista.innerHTML = '<div class="cp-vazio">Procurando…</div>';
    try{
      var r = await sb().rpc('busca_global', { p_termo: t }); if(n !== G.busca) return;
      if(r.error) throw r.error;
      var d = r.data || {}, pes = (d.pessoas || []).slice(0, 12), pro = (d.processos || []).filter(function(p){ return p.pessoa_id; }).slice(0, 8);
      var h = pes.map(function(p){ return '<button type="button" data-pes="' + esc(p.id) + '" data-nome="' + esc(p.nome_completo || '') + '" data-codigo="' + esc(p.codigo || '') + '"><span>' + esc(p.nome_completo || '(sem nome)') + '</span><small>' + esc(p.codigo || '') + '</small></button>'; }).join('')
        + pro.map(function(p){ return '<button type="button" data-proc="' + esc(p.id) + '" data-pes="' + esc(p.pessoa_id) + '" data-nome="' + esc((p.pessoa && p.pessoa.nome_completo) || '') + '"><span>' + esc((p.pessoa && p.pessoa.nome_completo) || 'Processo') + '</span><small>' + esc(p.codigo || cnj(p.numero_processo_cnj) || '') + '</small></button>'; }).join('');
      lista.innerHTML = h || '<div class="cp-vazio">Nenhum cliente encontrado para "' + esc(t) + '". Só dá para encaminhar de quem já tem ficha: cadastre antes pela Captação (Novo).</div>';
    }catch(e){ if(n === G.busca) lista.innerHTML = '<div class="cp-vazio" style="color:#dc2626">Não foi possível buscar: ' + esc(erroTxt(e)) + '</div>'; }
  }
  async function escolherCliente(p, procId, deRascunho){
    if(!deRascunho && G.p.pessoa_id && G.p.pessoa_id !== p.id && G.p.arquivos.length){ estado('Este rascunho já tem arquivos de outro cliente: envie ou tire os arquivos antes de trocar.', true); return; }
    G.p.pessoa_id = p.id; G.p.cliente = p;
    $('cpBuscaBloco').hidden = true; $('cpLista').innerHTML = '';
    var ch = $('cpEscolhido'); ch.hidden = false;
    ch.innerHTML = '<b>' + esc(p.nome || 'Cliente') + (p.codigo ? ' · ' + esc(p.codigo) : '') + '</b><button type="button" id="cpTrocar">Trocar cliente</button>';
    $('cpTrocar').onclick = function(){ if(G.p.arquivos.length){ estado('Tire os arquivos antes de trocar o cliente (eles foram marcados para este).', true); return; } ch.hidden = true; $('cpBuscaBloco').hidden = false; $('cpBusca').focus(); };
    $('cpProcs').innerHTML = '<div class="cp-vazio">Carregando os processos…</div>'; mostrar('cpPassoProc', true);
    var r = await sb().rpc('chat_pacote_opcoes', { p_pessoa: p.id });
    if(r.error){ $('cpProcs').innerHTML = '<div class="cp-vazio" style="color:#dc2626">Não foi possível carregar os processos: ' + esc(erroTxt(r.error)) + '</div>'; return; }
    var d = r.data || {}; G.p.opcoes = d;
    if(!p.codigo && d.codigo){ p.codigo = d.codigo; ch.querySelector('b').textContent = (p.nome || d.nome || '') + ' · ' + d.codigo; }
    var procs = d.processos || [];
    if(procId === undefined || procId === null) procId = procs.length === 1 ? procs[0].id : (G.p.processo_id || '');
    if(procId && !procs.some(function(x){ return x.id === procId; })) procId = '';
    G.p.processo_id = procId || null;
    $('cpProcs').innerHTML = procs.map(function(x){
      return '<label><input type="radio" name="cpProc" value="' + esc(x.id) + '"' + (x.id === procId ? ' checked' : '') + '><span>' + esc([x.codigo, x.tese].filter(Boolean).join(' · ')) + '<small>' + esc([x.fase, x.etapa, x.numero ? cnj(x.numero) : ''].filter(Boolean).join(' · ')) + '</small></span></label>';
    }).join('') + '<label><input type="radio" name="cpProc" value=""' + (!procId ? ' checked' : '') + '><span>Documentos pessoais<small>vale para todos os processos do cliente (RG, CPF, comprovante...)</small></span></label>';
    await carregarPessoas();
    mostrar('cpPassoPessoas', true); mostrar('cpPassoArqs', true); mostrar('cpPassoObs', true);
    if(!deRascunho) await salvar(); else { desenharArquivos(); conferir(); }
  }
  async function carregarPessoas(){
    var d = G.p.opcoes || {}, base = [{ chave: 't', pessoa_id: G.p.pessoa_id, nome: (G.p.cliente && G.p.cliente.nome) || d.nome || 'Titular', parentesco: 'titular' }];
    var partes = (d.partes || []).filter(function(x){ return !G.p.processo_id || x.processo_id === G.p.processo_id; });
    var vistos = {};
    partes.forEach(function(x){ if(vistos[x.pessoa_id] || x.pessoa_id === G.p.pessoa_id) return; vistos[x.pessoa_id] = 1;
      base.push({ chave: 'p:' + x.pessoa_id, pessoa_id: x.pessoa_id, nome: x.nome, parentesco: x.papel || 'parte' }); });
    (G.p.pessoas || []).forEach(function(x){ if(x.outra || /^o:/.test(x.chave)) base.push(x); });
    G.p.pessoasTodas = base;
    if(!G.p.pessoas.some(function(x){ return x.chave === 't'; })) G.p.pessoas.unshift(base[0]);
    G.p.pessoas = G.p.pessoas.filter(function(x){ return base.some(function(y){ return y.chave === x.chave; }); });
    desenharPessoas(); desenharArquivos();
  }
  function desenharPessoas(){
    var marc = {}; G.p.pessoas.forEach(function(x){ marc[x.chave] = 1; });
    $('cpPessoas').innerHTML = G.p.pessoasTodas.map(function(x){
      return '<label><input type="checkbox" value="' + esc(x.chave) + '"' + (marc[x.chave] ? ' checked' : '') + (x.chave === 't' ? ' disabled' : '') + '><span>' + esc(x.nome)
        + '<small>' + esc(x.chave === 't' ? 'titular (sempre)' : (x.outra ? x.parentesco + ' · anotação para a Renata, não cadastrada' : x.parentesco + ' · já é parte do processo')) + '</small></span></label>';
    }).join('');
  }
  function opcoesDono(sel){
    return '<option value="">De quem é?</option>' + G.p.pessoas.map(function(x){ return '<option value="' + esc(x.chave) + '"' + (x.chave === sel ? ' selected' : '') + '>' + esc(x.nome + (x.chave === 't' ? ' (titular)' : ' (' + x.parentesco + ')')) + '</option>'; }).join('');
  }
  function opcoesTipo(sel){ return '<option value="">Tipo (opcional)</option>' + TIPOS_DOC.map(function(t){ return '<option' + (t === sel ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join(''); }
  function desenharArquivos(){
    var el = $('cpArqs'); if(!el || !G.p) return;
    if(G.p.pessoas.length === 1) G.p.arquivos.forEach(function(a){ if(!a.dono_chave && a.id){ a.dono_chave = 't'; marcarArquivo(a); } });
    el.innerHTML = G.p.arquivos.map(function(a){
      if(a.subindo) return '<div class="cp-arq"><div class="cp-nome">' + esc(a.nome) + '<small>' + esc(tam(a.tamanho)) + '</small></div><div class="cp-subindo">Enviando…</div></div>';
      return '<div class="cp-arq' + (a.dono_chave ? '' : ' sem-dono') + '" data-cp-arq="' + esc(a.id) + '"><div class="cp-nome" title="' + esc(a.nome) + '">' + esc(a.nome) + '<small>' + esc(tam(a.tamanho)) + '</small></div>'
        + '<select name="dono" aria-label="De quem é">' + opcoesDono(a.dono_chave) + '</select>'
        + '<select name="tipo" aria-label="Tipo do documento">' + opcoesTipo(a.tipo_doc) + '</select>'
        + '<button type="button" data-cp-tirar="' + esc(a.id) + '" title="Tirar este arquivo da pasta">✕</button></div>';
    }).join('');
    conferir();
  }
  function conferir(){
    var b = $('cpEnviar'); if(!b || !G.p) return;
    var semDono = G.p.arquivos.filter(function(a){ return !a.subindo && !a.dono_chave; }).length, subindo = G.p.arquivos.some(function(a){ return a.subindo; });
    var ok = !!(G.p.id && G.p.pessoa_id && G.p.arquivos.length && !semDono && !subindo);
    b.disabled = !ok;
    b.textContent = G.p.arquivos.length ? 'Enviar ao grupo (' + G.p.arquivos.length + (G.p.arquivos.length === 1 ? ' arquivo)' : ' arquivos)') : 'Enviar ao grupo';
    if(semDono && !$('cpEstado').classList.contains('erro')) estado(semDono + (semDono === 1 ? ' arquivo ainda sem dono' : ' arquivos ainda sem dono') + ': diga de quem é cada um.');
  }
  function salvar(){
    if(!G.p || !G.p.pessoa_id) return Promise.resolve();
    var corpo = { p_id: G.p.id, p_conversa: G.p.conversa_id, p_pessoa: G.p.pessoa_id, p_processo: G.p.processo_id,
      p_pessoas: G.p.pessoas.map(function(x){ return { chave: x.chave, pessoa_id: x.pessoa_id || null, nome: x.nome, parentesco: x.parentesco || null }; }),
      p_observacao: (G.p.observacao || '').slice(0, 1500) };
    G.salvando = Promise.resolve(G.salvando).then(function(){ return sb().rpc('chat_pacote_salvar', corpo); }).then(function(r){
      if(r.error){ estado('Não foi possível salvar o rascunho: ' + erroTxt(r.error), true); return; }
      if(r.data && r.data.id) G.p.id = r.data.id; estadoSalvo();
    });
    return G.salvando;
  }
  function marcarArquivo(a){
    Promise.resolve(sb().rpc('chat_pacote_arquivo_marcar', { p_arquivo: a.id, p_dono: a.dono_chave || null, p_tipo: a.tipo_doc || null })).then(function(r){
      if(r.error) estado('Não foi possível marcar o arquivo: ' + erroTxt(r.error), true); else estadoSalvo();
    });
  }
  async function adicionar(fs){
    if(!fs.length || !G.p) return;
    if(!G.p.pessoa_id){ estado('Escolha o cliente antes de anexar.', true); return; }
    if(!G.p.id) await salvar();
    if(!G.p.id) return;
    var cabem = MAX_ARQ - G.p.arquivos.length;
    if(fs.length > cabem){ estado('Cabem no máximo ' + MAX_ARQ + ' arquivos por pasta: ' + (fs.length - cabem) + ' ficaram de fora.', true); fs = fs.slice(0, Math.max(0, cabem)); }
    for(var i = 0; i < fs.length; i++){
      var f = fs[i];
      if(f.size > MAX_MB * 1048576){ estado('"' + f.name + '" passa de ' + MAX_MB + ' MB e ficou de fora.', true); continue; }
      var nome = f.name && f.name !== 'image.png' ? f.name : 'foto_' + new Date().toISOString().slice(0, 19).replace(/[-:T]/g, '') + '.' + ((f.type || '').split('/')[1] || 'jpg');
      var tmp = { id: 'sub-' + i + '-' + Date.now(), nome: nome, tamanho: f.size, subindo: true };
      G.p.arquivos.push(tmp); desenharArquivos();
      var caminho = G.p.conversa_id + '/pacotes/' + G.p.id + '/' + Date.now() + '_' + nomeSeguro(nome);
      var up = await sb().storage.from('chat-anexos').upload(caminho, f, { contentType: f.type || 'application/octet-stream', upsert: false }).catch(function(e){ return { error: e }; });
      if(up.error){ G.p.arquivos = G.p.arquivos.filter(function(x){ return x !== tmp; }); desenharArquivos(); estado('Não foi possível enviar "' + nome + '": ' + erroTxt(up.error), true); continue; }
      var r = await sb().rpc('chat_pacote_arquivo_registrar', { p_pacote: G.p.id, p_caminho: caminho, p_nome: nome.slice(0, 180), p_tipo_mime: f.type || null, p_tamanho: f.size,
        p_dono: G.p.pessoas.length === 1 ? 't' : null });
      if(r.error){
        await sb().storage.from('chat-anexos').remove([caminho]).catch(function(){});
        G.p.arquivos = G.p.arquivos.filter(function(x){ return x !== tmp; }); desenharArquivos(); estado('Não foi possível registrar "' + nome + '": ' + erroTxt(r.error), true); continue;
      }
      Object.assign(tmp, { id: r.data.id, subindo: false, dono_chave: r.data.dono_chave || null });
      desenharArquivos();
    }
    estadoSalvo();
  }
  async function enviar(){
    var b = $('cpEnviar'); if(b.disabled) return;
    b.disabled = true; b.textContent = 'Enviando…';
    await Promise.resolve(G.salvando);
    var r = await sb().rpc('chat_pacote_enviar', { p_pacote: G.p.id });
    if(r.error){ estado('Não foi possível enviar ao grupo: ' + erroTxt(r.error), true); conferir(); return; }
    var c = G.p.conversa_id;
    fechar();
    await carregar(c);
    if(G.cfg.aoEnviar) try{ G.cfg.aoEnviar(r.data); }catch(e){}
  }
  return { ligar: ligar, atualizarBotao: atualizarBotao, carregar: carregar, cartao: cartao, abrir: abrir, css: css, TIPOS_DOC: TIPOS_DOC };
})();
