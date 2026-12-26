/* SAGA · Chat como o WhatsApp (08/12/2026, Dr. Victor pelo Diário 6; bloco 580)
   - Clique direito numa mensagem (no celular: tocar e segurar) abre o menu: reações rápidas, Responder,
     Copiar texto, Editar (a minha) e Excluir (só o administrador).
   - RESPONDER: a resposta leva a mensagem citada (chat_mensagens.responde_a); clicar na citação
     leva até a original e a destaca por um instante. Responde em texto ou em ÁUDIO.
   - REAGIR: uma reação por pessoa por mensagem (chat_reagir; tocar de novo tira), contagem embaixo
     da mensagem e quem reagiu à vista (passar o mouse ou tocar na contagem).
   - ÁUDIO: gravado no navegador (MediaRecorder), ouvir antes de mandar, cancelar; vai como anexo
     para o lugar privado chat-anexos (até 5 min e 10 MB), com a duração em chat_anexos.duracao_seg.
   Usa as globais da tela do Chat (state, _sb, showToast, esc, appendMensagem...). Texto de fora
   sempre pelo sagaEsc. Sem o bloco 580 no banco a tela continua como antes (SagaChatConversa.ligado=false).
   PARTE 2 (08/12/2026, Dr. Victor pelo Diário 6; bloco 586): SETINHA ▾ dentro de cada mensagem (como no WhatsApp;
   no computador aparece ao passar o mouse ou com o foco do teclado, no celular fica sempre à vista) abre o mesmo menu;
   FAVORITAR (estrela; cada pessoa as suas: chat_favoritar/chat_favoritas; botão "Favoritas" no alto da conversa mostra
   só as marcadas) e ENCAMINHAR o texto e os arquivos (cópia) para outra conversa do SAGA (chat_mensagens.encaminhada_de; selo "Encaminhada").
   Sem o bloco 586 no banco, Favoritar e Encaminhar somem sozinhos e o resto continua. */
(function () {
  'use strict';
  var RAPIDAS = ['👍', '😀', '❤️', '😂', '🙏'];
  var MAIS = ['👍', '👎', '👏', '🙌', '🙏', '💪', '🤝', '👌', '✌️', '🤞',
    '😀', '😁', '😂', '🤣', '😊', '😉', '😍', '🥰', '😘', '😎',
    '🤔', '😮', '😯', '😢', '😭', '😡', '😬', '🙄', '😴', '🤗',
    '❤️', '💙', '💚', '💛', '🔥', '⭐', '✅', '❌', '⚠️', '🎉',
    '📌', '📎', '📄', '⚖️', '💰', '📅', '⏰', '👀', '💯', '🚀'];
  var LIMITE_SEG = 300, LIMITE_BYTES = 10 * 1024 * 1024;
  var S = { ligado: true, reacoes: {}, respondendo: null, canal: null, convId: null, gravacao: null, favOk: true, encOk: true, favs: {}, soFavs: false };

  function E(t) { return window.sagaEsc ? window.sagaEsc(t) : String(t == null ? '' : t).replace(/[&<>"'`]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function reduzido() { try { return localStorage.getItem('saga-movimento') === 'reduzido' || matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function erroTxt(e) { return (window.sagaErroBanco ? window.sagaErroBanco(e) : (e && e.message)) || String(e); }
  function toast(t, tipo) { if (window.showToast) window.showToast(t, tipo); }
  function eu() { return window.state && state.meuInternoId; }
  function nomeDe(id) { return (window.state && state.usuarios && state.usuarios[id]) || (window.sagaNomePessoa && window.sagaNomePessoa(id)) || 'Alguém'; }
  function primeiro(id) { return id === eu() ? 'Você' : String(nomeDe(id)).split(' ')[0]; }
  function acharMsg(id) { return (window.state && state.mensagens || []).find(function (m) { return m.id === id; }); }
  function fmtDur(s) { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function ehAudio(a) { return /^audio\//i.test((a && a.tipo_mime) || '') || /\.(webm|ogg|oga|m4a|mp3|wav|aac)$/i.test((a && a.nome_arquivo) || '') && /^Áudio /.test((a && a.nome_arquivo) || ''); }
  function textoPuro(m) {
    var t = m && m.conteudo ? (window.textoSemTokens ? textoSemTokens(m.conteudo) : m.conteudo) : '';
    return String(t || '').replace(/\s+/g, ' ').trim();
  }
  function resumoMsg(m) {
    var t = textoPuro(m);
    if (t) return t.length > 110 ? t.slice(0, 107) + '…' : t;
    var an = (m && m.anexos) || [];
    if (an.some(ehAudio)) { var a = an.filter(ehAudio)[0]; return '🎤 Áudio' + (a.duracao_seg ? ' (' + fmtDur(a.duracao_seg) + ')' : ''); }
    if (an.length) return '📎 ' + (an[0].nome_arquivo || 'Arquivo');
    return 'Mensagem';
  }

  /* ---------- estilos (só variáveis do tema) ---------- */
  var css = [
    '.cc-cita{display:block;width:100%;text-align:left;border:0;border-left:3px solid var(--gold);background:color-mix(in srgb,var(--text) 6%,transparent);border-radius:8px;padding:6px 10px;margin:0 0 6px;cursor:pointer;font:inherit;color:inherit;max-width:100%}',
    '.cc-cita:hover{background:color-mix(in srgb,var(--gold) 12%,transparent)}',
    '.cc-cita-autor{display:block;font-size:11px;font-weight:600;color:var(--gold-light)}',
    '.cc-cita-texto{display:block;font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:min(420px,58vw)}',
    '.bloco-mensagem.cc-destaque{border-radius:14px;animation:ccAcende 1.6s cubic-bezier(.22,.78,.25,1) 1}',
    '@keyframes ccAcende{0%{background:color-mix(in srgb,var(--gold) 0%,transparent)}20%{background:color-mix(in srgb,var(--gold) 22%,transparent)}100%{background:color-mix(in srgb,var(--gold) 0%,transparent)}}',
    '.cc-reacoes{display:flex;flex-wrap:wrap;gap:4px;margin-top:-6px;position:relative;z-index:2;padding-left:6px}',
    '.bloco-mensagem.minha .cc-reacoes{justify-content:flex-end;padding:0 6px 0 0}',
    '.cc-chip{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 8px;border-radius:999px;border:1px solid var(--border-soft);background:var(--panel-solid);color:var(--text);font-size:12px;cursor:pointer;line-height:1;box-shadow:0 1px 3px color-mix(in srgb,#000 18%,transparent);transition:transform .2s cubic-bezier(.22,.78,.25,1),border-color .2s}',
    '.cc-chip b{font-weight:500;font-size:11px;color:var(--muted)}',
    '.cc-chip.minha{border-color:var(--gold);background:color-mix(in srgb,var(--gold) 16%,var(--panel-solid))}',
    '.cc-chip.cc-novo{animation:ccPop .32s cubic-bezier(.22,.78,.25,1) 1}',
    '@keyframes ccPop{0%{transform:scale(.4);opacity:0}70%{transform:scale(1.12);opacity:1}100%{transform:scale(1)}}',
    '.cc-acoes{position:absolute;top:2px;display:flex;gap:2px;padding:3px;border-radius:999px;background:var(--panel-solid);border:1px solid var(--border-soft);opacity:0;visibility:hidden;transition:opacity .18s,visibility .18s;z-index:20}',
    '.bloco-mensagem:not(.minha) .cc-acoes{left:calc(100% + 6px)}',
    '.bloco-mensagem.minha .cc-acoes{right:calc(100% + 6px)}',
    '.bloco-mensagem:hover .cc-acoes,.cc-acoes:focus-within{opacity:1;visibility:visible}',
    '.cc-acoes button{width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--muted);cursor:pointer;font-size:14px}',
    '.cc-acoes button:hover{color:var(--text);background:color-mix(in srgb,var(--gold) 15%,transparent)}',
    '@media (hover:none),(max-width:760px){.cc-acoes{display:none}}',
    /* setinha dentro da mensagem, estrela, encaminhada (bloco 586) */
    '.cc-ancora{position:relative;min-width:0}',
    '.cc-ancora > .bolha-mensagem{padding-right:32px}',
    '.cc-ancora > .cp-cartao .cp-c-tit{padding-right:26px}',
    '.cc-seta{position:absolute;top:5px;right:5px;width:26px;height:22px;border:0;border-radius:999px;display:flex;align-items:center;justify-content:center;color:var(--muted);background:color-mix(in srgb,var(--panel-solid) 82%,transparent);opacity:0;transition:opacity .18s cubic-bezier(.22,.78,.25,1),color .18s;z-index:3;cursor:pointer;padding:0!important;min-height:0!important;box-shadow:none!important}',
    '.cc-seta:hover,.cc-seta.aberta{color:var(--text)}',
    '.bloco-mensagem:hover .cc-seta,.cc-seta:focus-visible,.cc-seta.aberta{opacity:1}',
    '@media (hover:none),(max-width:760px){.cc-seta{opacity:.9}}',
    '.cc-estrela{display:inline-flex;vertical-align:-2px;margin-left:6px;color:var(--gold)}',
    '.cc-estrela[hidden]{display:none}',
    '.cc-encam{display:flex;align-items:center;gap:5px;font-size:11px;font-style:italic;color:var(--muted);margin:0 0 4px}',
    '#mensagensScroll.cc-so-favs .bloco-mensagem:not(:has(.cc-estrela:not([hidden]))){display:none}',
    '#mensagensScroll.cc-so-favs .separador-data{display:none}',
    '.cc-btn-favs{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px!important;border-radius:999px;color:var(--muted);font-size:12px;cursor:pointer}',
    '.cc-btn-favs.active{color:var(--text)}',
    '.cc-btn-favs[hidden]{display:none!important}',
    '@media (max-width:760px){.cc-btn-favs span{display:none}.cc-btn-favs{padding:0 8px!important;min-width:40px;height:40px;justify-content:center}}',
    '.cc-fav-faixa{display:flex;align-items:center;gap:10px;justify-content:space-between;margin:0 12px 6px;padding:8px 12px;border-radius:12px;font-size:12px;color:var(--text);background:color-mix(in srgb,var(--gold) 10%,var(--panel-solid));border:1px solid var(--border-soft)}',
    '.cc-fwd-busca{width:100%;margin:4px 0 6px}',
    '.cc-fwd-lista{max-height:min(320px,50vh);overflow-y:auto;overscroll-behavior:contain}',
    '.cc-fwd-vazio{padding:10px 12px;font-size:12px;color:var(--muted)}',
    /* menu do clique direito */
    '.cc-menu{position:fixed;z-index:9500;min-width:220px;max-width:calc(100vw - 24px);background:var(--panel-solid);border:1px solid var(--border-soft);border-radius:14px;box-shadow:var(--shadow,0 10px 30px rgba(0,0,0,.35));padding:6px;opacity:0;transform:scale(.96) translateY(-4px);transform-origin:var(--cc-origem,top left);transition:opacity .22s cubic-bezier(.22,.78,.25,1),transform .22s cubic-bezier(.22,.78,.25,1)}',
    '.cc-menu.aberto{opacity:1;transform:none}',
    '.cc-emojis{display:flex;gap:2px;padding:4px 4px 8px;border-bottom:1px solid var(--border-soft);margin-bottom:4px}',
    '.cc-emojis button{width:38px;height:38px;border-radius:50%;font-size:21px;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .18s cubic-bezier(.22,.78,.25,1),background .18s}',
    '.cc-emojis button:hover{transform:scale(1.18);background:color-mix(in srgb,var(--gold) 12%,transparent)}',
    '.cc-emojis button.minha{background:color-mix(in srgb,var(--gold) 22%,transparent);box-shadow:inset 0 0 0 1px var(--gold)}',
    '.cc-emojis .cc-mais{font-size:18px;color:var(--muted);border:1px dashed var(--border-soft)}',
    '.cc-menu button{border:0;box-shadow:none}',
    '.cc-acoes button,.cc-emojis button,.cc-grade button,.cc-respondendo button,.cc-audio .cc-play,.cc-btn-mic{padding:0!important;min-height:0}',
    '.cc-chip{padding:0 8px!important}.cc-cita{padding:6px 10px!important;border-radius:8px!important;justify-content:flex-start!important;align-items:stretch;flex-direction:column}',
    '.cc-menu .cc-item,.cc-menu .cc-item.cc-perigo{padding:9px 12px!important;font-size:13px!important;font-weight:400!important;letter-spacing:normal!important}.cc-quem-linha button{padding:4px 8px!important}',
    '.cc-acoes svg,.cc-item svg,.cc-btn-mic svg,.cc-play svg{flex:0 0 auto}',
    '.cc-item{display:flex!important;align-items:center;justify-content:flex-start!important;gap:10px;width:100%;text-align:left;border-radius:9px!important;padding:9px 12px;border-radius:9px;font-size:13px;color:var(--text);cursor:pointer;min-height:36px}',
    '.cc-item:hover,.cc-item:focus-visible{background:color-mix(in srgb,var(--gold) 12%,transparent)}',
    '.cc-item svg{flex:0 0 auto;color:var(--muted)}',
    '.cc-item.cc-perigo,.cc-item.cc-perigo svg{color:var(--danger)}',
    '.cc-grade{display:grid;grid-template-columns:repeat(10,1fr);gap:2px;padding:4px}',
    '.cc-grade button{height:34px;border-radius:8px;font-size:19px;cursor:pointer}',
    '.cc-grade button:hover{background:color-mix(in srgb,var(--gold) 14%,transparent)}',
    '.cc-quem{padding:4px}',
    '.cc-quem-tit{font-size:11px;color:var(--muted);padding:4px 8px 6px}',
    '.cc-quem-linha{display:flex;align-items:center;gap:10px;padding:7px 8px;border-radius:8px;font-size:13px;color:var(--text)}',
    '.cc-quem-linha span:first-child{font-size:18px;width:24px;text-align:center}',
    '.cc-quem-linha button{margin-left:auto;font-size:11px;color:var(--muted);cursor:pointer;padding:4px 8px;border-radius:999px}',
    '.cc-quem-linha button:hover{color:var(--text);background:color-mix(in srgb,var(--gold) 12%,transparent)}',
    '@media (max-width:760px){.cc-menu{left:12px!important;right:12px;top:auto!important;bottom:calc(12px + env(safe-area-inset-bottom,0px));transform:translateY(16px);transform-origin:bottom center}.cc-menu.aberto{transform:none}.cc-emojis{justify-content:space-between}.cc-emojis button{width:44px;height:44px}.cc-item{min-height:44px}.cc-grade{grid-template-columns:repeat(8,1fr)}.cc-grade button{height:42px}.cc-seta{width:32px;height:28px;top:3px;right:3px}.cc-seta::after{content:"";position:absolute;inset:-6px -4px}div.cc-respondendo button{width:40px;height:40px}div.cc-audio .cc-play{width:40px;height:40px}}',
    /* respondendo (acima do campo) */
    '.cc-respondendo{display:flex;align-items:center;gap:10px;border-left:3px solid var(--gold);background:color-mix(in srgb,var(--text) 5%,transparent);border-radius:10px;padding:7px 8px 7px 12px;margin-bottom:10px}',
    '.cc-respondendo .cc-r-txt{flex:1;min-width:0}',
    '.cc-respondendo .cc-r-tit{font-size:11px;font-weight:600;color:var(--gold-light)}',
    '.cc-respondendo .cc-r-trecho{font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.cc-respondendo button{width:30px;height:30px;border-radius:50%;color:var(--muted);cursor:pointer;flex:0 0 auto}',
    '.cc-respondendo button:hover{color:var(--text);background:color-mix(in srgb,var(--gold) 12%,transparent)}',
    /* áudio */
    '.cc-btn-mic{width:38px;height:38px;border-radius:10px;flex:0 0 auto;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--text);border:1px solid var(--border-soft)}',
    '.cc-btn-mic:hover{background:color-mix(in srgb,var(--gold) 14%,transparent)}',
    '#linhaEnvio.cc-vazio #btnEnviarMsg{display:none}',
    '#linhaEnvio:not(.cc-vazio) .cc-btn-mic{display:none}',
    '.cc-gravador{display:flex;align-items:center;gap:10px;min-height:42px}',
    '.cc-gravador .cc-ponto{width:10px;height:10px;border-radius:50%;background:var(--danger);animation:ccPisca 1.2s ease-in-out infinite}',
    '@keyframes ccPisca{50%{opacity:.25}}',
    '.cc-gravador .cc-tempo{font-variant-numeric:lining-nums tabular-nums;font-size:13px;color:var(--text);min-width:42px}',
    '.cc-gravador .cc-nivel{flex:1;height:26px;display:flex;align-items:center;gap:2px;overflow:hidden}',
    '.cc-gravador .cc-nivel i{display:block;width:3px;border-radius:2px;background:var(--gold);opacity:.8;flex:0 0 auto}',
    '.cc-gravador .cc-limite{font-size:11px;color:var(--muted)}',
    '.cc-gravador button{height:38px;min-width:38px;padding:0 12px;border-radius:999px;display:flex;align-items:center;gap:6px;cursor:pointer;font-size:12.5px;color:var(--text)}',
    '.cc-gravador button.cc-descartar{color:var(--danger)}',
    '.cc-gravador button.cc-enviar{background:linear-gradient(135deg,var(--gold-light),var(--gold));color:var(--t-letra-botao,#111);font-weight:500}',
    '.cc-gravador button:hover{background:color-mix(in srgb,var(--gold) 14%,transparent)}',
    '.cc-gravador button.cc-enviar:hover{filter:brightness(1.06)}',
    '.cc-audio{display:flex;align-items:center;gap:10px;min-width:220px;max-width:300px;padding:8px 12px;border-radius:14px;border:1px solid var(--border-soft);background:color-mix(in srgb,var(--text) 4%,transparent)}',
    '.cc-gravador .cc-audio{flex:1;max-width:none}',
    '.cc-audio .cc-play{width:34px;height:34px;border-radius:50%;flex:0 0 auto;display:flex;align-items:center;justify-content:center;cursor:pointer;background:color-mix(in srgb,var(--gold) 20%,transparent);color:var(--text)}',
    '.cc-audio .cc-barra{flex:1;height:6px;border-radius:999px;background:color-mix(in srgb,var(--text) 12%,transparent);position:relative;cursor:pointer;touch-action:none}',
    '.cc-audio .cc-barra i{position:absolute;left:0;top:0;bottom:0;border-radius:999px;background:var(--gold);width:0}',
    '.cc-audio .cc-dur{font-size:11px;color:var(--muted);font-variant-numeric:lining-nums tabular-nums;min-width:34px;text-align:right}',
    '.cc-audio.erro{border-color:var(--danger)}',
    '@media (max-width:760px){.cc-btn-mic,.cc-gravador button{min-height:40px;min-width:40px}.cc-audio{min-width:200px}}',
    '@media (prefers-reduced-motion:reduce){.bloco-mensagem.cc-destaque,.cc-chip.cc-novo,.cc-gravador .cc-ponto{animation:none}}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'ccEstilo'; st.textContent = css; document.head.appendChild(st);

  var IC = {
    seta: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    estrela: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    estrelaCheia: '<svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" fill="currentColor"/></svg>',
    encaminhar: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 5l6 6-6 6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 11H10a6 6 0 00-6 6v2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    responder: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 14L4 9l5-5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 9h10.5A5.5 5.5 0 0120 14.5v0A5.5 5.5 0 0114.5 20H11" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    copiar: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="9" y="9" width="12" height="12" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M5 15V5a2 2 0 012-2h8" stroke="currentColor" stroke-width="1.8"/></svg>',
    editar: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" stroke-width="1.8"/></svg>',
    excluir: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><polyline points="3 6 5 6 21 6" stroke="currentColor" stroke-width="1.8"/><path d="M19 6l-1 14H6L5 6M8 6V4h8v2" stroke="currentColor" stroke-width="1.8"/></svg>',
    reagir: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 14.5s1.3 2 3.5 2 3.5-2 3.5-2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="9" cy="10" r="1.1" fill="currentColor"/><circle cx="15" cy="10" r="1.1" fill="currentColor"/></svg>',
    mais: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    fechar: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    mic: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" stroke-width="1.8"/><path d="M5 11a7 7 0 0014 0M12 18v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    parar: '<svg width="14" height="14" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>',
    play: '<svg width="14" height="14" viewBox="0 0 24 24"><path d="M7 5l12 7-12 7z" fill="currentColor"/></svg>',
    pausa: '<svg width="14" height="14" viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>',
    enviar: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M3 11l18-8-8 18-2-8-8-2z" fill="currentColor"/></svg>'
  };

  /* ---------- partes da mensagem (chamadas pelo htmlMensagem da tela) ---------- */
  function encaminhadaHtml(m) {
    return m && m.encaminhada_de ? '<div class="cc-encam">' + IC.encaminhar.replace('width="16" height="16"', 'width="12" height="12"') + '<span>Encaminhada</span></div>' : '';
  }
  function citacao(m) {
    if (!S.ligado || !m) return '';
    if (!m.responde_a) return encaminhadaHtml(m);
    var o = acharMsg(m.responde_a) || m.citada;
    var autor = o ? primeiro(o.autor_id) : '';
    var txt = o ? resumoMsg(o) : 'Mensagem que não está mais na conversa';
    return encaminhadaHtml(m) + '<button type="button" class="cc-cita" data-cc-ir="' + E(m.responde_a) + '" title="Ir para a mensagem respondida">' +
      (autor ? '<span class="cc-cita-autor">' + E(autor) + '</span>' : '') +
      '<span class="cc-cita-texto">' + E(txt) + '</span></button>';
  }
  function contagem(mid) {
    var lista = (S.reacoes[mid] || []).filter(function (r) { return r.emoji; });
    var por = {}, ordem = [];
    lista.forEach(function (r) { if (!por[r.emoji]) { por[r.emoji] = []; ordem.push(r.emoji); } por[r.emoji].push(r.usuario_id); });
    return { lista: lista, por: por, ordem: ordem };
  }
  function reacoesHtml(m, novo) {
    if (!S.ligado || !m) return '<div class="cc-reacoes" data-cc-reac="' + E(m && m.id) + '" hidden></div>';
    var c = contagem(m.id);
    var chips = c.ordem.map(function (em) {
      var ids = c.por[em], minha = ids.indexOf(eu()) >= 0;
      var quem = ids.map(primeiro).join(', ');
      return '<button type="button" class="cc-chip' + (minha ? ' minha' : '') + (novo === em ? ' cc-novo' : '') + '" data-cc-quem="' + E(m.id) + '" title="' + E(em + ' ' + quem) + '" aria-label="' + E(em + ': ' + quem) + '">' + E(em) + (ids.length > 1 ? '<b>' + ids.length + '</b>' : '') + '</button>';
    }).join('');
    return '<div class="cc-reacoes" data-cc-reac="' + E(m.id) + '"' + (chips ? '' : ' hidden') + '>' + chips + '</div>';
  }
  function acoesHtml(m) {
    if (!S.ligado || !m || !window.possoEscrever || !possoEscrever(state.conversaAtiva)) return '';
    return '<div class="cc-acoes">' +
      '<button type="button" data-cc-reagir="' + E(m.id) + '" title="Reagir" aria-label="Reagir">' + IC.reagir + '</button>' +
      '<button type="button" data-cc-responder="' + E(m.id) + '" title="Responder" aria-label="Responder">' + IC.responder + '</button></div>';
  }
  function setaHtml(m) {
    if (!S.ligado || !m) return '';
    return '<button type="button" class="cc-seta" data-cc-menu="' + E(m.id) + '" aria-haspopup="menu" title="Opções da mensagem" aria-label="Opções da mensagem">' + IC.seta + '</button>';
  }
  function estrelaHtml(m) {
    if (!S.ligado || !S.favOk || !m) return '';
    return '<span class="cc-estrela" data-cc-est="' + E(m.id) + '" title="Favorita"' + (S.favs[m.id] ? '' : ' hidden') + '>' + IC.estrelaCheia + '</span>';
  }
  function audioHtml(a) {
    return '<div class="cc-audio" data-cc-audio="' + E(a.id) + '">' +
      '<button type="button" class="cc-play" aria-label="Ouvir o áudio">' + IC.play + '</button>' +
      '<div class="cc-barra" role="slider" aria-label="Posição do áudio" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>' +
      '<span class="cc-dur">' + E(a.duracao_seg ? fmtDur(a.duracao_seg) : '🎤') + '</span></div>';
  }
  function pintarReacoes(mid, novo) {
    var el = document.querySelector('[data-cc-reac="' + (window.CSS && CSS.escape ? CSS.escape(mid) : mid) + '"]');
    var m = acharMsg(mid);
    if (!el || !m) return;
    var tmp = document.createElement('div'); tmp.innerHTML = reacoesHtml(m, novo);
    el.replaceWith(tmp.firstElementChild);
  }

  /* ---------- reações: carregar, tempo real, gravar ---------- */
  async function carregarReacoes(convId) {
    if (!S.ligado || !window._sb) return;
    var ids = (state.mensagens || []).map(function (m) { return m.id; });
    S.reacoes = {};
    if (!ids.length) return;
    var r = await _sb.from('chat_reacoes').select('mensagem_id,usuario_id,emoji').eq('conversa_id', convId).not('emoji', 'is', null);
    if (!state.conversaAtiva || state.conversaAtiva.id !== convId) return;
    if (r.error) { toast('Não foi possível carregar as reações desta conversa: ' + erroTxt(r.error), 'aviso'); return; }
    (r.data || []).forEach(function (x) { (S.reacoes[x.mensagem_id] = S.reacoes[x.mensagem_id] || []).push(x); });
    Object.keys(S.reacoes).forEach(function (mid) { pintarReacoes(mid); });
  }
  function aplicarReacao(x) {
    var l = S.reacoes[x.mensagem_id] = (S.reacoes[x.mensagem_id] || []).filter(function (r) { return r.usuario_id !== x.usuario_id; });
    if (x.emoji) l.push({ mensagem_id: x.mensagem_id, usuario_id: x.usuario_id, emoji: x.emoji });
    pintarReacoes(x.mensagem_id, x.emoji || null);
  }
  function assinar(convId) {
    desassinar();
    if (!S.ligado || !window._sb) return;
    S.convId = convId;
    S.canal = _sb.channel('chat-reac-' + convId)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_reacoes', filter: 'conversa_id=eq.' + convId },
        function (p) { if (S.convId === convId && p && p.new && p.new.mensagem_id) aplicarReacao(p.new); })
      .subscribe();
  }
  function desassinar() { if (S.canal && window._sb) { try { _sb.removeChannel(S.canal); } catch (e) {} } S.canal = null; S.convId = null; }
  async function reagir(mid, emoji) {
    var antes = (S.reacoes[mid] || []).find(function (r) { return r.usuario_id === eu(); });
    var novo = antes && antes.emoji === emoji ? null : emoji;
    aplicarReacao({ mensagem_id: mid, usuario_id: eu(), emoji: novo });       // na hora
    var r = await _sb.rpc('chat_reagir', { p_mensagem: mid, p_emoji: emoji });
    if (r.error) {
      aplicarReacao({ mensagem_id: mid, usuario_id: eu(), emoji: antes ? antes.emoji : null });
      toast('Não foi possível reagir: ' + erroTxt(r.error), 'erro');
    } else if (r.data && r.data.emoji !== novo) aplicarReacao({ mensagem_id: mid, usuario_id: eu(), emoji: r.data.emoji });
  }

  /* ---------- menu (clique direito / tocar e segurar) ---------- */
  var menuEl = null, menuOrigem = null;
  function fecharMenu(sem) {
    if (!menuEl) return;
    var el = menuEl; menuEl = null;
    if (sem || reduzido()) { el.remove(); } else { el.classList.remove('aberto'); setTimeout(function () { el.remove(); }, 230); }
    document.querySelectorAll('.cc-seta.aberta').forEach(function (x) { x.classList.remove('aberta'); x.setAttribute('aria-expanded', 'false'); });
    if (menuOrigem && menuOrigem.focus && document.contains(menuOrigem)) { try { menuOrigem.focus({ preventScroll: true }); } catch (e) {} }
    menuOrigem = null;
  }
  function abrirCaixa(html, x, y, origem) {
    fecharMenu(true);
    var el = document.createElement('div');
    el.className = 'cc-menu'; el.setAttribute('role', 'menu');
    el.setAttribute('data-saga-sem-trava', ''); el.setAttribute('data-saga-movimento-proprio', '');
    el.innerHTML = html;
    document.body.appendChild(el);
    var w = el.offsetWidth, h = el.offsetHeight, vw = innerWidth, vh = innerHeight;
    var left = Math.min(Math.max(8, x), vw - w - 8), top = y;
    var origemY = 'top';
    if (top + h > vh - 8) { top = Math.max(8, y - h); origemY = 'bottom'; }
    el.style.left = left + 'px'; el.style.top = top + 'px';
    el.style.setProperty('--cc-origem', origemY + ' ' + (left + w / 2 < x ? 'right' : 'left'));
    menuEl = el; menuOrigem = origem || null; S.abertoEm = Date.now();
    if (reduzido()) el.classList.add('aberto'); else requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('aberto'); }); });
    if (origem === 'teclado') { var pb = el.querySelector('button'); if (pb) pb.focus({ preventScroll: true }); }
    return el;
  }
  function htmlEmojis(mid) {
    var mine = ((S.reacoes[mid] || []).find(function (r) { return r.usuario_id === eu(); }) || {}).emoji;
    return '<div class="cc-emojis" role="group" aria-label="Reagir">' + RAPIDAS.map(function (em) {
      return '<button type="button" data-cc-em="' + E(em) + '" class="' + (mine === em ? 'minha' : '') + '" aria-label="Reagir com ' + E(em) + '">' + E(em) + '</button>';
    }).join('') + '<button type="button" class="cc-mais" data-cc-maisemoji aria-label="Mais reações">+</button></div>';
  }
  function abrirMenu(mid, x, y, origem, soEmojis) {
    var m = acharMsg(mid); if (!m) return;
    var conv = state.conversaAtiva, escrevo = window.possoEscrever && possoEscrever(conv);
    var minha = m.autor_id === eu();
    var itens = [];
    if (escrevo) itens.push(['responder', 'Responder', IC.responder]);
    if (textoPuro(m)) itens.push(['copiar', 'Copiar texto', IC.copiar]);
    if (S.favOk) itens.push(['favoritar', S.favs[mid] ? 'Tirar a estrela' : 'Favoritar', IC.estrela]);
    if (S.encOk && (textoPuro(m) || (m.anexos || []).length) && outrasConversas().length) itens.push(['encaminhar', 'Encaminhar', IC.encaminhar]);
    if (minha && m.conteudo) itens.push(['editar', 'Editar', IC.editar]);
    if (window.sagaPodeApagar && sagaPodeApagar()) itens.push(['excluir', 'Excluir', IC.excluir, 'cc-perigo']);
    var html = (escrevo ? htmlEmojis(mid) : '') + (soEmojis ? '' : itens.map(function (i) {
      return '<button type="button" role="menuitem" class="cc-item ' + (i[3] || '') + '" data-cc-acao="' + i[0] + '">' + i[2] + '<span>' + i[1] + '</span></button>';
    }).join(''));
    if (!html) return;
    var el = abrirCaixa(html, x, y, origem);
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-cc-em')) { fecharMenu(); reagir(mid, b.getAttribute('data-cc-em')); return; }
      if (b.hasAttribute('data-cc-maisemoji')) { abrirGrade(mid, el); return; }
      var a = b.getAttribute('data-cc-acao'); fecharMenu();
      if (a === 'responder') responder(mid);
      else if (a === 'copiar') copiar(m);
      else if (a === 'favoritar') favoritar(mid);
      else if (a === 'encaminhar') encaminhar(m, b);
      else if (a === 'editar' && window.iniciarEdicao) iniciarEdicao(mid);
      else if (a === 'excluir' && window.abrirModalExcluir) abrirModalExcluir(mid);
    });
  }
  function abrirGrade(mid, el) {
    var r = el.getBoundingClientRect();
    var html = '<div class="cc-quem-tit">Escolha a reação</div><div class="cc-grade">' + MAIS.map(function (em) {
      return '<button type="button" data-cc-em="' + E(em) + '" aria-label="Reagir com ' + E(em) + '">' + E(em) + '</button>';
    }).join('') + '</div>';
    var g = abrirCaixa(html, r.left, r.top, menuOrigem);
    g.addEventListener('click', function (ev) { var b = ev.target.closest('[data-cc-em]'); if (!b) return; fecharMenu(); reagir(mid, b.getAttribute('data-cc-em')); });
  }
  function abrirQuem(mid, chip) {
    var c = contagem(mid); if (!c.lista.length) return;
    var r = chip.getBoundingClientRect();
    var linhas = c.lista.slice().sort(function (a, b) { return (b.usuario_id === eu()) - (a.usuario_id === eu()); }).map(function (x) {
      var minha = x.usuario_id === eu();
      return '<div class="cc-quem-linha"><span>' + E(x.emoji) + '</span><span>' + E(minha ? 'Você' : nomeDe(x.usuario_id)) + '</span>' +
        (minha ? '<button type="button" data-cc-tirar="' + E(x.emoji) + '">Tirar a minha</button>' : '') + '</div>';
    }).join('');
    var el = abrirCaixa('<div class="cc-quem"><div class="cc-quem-tit">' + c.lista.length + (c.lista.length === 1 ? ' reação' : ' reações') + '</div>' + linhas + '</div>', r.left, r.bottom + 6, chip);
    el.addEventListener('click', function (ev) { var b = ev.target.closest('[data-cc-tirar]'); if (!b) return; fecharMenu(); reagir(mid, b.getAttribute('data-cc-tirar')); });
  }
  function copiar(m) {
    var t = m && m.conteudo ? (window.textoSemTokens ? textoSemTokens(m.conteudo) : m.conteudo) : '';
    var ok = function () { toast('Texto copiado.', 'sucesso'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function (e) { toast('Não foi possível copiar: ' + (e && e.message || e), 'erro'); });
    else { var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) { toast('Não foi possível copiar.', 'erro'); } ta.remove(); }
  }

  /* ---------- favoritas (bloco 586) ---------- */
  function erroSemBloco(e, nome) { var t = String((e && (e.message || '')) + ' ' + (e && e.details || '') + ' ' + (e && e.hint || '')); return new RegExp(nome).test(t) && /exist|schema cache|could not find|não existe/i.test(t); }
  function pintarEstrela(mid) {
    var el = document.querySelector('[data-cc-est="' + (window.CSS && CSS.escape ? CSS.escape(mid) : mid) + '"]');
    if (el) el.hidden = !S.favs[mid];
    atualizarBtnFavs();
  }
  async function carregarFavoritas(convId) {
    S.favs = {};
    if (!S.ligado || !S.favOk || !window._sb) { atualizarBtnFavs(); return; }
    var r = await _sb.from('chat_favoritas').select('mensagem_id').eq('conversa_id', convId).eq('favorita', true);
    if (!state.conversaAtiva || state.conversaAtiva.id !== convId) return;
    if (r.error) {
      if (erroSemBloco(r.error, 'chat_favoritas')) { S.favOk = false; console.warn('[Chat] Favoritar desligado: o banco ainda não tem o bloco 586.'); atualizarBtnFavs(); return; }
      toast('Não foi possível carregar as mensagens favoritas: ' + erroTxt(r.error), 'aviso'); return;
    }
    (r.data || []).forEach(function (x) { S.favs[x.mensagem_id] = true; });
    document.querySelectorAll('[data-cc-est]').forEach(function (el) { el.hidden = !S.favs[el.getAttribute('data-cc-est')]; });
    atualizarBtnFavs();
  }
  async function favoritar(mid) {
    var antes = !!S.favs[mid];
    if (antes) delete S.favs[mid]; else S.favs[mid] = true;
    pintarEstrela(mid);
    var r = await _sb.rpc('chat_favoritar', { p_mensagem: mid, p_favorita: !antes });
    if (r.error) {
      if (antes) S.favs[mid] = true; else delete S.favs[mid];
      pintarEstrela(mid);
      toast('Não foi possível ' + (antes ? 'tirar a estrela' : 'favoritar') + ': ' + erroTxt(r.error), 'erro');
      return;
    }
    toast(antes ? 'Estrela tirada.' : 'Mensagem favoritada: veja todas em "Favoritas", no alto da conversa.', 'sucesso');
  }
  function btnFavs() {
    var b = document.getElementById('ccBtnFavs');
    var wrap = document.querySelector('.conversa-header-acoes');
    if (!b && wrap) {
      b = document.createElement('button'); b.type = 'button'; b.id = 'ccBtnFavs'; b.className = 'cc-btn-favs'; b.hidden = true;
      b.title = 'Mostrar só as mensagens que você favoritou nesta conversa';
      b.innerHTML = IC.estrela + '<span>Favoritas</span>';
      wrap.insertBefore(b, wrap.firstChild);
      b.addEventListener('click', function () { alternarSoFavs(); });
    }
    return b;
  }
  function atualizarBtnFavs() {
    var b = btnFavs(); if (!b) return;
    var n = Object.keys(S.favs).length;
    b.hidden = !(S.ligado && S.favOk && state.conversaAtiva && (n || S.soFavs));
    b.classList.toggle('active', S.soFavs);
    b.setAttribute('aria-pressed', S.soFavs ? 'true' : 'false');
    var sp = b.querySelector('span'); if (sp) sp.textContent = 'Favoritas (' + n + ')';
    if (S.soFavs && !n) alternarSoFavs(false);
  }
  function alternarSoFavs(forcar) {
    var sc = document.getElementById('mensagensScroll'); if (!sc) return;
    S.soFavs = forcar === undefined ? !S.soFavs : !!forcar;
    sc.classList.toggle('cc-so-favs', S.soFavs);
    var fx = document.getElementById('ccFavFaixa');
    if (S.soFavs) {
      if (!fx) { fx = document.createElement('div'); fx.id = 'ccFavFaixa'; fx.className = 'cc-fav-faixa'; sc.parentNode.insertBefore(fx, sc); }
      fx.innerHTML = '<span>Mostrando só as mensagens que você favoritou nesta conversa.</span><button type="button" data-cc-favsair>Ver todas</button>';
      fx.querySelector('[data-cc-favsair]').onclick = function () { alternarSoFavs(false); };
    } else if (fx) fx.remove();
    var b = document.getElementById('ccBtnFavs');
    if (b) { b.classList.toggle('active', S.soFavs); b.setAttribute('aria-pressed', S.soFavs ? 'true' : 'false'); }
  }

  /* ---------- encaminhar (bloco 586) ---------- */
  function outrasConversas() {
    var atual = state.conversaAtiva && state.conversaAtiva.id;
    return (state.conversas || []).filter(function (c) { return c.id !== atual && (!window.possoEscrever || possoEscrever(c)); });
  }
  function nomeConv(c) { return (window.nomeConversa ? nomeConversa(c) : (c.nome_grupo || 'Conversa')) || 'Conversa'; }
  function encaminhar(m, origem) {
    var lista = outrasConversas();
    var html = '<div class="cc-quem-tit">Encaminhar para qual conversa?</div>' +
      '<input type="search" class="cc-fwd-busca" placeholder="Buscar conversa" aria-label="Buscar conversa">' +
      '<div class="cc-fwd-lista" role="listbox"></div>';
    var r = origem && origem.getBoundingClientRect ? origem.getBoundingClientRect() : { left: innerWidth / 2 - 130, top: innerHeight / 3 };
    var el = abrirCaixa(html, r.left, r.top, null);
    var inp = el.querySelector('.cc-fwd-busca'), box = el.querySelector('.cc-fwd-lista');
    function pintar() {
      var q = (inp.value || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      var l = lista.filter(function (c) { return !q || nomeConv(c).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').indexOf(q) >= 0; }).slice(0, 60);
      box.innerHTML = l.length ? l.map(function (c) { return '<button type="button" role="option" class="cc-item" data-cc-para="' + E(c.id) + '">' + IC.encaminhar + '<span>' + E(nomeConv(c)) + '</span></button>'; }).join('')
        : '<div class="cc-fwd-vazio">Nenhuma conversa com esse nome.</div>';
    }
    pintar();
    inp.addEventListener('input', pintar);
    setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 60);
    box.addEventListener('click', async function (ev) {
      var b = ev.target.closest('[data-cc-para]'); if (!b) return;
      var destino = b.getAttribute('data-cc-para'), c = lista.find(function (x) { return x.id === destino; });
      b.disabled = true;
      var res = await _sb.from('chat_mensagens').insert({ conversa_id: destino, autor_id: eu(), conteudo: m.conteudo || '', encaminhada_de: m.id }).select('id').single();
      fecharMenu();
      if (res.error) {
        if (erroSemBloco(res.error, 'encaminhada_de')) { S.encOk = false; toast('Encaminhar ainda não está disponível: falta o bloco 586 no banco.', 'erro'); return; }
        toast('Não foi possível encaminhar: ' + erroTxt(res.error), 'erro'); return;
      }
      if ((m.anexos || []).some(function (x) { return x && x.caminho_storage; }) && (!res.data || !res.data.id)) { toast('A mensagem foi encaminhada para "' + nomeConv(c) + '", mas o banco não devolveu o número dela: os arquivos não foram junto. Tente de novo.', 'erro'); return; }
      // arquivos: cópia no lugar da outra conversa (o original fica onde estava)
      var anexos = (m.anexos || []).filter(function (a) { return a && a.caminho_storage; }), falhas = [];
      if (anexos.length) toast('Encaminhando ' + anexos.length + (anexos.length === 1 ? ' arquivo…' : ' arquivos…'), 'info');
      for (var i = 0; i < anexos.length; i++) {
        var a = anexos[i], nome = a.nome_arquivo || 'arquivo';
        try {
          var d = await _sb.storage.from('chat-anexos').download(a.caminho_storage);
          if (d.error) throw d.error;
          var caminho = destino + '/' + res.data.id + '/' + Date.now() + '_' + (window.nomeSeguro ? nomeSeguro(nome) : String(nome).replace(/[^\w.\-]+/g, '_'));
          var up = await _sb.storage.from('chat-anexos').upload(caminho, d.data, { contentType: a.tipo_mime || d.data.type || 'application/octet-stream', upsert: false });
          if (up.error) throw up.error;
          var reg = { mensagem_id: res.data.id, nome_arquivo: nome, caminho_storage: caminho, tamanho_bytes: a.tamanho_bytes || d.data.size || null, tipo_mime: a.tipo_mime || null };
          if (a.duracao_seg) reg.duracao_seg = a.duracao_seg;
          var ins = await _sb.from('chat_anexos').insert(reg);
          if (ins.error) { await _sb.storage.from('chat-anexos').remove([caminho]); throw ins.error; }
        } catch (e) { falhas.push(nome + ' (' + erroTxt(e) + ')'); }
      }
      if (falhas.length) toast('Mensagem encaminhada para "' + nomeConv(c) + '", mas ' + falhas.length + (falhas.length === 1 ? ' arquivo não foi: ' : ' arquivos não foram: ') + falhas.join('; '), 'erro');
      else toast('Mensagem encaminhada para "' + nomeConv(c) + '"' + (anexos.length ? ' com ' + anexos.length + (anexos.length === 1 ? ' arquivo.' : ' arquivos.') : '.'), 'sucesso');
    });
  }

  /* ---------- responder ---------- */
  function caixaRespondendo() {
    var b = document.getElementById('ccRespondendo');
    if (!b) {
      b = document.createElement('div'); b.id = 'ccRespondendo'; b.hidden = true;
      var linha = document.getElementById('linhaEnvio');
      linha.parentNode.insertBefore(b, linha);
      b.addEventListener('click', function (ev) { if (ev.target.closest('[data-cc-cancelar-resp]')) cancelarResposta(); });
    }
    return b;
  }
  function responder(mid) {
    var m = acharMsg(mid); if (!m) return;
    S.respondendo = mid;
    var b = caixaRespondendo();
    b.innerHTML = '<div class="cc-respondendo"><div class="cc-r-txt"><div class="cc-r-tit">Respondendo a ' + E(m.autor_id === eu() ? 'você mesmo' : nomeDe(m.autor_id)) + '</div>' +
      '<div class="cc-r-trecho">' + E(resumoMsg(m)) + '</div></div>' +
      '<button type="button" data-cc-cancelar-resp title="Cancelar a resposta (Esc)" aria-label="Cancelar a resposta">' + IC.fechar + '</button></div>';
    if (b.hidden) { if (window.sagaRecolher && !reduzido()) sagaRecolher(b, false); else b.hidden = false; }
    var ta = document.getElementById('campoMensagem'); if (ta && !S.gravacao) ta.focus({ preventScroll: true });
  }
  function cancelarResposta() {
    S.respondendo = null;
    var b = document.getElementById('ccRespondendo');
    if (b && !b.hidden) { if (window.sagaRecolher && !reduzido()) sagaRecolher(b, true); else b.hidden = true; }
  }
  function irPara(mid) {
    var el = document.querySelector('[data-msg-id="' + (window.CSS && CSS.escape ? CSS.escape(mid) : mid) + '"]');
    if (!el) { toast('A mensagem respondida é mais antiga do que as carregadas nesta conversa (as 200 mais recentes).', 'aviso'); return; }
    el.scrollIntoView({ behavior: reduzido() ? 'auto' : 'smooth', block: 'center' });
    el.classList.remove('cc-destaque'); void el.offsetWidth; el.classList.add('cc-destaque');
    setTimeout(function () { el.classList.remove('cc-destaque'); }, 1700);
  }

  /* ---------- áudio: tocar ---------- */
  var tocando = null; // {el, audio}
  async function tocar(box) {
    var id = box.getAttribute('data-cc-audio');
    if (tocando && tocando.el === box) { if (tocando.audio.paused) tocando.audio.play(); else tocando.audio.pause(); return; }
    if (tocando) { tocando.audio.pause(); }
    var a = window.acharAnexo ? acharAnexo(id) : null;
    var url = box._url || (box._blob ? URL.createObjectURL(box._blob) : null);
    if (!url && a) {
      var r = await _sb.storage.from('chat-anexos').createSignedUrl(a.caminho_storage, 3600);
      if (r.error) { box.classList.add('erro'); toast('Não foi possível abrir o áudio: ' + erroTxt(r.error), 'erro'); return; }
      url = r.data.signedUrl;
    }
    if (!url) return;
    box._url = url;
    ligarAudio(box, new Audio(url), (a && a.duracao_seg) || box._dur);
  }
  function ligarAudio(box, au, durConhecida) {
    var btn = box.querySelector('.cc-play'), barra = box.querySelector('.cc-barra i'), dur = box.querySelector('.cc-dur');
    tocando = { el: box, audio: au };
    function total() { return isFinite(au.duration) && au.duration > 0 ? au.duration : (durConhecida || 0); }
    au.addEventListener('play', function () { btn.innerHTML = IC.pausa; btn.setAttribute('aria-label', 'Pausar'); });
    au.addEventListener('pause', function () { btn.innerHTML = IC.play; btn.setAttribute('aria-label', 'Ouvir o áudio'); });
    au.addEventListener('timeupdate', function () { var t = total(); barra.style.width = t ? Math.min(100, au.currentTime / t * 100) + '%' : '0'; dur.textContent = fmtDur(au.currentTime); box.querySelector('.cc-barra').setAttribute('aria-valuenow', t ? Math.round(au.currentTime / t * 100) : 0); });
    au.addEventListener('ended', function () { barra.style.width = '0'; dur.textContent = fmtDur(total()); if (tocando && tocando.audio === au) tocando = null; });
    au.addEventListener('error', function () { box.classList.add('erro'); toast('O navegador não conseguiu tocar este áudio (formato não suportado neste aparelho). Baixe o arquivo pelo menu do navegador.', 'erro'); });
    box._audio = au;
    au.play().catch(function (e) { toast('Não foi possível tocar o áudio: ' + (e && e.message || e), 'erro'); });
  }
  function buscar(box, ev) {
    var au = box._audio; if (!au) return;
    var b = box.querySelector('.cc-barra').getBoundingClientRect();
    var p = Math.min(1, Math.max(0, (ev.clientX - b.left) / b.width));
    var t = isFinite(au.duration) && au.duration > 0 ? au.duration : (box._dur || 0);
    if (t) au.currentTime = p * t;
  }

  /* ---------- áudio: gravar ---------- */
  function tipoGravacao() {
    var op = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
    for (var i = 0; i < op.length; i++) if (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(op[i])) return op[i];
    return '';
  }
  function areaGravador() {
    var linha = document.getElementById('linhaEnvio');
    var g = document.getElementById('ccGravador');
    if (!g) { g = document.createElement('div'); g.id = 'ccGravador'; g.className = 'cc-gravador'; g.hidden = true; linha.parentNode.insertBefore(g, linha.nextSibling); }
    return g;
  }
  function mostrarGravador(sim) {
    var linha = document.getElementById('linhaEnvio'), g = areaGravador();
    linha.style.display = sim ? 'none' : 'flex';
    g.hidden = !sim;
  }
  async function gravar() {
    if (S.gravacao) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      toast('Este navegador não permite gravar áudio. Use o Chrome, o Edge ou o Safari atualizados.', 'erro'); return;
    }
    var stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) {
      var msg = e && e.name === 'NotAllowedError' ? 'o navegador não deu permissão para o microfone (libere no cadeado ao lado do endereço)' :
        e && e.name === 'NotFoundError' ? 'nenhum microfone foi encontrado neste aparelho' : (e && (e.message || e.name)) || 'erro desconhecido';
      toast('Não foi possível gravar: ' + msg + '.', 'erro'); return;
    }
    var tipo = tipoGravacao();
    var rec; try { rec = tipo ? new MediaRecorder(stream, { mimeType: tipo, audioBitsPerSecond: 32000 }) : new MediaRecorder(stream); }
    catch (e) { stream.getTracks().forEach(function (t) { t.stop(); }); toast('Não foi possível gravar: ' + (e && e.message || e), 'erro'); return; }
    var G = S.gravacao = { rec: rec, stream: stream, partes: [], inicio: Date.now(), seg: 0, cancelado: false, tipo: rec.mimeType || tipo || 'audio/webm' };
    rec.ondataavailable = function (ev) { if (ev.data && ev.data.size) G.partes.push(ev.data); };
    rec.onstop = function () { pararMedidor(G); stream.getTracks().forEach(function (t) { t.stop(); }); if (!G.cancelado) revisar(G); };
    rec.start(1000);
    var g = areaGravador();
    g.innerHTML = '<button type="button" class="cc-descartar" data-cc-g="cancelar" title="Cancelar e apagar a gravação" aria-label="Cancelar a gravação">' + IC.excluir + '</button>' +
      '<span class="cc-ponto" aria-hidden="true"></span><span class="cc-tempo" aria-live="off">0:00</span>' +
      '<div class="cc-nivel" aria-hidden="true"></div><span class="cc-limite">até ' + fmtDur(LIMITE_SEG) + '</span>' +
      '<button type="button" data-cc-g="parar" title="Parar e ouvir antes de mandar" aria-label="Parar a gravação">' + IC.parar + '<span>Parar</span></button>';
    mostrarGravador(true);
    medidor(G, g.querySelector('.cc-nivel'));
    G.relogio = setInterval(function () {
      G.seg = (Date.now() - G.inicio) / 1000;
      var t = g.querySelector('.cc-tempo'); if (t) t.textContent = fmtDur(G.seg);
      if (G.seg >= LIMITE_SEG) { toast('A gravação chegou ao limite de ' + fmtDur(LIMITE_SEG) + ' e foi parada. Ouça e mande.', 'aviso'); pararGravacao(); }
    }, 250);
  }
  function medidor(G, alvo) {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
      var ctx = new Ctx(), src = ctx.createMediaStreamSource(G.stream), an = ctx.createAnalyser();
      an.fftSize = 256; src.connect(an); var dados = new Uint8Array(an.frequencyBinCount);
      G.ctx = ctx;
      var ultimo = 0;
      (function passo(t) {
        if (S.gravacao !== G || !G.ctx) return;
        G.raf = requestAnimationFrame(passo);
        if (t - ultimo < 90) return; ultimo = t;
        an.getByteTimeDomainData(dados);
        var max = 0; for (var i = 0; i < dados.length; i++) max = Math.max(max, Math.abs(dados[i] - 128));
        var i2 = document.createElement('i'); i2.style.height = Math.max(3, Math.min(26, max / 128 * 60)) + 'px';
        alvo.appendChild(i2); while (alvo.children.length > 120) alvo.removeChild(alvo.firstChild);
      })(0);
    } catch (e) {}
  }
  function pararMedidor(G) { if (G.raf) cancelAnimationFrame(G.raf); if (G.ctx) { try { G.ctx.close(); } catch (e) {} G.ctx = null; } clearInterval(G.relogio); }
  function pararGravacao() { var G = S.gravacao; if (G && G.rec.state !== 'inactive') { G.seg = (Date.now() - G.inicio) / 1000; G.rec.stop(); } }
  function cancelarGravacao() {
    var G = S.gravacao; if (!G) return;
    G.cancelado = true;
    if (G.rec.state !== 'inactive') G.rec.stop(); else pararMedidor(G);
    if (G.url) URL.revokeObjectURL(G.url);
    S.gravacao = null; mostrarGravador(false);
    var ta = document.getElementById('campoMensagem'); if (ta) ta.focus({ preventScroll: true });
  }
  function revisar(G) {
    G.blob = new Blob(G.partes, { type: G.tipo.split(';')[0] });
    G.url = URL.createObjectURL(G.blob);
    var g = areaGravador();
    if (G.seg < 0.8 || !G.blob.size) { toast('A gravação ficou curta demais. Segure por mais tempo e tente de novo.', 'aviso'); cancelarGravacao(); return; }
    if (G.blob.size > LIMITE_BYTES) { toast('O áudio passou de 10 MB e não pode ser enviado. Grave um áudio mais curto.', 'erro'); cancelarGravacao(); return; }
    g.innerHTML = '<button type="button" class="cc-descartar" data-cc-g="cancelar" title="Descartar a gravação" aria-label="Descartar a gravação">' + IC.excluir + '<span>Descartar</span></button>' +
      '<div class="cc-audio" data-cc-previa><button type="button" class="cc-play" aria-label="Ouvir antes de mandar">' + IC.play + '</button>' +
      '<div class="cc-barra" role="slider" aria-label="Posição do áudio" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div><span class="cc-dur">' + fmtDur(G.seg) + '</span></div>' +
      '<button type="button" class="cc-enviar" data-cc-g="enviar" title="Mandar o áudio" aria-label="Mandar o áudio">' + IC.enviar + '<span>Mandar</span></button>';
    var box = g.querySelector('[data-cc-previa]'); box._url = G.url; box._dur = G.seg;
  }
  async function enviarAudio() {
    var G = S.gravacao; if (!G || !G.blob || G.enviando) return;
    G.enviando = true;
    var ext = /mp4/.test(G.tipo) ? 'm4a' : /ogg/.test(G.tipo) ? 'ogg' : 'webm';
    var d = new Date(), p2 = function (n) { return String(n).padStart(2, '0'); };
    var nome = 'Áudio ' + p2(d.getDate()) + '-' + p2(d.getMonth() + 1) + '-' + d.getFullYear() + ' ' + p2(d.getHours()) + 'h' + p2(d.getMinutes()) + '.' + ext;
    var f; try { f = new File([G.blob], nome, { type: G.blob.type }); } catch (e) { f = G.blob; f.name = nome; }
    f._duracao = Math.max(1, Math.round(G.seg));
    if (tocando) { tocando.audio.pause(); tocando = null; }
    S.gravacao = null; mostrarGravador(false);
    state.anexosPendentes = [f];
    var ta = document.getElementById('campoMensagem'); var txt = ta.value; ta.value = '';
    try { await window.enviarMensagem(); } finally { if (txt && !ta.value) { ta.value = txt; atualizarBotoes(); } }
    URL.revokeObjectURL(G.url);
  }

  /* ---------- botões da barra de envio ---------- */
  function atualizarBotoes() {
    var linha = document.getElementById('linhaEnvio'), ta = document.getElementById('campoMensagem');
    if (!linha || !ta) return;
    var vazio = S.ligado && !ta.value.trim() && !((window.state && state.anexosPendentes) || []).length && !!document.getElementById('ccMic');
    linha.classList.toggle('cc-vazio', vazio);
  }
  function montarBarra() {
    var linha = document.getElementById('linhaEnvio'); if (!linha || document.getElementById('ccMic')) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'ccMic'; b.className = 'cc-btn-mic';
    b.title = 'Gravar um áudio (até 5 minutos)'; b.setAttribute('aria-label', 'Gravar um áudio'); b.innerHTML = IC.mic;
    linha.appendChild(b);
    b.addEventListener('click', gravar);
    var ta = document.getElementById('campoMensagem');
    ta.addEventListener('input', atualizarBotoes);
    ta.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && S.respondendo && !(window.mencaoAberta && mencaoAberta())) { ev.preventDefault(); cancelarResposta(); } });
    new MutationObserver(atualizarBotoes).observe(document.getElementById('anexosPendentes'), { childList: true, subtree: true, attributes: true });
    atualizarBotoes();
  }

  /* ---------- eventos ---------- */
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (menuEl && !menuEl.contains(t)) { fecharMenu(); if (t.closest && (t.closest('[data-cc-menu],[data-cc-reagir],[data-cc-quem]'))) { /* segue */ } else return; }
    if (!t.closest) return;
    var b;
    if ((b = t.closest('[data-cc-ir]'))) { ev.preventDefault(); irPara(b.getAttribute('data-cc-ir')); return; }
    if ((b = t.closest('[data-cc-quem]'))) { ev.preventDefault(); abrirQuem(b.getAttribute('data-cc-quem'), b); return; }
    if ((b = t.closest('[data-cc-responder]'))) { responder(b.getAttribute('data-cc-responder')); return; }
    if ((b = t.closest('[data-cc-reagir]'))) { var r = b.getBoundingClientRect(); abrirMenu(b.getAttribute('data-cc-reagir'), r.left - 80, r.bottom + 6, b, true); return; }
    if ((b = t.closest('[data-cc-menu]'))) {
      ev.preventDefault(); ev.stopPropagation();
      if (b.classList.contains('aberta') && menuEl) { fecharMenu(); return; }
      var r2 = b.getBoundingClientRect(); abrirMenu(b.getAttribute('data-cc-menu'), r2.right - 230, r2.bottom + 6, b);
      if (menuEl) { b.classList.add('aberta'); b.setAttribute('aria-expanded', 'true'); }
      return;
    }
    if ((b = t.closest('[data-cc-g]'))) { var a = b.getAttribute('data-cc-g'); if (a === 'parar') pararGravacao(); else if (a === 'cancelar') cancelarGravacao(); else if (a === 'enviar') enviarAudio(); return; }
    var box = t.closest('[data-cc-audio],[data-cc-previa]');
    if (box) {
      if (t.closest('.cc-play')) { if (box.hasAttribute('data-cc-previa')) { if (tocando && tocando.el === box) { tocando.audio.paused ? tocando.audio.play() : tocando.audio.pause(); } else { if (tocando) tocando.audio.pause(); ligarAudio(box, new Audio(box._url), box._dur); } } else tocar(box); }
      else if (t.closest('.cc-barra')) buscar(box, ev);
    }
  }, true);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && menuEl) { ev.preventDefault(); ev.stopPropagation(); fecharMenu(); } }, true);
  window.addEventListener('resize', function () { fecharMenu(true); });
  // rolagem fecha o menu, menos logo depois de abrir (a lista ainda acomodando não pode fechar o que a pessoa acabou de abrir)
  document.addEventListener('scroll', function (ev) { if (menuEl && !menuEl.contains(ev.target) && Date.now() - (S.abertoEm || 0) > 450) fecharMenu(); }, true);

  // clique direito
  document.addEventListener('contextmenu', function (ev) {
    if (!S.ligado) return;
    var bloco = ev.target.closest && ev.target.closest('#mensagensScroll .bloco-mensagem[data-msg-id]');
    if (!bloco || ev.target.closest('textarea,input,.campo-edicao-msg')) return;
    ev.preventDefault();
    abrirMenu(bloco.getAttribute('data-msg-id'), ev.clientX, ev.clientY, null);
  });
  // tocar e segurar (celular)
  var toque = null;
  document.addEventListener('touchstart', function (ev) {
    if (!S.ligado || ev.touches.length !== 1) return;
    var bloco = ev.target.closest && ev.target.closest('#mensagensScroll .bloco-mensagem[data-msg-id]');
    if (!bloco || ev.target.closest('textarea,input,button,a,.cc-audio')) return;
    var p = ev.touches[0];
    toque = { x: p.clientX, y: p.clientY, bloco: bloco, timer: setTimeout(function () {
      if (!toque) return; toque.disparou = true;
      try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) {}
      abrirMenu(bloco.getAttribute('data-msg-id'), toque.x, toque.y, null);
    }, 480) };
  }, { passive: true });
  document.addEventListener('touchmove', function (ev) { if (!toque) return; var p = ev.touches[0]; if (Math.abs(p.clientX - toque.x) > 10 || Math.abs(p.clientY - toque.y) > 10) { clearTimeout(toque.timer); toque = null; } }, { passive: true });
  document.addEventListener('touchend', function (ev) { if (!toque) return; clearTimeout(toque.timer); if (toque.disparou && ev.cancelable) ev.preventDefault(); toque = null; });
  document.addEventListener('touchcancel', function () { if (toque) { clearTimeout(toque.timer); toque = null; } });

  /* ---------- ligações com a tela ---------- */
  function aoAbrirConversa(convId) {
    if (S.convId !== convId) { cancelarResposta(); if (S.gravacao) cancelarGravacao(); }
    fecharMenu(true);
    if (S.soFavs) alternarSoFavs(false);
    if (!S.ligado) { atualizarBtnFavs(); return; }
    carregarReacoes(convId); assinar(convId); carregarFavoritas(convId);
  }
  function respondeA() { return S.ligado ? S.respondendo : null; }
  function depoisDeEnviar() { cancelarResposta(); atualizarBotoes(); }
  function desligar(motivo) {
    S.ligado = false; desassinar(); cancelarResposta();
    var b = document.getElementById('ccMic'); if (b) b.remove();
    atualizarBotoes();
    if (motivo) console.warn('[Chat] Responder, reagir e áudio desligados: ' + motivo);
  }

  window.SagaChatConversa = {
    get ligado() { return S.ligado; },
    citacao: citacao, reacoesHtml: reacoesHtml, acoesHtml: acoesHtml, audioHtml: audioHtml, ehAudio: ehAudio,
    setaHtml: setaHtml, estrelaHtml: estrelaHtml, favoritar: favoritar,
    get encaminharOk() { return S.ligado && S.encOk; }, semEncaminhar: function (m) { S.encOk = false; if (m) console.warn('[Chat] Encaminhar desligado: ' + m); },
    aoAbrirConversa: aoAbrirConversa, respondeA: respondeA, depoisDeEnviar: depoisDeEnviar, aoSair: function () { desassinar(); cancelarResposta(); if (S.gravacao) cancelarGravacao(); },
    responder: responder, reagir: reagir, desligar: desligar, resumo: resumoMsg, montarBarra: montarBarra, atualizarBotoes: atualizarBotoes
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montarBarra); else montarBarra();
})();
