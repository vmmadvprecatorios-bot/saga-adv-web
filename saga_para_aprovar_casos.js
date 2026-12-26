/* =====================================================================
   SAGA · Para aprovar POR CASO (03/12/2026, Dr. Victor pelo Diário 5; plano aprovado:
   https://claude.ai/artifact/WgEZSmRtnfAas7YXVAVaY1)
   "Abre um monte de aba... quero clicar numa opção e ter 3 ou 4 opções; a estrutura do agente do meu computador."
   Cada PROCESSO vira um CASO com 5 etapas: Autos > Estratégia > Petição > Protocolo > Relatório (opcional).
   Entrada com 4 opções: Esperando você · Com as agentes · Para protocolar · Sem processo.
   Dentro do caso: a trilha, "Agora" (o que espera a decisão: os MESMOS cartões e botões de antes), a CONVERSA do caso
   (os recados das agentes com o processo; "Fazer agora") e "Neste processo" (histórico).
   Nada some: o jeito antigo continua em Mais > "Ver do jeito antigo" (localStorage saga-aprovar-modo = 'antigo').
   Sem SQL: lê o agente_entregas_painel (pendentes, ajuste, decididas), o agente_recados_painel e os autos_envios.
   Carregado por 1 linha no fim do agentes_aprovar.html; troca carregar()/desenhar() da tela só no modo caso.
   Erros sempre à vista. Movimento: entrada suave (respeita "Efeitos de movimento").
   ===================================================================== */
(function(){
  'use strict';
  if(window.SagaCasos) return;
  function $(id){ return document.getElementById(id); }
  function esc(v){ return window.sagaEsc ? window.sagaEsc(v) : String(v == null ? '' : v).replace(/[&<>"'`]/g, function(c){ return '&#' + c.charCodeAt(0) + ';'; }); }
  function erroTxt(e){ return (window.sagaErroBanco ? window.sagaErroBanco(e) : (e && e.message)) || 'erro desconhecido'; }
  function dBR(d){ if(!d) return ''; var s = String(d).slice(0, 10).split('-'); return s.length === 3 ? s[2] + '/' + s[1] + '/' + s[0] : String(d); }
  /* 15/12/2026: entrega antiga da Luísa mostra o nome dela; o resto é da Renata */
  function quemFez(e){ return /^(triagem|luisa|manutencao|coordenador)$/.test(String((e && e.agente) || '')) ? 'Luísa' : 'Renata'; }
  function dhBR(d){ if(!d) return ''; var x = new Date(d); if(isNaN(x)) return ''; return x.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' ' + x.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); }
  function semAc(s){ return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function fmtCnj(n){ return window.sagaFmt && sagaFmt.cnj ? sagaFmt.cnj(n) : (n || ''); }
  function hojeISO(){ var d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  function diasAte(p){ if(!p) return null; return Math.round((new Date(String(p).slice(0, 10) + 'T12:00:00') - new Date(hojeISO() + 'T12:00:00')) / 86400000); }
  var FICHA = 'ficha_cliente_padrao_metalico_FINAL.html';
  var MODO_KEY = 'saga-aprovar-modo';
  var PECA_NOME = { impulso: 'Impulso processual', manifestacao: 'Manifestação', inicial_pss: 'Inicial do PSS', cumprimento: 'Cumprimento de sentença', recurso: 'Recurso', outra: 'Petição' };
  var PECA_AG = ['na_fila', 'em_preparo', 'em_revisao', 'revisao_ajustar', 'ajustar', 'erro'];

  var C = { msgLim: {}, listaY: 0, visao: 'casos', graf: null, on: true, n: 'espera', caso: null, casos: {}, sem: [], ajuste: [], decididas: [], recados: [], autos: [], erros: [], busca: '', tribs: [], menu: null, carregando: false, vez: 0, para: 'renata' };
  try{ if(localStorage.getItem(MODO_KEY) === 'antigo') C.on = false; var vv = localStorage.getItem('saga-aprovar-visao'); if(vv === 'lista' || vv === 'quadro') C.visao = vv; }catch(e){}
  try{ var q = new URLSearchParams(location.search); if(q.get('caso')) C.caso = q.get('caso'); if(q.get('casos')) C.n = q.get('casos'); if(q.get('aba') || q.get('recados')) { if(!q.get('caso')) C.on = C.on && !q.get('aba'); } }catch(e){}

  /* ---------- estilo ---------- */
  function estilo(){
    if($('cxEstilo')) return;
    var s = document.createElement('style'); s.id = 'cxEstilo';
    s.textContent =
      'html.cx-on .abas-setor,html.cx-on #subPet,html.cx-on .barra,html.cx-on #resumo,html.cx-on #comRenata,html.cx-on #qualidade,html.cx-on #autonomia:not(.cx-ver),html.cx-on #extraAba,html.cx-on #axBtnQuem,html.cx-on #axBtnRecados,html.cx-on #axBtnRelatorio{display:none!important}' +
      '.cx-entra{animation:cxEntra .26s cubic-bezier(.22,.78,.25,1) both}@keyframes cxEntra{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}' +
      'html.sem-movimento .cx-entra{animation:none}' +
      '.cx-topo{display:flex;gap:4px;align-items:center;justify-content:flex-end;flex-wrap:wrap;position:relative}' +
      '.cx-n1{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 12px}' +
      '.cx-n1 button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;padding:12px 14px;border-radius:14px;border:1px solid var(--border-soft);background:var(--panel);min-width:0;height:auto}' +
      '.cx-n1 button.active{border-color:color-mix(in srgb,var(--gold) 65%,transparent);background:color-mix(in srgb,var(--gold) 10%,var(--panel))}' +
      '.cx-n1 .q{font-family:"Cormorant Garamond",serif;font-size:30px;font-weight:600;line-height:1;font-variant-numeric:lining-nums tabular-nums}' +
      '.cx-n1 .t{font-size:13px;font-weight:500}.cx-n1 .d{font-size:11.5px;color:var(--muted)}' +
      '.cx-busca{display:flex;gap:8px;margin:0 0 12px}.cx-busca input{flex:1;min-width:0;height:36px;border-radius:999px;border:1px solid var(--border-soft);background:var(--panel-solid);padding:0 14px;font-size:12.5px;outline:0}' +
      '.cx-lista{display:flex;flex-direction:column;gap:8px}' +
      '.cx-caso{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 14px;align-items:center;padding:13px 16px;border:1px solid var(--border-soft);border-radius:14px;background:var(--panel);cursor:pointer;text-align:left;width:100%;height:auto}' +
      '.cx-caso:hover,.cx-caso:focus-visible{border-color:color-mix(in srgb,var(--gold) 45%,transparent)}' +
      '.cx-nome{font-weight:600;font-size:14px}.cx-cod{font-size:11.5px;color:var(--muted);margin-left:6px;font-weight:400}' +
      '.cx-num{font-size:11.5px;color:var(--muted);white-space:nowrap}.cx-caso:focus-visible{outline:2px solid var(--gold);outline-offset:2px}.cx-cod .saga-trib,.cx-num .saga-trib{margin-left:4px}' +
      '.cx-espera{font-size:13px;margin-top:3px;line-height:1.45}.cx-espera b{color:var(--gold);font-weight:600}.cx-espera span{color:var(--muted);font-size:12px}' +
      '.cx-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.cx-chip{font-size:11px;padding:2px 9px;border-radius:999px;border:1px solid var(--border-soft);font-weight:500;color:color-mix(in srgb,var(--text) 82%,var(--muted))}' +
      '.cx-dir{display:flex;flex-direction:column;align-items:flex-end;gap:6px}' +
      '.cx-mini{display:flex;gap:3px}.cx-mini i{width:22px;height:5px;border-radius:3px;background:color-mix(in srgb,var(--text) 14%,transparent)}' +
      '.cx-mini i.f{background:color-mix(in srgb,var(--success,#4cc38a) 70%,transparent)}.cx-mini i.a{background:var(--gold)}.cx-mini i.g{background:color-mix(in srgb,var(--gold) 40%,transparent)}.cx-mini i.x{background:transparent;border:1px dashed color-mix(in srgb,var(--text) 22%,transparent)}' +
      '.cx-grp{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:16px 2px 6px;font-weight:600}' +
      '.cx-voltar{font-size:12.5px;color:var(--muted);margin-bottom:6px;height:30px;padding:0 10px}' +
      '.cx-cab{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:12px}' +
      '.cx-cab h2{font-family:"Cormorant Garamond",serif;font-size:28px;font-weight:600;line-height:1.1}' +
      '.cx-sub{font-size:12px;color:var(--muted);margin-top:4px;display:flex;gap:10px;flex-wrap:wrap;align-items:center}' +
      '.cx-trilha{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin-bottom:14px}' +
      '.cx-et{padding:9px 11px;border-radius:12px;border:1px solid var(--border-soft);background:var(--panel);min-width:0}' +
      '.cx-et .n{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:600}.cx-et .s{font-size:12.5px;margin-top:2px;font-weight:500}' +
      '.cx-et.f .s{color:color-mix(in srgb,var(--success,#4cc38a) 70%,var(--text))}.cx-et.a{border-color:var(--gold);background:color-mix(in srgb,var(--gold) 12%,var(--panel))}.cx-et.a .s{color:var(--gold)}' +
      '.cx-et.g .s{color:color-mix(in srgb,var(--gold) 70%,var(--text))}.cx-et.x .s,.cx-et.p .s{color:var(--muted);font-weight:400}' +
      '.cx-grade{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:14px;align-items:start}' +
      '.cx-cx{border:1px solid var(--border-soft);border-radius:16px;background:var(--panel);overflow:hidden;margin-bottom:14px}' +
      '.cx-cx.agora{border-color:color-mix(in srgb,var(--gold) 55%,transparent)}' +
      '.cx-cxcab{padding:12px 16px;border-bottom:1px solid var(--border-soft);display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap}' +
      '.cx-cxcab h3{font-family:"Cormorant Garamond",serif;font-size:20px;font-weight:600}.cx-cxcab small{font-size:11.5px;color:var(--muted)}' +
      '.cx-conv{padding:14px 16px;display:flex;flex-direction:column;gap:10px}' +
      '.cx-mais-msg{align-self:center;font-size:12px}' +
      '.cx-busca{align-items:center;flex-wrap:wrap}.cx-visoes{display:inline-flex;gap:3px;flex-wrap:wrap}' +
      '#cxGraf{margin:0 0 12px}#cxGraf[hidden]{display:none}' +
      '.cx-trib{width:auto;min-width:170px;max-width:260px;flex:0 0 auto}.cx-trib .mm-btn{border-radius:999px}.cx-trib .mm-painel{z-index:60}.cx-trib-selo{white-space:nowrap}' +
      '.cx-filtro{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:12.5px;margin:0 2px 10px;color:var(--muted)}' +
      '.cx-tab{overflow-x:auto;border:1px solid var(--border-soft);border-radius:14px;background:var(--panel)}' +
      '.cx-tab table{border-collapse:collapse;width:100%;min-width:720px;font-size:12.5px}' +
      '.cx-tab th{text-align:left;font-size:10.5px;letter-spacing:.07em;text-transform:uppercase;color:var(--muted);padding:9px 12px;border-bottom:1px solid var(--border-soft);font-weight:600}' +
      '.cx-tab td{padding:9px 12px;border-bottom:1px solid var(--border-soft);vertical-align:top}.cx-tab tr:last-child td{border-bottom:0}' +
      '.cx-tab tbody tr{cursor:pointer}.cx-tab tbody tr:hover td{background:color-mix(in srgb,var(--gold) 6%,transparent)}' +
      '.cx-quadro{display:grid;grid-template-columns:repeat(4,minmax(240px,1fr));gap:10px;overflow-x:auto;padding-bottom:4px}' +
      '.cx-col{border:1px solid var(--border-soft);border-radius:14px;background:color-mix(in srgb,var(--panel) 70%,transparent);min-width:0;display:flex;flex-direction:column}' +
      '.cx-col h4{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);padding:10px 12px;border-bottom:1px solid var(--border-soft);display:flex;justify-content:space-between;font-weight:600}' +
      '.cx-col .cx-lista{padding:8px;gap:6px}.cx-col .cx-caso{grid-template-columns:1fr;padding:10px 12px}.cx-col .cx-dir{flex-direction:row;align-items:center;flex-wrap:wrap}' +
      '.cx-onde a,.cx-onde button{margin-top:4px}' +
      '.cx-msg{max-width:88%;padding:9px 12px;border-radius:14px;font-size:13px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}' +
      '.cx-msg .q{font-size:10.5px;color:var(--muted);margin-bottom:3px;font-weight:600;letter-spacing:.03em;white-space:normal}' +
      '.cx-msg.ag{background:color-mix(in srgb,var(--text) 6%,transparent);align-self:flex-start;border-bottom-left-radius:4px}' +
      '.cx-msg.eu{background:color-mix(in srgb,var(--gold) 14%,transparent);align-self:flex-end;border-bottom-right-radius:4px}' +
      '.cx-msg.sis{align-self:center;font-size:11.5px;color:var(--muted);padding:2px 10px;text-align:center;max-width:96%}' +
      '.cx-esc{border-top:1px solid var(--border-soft);padding:10px 12px;display:flex;flex-direction:column;gap:6px}' +
      '.cx-esc textarea{width:100%;min-height:56px;border-radius:12px;border:1px solid var(--border-soft);background:var(--panel-solid);padding:9px 11px;font-size:13px;resize:vertical;outline:0}' +
      '.cx-esc .r{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}' +
      '.cx-item{padding:10px 16px;border-bottom:1px solid var(--border-soft);font-size:12.5px;display:flex;flex-direction:column;gap:2px}.cx-item:last-child{border-bottom:0}' +
      '.cx-item .t{font-weight:600;font-size:13px}.cx-item .d{color:var(--muted)}' +
      '.cx-vazio{padding:22px 16px;color:var(--muted);font-size:13px;text-align:center}' +
      '.cx-menu{position:absolute;right:0;top:36px;min-width:290px;max-width:calc(100vw - 32px);border:1px solid var(--border-soft);border-radius:14px;background:var(--panel-solid);box-shadow:0 18px 40px rgba(0,0,0,.35);padding:6px;z-index:40}' +
      '.cx-menu button{display:flex;flex-direction:column;align-items:flex-start;width:100%;text-align:left;padding:9px 11px;border-radius:10px;font-size:13px;font-weight:500;height:auto}' +
      '.cx-menu button span{font-size:11.5px;color:var(--muted);font-weight:400;margin-top:2px}' +
      '.cx-sem{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}' +
      '.cx-erro{border:1px solid color-mix(in srgb,var(--danger,#e5484d) 60%,transparent);color:var(--text);background:color-mix(in srgb,var(--danger,#e5484d) 10%,transparent);border-radius:12px;padding:10px 14px;font-size:12.5px;margin-bottom:12px}' +
      'html.cx-on .cx-caso-tela .ped [data-ax-recado],html.cx-on .cx-caso-tela .ped .acoes a.lnk[href^="ficha_"]{display:none!important}' +
      '.cx-bloco{display:flex;flex-direction:column;min-width:0}.cx-bloco.aberto>.cx-caso{border-color:color-mix(in srgb,var(--gold) 60%,transparent);border-bottom-left-radius:0;border-bottom-right-radius:0;background:color-mix(in srgb,var(--gold) 6%,var(--panel))}' +
      '.cx-exp{border:1px solid color-mix(in srgb,var(--gold) 40%,transparent);border-top:0;border-radius:0 0 14px 14px;padding:12px 12px 2px;background:color-mix(in srgb,var(--panel) 85%,transparent);min-width:0}' +
      '.cx-exp-tr>td{padding:0 8px 10px!important;cursor:default;background:none!important}.cx-exp-tr .cx-exp{border-top:1px solid color-mix(in srgb,var(--gold) 40%,transparent);border-radius:12px}.cx-tab tbody tr.cx-exp-tr{cursor:default}.cx-tab tbody tr.aberto td{background:color-mix(in srgb,var(--gold) 8%,transparent)}' +
      '.cx-exp-lnk{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 10px}' +
      '.cx-seta{width:9px;height:9px;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:rotate(45deg);margin:2px 4px 0;transition:transform .32s cubic-bezier(.22,.78,.25,1)}.cx-bloco.aberto .cx-seta{transform:rotate(225deg)}html.sem-movimento .cx-seta{transition:none}' +
      '.cx-exp [data-ax-recado],.cx-exp .ped .acoes a.lnk[href^="ficha_"]{display:none!important}.cx-col .cx-grade,.cx-col .cx-trilha{grid-template-columns:1fr}.cx-col .cx-exp{padding:8px 6px 0}' +
      '.cx-pausa{font-size:12px;color:color-mix(in srgb,var(--warning,#e0a93b) 62%,var(--text));margin-top:4px}' +
      '#cxTopoWrap{display:inline-flex}.cx-agora-corpo .ped{border-bottom:1px solid var(--border-soft)}.cx-agora-corpo .ped:last-child{border-bottom:0}' +
      '@media(max-width:900px){.cx-grade{grid-template-columns:1fr}.cx-n1{grid-template-columns:repeat(2,minmax(0,1fr))}.cx-sem{grid-template-columns:1fr}}' +
      '@media(max-width:600px){.cx-trilha{display:flex;overflow-x:auto;overscroll-behavior-x:contain}.cx-et{flex:0 0 120px}.cx-caso{grid-template-columns:1fr}.cx-dir{align-items:flex-start;flex-direction:row;flex-wrap:wrap}.cx-msg{max-width:96%}.cx-topo .btn{min-height:40px}}';
    document.head.appendChild(s);
  }

  /* ---------- carregar (modo caso) ---------- */
  async function rpc(nome, args){ var r = await window._sb.rpc(nome, args || {}); return r; }
  async function carregarCasos(){
    var vez = ++C.vez; C.carregando = true; C.erros = [];
    if(!C.caso) desenharCasos();
    var P = window.P;
    var res = await Promise.all([
      rpc('agente_entregas_painel', { p_situacao: 'pendentes', p_agente: null, p_busca: null }),
      rpc('agente_entregas_painel', { p_situacao: 'ajuste', p_agente: null, p_busca: null }),
      /* 25/12/2026 (velocidade, bloco 703): o histórico vem SEM os textos (o caso só mostra título, data e quem decidiu) */
      rpc('agente_entregas_painel', { p_situacao: 'decididas_leve', p_agente: null, p_busca: null }),
      rpc('agente_recados_painel', { p_agente: null, p_arquivadas: false }),
      rpc('renata_ativa', {}).catch(function(e){ return { error: e }; }),
      /* 19/12 (bloco 639): e-mails que o robô não entendeu */
      (window.SagaRadarAprovar ? SagaRadarAprovar.carregar() : Promise.resolve({ lista: [] })).catch(function(e){ return { lista: [], erro: e }; }),
      Promise.resolve(window._sb.from('autos_envios').select('id,processo_id,pessoa_id,tipo,peca_descricao,paginas,situacao,enviado_em,analisado_em,aprovado_em,entrega_id,erro,apoio_entrega_id,arquivo_situacao,ciclo_fim_em,processos(codigo,numero_processo_cnj,pessoa_id,pessoas(nome_completo))').eq('ativo', true).order('enviado_em', { ascending: false }).limit(400))
    ]).catch(function(e){ return [{ error: e }, {}, {}, {}, {}, {}, {}]; });
    var rAt = res.splice(4, 1)[0]; C.renataAtiva = !!(rAt && !rAt.error && rAt.data === true);
    var rEm = res.splice(4, 1)[0] || {}; C.emails = rEm.lista || [];
    if(vez !== C.vez) return;
    C.carregando = false;
    var pend = res[0];
    if(pend.error){ P.erro = pend.error; P.lista = []; P.dados = null; desenharCasos(); return; }
    P.erro = null; P.sit = 'pendentes'; P.dados = pend.data || {}; P.marcados = {};
    C.ajuste = (res[1] && !res[1].error && res[1].data && res[1].data.entregas) || [];
    C.decididas = (res[2] && !res[2].error && res[2].data && res[2].data.entregas) || [];
    if(res[1] && res[1].error) C.erros.push('as entregas que voltaram para ajuste: ' + erroTxt(res[1].error));
    if(res[2] && res[2].error) C.erros.push('o histórico (decididas): ' + erroTxt(res[2].error));
    C.recados = (res[3] && !res[3].error && res[3].data && res[3].data.conversas) || [];
    if(res[3] && res[3].error) C.erros.push('as conversas com as agentes: ' + erroTxt(res[3].error));
    C.autos = (res[4] && !res[4].error && res[4].data) || [];
    if(res[4] && res[4].error) C.erros.push('os autos subidos: ' + erroTxt(res[4].error));
    if(rEm.erro) C.erros.push('os e-mails que o robô não entendeu: ' + erroTxt(rEm.erro));
    /* os botões da tela antiga procuram a entrega em P.lista: pendentes, ajuste e decididas */
    var vistos = {}; P.lista = [];
    [(P.dados.entregas || []), C.ajuste, C.decididas].forEach(function(l){ l.forEach(function(e){ if(!vistos[e.id]){ vistos[e.id] = 1; P.lista.push(e); } }); });
    P.apoio = C.autos.filter(function(a){ return a.situacao === 'apoio' && !a.ciclo_fim_em; });
    agrupar();
    desenharCasos();
    carregarRetornos(vez);
    try{ if(window.desenharAutonomia) window.desenharAutonomia(); }catch(e){}
    try{ var ab = $('axBadge'), nr = $('cxNRec'); if(ab && nr) nr.textContent = !ab.hidden && ab.textContent.trim() ? ab.textContent.trim() : ''; }catch(e){}
  }

  /* ---------- retorno sugerido depois do protocolo (bloco 555) ---------- */
  async function carregarRetornos(vez){
    var ids = Object.keys(C.casos).filter(function(k){ var c = C.casos[k]; return c.protEm && (Date.now() - new Date(c.protEm)) < 45 * 86400000; });
    if(!ids.length) return;
    var r = await Promise.resolve(window._sb.from('compromissos').select('processo_id,data_hora_inicio,concluido').eq('tipo', 'retorno').in('processo_id', ids));
    if(vez !== C.vez) return;
    if(r.error){ C.erros.push('os retornos agendados: ' + erroTxt(r.error)); desenharCasos(); return; }
    ids.forEach(function(pid){
      var c = C.casos[pid];
      c.retornoMarcado = (r.data || []).filter(function(x){ return x.processo_id === pid && !x.concluido && x.data_hora_inicio > c.protEm; })[0] || null;
      c.retornoFalta = !c.retornoMarcado;
      etapas(c);
    });
    desenharCasos();
  }

  /* ---------- agrupar por processo ---------- */
  function caso(pid, base){
    var c = C.casos[pid];
    if(!c){ c = C.casos[pid] = { pid: pid, cliente: null, codigo: null, numero: null, pessoa_id: null, pend: [], aju: [], dec: [], pecas: [], prot: [], pedidos: [], autos: [], conv: [], emails: [] }; }
    if(base){
      if(!c.cliente && base.cliente) c.cliente = base.cliente;
      if(!c.codigo && base.codigo) c.codigo = base.codigo;
      if(!c.numero && base.numero) c.numero = base.numero;
      if(!c.pessoa_id && base.pessoa_id) c.pessoa_id = base.pessoa_id;
    }
    return c;
  }
  function agrupar(){
    var P = window.P, d = P.dados || {};
    C.casos = {}; C.sem = [];
    (d.entregas || []).forEach(function(e){ if(e.processo_id) caso(e.processo_id, e).pend.push(e); else C.sem.push({ k: 'entrega', e: e }); });
    C.ajuste.forEach(function(e){ if(e.processo_id) caso(e.processo_id, e).aju.push(e); else C.sem.push({ k: 'ajuste', e: e }); });
    C.decididas.forEach(function(e){ if(e.processo_id) caso(e.processo_id, e).dec.push(e); });
    (d.pecas_com_a_renata || []).forEach(function(k){ if(k.processo_id) caso(k.processo_id, k).pecas.push(k); });
    (d.falta_protocolar || []).forEach(function(k){ if(k.processo_id) caso(k.processo_id, k).prot.push(k); });
    (d.pedidos || []).forEach(function(q){ if(q.processo_id && ['na_fila', 'em_andamento', 'erro'].indexOf(q.situacao) >= 0) caso(q.processo_id, null).pedidos.push(q); else if(!q.processo_id && ['na_fila', 'em_andamento', 'erro'].indexOf(q.situacao) >= 0) C.sem.push({ k: 'pedido', q: q }); });
    C.autos.forEach(function(a){ if(a.processo_id && C.casos[a.processo_id]) C.casos[a.processo_id].autos.push(a); });
    C.autos.forEach(function(a){ if(a.processo_id && !C.casos[a.processo_id] && ['na_fila', 'analisando', 'proposta', 'erro'].indexOf(a.situacao) >= 0) caso(a.processo_id, baseAutos(a)).autos.push(a); });
    (C.emails || []).forEach(function(m){ if(m.processo_id) caso(m.processo_id, { cliente: m.cliente, codigo: m.codigo, numero: m.numero, pessoa_id: m.pessoa_id }).emails.push(m); else C.sem.push({ k: 'email', m: m }); });
    C.recados.forEach(function(cv){ if(cv.processo_id){ caso(cv.processo_id, { cliente: cv.cliente, codigo: cv.codigo, numero: cv.numero, pessoa_id: cv.pessoa_id }).conv.push(cv); } else C.sem.push({ k: 'recado', cv: cv }); });
    Object.keys(C.casos).forEach(function(pid){ etapas(C.casos[pid]); });
  }
  function baseAutos(a){ var p = a.processos || {}; return { cliente: p.pessoas && p.pessoas.nome_completo, codigo: p.codigo, numero: p.numero_processo_cnj, pessoa_id: p.pessoa_id || a.pessoa_id }; }
  function tem(l, f){ return l.some(f); }
  /* 03/12 (Dr. Victor): todo número de processo com o botão do tribunal (copia o número e abre a consulta) */
  // 04/12 (Dr. Victor): número do processo sempre com copiar + atalho do tribunal; nome do cliente com copiar
  function trib(n){ return n ? (window.sagaIconeCopiar ? sagaIconeCopiar(fmtCnj(n), 'Número do processo') : '') + (window.SagaTribunais && SagaTribunais.icone ? SagaTribunais.icone(n) : '') : ''; }
  function cpN(t){ return t && window.sagaIconeCopiar ? sagaIconeCopiar(t, 'Nome') : ''; }
  function pecaEtapaInicial(k){ return k.situacao === 'aguardando_aprovacao' || k.situacao === 'depois'; }
  function etapas(c){
    var est = { autos: 'x', estrategia: 'p', peticao: 'p', protocolo: 'p', relatorio: 'x' }, txt = {};
    /* Autos */
    var au = c.autos.filter(function(a){ return a.situacao !== 'cancelado' && a.situacao !== 'apoio'; });
    if(tem(au, function(a){ return a.situacao === 'na_fila' || a.situacao === 'analisando'; })){ est.autos = 'g'; txt.autos = 'Renata lendo os autos'; }
    else if(tem(au, function(a){ return a.situacao === 'erro'; })){ est.autos = 'a'; txt.autos = 'Erro na análise: veja abaixo'; }
    else if(au.length){ est.autos = 'f'; txt.autos = 'Subidos em ' + dBR(au[0].enviado_em); }
    else if(tem(c.pend, function(e){ return e.tipo === 'peca_nao_feita'; })){ est.autos = 'a'; txt.autos = 'A Renata precisa de algo'; }
    else txt.autos = 'Não subidos';
    /* Estratégia: análise dos autos, classificação da intimação ou o plano da peça ("Pode fazer") */
    var pendEst = c.pend.filter(function(e){ return e.tipo === 'analise_autos' || e.tipo === 'classificacao_intimacao' || e.tipo === 'classificacao_pedido'; });
    var pecaEsp = c.pecas.filter(function(k){ return k.situacao === 'aguardando_aprovacao'; });
    if(pendEst.length || pecaEsp.length){ est.estrategia = 'a'; txt.estrategia = 'Espera você'; }
    else if(tem(c.aju, function(e){ return e.tipo === 'analise_autos' || /^classificacao/.test(e.tipo); })){ est.estrategia = 'g'; txt.estrategia = 'Ajuste com a Renata'; }
    else if(c.pecas.length || c.prot.length || tem(c.pend, function(e){ return e.tipo === 'peticao'; }) || tem(c.dec, function(e){ return e.tipo === 'analise_autos' || e.tipo === 'peticao' || /^classificacao/.test(e.tipo); })){ est.estrategia = 'f'; txt.estrategia = 'Aprovada'; }
    else if(tem(c.pecas, pecaEtapaInicial)){ est.estrategia = 'p'; txt.estrategia = 'Deixada para depois'; }
    else txt.estrategia = '—';
    if(tem(c.pecas, function(k){ return k.situacao === 'depois'; }) && est.estrategia !== 'a'){ est.estrategia = 'p'; txt.estrategia = 'Deixada para depois'; }
    /* Petição */
    if(tem(c.pend, function(e){ return e.tipo === 'peticao'; })){ est.peticao = 'a'; txt.peticao = 'Pronta para ler'; }
    else if(tem(c.pend, function(e){ return e.tipo === 'peca_nao_feita'; })){ est.peticao = 'a'; txt.peticao = 'Renata parou: falta algo'; }
    else if(tem(c.pecas, function(k){ return PECA_AG.indexOf(k.situacao) >= 0; }) || tem(c.aju, function(e){ return e.tipo === 'peticao'; })){ est.peticao = 'g'; txt.peticao = rotPecaAg(c.pecas.filter(function(k){ return PECA_AG.indexOf(k.situacao) >= 0; })[0]); }
    else if(c.prot.length || tem(c.dec, function(e){ return e.tipo === 'peticao'; })){ est.peticao = 'f'; txt.peticao = 'Aprovada'; }
    else txt.peticao = est.estrategia === 'a' ? 'Depois da estratégia' : '—';
    /* Protocolo */
    if(c.prot.length){ est.protocolo = 'a'; txt.protocolo = 'Pasta pronta'; }
    else if(tem(c.dec, function(e){ return e.peca && e.peca.protocolado_em; })){ est.protocolo = c.retornoFalta ? 'a' : 'f'; var pe = c.dec.filter(function(e){ return e.peca && e.peca.protocolado_em; })[0]; txt.protocolo = 'Protocolada em ' + dBR(pe.peca.protocolado_em) + (c.retornoFalta ? ' · falta o retorno' : (c.retornoMarcado ? ' · retorno ' + dBR(c.retornoMarcado.data_hora_inicio) : '')); }
    else txt.protocolo = '—';
    /* Relatório (opcional) */
    if(tem(c.pend, function(e){ return e.tipo === 'relatorio_cliente'; })){ est.relatorio = 'a'; txt.relatorio = 'Pronto para aprovar'; }
    else if(tem(c.aju, function(e){ return e.tipo === 'relatorio_cliente'; })){ est.relatorio = 'g'; txt.relatorio = 'Ajuste com a Renata'; }
    else if(tem(c.dec, function(e){ return e.tipo === 'relatorio_cliente' && e.situacao !== 'reprovado'; })){ est.relatorio = 'f'; txt.relatorio = 'Aprovado'; }
    else if(tem(c.pedidos, function(q){ return q.tipo === 'relatorio_cliente'; })){ var qr = c.pedidos.filter(function(q){ return q.tipo === 'relatorio_cliente'; })[0]; est.relatorio = qr.situacao === 'erro' ? 'a' : 'g'; txt.relatorio = qr.situacao === 'erro' ? 'Erro no pedido: veja abaixo' : (qr.situacao === 'em_andamento' ? 'Renata fazendo agora' : 'Pedido à Renata (na fila)'); }
    else txt.relatorio = 'Opcional';
    c.est = est; c.txt = txt;
    c.protEm = null; c.dec.forEach(function(e){ if(e.peca && e.peca.protocolado_em && (!c.protEm || e.peca.protocolado_em > c.protEm)) c.protEm = e.peca.protocolado_em; });
    /* onde o caso fica (nível 1) e o que espera */
    var outrosPend = c.pend.filter(function(e){ return true; });
    var emailsAtivos = c.emails.filter(function(m){ return !m.depois_em; });
    var espera = outrosPend.length || pecaEsp.length || c.retornoFalta || emailsAtivos.length;
    var comAg = tem(c.pecas, function(k){ return PECA_AG.indexOf(k.situacao) >= 0; }) || c.aju.length || c.pedidos.length || tem(au, function(a){ return a.situacao === 'na_fila' || a.situacao === 'analisando'; }) || tem(c.conv, function(cv){ return cv.aguardando > 0; });
    c.depois = !espera && !c.prot.length && (tem(c.pecas, function(k){ return k.situacao === 'depois'; }) || c.emails.length > 0);
    c.n = espera ? 'espera' : (c.prot.length ? 'protocolar' : (comAg ? 'agentes' : (c.depois ? 'espera' : null)));
    if(espera && c.prot.length) c.tambemProt = true;
    c.oque = oQueEspera(c, pecaEsp);
    /* prazo e prioridade: o mais apertado do caso */
    var prazos = [];
    c.pend.concat(c.aju).forEach(function(e){ if(e.prazo) prazos.push(e.prazo); });
    c.pecas.concat(c.prot).forEach(function(k){ if(k.prazo) prazos.push(k.prazo); });
    prazos.sort(); c.prazo = prazos[0] || null;
    c.urgente = tem(c.pend, function(e){ return e.prioridade === 'urgente'; }) || tem(c.pecas, function(k){ return k.prioridade === 'urgente'; });
    var ult = [];
    c.pend.forEach(function(e){ ult.push(e.criado_em); }); c.conv.forEach(function(cv){ ult.push(cv.ultima); }); c.emails.forEach(function(m){ ult.push(m.recebido_em); });
    ult.sort(); c.ultima = ult[ult.length - 1] || null;
  }
  function rotPecaAg(k){
    if(!k) return 'Com a Renata';
    return ({ na_fila: 'Na fila da Renata', em_preparo: 'Renata escrevendo', em_revisao: 'Na conferência', revisao_ajustar: 'Renata corrigindo (conferência)', ajustar: 'Renata ajustando', erro: 'Erro: veja abaixo' })[k.situacao] || 'Com a Renata';
  }
  function oQueEspera(c, pecaEsp){
    var t = function(tp){ return c.pend.filter(function(e){ return e.tipo === tp; })[0]; };
    var e;
    if((e = t('peticao'))) return { o: 'Ler e aprovar a petição', q: e.agente_nome + (e.criado_em ? ' · ' + dhBR(e.criado_em) : '') };
    if((e = t('peca_nao_feita'))) return { o: 'A Renata precisa de algo para fazer a peça', q: e.titulo };
    if((e = t('analise_autos'))) return { o: 'Aprovar a estratégia (análise dos autos)', q: quemFez(e) + ' · ' + dhBR(e.criado_em) };
    if(pecaEsp.length){ var k = pecaEsp[0]; return { o: 'Aprovar a estratégia: ' + (PECA_NOME[k.peca] || 'petição'), q: (k.porque || (k.plano && k.plano.vai_pedir) || 'a Renata espera o seu "Pode fazer"') + (pecaEsp.length > 1 ? ' (+' + (pecaEsp.length - 1) + ')' : '') }; }
    if((e = t('classificacao_intimacao')) || (e = t('classificacao_pedido'))) return { o: 'Intimação: ' + (e.titulo || 'ver o que a triagem propõe'), q: quemFez(e) + ' · ' + dhBR(e.criado_em) };
    var em = c.emails.filter(function(m){ return !m.depois_em; })[0];
    if(em) return { o: 'E-mail do tribunal que o robô não entendeu', q: (em.assunto || '') + ' · ' + dhBR(em.recebido_em) };
    if((e = t('relatorio_cliente'))) return { o: 'Aprovar o relatório ao cliente', q: quemFez(e) + ' · ' + dhBR(e.criado_em) };
    if(c.pend.length) return { o: c.pend[0].titulo, q: c.pend[0].agente_nome };
    if(c.prot.length) return { o: 'Pasta pronta: protocolar', q: c.prot[0].titulo };
    if(c.retornoFalta) return { o: 'Marcar o retorno do processo', q: 'protocolado em ' + dBR(c.protEm) + '; a data sugerida está no caso' };
    if(c.depois) return { o: 'Deixado para depois', q: (c.pecas.filter(function(k){ return k.situacao === 'depois'; })[0] || {}).titulo || (c.emails[0] ? 'e-mail do tribunal que o robô não entendeu' : '') };
    var k2 = c.pecas.filter(function(k){ return PECA_AG.indexOf(k.situacao) >= 0; })[0];
    if(k2) return { o: rotPecaAg(k2), q: k2.titulo || '' };
    if(c.aju.length) return { o: 'Ajuste com a Renata', q: c.aju[0].titulo };
    var a = c.autos.filter(function(x){ return x.situacao === 'na_fila' || x.situacao === 'analisando'; })[0];
    if(a) return { o: a.situacao === 'analisando' ? 'Renata analisando os autos' : 'Na fila da Renata: análise dos autos', q: (a.paginas ? a.paginas + ' páginas · ' : '') + 'subidos ' + dhBR(a.enviado_em) };
    if(c.pedidos.length) return { o: 'Pedido com a ' + (c.pedidos[0].agente_nome || 'agente'), q: c.pedidos[0].titulo || '' };
    var cv = c.conv.filter(function(x){ return x.aguardando > 0; })[0];
    if(cv) return { o: 'Recado esperando a ' + (cv.agente_nome || 'agente'), q: '' };
    return { o: '', q: '' };
  }

  /* ---------- desenhar ---------- */
  function seloPrazo(p, rot){
    if(!p) return '';
    var d = diasAte(p), cls = d < 0 ? 'vermelho' : (d <= 2 ? 'amarelo' : '');
    return '<span class="selo ' + cls + '">' + (rot || 'Prazo') + ' ' + (d < 0 ? 'vencido em ' : '') + esc(dBR(p)) + '</span>';
  }
  function mini(c){ return '<span class="cx-mini" title="' + esc(['autos', 'estrategia', 'peticao', 'protocolo', 'relatorio'].map(function(k){ return ETAPA_NOME[k] + ': ' + (c.txt[k] || '—'); }).join(' · ')) + '">' + ['autos', 'estrategia', 'peticao', 'protocolo', 'relatorio'].map(function(k){ return '<i class="' + c.est[k] + '"></i>'; }).join('') + '</span>'; }
  function casosDe(n){
    var l = Object.keys(C.casos).map(function(k){ return C.casos[k]; }).filter(function(c){ return c.n === n; });
    var b = semAc(C.busca.trim());
    if(b) l = l.filter(function(c){ return semAc([c.cliente, c.codigo, c.numero, fmtCnj(c.numero), c.oque.o, c.oque.q].join(' ')).indexOf(b) >= 0; });
    l = l.filter(passaGraf).filter(casoPassaTrib);
    l.sort(function(a, x){
      if(a.urgente !== x.urgente) return a.urgente ? -1 : 1;
      var pa = a.prazo || '9999', px = x.prazo || '9999'; if(pa !== px) return pa < px ? -1 : 1;
      return String(x.ultima || '').localeCompare(String(a.ultima || ''));
    });
    return l;
  }
  function cartao(c){
    var chips = [];
    var nInt = c.pend.filter(function(e){ return /^classificacao/.test(e.tipo); }).length;
    if(nInt) chips.push(nInt + ' intimação(ões) neste caso');
    if(c.pend.length > 1) chips.push(c.pend.length + ' itens para decidir');
    if(c.emails.length) chips.push(c.emails.length + ' e-mail(s) que o robô não entendeu');
    if(c.tambemProt) chips.push('Também: pasta pronta para protocolar');
    var novas = c.conv.reduce(function(s, cv){ return s + (cv.novas || 0); }, 0);
    if(novas) chips.push(novas + ' resposta(s) nova(s) na conversa');
    if(tem(c.pecas, function(k){ return k.situacao === 'erro'; }) || tem(c.autos, function(a){ return a.situacao === 'erro'; })) chips.push('Com erro: abra para ver o motivo');
    var ab = C.caso === c.pid;
    return '<div class="cx-bloco' + (ab ? ' aberto' : '') + '" data-cx-bloco="' + esc(c.pid) + '"><div role="button" tabindex="0" aria-expanded="' + ab + '" class="cx-caso" data-cx-caso="' + esc(c.pid) + '"><div style="min-width:0"><div class="cx-nome">' + esc(c.cliente || 'Processo') + cpN(c.cliente) + '<span class="cx-cod">' + esc(c.codigo || '') + (c.numero ? ' · <span class="num-cnj">' + esc(fmtCnj(c.numero)) + '</span>' + trib(c.numero) : '') + '</span></div>' +
      (c.oque.o ? '<div class="cx-espera"><b>' + esc(c.oque.o) + '</b>' + (c.oque.q ? ' <span>· ' + esc(c.oque.q) + '</span>' : '') + '</div>' : '') +
      (chips.length ? '<div class="cx-chips">' + chips.map(function(x){ return '<span class="cx-chip">' + esc(x) + '</span>'; }).join('') + '</div>' : '') + '</div>' +
      '<div class="cx-dir">' + seloTrib(c) + mini(c) + (c.urgente ? '<span class="selo vermelho">Urgente</span>' : '') + seloPrazo(c.prazo) + '<span class="cx-seta" aria-hidden="true"></span></div></div>' +
      (ab ? '<div class="cx-exp">' + corpoCaso(c) + '</div>' : '') + '</div>';
  }
  var N1 = [['espera', 'Esperando você', 'decidir, ler ou aprovar'], ['agentes', 'Com as agentes', 'fazendo agora ou na fila'], ['protocolar', 'Para protocolar', 'pasta pronta, falta você'], ['sem', 'Sem processo', 'levantamentos e conferências']];
  function contagem(n){ if(n === 'sem') return C.sem.filter(semPassaTrib).filter(function(x){ return x.k === 'email' ? !x.m.depois_em : (x.k !== 'recado' || x.cv.aguardando || x.cv.novas); }).length; return casosDe(n).filter(function(c){ return !c.depois || n !== 'espera' ? true : true; }).length; }
  function htmlErros(){
    var P = window.P;
    var h = '';
    if(P.erro) h += '<div class="cx-erro"><b>Não consegui carregar o que as agentes entregaram.</b> Motivo: ' + esc(erroTxt(P.erro)) + '. Se continuar, avise o administrador com esta mensagem. <button class="btn" type="button" onclick="document.getElementById(\'btnAtualizar\').click()">Tentar de novo</button></div>';
    if(C.erros.length) h += '<div class="cx-erro"><b>Parte da tela não carregou:</b> ' + C.erros.map(esc).join('; ') + '. O resto está certo; toque em "Atualizar" para tentar de novo.</div>';
    return h;
  }
  function htmlTopo(){
    return '<div class="cx-topo" id="cxTopo">' +
      '<button class="btn" type="button" data-cx-menu="mais" aria-haspopup="true" aria-expanded="' + (C.menu === 'mais') + '">Mais ▾</button>' +
      '<button class="btn btn-ouro" type="button" data-cx-acao="pedir" title="Levantamento, relatório ou documentos: escreva o que quer, para a Renata, e, se quiser, os processos">Pedir às agentes</button>' +
      '<button class="btn" type="button" data-cx-menu="novo" aria-haspopup="true" aria-expanded="' + (C.menu === 'novo') + '">+ Novo caso</button>' +
      (C.menu === 'novo' ? '<div class="cx-menu" role="menu">' +
        '<button type="button" data-cx-acao="subir"><b>Subir autos e pedir a análise</b><span>Vai para Autos para baixar: suba o PDF e toque em "Analisar agora"</span></button>' +
        '<button type="button" data-cx-acao="pedir"><b>Pedir uma petição, relatório ou levantamento</b><span>Para a Renata: o processo e o que quer</span></button>' +
        '<button type="button" data-cx-acao="recado"><b>Mandar um recado sem processo</b><span>Pergunta ou orientação geral para as agentes</span></button></div>' : '') +
      (C.menu === 'mais' ? '<div class="cx-menu" role="menu">' +
        '<button type="button" data-cx-acao="quem"><b>Quem faz o quê</b><span>A Renata faz o jurídico; a Luísa, o Marketing (e o que nenhuma faz)</span></button>' +
        '<button type="button" data-cx-acao="concluidos"><b>Concluídos</b><span>Casos sem nada aberto, decididos nos últimos 60 dias</span></button>' +
        '<button type="button" data-cx-acao="recados"><b>Todos os recados <span id="cxNRec" style="display:inline;margin:0;color:var(--gold)"></span></b><span>As conversas com as agentes, de todos os casos</span></button>' +
        '<button type="button" data-cx-acao="relatorio"><b>Relatório das agentes (PDF)</b><span>Rodadas, aprovadas, ajustes e tempo</span></button>' +
        '<button type="button" data-cx-acao="auton"><b>O que roda sozinho</b><span>Só o administrador muda</span></button>' +
        '<button type="button" data-cx-acao="antigo"><b>Ver do jeito antigo (abas)</b><span>A tela de antes, com as abas por tipo</span></button></div>' : '') +
      '</div>';
  }
  function desenharLista(){
    var h = htmlErros();
    h += '<div class="cx-n1" role="tablist" aria-label="Onde está o caso">' + N1.map(function(o){
      var q = o[0] === 'concluidos' ? '' : contagem(o[0]);
      return '<button type="button" role="tab" aria-selected="' + (C.n === o[0]) + '" class="' + (C.n === o[0] ? 'active' : '') + '" data-cx-n="' + o[0] + '"><span class="q">' + (window.P.erro && !window.P.dados ? '—' : C.carregando && !window.P.dados ? '…' : q) + '</span><span class="t">' + o[1] + '</span><span class="d">' + o[2] + '</span></button>';
    }).join('') + '</div>';
    h += '<div class="cx-busca"><input type="search" id="cxBusca" autocomplete="off" placeholder="Buscar cliente, código ou número do processo" value="' + esc(C.busca) + '">' + '<span id="cxTribSlot"></span>' + (filtroAtivo() ? '<button class="btn" type="button" data-cx-limpar>Limpar filtros</button>' : '') +
      '<div class="pills cx-visoes" role="group" aria-label="Como ver">' + [['casos', 'Por caso'], ['lista', 'Lista'], ['quadro', 'Quadro']].map(function(v){ return '<button class="pill' + (C.visao === v[0] ? ' active' : '') + '" type="button" data-cx-visao="' + v[0] + '">' + v[1] + '</button>'; }).join('') + '</div></div>';
    if(C.tribs.length) h += '<div class="cx-filtro" data-cx-filtro-trib>Só os casos de: <b>' + esc(nomesTribs()) + '</b></div>';
    if(C.graf) h += '<div class="cx-filtro">Filtrado pelo gráfico: <b>' + esc(C.graf.nome) + '</b><button class="btn" type="button" data-cx-tirar-graf>Tirar o filtro</button></div>';
    if(window.P.erro && !window.P.dados) return h; // 25/12 (rodada 3): com erro não diz "Nada esperando você"
    if(C.carregando && !window.P.dados){ return h + '<div class="cx-vazio">Carregando os casos…</div>'; }
    if(C.visao === 'quadro') return h + desenharQuadro();
    if(C.n === 'sem') return h + desenharSem();
    if(C.n === 'concluidos') return h + desenharConcluidos();
    var l = casosDe(C.n);
    var ativos = l.filter(function(c){ return !c.depois; }), depois = l.filter(function(c){ return c.depois; });
    if(!ativos.length && !depois.length){
      h += '<div class="cx-vazio">' + (C.busca || C.tribs.length ? 'Nada encontrado com estes filtros.' : ({ espera: 'Nada esperando você agora.', agentes: 'As agentes não estão com nenhum caso agora.', protocolar: 'Nenhuma petição esperando o protocolo.' })[C.n]) + '</div>';
      return h;
    }
    var vis = C.visao === 'lista' ? tabela : function(l){ return '<div class="cx-lista">' + l.map(cartao).join('') + '</div>'; };
    if(ativos.length) h += vis(ativos);
    if(depois.length) h += '<div class="cx-grp">Deixados para depois (' + depois.length + ')</div>' + vis(depois);
    return h;
  }
  /* ---------- FILTRO POR TRIBUNAL (21/12/2026, Dr. Victor; desenho aprovado pelo Diário 6) ----------
     Menu "Tribunal" (SagaMenuVarios): vários de uma vez, quantos casos em cada um, busca. O tribunal sai do número CNJ
     (J.TR, SagaTribunais.tribunal); as seções da Justiça Federal ficam DENTRO do TRF ("TRF-5 › JFAL"; marcar o TRF marca
     todas as seções dele). E-mails que o robô não entendeu: pelo número do e-mail ou, sem número, pelo endereço de quem
     mandou (ex.: projudi@tjgo.jus.br = TJGO); sem nada reconhecido: "E-mails sem tribunal reconhecido".
     Vale em Por caso, Lista, Quadro, nos gráficos e nos números das 4 opções. Volta pelo SagaVolta; "Limpar filtros". */
  var TRIB_SEM = '_sem', TRIB_EMAIL_SEM = '_emailsem';
  var TRF_DA_UF = {}; [[1, 'AC AP AM BA DF GO MT MA PA PI RO RR TO'], [2, 'ES RJ'], [3, 'MS SP'], [4, 'PR RS SC'], [5, 'AL CE PB PE RN SE'], [6, 'MG']].forEach(function(x){ x[1].split(' ').forEach(function(uf){ TRF_DA_UF[uf] = x[0]; }); });
  var UFS_TJ = 'AC AL AP AM BA CE DFT ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SE SP TO'.split(' ');
  function siglaTrib(k){ var m = /^([A-Z]+)(\d+)$/.exec(k); if(m) return m[1] + '-' + m[2]; if(/^TJ[A-Z]{2,3}$/.test(k)) return 'TJ-' + k.slice(2); return k; }
  function tribDoNumero(n){
    var i = n && window.SagaTribunais && SagaTribunais.tribunal ? SagaTribunais.tribunal(n) : null;
    return i ? { t: i.chave, s: i.secao || '' } : null;
  }
  /* quem mandou: o pedaço logo antes de ".jus.br" (tjgo, trf5, jfal, pje.trt19 > trt19, eproc.jfrj > jfrj) */
  function tribDoRemetente(r){
    var m = /@([a-z0-9.-]+)/i.exec(String(r || '')); if(!m) return null;
    var p = m[1].toLowerCase().replace(/\.+$/, '').split('.');
    var i = p.lastIndexOf('jus'); if(i < 1 || p[i + 1] !== 'br') return null;
    var k = p[i - 1].toUpperCase();
    var jf = /^JF([A-Z]{2})$/.exec(k);
    if(jf) return TRF_DA_UF[jf[1]] ? { t: 'TRF' + TRF_DA_UF[jf[1]], s: k } : null;
    if(/^TRF[1-6]$/.test(k) || /^TRT([1-9]|1\d|2[0-4])$/.test(k) || /^(STJ|STF|TST|STM|TSE)$/.test(k)) return { t: k, s: '' };
    if(/^TJ[A-Z]{2,3}$/.test(k) && UFS_TJ.indexOf(k.slice(2)) >= 0) return { t: k, s: '' };
    if(k === 'TJDF') return { t: 'TJDFT', s: '' };
    if(/^TRE[A-Z]{2}$/.test(k)) return { t: k, s: '' };
    return null;
  }
  function tribDoEmail(m){ return tribDoNumero(m.numero || m.numero_email) || tribDoRemetente(m.remetente); }
  function tribDoCaso(c){
    if(c._trib !== undefined) return c._trib;
    var t = c.numero ? tribDoNumero(c.numero) : null;
    if(!t) (c.emails || []).some(function(m){ t = tribDoEmail(m); return !!t; });
    return (c._trib = t);
  }
  function chaveSemDe(x){ if(x.k !== 'email') return { sem: TRIB_SEM }; var t = tribDoEmail(x.m); return t || { sem: TRIB_EMAIL_SEM }; }
  function passaChave(t){
    if(!C.tribs.length) return true;
    if(t.sem) return C.tribs.indexOf(t.sem) >= 0;
    return C.tribs.indexOf(t.t) >= 0 || !!(t.s && C.tribs.indexOf(t.t + '>' + t.s) >= 0);
  }
  function casoPassaTrib(c){ return passaChave(tribDoCaso(c) || { sem: TRIB_SEM }); }
  function semPassaTrib(x){ return passaChave(chaveSemDe(x)); }
  function filtroAtivo(){ return !!(C.tribs.length || C.busca.trim() || C.graf); }
  function rankTrib(k){ var r = /^TRF/.test(k) ? 0 : /^TJ/.test(k) ? 1 : /^TRT/.test(k) ? 2 : /^TRE/.test(k) ? 3 : 4; var n = /(\d+)$/.exec(k); return [r, n ? Number(n[1]) : 0, k]; }
  function nomeChave(v){
    if(v === TRIB_SEM) return 'Sem número / sem processo';
    if(v === TRIB_EMAIL_SEM) return 'E-mails sem tribunal reconhecido';
    var p = v.split('>'); return p[1] ? siglaTrib(p[0]) + ' › ' + p[1] : siglaTrib(p[0]);
  }
  /* as opções: todos os casos abertos (as 4 opções) e os itens sem processo; quantos casos em cada uma */
  function itensTrib(){
    var cont = {};
    function soma(k){ cont[k] = (cont[k] || 0) + 1; }
    Object.keys(C.casos).forEach(function(pid){ var c = C.casos[pid]; if(!c.n && !(C.n === 'concluidos' && c.dec.length)) return; var t = tribDoCaso(c);
      if(!t){ soma(TRIB_SEM); return; } soma(t.t); if(t.s) soma(t.t + '>' + t.s); });
    C.sem.forEach(function(x){ var t = chaveSemDe(x); if(t.sem){ soma(t.sem); return; } soma(t.t); if(t.s) soma(t.t + '>' + t.s); });
    C.tribs.forEach(function(k){ if(!cont[k]) cont[k] = 0; if(k.indexOf('>') > 0 && !cont[k.split('>')[0]]) cont[k.split('>')[0]] = 0; });
    var ks = Object.keys(cont).filter(function(k){ return k !== TRIB_SEM && k !== TRIB_EMAIL_SEM; });
    ks.sort(function(a, b){ var pa = a.split('>'), pb = b.split('>'); if(pa[0] !== pb[0]){ var ra = rankTrib(pa[0]), rb = rankTrib(pb[0]); return ra[0] - rb[0] || ra[1] - rb[1] || (ra[2] < rb[2] ? -1 : 1); } return (pa[1] || '') < (pb[1] || '') ? -1 : 1; });
    [TRIB_SEM, TRIB_EMAIL_SEM].forEach(function(k){ if(cont[k] !== undefined) ks.push(k); });
    return ks.map(function(k){ return { v: k, nome: nomeChave(k), n: cont[k] }; });
  }
  /* marcar o TRF marca as seções dele; tirar uma seção tira o TRF (as outras continuam) */
  function gravarTribs(nova){
    var antes = C.tribs, s = nova.slice(), itens = C.mm ? C.mm.itens : [];
    nova.filter(function(x){ return antes.indexOf(x) < 0; }).forEach(function(v){ if(v.indexOf('>') < 0) itens.forEach(function(it){ if(it.v.indexOf(v + '>') === 0 && s.indexOf(it.v) < 0) s.push(it.v); }); });
    antes.filter(function(x){ return nova.indexOf(x) < 0; }).forEach(function(v){
      if(v.indexOf('>') < 0) s = s.filter(function(x){ return x.indexOf(v + '>') !== 0; });
      else { var t = v.split('>')[0]; s = s.filter(function(x){ return x !== t; }); } });
    C.tribs = s;
  }
  /* resumo curto: o TRF inteiro aparece só como "TRF-5"; seção solta aparece pelo nome dela */
  function tribsResumo(){ return C.tribs.filter(function(k){ var p = k.split('>'); return !(p[1] && C.tribs.indexOf(p[0]) >= 0); }); }
  function nomesTribs(){ return tribsResumo().map(function(k){ var p = k.split('>'); return p[1] ? p[1] : nomeChave(k); }).join(', '); }
  function rotuloTrib(){
    if(!C.mm) return; var b = C.mmEl.querySelector('.mm-btn'); if(!b) return;
    if(!C.tribs.length){ b.textContent = 'Tribunal: todos'; b.classList.remove('tem'); b.removeAttribute('title'); return; }
    var t = nomesTribs(); b.textContent = 'Tribunal: ' + (t.length > 28 ? tribsResumo().length + ' escolhidos' : t); b.classList.add('tem'); b.title = t;
  }
  function seloTrib(c){
    var t = tribDoCaso(c); if(!t) return '';
    var uf = t.s ? t.s.slice(2) : '';
    return '<span class="selo cx-trib-selo" title="' + esc((t.s ? 'Justiça Federal (' + t.s + '), ' : '') + siglaTrib(t.t) + (c.numero ? '' : ' (pelo e-mail)')) + '">' + esc(siglaTrib(t.t)) + (uf ? ' · ' + esc(uf) : '') + '</span>';
  }
  function menuTrib(){
    if(C.mm || !window.SagaMenuVarios) return;
    C.mmEl = document.createElement('div'); C.mmEl.className = 'cx-trib';
    C.mm = SagaMenuVarios.criar(C.mmEl, { itens: [], vazio: 'Tribunal: todos', rotuloAria: 'Filtrar os casos por tribunal', buscaMin: 6,
      dica: 'Marcar o TRF marca todas as seções dele.',
      ler: function(){ return C.tribs; }, gravar: gravarTribs,
      aoMudar: function(){ var bb = C.mmEl.querySelector('.mm-busca'); if(!C.mmEl.querySelector('.mm-painel').hidden) C.mm.desenhar(bb ? bb.value : ''); rotuloTrib(); marcarEndereco(); desenharCasos(); } });
  }
  function guardarMenuTrib(){
    if(!C.mmEl) return null;
    var a = document.activeElement, f = null;
    if(a && C.mmEl.contains(a)) f = a.classList.contains('mm-busca') ? { busca: true, pos: a.selectionStart } : (a.type === 'checkbox' ? { cb: a.value } : { btn: true });
    if(C.mmEl.parentNode) C.mmEl.parentNode.removeChild(C.mmEl);
    return f;
  }
  function porMenuTrib(f){
    menuTrib(); var slot = $('cxTribSlot'); if(!slot || !C.mmEl) return;
    C.mm.itens = itensTrib(); slot.parentNode.replaceChild(C.mmEl, slot); rotuloTrib();
    if(!f) return;
    var el = f.busca ? C.mmEl.querySelector('.mm-busca') : f.cb ? Array.prototype.filter.call(C.mmEl.querySelectorAll('.mm-op input'), function(x){ return x.value === f.cb; })[0] : C.mmEl.querySelector('.mm-btn');
    if(el){ try{ el.focus({ preventScroll: true }); if(f.busca && f.pos != null) el.setSelectionRange(f.pos, f.pos); }catch(e){} }
  }
  /* ---------- outras formas de ver (03/12, Dr. Victor) ---------- */
  var ORDEM_ET = ['autos', 'estrategia', 'peticao', 'protocolo', 'relatorio'];
  function etapaAtual(c){ var k = ORDEM_ET.filter(function(x){ return c.est[x] === 'a'; })[0] || ORDEM_ET.filter(function(x){ return c.est[x] === 'g'; })[0]; return k || null; }
  function agenteDoCaso(c){
    if(tem(c.pecas, function(k){ return PECA_AG.indexOf(k.situacao) >= 0; }) || tem(c.aju, function(e){ return /renata|redator/.test(e.agente || ''); }) || tem(c.pedidos, function(q){ return /renata|redator/.test(q.agente || ''); })) return 'renata';
    if(tem(c.autos, function(a){ return a.situacao === 'na_fila' || a.situacao === 'analisando'; }) || c.aju.length || c.pedidos.length || tem(c.conv, function(cv){ return cv.aguardando > 0; })) return 'renata'; /* 15/12/2026: o trabalho da Luísa passou para a Renata */
    return null;
  }
  function colunaDoCaso(c){ if(c.n === 'espera') return 'espera'; if(c.n === 'protocolar') return 'protocolar'; if(c.n === 'agentes') return agenteDoCaso(c) || 'renata'; return null; }
  var COLUNAS = [['espera', 'Esperando você'], ['renata', 'Com a Renata'], ['protocolar', 'Para protocolar']];
  function passaGraf(c){ if(!C.graf) return true; return C.graf.g === 'etapa' ? (etapaAtual(c) || '_parado') === C.graf.v : colunaDoCaso(c) === C.graf.v; }
  function todosAbertos(){
    var b = semAc(C.busca.trim());
    return Object.keys(C.casos).map(function(k){ return C.casos[k]; }).filter(function(c){ return c.n && (!b || semAc([c.cliente, c.codigo, c.numero, fmtCnj(c.numero), c.oque.o].join(' ')).indexOf(b) >= 0) && passaGraf(c) && casoPassaTrib(c); });
  }
  function desenharQuadro(){
    var l = todosAbertos();
    return '<div class="cx-quadro">' + COLUNAS.map(function(col){
      var cs = l.filter(function(c){ return colunaDoCaso(c) === col[0]; }).sort(function(a, x){ return (a.prazo || '9999') < (x.prazo || '9999') ? -1 : 1; });
      return '<section class="cx-col"><h4><span>' + col[1] + '</span><span>' + cs.length + '</span></h4><div class="cx-lista">' + (cs.length ? cs.map(cartao).join('') : '<div class="cx-vazio">Nada aqui.</div>') + '</div></section>';
    }).join('') + '</div>';
  }
  function tabela(l){
    return '<div class="cx-tab"><table><thead><tr><th>Cliente</th><th>Código</th><th>O que espera</th><th>Etapa</th><th>Com quem</th><th>Prazo</th></tr></thead><tbody>' +
      l.map(function(c){ var et = etapaAtual(c), ag = agenteDoCaso(c);
        return '<tr data-cx-caso="' + esc(c.pid) + '" tabindex="0" aria-expanded="' + (C.caso === c.pid) + '"' + (C.caso === c.pid ? ' class="aberto"' : '') + '><td><b>' + esc(c.cliente || 'Processo') + '</b>' + cpN(c.cliente) + '</td><td>' + esc(c.codigo || '') + seloTrib(c) + (c.numero ? '<div class="cx-num"><span class="num-cnj">' + esc(fmtCnj(c.numero)) + '</span>' + trib(c.numero) + '</div>' : '') + '</td><td>' + esc(c.oque.o || '') + '</td><td>' + esc(et ? ETAPA_NOME[et] : '—') + '</td><td>' + esc(c.n === 'espera' || c.n === 'protocolar' ? 'Você' : (ag === 'renata' ? 'Renata' : 'Luísa')) + '</td><td>' + (c.prazo ? seloPrazo(c.prazo, '') : '') + (c.urgente ? ' <span class="selo vermelho">Urgente</span>' : '') + '</td></tr>' +
          (C.caso === c.pid ? '<tr class="cx-exp-tr" data-cx-bloco="' + esc(c.pid) + '"><td colspan="6"><div class="cx-exp">' + corpoCaso(c) + '</div></td></tr>' : ''); }).join('') +
      '</tbody></table></div>';
  }
  /* gráfico metalizado no alto (SagaRoscas); clicar numa fatia filtra */
  var ROSCAS = null;
  function carregarRoscas(feito){
    if(window.SagaRoscas) return feito();
    if(C.roscasPedido){ C.roscasEspera = feito; return; }
    C.roscasPedido = true; C.roscasEspera = feito;
    var meu = document.querySelector('script[src*="saga_para_aprovar_casos.js"]'), v = meu ? (meu.getAttribute('src').split('?')[1] || '') : '';
    var sc = document.createElement('script'); sc.src = 'saga_roscas.js' + (v ? '?' + v : '');
    sc.onload = function(){ if(C.roscasEspera) C.roscasEspera(); };
    sc.onerror = function(){ C.erros.push('o gráfico (saga_roscas.js não carregou)'); };
    document.body.appendChild(sc);
  }
  function desenharGraficos(){
    var root = $('cxGraf');
    if(!root){ root = document.createElement('div'); root.id = 'cxGraf'; var ar = $('area'); if(!ar) return; ar.parentNode.insertBefore(root, ar); }
    if(!C.on || C.caso || !window.P.dados){ root.hidden = true; return; }
    carregarRoscas(function(){
      if(!ROSCAS) ROSCAS = window.SagaRoscas.criar(root, { chave: 'saga-aprovar-graficos-ocultos', rotulo: 'Gráficos do Para aprovar' });
      var b = semAc(C.busca.trim());
      var l = Object.keys(C.casos).map(function(k){ return C.casos[k]; }).filter(function(c){ return c.n && (!b || semAc([c.cliente, c.codigo, c.numero].join(' ')).indexOf(b) >= 0) && casoPassaTrib(c); });
      var porEt = ORDEM_ET.map(function(k){ return { id: k, nome: ETAPA_NOME[k], valor: l.filter(function(c){ return etapaAtual(c) === k; }).length, ativa: !!(C.graf && C.graf.g === 'etapa' && C.graf.v === k) }; });
      var parados = l.filter(function(c){ return !etapaAtual(c); }).length;
      if(parados) porEt.push({ id: '_parado', nome: 'Deixado para depois', valor: parados, ativa: !!(C.graf && C.graf.g === 'etapa' && C.graf.v === '_parado') });
      var porCol = COLUNAS.map(function(col){ return { id: col[0], nome: col[1], valor: l.filter(function(c){ return colunaDoCaso(c) === col[0]; }).length, ativa: !!(C.graf && C.graf.g === 'col' && C.graf.v === col[0]) }; });
      function escolher(g){ return function(it){ C.graf = (C.graf && C.graf.g === g && C.graf.v === it.id) ? null : { g: g, v: it.id, nome: (g === 'etapa' ? 'etapa ' : '') + it.nome };
        if(C.graf && g === 'col' && C.visao !== 'quadro') C.n = (it.id === 'luisa' || it.id === 'renata') ? 'agentes' : it.id;
        marcarEndereco(); desenharCasos(); }; }
      ROSCAS.atualizar([
        { id: 'col', titulo: 'Com quem está', rotulo: 'casos', itens: porCol, escolher: escolher('col') },
        { id: 'etapa', titulo: 'Em que etapa', rotulo: 'casos', itens: porEt, escolher: escolher('etapa') }]);
    });
  }
  function desenharSem(){
    var P = window.P;
    var SEM = C.sem.filter(semPassaTrib);
    var lev = SEM.filter(function(x){ return x.k === 'entrega' && x.e.tipo === 'levantamento'; });
    var man = SEM.filter(function(x){ return (x.k === 'entrega' || x.k === 'ajuste') && x.e.tipo !== 'levantamento'; });
    var ped = SEM.filter(function(x){ return x.k === 'pedido'; });
    var rec = SEM.filter(function(x){ return x.k === 'recado'; });
    var ems = SEM.filter(function(x){ return x.k === 'email'; }).map(function(x){ return x.m; });
    ems.sort(function(a, b){ return (a.depois_em ? 1 : 0) - (b.depois_em ? 1 : 0); });
    var h = '';
    function bloco(titulo, sub, corpo, n){ return '<section class="cx-cx"><div class="cx-cxcab"><div><h3>' + esc(titulo) + '</h3><small>' + esc(sub) + '</small></div><span class="selo">' + n + '</span></div>' + corpo + '</section>'; }
    var corpoLev = lev.length ? '<div class="cx-agora-corpo">' + lev.map(function(x){ return window.htmlEntrega(x.e); }).join('') + '</div>' : '<div class="cx-vazio">Nenhum levantamento esperando você.</div>';
    corpoLev += ped.length ? ped.map(function(x){ var q = x.q; return '<div class="cx-item"><span class="t">' + esc(q.titulo || 'Pedido') + '</span><span class="d">' + esc(q.agente_nome || '') + ' · ' + esc(({ na_fila: 'na fila', em_andamento: 'fazendo agora', erro: 'erro' })[q.situacao] || q.situacao) + (q.erro ? ': ' + esc(q.erro) : '') + '</span></div>'; }).join('') : '';
    var corpoMan = man.length ? '<div class="cx-agora-corpo">' + man.map(function(x){ return window.htmlEntrega(x.e); }).join('') + '</div>' : '<div class="cx-vazio">Nada da conferência do sistema nem intimação sem processo esperando você.</div>';
    var corpoRec = rec.length ? rec.map(function(x){ var cv = x.cv, m = (cv.mensagens || [])[cv.mensagens.length - 1] || {};
        return '<div class="cx-item"><span class="t">' + esc(cv.agente_nome || '') + (cv.novas ? ' · <span class="selo ok">' + cv.novas + ' nova(s)</span>' : '') + (cv.aguardando ? ' · <span class="selo">esperando resposta</span>' : '') + '</span><span class="d">' + esc(String(m.texto || '').slice(0, 180)) + '</span><span><button class="btn" type="button" data-cx-rec="' + esc(cv.conversa_id) + '">Abrir a conversa</button></span></div>'; }).join('') : '<div class="cx-vazio">Nenhum recado sem processo.</div>';
    var corpoEm = ems.length && window.SagaRadarAprovar ? '<div class="cx-agora-corpo">' + ems.map(function(m){ return SagaRadarAprovar.html(m); }).join('') + '</div>' : '<div class="cx-vazio">Nenhum e-mail do tribunal esperando você: o robô entendeu todos (ou já foram tratados).</div>';
    h += '<div class="cx-sem">' +
      bloco('E-mails que o robô não entendeu', 'Do Robô do e-mail das intimações, sem processo achado no SAGA. Decidir aqui ou no Radar do e-mail é a mesma coisa', corpoEm, ems.filter(function(m){ return !m.depois_em; }).length) +
      bloco('Levantamentos', 'Pedidos que olham vários clientes', corpoLev, lev.length + ped.length) +
      bloco('Conferência e intimações sem processo', 'O que a manutenção achou ao conferir o SAGA e o que não achou cliente', corpoMan, man.length) +
      bloco('Recados sem processo', 'Conversas gerais com as agentes', corpoRec, rec.length) + '</div>';
    return h;
  }
  function desenharConcluidos(){
    var l = Object.keys(C.casos).map(function(k){ return C.casos[k]; }).filter(function(c){ return !c.n && c.dec.length && casoPassaTrib(c); });
    var b = semAc(C.busca.trim()); if(b) l = l.filter(function(c){ return semAc([c.cliente, c.codigo, c.numero].join(' ')).indexOf(b) >= 0; });
    l.sort(function(a, x){ return String(x.dec[0].decidido_em || '').localeCompare(String(a.dec[0].decidido_em || '')); });
    l.forEach(function(c){ c.oque = { o: 'Última decisão: ' + (c.dec[0].titulo || ''), q: (c.dec[0].decidido_por || '') + ' · ' + dhBR(c.dec[0].decidido_em) }; });
    return '<div class="cx-grp">Concluídos: casos sem nada aberto, decididos nos últimos 60 dias (' + l.length + ')</div>' + (l.length ? '<div class="cx-lista">' + l.map(cartao).join('') + '</div>' : '<div class="cx-vazio">Nenhum caso concluído nos últimos 60 dias.</div>');
  }

  /* ---------- o caso ---------- */
  var ETAPA_NOME = { autos: 'Autos', estrategia: 'Estratégia', peticao: 'Petição', protocolo: 'Protocolo', relatorio: 'Relatório' };
  function htmlPecaEsp(k){
    var pode = window.P.dados && window.P.dados.pode_aprovar;
    return '<div class="ped" data-cx-peca="' + esc(k.id) + '"><div style="min-width:0"><div class="oque">' + esc(k.titulo || PECA_NOME[k.peca] || 'Peça') + '</div>' +
      '<div class="det">Estratégia curta da peça: ' + esc(PECA_NOME[k.peca] || 'petição') + (k.porque ? ' · ' + esc(k.porque) : '') + '</div>' +
      (window.htmlPlano ? window.htmlPlano(k) : '') +
      (k.nota_depois ? '<div class="det"><b>Nota de "Depois":</b> ' + esc(k.nota_depois) + '</div>' : '') +
      '<div class="selos">' + seloPrazo(k.prazo) + (k.prioridade === 'urgente' ? '<span class="selo vermelho">Urgente</span>' : '') + (k.situacao === 'depois' ? '<span class="selo">Deixada para depois</span>' : '<span class="selo amarelo">Esperando o "Pode fazer"</span>') + '</div></div>' +
      (!C.renataAtiva ? '<div class="cx-pausa"><span class="selo amarelo">Petições da Renata pausadas</span> Este pedido de petição fica parado: escolha "Não fazer" ou deixe como está. Levantamentos, relatórios e documentos ela continua fazendo.</div>' : '') +
      (pode ? '<div class="acoes">' + (C.renataAtiva ? '<button class="btn btn-ouro" type="button" data-cx-pr="fazer" data-id="' + esc(k.id) + '">Aprovar a estratégia (Pode fazer)</button>' +
        (k.situacao !== 'depois' ? '<button class="btn" type="button" data-cx-pr="depois" data-id="' + esc(k.id) + '">Depois</button>' : '') : '') +
        '<button class="btn btn-perigo" type="button" data-cx-pr="nao_fazer" data-id="' + esc(k.id) + '">Não fazer</button></div>' : '') + '</div>';
  }
  /* 05/12 (Dr. Victor: "o caso aparece 'com agente' e não tem nenhum botão"): todo item com as agentes parado há mais
     de 24 h ganha "Descartar" para quem aprova (não apaga: cancela ou arquiva com o motivo). O recado esperando resposta
     também aparece aqui (a conversa do caso saiu em 04/12 e o recado prendia o caso sem botão nenhum). */
  var DIA = 24 * 3600000;
  function parado(q){ var t = 0; q.forEach(function(x){ var v = x ? new Date(x).getTime() : 0; if(v > t) t = v; }); return !t || (Date.now() - t) > DIA; }
  function btnDescartar(tipo, id, extra){
    if(!(window.P && window.P.dados && window.P.dados.pode_aprovar)) return '';
    return '<span class="acoes" style="margin-top:6px"><button class="btn btn-perigo" type="button" data-cx-descartar="' + esc(tipo) + '" data-id="' + esc(id) + '"' + (extra ? ' data-sit="' + esc(extra) + '"' : '') + ' title="Parado há mais de 24 horas. Não apaga: cancela (ou arquiva o recado) e guarda o motivo.">Descartar</button></span>';
  }
  function htmlComAgentes(c){
    var it = [];
    c.pecas.filter(function(k){ return PECA_AG.indexOf(k.situacao) >= 0; }).forEach(function(k){
      it.push('<div class="cx-item"><span class="t">' + esc(rotPecaAg(k)) + ': ' + esc(k.titulo || PECA_NOME[k.peca] || '') + (!C.renataAtiva ? ' <span class="selo amarelo">Petições da Renata pausadas</span>' : '') + '</span><span class="d">' +
        (k.decidido_em ? 'Liberada por ' + esc(k.decidido_por || '') + ' em ' + esc(dhBR(k.decidido_em)) : 'Desde ' + esc(dhBR(k.desde))) + (k.orientacao ? ' · Orientação: ' + esc(k.orientacao) : '') + '</span>' +
        (k.ultimo_erro ? '<span class="d" style="color:var(--danger,#e5484d)">Erro (' + esc(k.tentativas || 1) + 'ª tentativa): ' + esc(k.ultimo_erro) + '</span>' : '') +
        (window.SagaParaProtocolar && SagaParaProtocolar.botaoOrientar ? '<span>' + SagaParaProtocolar.botaoOrientar(k, window.P.dados && window.P.dados.pode_aprovar) + '</span>' : '') +
        (parado([k.atualizado_em, k.decidido_em, k.liberado_em, k.desde]) ? btnDescartar('peca', k.id, k.situacao) : '') + '</div>');
    });
    c.autos.filter(function(a){ return ['na_fila', 'analisando', 'erro'].indexOf(a.situacao) >= 0; }).forEach(function(a){
      it.push('<div class="cx-item"><span class="t">' + esc(a.situacao === 'analisando' ? 'Renata analisando os autos' : (a.situacao === 'erro' ? 'Erro na análise dos autos' : 'Autos na fila da Renata')) + '</span><span class="d">' + (a.paginas ? esc(a.paginas) + ' páginas · ' : '') + 'subidos ' + esc(dhBR(a.enviado_em)) + '</span>' +
        (a.erro ? '<span class="d" style="color:var(--danger,#e5484d)">Motivo: ' + esc(a.erro) + '</span>' : '') +
        (parado([a.analisado_em, a.enviado_em]) ? btnDescartar('autos', a.id) : '') + '</div>');
    });
    c.pedidos.forEach(function(q){ it.push('<div class="cx-item"><span class="t">Pedido com a ' + esc(q.agente_nome || 'agente') + ': ' + esc(q.titulo || '') + '</span><span class="d">' + esc(({ na_fila: 'Na fila', em_andamento: 'Fazendo agora', erro: 'Erro' })[q.situacao] || q.situacao) + (q.erro ? ': ' + esc(q.erro) : '') + '</span>' + (parado([q.atualizado_em, q.criado_em]) ? btnDescartar('pedido', q.id) : '') + '</div>'); });
    c.conv.filter(function(cv){ return cv.aguardando > 0; }).forEach(function(cv){
      var ms = cv.mensagens || [], ult = ms.length ? ms[ms.length - 1] : null, quando = ms.map(function(x){ return x.criado_em; });
      it.push('<div class="cx-item"><span class="t">Recado para a ' + esc(cv.agente_nome || 'agente') + ' esperando resposta</span><span class="d">' +
        (ult ? 'Desde ' + esc(dhBR(ult.criado_em)) + (ult.texto ? ' · "' + esc(String(ult.texto).slice(0, 140)) + (String(ult.texto).length > 140 ? '…' : '') + '"' : '') : '') + '</span>' +
        (parado(quando) ? btnDescartar('recado', cv.conversa_id) : '') + '</div>');
    });
    return it.join('');
  }
  function mensagensDoCaso(c){
    var m = [];
    c.conv.forEach(function(cv){ (cv.mensagens || []).forEach(function(x){ m.push({ em: x.criado_em, tipo: x.autor_tipo === 'agente' ? 'ag' : 'eu', quem: x.quem || (x.autor_tipo === 'agente' ? cv.agente_nome : 'Você'), texto: x.texto, conv: cv.conversa_id, agente: cv.agente, nova: x.autor_tipo === 'agente' && !x.lido_em }); }); });
    c.dec.concat(c.aju).forEach(function(e){
      if(e.decidido_em) m.push({ em: e.decidido_em, tipo: 'sis', texto: (e.decidido_por || 'Alguém') + ' ' + ({ aprovado: 'aprovou', executado: 'aprovou', reprovado: 'reprovou', erro: 'aprovou (deu erro ao executar)', ajustar: 'mandou ajustar' })[e.situacao] + ': ' + (e.titulo || '') + (e.situacao === 'ajustar' && e.comentario_ajuste ? ' · "' + e.comentario_ajuste + '"' : '') });
    });
    c.pend.forEach(function(e){ m.push({ em: e.criado_em, tipo: 'sis', texto: (e.agente_nome || 'Agente') + ' entregou: ' + (e.titulo || '') }); });
    c.autos.forEach(function(a){ if(a.situacao !== 'apoio') m.push({ em: a.enviado_em, tipo: 'sis', texto: 'Autos subidos' + (a.paginas ? ' (' + a.paginas + ' páginas)' : '') + (a.tipo === 'peca' && a.peca_descricao ? ': ' + a.peca_descricao : '') }); });
    m.sort(function(a, b){ return String(a.em || '').localeCompare(String(b.em || '')); });
    return m;
  }
  /* 04/12 (Dr. Victor: "manter o layout novo, mas quando eu clicar no cartão, em vez de abrir uma página, ele EXPANDE,
     para eu ver qual é a proposta delas"): o conteúdo do caso entra DENTRO do cartão (um aberto por vez), sem trocar de
     tela nem pôr entrada no histórico. A "Conversa do caso" saiu (a ida e volta com as agentes confundia); os recados
     continuam em Mais > Todos os recados. */
  /* 09/12 (Dr. Victor: "clico no botão das intimações do cartão e ele só me leva para as intimações ou tarefas, não abre a
     intimação nem a tarefa"): causa: o botão "Intimações ↗" mandava ?processo= (a tela de Intimações só entende
     ?processo_id= e ?intimacao=) e "Tarefas ↗" só filtrava a lista. Agora o cartão aponta para a INTIMAÇÃO e a TAREFA
     do próprio caso (aba nova, já com a janela aberta); a lista do processo fica só quando o caso não tem nenhuma. */
  function itensDoCaso(c){
    var intim = [], tar = [], vi = {}, vt = {};
    function addI(id, data, rot){ if(!id || vi[id]) return; vi[id] = 1; intim.push({ id: id, data: data || null, rot: rot || '' }); }
    function addT(id, rot){ if(!id || vt[id]) return; vt[id] = 1; tar.push({ id: id, rot: rot || '' }); }
    function lig(l){ (Array.isArray(l) ? l : []).forEach(function(x){
      var id = x && (x.intimacao_id || (/intima/i.test(String(x.origem || x.tipo || '')) ? x.origem_id : null)); addI(id, x && x.data); }); }
    c.pend.concat(c.aju, c.pecas, c.dec).forEach(function(e){
      addI(e.intimacao_id, e.data_disponibilizacao || (e.conteudo && e.conteudo.data_disponibilizacao));
      lig(e.intimacoes_ligadas);
      if(e.peca) lig(e.peca.intimacoes_ligadas);
      addT(e.resultado && e.resultado.tarefa_id, 'Tarefa');
      addT(e.peca && e.peca.tarefa_id, 'Tarefa Protocolar');
      addT(e.tarefa_id, 'Tarefa');
    });
    c.prot.forEach(function(k){ addT(k.tarefa_id, 'Tarefa Protocolar'); addI(k.intimacao_id); });
    return { intim: intim, tar: tar };
  }
  function lnksItensCaso(c){
    var it = itensDoCaso(c), h = '', MAX = 4;
    var aba = ' target="_blank" rel="noopener"';
    it.intim.slice(0, MAX).forEach(function(x, i){
      var rot = it.intim.length === 1 ? 'Intimação' : 'Intimação ' + (x.data ? 'de ' + dBR(x.data) : (i + 1));
      h += '<a class="lnk" href="monitoramento_multi_oab.html?intimacao=' + encodeURIComponent(x.id) + '"' + aba + ' title="Abre esta intimação numa aba nova">' + esc(rot) + ' ↗</a>';
    });
    if(!it.intim.length || it.intim.length > MAX) h += '<a class="lnk" href="monitoramento_multi_oab.html?processo_id=' + encodeURIComponent(c.pid) + '"' + aba + ' title="Lista das intimações deste processo">' + (it.intim.length ? 'Todas as intimações' : 'Intimações do processo') + ' ↗</a>';
    it.tar.slice(0, MAX).forEach(function(x, i){
      var rot = x.rot || 'Tarefa'; if(it.tar.length > 1 && rot === 'Tarefa') rot = 'Tarefa ' + (i + 1);
      h += '<a class="lnk" href="minhas_tarefas.html?tarefa=' + encodeURIComponent(x.id) + '"' + aba + ' title="Abre esta tarefa numa aba nova">' + esc(rot) + ' ↗</a>';
    });
    h += '<a class="lnk" href="minhas_tarefas.html?processo=' + encodeURIComponent(c.pid) + '"' + aba + ' title="Lista das tarefas deste processo">' + (it.tar.length ? 'Todas as tarefas' : 'Tarefas do processo') + ' ↗</a>';
    return h;
  }
  function corpoCaso(c){
    var P = window.P, pode = P.dados && P.dados.pode_aprovar;
    var f = c.pessoa_id ? FICHA + '?pessoa_id=' + encodeURIComponent(c.pessoa_id) + '&processo_id=' + encodeURIComponent(c.pid) : null;
    var entAnexar = c.pend[0] || c.dec[0] || null;
    var h = htmlErros() + '<div class="cx-exp-lnk">' + (f ? '<a class="lnk" href="' + esc(f) + '" target="_blank" rel="noopener">Ficha ↗</a>' : '') +
      lnksItensCaso(c) +
      (pode && entAnexar ? '<button class="btn" type="button" data-cx-anexar="' + esc(entAnexar.id) + '">Anexar autos</button>' : '<a class="lnk" href="autos_baixar.html">Autos para baixar ↗</a>') + '</div>';
    h += '<div class="cx-trilha" aria-label="Etapas do caso">' + ['autos', 'estrategia', 'peticao', 'protocolo', 'relatorio'].map(function(k){
      var e = c.est[k]; return '<div class="cx-et ' + e + '"><div class="n">' + ETAPA_NOME[k] + '</div><div class="s">' + (e === 'f' ? '✓ ' : '') + esc(c.txt[k] || '—') + '</div></div>'; }).join('') + '</div>';
    /* A PROPOSTA: o que espera a decisão (os mesmos cartões e botões de antes) */
    var pecaEsp = c.pecas.filter(pecaEtapaInicial);
    var ordem = { analise_autos: 1, classificacao_intimacao: 2, classificacao_pedido: 2, peca_nao_feita: 3, peticao: 4, relatorio_cliente: 6 };
    var pend = c.pend.slice().sort(function(a, b){ return (ordem[a.tipo] || 5) - (ordem[b.tipo] || 5); });
    var agora = '';
    if(pend.length || pecaEsp.length || c.prot.length){
      agora = '<section class="cx-cx agora"><div class="cx-cxcab"><div><h3>Para você decidir</h3><small>' + esc(c.oque.o || '') + '</small></div><span class="selo amarelo">' + (pend.length + pecaEsp.length + c.prot.length) + ' para decidir</span></div><div class="cx-agora-corpo">' +
        pend.map(function(e){ return window.htmlEntrega(e); }).join('') + pecaEsp.map(htmlPecaEsp).join('');
      if(c.prot.length){
        var dd = Object.assign({}, P.dados, { falta_protocolar: c.prot });
        agora += '<div class="cx-prot">' + (window.SagaParaProtocolar ? SagaParaProtocolar.html(dd, FICHA, fmtCnj, dBR) : '') + '</div>' +
          (pode ? '<div class="cx-item" style="flex-direction:row;flex-wrap:wrap;gap:6px;align-items:center">' + c.prot.map(function(k){ return '<button class="btn" type="button" data-cx-docs="' + esc(k.peca_id) + '">+ Documentos da ficha no pacote' + (c.prot.length > 1 ? ': ' + esc(k.titulo) : '') + '</button>'; }).join('') +
            '<span class="det" style="font-size:11.5px;color:var(--muted)">Além dos anexos indicados: escolha os documentos da ficha que vão junto (são copiados; o original fica na pasta).</span></div>' : '');
      }
      agora += '</div></section>';
    }
    if(c.emails.length && window.SagaRadarAprovar){
      var emOrd = c.emails.slice().sort(function(a, b){ return (a.depois_em ? 1 : 0) - (b.depois_em ? 1 : 0); });
      agora = '<section class="cx-cx agora"><div class="cx-cxcab"><div><h3>E-mail do tribunal que o robô não entendeu</h3><small>O número do e-mail achou este processo. Decidir aqui ou no Radar do e-mail é a mesma coisa</small></div><span class="selo amarelo">' + c.emails.length + '</span></div><div class="cx-agora-corpo">' +
        emOrd.map(function(m){ return SagaRadarAprovar.html(m, { noCaso: true }); }).join('') + '</div></section>' + agora;
    }
    if(c.protEm) agora = '<section class="cx-cx' + (c.retornoFalta ? ' agora' : '') + '" id="cxRetorno" data-pid="' + esc(c.pid) + '"><div class="cx-cxcab"><div><h3>Retorno do processo</h3><small>Data para dar impulso se o processo não se movimentar depois do protocolo</small></div></div><div class="cx-item">Carregando a data sugerida…</div></section>' + agora;
    agora += htmlOnde(c);
    var comAg = htmlComAgentes(c), aju = c.aju.map(function(e){ return window.htmlEntrega(e); }).join('');
    if(comAg || aju) agora += '<section class="cx-cx"><div class="cx-cxcab"><div><h3>Com as agentes</h3><small>o que a Renata está fazendo neste caso</small></div></div>' + comAg + (aju ? '<div class="cx-agora-corpo">' + aju + '</div>' : '') + '</section>';
    if(!agora) agora = '<section class="cx-cx"><div class="cx-vazio">Nada esperando você neste caso.</div></section>';
    var hist = c.dec.slice(0, 12).map(function(e){ return '<div class="cx-item"><span class="t">' + esc(e.titulo || '') + '</span><span class="d">' + esc(e.agente_nome || '') + ' · ' + esc(({ aprovado: 'aprovada', executado: 'aprovada e feita', reprovado: 'reprovada', erro: 'erro ao executar' })[e.situacao] || e.situacao) + (e.decidido_em ? ' em ' + esc(dhBR(e.decidido_em)) + (e.decidido_por ? ' por ' + esc(e.decidido_por) : '') : '') + '</span>' +
        (e.erro ? '<span class="d" style="color:var(--danger,#e5484d)">Erro: ' + esc(e.erro) + '</span>' : '') +
        (e.peca && e.peca.situacao === 'aprovado' && pode && !c.prot.length ? '<span><button class="btn btn-ouro" type="button" data-protocolei="' + esc(e.id) + '">Já protocolei</button></span>' : '') +
        (e.conteudo && e.conteudo.juntada && e.situacao === 'executado' && pode ? '<span><button class="btn" type="button" data-separar="' + esc(e.id) + '">Separar</button></span>' : '') + '</div>'; }).join('');
    var lado = '<section class="cx-cx"><div class="cx-cxcab"><div><h3>Já decidido</h3><small>neste processo, nos últimos 60 dias</small></div></div>' +
      (hist || '<div class="cx-vazio">Nada decidido neste caso nos últimos 60 dias.</div>') + '</section>';
    return h + '<div class="cx-grade"><div style="min-width:0">' + agora + '</div><div style="min-width:0">' + lado + '</div></div>';
  }

  /* 03/12 (Dr. Victor: "a petição, quando eu aprovo, vai para onde?"): mostra no caso onde ela está */
  function htmlOnde(c){
    var e = c.dec.filter(function(x){ return x.tipo === 'peticao' && x.peca && (x.peca.situacao === 'aprovado' || x.peca.situacao === 'protocolado'); })[0];
    if(!e) return '';
    var k = e.peca, f = c.pessoa_id ? FICHA + '?pessoa_id=' + encodeURIComponent(c.pessoa_id) + '&processo_id=' + encodeURIComponent(c.pid) + '&foco=documentos' : null;
    var prot = k.situacao === 'protocolado';
    var h = '<section class="cx-cx cx-onde"><div class="cx-cxcab"><div><h3>Onde está a petição aprovada</h3><small>' + esc(e.titulo || '') + (e.decidido_em ? ' · aprovada em ' + esc(dhBR(e.decidido_em)) + (e.decidido_por ? ' por ' + esc(e.decidido_por) : '') : '') + '</small></div></div>';
    if(prot){
      h += '<div class="cx-item"><span class="t">Protocolada em ' + esc(dBR(k.protocolado_em)) + '</span><span class="d">Depois do protocolo a petição e o pacote saem do SAGA (regra de 02/12); o texto fica guardado e a anotação está na ficha.</span>' + (f ? '<span><a class="lnk" href="' + esc(f.replace('&foco=documentos', '&foco=comentarios')) + '">Ver na ficha ↗</a></span>' : '') + '</div>';
      return h + '</section>';
    }
    h += '<div class="cx-item"><span class="t">1. Word e PDF finais: pasta "Petições" da ficha do cliente</span><span style="display:flex;gap:4px;flex-wrap:wrap">' +
      (e.documento ? '<button class="lnk" type="button" data-word="' + esc(e.documento.caminho) + '" data-nome="' + esc(e.documento.nome) + '">Abrir o Word ↓</button>' : (k.tem_texto ? '<button class="lnk" type="button" data-final="docx" data-peca="' + esc(k.id) + '">Gerar e baixar o Word ↓</button>' : '')) +
      (k.pdf ? '<button class="lnk" type="button" data-word="' + esc(k.pdf.caminho) + '" data-nome="' + esc(k.pdf.nome) + '">Abrir o PDF ↓</button>' : '') +
      (f ? '<a class="lnk" href="' + esc(f) + '">Abrir a pasta na ficha ↗</a>' : '') + '</span></div>';
    h += '<div class="cx-item"><span class="t">2. Pacote para protocolar: pasta "Para protocolar" do cliente</span><span class="d">' + (c.prot.length ? 'Petição final em PDF e os anexos, prontos para baixar de uma vez (.zip), no quadro "Agora" acima.' : 'Ainda não montado: aparece em "Agora" logo depois de aprovar.') + '</span></div>';
    h += '<div class="cx-item"><span class="t">3. Tarefa "Protocolar" para quem aprovou</span><span>' + (k.tarefa_id ? '<a class="lnk" href="minhas_tarefas.html?tarefa=' + encodeURIComponent(k.tarefa_id) + '" target="_blank" rel="noopener" title="Abre a tarefa numa aba nova">Abrir a tarefa ↗</a>' : '<a class="lnk" href="minhas_tarefas.html?processo=' + encodeURIComponent(c.pid) + '" target="_blank" rel="noopener">Ver em Minhas Tarefas ↗</a>') + '</span></div>';
    return h + '</section>';
  }

  /* quadro "Retorno do processo" no caso */
  C.ret = {};
  function htmlRetorno(c, R){
    var pode = window.P.dados && window.P.dados.pode_aprovar;
    if(!R || R.carregando) return '<div class="cx-item">Carregando a data sugerida…</div>';
    if(R.erro) return '<div class="cx-item"><span class="d" style="color:var(--danger,#e5484d)">Não consegui ler o retorno sugerido: ' + esc(R.erro) + '</span><span><button class="btn" type="button" data-cx-ret-recarregar>Tentar de novo</button></span></div>';
    var d = R.dados || {}, pk = d.peca || {}, rt = d.retorno;
    var h = '<div class="cx-item">';
    if(pk.titulo) h += '<span class="d">Protocolada em ' + esc(dBR(pk.protocolado_em)) + ': ' + esc(pk.titulo) + '</span>';
    if(d.marcado_depois_do_protocolo && rt){
      h += '<span class="t">✓ Retorno marcado para ' + esc(dBR(rt.data)) + '</span>' + (rt.observacao ? '<span class="d">' + esc(rt.observacao) + '</span>' : '');
    } else if(d.sugerido){
      h += '<span class="t">Sugestão: retorno em ' + esc(dBR(d.sugerido)) + '</span><span class="d">' + esc(d.dias) + ' dias depois do protocolo (' + esc(PECA_NOME[pk.tipo] || 'petição') + '), no próximo dia útil. Se o processo não se mexer até lá, o retorno lembra de dar impulso.</span>';
      if(rt && !rt.concluido) h += '<span class="d">Já havia um retorno aberto para ' + esc(dBR(rt.data)) + ' (de antes do protocolo): marcar troca a data dele.</span>';
    } else h += '<span class="d">Sem petição protocolada pela Renata neste processo.</span>';
    if(pode && (d.sugerido || rt)){
      var val = R.data || String(d.sugerido || (rt && rt.data) || '').slice(0, 10);
      h += '<span style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px">' +
        (d.marcado_depois_do_protocolo ? '' : '<button class="btn btn-ouro" type="button" data-cx-ret-marcar="sugerido">Marcar retorno em ' + esc(dBR(d.sugerido)) + '</button>') +
        (R.mudando ? '<label for="cxRetData" style="font-size:12px;color:var(--muted)">Outra data</label><input type="date" id="cxRetData" value="' + esc(val) + '" min="' + esc(hojeISO()) + '"><button class="btn btn-ouro" type="button" data-cx-ret-marcar="outra">Salvar</button><button class="btn" type="button" data-cx-ret-mudar="0">Cancelar</button>'
          : '<button class="btn" type="button" data-cx-ret-mudar="1">' + (d.marcado_depois_do_protocolo ? 'Mudar a data' : 'Escolher outra data') + '</button>') + '</span>';
    }
    return h + '</div>';
  }
  async function desenharRetorno(c, forcar){
    var box = $('cxRetorno'); if(!box) return;
    var R = C.ret[c.pid];
    if(!R || forcar){
      R = C.ret[c.pid] = { carregando: true };
      box.innerHTML = box.firstChild.outerHTML + htmlRetorno(c, R);
      var r = await window._sb.rpc('caso_retorno_info', { p_processo: c.pid });
      R.carregando = false;
      if(r.error) R.erro = erroTxt(r.error); else R.dados = r.data;
      box = $('cxRetorno'); if(!box || box.dataset.pid !== c.pid) return;
    }
    box.innerHTML = box.firstChild.outerHTML + htmlRetorno(c, R);
    if(R.mudando && window.SagaCalendario && SagaCalendario.aplicar) try{ SagaCalendario.aplicar(box); }catch(e){}
  }
  async function marcarRetorno(c, qual, botao){
    var R = C.ret[c.pid] || {}, d = R.dados || {};
    var data = qual === 'sugerido' ? d.sugerido : ($('cxRetData') && $('cxRetData').value);
    if(!data){ window.toast('Escolha a data do retorno.', 'error'); return; }
    if(botao) botao.disabled = true;
    var r = await window._sb.rpc('caso_retorno_marcar', { p_processo: c.pid, p_data: data, p_observacao: null });
    if(botao) botao.disabled = false;
    if(r.error){ window.toast('Não consegui marcar o retorno: ' + erroTxt(r.error), 'error'); return; }
    window.toast('Retorno marcado para ' + dBR(data) + '. Aparece na ficha ("Retorno agendado") e na agenda.', 'success');
    R.mudando = false; c.retornoFalta = false; c.retornoMarcado = { data_hora_inicio: r.data && r.data.depois }; etapas(c);
    await desenharRetorno(c, true);
    desenharCasos();
  }

  /* janela "Documentos da ficha no pacote" (bloco 556) */
  function nomeSeguro(nm){ var x = String(nm || 'arquivo').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/_+/g, '_'); return x.slice(-120) || 'arquivo'; }
  function janelaDocs(){
    var mo = $('cxDocsJanela');
    if(mo) return mo;
    mo = document.createElement('div'); mo.className = 'mo'; mo.id = 'cxDocsJanela'; mo.setAttribute('role', 'dialog'); mo.setAttribute('aria-modal', 'true'); mo.setAttribute('aria-labelledby', 'cxDocsTit'); mo.setAttribute('data-saga-movimento-proprio', '');
    mo.innerHTML = '<div class="md" style="max-width:640px"><div class="md-cab"><h2 id="cxDocsTit">Documentos da ficha no pacote</h2><p id="cxDocsSub"></p></div><div class="md-corpo" id="cxDocsCorpo" style="max-height:min(56vh,520px);overflow:auto"></div>' +
      '<div class="md-rod"><button class="btn" type="button" data-cx-docs-fechar>Cancelar</button><button class="btn btn-ouro" type="button" id="cxDocsOk">Pôr no pacote</button></div></div>';
    document.body.appendChild(mo);
    mo.addEventListener('click', function(e){ if(e.target === mo || e.target.closest('[data-cx-docs-fechar]')) mo.classList.remove('aberto'); });
    mo.addEventListener('keydown', function(e){ if(e.key === 'Escape') mo.classList.remove('aberto'); });
    $('cxDocsOk').addEventListener('click', juntarDocs);
    return mo;
  }
  async function abrirDocs(pecaId){
    var c = C.casos[C.caso]; if(!c) return;
    var k = c.prot.filter(function(x){ return x.peca_id === pecaId; })[0] || {};
    var mo = janelaDocs(); mo.dataset.peca = pecaId;
    $('cxDocsSub').textContent = (k.titulo || 'Petição') + ' · ' + (c.cliente || '') + '. Marque o que vai junto no protocolo; o arquivo é copiado para a pasta "Para protocolar" e o original fica onde está.';
    $('cxDocsCorpo').innerHTML = '<div class="cx-vazio">Carregando os documentos da ficha…</div>';
    mo.classList.add('aberto');
    var r = await window._sb.rpc('caso_documentos_da_ficha', { p_processo: c.pid });
    if(r.error){ $('cxDocsCorpo').innerHTML = '<div class="cx-erro">Não consegui ler os documentos da ficha: ' + esc(erroTxt(r.error)) + '</div>'; return; }
    var ja = {}; ((k.protocolo && k.protocolo.anexos) || []).forEach(function(a){ if(a && a.documento_id) ja[a.documento_id] = 1; });
    var l = (r.data && r.data.documentos) || [];
    if(!l.length){ $('cxDocsCorpo').innerHTML = '<div class="cx-vazio">Esta ficha não tem documentos deste processo nas pastas.</div>'; return; }
    var grupo = null, h = '';
    l.forEach(function(d){
      var g = d.pasta || 'Sem pasta';
      if(g !== grupo){ grupo = g; h += '<div class="cx-grp" style="margin-top:10px">' + esc(g) + '</div>'; }
      h += '<label style="display:flex;gap:8px;align-items:flex-start;padding:6px 2px;font-size:13px;cursor:pointer"><input type="checkbox" data-cx-doc="' + esc(d.id) + '"' + (ja[d.id] ? ' checked disabled' : '') + ' style="margin-top:3px">' +
        '<span style="min-width:0;overflow-wrap:anywhere">' + esc(d.nome) + (ja[d.id] ? ' <span class="selo ok">já no pacote</span>' : '') + (d.pessoal ? ' <span class="selo">pessoal</span>' : '') + '</span></label>';
    });
    $('cxDocsCorpo').innerHTML = h;
  }
  async function juntarDocs(){
    var mo = $('cxDocsJanela'), peca = mo && mo.dataset.peca, b = $('cxDocsOk');
    var ids = Array.prototype.slice.call(mo.querySelectorAll('[data-cx-doc]:checked:not(:disabled)')).map(function(x){ return x.dataset.cxDoc; });
    if(!ids.length){ window.toast('Marque ao menos um documento.', 'error'); return; }
    b.disabled = true; var tt = b.textContent; b.textContent = 'Copiando…';
    try{
      var j = await window._sb.rpc('agente_protocolo_juntar', { p_peca: peca, p_docs: ids });
      if(j.error) throw j.error;
      var arqs = [], erros = [], fontes = (j.data && j.data.fontes) || [];
      for(var i = 0; i < fontes.length; i++){
        var f = fontes[i], destino = j.data.prefixo + 'f-' + String(f.documento_id).slice(0, 8) + '-' + nomeSeguro(f.nome);
        var cp = await window._sb.storage.from('documentos-clientes').copy(f.caminho, destino);
        if(cp.error && !/exist/i.test(cp.error.message || '')){ erros.push('não consegui copiar "' + (f.nome || '?') + '": ' + erroTxt(cp.error)); continue; }
        arqs.push({ caminho: destino, nome: f.nome || 'arquivo', tamanho: f.tamanho || null });
      }
      var rg = await window._sb.rpc('agente_protocolo_registrar', { p_peca: peca, p_arquivos: arqs, p_erros: erros });
      if(rg.error) throw rg.error;
      mo.classList.remove('aberto');
      window.toast(erros.length ? 'Entraram ' + arqs.length + ' documento(s); ' + erros.length + ' falharam: ' + erros.join('; ') + '. Toque em "Montar de novo" para tentar outra vez.' : arqs.length + ' documento(s) da ficha no pacote de protocolo.', erros.length ? 'error' : 'success');
      await carregarCasos();
    }catch(e){ window.toast('Não consegui pôr os documentos no pacote: ' + erroTxt(e), 'error'); }
    b.disabled = false; b.textContent = tt;
  }

  function desenharCasos(){
    if(!C.on) return;
    estilo();
    document.documentElement.classList.add('cx-on');
    var area = $('area'); if(!area) return;
    var topo = $('cxTopoWrap');
    if(!topo){ topo = document.createElement('div'); topo.id = 'cxTopoWrap'; var ph = document.querySelector('.page-head'); if(ph) ph.appendChild(topo); }
    posicionarTopo(topo);
    topo.innerHTML = htmlTopo();
    var p = document.querySelector('.page-head p'); if(p && !p.dataset.cx){ p.dataset.cx = '1'; p.dataset.antigo = p.textContent; p.textContent = 'Cada processo é um caso. Clique no cartão para ver a proposta das agentes e decidir ali mesmo. Nada sai do escritório sem você. Aprovam: Dr. Victor e Hevelyn.'; }
    var c = C.caso && C.casos[C.caso];
    var pos = window.scrollY, foco = document.activeElement && document.activeElement.id;
    var focoTrib = guardarMenuTrib();
    area.innerHTML = desenharLista(); area.classList.remove('cx-caso-tela');
    porMenuTrib(focoTrib);
    if(c && $('cxRetorno')) desenharRetorno(c);
    if(area.dataset.cxTela !== C.n){ area.dataset.cxTela = C.n; area.classList.remove('cx-entra'); void area.offsetWidth; area.classList.add('cx-entra'); }
    window.scrollTo(0, pos);
    desenharGraficos();
    if(foco === 'cxBusca' && $('cxBusca')){ var i = $('cxBusca'); i.focus(); try{ i.setSelectionRange(i.value.length, i.value.length); }catch(e){} }
    try{ if(window.atualizarLote) window.atualizarLote(); }catch(e){}
  }

  function posicionarTopo(w){ var at = $('btnAtualizar'); if(at && at.parentNode && w.nextSibling !== at){ at.parentNode.insertBefore(w, at); } }
  /* ---------- navegar dentro da tela (sem trocar de página: menu e barra parados) ---------- */
  function marcarEndereco(){
    try{
      var u = new URL(location.href);
      if(C.caso) u.searchParams.set('caso', C.caso); else u.searchParams.delete('caso');
      if(!C.caso && C.n !== 'espera') u.searchParams.set('casos', C.n); else u.searchParams.delete('casos');
      history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    }catch(e){}
  }
  function urlEstado(){ var u = new URL(location.href); if(C.caso) u.searchParams.set('caso', C.caso); else u.searchParams.delete('caso'); if(!C.caso && C.n !== 'espera') u.searchParams.set('casos', C.n); else u.searchParams.delete('casos'); return u.pathname + u.search + u.hash; }
  function estadoHist(extra){ var st = (history.state && typeof history.state === 'object') ? Object.assign({}, history.state) : {}; delete st.sagaGuarda; return Object.assign(st, extra || {}); }
  /* 03/12 (Dr. Victor: "vou para a ficha e, ao voltar, não volta para a lista"): abrir o caso PÕE uma entrada no histórico;
     a seta do navegador e o voltar do mouse trazem a lista como estava (opção, busca, visão e a rolagem) */
  /* 04/12: abrir o caso = EXPANDIR o cartão no lugar (um por vez), com movimento (sagaRecolher); nada vai para o histórico */
  function blocoDe(pid){ return document.querySelector('[data-cx-bloco="' + (window.CSS && CSS.escape ? CSS.escape(pid) : pid) + '"]'); }
  function abrirCaso(pid){
    var antes = C.caso;
    if(antes){ var bA = blocoDe(antes), exA = bA && bA.querySelector('.cx-exp'), cabA = document.querySelector('[data-cx-caso="' + antes + '"]');
      C.caso = null; marcarEndereco();
      if(cabA) cabA.setAttribute('aria-expanded', 'false');
      if(bA){ bA.classList.remove('aberto'); if(cabA && cabA.tagName === 'TR') cabA.classList.remove('aberto');
        var tirar = function(){ if(bA.classList.contains('cx-exp-tr')) bA.remove(); else if(exA) exA.remove(); };
        if(exA) window.sagaRecolher ? sagaRecolher(exA, true, tirar) : tirar(); else tirar(); }
      if(antes === pid) return;
    }
    var c = C.casos[pid]; if(!c) return;
    C.caso = pid; C.menu = null; marcarEndereco();
    var cab = document.querySelector('[data-cx-caso="' + pid + '"]'); if(!cab){ desenharCasos(); return; }
    cab.setAttribute('aria-expanded', 'true');
    var ex = document.createElement('div'); ex.className = 'cx-exp'; ex.innerHTML = corpoCaso(c); ex.hidden = true;
    if(cab.tagName === 'TR'){ cab.classList.add('aberto'); var tr = document.createElement('tr'); tr.className = 'cx-exp-tr'; tr.setAttribute('data-cx-bloco', pid); var td = document.createElement('td'); td.colSpan = 6; td.appendChild(ex); tr.appendChild(td); cab.parentNode.insertBefore(tr, cab.nextSibling); }
    else { var bl = cab.parentNode; bl.classList.add('aberto'); bl.appendChild(ex); }
    if(window.sagaRecolher) sagaRecolher(ex, false); else ex.hidden = false;
    if($('cxRetorno')) desenharRetorno(c);
    try{ if(window.atualizarLote) window.atualizarLote(); }catch(e){}
    var r = cab.getBoundingClientRect(); if(r.top < 70 || r.top > innerHeight * 0.6) window.scrollTo({ top: window.scrollY + r.top - 80, behavior: (document.documentElement.classList.contains('sem-movimento') ? 'auto' : 'smooth') });
  }
  function voltarLista(){ if(C.caso) abrirCaso(C.caso); }
  /* entradas antigas do histórico (do tempo em que o caso abria em outra tela) não mudam mais nada */
  window.addEventListener('popstate', function(){});

  async function enviarMensagem(){
    var c = C.casos[C.caso], ta = $('cxTexto'), b = $('cxEnviar'); if(!c || !ta) return;
    var t = ta.value.trim(); if(!t){ window.toast('Escreva a mensagem.', 'error'); ta.focus(); return; }
    var conv = c.conv.filter(function(cv){ return cv.agente === C.para; }).sort(function(a, x){ return String(x.ultima).localeCompare(String(a.ultima)); })[0];
    var agora = !!($('cxAgora') && $('cxAgora').checked);
    b.disabled = true;
    var r = await window._sb.rpc('agente_recado_enviar', { p_agente: conv ? null : C.para, p_texto: t, p_processo: conv ? null : c.pid, p_entrega: null, p_conversa: conv ? conv.conversa_id : null });
    b.disabled = false;
    if(r.error){ window.toast('Não consegui enviar a mensagem: ' + erroTxt(r.error), 'error'); return; }
    ta.value = '';
    window.toast('Mensagem enviada para a Renata. ' + (agora ? '' : ((r.data && r.data.quando_responde) || 'Ela lê na próxima rodada.')), 'success');
    if(agora && r.data && r.data.id && window.SagaAutos) await SagaAutos.chamar({ agente: r.data.agente || C.para, motivo: 'recado', ref: { recado_id: r.data.id } }, r.data.agente || C.para);
    await carregarCasos();
  }

  function cliqueArea(e){
    if(!C.on) return;
    var b;
    if((b = e.target.closest('[data-cx-caso]'))){ abrirCaso(b.dataset.cxCaso); return; }
    if((b = e.target.closest('[data-cx-voltar]'))){ voltarLista(); return; }
    if((b = e.target.closest('[data-cx-n]'))){ if(C.n !== b.dataset.cxN){ C.n = b.dataset.cxN; marcarEndereco(); desenharCasos(); } return; }
    if((b = e.target.closest('[data-cx-para]'))){ C.para = b.dataset.cxPara; document.querySelectorAll('[data-cx-para]').forEach(function(x){ x.classList.toggle('active', x === b); }); var bx = $('cxAgoraBox'); if(bx && window.SagaAutos && SagaAutos.caixaAgora) bx.innerHTML = SagaAutos.caixaAgora('cxAgora', C.para); return; }
    if((b = e.target.closest('#cxEnviar'))){ enviarMensagem(); return; }
    if((b = e.target.closest('[data-cx-rec]'))){ if(window.SagaAgentesExtra) SagaAgentesExtra.abrirRecados({ conversa: b.dataset.cxRec }); return; }
    if((b = e.target.closest('[data-cx-visao]'))){ if(C.visao !== b.dataset.cxVisao){ C.visao = b.dataset.cxVisao; try{ localStorage.setItem('saga-aprovar-visao', C.visao); }catch(x){} desenharCasos(); } return; }
    if((b = e.target.closest('[data-cx-tirar-graf]'))){ C.graf = null; desenharCasos(); return; }
    if((b = e.target.closest('[data-cx-limpar]'))){ C.graf = null; C.busca = ''; C.tribs = []; marcarEndereco(); desenharCasos(); var bb = $('cxBusca'); if(bb) bb.focus(); return; }
    if((b = e.target.closest('[data-cx-mais-msg]'))){ var cmm = C.casos[C.caso]; if(cmm){ C.msgLim[cmm.pid] = (C.msgLim[cmm.pid] || 15) + 30; desenharCasos(); } return; }
    if((b = e.target.closest('[data-cx-docs]'))){ abrirDocs(b.dataset.cxDocs); return; }
    if((b = e.target.closest('[data-cx-ret-marcar]'))){ var cr = C.casos[C.caso]; if(cr) marcarRetorno(cr, b.dataset.cxRetMarcar, b); return; }
    if((b = e.target.closest('[data-cx-ret-mudar]'))){ var cm = C.casos[C.caso]; if(cm){ (C.ret[cm.pid] = C.ret[cm.pid] || {}).mudando = b.dataset.cxRetMudar === '1'; desenharRetorno(cm); } return; }
    if((b = e.target.closest('[data-cx-ret-recarregar]'))){ var cg = C.casos[C.caso]; if(cg) desenharRetorno(cg, true); return; }
    if((b = e.target.closest('[data-cx-anexar]'))){
      var en = window.P.lista.filter(function(x){ return x.id === b.dataset.cxAnexar; })[0], c = C.casos[C.caso];
      if(!en || !c) return;
      if(!window.SagaAutos || !SagaAutos.anexarERefazer){ window.toast('O envio dos autos não carregou nesta tela (atualize a página).', 'error'); return; }
      SagaAutos.anexarERefazer({ processo_id: c.pid, pessoa_id: c.pessoa_id, cliente: c.cliente, codigo: c.codigo, numero: c.numero }, en, carregarCasos); return;
    }
    if((b = e.target.closest('[data-cx-descartar]'))){ e.stopPropagation(); descartar(b); return; }
    if((b = e.target.closest('[data-cx-pr]'))){
      var dec = b.dataset.cxPr, id = b.dataset.id;
      if(dec === 'nao_fazer'){ window.P.janela = { id: id, modo: 'naofazer', ids: [id] }; if(window.abrirJanelaNaoFazer) window.abrirJanelaNaoFazer(); }
      else if(window.abrirJanelaPeca) window.abrirJanelaPeca(dec, [id]);
      e.stopPropagation(); return;
    }
  }
  async function descartar(b){
    var tipo = b.dataset.cxDescartar, id = b.dataset.id, sit = b.dataset.sit || '';
    var oque = { peca: 'esta petição da Renata', autos: 'a análise destes autos', pedido: 'este pedido à agente', recado: 'este recado (fica arquivado)' }[tipo] || 'este item';
    var motivo = 'Item antigo travado, descartado a pedido do Dr. Victor em ' + new Date().toLocaleDateString('pt-BR');
    var ok = window.sagaConfirmar ? await window.sagaConfirmar('Descartar?', 'Descartar ' + oque + '? Nada é apagado: fica cancelado (ou arquivado), com o motivo "' + motivo + '" no histórico.' + (tipo === 'peca' ? ' A intimação e a tarefa ligadas a esta petição também serão concluídas, com uma linha no cartão do cliente.' : ''), 'Descartar', true) : true;
    if(!ok) return;
    b.disabled = true;
    var r;
    try{
      if(tipo === 'recado') r = await window._sb.rpc('agente_recados_arquivar', { p_conversa: id, p_arquivar: true });
      else if(tipo === 'pedido') r = await window._sb.rpc('agente_pedido_cancelar', { p_id: id, p_motivo: motivo });
      else if(tipo === 'autos') r = await window._sb.rpc('autos_envio_cancelar', { p_envio: id, p_motivo: motivo });
      else if(tipo === 'peca'){
        if(sit === 'na_fila' || sit === 'depois' || sit === 'aguardando_aprovacao') r = await window._sb.rpc('agente_pecas_decidir', { p_ids: [id], p_decisao: 'nao_fazer', p_motivo: motivo });
        else r = await window._sb.rpc('agente_peca_descartar', { p_peca: id, p_motivo: motivo });
      }
    }catch(x){ r = { error: x }; }
    var er = r && r.error;
    if(!er && r && r.data && r.data.erros && r.data.erros.length) er = { message: r.data.erros.map(function(x){ return x.erro; }).join('; ') };
    if(er){
      b.disabled = false;
      var falta = er.code === 'PGRST202' || /could not find the function/i.test(er.message || '');
      window.toast(falta ? 'Ainda não dá para descartar uma petição nesta situação: a função do banco ainda não foi aplicada (avise o Operador).' : 'Não consegui descartar: ' + erroTxt(er), 'error');
      return;
    }
    window.toast('Descartado. O motivo ficou no histórico.', 'success');
    await carregarCasos();
  }
  function cliqueTopo(e){
    e.cxTopo = true;
    var b = e.target.closest('[data-cx-menu]');
    if(b){ C.menu = C.menu === b.dataset.cxMenu ? null : b.dataset.cxMenu; $('cxTopoWrap').innerHTML = htmlTopo(); try{ var ab = $('axBadge'), nr = $('cxNRec'); if(ab && nr) nr.textContent = !ab.hidden && ab.textContent.trim() ? '(' + ab.textContent.trim() + ')' : ''; }catch(x){} return; }
    var a = e.target.closest('[data-cx-acao]'); if(!a) return;
    C.menu = null; $('cxTopoWrap').innerHTML = htmlTopo();
    var ac = a.dataset.cxAcao;
    if(ac === 'subir') location.href = 'autos_baixar.html';
    else if(ac === 'pedir'){ if(window.SagaAgentesPedidos && SagaAgentesPedidos.abrirPedido) SagaAgentesPedidos.abrirPedido(); else window.toast('O pedido às agentes não carregou (atualize a página).', 'error'); }
    else if(ac === 'recado' || ac === 'recados'){ if(window.SagaAgentesExtra) SagaAgentesExtra.abrirRecados(ac === 'recado' ? { para: 'renata' } : {}); }
    else if(ac === 'quem'){ if(window.SagaAutos && SagaAutos.abrirQuemFaz) SagaAutos.abrirQuemFaz(); }
    else if(ac === 'relatorio'){ if(window.SagaAgentesExtra) SagaAgentesExtra.abrirRelatorio(); }
    else if(ac === 'concluidos'){ C.caso = null; C.n = 'concluidos'; marcarEndereco(); desenharCasos(); }
    else if(ac === 'auton'){ var au = $('autonomia'); if(au){ au.classList.add('cx-ver'); au.hidden = false; try{ window.desenharAutonomia(); }catch(x){} au.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }
    else if(ac === 'antigo') trocarModo(false);
  }
  document.addEventListener('click', function(e){ if(C.menu && !e.cxTopo && !e.target.closest('#cxTopoWrap')){ C.menu = null; var t = $('cxTopoWrap'); if(t) t.innerHTML = htmlTopo(); } });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && C.menu){ C.menu = null; var t = $('cxTopoWrap'); if(t) t.innerHTML = htmlTopo(); } });

  function trocarModo(on){
    C.on = on;
    try{ if(on) localStorage.removeItem(MODO_KEY); else localStorage.setItem(MODO_KEY, 'antigo'); }catch(e){}
    document.documentElement.classList.toggle('cx-on', on);
    var t = $('cxTopoWrap'); if(t) t.innerHTML = on ? htmlTopo() : '<button class="btn" type="button" id="cxVoltarNovo">Ver por caso</button>';
    var p = document.querySelector('.page-head p'); if(p && p.dataset.antigo){ if(!on){ p.textContent = p.dataset.antigo; delete p.dataset.cx; } }
    var au = $('autonomia'); if(au) au.classList.remove('cx-ver');
    var gr = $('cxGraf'); if(gr && !on) gr.hidden = true;
    $('area').dataset.cxTela = '';
    window.carregar();
  }

  /* ---------- ligar na tela ---------- */
  function ligar(){
    if(!window.P || !$('area') || typeof window.carregar !== 'function' || typeof window.desenhar !== 'function'){ return false; }
    var origCarregar = window.carregar, origDesenhar = window.desenhar, origOutras = window.outrasAbas;
    window.carregar = function(){ return C.on ? carregarCasos() : origCarregar(); };
    window.desenhar = function(){ return C.on ? desenharCasos() : origDesenhar(); };
    if(origOutras) window.outrasAbas = function(e){ return C.on ? '' : origOutras(e); };
    var origDecidir = window.decidir;
    if(typeof origDecidir === 'function') window.decidir = async function(id, decisao){
      var ent = (window.P.lista || []).filter(function(x){ return x.id === id; })[0];
      var r = await origDecidir.apply(this, arguments);
      if(decisao === 'aprovar' && ent && ent.tipo === 'peticao') window.toast('Para onde vai a petição aprovada: Word e PDF finais na pasta "Petições" da ficha; o pacote para protocolar na pasta "Para protocolar"; e a tarefa "Protocolar" para você. Tudo aparece no caso, no quadro "Onde está a petição aprovada". Se algo falhou, o aviso em vermelho diz o quê.', 'success');
      return r;
    };
    $('area').addEventListener('click', cliqueArea, true);
    $('area').addEventListener('input', function(e){ if(e.target.id === 'cxBusca'){ C.busca = e.target.value; desenharCasos(); } });
    $('area').addEventListener('keydown', function(e){ if(C.on && e.key === 'Enter' && e.target.matches && e.target.matches('tr[data-cx-caso],div[data-cx-caso]')){ abrirCaso(e.target.dataset.cxCaso); return; } if(e.target.id === 'cxTexto' && e.key === 'Enter' && (e.ctrlKey || e.metaKey)){ e.preventDefault(); enviarMensagem(); } });
    var ph = document.querySelector('.page-head');
    if(ph){ var w = document.createElement('div'); w.id = 'cxTopoWrap'; ph.appendChild(w); posicionarTopo(w); w.addEventListener('click', function(e){ if(e.target.id === 'cxVoltarNovo'){ trocarModo(true); return; } cliqueTopo(e); }); if(!C.on) w.innerHTML = '<button class="btn" type="button" id="cxVoltarNovo">Ver por caso</button>'; }
    if(C.on){ estilo(); document.documentElement.classList.add('cx-on'); if(window.P.dados) carregarCasos(); else desenharCasos(); }
    if(window.SagaVolta) try{ SagaVolta.registrar('agentes_aprovar_casos', { ler: function(){ return { n: C.n, caso: C.caso, busca: C.busca, tribs: C.tribs.slice() }; }, aplicar: function(s){ if(s.n) C.n = s.n; if(s.caso !== undefined) C.caso = s.caso; if(s.busca) C.busca = s.busca; if(Array.isArray(s.tribs)) C.tribs = s.tribs.filter(function(x){ return typeof x === 'string' && x.length < 40; }); }, rolagem: [] }); }catch(e){}
    return true;
  }
  if(!ligar()) document.addEventListener('DOMContentLoaded', ligar);
  window.SagaCasos = { estado: C, recarregar: function(){ return C.on ? carregarCasos() : window.carregar(); }, abrirCaso: abrirCaso, modo: trocarModo };
})();
