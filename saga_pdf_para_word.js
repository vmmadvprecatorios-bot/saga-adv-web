/* SAGA · PDF ou foto para Word (25/12/2026, Dr. Victor pelo Diário 8: "quero poder subir uma imagem ou PDF e extrair o
   texto para Word, devidamente organizado, tal qual estava no PDF")
   Tudo NESTE navegador (LGPD): o arquivo nunca vai para site de fora.
   - PDF com texto: o texto de cada página pelo pdf.js, com a posição, o tamanho e a letra de cada pedaço;
   - página escaneada e foto: lida pela imagem com o Tesseract guardado no site (vendor/tesseract-6.0.1), aumentada,
     em cinza e endireitada (o mesmo preparo do SagaLeitorDocs).
   Depois organiza: linhas → parágrafos (sem quebra no meio da frase), títulos, centralizado/à direita, recuo de citação,
   listas, TABELAS pelas colunas alinhadas, quebra de página, cabeçalho e rodapé repetidos (tirados do corpo ou levados
   para o cabeçalho/rodapé do Word), hifenização de fim de linha desfeita, letra parecida com a do original.
   Uso: SagaPdfParaWord.ler(itens [{file, rot}], {progresso(i,n,txt), cancelado(), imagens}) → {paginas, erros}
        SagaPdfParaWord.organizar(paginas, {cabRod:'tirar'|'manter', letra:'auto'|'serifa'|'sem', quebras:true}) → org
        SagaPdfParaWord.docx(org) → Uint8Array (.docx) · .txt(org) → string · .htmlPagina(org, n) → HTML da prévia */
(function(){
  'use strict';
  var PDFJS = 'vendor/pdfjs-4.10.38/', OCR = 'vendor/tesseract-6.0.1/';
  var _pdfjs = null, _ocr = null;
  function esc(v){ if(window.sagaEsc) return window.sagaEsc(v); return String(v == null ? '' : v).replace(/[&<>"'`]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;', '`':'&#96;' }[c]; }); }
  function pdfjs(){
    if(!_pdfjs) _pdfjs = import(new URL(PDFJS + 'pdf.min.mjs', location.href).href).then(function(m){ m.GlobalWorkerOptions.workerSrc = new URL(PDFJS + 'pdf.worker.min.mjs', location.href).href; return m; })
      .catch(function(e){ _pdfjs = null; throw new Error('o leitor de PDF não carregou (' + (e && e.message || e) + ')'); });
    return _pdfjs;
  }
  function tesseract(){
    if(window.Tesseract && window.Tesseract.createWorker) return Promise.resolve(window.Tesseract);
    if(!_ocr) _ocr = new Promise(function(ok, falha){
      var s = document.createElement('script'); s.src = OCR + 'tesseract.min.js';
      s.onload = function(){ window.Tesseract ? ok(window.Tesseract) : falha(new Error('o leitor de imagem não carregou')); };
      s.onerror = function(){ _ocr = null; s.remove(); falha(new Error('não foi possível carregar o leitor de imagem (' + OCR + 'tesseract.min.js)')); };
      document.head.appendChild(s);
    });
    return _ocr;
  }
  async function trabalhador(aviso){
    var T = await tesseract(), base = new URL(OCR, document.baseURI || location.href).href;
    var w = await T.createWorker('por', 1, { workerPath: base + 'worker.min.js', corePath: base + 'core', langPath: base + 'lang', gzip: true, workerBlobURL: false,
      logger: function(m){ if(aviso && m && m.status === 'recognizing text') aviso(Math.round((m.progress || 0) * 100)); } });
    await w.setParameters({ preserve_interword_spaces: '1', user_defined_dpi: '300' });
    return w;
  }
  var pausa = function(){ return new Promise(function(ok){ setTimeout(ok, 0); }); };
  function Cancelado(){ var e = new Error('leitura cancelada'); e.cancelado = true; return e; }

  /* ---------- imagem: cinza, tema escuro invertido; conta os pixels escuros (página em branco) ---------- */
  function cinza(ctx, c){
    var px = ctx.getImageData(0, 0, c.width, c.height), d = px.data, soma = 0, n = d.length / 4;
    for(var i = 0; i < d.length; i += 4){ var y = d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114; d[i] = d[i + 1] = d[i + 2] = y; soma += y; }
    var inv = soma / n < 115, escuros = 0;
    for(i = 0; i < d.length; i += 4){ if(inv) d[i] = d[i + 1] = d[i + 2] = 255 - d[i]; if(d[i] < 140) escuros++; }
    ctx.putImageData(px, 0, 0);
    return { escuros: escuros / n };
  }
  function miniaturaDe(canvas, largura){
    var k = Math.min(1, largura / canvas.width), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(canvas.width * k)); c.height = Math.max(1, Math.round(canvas.height * k));
    var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(canvas, 0, 0, c.width, c.height);
    var u = c.toDataURL('image/jpeg', 0.72); c.width = c.height = 0; return u;
  }
  async function abrirImagem(file, rot){
    var bmp;
    try{ bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
    catch(e){
      if(/\.hei[cf]$/i.test(file.name || '') || /heic|heif/.test(file.type || '')) throw new Error('é uma foto HEIC do iPhone, que este navegador não abre. No iPhone: Ajustes > Câmera > Formatos > "Mais Compatível", ou envie a foto pelo próprio iPhone (o Safari já converte)');
      throw new Error('o navegador não abriu a imagem (arquivo corrompido ou formato desconhecido; salve como JPG ou PNG e tente de novo)');
    }
    rot = ((rot || 0) % 360 + 360) % 360;
    var w = bmp.width, h = bmp.height, de = rot % 180 ? [h, w] : [w, h];
    var esc_ = Math.max(1, Math.min(3, 2600 / de[0], 9000 / de[1])), c = document.createElement('canvas');
    c.width = Math.round(de[0] * esc_); c.height = Math.round(de[1] * esc_);
    var ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.translate(c.width / 2, c.height / 2); ctx.rotate(rot * Math.PI / 180);
    ctx.drawImage(bmp, -w * esc_ / 2, -h * esc_ / 2, w * esc_, h * esc_);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    try{ bmp.close(); }catch(e){}
    return c;
  }

  /* ---------- letra: nome no PDF → família no Word ---------- */
  var FAMILIAS = [
    [/times|tinos|liberationserif|nimbusrom/i, 'Times New Roman', true], [/garamond/i, 'Garamond', true], [/cambria|caladea/i, 'Cambria', true],
    [/georgia/i, 'Georgia', true], [/bookantiqua|palatino|book ?antiqua/i, 'Book Antiqua', true], [/bookman/i, 'Bookman Old Style', true],
    [/centuryschool/i, 'Century Schoolbook', true], [/calibri|carlito/i, 'Calibri', false], [/arial|helvetica|arimo|liberationsans|nimbussan/i, 'Arial', false],
    [/verdana/i, 'Verdana', false], [/tahoma/i, 'Tahoma', false], [/segoe/i, 'Segoe UI', false], [/centurygothic/i, 'Century Gothic', false],
    [/trebuchet/i, 'Trebuchet MS', false], [/montserrat/i, 'Montserrat', false], [/opensans/i, 'Open Sans', false], [/roboto/i, 'Roboto', false],
    [/courier|consola|mono/i, 'Courier New', false]
  ];
  function fonteDe(nome, generica){
    var n = String(nome || '').replace(/^[A-Z]{6}\+/, '').replace(/[\s_]/g, '');
    for(var i = 0; i < FAMILIAS.length; i++) if(FAMILIAS[i][0].test(n)) return { nome: FAMILIAS[i][1], serifa: FAMILIAS[i][2] };
    if(/serif/i.test(generica || '') && !/sans/i.test(generica || '')) return { nome: 'Times New Roman', serifa: true };
    if(/mono/i.test(generica || '')) return { nome: 'Courier New', serifa: false };
    if(/roman|serif|book|minion|antiqua/i.test(n)) return { nome: 'Times New Roman', serifa: true };
    return { nome: 'Arial', serifa: false };
  }

  /* ---------- PDF com texto: itens com posição ---------- */
  async function linhasDoTexto(lib, pg, vp){
    var tc = await pg.getTextContent({ includeMarkedContent: false }), ops = null;
    try{ ops = await pg.getOperatorList(); }catch(e){}
    var fontes = {};
    function fonte(fn){
      if(fontes[fn]) return fontes[fn];
      var st = tc.styles[fn] || {}, real = null;
      try{ if(pg.commonObjs.has(fn)) real = pg.commonObjs.get(fn); }catch(e){}
      var nome = real && (real.name || real.loadedName) || st.fontFamily || '';
      var f = fonteDe(nome, st.fontFamily);
      f.b = !!(real && (real.bold || real.black)) || /bold|black|heavy|semibold|demi|negrito/i.test(nome);
      f.i = !!(real && real.italic) || /italic|oblique/i.test(nome);
      return (fontes[fn] = f);
    }
    var itens = [];
    tc.items.forEach(function(it){
      if(!it || typeof it.str !== 'string') return;
      var t = it.str.replace(/\u00a0/g, ' ');
      if(!t.trim()) return;
      var m = lib.Util.transform(vp.transform, it.transform);
      var s = Math.hypot(m[2], m[3]) || Math.abs(it.height) || 10;
      if(Math.abs(m[1]) > Math.abs(m[0]) * 0.3) return; /* texto em pé (carimbo de lado): fica de fora */
      var x0 = m[4], larg = it.width * (vp.scale || 1);
      var f = fonte(it.fontName);
      /* espaços do começo e do fim viram espaço no texto, sem mudar a posição */
      itens.push({ x0: x0, x1: x0 + larg, y: m[5], s: s, t: t, f: f.nome, serifa: f.serifa, b: f.b, i: f.i });
    });
    return { itens: itens, ops: ops };
  }
  function montarLinhas(itens){
    itens.sort(function(a, b){ return a.y - b.y || a.x0 - b.x0; });
    var linhas = [];
    itens.forEach(function(it){
      var L = null;
      for(var k = linhas.length - 1; k >= 0 && k >= linhas.length - 4; k--){
        var c = linhas[k];
        if(Math.abs(c.y - it.y) <= Math.max(2, Math.min(c.s, it.s) * 0.45)){ L = c; break; }
      }
      if(!L){ L = { y: it.y, s: it.s, itens: [] }; linhas.push(L); }
      L.itens.push(it);
      if(it.s > L.s && it.t.trim().length > 1) L.s = it.s;
    });
    linhas.forEach(fecharLinha);
    linhas.sort(function(a, b){ return a.y - b.y; });
    return linhas;
  }
  function fecharLinha(L){
    L.itens.sort(function(a, b){ return a.x0 - b.x0; });
    /* tamanho que manda na linha: o da maior parte do texto (expoente/nota não muda) */
    var cont = {};
    L.itens.forEach(function(it){ var k = Math.round(it.s * 2) / 2; cont[k] = (cont[k] || 0) + it.t.length; });
    var best = null; Object.keys(cont).forEach(function(k){ if(best === null || cont[k] > cont[best]) best = k; });
    L.s = +best || L.s;
    L.x0 = L.itens[0].x0; L.x1 = Math.max.apply(null, L.itens.map(function(i){ return i.x1; }));
    /* pedaços separados por um vão grande (colunas de tabela) */
    var segs = [], cur = null, prev = null;
    L.itens.forEach(function(it){
      var vao = prev ? it.x0 - prev.x1 : 0;
      if(!cur || vao > Math.max(L.s * 1.3, 9)){ cur = { x0: it.x0, x1: it.x1, itens: [] }; segs.push(cur); }
      else if(prev && vao > L.s * 0.12 && !/\s$/.test(prev.t) && !/^\s/.test(it.t)) it.esp = true;
      cur.itens.push(it); cur.x1 = Math.max(cur.x1, it.x1); prev = it;
    });
    L.segs = segs;
    segs.forEach(function(sg){ sg.runs = runsDe(sg.itens); sg.texto = textoRuns(sg.runs); });
    L.runs = []; segs.forEach(function(sg, i){ if(i) L.runs.push({ t: ' ' }); L.runs = L.runs.concat(sg.runs); });
    L.runs = juntarRuns(L.runs);
    L.texto = textoRuns(L.runs).replace(/\s+/g, ' ').trim();
    var letras = L.texto.replace(/[^A-Za-zÀ-ÿ]/g, '');
    L.negrito = L.itens.every(function(it){ return it.b || !it.t.trim(); });
    L.caixaAlta = letras.length >= 3 && letras === letras.toUpperCase();
    return L;
  }
  function runsDe(itens){
    var r = [];
    itens.forEach(function(it){
      var t = it.t; if(it.esp) t = ' ' + t;
      r.push({ t: t, b: it.b, i: it.i, s: it.s, f: it.f, serifa: it.serifa, duv: it.duv });
    });
    return juntarRuns(r);
  }
  function mesmoEstilo(a, b){ return !!a.b === !!b.b && !!a.i === !!b.i && a.f === b.f && Math.abs((a.s || 0) - (b.s || 0)) < 0.6 && !!a.duv === !!b.duv && !a.campo && !b.campo; }
  function juntarRuns(r){
    var out = [];
    r.forEach(function(x){
      if(!x || !x.t) return;
      var u = out[out.length - 1];
      if(u && (mesmoEstilo(u, x) || (!x.f && !x.campo))){ u.t += x.t; return; }
      out.push(Object.assign({}, x));
    });
    return out;
  }
  function textoRuns(r){ return r.map(function(x){ return x.t; }).join(''); }

  /* ---------- imagens dentro do PDF (opcional): onde estão, recortadas da página desenhada ---------- */
  function figurasDaPagina(lib, ops, vp){
    if(!ops || !ops.fnArray) return [];
    var O = lib.OPS, pilha = [], ctm = [1, 0, 0, 1, 0, 0], out = [];
    for(var i = 0; i < ops.fnArray.length; i++){
      var fn = ops.fnArray[i], a = ops.argsArray[i];
      if(fn === O.save) pilha.push(ctm.slice());
      else if(fn === O.restore){ if(pilha.length) ctm = pilha.pop(); }
      else if(fn === O.transform) ctm = lib.Util.transform(ctm, a);
      else if(fn === O.paintImageXObject || fn === O.paintInlineImageXObject || fn === O.paintJpegXObject || fn === O.paintImageXObjectRepeat){
        var p = [[0, 0], [1, 0], [0, 1], [1, 1]].map(function(q){ return lib.Util.applyTransform(lib.Util.applyTransform(q, ctm), vp.transform); });
        var xs = p.map(function(q){ return q[0]; }), ys = p.map(function(q){ return q[1]; });
        var r = { x0: Math.max(0, Math.min.apply(null, xs)), x1: Math.min(vp.width, Math.max.apply(null, xs)), y0: Math.max(0, Math.min.apply(null, ys)), y1: Math.min(vp.height, Math.max.apply(null, ys)) };
        var area = (r.x1 - r.x0) * (r.y1 - r.y0);
        if(r.x1 - r.x0 > 24 && r.y1 - r.y0 > 24 && area < vp.width * vp.height * 0.85) out.push(r);
      }
    }
    return out;
  }
  async function recortarFiguras(pg, vp, figs){
    if(!figs.length) return [];
    var k = 2, v2 = pg.getViewport({ scale: k }), c = document.createElement('canvas');
    c.width = Math.ceil(v2.width); c.height = Math.ceil(v2.height);
    var ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    await pg.render({ canvasContext: ctx, viewport: v2 }).promise;
    var out = [];
    for(var i = 0; i < figs.length; i++){
      var f = figs[i], w = Math.round((f.x1 - f.x0) * k), h = Math.round((f.y1 - f.y0) * k);
      var cc = document.createElement('canvas'); cc.width = w; cc.height = h;
      cc.getContext('2d').drawImage(c, Math.round(f.x0 * k), Math.round(f.y0 * k), w, h, 0, 0, w, h);
      var blob = await new Promise(function(ok){ cc.toBlob(ok, 'image/png'); }); cc.width = cc.height = 0;
      if(blob) out.push({ x0: f.x0, x1: f.x1, y0: f.y0, y1: f.y1, png: new Uint8Array(await blob.arrayBuffer()) });
    }
    c.width = c.height = 0;
    return out;
  }

  /* ---------- leitura pela imagem: linhas com a posição de cada palavra ---------- */
  async function lerImagem(w, canvas, larguraPt){
    var r = await w.recognize(canvas, { rotateAuto: true }, { text: true, blocks: true });
    var d = (r && r.data) || {}, k = larguraPt / canvas.width, linhas = [];
    (d.blocks || []).forEach(function(bl){ (bl.paragraphs || []).forEach(function(pa){ (pa.lines || []).forEach(function(li){
      var ws = (li.words || []).filter(function(x){ return x && String(x.text || '').trim(); });
      if(!ws.length) return;
      var hs = ws.map(function(x){ return x.bbox.y1 - x.bbox.y0; }).sort(function(a, b){ return a - b; });
      var alt = hs[Math.min(hs.length - 1, Math.floor(hs.length * 0.9))] * k, s = Math.max(5, alt);
      var base = (li.baseline && isFinite(li.baseline.y0)) ? ((li.baseline.y0 + li.baseline.y1) / 2) * k : li.bbox.y1 * k;
      var itens = ws.map(function(x, j){
        return { x0: x.bbox.x0 * k, x1: x.bbox.x1 * k, y: base, s: s, t: (j ? ' ' : '') + String(x.text), f: null, serifa: null, b: false, i: false, duv: (x.confidence || 0) < 60 };
      });
      linhas.push(fecharLinha({ y: base, s: s, itens: itens }));
    }); }); });
    linhas.sort(function(a, b){ return a.y - b.y; });
    /* o tamanho lido pela imagem varia de linha para linha: perto do tamanho comum da página, fica o comum */
    var ss = linhas.map(function(L){ return L.s; }).sort(function(a, b){ return a - b; }), comum = ss[Math.floor(ss.length / 2)] || 10;
    linhas.forEach(function(L){ if(Math.abs(L.s - comum) <= comum * 0.3){ L.s = comum; L.itens.forEach(function(it){ it.s = comum; }); } });
    return { linhas: linhas, confianca: Math.round(d.confidence || 0), texto: String(d.text || '') };
  }

  /* ---------- ler os arquivos, página por página ---------- */
  async function ler(itens, op){
    op = op || {};
    var prog = op.progresso || function(){}, cancel = op.cancelado || function(){ return false; };
    var paginas = [], erros = [], w = null, lib = null;
    /* conta as páginas para a barra */
    var total = 0, docs = [];
    for(var a = 0; a < itens.length; a++){
      var f = itens[a].file, nome = f.name || ('arquivo ' + (a + 1));
      if(/\.pdf$/i.test(nome) || f.type === 'application/pdf'){
        try{
          lib = lib || await pdfjs();
          var by = new Uint8Array(await f.arrayBuffer());
          var doc = await lib.getDocument({ data: by, isEvalSupported: false, fontExtraProperties: true }).promise;
          docs.push({ tipo: 'pdf', nome: nome, doc: doc }); total += doc.numPages;
        }catch(e){
          var n = (e && (e.name + ' ' + e.message)) || '';
          erros.push({ arquivo: nome, tipo: 'erro', motivo: /password/i.test(n) ? 'o PDF tem senha. Abra-o, salve uma cópia sem senha (ou use "Juntar PDFs" aqui no Editor, que pede a senha) e tente de novo' : (/invalid|corrupt/i.test(n) ? 'o arquivo não tem a estrutura de um PDF válido (pode estar corrompido; baixe de novo)' : 'não consegui abrir o PDF (' + (e && e.message || e) + ')') });
        }
      }else{ docs.push({ tipo: 'img', nome: nome, file: f, rot: itens[a].rot || 0 }); total += 1; }
    }
    var feitas = 0;
    try{
      for(var di = 0; di < docs.length; di++){
        var D = docs[di];
        if(D.tipo === 'img'){
          if(cancel()) throw Cancelado();
          prog(feitas, total, D.nome + ': preparando a imagem…');
          var cv;
          try{ cv = await abrirImagem(D.file, D.rot); }
          catch(e){ erros.push({ arquivo: D.nome, tipo: 'erro', motivo: e.message }); feitas++; continue; }
          var mini = miniaturaDe(cv, 360), wpt = 595.28, hpt = wpt * cv.height / cv.width;
          var ctx = cv.getContext('2d', { willReadFrequently: true }), est = cinza(ctx, cv);
          var pag = { arquivo: D.nome, nArq: 1, w: wpt, h: hpt, imagem: true, miniatura: mini, linhas: [], figuras: [], confianca: null };
          if(est.escuros < 0.002){ pag.vazia = 'branco'; }
          else{
            if(!w) w = await trabalhador(function(p){ prog(feitas + p / 100, total, D.nome + ': lendo a imagem… ' + p + '%'); });
            var li = await lerImagem(w, cv, wpt);
            pag.linhas = li.linhas; pag.confianca = li.confianca;
            if(li.texto.replace(/\s/g, '').length < 3) pag.vazia = 'ilegivel'; else if(li.confianca < 45) pag.incerta = true;
          }
          cv.width = cv.height = 0;
          paginas.push(pag); feitas++; await pausa(); continue;
        }
        var doc2 = D.doc;
        for(var i = 1; i <= doc2.numPages; i++){
          if(cancel()) throw Cancelado();
          prog(feitas, total, D.nome + ': página ' + i + ' de ' + doc2.numPages + '…');
          var pg;
          try{ pg = await doc2.getPage(i); }
          catch(e){ erros.push({ arquivo: D.nome, pagina: i, tipo: 'erro', motivo: 'a página não abriu (' + (e && e.message || e) + ')' }); feitas++; continue; }
          var vp = pg.getViewport({ scale: 1 }), r = await linhasDoTexto(lib, pg, vp);
          var pag2 = { arquivo: D.nome, nArq: i, w: vp.width, h: vp.height, imagem: false, linhas: [], figuras: [], confianca: null };
          var chars = r.itens.reduce(function(s, x){ return s + x.t.replace(/\s/g, '').length; }, 0);
          /* desenha a página (miniatura; e para a leitura pela imagem, se precisar) */
          var esc2 = chars < 40 ? 2.4 : 0.6, v2 = pg.getViewport({ scale: esc2 }), c2 = document.createElement('canvas');
          c2.width = Math.round(v2.width); c2.height = Math.round(v2.height);
          var x2 = c2.getContext('2d', { willReadFrequently: true }); x2.fillStyle = '#fff'; x2.fillRect(0, 0, c2.width, c2.height);
          try{ await pg.render({ canvasContext: x2, viewport: v2 }).promise; }catch(e){}
          pag2.miniatura = miniaturaDe(c2, 360);
          if(chars >= 40){
            pag2.linhas = montarLinhas(r.itens);
            if(op.imagens){ try{ pag2.figuras = await recortarFiguras(pg, vp, figurasDaPagina(lib, r.ops, vp)); }catch(e){ erros.push({ arquivo: D.nome, pagina: i, tipo: 'atencao', motivo: 'as imagens desta página não puderam ser levadas (' + (e && e.message || e) + ')' }); } }
          }else{
            pag2.imagem = true;
            var est2 = cinza(x2, c2);
            if(est2.escuros < 0.002 && !chars){ pag2.vazia = 'branco'; }
            else{
              if(!w) w = await trabalhador(function(p){ prog(feitas + p / 100, total, D.nome + ': página ' + i + ' (lendo a imagem) ' + p + '%'); });
              var li2 = await lerImagem(w, c2, vp.width);
              pag2.linhas = li2.linhas; pag2.confianca = li2.confianca;
              if(li2.texto.replace(/\s/g, '').length < 3) pag2.vazia = 'ilegivel'; else if(li2.confianca < 45) pag2.incerta = true;
            }
          }
          c2.width = c2.height = 0;
          try{ pg.cleanup(); }catch(e){}
          paginas.push(pag2); feitas++; await pausa();
        }
      }
    }finally{
      if(w){ try{ await w.terminate(); }catch(e){} }
      docs.forEach(function(D){ if(D.doc){ try{ D.doc.destroy(); }catch(e){} } });
    }
    prog(total, total, 'Organizando o texto…');
    paginas.forEach(function(p, i){ p.n = i + 1; });
    return { paginas: paginas, erros: erros };
  }

  /* =====================================================================
     ORGANIZAR: linhas → blocos (título, parágrafo, lista, tabela, figura)
     ===================================================================== */
  function moda(vals, passo){
    var c = {}, best = null;
    vals.forEach(function(v){ var k = Math.round(v / passo) * passo; c[k] = (c[k] || 0) + 1; });
    Object.keys(c).forEach(function(k){ if(best === null || c[k] > c[best]) best = k; });
    return best === null ? null : +best;
  }
  function pct(vals, p){ if(!vals.length) return 0; var s = vals.slice().sort(function(a, b){ return a - b; }); return s[Math.min(s.length - 1, Math.max(0, Math.floor(p * (s.length - 1))))]; }
  function norm(t){ return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\d+/g, '#').replace(/\s+/g, ' ').trim(); }
  var RX_NUM_PAG = /^(?:p[aá]gina|p[aá]g\.?|fls?\.?|folha)?\s*[-–(]?\s*\d{1,4}\s*(?:(?:\/|de|of)\s*\d{1,4})?\s*[-–)]?$/i;

  /* cabeçalho e rodapé: linhas no alto ou no pé que se repetem nas páginas (o número da página muda) */
  function marcarCabRod(paginas){
    var cab = [], rod = [], conta = {}, nP = paginas.filter(function(p){ return p.linhas.length; }).length;
    if(nP < 2) return { cab: cab, rod: rod };
    paginas.forEach(function(p){
      var vistos = {};
      p.linhas.forEach(function(L, i){
        var topo = L.y < p.h * 0.14 && i < 4, pe = L.y > p.h * 0.86 && i >= p.linhas.length - 4;
        if(!topo && !pe) return;
        var k = (topo ? 'c:' : 'r:') + norm(L.texto);
        if(!vistos[k]){ vistos[k] = 1; conta[k] = (conta[k] || 0) + 1; }
      });
    });
    var min = Math.max(2, Math.ceil(nP * 0.5));
    paginas.forEach(function(p){
      p.linhas.forEach(function(L, i){
        var topo = L.y < p.h * 0.14 && i < 4, pe = L.y > p.h * 0.86 && i >= p.linhas.length - 4;
        if(!topo && !pe) return;
        var k = (topo ? 'c:' : 'r:') + norm(L.texto);
        var repete = conta[k] >= min, soNumero = RX_NUM_PAG.test(L.texto.trim()) && (L.y < p.h * 0.1 || L.y > p.h * 0.9);
        if(repete || soNumero){
          L.cabRod = topo ? 'cab' : 'rod';
          var lista = topo ? cab : rod;
          if(!lista.some(function(x){ return x.k === k; })) lista.push({ k: k, L: L, pag: p });
        }
      });
    });
    return { cab: cab, rod: rod };
  }
  /* o número da página dentro do cabeçalho/rodapé vira o campo PAGE do Word */
  function runsComCampo(L, pag){
    var out = [];
    L.runs.forEach(function(r){
      var t = r.t, re = new RegExp('(^|\\D)(' + pag.nArq + ')(?!\\d)'), m = re.exec(t);
      if(m && (RX_NUM_PAG.test(L.texto.trim()) || /p[aá]g|fls?|folha|\//i.test(t))){
        var ini = m.index + m[1].length;
        if(ini) out.push(Object.assign({}, r, { t: t.slice(0, ini) }));
        out.push(Object.assign({}, r, { t: m[2], campo: 'PAGE' }));
        var resto = t.slice(ini + m[2].length);
        if(resto) out.push(Object.assign({}, r, { t: resto }));
      }else out.push(Object.assign({}, r));
    });
    return out;
  }

  /* duas colunas de texto (diário oficial): as linhas são lidas coluna por coluna */
  function separarColunas(p, esq, dir){
    var L = p.linhas.filter(function(x){ return !x.cabRod; });
    if(L.length < 10) return null;
    var larg = dir - esq, melhor = null;
    for(var g = esq + larg * 0.35; g <= esq + larg * 0.65; g += 4){
      var cortadas = 0, cruzam = 0;
      L.forEach(function(x){
        var cruza = x.segs.some(function(s){ return s.x0 < g - 2 && s.x1 > g + 2; });
        if(cruza) cruzam++;
        else if(x.x0 < g && x.x1 > g) cortadas++;
        else if(x.x1 <= g || x.x0 >= g) cortadas += 0.5;
      });
      var lados = L.filter(function(x){ return x.x1 <= g + 2; }).length && L.filter(function(x){ return x.x0 >= g - 2; }).length;
      if(lados && cruzam <= L.length * 0.12 && cortadas >= L.length * 0.6 && (!melhor || cruzam < melhor.cruzam)) melhor = { g: g, cruzam: cruzam };
    }
    return melhor ? melhor.g : null;
  }
  function ordemDeLeitura(p, esq, dir){
    var g = separarColunas(p, esq, dir);
    if(g === null) return p.linhas.filter(function(x){ return !x.cabRod; });
    /* cada linha que atravessa a calha corta a página em faixas; em cada faixa, esquerda depois direita */
    var out = [], faixa = [];
    function soltar(){
      var e = [], d = [];
      faixa.forEach(function(x){
        var se = x.segs.filter(function(s){ return s.x1 <= g + 2; }), sd = x.segs.filter(function(s){ return s.x0 >= g - 2; });
        if(se.length) e.push(subLinha(x, se)); if(sd.length) d.push(subLinha(x, sd));
      });
      out = out.concat(e, d); faixa = [];
    }
    p.linhas.forEach(function(x){
      if(x.cabRod) return;
      if(x.segs.some(function(s){ return s.x0 < g - 2 && s.x1 > g + 2; })){ soltar(); out.push(x); }
      else faixa.push(x);
    });
    soltar();
    p.colunas = g;
    return out;
  }
  function subLinha(x, segs){
    var it = []; segs.forEach(function(s){ it = it.concat(s.itens); });
    return fecharLinha({ y: x.y, s: x.s, itens: it.map(function(i){ return Object.assign({}, i); }) });
  }

  /* listas */
  var LISTAS = [
    { fmt: 'bullet', rx: /^([•·▪●◦○■□►➢➤✓✔\u2022\uf0b7\uf0a7]|[-–—*])(?:\s*[-–—])?\s+/ },
    { fmt: 'decimal', rx: /^(\d{1,3})(\.|\)|\s?[-–])\s+(?=\S)/ },
    { fmt: 'lowerLetter', rx: /^([a-z])(\)|\.)\s+(?=\S)/ },
    { fmt: 'upperRoman', rx: /^([IVXLC]{1,6})\s?(\.|\)|[-–])\s+(?=\S)/ },
    { fmt: 'upperLetter', rx: /^([A-Z])(\))\s+(?=\S)/ }
  ];
  function romano(s){ var v = { I: 1, V: 5, X: 10, L: 50, C: 100 }, n = 0; for(var i = 0; i < s.length; i++){ var a = v[s[i]], b = v[s[i + 1]] || 0; n += a < b ? -a : a; } return n; }
  function marcaLista(texto){
    for(var i = 0; i < LISTAS.length; i++){
      var m = LISTAS[i].rx.exec(texto);
      if(!m) continue;
      var f = LISTAS[i].fmt, n = 1, suf = m[2] ? m[2].trim() : '';
      if(f === 'decimal'){ n = +m[1]; if(/^\d{1,3}\.\d/.test(texto)) continue; }
      else if(f === 'lowerLetter' || f === 'upperLetter') n = m[1].toLowerCase().charCodeAt(0) - 96;
      else if(f === 'upperRoman') n = romano(m[1]);
      return { fmt: f, n: n, suf: suf || '.', marca: m[0], txt: m[1] };
    }
    return null;
  }
  function tirarMarca(runs, marca){
    /* tira do começo do texto a marca da lista ("1.", "a)", "•") e os espaços depois dela */
    var tudo = textoRuns(runs), nucleo = marca.trim().replace(/\s+/g, ' ');
    var re = new RegExp('^\\s*' + nucleo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s*') + '\\s*'), m = re.exec(tudo);
    var falta = m ? m[0].length : 0, out = [];
    runs.forEach(function(r){
      if(falta <= 0 || r.br){ out.push(r); return; }
      if(r.t.length <= falta){ falta -= r.t.length; return; }
      out.push(Object.assign({}, r, { t: r.t.slice(falta) })); falta = 0;
    });
    return out;
  }
  /* onde começa o texto do item, depois da marca */
  function inicioDoTexto(L, mk){
    var it = L.itens[0], marca = mk.marca.trim();
    if(it.t.trim() === marca && L.itens[1]) return L.itens[1].x0;
    var n = Math.max(1, it.t.length), k = Math.min(1, mk.marca.length / n);
    return it.x0 + (it.x1 - it.x0) * k;
  }

  /* tabelas: linhas seguidas com 2+ pedaços nas mesmas colunas */
  function colunasDe(linhas){
    var iv = [];
    linhas.forEach(function(L){ L.segs.forEach(function(s){ iv.push([s.x0, s.x1]); }); });
    iv.sort(function(a, b){ return a[0] - b[0]; });
    var cols = [];
    iv.forEach(function(v){
      var c = cols[cols.length - 1];
      if(c && v[0] <= c[1] + 2) c[1] = Math.max(c[1], v[1]); else cols.push([v[0], v[1]]);
    });
    return cols;
  }
  function cabeNasColunas(L, cols){
    var usadas = {};
    for(var i = 0; i < L.segs.length; i++){
      var s = L.segs[i], c = -1;
      for(var j = 0; j < cols.length; j++) if(s.x0 >= cols[j][0] - 2 && s.x1 <= cols[j][1] + 2){ c = j; break; }
      if(c < 0 || usadas[c]) return null;
      usadas[c] = 1; s.col = c;
    }
    return true;
  }
  function acharTabelas(seq, sMed){
    /* devolve a sequência com as linhas de tabela trocadas por {tabela} */
    var out = [], i = 0;
    while(i < seq.length){
      var L = seq[i];
      if(L.figura || L.segs.length < 2){ out.push(L); i++; continue; }
      var j = i, run = [];
      while(j < seq.length && !seq[j].figura){
        var X = seq[j];
        if(run.length && X.y - run[run.length - 1].y > Math.max(X.s, sMed) * 3.2) break;
        if(X.segs.length >= 2){ run.push(X); j++; continue; }
        /* linha de um pedaço dentro da tabela: continuação de uma célula (não começa na 1ª coluna) */
        if(run.length && j + 1 < seq.length && seq[j + 1].segs.length >= 2){
          var cols0 = colunasDe(run);
          if(cols0.length >= 2 && X.x0 > cols0[0][1] + 2 && cabeNasColunas(X, cols0)){ X.cont = true; run.push(X); j++; continue; }
        }
        break;
      }
      var multi = run.filter(function(x){ return !x.cont; });
      var cols = multi.length >= 2 ? colunasDe(run) : [];
      var ok = cols.length >= 2 && run.every(function(x){ return cabeNasColunas(x, cols); });
      /* linhas compridas de texto corrido com um vão grande não são tabela */
      if(ok){
        var largas = multi.filter(function(x){ return x.segs.every(function(s){ return s.x1 - s.x0 > (cols[cols.length - 1][1] - cols[0][0]) * 0.42; }); }).length;
        if(largas === multi.length) ok = false;
      }
      if(!ok){ out.push(L); i++; continue; }
      var linhasT = [];
      run.forEach(function(x){
        if(x.cont && linhasT.length){
          var u = linhasT[linhasT.length - 1];
          x.segs.forEach(function(s){ var c = u.cel[s.col]; u.cel[s.col] = c && c.length ? c.concat([{ t: ' ' }], s.runs) : s.runs.slice(); });
          return;
        }
        var cel = cols.map(function(){ return null; });
        x.segs.forEach(function(s){ cel[s.col] = s.runs.slice(); });
        linhasT.push({ cel: cel, y: x.y, s: x.s });
      });
      /* número alinhado à direita na coluna inteira */
      var alin = cols.map(function(c, ci){
        var segsC = []; run.forEach(function(x){ x.segs.forEach(function(s){ if(s.col === ci) segsC.push(s); }); });
        /* a 1ª linha pode ser o cabeçalho da tabela (texto); vale o resto da coluna */
        var corpoC = segsC.filter(function(s){ return /\d/.test(s.texto) && /^[\s(R$%.,\d\-–)]+$/.test(s.texto); });
        var num = corpoC.length >= 2 && corpoC.length >= (segsC.length - 1) * 0.8;
        var dirOk = num && (pct(corpoC.map(function(s){ return s.x1; }), 1) - pct(corpoC.map(function(s){ return s.x1; }), 0)) < 3;
        return num && dirOk ? 'dir' : 'esq';
      });
      out.push({ tabela: true, y: run[0].y, yFim: run[run.length - 1].y, s: run[0].s, cols: cols, linhas: linhasT, alin: alin,
        largTxt: cols.map(function(c, ci){ var m = 0; run.forEach(function(x){ x.segs.forEach(function(s){ if(s.col === ci) m = Math.max(m, s.x1 - s.x0); }); }); return m; }) });
      i = j;
    }
    return out;
  }

  function organizar(paginas, op){
    op = op || {};
    var letraForca = op.letra === 'serifa' ? 'Times New Roman' : (op.letra === 'sem' ? 'Arial' : null);
    /* o tamanho e a letra vêm das páginas de texto; a leitura pela imagem só estima o tamanho */
    var temTexto = paginas.some(function(p){ return !p.imagem && p.linhas.length; });
    var todas = []; paginas.forEach(function(p){ if(!temTexto || !p.imagem) todas = todas.concat(p.linhas); });
    /* letra e tamanho do texto do corpo */
    var tamanhos = [], fams = {}, serifas = 0, semSerifa = 0;
    todas.forEach(function(L){ L.itens.forEach(function(it){ var n = it.t.length; for(var k = 0; k < Math.min(n, 40); k++) tamanhos.push(it.s); if(it.f){ fams[it.f] = (fams[it.f] || 0) + n; if(it.serifa) serifas += n; else semSerifa += n; } }); });
    var sMed = moda(tamanhos, 0.5) || 11;
    var fam = null; Object.keys(fams).forEach(function(k){ if(!fam || fams[k] > fams[fam]) fam = k; });
    var fonteBase = letraForca || fam || 'Times New Roman';
    var cr = marcarCabRod(paginas);
    /* margens do texto (pelas linhas do corpo) */
    var x0s = [], x1s = [], tops = [], bots = [];
    paginas.forEach(function(p){ p.linhas.forEach(function(L){ if(L.cabRod) return; if(Math.abs(L.s - sMed) < 1.2){ x0s.push(L.x0); x1s.push(L.x1); } tops.push(L.y - L.s); bots.push(L.y + L.s * 0.3); }); });
    var esq = moda(x0s, 3) || pct(x0s, 0.1) || 72, dir = pct(x1s, 0.92) || 520;
    if(dir - esq < 120){ esq = pct(x0s, 0.05); dir = pct(x1s, 0.98); }
    var p0 = paginas.find(function(p){ return !p.imagem; }) || paginas[0] || { w: 595.28, h: 841.89 };
    var Wp = p0.w || 595.28, Hp = p0.h || 841.89;
    var pagina = { w: Wp, h: Hp, ml: lim(esq, 28, 160), mr: lim(Wp - dir, 28, 160), mt: lim(pct(tops, 0.03), 28, 170), mb: lim(Hp - pct(bots, 0.97), 28, 170) };
    var centro = (esq + dir) / 2, larg = dir - esq;
    var blocos = [];

    paginas.forEach(function(p, pi){
      var esqP = esq, dirP = dir;
      if(p.imagem){
        var px0 = p.linhas.filter(function(L){ return !L.cabRod; }).map(function(L){ return L.x0; }), px1 = p.linhas.filter(function(L){ return !L.cabRod; }).map(function(L){ return L.x1; });
        if(px0.length){ esqP = moda(px0, 4) || pct(px0, 0.1); dirP = pct(px1, 0.92); }
      }
      var cen = (esqP + dirP) / 2, lg = Math.max(60, dirP - esqP);
      var sPag = sMed;
      if(p.imagem && p.linhas.length){ var ssP = p.linhas.map(function(L){ return L.s; }).sort(function(a, b){ return a - b; }); sPag = ssP[Math.floor(ssP.length / 2)]; }
      var seq = ordemDeLeitura(p, esqP, dirP);
      (p.figuras || []).forEach(function(f){ seq.push({ figura: f, y: f.y0, segs: [], s: sMed }); });
      seq.sort(function(a, b){ return (a.figura ? a.y : a.y - a.s) - (b.figura ? b.y : b.y - b.s); });
      seq = acharTabelas(seq, sMed);
      var primeiroDaPag = blocos.length;
      /* espaçamento normal entre linhas nesta página */
      var difs = [];
      for(var k = 1; k < seq.length; k++){ var a = seq[k - 1], b = seq[k]; if(!a.tabela && !b.tabela && !a.figura && !b.figura){ var d = b.y - a.y; if(d > 0 && d < Math.max(a.s, b.s) * 2.2) difs.push(d / Math.max(1, b.s)); } }
      var entre = pct(difs, 0.4) || 1.2;
      var cur = null;
      function fechar(){ if(cur){ blocos.push(cur); cur = null; } }
      seq.forEach(function(L){
        if(L.figura){ fechar(); blocos.push({ tipo: 'figura', pag: p.n, fig: L.figura, y: L.y }); return; }
        if(L.tabela){ fechar(); blocos.push({ tipo: 'tabela', pag: p.n, cols: L.cols, linhas: L.linhas, alin: L.alin, largTxt: L.largTxt, y: L.y, yFim: L.yFim, s: L.s, imagem: p.imagem, esq: esqP, dir: dirP }); return; }
        if(!L.texto) return;
        var ind = L.x0 - esqP, cheia = L.x1 >= dirP - lg * 0.15;
        var centr = Math.abs((L.x0 + L.x1) / 2 - cen) < Math.max(L.s * 1.4, lg * 0.03) && ind > L.s * 2 && L.x1 < dirP - L.s;
        var direita = !centr && Math.abs(L.x1 - dirP) < L.s * 1.2 && ind > lg * 0.35;
        var mk = marcaLista(L.texto);
        var titulo = (L.s >= sPag * 1.18 || (L.negrito && L.texto.length <= 140) || (L.caixaAlta && L.texto.length <= 90)) && !/[,;]$/.test(L.texto);
        /* "1. DOS FATOS" em negrito ou maiúsculas é título com o número escrito, não lista */
        if(titulo && mk){ if(mk.fmt !== 'bullet' && L.texto.length <= 90) mk = null; else titulo = false; }
        var lin = { L: L, ind: ind, cheia: cheia, centr: centr, dir: direita };
        var novo = !cur;
        if(cur){
          var u = cur.lins[cur.lins.length - 1];
          var gap = (L.y - u.L.y) / Math.max(1, L.s);
          if(gap > entre * 1.42 || gap < 0) novo = true;
          else if(Math.abs(L.s - u.L.s) > 0.8 && L.texto.length > 2) novo = true;
          else if(!!L.negrito !== !!u.L.negrito && (cur.titulo || titulo)) novo = true;
          else if(mk) novo = true;
          else if(cur.titulo !== titulo) novo = true;
          else if(u.centr || u.dir || centr || direita){ novo = !((u.centr && centr) || (u.dir && direita)); }
          else if(cur.lista){ novo = Math.abs(L.x0 - cur.lista.texto) > L.s * 1.3 && Math.abs(L.x0 - u.L.x0) > L.s * 1.3; if(!u.cheia && !novo) novo = /[.;:!?]$/.test(u.L.texto); }
          else if(!u.cheia) novo = true;
          else if(ind - u.ind > L.s * 1.2) novo = true;
          else if(u.ind - ind > L.s * 1.2) novo = cur.lins.length > 1;
        }
        if(novo){
          fechar();
          cur = { tipo: 'par', pag: p.n, lins: [], titulo: titulo, y: L.y, s: L.s, imagem: p.imagem, confianca: p.confianca };
          if(mk){ cur.lista = { fmt: mk.fmt, n: mk.n, suf: mk.suf, marcaX: L.x0, texto: inicioDoTexto(L, mk) }; cur.marca = mk.marca; }
        }
        cur.lins.push(lin);
      });
      fechar();
      /* propriedades de cada parágrafo novo desta página */
      for(var b2 = primeiroDaPag; b2 < blocos.length; b2++){
        var B = blocos[b2];
        if(B.tipo !== 'par') continue;
        montarPar(B, { esq: esqP, dir: dirP, cen: cen, lg: lg, sMed: sPag, entre: entre });
        B.sPag = sPag;
      }
      /* espaço depois de cada parágrafo (o vão até o próximo, além do normal) */
      for(b2 = primeiroDaPag; b2 < blocos.length; b2++){
        var A = blocos[b2], N = blocos[b2 + 1];
        if(!N || N.pag !== A.pag) continue;
        var fimA = A.yFim != null ? A.yFim : A.y, sA = A.s || sMed;
        var vao = (N.y - fimA) - sA * entre;
        A.depois = N.tipo === 'figura' || A.tipo === 'figura' ? 6 : Math.max(0, Math.min(30, vao));
      }
      if(pi > 0 && blocos.length > primeiroDaPag) blocos[primeiroDaPag].novaPagina = true;
      p._ini = primeiroDaPag; p._fim = blocos.length;
    });

    /* parágrafo que continua na página seguinte: junta (sem quebra no meio da frase) */
    for(var q = 1; q < blocos.length; q++){
      var Y = blocos[q], X = blocos[q - 1];
      if(!Y.novaPagina || Y.tipo !== 'par' || X.tipo !== 'par' || Y.titulo || X.titulo || Y.lista || X.alin !== 'just' && X.alin !== 'esq') continue;
      var txtX = textoRuns(X.runs).trim(), txtY = textoRuns(Y.runs).trim();
      if(/[.:;!?)"»”]$/.test(txtX) || !/^[a-zà-ÿ(,;]/.test(txtY)) continue;
      X.runs = juntarLinhas(X.runs, Y.runs, true);
      X.continua = true; X.yFim = Y.yFim;
      blocos.splice(q, 1);
      if(blocos[q]) blocos[q].novaPagina = true;
      q--;
    }
    if(op.quebras === false) blocos.forEach(function(b){ b.novaPagina = false; });
    /* letra: a escolhida vale para tudo */
    if(letraForca) blocos.forEach(function(b){ forEachRuns(b, function(r){ r.f = letraForca; }); });
    /* cabeçalho e rodapé */
    var cab = [], rod = [];
    if(op.cabRod === 'manter'){
      cr.cab.forEach(function(x){ cab.push({ runs: runsComCampo(x.L, x.pag), alin: alinCR(x.L, x.pag) }); });
      cr.rod.forEach(function(x){ rod.push({ runs: runsComCampo(x.L, x.pag), alin: alinCR(x.L, x.pag) }); });
      if(letraForca) cab.concat(rod).forEach(function(c){ c.runs.forEach(function(r){ r.f = letraForca; }); });
    }
    /* listas: cada sequência vira uma lista do Word */
    var nLista = 0, ult = null;
    blocos.forEach(function(b){
      if(b.tipo === 'par' && b.lista){
        if(ult && ult.lista.fmt === b.lista.fmt && (b.lista.fmt === 'bullet' || b.lista.n === ult.lista.n + 1)){ b.lista.id = ult.lista.id; b.lista.inicio = ult.lista.inicio; }
        else { b.lista.id = ++nLista; b.lista.inicio = b.lista.n; }
        ult = b;
      }else ult = null;
    });
    /* página lida pela imagem: o tamanho de cada palavra é estimado; fica o tamanho do texto (título mantém o dele) */
    var soImagem = paginas.length && paginas.every(function(p){ return p.imagem; });
    if(soImagem) sMed = Math.max(10, Math.min(14, Math.round(sMed * 1.6)));
    blocos.forEach(function(b){
      if(!b.imagem) return;
      var sT = b.titulo && b.sPag && b.s > b.sPag * 1.18 ? Math.round(sMed * Math.min(2, b.s / b.sPag)) : null;
      forEachRuns(b, function(r){ r.s = sT; if(!letraForca) r.f = null; if(b.titulo) r.b = true; });
    });
    var cabCount = cr.cab.length + cr.rod.length;
    return { blocos: blocos, cab: cab, rod: rod, fonte: fonteBase, tam: sMed, pagina: pagina, paginas: paginas, tirados: op.cabRod === 'manter' ? 0 : cabCount,
      serifa: letraForca ? letraForca === 'Times New Roman' : serifas >= semSerifa };
  }
  function alinCR(L, p){ var c = (L.x0 + L.x1) / 2; if(Math.abs(c - p.w / 2) < p.w * 0.08) return 'centro'; if(L.x0 > p.w * 0.5) return 'dir'; return 'esq'; }
  function lim(v, a, b){ v = +v || a; return Math.max(a, Math.min(b, v)); }
  function forEachRuns(b, fn){
    if(b.runs) b.runs.forEach(fn);
    if(b.linhas) b.linhas.forEach(function(l){ l.cel.forEach(function(c){ (c || []).forEach(fn); }); });
  }
  /* junta duas linhas do mesmo parágrafo: desfaz a hifenização do fim da linha */
  function juntarLinhas(a, b, comEspaco){
    a = a.map(function(r){ return Object.assign({}, r); }); b = b.map(function(r){ return Object.assign({}, r); });
    var ua = a[a.length - 1], pb = b[0];
    if(!ua || !pb) return a.concat(b);
    ua.t = ua.t.replace(/\s+$/, '').replace(/\u00ad$/, '');
    pb.t = pb.t.replace(/^\s+/, '');
    if(/[A-Za-zÀ-ÿ]-$/.test(ua.t) && /^[a-zà-ÿ]/.test(pb.t)){ ua.t = ua.t.slice(0, -1); return juntarRuns(a.concat(b)); }
    if(comEspaco) b.unshift({ t: ' ' });
    return juntarRuns(a.concat(b));
  }
  function montarPar(B, g){
    var lins = B.lins, L0 = lins[0].L, n = lins.length;
    B.yFim = lins[n - 1].L.y;
    var todosCentr = lins.every(function(x){ return x.centr; }), todosDir = lins.every(function(x){ return x.dir; });
    var corrido = n > 1 && lins.slice(0, -1).every(function(x){ return x.cheia; });
    var justif = corrido && lins.slice(0, -1).filter(function(x){ return Math.abs(x.L.x1 - g.dir) < x.L.s * 1.2; }).length >= Math.max(1, (n - 1) * 0.6);
    B.alin = todosCentr ? 'centro' : (todosDir ? 'dir' : (justif ? 'just' : 'esq'));
    /* recuo: o das linhas depois da 1ª; a 1ª pode ter recuo próprio */
    var resto = n > 1 ? lins.slice(1).map(function(x){ return x.ind; }) : [lins[0].ind];
    var rec = B.alin === 'esq' || B.alin === 'just' ? Math.max(0, Math.min.apply(null, resto)) : 0;
    B.recuo = rec < L0.s * 0.8 ? 0 : rec;
    B.primeira = B.alin === 'esq' || B.alin === 'just' ? Math.max(-B.recuo, lins[0].ind - B.recuo) : 0;
    if(Math.abs(B.primeira) < L0.s * 0.8) B.primeira = 0;
    B.recuoDir = 0;
    if((B.alin === 'just' || B.alin === 'esq') && n > 1 && B.recuo > g.lg * 0.08){
      var x1max = Math.max.apply(null, lins.map(function(x){ return x.L.x1; }));
      if(g.dir - x1max > L0.s * 2) B.recuoDir = g.dir - x1max;
    }
    if(B.lista){ B.recuo = Math.max(0, B.lista.texto - g.esq); B.pendente = Math.max(L0.s, B.lista.texto - B.lista.marcaX); B.primeira = 0; }
    /* linhas: corrido junta com espaço; centralizado/à direita/curtas mantêm a quebra de linha */
    var runs = lins[0].L.runs.map(function(r){ return Object.assign({}, r); });
    var manterQuebra = !corrido && n > 1 && (B.alin === 'centro' || B.alin === 'dir' || lins.slice(0, -1).some(function(x){ return !x.cheia; }));
    for(var i = 1; i < n; i++){
      if(manterQuebra){ runs.push({ t: '\n', br: true }); runs = runs.concat(lins[i].L.runs.map(function(r){ return Object.assign({}, r); })); }
      else runs = juntarLinhas(runs, lins[i].L.runs, true);
    }
    if(B.marca) runs = tirarMarca(runs, B.marca);
    runs.forEach(function(r){ if(typeof r.t === 'string' && !r.br) r.t = r.t.replace(/[ \t]{2,}/g, ' '); });
    B.runs = runs.filter(function(r){ return r.t; });
    /* entrelinha */
    var difs = []; for(i = 1; i < n; i++) difs.push((lins[i].L.y - lins[i - 1].L.y) / Math.max(1, lins[i].L.s));
    B.entrelinha = difs.length ? pct(difs, 0.5) : g.entre;
    /* título de verdade é curto; bloco grande em negrito volta a ser parágrafo */
    if(B.titulo && (n > 3 || textoRuns(B.runs).length > 260)) B.titulo = false;
    if(B.titulo){ var r = L0.s / g.sMed; B.nivel = r >= 1.5 ? 1 : (r >= 1.18 ? 2 : 3); }
    delete B.lins;
  }

  /* =====================================================================
     WORD (.docx) montado aqui, sem timbrado
     ===================================================================== */
  function xe(s){ return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var tw = function(pt){ return Math.round(pt * 20); };
  function rPr(r, base){
    var x = '';
    if(r.f && r.f !== base.fonte) x += '<w:rFonts w:ascii="' + xe(r.f) + '" w:hAnsi="' + xe(r.f) + '" w:cs="' + xe(r.f) + '"/>';
    if(r.b) x += '<w:b/><w:bCs/>';
    if(r.i) x += '<w:i/><w:iCs/>';
    var hp = r.s ? Math.max(8, Math.round(r.s * 2)) : 0;
    if(hp && hp !== base.hp) x += '<w:sz w:val="' + hp + '"/><w:szCs w:val="' + hp + '"/>';
    return x ? '<w:rPr>' + x + '</w:rPr>' : '';
  }
  function runsXml(runs, base){
    return (runs || []).map(function(r){
      if(r.br) return '<w:r><w:br/></w:r>';
      if(r.campo === 'PAGE') return '<w:fldSimple w:instr=" PAGE "><w:r>' + rPr(r, base) + '<w:t>' + xe(r.t) + '</w:t></w:r></w:fldSimple>';
      return '<w:r>' + rPr(r, base) + '<w:t xml:space="preserve">' + xe(r.t) + '</w:t></w:r>';
    }).join('');
  }
  function jc(a){ return a === 'centro' ? 'center' : (a === 'dir' ? 'right' : (a === 'just' ? 'both' : '')); }
  function parXml(B, base){
    var p = '';
    if(B.titulo) p += '<w:pStyle w:val="Titulo' + (B.nivel || 3) + '"/>';
    if(B.novaPagina) p += '<w:pageBreakBefore/>';
    if(B.lista) p += '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="' + B.lista.id + '"/></w:numPr>';
    var ent = B.entrelinha && B.entrelinha > 0.9 ? Math.round(Math.max(240, Math.min(720, 240 * B.entrelinha / 1.17)) / 6) * 6 : 0;
    p += '<w:spacing w:before="0" w:after="' + tw(B.depois || 0) + '"' + (ent ? ' w:line="' + ent + '" w:lineRule="auto"' : '') + '/>';
    if(B.lista) p += '<w:ind w:left="' + tw(B.recuo) + '" w:hanging="' + tw(B.pendente) + '"/>';
    else if(B.recuo || B.primeira || B.recuoDir){
      p += '<w:ind w:left="' + tw(B.recuo || 0) + '"' + (B.recuoDir ? ' w:right="' + tw(B.recuoDir) + '"' : '') + (B.primeira > 0 ? ' w:firstLine="' + tw(B.primeira) + '"' : (B.primeira < 0 ? ' w:hanging="' + tw(-B.primeira) + '"' : '')) + '/>';
    }
    var j = jc(B.alin); if(j) p += '<w:jc w:val="' + j + '"/>';
    return '<w:p><w:pPr>' + p + '</w:pPr>' + runsXml(B.runs, base) + '</w:p>';
  }
  function tabelaXml(B, base, largTexto){
    /* cada coluna vai do começo dela ao começo da seguinte; a última, até a margem quando a tabela ocupa a página */
    var cols = B.cols, ws = [], esq = B.esq != null ? B.esq : cols[0][0], dir = B.dir != null ? B.dir : cols[cols.length - 1][1];
    var ini0 = Math.min(cols[0][0], esq + 2) <= esq + 4 ? esq : cols[0][0];
    for(var i = 0; i < cols.length; i++){
      var a = i ? cols[i][0] - 4 : ini0, fim = i + 1 < cols.length ? cols[i + 1][0] - 4 : Math.max(cols[i][1] + 8, (cols[i][1] - ini0) > (dir - esq) * 0.6 ? dir : cols[i][1] + 8);
      ws.push(Math.max(24, fim - a, ((B.largTxt && B.largTxt[i]) || 0) + 10));
    }
    var tot = ws.reduce(function(s, x){ return s + x; }, 0), k = tot > largTexto ? largTexto / tot : 1;
    ws = ws.map(function(x){ return tw(x * k); });
    var x = '';
    if(B.novaPagina) x += '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
    x += '<w:tbl><w:tblPr><w:tblW w:w="' + ws.reduce(function(s, v){ return s + v; }, 0) + '" w:type="dxa"/><w:tblLayout w:type="fixed"/>'
      + '<w:tblBorders><w:top w:val="single" w:sz="4" w:space="0" w:color="808080"/><w:left w:val="single" w:sz="4" w:space="0" w:color="808080"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="808080"/><w:right w:val="single" w:sz="4" w:space="0" w:color="808080"/><w:insideH w:val="single" w:sz="4" w:space="0" w:color="808080"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="808080"/></w:tblBorders>'
      + '<w:tblCellMar><w:left w:w="70" w:type="dxa"/><w:right w:w="70" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>' + ws.map(function(v){ return '<w:gridCol w:w="' + v + '"/>'; }).join('') + '</w:tblGrid>';
    B.linhas.forEach(function(l){
      x += '<w:tr>' + l.cel.map(function(c, ci){
        var j = B.alin && B.alin[ci] === 'dir' ? '<w:jc w:val="right"/>' : '';
        return '<w:tc><w:tcPr><w:tcW w:w="' + ws[ci] + '" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:spacing w:before="20" w:after="20"/>' + j + '</w:pPr>' + runsXml(c || [], base) + '</w:p></w:tc>';
      }).join('') + '</w:tr>';
    });
    return x + '</w:tbl><w:p><w:pPr><w:spacing w:after="0" w:line="120" w:lineRule="exact"/></w:pPr></w:p>';
  }
  function figuraXml(B, rid, id, largTexto){
    var f = B.fig, wpt = f.x1 - f.x0, hpt = f.y1 - f.y0, k = wpt > largTexto ? largTexto / wpt : 1;
    var cx = Math.round(wpt * k * 12700), cy = Math.round(hpt * k * 12700);
    return '<w:p><w:pPr>' + (B.novaPagina ? '<w:pageBreakBefore/>' : '') + '<w:spacing w:after="' + tw(B.depois || 6) + '"/>' + (f.x0 > 150 && f.x1 < 450 ? '<w:jc w:val="center"/>' : '') + '</w:pPr><w:r><w:drawing>'
      + '<wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="' + cx + '" cy="' + cy + '"/><wp:docPr id="' + id + '" name="Imagem ' + id + '"/>'
      + '<wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr>'
      + '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">'
      + '<pic:nvPicPr><pic:cNvPr id="' + id + '" name="imagem' + id + '.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="' + rid + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
      + '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>';
  }
  function cabRodXml(tag, linhas, base){
    var ns = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:' + tag + ' ' + ns + '>' + linhas.map(function(l){
      var j = jc(l.alin); return '<w:p><w:pPr><w:spacing w:after="0"/>' + (j ? '<w:jc w:val="' + j + '"/>' : '') + '</w:pPr>' + runsXml(l.runs, base) + '</w:p>';
    }).join('') + '</w:' + tag + '>';
  }
  var FMT_TXT = { decimal: '%1', lowerLetter: '%1', upperLetter: '%1', upperRoman: '%1' };
  function numeracaoXml(blocos){
    var vistos = {}, abs = '', nums = '';
    blocos.forEach(function(b){
      if(b.tipo !== 'par' || !b.lista || vistos[b.lista.id]) return;
      var L = b.lista; vistos[L.id] = 1;
      var bullet = L.fmt === 'bullet';
      abs += '<w:abstractNum w:abstractNumId="' + L.id + '"><w:multiLevelType w:val="singleLevel"/><w:lvl w:ilvl="0"><w:start w:val="' + (bullet ? 1 : L.inicio) + '"/><w:numFmt w:val="' + L.fmt + '"/>'
        + '<w:lvlText w:val="' + (bullet ? '•' : FMT_TXT[L.fmt] + xe(L.suf === '-' || L.suf === '–' ? ' –' : L.suf)) + '"/><w:lvlJc w:val="left"/>'
        + '<w:pPr><w:ind w:left="' + tw(b.recuo) + '" w:hanging="' + tw(b.pendente) + '"/></w:pPr></w:lvl></w:abstractNum>';
      nums += '<w:num w:numId="' + L.id + '"><w:abstractNumId w:val="' + L.id + '"/></w:num>';
    });
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' + abs + nums + '</w:numbering>';
  }
  function carregarPizZip(){
    if(window.PizZip) return Promise.resolve();
    return new Promise(function(ok, falha){
      var s = document.createElement('script'); s.src = 'vendor/pizzip-3.1.6/pizzip.min.js';
      s.onload = function(){ window.PizZip ? ok() : falha(new Error('a biblioteca do Word (PizZip) não carregou')); };
      s.onerror = function(){ s.remove(); falha(new Error('não foi possível carregar a biblioteca do Word (vendor/pizzip-3.1.6); atualize a página (F5)')); };
      document.head.appendChild(s);
    });
  }
  async function docx(org){
    await carregarPizZip();
    var base = { fonte: org.fonte, hp: Math.max(8, Math.round(org.tam * 2)) }, P = org.pagina;
    var largTexto = P.w - P.ml - P.mr, corpo = '', rels = [], midias = [], idImg = 1;
    org.blocos.forEach(function(B){
      if(B.tipo === 'par') corpo += parXml(B, base);
      else if(B.tipo === 'tabela') corpo += tabelaXml(B, base, largTexto);
      else if(B.tipo === 'figura'){ var rid = 'rIdImg' + idImg; midias.push({ nome: 'imagem' + idImg + '.png', bytes: B.fig.png }); rels.push('<Relationship Id="' + rid + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/imagem' + idImg + '.png"/>'); corpo += figuraXml(B, rid, idImg, largTexto); idImg++; }
    });
    if(!corpo) corpo = '<w:p/>';
    var temCab = org.cab && org.cab.length, temRod = org.rod && org.rod.length, temNum = org.blocos.some(function(b){ return b.lista; });
    if(temCab) rels.push('<Relationship Id="rIdCab" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>');
    if(temRod) rels.push('<Relationship Id="rIdRod" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>');
    if(temNum) rels.push('<Relationship Id="rIdNum" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>');
    rels.push('<Relationship Id="rIdEst" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>');
    rels.push('<Relationship Id="rIdCfg" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>');
    var land = P.w > P.h;
    var sect = '<w:sectPr>' + (temCab ? '<w:headerReference w:type="default" r:id="rIdCab"/>' : '') + (temRod ? '<w:footerReference w:type="default" r:id="rIdRod"/>' : '')
      + '<w:pgSz w:w="' + tw(P.w) + '" w:h="' + tw(P.h) + '"' + (land ? ' w:orient="landscape"' : '') + '/><w:pgMar w:top="' + tw(P.mt) + '" w:right="' + tw(P.mr) + '" w:bottom="' + tw(P.mb) + '" w:left="' + tw(P.ml) + '" w:header="' + tw(Math.min(36, P.mt / 2)) + '" w:footer="' + tw(Math.min(36, P.mb / 2)) + '" w:gutter="0"/></w:sectPr>';
    var doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>' + corpo + sect + '</w:body></w:document>';
    var tit = function(n, tam){ return '<w:style w:type="paragraph" w:styleId="Titulo' + n + '"><w:name w:val="heading ' + n + '"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:keepLines/><w:outlineLvl w:val="' + (n - 1) + '"/></w:pPr></w:style>'; };
    var estilos = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="' + xe(org.fonte) + '" w:hAnsi="' + xe(org.fonte) + '" w:cs="' + xe(org.fonte) + '" w:eastAsia="' + xe(org.fonte) + '"/><w:sz w:val="' + base.hp + '"/><w:szCs w:val="' + base.hp + '"/><w:lang w:val="pt-BR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'
      + '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>' + tit(1) + tit(2) + tit(3)
      + '<w:style w:type="table" w:default="1" w:styleId="TabelaNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>';
    var z = new window.PizZip();
    z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>'
      + '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>'
      + (temNum ? '<Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>' : '')
      + (temCab ? '<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>' : '')
      + (temRod ? '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>' : '')
      + '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>');
    z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>');
    var agora = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    z.file('docProps/core.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>' + xe(org.titulo || 'Texto extraído') + '</dc:title><dc:creator>SAGA ADV</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">' + agora + '</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">' + agora + '</dcterms:modified></cp:coreProperties>');
    z.file('docProps/app.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>SAGA ADV · Editor de PDF</Application></Properties>');
    z.file('word/_rels/document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + rels.join('') + '</Relationships>');
    z.file('word/document.xml', doc);
    z.file('word/styles.xml', estilos);
    z.file('word/settings.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:defaultTabStop w:val="708"/><w:hyphenationZone w:val="425"/><w:characterSpacingControl w:val="doNotCompress"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>');
    if(temNum) z.file('word/numbering.xml', numeracaoXml(org.blocos));
    if(temCab) z.file('word/header1.xml', cabRodXml('hdr', org.cab, base));
    if(temRod) z.file('word/footer1.xml', cabRodXml('ftr', org.rod, base));
    midias.forEach(function(m){ z.file('word/media/' + m.nome, m.bytes); });
    return z.generate({ type: 'uint8array', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }

  /* ---------- texto simples (.txt) ---------- */
  function marcaTexto(L, n){
    if(L.fmt === 'bullet') return '•';
    var v = n;
    if(L.fmt === 'lowerLetter') v = String.fromCharCode(96 + n);
    else if(L.fmt === 'upperLetter') v = String.fromCharCode(64 + n);
    else if(L.fmt === 'upperRoman'){ var r = '', t = [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; t.forEach(function(p){ while(n >= p[0]){ r += p[1]; n -= p[0]; } }); v = r; }
    return v + (L.suf === '-' || L.suf === '–' ? ' –' : L.suf);
  }
  function numerosDasListas(blocos){
    var conta = {};
    blocos.forEach(function(b){ if(b.tipo === 'par' && b.lista){ var id = b.lista.id; conta[id] = conta[id] == null ? b.lista.inicio : conta[id] + 1; b.lista.num = conta[id]; } });
  }
  function txt(org){
    numerosDasListas(org.blocos);
    var out = [];
    if(org.cab && org.cab.length) out.push(org.cab.map(function(c){ return textoRuns(c.runs); }).join('\n'), '');
    org.blocos.forEach(function(B){
      if(B.novaPagina && out.length) out.push('');
      if(B.tipo === 'par'){ var t = textoRuns(B.runs); if(B.lista) t = marcaTexto(B.lista, B.lista.num) + ' ' + t; out.push(t, ''); }
      else if(B.tipo === 'tabela'){ B.linhas.forEach(function(l){ out.push(l.cel.map(function(c){ return c ? textoRuns(c).replace(/\s+/g, ' ').trim() : ''; }).join('\t')); }); out.push(''); }
      else if(B.tipo === 'figura') out.push('[imagem]', '');
    });
    if(org.rod && org.rod.length) out.push(org.rod.map(function(c){ return textoRuns(c.runs); }).join('\n'));
    return out.join('\r\n').replace(/(\r\n){3,}/g, '\r\n\r\n').trim() + '\r\n';
  }

  /* ---------- prévia na tela (uma página) ---------- */
  function runsHtml(runs, base){
    return (runs || []).map(function(r){
      if(r.br) return '<br>';
      var t = esc(r.t), st = '';
      if(r.s && base && Math.abs(r.s - base) > 0.6) st += 'font-size:' + Math.max(0.7, Math.min(2.2, r.s / base)).toFixed(2) + 'em;';
      if(r.b) t = '<b>' + t + '</b>';
      if(r.i) t = '<i>' + t + '</i>';
      if(r.duv) t = '<mark class="pw-duv" title="Leitura incerta: confira esta palavra">' + t + '</mark>';
      return st ? '<span style="' + st + '">' + t + '</span>' : t;
    }).join('');
  }
  function htmlPagina(org, n){
    numerosDasListas(org.blocos);
    var base = org.tam, h = '';
    org.blocos.forEach(function(B){
      if(B.pag !== n) return;
      if(B.tipo === 'par'){
        var st = 'text-align:' + ({ centro: 'center', dir: 'right', just: 'justify' }[B.alin] || 'left') + ';';
        if(B.recuo) st += 'margin-left:' + Math.min(45, B.recuo / org.pagina.w * 100 * 1.15).toFixed(1) + '%;';
        if(B.recuoDir) st += 'margin-right:' + Math.min(30, B.recuoDir / org.pagina.w * 100 * 1.15).toFixed(1) + '%;';
        if(B.primeira > 0) st += 'text-indent:' + Math.min(20, B.primeira / org.pagina.w * 100 * 1.15).toFixed(1) + '%;';
        var marca = B.lista ? '<span class="pw-marca">' + esc(marcaTexto(B.lista, B.lista.num)) + '</span> ' : '';
        var cls = 'pw-p' + (B.titulo ? ' pw-tit pw-t' + (B.nivel || 3) : '') + (B.lista ? ' pw-li' : '');
        h += '<p class="' + cls + '" data-sem-justificar style="' + st + '">' + marca + runsHtml(B.runs, base) + (B.continua ? ' <small class="pw-cont">(o texto segue na página seguinte e foi juntado)</small>' : '') + '</p>';
      }else if(B.tipo === 'tabela'){
        h += '<div class="pw-tab"><table>' + B.linhas.map(function(l){ return '<tr>' + l.cel.map(function(c, ci){ return '<td' + (B.alin[ci] === 'dir' ? ' style="text-align:right"' : '') + '>' + runsHtml(c || [], base) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
      }else if(B.tipo === 'figura'){
        h += '<p class="pw-fig">[imagem da página]</p>';
      }
    });
    return h;
  }

  window.SagaPdfParaWord = { ler: ler, organizar: organizar, docx: docx, txt: txt, htmlPagina: htmlPagina, fonteDe: fonteDe, marcaLista: marcaLista,
    _teste: { montarLinhas: montarLinhas, fecharLinha: fecharLinha, juntarLinhas: juntarLinhas } };
})();
