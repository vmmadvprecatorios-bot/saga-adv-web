/* SAGA · Agenda no jeito novo (31/12/2026, Dr. Victor aprovou o "modelo A" e pediu "o calendário com aspecto meio 3D e a
   transição mais fluida, conforme o sistema ficou hoje").
   No alto: o PALCO (centro "Agora" com o anel de hoje e o próximo compromisso; à esquerda os de hoje; à direita os próximos
   dias) e as barras dos próximos 7 dias. Embaixo, o calendário de sempre, com os dias em relevo e a troca de mês/visão
   mais suave. Tudo o que existia continua (Minha agenda/Escritório, Mês/Semana/Dia/Lista, filtros, janelas): este arquivo
   só ACRESCENTA, lendo os mesmos dados e abrindo as mesmas janelas da tela.
   Quem vê: o administrador geral; a equipe quando ele libera (tela_nova_regra / tela_nova_salvar, bloco 735, chave 'agenda').
   O valor fica lembrado neste navegador (saga-agenda-nova) para nascer certo antes da resposta do banco. */
(function () {
  'use strict';
  var CHAVE = 'saga-agenda-nova';
  var regraTodos = false, souAdmin = false, montado = false, timer = 0, pedido = 0, ultimo = null;
  try { regraTodos = JSON.parse(localStorage.getItem(CHAVE) || '{}').todos === true; } catch (e) {}
  // a marca de administrador vale só para o MESMO login (computador usado por outra pessoa não nasce com a tela nova)
  function meuUid() { try { var t = JSON.parse(localStorage.getItem('sb-fmoskdxgjulagedzjxxk-auth-token') || '{}'); return (t.user && t.user.id) || ''; } catch (e) { return ''; } }
  try { var mA = localStorage.getItem(CHAVE + '-adm'); souAdmin = !!mA && mA === meuUid(); } catch (e) {}

  function ativo() { return souAdmin || regraTodos; }
  function sem() { try { return localStorage.getItem('saga-movimento') === 'reduzido'; } catch (e) { return false; } }
  function esc(t) { return window.sagaEsc ? window.sagaEsc(t) : String(t == null ? '' : t).replace(/[&<>"'`]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function $(id) { return document.getElementById(id); }
  function dois(n) { return String(n).padStart(2, '0'); }
  function hora(iso) { if (!iso) return ''; var d = new Date(iso); return dois(d.getHours()) + ':' + dois(d.getMinutes()); }
  function diaK(d) { return d.getFullYear() + '-' + dois(d.getMonth() + 1) + '-' + dois(d.getDate()); }
  var DS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], DSL = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

  var CSS = [
    /* palco (o mesmo desenho do Meu ponto) */
    'html.ag-novo .ag-palco{display:grid;gap:16px;margin:4px 0 6px;grid-template:"esq frente dir" auto/minmax(0,1fr) minmax(300px,1.1fr) minmax(0,1fr);align-items:stretch}',
    '.ag-frente{grid-area:frente;position:relative;display:flex;flex-direction:column;align-items:center;padding:18px 22px 20px;border-radius:28px;text-align:center;',
    '  background:linear-gradient(160deg,color-mix(in srgb,var(--gold) 16%,var(--panel)),var(--panel));border:1px solid color-mix(in srgb,var(--gold) 45%,transparent);',
    '  box-shadow:0 0 0 1px color-mix(in srgb,var(--gold) 12%,transparent),0 18px 40px -18px color-mix(in srgb,var(--gold) 45%,transparent)}',
    '.ag-lado{display:flex;flex-direction:column;align-items:stretch;padding:16px 16px 12px;border-radius:20px;background:var(--panel);border:1px solid var(--border);min-width:0}',
    '.ag-esq{grid-area:esq}.ag-dir{grid-area:dir}',
    '.ag-rot{font-size:11.5px;color:color-mix(in srgb,var(--muted) 72%,var(--text));font-weight:500;text-transform:uppercase;letter-spacing:.06em;text-align:center}',
    '.ag-tit{font-family:"Cormorant Garamond",serif;font-weight:600;font-size:22px;line-height:1.15;margin:2px 0 6px;color:var(--text);text-align:center}',
    '.ag-frente .ag-tit{font-size:24px}',
    '.ag-topo{display:flex;justify-content:space-between;width:100%;font-size:12.5px;font-weight:500;color:color-mix(in srgb,var(--muted) 62%,var(--text))}',
    '.ag-anel{position:relative;width:184px;margin:6px 0 4px}.ag-anel svg{display:block;width:100%;overflow:visible}.ag-anel circle{fill:none}',
    '.ag-anel .tr{stroke:color-mix(in srgb,var(--text) 13%,transparent);stroke-width:5}.ag-anel .ln,.ag-anel .luz{stroke:var(--gold);stroke-linecap:round}',
    '.ag-anel .ln{stroke-width:7;transition:stroke-dasharray .8s cubic-bezier(.22,.78,.25,1)}.ag-anel .luz{stroke-width:9;opacity:.5;filter:blur(5px);transition:stroke-dasharray .8s cubic-bezier(.22,.78,.25,1)}',
    '.ag-anel .meio{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;line-height:1.05}',
    '.ag-num{font-size:38px;font-weight:800;letter-spacing:-.03em;font-variant-numeric:lining-nums tabular-nums;color:var(--text)}.ag-num.longo{font-size:28px}',
    '.ag-anel .ag-rot{font-size:11px}',
    '.ag-prox{margin-top:8px;padding:10px 14px;border-radius:14px;border:1px solid var(--border);width:100%;text-align:left;font-size:13px;color:var(--text);background:color-mix(in srgb,var(--panel) 70%,transparent);cursor:pointer;font:inherit}',
    '.ag-prox b{display:block;font-size:15px;margin:1px 0}.ag-prox small{display:block;color:color-mix(in srgb,var(--muted) 72%,var(--text));font-size:12px}',
    '.ag-prox:hover{border-color:color-mix(in srgb,var(--gold) 55%,transparent)}.ag-prox.vazio{cursor:default;text-align:center}',
    '.ag-outra{margin-top:6px;font-size:12.5px;color:color-mix(in srgb,var(--muted) 72%,var(--text))}.ag-outra button{font:inherit;color:inherit;background:none;border:0;padding:4px 6px;cursor:pointer;text-decoration:underline;text-underline-offset:3px}',
    '.ag-it{display:flex;gap:10px;align-items:flex-start;padding:8px 4px;border-bottom:1px solid var(--border);text-align:left;width:100%;font-size:13px;color:var(--text);cursor:pointer;border-radius:8px;background:none;font:inherit}',
    '.ag-it:last-child{border-bottom:0}.ag-it:hover{background:color-mix(in srgb,var(--gold) 7%,transparent)}.ag-it:focus-visible{outline:2px solid var(--gold);outline-offset:1px}',
    '.ag-it .h{font-weight:700;font-variant-numeric:lining-nums tabular-nums;min-width:44px}.ag-it .q{flex:1;min-width:0;overflow-wrap:anywhere}.ag-it small{display:block;color:color-mix(in srgb,var(--muted) 72%,var(--text));font-size:11.5px}',
    '.ag-it i{width:9px;height:9px;border-radius:50%;margin-top:5px;flex-shrink:0;box-shadow:0 0 6px currentColor}',
    '.ag-it.foi .q,.ag-it.foi .h{color:color-mix(in srgb,var(--muted) 80%,var(--text))}.ag-it.foi .q>span{text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--muted) 70%,transparent)}',
    '.ag-tag{font-size:10.5px;font-weight:600;padding:2px 8px;border-radius:999px;border:1px solid var(--border);white-space:nowrap;color:color-mix(in srgb,var(--muted) 72%,var(--text))}',
    '.ag-dia{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:color-mix(in srgb,var(--muted) 72%,var(--text));margin:10px 0 2px;text-align:left}',
    '.ag-vazio{color:color-mix(in srgb,var(--muted) 72%,var(--text));font-size:13px;text-align:center;padding:14px 4px}',
    '.ag-erro{color:var(--text);font-size:12.5px;border:1px solid color-mix(in srgb,var(--danger,#e5484d) 55%,transparent);border-radius:12px;padding:8px 12px;margin:6px 0}',
    // cartões do lado com a altura do cartão do meio; a lista que passar rola por dentro (Dr. Victor, 01/01/2027)
    'html.ag-novo .ag-lado{height:0;min-height:100%;overflow:hidden}',
    '.ag-rola{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior-y:contain;margin:0 -8px;padding:0 8px;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--gold) 45%,transparent) transparent}',
    '.ag-rola::-webkit-scrollbar{width:6px}.ag-rola::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--gold) 45%,transparent);border-radius:6px}.ag-rola::-webkit-scrollbar-track{background:transparent}',
    '.ag-rola:has(>.ag-vazio:only-child),.ag-rola:has(>.ag-erro:only-child){display:flex;flex-direction:column;justify-content:center}',
    '.ag-mais{font-size:12px;color:color-mix(in srgb,var(--muted) 72%,var(--text));text-align:center;padding:6px 0 0}',
    '.ag-q{font-family:"Cormorant Garamond",serif;font-size:19px;font-weight:600;margin:14px 0 8px;color:var(--text)}',
    '.ag-semana{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;padding:12px;border-radius:18px;border:1px solid var(--border);background:var(--panel);margin:0 0 14px}',
    '.ag-sd{text-align:center;font-size:12.5px;color:color-mix(in srgb,var(--muted) 72%,var(--text));cursor:pointer;border-radius:12px;padding:4px 0;background:none;border:0;font:inherit}',
    '.ag-sd:hover{background:color-mix(in srgb,var(--gold) 7%,transparent)}.ag-sd .b{height:58px;display:flex;align-items:flex-end;justify-content:center;margin:6px 0 4px}',
    '.ag-sd .b i{width:20px;border-radius:7px;min-height:3px;background:color-mix(in srgb,var(--gold) 50%,transparent);transition:height .6s cubic-bezier(.22,.78,.25,1)}',
    '.ag-sd.hoje{color:var(--text);font-weight:600}.ag-sd.hoje .b i{background:var(--gold);box-shadow:0 0 12px color-mix(in srgb,var(--gold) 55%,transparent)}',
    '.ag-sd b{display:block;color:var(--text);font-variant-numeric:lining-nums tabular-nums}',
    '.ag-btn:not(#_d){font:inherit;font-size:15px;font-weight:600;min-height:46px;padding:0 28px;border-radius:999px;margin-top:12px;cursor:pointer;',
    '  border:1px solid var(--pp-bater-borda-c,color-mix(in srgb,var(--gold) 78%,transparent));background:var(--pp-bater-fundo,color-mix(in srgb,var(--gold) 26%,transparent));',
    '  color:var(--pp-bater-letra,var(--text));box-shadow:var(--pp-bater-sombra,0 0 16px color-mix(in srgb,var(--gold) 30%,transparent))}',
    '.ag-adm{font-size:12px;color:color-mix(in srgb,var(--muted) 72%,var(--text));text-align:center;margin:0 0 4px}.ag-adm button:not(#_d){font:inherit;font-size:12px;background:none;border:0;color:var(--text);text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:4px}',
    '@media(max-width:1100px){html.ag-novo .ag-palco{grid-template:"frente frente" auto "esq dir" auto/minmax(0,1fr) minmax(0,1fr)}html.ag-novo .ag-lado{height:380px;min-height:0}}',
    '@media(max-width:760px),(pointer:coarse) and (max-height:500px){html.ag-novo .ag-palco{grid-template:"frente" auto "esq" auto "dir" auto/minmax(0,1fr)}html.ag-novo .ag-lado{height:auto;max-height:360px;min-height:0}.ag-semana{gap:4px;padding:8px}.ag-sd{font-size:11px}.ag-it,.ag-sd,.ag-prox,.ag-outra button{min-height:40px}}',

    /* o calendário em relevo ("aspecto meio 3D"): cada dia é uma peça com luz em cima e sombra embaixo; só fundo e sombra
       mudam ao passar o mouse (a peça sobe 2 px com transform: nada muda de tamanho nem de lugar na grade) */
    'html.ag-novo .calendario-wrap{background:transparent;border:0;box-shadow:none;overflow:visible;backdrop-filter:none}',
    'html.ag-novo .dias-semana-header{border-bottom:0;margin:0 0 2px}',
    'html.ag-novo .grade-mes{gap:8px;padding:2px 2px 6px}',
    'html.ag-novo .celula-dia:not(#_d){border:1px solid color-mix(in srgb,var(--text) 9%,transparent);border-radius:14px;',
    '  background:linear-gradient(165deg,color-mix(in srgb,var(--text) 6%,var(--panel-solid,var(--panel))) 0%,var(--panel-solid,var(--panel)) 55%,color-mix(in srgb,#000 14%,var(--panel-solid,var(--panel))) 100%);',
    '  box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 12%,transparent),inset 0 -2px 0 color-mix(in srgb,#000 18%,transparent),0 8px 16px -10px rgba(0,0,0,.55);',
    '  transition:transform .26s cubic-bezier(.22,.78,.25,1),box-shadow .26s cubic-bezier(.22,.78,.25,1),border-color .26s;}',
    'html.ag-novo .celula-dia:not(#_d):hover{background:linear-gradient(165deg,color-mix(in srgb,var(--gold) 12%,var(--panel-solid,var(--panel))) 0%,var(--panel-solid,var(--panel)) 60%,color-mix(in srgb,#000 12%,var(--panel-solid,var(--panel))) 100%);',
    '  transform:translateY(-2px);border-color:color-mix(in srgb,var(--gold) 40%,transparent);box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 16%,transparent),inset 0 -2px 0 color-mix(in srgb,#000 18%,transparent),0 14px 22px -12px rgba(0,0,0,.6)}',
    'html.ag-novo .celula-dia.outro-mes:not(#_d){background:color-mix(in srgb,var(--panel-solid,var(--panel)) 55%,transparent);box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 5%,transparent);border-color:color-mix(in srgb,var(--text) 5%,transparent)}',
    'html.ag-novo .celula-dia.hoje:not(#_d){border-color:color-mix(in srgb,var(--gold) 70%,transparent);',
    '  background:linear-gradient(165deg,color-mix(in srgb,var(--gold) 24%,var(--panel-solid,var(--panel))) 0%,color-mix(in srgb,var(--gold) 8%,var(--panel-solid,var(--panel))) 60%,color-mix(in srgb,#000 10%,var(--panel-solid,var(--panel))) 100%);',
    '  box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 18%,transparent),0 0 0 1px color-mix(in srgb,var(--gold) 25%,transparent),0 12px 26px -12px color-mix(in srgb,var(--gold) 70%,transparent)}',
    'html.ag-novo .celula-dia.hoje .numero-dia{box-shadow:0 0 12px color-mix(in srgb,var(--gold) 70%,transparent)}',
    'html.ag-novo .numero-dia{width:26px;height:26px;font-size:12px}',
    'html.ag-novo .evento-mini{border-radius:7px;padding:3px 7px;font-size:10px;box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 10%,transparent),0 2px 5px -3px rgba(0,0,0,.6);border-left:3px solid var(--c,var(--gold))}',
    'html.ag-novo body[data-theme="light"] .celula-dia:not(#_d){background:linear-gradient(165deg,color-mix(in srgb,#fff 75%,var(--panel-solid,var(--panel))) 0%,color-mix(in srgb,#fff 30%,var(--panel-solid,var(--panel))) 60%,var(--panel-solid,var(--panel)) 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.85),inset 0 -2px 0 rgba(0,0,0,.06),0 8px 14px -10px rgba(20,30,60,.35)}',
    'html.ag-novo body[data-theme="light"] .celula-dia:not(#_d):hover{box-shadow:inset 0 1px 0 rgba(255,255,255,.9),0 14px 20px -12px rgba(20,30,60,.4)}',
    'html.ag-novo .calendario-copia{background:transparent}',
    'html.ag-novo body[data-theme="light"] .celula-dia.outro-mes:not(#_d){background:color-mix(in srgb,var(--text) 5%,transparent);box-shadow:inset 0 1px 2px rgba(20,30,60,.08)}',
    'html.ag-novo body[data-theme="light"] .celula-dia.hoje:not(#_d){background:linear-gradient(165deg,color-mix(in srgb,var(--gold) 22%,#fff) 0%,color-mix(in srgb,var(--gold) 10%,var(--panel-solid,var(--panel))) 100%)}',
    '@media(max-width:760px){html.ag-novo .grade-mes{gap:4px}html.ag-novo .celula-dia{border-radius:10px}}',
    'html.saga-sem-movimento.ag-novo .celula-dia,html.ag-novo.saga-sem-movimento .ag-anel .ln{transition:none}',

    /* painel do dia (ideia 1, 01/01/2027): linha do tempo do dia e o detalhe do compromisso DENTRO do painel (sem janela por cima) */
    '@media(min-width:761px){html.ag-novo .painel-dia{width:420px}}',
    '.agp-vista{will-change:transform,opacity}',
    '.agp-sec{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:color-mix(in srgb,var(--muted) 72%,var(--text));margin:4px 0 8px;font-weight:500}',
    '.agp-prazo{display:flex;gap:10px;align-items:center;width:100%;text-align:left;font:inherit;font-size:13px;color:var(--text);padding:9px 12px;margin:0 0 8px;border-radius:12px;border:1px solid var(--border);border-left:3px solid var(--c,var(--gold));background:var(--panel);cursor:pointer}',
    '.agp-prazo:hover{border-color:color-mix(in srgb,var(--gold) 45%,transparent)}',
    '.agp-linha{position:relative;margin:6px 0 10px;padding-left:64px}',
    '.agp-linha::before{content:"";position:absolute;left:52px;top:4px;bottom:4px;width:2px;border-radius:2px;background:color-mix(in srgb,var(--text) 12%,transparent)}',
    '.agp-ev{position:relative;display:block;width:100%;text-align:left;font:inherit;color:var(--text);margin:0 0 10px;padding:10px 12px;border-radius:12px;border:1px solid var(--border);background:var(--panel);cursor:pointer;transition:border-color .2s,transform .26s cubic-bezier(.22,.78,.25,1)}',
    '.agp-ev:hover{border-color:color-mix(in srgb,var(--c,var(--gold)) 60%,transparent);transform:translateX(2px)}',
    '.agp-ev:focus-visible{outline:2px solid var(--gold);outline-offset:2px}',
    '.agp-ev .agp-h{position:absolute;left:-64px;top:9px;width:44px;text-align:right;font-size:12.5px;font-weight:700;font-variant-numeric:lining-nums tabular-nums;color:var(--text)}',
    '.agp-ev .agp-h small{display:block;font-size:10.5px;font-weight:500;color:color-mix(in srgb,var(--muted) 72%,var(--text))}',
    '.agp-ev::before{content:"";position:absolute;left:-17px;top:13px;width:10px;height:10px;border-radius:50%;background:var(--c,var(--gold));box-shadow:0 0 0 3px var(--panel-solid,var(--panel)),0 0 8px var(--c,var(--gold))}',
    '.agp-ev b{display:block;font-size:13.5px;font-weight:600;overflow-wrap:anywhere}.agp-ev .ev-marca svg{width:11px;height:11px;margin-left:4px;vertical-align:-1px}',
    '.agp-ev small.agp-d{display:block;font-size:11.5px;color:color-mix(in srgb,var(--muted) 72%,var(--text));margin-top:2px;overflow-wrap:anywhere}',
    '.agp-ev.foi b{text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--muted) 70%,transparent);color:color-mix(in srgb,var(--muted) 80%,var(--text))}',
    '.agp-ev.ped{border-style:dashed}',
    '.agp-livre{position:relative;font-size:11.5px;color:color-mix(in srgb,var(--muted) 72%,var(--text));margin:-2px 0 10px;padding:2px 0 2px 2px}',
    '.agp-agora{position:relative;height:0;margin:2px 0 12px;border-top:2px solid var(--danger,#e5484d)}',
    '.agp-agora span{position:absolute;left:-64px;top:-9px;width:44px;text-align:right;font-size:11px;font-weight:700;color:var(--danger,#e5484d)}',
    '.agp-agora::before{content:"";position:absolute;left:-18px;top:-6px;width:10px;height:10px;border-radius:50%;background:var(--danger,#e5484d)}',
    '.agp-voltar:not(#_d){display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:12.5px;color:var(--text);background:none;border:0;padding:6px 8px 6px 2px;margin:0 0 10px;cursor:pointer;min-height:32px}',
    '.agp-voltar svg{width:14px;height:14px}',
    '.agp-det{border-radius:16px;border:1px solid var(--border);background:var(--panel);padding:16px;border-top:4px solid var(--c,var(--gold))}',
    '.agp-tipo{display:inline-block;font-size:11px;font-weight:600;padding:2px 10px;border-radius:999px;border:1px solid color-mix(in srgb,var(--c,var(--gold)) 60%,transparent);color:var(--text);background:color-mix(in srgb,var(--c,var(--gold)) 14%,transparent)}',
    '.agp-det h3{font-family:"Cormorant Garamond",serif;font-size:22px;font-weight:600;line-height:1.2;margin:10px 0 4px;color:var(--text);overflow-wrap:anywhere}',
    '.agp-quando{font-size:13px;color:var(--text);font-weight:500}',
    '.agp-campos{margin:12px 0 0;display:grid;gap:10px}',
    '.agp-campo span{display:block;font-size:10.5px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted);font-weight:500;margin-bottom:2px}',
    '.agp-campo div{font-size:13px;color:var(--text);overflow-wrap:anywhere}.agp-campo a{color:var(--text);text-decoration:underline;text-underline-offset:3px}',
    '.agp-aviso{margin:12px 0 0;font-size:12.5px;color:var(--text);padding:8px 12px;border-radius:10px;border:1px solid var(--border)}',
    '.agp-acoes{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}',
    '.agp-acoes button:not(#_d){font:inherit;font-size:13px;min-height:34px;padding:0 14px;border-radius:999px;cursor:pointer;color:var(--text);background:none;border:1px solid transparent}',
    '.agp-acoes button.prin:not(#_d){font-weight:600;border-color:color-mix(in srgb,var(--gold) 60%,transparent);background:color-mix(in srgb,var(--gold) 14%,transparent)}',
    '.agp-acoes button:not(#_d):hover{background:color-mix(in srgb,var(--gold) 10%,transparent)}',
    '.agp-acoes button:disabled{opacity:.55;cursor:default}',
    '.agp-erro{margin-top:10px;font-size:12.5px;color:var(--text);border:1px solid color-mix(in srgb,var(--danger,#e5484d) 55%,transparent);border-radius:10px;padding:8px 12px}',
    '@media(max-width:760px),(pointer:coarse) and (max-height:500px){.agp-ev,.agp-prazo,.agp-acoes button:not(#_d),.agp-voltar:not(#_d){min-height:40px}}'
  ].join('\n');

  function estilo() { if ($('agNovoEstilo')) return; var s = document.createElement('style'); s.id = 'agNovoEstilo'; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------- montar o palco (uma vez) ---------- */
  function montar() {
    if (montado) return true;
    var head = document.querySelector('.header-pagina'); if (!head) return false;
    montado = true; estilo(); document.documentElement.classList.add('ag-novo');
    var adm = document.createElement('div'); adm.className = 'ag-adm'; adm.id = 'agAdm';
    var p = document.createElement('div'); p.className = 'ag-palco'; p.id = 'agPalco';
    p.innerHTML = '<div class="ag-lado ag-esq" id="agEsq"></div>' +
      '<section class="ag-frente" aria-label="Agora"><div class="ag-topo"><span id="agData"></span><span id="agEscopo"></span></div><h2 class="ag-tit">Agora</h2>' +
      '<div class="ag-anel"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="tr" cx="60" cy="60" r="52"/><g transform="rotate(-90 60 60)">' +
      '<circle class="luz" id="agLuz" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="0 200"/><circle class="ln" id="agLn" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="0 200"/></g></svg>' +
      '<div class="meio"><span class="ag-num" id="agNum">…</span><span class="ag-rot" id="agNumRot">hoje</span></div></div>' +
      '<button type="button" class="ag-prox vazio" id="agProx">Carregando…</button>' +
      '<button type="button" class="ag-btn" id="agNovoBtn">+ Novo compromisso</button>' +
      '<div class="ag-outra"><button type="button" id="agAtend">Marcar atendimento</button>·<button type="button" id="agHorarios">Meus horários</button></div></section>' +
      '<div class="ag-lado ag-dir" id="agDir"></div>';
    var q = document.createElement('div'); q.className = 'ag-q'; q.textContent = 'Compromissos dos próximos 7 dias';
    var sm = document.createElement('div'); sm.className = 'ag-semana'; sm.id = 'agSemana';
    head.after(adm); adm.after(p); p.after(q); q.after(sm);
    $('agNovoBtn').addEventListener('click', function () { if (window.abrirModalNovoCompromisso) window.abrirModalNovoCompromisso(); });
    $('agAtend').addEventListener('click', function () { clicarTexto(/Marcar atendimento/); });
    $('agHorarios').addEventListener('click', function () { clicarTexto(/Meus horários/); });
    p.addEventListener('click', abrirItem); sm.addEventListener('click', irParaDia);
    p.addEventListener('keydown', function (ev) { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.closest('[data-ag-i]')) { ev.preventDefault(); abrirItem(ev); } });
    adm.addEventListener('click', function (ev) { if (ev.target.closest('#agLiberar')) trocarRegra(); });
    linhaAdm();
    return true;
  }
  function clicarTexto(re) {
    var b = [].slice.call(document.querySelectorAll('.barra-calendario button, .barra-calendario .btn-view, .barra-calendario [role=button], .barra-calendario a')).find(function (x) { return re.test(x.textContent) && !x.closest('#agPalco'); });
    if (b) b.click();
  }
  function linhaAdm() {
    var a = $('agAdm'); if (!a) return;
    a.innerHTML = souAdmin ? (regraTodos ? 'Agenda nova liberada para a equipe' : 'Agenda nova: por enquanto só você vê') + ' · <button type="button" id="agLiberar">' + (regraTodos ? 'Voltar a só eu ver' : 'Liberar para a equipe') + '</button>' : '';
    a.hidden = !souAdmin;
  }
  async function trocarRegra() {
    var novo = !regraTodos;
    if (window.sagaConfirmar && !(await window.sagaConfirmar(novo ? 'Liberar a Agenda nova para a equipe?' : 'Voltar a Agenda nova só para você?',
      novo ? 'Todos passam a ver o quadro "Agora", as listas e o calendário em relevo na Agenda. Dá para voltar quando quiser.' : 'A equipe volta a ver a Agenda do jeito de antes.', novo ? 'Liberar' : 'Voltar', false))) return;
    var r = await window._sb.rpc('tela_nova_salvar', { p_tela: 'agenda', p_todos: novo });
    if (r.error) { if (window.showToast) window.showToast('Não foi possível mudar: ' + esc(window.sagaErroBanco ? window.sagaErroBanco(r.error) : r.error.message), 'error'); return; }
    regraTodos = !!(r.data && r.data.agenda);
    try { localStorage.setItem(CHAVE, JSON.stringify({ todos: regraTodos })); } catch (e) {}
    linhaAdm();
    if (window.showToast) window.showToast(regraTodos ? 'Agenda nova liberada para a equipe.' : 'Agenda nova de volta só para você.', 'success');
  }

  /* ---------- dados: hoje e os próximos 7 dias (independe do mês aberto no calendário) ---------- */
  var ultimaChave = null, ultimaLeitura = 0;
  async function ler() {
    var v = ++pedido, agora = new Date();
    ultimaChave = [window.escopoAgenda, window.filtroPessoaAg || '', window.filtroPerfilAg || ''].join('|'); ultimaLeitura = Date.now();
    var ini = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate()), fim = new Date(ini); fim.setDate(fim.getDate() + 7); fim.setMilliseconds(-1);
    var sb = window._sb, escrit = window.escopoAgenda === 'escritorio', eu = window.meuPerfilId;
    if (!sb || !eu) return;
    var sel = (window.COLUNAS_COMP || 'id, titulo, tipo, data_hora_inicio, data_hora_fim, local_ou_link, criado_por_id, processo_id, responsavel_id, concluido, repete, repete_ate, visibilidade') +
      ', cli_f:pessoas!pessoa_id(nome_completo,codigo), proc_f:processos!processo_id(codigo,numero_processo_cnj,tit_f:pessoas!pessoa_id(nome_completo,codigo))' + (escrit ? ', proc_area:processos!processo_id(status_funil!status_id(fase))' : '');
    var base = function () {
      var q = sb.from('compromissos').select(sel);
      if (escrit) { q = q.eq('visibilidade', 'escritorio'); if (window.filtroPessoaAg) q = q.or('criado_por_id.eq.' + window.filtroPessoaAg + ',responsavel_id.eq.' + window.filtroPessoaAg); }
      else q = q.or('criado_por_id.eq.' + eu + ',responsavel_id.eq.' + eu);
      return q;
    };
    var iso = function (d) { return diaK(d); };
    try {
      var rs = await Promise.all([
        base().eq('repete', 'nao').gte('data_hora_inicio', ini.toISOString()).lte('data_hora_inicio', fim.toISOString()).order('data_hora_inicio'),
        base().neq('repete', 'nao').lte('data_hora_inicio', fim.toISOString()),
        escrit ? (window.prazosIntimacoesEscritorio ? window.prazosIntimacoesEscritorio(ini, fim) : Promise.resolve({ data: [] }))
          : sb.from('tarefas').select('id, titulo, tipo, data_prazo, responsavel_id, concluida').eq('responsavel_id', eu).eq('concluida', false).gte('data_prazo', iso(ini)).lte('data_prazo', iso(fim))
      ]);
      if (v !== pedido) return;
      for (var i = 0; i < rs.length; i++) if (rs[i] && rs[i].error) throw rs[i].error;
      var comps = (rs[0].data || []).concat(window.expandirRepeticoes ? window.expandirRepeticoes(rs[1].data || [], ini, fim) : [])
        .sort(function (a, b) { return String(a.data_hora_inicio).localeCompare(String(b.data_hora_inicio)); });
      if (escrit && window.filtroPerfilAg && window.perfisDoEventoAg) comps = comps.filter(function (c) { return window.perfisDoEventoAg(c).indexOf(window.filtroPerfilAg) >= 0; });
      ultimo = { comps: comps, tars: rs[2].data || [], erro: null, ini: ini };
    } catch (e) {
      if (v !== pedido) return;
      ultimo = { comps: [], tars: [], erro: e, ini: ini };
    }
    desenhar();
  }

  /* ---------- desenhar ---------- */
  var ITENS = [];
  function cor(c) { return window.corDoTipo ? window.corDoTipo(c.tipo) : 'var(--gold)'; }
  function rotulo(c) { return window.rotuloEvento ? window.rotuloEvento(c) : (c.titulo || c.tipo || 'Compromisso'); }
  function onde(c) {
    var p = [];
    var cod = (c.proc_f && c.proc_f.codigo) || (c.cli_f && c.cli_f.codigo);
    if (cod) p.push(cod);
    if (c.local_ou_link && !/^https?:/i.test(c.local_ou_link)) p.push(c.local_ou_link);
    else if (c.local_ou_link) p.push('Link da reunião');
    return p.join(' · ');
  }
  function passou(c, agora) { if (c.concluido) return true; var f = c.data_hora_fim ? new Date(c.data_hora_fim) : new Date(new Date(c.data_hora_inicio).getTime() + 30 * 60000); return f < agora; }
  function itemHtml(x, foi) {
    var i = ITENS.push(x) - 1;
    if (x.t === 'tar') return '<div class="ag-it" role="button" tabindex="0" data-ag-i="' + i + '"><span class="h">Prazo</span><i style="color:' + (window.COR_TAREFA || '#e8b84c') + ';background:' + (window.COR_TAREFA || '#e8b84c') + '"></i><div class="q"><span>' + esc(x.o.titulo || 'Tarefa') + '</span><small>Tarefa</small></div></div>';
    var c = x.o, k = cor(c), vis = c.visibilidade === 'escritorio' ? 'Escritório' : 'Particular';
    return '<div class="ag-it' + (foi ? ' foi' : '') + '" role="button" tabindex="0" data-ag-i="' + i + '"><span class="h">' + esc(hora(c.data_hora_inicio)) + '</span><i style="color:' + esc(k) + ';background:' + esc(k) + '"></i>' +
      '<div class="q"><span>' + esc(rotulo(c)) + '</span>' + (onde(c) ? '<small>' + esc(onde(c)) + '</small>' : '') + '</div>' + (window.escopoAgenda === 'escritorio' ? '' : '<span class="ag-tag">' + vis + '</span>') + '</div>';
  }
  function desenhar() {
    if (!ultimo || !montar()) return;
    ITENS = [];
    var agora = new Date(), hk = diaK(agora), d = ultimo;
    var deHoje = d.comps.filter(function (c) { return diaK(new Date(c.data_hora_inicio)) === hk; });
    var tarHoje = d.tars.filter(function (t) { return String(t.data_prazo || '').slice(0, 10) === hk; });
    var foram = deHoje.filter(function (c) { return passou(c, agora); }).length, total = deHoje.length;
    $('agData').textContent = DSL[agora.getDay()] + ', ' + dois(agora.getDate()) + '/' + dois(agora.getMonth() + 1);
    $('agEscopo').textContent = window.escopoAgenda === 'escritorio' ? 'Agenda do escritório' : 'Minha agenda';
    var num = total ? foram + ' de ' + total : '0';
    $('agNum').textContent = num; $('agNum').classList.toggle('longo', num.length > 6);
    $('agNumRot').textContent = total ? 'já foram hoje' : 'compromissos hoje';
    var f = total ? Math.round(foram / total * 100) : 0;
    $('agLn').setAttribute('stroke-dasharray', f + ' 200'); $('agLuz').setAttribute('stroke-dasharray', f + ' 200');
    // próximo compromisso (hoje ou nos próximos dias)
    var prox = d.comps.find(function (c) { return !c.concluido && new Date(c.data_hora_inicio) > agora; });
    var pb = $('agProx');
    if (d.erro) { pb.className = 'ag-prox vazio'; pb.innerHTML = '<span class="ag-erro" style="display:block">Não deu para ler a agenda: ' + esc(window.sagaErroBanco ? window.sagaErroBanco(d.erro) : (d.erro.message || 'erro')) + '</span>'; pb.onclick = function () { ler(); }; }
    else if (prox) {
      var t = new Date(prox.data_hora_inicio), min = Math.round((t - agora) / 60000), falta = min < 60 ? 'daqui a ' + min + ' min' : min < 1440 ? 'daqui a ' + Math.floor(min / 60) + 'h' + dois(min % 60) : DSL[t.getDay()].toLowerCase() + ', ' + dois(t.getDate()) + '/' + dois(t.getMonth() + 1);
      var ix = ITENS.push({ t: 'comp', o: prox }) - 1;
      pb.className = 'ag-prox'; pb.setAttribute('data-ag-i', ix); pb.onclick = null;
      pb.innerHTML = '<small>Próximo · ' + esc(falta) + '</small><b>' + esc(hora(prox.data_hora_inicio)) + ' · ' + esc(rotulo(prox)) + '</b>' + (onde(prox) ? '<small>' + esc(onde(prox)) + '</small>' : '');
    } else { pb.className = 'ag-prox vazio'; pb.removeAttribute('data-ag-i'); pb.onclick = null; pb.innerHTML = '<small>Nada marcado nos próximos 7 dias</small>'; }
    // esquerda: hoje
    var listaHoje = tarHoje.map(function (t) { return itemHtml({ t: 'tar', o: t }); }).concat(deHoje.map(function (c) { return itemHtml({ t: 'comp', o: c }, passou(c, agora)); }));
    $('agEsq').innerHTML = '<span class="ag-rot">Hoje, ' + DS[agora.getDay()] + ' ' + dois(agora.getDate()) + '/' + dois(agora.getMonth() + 1) + '</span><div class="ag-tit">' + (total + tarHoje.length ? (total + tarHoje.length) + ((total + tarHoje.length) === 1 ? ' compromisso' : ' compromissos') : 'Dia livre') + '</div><div class="ag-rola">' +
      (d.erro ? '<div class="ag-erro">Não deu para ler: ' + esc(window.sagaErroBanco ? window.sagaErroBanco(d.erro) : (d.erro.message || 'erro')) + '</div>' : (listaHoje.join('') || '<div class="ag-vazio">Nada marcado para hoje.</div>')) + '</div>';
    // direita: próximos dias
    var grupos = {}, ordem = [], n = 0, mostrados = 0;
    d.comps.concat(d.tars.map(function (t) { return { _tar: t, data_hora_inicio: String(t.data_prazo).slice(0, 10) + 'T23:59:00' }; })).forEach(function (c) {
      var k = diaK(new Date(c.data_hora_inicio)); if (k <= hk) return;
      if (!grupos[k]) { grupos[k] = []; ordem.push(k); } grupos[k].push(c); n++;
    });
    ordem.sort();
    var html = ordem.map(function (k) {
      if (mostrados >= 60) return '';
      var dd = new Date(k + 'T12:00:00'), it = grupos[k].sort(function (a, b) { return String(a.data_hora_inicio).localeCompare(String(b.data_hora_inicio)); }).filter(function () { return mostrados++ < 60; });
      return '<div class="ag-dia">' + DS[dd.getDay()] + ' ' + dois(dd.getDate()) + '/' + dois(dd.getMonth() + 1) + '</div>' + it.map(function (c) { return c._tar ? itemHtml({ t: 'tar', o: c._tar }) : itemHtml({ t: 'comp', o: c }); }).join('');
    }).join('');
    $('agDir').innerHTML = '<span class="ag-rot">Próximos dias</span><div class="ag-tit">' + (n ? n + (n === 1 ? ' compromisso' : ' compromissos') : 'Nada marcado') + '</div><div class="ag-rola">' +
      (d.erro ? '' : (html || '<div class="ag-vazio">Nada marcado para os próximos 7 dias.</div>')) + (n > mostrados ? '<div class="ag-mais">e mais ' + (n - mostrados) + ' no calendário</div>' : '') + '</div>';
    // barras dos próximos 7 dias
    var cont = [], mx = 1;
    for (var i = 0; i < 7; i++) {
      var dia = new Date(d.ini); dia.setDate(dia.getDate() + i); var k2 = diaK(dia);
      var q = d.comps.filter(function (c) { return diaK(new Date(c.data_hora_inicio)) === k2; }).length + d.tars.filter(function (t) { return String(t.data_prazo || '').slice(0, 10) === k2; }).length;
      cont.push({ d: dia, k: k2, n: q }); if (q > mx) mx = q;
    }
    $('agSemana').innerHTML = cont.map(function (x, i) {
      return '<button type="button" class="ag-sd' + (i === 0 ? ' hoje' : '') + '" data-ag-dia="' + x.k + '" title="Ver ' + DSL[x.d.getDay()].toLowerCase() + ' no calendário">' + DS[x.d.getDay()] + ' ' + dois(x.d.getDate()) +
        '<div class="b"><i style="height:' + (x.n ? Math.max(8, x.n / mx * 100) : 0) + '%"></i></div><b>' + (x.n || '–') + '</b></button>';
    }).join('');
  }
  function abrirItem(ev) {
    var el = ev.target.closest('[data-ag-i]'); if (!el) return;
    var x = ITENS[+el.getAttribute('data-ag-i')]; if (!x) return;
    if (x.t === 'tar') { if (window.abrirModalTarefa) window.abrirModalTarefa(x.o); }
    else if (window.abrirModalCompromisso) window.abrirModalCompromisso(x.o);
  }
  function irParaDia(ev) {
    var b = ev.target.closest('[data-ag-dia]'); if (!b) return;
    var p = b.dataset.agDia.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
    if (window.abrirPainelDia && window.viewAtual === 'mes' && window.dataAtual && window.dataAtual.getMonth() === d.getMonth() && window.dataAtual.getFullYear() === d.getFullYear()) { window.abrirPainelDia(d); return; }
    if (window.dataAtual) { var ant = window.dataAtual; window.dataAtual = d; if (window.atualizarPeriodoTexto) window.atualizarPeriodoTexto(); if (window.carregarEventos) window.carregarEventos(Math.sign(d - ant) || 1); }
  }

  /* ---------- troca de mês/visão mais fluida (só com a Agenda nova) ---------- */
  function trocarTransicao() {
    var orig = window.renderizarView; if (typeof orig !== 'function' || orig._agNovo) return;
    var nova = function (transicao) {
      if (!ativo() || !transicao || sem() || !document.documentElement.classList.contains('ag-novo')) return orig.call(this, transicao);
      var wrap = $('calendarioWrap'), cont = wrap && wrap.querySelector('.calendario-conteudo');
      var copia = cont ? cont.cloneNode(true) : null;
      var r = orig.call(this, undefined); // desenha na hora, sem a passagem antiga
      cont = wrap && wrap.querySelector('.calendario-conteudo'); if (!cont || !cont.animate) return r;
      var visao = transicao === 'visao', dir = transicao === 1 ? 1 : -1, curva = 'cubic-bezier(.22,.78,.25,1)';
      if (copia) {
        copia.classList.add('calendario-copia'); copia.setAttribute('aria-hidden', 'true'); copia.inert = true;
        copia.querySelectorAll('[id]').forEach(function (e) { e.removeAttribute('id'); });
        wrap.style.position = wrap.style.position || 'relative'; wrap.appendChild(copia);
        var sai = copia.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: visao ? 'scale(1.02)' : 'translateX(' + (dir * -36) + 'px)' }], { duration: 240, easing: curva, fill: 'forwards' });
        sai.finished.then(function () { copia.remove(); }, function () { copia.remove(); });
      }
      var celulas = cont.querySelectorAll('.celula-dia');
      if (celulas.length && !visao) {
        // cada dia entra com um leve atraso, da coluna de onde veio o movimento: a grade "vira" como cartas
        celulas.forEach(function (c, i) {
          var col = i % 7, lin = Math.floor(i / 7), ordem = (dir > 0 ? col : 6 - col) + lin;
          c.animate([{ opacity: 0, transform: 'translateX(' + (dir * 18) + 'px) translateY(6px) scale(.97)' }, { opacity: 1, transform: 'none' }],
            { duration: 380, delay: Math.min(ordem * 22, 260), easing: curva, fill: 'backwards' });
        });
      } else {
        cont.animate([{ opacity: 0, transform: visao ? 'scale(.975)' : 'translateX(' + (dir * 40) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: curva });
      }
      return r;
    };
    nova._agNovo = true; window.renderizarView = nova;
  }

  /* ---------- painel do dia (ideia 1, 01/01/2027, Dr. Victor: "Pode fazer a ideia 1 da Agenda") ----------
     Clicar num dia abre o painel ao lado com a LINHA DO TEMPO do dia (prazos em cima, compromissos pela hora, o "agora" e
     as horas livres). Clicar num compromisso (no painel, no calendário ou no quadro do alto) mostra o DETALHE dentro do
     mesmo painel, com a seta de voltar: nada de janela por cima. Editar, excluir, a conversa do atendimento e o resto
     continuam na janela de sempre, que abre pelo botão "Editar" / "Abrir o atendimento". */
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var origPainel = null, origModal = null, pdDia = null, pdDet = null, pdVista = 'lista', pdItens = [];
  var SVG_VOLTAR = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 18l-6-6 6-6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function painelAberto() { var o = $('painelDiaOverlay'); return !!(o && o.classList.contains('aberto')); }
  function mesmoEv(a, b) { return a && b && a.id === b.id && String(a.data_hora_inicio) === String(b.data_hora_inicio); }
  function minDe(iso) { var d = new Date(iso); return d.getHours() * 60 + d.getMinutes(); }
  function hm(m) { return dois(Math.floor(m / 60)) + ':' + dois(m % 60); }
  function nomePessoa(id) { var n = window.nomesRoscasAgenda && window.nomesRoscasAgenda.get ? window.nomesRoscasAgenda.get(id) : ''; return n || ''; }
  function erroTxt(e) { return window.sagaErroBanco ? window.sagaErroBanco(e) : ((e && e.message) || 'erro'); }
  function animar(el, dir) {
    if (!el || !el.animate || sem()) return;
    el.animate([{ opacity: 0, transform: 'translateX(' + (dir * 26) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.22,.78,.25,1)' });
  }
  function evDoDia(dia) { try { return window.eventosNoDia ? window.eventosNoDia(dia) : { comp: [], tar: [] }; } catch (e) { return { comp: [], tar: [] }; } }

  function htmlLista(dia) {
    pdItens = [];
    var ev = evDoDia(dia), comps = ev.comp.slice().sort(function (a, b) { return new Date(a.data_hora_inicio) - new Date(b.data_hora_inicio); });
    var h = '';
    if (ev.tar.length) {
      h += '<div class="agp-sec">' + (ev.tar.length === 1 ? 'Prazo do dia' : 'Prazos do dia') + '</div>';
      ev.tar.forEach(function (t) {
        var i = pdItens.push({ t: 'tar', o: t }) - 1, k = window.COR_TAREFA || '#e8b84c';
        h += '<button type="button" class="agp-prazo" data-agp="' + i + '" style="--c:' + esc(k) + '"><span><b style="font-weight:600">' + esc(t.titulo || 'Tarefa') + '</b>' +
          (t.cliente ? '<small class="agp-d" style="display:block;font-size:11.5px;color:color-mix(in srgb,var(--muted) 72%,var(--text))">' + esc(t.cliente) + '</small>' : '') + '</span></button>';
      });
    }
    if (!comps.length) return h + (ev.tar.length ? '' : '<div class="ag-vazio">Nenhum compromisso neste dia.</div>');
    h += '<div class="agp-sec">Linha do tempo</div><div class="agp-linha">';
    var agora = new Date(), hoje = diaK(agora) === diaK(dia), mAgora = agora.getHours() * 60 + agora.getMinutes(), agoraPosto = !hoje, fimAnt = null;
    comps.forEach(function (c) {
      var ini = minDe(c.data_hora_inicio), fim = c.data_hora_fim ? minDe(c.data_hora_fim) : ini + 30;
      if (diaK(new Date(c.data_hora_inicio)) !== diaK(dia)) ini = 0;
      if (fimAnt != null && ini - fimAnt >= 60) h += '<div class="agp-livre">Livre das ' + hm(fimAnt) + ' às ' + hm(ini) + '</div>';
      if (!agoraPosto && mAgora < ini) { h += '<div class="agp-agora" aria-label="Agora"><span>' + hm(mAgora) + '</span></div>'; agoraPosto = true; }
      var i = pdItens.push({ t: 'comp', o: c }) - 1, k = cor(c);
      var det = [window.nomeDoTipo ? window.nomeDoTipo(c.tipo) : c.tipo].concat(onde(c) ? [onde(c)] : []).filter(Boolean).join(' · ');
      h += '<button type="button" class="agp-ev' + (c.concluido ? ' foi' : '') + (c.situacao === 'solicitado' ? ' ped' : '') + '" data-agp="' + i + '" style="--c:' + esc(k) + '">' +
        '<span class="agp-h">' + esc(hora(c.data_hora_inicio)) + (c.data_hora_fim ? '<small>' + esc(hora(c.data_hora_fim)) + '</small>' : '') + '</span>' +
        '<b>' + esc(rotulo(c)) + (window.marcasEvento ? window.marcasEvento(c) : '') + '</b>' + (det ? '<small class="agp-d">' + esc(det) + '</small>' : '') +
        (c.situacao === 'solicitado' ? '<small class="agp-d">Pedido de atendimento: aguardando confirmação</small>' : c.concluido ? '<small class="agp-d">Concluído</small>' : '') + '</button>';
      fimAnt = Math.max(fimAnt || 0, fim);
    });
    if (!agoraPosto) h += '<div class="agp-agora" aria-label="Agora"><span>' + hm(mAgora) + '</span></div>';
    return h + '</div>';
  }

  function podeEditar(c) { var eu = window.meuPerfilId; return c.criado_por_id === eu || c.responsavel_id === eu || (c.visibilidade === 'escritorio' && window.podeEditarEscritorio); }
  function htmlDetalhe(c) {
    var d = new Date(c.data_hora_inicio), k = cor(c), eu = window.meuPerfilId, serie = c._serie || c;
    var quando = DSL[d.getDay()] + ', ' + dois(d.getDate()) + '/' + dois(d.getMonth() + 1) + '/' + d.getFullYear() + ' · ' + hora(c.data_hora_inicio) + (c.data_hora_fim ? ' às ' + hora(c.data_hora_fim) : '');
    var campos = [];
    var pessoa = nomePessoa(c.responsavel_id || c.criado_por_id);
    if (pessoa) campos.push(['Agenda de', esc(pessoa) + (c.criado_por_id && c.responsavel_id && c.criado_por_id !== c.responsavel_id && nomePessoa(c.criado_por_id) ? ' · marcado por ' + esc(nomePessoa(c.criado_por_id)) : '')]);
    if (!c.modalidade) campos.push(['Quem vê', c.visibilidade === 'escritorio' ? 'Agenda do escritório (todos veem)' : 'Particular (só quem criou e a pessoa da agenda)']);
    if (serie.repete && serie.repete !== 'nao') campos.push(['Repete', esc((window.rotuloRepete ? window.rotuloRepete(serie) : serie.repete) + (serie.repete_ate ? ', até ' + serie.repete_ate.split('-').reverse().join('/') : '')) + (c._serie ? ' · concluir aqui vale só para esta data' : '')]);
    if (c.modalidade) campos.push(['Atendimento', esc((c.modalidade === 'presencial' ? 'Presencial' : 'Telepresencial') + (c.canal ? ' · ' + (c.canal === 'meet' ? 'Google Meet' : c.canal === 'whatsapp' ? 'WhatsApp' : c.canal) : ''))]);
    if (c.cli_f && c.cli_f.nome_completo) campos.push(['Cliente', esc(c.cli_f.nome_completo) + (c.cli_f.codigo ? ' · ' + esc(c.cli_f.codigo) : '')]);
    if (c.proc_f) {
      var num = c.proc_f.numero_processo_cnj ? (window.sagaFmt ? window.sagaFmt.cnj(c.proc_f.numero_processo_cnj) : c.proc_f.numero_processo_cnj) : 'sem número';
      campos.push(['Processo', esc([c.proc_f.codigo, num, c.proc_f.tit_f && c.proc_f.tit_f.nome_completo].filter(Boolean).join(' · '))]);
    } else if (c.processo_id) campos.push(['Processo', 'Ligado a um processo']);
    if (c.local_ou_link) {
      var url = window.sagaUrlSegura ? window.sagaUrlSegura(c.local_ou_link, { http: true }) : '';
      campos.push([url ? 'Link' : 'Local', url ? '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(/meet\.google/i.test(url) ? 'Entrar no Google Meet' : 'Abrir o link') + '</a>' : esc(c.local_ou_link)]);
    }
    if (c.observacao) campos.push(['Observação', window.SagaTexto && window.SagaTexto.html ? window.SagaTexto.html(c.observacao) : esc(c.observacao).replace(/\n/g, '<br>')]);
    var pend = c.situacao === 'solicitado', souResp = c.responsavel_id === eu, edita = podeEditar(c);
    var aviso = '';
    if (pend) aviso = souResp ? 'Pedido de atendimento para você: confirme ou recuse.' : 'Pedido enviado: aguardando ' + esc(nomePessoa(c.responsavel_id) || 'a pessoa') + ' confirmar.';
    else if (c.concluido) aviso = 'Concluído' + (c.concluido_em && !c._serie ? ' em ' + esc(new Date(c.concluido_em).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })) : '') + (c.comentario_conclusao ? ': ' + esc(String(c.comentario_conclusao).replace(/<[^>]*>/g, ' ').trim().slice(0, 280)) : '.');
    else if (!edita) aviso = 'Só leitura: quem muda este compromisso é quem criou ou a pessoa da agenda.';
    var acoes = [];
    if (pend && souResp) { acoes.push('<button type="button" class="prin" data-agp-acao="aceitar">Confirmar</button>'); acoes.push('<button type="button" data-agp-acao="recusar">Recusar</button>'); }
    if (c.modalidade) acoes.push('<button type="button" class="' + (pend && souResp ? '' : 'prin') + '" data-agp-acao="janela">Abrir o atendimento</button>');
    else {
      if (edita && !pend) acoes.push('<button type="button" class="prin" data-agp-acao="concluir">' + (c.concluido ? (c._serie ? 'Reabrir esta data' : 'Reabrir') : (c._serie ? 'Concluir esta data' : 'Concluir')) + '</button>');
      acoes.push('<button type="button" data-agp-acao="janela">' + (edita ? 'Editar' : 'Ver na janela') + '</button>');
    }
    return '<button type="button" class="agp-voltar" data-agp-acao="voltar">' + SVG_VOLTAR + 'Voltar para o dia ' + d.getDate() + ' de ' + MESES[d.getMonth()] + '</button>' +
      '<div class="agp-det" style="--c:' + esc(k) + '"><span class="agp-tipo">' + esc(window.nomeDoTipo ? window.nomeDoTipo(c.tipo) : (c.tipo || 'Compromisso')) + '</span>' +
      '<h3>' + esc(c.titulo || 'Compromisso') + (window.marcasEvento ? window.marcasEvento(c) : '') + '</h3><div class="agp-quando">' + esc(quando) + '</div>' +
      (aviso ? '<div class="agp-aviso">' + aviso + '</div>' : '') +
      '<div class="agp-campos">' + campos.map(function (x) { return '<div class="agp-campo"><span>' + x[0] + '</span><div>' + x[1] + '</div></div>'; }).join('') + '</div>' +
      '<div class="agp-acoes">' + acoes.join('') + '</div><div id="agpErro"></div></div>';
  }

  function cabecalho(dia) {
    var ev = evDoDia(dia), total = ev.comp.length + ev.tar.length;
    var hoje = diaK(dia) === diaK(new Date());
    $('painelDiaData').textContent = (hoje ? 'Hoje, ' : '') + dia.getDate() + ' de ' + MESES[dia.getMonth()];
    $('painelDiaSub').textContent = DSL[dia.getDay()] + ' · ' + (total ? total + (total === 1 ? ' evento agendado' : ' eventos agendados') : 'dia livre');
  }
  function mostrar(vista, dir, foco) {
    var lista = $('listaEventosPainel'), novo = $('btnNovoEvPainel'); if (!lista || !pdDia) return;
    pdVista = vista; cabecalho(pdDia);
    lista.classList.add('agp-vista');
    lista.innerHTML = vista === 'det' && pdDet ? htmlDetalhe(pdDet) : htmlLista(pdDia);
    if (novo) novo.hidden = vista === 'det';
    if (dir) animar(lista, dir);
    var painel = lista.closest('.painel-dia'); if (painel && dir) painel.scrollTop = 0;
    if (vista === 'det') { var v = lista.querySelector('.agp-voltar'); if (v && foco !== false) v.focus({ preventScroll: true }); }
    else if (foco) { var alvo = [].slice.call(lista.querySelectorAll('[data-agp]')).find(function (b) { var x = pdItens[+b.getAttribute('data-agp')]; return x && x.t === 'comp' && mesmoEv(x.o, foco); }); if (alvo) alvo.focus({ preventScroll: true }); }
  }
  function abrirPainelNovo(date) {
    if (!ativo() || !origPainel) return origPainel ? origPainel.apply(this, arguments) : undefined;
    var dia = new Date(date), mudou = !pdDia || diaK(pdDia) !== diaK(dia);
    window.painelDiaAtual = dia; pdDia = dia;
    if (mudou || !painelAberto()) pdDet = null;
    // depois de gravar na janela, a tela chama o painel de novo: se o detalhe estava aberto, ele volta atualizado
    if (pdDet) { var ach = evDoDia(dia).comp.find(function (c) { return mesmoEv(c, pdDet); }) || evDoDia(dia).comp.find(function (c) { return c.id === pdDet.id; }); pdDet = ach || null; }
    var jaAberto = painelAberto();
    mostrar(pdDet ? 'det' : 'lista', jaAberto && mudou ? 1 : 0, false);
    $('painelDiaOverlay').classList.add('aberto');
  }
  function abrirDetalhe(c) {
    if (!c) return;
    var d = new Date(c.data_hora_inicio), dia = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var jaAberto = painelAberto() && pdDia && diaK(pdDia) === diaK(dia);
    pdDia = dia; window.painelDiaAtual = dia; pdDet = c;
    mostrar('det', jaAberto ? 1 : 0);
    $('painelDiaOverlay').classList.add('aberto');
  }
  function abrirModalNovo(c) {
    // a janela de sempre fica para editar/excluir e para a conversa do atendimento (chamada pelo próprio painel)
    if (!ativo() || !origModal || abrirModalNovo._janela) return origModal ? origModal.apply(this, arguments) : undefined;
    abrirDetalhe(c);
  }
  function janelaCompleta(c) { abrirModalNovo._janela = true; try { origModal(c); } finally { abrirModalNovo._janela = false; } }

  async function acao(nome, botao) {
    var c = pdDet; if (!c) return;
    if (nome === 'voltar') { var antes = pdDet; pdDet = null; mostrar('lista', -1, antes); return; }
    if (nome === 'janela') { janelaCompleta(c); return; }
    var sb = window._sb, caixa = $('agpErro'); if (!sb) return;
    if (caixa) caixa.innerHTML = '';
    var r, ok;
    if (nome === 'concluir') {
      var concluir = !c.concluido;
      if (concluir && window.sagaConfirmar && !(await window.sagaConfirmar(c._serie ? 'Concluir esta data?' : 'Concluir o compromisso?', 'O compromisso fica riscado na agenda. Dá para reabrir depois.', c._serie ? 'Concluir esta data' : 'Concluir', false))) return;
      if (botao) botao.disabled = true;
      r = c._serie ? await sb.rpc('agenda_concluir_ocorrencia', { p_id: c.id, p_data: c._dia, p_concluido: concluir })
        : await sb.rpc('agenda_concluir', { p_id: c.id, p_concluido: concluir, p_comentario: c.comentario_conclusao || null });
      ok = concluir ? 'Compromisso concluído.' : 'Compromisso reaberto.';
    } else if (nome === 'aceitar' || nome === 'recusar') {
      var aceitar = nome === 'aceitar', motivo = null;
      if (!aceitar && window.sagaPerguntar) { motivo = await window.sagaPerguntar('Recusar o pedido de atendimento', 'Se quiser, diga o motivo para quem pediu.', { rotulo: 'Motivo (opcional)', botao: 'Recusar', linhas: 3 }); if (motivo === null) return; }
      if (botao) botao.disabled = true;
      r = await sb.rpc('agenda_responder', { p_compromisso: c.id, p_aceitar: aceitar, p_motivo: motivo || null });
      ok = aceitar ? 'Atendimento confirmado.' : 'Pedido recusado.';
    } else return;
    if (r && r.error) {
      if (botao) botao.disabled = false;
      caixa = $('agpErro'); if (caixa) caixa.innerHTML = '<div class="agp-erro">Não foi possível salvar: ' + esc(erroTxt(r.error)) + '. Tente de novo.</div>';
      return;
    }
    if (window.showToast) window.showToast(ok, 'sucesso');
    if (window.carregarEventos) await window.carregarEventos();
    atualizarPainel();
  }
  // depois de qualquer leitura da agenda (gravou, excluiu, trocou de agenda), o painel aberto acompanha
  function atualizarPainel() {
    if (!ativo() || !painelAberto() || !pdDia) return;
    if (pdDet) {
      var lista = evDoDia(pdDia).comp, ach = lista.find(function (c) { return mesmoEv(c, pdDet); }) || lista.find(function (c) { return c.id === pdDet.id; });
      pdDet = ach || null;
      mostrar(pdDet ? 'det' : 'lista', 0, false);
    } else mostrar('lista', 0, false);
  }
  function ligarPainel() {
    if (origPainel || typeof window.abrirPainelDia !== 'function' || typeof window.abrirModalCompromisso !== 'function') return;
    origPainel = window.abrirPainelDia; origModal = window.abrirModalCompromisso;
    abrirPainelNovo._agNovo = abrirModalNovo._agNovo = true;
    window.abrirPainelDia = abrirPainelNovo; window.abrirModalCompromisso = abrirModalNovo;
    var lista = $('listaEventosPainel');
    if (lista) lista.addEventListener('click', function (ev) {
      if (!ativo()) return;
      var a = ev.target.closest('[data-agp-acao]'); if (a) { ev.stopPropagation(); acao(a.getAttribute('data-agp-acao'), a); return; }
      var b = ev.target.closest('[data-agp]'); if (!b) return;
      ev.stopPropagation();
      var x = pdItens[+b.getAttribute('data-agp')]; if (!x) return;
      if (x.t === 'tar') { if (window.abrirModalTarefa) window.abrirModalTarefa(x.o); return; }
      pdDet = x.o; mostrar('det', 1);
    });
    var ov = $('painelDiaOverlay');
    if (ov) ov.addEventListener('keydown', function (ev) {
      if (ev.key === 'Backspace' && ativo() && pdVista === 'det' && !/INPUT|TEXTAREA|SELECT/.test((ev.target.tagName || ''))) { ev.preventDefault(); acao('voltar'); }
    });
  }

  /* ---------- ligar ---------- */
  function ligar() {
    // depois de cada leitura da agenda (troca de agenda, filtro de perfil/pessoa, gravar um compromisso) o palco lê de novo
    var orig = window.carregarEventos;
    if (typeof orig === 'function' && !orig._agNovo) {
      // 31/12 (lentidão): trocar de mês, semana ou visão NÃO lê de novo (o quadro é sempre de hoje a +7 dias); lê de novo
      // só ao gravar/atualizar (chamada sem argumento), ao trocar Minha agenda/Escritório, perfil ou pessoa, ou depois de 5 min
      var embrulho = function (transicao) {
        var r = orig.apply(this, arguments);
        var chave = [window.escopoAgenda, window.filtroPessoaAg || '', window.filtroPerfilAg || ''].join('|');
        var precisa = transicao == null || chave !== ultimaChave || (Date.now() - ultimaLeitura) > 300000;
        if (precisa) Promise.resolve(r).then(function () { if (ativo()) { clearTimeout(timer); timer = setTimeout(ler, 150); } });
        Promise.resolve(r).then(atualizarPainel, function () {});
        return r;
      };
      embrulho._agNovo = true; window.carregarEventos = embrulho;
    }
    trocarTransicao();
    ligarPainel();
    if (ativo()) { montar(); ler(); }
    setInterval(function () { if (!document.hidden && ativo() && ultimo) desenhar(); }, 60000);
  }
  function regra() {
    if (!window._sb) return;
    Promise.all([
      window.sagaPerfil ? window.sagaPerfil().catch(function () { return null; }) : Promise.resolve(null),
      Promise.resolve(window._sb.rpc('tela_nova_regra')).catch(function () { return { error: true }; })
    ]).then(function (rs) {
      var adm = !!(rs[0] && rs[0].eh_administrador), todos = !!(rs[1] && !rs[1].error && rs[1].data && rs[1].data.agenda === true);
      var antes = ativo();
      souAdmin = adm; regraTodos = todos;
      try { localStorage.setItem(CHAVE, JSON.stringify({ todos: todos })); if (adm && meuUid()) localStorage.setItem(CHAVE + '-adm', meuUid()); else localStorage.removeItem(CHAVE + '-adm'); } catch (e) {}
      if (ativo() && !antes) { montar(); ler(); }
      if (!ativo() && antes && $('agPalco') && window.sagaRecarregar) window.sagaRecarregar();
      linhaAdm();
    });
  }
  if (ativo()) { estilo(); document.documentElement.classList.add('ag-novo'); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { ligar(); regra(); }); else { ligar(); regra(); }
  window.SagaAgendaNova = { ativo: ativo, ler: ler };
})();
