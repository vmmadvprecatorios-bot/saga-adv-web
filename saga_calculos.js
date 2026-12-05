/* SAGA · Cálculo do PSS dentro do processo (T194 etapa 5, 19/11/2026, Dr. Victor; bloco 267)
   As MESMAS fórmulas da planilha matriz da skill preenchimento-planilha-inicial-pss (repositório vmmadv-skills):
   - 1ª aba ("Planilha para apuração de valor"): tem direito? PSS máximo sobre o principal (11% do principal bruto),
     PSS cobrado a mais sobre os JUROS (PSS recolhido − PSS máximo do principal), tese dos 6% até 06/1997 (5% a maior
     sobre a parcela do principal das competências até junho de 1997) e, se houver, a isenção total (valor informado).
   - Aba de cumprimento ("Plan. Cump. de sentença - PSS"): cada valor corrigido pela SELIC do Banco Central (série 11; desde 03/12/2026, antes Calculadora do Cidadão)
     desde a sua retenção (2ª parcela em linha própria) e a repartição dos honorários (contratuais e de sucumbência).
   Regra da skill: usar só o que está nos documentos. SELIC: desde 03/12/2026 (Dr. Victor, opção B) vale a do Banco Central, preenchida sozinha; a Calculadora do Cidadão é só conferência (o botão abre a
   calculadora com as datas e o valor; o print na pasta é opcional). Só o Jurídico faz e confere (calculos.fazer).
   Guardado em calculos_processo (versões; nada se apaga). Os valores entram sozinhos na petição de PSS.
   05/12/2026 (Dr. Victor; bloco 565): também SEM FICHA (Modelos > Cálculos): SagaCalculos.abrir({sb, avulso:{id}|{}, aoMudar})
     grava em calculos_avulsos (calculo_avulso_salvar), guarda os documentos lidos em calculos-avulsos/<id>/, e tem
     Descartar e Vincular a uma ficha (calculo_avulso_vincular: vira a próxima versão do cálculo do processo).
   Uso: SagaCalculos.abrir({sb, processoId, aoSalvar}) · SagaCalculos.calcular(entradas) · SagaCalculos.camposPeticao(r) */
window.SagaCalculos = (function(){
  'use strict';
  var S = { ctx: null, atual: null, pode: false };
  function esc(v){ var d = document.createElement('div'); d.textContent = v == null ? '' : String(v); return d.innerHTML.replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
  function sb(){ return (S.ctx && S.ctx.sb) || window._sb; }
  function reduzido(){ try{ return localStorage.getItem('saga-movimento') === 'reduzido'; }catch(e){ return false; } }
  function r2(v){ return Math.round((Number(v) || 0) * 100) / 100; }
  function num(v){
    if(v == null || v === '') return null;
    if(typeof v === 'number') return isFinite(v) ? v : null;
    var s = String(v).replace(/[^\d,.-]/g, '');
    if(s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
    var n = parseFloat(s); return isFinite(n) ? n : null;
  }
  function reais(v){ var n = Number(v); if(v == null || !isFinite(n)) return ''; return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function pct(v, casas){ var n = Number(v); if(v == null || !isFinite(n)) return ''; return (n * 100).toLocaleString('pt-BR', { minimumFractionDigits: casas == null ? 2 : casas, maximumFractionDigits: casas == null ? 2 : casas }) + '%'; }
  function extenso(v){ try{ return window.SagaPeticoes && window.SagaPeticoes._t ? window.SagaPeticoes._t.reaisExtenso(v) : ''; }catch(e){ return ''; } }

  /* ---------------- a conta (planilha matriz) ---------------- */
  function calcular(e){
    e = e || {};
    var A42 = num(e.loa), C42 = num(e.liq_principal), E42 = num(e.liq_juros), A45 = num(e.pss_recolhido), A48 = num(e.honorarios_req) || 0;
    var r = { faltando: [], avisos: [] };
    if(C42 == null) r.faltando.push('Valor principal líquido do requisitório');
    if(E42 == null) r.faltando.push('Valor dos juros líquido do requisitório');
    if(A45 == null) r.faltando.push('PSS recolhido no requisitório');
    if(A42 == null) r.faltando.push('Valor da LOA (coluna AO)');
    var A58 = (C42 || 0) + (E42 || 0);
    var C45 = A58 ? (C42 || 0) / A58 : 0, E45 = A58 ? (E42 || 0) / A58 : 0;
    var C48 = (C42 || 0) + C45 * A48, E48 = (E42 || 0) + E45 * A48;
    var C51 = (A42 || 0) * C45, E51 = (A42 || 0) * E45;
    var C54 = C48 * 0.11;                 /* PSS máximo a ser recolhido sobre o principal bruto */
    var E54 = (A45 || 0) - C54;           /* PSS que caiu sobre os juros (indevido) */
    var A55 = (C42 || 0) + (E42 || 0) + A48;
    var C60 = (A42 || 0) * C45 * 0.11, C57 = C54 ? (C60 - C54) / C54 : 0, E60 = E54 * C57 + E54;
    r.req = { A58: r2(A58), C45: C45, E45: E45, C48: r2(C48), E48: r2(E48), C51: r2(C51), E51: r2(E51), C54: r2(C54), E54: r2(E54), A55: r2(A55), C57: C57, C60: r2(C60), E60: r2(E60) };
    var totalInformado = num(e.total_requisitorio);
    if(totalInformado != null && Math.abs(totalInformado - A55) > 0.05) r.avisos.push('Conferência: principal + juros + honorários (' + reais(A55) + ') não bate com o valor total do requisitório informado (' + reais(totalInformado) + '). Revise os valores.');
    /* teses */
    var juros = (A45 != null && E54 > 1) ? r2(E54) : 0;
    r.incidiu_juros = juros > 0;
    var pAte = num(e.principal_ate_1997), pTot = num(e.principal_total_demonstrativo);
    var prop = (pAte != null && pTot) ? pAte / pTot : null;
    var principalReq = num(e.principal_requisitado);
    if(principalReq == null) principalReq = r2(C48);
    var parcela = prop != null ? r2(principalReq * prop) : null;
    var excesso5 = parcela != null ? r2(parcela * 0.05) : 0;
    var isencao = e.isencao_total ? (num(e.valor_isencao) || 0) : 0;
    r.tese = { proporcao_1997: prop, principal_requisitado: r2(principalReq), parcela_ate_1997: parcela, excesso_5: excesso5, juros: juros, isencao: r2(isencao),
      base_total: r2(excesso5 + juros + isencao) };
    if(prop == null) r.avisos.push('Sem o demonstrativo mês a mês (principal até 06/1997 e de todo o período), a tese dos 6% não é calculada.');
    /* cumprimento (SELIC de cada retenção) */
    var s1 = num(e.selic_1), s2 = num(e.selic_2), p2 = num(e.parcela2_valor) || 0;
    if(s1 == null && (excesso5 || juros || isencao)) r.faltando.push('Percentual SELIC da retenção (Calculadora do Cidadão)');
    var D6 = r2(isencao + excesso5), D12 = juros;
    var G6 = r2(D6 * (1 + (s1 || 0))), G9 = r2(p2 * (1 + (s2 || 0))), G12 = r2(D12 * (1 + (s1 || 0)));
    var total = r2(G6 + G9 + G12);
    var pc = num(e.pct_contratuais); if(pc == null) pc = 0.25;
    var ps = num(e.pct_sucumbencia); if(ps == null) ps = 0;
    var sar = num(e.pct_sarmento), vic = num(e.pct_victor), val = num(e.pct_valdenor) || 0;
    if(sar == null && vic == null){ sar = 0.114; vic = 0.136; r.avisos.push('Divisão dos honorários contratuais pelos percentuais da matriz (Sarmento 11,4% e Victor 13,6%): confirme no contrato.'); }
    sar = sar || 0; vic = vic || 0;
    var G15 = r2(total * pc), G16 = r2(total * ps);
    var linhas = [];
    if(sar) linhas.push({ nome: 'Sarmento, Camargo & Sarmento', pct: sar, valor: r2(total * sar) });
    if(vic) linhas.push({ nome: 'Dr. Victor de Medeiros Morais', pct: vic, valor: r2(total * vic) });
    if(val) linhas.push({ nome: 'Dr. Valdenor de Lima Morais', pct: val, valor: r2(total * val) });
    /* como na skill (exemplo validado): o último advogado fica com a diferença, para a soma bater com os contratuais nos centavos */
    if(linhas.length > 1 && Math.abs(linhas.reduce(function(a, l){ return a + l.pct; }, 0) - pc) < 1e-9){
      linhas[linhas.length - 1].valor = r2(r2(total * pc) - linhas.slice(0, -1).reduce(function(a, l){ return a + l.valor; }, 0));
    }
    var somaAdv = r2(linhas.reduce(function(a, l){ return a + l.valor; }, 0));
    if(linhas.length && Math.abs(somaAdv - G15) > 0.05) r.avisos.push('A soma da divisão entre os advogados (' + reais(somaAdv) + ') não bate com os honorários contratuais (' + reais(G15) + ').');
    r.cumprimento = { D6: D6, G6: G6, D9: r2(p2), G9: G9, D12: D12, G12: G12, total: total, honorarios_contratuais: G15, honorarios_sucumbencia: G16,
      valor_autor: r2(total - G15), divisao: linhas, pct_contratuais: pc, pct_sucumbencia: ps };
    r.total_restituir = total || r.tese.base_total;
    r.valido = r.tese.base_total > 0;
    return r;
  }

  /* campos das petições de PSS (as chaves dos modelos) */
  function camposPeticao(e, r){
    e = e || {}; r = r || calcular(e);
    var v = {};
    function put(k, val){ if(val != null && String(val).trim() !== '') v[k] = String(val); }
    var A45 = num(e.pss_recolhido);
    if(A45 != null) put('valor_pss_retido', reais(A45) + ' (' + extenso(A45) + ')');
    if(r.tese.juros) put('valor_pss_juros', reais(r.tese.juros) + ' (' + extenso(r.tese.juros) + ')');
    put('data_base', e.data_base);
    put('requisitorio', e.prc);
    put('periodo_credito', e.exercicios);
    put('competencias_6', e.competencias_ate_1997);
    put('datas_retencao', e.datas_retencao);
    if(num(e.principal_ate_1997) != null) put('principal_ate_1997', reais(num(e.principal_ate_1997)));
    if(num(e.principal_total_demonstrativo) != null) put('principal_total_demonstrativo', reais(num(e.principal_total_demonstrativo)));
    if(r.tese.proporcao_1997 != null) put('proporcao_1997', pct(r.tese.proporcao_1997));
    put('principal_requisitado', reais(r.tese.principal_requisitado));
    if(r.tese.parcela_ate_1997 != null) put('parcela_ate_1997', reais(r.tese.parcela_ate_1997));
    if(r.tese.excesso_5){ put('valor_excesso', reais(r.tese.excesso_5)); put('valor_excesso_extenso', extenso(r.tese.excesso_5)); }
    if(r.total_restituir){ put('valor_causa', reais(r.total_restituir)); put('valor_causa_extenso', extenso(r.total_restituir)); }
    return v;
  }

  /* ---------------- interface ---------------- */
  var CAMPOS = [
    { g: 'Identificação (da ficha ou dos documentos)' },
    { k: 'beneficiario', r: 'Beneficiário' },
    { k: 'cpf_beneficiario', r: 'CPF do beneficiário', f: 'cpf' },
    { k: 'processo_execucao', r: 'Processo de execução', ex: '0000000-00.0000.0.00.0000' },
    { k: 'assunto', r: 'Assunto do processo', ex: 'Índice de 28,86% Lei 8.622/1993' },
    { k: 'nm_meses', r: 'Nº de meses (RRA)', f: 'int' },
    { k: 'vendeu_prc', r: 'Vendeu o precatório (cessão de crédito)?', ex: 'Sim / Não' },
    { g: 'Requisitório e espelho do tribunal' },
    { k: 'prc', r: 'Número do precatório ou RPV', ex: 'PRC900003-AL' },
    { k: 'data_base', r: 'Data-base do requisitório', ex: '31/12/2019', f: 'data' },
    { k: 'data_pagamento', r: 'Data do pagamento (depósito)', ex: '26/12/2023', f: 'data' },
    { k: 'liq_principal', r: 'Valor principal (sem honorários)', f: 'reais' },
    { k: 'liq_juros', r: 'Valor dos juros', f: 'reais' },
    { k: 'honorarios_req', r: 'Honorários destacados no requisitório', f: 'reais' },
    { k: 'pss_recolhido', r: 'PSS descontado no requisitório', f: 'reais' },
    { k: 'total_requisitorio', r: 'Valor total do requisitório (para conferir a soma)', f: 'reais' },
    { k: 'loa', r: 'Valor na LOA (orçamento do ano)', f: 'reais', dica: 'Na lista da LOA, coluna AO. Se faltar, dá para usar o valor levantado no comprovante de saque (avise o Dr. Victor).' },
    { g: 'Demonstrativo mês a mês (tese dos 6% até 06/1997)' },
    { k: 'exercicios', r: 'Período do crédito', ex: '01/1993 a 12/2000' },
    { k: 'competencias_ate_1997', r: 'Competências até 06/1997 (por extenso)', ex: 'janeiro de 1993 a junho de 1997' },
    { k: 'principal_ate_1997', r: 'Principal das competências até 06/1997 (demonstrativo)', f: 'reais' },
    { k: 'principal_total_demonstrativo', r: 'Principal de todo o período (demonstrativo)', f: 'reais' },
    { k: 'principal_requisitado', r: 'Principal requisitado na data-base', dica: 'Vazio: o SAGA calcula pelo requisitório.', f: 'reais' },
    { k: 'isencao_total', r: 'Isenção total (aposentado antes de 2004 ou sentença que define)', f: 'sim' },
    { k: 'valor_isencao', r: 'Valor da isenção total (mês a mês, 100%)', f: 'reais' },
    { g: 'SELIC (Banco Central, série 11)' },
    { k: 'data_atualizacao', r: 'Atualizar até (dia do protocolo)', f: 'data' },
    { k: 'datas_retencao', r: 'Data do desconto (por extenso)', ex: 'agosto de 2022 e maio de 2023' },
    { k: 'selic_1', r: 'SELIC acumulada desde o desconto (%)', f: 'pct', ex: '90,700238%', calc: 1 },
    { k: 'parcela2_valor', r: '2º saque: PSS descontado a mais', f: 'reais' },
    { k: 'parcela2_data', r: '2º saque: data do desconto', f: 'data' },
    { k: 'selic_2', r: '2º saque: SELIC acumulada (%)', f: 'pct', calc: 2 },
    { g: 'Contrato (honorários)' },
    { k: 'pct_contratuais', r: 'Honorários contratuais (%)', f: 'pct', ex: '25%' },
    { k: 'pct_sucumbencia', r: 'Honorários de sucumbência (%)', f: 'pct', ex: '0% no Juizado' },
    { k: 'pct_sarmento', r: 'Sarmento, Camargo & Sarmento (% do total)', f: 'pct', ex: '11,4%' },
    { k: 'pct_victor', r: 'Dr. Victor (% do total)', f: 'pct', ex: '13,6%' },
    { k: 'pct_valdenor', r: 'Dr. Valdenor (% do total)', f: 'pct', ex: '0%' }
  ];
  /* formata sozinho enquanto digita (regra de 04/11): R$ com centavos, data dd/mm/aaaa, % com vírgula */
  function mascara(inp, f){
    inp.addEventListener('input', function(){
      var d = inp.value.replace(/\D/g, '');
      if(f === 'reais'){ if(!d){ inp.value = ''; return; } var n = parseInt(d, 10) / 100; inp.value = n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
      else if(f === 'data'){ d = d.slice(0, 8); inp.value = d.length > 4 ? d.slice(0,2) + '/' + d.slice(2,4) + '/' + d.slice(4) : (d.length > 2 ? d.slice(0,2) + '/' + d.slice(2) : d); }
      else if(f === 'pct'){ inp.value = inp.value.replace(/[^\d,]/g, '').replace(/(,.*?),/g, '$1'); }
      else if(f === 'int'){ inp.value = d.slice(0, 4); }
      else if(f === 'cpf'){ d = d.slice(0, 11); inp.value = d.length > 9 ? d.slice(0,3) + '.' + d.slice(3,6) + '.' + d.slice(6,9) + '-' + d.slice(9) : d.length > 6 ? d.slice(0,3) + '.' + d.slice(3,6) + '.' + d.slice(6) : d.length > 3 ? d.slice(0,3) + '.' + d.slice(3) : d; }
    });
  }
  function lerPct(s){ var n = num(s); return n == null ? null : n / 100; }
  function ler(){
    var e = {};
    CAMPOS.forEach(function(c){
      if(!c.k) return;
      var el = document.getElementById('cl_' + c.k); if(!el) return;
      if(c.f === 'sim') e[c.k] = el.checked;
      else if(c.f === 'pct') e[c.k] = lerPct(el.value);
      else if(c.f === 'reais') e[c.k] = num(el.value);
      else if(c.f === 'int') e[c.k] = el.value.trim() ? parseInt(el.value, 10) : null;
      else e[c.k] = el.value.trim() || null;
    });
    var org = {}; Object.keys(S.origem || {}).forEach(function(k){ if(e[k] != null && e[k] !== '') org[k] = S.origem[k]; });
    if(Object.keys(org).length) e._origem = org;
    /* 03/12: marca "Conferi" de cada número do passo 1 (só vale com o campo preenchido) */
    var cf = {}; Object.keys(S.conf || {}).forEach(function(k){ if(S.conf[k] && e[k] != null && e[k] !== '') cf[k] = true; });
    if(Object.keys(cf).length) e._conferidos = cf;
    return e;
  }
  function valorCampo(c, v){
    if(v == null) return '';
    if(c.f === 'reais') return Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if(c.f === 'pct') return (Number(v) * 100).toLocaleString('pt-BR', { maximumFractionDigits: 8 });
    return String(v);
  }
  function linkCalculadora(n){
    var e = ler(), r = calcular(e);
    var ini = n === 2 ? e.parcela2_data : (e.data_pagamento || e.data_base), fim = e.data_atualizacao;
    var valor = n === 2 ? e.parcela2_valor : (r.tese.excesso_5 + r.tese.juros + r.tese.isencao);
    if(!ini || !fim || !valor) return null;
    return 'https://www3.bcb.gov.br/CALCIDADAO/publico/corrigirPelaSelic.do?method=corrigirPelaSelic&dataInicial=' + encodeURIComponent(ini)
      + '&dataFinal=' + encodeURIComponent(fim) + '&valorCorrecao=' + String(r2(valor).toFixed(2)).replace('.', ',');
  }

  /* SELIC pelo serviço público do Banco Central (série 11, SELIC diária).
     03/12/2026 (Dr. Victor escolheu a opção B): o percentual do BANCO CENTRAL PASSA A VALER e é preenchido SOZINHO
     assim que há a data do desconto e a data "Atualizar até"; a Calculadora do Cidadão fica só como conferência
     opcional (o print deixa de ser obrigatório). A conta é a mesma de antes: fator = produto de (1 + taxa do dia)
     dos dias úteis desde a data do desconto até o dia anterior à data final; percentual = fator − 1.
     Valor digitado à mão (sem a origem do Banco Central) nunca é trocado sozinho. */
  function dataBR(s){ var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(s || '').trim()); return m ? new Date(Date.UTC(+m[3], +m[2] - 1, +m[1])) : null; }
  var ORIGEM_BCB = 'Banco Central (SELIC diária, série 11)';
  async function obterSelic(ini, fim){
    var u = 'https://api.bcb.gov.br/dados/serie/bcdata.sgs.11/dados?formato=json&dataInicial=' + encodeURIComponent(ini) + '&dataFinal=' + encodeURIComponent(fim);
    var r;
    try{ r = await fetch(u, { cache: 'no-store' }); }
    catch(x){ throw new Error('o navegador não alcançou o serviço do Banco Central (sem internet ou o serviço recusou o acesso)'); }
    if(!r.ok) throw new Error('o Banco Central respondeu erro ' + r.status + (r.status === 429 ? ' (pedidos demais: tente de novo em 1 minuto)' : r.status >= 500 ? ' (serviço do Banco Central fora do ar)' : ''));
    var dados = await r.json(); if(!Array.isArray(dados) || !dados.length) throw new Error('o Banco Central não devolveu taxas para esse período');
    var d0 = dataBR(ini), d1 = dataBR(fim), fator = 1, dias = 0;
    dados.forEach(function(x){ var d = dataBR(x.data), v = parseFloat(String(x.valor).replace(',', '.')); if(d && isFinite(v) && d >= d0 && d < d1){ fator *= 1 + v / 100; dias++; } });
    if(!dias) throw new Error('nenhum dia com taxa entre ' + ini + ' e o dia anterior a ' + fim);
    return { fator: fator, dias: dias, pct: fator - 1, pctTxt: ((fator - 1) * 100).toLocaleString('pt-BR', { minimumFractionDigits: 6, maximumFractionDigits: 6 }) };
  }
  function selicStatus(n, html){ var b = document.getElementById('clSelicSt' + n); if(b) b.innerHTML = html || ''; }
  /* forcar: o botão "Buscar de novo" troca também um valor digitado à mão */
  async function selicBancoCentral(n, forcar){
    var e = ler(), ini = n === 2 ? e.parcela2_data : (e.data_pagamento || e.data_base), fim = e.data_atualizacao;
    var el = document.getElementById('cl_selic_' + n); if(!el) return;
    var o = (S.origem || {})['selic_' + n], manual = el.value.trim() && !(o && o.arquivo === ORIGEM_BCB);
    if(!dataBR(ini) || !dataBR(fim)){
      if(forcar) selicStatus(n, '<span class="cl-digite">Preencha ' + (n === 2 ? 'a data do 2º desconto' : 'a data do pagamento') + ' e a data "Atualizar até" (dd/mm/aaaa) para buscar a SELIC.</span>');
      return;
    }
    if(n === 2 && !(num(e.parcela2_valor) > 0)) return;
    if(manual && !forcar){ selicStatus(n, '<span class="cl-digitado">Percentual digitado à mão. "Buscar no Banco Central" troca pelo oficial.</span>'); return; }
    var chave = ini + '|' + fim; if(!forcar && o && o.arquivo === ORIGEM_BCB && o.chave === chave && el.value.trim()) return;
    selicStatus(n, '<span class="cl-digitado">Buscando a SELIC no Banco Central (' + esc(ini) + ' a ' + esc(fim) + ')…</span>');
    try{
      var x = await obterSelic(ini, fim);
      /* as datas mudaram enquanto buscava: deixa para a próxima busca */
      var e2 = ler(); if((n === 2 ? e2.parcela2_data : (e2.data_pagamento || e2.data_base)) !== ini || e2.data_atualizacao !== fim) return;
      el.value = x.pctTxt;
      S.origem = S.origem || {}; S.origem['selic_' + n] = { arquivo: ORIGEM_BCB, trecho: ini + ' a ' + fim + ' · ' + x.dias + ' dias úteis · fator ' + x.fator.toFixed(8).replace('.', ','), chave: chave };
      if(S.conf) delete S.conf['selic_' + n];
      mostrarOrigem('selic_' + n);
      selicStatus(n, '<span class="cl-digitado">Preenchido pelo Banco Central: ' + esc(x.pctTxt) + '% (' + x.dias + ' dias úteis). A Calculadora do Cidadão é só conferência.</span>');
      el.dispatchEvent(new Event('change'));
    }catch(err){
      selicStatus(n, '<span class="cl-digite"><b>Não consegui buscar a SELIC no Banco Central:</b> ' + esc(err.message || err) + '. Toque em "Buscar no Banco Central" para tentar de novo, ou digite o percentual da Calculadora do Cidadão.</span>');
    }
  }

  /* ---------------- leitura dos documentos (requisitório, espelho do tribunal) ----------------
     Tudo no navegador (LGPD): o PDF não sai do computador nem é guardado; só os números lidos vão para os campos,
     depois de a pessoa conferir. Rótulos da tabela da skill (Valor principal, Valor juros, Valor PSSS, honorários
     contratuais/cessão, Valor total, Data base de cálculo, código PRC/RPV, "Depósito efetivado"). */
  var PDFJS = 'vendor/pdfjs-4.10.38/', _pdfjs = null;
  function versao(){ var sc = document.querySelector('script[src*="saga_calculos.js"]'); var m = sc && /[?&]v=([^&]+)/.exec(sc.src); return m ? m[1] : ''; }
  function pdfjs(){
    if(!_pdfjs) _pdfjs = import(new URL(PDFJS + 'pdf.min.mjs', location.href).href).then(function(m){ m.GlobalWorkerOptions.workerSrc = new URL(PDFJS + 'pdf.worker.min.mjs', location.href).href; return m; })
      .catch(function(er){ _pdfjs = null; throw er; });
    return _pdfjs;
  }
  async function textoDoPdf(arquivo){
    var lib = await pdfjs();
    var doc = await lib.getDocument({ data: new Uint8Array(await arquivo.arrayBuffer()) }).promise, out = [];
    for(var i = 1; i <= Math.min(doc.numPages, 40); i++){
      var pg = await doc.getPage(i), tc = await pg.getTextContent(), ultY = null, linha = [];
      tc.items.forEach(function(it){
        var y = it.transform ? Math.round(it.transform[5]) : 0;
        if(ultY !== null && Math.abs(y - ultY) > 2){ out.push(linha.join(' ')); linha = []; }
        linha.push(it.str); ultY = y; if(it.hasEOL){ out.push(linha.join(' ')); linha = []; ultY = null; }
      });
      if(linha.length) out.push(linha.join(' '));
    }
    try{ doc.destroy(); }catch(e){}
    return out.join('\n');
  }
  function semAcento(t){ return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  var RX_VALOR = /(?:r\$\s*)?(\d{1,3}(?:\.\d{3})*,\d{2}|\d+,\d{2})(?!\d)/;
  var RX_DATA = /(\d{2})\/(\d{2})\/(\d{4})/;
  var ROTULOS = [
    { k: 'liq_principal', r: /valor\s*(?:do\s*)?principal(?!\s*(?:bruto|atualizado\s+de\s+todo))/g, t: 'reais' },
    { k: 'liq_juros', r: /valor\s*(?:dos?\s*)?juros/g, t: 'reais' },
    { k: 'pss_recolhido', r: /valor\s*(?:do\s*)?psss?\b|contribuicao\s+(?:ao\s+)?psss?\b/g, t: 'reais' },
    { k: 'honorarios_req', r: /(?:valor\s*(?:dos?\s*)?)?honorarios\s+contratuais(?:\s*\/\s*cessao)?|valor\s+(?:da\s+)?cessao/g, t: 'reais' },
    { k: 'total_requisitorio', r: /valor\s+total(?:\s+do\s+requisitorio|\s+requisitado)?/g, t: 'reais' },
    { k: 'data_base', r: /data[\s-]*base(?:\s+de\s+calculo)?/g, t: 'data' }
  ];
  /* acha os valores no texto; devolve {campo: {valor, outros:[...], trecho}} */
  var RX_CPF = /\b(\d{3})\.?(\d{3})\.?(\d{3})-?(\d{2})\b/g, RX_CNJ = /\b(\d{7})-?(\d{2})\.?(\d{4})\.?(\d)\.?(\d{2})\.?(\d{4})\b/g;
  function lerTexto(texto){
    var t = semAcento(texto).replace(/[ \t ]+/g, ' '), achados = {};
    function guarda(k, v, trecho){
      if(v == null || v === '') return;
      var a = achados[k] || (achados[k] = { valor: v, outros: [], trecho: trecho });
      if(String(a.valor) !== String(v) && a.outros.indexOf(v) < 0) a.outros.push(v);
    }
    ROTULOS.forEach(function(rot){
      rot.r.lastIndex = 0; var m;
      while((m = rot.r.exec(t))){
        var depois = t.slice(m.index + m[0].length, m.index + m[0].length + 90);
        var mm = rot.t === 'data' ? RX_DATA.exec(depois) : RX_VALOR.exec(depois);
        if(!mm) continue;
        /* o valor tem de vir logo depois do rótulo (sem outro rótulo "valor ..." no meio) */
        var meio = depois.slice(0, mm.index);
        if(/valor\s|data\s/.test(meio)) continue;
        var v = rot.t === 'data' ? mm[0] : num(mm[1]);
        guarda(rot.k, v, (m[0] + depois.slice(0, mm.index + mm[0].length)).trim());
      }
    });
    var rp = /\b(prc|rpv)\s*-?\s*(\d{5,})\s*-?\s*([a-z]{2})\b/g, m2;
    while((m2 = rp.exec(t))) guarda('prc', m2[1].toUpperCase() + m2[2] + '-' + m2[3].toUpperCase(), m2[0]);
    var rd = /deposito\s+efetivado/g, m3;
    while((m3 = rd.exec(t))){
      var antes = t.slice(Math.max(0, m3.index - 60), m3.index), depois2 = t.slice(m3.index, m3.index + 80);
      var dd = RX_DATA.exec(depois2) || (function(){ var all = antes.match(/\d{2}\/\d{2}\/\d{4}/g); return all ? [all[all.length - 1]] : null; })();
      if(dd) guarda('data_pagamento', dd[0], 'depósito efetivado ' + dd[0]);
    }
    /* identificação: CPF e nome perto de "beneficiário/requerente/exequente/credor"; número do processo; NM; assunto; cessão */
    var rb = /(beneficiario|requerente|reqte|exequente|credor)\s*[:\-]?\s*/g, mb, orig = String(texto || '').replace(/[ \t ]+/g, ' '), origSem = semAcento(orig);
    while((mb = rb.exec(t))){
      var trecho = t.slice(mb.index, mb.index + 160);
      RX_CPF.lastIndex = 0; var mc = RX_CPF.exec(trecho.slice(mb[0].length, 120));
      if(mc) guarda('cpf_beneficiario', mc[1] + '.' + mc[2] + '.' + mc[3] + '-' + mc[4], trecho.slice(0, mb[0].length + mc.index + mc[0].length));
      var pos = origSem.indexOf(mb[0].trim(), Math.max(0, mb.index - 5));
      if(pos >= 0){
        var resto = orig.slice(pos + mb[0].trim().length, pos + mb[0].trim().length + 120).replace(/^[\s:\-–]+/, '');
        var nm = /^([A-ZÁÉÍÓÚÂÊÔÃÕÇÜ][A-ZÁÉÍÓÚÂÊÔÃÕÇÜ'.]+(?:\s+(?!CPF\b|CNPJ\b|RG\b|OAB\b)[A-ZÁÉÍÓÚÂÊÔÃÕÇÜ][A-ZÁÉÍÓÚÂÊÔÃÕÇÜ'.]*(?![a-záéíóúâêôãõçü])){1,8})/.exec(resto);
        if(nm && !/^(CPF|CNPJ|NOME|VALOR|DATA)\b/.test(nm[1])) guarda('beneficiario', nm[1].trim(), mb[0].trim() + ' ' + nm[1].trim());
      }
    }
    RX_CNJ.lastIndex = 0; var mj;
    while((mj = RX_CNJ.exec(t))){
      var ctx = t.slice(Math.max(0, mj.index - 50), mj.index);
      if(/execu|origin|processo/.test(ctx)) guarda('processo_execucao', mj[1] + '-' + mj[2] + '.' + mj[3] + '.' + mj[4] + '.' + mj[5] + '.' + mj[6], (ctx.slice(-30) + mj[0]).replace(/\s+/g, ' ').trim());
    }
    var mn = /\b(?:nm|n[ºo°.]*\s*de\s*meses|numero\s+de\s+meses)\s*[:\-]?\s*(\d{1,3})\b/.exec(t);
    if(mn) guarda('nm_meses', parseInt(mn[1], 10), mn[0]);
    var ma = /assunto\s*[:\-]?\s*([^\n]{8,140})/.exec(origSem);
    if(ma){ var pa = origSem.indexOf(ma[0]); var orA = orig.slice(pa, pa + ma[0].length).replace(/^assunto\s*[:\-]?\s*/i, '').trim(); guarda('assunto', orA, 'assunto: ' + orA.slice(0, 60)); }
    if(/cessao\s+de\s+credito|cessionari/.test(t)){ var mcs = /[^\n]{0,40}(cessao\s+de\s+credito|cessionari)[^\n]{0,40}/.exec(t); guarda('vendeu_prc', 'Sim', mcs ? mcs[0].trim() : 'cessão de crédito'); }
    return achados;
  }
  function rotuloCampo(k){ var c = CAMPOS.filter(function(x){ return x.k === k; })[0]; return c ? c.r : k; }
  function origemTxt(o){ if(!o) return ''; return (o.arquivo || 'texto colado') + (o.pagina ? ' · pág. ' + o.pagina : '') + (o.imagem ? ' (lida da imagem)' : ''); }
  function mostrarLidos(achados, origem, avisoExtra){
    var box = document.getElementById('clLidos'); if(!box) return;
    var ks = Object.keys(achados).filter(function(k){ return CAMPOS.some(function(c){ return c.k === k; }); });
    if(!ks.length){
      box.innerHTML = '<div class="cl-aviso"><b>Não achei os valores em ' + esc(origem) + '.</b> ' + esc(avisoExtra || 'Confira se é o requisitório ou o espelho do tribunal; se for, copie o texto do PDF e use "Colar o texto", ou digite os valores.') + '</div>';
      return;
    }
    var h = '<div class="cl-lidos-caixa"><div class="cl-aviso" style="margin-top:0"><b>Lido de ' + esc(origem) + ': confira cada número</b> antes de usar (a coluna "De onde veio" mostra o arquivo, a página e o trecho). Campo já preenchido com outro valor vem desmarcado.' + (avisoExtra ? ' ' + esc(avisoExtra) : '') + '</div><table><tbody><tr><td><b>Campo</b></td><td><b>De onde veio</b></td><td><b>Valor</b></td></tr>';
    ks.forEach(function(k){
      var a = achados[k], c = CAMPOS.filter(function(x){ return x.k === k; })[0], el = document.getElementById('cl_' + k);
      var atual = el ? el.value.trim() : '', novo = valorCampo(c, a.valor);
      var marca = !atual || atual === novo;
      var o = a.origem || {};
      h += '<tr><td><label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" data-cl-lido="' + esc(k) + '" data-cl-valor="' + esc(novo) + '"' + (marca ? ' checked' : '') + '> <span>' + esc(rotuloCampo(k))
        + (a.outros.length ? '<br><small style="color:color-mix(in srgb,var(--warning) 62%,var(--text))">Achei também: ' + a.outros.map(function(x){ return esc(valorCampo(c, x)); }).join(', ') + ' (mais de um beneficiário ou parcela? use o do cliente)</small>' : '')
        + (atual && atual !== novo ? '<br><small>Hoje no campo: ' + esc(atual) + '</small>' : '') + '</span></label></td>'
        + '<td style="text-align:left;font-size:11.5px"><b>' + esc(origemTxt(o)) + '</b>' + (a.trecho ? '<br><small style="color:var(--muted)">“' + esc(String(a.trecho).slice(0, 110)) + '”</small>' : '') + (o.imagem ? '<br><small style="color:color-mix(in srgb,var(--warning) 62%,var(--text))">Lido da imagem: confira cada número.</small>' : '') + '</td>'
        + '<td>' + esc(novo) + '</td></tr>';
    });
    h += '</tbody></table><div class="cl-leitor-acoes" style="margin-top:8px;justify-content:flex-end"><button type="button" class="btn" id="clLidosDescartar">Descartar</button><button type="button" class="btn-primary" id="clLidosUsar">Usar os marcados</button></div></div>';
    box.innerHTML = h;
    document.getElementById('clLidosDescartar').onclick = function(){ box.innerHTML = ''; };
    document.getElementById('clLidosUsar').onclick = function(){
      var n = 0; S.origem = S.origem || {};
      box.querySelectorAll('[data-cl-lido]').forEach(function(cb){
        if(!cb.checked) return; var k = cb.getAttribute('data-cl-lido'), el = document.getElementById('cl_' + k); if(!el || el.disabled) return;
        el.value = cb.getAttribute('data-cl-valor'); el.classList.add('cl-veio-doc');
        if(S.conf && S.conf[k]){ delete S.conf[k]; var ck = document.getElementById('clc_' + k); if(ck) ck.checked = false; }
        var a = achados[k] || {}; S.origem[k] = Object.assign({}, a.origem || {}, { trecho: String(a.trecho || '').slice(0, 160) });
        mostrarOrigem(k); el.dispatchEvent(new Event('change')); n++;
      });
      box.innerHTML = '<div class="cl-ok">' + n + ' valor(es) preenchido(s) a partir do documento (na tabela, ao lado de cada um, o arquivo, a página e o trecho). Confira com o documento, marque "Conferi" e complete o que falta.</div>';
    };
  }
  function juntarAchados(total, novos){
    Object.keys(novos).forEach(function(k){
      if(!total[k]){ total[k] = novos[k]; return; }
      [novos[k].valor].concat(novos[k].outros || []).forEach(function(v){ if(String(v) !== String(total[k].valor) && total[k].outros.indexOf(v) < 0) total[k].outros.push(v); });
    });
  }
  function versaoArq(){ var v = versao(); return v ? '?v=' + v : ''; }
  function leitor(){
    if(window.SagaLeitorDocs) return Promise.resolve(window.SagaLeitorDocs);
    return new Promise(function(ok, falha){ var s = document.createElement('script'); s.src = 'saga_leitor_docs.js' + versaoArq(); s.onload = function(){ window.SagaLeitorDocs ? ok(window.SagaLeitorDocs) : falha(new Error('o leitor de documentos não carregou')); }; s.onerror = function(){ falha(new Error('não consegui carregar o leitor de documentos (saga_leitor_docs.js)')); }; document.head.appendChild(s); });
  }
  async function lerArquivos(lista){
    var box = document.getElementById('clLidos'); if(!lista || !lista.length) return;
    box.innerHTML = '<div class="cl-sub" id="clProg">Lendo ' + lista.length + ' arquivo(s)...</div>';
    var achados = {}, nomes = [], semTexto = [], erros = [], comImagem = [];
    var L; try{ L = await leitor(); }catch(e){ box.innerHTML = '<div class="cl-erro"><b>Não consegui ler:</b> ' + esc((window.sagaErroBanco?window.sagaErroBanco(e):e.message)|| e) + '</div>'; return; }
    for(var i = 0; i < lista.length; i++){
      var f = lista[i]; nomes.push(f.name);
      if(S.av && S.arquivos.indexOf(f) < 0) S.arquivos.push(f);
      try{
        var r = await L.lerArquivo(f, { progresso: function(m){ var p = document.getElementById('clProg'); if(p) p.textContent = 'Lendo "' + f.name + '": ' + m; } });
        if(r.texto.replace(/\s/g, '').length < 30){ semTexto.push(f.name); continue; }
        if(r.paginas_imagem) comImagem.push(f.name);
        juntarAchados(achados, L.acharNasPaginas(r.paginas, lerTexto, f.name));
      }catch(e){ erros.push(f.name + ' (' + ((window.sagaErroBanco?window.sagaErroBanco(e):e.message)|| e) + ')'); }
    }
    var extra = (comImagem.length ? 'Lido da imagem (escaneado/foto): ' + comImagem.join(', ') + '; confira os números com atenção. ' : '')
      + (semTexto.length ? 'Não achei texto em: ' + semTexto.join(', ') + ' (imagem ilegível?); digite os valores. ' : '')
      + (erros.length ? 'Não abriu: ' + erros.join('; ') + '.' : '');
    mostrarLidos(achados, nomes.length === 1 ? nomes[0] : nomes.length + ' arquivos', extra.trim());
  }
  /* 19/11 (bloco 269, pedido B) e 21/11 (bloco 322): pega sozinho o requisitório, o espelho e o demonstrativo já guardados na pasta
     do cliente; o que já foi lido antes vem pronto (documentos_leituras), sem ler de novo */
  var RX_DOC = /requisit|espelho|precat|\brpv\b|prc\d|demonstrat|extrato|loa\b|or[cç]ament|planilha|c[aá]lculo/i;
  /* pastas onde ficam o requisitório, o espelho e o demonstrativo (e as subpastas delas): Documentos probatórios, Requisitório, Espelhos */
  var RX_PASTA_CRED = /probat|requisit|espelho|precat|\brpv\b/i;
  async function pastasDoCredito(docs){
    var ids = docs.map(function(d){ return d.pasta_id; }).filter(Boolean).filter(function(v, i, a){ return a.indexOf(v) === i; }), ok = {};
    if(!ids.length) return ok;
    var rp = await sb().from('pastas_cliente').select('id,nome,pai_id').in('id', ids);
    if(rp.error) return ok;
    var mapa = {}; (rp.data || []).forEach(function(p){ mapa[p.id] = p; });
    var pais = (rp.data || []).map(function(p){ return p.pai_id; }).filter(function(x){ return x && !mapa[x]; });
    if(pais.length){ var rq = await sb().from('pastas_cliente').select('id,nome,pai_id').in('id', pais); if(!rq.error) (rq.data || []).forEach(function(p){ mapa[p.id] = p; }); }
    ids.forEach(function(id){ var p = mapa[id], n = 0; while(p && n++ < 4){ if(RX_PASTA_CRED.test(p.nome || '')){ ok[id] = true; break; } p = mapa[p.pai_id]; } });
    return ok;
  }
  async function lerDaPasta(){
    var box = document.getElementById('clLidos');
    box.innerHTML = '<div class="cl-sub" id="clProg">Procurando o requisitório e o espelho na pasta do cliente…</div>';
    try{
      var L = await leitor();
      var r = await sb().from('documentos').select('id,nome_arquivo,caminho_storage,criado_em,pasta_id').eq('processo_id', S.ctx.processoId)
        .or('excluido_logico.is.null,excluido_logico.eq.false').order('criado_em', { ascending: false }).limit(200);
      if(r.error) throw r.error;
      var docs = (r.data || []).filter(function(d){ return /\.(pdf|png|jpe?g|webp)$/i.test(d.nome_arquivo || ''); });
      /* 22/11 (Dr. Victor, bloco 391): também tudo o que está nas pastas "Documentos probatórios" e "Requisitório", qualquer que seja o nome do arquivo */
      var pastasProb = await pastasDoCredito(docs);
      var alvo = docs.filter(function(d){ return pastasProb[d.pasta_id] || RX_DOC.test(d.nome_arquivo || ''); })
        .sort(function(a, b){ return (RX_DOC.test(b.nome_arquivo || '') ? 1 : 0) - (RX_DOC.test(a.nome_arquivo || '') ? 1 : 0); }).slice(0, 8);
      if(!alvo.length){
        box.innerHTML = '<div class="cl-aviso"><b>Não achei o requisitório nem o espelho na pasta deste processo.</b> Procurei nas pastas "Documentos probatórios" e "Requisitório" e arquivos com "requisitório", "espelho", "precatório", "RPV", "demonstrativo", "planilha", "cálculo" ou "LOA" no nome ('
          + docs.length + ' PDF/imagem na pasta). Guarde o documento na ficha com um desses nomes, ou solte o arquivo aqui.</div>';
        return;
      }
      var achados = {}, erros = [], guardados = 0, comImagem = [], semGuardar = [];
      for(var i = 0; i < alvo.length; i++){
        var d = alvo[i];
        try{
          var x = await L.lerDocumento(sb(), d, { progresso: function(m){ var p = document.getElementById('clProg'); if(p) p.textContent = 'Lendo "' + d.nome_arquivo + '" (' + (i + 1) + ' de ' + alvo.length + '): ' + m; } });
          if(x.guardada) guardados++;
          if(x.paginas_imagem) comImagem.push(d.nome_arquivo);
          if(x.erroGuardar) semGuardar.push(d.nome_arquivo + ' (' + x.erroGuardar + ')');
          juntarAchados(achados, L.acharNasPaginas(x.paginas, lerTexto, d.nome_arquivo));
        }catch(e){ erros.push(d.nome_arquivo + ' (' + ((window.sagaErroBanco?window.sagaErroBanco(e):e.message)|| e) + ')'); }
      }
      var extra = 'Documentos lidos: ' + alvo.map(function(d){ return d.nome_arquivo; }).join(', ') + '.'
        + (guardados ? ' ' + guardados + ' já tinham sido lidos antes (sem ler de novo).' : '')
        + (comImagem.length ? ' Lido da imagem: ' + comImagem.join(', ') + '; confira com atenção.' : '')
        + (semGuardar.length ? ' Não guardei a leitura de: ' + semGuardar.join('; ') + '.' : '')
        + (erros.length ? ' Não abriu: ' + erros.join('; ') + '.' : '');
      mostrarLidos(achados, 'a pasta do cliente', extra);
    }catch(e){ box.innerHTML = '<div class="cl-erro"><b>Não consegui ler a pasta do cliente:</b> ' + esc((window.sagaErroBanco?window.sagaErroBanco(e):e.message)|| e) + '</div>'; }
  }
  function ligarLeitor(){
    var zona = document.getElementById('clLeitor'), inp = document.getElementById('clArquivos'); if(!zona) return;
    inp.onchange = function(){ lerArquivos(Array.prototype.slice.call(inp.files || [])); inp.value = ''; };
    zona.addEventListener('dragover', function(e){ e.preventDefault(); zona.classList.add('arrastando'); });
    zona.addEventListener('dragleave', function(){ zona.classList.remove('arrastando'); });
    zona.addEventListener('drop', function(e){ e.preventDefault(); zona.classList.remove('arrastando'); lerArquivos(Array.prototype.slice.call((e.dataTransfer && e.dataTransfer.files) || [])); });
    document.getElementById('clColarAbrir').onclick = function(){ var c = document.getElementById('clColar'); if(window.sagaRecolher){ try{ window.sagaRecolher(c, !c.hidden ? false : true); return; }catch(x){} } c.hidden = !c.hidden; };
    var bdp = document.getElementById('clDaPasta'); if(bdp) bdp.onclick = lerDaPasta;
    document.getElementById('clLerTexto').onclick = function(){ var t = document.getElementById('clTexto').value, a = lerTexto(t); Object.keys(a).forEach(function(k){ a[k].origem = { arquivo: 'texto colado' }; }); mostrarLidos(a, 'o texto colado'); };
  }

  /* ---------------- janela em 3 passos (03/12/2026, Dr. Victor escolheu: opção A "passo a passo" com a tabela de
     conferência da opção C no passo 1; proposta https://claude.ai/artifact/RDHykdiHUSjURz2DUTcLPk).
     Só a arrumação mudou: os campos (ids cl_<chave>), o ler(), o calcular() e o salvar são os mesmos.
     Todos os campos ficam no DOM o tempo todo (os passos só aparecem e somem), então o ler() acha todos. ---------------- */
  var PASSO1 = ['prc','data_base','data_pagamento','liq_principal','liq_juros','pss_recolhido','honorarios_req','total_requisitorio','loa','principal_ate_1997','principal_total_demonstrativo'];
  var PASSO1_MAIS = ['beneficiario','cpf_beneficiario','processo_execucao','assunto','nm_meses','vendeu_prc'];
  var PASSO2 = ['data_atualizacao','selic_1'];
  var PASSO2_SAQUE = ['parcela2_valor','parcela2_data','selic_2'];
  var PASSO2_ESPECIAL = ['valor_isencao','principal_requisitado'];
  var PASSO2_TEXTOS = ['exercicios','competencias_ate_1997','datas_retencao'];
  var CONTRATO = ['pct_contratuais','pct_sucumbencia','pct_sarmento','pct_victor','pct_valdenor'];
  /* o que cada "Falta" do calcular() pede, para marcar o passo */
  var FALTA_PASSO = { 'Valor principal líquido do requisitório': 1, 'Valor dos juros líquido do requisitório': 1, 'PSS recolhido no requisitório': 1, 'Valor da LOA (coluna AO)': 1, 'Percentual SELIC da retenção (Calculadora do Cidadão)': 2 };
  var NOMES_PASSO = [['Conferir com os documentos','Documentos'],['Valores e correção','Valores'],['Resultado e conferência','Resultado']];

  function css(){
    if(document.getElementById('sagaCalculosCss')) return;
    var s = document.createElement('style'); s.id = 'sagaCalculosCss';
    s.textContent = [
      '#calcModal{position:fixed;inset:0;z-index:1250;display:flex;align-items:safe center;justify-content:center;padding:24px 16px;overscroll-behavior:contain;background:color-mix(in srgb,#000 55%,transparent);opacity:0;visibility:hidden;transition:opacity .3s cubic-bezier(.22,.78,.25,1),visibility .3s}',
      '#calcModal.aberto{opacity:1;visibility:visible}#calcModal.sem-movimento,#calcModal.sem-movimento *{transition:none!important}',
      /* altura fixa: trocar de passo não faz a janela pular */
      '#calcModal .cl-caixa{background:var(--panel-solid,var(--panel));color:var(--text);border:1px solid var(--border);border-radius:16px;width:min(1000px,100%);box-sizing:border-box;height:min(860px,100%);max-height:100%;display:flex;flex-direction:column;box-shadow:0 20px 60px rgba(0,0,0,.35);overflow:hidden}',
      '#calcModal .cl-cab{padding:16px 22px 10px;border-bottom:1px solid var(--border-soft,var(--border));flex:none}',
      '#calcModal h3{margin:0;font-size:18px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}',
      '#calcModal .cl-sub{color:var(--muted);font-size:12.5px;margin-top:2px}',
      '#calcModal .cl-selo{display:inline-flex;align-items:center;font-size:11.5px;font-weight:500;padding:3px 9px;border-radius:999px;border:1px solid var(--border);color:var(--muted)}',
      '#calcModal .cl-selo.ok{color:color-mix(in srgb,var(--success) 70%,var(--text));border-color:color-mix(in srgb,var(--success) 45%,transparent);background:color-mix(in srgb,var(--success) 10%,transparent)}',
      '#calcModal .cl-selo.nao{color:color-mix(in srgb,var(--warning) 62%,var(--text));border-color:color-mix(in srgb,var(--warning) 50%,transparent);background:color-mix(in srgb,var(--warning) 10%,transparent)}',
      '#calcModal .cl-passos{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}',
      '#calcModal .cl-passos .segment{display:inline-flex;align-items:center;gap:7px;font-size:12.5px}',
      '#calcModal .cl-passos .n{display:inline-grid;place-items:center;width:19px;height:19px;border-radius:50%;font-size:11px;border:1px solid currentColor;flex:none}',
      '#calcModal .cl-passos .segment.feito .n{background:color-mix(in srgb,var(--success) 18%,transparent);color:color-mix(in srgb,var(--success) 70%,var(--text));border-color:transparent}',
      '#calcModal .cl-passos .curto{display:none}',
      '#calcModal .cl-corpo{flex:1;overflow:auto;padding:16px 22px;overscroll-behavior:contain;min-height:0}',
      '#calcModal .cl-passo{transition:opacity .26s cubic-bezier(.22,.78,.25,1),transform .26s cubic-bezier(.22,.78,.25,1)}',
      '#calcModal .cl-passo.entrando{opacity:0;transform:translateY(6px)}',
      '#calcModal .cl-tit{font-size:15px;font-weight:600;margin:0 0 2px}',
      '#calcModal .cl-expl{color:var(--muted);font-size:12.5px;margin:0 0 12px}',
      '#calcModal .cl-pe{flex:none;border-top:1px solid var(--border-soft,var(--border));padding:10px 22px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:var(--panel-solid,var(--panel))}',
      '#calcModal .cl-num{font-size:12px;color:var(--muted);margin-right:auto;min-width:0}',
      '#calcModal .cl-num b{display:block;font-size:17px;color:var(--text);font-variant-numeric:lining-nums tabular-nums}',
      '#calcModal .cl-acoes{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end;margin-left:auto}',
      '#calcModal #clMsg:empty{display:none}#calcModal #clMsg{flex-basis:100%}',
      /* leitor dos documentos */
      '#calcModal .cl-leitor{border:1px dashed var(--border);border-radius:12px;padding:9px 12px;margin:0 0 12px;transition:border-color .25s cubic-bezier(.22,.78,.25,1),background .25s cubic-bezier(.22,.78,.25,1)}',
      '#calcModal .cl-leitor.arrastando{border-color:var(--gold);background:color-mix(in srgb,var(--gold) 8%,transparent)}',
      '#calcModal .cl-docs{display:flex;gap:6px 8px;flex-wrap:wrap;align-items:center;font-size:12.5px}',
      '#calcModal .cl-doc{display:inline-flex;gap:6px;align-items:center;padding:2px 9px;border-radius:8px;background:color-mix(in srgb,var(--text) 6%,transparent)}',
      '#calcModal .cl-leitor-acoes{display:flex;gap:4px;flex-wrap:wrap;margin-top:6px}',
      '#calcModal .cl-arq{cursor:pointer}',
      '#calcModal textarea{width:100%;margin-top:8px;font:inherit;font-size:12.5px;box-sizing:border-box}#calcModal .cl-lidos-caixa{margin-top:8px}',
      '#calcModal .cl-lidos-caixa table{width:100%;border-collapse:collapse;font-size:12.5px}#calcModal .cl-lidos-caixa td{padding:5px 4px;border-bottom:1px solid var(--border-soft,var(--border));vertical-align:top}',
      /* filtro e tabela de conferência */
      '#calcModal .cl-filtro{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}',
      '#calcModal table.cl-conf{width:100%;border-collapse:collapse;font-size:13px}',
      '#calcModal table.cl-conf th{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);text-align:left;padding:6px 8px;border-bottom:1px solid var(--border)}',
      '#calcModal table.cl-conf td{padding:7px 8px;border-bottom:1px solid var(--border-soft,var(--border));vertical-align:middle;background:none}',
      '#calcModal table.cl-conf tr{background:none}',
      '#calcModal table.cl-conf td.cl-dado{font-weight:500;min-width:150px}',
      '#calcModal table.cl-conf td.cl-val{width:180px}#calcModal table.cl-conf td.cl-val input{width:100%;text-align:right}',
      '#calcModal table.cl-conf tr.cl-vazio td{background:color-mix(in srgb,var(--warning) 7%,transparent)}',
      '#calcModal .cl-ck{display:inline-flex;gap:6px;align-items:center;font-size:12px;white-space:nowrap;cursor:pointer}',
      '#calcModal .cl-de{font-size:11.5px;color:color-mix(in srgb,var(--gold) 75%,var(--text));overflow-wrap:anywhere}',
      '#calcModal .cl-de.img{color:color-mix(in srgb,var(--warning) 62%,var(--text))}',
      '#calcModal .cl-trecho{display:block;font-size:11px;font-style:italic;color:var(--muted);overflow-wrap:anywhere}',
      '#calcModal .cl-digite{font-size:11.5px;color:color-mix(in srgb,var(--warning) 62%,var(--text))}',
      '#calcModal .cl-digitado{font-size:11.5px;color:var(--muted)}',
      '#calcModal input[type=text]{height:34px;padding:0 10px;border-radius:9px;font-variant-numeric:lining-nums tabular-nums;box-sizing:border-box;width:100%}',
      '#calcModal input.cl-veio-doc{border-color:color-mix(in srgb,var(--gold) 55%,transparent)}',
      /* campos em grade (passo 2 e "mais detalhes") */
      '#calcModal .cl-campos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 16px}',
      '#calcModal .cl-campos.tres{grid-template-columns:repeat(3,minmax(0,1fr))}',
      '#calcModal .cl-campo{display:flex;flex-direction:column;gap:3px;min-width:0}',
      '#calcModal .cl-campo>label{font-size:12px;color:var(--muted);font-weight:500}',
      '#calcModal .cl-campo small{font-size:11px;color:var(--muted)}',
      '#calcModal .cl-g{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:14px 0 8px}',
      '#calcModal .cl-linha-botoes{display:flex;gap:4px;flex-wrap:wrap;margin-top:4px}',
      '#calcModal .cl-contrato{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:9px 12px;border-radius:12px;background:color-mix(in srgb,var(--text) 5%,transparent);font-size:13px;margin-top:14px}',
      '#calcModal .cl-mais{margin-top:14px;border-top:1px solid var(--border-soft,var(--border));padding-top:8px}',
      '#calcModal .cl-mais-btn{display:flex;gap:8px;align-items:baseline;background:none;border:0;padding:4px 0;color:var(--gold);font:inherit;font-size:13px;font-weight:500;cursor:pointer;text-align:left}',
      '#calcModal .cl-mais-btn .seta{display:inline-block;transition:transform .25s cubic-bezier(.22,.78,.25,1)}',
      '#calcModal .cl-mais-btn[aria-expanded=true] .seta{transform:rotate(90deg)}',
      '#calcModal .cl-mais-btn small{color:var(--muted);font-weight:400;font-size:11.5px}',
      '#calcModal .cl-mais-dentro{padding-top:8px}',
      /* resultado */
      '#calcModal .cl-grandes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:10px}',
      '#calcModal .cl-grande{border:1px solid var(--border-soft,var(--border));border-radius:14px;padding:12px 14px;background:color-mix(in srgb,var(--text) 3%,transparent);min-width:0}',
      '#calcModal .cl-grande .r{font-size:12px;color:var(--muted)}',
      '#calcModal .cl-grande .v{font-size:22px;font-weight:600;font-variant-numeric:lining-nums tabular-nums;margin-top:2px}',
      '#calcModal .cl-grande .d{font-size:11.5px;color:var(--muted);margin-top:3px}',
      '#calcModal .cl-grande.dest{border-color:color-mix(in srgb,var(--gold) 45%,transparent);background:color-mix(in srgb,var(--gold) 8%,transparent)}',
      '#calcModal .cl-lista{margin:6px 0 0;padding:0;list-style:none;font-size:12.5px}',
      '#calcModal .cl-lista li{display:flex;gap:8px;padding:3px 0}',
      '#calcModal .cl-lista li::before{content:"✓";color:color-mix(in srgb,var(--success) 70%,var(--text));font-weight:600;flex:none;width:12px}',
      '#calcModal .cl-lista li.f::before{content:"!";color:color-mix(in srgb,var(--warning) 62%,var(--text))}',
      '#calcModal table.cl-conta{width:100%;border-collapse:collapse;font-size:12.5px}#calcModal table.cl-conta td{padding:5px 0;border-bottom:1px solid var(--border-soft,var(--border));background:none}',
      '#calcModal table.cl-conta td:last-child{text-align:right;font-variant-numeric:lining-nums tabular-nums;white-space:nowrap;padding-left:10px}',
      '#calcModal table.cl-conta tr.cl-total td{font-weight:600;border-bottom:0;padding-top:9px}',
      /* cálculo sem ficha (05/12/2026, bloco 565) */
      '#calcModal .cl-av-faixa{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;font-size:12.5px;padding:9px 12px;margin:0 0 12px;border-radius:12px;border:1px solid color-mix(in srgb,var(--warning) 45%,transparent);background:color-mix(in srgb,var(--warning) 8%,transparent)}',
      '#calcModal .cl-av-faixa span,#calcVinc .cl-av-faixa span{color:var(--muted)}#calcModal .cl-av-faixa.ok{border-color:color-mix(in srgb,var(--success) 45%,transparent);background:color-mix(in srgb,var(--success) 8%,transparent)}',
      '#calcModal .cl-av-campos{margin-bottom:10px}#calcModal button.cl-doc{border:0;color:var(--text);font:inherit;font-size:12px;cursor:pointer}',
      '#calcModal .cl-perigo,#calcModal .cl-acoes .cl-perigo{color:var(--danger)!important}#calcModal .cl-confirma input{flex:1 1 200px;min-width:0}',
      '#calcVinc{position:fixed;inset:0;z-index:1260;display:flex;align-items:safe center;justify-content:center;padding:24px 16px;background:color-mix(in srgb,#000 50%,transparent);opacity:0;visibility:hidden;transition:opacity .28s cubic-bezier(.22,.78,.25,1),visibility .28s}',
      '#calcVinc.aberto{opacity:1;visibility:visible}#calcVinc.sem-movimento{transition:none}',
      '#calcVinc .cv-caixa{background:var(--panel-solid,var(--panel));color:var(--text);border:1px solid var(--border);border-radius:16px;width:min(620px,100%);max-height:100%;overflow:auto;overscroll-behavior:contain;padding:18px 20px;box-sizing:border-box;box-shadow:0 20px 60px rgba(0,0,0,.35)}',
      '#calcVinc h3{margin:0 0 2px;font-size:17px}#calcVinc .cl-sub{color:var(--muted);font-size:12.5px}#calcVinc .cv-rot{display:block;font-size:12px;color:var(--muted);margin:12px 0 4px}',
      '#calcVinc #cvBusca{width:100%;box-sizing:border-box;height:38px;font-size:16px}',
      '#calcVinc .cv-res{display:flex;flex-direction:column;gap:6px;margin-top:10px}',
      '#calcVinc .cv-op{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;width:100%;padding:9px 12px;border-radius:12px;border:1px solid var(--border-soft,var(--border));background:none;color:var(--text);font:inherit;font-size:13px;cursor:pointer;transition:border-color .2s cubic-bezier(.22,.78,.25,1),background .2s}',
      '#calcVinc .cv-op.active{border-color:var(--gold);background:color-mix(in srgb,var(--gold) 9%,transparent)}',
      '#calcVinc .cl-av-faixa{font-size:12.5px;padding:9px 12px;margin-top:12px;border-radius:12px;border:1px solid color-mix(in srgb,var(--gold) 45%,transparent);background:color-mix(in srgb,var(--gold) 7%,transparent)}#calcVinc .cl-av-faixa ul{margin:4px 0 0;padding-left:18px}',
      '#calcVinc .cl-aviso{font-size:12px;margin-top:8px;padding:8px 10px;border-radius:10px;border:1px solid color-mix(in srgb,var(--warning) 50%,transparent);background:color-mix(in srgb,var(--warning) 9%,transparent)}',
      '#calcVinc .cl-erro{color:var(--danger);font-size:12.5px;margin-top:8px}#calcVinc .cl-ok{color:var(--gold);margin-top:8px}',
      '#calcVinc .cv-pe{display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap;margin-top:14px}',
      '#calcModal .cl-aviso{font-size:12px;margin-top:8px;padding:8px 10px;border-radius:10px;border:1px solid color-mix(in srgb,var(--warning) 50%,transparent);background:color-mix(in srgb,var(--warning) 9%,transparent)}',
      '#calcModal .cl-erro{color:var(--danger);font-size:12.5px;margin-top:8px}#calcModal .cl-ok{color:var(--gold);font-size:12.5px;margin-top:8px}',
      '#calcModal .cl-acoes button[disabled]{opacity:.55;cursor:not-allowed}',
      /* o estilo dos botões (opção E) põe display: o [hidden] precisa ganhar dele */
      '#calcModal [hidden]{display:none!important}',
      /* celular */
      '@media (max-width:760px){',
      '  #calcModal{padding:0;align-items:stretch}',
      '  #calcModal .cl-caixa{border-radius:0;border:0;height:100%}',
      '  #calcModal .cl-cab,#calcModal .cl-corpo{padding-left:16px;padding-right:16px}#calcModal .cl-pe{padding:8px 16px}',
      '  #calcModal .cl-passos{flex-wrap:nowrap}#calcModal .cl-passos .longo{display:none}#calcModal .cl-passos .curto{display:inline}',
      '  #calcModal .cl-campos,#calcModal .cl-campos.tres,#calcModal .cl-grandes{grid-template-columns:1fr}',
      '  #calcModal .cl-mais-btn small{display:none}#calcModal .cl-sub .cl-so-pc{display:none}',
      /* filtros e botões do leitor numa faixa que corre para o lado (não empurram a tabela para baixo) */
      '  #calcModal .cl-filtro,#calcModal .cl-leitor-acoes{flex-wrap:nowrap;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none}',
      '  #calcModal .cl-filtro>*,#calcModal .cl-leitor-acoes>*{flex:none;white-space:nowrap}',
      '  #calcModal .cl-docs .cl-doc{font-size:12px}',
      '  #calcModal .cl-num{flex-basis:100%}#calcModal .cl-acoes{width:100%}',
      '  #calcModal table.cl-conf thead{display:none}',
      '  #calcModal table.cl-conf tr{display:grid;grid-template-columns:1fr auto;gap:4px 10px;padding:10px 0;border-bottom:1px solid var(--border-soft,var(--border))}',
      '  #calcModal table.cl-conf tr[hidden]{display:none}',
      '  #calcModal table.cl-conf td{border:0;padding:0;background:none!important}',
      '  #calcModal table.cl-conf td.cl-dado{grid-column:1/-1;min-width:0}#calcModal table.cl-conf td.cl-val{width:auto}',
      '  #calcModal table.cl-conf td.cl-onde{grid-column:1/-1;grid-row:3}',
      '  #calcModal table.cl-conf tr.cl-vazio{background:color-mix(in srgb,var(--warning) 7%,transparent)}',
      '  #calcModal input[type=text]{height:40px}',
      '}'
    ].join('\n');
    document.head.appendChild(s);
  }
  function modal(){
    var m = document.getElementById('calcModal'); if(m) return m;
    css();
    m = document.createElement('div'); m.id = 'calcModal'; m.setAttribute('data-saga-movimento-proprio', '1');
    m.innerHTML = '<div class="cl-caixa" role="dialog" aria-modal="true" aria-labelledby="clTitulo"><div id="clConteudo" style="display:contents"></div></div>';
    m.addEventListener('click', function(e){ if(e.target === m) fechar(); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && m.classList.contains('aberto')) fechar(); });
    document.body.appendChild(m);
    return m;
  }
  function fechar(){ var m = document.getElementById('calcModal'); if(m) m.classList.remove('aberto'); }

  /* recolher/abrir com o movimento do sistema */
  function recolher(el, ocultar){ if(!el) return; if(window.sagaRecolher){ try{ window.sagaRecolher(el, ocultar); return; }catch(x){} } el.hidden = !!ocultar; }
  function maisHtml(id, titulo, resumo, dentro){
    return '<div class="cl-mais"><button type="button" class="cl-mais-btn" data-cl-mais="' + id + '" aria-expanded="false" aria-controls="' + id + '"><span class="seta">›</span><span>' + esc(titulo) + '</span>' + (resumo ? '<small>' + esc(resumo) + '</small>' : '') + '</button>'
      + '<div class="cl-mais-dentro" id="' + id + '" hidden>' + dentro + '</div></div>';
  }
  function campoDef(k){ return CAMPOS.filter(function(x){ return x.k === k; })[0]; }
  function placeholder(c){ return c.f === 'data' ? 'dd/mm/aaaa' : (c.ex ? 'Ex.: ' + c.ex : (c.f === 'reais' ? '0,00' : '')); }
  function inputHtml(c, ent){
    return '<input type="text" id="cl_' + c.k + '" value="' + esc(valorCampo(c, ent[c.k])) + '"' + (c.f === 'reais' || c.f === 'data' || c.f === 'int' || c.f === 'pct' ? ' inputmode="decimal"' : '') + ' placeholder="' + esc(placeholder(c)) + '" autocomplete="off">';
  }
  /* campo em grade (passo 2 e "Mais detalhes"): rótulo, campo, de onde veio */
  function campoHtml(k, ent, extra){
    var c = campoDef(k); if(!c) return '';
    if(c.f === 'sim') return '<label class="cl-campo" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="cl_' + k + '"' + (ent[k] ? ' checked' : '') + '> <span style="font-size:12.5px">' + esc(c.r) + '</span></label>';
    return '<div class="cl-campo"><label for="cl_' + k + '">' + esc(c.r) + '</label>' + inputHtml(c, ent) + '<span id="clo_' + k + '"></span>' + (c.dica ? '<small>' + esc(c.dica) + '</small>' : '') + (extra || '') + '</div>';
  }
  /* linha da tabela de conferência (passo 1) */
  function linhaHtml(k, ent){
    var c = campoDef(k);
    return '<tr data-cl-linha="' + k + '"><td class="cl-dado"><label for="cl_' + k + '">' + esc(c.r) + '</label></td><td class="cl-val">' + inputHtml(c, ent) + '</td>'
      + '<td class="cl-onde" id="clo_' + k + '"></td>'
      + '<td><label class="cl-ck"><input type="checkbox" id="clc_' + k + '"' + (S.conf[k] ? ' checked' : '') + '> Conferi</label></td></tr>';
  }
  /* o que aparece em "De onde veio" (tabela e grade) */
  function mostrarOrigem(k){
    var box = document.getElementById('clo_' + k), el = document.getElementById('cl_' + k); if(!box || !el) return;
    var o = (S.origem || {})[k], na = box.tagName === 'TD', c = campoDef(k) || {};
    el.classList.toggle('cl-veio-doc', !!o);
    if(o){
      box.innerHTML = '<span class="cl-de' + (o.imagem ? ' img' : '') + '">' + esc(origemTxt(o)) + (o.imagem ? ' · lido da imagem: confira' : '') + '</span>'
        + (o.trecho ? '<span class="cl-trecho">“' + esc(String(o.trecho).slice(0, 160)) + '”</span>' : '');
    }else if(el.value.trim()){
      box.innerHTML = na ? '<span class="cl-digitado">Digitado</span>' : '';
    }else{
      box.innerHTML = na ? '<span class="cl-digite">Não achei no documento: digite.' + (c.dica ? ' ' + esc(c.dica) : '') + '</span>' : '';
    }
    var tr = el.closest('tr'); if(tr) tr.classList.toggle('cl-vazio', !el.value.trim());
  }
  /* documentos lidos (de onde vieram os números) e o filtro da tabela */
  function arquivosLidos(){ var a = []; PASSO1.concat(PASSO1_MAIS).forEach(function(k){ var o = (S.origem || {})[k]; if(o && o.arquivo && a.indexOf(o.arquivo) < 0) a.push(o.arquivo); }); return a; }
  function pintarDocs(){
    var box = document.getElementById('clDocs'); if(!box) return;
    var arqs = arquivosLidos();
    box.innerHTML = arqs.length ? '<b style="font-weight:500">Documentos lidos:</b>' + arqs.map(function(a){ return '<span class="cl-doc">' + esc(a) + '</span>'; }).join('')
      : '<span class="cl-digitado">Nenhum documento lido ainda. Solte aqui o requisitório, o espelho do tribunal e o demonstrativo (PDF, foto ou print)' + (S.av ? '' : ', ou leia da pasta do cliente') + '. Tudo é lido neste computador.</span>';
    var f = document.getElementById('clFiltro'); if(!f) return;
    var cont = function(fn){ return PASSO1.filter(fn).length; };
    var vazio = function(k){ var el = document.getElementById('cl_' + k); return !el || !el.value.trim(); };
    var ops = [{ v: '', n: 'Todos (' + PASSO1.length + ')' }].concat(arqs.map(function(a){ return { v: 'a:' + a, n: a + ' (' + cont(function(k){ return (S.origem[k] || {}).arquivo === a; }) + ')' }; }));
    var nf = cont(vazio); if(nf) ops.push({ v: 'falta', n: 'Falta (' + nf + ')' });
    var naoConf = cont(function(k){ return !vazio(k) && !S.conf[k]; }); if(naoConf) ops.push({ v: 'conferir', n: 'A conferir (' + naoConf + ')' });
    if(!ops.some(function(o){ return o.v === S.filtro; })) S.filtro = '';
    f.innerHTML = ops.map(function(o){ return '<button type="button" class="segment' + (o.v === S.filtro ? ' active' : '') + '" data-cl-filtro="' + esc(o.v) + '">' + esc(o.n) + '</button>'; }).join('');
    aplicarFiltro();
  }
  function aplicarFiltro(){
    PASSO1.forEach(function(k){
      var tr = document.querySelector('#calcModal [data-cl-linha="' + k + '"]'), el = document.getElementById('cl_' + k); if(!tr) return;
      var f = S.filtro, ok = !f || (f === 'falta' ? !el.value.trim() : f === 'conferir' ? (el.value.trim() && !S.conf[k]) : f.indexOf('a:') === 0 ? (S.origem[k] || {}).arquivo === f.slice(2) : true);
      tr.hidden = !ok;
    });
  }
  function textoContrato(){
    var e = ler(), pc = e.pct_contratuais == null ? 0.25 : e.pct_contratuais, ps = e.pct_sucumbencia || 0;
    var partes = [];
    if(e.pct_sarmento == null && e.pct_victor == null) partes.push('Sarmento 11,4% · Dr. Victor 13,6%, os da matriz: confira no contrato');
    else { if(e.pct_sarmento) partes.push('Sarmento ' + pct(e.pct_sarmento, 1)); if(e.pct_victor) partes.push('Dr. Victor ' + pct(e.pct_victor, 1)); if(e.pct_valdenor) partes.push('Dr. Valdenor ' + pct(e.pct_valdenor, 1)); }
    return 'Contrato: <b>' + esc(pct(pc, pc * 1000 % 10 ? 1 : 0)) + '</b> de honorários (' + esc(partes.join(' · ')) + ') · sucumbência <b>' + esc(pct(ps, ps * 1000 % 10 ? 1 : 0)) + '</b>';
  }
  function passosFeitos(r){
    var falta = { 1: 0, 2: 0 };
    r.faltando.forEach(function(f){ var p = FALTA_PASSO[f]; if(p) falta[p]++; });
    return falta;
  }
  /* a conta passo a passo (uma lista só para a tela e para o PDF): [rótulo, valor, tipo] tipo = 'total' | 'sub' | '' */
  function contaLinhas(r){
    var t = r.tese, c = r.cumprimento, q = r.req, L = [];
    L.push(['PSS máximo sobre o principal (11%)', reais(q.C54)]);
    L.push(['PSS que caiu sobre os juros (indevido)', reais(Math.max(q.E54, 0) || 0)]);
    if(t.proporcao_1997 != null){
      L.push(['Proporção das competências até 06/1997', pct(t.proporcao_1997)]);
      L.push(['Parte do principal até 06/1997 (de ' + reais(t.principal_requisitado) + ')', reais(t.parcela_ate_1997)]);
      L.push(['PSS a maior nessa parte (5%)', reais(t.excesso_5)]);
    }
    if(t.isencao) L.push(['Isenção total', reais(t.isencao)]);
    L.push(['Base a restituir (antes da SELIC)', reais(t.base_total), 'total']);
    L.push(['Corrigido pela SELIC (1º desconto)', reais(c.G6 + c.G12)]);
    if(c.G9) L.push(['2º saque corrigido', reais(c.G9)]);
    L.push(['Total do cumprimento', reais(c.total), 'total']);
    L.push(['Honorários contratuais (' + pct(c.pct_contratuais, 1) + ')', reais(c.honorarios_contratuais)]);
    c.divisao.forEach(function(l){ L.push([l.nome + ' (' + pct(l.pct, 1) + ')', reais(l.valor), 'sub']); });
    L.push(['Honorários de sucumbência (' + pct(c.pct_sucumbencia, 1) + ')', reais(c.honorarios_sucumbencia)]);
    L.push(['Fica para o cliente', reais(c.valor_autor), 'total']);
    L.push(['Conferência: principal + juros + honorários', reais(q.A55)]);
    L.push(['Principal + juros', reais(q.A58)]);
    return L;
  }
  function contaHtml(r){
    return '<table class="cl-conta"><tbody>' + contaLinhas(r).map(function(l){
      return '<tr' + (l[2] === 'total' ? ' class="cl-total"' : '') + '><td' + (l[2] === 'sub' ? ' style="padding-left:14px;color:var(--muted)"' : '') + '>' + esc(l[0]) + '</td><td>' + esc(l[1]) + '</td></tr>'; }).join('') + '</tbody></table>';
  }
  /* o que está certo e o que falta, em linguagem simples (tela e PDF): [{t, f}] f = precisa de atenção */
  function itensConferencia(e, r){
    var itens = [];
    r.faltando.forEach(function(f){ itens.push({ f: 1, t: 'Falta: ' + f }); });
    var tot = num(e.total_requisitorio);
    if(tot != null && Math.abs(tot - r.req.A55) <= 0.05) itens.push({ t: 'Principal + juros + honorários (' + reais(r.req.A55) + ') bate com o total do requisitório' });
    r.avisos.forEach(function(a){ itens.push({ f: 1, t: a }); });
    var lidos = PASSO1.filter(function(k){ return e[k] != null && e[k] !== ''; });
    var semConf = lidos.filter(function(k){ return !(S.conf || {})[k]; });
    if(lidos.length) itens.push(semConf.length ? { f: 1, t: semConf.length + ' de ' + lidos.length + ' números do passo 1 ainda sem a marca "Conferi": ' + semConf.map(function(k){ return campoDef(k).r; }).join('; ') } : { t: 'Todos os ' + lidos.length + ' números do passo 1 conferidos com o documento' });
    var img = Object.keys(S.origem || {}).filter(function(k){ return S.origem[k] && S.origem[k].imagem; });
    if(img.length) itens.push({ f: 1, t: img.length + ' número(s) lido(s) da imagem (documento escaneado ou foto): confira com atenção' });
    if(!r.faltando.length) itens.push({ t: 'Todos os dados obrigatórios preenchidos' });
    return itens;
  }
  function resultadoHtml(e, r){
    var c = r.cumprimento, t = r.tese;
    var selo = r.valido ? '<span class="cl-selo ok">Tem direito: há valor a restituir</span>' : '<span class="cl-selo nao">' + (r.faltando.length ? 'Faltam dados para concluir' : 'Sem valor a restituir com estes dados') + '</span>';
    var h = '<div style="display:flex;gap:8px;flex-wrap:wrap">' + selo + '</div>';
    h += '<div class="cl-grandes"><div class="cl-grande dest"><div class="r">Valor a restituir, corrigido</div><div class="v">' + esc(reais(c.total) || 'R$ 0,00') + '</div><div class="d">' + esc(reais(t.base_total)) + (e.selic_1 != null ? ' + SELIC ' + esc(pct(e.selic_1, 2)) : ' (sem a SELIC)') + '</div></div>'
      + '<div class="cl-grande"><div class="r">Honorários contratuais (' + esc(pct(c.pct_contratuais, 1)) + ')</div><div class="v">' + esc(reais(c.honorarios_contratuais)) + '</div><div class="d">' + c.divisao.map(function(l){ return esc(l.nome.replace(/, Camargo.*$/, '').replace(/^Dr\. /, '').replace(/ de Medeiros Morais| de Lima Morais/, '')) + ' ' + esc(reais(l.valor)); }).join(' · ') + '</div></div>'
      + '<div class="cl-grande"><div class="r">Fica para o cliente</div><div class="v">' + esc(reais(c.valor_autor)) + '</div><div class="d">Sucumbência: ' + esc(reais(c.honorarios_sucumbencia)) + '</div></div></div>';
    var itens = itensConferencia(e, r);
    h += '<div class="cl-g">Conferência</div><ul class="cl-lista">' + itens.map(function(i){ return '<li' + (i.f ? ' class="f"' : '') + '>' + esc(i.t) + '</li>'; }).join('') + '</ul>';
    return h;
  }

  async function abrir(ctx){
    S.ctx = ctx || {};
    var m = modal();
    document.getElementById('clConteudo').innerHTML = '<div class="cl-cab"><h3 id="clTitulo">Cálculo do PSS</h3><div class="cl-sub">Carregando...</div></div>';
    m.classList.toggle('sem-movimento', reduzido());
    requestAnimationFrame(function(){ m.classList.add('aberto'); });
    var info = null, erro = null;
    S.av = !!S.ctx.avulso; S.avRow = null; S.arquivos = [];
    if(S.av){
      try{
        if(S.ctx.avulso.id){ var ra = await sb().from('calculos_avulsos').select('*').eq('id', S.ctx.avulso.id).maybeSingle(); if(ra.error) throw ra.error; if(!ra.data) throw new Error('cálculo não encontrado (ou é de outra pessoa)'); S.avRow = ra.data; }
        info = { pode: !S.avRow || S.avRow.situacao === 'rascunho', atual: S.avRow };
      }catch(x){ erro = (window.sagaErroBanco ? window.sagaErroBanco(x) : x.message) || String(x); info = { pode: false }; }
    } else {
    try{ var r0 = await sb().rpc('calculo_do_processo', { p_processo_id: S.ctx.processoId }); if(r0.error) throw r0.error; info = r0.data || {}; }
    catch(x){ erro = (window.sagaErroBanco ? window.sagaErroBanco(x) : x.message) || String(x); }
    }
    S.pode = !!(info && info.pode); S.atual = info && info.atual;
    if(S.av && S.avRow && !S.ctx.titulo) S.ctx.titulo = S.avRow.titulo || S.avRow.cliente_nome || '';
    var ent = (S.atual && S.atual.entradas) || S.ctx.entradas || {};
    S.origem = Object.assign({}, ent._origem || {});
    S.conf = Object.assign({}, ent._conferidos || {});
    S.filtro = ''; S.passo = 1;
    var sit = S.atual ? (S.atual.situacao === 'conferido' ? 'Conferido · versão ' + S.atual.versao : 'Rascunho · versão ' + S.atual.versao) : 'Novo';
    if(S.av){ var sa = S.avRow ? S.avRow.situacao : 'rascunho'; sit = sa === 'vinculado' ? 'Vinculado a um processo' : sa === 'descartado' ? 'Descartado' : 'Sem ficha · ' + (S.avRow ? 'rascunho · versão ' + S.avRow.versao : 'novo'); }
    var sitLonga = S.av ? 'feito em Modelos › Cálculos; as contas são as mesmas da ficha' : S.atual ? (S.atual.situacao === 'conferido' ? 'conferido por ' + (S.atual.conferido_por_nome || '') + ' em ' + new Date(S.atual.conferido_em).toLocaleDateString('pt-BR') : 'rascunho de ' + (S.atual.criado_por_nome || '')) : 'ainda não há cálculo salvo neste processo';

    var passos = '<div class="cl-passos" role="tablist">' + NOMES_PASSO.map(function(n, i){ return '<button type="button" class="segment" role="tab" data-cl-passo="' + (i + 1) + '"><span class="n">' + (i + 1) + '</span><span class="longo">' + esc(n[0]) + '</span><span class="curto">' + esc(n[1]) + '</span></button>'; }).join('') + '</div>';

    var p1 = '<div class="cl-passo" data-cl-p="1"><p class="cl-tit">1. Conferir com os documentos</p>'
      + (S.av ? faixaAvulso() : '')
      + '<p class="cl-expl">Uma linha por dado: o valor, o arquivo e a página de onde ele saiu, o trecho escrito do documento e a marca "Conferi". Confira cada número com o documento e digite o que faltar.</p>'
      + (S.pode ? '<div class="cl-leitor" id="clLeitor"><div class="cl-docs" id="clDocs"></div><div class="cl-leitor-acoes"><label class="btn cl-arq">Ler outro documento<input type="file" id="clArquivos" accept="application/pdf,.pdf,.txt,image/*" multiple hidden></label>'
        + (S.av ? '' : '<button type="button" class="btn" id="clDaPasta">Ler da pasta do cliente</button>')
        + '<button type="button" class="btn" id="clColarAbrir">Colar o texto</button></div>'
        + '<div id="clColar" hidden><textarea id="clTexto" rows="4" placeholder="Cole aqui o texto copiado do requisitório ou do espelho"></textarea><div class="cl-leitor-acoes"><button type="button" class="btn" id="clLerTexto">Ler o texto colado</button></div></div>'
        + '<div id="clLidos"></div></div>' : '<div class="cl-docs" id="clDocs" style="margin-bottom:10px"></div>')
      + '<div class="cl-filtro" id="clFiltro"></div>'
      + '<div style="overflow-x:auto"><table class="cl-conf"><thead><tr><th>Dado</th><th>Valor</th><th>De onde veio</th><th>Conferi</th></tr></thead><tbody>' + PASSO1.map(function(k){ return linhaHtml(k, ent); }).join('') + '</tbody></table></div>'
      + '<div class="cl-linha-botoes" style="margin-top:10px"><button type="button" class="btn" id="clMarcarLidos">Marcar os lidos do documento como conferidos</button></div>'
      + maisHtml('clMais1', 'Mais detalhes', 'beneficiário, CPF, processo de execução, assunto, meses (RRA), cessão', '<div class="cl-campos">' + PASSO1_MAIS.map(function(k){ return campoHtml(k, ent); }).join('') + '</div>')
      + '</div>';

    var selicBotoes = function(n){ return '<div id="clSelicSt' + n + '"></div><div class="cl-linha-botoes"><button type="button" class="btn btn-sm" data-cl-bcb="' + n + '">Buscar no Banco Central</button><button type="button" class="btn btn-sm" data-cl-calc="' + n + '">Conferir na Calculadora do Cidadão ↗</button></div>'; };
    var p2 = '<div class="cl-passo" data-cl-p="2" hidden><p class="cl-tit">2. Valores e correção</p>'
      + '<p class="cl-expl">A SELIC vale pelo Banco Central (série 11) e é preenchida sozinha com a data do desconto e a data "Atualizar até". A Calculadora do Cidadão fica só para conferir, se quiser (o print não é mais obrigatório).</p>'
      + '<div class="cl-g">Correção pela SELIC</div><div class="cl-campos">' + campoHtml('data_atualizacao', ent) + campoHtml('selic_1', ent, selicBotoes(1)) + '</div>'
      + '<div class="cl-contrato"><span id="clContratoTxt"></span><button type="button" class="btn btn-sm" data-cl-mais="clContrato" aria-expanded="false" aria-controls="clContrato">Mudar</button></div>'
      + '<div id="clContrato" hidden><div class="cl-campos tres" style="margin-top:10px">' + CONTRATO.map(function(k){ return campoHtml(k, ent); }).join('') + '</div></div>'
      + maisHtml('clMais2', 'Mais detalhes', '2º saque, isenção total, principal requisitado, textos por extenso da petição',
          '<div class="cl-g">Se houve 2º saque</div><div class="cl-campos tres">' + campoHtml('parcela2_valor', ent) + campoHtml('parcela2_data', ent) + campoHtml('selic_2', ent, selicBotoes(2)) + '</div>'
          + '<div class="cl-g">Casos especiais</div><div class="cl-campos">' + campoHtml('isencao_total', ent) + PASSO2_ESPECIAL.map(function(k){ return campoHtml(k, ent); }).join('') + '</div>'
          + '<div class="cl-g">Textos que vão para a petição</div><div class="cl-campos tres">' + PASSO2_TEXTOS.map(function(k){ return campoHtml(k, ent); }).join('') + '</div>')
      + '</div>';

    var p3 = '<div class="cl-passo" data-cl-p="3" hidden><p class="cl-tit">3. Resultado e conferência</p><div id="clRes"></div>'
      + maisHtml('clMais3', 'Como chegamos nesse valor', 'a conta passo a passo, como na planilha matriz', '<div id="clConta"></div>') + '</div>';

    document.getElementById('clConteudo').innerHTML =
        '<div class="cl-cab"><h3 id="clTitulo">Cálculo do PSS <span class="cl-selo' + (S.av ? ' nao' : S.atual && S.atual.situacao === 'conferido' ? ' ok' : '') + '">' + esc(sit) + '</span></h3>'
      + '<div class="cl-sub">' + esc(S.ctx.titulo || '') + (S.ctx.titulo ? ' · ' : '') + esc(sitLonga) + '<span class="cl-so-pc">. Fórmulas da planilha matriz do PSS; use só o que está nos documentos</span>.</div>' + passos + '</div>'
      + '<div class="cl-corpo" id="clCorpo">'
      + (erro ? '<div class="cl-erro"><b>Não deu para ler o cálculo salvo:</b> ' + esc(erro) + '</div>' : '')
      + (!S.pode ? '<div class="cl-aviso" style="margin:0 0 10px">Você pode ver o cálculo, mas só o Jurídico salva e confere (permissão "Petições e cálculos").</div>' : '')
      + p1 + p2 + p3 + '</div>'
      + '<div class="cl-pe"><div id="clMsg"></div><div class="cl-num" id="clNum"></div><div class="cl-acoes" id="clAcoes">'
      + '<button type="button" class="btn" id="clVoltar">Fechar</button>'
      + (window.SagaPdf ? '<button type="button" class="btn" id="clPdf" hidden>Resumo em PDF</button>' : '')
      + '<button type="button" class="btn" id="clPlanilhas" hidden title="Abre as planilhas do cálculo (apuração, cumprimento, individualizada, herdeiros e IR-RRA); precisa do cálculo salvo">Planilhas do cálculo ↗</button>'
      + (S.av && S.pode && S.avRow ? '<button type="button" class="btn btn-perigo cl-perigo" style="color:color-mix(in srgb,var(--danger) 78%,var(--text))!important" id="clDescartar">Descartar</button>' : '')
      + '<button type="button" class="btn" id="clSalvar"' + (S.pode ? '' : ' disabled') + '>Salvar rascunho</button>'
      + '<button type="button" class="btn-primary" id="clAvancar">Avançar</button>'
      + (S.av ? '<button type="button" class="btn-primary" id="clVincular" hidden' + (S.pode ? '' : ' disabled') + '>Vincular a uma ficha</button>' : '')
      + '<button type="button" class="btn-primary" id="clConferir" hidden' + (S.pode ? '' : ' disabled') + '>Conferi: salvar no processo</button>'
      + '</div></div>';

    CAMPOS.forEach(function(c){ if(c.k && c.f && c.f !== 'sim'){ var el = document.getElementById('cl_' + c.k); if(el) mascara(el, c.f); } });
    CAMPOS.forEach(function(c){ if(c.k) mostrarOrigem(c.k); });
    /* digitou: o número não veio mais do documento e a marca "Conferi" sai (era de outro número) */
    CAMPOS.forEach(function(c){ if(!c.k) return; var el = document.getElementById('cl_' + c.k); if(!el) return;
      el.addEventListener('input', function(){
        if(S.origem && S.origem[c.k]) delete S.origem[c.k];
        if(S.conf[c.k]){ delete S.conf[c.k]; var ck = document.getElementById('clc_' + c.k); if(ck) ck.checked = false; }
        mostrarOrigem(c.k);
      }); });
    PASSO1.forEach(function(k){ var ck = document.getElementById('clc_' + k); if(ck) ck.addEventListener('change', function(){ if(ck.checked) S.conf[k] = true; else delete S.conf[k]; atualizar(); }); });
    document.getElementById('clMarcarLidos').onclick = function(){
      var n = 0; PASSO1.forEach(function(k){ var el = document.getElementById('cl_' + k); if(S.origem[k] && el && el.value.trim() && !S.conf[k]){ S.conf[k] = true; document.getElementById('clc_' + k).checked = true; n++; } });
      document.getElementById('clMsg').innerHTML = n ? '<div class="cl-ok">' + n + ' número(s) lido(s) do documento marcado(s) como conferido(s). Os lidos da imagem também: confira-os com atenção.</div>' : '<div class="cl-aviso">Nenhum número lido do documento ficou sem a marca.</div>';
      atualizar();
    };
    document.querySelectorAll('#calcModal [data-cl-mais]').forEach(function(b){ b.onclick = function(){
      var alvo = document.getElementById(b.getAttribute('data-cl-mais')), abrirJa = alvo.hidden;
      b.setAttribute('aria-expanded', abrirJa ? 'true' : 'false'); recolher(alvo, !abrirJa); }; });
    document.getElementById('clFiltro').addEventListener('click', function(e){ var b = e.target.closest('[data-cl-filtro]'); if(!b) return; S.filtro = b.getAttribute('data-cl-filtro');
      this.querySelectorAll('.segment').forEach(function(x){ x.classList.toggle('active', x === b); }); aplicarFiltro(); });
    document.querySelectorAll('#calcModal [data-cl-passo]').forEach(function(b){ b.onclick = function(){ irPasso(+b.getAttribute('data-cl-passo')); }; });
    if(S.pode) ligarLeitor();
    /* sem cálculo salvo: já procura e lê sozinho os documentos da pasta (ele só confere) */
    if(S.pode && !S.atual && !S.av) lerDaPasta();
    if(S.av) ligarAvulso();
    document.querySelectorAll('#calcModal .cl-corpo input').forEach(function(i){ i.addEventListener('input', atualizar); i.addEventListener('change', atualizar); });
    document.querySelectorAll('[data-cl-calc]').forEach(function(a){ a.onclick = function(ev){ ev.preventDefault(); var u = linkCalculadora(+a.getAttribute('data-cl-calc'));
      if(!u){ document.getElementById('clMsg').innerHTML = '<div class="cl-aviso">Para abrir a calculadora preencha a data do pagamento (ou a do 2º desconto), a data "Atualizar até" e os valores.</div>'; return; }
      window.open(u, '_blank', 'noopener'); }; });
    document.querySelectorAll('[data-cl-bcb]').forEach(function(a){ a.onclick = function(ev){ ev.preventDefault(); selicBancoCentral(+a.getAttribute('data-cl-bcb'), true); }; });
    document.getElementById('clPlanilhas').onclick = function(){
      if(!S.atual){ document.getElementById('clMsg').innerHTML = '<div class="cl-aviso">Salve o cálculo (rascunho ou conferido) antes: as planilhas são montadas a partir do cálculo salvo.</div>'; return; }
      if(S.av){ window.open('editor_planilha.html?modelo=pss&calculo_avulso=' + encodeURIComponent(S.avRow.id) + versaoArq().replace('?', '&'), '_blank', 'noopener'); return; }
      window.open('editor_planilha.html?modelo=pss&processo=' + encodeURIComponent(S.ctx.processoId) + versaoArq().replace('?', '&'), '_blank', 'noopener');
    };
    document.getElementById('clVoltar').onclick = function(){ if(S.passo > 1) irPasso(S.passo - 1); else fechar(); };
    document.getElementById('clAvancar').onclick = function(){ irPasso(S.passo + 1); };
    document.getElementById('clSalvar').onclick = function(){ salvar(false); };
    document.getElementById('clConferir').onclick = function(){ salvar(true); };
    var bp = document.getElementById('clPdf'); if(bp) bp.onclick = pdf;
    /* SELIC do Banco Central sozinha (opção B, 03/12): quando mudam as datas ou o 2º saque */
    var tSelic = null;
    ['data_pagamento','data_base','data_atualizacao','parcela2_data','parcela2_valor'].forEach(function(k){
      var el = document.getElementById('cl_' + k); if(!el) return;
      el.addEventListener('change', function(){ clearTimeout(tSelic); tSelic = setTimeout(function(){ if(S.pode){ selicBancoCentral(1); selicBancoCentral(2); } }, 400); });
      el.addEventListener('input', function(){ if(!/^\d{2}\/\d{2}\/\d{4}$/.test(el.value.trim()) && k.indexOf('data') === 0) return; clearTimeout(tSelic); tSelic = setTimeout(function(){ if(S.pode){ selicBancoCentral(1); selicBancoCentral(2); } }, 700); });
    });
    irPasso(1, true);
  }
  /* troca de passo: só o conteúdo entra (opacidade e leve subida); respeita "Efeitos de movimento" */
  function irPasso(n, primeira){
    n = Math.max(1, Math.min(3, n)); var antes = S.passo; S.passo = n;
    document.querySelectorAll('#calcModal [data-cl-p]').forEach(function(p){
      var este = +p.getAttribute('data-cl-p') === n; p.hidden = !este;
      if(este && !primeira && antes !== n && !reduzido()){ p.classList.add('entrando'); void p.offsetWidth; requestAnimationFrame(function(){ p.classList.remove('entrando'); }); }
    });
    document.querySelectorAll('#calcModal [data-cl-passo]').forEach(function(b){ var k = +b.getAttribute('data-cl-passo'); b.classList.toggle('active', k === n); b.setAttribute('aria-selected', k === n ? 'true' : 'false'); });
    var corpo = document.getElementById('clCorpo'); if(corpo && !primeira) corpo.scrollTop = 0;
    if(!primeira && antes !== n){ var mg = document.getElementById('clMsg'); if(mg && !mg.querySelector('.cl-erro')) mg.innerHTML = ''; }
    document.getElementById('clVoltar').textContent = n > 1 ? 'Voltar' : 'Fechar';
    document.getElementById('clAvancar').hidden = n === 3;
    document.getElementById('clConferir').hidden = n !== 3 || S.av;
    var bvn = document.getElementById('clVincular'); if(bvn) bvn.hidden = n !== 3;
    var bp = document.getElementById('clPdf'); if(bp) bp.hidden = n !== 3;
    document.getElementById('clPlanilhas').hidden = n !== 3;
    /* passo 2: "Atualizar até" começa em hoje (dia do protocolo) e a SELIC do Banco Central é buscada sozinha */
    if(n === 2 && S.pode){
      var da = document.getElementById('cl_data_atualizacao');
      if(da && !da.value.trim()){ var h = new Date(); da.value = ('0' + h.getDate()).slice(-2) + '/' + ('0' + (h.getMonth() + 1)).slice(-2) + '/' + h.getFullYear(); }
      selicBancoCentral(1); selicBancoCentral(2);
    }
    atualizar();
  }
  function atualizar(){
    if(!document.getElementById('clNum')) return;
    var e = ler(), r = calcular(e), falta = passosFeitos(r);
    document.getElementById('clNum').innerHTML = r.faltando.length ? (r.faltando.length === 1 ? 'Falta 1 dado' : 'Faltam ' + r.faltando.length + ' dados') + '<b>' + esc(reais(r.cumprimento.total) || 'R$ 0,00') + '</b>' : 'Valor a restituir, corrigido<b>' + esc(reais(r.cumprimento.total)) + '</b>';
    document.querySelectorAll('#calcModal [data-cl-passo]').forEach(function(b){
      var k = +b.getAttribute('data-cl-passo'), feito = k < 3 && !falta[k] && k < S.passo;
      b.classList.toggle('feito', feito); b.querySelector('.n').textContent = feito ? '✓' : k;
    });
    var lidos = PASSO1.filter(function(k){ var el = document.getElementById('cl_' + k); return el && el.value.trim(); }), conf = lidos.filter(function(k){ return S.conf[k]; });
    var av = document.getElementById('clAvancar'); if(av) av.textContent = S.passo === 1 ? 'Avançar (' + conf.length + ' de ' + lidos.length + ' conferidos)' : 'Avançar';
    var ct = document.getElementById('clContratoTxt'); if(ct) ct.innerHTML = textoContrato();
    var res = document.getElementById('clRes'); if(res && S.passo === 3) res.innerHTML = resultadoHtml(e, r);
    var conta = document.getElementById('clConta'); if(conta && S.passo === 3) conta.innerHTML = contaHtml(r);
    pintarDocs();
  }

  async function salvar(conferir){
    if(S.av) return salvarAvulso();
    var e = ler(), r = calcular(e), msg = document.getElementById('clMsg');
    if(conferir && r.faltando.length){ msg.innerHTML = '<div class="cl-erro"><b>Não dá para marcar como conferido:</b> falta ' + r.faltando.map(esc).join('; ') + '.</div>'; return; }
    var b1 = document.getElementById('clSalvar'), b2 = document.getElementById('clConferir'); b1.disabled = b2.disabled = true;
    try{
      r.campos_peticao = camposPeticao(e, r);
      var x = await sb().rpc('calculo_salvar', { p_processo_id: S.ctx.processoId, p_entradas: e, p_resultado: r, p_valido: !!r.valido, p_total: r.total_restituir || 0, p_conferir: !!conferir });
      if(x.error) throw x.error;
      if(!S.atual) S.atual = { versao: 1, situacao: conferir ? 'conferido' : 'rascunho' };
      msg.innerHTML = '<div class="cl-ok">' + (conferir ? 'Cálculo conferido e salvo no processo.' : 'Rascunho salvo.') + ' Os valores já entram na petição de PSS deste processo.</div>';
      if(typeof S.ctx.aoSalvar === 'function'){ try{ S.ctx.aoSalvar({ entradas: e, resultado: r }); }catch(z){} }
    }catch(z){ msg.innerHTML = '<div class="cl-erro"><b>Não salvou:</b> ' + esc(z.message || z) + '</div>'; }
    finally{ b1.disabled = b2.disabled = !S.pode; }
  }

  /* ---------------- cálculo SEM FICHA (05/12/2026, Dr. Victor; bloco 565; Modelos > Cálculos) ---------------- */
  var FICHA_ARQ = 'ficha_cliente_padrao_metalico_FINAL.html';
  function cnjFmt(n){ try{ return window.sagaFmt && sagaFmt.cnj ? sagaFmt.cnj(n) : n; }catch(e){ return n; } }
  function erroTxt(x){ return (window.sagaErroBanco ? window.sagaErroBanco(x) : (x && x.message)) || String(x); }
  function faixaAvulso(){
    var a = S.avRow || {}, sa = a.situacao || 'rascunho', dis = S.pode ? '' : ' disabled';
    var h = sa === 'vinculado'
      ? '<div class="cl-av-faixa ok"><div><b>Este cálculo já foi vinculado a um processo.</b> <span>Ele virou uma versão do cálculo do processo: para mudar, abra pela ficha.</span></div>'
        + (a.processo_id ? '<a class="btn btn-sm" href="' + FICHA_ARQ + '?processo_id=' + encodeURIComponent(a.processo_id) + '" target="_blank" rel="noopener">Abrir a ficha ↗</a>' : '') + '</div>'
      : sa === 'descartado'
      ? '<div class="cl-av-faixa"><div><b>Cálculo descartado</b>' + (a.descarte_motivo ? ': ' + esc(a.descarte_motivo) : '') + '. <span>Para mudar ou vincular, recupere em Modelos › Cálculos › Descartados.</span></div></div>'
      : '<div class="cl-av-faixa"><div><b>Este cálculo ainda não está numa ficha.</b> <span>Ele fica em Modelos › Cálculos até você vincular, baixar ou descartar.</span></div>'
        + '<button type="button" class="btn btn-sm" data-cl-vincular' + dis + '>Vincular a uma ficha</button></div>';
    h += '<div class="cl-campos tres cl-av-campos">'
      + '<div class="cl-campo"><label for="clAvTit">Título do cálculo</label><input type="text" id="clAvTit" maxlength="160" value="' + esc(a.titulo || '') + '" placeholder="Ex.: Fulano · PSS"' + dis + '></div>'
      + '<div class="cl-campo"><label for="clAvNome">Nome do cliente (sem CPF)</label><input type="text" id="clAvNome" maxlength="160" value="' + esc(a.cliente_nome || '') + '"' + dis + '></div>'
      + '<div class="cl-campo"><label for="clAvObs">Observação</label><input type="text" id="clAvObs" maxlength="500" value="' + esc(a.observacao || '') + '"' + dis + '></div></div>'
      + '<div id="clAvDocs" class="cl-docs" style="margin:0 0 10px"></div>';
    return h;
  }
  function pintarDocsAvulso(){
    var box = document.getElementById('clAvDocs'); if(!box) return;
    var d = (S.avRow && S.avRow.documentos) || [], novos = S.arquivos || [];
    if(!d.length && !novos.length){ box.innerHTML = ''; return; }
    box.innerHTML = '<b style="font-weight:500">Documentos guardados com o cálculo:</b>'
      + d.map(function(x, i){ return '<button type="button" class="cl-doc" data-cl-avdoc="' + i + '" title="Abrir o documento">' + esc(x.nome || 'documento') + ' ↗</button>'; }).join('')
      + novos.map(function(f){ return '<span class="cl-doc" title="Vai ser guardado ao salvar">' + esc(f.name) + ' · ao salvar</span>'; }).join('');
    box.querySelectorAll('[data-cl-avdoc]').forEach(function(b){ b.onclick = async function(){
      var x = d[+b.getAttribute('data-cl-avdoc')]; if(!x) return;
      var u = await sb().storage.from('calculos-avulsos').createSignedUrl(x.caminho, 300);
      if(u.error){ document.getElementById('clMsg').innerHTML = '<div class="cl-erro"><b>Não abriu o documento:</b> ' + esc(erroTxt(u.error)) + '</div>'; return; }
      window.open(u.data.signedUrl, '_blank', 'noopener');
    }; });
  }
  function ligarAvulso(){
    document.querySelectorAll('#calcModal [data-cl-vincular]').forEach(function(b){ b.onclick = vincular; });
    var bv = document.getElementById('clVincular'); if(bv) bv.onclick = vincular;
    var bd = document.getElementById('clDescartar'); if(bd) bd.onclick = descartar;
    pintarDocsAvulso();
    var t = document.getElementById('clAvTit'), n = document.getElementById('clAvNome');
    if(t && n && !S.avRow){ n.addEventListener('input', function(){ if(!t.dataset.mexeu) t.value = n.value; }); t.addEventListener('input', function(){ t.dataset.mexeu = '1'; }); }
  }
  function valorDe(id){ var el = document.getElementById(id); return el ? el.value.trim() : ''; }
  function nomeSeguro(n){ return String(n || 'documento').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9._-]+/g, '_').slice(-90); }
  function uid(){ return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2); }
  async function salvarAvulso(silencioso){
    var e = ler(), r = calcular(e), msg = document.getElementById('clMsg');
    var tit = valorDe('clAvTit'), nome = valorDe('clAvNome'), obs = valorDe('clAvObs');
    if(!tit && !nome){ msg.innerHTML = '<div class="cl-aviso">Escreva o título ou o nome do cliente (no alto do passo 1) antes de salvar.</div>'; irPasso(1); return false; }
    var b1 = document.getElementById('clSalvar'); b1.disabled = true;
    try{
      r.campos_peticao = camposPeticao(e, r);
      var id = S.avRow && S.avRow.id;
      var x = await sb().rpc('calculo_avulso_salvar', { p_id: id || null, p_titulo: tit, p_cliente_nome: nome, p_observacao: obs, p_entradas: e, p_resultado: r,
        p_valido: !!r.valido, p_total: r.total_restituir || 0, p_documentos: null, p_versao_base: S.avRow ? S.avRow.versao : null });
      if(x.error) throw x.error;
      id = x.data.id; var ver = x.data.versao;
      var docs = ((S.avRow && S.avRow.documentos) || []).slice(), falhas = [], subiu = 0, ficam = [];
      for(var i = 0; i < S.arquivos.length; i++){
        var f = S.arquivos[i], cam = id + '/' + uid() + '_' + nomeSeguro(f.name);
        var up = await sb().storage.from('calculos-avulsos').upload(cam, f, { contentType: f.type || 'application/octet-stream' });
        if(up.error){ falhas.push(f.name + ' (' + erroTxt(up.error) + ')'); ficam.push(f); continue; }
        docs.push({ caminho: cam, nome: f.name, tamanho: f.size, tipo: f.type || '' }); subiu++;
      }
      S.arquivos = ficam;
      if(subiu){ var x2 = await sb().rpc('calculo_avulso_salvar', { p_id: id, p_titulo: tit, p_cliente_nome: nome, p_observacao: obs, p_entradas: e, p_resultado: r,
        p_valido: !!r.valido, p_total: r.total_restituir || 0, p_documentos: docs, p_versao_base: ver }); if(x2.error) throw x2.error; ver = x2.data.versao; }
      var rl = await sb().from('calculos_avulsos').select('*').eq('id', id).maybeSingle();
      S.avRow = (!rl.error && rl.data) || Object.assign({}, S.avRow || {}, { id: id, versao: ver, documentos: docs, situacao: 'rascunho' });
      S.atual = S.avRow;
      var selo = document.querySelector('#clTitulo .cl-selo'); if(selo) selo.textContent = 'Sem ficha · rascunho · versão ' + S.avRow.versao;
      if(!document.getElementById('clDescartar')){ var bs = document.getElementById('clSalvar'); if(bs){ bs.insertAdjacentHTML('beforebegin', '<button type="button" class="btn btn-perigo cl-perigo" style="color:color-mix(in srgb,var(--danger) 78%,var(--text))!important" id="clDescartar">Descartar</button>'); document.getElementById('clDescartar').onclick = descartar; } }
      pintarDocsAvulso();
      if(!silencioso) msg.innerHTML = '<div class="cl-ok">Rascunho salvo em Modelos › Cálculos (versão ' + S.avRow.versao + ').' + (subiu ? ' ' + subiu + ' documento(s) guardado(s) com o cálculo.' : '') + '</div>'
        + (falhas.length ? '<div class="cl-erro"><b>Não guardei:</b> ' + esc(falhas.join('; ')) + '. Eles ficam na lista e vão de novo no próximo salvar.</div>' : '');
      if(typeof S.ctx.aoMudar === 'function'){ try{ S.ctx.aoMudar(); }catch(z){} }
      return true;
    }catch(z){ msg.innerHTML = '<div class="cl-erro"><b>Não salvou:</b> ' + esc(erroTxt(z)) + '</div>'; return false; }
    finally{ b1.disabled = !S.pode; }
  }
  function descartar(){
    var msg = document.getElementById('clMsg');
    if(!S.avRow){ fechar(); return; }
    msg.innerHTML = '<div class="cl-aviso cl-confirma"><b>Descartar este cálculo?</b> Ele sai da lista e dá para recuperar em "Descartados". Só o administrador apaga de vez.'
      + '<div class="cl-linha-botoes"><input type="text" id="clDescMotivo" maxlength="300" placeholder="Motivo (opcional)"><button type="button" class="btn btn-perigo cl-perigo" style="color:color-mix(in srgb,var(--danger) 78%,var(--text))!important" id="clDescSim">Descartar</button><button type="button" class="btn" id="clDescNao">Cancelar</button></div></div>';
    document.getElementById('clDescNao').onclick = function(){ msg.innerHTML = ''; };
    document.getElementById('clDescSim').onclick = async function(){
      this.disabled = true;
      var x = await sb().rpc('calculo_avulso_situacao', { p_id: S.avRow.id, p_acao: 'descartar', p_motivo: valorDe('clDescMotivo') });
      if(x.error){ msg.innerHTML = '<div class="cl-erro"><b>Não descartou:</b> ' + esc(erroTxt(x.error)) + '</div>'; return; }
      if(window.showToast) try{ showToast('Cálculo descartado. Dá para recuperar em Modelos › Cálculos › Descartados.', 'info'); }catch(z){}
      fechar(); if(typeof S.ctx.aoMudar === 'function'){ try{ S.ctx.aoMudar(); }catch(z){} }
    };
  }
  async function meuId(){
    if(S.eu) return S.eu;
    try{ if(window.sagaPerfil){ var p = await window.sagaPerfil(); if(p && p.id) return (S.eu = p.id); } }catch(e){}
    var s = await sb().auth.getSession(), u = s && s.data && s.data.session && s.data.session.user;
    var r = await sb().from('usuarios').select('id').eq('auth_user_id', u && u.id).maybeSingle();
    if(r.error || !r.data) throw new Error('não achei o seu cadastro de usuário'); return (S.eu = r.data.id);
  }
  /* copia os documentos guardados com o cálculo para a pasta "Documentos probatórios > tese" do processo (o original fica) */
  async function copiarDocs(res){
    var docs = res.documentos || [], ok = 0, falhas = [];
    if(!docs.length) return { ok: 0, falhas: [] };
    var eu = await meuId();
    for(var i = 0; i < docs.length; i++){
      var d = docs[i];
      try{
        var dl = await sb().storage.from('calculos-avulsos').download(d.caminho); if(dl.error) throw dl.error;
        var cam = res.processo_id + '/' + uid() + '_' + nomeSeguro(d.nome);
        var up = await sb().storage.from('documentos-clientes').upload(cam, dl.data, { contentType: d.tipo || 'application/octet-stream' }); if(up.error) throw up.error;
        var ext = ((d.nome || '').match(/\.([a-z0-9]+)$/i) || [])[1];
        var ins = await sb().from('documentos').insert({ processo_id: res.processo_id, pessoa_id: res.pessoa_id, usuario_id: eu, nome_arquivo: d.nome || 'documento', caminho_storage: cam,
          tipo_documento: ext ? ext.toLowerCase() : null, tamanho_bytes: d.tamanho || null, pasta_id: res.pasta_id || null, visivel_portal_cliente: false, excluido_logico: false });
        if(ins.error){ await sb().storage.from('documentos-clientes').remove([cam]); throw ins.error; }
        ok++;
      }catch(e){ falhas.push((d.nome || 'documento') + ' (' + erroTxt(e) + ')'); }
    }
    return { ok: ok, falhas: falhas };
  }
  function vincular(){
    if(!S.pode) return;
    var fundo = document.getElementById('calcVinc');
    if(!fundo){ fundo = document.createElement('div'); fundo.id = 'calcVinc'; document.body.appendChild(fundo); }
    var e = ler(), r = calcular(e), tot = reais(r.cumprimento.total) || 'R$ 0,00';
    fundo.innerHTML = '<div class="cv-caixa" role="dialog" aria-modal="true" aria-labelledby="cvTit"><h3 id="cvTit">Vincular a uma ficha</h3>'
      + '<div class="cl-sub">' + esc(valorDe('clAvTit') || valorDe('clAvNome') || 'Cálculo sem ficha') + ' · ' + esc(tot) + ' (rascunho)</div>'
      + '<label for="cvBusca" class="cv-rot">Nome, CPF (com ou sem pontos), código VMM ou número do processo</label><input type="text" id="cvBusca" autocomplete="off" placeholder="Digite pelo menos 3 letras">'
      + '<div id="cvRes" class="cv-res"></div><div id="cvInfo"></div>'
      + '<div class="cv-pe"><button type="button" class="btn" id="cvCancelar">Cancelar</button><button type="button" class="btn-primary" id="cvOk" disabled>Vincular</button></div></div>';
    fundo.classList.toggle('sem-movimento', reduzido());
    requestAnimationFrame(function(){ fundo.classList.add('aberto'); });
    var inp = document.getElementById('cvBusca'), res = document.getElementById('cvRes'), info = document.getElementById('cvInfo'), ok = document.getElementById('cvOk'), esc1 = null, tm = null, vez = 0;
    function sair(){ fundo.classList.remove('aberto'); }
    document.getElementById('cvCancelar').onclick = sair;
    inp.addEventListener('input', function(){
      clearTimeout(tm); var termo = inp.value.trim(); esc1 = null; ok.disabled = true; info.innerHTML = '';
      if(termo.length < 3){ res.innerHTML = ''; return; }
      tm = setTimeout(async function(){
        var minha = ++vez; res.innerHTML = '<div class="cl-sub">Procurando…</div>';
        var q = await sb().rpc('peticao_clientes_juridico', { p_busca: termo }); if(minha !== vez) return;
        if(q.error){ res.innerHTML = '<div class="cl-erro"><b>Não deu para buscar:</b> ' + esc(erroTxt(q.error)) + '</div>'; return; }
        var l = q.data || [];
        if(!l.length){ res.innerHTML = '<div class="cl-sub">Nenhum cliente do Jurídico com esse termo.</div>'; return; }
        res.innerHTML = l.map(function(c){ return (c.processos || []).map(function(p){
          return '<button type="button" class="cv-op" data-cv-proc="' + esc(p.id) + '" data-cv-cod="' + esc(p.codigo || '') + '"><b>' + esc(c.nome) + '</b>' + (c.codigo ? ' <span class="cl-sub">' + esc(c.codigo) + '</span>' : '')
            + '<span class="cl-sub">' + esc(p.codigo || 'sem código') + ' · ' + esc(p.tese || 'sem tese') + ' · ' + (p.numero ? esc(cnjFmt(p.numero)) : 'sem número') + '</span></button>'; }).join(''); }).join('');
        res.querySelectorAll('[data-cv-proc]').forEach(function(b){ b.onclick = async function(){
          res.querySelectorAll('.cv-op').forEach(function(x){ x.classList.toggle('active', x === b); });
          esc1 = { id: b.getAttribute('data-cv-proc'), codigo: b.getAttribute('data-cv-cod') }; ok.disabled = true;
          info.innerHTML = '<div class="cl-sub">Conferindo o cálculo deste processo…</div>';
          var c = await sb().rpc('calculo_do_processo', { p_processo_id: esc1.id });
          if(c.error){ info.innerHTML = '<div class="cl-erro"><b>Não consegui ler o cálculo deste processo:</b> ' + esc(erroTxt(c.error)) + '</div>'; return; }
          var at = c.data && c.data.atual, prox = ((c.data && c.data.versoes) || 0) + 1, cod = esc1.codigo || 'processo';
          var dif = at ? Number(r.cumprimento.total || 0) - Number(at.total_restituir || 0) : 0;
          var nd = ((S.avRow && S.avRow.documentos) || []).length + (S.arquivos || []).length;
          info.innerHTML = '<div class="cl-av-faixa az"><div><b>O que vai acontecer</b><ul>'
            + '<li>O cálculo vira a <b>versão ' + prox + '</b> do cálculo do ' + esc(cod) + (at ? ' (a versão ' + at.versao + ' continua guardada)' : '') + '.</li>'
            + '<li>Entra como <b>rascunho</b>: o "Conferi" continua sendo feito no processo.</li>'
            + (nd ? '<li>' + nd + ' documento(s) vão para a pasta do cliente <b>Documentos probatórios</b> deste processo.</li>' : '')
            + '<li>Em Modelos › Cálculos ele passa para "Vinculados".</li></ul></div></div>'
            + (at ? '<div class="cl-aviso">O cálculo atual do processo (versão ' + at.versao + ', ' + (at.situacao === 'conferido' ? 'conferido' : 'rascunho') + ') dá <b>' + esc(reais(at.total_restituir) || 'R$ 0,00') + '</b>'
              + (Math.abs(dif) >= 0.01 ? ' (diferença de ' + esc(reais(Math.abs(dif))) + ')' : ' (mesmo valor)') + '. Vincular não apaga nada.</div>' : '');
          ok.disabled = false; ok.textContent = 'Vincular ao ' + cod;
        }; });
      }, 350);
    });
    ok.onclick = async function(){
      if(!esc1) return; ok.disabled = true; ok.textContent = 'Vinculando…';
      try{
        if(!(await salvarAvulso(true))) throw new Error(document.getElementById('clMsg').textContent || 'não salvou o cálculo antes de vincular');
        var x = await sb().rpc('calculo_avulso_vincular', { p_id: S.avRow.id, p_processo_id: esc1.id }); if(x.error) throw x.error;
        var cp = await copiarDocs(x.data);
        S.avRow.situacao = 'vinculado'; S.avRow.processo_id = esc1.id; S.pode = false;
        fundo.querySelector('.cv-caixa').innerHTML = '<h3>Vinculado</h3><div class="cl-ok" style="font-size:13.5px">O cálculo agora é a versão ' + esc(String(x.data.versao)) + ' do cálculo do ' + esc(x.data.codigo || 'processo') + ' (rascunho).'
          + (cp.ok ? ' ' + cp.ok + ' documento(s) copiado(s) para Documentos probatórios.' : '') + '</div>'
          + (cp.falhas.length ? '<div class="cl-erro"><b>Documento que não foi para a pasta:</b> ' + esc(cp.falhas.join('; ')) + '. O cálculo foi vinculado; o documento continua guardado em Modelos › Cálculos: abra ele lá e guarde na ficha à mão.</div>' : '')
          + (x.data.pasta_id ? '' : (cp.ok ? '<div class="cl-aviso">Não achei a pasta "Documentos probatórios" deste processo: os documentos ficaram soltos na ficha.</div>' : ''))
          + '<div class="cv-pe"><button type="button" class="btn" id="cvFechar">Fechar</button><a class="btn-primary" href="' + FICHA_ARQ + '?processo_id=' + encodeURIComponent(x.data.processo_id) + '" target="_blank" rel="noopener">Abrir a ficha ↗</a></div>';
        document.getElementById('cvFechar').onclick = function(){ sair(); fechar(); };
        if(typeof S.ctx.aoMudar === 'function'){ try{ S.ctx.aoMudar(); }catch(z){} }
      }catch(z){ info.insertAdjacentHTML('beforeend', '<div class="cl-erro"><b>Não vinculou:</b> ' + esc(erroTxt(z)) + '</div>'); ok.disabled = false; ok.textContent = 'Tentar de novo'; }
    };
    setTimeout(function(){ try{ inp.focus(); }catch(e){} }, 80);
  }

  /* Resumo em PDF: SÓ PARA USO INTERNO (Dr. Victor, 03/12/2026). O que vai para os autos é a planilha do cumprimento
     (Planilhas do cálculo, saga_calculos_planilhas.js). Mesmo conteúdo da tela: os 3 números, a conferência, os dados
     usados com a origem e a conta passo a passo. Sem CPF. */
  function pdf(){
    var e = ler(), r = calcular(e), c = r.cumprimento, t = r.tese;
    var sit = S.atual ? (S.atual.situacao === 'conferido' ? 'Conferido (versão ' + S.atual.versao + ')' : 'Rascunho (versão ' + S.atual.versao + ')') : 'Não salvo';
    var veredito = r.valido ? 'Tem direito: há valor a restituir' : (r.faltando.length ? 'Faltam dados para concluir' : 'Sem valor a restituir com estes dados');
    var html = '<div class="alerta" style="margin-bottom:8px">Uso interno do escritório. Não juntar aos autos: para os autos use a planilha do cumprimento (Planilhas do cálculo).</div>'
      + '<p style="margin:0 0 8px"><b>' + esc(veredito) + '</b> · ' + esc(sit) + (e.prc ? ' · ' + esc(e.prc) : '') + (e.data_atualizacao ? ' · atualizado até ' + esc(e.data_atualizacao) : '') + '</p>'
      + '<div class="kpis"><div class="forte"><span>Valor a restituir, corrigido</span><b>' + esc(reais(c.total) || 'R$ 0,00') + '</b></div>'
      + '<div><span>Base (antes da SELIC)</span><b>' + esc(reais(t.base_total)) + '</b></div>'
      + '<div><span>Honorários contratuais (' + esc(pct(c.pct_contratuais, 1)) + ')</span><b>' + esc(reais(c.honorarios_contratuais)) + '</b></div>'
      + '<div><span>Fica para o cliente</span><b>' + esc(reais(c.valor_autor)) + '</b></div></div>'
      + '<div class="secao">Conferência</div><table class="tab"><tbody>' + itensConferencia(e, r).map(function(i){ return '<tr><td style="width:18px" class="c">' + (i.f ? '!' : '✓') + '</td><td>' + esc(i.t) + '</td></tr>'; }).join('') + '</tbody></table>'
      + '<div class="secao">Dados usados</div><table class="tab"><thead><tr><th>Dado</th><th class="num">Valor</th><th>De onde veio</th><th class="c">Conferido</th></tr></thead><tbody>'
      + PASSO1.concat(['data_atualizacao', 'selic_1', 'parcela2_valor', 'parcela2_data', 'selic_2', 'valor_isencao']).filter(function(k){ return e[k] != null && e[k] !== ''; }).map(function(k){
          var cd = campoDef(k), o = (S.origem || {})[k];
          return '<tr><td>' + esc(cd.r) + '</td><td class="num">' + esc(cd.f === 'reais' ? reais(e[k]) : cd.f === 'pct' ? pct(e[k], 6) : valorCampo(cd, e[k])) + '</td><td>' + (o ? esc(origemTxt(o)) + (o.trecho ? '<br><i style="color:#5f6f86">“' + esc(String(o.trecho).slice(0, 120)) + '”</i>' : '') : 'Digitado') + '</td><td class="c">' + (PASSO1.indexOf(k) >= 0 ? ((S.conf || {})[k] ? 'sim' : 'não') : '') + '</td></tr>'; }).join('')
      + '</tbody></table>'
      + '<div class="secao">Como chegamos nesse valor</div><table class="tab"><tbody>' + contaLinhas(r).map(function(l){
          return '<tr' + (l[2] === 'total' ? ' class="total"' : '') + '><td' + (l[2] === 'sub' ? ' style="padding-left:14px"' : '') + '>' + esc(l[0]) + '</td><td class="num">' + esc(l[1]) + '</td></tr>'; }).join('') + '</tbody></table>'
      + '<p style="margin-top:8px;color:#5f6f86;font-size:7.5pt">Fórmulas da planilha matriz do PSS. SELIC pelo Banco Central (série 11, SELIC diária acumulada).</p>';
    window.SagaPdf.imprimir({ titulo: 'Cálculo do PSS · resumo interno', subtitulo: S.ctx.titulo || '', arquivo: 'Calculo_PSS_resumo_interno', paginas: [html] });
  }

  return { abrir: abrir, calcular: calcular, camposPeticao: camposPeticao, lerTexto: lerTexto, vincular: function(){ if(S.av && S.avRow && S.pode) vincular(); } };
})();
