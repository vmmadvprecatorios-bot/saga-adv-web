/* =====================================================================
   SAGA ADV · Texto da intimação organizado (04/12/2026, Dr. Victor pelo Diário 5:
   "o texto do tribunal aparece num bloco único; quero mais organizado, justificado, com parágrafos").
   SÓ NA EXIBIÇÃO: o texto gravado não muda.
   - Cabeçalho: cada rótulo em linha própria com o rótulo em negrito (PODER JUDICIÁRIO, PROCESSO:, CLASSE:,
     AUTOR:, Advogado do(a) AUTOR:, RÉU:, ASSUNTO:, EXEQUENTE:...).
   - Título do ato (DESPACHO, DECISÃO, SENTENÇA, ATO ORDINATÓRIO...) em linha própria, destacado.
   - Corpo: cada item numerado ("1-", "2.", "I -", "a)") começa parágrafo novo; item longo é quebrado por
     frase pelo SagaTexto.frases (saga_texto.js), que não corta "art.", "fl.", "Lei n.", números e valores.
   - Fecho (local e data, Juiz(a), assinatura eletrônica) em linhas próprias no fim.
   Uso: SagaTextoIntimacao.html(texto, {marcar: function(htmlEscapado){...}})  -> HTML
        SagaTextoIntimacao.curto(texto) -> texto do ato sem o cabeçalho (para o cartão)
   ===================================================================== */
(function(global){
  'use strict';
  var Q='\u0001',PAR='\u0002';
  function esc(s){return global.sagaEsc?global.sagaEsc(s):String(s==null?'':s).replace(/[&<>"'`]/g,function(c){return '&#'+c.charCodeAt(0)+';';});}
  // frases: a do Operador (saga_texto.js); sem ela, uma cópia simples
  function frases(t){
    if(global.SagaTexto&&global.SagaTexto.frases)return global.SagaTexto.frases(t);
    return String(t).split(/(?<=[.!?])\s+(?=[A-ZÀ-Ú])/);
  }
  var UP='A-ZÀ-ÖØ-Þ';
  // rótulos do cabeçalho (com dois-pontos), em maiúsculas como os tribunais escrevem
  var ROTULOS=['PROCESSO','PROCESSO N[º°o.]*','N[º°] DO PROCESSO','CLASSE','CLASSE JUDICIAL','ASSUNTO','ASSUNTOS','ÓRGÃO JULGADOR','ORGÃO JULGADOR','RELATOR(?:\\(A\\)|A)?','JUIZ(?:\\(A\\)|A)?',
    'AUTOR(?:\\(A\\)|A|ES|AS)?','RÉU','RÉ','RÉUS','REQUERENTE','REQUERIDO(?:\\(A\\)|A)?','EXEQUENTE','EXECUTADO(?:\\(A\\)|A)?','INTERESSADO(?:\\(A\\)|A)?','IMPETRANTE','IMPETRADO(?:\\(A\\)|A)?',
    'APELANTE','APELADO(?:\\(A\\)|A)?','AGRAVANTE','AGRAVADO(?:\\(A\\)|A)?','EMBARGANTE','EMBARGADO(?:\\(A\\)|A)?','RECORRENTE','RECORRIDO(?:\\(A\\)|A)?','POLO ATIVO','POLO PASSIVO','PARTE AUTORA','PARTE RÉ',
    'TERCEIRO INTERESSADO','PROCURADOR(?:\\(A\\)|A)?','ADVOGADO(?:\\(A\\)|A|S)?','DESTINATÁRIO','DATA','VALOR DA CAUSA'];
  var RE_ROT=new RegExp('(?:^|\\s)((?:'+ROTULOS.join('|')+')\\s*:|Advogad[oa]s?(?:\\(a\\))?\\s+d[oa](?:\\(a\\))?\\s+['+UP+'][^:]{1,40}:|Polo (?:ativo|passivo)\\s*:|Procurador(?:\\(a\\))? d[oa](?:\\(a\\))? [^:]{1,40}:)','g');
  var RE_ORG=/(?:^|\s)(PODER JUDICIÁRIO|JUSTIÇA FEDERAL(?: DA \d+ª REGIÃO)?|JUSTIÇA DO TRABALHO|TRIBUNAL (?:REGIONAL FEDERAL DA \d+ª REGIÃO|REGIONAL DO TRABALHO DA \d+ª REGIÃO|REGIONAL ELEITORAL D[EOA] [A-ZÀ-Ú ]{3,25}?(?=\s+\d|\s+[A-ZÀ-Ú][a-zà-ú]|$)|(?:DE JUSTIÇA|SUPERIOR)[^a-zà-ú\d]{0,60}?(?=\s+[A-ZÀ-Ú][a-zà-ú]|\s+\d|$))|Seção Judiciária d[eoa] [A-ZÀ-Ú][\wÀ-ÿ ]{2,30}?(?=\s+(?:\d|[A-ZÀ-Ú]{2}))|Subseção Judiciária d[eoa] [A-ZÀ-Ú][\wÀ-ÿ ]{2,30}?(?=\s+(?:\d|[A-ZÀ-Ú]{2}))|\d{1,3}ª Vara[^.:]{0,80}?(?=\s+(?:PROCESSO|CLASSE|AUTOR|RÉU|N[º°]|PJE|Processo)\b|$)|Juizado Especial[^.:]{0,80}?(?=\s+(?:PROCESSO|CLASSE|AUTOR|RÉU|N[º°]|Processo)\b|$))/g;
  var TITULOS='ATO ORDINATÓRIO|DESPACHO|DECISÃO|SENTENÇA|ACÓRDÃO|EMENTA|INTIMAÇÃO|CERTIDÃO|EDITAL|MANDADO|CITAÇÃO|NOTIFICAÇÃO|TERMO DE AUDIÊNCIA';
  var RE_TIT=new RegExp('(?:^|\\s)((?:'+TITULOS+')(?:\\s+(?:INTERLOCUTÓRIA|TIPO\\s+[A-E]|DE\\s+[A-ZÀ-Ú]{3,}))?)(?=\\s|$)(?!\\s*:)');
  // 08/12: palavra do título DENTRO de um valor do cabeçalho não é o título do ato
  // ("CLASSE: CUMPRIMENTO DE SENTENÇA CONTRA A FAZENDA PÚBLICA", "ASSUNTO: REVISÃO DE DECISÃO ADMINISTRATIVA")
  var RE_PREP=/(?:^|\s)(?:DE|DA|DO|DAS|DOS|E|EM|À|AO|NA|NO|PARA|POR|SEM|COM|CONTRA)\s*$/;
  function acharTitulo(t){
    var re=new RegExp(RE_TIT.source,'g'),m;
    while((m=re.exec(t))){
      var pos=m.index+(m[0].length-m[1].length);
      if(RE_PREP.test(t.slice(Math.max(0,pos-12),pos)))continue;
      return {pos:pos,titulo:m[1]};
    }
    return null;
  }
  // fecho: local e data, juiz, assinatura eletrônica
  var RE_FECHO=/(?:^|\s)((?:[A-ZÀ-Ú][\wÀ-ÿ]+(?:[ -][A-ZÀ-Ú\w][\wÀ-ÿ]*){0,3}(?:\s*[\/-]\s*[A-Z]{2})?\s*,\s*(?:data da assinatura|\d{1,2}(?:º)? de [a-zç]+ de \d{4}|\d{2}\/\d{2}\/\d{4}))|(?:Datad[oa] e )?[Aa]ssinad[oa] eletronicamente|Documento assinado (?:eletronicamente|digitalmente)|(?:Juiz|Juíza)(?:\(a\))?(?: Federal| de Direito| do Trabalho)?(?: Substitut[oa])?(?=\s|$)|(?:JUIZ|JUÍZA)(?:\(A\))?(?: FEDERAL| DE DIREITO| DO TRABALHO)(?: SUBSTITUT[OA])?(?=\s|$)|Desembargador(?:a|\(a\))?(?: Federal)?(?=\s|$)|Diretor(?:a|\(a\))? de Secretaria|Servidor(?:a|\(a\))? da Secretaria|Técnico Judiciário|Analista Judiciário)/g;
  // itens: "1-", "1 -", "1.", "1)", "I -", "II.", "a)"
  var RE_ITEM=new RegExp('(^|[.;:!?"”)]\\s+|'+PAR+'\\s*)((?:\\d{1,2}(?:\\.\\d{1,2})?\\s*[-–—)]|\\d{1,2}\\.(?!\\d)|[IVX]{1,6}\\s*[-–—.)]|[a-h]\\))\\s+)(?=["“(]?['+UP+'0-9])','g');

  function normalizar(t){
    return String(t==null?'':t).replace(/\r\n?/g,'\n').replace(/[ \t ]+/g,' ').replace(/\n\s*\n+/g,' '+PAR+' ').replace(/\n/g,' ').replace(/ {2,}/g,' ').trim();
  }
  function partirCabecalho(cab){
    var s=' '+cab.replace(new RegExp(PAR,'g'),' ');
    s=s.replace(RE_ORG,function(m,g){return ' '+Q+g+Q+' ';});
    s=s.replace(RE_ROT,function(m,g){return ' '+Q+g;});
    return s.split(Q).map(function(x){return x.replace(/\s+/g,' ').trim();}).filter(Boolean);
  }
  function htmlLinhaCab(l,marcar){
    var m=l.match(/^([^:]{2,60}:)\s*(.*)$/);
    if(m&&!/\d{2}:\d{2}/.test(m[1]))return '<div class="sit-l"><b>'+marcar(esc(m[1]))+'</b> '+marcar(esc(m[2]))+'</div>';
    if(l===l.toUpperCase()&&/[A-ZÀ-Ú]/.test(l))return '<div class="sit-l"><b>'+marcar(esc(l))+'</b></div>';
    return '<div class="sit-l">'+marcar(esc(l))+'</div>';
  }
  function paragrafos(txt){
    // item curto: um parágrafo; longo: por frase, juntando frases curtas até ~260 letras
    txt=txt.trim();if(!txt)return [];
    if(txt.length<=260)return [txt];
    var fs=frases(txt),out=[],atual='';
    fs.forEach(function(f){
      if(atual&&(atual.length+f.length>260))(out.push(atual),atual=f);
      else atual=atual?atual+' '+f:f;
    });
    if(atual)out.push(atual);
    return out;
  }
  function separarFecho(corpo){
    // procura o começo do fecho só no último terço (ou nos últimos 600 caracteres) do corpo
    var ini=Math.max(0,Math.min(Math.floor(corpo.length*0.6),corpo.length-600)),achado=-1,m;
    RE_FECHO.lastIndex=0;
    while((m=RE_FECHO.exec(corpo))){var pos=m.index+(m[0].length-m[1].length);if(pos>=ini){achado=pos;break;}}
    if(achado<0)return {corpo:corpo,fecho:[]};
    var fecho=' '+corpo.slice(achado);
    RE_FECHO.lastIndex=0;
    fecho=fecho.replace(RE_FECHO,function(mm,g){return ' '+Q+g;});
    return {corpo:corpo.slice(0,achado).trim(),fecho:fecho.split(Q).map(function(x){return x.replace(new RegExp(PAR,'g'),' ').replace(/\s+/g,' ').trim();}).filter(Boolean)};
  }
  function analisar(texto){
    var t=normalizar(texto);if(!t)return null;
    var mt=acharTitulo(t),cab='',titulo='',corpo=t;
    if(mt){
      var pos=mt.pos;
      // só vale como título se vier no primeiro terço (antes disso é o cabeçalho)
      if(pos<=Math.max(900,t.length*0.4)){cab=t.slice(0,pos).trim();titulo=mt.titulo.trim();corpo=t.slice(pos+mt.titulo.length).trim();}
    }
    if(!titulo){
      // sem título: o cabeçalho vai até o último rótulo conhecido no começo do texto
      var ult=-1,m;RE_ROT.lastIndex=0;
      while((m=RE_ROT.exec(t))&&m.index<1200)ult=m.index+m[0].length;
      if(ult>0){
        var resto=t.slice(ult),fim=resto.search(/\s(?=[A-ZÀ-Ú][a-zà-ú]+(?:\s|,))/);
        // valor do último rótulo vai até a 1ª palavra que começa frase normal
        if(fim>0&&fim<200){cab=t.slice(0,ult+fim).trim();corpo=t.slice(ult+fim).trim();}
      }
    }
    var fc=separarFecho(corpo);
    var s=fc.corpo.replace(RE_ITEM,function(m,a,item){return a+Q+item;});
    var blocos=[];
    s.split(new RegExp('['+Q+PAR+']')).forEach(function(b){
      b=b.trim();if(!b)return;
      // título de seção ("I - RELATÓRIO", "II - FUNDAMENTAÇÃO", "3. DISPOSITIVO") em linha própria
      var ms=b.match(/^((?:[IVX]{1,6}|\d{1,2})\s*[-–—.)]\s*)([A-ZÀ-ÖØ-Þ]{4,}(?:\s+(?:D[AEO]S?|E|[A-ZÀ-ÖØ-Þ]{3,}))*)(?=\s+["“(]?[A-ZÀ-ÖØ-Þ](?:[a-zà-ÿ]|\s)|\s+(?:\d{1,2}(?:\.\d{1,2})?\s*[-–—.)]|[a-h]\))\s|\s*$)/);
      if(ms){blocos.push({sec:(ms[1]+ms[2]).trim()});b=b.slice(ms[0].length).trim();if(!b)return;}
      paragrafos(b).forEach(function(p){blocos.push(p);});
    });
    return {cab:cab?partirCabecalho(cab):[],titulo:titulo,corpo:blocos,fecho:fc.fecho};
  }
  function estilos(){
    if(document.getElementById('sagaTextoIntimacaoCss'))return;
    var st=document.createElement('style');st.id='sagaTextoIntimacaoCss';
    st.textContent='.sit{white-space:normal;text-align:justify;hyphens:auto;-webkit-hyphens:auto;line-height:1.62;overflow-wrap:anywhere}'+
      '.sit .sit-cab{margin:0 0 .9em;padding:0 0 .7em;border-bottom:1px solid var(--border-soft,rgba(128,128,128,.25));text-align:left}'+
      '.sit .sit-l{margin:.12em 0}.sit .sit-l b{font-weight:650;color:var(--text)}'+
      '.sit .sit-tit{margin:.2em 0 .8em;text-align:center;font-weight:700;letter-spacing:.06em;color:var(--gold,var(--text))}'+
      '.sit .sit-sec{margin:.9em 0 .35em;font-weight:700;text-align:left;color:var(--text)}.sit .sit-sec:first-of-type{margin-top:0}'+
      '.sit p{margin:0 0 .75em;text-align:justify;text-indent:0}.sit p:last-child{margin-bottom:0}'+
      '.sit .sit-fecho{margin-top:1em;padding-top:.6em;border-top:1px dashed var(--border-soft,rgba(128,128,128,.25));text-align:left;color:var(--muted)}'+
      '.sit .sit-fecho div{margin:.1em 0}'+
      '@media(max-width:380px){.sit,.sit p{text-align:left;hyphens:manual}}';
    document.head.appendChild(st);
  }
  function html(texto,o){
    o=o||{};var m0=typeof o.marcar==='function'?o.marcar:function(x){return x;};
    // R$ nunca fica sozinho no fim da linha
    var marcar=function(h){return m0(h).replace(/R\$ (?=\d)/g,'R$\u00a0');};
    var a=analisar(texto);if(!a)return '';
    try{estilos();}catch(e){}
    var h='<div class="sit">';
    if(a.cab.length)h+='<div class="sit-cab">'+a.cab.map(function(l){return htmlLinhaCab(l,marcar);}).join('')+'</div>';
    if(a.titulo)h+='<div class="sit-tit">'+marcar(esc(a.titulo))+'</div>';
    h+=a.corpo.map(function(p){return p&&p.sec?'<div class="sit-sec">'+marcar(esc(p.sec))+'</div>':'<p>'+marcar(esc(p))+'</p>';}).join('');
    if(a.fecho.length)h+='<div class="sit-fecho">'+a.fecho.map(function(l){return '<div>'+marcar(esc(l))+'</div>';}).join('')+'</div>';
    return h+'</div>';
  }
  // cartão: o ato sem o cabeçalho ("DESPACHO · 1- Intime-se...")
  function curto(texto){
    var a=analisar(texto);if(!a)return '';
    var c=a.corpo.map(function(p){return p&&p.sec?p.sec+':':p;}).join(' ');
    return (a.titulo?a.titulo+' · ':'')+(c||a.cab.join(' · '));
  }
  global.SagaTextoIntimacao={html:html,curto:curto,analisar:analisar};
})(window);
