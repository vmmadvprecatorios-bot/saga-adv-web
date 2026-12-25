/* SAGA · Pacote de contratação pela ficha (24/12/2026, Dr. Victor: "Pode construir assim"; bloco 663)
   - Na ficha, cada processo tem "Gerar contrato", ao lado de "Fazer petição": rol de documentos, contrato de honorários,
     procuração e, quando há herdeiros, a declaração de herdeiros; na ANCREF também ficha de filiação, termo de autorização
     e declaração de ciência (esta fica de fora, com aviso, enquanto o texto não estiver guardado).
   - Mesmo desenho das skills contrato-vmm, contrato-sarmento e contrato-ancref (quadro do contratante, cláusulas, tabelas),
     montado aqui no navegador sobre o papel timbrado guardado no SAGA (SagaTimbrado.listar/arquivo + PizZip).
   - Os TEXTOS (cláusulas, poderes, formas de pagamento, objeto por tese) ficam SÓ no banco (contratos_textos, com versões):
     o repositório é público. Lidos pela contrato_textos(); só o administrador muda (contrato_textos_salvar).
   - Dados da ficha pela contrato_dados (SECURITY INVOKER); o que faltar sai DESTACADO em amarelo no Word.
   - Timbrado: VMM (padrão), Sarmento quando o cliente veio do parceiro SCS, ANCREF só quando o Dr. Victor pedir (confirmação).
   - Guardar: Documentos processuais > tese do processo (contrato_pasta) e Registro de atividades (contrato_registrar).
   - Quem usa: permissão contratos.gerar (Jurídico, Captação) e o administrador.
   - Formato (etapa 2, 24/12): Word, PDF ou os dois. O PDF é o MESMO Word convertido aqui no navegador (SagaWordPdf, sem o
     cabeçalho/rodapé do Word) e desenhado por cima do FUNDO em PDF do timbrado (timbrados.fundo_pdf), com o número da página
     como nas petições (config.fundo.pagina_numero). Nada sai do navegador além do que se guarda na ficha.
   - Conector (bloco 664, 25/12): a ferramenta contrato_da_ficha (conector_contrato) só consulta e devolve o link
     ficha...?pessoa_id=...&processo_id=...&contrato=1, que abre esta janela sozinha (a marca sai do endereço).
   Uso: SagaContratos.botaoHtml(processo) + SagaContratos.ligar(raiz, {sb, processoId, pessoaId, teseId, aoGuardar})
        SagaContratos.abrir({sb, processoId, pessoaId, teseId, aoGuardar}); SagaContratos.textos() (só o administrador) */
window.SagaContratos = (function(){
  'use strict';
  var BUCKET = 'documentos-clientes';
  var VERSAO = (function(){ var c = document.currentScript, m = c && /[?&]v=(\d+)/.exec(c.src); return m ? m[1] : ''; })();
  var S = { pode: null, admin: false, T: null, versao: null, timbrados: null, ctx: null, dados: null, pessoas: [] };

  function esc(v){ return window.sagaEsc ? window.sagaEsc(v) : String(v == null ? '' : v).replace(/[&<>"'`]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;', '`':'&#96;' }[c]; }); }
  function sb(){ return (S.ctx && S.ctx.sb) || window._sb; }
  function erroTxt(e){ return (window.sagaErroBanco ? window.sagaErroBanco(e) : (e && e.message)) || String(e); }
  function reduzido(){ try{ return localStorage.getItem('saga-movimento') === 'reduzido'; }catch(e){ return false; } }
  function toast(m, t){ if(typeof window.showToast === 'function') window.showToast(m, t || 'info'); }

  /* ---------------- permissão ---------------- */
  async function podeGerar(){
    if(S.pode !== null) return S.pode;
    try{ var r = await window._sb.rpc('contrato_pode'); S.pode = !r.error && r.data === true; }catch(e){ S.pode = false; }
    return S.pode;
  }

  /* ---------------- números por extenso ---------------- */
  var UN = ['zero','um','dois','três','quatro','cinco','seis','sete','oito','nove','dez','onze','doze','treze','quatorze','quinze','dezesseis','dezessete','dezoito','dezenove'];
  var DZ = ['','','vinte','trinta','quarenta','cinquenta','sessenta','setenta','oitenta','noventa'];
  var CT = ['','cento','duzentos','trezentos','quatrocentos','quinhentos','seiscentos','setecentos','oitocentos','novecentos'];
  function ate999(n){
    if(n === 0) return '';
    if(n === 100) return 'cem';
    var c = Math.floor(n / 100), r = n % 100, p = [];
    if(c) p.push(CT[c]);
    if(r){ if(r < 20) p.push(UN[r]); else { var d = Math.floor(r / 10), u = r % 10; p.push(DZ[d] + (u ? ' e ' + UN[u] : '')); } }
    return p.join(' e ');
  }
  function inteiro(n){ n = Math.floor(n); if(n === 0) return 'zero'; if(n < 1000) return ate999(n); var m = Math.floor(n / 1000), r = n % 1000; return (m === 1 ? 'mil' : ate999(m) + ' mil') + (r ? (r < 100 || r % 100 === 0 ? ' e ' : ' ') + ate999(r) : ''); }
  /* "11,4" -> "onze inteiros e quatro décimos por cento"; "25" -> "vinte e cinco por cento" */
  function pctExtenso(txt){
    var m = String(txt || '').replace('%', '').trim().match(/^(\d+)(?:,(\d{1,2}))?$/);
    if(!m) return '';
    var i = parseInt(m[1], 10), d = (m[2] || '').replace(/0+$/, '');
    if(!d) return inteiro(i) + ' por cento';
    var dn = parseInt(d, 10), dt = d.length === 1 ? (dn === 1 ? 'décimo' : 'décimos') : (dn === 1 ? 'centésimo' : 'centésimos');
    return (i ? inteiro(i) + (i === 1 ? ' inteiro' : ' inteiros') + ' e ' : '') + inteiro(dn) + ' ' + dt + ' por cento';
  }
  function pctNum(txt){ var v = parseFloat(String(txt || '').replace('%', '').replace(',', '.')); return isNaN(v) ? null : v; }
  function pctTxt(n){ if(n == null || isNaN(n)) return ''; return String(Math.round(n * 100) / 100).replace('.', ','); }
  function mascaraPct(v){ v = String(v || '').replace(/[^\d,.]/g, '').replace('.', ','); var p = v.split(','); return p[0].slice(0, 3) + (p.length > 1 ? ',' + p.slice(1).join('').slice(0, 2) : ''); }
  var MESES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  function hojeISO(){ var d = new Date(Date.now() - 3 * 3600 * 1000); return d.toISOString().slice(0, 10); }
  function dataBr(iso){ var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? m[3] + '/' + m[2] + '/' + m[1] : String(iso || ''); }
  function nomeForma(T, id){ var f = (T.formas || []).filter(function(x){ return x.id === id; })[0]; return f ? f.nome : ''; }
  function padraoDoProcesso(T, pr){
    var P = T.padroes; if(!P) return null;
    var sig = String(pr.tese_sigla || '').toUpperCase();
    return (P.por_sigla || {})[sig] || P.outro || null;
  }
  function padReparticao(T, ch, pctV){
    var R = T.reparticoes || {}, k = String(pctNum(pctV));
    return R[ch + ':' + k] || R[k] || null;
  }
  function hojeExtenso(){ var d = new Date(); return d.getDate() + ' de ' + MESES[d.getMonth()] + ' de ' + d.getFullYear(); }
  function cpfFmt(c){ var d = String(c || '').replace(/\D/g, ''); return d.length === 11 ? d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : (c || ''); }
  function cepFmt(c){ var d = String(c || '').replace(/\D/g, ''); return d.length === 8 ? d.replace(/(\d{5})(\d{3})/, '$1-$2') : (c || ''); }

  /* ---------------- montagem do Word (mesmo desenho do GERADOR-CONTRATO das skills) ---------------- */
  var W = 8554, CINZA = 'F2F2F2', LINHA = 'D9D9D9', AZUL = '0A2F41';
  var NOME = '<w:b/><w:bCs/><w:i/><w:iCs/><w:smallCaps/>', NEG = '<w:b/><w:bCs/>', ITA = '<w:i/><w:iCs/>';
  var PQ = '<w:sz w:val="22"/><w:szCs w:val="22"/>', KN = '<w:keepNext/>', IND0 = '<w:ind w:left="0" w:firstLine="0"/>';
  var AMARELO = '<w:highlight w:val="yellow"/>';
  var ORD = ['Primeira','Segunda','Terceira','Quarta','Quinta','Sexta','Sétima','Oitava','Nona','Décima','Décima Primeira','Décima Segunda','Décima Terceira','Décima Quarta','Décima Quinta','Décima Sexta','Décima Sétima','Décima Oitava','Décima Nona','Vigésima'];
  var EXTRAS = ['Quinto','Sexto','Sétimo','Oitavo','Nono','Décimo'];
  var LINHA_RE = /(\{linha:\d+\})/;
  var avisos = [];

  function xesc(t){ return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function limpar(t){
    t = String(t == null ? '' : t);
    if(/[\u2014\u2013]/.test(t)){ avisos.push('Travessão trocado por vírgula em: ' + t.slice(0, 60)); t = t.replace(/ *[\u2014\u2013] */g, ', '); }
    return t.replace(/_{3,}/g, function(m){ return '{linha:' + m.length + '}'; });
  }
  function run(t, rpr){ return '<w:r>' + (rpr ? '<w:rPr>' + rpr + '</w:rPr>' : '') + '<w:t xml:space="preserve">' + xesc(t) + '</w:t></w:r>'; }
  function trecho(texto, rpr){
    return texto.split(LINHA_RE).filter(Boolean).map(function(p){ var m = p.match(/^\{linha:(\d+)\}$/); return m ? run(new Array(+m[1] + 1).join('_'), rpr) : run(p, rpr); }).join('');
  }
  /* **nome** = negrito, itálico e versalete; __negrito__; ##itálico##; {linha:N} = linha de preencher; ⟦falta⟧ = destaque amarelo */
  function inline(texto, extra){
    extra = extra || '';
    return limpar(texto).split(/(\{linha:\d+\}|\u27e6.+?\u27e7|\*\*.+?\*\*|__.+?__|##.+?##)/).filter(Boolean).map(function(p){
      if(p.charAt(0) === '\u27e6') return inline(p.slice(1, -1), extra + AMARELO);
      if(p.slice(0, 2) === '**') return trecho(p.slice(2, -2), NOME + extra);
      if(p.slice(0, 2) === '__') return inline(p.slice(2, -2), NEG + extra);
      if(p.slice(0, 2) === '##') return trecho(p.slice(2, -2), ITA + extra);
      return trecho(p, extra);
    }).join('');
  }
  function par(conteudo, ppr, estilo){ return '<w:p><w:pPr><w:pStyle w:val="' + (estilo || 'corpopetio') + '"/>' + (ppr || '') + '</w:pPr>' + (conteudo || '') + '</w:p>'; }
  function alinhar(t){ return /_{25,}|\{linha:(2[5-9]|[3-9]\d)\}/.test(String(t)) ? 'left' : 'both'; }
  function P(texto, o){ o = o || {}; var jc = o.jc || alinhar(texto); return par(inline(texto, o.extra), (o.kn ? KN : '') + (o.ind || IND0) + '<w:jc w:val="' + jc + '"/>'); }
  function branco(n, kn){ var s = ''; for(var i = 0; i < (n || 1); i++) s += par('', (kn ? KN : '') + IND0); return s; }
  function titulo(t){ return par(run(limpar(t), NOME + '<w:u w:val="single"/><w:sz w:val="26"/><w:szCs w:val="26"/>'), KN + IND0 + '<w:jc w:val="center"/>') + branco(2); }
  function rotulo(t){ return par(run(limpar(t), NOME), KN + IND0); }
  /* linhas: [[ [xml, fundo|null, colunas], ... ], ...] */
  function tabela(linhas, larg){
    var grid = larg.map(function(w){ return '<w:gridCol w:w="' + w + '"/>'; }).join('');
    var bd = ['top','left','bottom','right','insideH','insideV'].map(function(s){ return '<w:' + s + ' w:val="single" w:sz="4" w:space="0" w:color="' + LINHA + '"/>'; }).join('');
    var tot = larg.reduce(function(a, b){ return a + b; }, 0);
    var out = '<w:tbl><w:tblPr><w:tblW w:w="' + tot + '" w:type="dxa"/><w:tblBorders>' + bd + '</w:tblBorders><w:tblLayout w:type="fixed"/>'
      + '<w:tblCellMar><w:top w:w="50" w:type="dxa"/><w:left w:w="110" w:type="dxa"/><w:bottom w:w="50" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>' + grid + '</w:tblGrid>';
    linhas.forEach(function(lin){
      out += '<w:tr><w:trPr><w:cantSplit/></w:trPr>';
      var k = 0;
      lin.forEach(function(c){
        var span = c[2] || 1, w = larg.slice(k, k + span).reduce(function(a, b){ return a + b; }, 0); k += span;
        out += '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>' + (span > 1 ? '<w:gridSpan w:val="' + span + '"/>' : '')
          + (c[1] ? '<w:shd w:val="clear" w:color="auto" w:fill="' + c[1] + '"/>' : '') + '<w:vAlign w:val="center"/></w:tcPr>' + c[0] + '</w:tc>';
      });
      out += '</w:tr>';
    });
    return out + '</w:tbl>';
  }
  function cel(t, rpr, jc){ return par(inline(t, (rpr || '') + PQ), IND0 + '<w:jc w:val="' + (jc || 'left') + '"/>'); }
  var FALTA = '\u27e6{linha:18}\u27e7';
  /* quadro de qualificação; campo vazio sai como linha de preencher DESTACADA (o que falta na ficha) */
  function ficha(d, contar){
    d = d || {};
    var c = function(rot, chave){
      var v = d[chave];
      if(!v && contar) contar.n++;
      return par((rot ? run(rot + ' ', NOME + PQ) : '') + inline(v ? String(v) : FALTA, PQ), IND0);
    };
    var campos = [[['Nome:', 'nome', 2]], [['Nacionalidade:', 'nacionalidade', 1], ['Data de nasc.:', 'nascimento', 1]],
      [['Estado civil:', 'estado_civil', 1], ['Profissão:', 'profissao', 1]], [['CPF:', 'cpf', 1], ['RG:', 'rg', 1]],
      [['End.:', 'endereco', 2]], [['Bairro:', 'bairro', 1], ['Cidade/UF:', 'cidade_uf', 1]], [['Tel.:', 'telefone', 1], ['E-mail:', 'email', 1]]];
    return tabela(campos.map(function(lin, i){ return lin.map(function(x){ return [c(x[0], x[1]), i % 2 ? CINZA : null, x[2]]; }); }), [Math.floor(W / 2), W - Math.floor(W / 2)]);
  }
  function fichas(lista, contar){ return lista.map(function(d){ return ficha(d, contar); }).join(branco()); }
  function localData(spec){
    if(spec.localData) return P(spec.localData, { jc: 'left', kn: true });
    return par(run('Local: ', NOME) + run(new Array(23).join('_')) + run(', Data: ', NOME) + run(new Array(21).join('_')), KN + IND0);
  }
  function assinatura(leg, n){
    var s = '';
    for(var i = 0; i < (n || 1); i++) s += branco(2, true) + par(run(new Array(53).join('_')), KN + IND0) + par(run(limpar(leg || 'Assinatura'), NOME), IND0);
    return s;
  }
  function juntar(q){ return q.length === 1 ? q[0] : q.slice(0, -1).join('; ') + '; e ' + q[q.length - 1]; }
  function semArtigo(q){ return q.replace(/^(o advogado|a advogada) /, ''); }

  function docRol(spec){
    var T = S.T, ent = spec.ent;
    var proc = (spec.rolProcessuais || []).concat(T.rol.processuais || []).concat(ent.rol_extra || []);
    var grupos = [{ t: 'Documentos Pessoais', i: T.rol.pessoais || [] }, { t: 'Documentações Processuais', i: proc }];
    if(spec.herdeiros) grupos.push({ t: 'Documentações Do Falecido', i: T.rol.falecido || [] });
    var x = titulo('Documentação Necessária');
    grupos.forEach(function(g){
      var linhas = [[[par(run('\u27a2  ', PQ) + run(limpar(g.t), NOME + PQ), IND0), null, 1]]];
      g.i.forEach(function(item, i){
        item = limpar(item).replace(/[;.]+$/, '') + (i < g.i.length - 1 ? ';' : '.');
        linhas.push([[par(run('\u2713  ', PQ) + inline(item, ITA + PQ), '<w:ind w:left="284" w:hanging="284"/><w:jc w:val="left"/>'), i % 2 === 0 ? CINZA : null, 1]]);
      });
      x += tabela(linhas, [W]) + branco();
    });
    x += branco() + par(run('Enviar Os Documentos Para:', NOME), KN + '<w:pBdr><w:top w:val="single" w:sz="4" w:space="6" w:color="auto"/></w:pBdr>' + IND0 + '<w:jc w:val="center"/>');
    x += branco(1, true);
    var obs = String(T.textos.rol_obs || '').split('{WHATS_ROL}').join(ent.whats_rol || '');
    x += tabela([[[cel('Aos Cuidados Do Advogado: ' + (T.textos.aos_cuidados || 'Victor Morais') + '.', NOME, 'center'), null, 2]],
      [[cel('E-mail:', NOME, 'center'), CINZA, 1], [cel(ent.emails || '', NEG), CINZA, 1]],
      [[par(inline(obs, PQ), IND0 + '<w:jc w:val="both"/>'), null, 2]]], [1900, W - 1900]);
    return x;
  }

  function docContrato(spec){
    var T = S.T, ent = spec.ent, cts = spec.contratados;
    var varios = spec.contratantes.length > 1;
    var x = titulo('Instrumento Particular De Contrato De Honorários Advocatícios');
    x += rotulo(varios ? 'Contratantes:' : 'Contratante:') + fichas(spec.contratantes, spec.contar) + branco();
    var q = cts.map(function(c){ return c.qualif; }); q[0] = semArtigo(q[0]);
    x += P('**' + (cts.length > 1 ? 'Contratados:' : 'Contratado:') + '** ' + juntar(q) + '.') + branco();
    x += P(T.textos.preambulo || '') + branco();
    T.clausulas.forEach(function(cl, n){
      x += par(run('Cláusula ' + (ORD[n] || String(n + 1))), KN, 'Ttulo2');
      x += par(run(limpar(cl.titulo), NOME + '<w:color w:val="' + AZUL + '"/><w:sz w:val="18"/><w:szCs w:val="18"/>'), KN + IND0) + branco(1, true);
      var corpo = [];
      (cl.blocos || []).forEach(function(b){
        if(b === '{HONORARIOS}') corpo.push(spec.caput);
        else if(b === '{HONORARIOS_EXTRAS}') (spec.extras || []).forEach(function(e, i){ corpo.push(/^\s*__Parágrafo/.test(e) ? e : '__Parágrafo ' + (EXTRAS[i] || '') + ':__ ' + e); });
        else corpo.push(b);
      });
      corpo.forEach(function(b){
        if(b === '{TABELA_REPARTICAO}'){
          x += tabela(spec.reparticao.map(function(r, j){ var f = j % 2 === 0 ? CINZA : null; return [[cel(r[0], NOME), f, 1], [cel(r[1], NOME, 'center'), f, 1], [cel(r[2], NEG, 'center'), f, 1]]; }), [W - 3800, 2700, 1100]);
        } else {
          b = b.split('{OBJETO}').join(spec.objeto).split('{PU_OBJETO}').join(spec.puObjeto).split('{EMAILS}').join(ent.emails || '').split('{WHATS}').join(ent.whats || '');
          x += P(b, { ind: /^[a-z]\) /.test(b) ? '<w:ind w:left="567" w:firstLine="0"/>' : IND0, kn: /:\s*$/.test(b) });
        }
        x += branco();
      });
    });
    x += localData(spec) + branco(2, true);
    var esp = '<w:spacing w:before="240" w:after="0"/>';
    var linhas = spec.contratantes.map(function(d){ return [[par(run('Contratante: ' + (d.nome || ''), NOME), KN + esp + IND0), null, 1]]; });
    cts.forEach(function(c, j){
      linhas.push([[par(run('Contratado: ' + c.nome, NOME), KN + esp + IND0) + par(run(c.id, NOME), (j === cts.length - 1 ? '' : KN) + IND0), j % 2 === 0 ? CINZA : null, 1]]);
    });
    return x + tabela(linhas, [W]);
  }

  function docProcuracao(spec){
    var T = S.T, outs = spec.outorgados, varios = spec.contratantes.length > 1;
    var x = titulo('Procuração') + rotulo(varios ? 'Outorgantes:' : 'Outorgante:') + fichas(spec.contratantes) + branco();
    x += P('**' + (outs.length > 1 ? 'Outorgados:' : 'Outorgado:') + '** ' + juntar(outs.map(function(c){ return semArtigo(c.qualif); })) + '.') + branco();
    x += par(run('Poderes Conferidos:', NEG), KN + IND0) + branco(1, true);
    var pod = String(T.poderes || '').split('{OBJETO}').join(spec.objeto);
    if(outs.length > 1) pod = pod.split('ao __Outorgado__').join('aos __Outorgados__');
    x += tabela([[[par(inline(pod), IND0 + '<w:jc w:val="' + alinhar(pod) + '"/>'), null, 1]]], [W]).replace('<w:cantSplit/>', '');
    x += branco() + P(T.textos.procuracao_pu || '') + branco(2);
    return x + localData(spec) + assinatura('Assinatura', spec.contratantes.length);
  }

  function docHerdeiros(spec){
    var T = S.T, x = titulo('Declaração De Herdeiros');
    x += P(T.textos.herdeiros_intro || '') + branco(2);
    x += tabela([[[cel(''), null, 1], [cel(T.textos.herdeiros_op1 || '', NEG), null, 1]], [[cel(''), CINZA, 1], [cel(T.textos.herdeiros_op2 || '', NEG), CINZA, 1]]], [600, W - 600]) + branco(2);
    var vazio = par('', '<w:spacing w:before="120" w:after="120"/>' + IND0);
    var linhas = [[[cel('Nome', NEG), 'DCE6F1', 1], [cel('CPF', NEG), 'DCE6F1', 1]]];
    for(var i = 0; i < 6; i++){ var f = i % 2 === 0 ? CINZA : null; linhas.push([[vazio, f, 1], [vazio, f, 1]]); }
    return x + tabela(linhas, [W - 2700, 2700]) + branco(2) + localData(spec) + assinatura();
  }
  function docFiliacao(spec){
    var x = titulo('Ficha De Filiação') + fichas(spec.contratantes) + branco();
    (S.T.textos.filiacao || []).forEach(function(t){ x += P(t) + branco(); });
    return x + branco() + localData(spec) + assinatura('Assinatura', spec.contratantes.length);
  }
  function docTermo(spec){
    var x = titulo('Termo De Autorização') + fichas(spec.contratantes) + branco();
    x += P(String(S.T.textos.termo || '').split('{OBJETO}').join(spec.objeto)) + branco();
    x += P(S.T.textos.termo_fim || '') + branco(2);
    return x + localData(spec) + assinatura('Assinatura Do Associado', spec.contratantes.length);
  }
  function docCiencia(spec){
    var tx = S.T.textos.declaracao_ciencia || [];
    if(!tx.length){ avisos.push('Declaração de ciência da ANCREF não gerada: o texto ainda não foi guardado (Textos do contrato).'); return null; }
    var x = titulo('Declaração De Ciência') + fichas(spec.contratantes) + branco();
    tx.forEach(function(t){ x += P(t) + branco(); });
    return x + branco() + localData(spec) + assinatura('Assinatura Do Associado', spec.contratantes.length);
  }
  var DOCS = { rol: docRol, contrato: docContrato, procuracao: docProcuracao, declaracao_herdeiros: docHerdeiros,
    ficha_filiacao: docFiliacao, termo_autorizacao: docTermo, declaracao_ciencia: docCiencia };
  var NOMES_DOC = { rol: 'Rol de documentos', contrato: 'Contrato de honorários', procuracao: 'Procuração', declaracao_herdeiros: 'Declaração de herdeiros',
    ficha_filiacao: 'Ficha de filiação', termo_autorizacao: 'Termo de autorização', declaracao_ciencia: 'Declaração de ciência' };
  var ORDEM_DOCS = ['rol', 'contrato', 'procuracao', 'declaracao_herdeiros', 'ficha_filiacao', 'termo_autorizacao', 'declaracao_ciencia'];

  /* monta o .docx: o miolo do timbrado é trocado pelo pacote; no VMM a entrelinha volta a ser a simples (como na skill) */
  async function montarDocx(spec){
    avisos = [];
    spec.contar = { n: 0 };
    var partes = [], feitos = [];
    spec.documentos.forEach(function(d){ var x = DOCS[d] ? DOCS[d](spec) : null; if(x){ partes.push(x); feitos.push(d); } });
    if(!partes.length) throw new Error('nenhum documento marcado');
    var marca = '<w:pStyle w:val="corpopetio"/>' + KN, simples = spec.timbrado.chave === 'vmm';
    var fim = simples ? '<w:p><w:pPr><w:pStyle w:val="corpopetio"/><w:spacing w:after="0" w:line="20" w:lineRule="exact"/>' + IND0 + '</w:pPr></w:p>' : branco();
    var corpo = partes[0] + partes.slice(1).map(function(p){ return p.replace(marca, marca + '<w:pageBreakBefore/>'); }).join('') + fim;
    if(!window.PizZip) await carregarScript('vendor/pizzip-3.1.6/pizzip.min.js');
    var t = spec.timbrado, imp = spec.impressao && t.arquivo_docx_impressao;
    var base = await SagaTimbrado.arquivo(sb(), imp ? t.arquivo_docx_impressao : t.arquivo_docx);
    var zip = new window.PizZip(base);
    var doc = zip.file('word/document.xml').asText();
    var i0 = doc.indexOf('<w:body>'), i1 = doc.lastIndexOf('<w:sectPr');
    if(i0 < 0 || i1 < i0) throw new Error('o arquivo do timbrado ' + t.nome + ' não tem o formato esperado');
    zip.file('word/document.xml', doc.slice(0, i0 + 8) + corpo + doc.slice(i1));
    if(simples && zip.file('word/styles.xml')){
      var st = zip.file('word/styles.xml').asText();
      zip.file('word/styles.xml', st.replace('<w:spacing w:after="0" w:line="324" w:lineRule="auto"/>', '<w:spacing w:after="0" w:line="240" w:lineRule="auto"/>'));
    }
    return { bytes: zip.generate({ type: 'uint8array', compression: 'DEFLATE' }), feitos: feitos, avisos: avisos.slice(), faltando: spec.contar.n, impressao: !!imp };
  }
  function carregarScript(src){
    return new Promise(function(ok, falhou){ var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function(){ falhou(new Error('não carregou ' + src)); }; document.head.appendChild(s); });
  }

  /* ---------------- janela ---------------- */
  function css(){
    if(document.getElementById('sagaContratosCss')) return;
    var s = document.createElement('style'); s.id = 'sagaContratosCss';
    s.textContent = [
      '#contratoModal{position:fixed;inset:0;z-index:1200;display:flex;align-items:safe center;justify-content:center;padding:24px 16px;overscroll-behavior:contain;background:color-mix(in srgb,#000 55%,transparent);opacity:0;visibility:hidden;transition:opacity .3s cubic-bezier(.22,.78,.25,1),visibility .3s}',
      '#contratoModal.aberto{opacity:1;visibility:visible}#contratoModal.sem-movimento,#contratoModal.sem-movimento .ct-caixa{transition:none}',
      '#contratoModal .ct-caixa{background:var(--panel-solid,var(--panel));backdrop-filter:none;-webkit-backdrop-filter:none;overscroll-behavior:contain;color:var(--text);border:1px solid var(--border);border-radius:16px;width:min(900px,100%);box-sizing:border-box;max-height:100%;overflow:auto;padding:20px 22px;box-shadow:0 20px 60px rgba(0,0,0,.35);transform:translateY(10px);transition:transform .32s cubic-bezier(.22,.78,.25,1)}',
      '#contratoModal.aberto .ct-caixa{transform:none}',
      '#contratoModal h3{margin:0 0 4px;font-size:18px}#contratoModal h4{margin:16px 0 8px;font-size:13.5px;color:var(--gold)}',
      '#contratoModal .ct-sub{color:var(--muted);font-size:12.5px;margin-bottom:12px}',
      '#contratoModal .ct-grade{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px}',
      '#contratoModal [hidden]{display:none!important}',
      '#contratoModal .ct-campo{display:flex;flex-direction:column;gap:4px;min-width:0}#contratoModal .ct-campo.largo{grid-column:1/-1}',
      '#contratoModal label{font-size:12px;color:var(--muted)}',
      '#contratoModal input[type=text],#contratoModal select,#contratoModal textarea{font:inherit;font-size:13px;color:var(--text);background:var(--input-bg,var(--panel2,transparent));border:1px solid var(--border);border-radius:8px;padding:7px 9px;min-width:0;box-sizing:border-box;width:100%}',
      '#contratoModal textarea{min-height:70px;resize:vertical}',
      '#contratoModal .ct-falta{border-color:color-mix(in srgb,var(--warning) 70%,transparent)!important}',
      '#contratoModal .ct-marcas{display:flex;flex-wrap:wrap;gap:8px 16px}#contratoModal .ct-marcas label{display:flex;gap:6px;align-items:center;color:var(--text);font-size:13px}',
      '#contratoModal .ct-pessoa{border:1px solid var(--border);border-radius:12px;padding:10px 12px;margin-bottom:8px}',
      '#contratoModal .ct-pessoa summary{cursor:pointer;font-size:13px}',
      '#contratoModal .ct-rep{display:grid;grid-template-columns:1fr 110px;gap:6px 10px;align-items:center;font-size:13px}',
      '#contratoModal .ct-ext{font-size:12px;color:var(--muted)}',
      '#contratoModal .ct-aviso{margin-top:10px;padding:9px 12px;border-radius:10px;border:1px solid color-mix(in srgb,var(--warning) 50%,transparent);color:color-mix(in srgb,var(--warning) 62%,var(--text));font-size:12.5px}',
      '#contratoModal .ct-erro{margin-top:10px;padding:9px 12px;border-radius:10px;border:1px solid color-mix(in srgb,var(--danger,#d33) 55%,transparent);color:color-mix(in srgb,var(--danger,#d33) 70%,var(--text));font-size:12.5px}',
      '#contratoModal .ct-ok{margin-top:10px;padding:9px 12px;border-radius:10px;border:1px solid color-mix(in srgb,var(--success) 45%,transparent);color:color-mix(in srgb,var(--success) 70%,var(--text));font-size:12.5px}',
      '#contratoModal .ct-botoes{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;margin-top:16px}',
      '#contratoModal .ct-cl{border:1px solid var(--border);border-radius:12px;padding:10px 12px;margin-bottom:8px}',
      '@media (max-width:640px){#contratoModal .ct-grade{grid-template-columns:1fr}#contratoModal .ct-caixa{padding:16px 14px}#contratoModal .ct-botoes button{min-height:40px}}'
    ].join('\n');
    document.head.appendChild(s);
  }
  function modal(){
    var m = document.getElementById('contratoModal');
    if(m) return m;
    css();
    m = document.createElement('div'); m.id = 'contratoModal'; m.setAttribute('data-saga-movimento-proprio', '1');
    m.innerHTML = '<div class="ct-caixa" role="dialog" aria-modal="true" aria-labelledby="ctTitulo"><div id="ctConteudo"></div></div>';
    m.addEventListener('click', function(e){ if(e.target === m) fechar(); });
    m.addEventListener('wheel', function(e){
      var c = m.querySelector('.ct-caixa');
      if(!c || !c.contains(e.target)){ e.preventDefault(); return; }
      var dentro = e.target.closest && e.target.closest('textarea');
      if(dentro && dentro.scrollHeight > dentro.clientHeight) return;
      if((c.scrollTop <= 0 && e.deltaY < 0) || (c.scrollTop + c.clientHeight >= c.scrollHeight - 1 && e.deltaY > 0)) e.preventDefault();
    }, { passive: false });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && m.classList.contains('aberto')) fechar(); });
    document.body.appendChild(m);
    return m;
  }
  function mostrar(){ var m = modal(); m.classList.toggle('sem-movimento', reduzido()); requestAnimationFrame(function(){ m.classList.add('aberto'); }); }
  function fechar(){ var m = document.getElementById('contratoModal'); if(m) m.classList.remove('aberto'); }
  function conteudo(html){ document.getElementById('ctConteudo').innerHTML = html; ligarFechar(); }
  function ligarFechar(){ document.querySelectorAll('[data-ct-fechar]').forEach(function(b){ b.onclick = fechar; }); }
  function $(id){ return document.getElementById(id); }
  function erroJanela(tit, e){
    conteudo('<h3 id="ctTitulo">' + esc(tit) + '</h3><div class="ct-erro"><b>Não deu para abrir:</b> ' + esc(erroTxt(e)) + '</div>'
      + '<div class="ct-botoes"><button type="button" class="btn-secondary btn-secundario" data-ct-fechar>Fechar</button></div>');
  }

  async function carregarTextos(forcar){
    if(S.T && !forcar) return;
    var r = await sb().rpc('contrato_textos');
    if(r.error) throw new Error('não consegui ler os textos do contrato: ' + erroTxt(r.error));
    if(!r.data || !r.data.conteudo) throw new Error('os textos do contrato ainda não foram guardados no SAGA');
    S.T = r.data.conteudo; S.versao = r.data.versao; S.admin = !!r.data.admin; S.info = r.data;
  }

  /* dados de uma pessoa da ficha no formato do quadro do contratante */
  function qualificacao(p){
    p = p || {};
    var pf = p.perfil || {}, q = p.qualificacao || {}, e = p.endereco || {};
    var end = e.endereco || p.endereco_ficha || '';
    if(end && e.cep) end += ', CEP ' + cepFmt(e.cep);
    var cid = e.cidade || p.municipio || '', uf = e.uf || p.uf || '';
    return { nome: p.nome || '', nacionalidade: q.nacionalidade || '', nascimento: pf.data_nascimento || q.data_nascimento || '',
      estado_civil: q.estado_civil || '', profissao: pf.profissao || pf.cargo || q.profissao || '', cpf: cpfFmt(p.cpf), rg: q.rg || '',
      endereco: end, bairro: e.bairro || q.bairro || '', cidade_uf: cid && uf ? cid + '/' + uf : (cid || uf), telefone: p.telefone || '', email: p.email || '' };
  }
  function falecido(p){ return /falec/i.test(String((p && p.situacao_vital) || '')); }

  async function abrir(ctx){
    S.ctx = ctx || {};
    modal();
    conteudo('<h3 id="ctTitulo">Gerar contrato</h3><div class="ct-sub">Carregando os textos do contrato e os dados da ficha...</div>');
    mostrar();
    try{
      if(!(await podeGerar())) throw new Error('você não tem a permissão para gerar contratos. Peça ao administrador (Painel de permissões > Contratos)');
      if(!window.SagaTimbrado) throw new Error('o gerador do papel timbrado (saga_timbrado.js) não carregou nesta tela');
      var r = await Promise.all([carregarTextos(true), sb().rpc('contrato_dados', { p_processo_id: S.ctx.processoId }), S.timbrados ? null : SagaTimbrado.listar(sb())]);
      if(r[1].error) throw new Error('não consegui ler os dados da ficha: ' + erroTxt(r[1].error));
      if(r[2]) S.timbrados = r[2];
      S.dados = r[1].data || {};
      formulario();
    }catch(e){ erroJanela('Gerar contrato', e); }
  }

  function formulario(){
    var D = S.dados, T = S.T, pr = D.processo || {}, ps = D.pessoa || {};
    var tims = (S.timbrados || []).filter(function(t){ return T.entidades[t.chave]; });
    tims.sort(function(a, b){ return (a.chave === 'ancref') - (b.chave === 'ancref'); });
    var sug = pr.timbrado_sugerido === 'sarmento' ? 'sarmento' : 'vmm';
    /* pessoas: o titular (se vivo) e as partes vivas; titular falecido = herdeiros contratam */
    var lista = [];
    if(!falecido(ps)) lista.push({ id: ps.id, papel: 'Titular', d: qualificacao(ps), marcado: true });
    var partes = (D.partes || []).filter(function(p){ return p.pessoa_id !== ps.id; });
    var herdeiros = partes.filter(function(p){ return p.herdeiro_de || /herdeir/i.test(p.papel || ''); });
    partes.forEach(function(p){ if(!falecido(p)) lista.push({ id: p.pessoa_id, papel: p.papel || 'Parte', d: qualificacao(p), marcado: !lista.length || falecido(ps) }); });
    S.pessoas = lista;
    var temHerd = falecido(ps) || herdeiros.length > 0;
    var porParte = pr.contrato_modo === 'por_parte';
    var objeto = (T.objetos || {})[pr.tese_id] || '';
    var pct = pctTxt(D.financeiro && D.financeiro.percentual_honorarios);
    var formas = (T.formas || []).filter(function(f){ return !f.so_admin || S.admin; });
    /* padrão por tipo de ação (25/12/2026, Dr. Victor): vale a partir de T.padroes.inicio; o percentual do Financeiro (combinado) continua mandando */
    var padrao = padraoDoProcesso(T, pr), padraoVale = padrao && hojeISO() >= String((T.padroes || {}).inicio || '9999');
    var formaIni = padraoVale && formas.some(function(f){ return f.id === padrao.forma; }) ? padrao.forma : (formas[0] || {}).id;
    var notaPadrao = '';
    if(padrao){
      var pTxt = (nomeForma(T, padrao.forma) || '') + (padrao.pct ? ' com ' + padrao.pct + '%' : '');
      if(!padraoVale) notaPadrao = 'A partir de ' + dataBr((T.padroes || {}).inicio) + ', o padrão para ' + (pr.tese || 'este tipo de ação') + ' é: ' + pTxt + '.';
      else if(pct && padrao.pct && pctNum(pct) !== pctNum(padrao.pct)) notaPadrao = 'Padrão de ' + (pr.tese || 'este tipo de ação') + ': ' + pTxt + '. Ficou o ' + pct + '% do Financeiro deste processo (o combinado vale).';
      else notaPadrao = 'Padrão de ' + (pr.tese || 'este tipo de ação') + ': ' + pTxt + '.';
      if(padraoVale && !pct && padrao.pct) pct = String(padrao.pct);
    }
    var exig = (D.exigidos || []).filter(function(n){ var k = String(n).toLowerCase(); return !(T.rol.pessoais || []).concat(T.rol.processuais || []).some(function(x){ return x.toLowerCase() === k; }); });
    var campoP = function(i, k, rot, largo){ var v = lista[i].d[k] || ''; return '<div class="ct-campo' + (largo ? ' largo' : '') + '"><label>' + esc(rot) + '</label><input type="text" data-ct-p="' + i + '" data-ct-k="' + k + '" value="' + esc(v) + '" class="' + (v ? '' : 'ct-falta') + '" placeholder="Falta: sai destacado"></div>'; };
    var htmlPessoas = lista.length ? lista.map(function(p, i){
      var faltam = ['nacionalidade','nascimento','estado_civil','profissao','cpf','rg','endereco','bairro','cidade_uf','telefone','email'].filter(function(k){ return !p.d[k]; }).length;
      return '<details class="ct-pessoa"><summary><label style="display:inline-flex;gap:6px;align-items:center;color:var(--text)"><input type="checkbox" data-ct-quem="' + i + '"' + (p.marcado ? ' checked' : '') + '> <b>' + esc(p.d.nome || 'Sem nome') + '</b></label> <span class="ct-ext">· ' + esc(p.papel) + (faltam ? ' · faltam ' + faltam + ' dado(s) da ficha' : ' · dados completos') + '</span></summary>'
        + '<div class="ct-sub" style="margin:8px 0">O que mudar aqui vale só para este contrato (a ficha não muda).</div><div class="ct-grade">'
        + campoP(i, 'nome', 'Nome', true) + campoP(i, 'nacionalidade', 'Nacionalidade') + campoP(i, 'nascimento', 'Data de nascimento') + campoP(i, 'estado_civil', 'Estado civil') + campoP(i, 'profissao', 'Profissão')
        + campoP(i, 'cpf', 'CPF') + campoP(i, 'rg', 'RG') + campoP(i, 'endereco', 'Endereço', true) + campoP(i, 'bairro', 'Bairro') + campoP(i, 'cidade_uf', 'Cidade/UF') + campoP(i, 'telefone', 'Telefone') + campoP(i, 'email', 'E-mail') + '</div></details>';
    }).join('') : '<div class="ct-aviso">Nenhuma pessoa viva neste processo para assinar. Cadastre os herdeiros em Partes do processo; enquanto isso o quadro do contratante sai em branco para preencher à mão.</div>';
    conteudo('<h3 id="ctTitulo">Gerar contrato · ' + esc(ps.nome || '') + '</h3>'
      + '<div class="ct-sub">' + esc(pr.tese || 'Processo sem tese') + (pr.codigo ? ' · ' + esc(pr.codigo) : '') + '. O pacote sai em Word ou PDF no papel timbrado, com os dados da ficha; o que faltar sai destacado em amarelo. Textos do contrato: versão ' + esc(S.versao) + '.</div>'
      + '<div class="ct-grade">'
      + '<div class="ct-campo"><label for="ctTimbrado">Papel timbrado</label><select id="ctTimbrado">' + tims.map(function(t){ return '<option value="' + esc(t.chave) + '"' + (t.chave === sug ? ' selected' : '') + '>' + esc(t.nome) + (t.chave === sug && sug === 'sarmento' ? ' (veio do parceiro)' : '') + (t.chave === 'ancref' ? ' (só quando o Dr. Victor pedir)' : '') + '</option>'; }).join('') + '</select></div>'
      + '<div class="ct-campo"><label for="ctFormato">Formato</label><select id="ctFormato"><option value="docx">Word</option><option value="pdf">PDF</option><option value="ambos">Word e PDF</option></select><span class="ct-ext" id="ctFormatoNota"></span></div>'
      + '<div class="ct-campo"><label for="ctVersao">Versão</label><select id="ctVersao"><option value="normal">Normal (com as cores do timbrado)</option><option value="impressao">Para impressão (sem as faixas)</option></select></div>'
      + '<div class="ct-campo largo"><label for="ctObjeto">Tipo de ação (objeto do contrato: completa a frase "medidas cabíveis para a ...")</label><input type="text" id="ctObjeto" value="' + esc(objeto) + '" class="' + (objeto ? '' : 'ct-falta') + '" placeholder="Ex.: restituição dos valores descontados a título de PSS sobre o precatório">'
      + (S.admin ? '<label style="display:flex;gap:6px;align-items:center;margin-top:4px"><input type="checkbox" id="ctGuardarObjeto"> Guardar este texto como o objeto padrão de ' + esc(pr.tese || 'esta tese') + '</label>' : '') + '</div>'
      + '<div class="ct-campo"><label for="ctForma">Forma de pagamento</label><select id="ctForma">' + formas.map(function(f){ return '<option value="' + esc(f.id) + '"' + (f.id === formaIni ? ' selected' : '') + '>' + esc(f.nome) + '</option>'; }).join('') + '</select><span class="ct-ext" id="ctFormaNota"></span>' + (notaPadrao ? '<span class="ct-ext" id="ctPadraoNota" style="display:block">' + esc(notaPadrao) + '</span>' : '') + '</div>'
      + '<div class="ct-campo" id="ctPctBox"><label for="ctPct">Percentual dos honorários (%)</label><input type="text" id="ctPct" inputmode="decimal" value="' + esc(pct) + '" placeholder="Ex.: 25"><span class="ct-ext" id="ctPctExt"></span></div>'
      + '<div class="ct-campo largo" id="ctLivreBox" hidden><label for="ctLivre">Cláusula dos honorários (escrita à mão; use __texto__ para negrito)</label><textarea id="ctLivre"></textarea></div>'
      + '<div class="ct-campo largo" id="ctRepBox"></div>'
      + '</div>'
      + '<h4>Quem assina</h4>'
      + (lista.length > 1 ? '<div class="ct-marcas" style="margin-bottom:8px"><label><input type="radio" name="ctModo" value="unico"' + (porParte ? '' : ' checked') + '> Um contrato único com todos</label><label><input type="radio" name="ctModo" value="por_parte"' + (porParte ? ' checked' : '') + '> Um pacote para cada pessoa</label></div>' : '')
      + htmlPessoas
      + '<h4>Documentos do pacote</h4><div class="ct-marcas" id="ctDocs"></div><div id="ctDocsAviso"></div>'
      + '<div class="ct-grade" style="margin-top:10px"><div class="ct-campo largo"><label for="ctRolExtra">Itens próprios desta tese no rol (um por linha; entram em Documentações Processuais)</label><textarea id="ctRolExtra">' + esc(exig.join('\n')) + '</textarea></div></div>'
      + '<h4>Local, data e procuração</h4><div class="ct-marcas">'
      + '<label><input type="checkbox" id="ctSemData"> Deixar Local e Data em branco (preencher à mão)</label>'
      + '<label><input type="checkbox" id="ctCamargo"> Procuração também em nome do Dr. Camargo</label>'
      + '<label><input type="checkbox" id="ctGuardar" checked> Guardar na ficha (Documentos processuais > ' + esc(pr.tese_sigla || pr.tese || 'tese') + ')</label></div>'
      + '<div id="ctMsg"></div>'
      + '<div class="ct-botoes">' + (S.admin ? '<button type="button" class="btn-secondary btn-secundario" id="ctTextos">Textos do contrato</button>' : '') + '<button type="button" class="btn-secondary btn-secundario" data-ct-fechar>Fechar</button><button type="button" class="btn-confirmar-bib btn-primario" id="ctGerar">Gerar o pacote</button></div>');
    S.temHerd = temHerd;
    var atualizarDocs = function(){
      var ch = $('ctTimbrado').value, ent = T.entidades[ch] || {}, box = $('ctDocs'), antes = {};
      box.querySelectorAll('input').forEach(function(i){ antes[i.value] = i.checked; });
      var docs = (ent.documentos || ['rol', 'contrato', 'procuracao']).slice();
      if(docs.indexOf('declaracao_herdeiros') < 0) docs.splice(docs.indexOf('procuracao') + 1 || docs.length, 0, 'declaracao_herdeiros');
      docs = ORDEM_DOCS.filter(function(d){ return docs.indexOf(d) >= 0; });
      var semCiencia = !(T.textos.declaracao_ciencia || []).length;
      box.innerHTML = docs.map(function(d){
        var off = d === 'declaracao_ciencia' && semCiencia, on = d in antes ? antes[d] : (d === 'declaracao_herdeiros' ? temHerd : true);
        return '<label><input type="checkbox" value="' + d + '"' + (on && !off ? ' checked' : '') + (off ? ' disabled' : '') + '> ' + esc(NOMES_DOC[d]) + (off ? ' (sem texto ainda)' : '') + '</label>';
      }).join('');
      $('ctDocsAviso').innerHTML = (docs.indexOf('declaracao_ciencia') >= 0 && semCiencia) ? '<div class="ct-aviso">A declaração de ciência da ANCREF fica de fora até o Dr. Victor mandar o texto (o administrador guarda em Textos do contrato).</div>' : '';
      $('ctVersao').disabled = !((S.timbrados || []).filter(function(t){ return t.chave === ch; })[0] || {}).arquivo_docx_impressao;
      if($('ctVersao').disabled) $('ctVersao').value = 'normal';
      var tim = (S.timbrados || []).filter(function(t){ return t.chave === ch; })[0] || {}, fmt = $('ctFormato');
      fmt.querySelectorAll('option').forEach(function(o){ o.disabled = o.value !== 'docx' && !tim.fundo_pdf; });
      if(!tim.fundo_pdf) fmt.value = 'docx';
      $('ctFormatoNota').textContent = tim.fundo_pdf ? '' : 'O PDF não está disponível: o timbrado ' + (tim.nome || '') + ' não tem o fundo em PDF guardado.';
      reparticao();
    };
    var reparticao = function(){
      var ch = $('ctTimbrado').value, ent = T.entidades[ch] || {}, cts = ent.contratados || ['victor'], box = $('ctRepBox');
      var pctV = $('ctPct').value, livre = $('ctForma').value === 'livre';
      if(cts.length < 2){ box.innerHTML = ''; return; }
      var pad = padReparticao(T, ch, pctV);
      cts = cts.concat((pad || []).map(function(x){ return x[0]; }).filter(function(k){ return cts.indexOf(k) < 0 && T.advogados[k]; }));
      var antes = {}; box.querySelectorAll('[data-ct-rep]').forEach(function(i){ antes[i.getAttribute('data-ct-rep')] = i.value; });
      box.innerHTML = '<label>Repartição dos honorários entre os contratados' + (livre ? '' : ' (a soma tem de dar ' + esc(pctV || '?') + '%)') + '</label><div class="ct-rep">'
        + cts.map(function(k){ var a = T.advogados[k] || { nome: k }; var v = antes[k] != null && antes[k] !== '' ? antes[k] : (pad ? ((pad.filter(function(x){ return x[0] === k; })[0] || [])[1] || '') : '').replace('%', '');
          return '<span>' + esc(a.nome) + '</span><input type="text" inputmode="decimal" data-ct-rep="' + esc(k) + '" value="' + esc(v) + '" placeholder="%">'; }).join('')
        + '</div><span class="ct-ext" id="ctRepSoma"></span>';
      box.querySelectorAll('[data-ct-rep]').forEach(function(i){ i.oninput = function(){ i.value = mascaraPct(i.value); somaRep(); }; });
      somaRep();
    };
    var somaRep = function(){
      var el = $('ctRepSoma'); if(!el) return;
      var s = 0, ok = true; document.querySelectorAll('[data-ct-rep]').forEach(function(i){ var n = pctNum(i.value); if(n == null) ok = false; else s += n; });
      var tot = pctNum($('ctPct').value);
      el.textContent = !ok ? 'Preencha o percentual de cada contratado.' : (tot != null && Math.abs(s - tot) > 0.001 && $('ctForma').value !== 'livre' ? 'A soma dá ' + pctTxt(s) + '%, diferente de ' + pctTxt(tot) + '%.' : 'Soma: ' + pctTxt(s) + '%.');
    };
    var forma = function(){
      var f = (T.formas || []).filter(function(x){ return x.id === $('ctForma').value; })[0] || {};
      $('ctPctBox').hidden = f.pede_pct === false || f.id === 'livre';
      $('ctLivreBox').hidden = f.id !== 'livre';
      $('ctFormaNota').textContent = f.nota || '';
      reparticao();
    };
    var ext = function(){ var e = pctExtenso($('ctPct').value); $('ctPctExt').textContent = e ? 'Por extenso: ' + e : ($('ctPct').value ? 'Percentual inválido' : 'Sem percentual no Financeiro do processo: digite'); };
    $('ctTimbrado').onchange = atualizarDocs;
    $('ctForma').onchange = forma;
    $('ctPct').oninput = function(){ this.value = mascaraPct(this.value); ext(); reparticao(); };
    $('ctObjeto').oninput = function(){ this.classList.toggle('ct-falta', !this.value.trim()); };
    document.querySelectorAll('[data-ct-p]').forEach(function(i){ i.oninput = function(){ i.classList.toggle('ct-falta', !i.value.trim()); }; });
    document.querySelectorAll('[data-ct-quem]').forEach(function(i){ i.onclick = function(e){ e.stopPropagation(); }; });
    $('ctGerar').onclick = gerar;
    if($('ctTextos')) $('ctTextos').onclick = function(){ textos(); };
    atualizarDocs(); forma(); ext();
  }

  function spec(contratantes){
    var T = S.T, ch = $('ctTimbrado').value, ent = T.entidades[ch];
    var timbrado = (S.timbrados || []).filter(function(t){ return t.chave === ch; })[0];
    var f = (T.formas || []).filter(function(x){ return x.id === $('ctForma').value; })[0] || {};
    var pct = $('ctPct').value.trim(), ext = pctExtenso(pct);
    var caput;
    if(f.id === 'livre') caput = $('ctLivre').value.trim() || '\u27e6[cláusula dos honorários]\u27e7';
    else if(f.pede_pct === false) caput = f.caput;
    else caput = String(f.caput || '').split('{PCT}').join(pct ? pct + '%' : '\u27e6[____%]\u27e7').split('{EXT}').join(ext || '\u27e6[por extenso]\u27e7');
    var cts = (ent.contratados || ['victor']).map(function(k){ return T.advogados[k]; }).filter(Boolean);
    var rep;
    if(cts.length < 2) rep = [[cts[0].nome, cts[0].id, pct ? pct + '%' : '\u27e6[____%]\u27e7']];
    else {
      var ks = (ent.contratados || []).slice();
      document.querySelectorAll('[data-ct-rep]').forEach(function(i){ var k = i.getAttribute('data-ct-rep'); if(ks.indexOf(k) < 0 && T.advogados[k]) ks.push(k); });
      rep = ks.map(function(k){ var a = T.advogados[k], i = document.querySelector('[data-ct-rep="' + k + '"]'); var v = i && i.value.trim(); return [a.nome, a.id, v ? v + '%' : '\u27e6[____%]\u27e7']; });
    }
    var outs = [T.advogados.victor]; if($('ctCamargo').checked && T.advogados.camargo) outs.unshift(T.advogados.camargo);
    var docs = []; document.querySelectorAll('#ctDocs input:checked').forEach(function(i){ docs.push(i.value); });
    var obj = $('ctObjeto').value.trim().replace(/\.$/, '');
    return { ent: ent, timbrado: timbrado, impressao: $('ctVersao').value === 'impressao', objeto: obj || '\u27e6[objeto do contrato]\u27e7',
      puObjeto: (T.pu || {})[ent.pu || 'vmm'] || '', caput: caput, extras: (f.extras || []).map(function(e){ return String(e).split('{PCT}').join(pct ? pct + '%' : '\u27e6[____%]\u27e7').split('{EXT}').join(ext || '\u27e6[por extenso]\u27e7'); }), reparticao: rep, contratados: cts, outorgados: outs,
      contratantes: contratantes.length ? contratantes : [{}], herdeiros: S.temHerd, documentos: docs, forma: f.id,
      rolProcessuais: $('ctRolExtra').value.split('\n').map(function(s){ return s.trim(); }).filter(Boolean),
      localData: $('ctSemData').checked ? '' : 'Maceió/AL, ' + hojeExtenso() + '.' };
  }

  function lerPessoas(){
    var out = [];
    S.pessoas.forEach(function(p, i){
      var ck = document.querySelector('[data-ct-quem="' + i + '"]');
      if(ck && !ck.checked) return;
      var d = {}; document.querySelectorAll('[data-ct-p="' + i + '"]').forEach(function(inp){ d[inp.getAttribute('data-ct-k')] = inp.value.trim(); });
      out.push({ id: p.id, d: d });
    });
    return out;
  }

  async function gerar(){
    var msg = $('ctMsg'), bt = $('ctGerar'), txt = bt.textContent;
    msg.innerHTML = '';
    var ch = $('ctTimbrado').value, t = (S.timbrados || []).filter(function(x){ return x.chave === ch; })[0];
    if(!t){ msg.innerHTML = '<div class="ct-erro"><b>Erro:</b> escolha o papel timbrado.</div>'; return; }
    if(ch === 'ancref'){
      var av = 'O pacote da ANCREF só sai quando o Dr. Victor pede. Ele pediu este contrato no papel da ANCREF?';
      var ok = window.sagaConfirmar ? await sagaConfirmar('Contrato pela ANCREF', av, 'Sim, ele pediu', false) : confirm(av);
      if(!ok) return;
    }
    var f = $('ctForma').value;
    if(f !== 'livre' && !$('ctPctBox').hidden && $('ctPct').value && !pctExtenso($('ctPct').value)){ msg.innerHTML = '<div class="ct-erro"><b>Erro:</b> o percentual dos honorários não está certo.</div>'; return; }
    var soma = $('ctRepSoma');
    if(soma && /diferente|Preencha/.test(soma.textContent)){
      var ok2 = window.sagaConfirmar ? await sagaConfirmar('Repartição dos honorários', soma.textContent + ' Gerar assim mesmo (o que faltar sai destacado)?', 'Gerar assim mesmo', false) : confirm(soma.textContent);
      if(!ok2) return;
    }
    var pessoas = lerPessoas(), porParte = (document.querySelector('[name=ctModo]:checked') || {}).value === 'por_parte' && pessoas.length > 1;
    var lotes = porParte ? pessoas.map(function(p){ return [p]; }) : [pessoas];
    var formato = $('ctFormato').value;
    var querGuardar = $('ctGuardar').checked, D = S.dados, pr = D.processo || {}, ps = D.pessoa || {};
    bt.disabled = true; bt.textContent = 'Gerando...';
    var linhas = [], todosAvisos = [];
    try{
      if(S.admin && $('ctGuardarObjeto') && $('ctGuardarObjeto').checked && $('ctObjeto').value.trim()) await guardarObjeto(pr.tese_id, $('ctObjeto').value.trim());
      var pasta = null;
      for(var i = 0; i < lotes.length; i++){
        var sp = spec(lotes[i].map(function(p){ return p.d; }));
        if(!sp.documentos.length) throw new Error('marque pelo menos um documento');
        var r = await montarDocx(sp);
        var quem = lotes[i].length === 1 && lotes[i][0].d.nome ? lotes[i][0].d.nome : (ps.nome || 'cliente');
        var nome = SagaTimbrado.nomeArquivo('Contrato ' + (pr.tese_sigla || '') + ' - ' + quem + ' - ' + t.nome + (r.impressao ? ' (impressao)' : '')) + '.docx';
        todosAvisos = todosAvisos.concat(r.avisos);
        var arqs = [];
        if(formato !== 'pdf') arqs.push({ bytes: r.bytes, nome: nome, tipo: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', td: 'word' });
        if(formato !== 'docx'){
          bt.textContent = 'Montando o PDF...';
          var rp = await pdfDoWord(r.bytes, t, r.impressao, nome.replace(/\.docx$/, ''));
          todosAvisos = todosAvisos.concat(rp.avisos);
          arqs.push({ bytes: rp.bytes, nome: nome.replace(/\.docx$/, '.pdf'), tipo: 'application/pdf', td: 'pdf', paginas: rp.paginas });
        }
        arqs.forEach(function(a){ SagaTimbrado.baixar(a.bytes, a.nome, a.tipo); });
        var linha = arqs.map(function(a){ return '<b>' + esc(a.nome) + '</b>' + (a.paginas ? ' (' + a.paginas + ' página' + (a.paginas > 1 ? 's' : '') + ')' : ''); }).join(' e ')
          + ': ' + esc(r.feitos.map(function(d){ return NOMES_DOC[d]; }).join(', ')) + (r.faltando ? ' · <b>' + r.faltando + '</b> dado(s) da ficha faltando (destacados em amarelo)' : '');
        if(querGuardar){
          try{
            if(!pasta) pasta = await pastaDoContrato();
            var ids = [];
            for(var a = 0; a < arqs.length; a++) ids.push(await guardar(arqs[a].bytes, arqs[a].nome, arqs[a].tipo, pasta, arqs[a].td));
            var rg = await sb().rpc('contrato_registrar', { p_processo_id: S.ctx.processoId, p_timbrado: ch, p_documentos: r.feitos, p_contratantes: lotes[i].length,
              p_forma: sp.forma, p_documento_id: ids[0], p_faltando: r.faltando, p_versao_textos: S.versao });
            linha += ' · guardado na ficha' + (rg.error ? ' (o registro no Registro de atividades falhou: ' + esc(erroTxt(rg.error)) + ')' : '');
          }catch(e){ linha += '<div class="ct-erro" style="margin-top:6px"><b>Não guardou na ficha:</b> ' + esc(erroTxt(e)) + '. O arquivo foi baixado.</div>'; }
        }
        linhas.push(linha);
      }
      msg.innerHTML = '<div class="ct-ok">Pacote gerado e baixado.<br>' + linhas.join('<br>') + '</div>'
        + (todosAvisos.length ? '<div class="ct-aviso">' + todosAvisos.map(esc).join('<br>') + '</div>' : '');
      if(querGuardar && S.ctx.aoGuardar){ try{ S.ctx.aoGuardar(); }catch(e){} }
    }catch(e){
      msg.innerHTML = (linhas.length ? '<div class="ct-ok">' + linhas.join('<br>') + '</div>' : '') + '<div class="ct-erro"><b>Não deu para gerar:</b> ' + esc(erroTxt(e)) + '</div>';
    }
    bt.disabled = false; bt.textContent = txt;
  }

  /* PDF: o mesmo Word, convertido aqui (sem o cabeçalho e o rodapé do Word), por cima do fundo em PDF do timbrado */
  async function pdfDoWord(bytesDocx, t, imp, titulo){
    var cam = imp && t.fundo_pdf_impressao ? t.fundo_pdf_impressao : t.fundo_pdf;
    if(!cam) throw new Error('o timbrado ' + t.nome + ' não tem o fundo em PDF guardado; gere em Word');
    var q = VERSAO ? '?v=' + VERSAO : '';
    if(!window.SagaWordPdf) await carregarScript('saga_word_pdf.js' + q);
    if(!window.PDFLib) await carregarScript('vendor/pdf-lib-1.17.1/pdf-lib.min.js');
    if(!window.SagaWordPdf || !window.PDFLib) throw new Error('o conversor de PDF não carregou; atualize a página (F5)');
    var zip = new window.PizZip(bytesDocx), d = zip.file('word/document.xml').asText();
    zip.file('word/document.xml', d.replace(/<w:(header|footer)Reference\b[^>]*\/>/g, '').replace(/<w:titlePg\b[^>]*\/>/g, ''));
    var conv = await SagaWordPdf.converter(zip.generate({ type: 'uint8array' }), { titulo: titulo });
    var P = window.PDFLib, fundoBytes = await SagaTimbrado.arquivo(sb(), cam);
    var out = await P.PDFDocument.create(), fundo = await P.PDFDocument.load(fundoBytes), corpo = await P.PDFDocument.load(conv.bytes);
    out.setTitle(titulo || 'Contrato'); out.setCreator('SAGA ADV'); out.setProducer('SAGA ADV (pdf-lib)');
    var n = corpo.getPageCount(), nf = fundo.getPageCount(), idx = [];
    for(var i = 0; i < n; i++) idx.push(i === 0 ? 0 : Math.min(1, nf - 1));
    var pags = await out.copyPages(fundo, idx), emb = await out.embedPages(corpo.getPages());
    var cfg = t.config || {}, aj = +cfg.ajuste_topo || 0, pn = (cfg.fundo || {}).pagina_numero, nc = cfg.numero || {}, fNum = null;
    if(pn && pn.x_direita != null){
      try{
        if(window.fontkit) out.registerFontkit(window.fontkit);
        var arqF = (nc.fonte === 'garamond' || cfg.tipografia === 'garamond') ? 'EBGaramond-Regular.ttf' : 'OpenSans-Regular.ttf';
        var rf = await fetch('vendor/fontes/' + arqF); if(!rf.ok) throw new Error('fonte ' + rf.status);
        fNum = await out.embedFont(await rf.arrayBuffer(), { subset: true });
      }catch(e){ fNum = await out.embedFont(P.StandardFonts.Helvetica); }
    }
    var cor = String(nc.cor || '000000').replace('#', ''), rgb = P.rgb(parseInt(cor.slice(0, 2), 16) / 255 || 0, parseInt(cor.slice(2, 4), 16) / 255 || 0, parseInt(cor.slice(4, 6), 16) / 255 || 0);
    pags.forEach(function(pg, k){
      out.addPage(pg);
      var e = emb[k], esc2 = pg.getWidth() / e.width;
      pg.drawPage(e, { x: 0, y: pg.getHeight() - e.height * esc2 - aj, width: e.width * esc2, height: e.height * esc2 });
      if(fNum){
        var tam = nc.tamanho || 9, txt = pn.formato === 'N' ? String(k + 1) : (k + 1) + ' / ' + n;
        var wn = fNum.widthOfTextAtSize(txt, tam), dsc = fNum.heightAtSize(tam) - fNum.heightAtSize(tam, { descender: false });
        pg.drawText(txt, { x: pn.x_direita - wn, y: pg.getHeight() - pn.base_caixa + dsc, size: tam, font: fNum, color: rgb });
      }
    });
    return { bytes: await out.save(), paginas: n, avisos: (conv.avisos || []).map(function(a){ return 'PDF: ' + a; }) };
  }

  async function pastaDoContrato(){
    var r = await sb().rpc('contrato_pasta', { p_processo_id: S.ctx.processoId });
    if(r.error) throw new Error('não achei a pasta Documentos processuais (' + erroTxt(r.error) + ')');
    return r.data || null;
  }
  async function guardar(bytes, nome, tipo, pastaId, td){
    var D = S.dados, pessoaId = (D.pessoa || {}).id || S.ctx.pessoaId, procId = S.ctx.processoId;
    var perfil = window.sagaPerfil ? await window.sagaPerfil() : null, uid = perfil && perfil.id;
    if(!uid){
      var s = await sb().auth.getSession(), au = s.data && s.data.session && s.data.session.user && s.data.session.user.id;
      if(!au) throw new Error('sua sessão expirou; entre de novo no SAGA');
      var us = await sb().from('usuarios').select('id').eq('auth_user_id', au).maybeSingle();
      if(us.error || !us.data) throw new Error('não achei o seu cadastro de usuário');
      uid = us.data.id;
    }
    var caminho = procId + '/' + crypto.randomUUID() + '_' + nome.replace(/[^a-zA-Z0-9._-]/g, '_');
    var up = await sb().storage.from(BUCKET).upload(caminho, new Blob([bytes], { type: tipo }), { contentType: tipo });
    if(up.error) throw new Error('o envio do arquivo falhou (' + erroTxt(up.error) + ')');
    var ins = await sb().from('documentos').insert({ processo_id: procId, pessoa_id: pessoaId, usuario_id: uid, nome_arquivo: nome, caminho_storage: caminho,
      tipo_documento: td || 'word', tamanho_bytes: bytes.length, pasta_id: pastaId, visivel_portal_cliente: false, excluido_logico: false }).select('id').single();
    if(ins.error){
      var rm = await sb().storage.from(BUCKET).remove([caminho]);
      throw new Error(erroTxt(ins.error) + (rm.error ? ' (e o arquivo enviado ficou solto: avise o administrador)' : ''));
    }
    return ins.data.id;
  }
  async function guardarObjeto(teseId, texto){
    if(!teseId) return;
    await carregarTextos(true);
    var c = JSON.parse(JSON.stringify(S.T)); c.objetos = c.objetos || {}; c.objetos[teseId] = texto.replace(/\.$/, '');
    var r = await sb().rpc('contrato_textos_salvar', { p_conteudo: c, p_versao_base: S.versao, p_nota: 'Objeto padrão da tese' });
    if(r.error) throw new Error('não guardou o objeto da tese: ' + erroTxt(r.error));
    S.T = c; S.versao = r.data;
  }

  /* ---------------- Textos do contrato (só o administrador) ---------------- */
  async function textos(){
    modal(); mostrar();
    conteudo('<h3 id="ctTitulo">Textos do contrato</h3><div class="ct-sub">Carregando...</div>');
    try{
      await carregarTextos(true);
      if(!S.admin) throw new Error('só o administrador geral muda os textos do contrato');
    }catch(e){ erroJanela('Textos do contrato', e); return; }
    var T = S.T, voltar = !!S.dados;
    var bloco = function(arr){ return esc((arr || []).join('\n\n')); };
    conteudo('<h3 id="ctTitulo">Textos do contrato</h3>'
      + '<div class="ct-sub">Versão ' + esc(S.versao) + (S.info && S.info.por ? ' · salva por ' + esc(S.info.por) : '') + '. Cada salvar vira uma versão nova (nada se apaga). Marcas: __negrito__, **nome em versalete**, ##itálico##; parágrafos separados por uma linha em branco; "a) " no começo = alínea. Não use travessão.</div>'
      + '<h4>Cláusulas</h4><div id="ctCls">' + T.clausulas.map(function(c, i){
        return '<div class="ct-cl"><div class="ct-campo"><label>Cláusula ' + esc(ORD[i] || i + 1) + ': título</label><input type="text" data-cl-t="' + i + '" value="' + esc(c.titulo) + '"></div>'
          + '<div class="ct-campo" style="margin-top:6px"><label>Texto ({HONORARIOS}, {HONORARIOS_EXTRAS}, {TABELA_REPARTICAO}, {OBJETO}, {PU_OBJETO}, {EMAILS}, {WHATS} entram sozinhos)</label><textarea data-cl-b="' + i + '" rows="6">' + bloco(c.blocos) + '</textarea></div></div>';
      }).join('') + '</div>'
      + '<h4>Formas de pagamento</h4>' + (T.formas || []).map(function(f, i){
        return '<div class="ct-cl"><div class="ct-campo"><label>Nome no menu</label><input type="text" data-fm-n="' + i + '" value="' + esc(f.nome) + '"></div>'
          + (f.id === 'livre' ? '<div class="ct-ext" style="margin-top:6px">Escrita à mão na hora de gerar (só o administrador).</div>' : '<div class="ct-campo" style="margin-top:6px"><label>Cláusula ({PCT} = percentual, {EXT} = por extenso)</label><textarea data-fm-c="' + i + '">' + esc(f.caput) + '</textarea></div>'
          + '<div class="ct-campo" style="margin-top:6px"><label>Aviso que aparece ao escolher (opcional)</label><input type="text" data-fm-o="' + i + '" value="' + esc(f.nota || '') + '"></div>') + '</div>';
      }).join('')
      + '<div class="ct-botoes" style="justify-content:flex-start;margin-top:4px;align-items:center"><input type="text" id="ctNovaFormaNome" placeholder="Nome da nova forma de pagamento" style="max-width:320px"><button type="button" class="btn-secondary btn-secundario" id="ctNovaForma">+ Nova forma de pagamento</button></div>'
      + '<h4>Poderes da procuração ({OBJETO} entra sozinho)</h4><textarea id="ctPoderes" rows="6">' + esc(T.poderes) + '</textarea>'
      + '<h4>Declaração de ciência da ANCREF (um parágrafo por bloco; vazia = fica de fora do pacote)</h4><textarea id="ctCiencia" rows="5">' + bloco(T.textos.declaracao_ciencia) + '</textarea>'
      + '<h4>Objetos guardados por tese</h4><div class="ct-sub">' + (Object.keys(T.objetos || {}).length ? Object.keys(T.objetos).length + ' tese(s) com objeto padrão. Para guardar outro, use a caixinha "Guardar este texto..." na janela Gerar contrato.' : 'Nenhum ainda. Use a caixinha "Guardar este texto..." na janela Gerar contrato.') + '</div>'
      + '<div class="ct-campo largo"><label for="ctNota">O que mudou (vai para o histórico)</label><input type="text" id="ctNota"></div>'
      + '<div id="ctMsg"></div>'
      + '<div class="ct-botoes">' + (voltar ? '<button type="button" class="btn-secondary btn-secundario" id="ctVoltar">Voltar ao contrato</button>' : '<button type="button" class="btn-secondary btn-secundario" data-ct-fechar>Fechar</button>') + '<button type="button" class="btn-confirmar-bib btn-primario" id="ctSalvarTextos">Salvar versão nova</button></div>');
    if($('ctVoltar')) $('ctVoltar').onclick = function(){ formulario(); };
    $('ctNovaForma').onclick = async function(){
      var nome = $('ctNovaFormaNome').value.trim();
      if(!nome){ $('ctNovaFormaNome').focus(); return; }
      S.T = lerTextos(); S.T.formas.splice(S.T.formas.length - (S.T.formas.some(function(f){ return f.id === 'livre'; }) ? 1 : 0), 0, { id: 'f' + Date.now().toString(36), nome: nome, caput: '', pede_pct: true });
      textos();
    };
    $('ctSalvarTextos').onclick = async function(){
      var bt = this, c = lerTextos(), msg = $('ctMsg');
      if(JSON.stringify(c).match(/[\u2014\u2013]/)){ msg.innerHTML = '<div class="ct-erro"><b>Erro:</b> há travessão no texto: troque por vírgula ou dois-pontos.</div>'; return; }
      bt.disabled = true;
      var r = await sb().rpc('contrato_textos_salvar', { p_conteudo: c, p_versao_base: S.versao, p_nota: $('ctNota').value });
      bt.disabled = false;
      if(r.error){ msg.innerHTML = '<div class="ct-erro"><b>Não salvou:</b> ' + esc(erroTxt(r.error)) + '</div>'; return; }
      S.T = c; S.versao = r.data;
      msg.innerHTML = '<div class="ct-ok">Salvo: versão ' + esc(r.data) + '.</div>';
      toast('Textos do contrato salvos (versão ' + r.data + ')', 'success');
    };
  }
  function lerTextos(){
    var c = JSON.parse(JSON.stringify(S.T));
    var partes = function(v){ return String(v || '').split(/\n\s*\n/).map(function(s){ return s.replace(/\s*\n\s*/g, ' ').trim(); }).filter(Boolean); };
    c.clausulas.forEach(function(cl, i){ var t = document.querySelector('[data-cl-t="' + i + '"]'), b = document.querySelector('[data-cl-b="' + i + '"]'); if(t) cl.titulo = t.value.trim(); if(b) cl.blocos = partes(b.value); });
    c.formas.forEach(function(f, i){ var n = document.querySelector('[data-fm-n="' + i + '"]'), k = document.querySelector('[data-fm-c="' + i + '"]'), o = document.querySelector('[data-fm-o="' + i + '"]');
      if(n) f.nome = n.value.trim(); if(k) f.caput = k.value.trim(); if(o){ if(o.value.trim()) f.nota = o.value.trim(); else delete f.nota; } });
    if($('ctPoderes')) c.poderes = $('ctPoderes').value.replace(/\s*\n\s*/g, ' ').trim();
    if($('ctCiencia')) c.textos.declaracao_ciencia = partes($('ctCiencia').value);
    return c;
  }

  /* ---------------- botão no cartão do processo ---------------- */
  function botaoHtml(p){
    if(!p || !p.id) return '';
    return '<div class="ps-origem" data-ct-caixa hidden><button type="button" class="ps-origem-btn" data-gerar-contrato="' + esc(p.id) + '" title="Gerar o pacote de contratação (rol, contrato, procuração) no papel timbrado">'
      + '<span class="ps-origem-rot">Contrato:</span><span class="ps-origem-acao">Gerar contrato</span></button></div>';
  }
  /* link do conector (contrato_da_ficha, bloco 664): ficha...?pessoa_id=...&processo_id=...&contrato=1 abre a janela
     "Gerar contrato" daquele processo assim que o botão dele aparecer; a marca sai do endereço (F5 não abre de novo) */
  var LINK = (function(){
    try{ var u = new URL(location.href); if(u.searchParams.get('contrato') !== '1') return null; return { proc: u.searchParams.get('processo_id') || '', feito: false }; }
    catch(e){ return null; }
  })();
  function avisoLink(txt){ if(typeof window.showToast === 'function') window.showToast(txt, 'erro'); else console.warn('[SAGA] Gerar contrato:', txt); }
  function linkFeito(){
    LINK.feito = true;
    try{ var u = new URL(location.href); u.searchParams.delete('contrato'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
  }
  if(LINK) setTimeout(function(){
    if(LINK.feito) return;
    linkFeito();
    avisoLink('O link pedia para abrir "Gerar contrato", mas o processo dele não apareceu nesta ficha. Escolha o processo e clique em "Gerar contrato" no cartão dele.');
  }, 30000);

  function ligar(raiz, ctx){
    if(!raiz) return;
    var bts = raiz.querySelectorAll('[data-gerar-contrato]');
    if(!bts.length) return;
    podeGerar().then(function(pode){
      bts.forEach(function(b){
        var cx = b.closest('[data-ct-caixa]');
        var id = b.getAttribute('data-gerar-contrato') || ctx.processoId;
        var doLink = LINK && !LINK.feito && (!LINK.proc || LINK.proc === id);
        if(!pode){
          if(cx) cx.remove();
          if(doLink){ linkFeito(); avisoLink('Sem a permissão para gerar contratos. Peça ao administrador (Painel de permissões > Contratos).'); }
          return;
        }
        if(cx) cx.hidden = false;
        b.onclick = function(){ abrir(Object.assign({}, ctx, { processoId: id })); };
        if(doLink){ linkFeito(); setTimeout(function(){ if(document.body.contains(b)) b.click(); else abrir(Object.assign({}, ctx, { processoId: id })); }, 250); }
      });
    });
  }

  /* este arquivo entra no FIM da ficha (uma linha só): se o cartão do processo já foi desenhado antes de ele chegar,
     desenha de novo para o botão aparecer (sem mexer no resto da ficha) */
  function completarFicha(){
    try{
      var raiz = document.getElementById('processStatusTags');
      if(!raiz || raiz.querySelector('[data-gerar-contrato]') || !raiz.querySelector('.ps-col')) return;
      if(typeof window.renderProcessHeader === 'function' && typeof window.getActiveProcess === 'function' && window.getActiveProcess()) window.renderProcessHeader();
    }catch(e){ console.warn('[SAGA] Gerar contrato: não consegui pôr o botão no cartão do processo:', e && e.message); }
  }
  setTimeout(completarFicha, 0);
  if(document.readyState !== 'complete') window.addEventListener('load', completarFicha);

  return { botaoHtml: botaoHtml, ligar: ligar, abrir: abrir, textos: textos, fechar: fechar,
    _interno: { pctExtenso: pctExtenso, montarDocx: montarDocx, qualificacao: qualificacao, S: S } };
})();
