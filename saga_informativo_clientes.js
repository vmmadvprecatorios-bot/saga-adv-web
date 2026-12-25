/* =====================================================================
   SAGA ADV · INFORMATIVO AOS CLIENTES ATUAIS (25/12/2026, Dr. Victor: "Seguir as sugestões"; bloco 697)
   Botão "Informativo aos clientes" na tela Cartas (só o administrador geral). Uma janela com:
     - a lista dos destinatários (clientes com processo ATIVO no Jurídico; titular falecido = herdeiros cadastrados),
       montada e atualizada pelo banco (informativo_montar), um por pessoa;
     - E-MAIL: pôr na fila dos Disparos (até 500 por clique, a partir da data e hora escolhidas; sai pela cota das caixas);
     - CARTA para quem não tem e-mail: imprimir de N a M no papel timbrado do SAGA (VMM, Sarmento ou ANCREF, pela origem
       do processo), com "Prezado(a) <nome>", as etiquetas na mesma ordem e marcar impressa / enviada / voltou;
     - SEM CONTATO: a lista para a equipe completar (e o titular falecido sem herdeiro cadastrado).
   O texto vem do banco (configuracoes_sistema.extra.informativo_2027): nada de preço no repositório.
   Nada é enviado sem o clique; cada passo fica no Registro de atividades; cada impressão passa pela
   impressao_cartas_registrar (LGPD).
   ===================================================================== */
(function(){
  'use strict';
  var MOV = 'cubic-bezier(.22,.78,.25,1)';
  var S = { painel: null, aba: 'email', busca: '', pag: null, linhas: [], total: 0, timbrados: null, faixa: [], sel: {} };
  function $(id){ return document.getElementById(id); }
  function esc(v){ return window.sagaEsc ? window.sagaEsc(v) : String(v == null ? '' : v).replace(/[&<>"'`]/g, function(c){ return '&#' + c.charCodeAt(0) + ';'; }); }
  function erro(e){ return window.sagaErroBanco ? window.sagaErroBanco(e) : ((e && e.message) || String(e)); }
  function num(n){ return Number(n || 0).toLocaleString('pt-BR'); }
  function aviso(msg, tipo){ if(window.toast) window.toast(msg, tipo); }
  function sb(){ return window._sb; }
  async function rpc(nome, args){ var r = await sb().rpc(nome, args || {}); if(r.error) throw r.error; return r.data; }
  function cepFmt(c){ var d = String(c || '').replace(/\D/g, ''); return d.length === 8 ? d.slice(0, 5) + '-' + d.slice(5) : d; }
  function nomeBonito(n){
    var min = { da: 1, de: 1, do: 1, das: 1, dos: 1, e: 1 };
    return String(n || '').toLowerCase().split(/\s+/).filter(Boolean).map(function(p, i){ return i && min[p] ? p : p.charAt(0).toUpperCase() + p.slice(1); }).join(' ');
  }
  var NOME_SIT = { pendente: 'Pendente', na_fila_email: 'Na fila do e-mail', pulado_email: 'Não entrou na fila', impressa: 'Impressa', enviada: 'Enviada', devolvida: 'Voltou dos Correios', fora: 'Fora da lista' };
  var NOME_ID = { vmm: 'VMM', sarmento: 'Sarmento', ancref: 'ANCREF' };

  function estilo(){
    if($('infEstilo')) return;
    var s = document.createElement('style'); s.id = 'infEstilo';
    s.textContent = '#infJanela .md{max-width:980px}'
      + '.inf-num{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:var(--saga-espaco-blocos,14px)}'
      + '.inf-num>div{background:var(--panel-2,var(--panel));border:1px solid var(--border);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:3px}'
      + '.inf-num b{font-size:24px;line-height:1.1;color:var(--text);font-weight:600}.inf-num small{color:var(--muted);font-size:12px;line-height:1.4}'
      + '.inf-bloco{border:1px solid var(--border);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:10px}'
      + '.inf-bloco h3{margin:0;font-size:15px;color:var(--text)}.inf-bloco p{margin:0;color:var(--muted);font-size:13px;line-height:1.5}'
      + '.inf-linha{display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap}.inf-linha label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--muted)}'
      + '.inf-linha input{min-width:0;width:150px}.inf-linha input.curto{width:90px}'
      + '.inf-msg{padding:10px 12px;border-radius:10px;border:1px solid var(--border);font-size:13px;line-height:1.5}.inf-msg.erro{border-color:color-mix(in srgb,var(--danger,#e5484d) 55%,transparent);color:var(--danger,#e5484d)}.inf-msg.atencao{border-color:color-mix(in srgb,var(--warning,#d97706) 55%,transparent)}.inf-msg.ok{border-color:color-mix(in srgb,var(--success,#16a34a) 55%,transparent)}'
      + '.inf-tab{width:100%;border-collapse:collapse;font-size:13px}.inf-tab td,.inf-tab th{padding:6px 8px;border-bottom:1px solid var(--border);text-align:left;vertical-align:top}.inf-tab th{color:var(--muted);font-weight:500}'
      + '.inf-tab small{color:var(--muted)}.inf-rola{max-height:min(46vh,420px);overflow:auto;overscroll-behavior:contain;border:1px solid var(--border);border-radius:10px}'
      + '.inf-abas{display:inline-flex;gap:4px;flex-wrap:wrap;width:fit-content;max-width:100%}'
      + '.inf-prog{height:6px;border-radius:99px;background:color-mix(in srgb,var(--muted) 18%,transparent);overflow:hidden}.inf-prog i{display:block;height:100%;width:0;background:var(--gold);transition:width .3s ' + MOV + '}'
      + '@media(max-width:700px){.inf-linha input{width:100%}.inf-linha label{flex:1 1 140px}}';
    document.head.appendChild(s);
  }

  function janela(){
    var m = $('infJanela');
    if(!m){
      m = document.createElement('div'); m.className = 'mo'; m.id = 'infJanela'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Informativo aos clientes');
      document.body.appendChild(m);
      m.addEventListener('click', function(e){ if(e.target === m || e.target.closest('[data-inf-fechar]')) fechar(); });
      m.addEventListener('click', clique);
      document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && m.classList.contains('aberto') && !document.querySelector('#moEtq.aberto')) fechar(); });
    }
    m.innerHTML = '<div class="md larga"><div class="md-cab"><div><h2>Informativo aos clientes · honorários 2027</h2>'
      + '<p>Texto aprovado pelo Dr. Victor em 25/12. Vai só para quem tem processo ativo no Jurídico: e-mail para quem tem, carta para quem não tem. Nada sai sem o seu clique.</p></div>'
      + '<button class="md-x" type="button" data-inf-fechar aria-label="Fechar">✕</button></div>'
      + '<div class="md-corpo" id="infCorpo"><div class="inf-msg">Carregando…</div></div>'
      + '<div class="md-rod"><button class="btn" type="button" data-inf="montar">Atualizar a lista</button><span style="flex:1"></span><button class="btn" type="button" data-inf-fechar>Fechar</button></div></div>';
    requestAnimationFrame(function(){ m.classList.add('aberto'); });
    return m;
  }
  function fechar(){ var m = $('infJanela'); if(m) m.classList.remove('aberto'); }

  async function abrir(){
    estilo(); janela();
    try{ S.painel = await rpc('informativo_painel', {}); if(!S.painel || !S.painel.total) S.painel = await rpc('informativo_montar', {}); desenhar(); }
    catch(e){ $('infCorpo').innerHTML = '<div class="inf-msg erro">Não foi possível abrir o informativo: ' + esc(erro(e)) + '</div>'; }
  }

  function n(k){ return ((S.painel || {}).por || {})[k] || 0; }
  function amanha8(){ var d = new Date(Date.now() + 86400000); d.setHours(8, 0, 0, 0); var p = function(x){ return String(x).padStart(2, '0'); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T08:00'; }

  function desenhar(){
    var P = S.painel || {}, c = $('infCorpo'); if(!c) return;
    var emailPend = n('email:pendente'), cartaPend = n('carta:pendente');
    var sem = n('sem_contato:pendente');
    c.innerHTML = '<div class="inf-num">'
      + '<div><b>' + num(emailPend) + '</b><small>e-mails prontos para a fila</small><small>' + num(n('email:na_fila_email')) + ' já na fila · ' + num(n('email:pulado_email')) + ' não entraram</small></div>'
      + '<div><b>' + num(cartaPend) + '</b><small>cartas a imprimir</small><small>' + num(n('carta:impressa')) + ' impressas · ' + num(n('carta:enviada')) + ' enviadas · ' + num(n('carta:devolvida')) + ' voltaram</small></div>'
      + '<div><b>' + num(sem) + '</b><small>sem contato</small><small>' + num(P.sem_herdeiro) + ' com o titular falecido sem herdeiro cadastrado</small></div>'
      + '<div><b>' + num(P.total) + '</b><small>pessoas na lista</small><small>' + num(P.herdeiros) + ' herdeiros · ' + Object.keys(P.identidades || {}).map(function(k){ return NOME_ID[k] + ' ' + num(P.identidades[k]); }).join(' · ') + '</small></div>'
      + '</div>'
      + '<div class="inf-bloco"><h3>1. E-mail</h3><p>Entra na fila dos Disparos com o modelo "Informativo honorários 2027 · VMM" e sai pela cota diária da caixa do escritório, a partir da hora escolhida. Quem pediu para não receber e-mails é pulado sozinho.</p>'
      + '<div class="inf-linha"><label>Quantos agora (até 500)<input class="curto" id="infQt" inputmode="numeric" value="' + Math.min(500, emailPend || 0) + '"></label>'
      + '<label>A partir de<input type="datetime-local" id="infQuando" value="' + amanha8() + '"></label>'
      + '<button class="btn btn-ouro" type="button" data-inf="email"' + (emailPend ? '' : ' disabled') + '>Pôr na fila dos Disparos</button>'
      + '<a class="btn" href="disparos_email.html" data-saga-mesma-aba>Ver a fila</a></div><div id="infEmailMsg"></div></div>'
      + '<div class="inf-bloco"><h3>2. Cartas</h3><p>Para quem não tem e-mail. Cada carta sai no papel timbrado da origem do processo, com "Prezado(a)" e o nome da pessoa. Imprima de 50 em 50, imprima as etiquetas na mesma ordem e marque o que ficou pronto.</p>'
      + '<div class="inf-linha"><label>Do nº<input class="curto" id="infDe" inputmode="numeric" value="' + (P.cartas_de || '') + '"></label>'
      + '<label>Até o nº<input class="curto" id="infAte" inputmode="numeric" value=""></label>'
      + '<button class="btn" type="button" data-inf="faixa">Mostrar as 50 seguintes</button></div><div id="infFaixa"></div></div>'
      + '<div class="inf-bloco"><h3>3. Lista</h3><div class="inf-linha"><div class="inf-abas pills" role="group" aria-label="Qual lista">'
      + [['email', 'E-mail'], ['carta', 'Carta'], ['sem_contato', 'Sem contato'], ['pulado', 'Não entraram'], ['fora', 'Fora da lista']].map(function(a){ return '<button class="pill' + (S.aba === a[0] ? ' active' : '') + '" type="button" data-inf-aba="' + a[0] + '">' + a[1] + '</button>'; }).join('')
      + '</div><label style="flex:1 1 200px">Buscar<input id="infBusca" type="search" value="' + esc(S.busca) + '" placeholder="Nome, código VMM ou cidade" style="width:100%"></label></div>'
      + '<div id="infLista"><div class="inf-msg">Carregando…</div></div><div id="infPag"></div></div>';
    $('infQt').addEventListener('input', function(){ this.value = this.value.replace(/\D/g, ''); });
    ['infDe', 'infAte'].forEach(function(id){ $(id).addEventListener('input', function(){ this.value = this.value.replace(/\D/g, ''); }); });
    var tb; $('infBusca').addEventListener('input', function(){ var v = this.value; clearTimeout(tb); tb = setTimeout(function(){ S.busca = v; if(S.pag) S.pag.inicio(); lista(); }, 300); });
    lista();
  }

  function filtroAba(){
    if(S.aba === 'pulado') return { canal: 'email', situacao: 'pulado_email' };
    if(S.aba === 'fora') return { situacao: 'fora' };
    return { canal: S.aba };
  }
  async function lista(){
    var el = $('infLista'); if(!el) return;
    if(!S.pag && window.SagaPaginacao) S.pag = SagaPaginacao.criar({ tela: 'informativo-clientes', rotulo: 'pessoas', padrao: 10, aoMudar: lista });
    var f = filtroAba(), off = S.pag ? S.pag.offset() : 0, qt = S.pag ? Math.min(500, S.pag.quantos()) : 50;
    try{
      var r = await rpc('informativo_itens', { p: Object.assign({ busca: S.busca, offset: off, limite: qt }, f) });
      var L = r.linhas || [];
      if(S.pag) S.pag.total(r.total || 0);
      el.innerHTML = L.length ? '<div class="inf-rola"><table class="inf-tab"><thead><tr><th>Nº</th><th>Destinatário</th><th>Contato</th><th>Situação</th></tr></thead><tbody>'
        + L.map(function(l){
          var cont = l.canal === 'email' ? esc(l.email || '') : [l.logradouro, l.numero].filter(Boolean).map(esc).join(', ') + (l.cidade ? '<br><small>' + esc(l.cidade + (l.uf ? '/' + l.uf : '') + (l.cep ? ' · CEP ' + cepFmt(l.cep) : '')) + '</small>' : '');
          return '<tr><td>' + num(l.num) + '</td><td><a href="ficha_cliente_padrao_metalico_FINAL.html?pessoa_id=' + encodeURIComponent(l.titular_id) + '&aba=localizacao">' + esc(l.destinatario) + '</a>'
            + (l.herdeiro ? '<br><small>herdeiro de ' + esc(l.titular) + '</small>' : '') + '<br><small>' + esc(l.codigo || '') + ' · ' + esc(NOME_ID[l.identidade] || '') + '</small></td>'
            + '<td>' + (cont || '<small>sem contato</small>') + '</td><td>' + esc(NOME_SIT[l.situacao] || l.situacao) + (l.motivo ? '<br><small>' + esc(l.motivo) + '</small>' : '') + '</td></tr>';
        }).join('') + '</tbody></table></div>' : '<div class="inf-msg">Ninguém nesta lista.</div>';
      if(S.pag) S.pag.render($('infPag'));
    }catch(e){ el.innerHTML = '<div class="inf-msg erro">Não foi possível ler a lista: ' + esc(erro(e)) + '</div>'; }
  }

  async function clique(e){
    var aba = e.target.closest('[data-inf-aba]');
    if(aba){ S.aba = aba.dataset.infAba; document.querySelectorAll('[data-inf-aba]').forEach(function(b){ b.classList.toggle('active', b === aba); }); if(S.pag) S.pag.inicio(); lista(); return; }
    var b = e.target.closest('[data-inf]'); if(!b) return;
    var a = b.dataset.inf;
    if(a === 'montar') return montar(b);
    if(a === 'email') return email(b);
    if(a === 'faixa') return faixa();
    if(a === 'imprimir') return imprimir(b);
    if(a === 'etiquetas') return etiquetas();
    if(a === 'marcar') return marcar(b.dataset.st, b);
  }

  async function montar(b){
    b.disabled = true; var t = b.textContent; b.textContent = 'Atualizando…';
    try{ var r = await rpc('informativo_montar', {}); S.painel = r; desenhar(); aviso('Lista atualizada: ' + num(r.novos) + ' novos, ' + num(r.atualizados) + ' mudaram, ' + num(r.sairam) + ' saíram.', 'success'); }
    catch(e){ aviso('Não foi possível atualizar a lista: ' + esc(erro(e)), 'error'); }
    finally{ b.disabled = false; b.textContent = t; }
  }

  async function email(b){
    var qt = parseInt($('infQt').value, 10) || 0, q = $('infQuando').value, msg = $('infEmailMsg');
    if(qt < 1){ msg.innerHTML = '<div class="inf-msg atencao">Diga quantos e-mails (de 1 a 500).</div>'; return; }
    var quando = q ? new Date(q) : null;
    if(q && isNaN(quando)){ msg.innerHTML = '<div class="inf-msg atencao">Data e hora inválidas.</div>'; return; }
    if(!confirmou(b, 'Confirmar: pôr ' + qt + ' na fila' + (quando ? ' a partir de ' + quando.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : ''))) return;
    b.disabled = true; msg.innerHTML = '<div class="inf-msg">Pondo na fila…</div>';
    try{
      var r = await rpc('informativo_email_enfileirar', { p_quantos: Math.min(500, qt), p_a_partir: quando ? quando.toISOString() : null });
      var pul = (r.pulados || []);
      msg.innerHTML = '<div class="inf-msg ok">' + num(r.na_fila) + ' e-mails na fila dos Disparos.' + (pul.length ? ' ' + num(pul.length) + ' não entraram: ' + pul.slice(0, 5).map(function(p){ return esc(p.nome) + ' (' + esc(p.motivo) + ')'; }).join('; ') + (pul.length > 5 ? '…' : '') + ' Veja em "Não entraram".' : '') + '</div>';
      S.painel = await rpc('informativo_painel', {}); var m2 = msg.innerHTML; desenhar(); $('infEmailMsg').innerHTML = m2;
    }catch(e){ msg.innerHTML = '<div class="inf-msg erro">Não foi possível pôr na fila: ' + esc(erro(e)) + '</div>'; b.disabled = false; }
  }

  async function faixa(){
    var de = parseInt($('infDe').value, 10) || 0, ate = parseInt($('infAte').value, 10) || 0, el = $('infFaixa');
    el.innerHTML = '<div class="inf-msg">Carregando…</div>';
    try{
      var p = { canal: 'carta', limite: 50 };
      if(de) p.de = de; if(ate) p.ate = ate;
      if(!ate) p.situacao = 'pendente';
      var r = await rpc('informativo_itens', { p: p });
      S.faixa = r.linhas || []; S.sel = {}; S.faixa.forEach(function(l){ S.sel[l.id] = 1; });
      if(!S.faixa.length){ el.innerHTML = '<div class="inf-msg">Nenhuma carta nessa faixa.</div>'; return; }
      $('infDe').value = S.faixa[0].num; $('infAte').value = S.faixa[S.faixa.length - 1].num;
      el.innerHTML = '<div class="inf-rola"><table class="inf-tab"><thead><tr><th><input type="checkbox" id="infTodos" checked aria-label="Marcar todas"></th><th>Nº</th><th>Destinatário</th><th>Endereço</th><th>Situação</th></tr></thead><tbody>'
        + S.faixa.map(function(l){ return '<tr><td><input type="checkbox" data-inf-it="' + esc(l.id) + '" checked></td><td>' + num(l.num) + '</td><td>' + esc(l.destinatario) + '<br><small>' + esc(NOME_ID[l.identidade]) + (l.herdeiro ? ' · herdeiro' : '') + '</small></td><td>'
          + [l.logradouro, l.numero, l.complemento].filter(Boolean).map(esc).join(', ') + '<br><small>' + esc([l.bairro, (l.cidade || '') + (l.uf ? '/' + l.uf : '')].filter(Boolean).join(' · ')) + ' · CEP ' + esc(cepFmt(l.cep)) + '</small></td><td>' + esc(NOME_SIT[l.situacao]) + '</td></tr>'; }).join('')
        + '</tbody></table></div>'
        + '<div class="inf-linha"><button class="btn btn-ouro" type="button" data-inf="imprimir">Imprimir as cartas (PDF)</button><button class="btn" type="button" data-inf="etiquetas">Etiquetas</button><span style="flex:1"></span>'
        + '<button class="btn" type="button" data-inf="marcar" data-st="impressa">Marcar impressas</button><button class="btn" type="button" data-inf="marcar" data-st="enviada">Marcar enviadas</button><button class="btn" type="button" data-inf="marcar" data-st="devolvida">Voltou dos Correios</button></div>'
        + '<div class="inf-prog" id="infProgBar" hidden><i id="infProg"></i></div><div id="infFaixaMsg"></div>';
      $('infTodos').addEventListener('change', function(){ var on = this.checked; el.querySelectorAll('[data-inf-it]').forEach(function(c){ c.checked = on; if(on) S.sel[c.dataset.infIt] = 1; else delete S.sel[c.dataset.infIt]; }); });
      el.addEventListener('change', function(ev){ var c = ev.target.closest('[data-inf-it]'); if(c){ if(c.checked) S.sel[c.dataset.infIt] = 1; else delete S.sel[c.dataset.infIt]; } });
    }catch(e){ el.innerHTML = '<div class="inf-msg erro">Não foi possível ler a faixa: ' + esc(erro(e)) + '</div>'; }
  }
  function escolhidas(){ return S.faixa.filter(function(l){ return S.sel[l.id]; }); }

  async function timbradoDe(ident){
    if(!S.timbrados) S.timbrados = await SagaTimbrado.listar(sb());
    var t = S.timbrados.find(function(x){ return x.chave === ident; }) || S.timbrados.find(function(x){ return (x.nome || '').toLowerCase().indexOf(ident === 'vmm' ? 'victor' : ident) >= 0; });
    if(!t) throw new Error('o papel timbrado ' + NOME_ID[ident] + ' não está cadastrado no SAGA');
    return t;
  }
  function blocosPara(l){
    var tx = ((S.painel || {}).texto || {}).blocos || {}, base = tx[l.identidade] || tx.vmm;
    if(!base || !base.length) throw new Error('o texto do informativo não está no banco');
    /* no PDF do SAGA a folha já tem o espaço próprio: as linhas em branco do Word levariam a assinatura para uma 2ª página */
    return base.filter(function(b){ return b.tipo !== 'branco'; }).map(function(b){
      if(b.tipo === 'paragrafo' && /^Prezado\(a\)/.test(b.texto || '')) return { tipo: 'paragrafo', texto: 'Prezado(a) ' + nomeBonito(l.destinatario) + ',' };
      return b;
    });
  }
  /* confirmação dentro da tela: o 1º clique pede a confirmação no próprio botão, o 2º faz (volta sozinho em 6 s) */
  function confirmou(b, texto){
    if(b.dataset.infConf === '1'){ delete b.dataset.infConf; clearTimeout(b._infT); if(b._infTxt) b.textContent = b._infTxt; return true; }
    b._infTxt = b.textContent; b.dataset.infConf = '1'; b.textContent = texto;
    b._infT = setTimeout(function(){ delete b.dataset.infConf; b.textContent = b._infTxt; }, 6000);
    return false;
  }
  function prog(f, t){ var b = $('infProgBar'), i = $('infProg'); if(b) b.hidden = false; if(i) i.style.width = (100 * f / Math.max(1, t)) + '%'; }

  async function imprimir(b){
    var L = escolhidas(), msg = $('infFaixaMsg');
    if(!L.length){ msg.innerHTML = '<div class="inf-msg atencao">Marque pelo menos uma carta.</div>'; return; }
    if(window.registrarImpressao && !(await window.registrarImpressao('informativo aos clientes', L.length, 'Informativo honorários 2027 · nº ' + L[0].num + ' a ' + L[L.length - 1].num))) return;
    b.disabled = true; msg.innerHTML = '<div class="inf-msg">Montando o PDF…</div>';
    var falhas = [];
    try{
      if(!window.PDFLib) await carregar('vendor/pdf-lib-1.17.1/pdf-lib.min.js');
      var final = await PDFLib.PDFDocument.create(), feitos = 0;
      for(var i = 0; i < L.length; i++){
        var l = L[i];
        try{
          var t = await timbradoDe(l.identidade);
          var r = await SagaTimbrado.gerar({ sb: sb(), timbrado: t, blocos: blocosPara(l), formato: 'pdf', titulo: 'Informativo honorários 2027' });
          var d = await PDFLib.PDFDocument.load(r.bytes);
          var pgs = await final.copyPages(d, d.getPageIndices()); pgs.forEach(function(p){ final.addPage(p); });
          feitos++;
        }catch(e){ falhas.push('nº ' + l.num + ' ' + l.destinatario + ': ' + erro(e)); S.sel[l.id] = 0; var ck = document.querySelector('[data-inf-it="' + l.id + '"]'); if(ck) ck.checked = false; }
        prog(i + 1, L.length);
      }
      if(feitos){
        var bytes = await final.save();
        SagaTimbrado.baixar(bytes, 'Informativo honorarios 2027 - n ' + L[0].num + ' a ' + L[L.length - 1].num + '.pdf', 'application/pdf');
      }
      msg.innerHTML = '<div class="inf-msg ' + (falhas.length ? 'atencao' : 'ok') + '">' + num(feitos) + ' cartas no PDF (' + num(final.getPageCount()) + ' páginas). Depois de imprimir, imprima as etiquetas e marque as impressas.'
        + (falhas.length ? '<br><b>Ficaram fora do PDF (e desmarcadas):</b><br>' + falhas.map(esc).join('<br>') : '') + '</div>';
    }catch(e){ msg.innerHTML = '<div class="inf-msg erro">Não foi possível montar o PDF: ' + esc(erro(e)) + '</div>'; }
    finally{ b.disabled = false; }
  }
  function carregar(src){ return new Promise(function(ok, falha){ var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function(){ falha(new Error('não carregou ' + src + '. Atualize a página (F5)')); }; document.head.appendChild(s); }); }

  function etiquetas(){
    var L = escolhidas();
    if(!L.length){ $('infFaixaMsg').innerHTML = '<div class="inf-msg atencao">Marque pelo menos uma carta.</div>'; return; }
    if(!window.C || !window.abrirEtiquetas){ $('infFaixaMsg').innerHTML = '<div class="inf-msg erro">As etiquetas da tela Cartas não carregaram. Atualize a página (F5).</div>'; return; }
    window.C.etqLista = L.slice();
    window.C.etqDados = function(l){
      var rua = [l.logradouro, l.numero].filter(Boolean).join(', ');
      return { nome: l.destinatario, rua: rua, complemento: l.complemento || '', bairro: l.bairro || '', cidade: l.cidade || '', uf: l.uf || '', cep: cepFmt(l.cep),
        endereco: [rua, l.complemento, l.bairro, [l.cidade, l.uf].filter(Boolean).join('/'), l.cep ? 'CEP ' + cepFmt(l.cep) : ''].filter(Boolean).join(' - '),
        num_lote: 'nº ' + l.num + ' · Informativo 2027', tipo_acao: '', processo: '', cpf: '' };
    };
    var me = $('moEtq'); if(me && document.body.lastElementChild !== me) document.body.appendChild(me);
    window.abrirEtiquetas();
  }

  async function marcar(st, b){
    var L = escolhidas(), msg = $('infFaixaMsg');
    if(!L.length){ msg.innerHTML = '<div class="inf-msg atencao">Marque pelo menos uma carta.</div>'; return; }
    var nome = NOME_SIT[st];
    if(!confirmou(b, 'Confirmar: ' + L.length + ' como "' + nome + '"')) return;
    b.disabled = true;
    try{
      var r = await rpc('informativo_marcar', { p_ids: L.map(function(l){ return l.id; }), p_situacao: st, p_motivo: null });
      aviso(num(r.mudou) + ' cartas agora em "' + nome + '".', 'success');
      S.painel = await rpc('informativo_painel', {}); desenhar();
    }catch(e){ msg.innerHTML = '<div class="inf-msg erro">Não foi possível marcar: ' + esc(erro(e)) + '</div>'; b.disabled = false; }
  }

  async function iniciar(){
    var botoes = document.querySelector('.page-head .botoes'); if(!botoes || $('btnInformativo')) return;
    var admin = false;
    try{ var r = await sb().rpc('eh_admin_sistema'); admin = r.data === true; }catch(e){}
    if(!admin) return;
    var b = document.createElement('button'); b.className = 'btn'; b.type = 'button'; b.id = 'btnInformativo'; b.textContent = 'Informativo aos clientes';
    botoes.insertBefore(b, botoes.firstChild);
    b.addEventListener('click', abrir);
    if(/[?&]informativo=1\b/.test(location.search)) abrir();
  }
  window.SagaInformativoClientes = { abrir: abrir, _blocosPara: blocosPara, _nomeBonito: nomeBonito };
  function quandoPronto(){ if(window._sb) iniciar(); else setTimeout(quandoPronto, 200); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', quandoPronto); else quandoPronto();
})();
