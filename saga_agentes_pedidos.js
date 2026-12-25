/* SAGA · Para aprovar: PEDIDOS ÀS AGENTES e RELATÓRIO PARA O CLIENTE (02/12/2026, Dr. Victor por áudio; blocos 505 e 506)
   - "+ Pedir à Luísa / Renata": levantamento (modelo pronto "Por que não foi protocolado", "Documentação e quem é quem" ou
     texto livre) com filtro (fase, tese, situação, quantidade ou clientes escolhidos) e prazo; ou relatório para o cliente
     de um processo. Grava pela agente_pedido_criar e chama a Luísa NA HORA pela função do servidor agente-agora (pedido_id),
     com o mesmo limite diário do "Analisar agora". Sem o "Analisar agora" ligado, o pedido fica na fila da varredura.
   - Entrega 'levantamento': um cartão por cliente (código, tese, servidor × herdeiros, documentos que tem / faltam, por que
     não foi protocolado, quem está em contato, oportunidades, próximo passo) com "Criar tarefa para <colaboradora>",
     "Pedir à Renata a peça" e "Ok, visto" (agente_levantamento_cartao). Sem CPF (o banco troca por [CPF]).
   - Entrega 'relatorio_cliente': os parágrafos em linguagem simples; ao aprovar, o Word sai no papel timbrado (SagaTimbrado)
     e vai para a pasta "Relatórios processuais" do cliente (agente_relatorio_arquivo; o pedido de relatório fica "pronto").
   Carregado por 1 linha no fim do agentes_aprovar.html. Erros sempre à vista. */
(function(){
  'use strict';
  function sb(){ return window._sb; }
  function esc(v){ return window.sagaEsc ? window.sagaEsc(v) : String(v == null ? '' : v).replace(/[&<>"'`]/g, function(c){ return '&#' + c.charCodeAt(0) + ';'; }); }
  function erro(e){ return (window.sagaErroBanco ? window.sagaErroBanco(e) : (e && e.message)) || 'erro desconhecido'; }
  function aviso(m, t){ if(typeof window.toast === 'function') window.toast(m, t); else alert(m); }
  function dataBR(d){ if(!d) return ''; var s = String(d).slice(0, 10).split('-'); return s.length === 3 ? s[2] + '/' + s[1] + '/' + s[0] : String(d); }
  function dataHora(d){ if(!d) return ''; var x = new Date(d); return x.toLocaleDateString('pt-BR') + ' às ' + x.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); }
  function $(id){ return document.getElementById(id); }
  var FICHA = 'ficha_cliente_padrao_metalico_FINAL.html';
  var PECA = { impulso: 'Impulso processual', manifestacao: 'Manifestação', inicial_pss: 'Inicial do PSS', cumprimento: 'Cumprimento de sentença', recurso: 'Recurso ou resposta a recurso', outra: 'Outra peça' };
  var SIT_PED = { na_fila: ['Na fila', ''], em_andamento: ['A agente está fazendo', ''], entregue: ['Entregue', 'ok'], erro: ['Erro', 'vermelho'], cancelado: ['Cancelado', ''] };
  var MODELO = { nao_protocolado: 'Por que não foi protocolado', documentacao: 'Documentação e quem é quem', livre: 'Texto livre', fim_ciclo_autos: 'Fim do ciclo dos autos', manual: 'Pedido na tela' };
  var EQUIPE = null, TESES = null;

  function estilo(){
    if($('agpCss')) return;
    var st = document.createElement('style'); st.id = 'agpCss';
    st.textContent =
      '.agp-cartoes{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px;margin-top:8px}' +
      '.agp-c{border:1px solid var(--border-soft);border-radius:12px;padding:10px 12px;background:color-mix(in srgb,var(--panel) 70%,transparent);display:flex;flex-direction:column;gap:6px;min-width:0}' +
      '.agp-c.feito{opacity:.78}.agp-c h4{margin:0;font-size:13px;font-weight:600;line-height:1.35}.agp-c h4 small{font-weight:400;color:var(--muted)}' +
      '.agp-c dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:2px 8px;margin:0;font-size:12px;line-height:1.45}.agp-c dt{color:var(--muted)}.agp-c dd{margin:0}' +
      '.agp-c ul{margin:0;padding-left:16px}.agp-c .agp-falta{color:var(--warning,#d97706)}.agp-c .agp-acoes{display:flex;gap:6px;flex-wrap:wrap;margin-top:auto;padding-top:6px;border-top:1px solid var(--border-soft)}' +
      '.agp-c .agp-feito{font-size:11.5px;color:var(--success,#16a34a)}' +
      '.agp-rel{border:1px solid var(--border-soft);border-radius:12px;padding:10px 14px;margin-top:8px;background:color-mix(in srgb,var(--panel) 70%,transparent)}.agp-rel p{margin:0 0 8px;font-size:13px;line-height:1.6}' +
      '.agp-ped{display:flex;gap:10px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;padding:10px 16px;border-bottom:1px solid var(--border-soft)}.agp-ped:last-child{border-bottom:0}' +
      '.agp-ped .t{font-size:13px;font-weight:600}.agp-ped .d{font-size:12px;color:var(--muted);line-height:1.5;margin-top:2px}' +
      '.agp-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 12px}.agp-form .larga{grid-column:1/-1}' +
      '.agp-form label{display:flex;flex-direction:column;gap:4px;font-size:10.5px;letter-spacing:.6px;text-transform:uppercase;color:var(--muted);font-weight:600}' +
      '.agp-form select,.agp-form input:not([type="checkbox"]),.agp-form textarea{width:100%;box-sizing:border-box;height:36px;border-radius:10px;border:1px solid var(--border-soft);background:var(--panel);padding:0 10px;font:inherit;font-weight:400;font-size:12.5px;color:var(--text);text-transform:none;letter-spacing:0}' +
      '.agp-form label.sa-agora-cx{flex-direction:row}.agp-form .agp-nota{font-size:12px;line-height:1.5;color:var(--muted)}' +
      '#agpJanela .md{max-height:100%}#agpJanela .md-corpo{overflow-y:auto;min-height:0}#agpJanela .md-rod{border-top:1px solid var(--border-soft);padding-top:12px}#agpJanela .md-cab{position:relative;padding-right:58px}' +
      '#agpJanela .agp-x{position:absolute;top:14px;right:16px;width:30px;height:30px;padding:0;display:flex;align-items:center;justify-content:center;font:inherit;font-size:14px;line-height:1;color:var(--muted);background:none;border:1px solid var(--border-soft);border-radius:50%;cursor:pointer}#agpJanela .agp-x:hover{color:var(--text);border-color:var(--gold)}@media(max-width:760px){#agpJanela .agp-x{width:40px;height:40px;top:9px;right:10px}}' +
      '.agp-form textarea{height:auto;min-height:90px;padding:8px 10px;resize:vertical}' +
      '.agp-esc{display:flex;flex-wrap:wrap;gap:6px}.agp-esc span{display:inline-flex;align-items:center;gap:6px;font-size:12px;padding:3px 8px;border-radius:999px;border:1px solid var(--border-soft)}' +
      '.agp-res{max-height:180px;overflow:auto;border:1px solid var(--border-soft);border-radius:10px}.agp-res button{display:block;width:100%;text-align:left;padding:7px 10px;font-size:12.5px;border-bottom:1px solid var(--border-soft)}.agp-res button:hover{background:color-mix(in srgb,var(--gold) 8%,transparent)}' +
      '#agpJanela .md{max-width:680px;max-height:100%}#agpJanela .md-corpo{overflow:auto}' +
      '@media(max-width:640px){.agp-ped>.acoes{width:100%}.agp-form{grid-template-columns:minmax(0,1fr)}.agp-cartoes{grid-template-columns:minmax(0,1fr)}.agp-c .agp-acoes .btn,.agp-c .agp-acoes .lnk{min-height:40px}}';
    document.head.appendChild(st);
  }

  /* ---------- cartões do levantamento e relatório (dentro da entrega) ---------- */
  function lista(a){ a = (a || []).filter(Boolean); return a.length ? '<ul>' + a.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : ''; }
  function feitoTexto(f){
    return (f || []).map(function(x){
      return x.acao === 'tarefa' ? 'Tarefa criada para ' + (x.para || 'a equipe') + ' em ' + dataHora(x.em)
        : x.acao === 'peca' ? 'Peça pedida à Renata em ' + dataHora(x.em) + (x.situacao === 'aguardando_aprovacao' ? ' (espera o seu "Pode fazer")' : '')
        : 'Visto em ' + dataHora(x.em);
    });
  }
  function htmlLevantamento(e){
    estilo();
    var c = e.conteudo || {}, cs = Array.isArray(c.cartoes) ? c.cartoes : [];
    var pode = window.P && P.dados && P.dados.pode_aprovar;
    var h = '<div class="det" style="margin-top:4px">' + esc(MODELO[c.modelo] || 'Levantamento') + (c.texto_do_pedido ? ' · pedido: ' + esc(c.texto_do_pedido) : '') + '</div>';
    if(e.resumo) h += '<p style="font-size:12.5px;line-height:1.6;margin:6px 0 0">' + esc(e.resumo) + '</p>';
    if(!cs.length) return h + '<div class="aviso-amarelo" style="margin-top:6px">A agente não mandou cartões.</div>';
    h += '<div class="agp-cartoes">' + cs.map(function(k, i){
      var f = k.pessoa_id ? FICHA + '?pessoa_id=' + encodeURIComponent(k.pessoa_id) + (k.processo_id ? '&processo_id=' + encodeURIComponent(k.processo_id) : '') : null;
      var feito = feitoTexto(k.feito), fez = {}; (k.feito || []).forEach(function(x){ fez[x.acao] = 1; });
      var L = [];
      if(k.servidor) L.push(['Servidor', esc(k.servidor)]);
      if((k.herdeiros || []).length) L.push(['Herdeiros', lista(k.herdeiros)]);
      if((k.documentos_tem || []).length) L.push(['Tem', lista(k.documentos_tem)]);
      if((k.documentos_faltam || []).length) L.push(['Falta', '<div class="agp-falta">' + lista(k.documentos_faltam) + '</div>']);
      if(k.por_que_nao_protocolado) L.push(['Por que não foi protocolado', esc(k.por_que_nao_protocolado)]);
      if(k.em_contato) L.push(['Em contato', esc(k.em_contato)]);
      if((k.oportunidades || []).length) L.push(['Oportunidades', lista(k.oportunidades)]);
      if(k.proximo_passo) L.push(['Próximo passo', '<b>' + esc(k.proximo_passo) + '</b>']);
      if(k.observacao) L.push(['Observação', esc(k.observacao)]);
      if(k.peca_sugerida) L.push(['Peça sugerida', esc((PECA[k.peca_sugerida.peca] || k.peca_sugerida.peca) + ': ' + (k.peca_sugerida.titulo || ''))]);
      var paraQuem = k.em_contato ? k.em_contato.split(' ')[0] : 'a responsável';
      return '<div class="agp-c' + (fez.visto ? ' feito' : '') + '"><h4>' + esc(k.cliente || k.codigo || ('Cliente ' + (i + 1))) +
        ' <small>' + esc([k.codigo, k.tese].filter(Boolean).join(' · ')) + '</small></h4>' +
        '<dl>' + L.map(function(l){ return '<dt>' + esc(l[0]) + '</dt><dd>' + l[1] + '</dd>'; }).join('') + '</dl>' +
        (feito.length ? '<div class="agp-feito">' + feito.map(esc).join('<br>') + '</div>' : '') +
        '<div class="agp-acoes">' + (f ? '<a class="lnk" href="' + esc(f) + '">Ficha ↗</a>' : '') +
        (pode && k.processo_id ? '<button class="btn" type="button" data-agp-tarefa="' + i + '" data-agp-ent="' + esc(e.id) + '">' + (fez.tarefa ? 'Outra tarefa' : 'Criar tarefa para ' + esc(paraQuem)) + '</button>' +
          '<button class="btn" type="button" data-agp-peca="' + i + '" data-agp-ent="' + esc(e.id) + '"' + (fez.peca ? ' disabled' : '') + '>' + (fez.peca ? 'Peça pedida' : 'Pedir à Renata a peça') + '</button>' : '') +
        (pode ? '<button class="btn" type="button" data-agp-visto="' + i + '" data-agp-ent="' + esc(e.id) + '"' + (fez.visto ? ' disabled' : '') + '>' + (fez.visto ? 'Visto' : 'Ok, visto') + '</button>' : '') +
        '</div></div>';
    }).join('') + '</div>';
    if(!k_temProcesso(cs)) h += '<div class="aviso-amarelo" style="margin-top:6px">Algum cartão veio sem o processo ligado: crie a tarefa pela ficha.</div>';
    return h + '<dl class="campos"><dt>Ao dar "Ciente"</dt><dd>o levantamento sai da lista (nada é apagado). As tarefas e peças são criadas pelos botões de cada cartão.</dd></dl>';
  }
  function k_temProcesso(cs){ return cs.every(function(k){ return !!k.processo_id; }); }
  function htmlRelatorio(e){
    estilo();
    var c = e.conteudo || {}, ps = Array.isArray(c.paragrafos) ? c.paragrafos : [];
    var h = '<div class="agp-rel"><p><b>' + esc(e.titulo) + '</b></p>' + ps.map(function(p){ return '<p>' + esc(p) + '</p>'; }).join('') +
      (c.ultima_movimentacao ? '<p><b>Última movimentação:</b> ' + esc(c.ultima_movimentacao) + '</p>' : '') +
      (c.proximo_passo ? '<p><b>Próximo passo:</b> ' + esc(c.proximo_passo) + '</p>' : '') + '</div>';
    var dec = e.situacao === 'aprovado' || e.situacao === 'executado';
    if(dec){
      var falta = !e.documento;
      h += '<div class="doc-peca">' + (e.documento ? '<button class="lnk" type="button" data-word="' + esc(e.documento.caminho) + '" data-nome="' + esc(e.documento.nome) + '">Abrir o Word ↓</button><span class="det">' + esc(e.documento.nome) + ' · pasta Relatórios processuais</span>'
        : '<button class="btn btn-ouro" type="button" data-agp-relword="' + esc(e.id) + '">Guardar o Word na pasta</button><span class="det">O Word ainda não foi gerado: toque para gerar no papel timbrado e guardar em "Relatórios processuais".</span>') + '</div>';
    }
    return h + '<dl class="campos"><dt>Ao aprovar</dt><dd>o Word sai no papel timbrado do escritório e vai para a pasta "Relatórios processuais" do cliente (o relatório fica "pronto"). Enviar ao cliente continua sendo feito por vocês.</dd></dl>';
  }

  /* ---------- Word do relatório (ao aprovar ou pelo botão) ----------
     03/12/2026 (Dr. Victor): o relatório segue a skill relatorio-vmm (modelo aprovado em 22/10/2026), no MESMO papel
     timbrado das petições: título, quadro do processo em negrito (cliente e código VMM, nº CNJ, juízo, tese, parte
     contrária, data), tópicos "Do Que Trata O Processo", "O Que Já Foi Decidido" (tabela Data | Andamento),
     "Fase Atual" (tabela de valores), "Próximos Passos" (lista), ressalva, disposição, "Maceió/AL, <data>." e a
     assinatura só do Dr. Victor e da Hevelyn (camargo:false).
     O que a Luísa manda (entregar_relatorio_cliente: paragrafos) pode vir MARCADO, linha a linha:
       "## Título do tópico"            → tópico
       "- item"                          → item de lista (os seguidos viram uma lista)
       "07/08/2025 | Ação protocolada"   → linha da tabela Data | Andamento
       "Honorários (25%) | R$ 6.366,58"  → linha da tabela de valores (a última com "líquido"/"total" fica em destaque)
       "Réu: União (Fazenda Nacional)"   → (só no 1º parágrafo) vai para o quadro do processo
     Sem marcação (formato antigo): os parágrafos viram "Do Que Trata O Processo", a última movimentação "Fase Atual"
     e o próximo passo "Próximos Passos". */
  var MESES_EXT = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  function dataExtenso(d){ return d.getDate() + ' de ' + MESES_EXT[d.getMonth()] + ' de ' + d.getFullYear(); }
  function dataBr(d){ return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear(); }
  function cnjFmt(n){ var d = String(n || '').replace(/\D/g, ''); return d.length === 20 ? d.slice(0, 7) + '-' + d.slice(7, 9) + '.' + d.slice(9, 13) + '.' + d.slice(13, 14) + '.' + d.slice(14, 16) + '.' + d.slice(16) : String(n || ''); }
  function blocosDoTexto(linhas){
    var out = [], lista = null, tab = null;
    function fechar(){
      if(lista){ out.push({ tipo: 'pedidos', itens: lista }); out.push({ tipo: 'branco' }); lista = null; }
      if(tab){
        var valores = tab.some(function(l){ return /R\$\s*\d/.test(l[l.length - 1]); });
        var t = { tipo: 'tabela', cabecalho: valores ? ['Descrição', 'Valor'] : ['Data', 'Andamento'], larguras: valores ? [5954, 2600] : [1700, 6854], linhas: tab };
        if(!valores) t.alinhamento = ['left', 'left'];
        if(valores && /l[ií]quido|total|fica para/i.test(tab[tab.length - 1][0])) t.total = true;
        out.push(t); out.push({ tipo: 'branco' }); tab = null;
      }
    }
    linhas.forEach(function(raw){
      String(raw || '').split(/\n/).forEach(function(l){
        l = l.trim(); if(!l) return;
        var m;
        if((m = /^#{1,3}\s*(.+)$/.exec(l))){ fechar(); out.push({ tipo: 'topico', texto: m[1].trim() }); out.push({ tipo: 'branco' }); return; }
        if((m = /^[-•*]\s+(.+)$/.exec(l))){ if(tab) fechar(); (lista = lista || []).push(m[1].trim()); return; }
        var cel = l.split(/\s+\|\s+/);
        if(cel.length === 2 && cel[0] && cel[1]){ if(lista) fechar(); (tab = tab || []).push([cel[0].trim(), cel[1].trim()]); return; }
        fechar(); out.push({ tipo: 'paragrafo', texto: l }); out.push({ tipo: 'branco' });
      });
    });
    fechar();
    return out;
  }
  /* blocos do relatório (sem banco: usado também no teste) */
  function blocosRelatorio(ent, dados, hoje){
    var c = ent.conteudo || {}, d = dados || {}, pr = d.processo || {}, pe = d.pessoa || {};
    hoje = hoje || new Date();
    var paras = (c.paragrafos || []).map(function(x){ return String(x || ''); });
    var reu = c.parte_contraria || c.reu || '';
    if(!reu && paras.length && (reu = /^(?:Réu|Ré|Parte contrária)\s*:\s*(.+)$/i.exec(paras[0].trim()))){ reu = reu[1]; paras = paras.slice(1); }
    var nome = pe.nome || ent.cliente || '', codigo = pe.codigo || ent.codigo_cliente || '';
    var numero = cnjFmt(pr.numero || ent.numero || '');
    var juizo = [pr.orgao_julgador, pr.tribunal].filter(Boolean).join(' · ');
    var B = [{ tipo: 'titulo_peca', texto: 'Relatório Do Processo' }, { tipo: 'branco' }];
    if(nome) B.push({ tipo: 'linha_negrito', texto: 'Cliente: ' + nome + (codigo ? ' (' + codigo + ')' : '') });
    if(numero) B.push({ tipo: 'linha_negrito', texto: 'Processo nº ' + numero + (pr.codigo ? ' · ' + pr.codigo : '') });
    else if(pr.codigo) B.push({ tipo: 'linha_negrito', texto: 'Processo: ' + pr.codigo + ' (ainda sem número no tribunal)' });
    if(juizo) B.push({ tipo: 'linha_negrito', texto: 'Juízo: ' + juizo });
    if(pr.tese) B.push({ tipo: 'linha_negrito', texto: 'Assunto: ' + pr.tese });
    if(reu) B.push({ tipo: 'linha_negrito', texto: 'Parte contrária: ' + reu });
    B.push({ tipo: 'linha_negrito', texto: 'Data do relatório: ' + dataBr(hoje) });
    B.push({ tipo: 'branco' });
    var marcado = paras.some(function(x){ return /^\s*#{1,3}\s/m.test(x); });
    if(marcado) B = B.concat(blocosDoTexto(paras));
    else {
      if(paras.length){ B.push({ tipo: 'topico', texto: 'Do Que Trata O Processo' }, { tipo: 'branco' }); B = B.concat(blocosDoTexto(paras)); }
      if(c.ultima_movimentacao){ B.push({ tipo: 'topico', texto: 'Fase Atual' }, { tipo: 'branco' }, { tipo: 'paragrafo', texto: c.ultima_movimentacao }, { tipo: 'branco' }); }
      if(c.proximo_passo){ B.push({ tipo: 'topico', texto: 'Próximos Passos' }, { tipo: 'branco' }, { tipo: 'pedidos', itens: [c.proximo_passo, 'Avisaremos assim que houver novidade no processo.'] }, { tipo: 'branco' }); }
    }
    if(!/podem variar/i.test(paras.join(' '))) B.push({ tipo: 'paragrafo', texto: c.ressalva || 'Os valores e prazos citados podem variar conforme o cálculo final aceito pelo juízo e a data do pagamento. Não há prazo definido para o juiz decidir; acompanharemos o processo e informaremos qualquer movimentação.' }, { tipo: 'branco' });
    B.push({ tipo: 'paragrafo', texto: 'Colocamo-nos à disposição para esclarecer qualquer dúvida.' }, { tipo: 'branco' });
    B.push({ tipo: 'paragrafo', texto: 'Maceió/AL, ' + dataExtenso(hoje) + '.' }, { tipo: 'branco', n: 2 });
    B.push({ tipo: 'assinatura', camargo: false });
    return B;
  }
  async function gerarRelatorio(ent){
    if(!window.SagaTimbrado) throw new Error('o gerador do Word não carregou nesta tela (atualize a página)');
    var ts = await SagaTimbrado.listar(sb());
    var t = ts.filter(function(x){ return x.chave === 'vmm'; })[0] || ts[0];
    if(!t) throw new Error('nenhum papel timbrado guardado no SAGA (Modelos > Petições e timbrados)');
    /* dados do processo para o quadro (cliente, código, CNJ, juízo, tese); sem eles o relatório sai só com o que a entrega trouxe */
    var dados = {};
    if(ent.processo_id){ try{ var pd = await sb().rpc('peticao_dados', { p_processo_id: ent.processo_id }); if(!pd.error) dados = pd.data || {}; }catch(e){} }
    var hoje = new Date();
    var blocos = blocosRelatorio(ent, dados, hoje);
    var cliNome = (dados.pessoa && dados.pessoa.nome) || ent.cliente || 'cliente';
    var cnjNum = cnjFmt((dados.processo && dados.processo.numero) || ent.numero || '');
    // 02/12 (Dr. Victor): Word + PDF na pasta "Relatórios processuais" (o relatório anterior do processo sai sozinho: bloco 510)
    /* nome da skill: relatório_<cliente>_<nº do processo>_<dd-mm-aaaa> */
    var base = ('relatório_' + cliNome + (cnjNum ? '_' + cnjNum : '') + '_' + dataBr(hoje).replace(/\//g, '-')).replace(/[\\/:*?"<>|\r\n\t]+/g, ' ').trim().slice(0, 150);
    var uid = (window.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));
    var reg = null;
    for(var fi = 0; fi < 2; fi++){
      var formato = fi === 0 ? 'docx' : 'pdf';
      var g = await SagaTimbrado.gerar({ sb: sb(), timbrado: t, blocos: blocos, formato: formato, titulo: 'Relatório do processo', impressao: false });
      var nome = base + '.' + formato;
      var caminho = ent.processo_id + '/' + uid + '_' + nome.replace(/[^a-zA-Z0-9._-]/g, '_');
      var tipo = formato === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      var up = await sb().storage.from('documentos-clientes').upload(caminho, new Blob([g.bytes], { type: tipo }), { contentType: tipo, upsert: false });
      if(up.error) throw new Error('não consegui guardar o ' + (formato === 'pdf' ? 'PDF' : 'Word') + ' na pasta do cliente: ' + erro(up.error));
      var r = await sb().rpc('agente_relatorio_arquivo', { p_entrega: ent.id, p_caminho: caminho, p_nome: nome, p_tamanho: g.bytes.length, p_formato: formato });
      if(r.error){ try{ await sb().storage.from('documentos-clientes').remove([caminho]); }catch(x){} throw new Error(erro(r.error)); }
      if(!reg) reg = r;
    }
    return reg.data;
  }
  async function aposAprovar(ents){
    for(var i = 0; i < ents.length; i++){
      var en = ents[i]; if(!en || en.tipo !== 'relatorio_cliente' || en.documento) continue;
      aviso('Gerando o Word e o PDF do relatório de ' + (en.cliente || 'cliente') + '...', 'info');
      try{ await gerarRelatorio(en); aviso('Relatório guardado na pasta "Relatórios processuais" do cliente.', 'success'); }
      catch(e){ aviso('O relatório foi aprovado, mas o Word não foi gerado: ' + erro(e) + '. Em Decididas, toque em "Guardar o Word na pasta" para tentar de novo.', 'error'); }
    }
  }

  /* ---------- botões dos cartões ---------- */
  async function equipe(){
    if(EQUIPE) return EQUIPE;
    try{ var l = window.sagaEquipe ? await window.sagaEquipe() : []; EQUIPE = (l || []).filter(function(u){ return u.ativo !== false && !u.saiu; }); }catch(e){ EQUIPE = []; }
    return EQUIPE;
  }
  function entregaDe(id){ return ((window.P && P.lista) || []).filter(function(x){ return x.id === id; })[0]; }
  async function acaoCartao(ent, idx, acao, dados, btn){
    if(btn) btn.disabled = true;
    var r = await sb().rpc('agente_levantamento_cartao', { p_entrega: ent.id, p_idx: idx, p_acao: acao, p_dados: dados || {} });
    if(r.error){ aviso('Não consegui: ' + erro(r.error), 'error'); if(btn) btn.disabled = false; return; }
    aviso(acao === 'tarefa' ? 'Tarefa criada para ' + (r.data.para || 'a equipe') + '.' : acao === 'peca' ? 'Peça pedida à Renata: espera o seu "Pode fazer" em Petições.' : 'Marcado como visto.', 'success');
    if(typeof window.carregar === 'function') await window.carregar();
  }
  async function janelaTarefa(ent, idx){
    var k = ((ent.conteudo || {}).cartoes || [])[idx] || {}, eq = await equipe();
    var sug = k.tarefa_sugerida || {};
    var resp = k.em_contato_id || '';
    var corpo = '<div class="agp-form">' +
      '<label class="larga">Para quem<select id="agpTResp"><option value="">' + (k.em_contato ? 'Quem está em contato (' + esc(k.em_contato) + ')' : 'Responsável do processo') + '</option>' +
        eq.map(function(u){ return '<option value="' + esc(u.id) + '"' + (u.id === resp ? ' selected' : '') + '>' + esc(u.nome_completo || u.nome) + '</option>'; }).join('') + '</select></label>' +
      '<label class="larga">Título<input id="agpTTit" maxlength="300" value="' + esc(sug.titulo || ('Falar com o cliente: ' + (k.codigo || ''))) + '"></label>' +
      '<label class="larga">O que fazer<textarea id="agpTDesc" maxlength="4000">' + esc(sug.descricao || [k.proximo_passo, (k.documentos_faltam || []).length ? 'Falta: ' + k.documentos_faltam.join(', ') : ''].filter(Boolean).join('\n')) + '</textarea></label>' +
      '<label>Prazo<input type="date" id="agpTPrazo"></label></div>';
    abrirJanela('Criar tarefa', (k.cliente || k.codigo || '') + ' · do levantamento da ' + (ent.agente_nome || 'agente'), corpo, 'Criar tarefa', async function(){
      var d = { responsavel_id: $('agpTResp').value || null, titulo: $('agpTTit').value.trim(), descricao: $('agpTDesc').value.trim().replace(/\n/g, '<br>'), prazo: $('agpTPrazo').value || null };
      if(!d.titulo){ aviso('Escreva o título da tarefa.', 'error'); return false; }
      await acaoCartao(ent, idx, 'tarefa', d); return true;
    });
  }
  async function janelaPeca(ent, idx){
    var k = ((ent.conteudo || {}).cartoes || [])[idx] || {}, p = k.peca_sugerida || {};
    var corpo = '<div class="agp-form">' +
      '<label>Peça<select id="agpPPeca">' + Object.keys(PECA).map(function(x){ return '<option value="' + x + '"' + ((p.peca || 'outra') === x ? ' selected' : '') + '>' + PECA[x] + '</option>'; }).join('') + '</select></label>' +
      '<label>Prazo<input type="date" id="agpPPrazo"></label>' +
      '<label class="larga">Título<input id="agpPTit" maxlength="200" value="' + esc(p.titulo || '') + '"></label>' +
      '<label class="larga">Instruções para a Renata<textarea id="agpPInst" maxlength="3000">' + esc(p.instrucoes || k.proximo_passo || '') + '</textarea></label></div>' +
      '<div class="det" style="margin-top:6px">O pedido entra em Petições &gt; Pedidos para a Renata esperando o seu "Pode fazer".</div>';
    abrirJanela('Pedir à Renata a peça', k.cliente || k.codigo || '', corpo, 'Pedir a peça', async function(){
      var d = { peca: $('agpPPeca').value, titulo: $('agpPTit').value.trim(), instrucoes: $('agpPInst').value.trim(), prazo: $('agpPPrazo').value || null };
      if(!d.titulo){ aviso('Escreva o título da peça.', 'error'); return false; }
      await acaoCartao(ent, idx, 'peca', d); return true;
    });
  }

  /* ---------- janela (movimento próprio pela opacidade, como a da tela) ---------- */
  function abrirJanela(titulo, sub, corpo, rotOk, aoOk){
    estilo();
    var mo = $('agpJanela');
    if(!mo){
      mo = document.createElement('div'); mo.className = 'mo'; mo.id = 'agpJanela'; mo.setAttribute('role', 'dialog'); mo.setAttribute('aria-modal', 'true');
      mo.setAttribute('data-saga-movimento-proprio', '');
      mo.innerHTML = '<div class="md"><div class="md-cab"><h2 id="agpJT"></h2><p id="agpJS"></p><button class="agp-x" type="button" data-agp-fechar aria-label="Fechar">✕</button></div><div class="md-corpo" id="agpJC"></div>' +
        '<div class="md-rod"><button class="btn" type="button" data-agp-fechar>Cancelar</button><button class="btn btn-ouro" type="button" id="agpJOk"></button></div></div>';
      document.body.appendChild(mo);
      mo.addEventListener('click', function(e){ if(e.target === mo || e.target.closest('[data-agp-fechar]')) fechar(); });
      document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && mo.classList.contains('aberto')) fechar(); });
    }
    $('agpJT').textContent = titulo; $('agpJS').textContent = sub || ''; $('agpJC').innerHTML = corpo; $('agpJOk').textContent = rotOk;
    var ok = $('agpJOk'); ok.disabled = false;
    ok.onclick = async function(){ ok.disabled = true; var fim = false; try{ fim = await aoOk(); }catch(e){ aviso(erro(e), 'error'); } if(fim) fechar(); else ok.disabled = false; };
    mo.classList.add('aberto');
    setTimeout(function(){ var c = mo.querySelector('.md-corpo input,.md-corpo select,.md-corpo textarea'); if(c) c.focus(); }, 60);
  }
  function fechar(){ var mo = $('agpJanela'); if(mo) mo.classList.remove('aberto'); }

  /* ---------- "Pedir às agentes" (desde 15/12/2026 tudo vai para a Renata) ---------- */
  async function teses(){
    if(TESES) return TESES;
    var r = await sb().from('teses').select('id,nome,sigla').eq('ativo', true).order('nome');
    TESES = r.error ? [] : (r.data || []);
    return TESES;
  }
  var ESC = [];
  async function abrirPedido(){
    var ts = await teses(); ESC = [];
    var corpo = '<div class="agp-form">' +
      '<label class="larga">Para quem<select id="agpAg"><option value="renata">Renata (levantamentos, relatórios e autos)</option></select></label>' +
      (window.SagaAutos && SagaAutos.quemFazHtml ? '<div class="larga" id="agpQuem">' + SagaAutos.quemFazHtml('renata') + '<div id="agpQuemAv"></div></div>' : '') +
      '<label class="larga">O que pedir<select id="agpTipo"><option value="livre">Pedido livre (escreva o que quer)</option><option value="nao_protocolado">Modelo pronto: por que não foi protocolado</option><option value="documentacao">Modelo pronto: documentação e quem é quem</option><option value="relatorio_cliente">Relatório para o cliente (1 processo)</option></select></label>' +
      '<label class="larga" id="agpTxtL">O que levantar<textarea id="agpTxt" maxlength="4000" placeholder="Ex.: me tragam 5 processos do Jurídico não protocolados e vejam se a documentação está completa."></textarea></label>' +
      '<div class="larga agp-nota" id="agpFiltroT" style="margin:2px 0 -4px">Se você não escolher os clientes lá embaixo, a agente pega os processos por este filtro:</div>' +
      '<div class="larga" id="agpFiltro" style="display:contents">' +
        '<label>Fase<select id="agpFase"><option value="juridico">Jurídico</option><option value="captacao">Captação</option><option value="">Todas</option></select></label>' +
        '<label>Tese<select id="agpTese"><option value="">Todas</option>' + ts.map(function(t){ return '<option value="' + esc(t.id) + '"' + (t.sigla === 'PSS' ? ' selected' : '') + '>' + esc(t.nome) + (t.sigla ? ' (' + esc(t.sigla) + ')' : '') + '</option>'; }).join('') + '</select></label>' +
        '<label>Situação<select id="agpSit"><option value="nao_protocolado">Ativos não protocolados</option><option value="protocolado">Ativos protocolados</option><option value="ativos">Todos os ativos</option><option value="todos">Todos</option></select></label>' +
        '<label>Quantos clientes<input type="number" id="agpQ" min="1" max="30" value="5"></label>' +
      '</div>' +
      '<label class="larga">Ou escolha os clientes (opcional; para o relatório, escolha 1)<input id="agpBusca" autocomplete="off" placeholder="Nome, código VMM ou número do processo"></label>' +
      '<div class="larga agp-res" id="agpRes" hidden></div><div class="larga agp-esc" id="agpEsc"></div>' +
      '<label>Prazo (opcional)<input type="date" id="agpPrazo"></label>' +
      '<div class="larga" id="agpAgoraBox">' + ((window.SagaAutos && SagaAutos.caixaAgora) ? SagaAutos.caixaAgora('agpAgora', 'renata') : '') + '</div>' +
      '</div>';
    abrirJanela('Pedir às agentes', 'A agente vai em cada ficha e devolve um cartão por cliente em Levantamentos (ou o relatório em Relatórios ao cliente).', corpo, 'Pedir', enviarPedido);
    var tipo = $('agpTipo');
    function ajustar(){ var rel = tipo.value === 'relatorio_cliente'; $('agpFiltro').style.display = rel ? 'none' : 'contents'; $('agpFiltroT').style.display = rel ? 'none' : ''; $('agpTxtL').firstChild.textContent = tipo.value === 'livre' ? 'O que levantar' : (rel ? 'Recado para a agente (opcional)' : 'O que levantar (opcional nos modelos prontos)'); }
    tipo.addEventListener('change', ajustar);
    $('agpAg').addEventListener('change', function(){ var b = $('agpAgoraBox'); if(b && window.SagaAutos && SagaAutos.caixaAgora) b.innerHTML = SagaAutos.caixaAgora('agpAgora', this.value); quemAviso(); });
    /* Quem faz o quê (15/12/2026): todo pedido jurídico é da Renata; a Luísa cuida do Marketing */
    function quemAviso(){
      var av = $('agpQuemAv'); if(!av) return;
      av.innerHTML = $('agpAg').value === 'renata' ? '<div class="aviso-amarelo" style="margin-top:6px">As petições da Renata estão pausadas por enquanto.</div>' : '';
    }
    tipo.addEventListener('change', quemAviso);
    var tmr; $('agpBusca').addEventListener('input', function(){ clearTimeout(tmr); var q = this.value.trim(); tmr = setTimeout(function(){ buscar(q); }, 300); });
    $('agpRes').addEventListener('click', function(e){ var b = e.target.closest('[data-pid]'); if(!b) return;
      if(!ESC.some(function(x){ return x.id === b.dataset.pid; }) && ESC.length < 30) ESC.push({ id: b.dataset.pid, rot: b.dataset.rot });
      desenharEsc(); this.hidden = true; $('agpBusca').value = ''; });
    $('agpEsc').addEventListener('click', function(e){ var b = e.target.closest('[data-tirar]'); if(!b) return; ESC = ESC.filter(function(x){ return x.id !== b.dataset.tirar; }); desenharEsc(); });
  }
  function desenharEsc(){ $('agpEsc').innerHTML = ESC.map(function(x){ return '<span>' + esc(x.rot) + ' <button type="button" data-tirar="' + esc(x.id) + '" aria-label="Tirar">✕</button></span>'; }).join(''); }
  async function buscar(q){
    var box = $('agpRes'); if(!q || q.length < 3){ box.hidden = true; return; }
    var r = await sb().rpc('busca_global', { p_termo: q });
    if(r.error){ box.hidden = false; box.innerHTML = '<div class="erro-caixa">Não consegui buscar: ' + esc(erro(r.error)) + '</div>'; return; }
    var d = r.data || {}, itens = [];
    (d.processos || []).slice(0, 10).forEach(function(p){ itens.push({ id: p.id, rot: [p.codigo, p.pessoa && p.pessoa.nome_completo, p.numero_processo_cnj].filter(Boolean).join(' · ') }); });
    var pes = (d.pessoas || []).slice(0, 8);
    if(pes.length){
      var ids = pes.map(function(p){ return p.id; });
      var pr = await sb().from('processos').select('id,codigo,numero_processo_cnj,pessoa_id').in('pessoa_id', ids).eq('excluido_logico', false).limit(40);
      (pr.data || []).forEach(function(p){
        if(itens.some(function(x){ return x.id === p.id; })) return;
        var dono = pes.filter(function(x){ return x.id === p.pessoa_id; })[0] || {};
        itens.push({ id: p.id, rot: [p.codigo, dono.nome_completo, p.numero_processo_cnj].filter(Boolean).join(' · ') });
      });
    }
    box.hidden = false;
    box.innerHTML = itens.length ? itens.slice(0, 20).map(function(x){ return '<button type="button" data-pid="' + esc(x.id) + '" data-rot="' + esc(x.rot) + '">' + esc(x.rot) + '</button>'; }).join('')
      : '<div class="det" style="padding:8px 10px">Nenhum processo achado.</div>';
  }
  async function enviarPedido(){
    var tipo = $('agpTipo').value, rel = tipo === 'relatorio_cliente', ag = $('agpAg').value;
    if(rel && ESC.length !== 1){ aviso('Para o relatório, escolha UM processo na busca.', 'error'); return false; }
    var filtro = ESC.length && !rel ? { processos: ESC.map(function(x){ return x.id; }) }
      : { fase: $('agpFase').value, tese_id: $('agpTese').value || null, situacao: $('agpSit').value, quantidade: Math.max(1, Math.min(30, parseInt($('agpQ').value, 10) || 5)) };
    var r = await sb().rpc('agente_pedido_criar', { p_agente: ag, p_tipo: rel ? 'relatorio_cliente' : 'levantamento', p_modelo: rel ? 'manual' : tipo, p_titulo: null,
      p_texto: $('agpTxt').value.trim() || null, p_filtro: rel ? {} : filtro, p_prazo: $('agpPrazo').value || null, p_processo: rel ? ESC[0].id : null });
    if(r.error){ aviso('Não consegui fazer o pedido: ' + erro(r.error), 'error'); return false; }
    aviso('Pedido feito: ' + r.data.titulo + '.', 'success');
    if($('agpAgora') && $('agpAgora').checked) await chamar(r.data.id, ag);
    if(typeof window.carregar === 'function') await window.carregar();
    return true;
  }
  async function chamar(pedidoId, ag){
    if(window.SagaAutos && SagaAutos.chamar){ var y = await SagaAutos.chamar({ pedido_id: pedidoId }, 'renata'); return !!(y && y.ok); }
    try{
      var x = await sb().functions.invoke('agente-agora', { body: { pedido_id: pedidoId } });
      var d = x.data;
      if(x.error && x.error.context && typeof x.error.context.json === 'function'){ try{ d = await x.error.context.json(); }catch(e){} }
      if(d && d.ok){ aviso('A Renata foi chamada agora: a entrega chega em Para aprovar em alguns minutos.', 'success'); return true; }
      aviso('O pedido ficou na fila, mas a Renata não foi chamada na hora: ' + ((d && d.erro) || (x.error && erro(x.error)) || 'erro desconhecido') + '.', 'error');
    }catch(e){ aviso('O pedido ficou na fila, mas a Renata não foi chamada na hora: ' + erro(e) + '.', 'error'); }
    return false;
  }
  async function cancelar(id){
    var ok = window.sagaConfirmar ? await sagaConfirmar('Cancelar o pedido', 'A agente não vai mais fazer. Nada é apagado (fica no histórico).', 'Cancelar o pedido', true) : confirm('Cancelar o pedido?');
    if(!ok) return;
    var r = await sb().rpc('agente_pedido_cancelar', { p_id: id, p_motivo: null });
    if(r.error){ aviso('Não consegui cancelar: ' + erro(r.error), 'error'); return; }
    aviso('Pedido cancelado.', 'success'); if(typeof window.carregar === 'function') await window.carregar();
  }

  /* ---------- lista dos pedidos (aba Levantamentos e Relatórios) ---------- */
  function htmlPedidos(tipos){
    estilo();
    var d = (window.P && P.dados) || {}, l = (d.pedidos || []).filter(function(p){ return tipos.indexOf(p.tipo) >= 0; });
    var pode = d.pode_aprovar;
    var h = '<section class="grupo" id="agpPedidos"><div class="grupo-cab"><div><h2>' + (tipos[0] === 'levantamento' ? 'Pedidos de levantamento' : 'Pedidos de relatório') + '</h2>' +
      '<small>O que vocês pediram às agentes. A entrega aparece aqui embaixo, em Para aprovar.</small></div>' +
      (pode ? '<button class="btn btn-ouro" type="button" data-agp-novo>Pedir às agentes</button>' : '') + '</div>';
    if(!l.length) return h + '<div class="vazio" style="padding:16px;border:0"><b>Nenhum pedido nos últimos 30 dias.</b>' + (pode ? 'Use "Pedir às agentes".' : '') + '</div></section>';
    return h + l.map(function(p){
      var s = SIT_PED[p.situacao] || [p.situacao, ''], ch = p.ultima_chamada, f = p.pessoa_id && p.processo_id ? FICHA + '?pessoa_id=' + encodeURIComponent(p.pessoa_id) + '&processo_id=' + encodeURIComponent(p.processo_id) : null;
      var aberto = p.situacao === 'na_fila' || p.situacao === 'em_andamento' || p.situacao === 'erro';
      return '<div class="agp-ped"><div style="min-width:0;flex:1"><div class="t">' + esc(p.titulo) + '</div>' +
        '<div class="d">' + esc(p.agente_nome) + ' · ' + esc(MODELO[p.modelo] || '') + ' · pedido por ' + esc(p.pedido_por || '?') + ' em ' + esc(dataHora(p.criado_em)) + (p.prazo ? ' · prazo ' + esc(dataBR(p.prazo)) : '') + '</div>' +
        (p.texto ? '<div class="d">' + esc(p.texto) + '</div>' : '') +
        (p.erro ? '<div class="' + (p.situacao === 'erro' ? 'erro-caixa' : 'aviso-amarelo') + '" style="margin-top:6px"><b>' + (p.situacao === 'erro' ? 'Erro' : 'Erro passageiro (tenta de novo)') + '</b> ' + esc(p.erro) + '</div>' : '') +
        (ch && ch.situacao === 'erro' ? '<div class="erro-caixa" style="margin-top:6px"><b>A chamada na hora falhou</b> ' + esc(ch.erro || '') + '</div>' : '') +
        '<div class="selos"><span class="selo ' + s[1] + '">' + esc(s[0]) + '</span>' + (ch && ch.situacao !== 'erro' ? '<span class="selo">Chamada na hora em ' + esc(dataHora(ch.em)) + '</span>' : '') +
        (p.entregue_em ? '<span class="selo ok">Entregue em ' + esc(dataHora(p.entregue_em)) + '</span>' : '') + '</div></div>' +
        '<div class="acoes" style="border-top:0;padding-top:0">' + (f ? '<a class="lnk" href="' + esc(f) + '">Ficha ↗</a>' : '') +
        (pode && aberto ? '<button class="btn" type="button" data-agp-chamar="' + esc(p.id) + '" data-ag="renata">Fazer agora</button>' : '') +
        (pode && aberto ? '<button class="btn btn-perigo" type="button" data-agp-cancelar="' + esc(p.id) + '">Cancelar</button>' : '') + '</div></div>';
    }).join('') + '</section>';
  }

  function ligar(){
    document.addEventListener('click', function(e){
      var b;
      if((b = e.target.closest('[data-agp-novo]'))){ abrirPedido(); return; }
      if((b = e.target.closest('[data-agp-chamar]'))){ b.disabled = true; chamar(b.dataset.agpChamar, b.dataset.ag).then(function(){ if(typeof window.carregar === 'function') window.carregar(); }); return; }
      if((b = e.target.closest('[data-agp-cancelar]'))){ cancelar(b.dataset.agpCancelar); return; }
      var ent;
      if((b = e.target.closest('[data-agp-tarefa]')) && (ent = entregaDe(b.dataset.agpEnt))){ janelaTarefa(ent, +b.dataset.agpTarefa); return; }
      if((b = e.target.closest('[data-agp-peca]')) && (ent = entregaDe(b.dataset.agpEnt))){ janelaPeca(ent, +b.dataset.agpPeca); return; }
      if((b = e.target.closest('[data-agp-visto]')) && (ent = entregaDe(b.dataset.agpEnt))){ acaoCartao(ent, +b.dataset.agpVisto, 'visto', {}, b); return; }
      if((b = e.target.closest('[data-agp-relword]')) && (ent = entregaDe(b.dataset.agpRelword))){
        b.disabled = true; b.textContent = 'Gerando...';
        gerarRelatorio(ent).then(function(){ aviso('Relatório guardado na pasta "Relatórios processuais".', 'success'); if(typeof window.carregar === 'function') window.carregar(); })
          .catch(function(er){ aviso('Não consegui gerar o Word: ' + erro(er), 'error'); b.disabled = false; b.textContent = 'Guardar o Word na pasta'; });
      }
    });
  }
  ligar();
  window.SagaAgentesPedidos = { htmlLevantamento: htmlLevantamento, htmlRelatorio: htmlRelatorio, blocosRelatorio: blocosRelatorio, htmlPedidos: htmlPedidos, aposAprovar: aposAprovar, abrirPedido: abrirPedido, chamar: chamar };
  try{ if(typeof window.desenhar === 'function' && window.P && window.P.dados) window.desenhar(); }catch(e){}
})();
