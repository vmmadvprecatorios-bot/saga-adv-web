/* CELULAR DEITADO (26/12/2026, rodada 2 do iPhone): o desenho do celular (menu que desliza, barra compacta) vale até 760 px de
   largura e também no telefone deitado (tela de toque com até 500 px de altura). Use sagaCelular() no lugar de innerWidth<=760. */
window.sagaCelular=window.sagaCelular||function(){try{return window.innerWidth<=760||!!(window.matchMedia&&window.matchMedia('(pointer:coarse) and (max-height:500px)').matches);}catch(e){return window.innerWidth<=760;}};
// SAGA UI - carrega sidebar e topbar unificadas + logica compartilhada da topbar
// Uso: <div id="sidebarSaga"></div>  +  <header class="topbar" id="topbarSaga"></header>
// Chamar (apos criar o cliente _sb do Supabase): SagaUI.carregar('nome-tela');
// A sidebar e a topbar sao embutidas neste arquivo (nao dependem de fetch).
(function(global){
  // Formatos de exibição (regra de 04/11: todo dado com formato aparece no padrão, venha o banco com ou sem pontuação).
  // Uso: sagaFmt.cpf(v), sagaFmt.cnj(v), sagaFmt.tel(v), sagaFmt.cep(v), sagaFmt.moeda(v). Se o número não tiver
  // o tamanho esperado, devolve o texto como veio (não esconde dado estranho).
  global.sagaFmt=(function(){
    function dig(v){return String(v==null?'':v).replace(/\D/g,'');}
    function pad(d,p){var r='',i=0;for(var k=0;k<p.length&&i<d.length;k++){if(p[k]==='#')r+=d[i++];else r+=p[k];}return r;}
    function cru(v){return v==null?'':String(v);}
    return {
      cpf:function(v){var d=dig(v);if(d.length===11)return pad(d,'###.###.###-##');if(d.length===14)return pad(d,'##.###.###/####-##');return cru(v);},
      cnj:function(v){var d=dig(v);return d.length===20?pad(d,'#######-##.####.#.##.####'):cru(v);},
      tel:function(v){var d=dig(v);if(d.length>11&&d.indexOf('55')===0)d=d.slice(2);if(d.length===11)return pad(d,'(##) #####-####');if(d.length===10)return pad(d,'(##) ####-####');return cru(v);},
      cep:function(v){var d=dig(v);return d.length===8?pad(d,'#####-###'):cru(v);},
      moeda:function(v){if(v==null||v==='')return '';var n=Number(v);return isFinite(n)?n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}):cru(v);}
    };
  })();
  // Confirmacao no padrao do SAGA (no lugar do confirm() do navegador). Devolve uma Promise<boolean>.
  // true só para o administrador geral (regra de 09/11: colaborador não apaga nada)
  global.sagaPodeApagar=function(){return document.documentElement.classList.contains('saga-pode-apagar');};
  global.sagaConfirmar=function(titulo,texto,botao,perigo){
    return new Promise(function(ok){
      var antigo=document.getElementById('sagaConfirma');if(antigo)antigo.remove();
      var d=document.createElement('div');d.id='sagaConfirma';
      d.style.cssText='position:fixed;inset:0;z-index:5000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(4,7,14,.55);backdrop-filter:blur(4px)';
      var cor=perigo===false?'var(--gold,#2f6cd6)':'var(--danger,#e5484d)';
      d.innerHTML='<div role="dialog" aria-modal="true" style="width:100%;max-width:420px;border:1px solid var(--border,rgba(255,255,255,.12));border-radius:16px;background:var(--panel-solid,#1c2638);color:var(--text,#e8edf5);box-shadow:0 24px 50px rgba(0,0,0,.45);padding:20px 22px">'+
        '<div style="font-family:\'Cormorant Garamond\',serif;font-size:21px;font-weight:700;margin-bottom:8px"></div>'+
        '<div style="font-size:12.5px;line-height:1.55;color:var(--muted,#a3afc2);margin-bottom:18px;white-space:pre-wrap"></div>'+
        '<div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" data-r="0" style="height:36px;padding:0 16px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,.16));background:transparent;color:var(--text,#e8edf5);font:inherit;font-size:12px;font-weight:700;cursor:pointer">Cancelar</button>'+
        '<button type="button" data-r="1" style="height:36px;padding:0 16px;border-radius:10px;border:1px solid '+cor+';background:'+cor+';color:#fff;font:inherit;font-size:12px;font-weight:700;cursor:pointer"></button></div></div>';
      var caixa=d.firstChild;caixa.children[0].textContent=titulo||'Confirmar';caixa.children[1].textContent=texto||'';
      caixa.querySelector('[data-r="1"]').textContent=botao||'Confirmar';
      function fim(v){document.removeEventListener('keydown',tecla,true);d.remove();ok(v);}
      function tecla(e){if(e.key==='Escape'){e.preventDefault();fim(false);}else if(e.key==='Enter'){e.preventDefault();fim(true);}}
      d.addEventListener('click',function(e){var b=e.target.closest('[data-r]');if(b)fim(b.dataset.r==='1');else if(e.target===d)fim(false);});
      document.addEventListener('keydown',tecla,true);
      document.body.appendChild(d);
      setTimeout(function(){var b=caixa.querySelector('[data-r="0"]');if(b)b.focus();},30);
    });
  };
  // Pergunta no padrão do SAGA (25/12/2026, polimento, rodada 6; no lugar do prompt() do navegador). Promise<string|null>
  // (null = Cancelar, Esc ou clique fora). op: {valor, rotulo, dica, botao, linhas (2 ou mais = texto livre), obrigatorio, copiar}
  global.sagaPerguntar=function(titulo,texto,op){
    op=op||{};
    return new Promise(function(ok){
      var antigo=document.getElementById('sagaPergunta');if(antigo)antigo.remove();
      var volta=document.activeElement,d=document.createElement('div');d.id='sagaPergunta';d.className='saga-perg';
      d.innerHTML='<form class="saga-perg-cx" role="dialog" aria-modal="true" aria-labelledby="sagaPergTit" novalidate><h3 id="sagaPergTit"></h3><p></p><label for="sagaPergCampo"></label>'+
        (op.linhas>1?'<textarea id="sagaPergCampo" rows="'+Number(op.linhas)+'"></textarea>':'<input id="sagaPergCampo" type="text" autocomplete="off">')+
        '<div class="saga-perg-erro" role="alert"></div><div class="saga-perg-rod"><button type="button" class="btn btn-secondary" data-r="0"></button><button type="submit" class="btn btn-primary" data-r="1"></button></div></form>';
      var f=d.firstChild,c=f.querySelector('#sagaPergCampo'),p=f.querySelector('p'),erro=f.querySelector('.saga-perg-erro');
      f.querySelector('h3').textContent=titulo||'';p.textContent=texto||'';p.hidden=!texto;
      f.querySelector('label').textContent=op.rotulo||'Nome';c.placeholder=op.dica||'';c.value=op.valor||'';c.readOnly=!!op.copiar;
      f.querySelector('[data-r="0"]').textContent=op.copiar?'Fechar':'Cancelar';
      var bt=f.querySelector('[data-r="1"]');bt.textContent=op.botao||'Salvar';bt.hidden=!!op.copiar;
      function fim(v){document.removeEventListener('keydown',tecla,true);d.remove();try{if(volta&&volta.isConnected)volta.focus({preventScroll:true});}catch(e){}ok(v);}
      function tecla(e){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();fim(null);}}
      f.addEventListener('submit',function(e){e.preventDefault();if(op.copiar)return fim(null);
        if(op.obrigatorio&&!c.value.trim()){erro.textContent='Preencha o campo para continuar.';c.focus();return;}fim(c.value);});
      c.addEventListener('input',function(){erro.textContent='';});
      f.querySelector('[data-r="0"]').addEventListener('click',function(){fim(null);});
      d.addEventListener('mousedown',function(e){if(e.target===d&&!c.value.trim())fim(null);});
      document.addEventListener('keydown',tecla,true);
      document.body.appendChild(d);
      setTimeout(function(){c.focus({preventScroll:true});c.select();},30);
    });
  };
  // Aviso curto no canto, para o arquivo que abre em tela sem o aviso próprio (no lugar do alert() do navegador)
  global.sagaAviso=function(texto,tipo){
    var w=document.getElementById('sagaAvisos');
    if(!w){w=document.createElement('div');w.id='sagaAvisos';w.setAttribute('data-saga-sem-trava','');w.setAttribute('aria-live','polite');document.body.appendChild(w);}
    var t=document.createElement('div');t.className='saga-aviso-canto'+(tipo==='error'||tipo==='erro'?' erro':'');t.textContent=texto==null?'':String(texto);
    w.appendChild(t);setTimeout(function(){t.remove();},tipo==='error'||tipo==='erro'?9000:5000);
  };
  // Troca de tela pelo menu; com saga_guard.js ha uma saida suave
  if(!global.sagaIrPara)global.sagaIrPara=function(url){if(!url)return;if(global.sagaEhItem&&global.sagaEhItem(url)){global.sagaAbrirNovaAba(url);return;}window.location.href=url;};
  // Cores do tema disponíveis (para criar outra: incluir aqui e as regras html[data-cor="..."] no saga_tema.css)
  // Nome de cada tema (cor + modo), para conversar sobre ele: Azul Marinho/Azul Porcelana e Grafite Noturno/Grafite Linho
  // grupo: como as cores aparecem em Configurações > Preferências (12/11, T151b: cartões iguais, em grupos)
  // 17/11 (Dr. Victor): CORES EM DOBRO. Cada cor tem a versão NORMAL e a versão VIDRO (familia = a mesma cor; par = a
  // outra versão). Em Configurações > Preferências cada cor é UM cartão com a escolha "Normal / Vidro" dentro.
  // Grupos: Clássicos (Azul, Grafite, Ônix), Tecnológicos (Azul profundo, Ciano, Âmbar, Aurora, A sua cor) e Campanhas.
  global.SAGA_GRUPOS_CORES=[{id:'classicos',nome:'Clássicos'},{id:'vidro',nome:'Tecnológicos'},{id:'paletas',nome:'Paletas'},{id:'esportes',nome:'Esportes'},{id:'campanhas',nome:'Campanhas'}];
  global.SAGA_CORES=[{id:'azul',nome:'Azul',descricao:'Padrão do sistema',escuro:'Azul Marinho',claro:'Azul Porcelana',grupo:'classicos',padrao:true,familia:'azul'},
    {id:'vidro-azul',nome:'Azul',descricao:'O Azul do sistema em vidro',escuro:'Vidro Azul Marinho',claro:'Vidro Azul Porcelana',vidro:true,grupo:'classicos',familia:'azul'},
    {id:'grafite',nome:'Grafite',descricao:'Grafite com detalhes em champanhe',escuro:'Grafite Noturno',claro:'Grafite Linho',grupo:'classicos',familia:'grafite'},
    {id:'vidro-grafite',nome:'Grafite',descricao:'Grafite em vidro, com detalhes em champanhe',escuro:'Vidro Grafite Noturno',claro:'Vidro Grafite Linho',vidro:true,grupo:'classicos',familia:'grafite'},
    // 17/11: Ônix (preto e cinza), inspirado no painel que o Dr. Victor mandou: quase preto com brilho quente,
    // placas de vidro cinza grafite, texto branco e cinza, um só destaque claro
    {id:'vidro-onix',nome:'Ônix',descricao:'Preto e cinza: vidro grafite sobre fundo quase preto com brilho quente',escuro:'Vidro Ônix Noite',claro:'Vidro Ônix Névoa',vidro:true,grupo:'classicos',familia:'onix',principal:true},
    {id:'onix',nome:'Ônix',descricao:'Preto e cinza, sem vidro',escuro:'Ônix Noite',claro:'Ônix Névoa',grupo:'classicos',familia:'onix'},
    // 08/12 (Dr. Victor): PRETO E BRANCO = a base do Ônix + filtro que tira a cor de TUDO (destaque, avisos, etiquetas, gráficos, marca, foto)
    {id:'vidro-pb',nome:'Preto e branco',descricao:'Tudo em preto, branco e cinza, com vidro',escuro:'Vidro Preto e branco Noite',claro:'Vidro Preto e branco Névoa',vidro:true,grupo:'classicos',familia:'pb'},
    {id:'pb',nome:'Preto e branco',descricao:'Tudo em preto, branco e cinza (inclusive avisos, etiquetas e gráficos)',escuro:'Preto e branco Noite',claro:'Preto e branco Névoa',grupo:'classicos',familia:'pb'},
    // 12/11 (T151): "Vidro tecnológico" (vidro: true = tem fundo e opções próprias em Configurações > Preferências)
    {id:'vidro',nome:'Azul profundo',descricao:'Vidro tecnológico: placas de vidro sobre um fundo à sua escolha',escuro:'Vidro Azul Noite',claro:'Vidro Azul Gelo',vidro:true,grupo:'vidro',familia:'profundo',principal:true},
    {id:'profundo',nome:'Azul profundo',descricao:'Azul profundo sem vidro',escuro:'Azul Profundo Noite',claro:'Azul Profundo Gelo',grupo:'vidro',familia:'profundo'},
    {id:'vidro-ciano',nome:'Ciano holográfico',descricao:'Vidro tecnológico com destaque ciano',escuro:'Vidro Ciano Noite',claro:'Vidro Ciano Claro',vidro:true,grupo:'vidro',familia:'ciano',principal:true},
    {id:'ciano',nome:'Ciano holográfico',descricao:'Ciano sem vidro',escuro:'Ciano Noite',claro:'Ciano Claro',grupo:'vidro',familia:'ciano'},
    {id:'vidro-ambar',nome:'Âmbar de reator',descricao:'Vidro tecnológico com destaque âmbar',escuro:'Vidro Âmbar Noite',claro:'Vidro Âmbar Claro',vidro:true,grupo:'vidro',familia:'ambar',principal:true},
    {id:'ambar',nome:'Âmbar de reator',descricao:'Âmbar sem vidro',escuro:'Âmbar Noite',claro:'Âmbar Claro',grupo:'vidro',familia:'ambar'},
    {id:'vidro-aurora',nome:'Aurora violeta',descricao:'Vidro tecnológico com destaque violeta',escuro:'Vidro Aurora Noite',claro:'Vidro Aurora Claro',vidro:true,grupo:'vidro',familia:'aurora',principal:true},
    {id:'aurora',nome:'Aurora violeta',descricao:'Violeta sem vidro',escuro:'Aurora Noite',claro:'Aurora Claro',grupo:'vidro',familia:'aurora'},
    // 02/12 (Dr. Victor): o coringa "Vidro: A sua cor" (vidro-livre) saiu da lista; quem tinha passa para o Azul · vidro (sagaCorId)
    // 12/11 (T48): temas de campanha; com o "Tema do mês" ligado, entram sozinhos no mês de cada um
    {id:'novembro',nome:'Novembro Azul',descricao:'Campanha de saúde do homem',escuro:'Novembro Azul Noite',claro:'Novembro Azul Céu',mes:11,grupo:'campanhas',familia:'novembro'},
    {id:'vidro-novembro',nome:'Novembro Azul',descricao:'Novembro Azul em vidro',escuro:'Vidro Novembro Azul Noite',claro:'Vidro Novembro Azul Céu',vidro:true,grupo:'campanhas',familia:'novembro'},
    {id:'rosa',nome:'Rosa',descricao:'Outubro Rosa: prevenção do câncer de mama',escuro:'Rosa Noite',claro:'Rosa Pétala',mes:10,grupo:'campanhas',familia:'rosa'},
    {id:'vidro-rosa',nome:'Rosa',descricao:'Outubro Rosa em vidro',escuro:'Vidro Rosa Noite',claro:'Vidro Rosa Pétala',vidro:true,grupo:'campanhas',familia:'rosa'},
    {id:'natal',nome:'Natal',descricao:'Verde, vermelho e dourado de fim de ano',escuro:'Natal Pinheiro',claro:'Natal Neve',mes:12,grupo:'campanhas',familia:'natal'},
    {id:'vidro-natal',nome:'Natal',descricao:'Natal em vidro: fundo verde, destaque vermelho',escuro:'Vidro Natal Pinheiro',claro:'Vidro Natal Neve',vidro:true,grupo:'campanhas',familia:'natal'},
    // 19/11 (Dr. Victor): PALETAS que ele mandou (tons do escuro ao claro de cada uma; ferramentas/gerar_paletas.js); cada uma em normal e vidro (semente)
    // 02/12 (Dr. Victor): paletas por FAMÍLIA de cor (vermelhos, rosas, laranjas e terrosos, dourados, verdes, azuis, roxos).
    // oculto:true = parecida demais com outra (Cereja ≈ Rubi, Areia ≈ Champanhe, Pistache ≈ Oliva): sai só da lista; quem já usa continua com ela
    {id:'rubi',nome:'Rubi',descricao:'Paleta vermelho rubi',escuro:'Rubi Noite',claro:'Rubi Dia',grupo:'paletas',familia:'rubi'},
    {id:'vidro-rubi',nome:'Rubi',descricao:'Paleta vermelho rubi em vidro',escuro:'Vidro Rubi Noite',claro:'Vidro Rubi Dia',vidro:true,grupo:'paletas',familia:'rubi'},
    {id:'carmim',nome:'Rubi intenso',descricao:'Paleta vermelho rubi intenso',escuro:'Rubi intenso Noite',claro:'Rubi intenso Dia',grupo:'paletas',familia:'carmim'},
    {id:'vidro-carmim',nome:'Rubi intenso',descricao:'Paleta vermelho rubi intenso em vidro',escuro:'Vidro Rubi intenso Noite',claro:'Vidro Rubi intenso Dia',vidro:true,grupo:'paletas',familia:'carmim'},
    {id:'cereja',nome:'Cereja',descricao:'Paleta vermelho cereja',escuro:'Cereja Noite',claro:'Cereja Dia',grupo:'paletas',familia:'cereja',oculto:true},
    {id:'vidro-cereja',nome:'Cereja',descricao:'Paleta vermelho cereja em vidro',escuro:'Vidro Cereja Noite',claro:'Vidro Cereja Dia',vidro:true,grupo:'paletas',familia:'cereja',oculto:true},
    {id:'bordo',nome:'Bordô',descricao:'Paleta vinho bordô',escuro:'Bordô Noite',claro:'Bordô Dia',grupo:'paletas',familia:'bordo'},
    {id:'vidro-bordo',nome:'Bordô',descricao:'Paleta vinho bordô em vidro',escuro:'Vidro Bordô Noite',claro:'Vidro Bordô Dia',vidro:true,grupo:'paletas',familia:'bordo'},
    {id:'marsala',nome:'Marsala',descricao:'Paleta marsala com areia',escuro:'Marsala Noite',claro:'Marsala Dia',grupo:'paletas',familia:'marsala'},
    {id:'vidro-marsala',nome:'Marsala',descricao:'Paleta marsala com areia em vidro',escuro:'Vidro Marsala Noite',claro:'Vidro Marsala Dia',vidro:true,grupo:'paletas',familia:'marsala'},
    {id:'rosaantigo',nome:'Rosa antigo',descricao:'Paleta rosa antigo',escuro:'Rosa antigo Noite',claro:'Rosa antigo Dia',grupo:'paletas',familia:'rosaantigo'},
    {id:'vidro-rosaantigo',nome:'Rosa antigo',descricao:'Paleta rosa antigo em vidro',escuro:'Vidro Rosa antigo Noite',claro:'Vidro Rosa antigo Dia',vidro:true,grupo:'paletas',familia:'rosaantigo'},
    {id:'pessego',nome:'Pêssego',descricao:'Paleta pêssego',escuro:'Pêssego Noite',claro:'Pêssego Dia',grupo:'paletas',familia:'pessego'},
    {id:'vidro-pessego',nome:'Pêssego',descricao:'Paleta pêssego em vidro',escuro:'Vidro Pêssego Noite',claro:'Vidro Pêssego Dia',vidro:true,grupo:'paletas',familia:'pessego'},
    {id:'cobre',nome:'Cobre',descricao:'Paleta cobre',escuro:'Cobre Noite',claro:'Cobre Dia',grupo:'paletas',familia:'cobre'},
    {id:'vidro-cobre',nome:'Cobre',descricao:'Paleta cobre em vidro',escuro:'Vidro Cobre Noite',claro:'Vidro Cobre Dia',vidro:true,grupo:'paletas',familia:'cobre'},
    // 23/12 (Dr. Victor): Terracota (terrosos), Sálvia (verdes), Petróleo (entre verdes e azuis) e Ameixa (roxos)
    {id:'terracota',nome:'Terracota',descricao:'Paleta terracota',escuro:'Terracota Noite',claro:'Terracota Dia',grupo:'paletas',familia:'terracota'},
    {id:'vidro-terracota',nome:'Terracota',descricao:'Paleta terracota em vidro',escuro:'Vidro Terracota Noite',claro:'Vidro Terracota Dia',vidro:true,grupo:'paletas',familia:'terracota'},
    {id:'cafe',nome:'Café',descricao:'Paleta marrom café e creme',escuro:'Café Noite',claro:'Café Dia',grupo:'paletas',familia:'cafe'},
    {id:'vidro-cafe',nome:'Café',descricao:'Paleta marrom café e creme em vidro',escuro:'Vidro Café Noite',claro:'Vidro Café Dia',vidro:true,grupo:'paletas',familia:'cafe'},
    {id:'areia',nome:'Areia do deserto',descricao:'Paleta areia do deserto',escuro:'Areia do deserto Noite',claro:'Areia do deserto Dia',grupo:'paletas',familia:'areia',oculto:true},
    {id:'vidro-areia',nome:'Areia do deserto',descricao:'Paleta areia do deserto em vidro',escuro:'Vidro Areia do deserto Noite',claro:'Vidro Areia do deserto Dia',vidro:true,grupo:'paletas',familia:'areia',oculto:true},
    {id:'ouro',nome:'Ouro',descricao:'Paleta amarelo ouro',escuro:'Ouro Noite',claro:'Ouro Dia',grupo:'paletas',familia:'ouro'},
    {id:'vidro-ouro',nome:'Ouro',descricao:'Paleta amarelo ouro em vidro',escuro:'Vidro Ouro Noite',claro:'Vidro Ouro Dia',vidro:true,grupo:'paletas',familia:'ouro'},
    {id:'mel',nome:'Mel',descricao:'Paleta dourado mel',escuro:'Mel Noite',claro:'Mel Dia',grupo:'paletas',familia:'mel'},
    {id:'vidro-mel',nome:'Mel',descricao:'Paleta dourado mel em vidro',escuro:'Vidro Mel Noite',claro:'Vidro Mel Dia',vidro:true,grupo:'paletas',familia:'mel'},
    {id:'champanhe',nome:'Champanhe',descricao:'Paleta dourado champanhe',escuro:'Champanhe Noite',claro:'Champanhe Dia',grupo:'paletas',familia:'champanhe'},
    {id:'vidro-champanhe',nome:'Champanhe',descricao:'Paleta dourado champanhe em vidro',escuro:'Vidro Champanhe Noite',claro:'Vidro Champanhe Dia',vidro:true,grupo:'paletas',familia:'champanhe'},
    {id:'lima',nome:'Lima',descricao:'Paleta verde lima',escuro:'Lima Noite',claro:'Lima Dia',grupo:'paletas',familia:'lima'},
    {id:'vidro-lima',nome:'Lima',descricao:'Paleta verde lima em vidro',escuro:'Vidro Lima Noite',claro:'Vidro Lima Dia',vidro:true,grupo:'paletas',familia:'lima'},
    {id:'oliva',nome:'Oliva',descricao:'Paleta verde oliva',escuro:'Oliva Noite',claro:'Oliva Dia',grupo:'paletas',familia:'oliva'},
    {id:'vidro-oliva',nome:'Oliva',descricao:'Paleta verde oliva em vidro',escuro:'Vidro Oliva Noite',claro:'Vidro Oliva Dia',vidro:true,grupo:'paletas',familia:'oliva'},
    {id:'pistache',nome:'Pistache',descricao:'Paleta verde pistache',escuro:'Pistache Noite',claro:'Pistache Dia',grupo:'paletas',familia:'pistache',oculto:true},
    {id:'vidro-pistache',nome:'Pistache',descricao:'Paleta verde pistache em vidro',escuro:'Vidro Pistache Noite',claro:'Vidro Pistache Dia',vidro:true,grupo:'paletas',familia:'pistache',oculto:true},
    {id:'esmeralda',nome:'Esmeralda',descricao:'Paleta verde esmeralda',escuro:'Esmeralda Noite',claro:'Esmeralda Dia',grupo:'paletas',familia:'esmeralda'},
    {id:'vidro-esmeralda',nome:'Esmeralda',descricao:'Paleta verde esmeralda em vidro',escuro:'Vidro Esmeralda Noite',claro:'Vidro Esmeralda Dia',vidro:true,grupo:'paletas',familia:'esmeralda'},
    {id:'salvia',nome:'Sálvia',descricao:'Paleta verde sálvia',escuro:'Sálvia Noite',claro:'Sálvia Dia',grupo:'paletas',familia:'salvia'},
    {id:'vidro-salvia',nome:'Sálvia',descricao:'Paleta verde sálvia em vidro',escuro:'Vidro Sálvia Noite',claro:'Vidro Sálvia Dia',vidro:true,grupo:'paletas',familia:'salvia'},
    // 31/12/2026 (Dr. Victor): ESPORTES: base preta ou grafite, a cor viva só nos detalhes (ferramentas/gerar_esportes.js)
    {id:'esp-limao',nome:'Verde-limão',descricao:'Esportes: verde-limão sobre preto',escuro:'Verde-limão Noite',claro:'Verde-limão Dia',grupo:'esportes',familia:'esp-limao'},
    {id:'vidro-esp-limao',nome:'Verde-limão',descricao:'Esportes: verde-limão sobre preto, em vidro',escuro:'Vidro Verde-limão Noite',claro:'Vidro Verde-limão Dia',vidro:true,grupo:'esportes',familia:'esp-limao'},
    {id:'esp-laranja',nome:'Laranja vivo',descricao:'Esportes: laranja vivo sobre grafite',escuro:'Laranja vivo Noite',claro:'Laranja vivo Dia',grupo:'esportes',familia:'esp-laranja'},
    {id:'vidro-esp-laranja',nome:'Laranja vivo',descricao:'Esportes: laranja vivo sobre grafite, em vidro',escuro:'Vidro Laranja vivo Noite',claro:'Vidro Laranja vivo Dia',vidro:true,grupo:'esportes',familia:'esp-laranja'},
    {id:'esp-sprint',nome:'Vermelho sprint',descricao:'Esportes: vermelho sprint sobre preto',escuro:'Vermelho sprint Noite',claro:'Vermelho sprint Dia',grupo:'esportes',familia:'esp-sprint'},
    {id:'vidro-esp-sprint',nome:'Vermelho sprint',descricao:'Esportes: vermelho sprint sobre preto, em vidro',escuro:'Vidro Vermelho sprint Noite',claro:'Vidro Vermelho sprint Dia',vidro:true,grupo:'esportes',familia:'esp-sprint'},
    {id:'esp-raia',nome:'Ciano de raia',descricao:'Esportes: ciano de raia sobre grafite',escuro:'Ciano de raia Noite',claro:'Ciano de raia Dia',grupo:'esportes',familia:'esp-raia'},
    {id:'vidro-esp-raia',nome:'Ciano de raia',descricao:'Esportes: ciano de raia sobre grafite, em vidro',escuro:'Vidro Ciano de raia Noite',claro:'Vidro Ciano de raia Dia',vidro:true,grupo:'esportes',familia:'esp-raia'},
    {id:'esp-podio',nome:'Amarelo pódio',descricao:'Esportes: amarelo pódio sobre preto',escuro:'Amarelo pódio Noite',claro:'Amarelo pódio Dia',grupo:'esportes',familia:'esp-podio'},
    {id:'vidro-esp-podio',nome:'Amarelo pódio',descricao:'Esportes: amarelo pódio sobre preto, em vidro',escuro:'Vidro Amarelo pódio Noite',claro:'Vidro Amarelo pódio Dia',vidro:true,grupo:'esportes',familia:'esp-podio'},
    {id:'esp-eletrico',nome:'Roxo elétrico',descricao:'Esportes: roxo elétrico sobre grafite',escuro:'Roxo elétrico Noite',claro:'Roxo elétrico Dia',grupo:'esportes',familia:'esp-eletrico'},
    {id:'vidro-esp-eletrico',nome:'Roxo elétrico',descricao:'Esportes: roxo elétrico sobre grafite, em vidro',escuro:'Vidro Roxo elétrico Noite',claro:'Vidro Roxo elétrico Dia',vidro:true,grupo:'esportes',familia:'esp-eletrico'},
    {id:'esp-multi',nome:'Multiesporte',descricao:'Esportes: verde, laranja, ciano e roxo sobre preto (uma cor para cada assunto)',escuro:'Multiesporte Noite',claro:'Multiesporte Dia',grupo:'esportes',familia:'esp-multi'},
    {id:'vidro-esp-multi',nome:'Multiesporte',descricao:'Esportes: verde, laranja, ciano e roxo sobre preto (uma cor para cada assunto), em vidro',escuro:'Vidro Multiesporte Noite',claro:'Vidro Multiesporte Dia',vidro:true,grupo:'esportes',familia:'esp-multi'},
    {id:'esp-triatlo',nome:'Triatlo',descricao:'Esportes: vermelho, amarelo, verde-água e azul sobre grafite (uma cor para cada assunto)',escuro:'Triatlo Noite',claro:'Triatlo Dia',grupo:'esportes',familia:'esp-triatlo'},
    {id:'vidro-esp-triatlo',nome:'Triatlo',descricao:'Esportes: vermelho, amarelo, verde-água e azul sobre grafite (uma cor para cada assunto), em vidro',escuro:'Vidro Triatlo Noite',claro:'Vidro Triatlo Dia',vidro:true,grupo:'esportes',familia:'esp-triatlo'},
    {id:'petroleo',nome:'Petróleo',descricao:'Paleta azul petróleo',escuro:'Petróleo Noite',claro:'Petróleo Dia',grupo:'paletas',familia:'petroleo'},
    {id:'vidro-petroleo',nome:'Petróleo',descricao:'Paleta azul petróleo em vidro',escuro:'Vidro Petróleo Noite',claro:'Vidro Petróleo Dia',vidro:true,grupo:'paletas',familia:'petroleo'},
    {id:'aco',nome:'Aço',descricao:'Paleta azul aço e cinza',escuro:'Aço Noite',claro:'Aço Dia',grupo:'paletas',familia:'aco'},
    {id:'vidro-aco',nome:'Aço',descricao:'Paleta azul aço e cinza em vidro',escuro:'Vidro Aço Noite',claro:'Vidro Aço Dia',vidro:true,grupo:'paletas',familia:'aco'},
    {id:'glacial',nome:'Azul glacial',descricao:'Paleta azul glacial',escuro:'Azul glacial Noite',claro:'Azul glacial Dia',grupo:'paletas',familia:'glacial'},
    {id:'vidro-glacial',nome:'Azul glacial',descricao:'Paleta azul glacial em vidro',escuro:'Vidro Azul glacial Noite',claro:'Vidro Azul glacial Dia',vidro:true,grupo:'paletas',familia:'glacial'},
    {id:'agua',nome:'Água tropical',descricao:'Paleta água tropical',escuro:'Água tropical Noite',claro:'Água tropical Dia',grupo:'paletas',familia:'agua'},
    {id:'vidro-agua',nome:'Água tropical',descricao:'Paleta água tropical em vidro',escuro:'Vidro Água tropical Noite',claro:'Vidro Água tropical Dia',vidro:true,grupo:'paletas',familia:'agua'},
    {id:'eletrico',nome:'Ciano elétrico',descricao:'Paleta ciano elétrico',escuro:'Ciano elétrico Noite',claro:'Ciano elétrico Dia',grupo:'paletas',familia:'eletrico'},
    {id:'vidro-eletrico',nome:'Ciano elétrico',descricao:'Paleta ciano elétrico em vidro',escuro:'Vidro Ciano elétrico Noite',claro:'Vidro Ciano elétrico Dia',vidro:true,grupo:'paletas',familia:'eletrico'},
    {id:'lavanda',nome:'Lavanda',descricao:'Paleta lavanda',escuro:'Lavanda Noite',claro:'Lavanda Dia',grupo:'paletas',familia:'lavanda'},
    {id:'vidro-lavanda',nome:'Lavanda',descricao:'Paleta lavanda em vidro',escuro:'Vidro Lavanda Noite',claro:'Vidro Lavanda Dia',vidro:true,grupo:'paletas',familia:'lavanda'},
    {id:'ameixa',nome:'Ameixa',descricao:'Paleta ameixa',escuro:'Ameixa Noite',claro:'Ameixa Dia',grupo:'paletas',familia:'ameixa'},
    {id:'vidro-ameixa',nome:'Ameixa',descricao:'Paleta ameixa em vidro',escuro:'Vidro Ameixa Noite',claro:'Vidro Ameixa Dia',vidro:true,grupo:'paletas',familia:'ameixa'}];
  // a outra versão (normal ↔ vidro) da mesma cor
  global.sagaCorPar=function(id){var c=global.SAGA_CORES.find(function(x){return x.id===id;});if(!c)return null;
    var p=global.SAGA_CORES.find(function(x){return x.familia===c.familia&&x.id!==c.id;});return p?p.id:null;};
  // cor de fundo de cada tema antes da 1ª imagem da tela ([escuro, claro]); o saga_guard.js tem a mesma lista
  // (as versões vidro das cores normais e o Vidro Ônix saem da semente, SAGA_VIDRO_SEMENTES no saga_guard.js)
  global.SAGA_FUNDOS={azul:['#172234','#BCCFEB'],grafite:['#191714','#D9D5CF'],novembro:['#0B1B2C','#BAD7EE'],rosa:['#1E1219','#EEBAD2'],natal:['#0E1D16','#C3E5D1'],vidro:['#0A1B2E','#E1E8F0'],'vidro-ciano':['#04161C','#DDF3F3'],'vidro-ambar':['#120D08','#F6ECDD'],'vidro-aurora':['#0E0A1F','#ECE8FA'],'vidro-livre':['#0A1B2E','#E1E8F0'],
    profundo:['#0A1B2E','#BAD2EE'],ciano:['#06181E','#BAE5EE'],ambar:['#140F0A','#EDD4BA'],aurora:['#100C22','#C6BCEB'],onix:['#070707','#D4D4D4'],pb:['#070707','#D4D4D4'],
    'esp-limao':['#050505','#ECECEC'],'vidro-esp-limao':['#050505','#ECECEC'],'esp-laranja':['#161616','#ECECEC'],'vidro-esp-laranja':['#161616','#ECECEC'],'esp-sprint':['#050505','#ECECEC'],'vidro-esp-sprint':['#050505','#ECECEC'],'esp-raia':['#161616','#ECECEC'],'vidro-esp-raia':['#161616','#ECECEC'],'esp-podio':['#050505','#ECECEC'],'vidro-esp-podio':['#050505','#ECECEC'],'esp-eletrico':['#161616','#ECECEC'],'vidro-esp-eletrico':['#161616','#ECECEC'],'esp-multi':['#050505','#ECECEC'],'vidro-esp-multi':['#050505','#ECECEC'],'esp-triatlo':['#161616','#ECECEC'],'vidro-esp-triatlo':['#161616','#ECECEC'],
    rubi:['#2B0505','#F9BDC0'],bordo:['#1F080F','#E5A6B6'],ouro:['#261A00','#FFED8F'],lima:['#0E1F08','#CCF19D'],aco:['#06141B','#BAC2C2'],marsala:['#331015','#DCCCB8'],cafe:['#241A13','#F9F1E6'],mel:['#221C05','#FBE9BC'],cereja:['#2B010B','#FFBAC2'],glacial:['#091B3C','#D8EDFF'],pistache:['#0F200E','#E3F5CF'],lavanda:['#21143A','#ECE6FF'],agua:['#002121','#D0FBF5'],carmim:['#3C070D','#FFCFD5'],areia:['#261A13','#FBECD6'],eletrico:['#001F2E','#BFF7FF'],oliva:['#161E05','#EBF5CB'],pessego:['#32130C','#FFE9DF'],esmeralda:['#071D16','#ABE2CB'],rosaantigo:['#2C141F','#F1CFD8'],champanhe:['#2A1805','#FAEACB'],cobre:['#2C170B','#F5CFAF'],petroleo:['#0F1E1F','#C0E3E4'],terracota:['#261612','#EBD4CF'],ameixa:['#20181F','#DED0DB'],salvia:['#161D19','#E0E9E4']};
  global.sagaFundoCor=function(cor,claro){var sem=global.SAGA_VIDRO_SEMENTES&&global.SAGA_VIDRO_SEMENTES[cor];
    if(sem&&global.sagaVidroLivre){try{var vs=global.sagaVidroLivre(sem.cor,sem);return claro?vs.c.fundo:vs.e.fundo;}catch(e){}}
    if(cor==='vidro-livre'&&global.sagaVidroLivre){try{var vl=global.sagaVidroLivre(localStorage.getItem('saga-vidro-cor')||'#5AA9FF');return claro?vl.c.fundo:vl.e.fundo;}catch(e){}}
    // 19/11 (modo claro com a cor): as 4 cores de vidro antigas usam a conta do vidro só no claro
    var vcl=claro&&global.SAGA_VIDRO_CLARO&&global.SAGA_VIDRO_CLARO[cor];if(vcl&&global.sagaVidroLivre){try{return global.sagaVidroLivre(vcl.cor,vcl).c.fundo;}catch(e){}}
    var f=global.SAGA_FUNDOS[cor]||global.SAGA_FUNDOS.azul;return claro?f[1]:f[0];};
  // "Tema do mês" (12/11): o administrador liga e escolhe a cor de cada mês (padrão: out Rosa, nov Novembro Azul, dez Natal);
  // vale para toda a equipe, menos para quem tem a cor fixada pelo administrador
  global.sagaTemaDoMes=function(rg,data){rg=rg||global._sagaTemasRegra||{};var m=rg.mes||{};if(!m.ativo)return null;
    var mes=String(((data||new Date()).getMonth())+1),cor=global.sagaCorId((m.meses||{})[mes]);
    return cor&&global.SAGA_CORES.some(function(c){return c.id===cor;})?cor:null;};
  global.sagaNomeTema=function(cor,modo){var c=global.SAGA_CORES.find(function(x){return x.id===cor;})||global.SAGA_CORES[0];return modo==='light'?c.claro:c.escuro;};
  // dica do botão do sol e da lua: diz qual tema vai entrar ao clicar
  global.sagaTituloTema=function(){var b=document.getElementById('themeToggle');if(!b)return;var cor=document.documentElement.getAttribute('data-cor')||'azul';
    var modo=(document.body&&document.body.getAttribute('data-theme'))==='light'?'light':'dark';var outro=modo==='light'?'dark':'light';
    var t='Agora: '+global.sagaNomeTema(cor,modo)+'. Clique para '+global.sagaNomeTema(cor,outro)+'.';b.setAttribute('title',t);b.setAttribute('aria-label',t);};
  // cores que a pessoa pode usar: fixada > "todos" para ela > regra geral do escritório (o Azul sempre pode)
  global.sagaTemasPermitidos=function(u){
    u=u||_perfilAtual||{};var todas=global.SAGA_CORES.map(function(c){return c.id;});
    if(u.tema_cor_fixo)return [global.sagaCorId(u.tema_cor_fixo)];
    var rg=global._sagaTemasRegra||{todos:true};
    var tm=global.sagaTemaDoMes(rg);if(tm)return [tm];
    // 01/12 (bloco 503): cores escolhidas pelo administrador só para esta pessoa (o Azul sempre pode;
    // desde 22/12, bloco 640, também o Azul · vidro, que derrubava a cor de quem usava o vidro para o Azul)
    if(u.temas_modo==='escolhidas'){var esc2=(u.temas_liberados||[]).map(global.sagaCorId).concat(['azul','vidro-azul']);return todas.filter(function(id){return esc2.indexOf(id)>=0;});}
    if(u.temas_modo==='todos'||rg.todos!==false||u.eh_administrador)return todas;
    var lib=(rg.liberados||[]).map(global.sagaCorId).concat(['azul','vidro-azul']);return todas.filter(function(id){return lib.indexOf(id)>=0;});
  };
  // opcoes.previa = só mostra nesta tela (Configurações, antes de "Salvar cor do tema"): não grava no navegador
  // nem muda as outras abas abertas
  // 12/11 (T151): opções do Vidro tecnológico, de cada pessoa NESTE navegador: fundo (montanhas, grade ou imagem
  // própria, guardada só aqui, diminuída) e "Vidro mais fosco". O saga_guard.js aplica antes da 1ª imagem da tela.
  // 17/11: + fundo animado (efeito, intensidade 1..3, velocidade 1..3), desenhado pelo saga_guard.js (sagaVidroAnimar)
  global.sagaVidro={
    opcoes:function(){var o={fundo:'montanhas',fosco:false,veu:'suave',imagem:null,cor:'#5AA9FF',efeito:'nenhum',intensidade:1,velocidade:1};try{o.fundo=localStorage.getItem('saga-vidro-fundo')||'montanhas';o.fosco=localStorage.getItem('saga-vidro-fosco')==='1';o.veu=localStorage.getItem('saga-vidro-veu');o.imagem=localStorage.getItem('saga-vidro-imagem');o.cor=localStorage.getItem('saga-vidro-cor')||'#5AA9FF';
      o.efeito=localStorage.getItem('saga-vidro-efeito')||'nenhum';o.intensidade=+localStorage.getItem('saga-vidro-intensidade')||1;o.velocidade=+localStorage.getItem('saga-vidro-velocidade')||1;
      // 03/12 (blocos 525-527): papel de parede fixado pelo escritório vence a escolha da pessoa
      var fx=localStorage.getItem('saga-fundo-fixo')?localStorage.getItem('saga-fundo-fixo-img'):null;if(fx){o.fixo=true;o.fundo='imagem';o.imagemPropria=o.imagem;o.imagem=fx;}}catch(e){}if(o.fundo==='imagem'&&!o.imagem)o.fundo='montanhas';if(o.veu!=='sem'&&o.veu!=='forte')o.veu='suave';return o;},
    aplicar:function(){var h=document.documentElement,o=global.sagaVidro.opcoes();h.setAttribute('data-vidro-fundo',o.fundo);h.classList.toggle('vidro-fosco',o.fosco);if(global.sagaVeuAplicar)global.sagaVeuAplicar(h);else h.setAttribute('data-vidro-veu',o.veu);
      var sem=global.SAGA_VIDRO_SEMENTES&&global.SAGA_VIDRO_SEMENTES[h.getAttribute('data-cor')||''];
      var vcl=!sem&&global.SAGA_VIDRO_CLARO&&global.SAGA_VIDRO_CLARO[h.getAttribute('data-cor')||''];
      if(global.sagaVidroAplicarLivre){if(sem)global.sagaVidroAplicarLivre(sem.cor,sem);else if(vcl)global.sagaVidroAplicarLivre(vcl.cor,vcl);else global.sagaVidroAplicarLivre(o.cor);}
      if(sem||(h.getAttribute('data-cor')||'')==='vidro-livre'){var claro=(document.body&&document.body.getAttribute('data-theme'))==='light';h.style.background=global.sagaFundoCor(h.getAttribute('data-cor'),claro);h.style.setProperty('--vd-fundo-html',h.style.background);}
      if(o.fundo==='imagem'&&o.imagem)h.style.setProperty('--vidro-img','url("'+o.imagem+'")');else h.style.removeProperty('--vidro-img');
      if(global.sagaVidroAnimar)global.sagaVidroAnimar();if(global.sagaPlacas)global.sagaPlacas();},
    definir:function(chave,valor){try{if(valor===null||valor===undefined||valor===false)localStorage.removeItem('saga-vidro-'+chave);else localStorage.setItem('saga-vidro-'+chave,valor===true?'1':String(valor));}catch(e){return false;}global.sagaVidro.aplicar();return true;}
  };
  // 08/12 (Dr. Victor): FOTO NATURAL. Com foto de fundo e "Véu da foto" que não é o Forte (Suave, o padrão, ou Nenhum), o texto que fica SOLTO direto sobre a foto
  // (título e subtítulo da tela, barra de botões, contadores) ganha uma PLACA de vidro na cor dos painéis (html[data-saga-placa], regra
  // no saga_tema.css, FOTO NATURAL): a foto continua natural no resto. Medido: sem a placa, letra escura sobre foto escura no claro
  // ficava com contraste ~1,1 (ilegível) só com o halo. A placa é o maior bloco solto em volta do texto (até 30% da altura da tela),
  // sem mudar o tamanho nem o lugar de nada (fundo + sombra cheia). Fora desse caso, as marcas saem.
  // Bloco que não deve ganhar placa: data-saga-sem-placa.
  (function(){
    var vez=0,obs=null,LIM=20000;
    function ativo(){var h=document.documentElement;return (h.getAttribute('data-cor')||'').indexOf('vidro')===0&&h.getAttribute('data-vidro-fundo')==='imagem'&&h.getAttribute('data-vidro-veu')!=='forte'&&!h.classList.contains('saga-embed');}
    function alfa(c){if(!c||c==='transparent')return 0;var m=c.match(/[\d.]+/g);if(!m)return 1;if(/^color\(/.test(c))return m.length>3?+m[3]:1;return m.length>3?+m[3]:1;}
    function solido(cs,el){if(el&&el.hasAttribute('data-saga-placa'))return false;return alfa(cs.backgroundColor)>=.5||(cs.backgroundImage&&cs.backgroundImage!=='none')||(cs.backdropFilter&&cs.backdropFilter!=='none');}
    function umFilho(p,alvo){for(var c=p.firstElementChild;c;c=c.nextElementSibling){if(c===alvo||PULA[c.tagName])continue;if(c.getClientRects().length)return false;}return true;}
    // 11/12 (Dr. Victor, Notas: "as faixas 'Arraste uma nota...' e 'FIXADAS' estão de ponta a ponta; dá para reduzir, deixar mais
    // para a esquerda"): rótulo, dica ou título de seção (bloco só de texto, alinhado à esquerda, com o texto bem mais curto que a
    // caixa) ganha a placa só do tamanho do texto, à esquerda (data-saga-placa-curta: width fit-content), nunca faixa de largura toda
    var INLINE={B:1,I:1,EM:1,STRONG:1,SPAN:1,A:1,SMALL:1,CODE:1,BR:1,SUP:1,SUB:1,MARK:1,ABBR:1};
    function curta(e){
      if(e.hasAttribute('data-saga-placa-curta'))return true;
      if(e.matches&&e.matches(CTRL))return false;
      var cs=getComputedStyle(e);if(cs.display!=='block')return false;
      if(!/^(start|left|justify)$/.test(cs.textAlign))return false;
      for(var c=e.firstElementChild;c;c=c.nextElementSibling)if(!INLINE[c.tagName])return false;
      var pd=e.parentElement&&getComputedStyle(e.parentElement);if(pd&&/grid/.test(pd.display))return false;
      var rg=document.createRange();rg.selectNodeContents(e);var rt=rg.getBoundingClientRect(),rb=e.getBoundingClientRect();
      return rt.width>0&&rt.width<rb.width*.7;}
    function temTexto(el){for(var n=el.firstChild;n;n=n.nextSibling)if(n.nodeType===3&&n.nodeValue.trim())return true;return false;}
    // 11/12 (Dr. Victor, planilha: "na parte mostrar gráfico, não precisa ter a sombra de ponta a ponta, basta apenas no nome";
    // e depois: "temos que fazer esse ajuste no sistema inteiro"): quando o bloco em volta do texto só tem BOTÕES (nenhum texto
    // solto fora de botão à vista), a placa fica em CADA BOTÃO, em pílula, e não numa faixa vazia da largura toda (ex.: "Mostrar
    // gráficos" com os gráficos ocultos, barra só de botões). Bloco com título, rótulo ou outro texto continua com a placa inteira.
    var CTRL='button,[role=button],a[class*="btn"],a[class*="pill"]';
    function ctrlDe(e){return e&&e.closest?e.closest(CTRL):null;}
    function soControles(alvo){var w=document.createTreeWalker(alvo,4),n;
      while((n=w.nextNode())){if(!n.nodeValue.trim())continue;var p=n.parentElement;if(!p||!p.getClientRects().length)continue;
        if(PULA[p.tagName])continue;if(!ctrlDe(p))return false;}return true;}
    var PULA={SCRIPT:1,STYLE:1,LINK:1,META:1,SVG:1,svg:1,CANVAS:1,IMG:1,VIDEO:1,INPUT:1,TEXTAREA:1,SELECT:1,OPTION:1,TEMPLATE:1,NOSCRIPT:1,IFRAME:1};
    function marcar(){
      var marcadas=document.querySelectorAll('[data-saga-placa]');
      if(!ativo()||!document.body){for(var i=0;i<marcadas.length;i++){marcadas[i].removeAttribute('data-saga-placa');marcadas[i].removeAttribute('data-saga-placa-pad');marcadas[i].removeAttribute('data-saga-placa-pad-v');marcadas[i].removeAttribute('data-saga-placa-curta');}lisos(new Set());return;}
      var alt=innerHeight*.30,larg=innerWidth*.98,novas=new Set(),pilha=[],cont=0,ch=document.body.children;
      for(var k=ch.length-1;k>=0;k--)pilha.push(ch[k]);
      while(pilha.length&&cont<LIM){
        var el=pilha.pop();cont++;
        if(PULA[el.tagName]||el.id==='sidebarSaga'||el.id==='topbarSaga'||el.id==='sagaVidroAnim'||el.hasAttribute('data-saga-sem-placa'))continue;
        var cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')continue;
        if(solido(cs,el))continue;
        if(temTexto(el)&&!el.closest('[data-saga-placa-nova]')){
          var alvo=el,r;
          while(alvo.parentElement&&alvo.parentElement!==document.body){
            var p=alvo.parentElement,pcs=getComputedStyle(p);if(solido(pcs,p)||pcs.position==='fixed')break;
            r=p.getBoundingClientRect();if(r.height>alt||r.width>larg)break;
            // 11/12 (Dr. Victor, Painel geral: "o cabeçalho pega de ponta a ponta: placa só do tamanho do conteúdo"): não sobe para
            // a caixa que só embrulha este bloco (um filho só à vista, sem texto próprio) e é bem mais larga que ele
            if(!temTexto(p)&&umFilho(p,alvo)&&r.width-alvo.getBoundingClientRect().width>40)break;
            alvo=p;}
          var ctl=ctrlDe(el);if(ctl&&alvo!==ctl&&alvo.contains(ctl)&&soControles(alvo))alvo=ctl;
          r=alvo.getBoundingClientRect();
          if(r.width>0&&r.height>0){alvo.setAttribute('data-saga-placa-nova','1');novas.add(alvo);}
          continue;}
        for(var j=el.children.length-1;j>=0;j--)pilha.push(el.children[j]);
      }
      novas.forEach(function(e){e.removeAttribute('data-saga-placa-nova');if(!e.hasAttribute('data-saga-placa'))e.setAttribute('data-saga-placa','');
        // 11/12: respiro dos lados por dentro (a placa não passa da caixa); só onde a caixa tem menos de 12 px de espaço interno
        if(!e.hasAttribute('data-saga-placa-pad')&&!(e.matches&&e.matches(CTRL))){var cp=getComputedStyle(e);if(parseFloat(cp.paddingLeft)<12||parseFloat(cp.paddingRight)<12)e.setAttribute('data-saga-placa-pad','');}
        // 11/12: em cima e embaixo também por dentro (a sombra vertical encostava painéis vizinhos)
        if(!e.hasAttribute('data-saga-placa-pad-v')&&!(e.matches&&e.matches(CTRL))){var cv=getComputedStyle(e);if(parseFloat(cv.paddingTop)<6||parseFloat(cv.paddingBottom)<6)e.setAttribute('data-saga-placa-pad-v','');}
        if(curta(e))e.setAttribute('data-saga-placa-curta','');else e.removeAttribute('data-saga-placa-curta');});
      for(var m=0;m<marcadas.length;m++)if(!novas.has(marcadas[m])){marcadas[m].removeAttribute('data-saga-placa');marcadas[m].removeAttribute('data-saga-placa-pad');marcadas[m].removeAttribute('data-saga-placa-pad-v');marcadas[m].removeAttribute('data-saga-placa-curta');}
      lisos(novas);
    }
    // 08/12 (Dr. Victor, Chat: "dois balões, um dentro do outro"): dentro de uma placa, a CAIXA DE TEXTO com fundo fraco
    // (translúcido, ex.: o balão da mensagem) perde o fundo e o contorno (data-saga-placa-liso): fica UM balão só, o da placa,
    // e o texto continua no mesmo lugar (o espaço interno não muda). Botões, escolhas, etiquetas, selos e fotos ficam como estão.
    var NAO_LISO=/(^|[\s_-])(active|ativo|ativa|on|sel|chip|etq|etiqueta|selo|tag|badge|pill|pilula|avatar|foto|btn|botao)([\s_-]|$)/i;
    function fraco(cs){
      if(cs.backdropFilter&&cs.backdropFilter!=='none')return false;
      var bi=cs.backgroundImage,a=alfa(cs.backgroundColor);
      if(bi&&bi!=='none'){if(/url\(/.test(bi))return false;var cores=bi.match(/(rgba?|color)\([^()]*\)/g)||[];for(var i=0;i<cores.length;i++)if(alfa(cores[i])>=.5)return false;return true;}
      return a>0&&a<.5;}
    function lisos(placas){
      var velhos=document.querySelectorAll('[data-saga-placa-liso]'),ficam=new Set();
      placas.forEach(function(pl){var ds=pl.querySelectorAll('div,p,section,article,blockquote,li');
        for(var i=0;i<ds.length&&i<400;i++){var d=ds[i];
          if(d.closest('button,a,label,[role=button],[role=tab],[role=option],[aria-pressed],[aria-selected]'))continue;
          if(NAO_LISO.test(typeof d.className==='string'?d.className:''))continue;
          if(!temTexto(d))continue;
          var cs=getComputedStyle(d);if(cs.display.indexOf('inline')===0)continue;
          if(d.hasAttribute('data-saga-placa-liso')||fraco(cs)){ficam.add(d);if(!d.hasAttribute('data-saga-placa-liso'))d.setAttribute('data-saga-placa-liso','');}}});
      for(var k=0;k<velhos.length;k++)if(!ficam.has(velhos[k]))velhos[k].removeAttribute('data-saga-placa-liso');}
    function agendar(){if(vez)return;vez=setTimeout(function(){vez=0;try{marcar();}catch(e){}},120);}
    global.sagaPlacas=function(){agendar();
      if(!obs&&global.MutationObserver&&document.body){obs=new MutationObserver(function(l){if(!ativo()&&!document.querySelector('[data-saga-placa]'))return;
        for(var i=0;i<l.length;i++){if(l[i].type==='childList'||(l[i].attributeName!=='data-saga-placa'&&l[i].attributeName!=='data-saga-placa-nova'&&l[i].attributeName!=='data-saga-placa-liso'&&l[i].attributeName!=='data-saga-placa-pad'&&l[i].attributeName!=='data-saga-placa-pad-v'&&l[i].attributeName!=='data-saga-placa-curta')){agendar();return;}}});
        obs.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','style']});}};
    function iniciar(){global.sagaPlacas();addEventListener('resize',agendar);addEventListener('load',agendar);}
    if(document.body)iniciar();else document.addEventListener('DOMContentLoaded',iniciar);
  })();
  // 03/12 (blocos 525-527): papel de parede FIXADO pelo administrador (galeria do escritório, lugar fundos-escritorio).
  // saga_inicio traz 'fundo' = {img, cor, origem} ou null; a cópia fica SÓ neste aparelho (saga-fundo-fixo e saga-fundo-fixo-img,
  // fora da sincronização) para valer antes do 1º desenho (saga_guard.js). Erro fica à vista em Preferências (sagaFundoFixo.erro).
  global.sagaFundoFixo={erro:null,atual:null,
    receber:async function(f){
      var LS=localStorage,ant=null;try{ant=LS.getItem('saga-fundo-fixo');}catch(e){}
      global.sagaFundoFixo.atual=f&&f.img?f:null;var novo=f&&f.img?f.img:'';
      try{document.dispatchEvent(new CustomEvent('saga-fundo-fixo',{detail:global.sagaFundoFixo.atual}));}catch(e){}
      if(!novo){if(ant){try{LS.removeItem('saga-fundo-fixo');LS.removeItem('saga-fundo-fixo-img');}catch(e){}if(global.sagaVidro)global.sagaVidro.aplicar();}return;}
      var tem=null;try{tem=LS.getItem('saga-fundo-fixo-img');}catch(e){}
      if(ant===novo&&tem)return;
      try{
        var r=await global._sb.storage.from('fundos-escritorio').createSignedUrl(novo,300);if(r.error)throw r.error;
        var b=await (await fetch(r.data.signedUrl,{cache:'no-store'})).blob();
        var d=await new Promise(function(ok,erro){var fr=new FileReader();fr.onload=function(){ok(fr.result);};fr.onerror=erro;fr.readAsDataURL(b);});
        LS.setItem('saga-fundo-fixo-img',d);LS.setItem('saga-fundo-fixo',novo);global.sagaFundoFixo.erro=null;
        if(global.sagaVidro)global.sagaVidro.aplicar();
      }catch(e){global.sagaFundoFixo.erro={quando:new Date(),motivo:(global.sagaErroBanco?global.sagaErroBanco(e):(e&&e.message)||String(e))};
        try{console.warn('[SAGA] Não deu para trazer o papel de parede fixado pelo escritório: '+global.sagaFundoFixo.erro.motivo);}catch(x){}}
    }};
  // METALIZADO POR COR (03/12, Dr. Victor): saga-metal-cores = {<id da cor>:true}; vale a cor que está na tela
  global.sagaMetalCores=function(){try{var m=JSON.parse(localStorage.getItem('saga-metal-cores')||'null');return m&&typeof m==='object'?m:{};}catch(e){return {};}};
  global.sagaMetalDaCor=function(cor){return !!global.sagaMetalCores()[cor||'azul'];};
  global.sagaMetalDefinir=function(ids,on){var m=global.sagaMetalCores();(ids||[]).forEach(function(id){if(on)m[id]=true;else delete m[id];});
    try{localStorage.setItem('saga-metal-cores',JSON.stringify(m));}catch(e){}global.sagaMetalAplicar();};
  global.sagaMetalAplicar=function(cor){var h=document.documentElement;cor=cor||h.getAttribute('data-cor')||'azul';h.classList.toggle('saga-metal',global.sagaMetalDaCor(cor));};
  // 02/12: cor que saiu da lista -> a que a substitui (vale para o salvo no navegador, a cor fixada e a regra da equipe)
  global.sagaCorId=function(c){return c==='vidro-livre'?'vidro-azul':c;};
  global.sagaAplicarCor=function(cor,opcoes){
    cor=global.sagaCorId(cor);
    if(!global.SAGA_CORES.some(function(c){return c.id===cor;}))cor='azul';
    var h=document.documentElement;
    if(cor==='azul')h.removeAttribute('data-cor');else h.setAttribute('data-cor',cor);
    global.sagaMetalAplicar(cor);
    // 12/11 (T151b): 'saga-cor-salva' é a cor que vale (as abas abertas com código antigo só mexem em 'saga-cor' e
    // não conhecem as cores novas: punham o Azul e derrubavam a cor recém-salva nas outras abas).
    // opcoes.deOutraAba = veio de outra aba: aplica sem regravar (evita o vai e vem entre abas)
    if(!(opcoes&&(opcoes.previa||opcoes.deOutraAba))){try{localStorage.setItem('saga-cor',cor);localStorage.setItem('saga-cor-salva',cor);}catch(e){}}
    var claro=(document.body&&document.body.getAttribute('data-theme'))==='light';
    if(cor.indexOf('vidro')===0&&global.sagaVidro)global.sagaVidro.aplicar();
    h.style.background=global.sagaFundoCor(cor,claro);h.style.setProperty('--vd-fundo-html',h.style.background);
    if(cor.indexOf('vidro')!==0&&global.sagaVidroAnimar)global.sagaVidroAnimar();
    global.sagaTituloTema();
    return cor;
  };
  // 08/11: outra janela/aba do SAGA trocou a cor ou o claro/escuro → esta acompanha na hora (ex.: dois monitores)
  global.addEventListener('storage',function(e){
    try{
      if(e.key&&e.key.indexOf('saga-vidro-')===0&&global.sagaVidro)global.sagaVidro.aplicar();
      if(e.key==='saga-metal-cores')global.sagaMetalAplicar();
      if(e.key==='saga-toque-esporte'&&global.sagaToqueAplicar)global.sagaToqueAplicar();
      if(e.key==='saga-cor-salva'&&e.newValue&&e.newValue!==(document.documentElement.getAttribute('data-cor')||'azul')&&global.SAGA_CORES.some(function(c){return c.id===e.newValue;}))global.sagaAplicarCor(e.newValue,{deOutraAba:true});
      if(e.key==='saga-tema'&&e.newValue&&document.body&&document.body.getAttribute('data-theme')!==e.newValue){document.body.setAttribute('data-theme',e.newValue);if(global.sagaAplicarCor)global.sagaAplicarCor(document.documentElement.getAttribute('data-cor')||'azul',{deOutraAba:true});}
    }catch(x){}
  });
  // Efeitos de movimento: desligar = tudo troca na hora (vale na hora, sem recarregar). Usado no menu da foto e nas Configurações.
  global.sagaDefinirMovimento=function(reduzir){
    try{localStorage.setItem('saga-movimento',reduzir?'reduzido':'normal');}catch(e){}
    var h=document.documentElement,est=document.getElementById('sagaSemMovimento');
    h.classList.toggle('saga-sem-movimento',!!reduzir);
    if(reduzir&&!est){est=document.createElement('style');est.id='sagaSemMovimento';est.textContent='html.saga-sem-movimento *,html.saga-sem-movimento *::before,html.saga-sem-movimento *::after,html.saga-sem-movimento #topbarSaga *,html.saga-sem-movimento #sidebarSaga *,html.saga-sem-movimento #topbarSaga *::before,html.saga-sem-movimento #topbarSaga *::after,html.saga-sem-movimento #sidebarSaga *::before,html.saga-sem-movimento #sidebarSaga *::after{animation-duration:.01ms !important;animation-iteration-count:1 !important;transition-duration:.01ms !important;scroll-behavior:auto !important}';document.head.appendChild(est);}
    else if(!reduzir&&est)est.remove();
    try{document.dispatchEvent(new CustomEvent('saga-movimento-mudou'));}catch(e){}
  };
  var _temaSalvo=localStorage.getItem('saga-tema')||'dark';
  if(document.body)document.body.setAttribute('data-theme',_temaSalvo);
  else document.addEventListener('DOMContentLoaded',function(){document.body.setAttribute('data-theme',_temaSalvo);});

  // Estilo base injetado uma unica vez: torna a sidebar fixa (sticky) em todas
  // as telas e habilita o modo retratil (colapsado), sem precisar editar o
  // CSS de cada pagina individualmente.
  function _injetarEstiloBase(){
    if(document.getElementById('sagaUiEstiloBase'))return;
    var style=document.createElement('style');
    style.id='sagaUiEstiloBase';
    style.textContent=
      '#sidebarSaga a.nav-item,#sidebarSaga a.nav-item:hover,#sidebarSaga a.nav-item:visited{text-decoration:none !important;}'+
      /* ===== Troca de tema com a luz saindo do botao ===== */
      'html.saga-tema-trocando *:not(#themeToggle):not(#themeToggle *),html.saga-tema-trocando *::before,html.saga-tema-trocando *::after{transition:none !important;}'+
      'html.saga-tema-trocando::view-transition-old(root),html.saga-tema-trocando::view-transition-new(root){animation:none !important;mix-blend-mode:normal;}'+
      'html.saga-tema-trocando::view-transition-group(root){animation:none !important;}'+
      // Escurecendo: o escuro (por cima, como sempre) entra pelas bordas e fecha no botao = a luz se recolhe para o botao
      'html.saga-tema-escurecendo::view-transition-new(root){-webkit-mask-image:radial-gradient(circle at var(--saga-tema-x) var(--saga-tema-y),transparent var(--saga-tema-r),#000 calc(var(--saga-tema-r) + 1px));mask-image:radial-gradient(circle at var(--saga-tema-x) var(--saga-tema-y),transparent var(--saga-tema-r),#000 calc(var(--saga-tema-r) + 1px));}'+
      // Ja comeca no ponto certo (sem o instante de tela toda escura antes da onda)
      'html.saga-tema-clareando::view-transition-new(root){clip-path:circle(0px at var(--saga-tema-x) var(--saga-tema-y));}'+
      // Menus superior e lateral ficam parados: nao entram na onda de luz (tema Azul). No Grafite os menus mudam de cor
      // junto com a tela, entao entram na mesma onda de luz (pedido de 07/11)
      'html.saga-tema-trocando:not([data-cor="grafite"]) #topbarSaga{view-transition-name:saga-tema-topo;}'+
      'html.saga-tema-trocando:not([data-cor="grafite"]) #sidebarSaga{view-transition-name:saga-tema-lateral;}'+
      'html.saga-tema-trocando::view-transition-old(saga-tema-topo),html.saga-tema-trocando::view-transition-old(saga-tema-lateral){display:none;}'+
      'html.saga-tema-trocando::view-transition-group(saga-tema-topo),html.saga-tema-trocando::view-transition-group(saga-tema-lateral),html.saga-tema-trocando::view-transition-new(saga-tema-topo),html.saga-tema-trocando::view-transition-new(saga-tema-lateral){animation:none !important;}'+
      '#themeToggle{view-transition-name:saga-tema-botao;}'+
      'html.saga-tema-trocando::view-transition-old(saga-tema-botao){display:none;}'+
      'html.saga-tema-trocando::view-transition-new(saga-tema-botao),html.saga-tema-trocando::view-transition-group(saga-tema-botao){animation:none !important;}'+
      /* ===== TOPBAR: aparencia fixa, nao depende de variaveis de cada tela ===== */
      '#topbarSaga{height:64px !important;position:sticky !important;top:0 !important;z-index:200 !important;display:flex !important;align-items:center !important;padding:0 24px !important;border-bottom:1px solid color-mix(in srgb,var(--gold) 12%,transparent) !important;background:linear-gradient(135deg,rgba(20,28,48,.94),rgba(10,14,26,.98)) !important;gap:16px !important;}'+
      '[data-theme="light"] #topbarSaga{background:linear-gradient(135deg,rgba(255,255,255,.96),rgba(243,245,248,.985)) !important;border-bottom-color:rgba(19,38,66,.18) !important;}'+
      '#topbarSaga .top-left,#topbarSaga .top-right{display:flex !important;align-items:center !important;gap:14px !important;}'+
      '#topbarSaga .top-center{flex:1 !important;display:flex !important;justify-content:center !important;min-width:0 !important;}'+
      '#topbarSaga .brand{display:flex !important;align-items:center !important;gap:10px !important;}'+
      '#topbarSaga .brand-logo{height:36px !important;max-width:180px !important;width:auto !important;object-fit:contain !important;display:block !important;}'+
      '#topbarSaga .brand.com-logo .crest,#topbarSaga .brand.com-logo .brand-name{display:none !important;}'+
      '#topbarSaga .crest{width:32px !important;height:32px !important;flex:0 0 auto !important;}'+
      '#topbarSaga .brand-name{font-family:"Cormorant Garamond",serif !important;font-size:19px !important;font-weight:600 !important;color:#e8eaf0 !important;letter-spacing:.5px !important;}'+
      '[data-theme="light"] #topbarSaga .brand-name{color:#13233a !important;}'+
      '#topbarSaga .brand-name b{color:var(--gold) !important;}'+
      '[data-theme="light"] #topbarSaga .brand-name b{color:var(--gold) !important;}'+
      /* LOGO VMM (24/12/2026): monograma + 'Victor Morais / ADVOCACIA'; a cor vem da .brand-name (texto) e do b (destaque) de cada tema */
      '#topbarSaga .brand-name{display:flex !important;align-items:center !important;gap:11px !important;line-height:1 !important;white-space:nowrap !important;}'+
      '#topbarSaga .vmm-mono{height:21px !important;width:auto !important;aspect-ratio:2460/960;flex:0 0 auto !important;display:block !important;overflow:visible !important;}'+
      '#topbarSaga .vmm-mono path{fill:currentColor;}'+
      '#topbarSaga .brand-txt{display:flex !important;flex-direction:column !important;gap:3px !important;padding-left:11px !important;border-left:1px solid color-mix(in srgb,currentColor 30%,transparent) !important;font-size:17px !important;letter-spacing:.3px !important;}'+
      '#topbarSaga .brand-txt b{font-family:Montserrat,Arial,sans-serif !important;font-size:8.5px !important;font-weight:600 !important;letter-spacing:2.65px !important;}'+
      '@media(max-width:760px),(pointer:coarse) and (max-height:500px){#topbarSaga .brand-txt{display:none !important;}#topbarSaga .vmm-mono{height:19px !important;}}'+
      '#hamburger{display:flex !important;flex-direction:column !important;width:32px !important;height:32px !important;align-items:center !important;justify-content:center !important;gap:4px !important;padding:0 !important;margin-right:0 !important;border-radius:8px !important;background:none !important;border:none !important;}'+
      '#hamburger span{display:block !important;width:18px !important;height:2px !important;min-height:2px !important;flex-shrink:0 !important;background:var(--gold) !important;margin:0 !important;border-radius:2px !important;transition:transform .25s ease,opacity .2s ease !important;}'+
      '[data-theme="light"] #hamburger span{background:var(--gold) !important;}'+
      '#hamburger.ativo span:nth-child(1){transform:translateY(6px) rotate(45deg) !important;}'+
      '#hamburger.ativo span:nth-child(2){opacity:0 !important;}'+
      '#hamburger.ativo span:nth-child(3){transform:translateY(-6px) rotate(-45deg) !important;}'+
      '#topbarSaga .quick-search{width:min(480px,40vw) !important;max-width:100% !important;height:36px !important;display:flex !important;align-items:center !important;gap:8px !important;padding:0 12px !important;border:1px solid color-mix(in srgb,var(--gold) 12%,transparent) !important;background:rgba(255,255,255,.045) !important;border-radius:10px !important;}'+
      '[data-theme="light"] #topbarSaga .quick-search{border-color:rgba(19,38,66,.18) !important;background:rgba(255,255,255,.74) !important;}'+
      '#topbarSaga .quick-search>svg{color:#8b93a8 !important;flex:0 0 auto !important;}'+
      '#topbarSaga .quick-search input{border:0 !important;outline:0 !important;box-shadow:none !important;padding:0 !important;background:transparent !important;color:#e8eaf0 !important;font-size:11px !important;width:100% !important;}'+
      '[data-theme="light"] #topbarSaga .quick-search input{color:#13233a !important;}'+
      '#topbarSaga .presence-btn{border:1px solid color-mix(in srgb,var(--gold) 12%,transparent) !important;background:rgba(255,255,255,.045) !important;border-radius:18px !important;padding:7px 12px !important;display:flex !important;align-items:center !important;gap:7px !important;color:#8b93a8 !important;font-size:11px !important;white-space:nowrap !important;}'+
      '[data-theme="light"] #topbarSaga .presence-btn{border-color:rgba(19,38,66,.18) !important;background:rgba(255,255,255,.74) !important;color:#4a586e !important;}'+
      '#topbarSaga .dot{width:7px !important;height:7px !important;border-radius:50% !important;display:inline-block !important;}'+
      '#topbarSaga .dot.online{background:#5dd8a0 !important;box-shadow:0 0 7px #5dd8a0 !important;}'+
      '#topbarSaga .icon-btn{width:36px !important;height:36px !important;display:grid !important;place-items:center !important;border-radius:10px !important;border:1px solid color-mix(in srgb,var(--gold) 12%,transparent) !important;background:rgba(255,255,255,.045) !important;position:relative !important;}'+
      '[data-theme="light"] #topbarSaga .icon-btn{border-color:rgba(19,38,66,.18) !important;background:rgba(255,255,255,.74) !important;}'+
      '#topbarSaga .notif-count{position:absolute !important;right:-3px !important;top:-3px !important;min-width:13px !important;height:13px !important;padding:0 3px !important;border-radius:7px !important;background:var(--aviso-forte,#c4585c) !important;color:#fff !important;font-size:8px !important;line-height:1 !important;letter-spacing:0 !important;display:grid !important;place-items:center !important;font-weight:600 !important;}'+
      // 25/12 (polimento): o display:grid !important acima vencia o display:none do JS e o sino mostrava a bolinha '0' sem avisos
      '#topbarSaga .notif-count[style*="display:none"],#topbarSaga .notif-count[style*="display: none"]{display:none !important;}'+
      // 25/12: botão da PRÓPRIA tela (Saga IA, Manual) fica no lugar, apagado e sem clique; .ia-espera guarda o lugar até saber a permissão
      '#topbarSaga .icon-btn.na-propria-tela{opacity:.38 !important;pointer-events:none !important;cursor:default !important;}'+
      '#topbarSaga #iaBtn.ia-espera{visibility:hidden !important;}'+
      '#topbarSaga .theme-toggle{width:70px !important;height:32px !important;padding:3px !important;border-radius:18px !important;border:1px solid color-mix(in srgb,var(--gold) 12%,transparent) !important;background:rgba(255,255,255,.045) !important;position:relative !important;display:flex !important;justify-content:space-between !important;align-items:center !important;}'+
      '[data-theme="light"] #topbarSaga .theme-toggle{border-color:rgba(19,38,66,.18) !important;background:rgba(255,255,255,.74) !important;}'+
      '#topbarSaga .theme-toggle svg{z-index:2 !important;width:15px !important;height:15px !important;}'+
      '#topbarSaga .theme-toggle .knob{position:absolute !important;top:3px !important;left:3px !important;width:24px !important;height:24px !important;border-radius:50% !important;background:linear-gradient(135deg,var(--gold-light),var(--gold)) !important;box-shadow:0 2px 7px rgba(0,0,0,.18) !important;transition:left .42s cubic-bezier(.34,1.45,.64,1) !important;}'+
      '[data-theme="light"] #topbarSaga .theme-toggle .knob{left:41px !important;background:linear-gradient(135deg,var(--gold-light),var(--gold)) !important;}'+
      '#topbarSaga .avatar{width:34px !important;height:34px !important;border-radius:50% !important;display:grid !important;place-items:center !important;background:linear-gradient(135deg,var(--gold-light),var(--gold)) !important;color:#0a0e1a !important;font-family:"Cormorant Garamond",serif !important;font-weight:700 !important;font-size:13px !important;}'+
      '[data-theme="light"] #topbarSaga .avatar{background:linear-gradient(135deg,var(--gold-light),var(--gold)) !important;}'+
      '@media(max-width:560px){#topbarSaga #iaBtn{display:none !important}}'+
      '#topbarSaga .popover{display:none;position:absolute !important;right:0 !important;top:calc(100% + 8px) !important;width:300px !important;z-index:600 !important;padding:8px !important;border:1px solid color-mix(in srgb,var(--gold) 12%,transparent) !important;border-radius:14px !important;background:linear-gradient(145deg,color-mix(in srgb,var(--panel-solid,#1b2540) 92%,var(--text,#e7eaf0)),var(--panel-solid,#11182c)) !important;color:var(--text,#e7eaf0) !important;box-shadow:0 24px 50px rgba(0,0,0,.5) !important;}'+
      '#topbarSaga .popover.open{display:block;}'+
      '[data-theme="light"] #topbarSaga .popover{background:linear-gradient(145deg,var(--panel-solid,#fff),color-mix(in srgb,var(--panel-solid,#eef2f7) 94%,var(--gold))) !important;border-color:rgba(19,38,66,.18) !important;}'+
      '#topbarSaga .pop-title{padding:7px 8px 5px !important;font-size:9px !important;text-transform:uppercase !important;letter-spacing:1px !important;color:#8b93a8 !important;}'+
      '#topbarSaga .pop-row{display:flex !important;align-items:center !important;gap:9px !important;padding:9px !important;border-radius:9px !important;}'+
      '#topbarSaga .pop-row:hover{background:color-mix(in srgb,var(--gold) 9%,transparent) !important;}'+
      '#topbarSaga .online-dot{width:7px !important;height:7px !important;border-radius:50% !important;background:#5dd8a0 !important;box-shadow:0 0 7px #5dd8a0 !important;flex:0 0 auto !important;}'+
      '#topbarSaga .notification-item .n-dot{width:7px !important;height:7px !important;border-radius:50% !important;background:var(--gold) !important;margin-top:5px !important;flex:0 0 auto !important;}'+
      '#topbarSaga .notification-item .n-dot.read{visibility:hidden !important;}'+
      '#topbarSaga .notif-sub{display:flex;flex-direction:column;gap:2px;margin:0 0 6px 30px;padding:2px 0 2px 8px;border-left:2px solid color-mix(in srgb,var(--gold) 45%,transparent);}'+
      '#topbarSaga .notif-sub[hidden]{display:none !important;}'+
      '#topbarSaga .notif-sub-item{display:flex !important;align-items:flex-start;gap:8px;width:100%;text-align:left;background:none !important;border:0 !important;border-radius:8px !important;padding:6px 8px !important;min-height:30px;height:auto !important;color:var(--text) !important;font-size:11.5px !important;font-weight:400 !important;line-height:1.35;cursor:pointer;white-space:normal !important;}'+
      '#topbarSaga .notif-sub-item:hover,#topbarSaga .notif-sub-item:focus-visible{background:color-mix(in srgb,var(--text) 7%,transparent) !important;}'+
      '#topbarSaga .notif-sub-item.notif-sub-lido{opacity:.55;}'+
      '#topbarSaga .notif-sub-txt{flex:1;min-width:0;overflow-wrap:anywhere;}'+
      '#topbarSaga .notif-sub-n,#topbarSaga .notif-sub-hora{color:var(--muted);font-size:10.5px;}'+
      '#topbarSaga .notif-sub-hora{flex:0 0 auto;white-space:nowrap;}'+
      '#topbarSaga .notif-sub-tela{align-self:flex-start;background:none !important;border:0 !important;color:var(--gold) !important;font-size:11px !important;font-weight:500 !important;padding:6px 8px !important;height:auto !important;cursor:pointer;white-space:normal !important;text-align:left;}'+
      '@media (max-width:700px){#topbarSaga .notif-sub-item,#topbarSaga .notif-sub-tela{min-height:40px;}}'+
      '#topbarSaga .notif-grupo-qtd{min-width:22px !important;height:20px !important;padding:0 5px !important;border-radius:6px !important;color:var(--cor-grupo) !important;background:color-mix(in srgb,var(--cor-grupo) 14%,transparent) !important;font-size:10.5px !important;font-weight:600 !important;display:inline-flex !important;align-items:center !important;justify-content:center !important;flex:0 0 auto !important;}'+
      /* Janelas do topo (busca, sino, online): letra fina e sem excesso */
      '#topbarSaga #notifPop,#topbarSaga #presencePop,#topbarSaga #globalSearchPop{padding:6px !important;border-radius:12px !important;box-shadow:0 14px 34px rgba(0,0,0,.28) !important;max-height:min(440px,70vh) !important;overflow-y:auto !important;font-family:Montserrat,Arial,sans-serif !important;}'+
      /* 25/11 (Dr. Victor): o cartão da busca tem o mesmo canto da caixa; número do processo nunca cortado */
      '#topbarSaga #globalSearchPop{border-radius:10px !important;}'+
      '#topbarSaga #notifPop .pop-title,#topbarSaga #presencePop .pop-title,#topbarSaga #globalSearchPop .pop-title{padding:8px 8px 4px !important;font-size:9px !important;font-weight:500 !important;letter-spacing:1.2px !important;}'+
      // 22/12 (Dr. Victor): na lista da busca do topo os ícones (copiar, abrir no tribunal) e o código ficam com a cor do texto da lista;
      // antes herdavam a cor da lupa da barra de cima (clara no tema claro) e sumiam no fundo claro
      '#topbarSaga #globalSearchPop svg{color:inherit !important;}'+
      '#topbarSaga #globalSearchPop :is(.saga-copiar,.saga-trib){color:color-mix(in srgb,var(--muted) 55%,var(--text)) !important;}'+
      '#topbarSaga #globalSearchPop :is(.saga-copiar,.saga-trib):is(:hover,:focus-visible){color:var(--gold) !important;}'+
      '#topbarSaga #globalSearchPop .pop-cod{color:color-mix(in srgb,var(--muted) 70%,var(--text)) !important;font-weight:600 !important;}'+
      '#topbarSaga .notification-item{display:flex !important;align-items:center !important;gap:10px !important;padding:8px !important;border-radius:8px !important;}'+
      '#topbarSaga .notification-item+.notification-item{border-top:1px solid color-mix(in srgb,var(--text) 7%,transparent) !important;border-top-left-radius:0 !important;border-top-right-radius:0 !important;}'+
      'body:not([data-theme="light"]) #topbarSaga :is(#notifPop,#presencePop,#globalSearchPop,#avatarPop){border-color:color-mix(in srgb,var(--text) 18%,transparent) !important;box-shadow:0 18px 46px rgba(0,0,0,.5),0 2px 8px rgba(0,0,0,.25) !important;background:linear-gradient(145deg,color-mix(in srgb,var(--panel-solid,#1b2540) 86%,var(--text,#e7eaf0)),color-mix(in srgb,var(--panel-solid,#11182c) 95%,var(--text,#e7eaf0))) !important;}'+
      '#topbarSaga .notification-text{font-size:11px !important;font-weight:400 !important;line-height:1.4 !important;}'+
      '#topbarSaga .notification-time{font-size:9px !important;margin-top:2px !important;opacity:.8;}'+
      '#topbarSaga .pop-row{padding:7px 8px !important;border-radius:8px !important;font-weight:400 !important;}'+
      '#topbarSaga .pop-avatar{position:relative;width:24px;height:24px;border-radius:50%;flex:0 0 auto;display:grid;place-items:center;font-size:8.5px;font-weight:600;color:var(--text);background:color-mix(in srgb,var(--text) 10%,transparent);}'+
      '#topbarSaga .pop-avatar-status{position:absolute;right:-1px;bottom:-1px;width:7px;height:7px;border-radius:50%;background:#8b93a8;box-shadow:0 0 0 2px var(--panel-solid,#1b2540);}'+
      '#topbarSaga .pop-avatar-status.on{background:#5dd8a0;}'+
      '#topbarSaga .notif-ok{flex:0 0 auto !important;border:0 !important;background:transparent !important;color:var(--muted,#8b93a8) !important;border-radius:6px !important;padding:4px 7px !important;font-size:10px !important;font-weight:500 !important;cursor:pointer !important;}'+
      '#topbarSaga .notif-ok:hover{background:color-mix(in srgb,var(--text) 8%,transparent) !important;color:var(--text) !important;}'+
      /* 26/12/2026 (Dr. Victor): OK em cada aviso; risca e escorrega para o lado */
      '#topbarSaga #notifPop{overflow-x:hidden !important;}'+
      '#topbarSaga .notif-sub-linha{display:flex;align-items:center;gap:2px;touch-action:pan-y;}'+
      '#topbarSaga .notif-grupo{touch-action:pan-y;}'+
      '#topbarSaga .notif-sub-linha .notif-sub-item{flex:1;min-width:0;}'+
      '#topbarSaga .notif-ok{white-space:nowrap !important;}'+
      '#topbarSaga .notif-ok:focus-visible{outline:2px solid var(--gold) !important;outline-offset:1px;}'+
      '#topbarSaga .notif-ok[disabled]{opacity:.55;cursor:default !important;}'+
      '#topbarSaga .notif-risca{background-image:linear-gradient(currentColor,currentColor);background-repeat:no-repeat;background-position:0 58%;background-size:0 1.4px;-webkit-box-decoration-break:clone;box-decoration-break:clone;transition:background-size 280ms cubic-bezier(.22,.78,.25,1);}'+
      '#topbarSaga .notif-riscado .notif-risca{background-size:100% 1.4px;}'+
      '#topbarSaga .notif-riscado,#topbarSaga .notif-riscado .notif-sub-item{color:var(--muted) !important;}'+
      '#topbarSaga .notif-arrastando{cursor:grabbing;}'+
      '#topbarSaga .notif-erro{margin:2px 6px 6px;padding:7px 9px;border-radius:8px;font-size:11px;line-height:1.4;color:var(--danger,#e5636a);background:color-mix(in srgb,var(--danger,#e5636a) 10%,transparent);border:1px solid color-mix(in srgb,var(--danger,#e5636a) 35%,transparent);}'+
      '#topbarSaga .notif-vazio{font-size:11px;color:var(--muted);padding:16px;text-align:center;}'+
      '@media (max-width:700px){#topbarSaga .notif-ok{min-height:40px;min-width:40px;}}'+
      'html[data-saga-movimento="reduzido"] #topbarSaga .notif-risca{transition:none;}'+
      /* Janela da foto (08/11): mesmo padrão do sino e do online, letra fina, compacta */
      '#topbarSaga #avatarPop{width:248px !important;padding:6px !important;border-radius:12px !important;box-shadow:0 14px 34px rgba(0,0,0,.28) !important;top:calc(100% + 10px) !important;font-family:Montserrat,Arial,sans-serif !important;transform-origin:top right;}'+
      '#topbarSaga #avatarPop.open{animation:sagaPopEntra .22s cubic-bezier(.22,.78,.25,1);}'+
      '@keyframes sagaPopEntra{from{opacity:0;transform:translateY(-4px) scale(.98)}to{opacity:1;transform:none}}'+
      '#topbarSaga .avatar-pop-info{display:flex !important;align-items:center !important;gap:10px !important;padding:8px 8px 10px !important;margin:0 0 4px !important;border-bottom:1px solid color-mix(in srgb,var(--gold) 12%,transparent) !important;}'+
      '#topbarSaga .avatar-pop-foto{position:relative;overflow:hidden;width:32px;height:32px;border-radius:50%;flex:0 0 auto;display:grid;place-items:center;background:linear-gradient(135deg,var(--gold-light),var(--gold));color:#fff;font-family:"Cormorant Garamond",serif;font-weight:700;font-size:12.5px;}'+
      'html[data-cor="grafite"] body[data-theme="dark"] #topbarSaga .avatar-pop-foto{color:#1A1A1A;}'+
      '#topbarSaga .avatar-pop-foto img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;}'+
      '#topbarSaga .avatar-pop-txt{display:flex;flex-direction:column;min-width:0;gap:2px;}'+
      '#topbarSaga .avatar-pop-nome{font-size:12px !important;font-weight:600 !important;line-height:1.25 !important;color:var(--text) !important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}'+
      '#topbarSaga .avatar-pop-email{font-size:10px !important;font-weight:400 !important;color:var(--muted) !important;margin:0 !important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}'+
      '#topbarSaga .avatar-pop-email:empty{display:none;}'+
      '#topbarSaga #avatarPop .pop-title{padding:6px 8px 3px !important;font-size:9px !important;font-weight:500 !important;letter-spacing:1.2px !important;}'+
      '#topbarSaga #avatarPop .pop-row{gap:9px !important;padding:7px 8px !important;border-radius:8px !important;font-size:11.5px !important;font-weight:400 !important;line-height:1.3 !important;color:var(--text) !important;cursor:pointer !important;transition:background .18s ease,color .18s ease;}'+
      '#topbarSaga #avatarPop .pop-row svg{flex:0 0 auto;color:var(--muted);transition:color .18s ease;}'+
      '#topbarSaga #avatarPop .pop-row:hover svg,#topbarSaga #avatarPop .pop-row:focus-visible svg{color:var(--gold);}'+
      '#topbarSaga #avatarPop .pop-row:focus-visible{outline:none;background:color-mix(in srgb,var(--gold) 9%,transparent) !important;}'+
      '#topbarSaga .pop-divisor{height:1px !important;margin:4px 6px !important;background:color-mix(in srgb,var(--gold) 12%,transparent) !important;}'+
      '#topbarSaga #avatarPop .pop-row-sair{color:var(--muted) !important;}'+
      '#topbarSaga #avatarPop .pop-row-sair:hover{color:var(--text) !important;}'+
      '#topbarSaga a.pop-row-link{display:flex !important;align-items:center !important;gap:9px !important;text-decoration:none !important;color:inherit !important;cursor:pointer !important;}'+
      '#topbarSaga .avatar{position:relative !important;overflow:hidden !important;cursor:pointer !important;}'+
      '#topbarSaga .avatar img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:50%;}'+
      '#topbarSaga .sg-chave{margin-left:auto;flex:0 0 auto;width:30px;height:17px;border-radius:999px;background:color-mix(in srgb,var(--muted) 45%,transparent);position:relative;transition:background .18s ease;}'+
      '#topbarSaga .sg-chave i{position:absolute;top:2px;left:2px;width:13px;height:13px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.35);transition:transform .18s ease;}'+
      '#topbarSaga .sg-ligada .sg-chave{background:var(--gold) !important;}#topbarSaga .sg-ligada .sg-chave i{transform:translateX(13px);}'+
      /* ===== SIDEBAR: aparencia fixa, retratil, sticky ===== */
      '#sidebarSaga{width:232px !important;background:var(--navy-2) !important;border-right:1px solid var(--border) !important;padding:22px 0 !important;position:sticky !important;top:64px !important;height:calc(100vh - 64px) !important;overflow-y:auto !important;overscroll-behavior-y:contain !important;flex-grow:0 !important;flex-shrink:0 !important;flex-basis:232px !important;transition:width .22s ease,min-width .22s ease,flex-basis .22s ease,padding .22s ease,opacity .18s ease !important;}'+
      '[data-theme="light"] #sidebarSaga{background:#ffffff !important;border-right-color:var(--border) !important;}'+
      // recolhido no computador = faixa de 64 px só com os ícones; passando o mouse abre por cima (sem empurrar a tela)
      // 25/12/2026 (Dr. Victor: "o efeito de recolher o menu, quero mais liso e fluido"): os nomes (.nav-rot e .nav-sec-rot, postos no SIDEBAR_HTML)
      // somem e voltam com fade + leve deslize (nunca de uma vez: antes a letra ia a 0); ícones e grupos ficam na MESMA altura nos dois modos (37 px);
      // fechar: os nomes saem primeiro (110 ms) e a largura começa 60 ms depois, para a borda não cortar letra visível. O botão anima por sagaMenuAlternar.
      '@media(min-width:761px) and (min-height:501px),(min-width:761px) and (pointer:fine){#sidebarSaga{transition:width .3s cubic-bezier(.22,.78,.25,1) .06s,min-width .3s cubic-bezier(.22,.78,.25,1) .06s,margin-right .3s cubic-bezier(.22,.78,.25,1) .06s,box-shadow .3s ease !important;}'+
        '#sidebarSaga.sg-aberto,#sidebarSaga:not(.collapsed){transition:width .3s cubic-bezier(.22,.78,.25,1),min-width .3s cubic-bezier(.22,.78,.25,1),margin-right .3s cubic-bezier(.22,.78,.25,1),box-shadow .3s ease !important;}'+
        '#sidebarSaga .nav-rot,#sidebarSaga .nav-sec-rot{display:block;white-space:nowrap;opacity:1;transform:none;transition:opacity .2s cubic-bezier(.22,.78,.25,1) .1s,transform .3s cubic-bezier(.22,.78,.25,1) .06s,max-width .3s cubic-bezier(.22,.78,.25,1),flex-grow .3s cubic-bezier(.22,.78,.25,1);}'+
        '#sidebarSaga .nav-rot{flex:0 1 auto;min-width:0;overflow:hidden;}#sidebarSaga .nav-sec-rot{flex:1 1 auto;min-width:0;max-width:200px;overflow:hidden;text-overflow:clip;}'+
        '#sidebarSaga .nav-section[data-grupo]{box-sizing:border-box !important;height:37px !important;border-top:1px solid transparent;transition:height .3s cubic-bezier(.22,.78,.25,1),margin .3s cubic-bezier(.22,.78,.25,1),padding .3s cubic-bezier(.22,.78,.25,1),border-color .3s ease,background-color .2s ease;}'+
        '#sidebarSaga.collapsed:not(.sg-aberto) .nav-rot,#sidebarSaga.collapsed:not(.sg-aberto) .nav-sec-rot{opacity:0;transform:translateX(-6px);transition:opacity .11s ease-out,transform .2s cubic-bezier(.22,.78,.25,1),max-width .3s cubic-bezier(.22,.78,.25,1) .06s,flex-grow .3s cubic-bezier(.22,.78,.25,1) .06s;}'+
        '#sidebarSaga.collapsed:not(.sg-aberto) .nav-sec-rot{max-width:0;flex-grow:0;}'+
        '#sidebarSaga.collapsed:not(.sg-aberto) .nav-section[data-grupo]{transition:height .3s cubic-bezier(.22,.78,.25,1) .06s,margin .3s cubic-bezier(.22,.78,.25,1) .06s,padding .3s cubic-bezier(.22,.78,.25,1) .06s,border-color .3s ease .06s,background-color .2s ease;}'+
        '#sidebarSaga.collapsed{width:64px !important;min-width:64px !important;flex-basis:64px !important;overflow-x:hidden !important;z-index:150 !important;}'+
        '#sidebarSaga.collapsed .nav-grupo:not([hidden]){display:block !important;}'+
        // 14/11 (Dr. Victor): no menu recolhido cada grupo vira uma divisória fina com a setinha, clicável (abre e fecha o grupo; o nome aparece ao parar o mouse)
        // 25/12: 22 px + 8/7 de margem = os mesmos 37 px do grupo aberto (os ícones não pulam para cima ao recolher)
        '#sidebarSaga.collapsed:not(.sg-aberto) .nav-section{height:22px !important;min-height:22px !important;padding:0 !important;margin:8px 12px 7px !important;letter-spacing:1.25px !important;overflow:hidden !important;background:transparent !important;border-top:1px solid var(--border-soft) !important;justify-content:center !important;border-radius:6px;}'+
        '#sidebarSaga.collapsed:not(.sg-aberto) .nav-section[data-grupo]::after{margin:0 !important;width:6px !important;height:6px !important;}'+
        '#sidebarSaga.collapsed:not(.sg-aberto) .nav-section[data-grupo]:hover{background:color-mix(in srgb,var(--gold) 12%,transparent) !important;}'+
        '#sidebarSaga.collapsed.sg-aberto{width:232px !important;min-width:232px !important;margin-right:-168px !important;box-shadow:14px 0 34px rgba(0,0,0,.28) !important;}'+
        '#sidebarSaga.sg-anim{will-change:width,margin-right;}}'+
      // celular (12/11, Dr. Victor): grupos abrem e fecham como no computador (toque no título); faixa de toque maior
      '@media(max-width:760px),(pointer:coarse) and (max-height:500px){#sidebarSaga .nav-section[data-grupo]{min-height:40px !important;-webkit-tap-highlight-color:transparent;}#sidebarSaga .nav-section[data-grupo]::after{margin-right:6px;width:7px;height:7px;}}'+
      // grupos: título clicável com setinha
      '#sidebarSaga .nav-section[data-grupo]{cursor:pointer !important;display:flex !important;align-items:center !important;justify-content:space-between !important;user-select:none;}'+
      // 09/11: título de grupo sem nenhuma tela permitida some (o display:flex acima vencia o sem-permissao e "Gestão" aparecia vazio)
      '#sidebarSaga .nav-section[data-grupo].sem-permissao,#sidebarSaga .nav-section[data-grupo].perm-pendente{display:none !important;}'+
      '#sidebarSaga .nav-section[data-grupo]::after{content:"";width:6px;height:6px;margin-right:2px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(45deg);transition:transform .28s cubic-bezier(.22,.78,.25,1);opacity:.7}'+
      '#sidebarSaga .nav-section[data-grupo].fechado::after{transform:rotate(-45deg);}'+
      '#sidebarSaga .nav-section[data-grupo]:hover{opacity:1 !important;filter:brightness(1.25);}'+
      '#sidebarSaga .nav-section[data-grupo]:focus-visible{outline:2px solid var(--gold);outline-offset:-2px;}'+
      // menu recolhido no computador (14/11, Dr. Victor): os grupos também abrem e fecham (a mesma escolha do menu aberto, saga-menu-grupos)
      '#sidebarSaga .nav-section,#sidebarSaga .nav-secao{font-size:10.5px !important;letter-spacing:1.25px !important;color:#9aa6b8 !important;text-transform:uppercase !important;font-weight:600 !important;padding:17px 22px 7px !important;opacity:1 !important;}'+
      '[data-theme="light"] #sidebarSaga .nav-section,[data-theme="light"] #sidebarSaga .nav-secao{color:#5b6880 !important;}'+
      '#sidebarSaga .nav-item{white-space:nowrap !important;}'+ // nome sempre numa linha só (12/11, Dr. Victor)
      '#sidebarSaga .nav-item{display:flex !important;align-items:center !important;gap:11px !important;padding:11px 16px 11px 22px !important;font-size:13px !important;color:#d5dbe4 !important;font-weight:500 !important;cursor:pointer !important;border-left:3px solid transparent !important;background:transparent !important;transition:all .2s !important;}'+
      '[data-theme="light"] #sidebarSaga .nav-item{color:#22324a !important;}'+
      '#sidebarSaga .nav-item[hidden]{display:none !important;}'+ // item de tela ainda não publicada (17/11)
      '#sidebarSaga .nav-item:hover{background:rgba(255,255,255,.06) !important;}'+
      '[data-theme="light"] #sidebarSaga .nav-item:hover{background:rgba(19,38,66,.06) !important;}'+
      '#sidebarSaga .nav-item .nav-icon{width:16px !important;height:16px !important;flex:0 0 auto !important;color:#b3bdcc !important;}'+
      '[data-theme="light"] #sidebarSaga .nav-item .nav-icon{color:#3b4b64 !important;}'+
      '#sidebarSaga .nav-item.active,#sidebarSaga .nav-item.ativo{color:#ffffff !important;font-weight:600 !important;border-left:3px solid var(--gold) !important;background:color-mix(in srgb,var(--gold) 18%,transparent) !important;}'+
      '[data-theme="light"] #sidebarSaga .nav-item.active,[data-theme="light"] #sidebarSaga .nav-item.ativo{color:var(--gold) !important;border-left-color:var(--gold) !important;background:color-mix(in srgb,var(--gold) 10%,transparent) !important;}'+
      '#sidebarSaga .nav-item.active .nav-icon,#sidebarSaga .nav-item.ativo .nav-icon{color:var(--gold-light) !important;}'+
      '[data-theme="light"] #sidebarSaga .nav-item.active .nav-icon,[data-theme="light"] #sidebarSaga .nav-item.ativo .nav-icon{color:var(--gold) !important;}'+
      /* ===== TOPBAR: controles bem visiveis (novo visual azul-marinho) ===== */
      '#topbarSaga{background:var(--navy-2) !important;border-bottom:1px solid var(--border) !important;}'+
      '[data-theme="light"] #topbarSaga{background:#ffffff !important;border-bottom-color:var(--border) !important;}'+
      '#topbarSaga .quick-search,#topbarSaga .presence-btn,#topbarSaga .icon-btn,#topbarSaga .theme-toggle{background:#1f2a3d !important;border:1px solid rgba(255,255,255,.16) !important;color:#dfe5ee !important;transition:background .15s,border-color .15s !important;}'+
      '#topbarSaga .icon-btn:hover,#topbarSaga .presence-btn:hover,#topbarSaga .theme-toggle:hover{background:#273550 !important;border-color:rgba(255,255,255,.26) !important;}'+
      '#topbarSaga .quick-search:focus-within{border-color:var(--gold) !important;background:#22304a !important;}'+
      '#topbarSaga .quick-search>svg{color:#b8c2d1 !important;}'+
      '#topbarSaga .quick-search input{color:#f1f4f8 !important;font-size:12px !important;}'+
      '#topbarSaga .quick-search input::placeholder{color:#a3adbd !important;opacity:1 !important;}'+
      '#topbarSaga .icon-btn svg,#topbarSaga .theme-toggle svg{color:#e3e9f1 !important;}'+
      '#topbarSaga .icon-btn svg [stroke],#topbarSaga .theme-toggle svg [stroke]{stroke:currentColor !important;}'+
      '#topbarSaga .presence-btn{color:#dfe5ee !important;font-weight:500 !important;}'+
      '#topbarSaga .theme-toggle .knob,[data-theme="light"] #topbarSaga .theme-toggle .knob{background:var(--gold) !important;box-shadow:0 2px 8px rgba(0,0,0,.3) !important;}'+
      '#topbarSaga .avatar{background:var(--gold) !important;color:#ffffff !important;}'+
      '#hamburger span,[data-theme="light"] #hamburger span{background:currentColor !important;}#hamburger{color:#e3e9f1 !important;}'+
      '[data-theme="light"] #hamburger{color:var(--gold) !important;}'+
      '[data-theme="light"] #topbarSaga .quick-search,[data-theme="light"] #topbarSaga .presence-btn,[data-theme="light"] #topbarSaga .icon-btn,[data-theme="light"] #topbarSaga .theme-toggle{background:#eef1f5 !important;border-color:rgba(19,38,66,.22) !important;color:#22324a !important;}'+
      '[data-theme="light"] #topbarSaga .icon-btn:hover,[data-theme="light"] #topbarSaga .presence-btn:hover,[data-theme="light"] #topbarSaga .theme-toggle:hover{background:#f7f9fb !important;border-color:rgba(19,38,66,.32) !important;}'+
      '[data-theme="light"] #topbarSaga .quick-search:focus-within{background:#ffffff !important;border-color:var(--gold) !important;}'+
      '[data-theme="light"] #topbarSaga .quick-search>svg{color:#4a586e !important;}'+
      '[data-theme="light"] #topbarSaga .quick-search input{color:#13233a !important;}'+
      '[data-theme="light"] #topbarSaga .quick-search input::placeholder{color:#5b6880 !important;}'+
      '[data-theme="light"] #topbarSaga .icon-btn svg,[data-theme="light"] #topbarSaga .theme-toggle svg{color:#22324a !important;}'+
      /* ===== BARRAS EM CONTRASTE: modo claro com barras azul-marinho, modo escuro com barras claras ===== */
      '[data-theme="light"] #topbarSaga,[data-theme="light"] #sidebarSaga{background:#15284a !important;border-color:rgba(255,255,255,.10) !important;}'+
      '[data-theme="light"] #topbarSaga .brand-name{color:#ffffff !important;}'+
      '[data-theme="light"] #topbarSaga .brand-name b{color:#8fb6ff !important;}'+
      '[data-theme="light"] #hamburger{color:#ffffff !important;}'+
      '[data-theme="light"] #topbarSaga .quick-search,[data-theme="light"] #topbarSaga .presence-btn,[data-theme="light"] #topbarSaga .icon-btn,[data-theme="light"] #topbarSaga .theme-toggle{background:rgba(255,255,255,.10) !important;border-color:rgba(255,255,255,.22) !important;color:#eef3fa !important;}'+
      '[data-theme="light"] #topbarSaga .icon-btn:hover,[data-theme="light"] #topbarSaga .presence-btn:hover,[data-theme="light"] #topbarSaga .theme-toggle:hover{background:rgba(255,255,255,.18) !important;border-color:rgba(255,255,255,.32) !important;}'+
      '[data-theme="light"] #topbarSaga .quick-search:focus-within{background:rgba(255,255,255,.16) !important;border-color:#8fb6ff !important;}'+
      '[data-theme="light"] #topbarSaga .quick-search>svg{color:#c4d0e2 !important;}'+
      '[data-theme="light"] #topbarSaga .quick-search input{color:#ffffff !important;}'+
      '[data-theme="light"] #topbarSaga .quick-search input::placeholder{color:#b9c6d9 !important;}'+
      '[data-theme="light"] #topbarSaga .icon-btn svg,[data-theme="light"] #topbarSaga .theme-toggle svg{color:#ffffff !important;}'+
      '[data-theme="light"] #topbarSaga .theme-toggle .knob,[data-theme="light"] #topbarSaga .avatar{background:#4b8af5 !important;color:#ffffff !important;}'+
      '[data-theme="light"] #sidebarSaga .nav-section,[data-theme="light"] #sidebarSaga .nav-secao{color:#9fb2cc !important;}'+
      '[data-theme="light"] #sidebarSaga .nav-item{color:#e3eaf4 !important;}'+
      '[data-theme="light"] #sidebarSaga .nav-item .nav-icon{color:#c1cde0 !important;}'+
      '[data-theme="light"] #sidebarSaga .nav-item:hover{background:rgba(255,255,255,.08) !important;}'+
      '[data-theme="light"] #sidebarSaga .nav-item.active,[data-theme="light"] #sidebarSaga .nav-item.ativo{color:#ffffff !important;border-left-color:#8fb6ff !important;background:rgba(255,255,255,.14) !important;}'+
      '[data-theme="light"] #sidebarSaga .nav-item.active .nav-icon,[data-theme="light"] #sidebarSaga .nav-item.ativo .nav-icon{color:#8fb6ff !important;}'+
      '[data-theme="dark"] #topbarSaga{background:#f4f6f9 !important;border-bottom-color:rgba(19,38,66,.14) !important;}'+
      '[data-theme="dark"] #sidebarSaga{background:#e9eef4 !important;border-right-color:rgba(19,38,66,.14) !important;}'+
      '[data-theme="dark"] #topbarSaga .brand-name{color:#13233a !important;}'+
      '[data-theme="dark"] #topbarSaga .brand-name b{color:#2459bf !important;}'+
      '[data-theme="dark"] #hamburger{color:#1f3e6d !important;}'+
      '[data-theme="dark"] #topbarSaga .quick-search,[data-theme="dark"] #topbarSaga .presence-btn,[data-theme="dark"] #topbarSaga .icon-btn,[data-theme="dark"] #topbarSaga .theme-toggle{background:#ffffff !important;border-color:rgba(19,38,66,.18) !important;color:#22324a !important;}'+
      '[data-theme="dark"] #topbarSaga .icon-btn:hover,[data-theme="dark"] #topbarSaga .presence-btn:hover,[data-theme="dark"] #topbarSaga .theme-toggle:hover{background:#e6ebf2 !important;border-color:rgba(19,38,66,.30) !important;}'+
      '[data-theme="dark"] #topbarSaga .quick-search:focus-within{background:#ffffff !important;border-color:#2f6cd6 !important;}'+
      '[data-theme="dark"] #topbarSaga .quick-search>svg{color:#4a586e !important;}'+
      '[data-theme="dark"] #topbarSaga .quick-search input{color:#13233a !important;}'+
      '[data-theme="dark"] #topbarSaga .quick-search input::placeholder{color:#5b6880 !important;}'+
      '[data-theme="dark"] #topbarSaga .icon-btn svg,[data-theme="dark"] #topbarSaga .theme-toggle svg{color:#22324a !important;}'+
      '[data-theme="dark"] #topbarSaga .theme-toggle .knob,[data-theme="dark"] #topbarSaga .avatar{background:#2f6cd6 !important;color:#ffffff !important;}'+
      '[data-theme="dark"] #sidebarSaga .nav-section,[data-theme="dark"] #sidebarSaga .nav-secao{color:#5b6880 !important;}'+
      '[data-theme="dark"] #sidebarSaga .nav-item{color:#1c2c44 !important;}'+
      '[data-theme="dark"] #sidebarSaga .nav-item .nav-icon{color:#3b4b64 !important;}'+
      '[data-theme="dark"] #sidebarSaga .nav-item:hover{background:rgba(19,38,66,.07) !important;}'+
      '[data-theme="dark"] #sidebarSaga .nav-item.active,[data-theme="dark"] #sidebarSaga .nav-item.ativo{color:#1f3e6d !important;border-left-color:#2f6cd6 !important;background:rgba(47,108,214,.12) !important;}'+
      '[data-theme="dark"] #sidebarSaga .nav-item.active .nav-icon,[data-theme="dark"] #sidebarSaga .nav-item.ativo .nav-icon{color:#2f6cd6 !important;}'+
      /* Modo claro (ajuste final): barra superior branca, menu lateral azul em degrade */
      '[data-theme="light"] #topbarSaga{background:#dde3ea !important;border-bottom:1px solid rgba(19,38,66,.18) !important;box-shadow:0 1px 4px rgba(19,38,66,.10) !important;}'+
      '[data-theme="light"] #topbarSaga .brand-name{color:#13233a !important;}'+
      '[data-theme="light"] #topbarSaga .brand-name b{color:#2f6cd6 !important;}'+
      '[data-theme="light"] #hamburger{color:#1f3e6d !important;}'+
      '[data-theme="light"] #topbarSaga .quick-search,[data-theme="light"] #topbarSaga .presence-btn,[data-theme="light"] #topbarSaga .icon-btn,[data-theme="light"] #topbarSaga .theme-toggle{background:#eef1f5 !important;border-color:rgba(19,38,66,.22) !important;color:#22324a !important;}'+
      '[data-theme="light"] #topbarSaga .icon-btn:hover,[data-theme="light"] #topbarSaga .presence-btn:hover,[data-theme="light"] #topbarSaga .theme-toggle:hover{background:#f7f9fb !important;border-color:rgba(19,38,66,.32) !important;}'+
      '[data-theme="light"] #topbarSaga .quick-search:focus-within{background:#ffffff !important;border-color:#2f6cd6 !important;}'+
      '[data-theme="light"] #topbarSaga .quick-search>svg{color:#4a586e !important;}'+
      '[data-theme="light"] #topbarSaga .quick-search input{color:#13233a !important;}'+
      '[data-theme="light"] #topbarSaga .quick-search input::placeholder{color:#5b6880 !important;}'+
      '[data-theme="light"] #topbarSaga .icon-btn svg,[data-theme="light"] #topbarSaga .theme-toggle svg{color:#22324a !important;}'+
      '[data-theme="light"] #topbarSaga .theme-toggle .knob,[data-theme="light"] #topbarSaga .avatar{background:#1f3e6d !important;color:#ffffff !important;}'+
      '[data-theme="light"] #sidebarSaga{background:linear-gradient(180deg,#1f3f70 0%,#16305a 45%,#0f2140 100%) !important;border-right:none !important;}'+
      /* Modo escuro (ajuste final): barra superior escura, menu lateral azul em degrade */
      '[data-theme="dark"] #topbarSaga{background:#111927 !important;border-bottom:1px solid rgba(255,255,255,.09) !important;box-shadow:0 1px 3px rgba(0,0,0,.25) !important;}'+
      '[data-theme="dark"] #topbarSaga .brand-name{color:#ffffff !important;}'+
      '[data-theme="dark"] #topbarSaga .brand-name b{color:#6fa2ff !important;}'+
      '[data-theme="dark"] #hamburger{color:#e3e9f1 !important;}'+
      '[data-theme="dark"] #topbarSaga .quick-search,[data-theme="dark"] #topbarSaga .presence-btn,[data-theme="dark"] #topbarSaga .icon-btn,[data-theme="dark"] #topbarSaga .theme-toggle{background:#1f2a3d !important;border-color:rgba(255,255,255,.16) !important;color:#dfe5ee !important;}'+
      '[data-theme="dark"] #topbarSaga .icon-btn:hover,[data-theme="dark"] #topbarSaga .presence-btn:hover,[data-theme="dark"] #topbarSaga .theme-toggle:hover{background:#273550 !important;border-color:rgba(255,255,255,.26) !important;}'+
      '[data-theme="dark"] #topbarSaga .quick-search:focus-within{background:#22304a !important;border-color:#4b8af5 !important;}'+
      '[data-theme="dark"] #topbarSaga .quick-search>svg{color:#b8c2d1 !important;}'+
      '[data-theme="dark"] #topbarSaga .quick-search input{color:#f1f4f8 !important;}'+
      '[data-theme="dark"] #topbarSaga .quick-search input::placeholder{color:#a3adbd !important;}'+
      '[data-theme="dark"] #topbarSaga .icon-btn svg,[data-theme="dark"] #topbarSaga .theme-toggle svg{color:#e3e9f1 !important;}'+
      '[data-theme="dark"] #topbarSaga .theme-toggle .knob,[data-theme="dark"] #topbarSaga .avatar{background:#4b8af5 !important;color:#ffffff !important;}'+
      '[data-theme="dark"] #sidebarSaga{background:linear-gradient(180deg,#24497f 0%,#1a3663 45%,#122749 100%) !important;border-right:none !important;}'+
      '[data-theme="dark"] #sidebarSaga .nav-section,[data-theme="dark"] #sidebarSaga .nav-secao{color:#a9bbd4 !important;}'+
      '[data-theme="dark"] #sidebarSaga .nav-item{color:#eaf0f8 !important;}'+
      '[data-theme="dark"] #sidebarSaga .nav-item .nav-icon{color:#c8d4e6 !important;}'+
      '[data-theme="dark"] #sidebarSaga .nav-item:hover{background:rgba(255,255,255,.08) !important;}'+
      '[data-theme="dark"] #sidebarSaga .nav-item.active,[data-theme="dark"] #sidebarSaga .nav-item.ativo{color:#ffffff !important;border-left-color:#9cc0ff !important;background:rgba(255,255,255,.15) !important;}'+
      '[data-theme="dark"] #sidebarSaga .nav-item.active .nav-icon,[data-theme="dark"] #sidebarSaga .nav-item.ativo .nav-icon{color:#9cc0ff !important;}'+
      /* Modo escuro (versao final): barra superior branca como no claro; menu lateral azul em degrade */
      '[data-theme="dark"] #topbarSaga{background:#dde3ea !important;border-bottom:1px solid rgba(19,38,66,.18) !important;box-shadow:0 1px 4px rgba(0,0,0,.18) !important;}'+
      '[data-theme="dark"] #topbarSaga .brand-name{color:#13233a !important;}'+
      '[data-theme="dark"] #topbarSaga .brand-name b{color:#2459bf !important;}'+
      '[data-theme="dark"] #hamburger{color:#1f3e6d !important;}'+
      '[data-theme="dark"] #topbarSaga .quick-search,[data-theme="dark"] #topbarSaga .presence-btn,[data-theme="dark"] #topbarSaga .icon-btn,[data-theme="dark"] #topbarSaga .theme-toggle{background:#eef1f5 !important;border-color:rgba(19,38,66,.22) !important;color:#22324a !important;}'+
      '[data-theme="dark"] #topbarSaga .icon-btn:hover,[data-theme="dark"] #topbarSaga .presence-btn:hover,[data-theme="dark"] #topbarSaga .theme-toggle:hover{background:#f7f9fb !important;border-color:rgba(19,38,66,.32) !important;}'+
      '[data-theme="dark"] #topbarSaga .quick-search:focus-within{background:#ffffff !important;border-color:#2f6cd6 !important;}'+
      '[data-theme="dark"] #topbarSaga .quick-search>svg{color:#4a586e !important;}'+
      '[data-theme="dark"] #topbarSaga .quick-search input{color:#13233a !important;}'+
      '[data-theme="dark"] #topbarSaga .quick-search input::placeholder{color:#5b6880 !important;}'+
      '[data-theme="dark"] #topbarSaga .icon-btn svg,[data-theme="dark"] #topbarSaga .theme-toggle svg{color:#22324a !important;}'+
      '[data-theme="dark"] #topbarSaga .theme-toggle .knob,[data-theme="dark"] #topbarSaga .avatar{background:#2f6cd6 !important;color:#ffffff !important;}'+
      /* Botao claro/escuro: bolinha amarela (sol) no claro, azul-noite (lua) no escuro */
      '[data-theme="light"] #topbarSaga .theme-toggle .knob{left:3px !important;background:linear-gradient(135deg,#ffcf5c,#f5a623) !important;box-shadow:0 2px 8px rgba(245,166,35,.45) !important;}'+
      '[data-theme="dark"] #topbarSaga .theme-toggle .knob{left:41px !important;background:linear-gradient(135deg,#3b5ba8,#1d3263) !important;box-shadow:0 2px 8px rgba(29,50,99,.5) !important;}'+
      '[data-theme="light"] #topbarSaga .theme-toggle svg.sun{color:#ffffff !important;}'+
      '[data-theme="light"] #topbarSaga .theme-toggle svg.moon{color:#7b8799 !important;}'+
      '[data-theme="dark"] #topbarSaga .theme-toggle svg.moon{color:#ffffff !important;}'+
      '[data-theme="dark"] #topbarSaga .theme-toggle svg.sun{color:#7b8799 !important;}'+
      '#topbarSaga .theme-toggle .knob{transition:left .42s cubic-bezier(.34,1.45,.64,1),background .25s ease !important;}'+
      '#sidebarSaga .sem-permissao,#sidebarSaga .perm-pendente{display:none !important;}'+
      '@media(max-width:760px),(pointer:coarse) and (max-height:500px){#sidebarSaga{position:fixed !important;}#topbarSaga .top-center{display:none !important;}}'+
      '#topbarSaga .top-right .busca-cel-btn,#topbarSaga .top-center .busca-cel-fechar{display:none !important;}'+
      '#topbarSaga #avatarPop .pop-cel{display:none !important;}'+
      /* tablet (761 a 900 px): a busca encolhe para a barra caber inteira (antes passava da largura e a tela rolava para o lado) */
      '@media(min-width:761px) and (max-width:900px){#topbarSaga .top-left{flex:0 0 auto !important;}#topbarSaga .top-center{flex:1 1 0 !important;min-width:0 !important;}#topbarSaga .quick-search{width:100% !important;min-width:0 !important;}#topbarSaga .top-right{flex:0 0 auto !important;gap:8px !important;}#topbarSaga #onlineText{display:none !important;}#topbarSaga .brand-txt{display:none !important;}#topbarSaga .presence-btn{padding:0 !important;width:36px !important;height:36px !important;justify-content:center !important;}}'+
      '@media(max-width:760px),(pointer:coarse) and (max-height:500px){#topbarSaga .top-right .busca-cel-btn{display:inline-flex !important;flex:0 0 auto !important;align-items:center !important;justify-content:center !important;}'+
        /* com a lupa a barra fica apertada: botões e espaços um pouco menores para o nome VMMADV caber */
        '#topbarSaga div.top-right{gap:4px !important;}#topbarSaga .top-right .icon-btn{width:30px !important;height:30px !important;flex:0 0 auto !important;}#topbarSaga .top-right .theme-toggle{width:46px !important;flex:0 0 auto !important;}[data-theme="dark"] #topbarSaga .top-right .theme-toggle .knob{left:21px !important;}#topbarSaga .top-right .avatar{width:30px !important;height:30px !important;}#topbarSaga div.top-left{gap:6px !important;}#topbarSaga .brand .crest{width:22px !important;height:22px !important;}#topbarSaga .brand .brand-name{font-size:15px !important;}'+
        '#topbarSaga.busca-cel .top-left,#topbarSaga.busca-cel .top-right>*:not(.notification-wrap):not(.presence-wrap):not(.avatar-wrap){visibility:hidden !important;}#topbarSaga.busca-cel .top-right>:is(.notification-wrap,.presence-wrap,.avatar-wrap)>:not(.popover){visibility:hidden !important;}'+
        '#topbarSaga.busca-cel .top-center{display:flex !important;position:absolute !important;left:10px !important;right:10px !important;top:0 !important;bottom:0 !important;align-items:center !important;gap:8px !important;z-index:6 !important;}'+
        '#topbarSaga.busca-cel .quick-search{width:auto !important;flex:1 1 auto !important;height:38px !important;}#topbarSaga.busca-cel .quick-search input{font-size:16px !important;}'+
        '#topbarSaga.busca-cel .top-center .busca-cel-fechar{display:inline-flex !important;align-items:center !important;justify-content:center !important;flex:0 0 auto !important;width:38px !important;height:38px !important;border-radius:10px !important;cursor:pointer !important;}'+
      '}'+
      /* barra do celular (25/12/2026, polimento, rodada 2): busca, sino e foto com 40 px de toque; o resto fica no menu da foto */
      '@media(max-width:760px),(pointer:coarse) and (max-height:500px){#topbarSaga .top-right :is(#ajudaBtn,#cadeadoBtn,#privBtn,#refreshBtn,#themeToggle){display:none !important;}'+
        '#topbarSaga div.top-right{gap:8px !important;}#topbarSaga .top-right button.icon-btn,#topbarSaga .top-right .notification-wrap .icon-btn{width:40px !important;height:40px !important;}'+
        '#topbarSaga .top-right .avatar-wrap .avatar{width:36px !important;height:36px !important;position:relative;}#topbarSaga .top-right .avatar-wrap .avatar::after{content:"";position:absolute;inset:-4px;border-radius:50%;}'+
        '#topbarSaga .hamburger{min-width:40px !important;min-height:40px !important;}'+
        '#topbarSaga #avatarPop .pop-row.pop-cel{display:flex !important;}#topbarSaga #avatarPop .pop-cel:not(.pop-row){display:block !important;}#topbarSaga #avatarPop .pop-row{min-height:40px !important;font-size:13px !important;}#topbarSaga #avatarPop .pop-row[aria-disabled="true"]{opacity:.5;}}'+
      /* ===== CELULAR (ate 760px): menu lateral deslizante, barra compacta, sem rolagem lateral ===== */
      '@media(max-width:760px),(pointer:coarse) and (max-height:500px){'+
        'html,body{overflow-x:clip !important;max-width:100vw !important;}'+
        '#topbarSaga{padding:0 10px !important;gap:8px !important;width:100% !important;}'+
        '#topbarSaga .top-left{gap:8px !important;min-width:0 !important;}'+
        '#topbarSaga .top-right{gap:6px !important;margin-left:auto !important;}'+
        '#topbarSaga .crest{width:26px !important;height:26px !important;}'+
        '#topbarSaga .brand-name{font-size:16px !important;}'+
        '#topbarSaga .presence-btn{padding:0 !important;width:34px !important;height:34px !important;justify-content:center !important;}'+
        '#topbarSaga #onlineText{display:none !important;}'+
        '#topbarSaga .icon-btn{width:34px !important;height:34px !important;}'+
        '#topbarSaga .theme-toggle{width:56px !important;height:30px !important;}'+
        '#topbarSaga .theme-toggle svg{width:13px !important;height:13px !important;}'+
        '#topbarSaga .theme-toggle .knob{width:22px !important;height:22px !important;top:3px !important;}'+
        '[data-theme="light"] #topbarSaga .theme-toggle .knob{left:3px !important;}'+
        '[data-theme="dark"] #topbarSaga .theme-toggle .knob{left:29px !important;}'+
        '#topbarSaga .avatar{width:32px !important;height:32px !important;}'+
        '#sidebarSaga,#sidebarSaga.collapsed{position:fixed !important;top:64px !important;left:0 !important;bottom:0 !important;height:calc(100vh - 64px) !important;height:calc(100dvh - 64px) !important;max-height:none !important;min-height:0 !important;overscroll-behavior:contain !important;'+
          'width:min(290px,84vw) !important;min-width:0 !important;flex-basis:auto !important;padding:16px 0 24px !important;opacity:1 !important;overflow-y:auto !important;'+
          'border:none !important;z-index:1500 !important;transform:translateX(-105%) !important;transition:transform .25s ease !important;box-shadow:none !important;}'+
        '#sidebarSaga.open{transform:translateX(0) !important;box-shadow:8px 0 30px rgba(0,0,0,.35) !important;}'+
        '#sidebarSaga .nav-item{padding:14px 22px !important;font-size:15px !important;font-weight:500 !important;}'+
        '#sidebarSaga .nav-item .nav-icon{width:18px !important;height:18px !important;}'+
        '#sidebarSaga .nav-section{font-size:11px !important;padding:18px 22px 8px !important;}'+
        /* o fundo escuro cobre so a area a direita do menu: em telas onde o menu fica dentro de outra camada, ele nunca fica por cima dos itens */
        /* janelas da barra superior (notificacoes, online, busca, perfil): largura da tela, logo abaixo da barra */
        /* janela da foto (perfil) no celular: abaixo da barra, alinhada à direita e sempre dentro da tela (antes abria para fora, em pé) */
        '#topbarSaga #avatarPop{position:fixed !important;top:68px !important;right:8px !important;left:auto !important;width:min(260px,calc(100vw - 16px)) !important;max-height:calc(100dvh - 84px) !important;overflow-y:auto !important;transform:none !important;}'+
        '#topbarSaga .popover{position:fixed !important;top:68px !important;left:8px !important;right:8px !important;width:auto !important;max-width:none !important;max-height:calc(100dvh - 84px) !important;overflow-y:auto !important;overscroll-behavior:contain !important;}'+
        'html.saga-menu-aberto,html.saga-menu-aberto body{overflow:hidden !important;overscroll-behavior:none !important;}'+
        /* menu aberto com a pagina rolada: a barra de cima fica presa no topo (antes subia junto e sobrava uma faixa em branco) */
        'html.saga-menu-aberto #topbarSaga{position:fixed !important;top:0 !important;left:0 !important;right:0 !important;width:100% !important;}'+
        'html.saga-menu-aberto body{padding-top:64px !important;}'+
        '#overlay{touch-action:none !important;}#overlay:not(.aberto){display:none !important;}#overlay.aberto{display:block !important;}'+
        '#overlay{position:fixed !important;top:64px !important;bottom:0 !important;right:0 !important;left:min(290px,84vw) !important;width:auto !important;height:auto !important;z-index:1400 !important;background:rgba(8,14,28,.55) !important;-webkit-backdrop-filter:blur(7px) saturate(.7) !important;backdrop-filter:blur(7px) saturate(.7) !important;}'+
        '[data-theme="light"] #overlay{background:rgba(22,34,58,.38) !important;}'+
      '}';
    (document.head||document.documentElement).appendChild(style);
  }
  if(document.head)_injetarEstiloBase();
  else document.addEventListener('DOMContentLoaded',_injetarEstiloBase);
  // Visual dos numeros do menu lateral: entra junto com a pagina (antes vinha depois e o numero nascia colado no nome e pulava)
  function _estiloNumerosMenu(){
    if(!document.getElementById('sagaChatEstilo')){
      var st=document.createElement('style');st.id='sagaChatEstilo';
      // 18/11 (Dr. Victor): números padronizados. Contagem = cor de destaque do tema, discreta; pede ação (atrasado, marcação) = vermelho suave.
      st.textContent='#sidebarSaga .nav-item{position:relative}'
        // cores relativas ao texto do menu (o menu é escuro no Azul claro e claro no Grafite claro): funcionam em todos os temas
        +'#sidebarSaga .nav-badge-chat{margin-left:auto !important;min-width:16px;height:16px;padding:0 4px;border-radius:5px;background:color-mix(in srgb,var(--sg-num-cor,var(--gold)) 30%,transparent) !important;color:inherit !important;font-size:9.5px;font-weight:600;display:inline-flex;align-items:center;justify-content:center;line-height:1;font-variant-numeric:lining-nums tabular-nums;transition:background .3s cubic-bezier(.22,.78,.25,1),color .3s cubic-bezier(.22,.78,.25,1)}'
        +'#sidebarSaga .nav-badge-chat.atrasada,#sidebarSaga .nav-badge-mencao,#sidebarSaga .nav-section .nav-soma.atrasada{background:color-mix(in srgb,#e5484d 80%,transparent) !important;color:#fff !important}'
        +'#sidebarSaga .nav-badge-mencao{margin-left:auto;margin-right:4px;width:16px;height:16px;border-radius:5px;display:inline-flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;line-height:1}'
        +'#sidebarSaga .nav-badge-mencao+.nav-badge-chat{margin-left:0 !important}'
        // soma do grupo: só aparece com o grupo FECHADO
        +'#sidebarSaga .nav-section .nav-soma{display:none;margin-left:auto;margin-right:8px;min-width:16px;height:16px;padding:0 4px;border-radius:5px;font-size:9.5px;font-weight:600;letter-spacing:0;text-transform:none;line-height:1;align-items:center;justify-content:center;background:color-mix(in srgb,var(--sg-num-cor,var(--gold)) 30%,transparent);color:inherit;font-variant-numeric:lining-nums tabular-nums}'
        +'#sidebarSaga .nav-section.fechado .nav-soma.tem{display:inline-flex}'
        // menu RECOLHIDO no computador: o número vira bolinha em cima do ícone; a soma do grupo fica na divisória
        +'@media(min-width:761px) and (min-height:501px),(min-width:761px) and (pointer:fine){#sidebarSaga.collapsed:not(.sg-aberto) .nav-item .nav-badge-chat{position:absolute;top:3px;left:36px;margin:0 !important;min-width:15px;height:15px;padding:0 3px;border-radius:8px;font-size:8.5px !important;font-weight:600;color:var(--sg-num-letra,#0d1626) !important;background:var(--sg-num-cor,#c1cde0) !important}'
        +'#sidebarSaga.collapsed:not(.sg-aberto) .nav-item .nav-badge-chat.atrasada{color:#fff !important;background:color-mix(in srgb,#e5484d 85%,transparent) !important}'
        +'#sidebarSaga.collapsed:not(.sg-aberto) .nav-item .nav-badge-mencao{display:none !important}'
        +'#sidebarSaga.collapsed:not(.sg-aberto) .nav-section .nav-soma{margin:0 4px 0 0;min-width:14px;height:14px;font-size:8.5px;padding:0 3px}}'
        +'';
      document.head.appendChild(st);
    }
  }
  if(document.head)_estiloNumerosMenu();else document.addEventListener('DOMContentLoaded',_estiloNumerosMenu);
  // Janelas da busca, das notificacoes e de quem esta online: no computador abrem logo abaixo do campo de busca (antes iam para o canto direito)
  var _POPS_TOPO=['globalSearchPop','notifPop','presencePop'];
  function _posicionarPopsTopo(){
    var computador=!sagaCelular();
    _POPS_TOPO.forEach(function(id){
      var p=document.getElementById(id);if(!p)return;
      var props=['position','top','left','right','width','transform'];
      var ancora=document.querySelector(id==='globalSearchPop'?'#topbarSaga .quick-search':id==='notifPop'?'#notifBtn':'#presenceBtn');
      var r=ancora?ancora.getBoundingClientRect():null;
      if(!computador||!r||!r.width){props.forEach(function(k){p.style.removeProperty(k);});return;}
      // Fechando: mantém a posição em que abriu, para o efeito de fechar acontecer no mesmo lugar (antes ela pulava para o canto e "piscava")
      if(!p.classList.contains('open'))return;
      // Busca: abaixo do campo, na mesma largura (mínimo 400, centralizada na caixa). Sino e Online: abaixo do proprio botao, alinhados pela direita.
      // 25/11 (Dr. Victor: "o cartão da busca nasce deslocado para a direita"): com a letra Grande/Maior (zoom na página) o navegador
      // multiplica left/top/width pelo zoom; a escala é medida no próprio cartão (largura pedida × largura que saiu) e as contas
      // são feitas em pixels da tela, depois divididas por ela. Sem zoom a escala é 1 e nada muda.
      var wCss=id==='globalSearchPop'?null:id==='notifPop'?360:280;
      p.style.setProperty('position','fixed','important');
      p.style.setProperty('right','auto','important');
      p.style.setProperty('transform','none','important');
      p.style.setProperty('width','400px','important');
      var escala=(p.getBoundingClientRect().width||400)/400;if(!(escala>0.2&&escala<5))escala=1;
      var w=id==='globalSearchPop'?Math.max(r.width,400*escala):wCss*escala; // largura em pixels da tela
      w=Math.min(w,window.innerWidth-16);
      var left=id==='globalSearchPop'?r.left+(r.width-w)/2:r.right-w;
      left=Math.max(8,Math.min(left,window.innerWidth-w-8));
      p.style.setProperty('top',((r.bottom+6)/escala)+'px','important');
      p.style.setProperty('left',(left/escala)+'px','important');
      p.style.setProperty('width',(w/escala)+'px','important');
    });
  }
  if(window.MutationObserver){
    new MutationObserver(function(lista){
      for(var i=0;i<lista.length;i++){if(_POPS_TOPO.indexOf(lista[i].target.id)>=0){_posicionarPopsTopo();return;}}
    }).observe(document.documentElement,{attributes:true,attributeFilter:['class'],subtree:true});
  }
  window.addEventListener('resize',_posicionarPopsTopo);

  var _sidebarColapsada=localStorage.getItem('saga-sidebar-colapsada')==='true';

  // Celular: o menu lateral e o fundo escuro ficam direto no <body>. Dentro do layout da tela
  // eles herdavam a altura de outra camada e sobrava um espaco branco embaixo.
  var _lugarOriginalMenu=null,_rolagemTravada=0;
  function ajustarMenuParaCelular(){
    var sb=document.getElementById('sidebarSaga'),ov=document.getElementById('overlay');
    if(!sb)return;
    if(sagaCelular()){
      if(sb.parentElement!==document.body){
        _lugarOriginalMenu={pai:sb.parentElement,prox:sb.nextSibling,ovPai:ov&&ov.parentElement,ovProx:ov&&ov.nextSibling};
        document.body.appendChild(sb);
        if(ov)document.body.appendChild(ov);
      }
    }else{
      if(sb.classList.contains('open'))fecharMenuCelular();
      if(_lugarOriginalMenu&&sb.parentElement===document.body){
        _lugarOriginalMenu.pai.insertBefore(sb,_lugarOriginalMenu.prox);
        if(ov&&_lugarOriginalMenu.ovPai)_lugarOriginalMenu.ovPai.insertBefore(ov,_lugarOriginalMenu.ovProx);
        _lugarOriginalMenu=null;
      }
    }
  }
  // Com o menu aberto no celular, a pagina de tras nao rola nem recebe toques
  function travarPagina(travar){
    var html=document.documentElement,b=document.body;
    if(travar){
      if(html.classList.contains('saga-menu-aberto'))return;
      _rolagemTravada=window.scrollY||0;
      html.classList.add('saga-menu-aberto');
      b.style.position='fixed';b.style.top=(-_rolagemTravada)+'px';b.style.left='0';b.style.right='0';b.style.width='100%';
    }else{
      if(!html.classList.contains('saga-menu-aberto'))return;
      html.classList.remove('saga-menu-aberto');
      b.style.position='';b.style.top='';b.style.left='';b.style.right='';b.style.width='';
      // volta direto ao ponto onde estava (telas com rolagem suave subiam e desciam de novo)
      var antes=html.style.scrollBehavior;html.style.scrollBehavior='auto';
      try{window.scrollTo({top:_rolagemTravada,left:0,behavior:'instant'});}catch(e){window.scrollTo(0,_rolagemTravada);}
      html.style.scrollBehavior=antes;
    }
  }
  function fecharMenuCelular(){
    var sb=document.getElementById('sidebarSaga'),ov=document.getElementById('overlay'),ham=document.getElementById('hamburger');
    if(sb)sb.classList.remove('open');
    if(ov)ov.classList.remove('aberto');
    if(ham)ham.classList.remove('ativo');
    travarPagina(false);
  }
  function _aplicarColapsoSalvo(){
    var sb=document.getElementById('sidebarSaga');
    if(sb&&_sidebarColapsada)sb.classList.add('collapsed');
    // trocou de tela com o mouse em cima do menu aberto: já nasce aberto, desde o primeiro quadro
    try{if(sb&&_sidebarColapsada&&!sagaCelular()&&sessionStorage.getItem('saga-menu-hover')==='1'){sb.style.transition='none';sb.classList.add('sg-aberto');}}catch(e){}
  }
  if(document.getElementById('sidebarSaga'))_aplicarColapsoSalvo();
  else document.addEventListener('DOMContentLoaded',_aplicarColapsoSalvo);

  var _perfilAtual=null;

  // ===== Menu lateral: grupos Operação / Comunicação / Gestão que abrem e fecham (lembrado neste navegador) =====
  function gruposFechados(){try{return JSON.parse(localStorage.getItem('saga-menu-grupos')||'{}')||{};}catch(e){return {};}}
  // 19/11: os grupos chegaram da conta (outro aparelho): abre e fecha igual, sem recarregar
  global.sagaMenuGruposAplicar=function(){var sb=document.getElementById('sidebarSaga');if(!sb)return;var fech=gruposFechados();
    sb.querySelectorAll('.nav-section[data-grupo]').forEach(function(sec){var id=sec.getAttribute('data-grupo'),g=sb.querySelector('.nav-grupo[data-grupo="'+id+'"]');if(!g)return;
      var f=!!fech[id];if(g.hidden===f)return;sec.classList.toggle('fechado',f);sec.setAttribute('aria-expanded',f?'false':'true');if(global.sagaRecolher)global.sagaRecolher(g,f);else g.hidden=f;});};
  function ligarGruposMenu(sb){
    var fech=gruposFechados();
    sb.querySelectorAll('.nav-section[data-grupo]').forEach(function(sec){
      var id=sec.getAttribute('data-grupo'),g=sb.querySelector('.nav-grupo[data-grupo="'+id+'"]');if(!g)return;
      var marcar=function(fechado){sec.classList.toggle('fechado',fechado);sec.setAttribute('aria-expanded',fechado?'false':'true');};
      if(fech[id]){g.hidden=true;marcar(true);}
      if(!sec.getAttribute('title'))sec.setAttribute('title',(sec.textContent||'').trim()+': clique para abrir ou fechar o grupo');
      if(sec.dataset.ligado)return;sec.dataset.ligado='1';
      var alternar=function(){
        var fechar=!g.hidden;marcar(fechar);
        if(global.sagaRecolher)global.sagaRecolher(g,fechar);else g.hidden=fechar;
        var f=gruposFechados();if(fechar)f[id]=true;else delete f[id];try{localStorage.setItem('saga-menu-grupos',JSON.stringify(f));}catch(e){}
      };
      sec.addEventListener('click',alternar);
      sec.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();alternar();}});
    });
  }
  // ===== Recolher / abrir o menu pelo botão (25/12/2026, Dr. Victor: "quero mais liso e fluido") =====
  // Antes a LARGURA do menu animava e a tela inteira era recalculada a cada quadro (planilha grande: 2 a 6 quadros por segundo).
  // Agora o lugar que o menu ocupa muda UMA vez; o menu cresce/encolhe por cima (largura + margem que compensa, como o abrir pelo
  // mouse) e o conteúdo desliza colado na borda dele só com transform. Mesmo resultado final, lembrado em saga-sidebar-colapsada.
  var _menuAnim=null;
  function menuMovimentoReduzido(){
    try{if(localStorage.getItem('saga-movimento')==='reduzido')return true;}catch(e){}
    return document.documentElement.classList.contains('saga-sem-movimento');
  }
  // a curva do sistema, cubic-bezier(.22,.78,.25,1), para o efeito feito quadro a quadro
  function curvaSistema(){
    var x1=.22,y1=.78,x2=.25,y2=1;
    var bx=function(s){return 3*(1-s)*(1-s)*s*x1+3*(1-s)*s*s*x2+s*s*s;},by=function(s){return 3*(1-s)*(1-s)*s*y1+3*(1-s)*s*s*y2+s*s*s;};
    return function(t){var a=0,b=1,s=t;for(var i=0;i<22;i++){s=(a+b)/2;if(bx(s)<t)a=s;else b=s;}return by(s);};
  }
  function sagaMenuAlternar(recolher,opc){
    var sb=document.getElementById('sidebarSaga');if(!sb)return;
    if(typeof recolher!=='boolean')recolher=!sb.classList.contains('collapsed');
    opc=opc||{};
    var gravar=function(){if(opc.gravar===false)return;try{localStorage.setItem('saga-sidebar-colapsada',recolher?'true':'false');}catch(e){}};
    var ham=document.getElementById('hamburger');
    // o que vem depois do menu (pula <script> e o que não aparece; a ficha e Modelos têm o script da moldura logo depois do menu)
    var irmaos=[];for(var el=sb.nextElementSibling;el;el=el.nextElementSibling){if(/^(SCRIPT|STYLE|TEMPLATE|LINK)$/.test(el.tagName))continue;if(!el.getClientRects().length)continue;var po=getComputedStyle(el).position;if(po==='fixed'||po==='absolute')continue;irmaos.push(el);}
    var cont=irmaos[0],pai=sb.parentElement;
    // clique no meio do efeito: o novo começa de onde a tela está agora (largura e posição visíveis), sem pular
    var w0=sb.getBoundingClientRect().width,L0=cont?cont.getBoundingClientRect().left:0;
    if(_menuAnim){_menuAnim.fim(true);}
    var pode=!sagaCelular()&&!menuMovimentoReduzido()&&cont&&!document.hidden&&w0>0;
    if(sb.classList.contains('collapsed')===recolher&&!sb.classList.contains('sg-aberto')){gravar();return;}
    if(!pode){sb.classList.remove('sg-aberto');sb.classList.toggle('collapsed',recolher);gravar();if(ham)ham.classList.toggle('ativo',recolher);return;}
    var D=300,ATRASO=recolher?60:0;
    var st=sb.style,props=['transition','width','min-width','max-width','flex-basis','margin-right','z-index'];
    var por=function(k,v){st.setProperty(k,v,'important');};
    // 1) o lugar ocupado vai direto para o final; o menu continua com a largura de antes (margem compensa)
    por('transition','none');
    sb.classList.remove('sg-aberto');sb.classList.toggle('collapsed',recolher);
    if(ham)ham.classList.toggle('ativo',recolher);
    sb.classList.add('sg-anim');
    var F=recolher?64:232;
    // ABRIR: o menu já fica com a largura final e é revelado por um recorte (clip-path: só pintura, nenhum recálculo da tela por quadro;
    // medido numa planilha de 1.500 linhas: a largura mudando a cada quadro custava 49-79 ms por quadro). RECOLHER continua pela largura,
    // porque o desenho recolhido (divisórias, setinhas) precisa da faixa de 64 px.
    var recorte=!recolher&&w0<F;
    if(recorte){props.push('clip-path');por('width',F+'px');por('min-width',F+'px');por('max-width',F+'px');por('flex-basis',F+'px');por('margin-right','0px');por('clip-path','inset(0px '+(F-w0)+'px 0px 0px)');}
    else{por('width',w0+'px');por('min-width',w0+'px');por('max-width',w0+'px');por('flex-basis',w0+'px');por('margin-right',(F-w0)+'px');}
    por('z-index','150');
    // o conteúdo passa da borda direita enquanto desliza: corta só a borda direita com clip-path (só pintura, sem recalcular a tela)
    var paiCp=pai?pai.style.getPropertyValue('clip-path'):'';
    if(pai)pai.style.setProperty('clip-path','inset(-9999px 0px -9999px -9999px)','important');
    var L1=cont.getBoundingClientRect().left; // a ÚNICA vez que a tela é recalculada
    // 2) menu e conteúdo andam JUNTOS, quadro a quadro, pelo mesmo relógio (se um quadro atrasa, os dois esperam juntos:
    //    nunca abre fresta entre a borda do menu e o conteúdo). Largura + margem somam sempre o lugar final; o conteúdo só usa translate.
    var dx=L0-L1,trAntes=[];
    irmaos.forEach(function(el){
      trAntes.push([el,el.style.getPropertyValue('translate'),el.style.getPropertyPriority('translate'),el.style.getPropertyValue('will-change')]);
      el.style.setProperty('will-change','translate');
      el.style.setProperty('translate',dx+'px 0');
    });
    var curva=curvaSistema();
    var pintar=function(p){
      var W=w0+(F-w0)*p;
      if(recorte)por('clip-path','inset(0px '+Math.max(0,F-W)+'px 0px 0px)');
      else{por('width',W+'px');por('min-width',W+'px');por('max-width',W+'px');por('flex-basis',W+'px');por('margin-right',(F-W)+'px');}
      var x=dx*(1-p);irmaos.forEach(function(el){el.style.setProperty('translate',(Math.abs(x)<.05?0:x)+'px 0');});
    };
    var t0=null,raf=0,acabou=false,tm=null;
    var fim=function(){
      if(acabou)return;acabou=true;clearTimeout(tm);cancelAnimationFrame(raf);_menuAnim=null;
      trAntes.forEach(function(x){var el=x[0];if(x[1])el.style.setProperty('translate',x[1],x[2]);else el.style.removeProperty('translate');if(x[3])el.style.setProperty('will-change',x[3]);else el.style.removeProperty('will-change');});
      // tira as larguras com a transição ainda desligada e só depois devolve a do tema: sem isso a transição do CSS
      // via o valor de antes do 1º quadro e corria de novo (medido: conteúdo afastado 168 px por 3 s numa tela pesada)
      props.forEach(function(k){if(k!=='transition')st.removeProperty(k);});void sb.offsetWidth;st.removeProperty('transition');
      sb.classList.remove('sg-anim');
      if(pai){if(paiCp)pai.style.setProperty('clip-path',paiCp);else pai.style.removeProperty('clip-path');}
    };
    var quadro=function(){
      if(acabou)return;
      var ts=performance.now(); // não o horário do quadro: depois de um recálculo longo ele vem do passado e o efeito pulava para o fim
      if(t0===null){t0=ts;clearTimeout(tm);tm=setTimeout(function(){pintar(1);fim();},D+ATRASO+600);} // o relógio começa no 1º quadro que aparece (o recálculo da tela não come o começo do efeito)
      if(global.__sagaMenuCongelar!=null){pintar(global.__sagaMenuCongelar);raf=requestAnimationFrame(quadro);return;} // só para os testes (quadro parado)
      var t=(ts-t0-ATRASO)/D;
      if(t>=1){pintar(1);fim();return;}
      pintar(t<=0?0:curva(t));
      raf=requestAnimationFrame(quadro);
    };
    raf=requestAnimationFrame(quadro);
    // rede de segurança: aba escondida no meio (o navegador para os quadros) termina no lugar certo
    tm=setTimeout(function(){pintar(1);fim();},4000);
    _menuAnim={fim:fim};
    gravar();
  }
  global.sagaMenuAlternar=sagaMenuAlternar;
  // ===== Computador, menu recolhido: faixa só com os ícones; passando o mouse ela abre por cima da tela e fecha ao sair =====
  function ligarFaixaRecolhida(sb){
    if(sb.dataset.faixa)return;sb.dataset.faixa='1';
    var tAbrir=null,tFechar=null;
    // trocou de tela clicando no menu aberto pelo mouse: a tela nova já nasce com ele aberto (sem encolher e abrir de novo)
    var vinhaAberto=false;try{vinhaAberto=sessionStorage.getItem('saga-menu-hover')==='1';sessionStorage.removeItem('saga-menu-hover');}catch(e){}
    // o mouse está mesmo sobre o menu? (pela posição; na passagem animada entre telas o navegador
    // diz que o mouse "saiu" do menu sem ter saído, e o menu fechava sozinho: pedido do Dr. Victor, 08/11)
    var dentro=function(e){var r=sb.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<r.right&&e.clientY>=r.top&&e.clientY<r.bottom;};
    var vigiando=false;
    var vigiar=function(){
      if(vigiando)return;vigiando=true;
      var ver=function(e){if(dentro(e))return;document.removeEventListener('mousemove',ver,true);vigiando=false;try{sessionStorage.removeItem('saga-menu-hover');}catch(x){}clearTimeout(tAbrir);tFechar=setTimeout(function(){sb.classList.remove('sg-aberto');},160);};
      document.addEventListener('mousemove',ver,true);
    };
    if(vinhaAberto&&!sagaCelular()&&sb.classList.contains('collapsed')){
      // a tela nova nasce com o menu aberto, sem animar a largura; só recolhe quando o mouse sair dele
      sb.style.transition='none';sb.classList.add('sg-aberto');void sb.offsetWidth;
      requestAnimationFrame(function(){requestAnimationFrame(function(){sb.style.transition='';});});
      vigiar();
    }
    sb.addEventListener('click',function(e){
      if(sb.classList.contains('sg-aberto')&&e.target.closest('.nav-item')){try{sessionStorage.setItem('saga-menu-hover','1');}catch(x){}}
    },true);
    sb.addEventListener('mouseenter',function(){
      if(sagaCelular()||!sb.classList.contains('collapsed'))return;
      clearTimeout(tFechar);tAbrir=setTimeout(function(){sb.classList.add('sg-aberto');},90);
    });
    sb.addEventListener('mouseleave',function(e){
      // "saída" falsa (o mouse continua em cima do menu): espera ele sair de verdade
      if(sb.classList.contains('sg-aberto')&&dentro(e)){vigiar();return;}
      // saiu de verdade (mesmo logo depois de clicar numa opção): a tela nova nasce com o menu recolhido,
      // sem abrir e fechar de novo (pedido do Dr. Victor, 08/11)
      try{sessionStorage.removeItem('saga-menu-hover');}catch(x){}
      clearTimeout(tAbrir);tFechar=setTimeout(function(){sb.classList.remove('sg-aberto');},160);
    });
  }

  // 17/11 (Dr. Victor): menu reorganizado. Painel geral sozinho no alto; Meu dia é o 1º grupo; Precatórios em Processos;
  // Editor de PDF em Gestão; nomes curtos; itens novos Relatórios, Parceiros e Modelos. Tela nova: pôr no grupo certo.
  var SIDEBAR_HTML=''
    +'<div class="nav-item nav-item-painel" data-tela="dashboard" onclick="sagaIrPara(\'dashboard_padrao_metalico.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="8" height="8" rx="1" stroke="currentColor" stroke-width="1.5"/><rect x="13" y="3" width="8" height="8" rx="1" stroke="currentColor" stroke-width="1.5"/><rect x="3" y="13" width="8" height="8" rx="1" stroke="currentColor" stroke-width="1.5"/><rect x="13" y="13" width="8" height="8" rx="1" stroke="currentColor" stroke-width="1.5"/></svg>'
    +'Painel geral</div>'
    +'<div class="nav-section" data-grupo="meudia" role="button" tabindex="0" aria-expanded="true">Meu dia</div><div class="nav-grupo" data-grupo="meudia">'
    +'<div class="nav-item" data-tela="ponto" onclick="sagaIrPara(\'ponto_eletronico_padrao_metalico.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5"/><path d="M12 6v6l4 2" stroke="currentColor" stroke-width="1.5"/></svg>'
    +'Ponto</div>'
    +'<div class="nav-item" data-tela="tarefas" onclick="sagaIrPara(\'minhas_tarefas.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><rect x="4" y="3" width="16" height="18" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M8 8h8M8 12h8M8 16h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'
    +'Minhas Tarefas<span class="nav-badge-chat nav-badge-dia" id="navBadgeTarefas" style="display:none"></span></div>'
    +'<div class="nav-item" data-tela="monitoramento" onclick="sagaIrPara(\'monitoramento_multi_oab.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M12 3a6 6 0 016 6c0 4.5 2 6 2 6H4s2-1.5 2-6a6 6 0 016-6z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M10 19a2 2 0 004 0" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'
    +'Intimações<span class="nav-badge-chat nav-badge-dia" id="navBadgeIntimacoes" style="display:none" title="Intimações abertas que chegaram hoje"></span></div>'
    +'<div class="nav-item" data-tela="agenda" onclick="sagaIrPara(\'calendario_padrao_metalico.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="17" rx="2" stroke="currentColor" stroke-width="1.5"/><line x1="3" y1="9" x2="21" y2="9" stroke="currentColor" stroke-width="1.5"/></svg>'
    +'Agenda<span class="nav-badge-chat nav-badge-dia" id="navBadgeAgenda" style="display:none" title="Compromissos de hoje"></span></div>'
    // T166 (12/11, Dr. Victor): o que o Claude (SAGA no Claude) pediu para a pessoa trazer; só quem usa o conector
    +'<div class="nav-item" data-tela="pedidos_claude" onclick="sagaIrPara(\'pedidos_claude.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M4 5a2 2 0 012-2h12a2 2 0 012 2v9a2 2 0 01-2 2h-6l-4 4v-4H6a2 2 0 01-2-2V5z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 6.5l.9 1.9 2.1.3-1.5 1.5.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.5 2.1-.3z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>'
    +'Pedidos do Saga IA<span class="nav-badge-chat nav-badge-dia" id="navBadgePedidosClaude" style="display:none" title="Pedidos do Saga IA em aberto"></span></div>'
    // T115 (24/12/2026, Dr. Victor; bloco 648): chat de IA dentro do SAGA, só quem tem saga_ia.usar
    +'<div class="nav-item" data-tela="saga_ia" onclick="sagaIrPara(\'saga_ia.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M18.5 15l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>'
    +'Saga IA</div>'
    // Escritório de agentes (19/11, blocos 258-262): o que os agentes entregaram para o Dr. Victor e a Hevelyn aprovarem
    +'<div class="nav-item" data-tela="agentes_aprovar" onclick="sagaIrPara(\'agentes_aprovar.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="16" height="16" rx="3" stroke="currentColor" stroke-width="1.5"/><path d="M8.5 12.3l2.4 2.4 4.8-5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    +'Para aprovar<span class="nav-badge-chat nav-badge-dia" id="navBadgeParaAprovar" style="display:none" title="Entregas dos agentes esperando aprovação"></span></div>'
    +'<div class="nav-item" data-tela="notas" onclick="sagaIrPara(\'notas.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M5 4h14a1 1 0 011 1v9l-6 6H5a1 1 0 01-1-1V5a1 1 0 011-1z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M14 20v-5a1 1 0 011-1h5M8 9h8M8 13h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    +'Notas<span class="nav-badge-chat nav-badge-dia" id="navBadgeNotas" style="display:none" title="Notas compartilhadas com você ainda não abertas"></span></div>'
    +'<div class="nav-item" data-tela="minha_parte" id="navMinhaParte"'+(tenhoParteGuardado()?'':' hidden')+' onclick="sagaIrPara(\'financeiro.html?minha=1\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.5"/><path d="M14.5 9.5c-.4-.9-1.4-1.5-2.5-1.5-1.4 0-2.5.8-2.5 2s1.1 1.6 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-1.1 0-2.1-.6-2.5-1.5M12 6.5V8m0 8v1.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'
    +'Meus honorários</div>'
    +'</div><div class="nav-section" data-grupo="processos" role="button" tabindex="0" aria-expanded="true">Processos</div><div class="nav-grupo" data-grupo="processos">'
    +'<div class="nav-item" data-tela="processos_juridico" onclick="sagaIrPara(\'lista_processos_padrao_metalico.html?fase=juridico\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M12 3v18M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0zM8 21h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    +'Jurídico</div>'
    +'<div class="nav-item" data-tela="processos_captacao" onclick="sagaIrPara(\'lista_processos_padrao_metalico.html?fase=captacao\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><circle cx="9" cy="8" r="3.5" stroke="currentColor" stroke-width="1.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M17 8v6M14 11h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'
    +'Captação</div>'
    +'<div class="nav-item" data-tela="precatorios" onclick="sagaIrPara(\'precatorios.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M3 10h18M7 15h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'
    +'Precatórios e RPV</div>'
    +'<div class="nav-item" data-tela="clientes_perfil" onclick="sagaIrPara(\'clientes_perfil.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><circle cx="10" cy="8" r="3.5" stroke="currentColor" stroke-width="1.5"/><path d="M3.5 20a6.5 6.5 0 0 1 10.5-5.1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="17.5" cy="16.5" r="3" stroke="currentColor" stroke-width="1.5"/><path d="M19.7 18.7L22 21" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'
    +'Clientes por perfil</div>'
    +'<div class="nav-item" data-tela="teses" onclick="sagaIrPara(\'teses.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M4 5a2 2 0 012-2h11v16H6a2 2 0 00-2 2V5z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M4 19a2 2 0 012-2h11M8 7h6M8 11h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'
    +'Teses e oportunidades<span class="nav-badge-chat nav-badge-dia" id="navBadgeTeses" style="display:none" title="Atualizações de tese e achados do radar não vistos"></span></div>'
    // T192 (17/11, Dr. Victor): relatórios dos processos para os clientes (tela feita por outra conversa)
    // tela relatorios_clientes.html publicada em 17/11 (blocos 244 e 245)
    +'<div class="nav-item" data-tela="relatorios_clientes" onclick="sagaIrPara(\'relatorios_clientes.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M14 3v5h5M9 17v-3M12 17v-5M15 17v-2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'
    +'Relatórios<span class="nav-badge-chat nav-badge-dia" id="navBadgeRelatorios" style="display:none" title="Pedidos de relatório para você preparar"></span></div>'
    // 17/11 (Dr. Victor, ideia do ADVBOX): parceiros (ANCREF, Sarmento) e quem indica clientes, pela Origem do cliente
    +'<div class="nav-item" data-tela="parceiros" onclick="sagaIrPara(\'parceiros.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M3 12l4-4 4 3 3-2 7 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 8l-4 4 5 5 2-1M21 14l-5 4-3-1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    +'Parceiros</div>'
    +'<div class="nav-item" data-tela="buscas" onclick="sagaIrPara(\'pedidos_busca.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" stroke-width="1.5"/><path d="M15.4 15.4L21 21" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="10.5" cy="9" r="2" stroke="currentColor" stroke-width="1.3"/><path d="M7.2 14a3.6 3.6 0 0 1 6.6 0" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>'
    +'Pedidos de busca<span class="nav-badge-chat nav-badge-dia" id="navBadgeBuscas" style="display:none" title="Pedidos de busca a fazer"></span></div>'
    // 20/11 (Dr. Victor; blocos 290-292): fila dos autos que faltam para as agentes conhecerem o processo
    +'<div class="nav-item" data-tela="autos_baixar" onclick="sagaIrPara(\'autos_baixar.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M12 4v10M8 10l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 15v3a2 2 0 002 2h12a2 2 0 002-2v-3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'
    +'Autos para baixar</div>'
    +'<div class="nav-item" data-tela="cartas" onclick="sagaIrPara(\'cartas.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M3.5 6.5l8.5 6 8.5-6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    +'Cartas</div>'
    +'<div class="nav-item" data-tela="disparos" onclick="sagaIrPara(\'disparos_email.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M3 11l18-8-6 18-3-8-9-2z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 13l9-10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'
    +'Disparos de e-mail</div>'
    +'</div><div class="nav-section" data-grupo="gestao" role="button" tabindex="0" aria-expanded="true">Gestão</div><div class="nav-grupo" data-grupo="gestao">'
    +'<div class="nav-item" data-tela="financeiro" onclick="sagaIrPara(\'financeiro.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'
    +'Financeiro</div>'
    +'<div class="nav-item" data-tela="marketing" onclick="sagaIrPara(\'marketing_campanhas_padrao_metalico.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M3 11l18-8v18l-18-8v-2z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M7 15v4a2 2 0 002 2h2" stroke="currentColor" stroke-width="1.5"/></svg>'
    +'Marketing</div>'
    +'<div class="nav-item" data-tela="colaboradores" onclick="sagaIrPara(\'gestao_colaboradores_padrao_metalico.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke="currentColor" stroke-width="1.5"/><circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="1.5"/></svg>'
    +'Colaboradores</div>'
    // 17/11 (Dr. Victor, ideia do ADVBOX): Modelos. 19/11 (T194): a Biblioteca foi JUNTADA em Modelos (uma tela só,
    // com Petições e timbrados + os Arquivos da antiga Biblioteca); o item Biblioteca fica escondido (hidden), nada se perdeu.
    +'<div class="nav-item" data-tela="modelos" onclick="sagaIrPara(\'biblioteca_padrao_metalico_FINAL.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><rect x="5" y="3" width="14" height="18" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M8 8h8M8 12h8M8 16h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M5 6h14" stroke="currentColor" stroke-width="1.5"/></svg>'
    +'Modelos</div>'
    // 25/12/2026 (Dr. Victor, T37, bloco 687): quadro de fluxogramas (caixas, decisões e setas), aberto para todos (o banco mostra só os publicados)
    +'<div class="nav-item" data-tela="fluxogramas" onclick="sagaIrPara(\'fluxogramas.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><rect x="8" y="2.5" width="8" height="5" rx="1.2" stroke="currentColor" stroke-width="1.5"/><path d="M12 7.5v3M12 10.5l4 3.5-4 3.5-4-3.5z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><rect x="2.5" y="17.5" width="6" height="4" rx="1" stroke="currentColor" stroke-width="1.5"/><path d="M8 14H5.5v3.5M16 14h2.5v3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><rect x="15.5" y="17.5" width="6" height="4" rx="1" stroke="currentColor" stroke-width="1.5"/></svg>'
    +'Fluxogramas</div>'
    // 23/11 (Dr. Victor): Planilhas fica só como pasta dentro de Modelos (o item do menu lateral saiu no mesmo dia)
    +'<div class="nav-item" data-tela="biblioteca" hidden onclick="sagaIrPara(\'biblioteca_padrao_metalico_FINAL.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M4 4v16a1 1 0 001 1h14a1 1 0 001-1V4a1 1 0 00-1-1h-4a2 2 0 00-2 2v16" stroke="currentColor" stroke-width="1.5"/><path d="M8 3v16" stroke="currentColor" stroke-width="1.5"/></svg>'
    +'Biblioteca</div>'
    // T168 (13/11, Dr. Victor): juntar, separar, girar, comprimir PDFs sem o arquivo sair do computador (LGPD)
    +'<div class="nav-item" data-tela="editor_pdf" onclick="sagaIrPara(\'editor_pdf.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M14 3v5h5M9 13.5l2 2 4-4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    +'Editor de PDF</div>'
    +'</div><div class="nav-section" data-grupo="comunicacao" role="button" tabindex="0" aria-expanded="true">Comunicação</div><div class="nav-grupo" data-grupo="comunicacao">'
    +'<div class="nav-item" data-tela="chat" onclick="sagaIrPara(\'chat_interno_padrao_metalico.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="currentColor" stroke-width="1.5"/></svg>'
    +'Chat<span class="nav-badge-mencao" id="navBadgeMencao" style="display:none" title="Alguém marcou você no chat">@</span><span class="nav-badge-chat nav-badge-dia" id="navBadgeChat" style="display:none"></span></div>'
    // 09/12 (Dr. Victor, bloco 595): painel SÓ LEITURA das conversas dos números de trabalho (WhatsApp Business, coexistência)
    +'<div class="nav-item" data-tela="whatsapp_equipe" onclick="sagaIrPara(\'whatsapp_equipe.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M4.5 19.5l1.1-3.6A8 8 0 1112 20a8 8 0 01-3.9-1z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M9 9.5c0 2.6 2.4 5 5 5l1-1.3-1.8-1-.8.7c-.9-.4-1.9-1.3-2.3-2.3l.7-.8-1-1.8z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>'
    +'WhatsApp da equipe</div>'
    +'<div class="nav-item" data-tela="premios" onclick="sagaIrPara(\'premios.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M8 4h8v5a4 4 0 01-8 0V4z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M8.5 20h7M9.5 17h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'
    +'Normas e prêmio</div>'
    +'<div class="nav-item" data-tela="treinamentos" onclick="sagaIrPara(\'treinamentos.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M2 8l10-5 10 5-10 5-10-5z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M6 10v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" stroke="currentColor" stroke-width="1.5"/></svg>'
    +'Treinamentos</div>'
    +'<div class="nav-item" data-tela="manual" onclick="sagaIrPara(\'manual.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5v-15z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M4 20.5A2.5 2.5 0 016.5 18H20v3H6.5A2.5 2.5 0 014 20.5zM9 7.5h7M9 11h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    +'Manual</div>'
    +'<div class="nav-item" data-tela="sugestoes" onclick="sagaIrPara(\'sugestoes.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    +'Sugestões<span class="nav-badge-chat nav-badge-dia" id="navBadgeSugestoes" style="display:none" title="Sugestões novas para analisar"></span></div>'
    +'<div class="nav-item" data-tela="atualizacoes" onclick="sagaIrPara(\'atualizacoes.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'
    +'Atualizações</div>'
    +'</div><div class="nav-section" data-grupo="admin" role="button" tabindex="0" aria-expanded="true">Administração</div><div class="nav-grupo" data-grupo="admin">'
    +'<div class="nav-item sem-permissao" data-tela="atividades" onclick="sagaIrPara(\'registro_atividades.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M8 6h12M8 12h12M8 18h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="4" cy="6" r="1.2" fill="currentColor"/><circle cx="4" cy="12" r="1.2" fill="currentColor"/><circle cx="4" cy="18" r="1.2" fill="currentColor"/></svg>'
    +'Registro de atividades</div>'
    +'<div class="nav-item sem-permissao" data-tela="obsidian" onclick="sagaIrPara(\'ponte_obsidian.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M5 4h10l4 4v12H5z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 11h8M8 15h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'
    +'Fichas do agente</div>'
    +'<div class="nav-item sem-permissao" data-tela="permissoes" onclick="sagaIrPara(\'painel_admin_permissoes.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M12 2l8 4v6c0 5-3.4 8.7-8 10-4.6-1.3-8-5-8-10V6l8-4z" stroke="currentColor" stroke-width="1.5"/><path d="M9 12l2 2 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    +'Permissões</div>'
    // 15/12/2026 (Dr. Victor, desenho aprovado em 11/12; bloco 625): continuidade do desenvolvimento, só o administrador geral
    +'<div class="nav-item sem-permissao" data-tela="desenvolvimento" onclick="sagaIrPara(\'desenvolvimento.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    +'Desenvolvimento</div>'
    // 25/12/2026 (auditoria de LGPD, etapa 7; bloco 681): pedidos do titular dos dados (LGPD), só o administrador geral
    +'<div class="nav-item sem-permissao" data-tela="pedidos_titular" onclick="sagaIrPara(\'pedidos_titular.html\')">'
    +'<svg class="nav-icon" viewBox="0 0 24 24" fill="none"><path d="M12 3l7 3v5c0 4.4-3 8.2-7 9.5-4-1.3-7-5.1-7-9.5V6l7-3z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="12" cy="10" r="2.2" stroke="currentColor" stroke-width="1.5"/><path d="M8.5 16c.7-1.7 2-2.6 3.5-2.6s2.8.9 3.5 2.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'
    +'Pedidos do titular</div>'
    +'</div>';
  // 25/12/2026: nome de cada item e de cada grupo num <span> próprio, para sumir e voltar com fade + deslize ao recolher o menu
  SIDEBAR_HTML=SIDEBAR_HTML.replace(/<\/svg>([^<]+)/g,'</svg><span class="nav-rot">$1</span>').replace(/(<div class="nav-section"[^>]*>)([^<]+)/g,'$1<span class="nav-sec-rot">$2</span>');

  // Monograma VMM (marcas/vmm/vmm-preto.svg): um caminho só, pintado com currentColor; metalizado pelo degradê #vmmMetal (saga_tema.css, bloco LOGO VMM)
  var SAGA_VMM_D='M0 9557 l0 -43 83 -12 c54 -9 189 -12 402 -12 l319 2 47 -49 c44 -47 53 -65 73 -154 3 -15 21 -45 40 -68 29 -35 35 -51 41 -108 9 -94 22 -138 49 -170 36 -44 44 -63 55 -144 12 -88 22 -118 55 -162 30 -41 34 -55 47 -141 7 -50 21 -91 49 -143 28 -50 43 -92 49 -139 7 -44 24 -96 50 -148 22 -45 45 -110 51 -146 6 -36 29 -101 50 -145 21 -44 44 -109 50 -145 6 -36 27 -96 45 -135 19 -38 44 -110 55 -158 11 -49 32 -108 46 -132 13 -24 36 -90 50 -147 20 -80 32 -110 55 -134 23 -23 32 -46 40 -95 21 -134 29 -159 63 -203 27 -35 36 -59 41 -103 10 -95 26 -153 50 -181 35 -43 43 -63 54 -147 7 -51 21 -95 38 -124 47 -84 52 -95 63 -166 6 -46 24 -96 49 -145 23 -46 43 -102 50 -145 7 -41 29 -104 51 -150 22 -44 44 -109 50 -145 6 -36 29 -101 50 -145 21 -44 44 -109 50 -144 6 -36 24 -90 39 -120 33 -65 57 -138 66 -199 4 -26 18 -57 35 -75 40 -47 48 -66 55 -137 10 -97 23 -137 56 -174 29 -33 40 -70 54 -188 3 -25 17 -61 30 -80 45 -62 54 -85 64 -168 9 -69 18 -95 51 -150 32 -53 42 -81 50 -141 11 -87 21 -118 54 -162 25 -33 40 -79 51 -159 3 -26 24 -80 45 -121 25 -47 43 -98 50 -141 6 -40 25 -97 46 -138 20 -39 42 -103 50 -142 8 -39 32 -109 54 -156 21 -47 44 -114 50 -149 6 -35 27 -94 46 -131 19 -38 43 -108 54 -155 15 -70 25 -94 50 -120 28 -28 34 -44 42 -112 16 -119 25 -148 62 -192 29 -34 35 -51 44 -124 12 -90 26 -130 66 -185 16 -21 27 -53 31 -90 10 -89 24 -134 54 -177 35 -51 39 -63 51 -147 6 -38 19 -86 29 -106 10 -20 28 -55 40 -77 11 -22 25 -71 31 -110 7 -46 23 -96 49 -146 22 -43 45 -104 51 -140 6 -35 26 -96 45 -134 18 -39 38 -91 45 -115 15 -55 33 -77 85 -101 50 -23 106 -24 148 -2 40 20 53 37 68 91 6 23 25 59 40 79 31 38 49 89 49 138 1 60 21 120 52 152 23 24 35 51 49 113 11 44 35 111 53 148 19 37 40 96 46 132 7 40 27 92 51 136 28 51 41 91 49 143 10 75 27 118 54 141 20 16 43 95 51 179 6 53 13 70 41 101 24 26 38 56 49 101 23 100 43 158 65 194 11 19 27 69 36 112 10 55 23 88 43 113 43 54 50 72 56 146 9 103 13 115 50 148 30 28 37 44 55 131 15 71 30 112 51 142 18 25 34 66 41 100 17 94 38 155 64 186 27 32 30 43 44 141 7 54 17 81 45 122 40 57 54 104 55 172 0 50 11 75 51 117 32 34 48 94 49 179 0 56 2 61 41 99 38 35 43 47 59 125 20 97 30 122 65 170 15 21 26 53 30 90 9 79 20 110 60 171 24 38 36 70 40 110 10 94 15 108 50 154 37 49 54 105 55 180 0 57 11 80 56 123 19 17 34 41 34 53 0 52 33 163 62 206 21 32 36 74 49 136 10 50 27 104 38 122 44 69 50 85 60 161 9 63 18 88 45 125 40 55 44 67 55 166 8 69 13 81 45 114 28 29 38 50 50 106 19 90 40 147 65 182 12 15 28 62 35 103 18 92 30 124 62 171 21 31 52 149 54 205 0 7 15 34 34 61 38 55 56 109 56 166 0 44 20 96 44 116 32 26 47 71 55 163 8 87 10 92 44 124 39 37 38 35 62 145 8 42 28 96 43 120 37 58 39 64 52 161 16 123 26 146 68 166 26 12 44 31 62 66 14 27 30 51 36 53 41 14 49 -106 14 -202 l-22 -60 1 -3719 c1 -2805 4 -3728 13 -3757 11 -37 10 -41 -17 -69 -59 -61 -62 -62 -444 -59 -191 1 -352 -1 -359 -5 -14 -8 -16 -52 -3 -60 5 -4 405 -8 888 -11 928 -6 923 -6 931 39 2 10 -1 23 -7 29 -7 7 -137 10 -408 8 l-398 -2 -34 23 c-57 38 -73 67 -61 108 15 54 14 7698 -2 7806 -13 89 0 263 27 379 8 33 17 89 20 125 4 36 13 84 21 108 26 72 73 51 140 -63 39 -67 42 -76 54 -153 7 -42 24 -90 45 -128 19 -34 43 -99 54 -145 11 -46 33 -109 50 -139 17 -31 39 -93 50 -139 10 -46 29 -95 40 -110 44 -55 50 -68 60 -145 8 -52 20 -96 38 -125 47 -83 52 -95 63 -165 7 -44 25 -96 51 -145 22 -43 44 -103 50 -139 9 -50 18 -71 44 -96 38 -38 41 -45 54 -149 11 -78 21 -103 66 -165 15 -21 26 -54 30 -90 9 -79 22 -118 61 -182 22 -37 37 -77 44 -124 7 -45 23 -91 45 -130 19 -34 43 -99 53 -144 13 -56 28 -92 45 -110 36 -39 46 -63 53 -128 7 -73 30 -148 50 -165 27 -22 44 -66 54 -140 8 -52 21 -92 49 -143 24 -43 44 -96 51 -136 6 -36 25 -89 42 -119 16 -30 41 -97 54 -149 18 -74 30 -102 53 -126 23 -24 34 -47 41 -91 25 -138 33 -167 54 -193 36 -42 44 -64 56 -138 7 -44 23 -91 45 -130 19 -34 43 -99 54 -145 11 -46 34 -109 50 -140 17 -30 37 -86 46 -125 23 -99 23 -100 60 -144 27 -32 35 -52 40 -98 9 -86 23 -133 56 -180 21 -28 35 -67 46 -120 8 -42 33 -113 54 -157 21 -44 44 -107 50 -140 6 -33 24 -83 40 -111 16 -28 40 -95 55 -148 18 -69 35 -111 59 -142 25 -33 35 -57 40 -101 9 -80 22 -119 61 -183 22 -37 37 -77 44 -123 6 -42 25 -96 50 -145 21 -42 44 -106 50 -141 6 -36 27 -95 45 -131 19 -37 43 -102 53 -144 11 -42 28 -88 39 -103 45 -63 51 -79 62 -151 8 -54 22 -95 50 -146 24 -44 44 -96 51 -136 6 -36 27 -95 46 -132 18 -37 42 -104 53 -148 14 -63 26 -89 50 -114 23 -24 33 -47 41 -91 23 -131 31 -160 54 -189 37 -49 44 -69 56 -142 7 -40 23 -90 40 -120 16 -28 36 -78 46 -110 9 -33 21 -65 26 -71 18 -23 57 -14 97 23 45 40 56 67 71 173 6 41 19 89 30 105 48 77 61 111 71 189 6 52 17 92 29 110 11 15 29 39 40 55 13 18 24 56 30 112 14 109 15 112 55 160 21 25 36 56 40 82 10 64 34 138 62 186 13 23 31 75 39 115 8 40 32 110 54 155 23 48 44 112 50 150 7 44 24 91 50 138 35 63 59 150 60 221 0 7 14 28 30 47 37 42 54 82 70 168 7 41 24 86 42 115 17 27 36 76 44 117 21 100 33 137 59 171 24 33 45 94 45 135 0 43 18 93 54 149 21 33 38 72 41 100 3 25 8 63 11 83 3 20 21 56 40 81 35 44 43 75 59 209 5 34 14 56 34 75 42 43 51 65 57 150 7 101 19 138 50 158 34 22 45 55 53 163 8 93 8 94 48 131 34 31 42 46 48 87 11 81 35 155 61 190 17 22 30 59 40 114 13 80 34 134 73 195 11 17 24 65 30 110 9 65 18 90 47 132 35 50 39 67 60 219 2 17 20 49 39 71 37 44 54 99 55 178 0 50 28 115 50 115 21 0 42 65 47 153 l6 92 43 42 c35 35 43 50 49 95 10 81 32 150 59 187 14 19 30 59 36 90 26 128 32 148 61 189 23 32 34 63 44 125 16 99 20 109 61 169 25 38 34 62 39 115 9 89 20 125 50 153 31 29 42 65 54 169 8 76 12 86 45 120 39 40 56 99 56 198 0 50 3 56 44 96 37 37 45 50 51 97 11 88 25 131 60 190 18 30 36 75 40 100 10 69 24 111 57 162 21 33 33 72 44 135 11 70 21 98 49 139 30 43 37 65 49 148 9 71 19 105 35 124 38 48 59 105 66 187 8 87 15 106 52 146 15 16 30 52 39 91 16 71 48 132 67 125 7 -2 22 -21 34 -43 19 -32 23 -55 23 -124 0 -47 -5 -101 -10 -120 -15 -50 -16 -8444 -1 -8483 17 -44 13 -73 -13 -104 l-24 -28 -446 -2 c-246 0 -453 -4 -461 -7 -16 -6 -19 -33 -6 -54 6 -11 101 -13 477 -13 1433 -1 1900 -2 2283 -8 282 -4 432 -3 445 4 23 12 33 52 18 67 -7 7 -155 10 -413 10 l-402 -1 -28 29 -29 28 -2 4319 c-2 2375 -3 4348 -2 4384 0 74 21 119 54 119 27 0 58 -53 65 -110 14 -113 26 -157 56 -199 21 -30 36 -69 46 -120 9 -42 33 -112 54 -156 22 -44 44 -107 50 -140 6 -33 24 -83 40 -111 16 -28 40 -95 55 -148 18 -69 35 -111 59 -142 25 -33 35 -57 40 -101 9 -80 22 -119 61 -183 22 -37 37 -77 44 -123 6 -42 25 -96 50 -145 21 -42 44 -106 51 -141 8 -43 21 -74 39 -95 41 -47 48 -66 59 -154 10 -82 20 -107 66 -170 15 -21 26 -54 30 -90 10 -86 21 -120 59 -181 22 -36 38 -80 46 -121 6 -36 27 -95 46 -132 18 -37 42 -104 53 -148 14 -61 26 -90 49 -113 34 -37 38 -47 52 -145 9 -68 24 -104 70 -177 10 -16 24 -61 30 -100 6 -38 17 -81 24 -95 51 -98 65 -133 79 -197 9 -39 30 -96 46 -125 17 -29 37 -85 46 -123 23 -100 23 -101 60 -145 27 -32 35 -52 40 -98 9 -85 23 -133 54 -177 33 -46 38 -62 51 -142 5 -32 27 -93 50 -138 22 -44 45 -107 51 -139 6 -33 26 -89 44 -125 19 -37 43 -107 55 -155 16 -71 28 -97 54 -127 28 -30 36 -49 41 -96 10 -86 22 -126 51 -168 33 -50 44 -77 55 -148 5 -31 27 -92 49 -135 23 -45 44 -105 51 -144 8 -50 18 -74 35 -90 39 -36 52 -69 63 -156 10 -81 20 -108 65 -169 16 -21 27 -58 35 -109 8 -56 22 -96 50 -148 24 -44 44 -96 51 -136 6 -36 27 -95 46 -132 18 -37 42 -104 53 -148 14 -63 26 -89 50 -114 23 -24 33 -47 41 -91 24 -133 31 -157 64 -205 23 -33 37 -67 41 -98 9 -74 24 -119 60 -185 19 -35 38 -90 45 -127 6 -36 28 -101 49 -145 21 -44 46 -111 55 -149 12 -49 27 -81 50 -106 29 -32 34 -47 44 -125 9 -65 19 -99 39 -132 48 -78 52 -87 63 -157 7 -44 25 -94 50 -142 21 -40 41 -95 45 -121 13 -98 15 -104 51 -119 36 -15 92 -18 111 -6 19 12 33 59 33 111 0 35 7 57 25 82 45 63 55 89 65 166 13 101 17 112 51 148 21 22 33 53 49 120 11 49 36 119 55 156 18 36 39 95 45 130 6 35 28 100 50 144 21 44 44 109 50 145 6 36 29 99 50 142 24 47 44 102 50 143 11 70 23 101 65 171 16 26 29 69 35 120 9 61 18 89 42 122 18 26 38 75 49 120 11 43 35 103 55 135 27 44 40 80 51 145 17 97 28 130 66 185 16 24 28 58 32 95 9 77 23 119 55 167 35 53 40 67 50 153 6 55 15 83 36 114 49 70 56 87 63 173 8 80 28 135 51 135 21 0 42 66 49 157 8 94 9 95 48 132 35 31 41 43 47 95 11 82 31 144 65 194 20 29 32 62 37 100 9 75 31 139 61 179 17 22 29 59 40 120 15 90 25 116 67 178 14 20 27 58 30 88 14 115 19 128 51 167 35 42 55 108 55 181 0 47 11 72 51 114 31 34 48 94 49 173 0 61 11 87 52 122 24 21 32 40 49 124 14 71 30 116 54 155 22 37 37 80 44 124 14 82 24 111 57 158 21 31 52 149 54 205 0 7 16 36 36 65 30 45 39 70 50 144 11 73 20 98 49 141 34 49 41 74 61 212 3 21 19 47 39 67 25 26 36 49 45 92 17 87 40 154 65 194 13 20 29 65 35 100 17 90 39 158 67 200 13 20 30 70 38 115 19 100 30 130 61 175 16 24 30 65 39 118 16 87 32 131 66 172 14 18 25 54 34 118 12 78 20 101 53 151 35 52 41 69 47 140 7 80 8 82 70 166 17 23 35 115 35 178 0 31 7 45 35 72 46 43 55 70 55 162 0 75 10 132 29 161 8 12 14 12 40 1 18 -7 38 -22 46 -34 13 -18 15 -577 15 -4403 l0 -4382 -22 -26 -23 -26 -435 -4 c-239 -3 -443 -8 -452 -11 -29 -9 -21 -22 30 -48 47 -24 58 -25 333 -31 184 -5 335 -3 429 4 92 8 401 11 850 11 1542 -3 1436 -5 1470 20 26 18 36 35 28 42 -2 1 -176 5 -386 8 l-384 5 -25 29 c-22 26 -24 35 -18 75 4 25 6 64 4 86 -2 22 -2 219 -1 438 1 218 2 532 2 697 -1 165 -1 974 -1 1798 -1 823 3 1594 8 1712 7 167 6 227 -4 268 -12 50 -13 845 -2 3372 0 124 -2 293 -5 375 -8 176 3 236 47 269 28 20 40 21 365 22 391 2 482 8 482 34 0 14 -13 18 -67 23 -38 4 -547 9 -1133 13 -1040 6 -1066 5 -1095 -13 -42 -28 -75 -98 -76 -164 0 -30 -3 -72 -7 -94 -6 -34 -12 -42 -42 -51 -46 -15 -61 -47 -67 -147 -6 -115 -9 -126 -48 -148 -29 -17 -35 -28 -45 -77 -24 -124 -33 -153 -62 -196 -20 -32 -34 -70 -44 -126 -14 -80 -30 -122 -66 -171 -12 -16 -25 -61 -34 -119 -11 -77 -19 -100 -44 -131 -39 -50 -47 -72 -56 -160 -7 -80 -24 -123 -53 -138 -27 -15 -41 -63 -48 -161 -6 -83 -7 -86 -45 -121 -31 -30 -40 -46 -49 -95 -14 -84 -39 -156 -60 -179 -23 -26 -35 -59 -44 -124 -8 -62 -26 -107 -61 -161 -17 -25 -31 -69 -41 -127 -11 -66 -24 -102 -50 -145 -28 -45 -38 -75 -48 -148 -12 -78 -20 -100 -55 -152 -22 -33 -40 -68 -40 -77 -1 -9 -5 -49 -9 -89 -7 -62 -14 -79 -39 -105 -43 -46 -51 -67 -57 -149 -9 -106 -12 -116 -50 -151 -30 -28 -37 -44 -56 -134 -16 -74 -31 -117 -54 -153 -19 -29 -36 -71 -39 -98 -11 -78 -34 -144 -65 -190 -20 -30 -32 -61 -36 -100 -9 -78 -23 -120 -56 -167 -27 -38 -40 -84 -54 -187 -4 -33 -16 -60 -40 -88 -34 -41 -55 -108 -55 -176 0 -44 -21 -93 -50 -119 -31 -28 -40 -56 -49 -159 -8 -83 -11 -92 -39 -117 -38 -34 -48 -53 -57 -109 -12 -79 -36 -152 -61 -186 -17 -22 -31 -63 -45 -131 -14 -73 -27 -109 -50 -143 -24 -33 -35 -66 -46 -129 -14 -80 -27 -114 -73 -186 -11 -17 -23 -63 -28 -106 -10 -75 -23 -111 -63 -160 -24 -30 -38 -86 -39 -147 0 -51 -21 -104 -47 -123 -32 -23 -44 -57 -50 -137 -6 -94 -17 -127 -54 -153 -21 -15 -29 -30 -34 -67 -10 -77 -30 -112 -63 -112 -46 0 -62 27 -72 126 -5 49 -10 91 -10 94 0 3 -18 29 -39 58 -31 41 -41 64 -46 110 -9 79 -22 118 -61 182 -20 34 -37 80 -44 120 -6 36 -27 95 -46 132 -18 37 -42 103 -53 147 -14 63 -26 89 -54 120 -30 34 -36 48 -42 108 -9 83 -26 133 -60 177 -16 21 -32 65 -44 122 -12 52 -34 116 -55 154 -20 38 -39 93 -46 132 -9 49 -19 74 -36 90 -37 34 -53 70 -60 135 -7 72 -30 148 -50 164 -26 22 -44 66 -53 135 -7 46 -23 93 -50 144 -22 43 -44 104 -51 140 -6 35 -27 95 -46 133 -19 37 -43 101 -53 141 -12 48 -30 88 -54 119 -28 36 -37 60 -42 104 -9 80 -22 119 -61 183 -20 34 -37 80 -44 120 -6 36 -27 95 -46 132 -18 37 -42 104 -53 148 -14 63 -26 89 -50 114 -23 24 -33 47 -41 91 -20 116 -31 150 -61 192 -20 29 -36 70 -49 130 -11 51 -34 115 -54 153 -20 39 -39 93 -47 134 -9 54 -18 75 -39 95 -40 37 -48 58 -59 149 -10 82 -20 107 -66 170 -13 19 -27 55 -30 80 -9 76 -25 124 -57 176 -18 29 -37 83 -48 136 -11 50 -32 112 -49 142 -17 30 -39 88 -49 129 -13 51 -31 90 -55 122 -28 36 -37 60 -42 104 -9 80 -22 119 -61 183 -20 34 -37 80 -44 120 -6 36 -27 95 -46 132 -18 37 -42 104 -53 148 -14 62 -26 89 -50 114 -30 31 -43 73 -56 178 -4 31 -18 65 -40 97 -32 46 -46 87 -60 171 -3 19 -23 70 -44 113 -22 42 -45 103 -51 134 -15 72 -50 109 -111 118 -24 3 -643 5 -1374 3 -1227 -3 -1333 -4 -1357 -20 -22 -14 -27 -28 -36 -98 -9 -75 -13 -85 -45 -114 -26 -23 -36 -43 -41 -76 -14 -85 -38 -155 -67 -192 -23 -28 -33 -57 -44 -119 -19 -107 -22 -116 -57 -165 -22 -31 -32 -62 -43 -129 -12 -72 -21 -98 -52 -142 -31 -46 -39 -67 -49 -144 -11 -80 -16 -94 -47 -128 -38 -43 -43 -56 -56 -181 -8 -76 -12 -88 -39 -110 -44 -37 -52 -60 -59 -167 l-6 -98 -40 -36 c-37 -34 -41 -43 -58 -135 -14 -75 -26 -109 -50 -142 -22 -31 -34 -64 -44 -120 -17 -93 -29 -127 -62 -170 -17 -23 -29 -57 -38 -115 -16 -99 -20 -109 -61 -169 -25 -38 -34 -62 -39 -115 -9 -89 -20 -125 -50 -153 -32 -30 -44 -70 -55 -172 -7 -74 -11 -85 -38 -108 -44 -37 -53 -62 -59 -163 l-6 -92 -43 -42 c-35 -35 -43 -50 -49 -95 -10 -82 -32 -149 -64 -196 -18 -26 -32 -62 -36 -95 -11 -83 -23 -120 -55 -169 -27 -41 -37 -76 -55 -190 -3 -20 -22 -60 -41 -88 -34 -49 -41 -75 -60 -207 -3 -18 -20 -53 -39 -78 -38 -49 -54 -103 -55 -180 0 -50 -28 -115 -50 -115 -21 0 -41 -65 -49 -157 -8 -95 -8 -95 -49 -132 -33 -30 -41 -46 -47 -87 -12 -88 -33 -154 -59 -188 -24 -32 -31 -54 -56 -178 -6 -31 -23 -74 -39 -95 -35 -49 -39 -61 -51 -147 -8 -55 -18 -83 -45 -122 -34 -49 -47 -94 -60 -206 -5 -34 -15 -55 -40 -82 -36 -39 -55 -101 -55 -184 0 -52 -20 -98 -51 -120 -30 -21 -40 -56 -49 -161 -7 -93 -8 -95 -43 -125 -45 -38 -57 -76 -57 -182 0 -66 -3 -84 -18 -97 -42 -38 -95 -2 -112 75 -6 29 -26 75 -45 103 -25 38 -36 68 -45 124 -11 73 -30 125 -69 186 -11 17 -24 59 -30 94 -6 36 -25 93 -46 132 -20 38 -44 104 -55 146 -10 42 -28 89 -40 103 -44 54 -49 68 -58 142 -7 53 -19 93 -37 125 -50 87 -56 101 -66 163 -5 34 -27 94 -49 138 -21 42 -44 106 -51 141 -8 43 -21 74 -39 95 -39 44 -48 66 -55 127 -10 83 -25 131 -49 164 -37 48 -45 68 -56 139 -7 43 -25 95 -50 144 -22 42 -45 104 -51 137 -6 33 -24 84 -40 113 -16 29 -41 96 -55 148 -18 67 -36 109 -59 139 -23 31 -35 59 -40 97 -11 86 -25 130 -61 188 -22 36 -37 77 -43 119 -6 37 -27 98 -50 145 -22 45 -47 112 -55 150 -12 51 -25 79 -50 107 -28 30 -35 48 -41 96 -9 85 -23 132 -57 181 -19 27 -35 70 -45 120 -9 42 -33 111 -54 152 -21 41 -43 102 -48 134 -6 33 -18 69 -26 80 -59 80 -64 90 -70 144 -8 81 -24 132 -49 167 -37 48 -45 68 -56 141 -7 44 -23 91 -46 131 -19 34 -41 95 -50 135 -9 40 -29 97 -45 126 -17 29 -41 96 -55 148 -18 66 -36 109 -58 139 -27 34 -36 59 -45 121 -8 57 -22 96 -51 148 -26 48 -42 94 -50 139 -6 40 -26 98 -49 145 -21 42 -46 108 -55 146 -12 50 -27 80 -51 107 -27 30 -35 48 -40 96 -9 85 -23 132 -57 181 -19 27 -35 70 -45 120 -9 42 -33 111 -54 152 -20 41 -40 91 -44 110 -7 38 -72 234 -86 262 -25 47 -24 47 -733 47 -596 -1 -670 1 -716 16 -27 9 -50 21 -50 26 0 5 -234 9 -580 9 l-580 0 0 -51 c0 -91 24 -104 139 -77 53 12 50 13 124 -54 1 -1 200 -4 442 -7 421 -6 441 -7 475 -27 33 -19 35 -23 34 -70 -1 -27 -7 -92 -13 -144 -10 -76 -10 -113 0 -183 17 -120 6 -298 -26 -440 -37 -160 -54 -218 -77 -255 -11 -19 -24 -65 -30 -109 -8 -72 -12 -80 -54 -125 -24 -26 -44 -53 -45 -60 0 -7 -4 -53 -8 -103 -8 -86 -9 -90 -44 -120 -33 -28 -38 -41 -58 -131 -22 -103 -37 -142 -63 -163 -8 -7 -20 -38 -26 -69 -27 -135 -33 -154 -62 -193 -27 -37 -38 -74 -53 -180 -3 -20 -16 -52 -30 -70 -44 -62 -55 -87 -60 -146 -11 -110 -16 -124 -50 -159 -19 -19 -37 -47 -41 -62 -28 -130 -46 -187 -68 -213 -15 -17 -29 -52 -35 -86 -16 -84 -38 -148 -71 -200 -19 -29 -31 -65 -35 -102 -9 -78 -23 -119 -57 -166 -27 -38 -35 -71 -54 -203 -3 -18 -18 -47 -33 -65 -44 -50 -51 -70 -60 -167 -8 -86 -10 -92 -48 -133 -31 -34 -42 -55 -47 -93 -11 -80 -34 -146 -65 -192 -20 -29 -32 -62 -37 -100 -8 -69 -31 -134 -67 -185 -16 -24 -28 -58 -32 -95 -10 -87 -20 -117 -54 -159 -32 -41 -50 -102 -51 -171 0 -47 -20 -94 -48 -114 -32 -23 -44 -57 -51 -154 l-7 -94 -41 -38 c-34 -32 -42 -46 -48 -88 -11 -79 -35 -157 -56 -180 -23 -25 -49 -103 -49 -148 0 -30 -31 -101 -70 -161 -12 -19 -23 -62 -29 -113 -7 -67 -14 -89 -37 -118 -46 -57 -54 -79 -60 -151 -8 -100 -12 -112 -49 -146 -30 -28 -37 -44 -55 -132 -15 -71 -30 -112 -51 -142 -16 -22 -34 -65 -40 -95 -20 -102 -31 -133 -61 -181 -23 -36 -32 -65 -39 -124 -6 -54 -14 -83 -28 -96 -42 -43 -101 10 -101 90 0 59 -25 152 -48 176 -32 36 -40 59 -51 145 -11 85 -26 126 -65 180 -16 22 -26 52 -30 95 -12 107 -27 156 -61 197 -28 34 -34 51 -40 107 -9 106 -24 155 -55 188 -34 36 -37 46 -49 155 -7 63 -19 104 -45 160 -20 41 -44 116 -55 165 -11 50 -33 119 -50 155 -17 36 -39 106 -50 155 -11 50 -35 123 -55 164 -19 40 -38 94 -41 120 -10 72 -32 144 -64 204 -16 31 -34 87 -41 128 -7 46 -27 105 -51 154 -25 53 -42 105 -50 155 -7 51 -23 99 -49 150 -25 50 -41 100 -49 150 -8 50 -25 102 -51 155 -27 55 -43 104 -50 154 -10 71 -27 117 -69 190 -11 18 -23 59 -26 90 -10 87 -24 132 -61 191 -26 43 -35 73 -43 137 -11 86 -25 126 -65 181 -16 22 -27 52 -31 90 -10 106 -24 150 -60 197 -19 26 -35 52 -35 59 0 40 -23 183 -32 200 -6 12 -23 35 -38 52 -23 27 -29 46 -39 134 -8 78 -20 122 -45 179 -37 84 -51 126 -61 186 -3 22 -21 72 -39 110 -19 39 -41 106 -50 150 -10 44 -33 114 -52 157 -19 42 -43 116 -53 165 -10 48 -34 122 -54 163 -19 41 -40 107 -46 145 -7 39 -30 108 -51 155 -23 49 -44 115 -50 155 -6 43 -26 103 -51 154 -26 55 -43 108 -49 155 -7 50 -22 94 -49 147 -28 53 -43 98 -50 148 -6 45 -19 88 -36 118 -24 41 -27 52 -21 105 9 72 21 108 38 108 7 0 26 -7 43 -16 26 -13 96 -15 535 -13 460 1 509 0 539 -16 29 -15 35 -15 48 -2 14 14 32 75 33 110 0 16 -36 17 -624 17 l-624 0 -15 -22 -14 -23 -788 1 -788 1 -18 22 c-17 21 -19 21 -458 21 l-441 0 0 -43z m7468 -439 c16 -41 11 -78 -15 -104 -16 -15 -18 -15 -35 6 -20 25 -23 74 -8 115 14 37 41 29 58 -17z';
  var SAGA_VMM_SVG='<svg class="vmm-mono" viewBox="0 0 2460 960" aria-hidden="true" focusable="false"><defs><linearGradient id="vmmMetal" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" class="vm1"/><stop offset=".42" class="vm2"/><stop offset=".55" class="vm3"/><stop offset="1" class="vm4"/></linearGradient></defs><path transform="matrix(.1 0 0 -.1 0 960)" d="'+SAGA_VMM_D+'"/></svg>';
  global.SAGA_VMM_SVG=SAGA_VMM_SVG;
  var TOPBAR_HTML=''
    +'<div class="top-left">'
    +'<button class="hamburger" id="hamburger" aria-label="Abrir navegacao" type="button"><span></span><span></span><span></span></button>'
    +'<div class="brand">'
    // LOGO VMM (24/12/2026, Dr. Victor): o monograma VMM do escritório, desenhado com a cor do tema (currentColor da .brand-name)
    +'<div class="brand-name">'+SAGA_VMM_SVG+'<span class="brand-txt">Victor Morais<b>ADVOCACIA</b></span></div>'
    +'</div>'
    +'</div>'
    +'<div class="top-center">'
    +'<label class="quick-search" aria-label="Busca global">'
    +'<svg width="13" height="13" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.7"/><path d="M16.5 16.5L20 20" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
    +'<input id="globalSearch" placeholder="Buscar cliente, CPF, processo, telefone, e-mail..." autocomplete="off">'
    +'<div class="popover global-search-pop" id="globalSearchPop"></div>'
    +'</label>'
    +'<button class="icon-btn busca-cel-fechar" id="buscaCelFechar" type="button" aria-label="Fechar a busca"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>'
    +'</div>'
    +'<div class="top-right">'
    // lupa do celular: abre a busca por cima da barra (a barra de busca fica escondida no celular)
    +'<button class="icon-btn busca-cel-btn" id="buscaCelBtn" type="button" aria-label="Buscar cliente, processo, telefone ou e-mail" title="Buscar"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.7"/><path d="M16.5 16.5L20 20" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button>'
    +'<div class="presence-wrap">'
    +'<button class="presence-btn" id="presenceBtn" type="button"><span class="dot online"></span><span id="onlineText">Carregando...</span></button>'
    +'<div class="popover" id="presencePop"></div>'
    +'</div>'
    +'<div class="notification-wrap">'
    +'<button class="icon-btn" id="notifBtn" type="button" aria-label="Notificações"><svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M18 16v-5a6 6 0 10-12 0v5l-2 3h16l-2-3z" stroke="var(--gold)" stroke-width="1.6"/><path d="M9 21a3 3 0 006 0" stroke="var(--gold)" stroke-width="1.6"/></svg><span class="notif-count" id="notifCount" style="display:none">0</span></button>'
    +'<div class="popover notification-pop" id="notifPop"></div>'
    +'</div>'
    // Saga IA ao lado (24/12/2026, bloco 652, T115 etapa 3): abre o chat num painel à direita (ligarPainelIA); só para quem
    // tem saga_ia.usar (pintarMenuPermissoes decide, com as permissões guardadas, antes do 1º desenho)
    +'<button class="icon-btn" id="iaBtn" type="button" hidden aria-expanded="false" aria-label="Abrir o Saga IA ao lado" title="Saga IA ao lado (Alt+I)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.5l1.7 4.6 4.6 1.7-4.6 1.7L12 16.1l-1.7-4.6-4.6-1.7 4.6-1.7L12 3.5z" stroke="var(--gold)" stroke-width="1.5" stroke-linejoin="round"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8z" stroke="var(--gold)" stroke-width="1.3" stroke-linejoin="round"/></svg></button>'
    // ajuda (21/11, ideia 8 do check-up): "?" abre o Manual na parte da tela aberta (ligarAjuda); Shift+? também
    +'<a class="icon-btn" id="ajudaBtn" href="manual.html" aria-label="Ajuda desta tela (Manual do SAGA)" title="Ajuda desta tela (Manual)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="var(--gold)" stroke-width="1.6"/><path d="M9.6 9.3a2.5 2.5 0 014.8.9c0 1.7-2.4 2.2-2.4 3.6" stroke="var(--gold)" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="17.2" r="1" fill="var(--gold)"/></svg></a>'
    // cadeado (17/11, Dr. Victor): travado, o voltar do mouse e a seta do navegador não saem da tela
    +'<button class="icon-btn" id="cadeadoBtn" type="button" aria-pressed="false" aria-label="Travar a tela contra voltar sem querer" title="Cadeado"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" stroke="var(--gold)" stroke-width="1.6"/><path class="cad-arco" d="M8 11V8a4 4 0 018 0v3" stroke="var(--gold)" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="16" r="1.3" fill="var(--gold)"/></svg></button>'
    +'<button class="icon-btn" id="privBtn" type="button" aria-label="Modo privacidade" title="Ocultar dados dos clientes (para gravar tela)"><svg class="olho-aberto" width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="var(--gold)" stroke-width="1.6"/><circle cx="12" cy="12" r="3" stroke="var(--gold)" stroke-width="1.6"/></svg><svg class="olho-fechado" width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M17.9 17.9A10.4 10.4 0 0112 20c-7 0-11-8-11-8a19 19 0 015.1-5.9M9.9 4.2A9.7 9.7 0 0112 4c7 0 11 8 11 8a19 19 0 01-2.2 3.2M14.1 14.1a3 3 0 11-4.2-4.2" stroke="var(--gold)" stroke-width="1.6" stroke-linecap="round"/><path d="M1 1l22 22" stroke="var(--gold)" stroke-width="1.6" stroke-linecap="round"/></svg></button>'
    +'<button class="icon-btn" id="refreshBtn" type="button" aria-label="Atualizar informações"><svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M21 12a9 9 0 11-3-6.7L21 8" stroke="var(--gold)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 3v5h-5" stroke="var(--gold)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'
    +'<button class="theme-toggle" id="themeToggle" type="button" aria-label="Alternar tema"><svg class="sun" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.7"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg><span class="knob"></span><svg class="moon" viewBox="0 0 24 24" fill="none"><path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg></button>'
    +'<div class="avatar-wrap" id="avatarWrap">'
    +'<div class="avatar" id="avatarTop" title="Menu do usuário">--</div>'
    +'<div class="popover avatar-pop" id="avatarPop" role="menu">'
    +'<div class="avatar-pop-info"><span class="avatar-pop-foto" id="avatarPopFoto" aria-hidden="true"></span>'
    +'<span class="avatar-pop-txt"><span class="avatar-pop-nome" id="avatarPopNome">--</span><span class="avatar-pop-email" id="avatarPopEmail"></span></span></div>'
    +'<div class="pop-title">Minha conta</div>'
    +'<a class="pop-row pop-row-link" href="configuracoes_padrao_metalico.html?aba=perfil" data-ir="configuracoes_padrao_metalico.html?aba=perfil"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="1.6"/><path d="M4 21a8 8 0 0116 0" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg><span>Meu perfil</span></a>'
    +'<a class="pop-row pop-row-link" href="configuracoes_padrao_metalico.html?aba=preferencias" data-ir="configuracoes_padrao_metalico.html?aba=preferencias"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="16" cy="6" r="2" stroke="currentColor" stroke-width="1.6"/><circle cx="10" cy="12" r="2" stroke="currentColor" stroke-width="1.6"/><circle cx="18" cy="18" r="2" stroke="currentColor" stroke-width="1.6"/></svg><span>Preferências</span></a>'
    +'<a class="pop-row pop-row-link" href="configuracoes_padrao_metalico.html?aba=seguranca" data-ir="configuracoes_padrao_metalico.html?aba=seguranca"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 12l2 2 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Segurança e aparelhos</span></a>'
    // "Efeitos de movimento" fica só em Configurações > Preferências (pedido do Dr. Victor, 08/11)
    // "Manual do SAGA" e "Sugerir uma melhoria" saíram daqui: já estão no menu lateral (pedido do Dr. Victor, 12/11)
    // POLIMENTO, rodada 2 (25/12/2026): no celular a barra fica só com busca, sino e foto (toque de 40 px); ajuda, atualizar, tema,
    // privacidade e cadeado vêm para cá (cada linha aciona o próprio botão da barra, que continua existindo escondido)
    +'<div class="pop-divisor pop-cel"></div><div class="pop-title pop-cel">Esta tela</div>'
    +'<div class="pop-row pop-cel" data-cel="ajudaBtn" role="menuitem" tabindex="0"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.6 9.3a2.5 2.5 0 014.8.9c0 1.7-2.4 2.2-2.4 3.6M12 17v.01" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Ajuda desta tela</span></div>'
    +'<div class="pop-row pop-cel" data-cel="refreshBtn" role="menuitem" tabindex="0"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M21 12a9 9 0 11-3-6.7L21 8M21 3v5h-5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Atualizar</span></div>'
    +'<div class="pop-row pop-cel" data-cel="themeToggle" role="menuitem" tabindex="0"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 019.5 4 8.5 8.5 0 1020 14.5z" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Modo claro ou escuro</span></div>'
    +'<div class="pop-row pop-cel" data-cel="privBtn" role="menuitem" tabindex="0"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Ocultar dados dos clientes</span></div>'
    +'<div class="pop-row pop-cel" data-cel="cadeadoBtn" role="menuitem" tabindex="0"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 11V8a4 4 0 018 0v3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Travar a tela</span></div>'
    +'<div class="pop-divisor"></div>'
    +'<div class="pop-row pop-row-sair" data-acao="sair" role="menuitem" tabindex="0"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Sair do sistema</span></div>'
    +'</div>'
    +'</div>'
    +'</div>';

  function esc(v){var d=document.createElement('div');d.textContent=v||'';return d.innerHTML.replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
  function iniciais(nome){return String(nome||'').trim().split(/\s+/).slice(0,2).map(function(p){return p[0]||'';}).join('').toUpperCase()||'--';}
  function formatarDataRel(iso){
    if(!iso)return '';
    var d=new Date(iso);
    var diff=(Date.now()-d.getTime())/1000;
    if(diff<60)return 'Agora';
    if(diff<3600)return Math.floor(diff/60)+' min';
    if(diff<86400)return Math.floor(diff/3600)+' h';
    return d.toLocaleDateString('pt-BR');
  }

  // Celular (25/12/2026): linhas do menu da foto que acionam os botões da barra (escondidos até 760 px)
  function rotulosCelular(){
    var t=function(id,txt){var s=document.querySelector('#avatarPop [data-cel="'+id+'"] span');if(s)s.textContent=txt;};
    var cad=document.getElementById('cadeadoBtn'),pri=document.getElementById('privBtn'),aj=document.getElementById('ajudaBtn');
    t('themeToggle',document.body.getAttribute('data-theme')==='light'?'Mudar para o modo escuro':'Mudar para o modo claro');
    t('privBtn',pri&&pri.classList.contains('ativo')?'Mostrar os dados dos clientes':'Ocultar os dados dos clientes');
    t('cadeadoBtn',cad&&cad.classList.contains('travado')?'Destravar a tela':'Travar a tela');
    var lc=document.querySelector('#avatarPop .pop-row[data-cel="cadeadoBtn"]');if(lc)lc.style.setProperty('display',cad&&!cad.hidden?'':'none',cad&&!cad.hidden?'':'important');
    var la=document.querySelector('#avatarPop .pop-row[data-cel="ajudaBtn"]');if(la)la.setAttribute('aria-disabled',String(!!(aj&&aj.classList.contains('na-propria-tela'))));
  }
  function ligarLinhasCelular(){
    document.querySelectorAll('#avatarPop .pop-row[data-cel]').forEach(function(l){
      if(l.dataset.ligado)return;l.dataset.ligado='true';
      var ir=function(e){e.preventDefault();e.stopPropagation();if(l.getAttribute('aria-disabled')==='true')return;fecharTodosPopovers();var b=document.getElementById(l.dataset.cel);if(b)b.click();};
      l.addEventListener('click',ir);
      l.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' ')ir(e);});
    });
  }
  // Gráficos que correm para o lado no celular (25/12/2026): pontinhos embaixo mostram que há mais e qual está à vista
  function ligarPontinhos(){
    var mq=global.matchMedia&&global.matchMedia('(max-width:760px),(pointer:coarse) and (max-height:500px)');if(!mq||!document.body||!global.MutationObserver)return;
    var espera=0;
    function um(g){
      var p=g._sagaPontos,cs=mq.matches&&!g.hidden?[].filter.call(g.children,function(c){return c.offsetWidth>0;}):[];
      if(cs.length<2||g.scrollWidth<=g.clientWidth+8){if(p)p.remove();g._sagaPontos=null;return;}
      if(!p||!p.isConnected){p=document.createElement('div');p.className='saga-pontos';p.setAttribute('aria-hidden','true');g._sagaPontos=p;g.insertAdjacentElement('afterend',p);}
      while(p.children.length>cs.length)p.lastChild.remove();while(p.children.length<cs.length)p.appendChild(document.createElement('i'));
      if(!g._sagaPontosLig){g._sagaPontosLig=true;g.addEventListener('scroll',function(){if(g._sagaPontos)acende(g);},{passive:true});}
      acende(g);
    }
    function acende(g){
      var p=g._sagaPontos,cs=[].filter.call(g.children,function(c){return c.offsetWidth>0;}),x=g.getBoundingClientRect().left,k=0,m=1e9;
      if(g.scrollLeft+g.clientWidth>=g.scrollWidth-4)k=cs.length-1;
      else cs.forEach(function(c,i){var d=Math.abs(c.getBoundingClientRect().left-x);if(d<m){m=d;k=i;}});
      [].forEach.call(p.children,function(i,n){var v=n===k?'agora':'';if(i.className!==v)i.className=v;});
    }
    function todos(){espera=0;document.querySelectorAll('.sr-graficos,.pr-graficos').forEach(um);}
    function pede(){if(!espera&&(mq.matches||document.querySelector('.saga-pontos')))espera=setTimeout(todos,250);}
    new MutationObserver(pede).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
    global.addEventListener('resize',pede);pede();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ligarPontinhos);else ligarPontinhos();

  function fecharTodosPopovers(){
    document.querySelectorAll('.popover').forEach(function(p){p.classList.remove('open');});
  }

  // Janelas (modais): clicar no fundo escuro ou apertar Esc fecha a janela,
  // como o X. Usa o proprio botao de fechar da janela, para manter a limpeza
  // que cada tela faz ao fechar. Ligado ao carregar o arquivo, em todas as telas.
  var SELETOR_JANELAS='[class*="modal"][class*="overlay"],.visualizador-overlay,.painel-dia-overlay,.seletor-rapido-overlay';
  var SELETOR_BOTAO_FECHAR='.modal-close,[data-close-modal],[data-close],[aria-label^="Fechar"],[title^="Fechar"]';
  function janelaVisivel(el){
    if(!el.getClientRects().length)return false;
    var cs=getComputedStyle(el);
    return cs.display!=='none'&&cs.visibility!=='hidden'&&parseFloat(cs.opacity||'1')>0.05;
  }
  function janelaDoTopo(){
    var abertas=Array.prototype.filter.call(document.querySelectorAll(SELETOR_JANELAS),janelaVisivel);
    if(!abertas.length)return null;
    abertas.sort(function(a,b){return (parseInt(getComputedStyle(a).zIndex,10)||0)-(parseInt(getComputedStyle(b).zIndex,10)||0);});
    return abertas[abertas.length-1];
  }
  function fecharJanela(ov){
    var btn=ov.querySelector(SELETOR_BOTAO_FECHAR);
    if(!btn){
      btn=Array.prototype.find.call(ov.querySelectorAll('button'),function(b){
        var t=(b.textContent||'').trim();
        return t==='✕'||t==='×'||t==='Cancelar'||t==='Fechar';
      });
    }
    if(btn){btn.click();return;}
    ov.classList.remove('open','aberto','show','ativo');
    if(ov.style.display&&ov.style.display!=='none')ov.style.display='none';
  }
  function ligarFechamentoJanelas(){
    var inicioNoFundo=null;
    // So fecha quando o clique comeca e termina no fundo: arrastar para
    // selecionar um texto e soltar fora da janela nao fecha nada.
    document.addEventListener('mousedown',function(e){
      inicioNoFundo=(e.target.matches&&e.target.matches(SELETOR_JANELAS))?e.target:null;
    },true);
    document.addEventListener('click',function(e){
      var ov=e.target;
      if(!ov.matches||!ov.matches(SELETOR_JANELAS)||ov!==inicioNoFundo)return;
      inicioNoFundo=null;
      fecharJanela(ov);
    });
    document.addEventListener('keydown',function(e){
      if(e.key!=='Escape'||e.defaultPrevented)return;
      var ov=janelaDoTopo();
      if(ov){e.preventDefault();fecharJanela(ov);}
    });
  }
  ligarFechamentoJanelas();

  function ligarTema(){
    var btn=document.getElementById('themeToggle');
    if(!btn||btn.dataset.ligado)return;
    btn.dataset.ligado='true';
    btn.addEventListener('click',function(){
      var atual=document.body.getAttribute('data-theme');
      var novo=atual==='dark'?'light':'dark';
      function aplicar(){
        document.body.setAttribute('data-theme',novo);
        try{localStorage.setItem('saga-tema',novo);}catch(e){}
        // 09/11: o fundo da página (atrás de tudo) acompanha o claro/escuro na hora
        try{var corA=document.documentElement.getAttribute('data-cor')||'azul';document.documentElement.style.background=global.sagaFundoCor(corA,novo==='light');document.documentElement.style.setProperty('--vd-fundo-html',document.documentElement.style.background);document.documentElement.style.colorScheme=novo==='light'?'light':'dark';}catch(e){}
      }
      trocarTemaComLuz(btn,novo,aplicar);
      setTimeout(function(){global.sagaTituloTema&&global.sagaTituloTema();},700);
    });
  }

  // Modo claro: a luz sai do botao do sol e se espalha em circulo pela tela.
  // Modo escuro: a luz volta e se recolhe para dentro do botao.
  var _temaTrocando=false;
  // Raio da luz como medida animavel (para o escuro fechar no botao)
  var _raioRegistrado=false;
  function registrarRaioTema(){
    if(_raioRegistrado)return;_raioRegistrado=true;
    try{if(window.CSS&&CSS.registerProperty)CSS.registerProperty({name:'--saga-tema-r',syntax:'<length>',inherits:true,initialValue:'0px'});}catch(e){}
  }
  function trocarTemaComLuz(btn,novo,aplicar){
    var html=document.documentElement;
    var reduz=window.matchMedia&&(window.sagaMq?sagaMq():{matches:false,addEventListener:function(){}}).matches;
    if(!document.startViewTransition||reduz||_temaTrocando){aplicar();return;}
    _temaTrocando=true;
    var r=btn.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    var raio=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
    var clarear=novo==='light';
    registrarRaioTema();
    html.style.setProperty('--saga-tema-x',x+'px');html.style.setProperty('--saga-tema-y',y+'px');html.style.setProperty('--saga-tema-r',raio+'px');
    html.classList.add('saga-tema-trocando');
    html.classList.toggle('saga-tema-escurecendo',!clarear);
    html.classList.toggle('saga-tema-clareando',clarear);
    var vt,anim=null;
    try{vt=document.startViewTransition(aplicar);}catch(e){aplicar();fim();return;}
    function fim(){_temaTrocando=false;if(anim){try{anim.cancel();}catch(e){}anim=null;}html.classList.remove('saga-tema-trocando','saga-tema-escurecendo','saga-tema-clareando');}
    vt.ready.then(function(){
      if(clarear){
        anim=html.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+raio+'px at '+x+'px '+y+'px)']},
          {duration:650,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards',pseudoElement:'::view-transition-new(root)'});
      }else{
        anim=html.animate({'--saga-tema-r':[raio+'px','0px']},
          {duration:560,easing:'cubic-bezier(.55,0,.6,1)',fill:'forwards',pseudoElement:'::view-transition-new(root)'});
      }
    }).catch(function(){});
    vt.finished.then(fim,fim);
  }

  function ligarHamburger(){
    var ham=document.getElementById('hamburger');
    if(!ham||ham.dataset.ligado)return;
    ham.dataset.ligado='true';
    // Toda tela precisa do fundo escuro do menu do celular (tocar nele fecha o menu)
    if(!document.getElementById('overlay')){var ovNovo=document.createElement('div');ovNovo.id='overlay';ovNovo.className='overlay';ovNovo.style.display='none';document.body.appendChild(ovNovo);}
    ajustarMenuParaCelular();
    window.addEventListener('resize',ajustarMenuParaCelular);
    var sbInicial=document.getElementById('sidebarSaga');
    if(sbInicial&&sbInicial.classList.contains('collapsed'))ham.classList.add('ativo');
    ham.addEventListener('click',function(){
      var sb=document.getElementById('sidebarSaga');
      var ov=document.getElementById('overlay');
      if(sagaCelular()){
        ajustarMenuParaCelular();
        if(sb&&sb.classList.contains('open')){fecharMenuCelular();return;}
        if(sb)sb.classList.add('open');
        if(ov)ov.classList.add('aberto');
        ham.classList.add('ativo');
        travarPagina(true);
        return;
      }
      if(sb){
        sagaMenuAlternar(!sb.classList.contains('collapsed'));
      }
    });
    var ov=document.getElementById('overlay');
    if(ov&&!ov.dataset.ligado){
      ov.dataset.ligado='true';
      ov.addEventListener('click',fecharMenuCelular);
      // Arrastar o dedo no fundo escuro nao rola a pagina de tras
      ov.addEventListener('touchmove',function(e){e.preventDefault();},{passive:false});
    }
  }

  function ligarPresencaESino(){
    var btnP=document.getElementById('presenceBtn');
    var btnN=document.getElementById('notifBtn');
    var av=document.getElementById('avatarTop');
    if(btnP&&!btnP.dataset.ligado){
      btnP.dataset.ligado='true';
      btnP.addEventListener('click',function(e){
        e.stopPropagation();
        var p=document.getElementById('presencePop');
        var aberto=p.classList.contains('open');
        fecharTodosPopovers();
        if(!aberto){p.classList.add('open');carregarPresenca();}
      });
    }
    if(btnN&&!btnN.dataset.ligado){
      btnN.dataset.ligado='true';
      btnN.addEventListener('click',function(e){
        e.stopPropagation();
        var p=document.getElementById('notifPop');
        var aberto=p.classList.contains('open');
        fecharTodosPopovers();
        if(!aberto){p.classList.add('open');carregarNotificacoes();}
      });
    }
    ligarMovimentoSino();
    if(av&&!av.dataset.ligado){
      av.dataset.ligado='true';
      av.addEventListener('click',function(e){
        e.stopPropagation();
        var p=document.getElementById('avatarPop');
        var aberto=p.classList.contains('open');
        fecharTodosPopovers();
        var mini=document.getElementById('avatarPopFoto');if(mini)mini.innerHTML=av.innerHTML;
        if(!aberto){rotulosCelular();p.classList.add('open');}
      });
    }
    ligarLinhasCelular();
    document.querySelectorAll('#avatarPop [data-ir]').forEach(function(a){
      if(a.dataset.ligado)return;a.dataset.ligado='true';
      a.addEventListener('click',function(e){
        if(e.ctrlKey||e.metaKey||e.shiftKey||e.button!==0)return;
        e.preventDefault();e.stopPropagation();fecharTodosPopovers();global.sagaIrPara(a.getAttribute('href'));
      });
    });
    // (09/11) a chave "Efeitos de movimento" fica só em Configurações > Preferências; o menu da foto não tem mais a chave
    // (10/11) "Sugerir uma melhoria": abre a sugestão já marcada na aba em que a pessoa está
    var btnSug=document.querySelector('#avatarPop [data-acao="sugerir"]');
    if(btnSug&&!btnSug.dataset.ligado){
      btnSug.dataset.ligado='true';
      var irSug=function(e){e.stopPropagation();fecharTodosPopovers();global.sagaIrPara('sugestoes.html?nova=1'+(_telaAtual&&_telaAtual!=='sugestoes'?'&tela='+encodeURIComponent(_telaAtual):''));};
      btnSug.addEventListener('click',irSug);
      btnSug.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();irSug(e);}});
    }
    // (10/11) "Manual do SAGA": abre o manual já no capítulo da tela em que a pessoa está
    var btnMan=document.querySelector('#avatarPop [data-acao="manual"]');
    if(btnMan&&!btnMan.dataset.ligado){
      btnMan.dataset.ligado='true';
      var irMan=function(e){e.stopPropagation();fecharTodosPopovers();global.sagaIrPara('manual.html'+(_telaAtual&&_telaAtual!=='manual'?'?tela='+encodeURIComponent(_telaAtual):''));};
      btnMan.addEventListener('click',irMan);
      btnMan.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();irMan(e);}});
    }
    var btnSair=document.querySelector('[data-acao="sair"]');
    if(btnSair&&!btnSair.dataset.ligado){
      btnSair.dataset.ligado='true';
      btnSair.addEventListener('click',function(e){
        e.stopPropagation();
        sairComLembrete();
      });
      btnSair.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();sairComLembrete();}});
    }
    var btnRefresh=document.getElementById('refreshBtn');
    if(btnRefresh&&!btnRefresh.dataset.ligado){
      btnRefresh.dataset.ligado='true';
      // Atualizar (08/11, Dr. Victor): o ícone dá UMA volta completa e só depois a tela recarrega
      // (antes recarregava no meio do giro e a animação "quebrava"). Cliques repetidos durante o giro são ignorados.
      btnRefresh.addEventListener('click',function(){
        if(btnRefresh.dataset.girando)return;
        btnRefresh.dataset.girando='1';btnRefresh.setAttribute('aria-busy','true');
        var recarregar=function(){if(global.sagaRecarregar)global.sagaRecarregar();else location.reload();};
        var semMov=false;try{semMov=localStorage.getItem('saga-movimento')==='reduzido';}catch(e){}
        var svg=btnRefresh.querySelector('svg');
        if(semMov||!svg||!svg.animate){recarregar();return;}
        var giro=svg.animate([{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],{duration:620,easing:'cubic-bezier(.22,.78,.25,1)',fill:'forwards'});
        var feito=false,fim=function(){if(feito)return;feito=true;requestAnimationFrame(function(){requestAnimationFrame(recarregar);});};
        giro.onfinish=fim;giro.oncancel=fim;setTimeout(fim,1200);
      });
    }
    if(!document.body.dataset.sagaClickLigado){
      document.body.dataset.sagaClickLigado='true';
      document.addEventListener('click',function(e){
        if(!e.target.closest('.presence-wrap')&&!e.target.closest('.notification-wrap')&&!e.target.closest('.avatar-wrap')&&!e.target.closest('.quick-search'))fecharTodosPopovers();
      });
    }
  }

  // ===== Início rápido de cada tela (21/11, check-up do Dr. Victor; bloco 350) =====
  // window.sagaInicio(): perfil, permissões, cores, marca, equipe e os números do menu e do sino numa chamada
  // só (saga_inicio, SECURITY INVOKER). A mesma resposta serve à tela: window.sagaPode('modulo.acao') diz se a
  // pessoa pode algo (o administrador pode tudo) SEM pedir de novo ao banco; window.sagaPerfil() devolve o perfil.
  // A segurança continua no banco (RLS e funções): a tela só mostra ou esconde. Sem o saga_inicio (erro), volta
  // ao caminho antigo, pedido por pedido. Os números do sino e do menu da resposta valem uma vez (só na abertura).
  var _inicioProm=null,_inicioDados=null,_inicioUsado={};
  global.sagaInicio=function(forcar){
    if(!global._sb)return Promise.resolve(null);
    if(_inicioProm&&!forcar)return _inicioProm;
    _inicioUsado=forcar?{notificacoes:1,dia:1}:{};
    _inicioProm=Promise.resolve(global._sb.rpc('saga_inicio')).then(function(r){
      if(r.error||!r.data||!r.data.perfil){
        if(r.error)console.warn('[SAGA] início da tela (saga_inicio): '+(r.error.message||r.error.code)+' (seguindo pelo caminho antigo)');
        return null;
      }
      if(r.data.erros)console.warn('[SAGA] início da tela, partes com erro:',r.data.erros);
      _inicioDados=r.data;return r.data;
    },function(e){console.warn('[SAGA] início da tela (saga_inicio): '+(e&&e.message||e));return null;});
    return _inicioProm;
  };
  function usarDoInicio(parte){
    if(!_inicioDados||_inicioUsado[parte]||!(parte in _inicioDados))return null;
    _inicioUsado[parte]=1;return _inicioDados[parte];
  }
  // 31/12 (desempenho, bloco 736): a resposta da saga_numeros() da rodada de minuto em minuto; cada parte é usada uma vez.
  // Sem ela (ou parte com erro, que não vem), vale o saga_inicio e, sem ele, os pedidos de antes.
  var _numerosVez=null;
  function usarPronto(parte){
    if(_numerosVez&&(parte in _numerosVez)){var v=_numerosVez[parte];delete _numerosVez[parte];return v;}
    return usarDoInicio(parte);
  }
  global.sagaPerfil=function(){return global.sagaInicio().then(function(d){return d&&d.perfil||null;});};
  // sagaPode(chave) -> Promise<boolean>; chave 'modulo.acao' (mesma regra do verificar_permissao do banco)
  global.sagaPode=async function(chave){
    var d=await global.sagaInicio();
    if(d&&d.perfil){
      if(d.perfil.ativo===false)return false;
      if(d.perfil.eh_administrador)return true;
      if(Array.isArray(d.permissoes))return d.permissoes.indexOf(chave)>=0;
    }
    // caminho antigo (sem o saga_inicio): a lista minhas_permissoes, pedida uma vez por tela
    if(!global._sagaPermsAntigo)global._sagaPermsAntigo=Promise.resolve(global._sb.rpc('minhas_permissoes')).then(function(r){return Array.isArray(r.data)?r.data:[];},function(){return [];});
    return (await global._sagaPermsAntigo).indexOf(chave)>=0;
  };
  // O perfil da própria pessoa que as telas pediam de novo (usuarios por auth_user_id): já veio no saga_inicio
  global.sagaPerfilRpc=async function(authId){
    try{var d=await global.sagaInicio();if(d&&d.perfil&&authId&&authId===idSessaoLocal())return {data:Object.assign({},d.perfil),error:null};}catch(e){}
    return null;
  };
  // ===== Nomes da equipe, nome de exibição e erros do banco (21/11, check-up 2ª rodada) =====
  // window.sagaEquipe(): TODAS as pessoas da equipe (com e sem login, ativas e que saíram), do saga_inicio.
  // window.sagaNomePessoa(id): nome já carregado (ou null); usar em listas para nenhum nome sumir.
  var _equipeMapa=null;
  global.sagaEquipe=async function(){
    if(_equipeMapa)return Object.keys(_equipeMapa).map(function(k){return _equipeMapa[k];});
    var d=await global.sagaInicio(),lista=d&&Array.isArray(d.equipe)?d.equipe:null;
    if(!lista&&global._sb){var r=await global._sb.from('usuarios').select('id,nome_completo,foto_url,ativo,auth_user_id').order('nome_completo');
      lista=(r.data||[]).map(function(u){return {id:u.id,nome_completo:u.nome_completo,foto_url:u.foto_url,ativo:u.ativo,tem_login:!!u.auth_user_id};});}
    _equipeMapa={};(lista||[]).forEach(function(u){_equipeMapa[u.id]=u;});
    return lista||[];
  };
  global.sagaNomePessoa=function(id){var u=_equipeMapa&&_equipeMapa[id];return u?u.nome_completo:null;};
  // ===== COLABORADOR DESLIGADO (14/12/2026, Dr. Victor: "pessoas que eu desliguei ainda aparecem") =====
  // Quem tem usuarios.ativo = false NÃO aparece em nenhuma ESCOLHA nova (responsável, menção, membros, filtros
  // para atribuir...). O que já foi escrito ou atribuído continua mostrando o nome (sagaNomePessoa), marcado "(saiu)".
  // window.sagaEquipeAtiva({semLogin}): só quem está ativo (e com login, salvo semLogin:true) = lista para ESCOLHER.
  // window.sagaSaiu(id): true para quem foi desligado (depois de await sagaEquipe()).
  // window.sagaNomeComSaida(id): "Flávia (saiu)" para quem saiu; o nome comum para os outros.
  global.sagaSaiu=function(id){var u=_equipeMapa&&_equipeMapa[id];return !!(u&&u.ativo===false);};
  global.sagaEquipeAtiva=async function(o){var l=await global.sagaEquipe();return (l||[]).filter(function(u){return u.ativo!==false&&(o&&o.semLogin||u.tem_login!==false);});};
  global.sagaNomeComSaida=function(id){var n=global.sagaNomePessoa(id);return n&&global.sagaSaiu(id)?n+' (saiu)':n;};
  // Rede de segurança em TODO menu <select> do sistema: opção com o id de quem saiu fica escondida e desligada
  // (não dá para escolher de novo) e leva "(saiu)" no nome; se ela já está escolhida (tarefa antiga), o valor
  // continua o mesmo e aparece "Fulano (saiu)". Filtro que precisa achar o histórico de quem saiu (ex.: Registro
  // de atividades) põe data-saga-com-quem-saiu no <select>: a opção fica escolhível, só com o "(saiu)".
  var _saiuSel=null,_saiuFila=[],_saiuAgendado=false;
  function saiuMarcar(raiz){
    if(!_saiuSel||!raiz||!raiz.querySelectorAll)return;
    var ops=[];if(raiz.matches&&raiz.matches(_saiuSel))ops.push(raiz);
    Array.prototype.push.apply(ops,raiz.querySelectorAll(_saiuSel));
    ops.forEach(function(op){
      if(op.dataset.sagaSaiu==='1')return;op.dataset.sagaSaiu='1';
      if(!/\(saiu\)\s*$/.test(op.textContent))op.textContent=op.textContent.replace(/\s+$/,'')+' (saiu)';
      var sel=op.closest('select');if(sel&&sel.hasAttribute('data-saga-com-quem-saiu'))return;
      // escolhida de propósito (valor antigo) fica à vista; a 1ª opção que só ficou escolhida por ser a 1ª, não
      var escolhida=op.selected&&(op.index>0||op.hasAttribute('selected'));
      op.disabled=true;
      if(!escolhida){op.hidden=true;
        if(op.selected&&sel&&!sel.multiple){for(var i=0;i<sel.options.length;i++){if(!sel.options[i].disabled){sel.options[i].selected=true;break;}}}}
    });
  }
  function saiuRodar(){_saiuAgendado=false;var f=_saiuFila;_saiuFila=[];f.forEach(saiuMarcar);}
  async function ligarDesligados(){
    try{
      var l=await global.sagaEquipe(),ids=(l||[]).filter(function(u){return u.ativo===false&&u.id;}).map(function(u){return String(u.id).replace(/[^0-9a-f-]/gi,'');});
      if(!ids.length)return;
      _saiuSel=ids.map(function(id){return 'option[value="'+id+'"]';}).join(',');
      saiuMarcar(document.documentElement);
      new MutationObserver(function(ms){
        ms.forEach(function(m){m.addedNodes&&m.addedNodes.forEach(function(n){if(n.nodeType===1&&(n.tagName==='OPTION'||n.tagName==='SELECT'||n.querySelector&&n.querySelector('option')))_saiuFila.push(n);});});
        if(_saiuFila.length&&!_saiuAgendado){_saiuAgendado=true;(global.queueMicrotask||setTimeout)(saiuRodar);}
      }).observe(document.documentElement,{childList:true,subtree:true});
    }catch(e){try{console.warn('SAGA: não foi possível ligar a regra do colaborador desligado nos menus:',e&&e.message||e);}catch(x){}}
  }
  // nome curto para saudação: "Dr. Victor de Medeiros" -> "Dr. Victor" (o título não fica sozinho)
  global.sagaNomeExibicao=function(nome){
    var p=String(nome||'').trim().split(/\s+/).filter(Boolean);if(!p.length)return '';
    if(/^(dr|dra|sr|sra|srta|prof|profa|eng|adv)\.?$/i.test(p[0])&&p[1])return p[0]+' '+p[1];
    return p[0];
  };
  // window.sagaErroBanco(e): erro do Supabase em português simples, SEMPRE com o código (regra "erros sempre à vista")
  global.sagaErroBanco=function(e){
    if(!e)return 'Erro desconhecido.';
    if(typeof e==='string')e={message:e};
    var msg=String(e.message||e.error_description||e.msg||e.hint||''),cod=String(e.code||e.status||'');
    var low=msg.toLowerCase(),frase=null;
    // mensagem própria (português, das funções do SAGA) vale ela mesma; o código só traduz quando a mensagem é a padrão em inglês ou vazia
    if(/[áéíóúãõçâêô]|\b(não|já|para|cliente|ficha|processo|você)\b/i.test(msg))return msg.replace(/[.\s]+$/,'')+(cod?' (código '+cod+')':'');
    if(/row-level security|permission denied|42501/.test(low+' '+cod))frase='Sem permissão para isso: o banco recusou pela regra de segurança';
    else if(/duplicate key|23505/.test(low+' '+cod))frase='Já existe um registro igual';
    else if(/violates foreign key|23503/.test(low+' '+cod))frase='Está ligado a um registro que não existe mais ou foi tirado da lista';
    else if(/violates not-null|null value in column|23502/.test(low+' '+cod))frase='Falta preencher um campo obrigatório';
    else if(/violates check constraint|23514/.test(low+' '+cod))frase='Valor fora do permitido';
    else if(/statement timeout|canceling statement|timeout|57014/.test(low+' '+cod))frase='O banco demorou demais para responder; tente de novo';
    else if(/failed to fetch|networkerror|load failed|network request failed/.test(low))frase='Sem conexão com o servidor (confira a internet)';
    else if(/jwt expired|invalid jwt|not authenticated|401/.test(low+' '+cod))frase='Seu login venceu: entre de novo';
    else if(/pgrst116|0 rows|no rows/i.test(low+' '+cod))frase='Registro não encontrado (pode ter sido tirado da lista)';
    // mensagem já escrita em português pelas funções do SAGA (raise exception): vale ela mesma
    if(!frase)frase=msg||'Erro sem descrição';
    // sem ponto final: as telas montam a frase em volta ("Não foi possível salvar: ...")
    return frase.replace(/[.\s]+$/,'')+(cod?' (código '+cod+')':'');
  };
  // 25/12 (polimento, rodada 3): ERRO E CARREGANDO À VISTA, um aviso só para todas as telas. O cartão entra em `el`
  // (no começo, ou antes de o.antes) e ESCONDE os irmãos que vêm depois dele: zeros e "nenhum" nunca aparecem no lugar de
  // uma falha. o.manter: não esconde (os dados da última leitura certa continuam). o.tentar: função do "Tentar de novo".
  // sagaSituacao.erro(el,{titulo,erro,tentar,antes,manter}) · .carregando(el,{texto,antes}) · .limpar(el)
  global.sagaSituacao=(function(){
    function atual(el){for(var n=el&&el.firstElementChild;n;n=n.nextElementSibling)if(n.classList.contains('saga-sit'))return n;return null;}
    function por(el,o,cls,papel,html){
      if(!el)return null;
      var c=atual(el);if(!c)c=document.createElement('div');
      c.className='saga-sit '+cls+(o.manter?'':' cobre');c.setAttribute('role',papel);c.innerHTML=html;
      var antes=o.antes||null;
      if(c.parentNode!==el||(antes&&c.nextElementSibling!==antes))el.insertBefore(c,antes||el.firstChild);
      return c;
    }
    function erro(el,o){
      o=o||{};
      var hora=new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}),motivo=o.erro?global.sagaErroBanco(o.erro):'';
      var c=por(el,o,'erro','alert','<div class="saga-sit-txt"><b>'+global.sagaEsc(o.titulo||'Não foi possível carregar esta parte')+'</b><span>'+
        (motivo?'Motivo: '+global.sagaEsc(motivo)+'. ':'')+(o.manter?'O que aparece abaixo é da última leitura que deu certo. ':'')+'Tentativa às '+hora+'. Se continuar, avise o administrador com esta mensagem.</span></div>'+
        (o.tentar?'<button type="button" class="btn saga-sit-de-novo">Tentar de novo</button>':''));
      var b=c&&c.querySelector('.saga-sit-de-novo');
      if(b)b.onclick=function(){
        if(b.disabled)return;b.disabled=true;b.textContent='Tentando…';
        var volta=function(){if(b.isConnected){b.disabled=false;b.textContent='Tentar de novo';}};
        try{Promise.resolve(o.tentar()).then(volta,volta);}catch(e){volta();}
      };
      return c;
    }
    return {erro:erro,
      carregando:function(el,o){o=o||{};return por(el,o,'carregando','status','<i aria-hidden="true"></i><span>'+global.sagaEsc(o.texto||'Carregando…')+'</span>');},
      limpar:function(el){var c=atual(el);if(c)c.remove();}};
  })();
  // 03/12 (Dr. Victor: "toda vez que tiver um número de processo"): a busca do topo mostra o botão do tribunal; o
  // saga_tribunais.js (mesma versão deste arquivo) é carregado só quando precisa e só se a tela não o tiver
  var _tribSrc=(function(){try{var cs=document.currentScript&&document.currentScript.src||'',vm=cs.match(/[?&]v=(\d+)/),base=cs?cs.replace(/[^\/?#]*(\?.*)?$/,''):'';return base+'saga_tribunais.js'+(vm?'?v='+vm[1]:'');}catch(e){return 'saga_tribunais.js';}})();
  var _tribPedido=false;
  // 04/12 (Dr. Victor: "onde tiver um ponto, pula uma linha"): em Para aprovar, o texto das agentes nos campos
  // (dl.campos dd: o que é, o que fazer, conferir) aparece uma frase por parágrafo pelo SagaTexto (saga_texto.js, carregado
  // aqui só quando a tela tem esses campos). Só mexe em dd que tem SÓ texto (o que tiver botão, link ou outro HTML fica igual).
  var _txtPedido=false,_txtVez=0;
  function frasesNosCampos(){
    var dds=document.querySelectorAll('dl.campos dd:not([data-frases])');if(!dds.length)return;
    if(!global.SagaTexto){if(_txtPedido)return;_txtPedido=true;var sc=document.createElement('script');sc.src=_tribSrc.replace('saga_tribunais.js','saga_texto.js');sc.onload=frasesNosCampos;document.head.appendChild(sc);return;}
    dds.forEach(function(dd){dd.setAttribute('data-frases','');if(dd.children.length)return;var t=dd.textContent||'';if(!/[.!?]\s+\S/.test(t)&&t.indexOf('\n')<0)return;try{dd.innerHTML=global.SagaTexto.html(t);}catch(e){}});
  }
  if(/agentes_aprovar\.html/.test(location.pathname)){
    var _obsTxt=new MutationObserver(function(){if(_txtVez)return;_txtVez=requestAnimationFrame(function(){_txtVez=0;frasesNosCampos();});});
    var _ligTxt=function(){_obsTxt.observe(document.body,{childList:true,subtree:true});frasesNosCampos();};
    if(document.body)_ligTxt();else document.addEventListener('DOMContentLoaded',_ligTxt);
  }
  function tribunaisNaBusca(){
    var trib=global.SagaTribunais;
    if(trib){document.querySelectorAll('.sg-trib-ph[data-cnj]').forEach(function(el){var h='';try{h=trib.icone(el.getAttribute('data-cnj'),{copiar:true})||'';}catch(e){}if(h)el.outerHTML=h;else el.remove();});return;}
    if(_tribPedido)return;_tribPedido=true;
    var sc=document.createElement('script');sc.src=_tribSrc;sc.onload=tribunaisNaBusca;
    sc.onerror=function(){try{console.warn('[SAGA] o botão do tribunal (saga_tribunais.js) não carregou na busca do topo');}catch(e){}};
    document.head.appendChild(sc);
  }
  // window.sagaCampoData(input): campo de data dd/mm/aaaa próprio (o do navegador segue o idioma dele: 11/16/2026).
  // Mantém input.value em AAAA-MM-DD (o que as telas já gravam); a pessoa digita só os números.
  // 24/11 (Dr. Victor: "todo lugar em que eu tiver que digitar uma data, quero o CALENDÁRIO EMBUTIDO"): o
  // saga_calendario.js (mesma versão deste arquivo) troca SOZINHO todo campo de data do sistema (date, datetime-local,
  // month e os de texto dd/mm/aaaa) e traz o calendário; ele substitui esta função. Até ele chegar, os pedidos
  // esperam na fila; se ele não carregar, vale o campo dd/mm/aaaa simples abaixo (campoDataSimples).
  var _calFila=[],_calFalhou=false;
  (function(){
    try{
      var cs=document.currentScript&&document.currentScript.src||'',vm=cs.match(/[?&]v=(\d+)/),base=cs?cs.replace(/[^\/?#]*(\?.*)?$/,''):'';
      var sc=document.createElement('script');sc.src=base+'saga_calendario.js'+(vm?'?v='+vm[1]:'');
      sc.onload=function(){var l=_calFila;_calFila=[];if(global.SagaCalendario)l.forEach(function(i){global.SagaCalendario.preparar(i);});};
      sc.onerror=function(){_calFalhou=true;console.warn('[SAGA] o calendário (saga_calendario.js) não carregou: os campos de data ficam só com dd/mm/aaaa');var l=_calFila;_calFila=[];l.forEach(campoDataSimples);};
      (document.head||document.documentElement).appendChild(sc);
    }catch(e){_calFalhou=true;}
  })();
  // 31/12/2026 (Dr. Victor: "Aprovo as roscas"): saga_roscas_novo.js (mesma versão deste arquivo) dá o desenho novo a
  // TODAS as roscas do sistema (título, rosca maior, legenda embaixo com porcentagem e barrinha). Nenhuma tela precisa de <script>.
  (function(){
    try{
      var cs=document.currentScript&&document.currentScript.src||'',vm=cs.match(/[?&]v=(\d+)/),base=cs?cs.replace(/[^\/?#]*(\?.*)?$/,''):'';
      var sc=document.createElement('script');sc.src=base+'saga_roscas_novo.js'+(vm?'?v='+vm[1]:'');
      sc.onerror=function(){console.warn('[SAGA] o desenho novo das roscas (saga_roscas_novo.js) não carregou: as roscas ficam no desenho de antes');};
      (document.head||document.documentElement).appendChild(sc);
    }catch(e){}
  })();
  // 01/01/2027 (Dr. Victor: "Pode fazer o efeito cascata no sistema inteiro"): saga_cascata.js (mesma versão deste arquivo)
  // faz os itens NOVOS de listas, cartões e grades entrarem um depois do outro, como na troca de mês da Agenda nova.
  (function(){
    try{
      var cs=document.currentScript&&document.currentScript.src||'',vm=cs.match(/[?&]v=(\d+)/),base=cs?cs.replace(/[^\/?#]*(\?.*)?$/,''):'';
      var sc=document.createElement('script');sc.src=base+'saga_cascata.js'+(vm?'?v='+vm[1]:'');
      sc.onerror=function(){console.warn('[SAGA] o efeito cascata (saga_cascata.js) não carregou: as listas aparecem sem o movimento');};
      (document.head||document.documentElement).appendChild(sc);
    }catch(e){}
  })();
  global.sagaCampoData=function(inp){
    if(global.SagaCalendario)return global.SagaCalendario.preparar(inp);
    if(_calFalhou)return campoDataSimples(inp);
    if(inp&&_calFila.indexOf(inp)<0)_calFila.push(inp);return inp;
  };
  function campoDataSimples(inp){
    if(!inp||inp.dataset.sagaData)return inp;inp.dataset.sagaData='1';
    var iso=inp.value||'';var vis=document.createElement('input');
    vis.type='text';vis.inputMode='numeric';vis.placeholder='dd/mm/aaaa';vis.maxLength=10;vis.autocomplete='off';
    vis.className=inp.className;vis.style.cssText=inp.style.cssText;if(inp.id)vis.setAttribute('aria-labelledby',inp.id);
    vis.setAttribute('aria-label',inp.getAttribute('aria-label')||'Data (dd/mm/aaaa)');
    function deIso(v){var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(v||'');return m?m[3]+'/'+m[2]+'/'+m[1]:'';}
    function paraIso(v){var m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v||'');if(!m)return '';var d=new Date(+m[3],+m[2]-1,+m[1]);
      return d.getFullYear()===+m[3]&&d.getMonth()===+m[2]-1&&d.getDate()===+m[1]?m[3]+'-'+m[2]+'-'+m[1]:'';}
    var desc=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
    vis.value=deIso(iso);
    inp.type='hidden';inp.parentNode.insertBefore(vis,inp);
    vis.addEventListener('input',function(){
      var d=vis.value.replace(/\D/g,'').slice(0,8),r=d;if(d.length>4)r=d.slice(0,2)+'/'+d.slice(2,4)+'/'+d.slice(4);else if(d.length>2)r=d.slice(0,2)+'/'+d.slice(2);
      vis.value=r;var v=paraIso(r);vis.classList.toggle('saga-data-invalida',r.length===10&&!v);
      if(desc.get.call(inp)!==v){desc.set.call(inp,v);inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));}
    });
    // valor posto pela tela depois (inp.value = '2026-11-16'): acompanha
    Object.defineProperty(inp,'value',{configurable:true,get:function(){return desc.get.call(inp);},set:function(v){desc.set.call(inp,v);var t=deIso(v);if(vis.value!==t)vis.value=t;}});
    inp._sagaVisivel=vis;return inp;
  }

  // Troca direta do _sb.rpc('verificar_permissao',{...}) das telas: mesma resposta {data:true|false}, sem ir ao banco
  // quando é a própria pessoa (a lista já veio no saga_inicio); para outra pessoa, pergunta ao banco como antes.
  global.sagaPermissaoRpc=async function(sb,args){
    try{var d=await global.sagaInicio();
      if(d&&d.perfil&&args&&args.p_usuario_id&&args.p_usuario_id===d.perfil.id)return {data:await global.sagaPode(args.p_modulo+'.'+args.p_acao),error:null};
    }catch(e){}
    return (sb||global._sb).rpc('verificar_permissao',args);
  };
  // várias de uma vez: sagaPodeVarias(['processos.criar','processos.editar']) -> {'processos.criar':true,...}
  global.sagaPodeVarias=async function(lista){
    var out={};for(var i=0;i<lista.length;i++)out[lista[i]]=await global.sagaPode(lista[i]);return out;
  };

  async function carregarPerfil(forcar){
    if(!global._sb)return;
    try{
      // 21/11 (check-up, bloco 350): perfil, permissões, cores e equipe numa chamada só (saga_inicio)
      var ini=await global.sagaInicio(!!forcar);
      var r={data:ini&&ini.perfil||null,error:null};
      if(!r.data){
        var s=await global._sb.auth.getSession();
        if(!s.data||!s.data.session)return;
        r=await global._sb.from('usuarios').select('id,nome_completo,email,eh_administrador,ativo,foto_url,preferencias,preferencias_notificacao,tema_cor_fixo,temas_modo,temas_liberados').eq('auth_user_id',s.data.session.user.id).single();
      }
      if(r.error||!r.data)return;
      // Colaborador desligado (inativo) com sessao ainda aberta: sai na hora
      if(r.data.ativo===false){await global.sagaLogout('desligado');return;}
      _perfilAtual=r.data;
      // 19/11 (bloco 270): as escolhas pessoais guardadas na conta voltam neste aparelho (saga_guard.js, sagaSinc)
      try{if(global.sagaSinc)global.sagaSinc.receber((r.data.preferencias||{}).sinc);}catch(e){}
      // Sons (18/11): a escolha salva no perfil vale em qualquer computador
      try{var ps=(r.data.preferencias||{}).sons;if(ps&&typeof ps==='object')localStorage.setItem('saga-sons',JSON.stringify(Object.assign({},SONS_PADRAO,ps)));}catch(e){}
      // Regra de 09/11 (Dr. Victor): só o administrador geral apaga, exclui ou remove; para os outros os botões somem (o banco também recusa)
      document.documentElement.classList.toggle('saga-pode-apagar',!!r.data.eh_administrador);
      var av=document.getElementById('avatarTop');if(av)definirIniciaisAvatar(av,iniciais(r.data.nome_completo));try{localStorage.setItem('saga-iniciais',iniciais(r.data.nome_completo));}catch(e){}
      mostrarFotoAvatar(r.data.foto_url);
      // tamanho da letra escolhido nas Configuracoes vale em qualquer aparelho
      var letra=String((r.data.preferencias||{}).letra||'1');
      try{if(localStorage.getItem('saga-letra')!==letra){localStorage.setItem('saga-letra',letra);document.documentElement.style.zoom=letra==='1'?'':letra;}}catch(e){}
      // cor do tema: a fixada pelo administrador vale mais que a escolha da pessoa; sem nada, Azul
      // e só vale cor liberada pelo administrador (regra geral ou "todos os temas" para a pessoa)
      if(ini&&ini.temas_regra)global._sagaTemasRegra=ini.temas_regra;
      else{try{var rg=await global._sb.rpc('temas_regra');if(!rg.error&&rg.data)global._sagaTemasRegra=rg.data;}catch(e){}}
      // cadeado (17/11): a escolha guardada no perfil vale em qualquer computador
      try{var cdp=(r.data.preferencias||{}).cadeado;if(cdp&&typeof cdp==='object'){var cdj=JSON.stringify({modo:cdp.modo,seg:cdp.seg});if(localStorage.getItem('saga-cadeado')!==cdj&&global.sagaCadeado)global.sagaCadeado.configurar({modo:cdp.modo,seg:cdp.seg});}}catch(e){}
      try{var vlc=(r.data.preferencias||{}).vidro_cor;if(vlc&&/^#[0-9a-f]{6}$/i.test(vlc)&&localStorage.getItem('saga-vidro-cor')!==vlc)localStorage.setItem('saga-vidro-cor',vlc);}catch(e){}
      // 03/12 (blocos 525-527): papel de parede fixado; a cor fixada junto vale como a cor fixada pelo administrador
      var fundoFx=ini&&ini.fundo&&ini.fundo.img?ini.fundo:null;
      try{global.sagaFundoFixo.receber(fundoFx);}catch(e){}
      if(fundoFx&&fundoFx.cor&&!r.data.tema_cor_fixo)r.data.tema_cor_fixo=fundoFx.cor;
      var corEsc=global.sagaCorId(r.data.tema_cor_fixo||global.sagaTemaDoMes()||(r.data.preferencias||{}).cor||'azul');
      if(!r.data.tema_cor_fixo&&global.sagaTemasPermitidos(r.data).indexOf(corEsc)<0)corEsc='azul';
      // a imagem só aparece nas cores de vidro: fixada sem cor, a pessoa passa para a versão vidro da cor dela
      if(fundoFx&&corEsc.indexOf('vidro')!==0){var par=global.sagaCorPar&&global.sagaCorPar(corEsc);corEsc=par&&par.indexOf('vidro')===0?par:'vidro-azul';}
      global.sagaAplicarCor(corEsc);
      _avisosDesligados=((r.data.preferencias_notificacao||{}).desligados)||[];
      var nm=document.getElementById('avatarPopNome');if(nm)nm.textContent=r.data.nome_completo||'';
      var em=document.getElementById('avatarPopEmail');if(em)em.textContent=r.data.email||'';
    }catch(e){}
  }

  // ===== PRESENCA EM TEMPO REAL =====
  // Cada tela aberta entra no canal "presenca-saga" do Supabase Realtime.
  // Quem fecha o sistema ou perde a conexao sai da lista automaticamente.
  var NOMES_TELAS={configuracoes:'Configurações',processos:'Processos',processos_juridico:'Jurídico',processos_captacao:'Captação',agenda:'Agenda',tarefas:'Minhas Tarefas',pedidos_claude:'Pedidos do Saga IA',agentes_aprovar:'Para aprovar',autos_baixar:'Autos para baixar',premios:'Normas e prêmio',editor_pdf:'Editor de PDF',chat:'Chat',whatsapp_equipe:'WhatsApp da equipe',ponto:'Ponto',colaboradores:'Colaboradores',dashboard:'Painel geral',relatorios_clientes:'Relatórios',parceiros:'Parceiros',modelos:'Modelos',planilhas:'Planilhas',biblioteca:'Biblioteca',financeiro:'Financeiro',precatorios:'Precatórios e RPV',marketing:'Marketing',ficha:'Ficha do Cliente',minha_parte:'Meus honorários',monitoramento:'Intimações',notas:'Notas',cartas:'Cartas',disparos:'Disparos de e-mail',buscas:'Pedidos de busca',sugestoes:'Sugestões de melhoria',atualizacoes:'Atualizações do SAGA',manual:'Manual do SAGA',teses:'Teses e oportunidades',clientes_perfil:'Clientes por perfil',atividades:'Registro de atividades',treinamentos:'Treinamentos',obsidian:'Fichas do agente',desenvolvimento:'Desenvolvimento',pedidos_titular:'Pedidos do titular',fluxogramas:'Fluxogramas',saga_ia:'Saga IA'};
  var _canalPresenca=null;
  var _telaAtual='';
  // trava até bater o ponto (bloco 162): declarada aqui porque a moldura montada cedo já usa
  var CHAVE_TRAVA='saga-ponto-trava',_trava={ligada:false,timer:null,ligado:false};
  var _colaboradoresAtivos=null;

  function iniciarPresenca(){
    if(!global._sb||!_perfilAtual||_canalPresenca)return;
    _canalPresenca=global._sb.channel('presenca-saga',{config:{presence:{key:_perfilAtual.id}}});
    _canalPresenca.on('presence',{event:'sync'},renderizarPresenca);
    _canalPresenca.subscribe(function(status){
      if(status==='SUBSCRIBED'){
        _canalPresenca.track({nome:_perfilAtual.nome_completo,tela:NOMES_TELAS[_telaAtual]||'',desde:new Date().toISOString()});
      }
    });
  }

  function renderizarPresenca(){
    var estado=_canalPresenca?_canalPresenca.presenceState():{};
    var online=Object.keys(estado).map(function(id){
      var metas=estado[id]||[];
      var telas=metas.map(function(m){return m.tela;}).filter(Boolean);
      return {id:id,nome:(metas[0]&&metas[0].nome)||'Colaborador',telas:telas.filter(function(t,i){return telas.indexOf(t)===i;})};
    }).sort(function(a,b){return a.nome.localeCompare(b.nome);});
    var lbl=document.getElementById('onlineText');
    if(lbl){lbl.textContent=online.length+' online agora';guardarNumerosMoldura();}
    var pop=document.getElementById('presencePop');
    if(!pop)return;
    var idsOnline=online.map(function(u){return u.id;});
    var offline=(_colaboradoresAtivos||[]).filter(function(u){return idsOnline.indexOf(u.id)===-1;});
    function linhaPessoa(nome,detalhe,on){
      return '<div class="pop-row"'+(on?'':' style="opacity:.55"')+'><span class="pop-avatar" data-saga-nome="'+esc(nome)+'">'+esc(iniciais(nome))+'<span class="pop-avatar-status'+(on?' on':'')+'"></span></span><div style="flex:1;min-width:0"><div style="font-size:11px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(nome)+'</div>'+(detalhe?'<div style="font-size:9px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(detalhe)+'</div>':'')+'</div></div>';
    }
    var htmlOnline=online.map(function(u){return linhaPessoa(u.nome,u.telas.length?u.telas.join(', '):'',true);}).join('');
    var htmlOffline=offline.map(function(u){return linhaPessoa(u.nome_completo,'',false);}).join('');
    pop.innerHTML='<div class="pop-title">Online agora</div>'+(htmlOnline||'<div style="font-size:10.5px;color:var(--muted);padding:10px;text-align:center">Ninguém online.</div>')+
      (htmlOffline?'<div class="pop-title">Offline</div>'+htmlOffline:'');
  }

  async function carregarPresenca(){
    if(!global._sb)return;
    try{
      if(!_colaboradoresAtivos){
        var ini=await global.sagaInicio();
        if(ini&&Array.isArray(ini.equipe))_colaboradoresAtivos=ini.equipe.filter(function(u){return u.ativo&&u.tem_login;});
      }
      if(!_colaboradoresAtivos){
        var q=await global._sb.from('usuarios').select('id,nome_completo').eq('ativo',true).not('auth_user_id','is',null).order('nome_completo');
        _colaboradoresAtivos=q.data||[];
      }
      iniciarPresenca();
      renderizarPresenca();
    }catch(e){}
  }

  // ===== SAIDA AUTOMATICA POR INATIVIDADE =====
  // Expediente: segunda a sexta, das 8h as 18h (horario de Maceio).
  // Durante o expediente o sistema nunca desconecta sozinho. Fora dele,
  // desconecta apos 2 horas sem uso, contando so o tempo fora do expediente.
  var HORA_INICIO_EXPEDIENTE=8,HORA_FIM_EXPEDIENTE=18;
  var LIMITE_INATIVIDADE_MIN=120;
  var CHAVE_ATIVIDADE='saga-ultima-atividade';
  var _fmtMaceio=new Intl.DateTimeFormat('en-US',{timeZone:'America/Maceio',weekday:'short',hour:'2-digit',hour12:false});

  function emExpediente(ms){
    var partes={};
    _fmtMaceio.formatToParts(new Date(ms)).forEach(function(p){partes[p.type]=p.value;});
    var hora=parseInt(partes.hour,10)%24;
    var diaUtil=['Mon','Tue','Wed','Thu','Fri'].indexOf(partes.weekday)!==-1;
    return diaUtil&&hora>=HORA_INICIO_EXPEDIENTE&&hora<HORA_FIM_EXPEDIENTE;
  }

  // Minutos fora do expediente entre a ultima atividade e agora
  function minutosOciososForaDoExpediente(){
    var ultima=parseInt(localStorage.getItem(CHAVE_ATIVIDADE)||'0',10);
    if(!ultima)return 0;
    var agora=Date.now(),passo=5*60*1000,total=0;
    var inicio=Math.max(ultima,agora-15*24*60*60*1000);
    for(var t=inicio;t<agora;t+=passo){
      if(!emExpediente(t))total+=Math.min(passo,agora-t)/60000;
      if(total>=LIMITE_INATIVIDADE_MIN)break;
    }
    return total;
  }

  var _ultimoRegistroAtividade=0;
  function registrarAtividade(){
    var agora=Date.now();
    if(agora-_ultimoRegistroAtividade<30000)return;
    _ultimoRegistroAtividade=agora;
    try{localStorage.setItem(CHAVE_ATIVIDADE,String(agora));}catch(e){}
  }

  function manterConectado(){
    try{var m=JSON.parse(localStorage.getItem('saga-manter-conectado')||'null');return !!(m&&m.u&&m.u===idSessaoLocal());}catch(e){return false;}
  }
  global.sagaManterConectado=manterConectado;
  async function verificarInatividade(){
    if(!global._sb)return false;
    // Login diário (bloco 181, T165): colaborador segue o horário dele (30 min sem uso fora dele) e cai às 20h.
    // Administrador geral e Hevelyn (isentos) continuam na regra antiga de 2 horas.
    var g=_regrasLogin;
    if(g&&g.ok&&!g.isento){
      if(_proximoCorte&&Date.now()>=_proximoCorte){
        _proximoCorte=0;
        var nova=await carregarRegrasLogin(true);
        if(!nova||nova.erro||nova.sessao_vencida){await sairPorRegra('fim_dia');return true;}
      }
      if(g.inativo){
        if(minutosOciososForaDoHorario(g)>=g.inativo_min){await sairPorRegra('inatividade');return true;}
        return false;
      }
    }
    // 21/11 (Dr. Victor): com "Manter conectado" marcado no login deste aparelho, o administrador e os isentos
    // não saem por tempo sem uso (só pelo Sair ou "Sair de todos os aparelhos")
    if(g&&g.ok&&g.isento&&manterConectado())return false;
    if(minutosOciososForaDoExpediente()>=LIMITE_INATIVIDADE_MIN){
      // a saída fica registrada (Ponto > Acessos e Registro de atividades), como as do login diário
      await sairPorRegra('inatividade');
      return true;
    }
    return false;
  }

  // ===== Login diário (12/11, Dr. Victor; bloco 181, T165) =====
  // O banco diz as regras de quem está usando (login_regras): isento (administrador geral e Hevelyn), hora do corte
  // do fim do dia (20h), minutos sem uso fora do horário (30) e o horário de hoje (jornada do Ponto; sem jornada,
  // 7h às 20h em dia útil). Às 20h o banco apaga as sessões (agendador login-fim-dia) e a tela também confere.
  var CHAVE_REGRAS_LOGIN='saga-login-regras',_regrasLogin=null,_proximoCorte=0,_difRelogio=0;
  var _fmtHM=new Intl.DateTimeFormat('en-US',{timeZone:'America/Maceio',hour:'2-digit',minute:'2-digit',hour12:false});
  function minutoMaceio(ms){var p={};_fmtHM.formatToParts(new Date(ms)).forEach(function(x){p[x.type]=x.value;});return (parseInt(p.hour,10)%24)*60+parseInt(p.minute,10);}
  function minutosOciososForaDoHorario(g){
    var ultima=parseInt(localStorage.getItem(CHAVE_ATIVIDADE)||'0',10);
    if(!ultima)return 0;
    var agora=Date.now()+_difRelogio,m=minutoMaceio(agora);
    if(g.dia_util&&m>=g.ini_min&&m<g.fim_min)return 0;
    // depois do horário de hoje, conta só desde o fim do horário; antes do início, fim de semana ou feriado, desde o último uso
    var inicioFora=(g.dia_util&&m>=g.fim_min)?agora-(m-g.fim_min)*60000:0;
    return Math.max(0,(agora-Math.max(ultima+_difRelogio,inicioFora))/60000);
  }
  function agendarCorte(g){
    _proximoCorte=0;
    if(!g||!g.ok||g.isento||!g.fim_dia)return;
    var agora=Date.now()+_difRelogio,falta=g.fim_dia_min-minutoMaceio(agora);
    if(falta<=0)falta+=1440;
    _proximoCorte=Date.now()+falta*60000-(new Date(agora).getSeconds()*1000);
  }
  // 26/12 (velocidade): ao abrir a tela, as duas conferências (regras do login e horário/local) são PEDIDAS juntas e
  // USADAS na mesma ordem de sempre: a tela só aparece depois das duas. Pedido adiantado que falhou é descartado e
  // feito de novo na hora dele; vale uma vez só e por 20 s.
  var _adiantado={};
  function usarAdiantado(nome,pedir){
    var a=_adiantado[nome];delete _adiantado[nome];
    if(!a||Date.now()-a.em>20000)return pedir();
    return a.p.then(function(r){return r&&!r.falhou?r:pedir();});
  }
  function adiantarConferencia(){
    var uid=idSessaoLocal();if(!global._sb||!uid)return;
    var falta=function(chave,vale){try{var c=JSON.parse(sessionStorage.getItem(chave)||'null');return !(c&&c.uid===uid&&c.ate>Date.now()&&vale(c));}catch(e){return true;}};
    var hoje=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Maceio'}),ruim=function(){return {falhou:true};};
    // só vale a pena quando as duas vão ser pedidas; com uma guardada, a outra segue o caminho comum
    if(!falta(CHAVE_REGRAS_LOGIN,function(c){return c.dia===hoje&&c.dados;})||!falta(CHAVE_ACESSO,function(){return true;}))return;
    // só com a sessão já conferida e dentro do prazo (marca do saga_guard): login vencido segue a ordem comum e sai antes
    // de o acesso ser conferido e registrado
    var mc=null;try{mc=JSON.parse(localStorage.getItem('saga-sessao-conferida')||'null');}catch(e){}
    if(!mc||mc.u!==uid||!(mc.ate>Date.now())||!(mc.semCorte||mc.corte>Date.now()))return;
    _adiantado.regras={em:Date.now(),p:Promise.resolve(global._sb.rpc('login_regras')).then(function(r){return r&&!r.error&&r.data?r:ruim();},ruim)};
    _adiantado.acesso={em:Date.now(),p:consultarAcesso(null).then(function(d){return d||ruim();},ruim)};
  }
  async function carregarRegrasLogin(forcar){
    if(!global._sb)return null;
    var uid=idSessaoLocal()||'',hoje=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Maceio'});
    if(!forcar){
      try{var c=JSON.parse(sessionStorage.getItem(CHAVE_REGRAS_LOGIN)||'null');
        if(c&&c.uid===uid&&c.dia===hoje&&c.ate>Date.now()&&c.dados){_regrasLogin=c.dados;_difRelogio=c.dif||0;if(!_proximoCorte)agendarCorte(_regrasLogin);return _regrasLogin;}}catch(e){}
    }
    try{
      var r=await usarAdiantado('regras',function(){return global._sb.rpc('login_regras');});
      if(r.error||!r.data)return {erro:true};
      _regrasLogin=r.data;
      if(r.data.agora){var srv=Date.parse(r.data.agora);if(!isNaN(srv))_difRelogio=srv-Date.now();}
      try{sessionStorage.setItem(CHAVE_REGRAS_LOGIN,JSON.stringify({uid:uid,dia:hoje,ate:Date.now()+10*60000,dif:_difRelogio,dados:r.data}));}catch(e){}
      agendarCorte(_regrasLogin);
      return _regrasLogin;
    }catch(e){return {erro:true};}
  }
  // Grava o motivo (Registro de atividades e Ponto > Acessos) e sai
  async function sairPorRegra(motivo){
    try{
      await Promise.race([global._sb.rpc('login_saida_registrar',{p_motivo:motivo==='fim_dia'?'fim_dia':'inatividade',p_navegador:(navigator.userAgent||'').slice(0,300)}),new Promise(function(ok){setTimeout(ok,3000);})]);
    }catch(e){}
    try{sessionStorage.removeItem(CHAVE_REGRAS_LOGIN);sessionStorage.removeItem(CHAVE_ENTRADA_OK);}catch(e){}
    await global.sagaLogout(motivo==='fim_dia'?'fim_dia':'inatividade_fora');
  }
  // Ao abrir a tela: login de antes do corte das 20h? sai (o banco já derrubou ou vai derrubar)
  async function conferirLoginDiario(){
    var g=await carregarRegrasLogin(false);
    if(g&&g.ok&&!g.isento&&g.sessao_vencida){await sairPorRegra('fim_dia');return false;}
    return true;
  }

  // ===== Entrada só pela internet do escritório (bloco 181, T165; chave em Ponto > Cadastro > Configurações) =====
  // De uma internet fora da lista, a tela fica em "Aguardando autorização do administrador" e o Dr. Victor
  // decide no sino (só hoje, esta internet sempre ou recusar). Autorizado, a tela libera sozinha.
  var CHAVE_ENTRADA_OK='saga-entrada-ok';
  async function conferirEntradaRede(){
    if(!global._sb)return true;
    var uid=idSessaoLocal()||'';
    try{var c=JSON.parse(sessionStorage.getItem(CHAVE_ENTRADA_OK)||'null');if(c&&c.uid===uid&&c.ate>Date.now())return true;}catch(e){}
    var pedir=function(){return global._sb.rpc('entrada_conferir',{p_aparelho:global.sagaAparelhoCodigo(),p_navegador:(navigator.userAgent||'').slice(0,300)});};
    var d;
    try{var r=await pedir();if(r.error||!r.data)return true;d=r.data;}catch(e){return true;}
    var guardar=function(){try{sessionStorage.setItem(CHAVE_ENTRADA_OK,JSON.stringify({uid:uid,ate:Date.now()+15*60000}));}catch(e){}};
    if(d.ok){guardar();return true;}
    return new Promise(function(liberar){
      var tela=mostrarAguardandoEntrada(d),timer=null;
      if(d.situacao==='recusado')return;
      timer=setInterval(async function(){
        if(document.hidden)return;
        try{var r2=await pedir();if(r2.error||!r2.data)return;
          if(r2.data.ok){clearInterval(timer);guardar();tirarAguardandoEntrada(tela);liberar(true);}
          else if(r2.data.situacao==='recusado'){clearInterval(timer);mostrarAguardandoEntrada(r2.data);}
        }catch(e){}
      },8000);
    });
  }
  function mostrarAguardandoEntrada(d){
    var recusado=d.situacao==='recusado';
    var t=document.getElementById('sagaAguardaEntrada');
    var fade=!t&&!semMovimentoTrava();
    if(!t){
      t=document.createElement('div');t.id='sagaAguardaEntrada';t.setAttribute('role','alertdialog');t.setAttribute('aria-labelledby','sagaAguardaTitulo');t.setAttribute('data-saga-movimento-proprio','');
      t.style.cssText='position:fixed;inset:0;z-index:2147483000;background:linear-gradient(160deg,var(--navy-1,#e8ecf1),var(--navy-2,#dfe5ee));display:flex;align-items:center;justify-content:center;padding:24px 16px;overflow:auto;font-family:Montserrat,Arial,sans-serif;'+(fade?'opacity:0;transition:opacity .32s cubic-bezier(.22,.78,.25,1);':'');
      // fica fora do body (a tela ainda está escondida): leva o tema claro/escuro do body
      try{var tema=document.body&&document.body.getAttribute('data-theme');if(tema)t.setAttribute('data-theme',tema);}catch(e){}
      document.documentElement.appendChild(t);
      if(fade)requestAnimationFrame(function(){requestAnimationFrame(function(){t.style.opacity='1';});});
    }
    var cor=recusado?'#e5484d':'var(--gold,#2f6cd6)';
    t.innerHTML='<div style="max-width:460px;width:100%;text-align:center;background:var(--panel,#fff);border:1px solid var(--border,#d5dbe4);border-radius:16px;padding:30px 26px;box-shadow:0 10px 30px rgba(0,0,0,.14);color:var(--text,#13233a)">'
      +'<div style="width:52px;height:52px;margin:0 auto 14px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,'+cor+' 14%,transparent);color:'+cor+'"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">'
      +(recusado?'<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>':'<path d="M3.5 9.5a12 12 0 0117 0M6.5 12.5a7.5 7.5 0 0111 0M9.5 15.5a3 3 0 015 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="18.5" r="1.2" fill="currentColor"/>')
      +'</svg></div>'
      +'<div id="sagaAguardaTitulo" style="font-family:Cormorant Garamond,serif;font-size:22px;font-weight:600;margin-bottom:8px">'+(recusado?'Entrada recusada':'Aguardando autorização do administrador para entrar desta internet')+'</div>'
      +'<div style="font-size:12.5px;color:var(--muted,#4a586e);line-height:1.55;margin-bottom:16px">'
      +(recusado?'O administrador recusou a entrada no SAGA por esta internet hoje. No escritório, use a internet do escritório (Wi-Fi ou cabo). Se for engano, fale com o Dr. Victor.'
               :'Esta internet'+(d.ip?' ('+esc(d.ip)+')':'')+' não é uma das internets autorizadas do escritório. O Dr. Victor já recebeu o pedido no sino; assim que ele autorizar, esta tela libera sozinha. Trabalhando de casa? Peça home office pelo Ponto antes (ou fale com ele).')
      +'</div>'
      +(recusado?'':'<div aria-hidden="true" style="display:flex;gap:6px;justify-content:center;margin:0 0 18px"><span class="saga-ag-p"></span><span class="saga-ag-p"></span><span class="saga-ag-p"></span></div>')
      +'<button type="button" data-sair style="height:36px;padding:0 18px;border-radius:9px;border:1px solid var(--border,#d5dbe4);background:transparent;color:var(--text,#13233a);font:inherit;font-size:12.5px;cursor:pointer">Sair do sistema</button>'
      +'</div>';
    if(!document.getElementById('sagaAguardaCss')){var st=document.createElement('style');st.id='sagaAguardaCss';
      st.textContent='.saga-ag-p{width:7px;height:7px;border-radius:50%;background:var(--gold,#2f6cd6);opacity:.25;animation:sagaAgP 1.2s cubic-bezier(.22,.78,.25,1) infinite}.saga-ag-p:nth-child(2){animation-delay:.2s}.saga-ag-p:nth-child(3){animation-delay:.4s}@keyframes sagaAgP{50%{opacity:1}}html.saga-sem-movimento .saga-ag-p{animation:none;opacity:.6}';
      (document.head||document.documentElement).appendChild(st);}
    t.querySelector('[data-sair]').addEventListener('click',function(){try{sessionStorage.removeItem(CHAVE_ENTRADA_OK);}catch(e){}global.sagaLogout();});
    return t;
  }
  function tirarAguardandoEntrada(t){
    if(!t)return;t.id='';
    if(semMovimentoTrava()){t.remove();return;}
    t.style.transition='opacity .26s cubic-bezier(.22,.78,.25,1)';t.style.opacity='0';
    setTimeout(function(){t.remove();},300);
  }

  // Janela do administrador: decidir os pedidos de entrada (aviso do sino 'acessos_pedido')
  async function abrirPedidosEntrada(ids){
    ids=(ids||[]).filter(Boolean);if(!ids.length)return;
    var dados=[];
    for(var i=0;i<ids.length;i++){try{var r=await global._sb.rpc('entrada_pedido_ver',{p_pedido:ids[i]});if(!r.error&&r.data)dados.push(r.data);}catch(e){}}
    var velho=document.getElementById('sagaPedidosEntrada');if(velho)velho.remove();
    var fundo=document.createElement('div');fundo.id='sagaPedidosEntrada';fundo.setAttribute('role','dialog');fundo.setAttribute('aria-modal','true');fundo.setAttribute('aria-labelledby','sagaPedTit');fundo.setAttribute('data-saga-movimento-proprio','');
    var mov=!semMovimentoTrava();
    fundo.style.cssText='position:fixed;inset:0;z-index:1500;background:rgba(8,14,26,.45);display:flex;align-items:flex-start;justify-content:center;padding:70px 16px 24px;overflow:auto;'+(mov?'opacity:0;transition:opacity .28s cubic-bezier(.22,.78,.25,1);':'');
    var fmtH=function(t){try{return new Date(t).toLocaleTimeString('pt-BR',{timeZone:'America/Maceio',hour:'2-digit',minute:'2-digit'});}catch(e){return '';}};
    var linhas=dados.length?dados.map(function(p){
      var feito=p.situacao!=='aguardando';
      return '<div data-ped="'+esc(p.id)+'" style="border:1px solid var(--border,#d5dbe4);border-radius:12px;padding:12px 14px;margin:0 0 10px">'
        +'<div style="font-size:13px;font-weight:600">'+esc(p.nome||'Colaborador')+'</div>'
        +'<div style="font-size:11.5px;color:var(--muted,#4a586e);line-height:1.5;margin:3px 0 10px">Internet '+esc(p.ip||'')+(p.aparelho?' · '+esc(p.aparelho):'')+' · pediu às '+fmtH(p.criado_em)+(p.ip_ja_autorizado?' · esta internet já está autorizada':'')+'</div>'
        +(feito?'<div style="font-size:12px">'+(p.situacao==='recusado'?'Recusado':'Autorizado'+(p.alcance==='hoje'?' (só naquele dia)':' (internet liberada para toda a equipe)'))+(p.decidido_por?' por '+esc(p.decidido_por):'')+(p.decidido_em?' às '+fmtH(p.decidido_em):'')+'.</div>'
          :'<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="saga-ped-btn principal" data-dec="autorizar">Autorizar esta internet</button><button type="button" class="saga-ped-btn perigo" data-dec="recusar">Recusar</button></div>')
        +'</div>';}).join(''):'<div style="font-size:12px;color:var(--muted,#4a586e)">Pedido não encontrado.</div>';
    fundo.innerHTML='<div style="width:100%;max-width:480px;background:var(--panel,#fff);color:var(--text,#13233a);border:1px solid var(--border,#d5dbe4);border-radius:16px;padding:20px 20px 16px;box-shadow:0 14px 40px rgba(0,0,0,.25);font-family:Montserrat,Arial,sans-serif">'
      +'<div id="sagaPedTit" style="font-family:Cormorant Garamond,serif;font-size:21px;font-weight:600;margin-bottom:4px">Pedido de entrada no SAGA</div>'
      +'<div style="font-size:11.5px;color:var(--muted,#4a586e);line-height:1.5;margin-bottom:14px">Colaborador tentando entrar de uma internet que ainda não está autorizada. "Autorizar esta internet" a libera de vez para toda a equipe com login ativo (entrada e ponto): ninguém precisa pedir de novo por ela e os outros pedidos da mesma internet se resolvem sozinhos. Para tirar depois: Ponto &gt; Acessos &gt; Internets e computadores.</div>'
      +linhas+'<div style="text-align:right;margin-top:6px"><button type="button" class="saga-ped-btn" data-fechar>Fechar</button></div></div>';
    if(!document.getElementById('sagaPedBtnCss')){var cs=document.createElement('style');cs.id='sagaPedBtnCss';
      cs.textContent='.saga-ped-btn{height:32px;padding:0 14px;border-radius:9px;border:1px solid var(--border,#d5dbe4);background:color-mix(in srgb,var(--text,#13233a) 4%,transparent);color:var(--text,#13233a);font:inherit;font-size:12px;font-weight:400;cursor:pointer;transition:background .2s,border-color .2s}'
        +'.saga-ped-btn:hover{border-color:var(--gold,#2f6cd6)}.saga-ped-btn.principal{border-color:color-mix(in srgb,var(--gold,#2f6cd6) 60%,transparent);background:color-mix(in srgb,var(--gold,#2f6cd6) 18%,transparent)}'
        +'.saga-ped-btn.perigo{color:#e5484d;border-color:color-mix(in srgb,#e5484d 45%,transparent);background:color-mix(in srgb,#e5484d 8%,transparent)}.saga-ped-btn:disabled{opacity:.55;cursor:default}';
      (document.head||document.documentElement).appendChild(cs);}
    document.body.appendChild(fundo);
    if(mov)requestAnimationFrame(function(){requestAnimationFrame(function(){fundo.style.opacity='1';});});
    var fechar=function(){if(mov){fundo.style.opacity='0';setTimeout(function(){fundo.remove();},300);}else fundo.remove();contarNaoLidas();};
    fundo.addEventListener('click',async function(e){
      if(e.target===fundo||e.target.closest('[data-fechar]')){fechar();return;}
      var b=e.target.closest('[data-dec]');if(!b)return;
      var cx=b.closest('[data-ped]'),id=cx.getAttribute('data-ped');
      cx.querySelectorAll('button').forEach(function(x){x.disabled=true;});
      try{
        var r=await global._sb.rpc('entrada_decidir',{p_pedido:id,p_decisao:b.getAttribute('data-dec')});
        if(r.error)throw r.error;
        var txt=b.getAttribute('data-dec')==='recusar'?'Entrada recusada.':'Internet liberada para toda a equipe: a tela da pessoa libera sozinha'+(r.data&&r.data.outros_resolvidos?' (e mais '+r.data.outros_resolvidos+' pedido(s) da mesma internet)':'')+'.';
        if(typeof global.showToast==='function')global.showToast(txt,'success');
        var bx=cx.querySelector('div:last-child');if(bx)bx.outerHTML='<div style="font-size:12px">'+esc(txt)+'</div>';
        if(b.getAttribute('data-dec')!=='recusar')setTimeout(function(){abrirPedidosEntrada(ids);},400);
      }catch(err){
        cx.querySelectorAll('button').forEach(function(x){x.disabled=false;});
        if(typeof global.showToast==='function')global.showToast('Não deu para gravar: '+((err&&err.message)||'erro'),'error');
      }
    });
    document.addEventListener('keydown',function esc1(e){if(e.key==='Escape'&&document.body.contains(fundo)){fechar();document.removeEventListener('keydown',esc1);}});
  }
  global.sagaAbrirPedidosEntrada=abrirPedidosEntrada;

  function ligarControleInatividade(){
    if(document.body.dataset.sagaInatividadeLigada)return;
    document.body.dataset.sagaInatividadeLigada='true';
    ['mousemove','mousedown','keydown','scroll','touchstart','wheel'].forEach(function(ev){
      document.addEventListener(ev,registrarAtividade,{passive:true,capture:true});
    });
    setInterval(verificarInatividade,60000);
    document.addEventListener('visibilitychange',function(){if(!document.hidden)verificarInatividade();});
    // Revalida o acesso em segundo plano quando passam os 30 minutos
    setInterval(function(){verificarAcesso(false);},60000);
  }

  // Tipos gravados pelos gatilhos do banco (notificar_nova_tarefa, notificar_mencao etc.)
  var TIPOS_NOTIF={
    distribuicao:{titulo:'Fichas da Captação',tela:'lista_processos_padrao_metalico.html?fase=captacao'},
    tarefa_prazo:{titulo:'Tarefa',tela:'minhas_tarefas.html'},
    tarefa_repasse:{titulo:'Tarefa repassada',tela:'minhas_tarefas.html'},
    chat_mensagem:{titulo:'Chat',tela:'chat_interno_padrao_metalico.html'},
    chat_reacao:{titulo:'Reação no Chat',tela:'chat_interno_padrao_metalico.html'},
    mencao:{titulo:'Menção'},
    nota_compartilhada:{titulo:'Nota compartilhada',tela:'notas.html'},
    retorno_captacao:{titulo:'Retornos de hoje',tela:'lista_processos_padrao_metalico.html?fase=captacao'},
    processo_parado:{titulo:'Processo parado',tela:'lista_processos_padrao_metalico.html?fase=juridico'},
    retorno_juridico:{titulo:'Retornos do Jurídico',tela:'lista_processos_padrao_metalico.html?fase=juridico'},
    acompanhamento:{titulo:'Fichas sem data de retorno',tela:'lista_processos_padrao_metalico.html?fase=captacao'},
    nao_protocolado:{titulo:'Ainda não protocolado',tela:'minhas_tarefas.html'},
    resumo_semanal:{titulo:'Resumo da semana',tela:'lista_processos_padrao_metalico.html?fase=juridico'},
    tarefa_hoje:{titulo:'Tarefa para hoje',tela:'minhas_tarefas.html'},
    tarefa_atrasada:{titulo:'Tarefa atrasada',tela:'minhas_tarefas.html'},
    compromisso_hoje:{titulo:'Compromisso hoje',tela:'calendario_padrao_metalico.html'},
    agenda_atribuida:{titulo:'Compromisso atribuído a você',tela:'calendario_padrao_metalico.html'},
    agenda_solicitacao:{titulo:'Pedido de atendimento',tela:'calendario_padrao_metalico.html'},
    agenda_resposta:{titulo:'Resposta da agenda',tela:'calendario_padrao_metalico.html'},
    movimentacao_cnj:{titulo:'Intimação',tela:'monitoramento_multi_oab.html'},
    tese_atualizacao:{titulo:'Atualização de tese',tela:'teses.html'},
    radar_novo:{titulo:'Radar de oportunidades',tela:'teses.html?aba=radar'},
    seguranca:{titulo:'Segurança',tela:'registro_atividades.html'}
  };
  function infoNotif(n){
    if(n&&n.referencia_tabela==='pedidos_busca')return {titulo:'Pedido de busca',tela:'pedidos_busca.html'};
    if(n&&n.referencia_tabela==='sugestoes')return {titulo:'Sugestão de melhoria',tela:'sugestoes.html'};
    if(n&&n.referencia_tabela==='ponto')return {titulo:'Ponto',tela:'ponto_eletronico_padrao_metalico.html'};
    if(n&&n.referencia_tabela==='ponto_home_office')return {titulo:'Pedido de home office',tela:'ponto_eletronico_padrao_metalico.html?aba=equipe'};
    if(n&&n.referencia_tabela==='meta_anuncios')return {titulo:'Robô do Meta',tela:'marketing_campanhas_padrao_metalico.html?aba=painel'};
    if(n&&n.referencia_tabela==='site_contatos')return {titulo:'Contatos do site',tela:'marketing_campanhas_padrao_metalico.html?aba=site'};
    if(n&&n.referencia_tabela==='datajud')return {titulo:'Andamento do processo',tela:'monitoramento_multi_oab.html?andamentos=1'};
    if(n&&n.referencia_tabela==='acessos_pedido')return {titulo:'Pedido de entrada',tela:'ponto_eletronico_padrao_metalico.html?aba=acessos'};
    if(n&&n.referencia_tabela==='acessos')return {titulo:'Entrada no sistema',tela:'ponto_eletronico_padrao_metalico.html?aba=acessos'};
    if(n&&n.referencia_tabela==='pagamentos')return {titulo:'Parcela vencida',tela:'financeiro.html?aba=parcelas'};
    if(n&&n.referencia_tabela==='armazenamento')return {titulo:'Armazenamento',tela:'configuracoes_padrao_metalico.html?aba=armazenamento'};
    if(n&&n.referencia_tabela==='saude')return {titulo:'Saúde do sistema',tela:'configuracoes_padrao_metalico.html?aba=saude'};
    if(n&&n.referencia_tabela==='pedidos_claude')return {titulo:'Pedidos do Claude',tela:'pedidos_claude.html'};
    if(n&&n.referencia_tabela==='disparos')return {titulo:'Disparos de e-mail',tela:'disparos_email.html'};
    if(n&&n.referencia_tabela==='premios')return {titulo:'Prêmio da Captação',tela:'premios.html'};
    if(n&&n.referencia_tabela==='relatorios')return {titulo:'Relatórios',tela:'relatorios_clientes.html'};
    if(n&&n.referencia_tabela==='agente_entregas')return {titulo:'Para aprovar',tela:'agentes_aprovar.html'};
    if(n&&n.referencia_tabela==='agente_recados')return {titulo:'Recados das agentes',tela:'agentes_aprovar.html'};
    if(n&&n.referencia_tabela==='renata_relatorios')return {titulo:'Relatório da Renata',tela:'agentes_aprovar.html?renata=1'};
    var t=TIPOS_NOTIF[n.tipo];
    if(t)return t;
    if(n.referencia_tabela==='tarefas')return {titulo:'Tarefa',tela:'minhas_tarefas.html'};
    return {titulo:'Aviso'};
  }
  // Sino agrupado: uma linha por tipo (Chat, Tarefas, Agenda, Mencoes, Outros), so com o que nao foi lido.
  // Clicar abre o lugar (o item exato quando ha um so) e tira o grupo do sino; o botao OK so dispensa.
  var GRUPOS_NOTIF=[
    {chave:'chat',titulo:'Chat',tipos:['chat_mensagem','chat_reacao'],tela:'chat_interno_padrao_metalico.html',um:'aviso do chat',varios:'avisos do chat',cor:'#e5484d'},
    {chave:'tarefas',titulo:'Tarefas',tipos:['tarefa_prazo','tarefa_repasse','tarefa_hoje','tarefa_atrasada'],tela:'minhas_tarefas.html',um:'aviso de tarefa',varios:'avisos de tarefas',cor:'#f59e0b'},
    {chave:'agenda',titulo:'Agenda',tipos:['compromisso_hoje','agenda_atribuida','agenda_solicitacao','agenda_resposta'],tela:'calendario_padrao_metalico.html',um:'aviso da agenda',varios:'avisos da agenda',cor:'#3b82f6'},
    {chave:'mencao',titulo:'Menções',tipos:['mencao'],tela:null,um:'menção em comentário',varios:'menções em comentários',cor:'#8b5cf6'},
    {chave:'intimacoes',titulo:'Intimações',tipos:['movimentacao_cnj'],tela:'monitoramento_multi_oab.html',um:'intimação nova',varios:'intimações novas',cor:'#14b8a6'},
    {chave:'marketing',titulo:'Marketing',tipos:['aprovacao'],tela:'marketing_campanhas_padrao_metalico.html?aba=materiais',um:'aviso do marketing',varios:'avisos do marketing',cor:'#f97316'},
    {chave:'captacao',titulo:'Captação',tipos:['distribuicao','retorno_captacao','acompanhamento'],tela:'lista_processos_padrao_metalico.html?fase=captacao',um:'aviso de fichas',varios:'avisos de fichas',cor:'#14b8a6'},
    {chave:'parados',titulo:'Processos parados e retornos',tipos:['processo_parado','nao_protocolado','retorno_juridico','resumo_semanal'],tela:'lista_processos_padrao_metalico.html?fase=juridico',um:'processo parado',varios:'processos parados',cor:'#d6452d'},
    {chave:'teses',titulo:'Teses e radar',tipos:['tese_atualizacao','radar_novo'],tela:'teses.html',um:'aviso de teses e radar',varios:'avisos de teses e radar',cor:'#0ea5e9'},
    {chave:'notas',titulo:'Notas',tipos:['nota_compartilhada'],tela:'notas.html',um:'nota compartilhada',varios:'notas compartilhadas',cor:'#eab308'},
    {chave:'seguranca',titulo:'Segurança',tipos:['seguranca'],tela:null,um:'alerta de segurança',varios:'alertas de segurança',cor:'#e5484d'},
    {chave:'buscas',titulo:'Pedidos de busca',tipos:[],tela:'pedidos_busca.html',um:'aviso de busca',varios:'avisos de busca',cor:'#0ea5e9'},
    {chave:'ponto',titulo:'Ponto',tipos:[],tela:'ponto_eletronico_padrao_metalico.html',um:'aviso do ponto',varios:'avisos do ponto',cor:'#d97706'},
    {chave:'sugestoes',titulo:'Sugestões de melhoria',tipos:[],tela:'sugestoes.html',um:'aviso de sugestão',varios:'avisos de sugestões',cor:'#c9a84c'},
    {chave:'andamentos',titulo:'Andamentos do CNJ',tipos:[],tela:'monitoramento_multi_oab.html?andamentos=1',um:'andamento novo',varios:'andamentos novos',cor:'#0891b2'},
    {chave:'acessos_pedido',titulo:'Pedidos de entrada',tipos:[],tela:'ponto_eletronico_padrao_metalico.html?aba=acessos',um:'pedido de entrada',varios:'pedidos de entrada',cor:'#e5484d'},
    {chave:'acessos',titulo:'Entradas no sistema',tipos:[],tela:'ponto_eletronico_padrao_metalico.html?aba=acessos',um:'entrada no sistema',varios:'entradas no sistema',cor:'#6366f1'},
    {chave:'pagamentos',titulo:'Pagamentos',tipos:[],tela:'financeiro.html?aba=parcelas',um:'parcela vencida',varios:'parcelas vencidas',cor:'#2fae7a'},
    {chave:'armazenamento',titulo:'Armazenamento',tipos:[],tela:'configuracoes_padrao_metalico.html?aba=armazenamento',um:'aviso de espaço',varios:'avisos de espaço',cor:'#0ea5e9'},
    {chave:'saude',titulo:'Saúde do sistema',tipos:[],tela:'configuracoes_padrao_metalico.html?aba=saude',um:'aviso de saúde do sistema',varios:'avisos de saúde do sistema',cor:'#e5484d'},
    {chave:'pedidos_claude',titulo:'Pedidos do Saga IA',tipos:[],tela:'pedidos_claude.html',um:'aviso de pedido do Saga IA',varios:'avisos de pedidos do Saga IA',cor:'#c9a84c'},
    {chave:'premios',titulo:'Prêmio da Captação',tipos:[],tela:'premios.html',um:'aviso do prêmio',varios:'avisos do prêmio',cor:'#c9a84c'},
    {chave:'relatorios',titulo:'Relatórios',tipos:[],tela:'relatorios_clientes.html',um:'aviso de relatório',varios:'avisos de relatórios',cor:'#0ea5e9'},
    {chave:'agentes',titulo:'Para aprovar',tipos:[],tela:'agentes_aprovar.html',um:'entrega para aprovar',varios:'entregas para aprovar',cor:'#c9a84c'},
    {chave:'site_contatos',titulo:'Contatos do site',tipos:[],tela:'marketing_campanhas_padrao_metalico.html?aba=site',um:'contato do site',varios:'contatos do site',cor:'#f97316'},
    {chave:'disparos',titulo:'Disparos de e-mail',tipos:[],tela:'disparos_email.html',um:'aviso dos disparos de e-mail',varios:'avisos dos disparos de e-mail',cor:'#f97316'},
    {chave:'outros',titulo:'Outros avisos',tipos:null,tela:null,um:'aviso',varios:'avisos',cor:'#64748b'}
  ];
  // Pedidos de busca (bloco 140) chegam com o tipo 'outro' e a referência 'pedidos_busca': têm grupo próprio no sino
  function grupoDe(n){
    if(n&&n.referencia_tabela==='pedidos_busca'){for(var i=0;i<GRUPOS_NOTIF.length;i++){if(GRUPOS_NOTIF[i].chave==='buscas')return GRUPOS_NOTIF[i];}}
    // Sugestões de melhoria (bloco 145): tipo 'outro' com a referência 'sugestoes', grupo próprio no sino
    // Lembrete da saída do ponto (bloco 146): tipo 'outro' com a referência 'ponto'
    if(n&&(n.referencia_tabela==='ponto'||n.referencia_tabela==='ponto_home_office')){for(var q=0;q<GRUPOS_NOTIF.length;q++){if(GRUPOS_NOTIF[q].chave==='ponto')return GRUPOS_NOTIF[q];}}
    if(n&&n.referencia_tabela==='sugestoes'){for(var k=0;k<GRUPOS_NOTIF.length;k++){if(GRUPOS_NOTIF[k].chave==='sugestoes')return GRUPOS_NOTIF[k];}}
    // Robô do Meta (bloco 150): tipo 'outro' com a referência 'meta_anuncios', vai para o grupo do Marketing
    if(n&&n.referencia_tabela==='meta_anuncios'){for(var mk=0;mk<GRUPOS_NOTIF.length;mk++){if(GRUPOS_NOTIF[mk].chave==='marketing')return GRUPOS_NOTIF[mk];}}
    // Contatos do site (blocos 709 a 711): tipo 'outro' com a referência 'site_contatos', grupo próprio no sino
    if(n&&n.referencia_tabela==='site_contatos'){for(var sc=0;sc<GRUPOS_NOTIF.length;sc++){if(GRUPOS_NOTIF[sc].chave==='site_contatos')return GRUPOS_NOTIF[sc];}}
    // Andamentos do CNJ (bloco 152): tipo 'outro' com a referência 'datajud', grupo próprio no sino
    if(n&&n.referencia_tabela==='datajud'){for(var dj=0;dj<GRUPOS_NOTIF.length;dj++){if(GRUPOS_NOTIF[dj].chave==='andamentos')return GRUPOS_NOTIF[dj];}}
    // Entradas no sistema (bloco 157, T150): 1ª entrada do dia de cada colaborador, só para o administrador geral
    if(n&&n.referencia_tabela==='acessos'){for(var ac=0;ac<GRUPOS_NOTIF.length;ac++){if(GRUPOS_NOTIF[ac].chave==='acessos')return GRUPOS_NOTIF[ac];}}
    // Pedido de entrada por internet não autorizada (bloco 181, T165): grupo próprio, abre a janela de decisão
    if(n&&n.referencia_tabela==='acessos_pedido'){for(var ap=0;ap<GRUPOS_NOTIF.length;ap++){if(GRUPOS_NOTIF[ap].chave==='acessos_pedido')return GRUPOS_NOTIF[ap];}}
    // Parcela vencida e não paga (bloco 167, T159): tipo 'outro' com a referência 'pagamentos', grupo próprio no sino
    if(n&&n.referencia_tabela==='pagamentos'){for(var pg=0;pg<GRUPOS_NOTIF.length;pg++){if(GRUPOS_NOTIF[pg].chave==='pagamentos')return GRUPOS_NOTIF[pg];}}
    // Espaço do banco ou dos arquivos acima do limite (bloco 177, T163): grupo próprio no sino
    if(n&&n.referencia_tabela==='armazenamento'){for(var am=0;am<GRUPOS_NOTIF.length;am++){if(GRUPOS_NOTIF[am].chave==='armazenamento')return GRUPOS_NOTIF[am];}}
    if(n&&n.referencia_tabela==='saude'){for(var sd=0;sd<GRUPOS_NOTIF.length;sd++){if(GRUPOS_NOTIF[sd].chave==='saude')return GRUPOS_NOTIF[sd];}}
    // Pedido do Claude esperando há mais de 3 dias (bloco 186, T166): grupo próprio no sino
    if(n&&n.referencia_tabela==='pedidos_claude'){for(var pc=0;pc<GRUPOS_NOTIF.length;pc++){if(GRUPOS_NOTIF[pc].chave==='pedidos_claude')return GRUPOS_NOTIF[pc];}}
    // Disparos de e-mail (bloco 206, T179): remetente com erro ou e-mails que não saíram
    if(n&&n.referencia_tabela==='disparos'){for(var de=0;de<GRUPOS_NOTIF.length;de++){if(GRUPOS_NOTIF[de].chave==='disparos')return GRUPOS_NOTIF[de];}}
    // Prêmio da Captação (blocos 222-224, T164): validação, fechamento, ajuste e estorno
    // Relatórios dos clientes (blocos 244 e 245, T192): pedido novo, pronto, enviado e pedido parado
    if(n&&n.referencia_tabela==='relatorios'){for(var rl=0;rl<GRUPOS_NOTIF.length;rl++){if(GRUPOS_NOTIF[rl].chave==='relatorios')return GRUPOS_NOTIF[rl];}}
    if(n&&(n.referencia_tabela==='agente_entregas'||n.referencia_tabela==='agente_recados'||n.referencia_tabela==='renata_relatorios')){for(var ae=0;ae<GRUPOS_NOTIF.length;ae++){if(GRUPOS_NOTIF[ae].chave==='agentes')return GRUPOS_NOTIF[ae];}}
    if(n&&n.referencia_tabela==='premios'){for(var pm=0;pm<GRUPOS_NOTIF.length;pm++){if(GRUPOS_NOTIF[pm].chave==='premios')return GRUPOS_NOTIF[pm];}}
    return grupoDoTipo(n&&n.tipo);
  }
  function grupoDoTipo(tipo){
    for(var i=0;i<GRUPOS_NOTIF.length-1;i++){if(GRUPOS_NOTIF[i].tipos.indexOf(tipo)!==-1)return GRUPOS_NOTIF[i];}
    return GRUPOS_NOTIF[GRUPOS_NOTIF.length-1];
  }
  // Avisos que a pessoa desligou nas Configuracoes nao entram no sino
  var _avisosDesligados=[];
  // Logo do escritorio (Configuracoes > Escritorio) no lugar do escudo e do nome na barra do alto
  function aplicarMarca(logo,nome){
    try{if(logo)localStorage.setItem('saga-logo',logo);else localStorage.removeItem('saga-logo');if(nome)localStorage.setItem('saga-escritorio',nome);}catch(e){}
    var br=document.querySelector('#topbarSaga .brand');if(!br)return;
    var img=br.querySelector('.brand-logo');
    if(logo){
      if(!img){img=document.createElement('img');img.className='brand-logo';br.appendChild(img);}
      img.alt=nome||'Logo do escritório';if(img.getAttribute('src')!==logo)img.src=logo;
      br.classList.add('com-logo');
    }else{if(img)img.remove();br.classList.remove('com-logo');}
  }
  async function carregarMarca(){
    if(!global._sb)return;
    try{var ini=await global.sagaInicio();if(ini&&ini.escritorio){aplicarMarca(ini.escritorio.logo||null,ini.escritorio.nome||'');return;}}catch(e){}
    try{var r=await global._sb.rpc('escritorio_publico');if(!r.error&&r.data)aplicarMarca(r.data.logo||null,r.data.nome||'');}catch(e){}
  }
  // Troca só o texto das iniciais; mexer em textContent apagaria a foto (e ela reapareceria piscando)
  function definirIniciaisAvatar(av,ini){
    var no=null;for(var i=0;i<av.childNodes.length;i++){if(av.childNodes[i].nodeType===3){no=av.childNodes[i];break;}}
    if(no){if(no.nodeValue!==ini)no.nodeValue=ini;}else av.insertBefore(document.createTextNode(ini),av.firstChild);
  }
  function mostrarFotoAvatar(url){
    var av=document.getElementById('avatarTop');if(!av)return;
    try{if(url)localStorage.setItem('saga-foto',url);else localStorage.removeItem('saga-foto');}catch(e){}
    var img=av.querySelector('img');
    if(url){
      if(!img){img=document.createElement('img');img.alt='';img.decoding='async';
        // carregou: as iniciais saem do desenho (data-saga-foto-ok, regra no saga_tema.css); falhou: tira a imagem e
        // as iniciais voltam (nunca o ícone de imagem quebrada nem a letra por cima da foto)
        img.onload=function(){img.setAttribute('data-saga-foto-ok','');};
        img.onerror=function(){var u=img.getAttribute('src');img.remove();try{if(localStorage.getItem('saga-foto')===u)localStorage.removeItem('saga-foto');}catch(e){}
          var m=document.getElementById('avatarPopFoto');if(m){var mi=m.querySelector('img');if(mi)mi.remove();}};
        av.appendChild(img);}
      // só troca o endereço se mudou: reatribuir o mesmo endereço recarrega a imagem e ela pisca
      if(img.getAttribute('src')!==url){img.removeAttribute('data-saga-foto-ok');img.src=url;}
    }
    else if(img)img.remove();
  }
  // Fotos da equipe em toda a tela: qualquer bolinha com data-saga-nome (ou data-saga-usuario)
  // mostra a foto da pessoa, se ela tiver; sem foto continuam as iniciais.
  var _fotosPorId={},_fotosPorNome={},_fotosAgendado=false;
  function normalizarNome(n){return String(n||'').trim().toLowerCase();}
  function guardarFotos(lista){
    _fotosPorId={};_fotosPorNome={};
    lista.forEach(function(u){if(u.f){_fotosPorId[u.i]=u.f;_fotosPorNome[normalizarNome(u.n)]=u.f;}});
  }
  try{guardarFotos(JSON.parse(localStorage.getItem('saga-fotos-equipe')||'[]'));}catch(e){}
  // 28/12/2026 (Dr. Victor: "se tem a imagem, não pode ter as letras por cima da imagem"): avatar COM foto mostra SÓ a
  // foto. As iniciais ficam no texto (outras partes leem), mas saem do desenho: letra, preenchimento, halo e fio das
  // LETRAS LEGÍVEIS transparentes/zerados (no Vidro claro o halo branco fixo desenhava "VM" por cima da foto). A foto só
  // entra depois de CARREGADA; foto que falha continua com as iniciais. Marca: data-saga-com-foto (regra no saga_tema.css).
  var _fotoEstado={};
  function fotoPronta(url){
    if(_fotoEstado[url]==='ok')return true;
    if(!_fotoEstado[url]){_fotoEstado[url]='carregando';var im=new Image();
      im.onload=function(){_fotoEstado[url]='ok';agendarFotos();};
      im.onerror=function(){_fotoEstado[url]='erro';};
      im.src=url;}
    return false;
  }
  var FOTO_PROPS=['background-image','background-size','background-position','color','-webkit-text-fill-color','text-shadow','-webkit-text-stroke-width'];
  function aplicarFotos(){
    _fotosAgendado=false;
    document.querySelectorAll('[data-saga-usuario],[data-saga-nome]').forEach(function(el){
      var url=_fotosPorId[el.getAttribute('data-saga-usuario')]||_fotosPorNome[normalizarNome(el.getAttribute('data-saga-nome'))]||'';
      if(url&&!fotoPronta(url))url='';
      if((el.dataset.sagaFoto||'')===url)return;
      el.dataset.sagaFoto=url;
      if(url){
        el.style.setProperty('background-image','url('+JSON.stringify(url)+')','important');
        el.style.setProperty('background-size','cover','important');
        el.style.setProperty('background-position','center','important');
        el.style.setProperty('color','transparent','important');
        el.style.setProperty('-webkit-text-fill-color','transparent','important');
        el.style.setProperty('text-shadow','none','important');
        el.style.setProperty('-webkit-text-stroke-width','0','important');
        el.setAttribute('data-saga-com-foto','');
      }else{
        FOTO_PROPS.forEach(function(k){el.style.removeProperty(k);});
        el.removeAttribute('data-saga-com-foto');
      }
    });
  }
  function agendarFotos(){if(_fotosAgendado)return;_fotosAgendado=true;requestAnimationFrame(aplicarFotos);}
  if(window.MutationObserver){
    new MutationObserver(agendarFotos).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-saga-nome','data-saga-usuario']});
  }
  async function carregarFotosEquipe(){
    if(!global._sb)return;
    try{
      var ini=await global.sagaInicio();
      var r=ini&&Array.isArray(ini.equipe)?{data:ini.equipe}:await global._sb.from('usuarios').select('id,nome_completo,foto_url');
      if(r.error||!r.data)return;
      var lista=r.data.map(function(u){return {i:u.id,n:u.nome_completo,f:u.foto_url||''};});
      guardarFotos(lista);
      try{localStorage.setItem('saga-fotos-equipe',JSON.stringify(lista.filter(function(u){return u.f;})));}catch(e){}
      agendarFotos();
    }catch(e){}
  }
  function agruparNotif(lista){
    var mapa={};
    lista.forEach(function(n){var g=grupoDe(n);if(_avisosDesligados.indexOf(g.chave)>=0)return;(mapa[g.chave]=mapa[g.chave]||{grupo:g,itens:[]}).itens.push(n);});
    return GRUPOS_NOTIF.filter(function(g){return mapa[g.chave];}).map(function(g){return mapa[g.chave];});
  }
  // devolve null quando o banco gravou, ou o erro (o "OK" do aviso desfaz o risco e mostra o motivo)
  async function marcarLidas(ids){
    if(!ids.length)return null;
    try{var r=await global._sb.from('notificacoes').update({lida:true}).in('id',ids);if(r&&r.error)return r.error;avisarAbasNotif();return null;}catch(e){return e;}
  }
  // 26/12/2026 (Dr. Victor): o OK num aviso vale também nas outras abas abertas (o número do sino desce lá também)
  var _canalNotif=null;
  try{if(global.BroadcastChannel){_canalNotif=new BroadcastChannel('saga-notif');_canalNotif.onmessage=function(){
    var pop=document.getElementById('notifPop');
    if(pop&&pop.classList.contains('open')&&!pop.querySelector('.notif-saindo'))carregarNotificacoes();else contarNaoLidas();
  };}}catch(e){}
  function avisarAbasNotif(){try{if(_canalNotif)_canalNotif.postMessage({lidas:Date.now()});}catch(e){}}
  // quantidade de verdade de cada grupo e os pares tipo + tabela dele (bloco 702)
  function totaisNotif(grupos,dados){
    var m={};grupos.forEach(function(g){g.total=0;g.pares=[];g.ate=dados.ate;m[g.grupo.chave]=g;});
    (dados.grupos||[]).forEach(function(p){var g=m[grupoDe(p).chave];if(g){g.total+=Number(p.n)||0;g.pares.push(p);}});
  }
  // "OK" e "marcar todos": o grupo INTEIRO, também o que não coube na lista; aviso que chegou depois de abrir o sino fica
  async function marcarGrupoLido(g){
    if(!g.pares||!(g.total>g.itens.length))return marcarLidas(g.itens.map(function(n){return n.id;}));
    try{var rs=await Promise.all(g.pares.map(function(p){
      var q=global._sb.from('notificacoes').update({lida:true}).eq('usuario_id',_perfilAtual.id).eq('lida',false).eq('tipo',p.tipo).lte('criado_em',g.ate);
      return Promise.resolve(p.referencia_tabela==null?q.is('referencia_tabela',null):q.eq('referencia_tabela',p.referencia_tabela));
    }));
    for(var i=0;i<rs.length;i++){if(rs[i]&&rs[i].error)return rs[i].error;}
    avisarAbasNotif();return null;}catch(e){return e;}
  }
  async function abrirGrupoNotif(g,elGrupo){
    var ids=g.itens.map(function(n){return n.id;});
    // pedidos de entrada: a janela de decisão (o aviso some quando o pedido é decidido)
    if(g.grupo.chave==='acessos_pedido'){var vistos={};abrirPedidosEntrada(g.itens.map(function(n){return n.referencia_id;}).filter(function(x){if(!x||vistos[x])return false;vistos[x]=1;return true;}));return;}
    // Um item so (ou todos do mesmo item): vai direto nele
    var refs={};g.itens.forEach(function(n){refs[n.referencia_id||n.id]=1;});
    if(Object.keys(refs).length===1){await abrirNotificacao(g.itens[0],ids);return;}
    // 09/12 (Dr. Victor: "quero o sino abrindo também"): grupo com vários itens abre a LISTINHA com cada aviso, e cada
    // aviso abre o seu item (antes marcava todos como lidos e só levava à lista da tela)
    var sub=elGrupo&&elGrupo.nextElementSibling;
    if(sub&&sub.classList.contains('notif-sub')){
      var abrir=sub.hidden;elGrupo.setAttribute('aria-expanded',abrir?'true':'false');elGrupo.classList.toggle('notif-grupo-aberto',abrir);
      if(global.sagaRecolher)global.sagaRecolher(sub,!abrir);else sub.hidden=!abrir;
      return;
    }
    await marcarLidas(ids);
    if(g.grupo.tela)global.sagaIrPara(g.grupo.tela);
    else carregarNotificacoes();
  }
  // um aviso por item (avisos repetidos do mesmo item viram uma linha só e são marcados juntos)
  function itensSubNotif(g){
    if(g._sub)return g._sub;
    var m={},l=[];
    g.itens.forEach(function(n){var k=n.referencia_id||n.id;if(!m[k]){m[k]={n:n,ids:[]};l.push(m[k]);}m[k].ids.push(n.id);});
    return (g._sub=l);
  }
  var SUB_MAX=40;
  function htmlSubNotif(g,i){
    if(g.grupo.chave==='acessos_pedido')return '';
    var l=itensSubNotif(g);if(l.length<2)return '';
    return '<div class="notif-sub" hidden data-sub="'+i+'">'+l.slice(0,SUB_MAX).map(function(it,j){
      var txt=it.n.resumo||g.grupo.titulo;
      return '<div class="notif-sub-linha" data-linha="'+i+':'+j+'"><button type="button" class="notif-sub-item" data-sub-item="'+i+':'+j+'" title="Abrir este aviso">'
        +'<span class="notif-sub-txt"><span class="notif-risca">'+esc(txt)+'</span>'+(it.ids.length>1?' <span class="notif-sub-n">('+it.ids.length+' avisos)</span>':'')+'</span>'
        +'<span class="notif-sub-hora">'+formatarDataRel(it.n.criado_em)+'</span></button>'
        +'<button type="button" class="notif-ok notif-ok-um" data-ok-um="'+i+':'+j+'" title="Marcar como lido sem abrir" aria-label="'+esc('OK, marcar como lido sem abrir: '+txt)+'">OK</button></div>';
    }).join('')
    +(g.grupo.tela?'<button type="button" class="notif-sub-tela" data-sub-tela="'+i+'">'+((g.total||0)>g.itens.length?'Mais '+(g.total-g.itens.length)+': ':l.length>SUB_MAX?'Mais '+(l.length-SUB_MAX)+': ':'')+'Abrir a tela '+esc(g.grupo.titulo)+' e marcar todos como lidos ↗</button>':'')
    +'</div>';
  }

  async function abrirNotificacao(n,idsParaMarcar){
    if(n&&n.referencia_tabela==='acessos_pedido'){abrirPedidosEntrada([n.referencia_id]);return;}
    await marcarLidas(idsParaMarcar||(n.lida?[]:[n.id]));
    if(n.tipo==='distribuicao'){global.sagaIrPara('lista_processos_padrao_metalico.html?fase=captacao');return;}
    if(n.referencia_tabela==='pedidos_busca'){
      try{
        var pb=n.referencia_id?await global._sb.from('pedidos_busca').select('id,pessoa_id,situacao,pedido_por_id').eq('id',n.referencia_id).maybeSingle():null;
        if(pb&&pb.data){
          var meu=_perfilAtual&&pb.data.pedido_por_id===_perfilAtual.id;
          if(meu&&(pb.data.situacao==='pronto'||pb.data.situacao==='nao_encontrado'))global.sagaIrPara('ficha_cliente_padrao_metalico_FINAL.html?pessoa_id='+encodeURIComponent(pb.data.pessoa_id)+'&aba=localizacao&pedido_busca='+encodeURIComponent(pb.data.id));
          else global.sagaIrPara('pedidos_busca.html?pedido='+encodeURIComponent(pb.data.id));
          return;
        }
      }catch(e){}
      global.sagaIrPara('pedidos_busca.html');return;
    }
    if(n.referencia_tabela==='ponto'){global.sagaIrPara('ponto_eletronico_padrao_metalico.html');return;}
    if(n.referencia_tabela==='ponto_home_office'){global.sagaIrPara('ponto_eletronico_padrao_metalico.html?aba=equipe');return;}
    if(n.referencia_tabela==='acessos'){global.sagaIrPara('ponto_eletronico_padrao_metalico.html?aba=acessos');return;}
    if(n.referencia_tabela==='armazenamento'){global.sagaIrPara('configuracoes_padrao_metalico.html?aba=armazenamento');return;}
    if(n.referencia_tabela==='saude'){global.sagaIrPara('configuracoes_padrao_metalico.html?aba=saude');return;}
    if(n.referencia_tabela==='pedidos_claude'){global.sagaIrPara('pedidos_claude.html');return;}
    if(n.referencia_tabela==='agente_entregas'){global.sagaIrPara('agentes_aprovar.html');return;}
    if(n.referencia_tabela==='agente_recados'){global.sagaIrPara('agentes_aprovar.html?recados='+encodeURIComponent(n.referencia_id||''));return;}
    if(n.referencia_tabela==='renata_relatorios'){global.sagaIrPara('agentes_aprovar.html?renata='+encodeURIComponent(n.referencia_id||'1'));return;}
    if(n.referencia_tabela==='premios'){global.sagaIrPara('premios.html?aba=meu');return;}
    if(n.referencia_tabela==='relatorios'){
      try{var rq=n.referencia_id?await global._sb.from('relatorios_pedidos').select('processo_id').eq('id',n.referencia_id).maybeSingle():null;
        if(rq&&rq.data&&rq.data.processo_id){global.sagaIrPara('relatorios_clientes.html?processo='+encodeURIComponent(rq.data.processo_id));return;}}catch(e){}
      global.sagaIrPara('relatorios_clientes.html');return;
    }
    if(n.referencia_tabela==='disparos'){global.sagaIrPara(n.referencia_id?'disparos_email.html?aba=contas':'disparos_email.html?aba=erros');return;}
    if(n.referencia_tabela==='meta_anuncios'){global.sagaIrPara('marketing_campanhas_padrao_metalico.html?aba=painel');return;}
    if(n.referencia_tabela==='site_contatos'){global.sagaIrPara('marketing_campanhas_padrao_metalico.html?aba=site'+(n.referencia_id?'&contato='+encodeURIComponent(n.referencia_id):''));return;}
    // parcela vencida (bloco 167): abre a ficha do cliente no bloco Pagamentos; sem achar a parcela, a aba Parcelas do Financeiro
    if(n.referencia_tabela==='pagamentos'){
      try{
        var pq=n.referencia_id?await global._sb.from('pagamentos_parcelas').select('id,acordo_id').eq('id',n.referencia_id).maybeSingle():null;
        var pa=pq&&pq.data&&pq.data.acordo_id?await global._sb.from('pagamentos_acordos').select('id,pessoa_id').eq('id',pq.data.acordo_id).maybeSingle():null;
        if(pa&&pa.data&&pa.data.pessoa_id){global.sagaIrPara('ficha_cliente_padrao_metalico_FINAL.html?pessoa_id='+encodeURIComponent(pa.data.pessoa_id)+'&foco=pagamentos');return;}
      }catch(e){}
      global.sagaIrPara('financeiro.html?aba=parcelas');return;
    }
    // andamento novo: abre a ficha no processo, já no quadro dos andamentos; aviso do robô (sem processo): a janela dos andamentos
    if(n.referencia_tabela==='datajud'){global.sagaIrPara(n.referencia_id?'ficha_cliente_padrao_metalico_FINAL.html?processo_id='+encodeURIComponent(n.referencia_id)+'&foco=andamentos':'monitoramento_multi_oab.html?andamentos=1');return;}
    if(n.referencia_tabela==='sugestoes'){global.sagaIrPara('sugestoes.html'+(n.referencia_id?'?id='+encodeURIComponent(n.referencia_id):''));return;}
    // Leva direto ao item: tarefa aberta, compromisso no dia, conversa do chat, comentarios do processo
    try{
      var d=await global._sb.rpc('destino_notificacao',{p_id:n.id});
      if(d.data&&d.data.tela){
        var p=new URLSearchParams();
        Object.keys(d.data).forEach(function(k){if(k!=='tela'&&d.data[k])p.set(k,d.data[k]);});
        global.sagaIrPara(d.data.tela+'?'+p.toString());
        return;
      }
    }catch(e){}
    var tela=infoNotif(n).tela;
    if(tela)global.sagaIrPara(tela);
    else contarNaoLidas();
  }

  // ===== OK no aviso do sino: risca, escorrega para o lado e sai (26/12/2026, Dr. Victor) =====
  // "quando eu der o OK, ela risca e escorrega para o lado, e posso fazer isso individualmente ou em todas da mesma categoria".
  // OK de um aviso: o texto é riscado na hora (da esquerda para a direita); quando o banco confirma, a linha escorrega para o
  // lado e a lista fecha o buraco. "OK em todos" do grupo faz o mesmo nos avisos do grupo, em cascata curta, numa gravação só.
  // Se o banco recusar, o risco é desfeito, nada some e o motivo aparece no alto do sino. No celular, deslizar o dedo para o
  // lado no aviso também dá o OK. Com "Efeitos de movimento" desligado, sai na hora.
  var NOTIF_CURVA='cubic-bezier(.22,.78,.25,1)';
  function notifSemMovimento(){try{return localStorage.getItem('saga-movimento')==='reduzido';}catch(e){return false;}}
  function notifEspera(ms){return new Promise(function(r){setTimeout(r,ms);});}
  // ===== Painel do sino abre e fecha com o PRÓPRIO movimento (28/12/2026, Dr. Victor: "quando eu fecho, ela abre uma aba muito
  // grande e depois fecha; tem que fechar daquele momento que está ali, e quero um efeitozinho ao abrir e ao fechar") =====
  // Causa achada: ao fechar, o saga_guard fazia uma CÓPIA do painel para o efeito de sumir; a cópia perdia o id e, com ele, o
  // limite de altura (#topbarSaga #notifPop{max-height:440px}): aparecia com a lista inteira (691 px no teste) e só então sumia.
  // Agora o painel é marcado data-saga-movimento-proprio (o saga_guard não anima nem copia) e faz aqui o movimento dele:
  // ABRIR = opacidade 0→1 + leve descida e escala a partir do sino; FECHAR = o próprio painel, no tamanho e na rolagem em
  // que está, sobe um pouco e some. Usa translate/scale (o transform do painel é fixado com !important no computador).
  // Trocar no meio (abrir enquanto fecha) parte do ponto em que está. "Efeitos de movimento" desligado: troca na hora.
  function ligarMovimentoSino(){
    var p=document.getElementById('notifPop');
    if(!p||p.dataset.sagaMovSino)return;
    p.dataset.sagaMovSino='1';
    p.setAttribute('data-saga-movimento-proprio','');
    var aberto=p.classList.contains('open'),anim=null,rolagem=0;
    p.addEventListener('scroll',function(){if(aberto)rolagem=p.scrollTop;},{passive:true});
    function semMov(){return notifSemMovimento()||document.documentElement.classList.contains('saga-sem-movimento')||!p.animate;}
    function limpar(){p.style.removeProperty('display');p.style.removeProperty('pointer-events');}
    new MutationObserver(function(){
      var agora=p.classList.contains('open');
      if(agora===aberto)return;
      aberto=agora;
      // ponto em que está (se um movimento estava no meio, continua dali, sem pular)
      var cs=getComputedStyle(p),de={opacity:cs.opacity,translate:cs.translate==='none'?'0px 0px':cs.translate,scale:cs.scale==='none'?'1':cs.scale};
      var estava=!!anim;
      if(anim){var a=anim;anim=null;a.onfinish=null;a.cancel();}
      var origem=sagaCelular()?'top center':'top right';
      if(agora){
        limpar();
        if(semMov())return;
        if(!estava)de={opacity:'0',translate:'0px -8px',scale:'.96'};
        if(rolagem)p.scrollTop=rolagem;
        anim=p.animate([{opacity:de.opacity,translate:de.translate,scale:de.scale,transformOrigin:origem},{opacity:'1',translate:'0px 0px',scale:'1',transformOrigin:origem}],{duration:260,easing:NOTIF_CURVA});
        anim.onfinish=function(){anim=null;};
      }else{
        rolagem=rolagem||0;
        if(semMov()){limpar();rolagem=0;return;}
        if(!estava)de={opacity:'1',translate:'0px 0px',scale:'1'};
        // o painel continua à vista (sem clique) enquanto some, no tamanho e na rolagem em que estava
        p.style.setProperty('display','block','important');
        p.style.setProperty('pointer-events','none','important');
        p.scrollTop=rolagem;
        var fim=function(){anim=null;limpar();rolagem=0;};
        anim=p.animate([{opacity:de.opacity,translate:de.translate,scale:de.scale,transformOrigin:origem},{opacity:'0',translate:'0px -6px',scale:'.97',transformOrigin:origem}],{duration:200,easing:NOTIF_CURVA,fill:'forwards'});
        anim.onfinish=function(){var a=anim;fim();if(a)a.cancel();};
      }
    }).observe(p,{attributes:true,attributeFilter:['class']});
    // Esc fecha o painel do sino (com janela aberta por cima, o Esc é dela); o foco volta para o sino
    document.addEventListener('keydown',function(e){
      if(e.key!=='Escape'||e.defaultPrevented||!p.classList.contains('open'))return;
      if(window.sagaJanelaAberta&&window.sagaJanelaAberta())return;
      var dentro=p.contains(document.activeElement);
      p.classList.remove('open');
      var b=document.getElementById('notifBtn');if(b&&dentro)try{b.focus({preventScroll:true});}catch(x){}
    });
  }
  // escorrega (dir 1 = para a direita, -1 = para a esquerda) e recolhe a altura; no fim tira o elemento
  function notifSair(el,dir,atraso){
    return new Promise(function(fim){
      if(!el||!el.isConnected){fim();return;}
      if(notifSemMovimento()){el.remove();fim();return;}
      setTimeout(function(){
        if(!el.isConnected){fim();return;}
        el.classList.add('notif-saindo');
        el.style.transition='transform 300ms '+NOTIF_CURVA+',opacity 260ms '+NOTIF_CURVA;
        void el.offsetWidth;
        el.style.transform='translateX('+(dir<0?'-':'')+'110%)';el.style.opacity='0';
        setTimeout(function(){
          el.style.boxSizing='border-box';el.style.height=el.offsetHeight+'px';el.style.overflow='hidden';
          void el.offsetHeight;
          el.style.transition=['height','padding-top','padding-bottom','margin-top','margin-bottom','border-top-width','border-bottom-width'].map(function(k){return k+' 260ms '+NOTIF_CURVA;}).join(',');
          el.style.height='0px';el.style.paddingTop='0px';el.style.paddingBottom='0px';el.style.marginTop='0px';el.style.marginBottom='0px';el.style.borderTopWidth='0px';el.style.borderBottomWidth='0px';
          setTimeout(function(){el.remove();fim();},270);
        },230);
      },atraso||0);
    });
  }
  function notifRiscar(el,atraso){
    if(!el)return;
    if(notifSemMovimento()||!atraso){el.classList.add('notif-riscado');return;}
    setTimeout(function(){if(el.isConnected)el.classList.add('notif-riscado');},atraso);
  }
  function notifDesfazer(els){
    els.forEach(function(el){if(!el)return;el.classList.remove('notif-riscado','notif-saindo','notif-arrastando');el.style.transition='transform 220ms '+NOTIF_CURVA;el.style.transform='';el.style.opacity='';
      el.querySelectorAll('button').forEach(function(b){b.disabled=false;});});
  }
  function notifErro(pop,erro){
    var cx=pop.querySelector('.notif-erro');
    if(!cx){cx=document.createElement('div');cx.className='notif-erro';cx.setAttribute('role','alert');var t=pop.querySelector('.pop-title');if(t&&t.nextSibling)pop.insertBefore(cx,t.nextSibling);else pop.appendChild(cx);}
    var motivo=global.sagaErroBanco?global.sagaErroBanco(erro):((erro&&erro.message)||'erro desconhecido');
    cx.textContent='Não deu para marcar como lido: '+motivo+'. O aviso continua no sino; tente de novo.';
  }
  function ligarOkNotif(pop,grupos){
    var idxGrupo=function(i){return pop.querySelector('.notif-grupo[data-grupo="'+i+'"]');};
    grupos.forEach(function(g){g._restam=g.total||g.itens.length;});
    function restantes(){return grupos.filter(function(g){return !g._fora;}).length;}
    function depoisDeSair(){
      atualizarBadgeNotif(restantes());
      if(!restantes()){
        var b=document.getElementById('btnMarcarTodasLidas');if(b)b.remove();
        if(!pop.querySelector('.notif-vazio')){var v=document.createElement('div');v.className='notif-vazio';v.textContent='Nenhuma notificação nova.';pop.appendChild(v);}
      }
    }
    function focoDepois(antes){
      var a=document.activeElement;if(a&&a!==document.body&&pop.contains(a)&&a.isConnected)return;
      var prox=antes&&antes.isConnected?antes:null;
      var alvo=(prox&&prox.querySelector('.notif-ok'))||pop.querySelector('.notif-ok:not([disabled])')||pop.querySelector('.pop-title');
      if(alvo){if(!alvo.hasAttribute('tabindex')&&alvo.tagName!=='BUTTON')alvo.setAttribute('tabindex','-1');try{alvo.focus({preventScroll:true});}catch(e){}}
    }
    function mostrarQtd(i,g){
      var el=idxGrupo(i);if(!el)return;
      var q=Math.max(0,g._restam),b=el.querySelector('.notif-grupo-qtd'),d=el.querySelector('.notif-grupo-desc');
      if(b)b.textContent=q>99?'99+':String(q);
      if(d)d.textContent='· '+q+' '+(q===1?g.grupo.um:g.grupo.varios);
      var ok=el.querySelector('[data-ok]');
      if(ok&&q<=1){ok.textContent='OK';ok.title='Marcar como lido sem abrir';ok.setAttribute('aria-label','OK, marcar como lido sem abrir: '+g.grupo.titulo);}
    }
    // um aviso da listinha
    async function okUm(chave,dir){
      var k=chave.split(':'),i=+k[0],g=grupos[i],it=itensSubNotif(g)[+k[1]],linha=pop.querySelector('[data-linha="'+chave+'"]');
      if(!it||!linha||linha.classList.contains('notif-riscado'))return;
      linha.querySelectorAll('button').forEach(function(b){b.disabled=true;});
      notifRiscar(linha);
      var r=await Promise.all([marcarLidas(it.ids),notifEspera(notifSemMovimento()?0:280)]);
      if(r[0]){notifDesfazer([linha]);notifErro(pop,r[0]);return;}
      var erroAntigo=pop.querySelector('.notif-erro');if(erroAntigo)erroAntigo.remove();
      var prox=linha.nextElementSibling&&linha.nextElementSibling.classList.contains('notif-sub-linha')?linha.nextElementSibling:linha.previousElementSibling;
      g._restam-=it.ids.length;it._lido=true;mostrarQtd(i,g);
      await notifSair(linha,dir||1);
      if(global.sagaFalar)global.sagaFalar('Aviso marcado como lido');
      var sub=pop.querySelector('.notif-sub[data-sub="'+i+'"]');
      var sobram=sub?sub.querySelectorAll('.notif-sub-linha').length:0;
      if(g._restam<=0||(!sobram&&!(g.total>g.itens.length))){
        g._fora=true;var gr=idxGrupo(i);if(sub)sub.remove();await notifSair(gr,dir||1);depoisDeSair();focoDepois(null);
      }else{atualizarBadgeNotif(restantes());focoDepois(prox);}
    }
    // o grupo inteiro: risca em cascata, grava uma vez, escorrega em cascata
    async function okGrupo(i,dir){
      var g=grupos[i],gr=idxGrupo(i);if(!gr||g._fora||gr.classList.contains('notif-riscado'))return;
      var sub=pop.querySelector('.notif-sub[data-sub="'+i+'"]');
      var linhas=sub&&!sub.hidden?Array.prototype.slice.call(sub.querySelectorAll('.notif-sub-linha')):[];
      var todos=[gr].concat(linhas);
      todos.forEach(function(el){el.querySelectorAll('button').forEach(function(b){b.disabled=true;});});
      notifRiscar(gr);linhas.forEach(function(l,j){notifRiscar(l,Math.min(40*(j+1),400));});
      var r=await Promise.all([marcarGrupoLido(g),notifEspera(notifSemMovimento()?0:Math.min(280+40*linhas.length,680))]);
      if(r[0]){notifDesfazer(todos);notifErro(pop,r[0]);return;}
      var erroAntigo=pop.querySelector('.notif-erro');if(erroAntigo)erroAntigo.remove();
      g._fora=true;g._restam=0;
      var prox=(sub||gr).nextElementSibling;
      // o grupo escorrega e a listinha dele (já riscada) vai junto, num bloco só, logo atrás
      await Promise.all([notifSair(gr,dir||1,0),sub?notifSair(sub,dir||1,linhas.length?60:0):null]);
      if(global.sagaFalar)global.sagaFalar((g.total||g.itens.length)>1?'Avisos de '+g.grupo.titulo+' marcados como lidos':'Aviso marcado como lido');
      depoisDeSair();focoDepois(prox);
    }
    async function okTodos(){
      var vivos=grupos.map(function(g,i){return i;}).filter(function(i){return !grupos[i]._fora&&idxGrupo(i);});
      var els=[];vivos.forEach(function(i){els.push(idxGrupo(i));var s=pop.querySelector('.notif-sub[data-sub="'+i+'"]');if(s&&!s.hidden)els=els.concat(Array.prototype.slice.call(s.querySelectorAll('.notif-sub-linha')));});
      var bt=document.getElementById('btnMarcarTodasLidas');if(bt)bt.disabled=true;
      els.forEach(function(el,j){el.querySelectorAll('button').forEach(function(b){b.disabled=true;});notifRiscar(el,Math.min(40*j,400));});
      var r=await Promise.all([marcarTodasComoLidas(true),notifEspera(notifSemMovimento()?0:Math.min(280+40*els.length,680))]);
      if(r[0]){notifDesfazer(els);if(bt)bt.disabled=false;notifErro(pop,r[0]);return;}
      vivos.forEach(function(i){grupos[i]._fora=true;});
      var blocos=[];vivos.forEach(function(i){blocos.push(idxGrupo(i));var s=pop.querySelector('.notif-sub[data-sub="'+i+'"]');if(s)blocos.push(s);});
      await Promise.all(blocos.map(function(el,j){return notifSair(el,1,Math.min(40*j,400));}));
      if(global.sagaFalar)global.sagaFalar('Todos os avisos marcados como lidos');
      depoisDeSair();focoDepois(null);
    }
    pop.querySelectorAll('[data-ok]').forEach(function(el){
      el.addEventListener('click',function(ev){ev.stopPropagation();ev.preventDefault();okGrupo(+el.getAttribute('data-ok'),1);});
    });
    pop.querySelectorAll('[data-ok-um]').forEach(function(el){
      el.addEventListener('click',function(ev){ev.stopPropagation();ev.preventDefault();okUm(el.getAttribute('data-ok-um'),1);});
    });
    var btnMarcar=document.getElementById('btnMarcarTodasLidas');
    if(btnMarcar)btnMarcar.addEventListener('click',function(ev){ev.stopPropagation();okTodos();});
    // celular: deslizar o dedo para o lado no aviso dá o OK (passou de 35% da largura); menos que isso, volta ao lugar
    pop.querySelectorAll('.notif-grupo,.notif-sub-linha').forEach(function(el){
      var x0=0,y0=0,dx=0,id=null,arrastando=false,largura=0;
      el.addEventListener('pointerdown',function(ev){
        if(ev.pointerType==='mouse'||el.classList.contains('notif-riscado'))return;
        id=ev.pointerId;x0=ev.clientX;y0=ev.clientY;dx=0;arrastando=false;largura=el.offsetWidth||1;
      });
      el.addEventListener('pointermove',function(ev){
        if(ev.pointerId!==id)return;
        var mx=ev.clientX-x0,my=ev.clientY-y0;
        if(!arrastando){
          if(Math.abs(my)>10&&Math.abs(my)>Math.abs(mx)){id=null;return;}
          if(Math.abs(mx)<12)return;
          arrastando=true;el.classList.add('notif-arrastando');el.style.transition='none';
          try{el.setPointerCapture(id);}catch(e){}
        }
        dx=mx;el.style.transform='translateX('+dx+'px)';el.style.opacity=String(Math.max(.35,1-Math.abs(dx)/largura*.9));
      });
      function soltar(ev){
        if(ev.pointerId!==id)return;id=null;
        if(!arrastando)return;
        arrastando=false;el.classList.remove('notif-arrastando');
        // o toque que arrastou não vira clique (não abre o aviso)
        var bloq=function(e){e.stopPropagation();e.preventDefault();};
        el.addEventListener('click',bloq,true);setTimeout(function(){el.removeEventListener('click',bloq,true);},400);
        if(Math.abs(dx)>largura*.35&&ev.type==='pointerup'){
          if(el.classList.contains('notif-grupo'))okGrupo(+el.getAttribute('data-grupo'),dx<0?-1:1);
          else okUm(el.getAttribute('data-linha'),dx<0?-1:1);
        }else{el.style.transition='transform 220ms '+NOTIF_CURVA+',opacity 220ms '+NOTIF_CURVA;el.style.transform='';el.style.opacity='';}
      }
      el.addEventListener('pointerup',soltar);el.addEventListener('pointercancel',soltar);
    });
  }

  async function carregarNotificacoes(){
    if(!global._sb||!_perfilAtual)return;
    var pop=document.getElementById('notifPop');
    if(!pop)return;
    pop.innerHTML='<div class="pop-title">Notificações</div><div style="font-size:10.5px;color:var(--muted);padding:12px;text-align:center">Carregando...</div>';
    try{
      // 25/12/2026 (velocidade, bloco 702): os 25 mais novos de CADA tipo e a quantidade de verdade. Antes vinham os 300 mais
      // novos de tudo, e um tipo com muitos avisos escondia os outros (segurança, pagamentos...).
      var s=await global._sb.rpc('notificacoes_sino',{p_itens:25}),r=null;
      if(s.error||!s.data||!Array.isArray(s.data.itens)){
        s=null;
        r=await global._sb.from('notificacoes').select('id,tipo,resumo,referencia_tabela,referencia_id,lida,criado_em').eq('usuario_id',_perfilAtual.id).eq('lida',false).order('criado_em',{ascending:false}).limit(300);
        if(r.error)throw r.error;
      }
      var grupos=agruparNotif(s?s.data.itens:(r.data||[]));
      if(s)totaisNotif(grupos,s.data);
      atualizarBadgeNotif(grupos.length);
      var cabecalho='<div class="pop-title" style="display:flex;justify-content:space-between;align-items:center"><span>Notificações</span>'+(grupos.length?'<button type="button" id="btnMarcarTodasLidas" style="background:none;border:none;color:var(--gold);font-size:10px;cursor:pointer">Dispensar todas</button>':'')+'</div>';
      if(!grupos.length){pop.innerHTML=cabecalho+'<div style="font-size:11px;color:var(--muted);padding:16px;text-align:center">Nenhuma notificação nova.</div>';return;}
      pop.innerHTML=cabecalho+grupos.map(function(g,i){
        var q=g.total||g.itens.length,ult=g.itens[0];
        return '<div class="notification-item notif-grupo" data-grupo="'+i+'" style="cursor:pointer;align-items:center">'
          +'<span class="notif-grupo-qtd" style="--cor-grupo:'+g.grupo.cor+'">'+(q>99?'99+':q)+'</span>'
          +'<div class="notification-text" style="flex:1;min-width:0"><div style="font-weight:500"><span class="notif-risca">'+esc(g.grupo.titulo)+' <span class="notif-grupo-desc" style="font-weight:400;color:var(--muted)">· '+q+' '+esc(q===1?g.grupo.um:g.grupo.varios)+'</span></span></div>'
          +'<div style="color:var(--muted);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><span class="notif-risca">'+esc(ult.resumo||'')+'</span></div>'
          +'<div class="notification-time">'+formatarDataRel(ult.criado_em)+'</div></div>'
          +(q>1?'<button type="button" class="notif-ok" data-ok="'+i+'" title="OK em todos deste grupo: marcar como lidos sem abrir" aria-label="'+esc('OK em todos os avisos de '+g.grupo.titulo)+'">OK em todos</button>'
            :'<button type="button" class="notif-ok" data-ok="'+i+'" title="Marcar como lido sem abrir" aria-label="'+esc('OK, marcar como lido sem abrir: '+(ult.resumo||g.grupo.titulo))+'">OK</button>')+'</div>'
          +htmlSubNotif(g,i);
      }).join('');
      pop.querySelectorAll('[data-grupo]').forEach(function(el){
        el.addEventListener('click',function(ev){ev.stopPropagation();abrirGrupoNotif(grupos[+el.getAttribute('data-grupo')],el);});
      });
      // 09/12: cada aviso da listinha abre o SEU item (tarefa, intimação...; ficha/tarefa/intimação em aba nova)
      pop.querySelectorAll('[data-sub-item]').forEach(function(el){
        el.addEventListener('click',async function(ev){
          ev.stopPropagation();ev.preventDefault();
          var k=el.getAttribute('data-sub-item').split(':'),g=grupos[+k[0]],it=itensSubNotif(g)[+k[1]];if(!it)return;
          el.disabled=true;el.classList.add('notif-sub-lido');
          await abrirNotificacao(it.n,it.ids);
          carregarNotificacoes();
        });
      });
      pop.querySelectorAll('[data-sub-tela]').forEach(function(el){
        el.addEventListener('click',async function(ev){
          ev.stopPropagation();
          var g=grupos[+el.getAttribute('data-sub-tela')];
          await marcarGrupoLido(g);
          if(g.grupo.tela)global.sagaIrPara(g.grupo.tela);else carregarNotificacoes();
        });
      });
      ligarOkNotif(pop,grupos);
    }catch(e){
      pop.innerHTML='<div class="pop-title">Notificações</div><div style="font-size:10.5px;color:#e08383;padding:12px;text-align:center">Erro ao carregar.</div>';
    }
  }

  // Numero do sino = quantos tipos (grupos) tem novidade
  async function contarNaoLidas(){
    if(!global._sb||!_perfilAtual)return;
    try{
      var r=usarPronto('notificacoes');
      if(r)r={data:r};
      else{
        // 25/12/2026 (velocidade, bloco 702): só a contagem por tipo, não a lista crua (que parava em 1.000 avisos)
        var s=await global._sb.rpc('notificacoes_sino',{p_itens:0});
        if(!s.error&&s.data&&Array.isArray(s.data.grupos))r={data:s.data.grupos};
        else r=await global._sb.from('notificacoes').select('tipo,referencia_tabela').eq('usuario_id',_perfilAtual.id).eq('lida',false).limit(1000);
      }
      if(r.error)return;
      var g={};(r.data||[]).forEach(function(n){var k=grupoDe(n).chave;if(_avisosDesligados.indexOf(k)<0)g[k]=1;});
      atualizarBadgeNotif(Object.keys(g).length);
    }catch(e){}
  }

  function atualizarBadgeNotif(n){
    var b=document.getElementById('notifCount');
    if(!b)return;
    if(n>0){b.textContent=n>99?'99+':String(n);b.style.display='';}
    else b.style.display='none';
    guardarNumerosMoldura();
  }

  // semRecarregar: quem chama (o "Dispensar todas" do sino) faz o movimento e só quer saber se o banco gravou (null ou o erro)
  async function marcarTodasComoLidas(semRecarregar){
    if(!global._sb||!_perfilAtual)return null;
    try{
      var r=await global._sb.from('notificacoes').update({lida:true}).eq('usuario_id',_perfilAtual.id).eq('lida',false);
      if(r&&r.error)return r.error;
      avisarAbasNotif();
      if(!semRecarregar)carregarNotificacoes();
      return null;
    }catch(e){return e;}
  }

  var _buscaAtual=0;
  function ligarBuscaGlobal(){
    var input=document.getElementById('globalSearch');
    if(!input||input.dataset.ligado)return;
    input.dataset.ligado='true';
    ligarBuscaCelular(input);
    var t=null;
    // Procura desde a primeira letra digitada
    input.addEventListener('input',function(){
      clearTimeout(t);
      var termo=input.value.trim();
      var pop=document.getElementById('globalSearchPop');
      if(!termo){_buscaAtual++;if(pop){pop.classList.remove('open');pop.innerHTML='';}return;}
      t=setTimeout(function(){executarBuscaGlobal(termo);},180);
    });
    input.addEventListener('focus',function(){
      var pop=document.getElementById('globalSearchPop');
      if(pop&&input.value.trim()&&pop.innerHTML)pop.classList.add('open');
    });
    input.addEventListener('keydown',function(e){
      var pop=document.getElementById('globalSearchPop');
      if(e.key==='Escape'&&pop){pop.classList.remove('open');input.blur();}
      if(e.key==='Enter'&&pop){var primeiro=pop.querySelector('.pop-row[onclick]');if(primeiro){e.preventDefault();primeiro.click();}}
    });
  }

  // Celular: a lupa abre a busca ocupando a barra de cima; o X, o Esc ou escolher um resultado fecha.
  function ligarBuscaCelular(input){
    var btn=document.getElementById('buscaCelBtn'),fechar=document.getElementById('buscaCelFechar'),barra=document.getElementById('topbarSaga');
    if(!btn||!barra)return;
    var semMov=function(){try{return localStorage.getItem('saga-movimento')==='reduzido';}catch(e){return false;}};
    var curva='cubic-bezier(.22,.78,.25,1)';
    function abrir(){
      if(barra.classList.contains('busca-cel'))return;
      barra.classList.add('busca-cel');
      var caixa=barra.querySelector('.top-center');
      if(caixa&&caixa.animate&&!semMov())caixa.animate([{opacity:0,transform:'translateX(18px)'},{opacity:1,transform:'none'}],{duration:260,easing:curva});
      input.focus();
    }
    function fecharBusca(){
      if(!barra.classList.contains('busca-cel'))return;
      var pop=document.getElementById('globalSearchPop');if(pop)pop.classList.remove('open');
      var caixa=barra.querySelector('.top-center');
      var fim=function(){barra.classList.remove('busca-cel');input.value='';input.blur();};
      if(caixa&&caixa.animate&&!semMov()){var an=caixa.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX(18px)'}],{duration:200,easing:curva});an.onfinish=fim;}
      else fim();
    }
    btn.addEventListener('click',abrir);
    if(fechar)fechar.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();fecharBusca();});
    input.addEventListener('keydown',function(e){if(e.key==='Escape')fecharBusca();});
    // escolher um resultado leva para outra tela; fecha a busca para não voltar aberta pelo botão voltar
    document.addEventListener('click',function(e){var pop=document.getElementById('globalSearchPop');if(pop&&pop.contains(e.target)&&e.target.closest('.pop-row'))setTimeout(fecharBusca,0);});
    window.addEventListener('resize',function(){if(!sagaCelular())barra.classList.remove('busca-cel');});
  }

  async function executarBuscaGlobal(termo){
    if(!global._sb)return;
    var pop=document.getElementById('globalSearchPop');
    if(!pop)return;
    var minhaBusca=++_buscaAtual;
    if(!pop.classList.contains('open')||!pop.innerHTML){
      pop.innerHTML='<div style="padding:12px;font-size:10.5px;color:var(--muted);text-align:center">Buscando...</div>';
      pop.classList.add('open');
    }
    try{
      // Virgula e parenteses atrapalham o filtro do banco
      var limpo=termo.replace(/[,()%*\\]/g,' ').trim();
      if(!limpo){pop.classList.remove('open');return;}
      var like='%'+limpo+'%';
      var termoDigitos=termo.replace(/\D/g,'');
      var promessas=[
        function(){return global._sb.from('pessoas').select('id,nome_completo,cpf').or('nome_completo.ilike.'+like+(termoDigitos?',cpf.ilike.%'+termoDigitos+'%':'')).order('nome_completo').limit(50);},
        function(){return global._sb.from('processos').select('id,numero_processo_cnj,pessoa:pessoas!pessoa_id(nome_completo)').or('numero_processo_cnj.ilike.'+like).eq('excluido_logico',false).limit(10);},
        function(){return global._sb.from('usuarios').select('id,nome_completo,email').or('nome_completo.ilike.'+like+',email.ilike.'+like).eq('ativo',true).limit(5);}
      ];
      // Banco (bloco 83): sem acento ("Graca" acha "Graça") e, com 1-2 letras, pelo começo de cada palavra; se faltar, usa a busca antiga
      var pessoas,processos,colaboradores,contatos=[];
      var rb=await global._sb.rpc('busca_global',{p_termo:termo});
      if(minhaBusca!==_buscaAtual)return;
      if(!rb.error&&rb.data){
        pessoas=rb.data.pessoas||[];processos=rb.data.processos||[];colaboradores=rb.data.usuarios||[];contatos=rb.data.contatos||[];
      }else{
        var res=await Promise.all(promessas.map(function(f){return f();}));
        if(minhaBusca!==_buscaAtual)return;
        pessoas=(res[0].data||[]);processos=(res[1].data||[]);colaboradores=(res[2].data||[]);
      }
      var html='';
      // 04/12 (Diário 5): copiar o nome e o número direto do resultado (o clique no botão não abre a ficha)
      var cpNome=function(t){return typeof global.sagaIconeCopiar==='function'?global.sagaIconeCopiar(t,'Nome'):'';};
      // (10/11, bloco 145) telefone, e-mail ou endereço achado nos contatos, na Localização, no histórico ou nos comentários
      if(contatos.length){
        var corDe={dados:'var(--gold)',localizacao:'#2fae7a',comentarios:'#4b8af5'};
        html+='<div class="pop-title">Achado em contatos e anotações</div>';
        html+=contatos.map(function(c){
          var url='ficha_cliente_padrao_metalico_FINAL.html?'+(c.aba==='comentarios'&&c.processo_id?'processo_id='+encodeURIComponent(c.processo_id):'pessoa_id='+encodeURIComponent(c.pessoa_id)+(c.aba==='localizacao'?'&aba=localizacao':''));
          return '<div class="pop-row" onclick="sagaIrPara(\''+esc(url)+'\')" title="'+esc((c.onde||'')+': '+(c.valor||''))+'"><span class="online-dot" style="background:'+(corDe[c.aba]||'var(--gold)')+'"></span><div style="flex:1;min-width:0"><div style="font-size:11px;font-weight:600">'+esc(c.nome_completo||'Cliente')+(c.nome_completo?cpNome(c.nome_completo):'')+'</div><div style="font-size:9px;color:var(--muted)">'+esc(c.onde||'')+'</div>'+(c.valor?'<div style="font-size:9.5px;color:var(--text);opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(c.valor)+'</div>':'')+'</div></div>';
        }).join('');
      }
      if(pessoas.length){
        html+='<div class="pop-title">Pessoas</div>';
        html+=pessoas.map(function(p){return '<div class="pop-row" onclick="sagaIrPara(\'ficha_cliente_padrao_metalico_FINAL.html?pessoa_id='+esc(p.id)+'\')"><span class="online-dot" style="background:var(--gold)"></span><div style="flex:1"><div style="font-size:11px;font-weight:600">'+esc(p.nome_completo)+cpNome(p.nome_completo)+(p.codigo?' <span class="pop-cod" style="font-size:9px;font-weight:500;color:var(--muted);font-variant-numeric:lining-nums tabular-nums;white-space:nowrap">'+esc(p.codigo)+'</span>':'')+'</div><div style="font-size:9px;color:var(--muted)">'+(p.cpf?(String(p.cpf).replace(/\D/g,'').length===14?'CNPJ ':'CPF ')+esc(global.sagaFmt.cpf(p.cpf)):'Sem CPF')+'</div></div></div>';}).join('');
      }
      if(processos.length){
        html+='<div class="pop-title">Processos</div>';
        html+=processos.map(function(pr){var pn=pr.pessoa&&pr.pessoa.nome_completo?pr.pessoa.nome_completo:'Sem cliente';return '<div class="pop-row" onclick="sagaIrPara(\'ficha_cliente_padrao_metalico_FINAL.html?processo_id='+esc(pr.id)+'\')"><span class="online-dot" style="background:var(--gold)"></span><div style="flex:1"><div style="font-size:11px;font-weight:600">'+esc(pn)+(pr.pessoa&&pr.pessoa.nome_completo?cpNome(pn):'')+(pr.codigo?' <span class="pop-cod" style="font-size:9px;font-weight:500;color:var(--muted);font-variant-numeric:lining-nums tabular-nums;white-space:nowrap">'+esc(pr.codigo)+'</span>':'')+'</div><div style="font-size:9px;color:var(--muted)">'+(pr.numero_processo_cnj?esc(global.sagaFmt.cnj(pr.numero_processo_cnj))+' <span class="sg-trib-ph" data-cnj="'+esc(String(pr.numero_processo_cnj).replace(/\D/g,''))+'"></span>':'Sem número do processo')+'</div></div></div>';}).join('');
      }
      if(colaboradores.length){
        html+='<div class="pop-title">Colaboradores</div>';
        html+=colaboradores.map(function(u){return '<div class="pop-row" onclick="sagaIrPara(\'gestao_colaboradores_padrao_metalico.html\')"><span class="online-dot" style="background:var(--gold)"></span><div style="flex:1"><div style="font-size:11px;font-weight:600">'+esc(u.nome_completo)+'</div><div style="font-size:9px;color:var(--muted)">'+esc(u.email||'')+'</div></div></div>';}).join('');
      }
      if(!html)html='<div style="padding:14px;font-size:10.5px;color:var(--muted);text-align:center">Nenhum resultado.<div style="margin-top:6px;font-size:9.5px;line-height:1.4">Dá para buscar pelo nome, CPF, número do processo, telefone (com ou sem DDD), e-mail ou CEP. Para endereço, comece com rua, av., quadra...</div></div>';
      pop.innerHTML=html;
      if(pop.querySelector('.sg-trib-ph'))tribunaisNaBusca();
    }catch(e){
      if(minhaBusca!==_buscaAtual)return;
      pop.innerHTML='<div style="padding:14px;font-size:10.5px;color:#e08383;text-align:center">Erro na busca.</div>';
    }
  }

  // ===== Controle de acesso por horario e local (T29) =====
  // O banco decide (acesso_verificar) e registra cada verificacao. A localizacao so e pedida
  // quando a regra exige; o administrador nunca e bloqueado. Revalida a cada 30 minutos.
  var CHAVE_ACESSO='saga-acesso',VALIDADE_ACESSO_MS=30*60000,_acessoVerificando=null;
  function lerLocalizacao(){
    return new Promise(function(ok){
      if(!navigator.geolocation)return ok(null);
      navigator.geolocation.getCurrentPosition(function(p){ok({lat:p.coords.latitude,lng:p.coords.longitude,precisao:p.coords.accuracy});},
        function(){ok(null);},{enableHighAccuracy:true,timeout:12000,maximumAge:120000});
    });
  }
  async function consultarAcesso(loc){
    var r=await global._sb.rpc('acesso_verificar',{p_lat:loc?loc.lat:null,p_lng:loc?loc.lng:null,p_precisao:loc?loc.precisao:null,p_navegador:(navigator.userAgent||'').slice(0,200)});
    if(r.error)throw r.error;
    return r.data||{};
  }
  async function verificarAcesso(forcar){
    if(!global._sb)return true;
    var uid=idSessaoLocal(),guardado=null;
    try{guardado=JSON.parse(sessionStorage.getItem(CHAVE_ACESSO)||'null');}catch(e){}
    if(!forcar&&guardado&&guardado.uid===uid&&guardado.ate>Date.now())return true;
    if(_acessoVerificando)return _acessoVerificando;
    _acessoVerificando=(async function(){
      try{
        var d=await usarAdiantado('acesso',function(){return consultarAcesso(null);});
        if(!d.ok&&d.motivo==='sem localização'){var loc=await lerLocalizacao();d=await consultarAcesso(loc);}
        if(d.ok){try{sessionStorage.setItem(CHAVE_ACESSO,JSON.stringify({uid:uid,ate:Date.now()+VALIDADE_ACESSO_MS}));}catch(e){}return true;}
        try{sessionStorage.setItem('saga-acesso-msg',d.mensagem||'Acesso não permitido agora.');}catch(e){}
        await global.sagaLogout('acesso');
        return false;
      }catch(e){
        // Falha de rede: nao tranca quem ja estava dentro; tenta de novo na proxima verificacao
        return true;
      }finally{_acessoVerificando=null;}
    })();
    return _acessoVerificando;
  }

  // ===== Entrada no sistema (bloco 157, T150) =====
  // Grava cada login (senha ou Google: a tela de login deixa 'saga-login-agora' na aba) e a 1ª abertura do dia
  // neste navegador. O banco põe a hora do servidor e o IP e avisa o administrador geral na 1ª entrada do dia.
  function registrarEntrada(){
    if(!global._sb)return;
    var ev=null,uid=idSessaoLocal()||'',hoje=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Maceio'}),chave=uid+'|'+hoje;
    try{ev=sessionStorage.getItem('saga-login-agora');}catch(e){}
    var jaHoje=false;try{jaHoje=localStorage.getItem('saga-entrada-dia')===chave;}catch(e){}
    if(!ev&&jaHoje)return;
    try{sessionStorage.removeItem('saga-login-agora');}catch(e){}
    global._sb.rpc('acesso_entrada',{p_evento:ev==='senha'||ev==='google'?ev:'abriu',p_navegador:(navigator.userAgent||'').slice(0,300),p_aparelho:global.sagaAparelhoCodigo()}).then(function(r){
      if(!r.error){try{localStorage.setItem('saga-entrada-dia',chave);}catch(e){}}
    },function(){});
  }

  // 12/11 (T162): código deste computador/navegador (aleatório, sem dado pessoal), criado na 1ª vez e guardado nele.
  // Vai na entrada no sistema e na batida do ponto; o administrador autoriza o computador em Ponto > Acessos.
  global.sagaAparelhoCodigo=function(){
    try{var c=localStorage.getItem('saga-aparelho');if(c&&/^[A-Za-z0-9-]{20,64}$/.test(c))return c;
      var b=new Uint8Array(16);(global.crypto||global.msCrypto).getRandomValues(b);
      c='ap-'+Array.prototype.map.call(b,function(x){return ('0'+x.toString(16)).slice(-2);}).join('');
      localStorage.setItem('saga-aparelho',c);return c;}catch(e){return null;}
  };
  global.sagaLogout=async function(motivo){
    if(!global._sb)return;
    try{if(_canalPresenca)await _canalPresenca.untrack();}catch(e){}
    // 17/11: só este navegador (scope local). O padrão (global) apagava também o login do conector do Claude.
    try{await global._sb.auth.signOut({scope:'local'});}catch(e){}
    try{localStorage.removeItem(CHAVE_ATIVIDADE);localStorage.removeItem('saga-sessao-conferida');}catch(e){}
    try{localStorage.removeItem('saga-permissoes');localStorage.removeItem('saga-tenho-parte');localStorage.removeItem('saga-numeros');sessionStorage.removeItem(CHAVE_ACESSO);}catch(e){}
    window.location.href='login_padrao_metalico.html'+(motivo==='inatividade'||motivo==='desligado'||motivo==='acesso'||motivo==='fim_dia'||motivo==='inatividade_fora'?'?motivo='+motivo:'');
  };


  // Modo privacidade (para gravar tela): oculta parte do CPF, do nome do cliente, do numero do processo e os valores.
  // Por padrao fica desligado e todos veem os dados completos. A escolha fica guardada neste navegador.
  var PRIV_CHAVE='saga_privacidade';
  var PRIV_NOMES='.nome-cliente,.cartao-nome,.card-nome,.pessoa-selecionada-nome,.ficha-titulo h1,.cli,.client-picker-row b,.client-picker-row strong,.item-mencao span,[data-saga-nome]';
  var _privLigado=false,_privObs=null,_privTimer=null;
  function privNome(t){
    var fora={da:1,das:1,de:1,di:1,'do':1,dos:1,e:1};
    var primeiro=true;
    return t.replace(/[A-Za-zÀ-ÿ]+/g,function(p){
      if(primeiro){primeiro=false;return p;}
      if(fora[p.toLowerCase()])return '';
      return p.charAt(0)+'.';
    }).replace(/\s{2,}/g,' ');
  }
  function privTexto(t){
    return t
      .replace(/\b(\d{3})\.\d{3}\.\d{3}-(\d{2})\b/g,'$1.•••.•••-$2')
      .replace(/\b\d+?(\d{2}-\d{2}\.\d{4}\.\d\.\d{2}\.)\d{4}\b/g,'•••••$1••••')
      .replace(/R\$\s?-?[\d.]+(,\d{2})?/g,'R$ •••••');
  }
  function privAplicar(raiz){
    var w=document.createTreeWalker(raiz||document.body,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
      var p=n.parentElement;
      if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)||p.isContentEditable)return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }});
    var n;
    while((n=w.nextNode())){
      if(n.__sagaMasc!==undefined&&n.data===n.__sagaMasc)continue;
      var orig=n.data;
      var m=privTexto(orig);
      if(n.parentElement.closest(PRIV_NOMES))m=privNome(m);
      if(m!==orig){n.__sagaOrig=orig;n.__sagaMasc=m;n.data=m;}
      else{n.__sagaOrig=undefined;n.__sagaMasc=undefined;}
    }
  }
  function privRestaurar(){
    var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
    while((n=w.nextNode())){
      if(n.__sagaMasc!==undefined&&n.data===n.__sagaMasc)n.data=n.__sagaOrig;
      n.__sagaOrig=undefined;n.__sagaMasc=undefined;
    }
  }
  function privDefinir(ligar){
    _privLigado=!!ligar;
    try{localStorage.setItem(PRIV_CHAVE,_privLigado?'1':'0');}catch(e){}
    document.documentElement.classList.toggle('saga-privado',_privLigado);
    var b=document.getElementById('privBtn');
    if(b){b.classList.toggle('ativo',_privLigado);b.title=_privLigado?'Modo privacidade ligado: clique para mostrar os dados':'Ocultar dados dos clientes (para gravar tela)';}
    if(_privLigado){
      privAplicar();
      if(!_privObs){
        _privObs=new MutationObserver(function(){clearTimeout(_privTimer);_privTimer=setTimeout(function(){if(_privLigado)privAplicar();},30);});
        _privObs.observe(document.body,{childList:true,subtree:true,characterData:true});
      }
    }else{
      if(_privObs){_privObs.disconnect();_privObs=null;}
      privRestaurar();
    }
  }
  function ligarPrivacidade(){
    if(!document.getElementById('sagaPrivEstilo')){
      var st=document.createElement('style');st.id='sagaPrivEstilo';
      st.textContent='#privBtn .olho-fechado{display:none}#privBtn.ativo .olho-aberto{display:none}#privBtn.ativo .olho-fechado{display:inline}'
        +'#topbarSaga #privBtn.ativo{background:#c0392b !important;border-color:#c0392b !important}#topbarSaga #privBtn.ativo svg [stroke]{stroke:#fff !important}'
        +'html.saga-privado input:not([type=checkbox]):not([type=radio]):not([type=search]):not(:placeholder-shown){filter:blur(5px)}html.saga-privado #topbarSaga input{filter:none}html.saga-privado input:focus{filter:none}';
      document.head.appendChild(st);
    }
    var b=document.getElementById('privBtn');
    if(b)b.addEventListener('click',function(){privDefinir(!_privLigado);});
    var salvo='0';try{salvo=localStorage.getItem(PRIV_CHAVE)||'0';}catch(e){}
    privDefinir(salvo==='1');
  }


  // 18/11 (Dr. Victor; bloco 255): os outros números do menu numa chamada só (menu_contadores, SECURITY INVOKER)
  function porNumero(id,n,titulo,alerta){
    var el=document.getElementById(id);if(!el)return;
    if(n===null||n===undefined){el.style.display='none';return;}
    el.textContent=n>99?'99+':String(n);el.style.display=n>0?'':'none';
    if(titulo)el.title=titulo;el.classList.toggle('atrasada',!!alerta);
  }
  async function contarMenu(){
    aplicarMenuContadores(await global._sb.rpc('menu_contadores'));
  }
  function aplicarMenuContadores(r){
    if(r.error||!r.data||typeof r.data!=='object'){
      if(r.error)console.warn('[SAGA] números do menu (menu_contadores): '+(r.error.message||r.error.code));
      return;
    }
    var d=r.data;
    porNumero('navBadgeIntimacoes',d.intimacoes_hoje,(d.intimacoes_hoje||0)+' intimação(ões) aberta(s) que chegaram hoje');
    porNumero('navBadgeRelatorios',d.relatorios,(d.relatorios||0)+' pedido(s) de relatório para você preparar');
    porNumero('navBadgeSugestoes',d.sugestoes,(d.sugestoes||0)+' sugestão(ões) nova(s) para analisar');
    porNumero('navBadgeNotas',d.notas,(d.notas||0)+' nota(s) compartilhada(s) com você ainda não aberta(s)');
    porNumero('navBadgeParaAprovar',d.para_aprovar,(d.para_aprovar||0)+' entrega(s) dos agentes para aprovar'+(d.para_aprovar_vencendo?' ('+d.para_aprovar_vencendo+' com prazo em até 2 dias)':''),(d.para_aprovar_vencendo||0)>0);
    porNumero('navBadgeTeses',d.teses,(d.teses||0)+' atualização(ões) de tese ou achado(s) do radar não visto(s)');
    // Marcações no chat: @ ao lado do número do Chat (vermelho) e mapa por conversa para a tela do chat
    var men=d.chat_mencoes||{},totM=0;Object.keys(men).forEach(function(k){totM+=men[k]||0;});
    var bm=document.getElementById('navBadgeMencao');
    if(bm){bm.style.display=totM>0?'':'none';bm.title=totM+' marcação(ões) para você no chat';}
    var bc=document.getElementById('navBadgeChat');if(bc)bc.classList.toggle('atrasada',totM>0);
    var assin=JSON.stringify(men);
    if(assin!==global.sagaChatMencoesAssin){global.sagaChatMencoesAssin=assin;global.sagaChatMencoes=men;
      document.dispatchEvent(new CustomEvent('saga-chat-mencoes',{detail:{porConversa:men,total:totM}}));}
    // Sons de intimação nova e de aviso urgente: só quando o horário do mais recente passa do já visto
    somSeNovo('intimacao',d.intimacao_ultima_em);
    somSeNovo('urgente',d.urgente_ultimo_em);
  }

  /* =====================================================================
     SONS (18/11, Dr. Victor): poucos e discretos, gerados no próprio navegador (Web Audio; nenhum arquivo de fora).
     chat = mensagem nova (padrão ligado), mencao = alguém marcou você (padrão ligado),
     intimacao = intimação nova (padrão desligado), urgente = erro de robô / prazo de tarefa (padrão desligado).
     Escolha em Configurações > Preferências > Sons: localStorage 'saga-sons' e usuarios.preferencias.sons.
     Regras: o navegador só deixa tocar depois de a pessoa clicar/teclar na página; com várias abas abertas só UMA toca
     (marca em localStorage 'saga-som-ultimo' + navigator.locks; a aba à vista tem a vez); o mesmo som no máximo 1 vez a cada 4 s.
     ===================================================================== */
  var SONS_PADRAO={ligado:true,chat:true,mencao:true,intimacao:false,urgente:false,volume:'medio'};
  var SONS_DESENHO={
    chat:   {pico:.10,notas:[[880,0,.11,'sine'],[1175,.12,.16,'sine']]},
    mencao: {pico:.13,notas:[[988,0,.1,'triangle'],[1319,.1,.1,'triangle'],[1568,.2,.2,'triangle']]},
    intimacao:{pico:.13,notas:[[523,0,.14,'sine'],[392,.13,.3,'sine']]},
    urgente:{pico:.11,notas:[[740,0,.13,'triangle'],[740,.2,.13,'triangle'],[587,.4,.24,'triangle']]}
  };
  var _somCtx=null,_somLiberado=false;
  function sonsConfig(){var c={};try{c=JSON.parse(localStorage.getItem('saga-sons')||'{}')||{};}catch(e){}return Object.assign({},SONS_PADRAO,c);}
  function somLiberar(){
    _somLiberado=true;
    try{if(!_somCtx){var AC=global.AudioContext||global.webkitAudioContext;if(AC)_somCtx=new AC();}if(_somCtx&&_somCtx.state==='suspended')_somCtx.resume();}catch(e){}
  }
  if(typeof document!=='undefined'){document.addEventListener('pointerdown',somLiberar,true);document.addEventListener('keydown',somLiberar,true);}
  function somPodeTocar(){return _somLiberado||!!(global.navigator&&navigator.userActivation&&navigator.userActivation.hasBeenActive);}
  function somDesenhar(tipo,volume){
    var d=SONS_DESENHO[tipo];if(!d)return false;
    if(!_somCtx)somLiberar();var c=_somCtx;if(!c)return false;
    if(c.state==='suspended'){try{c.resume();}catch(e){}}
    var mult={baixo:.5,medio:1,alto:1.7}[volume||'medio']||1,t0=c.currentTime+.02;
    d.notas.forEach(function(nn){
      var o=c.createOscillator(),g=c.createGain();o.type=nn[3];o.frequency.setValueAtTime(nn[0],t0+nn[1]);
      g.gain.setValueAtTime(0.0001,t0+nn[1]);g.gain.linearRampToValueAtTime(d.pico*mult,t0+nn[1]+.012);
      g.gain.exponentialRampToValueAtTime(0.0001,t0+nn[1]+nn[2]);
      o.connect(g);g.connect(c.destination);o.start(t0+nn[1]);o.stop(t0+nn[1]+nn[2]+.05);
    });
    return true;
  }
  // tocar(tipo, chave): chave = o que gerou o som (ex.: chat:<id da mensagem>), para as abas não tocarem o mesmo duas vezes
  function somTocar(tipo,chave,op){
    op=op||{};var cfg=sonsConfig();
    if(op.teste){somLiberar();return somDesenhar(tipo,op.volume||cfg.volume);}
    if(!cfg.ligado||!cfg[tipo]||!somPodeTocar())return false;
    var executar=function(){
      var u={},agora=Date.now();try{u=JSON.parse(localStorage.getItem('saga-som-ultimo')||'{}')||{};}catch(e){}
      if(chave&&u['c:'+chave])return;
      if(u['t:'+tipo]&&agora-u['t:'+tipo]<4000)return;
      Object.keys(u).forEach(function(k){if(agora-u[k]>120000)delete u[k];});
      if(chave)u['c:'+chave]=agora;u['t:'+tipo]=agora;
      try{localStorage.setItem('saga-som-ultimo',JSON.stringify(u));}catch(e){}
      somDesenhar(tipo,cfg.volume);
    };
    setTimeout(function(){
      if(global.navigator&&navigator.locks&&navigator.locks.request)navigator.locks.request('saga-som',function(){executar();}).catch(function(){executar();});
      else executar();
    },document.hidden?450:0);
    return true;
  }
  // Intimação e aviso urgente: compara o horário do mais recente com o já visto NESTE navegador (1ª leitura só guarda)
  function somSeNovo(tipo,quando){
    if(!quando)return;
    var k='saga-som-visto-'+tipo,visto=null;try{visto=localStorage.getItem(k);}catch(e){}
    if(visto&&new Date(quando)<=new Date(visto))return;
    try{localStorage.setItem(k,quando);}catch(e){}
    if(visto)somTocar(tipo,tipo+':'+quando);
  }
  // Mensagem nova do chat (tempo real): som de marcação se o texto marca a pessoa; nada se a conversa está aberta e à vista
  function somMensagemChat(m){
    if(!m||!_perfilAtual||m.autor_id===_perfilAtual.id)return;
    if(global.sagaChatAberta===m.conversa_id&&!document.hidden)return;
    var marcou=String(m.conteudo||'').indexOf(']('+_perfilAtual.id+')')>=0&&/@\[/.test(String(m.conteudo||''));
    somTocar(marcou?'mencao':'chat','chat:'+m.id);
  }
  global.SagaSons={config:sonsConfig,padrao:SONS_PADRAO,tocar:somTocar,
    testar:function(tipo,volume){return somTocar(tipo,null,{teste:true,volume:volume});},
    guardar:function(cfg){try{localStorage.setItem('saga-sons',JSON.stringify(Object.assign({},SONS_PADRAO,cfg||{})));}catch(e){}}};

  // Contador de mensagens nao lidas do Chat: numero no item do menu lateral
  // e numero no titulo da aba do navegador. Atualiza na hora quando chega mensagem (tempo real).
  var _chatCanal=null,_chatTimer=null,_tituloOriginal=null;
  async function contarChat(){
    if(!global._sb||!_perfilAtual)return;
    try{
      var pc=_numerosVez&&Array.isArray(_numerosVez.chat)?_numerosVez.chat:null;if(pc)delete _numerosVez.chat;
      var r=pc?{data:pc}:await global._sb.rpc('chat_nao_lidas');
      if(r.error||!Array.isArray(r.data))return;
      var total=r.data.reduce(function(s,x){return s+(x.qtd||0);},0);
      var b=document.getElementById('navBadgeChat');
      if(b){b.textContent=total>99?'99+':String(total);b.style.display=total>0?'':'none';guardarNumerosMoldura();}
      if(_tituloOriginal===null)_tituloOriginal=document.title.replace(/^\(\d+\+?\)\s*/,'');
      document.title=(total>0?'('+(total>99?'99+':total)+') ':'')+_tituloOriginal;
      document.dispatchEvent(new CustomEvent('saga-chat-nao-lidas',{detail:{total:total,porConversa:r.data||[]}}));
    }catch(e){}
  }
  // 31/12 (desempenho, bloco 736): os números do menu e do sino numa chamada só (antes 7 a 8 pedidos por minuto em cada aba).
  // Erro (função ainda não aplicada, sem internet, recusa): o motivo vai ao console e a rodada usa os pedidos de antes.
  // Função que não existe (PGRST202) não é pedida de novo nesta tela.
  var _numerosOk=true;
  async function contarNumeros(){
    if(!global._sb||!_perfilAtual)return;
    if(_numerosOk){
      var r;try{r=await global._sb.rpc('saga_numeros');}catch(e){r={error:e};}
      var d=r&&!r.error&&r.data&&typeof r.data==='object'?r.data:null;
      if(d&&d.erros)console.warn('[SAGA] números do menu (saga_numeros): partes com erro, pedidas do jeito de antes: '+JSON.stringify(d.erros));
      if(d&&!(d.erros&&d.erros.perfil)){
        _numerosVez=d;
        try{await Promise.all([contarChat(),contarDia(),contarNaoLidas()]);}finally{_numerosVez=null;}
        return;
      }
      var er=r&&r.error;
      if(er&&String(er.code)==='PGRST202')_numerosOk=false;
      if(er)console.warn('[SAGA] números do menu (saga_numeros): '+(global.sagaErroBanco?global.sagaErroBanco(er):(er.message||er.code))+' · usando os pedidos de antes');
    }
    contarChat();contarDia();contarNaoLidas();
  }
  // Itens do dia no menu lateral: compromissos de hoje (Agenda) e tarefas de hoje + atrasadas (Minhas Tarefas)
  async function contarDia(){
    if(!global._sb||!_perfilAtual)return;
    try{
      var bb=document.getElementById('navBadgeBuscas'),bp=document.getElementById('navBadgePedidosClaude'),mp=document.getElementById('navMinhaParte');
      var podeBuscas=bb&&_minhasPermissoes&&_minhasPermissoes.indexOf('buscas.atender')>=0;
      var podePedidos=bp&&_minhasPermissoes&&_minhasPermissoes.indexOf('conector_claude.usar')>=0;
      var I=_numerosVez&&('dia' in _numerosVez)?_numerosVez:_inicioDados||{};
      var ini=I===_numerosVez?usarPronto('dia'):usarDoInicio('dia');
      var res;
      // parte que não veio (erro dela ou sem permissão) é pedida do jeito de antes, só ela
      if(ini){res=await Promise.all([{data:ini},
          podeBuscas?('buscas_a_fazer' in I?{count:+I.buscas_a_fazer||0}:global._sb.from('pedidos_busca').select('id',{count:'exact',head:true}).eq('situacao','a_fazer')):null,
          podePedidos?('pedidos_claude' in I?{data:I.pedidos_claude}:global._sb.rpc('pedidos_claude_contar')):null,
          mp?('minha_parte' in I?{data:I.minha_parte}:global._sb.rpc('distribuicao_tenho_parte')):null,
          I.menu?{data:I.menu}:null]);
        if(I===_numerosVez){delete I.buscas_a_fazer;delete I.pedidos_claude;delete I.minha_parte;delete I.menu;}}
      else{
        // 21/11 (check-up): os números do menu saem juntos, não um depois do outro
        res=await Promise.all([global._sb.rpc('resumo_do_dia'),
          podeBuscas?global._sb.from('pedidos_busca').select('id',{count:'exact',head:true}).eq('situacao','a_fazer'):null,
          podePedidos?global._sb.rpc('pedidos_claude_contar'):null,
          mp?global._sb.rpc('distribuicao_tenho_parte'):null,
          global._sb.rpc('menu_contadores')]);
      }
      var r=res[0];
      if(r.error||!r.data||typeof r.data!=='object')return;
      var d=r.data;
      var ag=document.getElementById('navBadgeAgenda');
      if(ag){var c=d.compromissos_hoje||0;ag.textContent=c>99?'99+':String(c);ag.style.display=c>0?'':'none';}
      var tf=document.getElementById('navBadgeTarefas');
      if(tf){
        var hoje=d.tarefas_hoje||0,atr=d.tarefas_atrasadas||0,tot=hoje+atr;
        tf.textContent=tot>99?'99+':String(tot);tf.style.display=tot>0?'':'none';
        tf.classList.toggle('atrasada',atr>0);
        tf.title=(hoje?hoje+' para hoje':'')+(hoje&&atr?' e ':'')+(atr?atr+' atrasada'+(atr>1?'s':''):'');
      }
      if(podeBuscas&&res[1]){
        var rb=res[1];
        if(!rb.error){var nb=rb.count||0;bb.textContent=nb>99?'99+':String(nb);bb.style.display=nb>0?'':'none';bb.title=nb+' pedido(s) de busca a fazer';}
      }
      // Pedidos do Claude em aberto (bloco 186, T166): só para quem usa o SAGA no Claude
      if(podePedidos&&res[2]){
        var rp=res[2];
        if(!rp.error){var np=rp.data||0;bp.textContent=np>99?'99+':String(np);bp.style.display=np>0?'':'none';bp.title=np+' pedido(s) do Saga IA em aberto';}
      }
      // Meus honorários (bloco 273): o item aparece só para quem tem parte na distribuição dos honorários
      // 03/12 (REGRA SUPREMA): a resposta fica guardada neste navegador (saga-tenho-parte, do mesmo login) e o menu já nasce
      // com o item certo; só muda quando a resposta nova for diferente (antes o item sumia e voltava a cada troca de tela)
      if(mp&&res[3]){var rm=res[3];if(!rm.error){var tem=rm.data===true;if(mp.hidden===tem)mp.hidden=!tem;try{localStorage.setItem('saga-tenho-parte',JSON.stringify({uid:idSessaoLocal(),v:tem}));}catch(e){}}}
      if(res[4])aplicarMenuContadores(res[4]);else await contarMenu();
      guardarNumerosMoldura();
    }catch(e){}
  }
  var _menuTimer=null;
  function agendarContagemChat(){
    clearTimeout(_chatTimer);_chatTimer=setTimeout(contarChat,400);
    // a marcação (chat_marcar) é gravada logo depois da mensagem: confere as marcações um pouco depois
    clearTimeout(_menuTimer);_menuTimer=setTimeout(function(){if(global._sb&&_perfilAtual)contarMenu().then(guardarNumerosMoldura,function(){});},1800);
  }
  function ligarContadorChat(){
    _estiloNumerosMenu();
    contarChat();
    if(global._sb&&!_chatCanal){
      _chatCanal=global._sb.channel('saga-chat-contador')
        .on('postgres_changes',{event:'INSERT',schema:'public',table:'chat_mensagens'},function(p){agendarContagemChat();try{somMensagemChat(p&&p.new);}catch(e){}})
        .subscribe();
    }
    document.addEventListener('visibilitychange',function(){if(!document.hidden)contarNumeros();});
    // Avisos do dia (tarefas de hoje, atrasadas, compromissos) entram no sino uma vez por dia
    // 21/11 (check-up): não precisa rodar a cada tela; uma vez a cada 3 h neste navegador (a função do banco não repete aviso)
    var chAv='saga-avisos-dia',hojeAv=(_perfilAtual&&_perfilAtual.id)+'|'+new Date().toLocaleDateString('sv-SE',{timeZone:'America/Maceio'}),feitoAv=null;
    try{feitoAv=JSON.parse(localStorage.getItem(chAv)||'null');}catch(e){}
    if(global._sb&&_perfilAtual&&!(feitoAv&&feitoAv.k===hojeAv&&feitoAv.ate>Date.now()))global._sb.rpc('gerar_avisos_do_dia').then(function(r){
      if(r&&!r.error){try{localStorage.setItem(chAv,JSON.stringify({k:hojeAv,ate:Date.now()+3*3600000}));}catch(e){}}
      contarNaoLidas();},function(){});
    contarDia();
    // 26/12 (velocidade): aba escondida não pergunta os números do menu; ao voltar para ela, confere na hora (acima).
    // Mensagem nova do Chat continua chegando na aba escondida (tempo real): som e número no título
    setInterval(function(){if(document.hidden)return;contarNumeros();},60000);
  }


  // Permissoes aplicadas no menu e nas telas (a mesma regra do banco: perfil + excecoes individuais).
  // Basta ter UMA das permissoes da lista para ver a tela. Telas sem lista ficam liberadas.
  var PERMS_TELA={
    processos:['processos.visualizar'],processos_juridico:['processos.visualizar'],processos_captacao:['processos.visualizar'],
    cartas:['pessoas.visualizar'],
    disparos:['disparos.ver','disparos.enviar'],
    teses:['teses.visualizar'],
    clientes_perfil:['pessoas.visualizar','processos.visualizar'],
    agenda:['compromissos.visualizar'],
    tarefas:['tarefas.visualizar'],
    pedidos_claude:['conector_claude.usar'],
    saga_ia:['saga_ia.usar'],
    agentes_aprovar:['agentes.aprovar'],
    autos_baixar:['agentes.aprovar','peticoes.gerar'],
    chat:['chat.usar'],
    whatsapp_equipe:['whatsapp_equipe.visualizar'],
    ponto:['ponto.bater','ponto.visualizar_proprio','ponto.visualizar_equipe'],
    colaboradores:['colaboradores.visualizar','usuarios.convidar','usuarios.gerenciar_papeis'],
    // Painel geral (17/11): aberto para todos; cada cartão do painel só aparece para quem vê aquele assunto
    biblioteca:['biblioteca.visualizar'],
    modelos:['biblioteca.visualizar'],
    planilhas:['documentos.visualizar'],
    relatorios_clientes:['processos.visualizar'],
    parceiros:['processos.visualizar','campanhas.visualizar'],
    financeiro:['financeiro.visualizar'],
    precatorios:['processos.visualizar'],
    marketing:['campanhas.visualizar','materiais_marketing.visualizar','materiais_marketing.aprovar'],
    monitoramento:['movimentacoes_cnj.visualizar','movimentacoes_cnj.editar','monitoramento_oab.visualizar','monitoramento_oab.gerenciar'],
    permissoes:['permissoes.gerenciar'],
    atividades:['permissoes.gerenciar'],
    obsidian:['permissoes.gerenciar'],
    desenvolvimento:['permissoes.gerenciar'],
    pedidos_titular:['permissoes.gerenciar'],
    treinamentos:['treinamentos.visualizar']
  };
  var _minhasPermissoes=null;
  function podeVerTela(tela){
    var req=PERMS_TELA[tela];
    if(!req||!_minhasPermissoes)return true;
    return req.some(function(p){return _minhasPermissoes.indexOf(p)!==-1;});
  }
  // Usuario da sessao salva pelo Supabase neste navegador (leitura imediata, sem esperar a rede)
  // Meus honorários (03/12): resposta guardada do distribuicao_tenho_parte, só do mesmo login
  function tenhoParteGuardado(){try{var g=JSON.parse(localStorage.getItem('saga-tenho-parte')||'null');return !!(g&&g.v===true&&g.uid&&g.uid===idSessaoLocal());}catch(e){return false;}}
  function idSessaoLocal(){
    try{
      for(var i=0;i<localStorage.length;i++){
        var k=localStorage.key(i);
        if(/^sb-.*-auth-token$/.test(k)){var v=JSON.parse(localStorage.getItem(k));return v&&v.user&&v.user.id||null;}
      }
    }catch(e){}
    return null;
  }
  function pintarBotaoIA(){
    var ib=document.getElementById('iaBtn');if(!ib)return;
    // 25/12 (Dr. Victor: "a barra se mexe ao trocar de tela"): o botão nasce no lugar certo já no 1º desenho. Na própria tela do
    // Saga IA ele continua no lugar, apagado. Sem as permissões guardadas (1º acesso), o lugar fica reservado até o banco responder.
    var mostra=false,propria=/saga_ia\.html$/i.test(location.pathname);try{mostra=podeVerTela('saga_ia')&&window.top===window;}catch(e){}
    if(ib.hidden===mostra)ib.hidden=!mostra;
    ib.classList.toggle('ia-espera',!_minhasPermissoes);
    ib.classList.toggle('na-propria-tela',propria);
    ib.disabled=propria||!_minhasPermissoes;
    if(!mostra||propria)fecharPainelIA(true);
  }
  function pintarMenuPermissoes(){
    pintarBotaoIA();
    document.querySelectorAll('#sidebarSaga .nav-item[data-tela]').forEach(function(it){
      it.classList.remove('perm-pendente');
      it.classList.toggle('sem-permissao',!podeVerTela(it.getAttribute('data-tela')));
    });
    document.querySelectorAll('#sidebarSaga .nav-section').forEach(function(sec){
      sec.classList.remove('perm-pendente');
      var grupo=sec.nextElementSibling,algum=false;
      if(grupo&&grupo.classList.contains('nav-grupo'))grupo.querySelectorAll('.nav-item').forEach(function(it){if(!it.classList.contains('sem-permissao'))algum=true;});
      sec.classList.toggle('sem-permissao',!algum);
    });
    // itens que apareceram ou sumiram mudam a altura do menu: volta para a altura guardada
    restaurarRolagemMenu();
  }
  // Logo que o menu e desenhado: usa as permissoes guardadas da ultima vez (mesmo usuario).
  // Sem guardadas (primeiro acesso ou outro usuario), as telas com restricao ficam ocultas ate o banco responder.
  function prepararMenuPermissoes(){
    var uid=idSessaoLocal(),guardado=null;
    try{guardado=JSON.parse(localStorage.getItem('saga-permissoes')||'null');}catch(e){}
    if(uid&&guardado&&guardado.uid===uid&&Array.isArray(guardado.perms)){
      _minhasPermissoes=guardado.perms;
      pintarMenuPermissoes();
      return;
    }
    document.querySelectorAll('#sidebarSaga .nav-item[data-tela],#sidebarSaga .nav-section').forEach(function(el){
      var tela=el.getAttribute('data-tela');
      // Telas basicas (Processos, Agenda, Tarefas, Chat, Ponto) aparecem; as restritas esperam
      if(!tela||['processos','processos_juridico','processos_captacao','agenda','tarefas','chat','ponto'].indexOf(tela)===-1)el.classList.add('perm-pendente');
    });
    document.querySelectorAll('#sidebarSaga .nav-section').forEach(function(sec){
      if(/opera[cç]|comunic/i.test(sec.textContent))sec.classList.remove('perm-pendente');
    });
  }
  async function aplicarPermissoes(telaAtiva){
    if(!global._sb||!_perfilAtual)return;
    var ok=false;
    try{
      var ini=await global.sagaInicio();
      var r=ini&&Array.isArray(ini.permissoes)?{data:ini.permissoes}:await global._sb.rpc('minhas_permissoes');
      if(!r.error&&Array.isArray(r.data)){
        _minhasPermissoes=r.data;ok=true;
        try{localStorage.setItem('saga-permissoes',JSON.stringify({uid:idSessaoLocal(),perms:r.data}));}catch(e){}
      }
    }catch(e){}
    if(!ok&&!_minhasPermissoes){
      // Sem resposta do banco: mostra o menu completo (o banco continua bloqueando os dados)
      document.querySelectorAll('#sidebarSaga .perm-pendente').forEach(function(el){el.classList.remove('perm-pendente');});
      restaurarRolagemMenu();
      return;
    }
    pintarMenuPermissoes();
    // Tela aberta sem permissao (link direto ou favorito): bloqueia o conteudo
    if(telaAtiva&&!podeVerTela(telaAtiva))bloquearTela();
  }
  function bloquearTela(){
    if(document.getElementById('sagaSemAcesso'))return;
    var sb=document.getElementById('sidebarSaga');
    var esq=(sb&&!sagaCelular())?Math.max(0,sb.getBoundingClientRect().right):0;
    var primeira=document.querySelector('#sidebarSaga .nav-item[data-tela]:not(.sem-permissao)');
    var destino=primeira?(primeira.getAttribute('href')||(primeira.getAttribute('onclick')||'').replace(/^.*\('([^']+)'\).*$/,'$1')):'';
    var d=document.createElement('div');d.id='sagaSemAcesso';
    d.style.cssText='position:fixed;top:64px;right:0;bottom:0;left:'+esq+'px;z-index:1300;background:var(--navy-1,#e8ecf1);display:flex;align-items:center;justify-content:center;padding:24px;';
    d.innerHTML='<div style="max-width:420px;text-align:center;background:var(--panel,#fff);border:1px solid var(--border,#d5dbe4);border-radius:16px;padding:32px 28px;box-shadow:0 10px 30px rgba(0,0,0,.12)">'
      +'<div style="width:52px;height:52px;margin:0 auto 14px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,#e5484d 14%,transparent);color:#e5484d"><svg width="26" height="26" viewBox="0 0 24 24" fill="none"><rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M8 11V8a4 4 0 018 0v3" stroke="currentColor" stroke-width="1.8"/></svg></div>'
      +'<div style="font-family:Cormorant Garamond,serif;font-size:22px;font-weight:600;color:var(--text,#13233a);margin-bottom:6px">Sem acesso a esta tela</div>'
      +'<div style="font-size:12.5px;color:var(--muted,#4a586e);line-height:1.5;margin-bottom:18px">Seu perfil não tem permissão para abrir esta área. Se precisar, peça ao administrador para liberar.</div>'
      +(destino?'<a class="saga-btn-inicio" href="'+destino+'" style="display:inline-block;border:1px solid var(--border,#d5dbe4);text-decoration:none;font-size:12.5px;padding:10px 18px;border-radius:9px">Voltar ao início</a>':'')
      +'</div>';
    document.body.appendChild(d);
    // o conteúdo de trás não fica montado por baixo da cortina (o banco já protege os dados; aqui some também da tela)
    try{document.querySelectorAll('.saga-conteudo').forEach(function(el){el.style.display='none';});}catch(e){}
  }

  // Marca os blocos de conteudo da tela (tudo que nao e menu superior nem lateral)
  function marcarConteudo(){
    var molduras=[document.getElementById('sidebarSaga'),document.getElementById('topbarSaga')].filter(Boolean);
    function temMoldura(el){return molduras.some(function(m){return el===m||el.contains(m);});}
    (function percorrer(pai){
      Array.prototype.forEach.call(pai.children,function(el){
        if(/^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(el.tagName)||molduras.indexOf(el)!==-1)return;
        if(el.id==='overlay'||el.id==='sagaSemAcesso'||el.id==='sagaTravaPonto')return;
        if(temMoldura(el))percorrer(el);
        else{var pos=getComputedStyle(el).position;if(pos!=='fixed')el.classList.add('saga-conteudo');}
      });
    })(document.body);
  }

  // Menus superior e lateral montados assim que a tela abre (sem esperar o banco):
  // a troca de tela nao pisca os menus. O carregar() so completa o que depende do banco.
  var _molduraMontada=false;
  function telaDoEndereco(){
    var arq=(location.pathname.split('/').pop()||'').toLowerCase(),busca=location.search,achou='',exato='';
    document.querySelectorAll('#sidebarSaga .nav-item[data-tela]').forEach(function(el){
      var m=(el.getAttribute('href')||el.getAttribute('onclick')||'').match(/([^'\/?]+\.html)(\?[^']*)?/);
      if(!m||m[1].toLowerCase()!==arq)return;
      // item com endereço sem "?" (ex.: Biblioteca) vale antes de um atalho com "?aba=" (ex.: Modelos), salvo se a aba bater
      if(!achou&&!m[2])achou=el.getAttribute('data-tela');
      if(m[2]){var qi=new URLSearchParams(m[2]),qa=new URLSearchParams(busca),bate=true;qi.forEach(function(v,k){if(qa.get(k)!==v)bate=false;});if(bate&&!exato)exato=el.getAttribute('data-tela');}
    });
    if(exato)return exato;
    if(!achou)document.querySelectorAll('#sidebarSaga .nav-item[data-tela]').forEach(function(el){if(achou)return;var m=(el.getAttribute('onclick')||'').match(/([^'\/?]+\.html)/);if(m&&m[1].toLowerCase()===arq)achou=el.getAttribute('data-tela');});
    return achou;
  }
  // ===== Rolagem do menu lateral (11/11, pedido do Dr. Victor) =====
  // (1) A tela nova abre com o menu lateral na MESMA altura em que ele estava (antes voltava para o topo e quem
  //     clicava em Permissões ou Treinamentos, lá embaixo, perdia o lugar). A altura fica guardada nesta aba
  //     (sessionStorage) a cada rolagem e volta antes da primeira imagem da tela nova (o menu não pula).
  // (2) Mouse em cima do menu: a roda rola só o menu. No fim (ou no começo) dele, ou quando ele cabe inteiro
  //     na tela, a página de trás não rola (antes a rolagem "passava" para a tela aberta).
  var CHAVE_ROLAGEM_MENU='saga-menu-rolagem';
  var _rolagemMenu={ligado:false,desejada:lerRolagemMenu(),aplicada:-1,mexeu:false};
  function lerRolagemMenu(){var v=0;try{v=parseFloat(sessionStorage.getItem(CHAVE_ROLAGEM_MENU)||'0')||0;}catch(e){}return v>0?v:0;}
  // põe o menu na altura guardada (só enquanto a pessoa ainda não rolou o menu nesta tela)
  function restaurarRolagemMenu(){
    var sb=document.getElementById('sidebarSaga');
    if(!sb||!_rolagemMenu.ligado||_rolagemMenu.mexeu)return;
    if(Math.abs(sb.scrollTop-_rolagemMenu.desejada)>=1)sb.scrollTop=_rolagemMenu.desejada;
    _rolagemMenu.aplicada=Math.round(sb.scrollTop);
  }
  function ligarRolagemMenu(sb){
    if(sb.dataset.rolagem)return;sb.dataset.rolagem='1';
    _rolagemMenu.ligado=true;
    var agendado=false;
    sb.addEventListener('scroll',function(){
      if(agendado)return;agendado=true;
      requestAnimationFrame(function(){
        agendado=false;
        var v=Math.round(sb.scrollTop);
        if(v===_rolagemMenu.aplicada)return; // é a própria volta à altura guardada, não a pessoa rolando
        _rolagemMenu.aplicada=-1;_rolagemMenu.mexeu=true;_rolagemMenu.desejada=v;
        try{sessionStorage.setItem(CHAVE_ROLAGEM_MENU,String(v));}catch(e){}
      });
    },{passive:true});
    sb.addEventListener('wheel',function(e){
      if(e.ctrlKey||sagaCelular())return; // Ctrl+roda é o zoom do navegador; no celular o menu aberto já trava a página
      var dy=e.deltaY;if(!dy||Math.abs(e.deltaX)>Math.abs(dy))return;
      var max=sb.scrollHeight-sb.clientHeight;
      if(max<1||(dy<0&&sb.scrollTop<=0)||(dy>0&&sb.scrollTop>=max-1))e.preventDefault();
    },{passive:false});
    // volta pela seta do navegador (tela guardada na memória dele): o menu fica na altura da última tela
    global.addEventListener('pageshow',function(ev){if(ev.persisted){_rolagemMenu.mexeu=false;_rolagemMenu.desejada=lerRolagemMenu();restaurarRolagemMenu();}});
    restaurarRolagemMenu();
  }
  // Cada item do menu vira um link (<a href>): clique normal troca de tela com a transicao;
  // Ctrl/Cmd+clique, clique do meio ou "Abrir em nova aba" abrem o sistema em outra aba do navegador
  function linksDoMenu(sb){
    sb.querySelectorAll('.nav-item[onclick]').forEach(function(el){
      var m=(el.getAttribute('onclick')||'').match(/sagaIrPara\('([^']+)'\)/);if(!m)return;
      var a=document.createElement('a');
      Array.prototype.forEach.call(el.attributes,function(at){if(at.name!=='onclick')a.setAttribute(at.name,at.value);});
      a.setAttribute('href',m[1]);while(el.firstChild)a.appendChild(el.firstChild);
      el.parentNode.replaceChild(a,el);
    });
    if(sb.dataset.linksLigados)return;sb.dataset.linksLigados='1';
    sb.addEventListener('click',function(ev){
      var a=ev.target.closest('a.nav-item[href]');if(!a)return;
      if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey||ev.button!==0)return; // deixa o navegador abrir em outra aba
      ev.preventDefault();global.sagaIrPara(a.getAttribute('href'));
    });
  }
  var IDS_NUMEROS=['navBadgeChat','navBadgeMencao','navBadgeAgenda','navBadgeTarefas','navBadgeBuscas','navBadgePedidosClaude','navBadgeParaAprovar','navBadgeIntimacoes','navBadgeNotas','navBadgeTeses','navBadgeRelatorios','navBadgeSugestoes','notifCount','onlineText'];
  function guardarNumerosMoldura(){
    var g={};
    IDS_NUMEROS.forEach(function(id){var el=document.getElementById(id);if(el)g[id]={t:el.textContent,o:el.style.display==='none',a:el.classList.contains('atrasada')};});
    // 03/12 (Dr. Victor: "pode colocar"): guardados NESTE NAVEGADOR (não só na aba), do mesmo login, fora da sincronização
    // e apagados no sair: aba nova ou SAGA aberto de novo já nasce com os números (antes surgiam depois do banco)
    try{g._uid=idSessaoLocal();localStorage.setItem('saga-numeros',JSON.stringify(g));}catch(e){}
    atualizarSomasMenu();
  }
  // Menu recolhido: o texto do item fica transparente; o número usa a cor dos ícones (que muda com cada tema)
  var _corNumObs=false;
  function corDosNumeros(sb){
    // sonda escondida com o desenho do item ATIVO: a cor de destaque do ícone em cada tema
    var sonda=sb.querySelector('.sg-sonda-num');
    // (dentro de um invólucro escondido, sozinha: o deslize de destaque do saga_guard não a trata como item do menu)
    if(!sonda){var inv=document.createElement('div');inv.hidden=true;inv.setAttribute('aria-hidden','true');inv.className='sg-sonda-inv';
      inv.innerHTML='<div class="nav-item ativo sg-sonda-num"><svg class="nav-icon" viewBox="0 0 24 24"></svg></div>';sb.appendChild(inv);sonda=inv.firstChild;}
    var ic=sonda.querySelector('.nav-icon');
    if(ic){var c=getComputedStyle(ic).color;if(c){sb.style.setProperty('--sg-num-cor',c);
      var m=c.match(/\d+(\.\d+)?/g)||[0,0,0],lum=(0.299*m[0]+0.587*m[1]+0.114*m[2])/255;
      sb.style.setProperty('--sg-num-letra',lum>0.55?'#0d1626':'#ffffff');}}
    if(!_corNumObs&&global.MutationObserver){_corNumObs=true;
      var mo=new MutationObserver(function(){setTimeout(function(){corDosNumeros(sb);},60);});
      mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-cor','data-theme','class']});
      if(document.body)mo.observe(document.body,{attributes:true,attributeFilter:['data-theme','class']});}
  }
  // 18/11 (Dr. Victor): grupo FECHADO do menu mostra a soma dos números dos itens dele (em vermelho se algum pede ação)
  function atualizarSomasMenu(){
    var sb=document.getElementById('sidebarSaga');if(!sb)return;
    corDosNumeros(sb);
    sb.querySelectorAll('.nav-section[data-grupo]').forEach(function(sec){
      var id=sec.getAttribute('data-grupo'),g=sb.querySelector('.nav-grupo[data-grupo="'+id+'"]');if(!g)return;
      var soma=0,alerta=false,partes=[];
      g.querySelectorAll('.nav-item').forEach(function(it){
        if(it.hidden||it.classList.contains('sem-permissao')||it.classList.contains('perm-pendente'))return;
        var b=it.querySelector('.nav-badge-chat');if(!b||b.style.display==='none')return;
        var n=parseInt(b.textContent,10);if(!(n>0))return;
        soma+=n;if(b.classList.contains('atrasada'))alerta=true;
        var nome='';it.childNodes.forEach(function(x){if(x.nodeType===3)nome+=x.textContent;});
        partes.push(nome.trim()+': '+b.textContent);
      });
      var s=sec.querySelector('.nav-soma');
      if(!s){if(!soma)return;s=document.createElement('span');s.className='nav-soma';s.setAttribute('aria-hidden','true');sec.appendChild(s);}
      s.textContent=soma>99?'99+':String(soma);
      s.classList.toggle('tem',soma>0);s.classList.toggle('atrasada',alerta);
      s.title=partes.join(' · ');
    });
  }
  function restaurarNumerosMoldura(){
    var g=null;try{g=JSON.parse(localStorage.getItem('saga-numeros')||'null');}catch(e){}
    if(!g||!g._uid||g._uid!==idSessaoLocal())return;
    IDS_NUMEROS.forEach(function(id){
      var el=document.getElementById(id),v=g[id];if(!el||!v)return;
      el.textContent=v.t;el.style.display=v.o?'none':'';el.classList.toggle('atrasada',!!v.a);
    });
    atualizarSomasMenu();
  }
  // Coloca o HTML dos menus pelo <template> (e nao por innerHTML): innerHTML durante a leitura da pagina faz o navegador
  // desistir de segurar a primeira imagem (link rel=expect) e os menus passam a piscar na troca de tela.
  /* =====================================================================
     CADEADO (17/11, Dr. Victor): trava contra VOLTAR sem querer.
     Travado, o botão de voltar do mouse e a seta do navegador (e Alt+←) não saem da tela: aparece o aviso
     "Tela travada: destrave o cadeado para voltar". Links, menu e botões continuam funcionando.
     Modos (Configurações > Preferências; localStorage 'saga-cadeado' e usuarios.preferencias.cadeado):
       auto (padrão): trava sozinho depois de N segundos na tela (padrão 20);
       manual: só trava quando a pessoa clica; desligado: o cadeado some.
     Como funciona: travado, a tela põe uma entrada "guarda" no histórico (pushState com sagaGuarda); o voltar
     só tira a guarda (popstate) e a tela volta para ela (history.forward). Ao sair por link ou menu com a
     guarda no topo, a navegação troca a guarda (location.replace, pelo evento navigate da Navigation API),
     para não sobrar entrada repetida no histórico. Destravar tira a guarda (history.back).
     ===================================================================== */
  var CAD_CHAVE='saga-cadeado',CAD_PADRAO={modo:'auto',seg:20};
  var _cad={travado:false,guarda:false,ignorar:0,timer:null,cfg:null,destravadoAMao:false,ligado:false,avisoT:null};
  function cadLerCfg(){
    var c=null;try{c=JSON.parse(localStorage.getItem(CAD_CHAVE)||'null');}catch(e){}
    c=Object.assign({},CAD_PADRAO,c&&typeof c==='object'?c:{});
    if(['auto','manual','desligado'].indexOf(c.modo)<0)c.modo='auto';
    c.seg=Math.max(3,Math.min(600,parseInt(c.seg,10)||20));
    return c;
  }
  function cadSemMov(){try{return window.sagaMq?window.sagaMq().matches:localStorage.getItem('saga-movimento')==='reduzido';}catch(e){return false;}}
  function cadPintar(){
    var b=document.getElementById('cadeadoBtn');if(!b)return;
    var c=_cad.cfg||cadLerCfg();
    b.hidden=c.modo==='desligado';
    b.classList.toggle('travado',_cad.travado);
    b.setAttribute('aria-pressed',_cad.travado?'true':'false');
    b.title=_cad.travado?'Tela travada: o voltar do mouse e a seta do navegador não saem daqui. Clique para destravar.'
      :(c.modo==='auto'&&!_cad.destravadoAMao?'Cadeado aberto: trava sozinho '+c.seg+' segundos depois de abrir a tela. Clique para travar agora.'
      :'Cadeado aberto: clique para travar (o voltar do mouse e a seta do navegador param de sair da tela).');
    b.setAttribute('aria-label',_cad.travado?'Destravar a tela':'Travar a tela contra voltar sem querer');
  }
  function cadPushGuarda(){
    if(_cad.guarda)return;
    // o Chrome pula no "voltar" a entrada criada antes de a pessoa tocar na página: espera o 1º toque
    var ua=navigator.userActivation;
    if(ua&&!ua.hasBeenActive){
      var depois=function(){['pointerdown','keydown'].forEach(function(t){window.removeEventListener(t,depois,true);});setTimeout(function(){if(_cad.travado)cadPushGuarda();},0);};
      ['pointerdown','keydown'].forEach(function(t){window.addEventListener(t,depois,true);});
      return;
    }
    try{var st=history.state;var novo=(st&&typeof st==='object')?Object.assign({},st):{};novo.sagaGuarda=1;_cad.pondo=true;history.pushState(novo,'',location.href);_cad.guarda=true;}catch(e){}_cad.pondo=false;
  }
  function cadTravar(){
    if(_cad.travado)return;
    clearTimeout(_cad.timer);_cad.travado=true;cadPushGuarda();cadPintar();
  }
  function cadDestravar(){
    clearTimeout(_cad.timer);_cad.travado=false;_cad.destravadoAMao=true;
    if(_cad.guarda){_cad.guarda=false;_cad.ignorar++;try{history.back();}catch(e){_cad.ignorar--;}}
    cadPintar();cadFecharAviso();
  }
  function cadAviso(){
    var el=document.getElementById('sagaCadeadoAviso');
    if(!el){
      el=document.createElement('div');el.id='sagaCadeadoAviso';el.setAttribute('role','status');
      el.innerHTML='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M8 11V8a4 4 0 018 0v3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
        +'<span><b>Tela travada:</b> destrave o cadeado para voltar.</span><button type="button" class="btn-secondary" data-cad-destravar>Destravar</button>';
      document.body.appendChild(el);
      el.querySelector('[data-cad-destravar]').addEventListener('click',function(){cadDestravar();});
    }
    clearTimeout(_cad.avisoT);
    el.classList.toggle('sem-mov',cadSemMov());
    requestAnimationFrame(function(){el.classList.add('aberto');});
    var b=document.getElementById('cadeadoBtn');
    if(b&&!cadSemMov()){b.classList.remove('balancar');void b.offsetWidth;b.classList.add('balancar');}
    _cad.avisoT=setTimeout(cadFecharAviso,3600);
  }
  function cadFecharAviso(){var el=document.getElementById('sagaCadeadoAviso');if(el)el.classList.remove('aberto');}
  function cadAgendar(){
    clearTimeout(_cad.timer);
    var c=_cad.cfg;
    if(c.modo==='auto'&&!_cad.travado&&!_cad.destravadoAMao)_cad.timer=setTimeout(cadTravar,c.seg*1000);
  }
  function cadConfigurar(cfg){
    if(cfg){try{localStorage.setItem(CAD_CHAVE,JSON.stringify(cfg));}catch(e){}}
    _cad.cfg=cadLerCfg();
    if(_cad.cfg.modo==='desligado'){if(_cad.travado){_cad.travado=false;if(_cad.guarda){_cad.guarda=false;_cad.ignorar++;try{history.back();}catch(e){_cad.ignorar--;}}}clearTimeout(_cad.timer);}
    else if(cfg){_cad.destravadoAMao=false;if(_cad.cfg.modo==='manual')clearTimeout(_cad.timer);else cadAgendar();}
    cadPintar();
  }
  // ===== Ajuda desta tela (21/11, ideia 8 do check-up) =====
  // O "?" da barra de cima abre o Manual no capítulo da tela aberta (manual.html?tela=<data-tela>; o manual.html
  // traduz pelo TELA_CAP). Tela sem item no menu (ficha, configurações, editor de planilhas) usa AJUDA_ARQ.
  // É um link: clique abre na mesma aba, Ctrl+clique/botão do meio em outra. Shift+? (fora de campo de texto) abre também.
  var AJUDA_ARQ={'ficha_cliente_padrao_metalico_final.html':'ficha','configuracoes_padrao_metalico.html':'configuracoes','editor_planilha.html':'planilhas','minhas_tarefas.html':'tarefas'};
  // ===== Saga IA ao lado (bloco 652): painel fixo à direita, abaixo da barra de cima, com saga_ia.html?painel=1 =====
  // Não mexe no menu nem na barra (fica por cima do conteúdo); aberto/fechado lembrado nesta aba (sessionStorage).
  function painelIA(){return document.getElementById('sagaIaPainel');}
  function cssPainelIA(){
    if(document.getElementById('sagaIaPainelCss'))return;
    var st=document.createElement('style');st.id='sagaIaPainelCss';
    st.textContent='#sagaIaPainel{position:fixed;right:12px;bottom:12px;top:76px;width:min(440px,calc(100vw - 24px));z-index:190;border-radius:16px;border:1px solid var(--border);background:var(--panel-solid);box-shadow:var(--shadow);display:flex;flex-direction:column;overflow:hidden;opacity:0;transform:translateX(18px);pointer-events:none;visibility:hidden;transition:opacity .32s cubic-bezier(.22,.78,.25,1),transform .32s cubic-bezier(.22,.78,.25,1),visibility 0s .32s}'
      +'#sagaIaPainel.aberto{opacity:1;transform:none;pointer-events:auto;visibility:visible;transition:opacity .32s cubic-bezier(.22,.78,.25,1),transform .32s cubic-bezier(.22,.78,.25,1),visibility 0s}'
      +'#sagaIaPainel.sem-anim,html.sem-movimento #sagaIaPainel{transition:none}'
      +'#sagaIaPainel .iap-cab{display:flex;align-items:center;gap:8px;padding:8px 10px 8px 14px;border-bottom:1px solid var(--border-soft);font-size:13px}'
      +'#sagaIaPainel .iap-cab b{font-family:\'Cormorant Garamond\',serif;font-size:18px;font-weight:600;margin-right:auto}'
      +'#sagaIaPainel .iap-cab a{font-size:12px;color:var(--muted);text-decoration:none;padding:4px 8px;border-radius:999px}'
      +'#sagaIaPainel .iap-cab a:hover{color:var(--text)}'
      +'#sagaIaPainel .iap-cab button{width:30px;height:30px;border-radius:50%;font-size:17px;line-height:1;color:var(--muted)}'
      +'#sagaIaPainel iframe{flex:1;width:100%;border:0;background:transparent}'
      +'#topbarSaga #iaBtn[aria-expanded="true"]{background:color-mix(in srgb,var(--gold) 18%,transparent) !important;border-color:color-mix(in srgb,var(--gold) 55%,transparent) !important}'
      +'@media(max-width:700px){#sagaIaPainel{left:8px;right:8px;width:auto;bottom:8px}}';
    document.head.appendChild(st);
  }
  function abrirPainelIA(semAnim){
    cssPainelIA();
    var p=painelIA();
    if(!p){
      p=document.createElement('aside');p.id='sagaIaPainel';p.setAttribute('aria-label','Saga IA');
      p.setAttribute('data-saga-sem-trava','');p.setAttribute('data-saga-movimento-proprio','');p.setAttribute('data-saga-sem-placa','');
      var v=global.SAGA_VERSAO||'';
      p.innerHTML='<div class="iap-cab"><b>Saga IA</b><a href="saga_ia.html" data-saga-mesma-aba title="Abrir o Saga IA em tela cheia">Tela cheia ↗</a><button type="button" data-iap-fechar aria-label="Fechar o Saga IA">×</button></div>'
        +'<iframe title="Saga IA" src="saga_ia.html?painel=1'+(v?'&v='+encodeURIComponent(v):'')+'"></iframe>';
      p.querySelector('[data-iap-fechar]').addEventListener('click',function(){fecharPainelIA();});
      document.body.appendChild(p);
    }
    try{var tb=document.getElementById('topbarSaga');if(tb){var b=Math.round(tb.getBoundingClientRect().bottom);if(b>0)p.style.top=(b+12)+'px';}}catch(e){}
    if(semAnim)p.classList.add('sem-anim');
    void p.offsetWidth;p.classList.add('aberto');
    if(semAnim)setTimeout(function(){p.classList.remove('sem-anim');},50);
    var ib=document.getElementById('iaBtn');if(ib)ib.setAttribute('aria-expanded','true');
    try{sessionStorage.setItem('saga-ia-painel','1');}catch(e){}
  }
  function fecharPainelIA(soEsconder){
    var p=painelIA();if(p)p.classList.remove('aberto');
    var ib=document.getElementById('iaBtn');if(ib)ib.setAttribute('aria-expanded','false');
    if(!soEsconder){try{sessionStorage.removeItem('saga-ia-painel');}catch(e){}}
  }
  function ligarPainelIA(){
    var ib=document.getElementById('iaBtn');if(!ib||ligarPainelIA._ok)return;ligarPainelIA._ok=true;
    if(window.top!==window||document.documentElement.classList.contains('saga-embed'))return;
    ib.addEventListener('click',function(){var p=painelIA();if(p&&p.classList.contains('aberto'))fecharPainelIA();else abrirPainelIA();});
    document.addEventListener('keydown',function(ev){
      if(ev.altKey&&!ev.ctrlKey&&!ev.metaKey&&(ev.key==='i'||ev.key==='I')){var b=document.getElementById('iaBtn');if(b&&!b.hidden&&!b.disabled){ev.preventDefault();b.click();}}
      else if(ev.key==='Escape'){var p=painelIA();if(p&&p.classList.contains('aberto')&&!(window.sagaJanelaAberta&&window.sagaJanelaAberta()))fecharPainelIA();}
    });
    var lembrado=false;try{lembrado=sessionStorage.getItem('saga-ia-painel')==='1';}catch(e){}
    if(lembrado&&!ib.hidden)abrirPainelIA(true);
  }
  global.sagaPainelIA={abrir:function(){abrirPainelIA();},fechar:function(){fecharPainelIA();try{var b=document.getElementById('iaBtn');if(b)b.focus();}catch(e){}}};
  function ligarAjuda(){
    var a=document.getElementById('ajudaBtn');if(!a)return;
    var arq=(location.pathname.split('/').pop()||'').toLowerCase();
    // no próprio Manual o "?" fica no lugar, apagado (25/12: escondido, a barra mudava de posição)
    if(arq==='manual.html'){a.classList.add('na-propria-tela');a.removeAttribute('href');a.setAttribute('role','link');a.setAttribute('aria-disabled','true');a.title='Você já está no Manual';return;}
    var tela='';try{tela=telaDoEndereco()||AJUDA_ARQ[arq]||'';}catch(e){tela=AJUDA_ARQ[arq]||'';}
    a.href='manual.html'+(tela?'?tela='+encodeURIComponent(tela):'');
    if(ligarAjuda._tecla)return;ligarAjuda._tecla=true;
    document.addEventListener('keydown',function(ev){
      if(ev.key!=='?'||ev.ctrlKey||ev.metaKey||ev.altKey)return;
      var t=ev.target,tag=(t&&t.tagName||'').toLowerCase();
      if(tag==='input'||tag==='textarea'||tag==='select'||(t&&t.isContentEditable))return;
      if(window.sagaJanelaAberta&&window.sagaJanelaAberta())return;
      var b=document.getElementById('ajudaBtn');if(b&&!b.hidden){ev.preventDefault();location.href=b.href;}
    });
  }
  function ligarCadeado(){
    if(_cad.ligado)return;
    if(document.documentElement.classList.contains('saga-embed')||window.top!==window)return;
    var b=document.getElementById('cadeadoBtn');if(!b)return;
    _cad.ligado=true;
    if(!document.getElementById('sagaCadeadoCss')){
      var st=document.createElement('style');st.id='sagaCadeadoCss';
      st.textContent='#cadeadoBtn[hidden]{display:none !important}'
        +'#cadeadoBtn .cad-arco{transition:transform .32s cubic-bezier(.22,.78,.25,1);transform-origin:16px 11px}'
        +'#cadeadoBtn:not(.travado) .cad-arco{transform:translateY(-2px) rotate(28deg)}'
        +'#topbarSaga #cadeadoBtn.travado{background:color-mix(in srgb,var(--gold) 18%,transparent) !important;border-color:color-mix(in srgb,var(--gold) 55%,transparent) !important}'
        +'#cadeadoBtn.balancar{animation:sagaCadBalanca .42s cubic-bezier(.22,.78,.25,1)}'
        +'@keyframes sagaCadBalanca{0%,100%{transform:none}25%{transform:rotate(-12deg)}55%{transform:rotate(9deg)}80%{transform:rotate(-4deg)}}'
        +'#sagaCadeadoAviso{position:fixed;left:50%;top:64px;z-index:100000;display:flex;align-items:center;gap:10px;max-width:calc(100vw - 32px);'
        +'padding:9px 10px 9px 14px;border-radius:12px;border:1px solid color-mix(in srgb,var(--gold) 45%,var(--border,#ccc));background:var(--panel,#fff);color:var(--text,#111);'
        +'box-shadow:0 10px 30px rgba(0,0,0,.22);font-size:13px;opacity:0;visibility:hidden;transform:translate(-50%,-8px);'
        +'transition:opacity .26s cubic-bezier(.22,.78,.25,1),transform .32s cubic-bezier(.22,.78,.25,1),visibility 0s linear .32s}'
        +'#sagaCadeadoAviso.aberto{opacity:1;visibility:visible;transform:translate(-50%,0);transition:opacity .26s cubic-bezier(.22,.78,.25,1),transform .32s cubic-bezier(.22,.78,.25,1),visibility 0s}'
        +'#sagaCadeadoAviso.sem-mov{transition:none !important}#sagaCadeadoAviso svg{color:var(--gold);flex:none}#sagaCadeadoAviso button{flex:none;font-size:12px;padding:5px 10px}'
        // celular estreito: fica só o monograma VMM, um pouco menor
        +'@media(max-width:440px){#topbarSaga .vmm-mono{height:17px !important}}'
        +'html[data-movimento="reduzido"] #cadeadoBtn .cad-arco,html[data-movimento="reduzido"] #cadeadoBtn.balancar{transition:none;animation:none}';
      document.head.appendChild(st);
    }
    // entrou numa entrada "guarda" (recarregou travado, ou voltou para cá): ela vira a entrada normal
    try{if(history.state&&history.state.sagaGuarda){var s0=Object.assign({},history.state);delete s0.sagaGuarda;history.replaceState(s0,'',location.href);}}catch(e){}
    _cad.cfg=cadLerCfg();
    b.addEventListener('click',function(){if(_cad.travado)cadDestravar();else{_cad.destravadoAMao=false;cadTravar();}});
    window.addEventListener('popstate',function(ev){
      if(_cad.ignorar>0){_cad.ignorar--;return;}
      var st=ev.state;
      if(st&&st.sagaGuarda){_cad.guarda=true;return;}
      if(_cad.guarda&&_cad.travado){_cad.guarda=false;_cad.ignorar++;try{history.forward();_cad.guarda=true;}catch(e){_cad.ignorar--;}cadAviso();return;}
      _cad.guarda=false;
    });
    // Navigation API (Chrome/Edge): sair por link/menu com a guarda no topo TROCA a guarda (sem entrada repetida);
    // e, travado, o voltar que o navegador deixa cancelar é cancelado aqui mesmo
    if(window.navigation&&navigation.addEventListener){
      navigation.addEventListener('navigate',function(e){
        try{
          if(e.navigationType==='traverse'&&_cad.travado&&e.cancelable&&!_cad.ignorar){
            var cur=navigation.currentEntry,dest=e.destination;
            if(cur&&dest&&dest.index<cur.index){e.preventDefault();cadAviso();}
            return;
          }
          // a própria tela pôs uma entrada no histórico (pushState, âncora): a guarda deixa de ser a última
          if((e.navigationType==='push')&&e.destination&&e.destination.sameDocument&&!_cad.pondo){_cad.guarda=false;return;}
          if(e.navigationType==='push'&&_cad.guarda&&e.cancelable&&!e.hashChange&&!e.downloadRequest&&!e.formData&&e.destination&&!e.destination.sameDocument){
            e.preventDefault();var u=e.destination.url;_cad.guarda=false;location.replace(u);
          }
        }catch(x){}
      });
    }
    // botão de voltar/avançar do mouse: travado, não sai
    var mouse=function(ev){if(_cad.travado&&(ev.button===3||ev.button===4)){ev.preventDefault();ev.stopPropagation();if(ev.type==='mouseup'&&ev.button===3)cadAviso();}};
    window.addEventListener('mouseup',mouse,true);window.addEventListener('mousedown',mouse,true);window.addEventListener('auxclick',mouse,true);
    // outra aba mudou a preferência
    window.addEventListener('storage',function(ev){if(ev.key===CAD_CHAVE)cadConfigurar();});
    cadPintar();cadAgendar();
  }
  global.sagaCadeado={configurar:cadConfigurar,ler:cadLerCfg,travar:function(){cadTravar();},destravar:function(){cadDestravar();},estado:function(){return {travado:_cad.travado,guarda:_cad.guarda,cfg:_cad.cfg||cadLerCfg()};}};
  function injetarHtml(el,html){var t=document.createElement('template');t.innerHTML=html;el.replaceChildren(t.content);}
  function montarMoldura(telaAtiva){
    var sb=document.getElementById('sidebarSaga'),tb=document.getElementById('topbarSaga');
    if(!sb&&!tb)return;
    if(!_molduraMontada){
      _molduraMontada=true;
      // 01/12 (Dr. Victor: "com o menu recolhido, ao trocar de tela, aparece o menu ABERTO"): na ficha e em Modelos (saga_ui.js
      // no cabeçalho) o menu era desenhado antes de a escolha "recolhido" valer (ela só vinha quando a página terminava de ler):
      // a tela nova nascia com o menu aberto e encolhia ~0,5 s depois. Agora o menu já nasce como a pessoa deixou.
      if(sb)_aplicarColapsoSalvo();
      if(sb){injetarHtml(sb,SIDEBAR_HTML);linksDoMenu(sb);prepararMenuPermissoes();ligarGruposMenu(sb);ligarFaixaRecolhida(sb);}
      if(tb){injetarHtml(tb,TOPBAR_HTML);try{pintarBotaoIA();}catch(e){}} // depois da barra existir (as permissões guardadas já foram lidas no menu)
      restaurarNumerosMoldura();
      try{var ini=localStorage.getItem('saga-iniciais');var avt=document.getElementById('avatarTop');if(ini&&avt)definirIniciaisAvatar(avt,ini);var ft=localStorage.getItem('saga-foto');if(ft)mostrarFotoAvatar(ft);var lg=localStorage.getItem('saga-logo');if(lg)aplicarMarca(lg,localStorage.getItem('saga-escritorio'));}catch(e){}
      ligarTema();
      ligarPrivacidade();
      ligarCadeado();
      ligarAjuda();
      try{ligarPainelIA();}catch(e){}
      ligarHamburger();
      // depois do ligarHamburger: no celular ele muda o menu de lugar (e mudar de lugar zera a rolagem)
      if(sb)ligarRolagemMenu(sb);
    }
    var tela=telaAtiva||telaDoEndereco();
    if(tela){
      document.querySelectorAll('#sidebarSaga .nav-item.active').forEach(function(el){el.classList.remove('active');});
      var alvo=document.querySelector('#sidebarSaga [data-tela="'+tela+'"]');
      if(alvo)alvo.classList.add('active');
    }
    // 01/01/2027 (velocidade): marcas no <html> no lugar de body:has(#topbarSaga) e body:has(#sidebarSaga .nav-item.active...)
    // do saga_tema.css; :has com descendente no body fazia o navegador refazer a tela inteira a cada elemento posto
    try{var hh=document.documentElement;if(tb&&!hh.classList.contains('saga-com-barra'))hh.classList.add('saga-com-barra');
      if(tela&&hh.getAttribute('data-tela-ativa')!==tela)hh.setAttribute('data-tela-ativa',tela);}catch(e){}
    marcarConteudo();
    document.dispatchEvent(new CustomEvent('saga-ui-moldura'));
  }
  function montarMolduraCedo(){
    // So com login salvo neste navegador (sem login o saga_guard ja mandou para o login)
    if(!idSessaoLocal())return;
    try{montarMoldura('');}catch(e){}
    try{travaCedo();}catch(e){}
  }
  // Marca o ponto em que o menu superior e o lateral ja estao montados. O saga_guard.js pede ao navegador
  // (link rel=expect) que so desenhe a primeira imagem da tela nova a partir daqui; ate la a tela anterior
  // continua parada, e na troca de tela so o conteudo muda (os menus nao piscam nem somem).
  var _molduraCedoFeita=false;
  function molduraCedoUmaVez(){if(_molduraCedoFeita)return;_molduraCedoFeita=true;montarMolduraCedo();}
  function marcarFimDaTela(depoisDe){
    if(document.getElementById('sagaFimDaTela'))return;
    var m=document.createElement('span');m.id='sagaFimDaTela';m.hidden=true;
    if(depoisDe&&depoisDe.parentNode)depoisDe.parentNode.insertBefore(m,depoisDe.nextSibling);else (document.body||document.documentElement).appendChild(m);
  }
  if(document.getElementById('sidebarSaga')||document.getElementById('topbarSaga')){
    molduraCedoUmaVez();
    try{if(document.readyState==='loading'&&!document.getElementById('sagaFimDaTela'))document.write('<span id="sagaFimDaTela" hidden></span>');}catch(e){}
  }else{
    // 25/11 (Dr. Victor: "da ficha de um cliente para a de outro pisca a TELA INTEIRA"): tela que carrega este arquivo
    // no CABEÇALHO (ficha, Modelos). Antes a marca era escrita aqui mesmo, antes de o menu e a barra existirem: o
    // navegador desenhava a tela nova SEM menu e SEM barra enquanto os outros arquivos chegavam (no site no ar, ~1 s).
    // Agora a tela chama window.sagaMolduraAqui() numa linha logo DEPOIS do menu e da barra no HTML: ela monta os
    // dois e escreve a marca ali (o navegador só aceita a marca escrita pelo leitor da página, não inserida por código).
    document.addEventListener('DOMContentLoaded',function(){molduraCedoUmaVez();marcarFimDaTela(null);try{marcarConteudo();}catch(e){}});
  }
  global.sagaMolduraAqui=function(){
    molduraCedoUmaVez();
    // o conteúdo que o leitor ainda vai trazer também ganha a marca de conteúdo (some/aparece sozinho, sem o menu)
    try{if(document.readyState==='loading'&&global.MutationObserver){
      var vc=new MutationObserver(function(){try{marcarConteudo();}catch(e){}});
      vc.observe(document.body,{childList:true,subtree:true});
      document.addEventListener('DOMContentLoaded',function(){vc.disconnect();},{once:true});
    }}catch(e){}
    try{if(document.readyState==='loading'&&!document.getElementById('sagaFimDaTela'))document.write('<span id="sagaFimDaTela" hidden></span>');}catch(e){}
  };


  // ===== Lembrete do ponto (10/11, pedido do Dr. Victor) =====
  // Quem bateu a entrada e ainda não bateu a saída é lembrado:
  //  (1) ao fechar a ÚLTIMA aba do SAGA (ou a janela inteira): o navegador pergunta antes de fechar
  //      (o texto desse aviso é do próprio navegador; ele não deixa o site escrever a mensagem).
  //      Se a pessoa escolher ficar, o SAGA mostra o lembrete e o botão "Bater o ponto agora".
  //  (2) no "Sair do sistema" do menu da foto.
  // Trocar de tela dentro do sistema, recarregar ou voltar NÃO avisa. A aba mais antiga também lembra
  // (ao fechar a janela inteira todas fecham juntas). Diretoria (horário livre): lembra enquanto houver período iniciado.
  var _ponto={aberto:false,livre:false,colab:null,conferido:0},_abaId=null,_navegando=0;
  var CHAVE_ABAS='saga-abas-abertas',ABA_VIVA_MS=180000;
  function hojeLocal(){try{return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Maceio',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}catch(e){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}}
  async function conferirPonto(){
    if(!global._sb||!_perfilAtual)return _ponto.aberto;
    try{
      // 21/11 (check-up): quem é a pessoa no Ponto não muda de uma tela para outra: guardado nesta aba
      if(!_ponto.colab){try{var pg=JSON.parse(sessionStorage.getItem('saga-ponto-colab')||'null');if(pg&&pg.u===_perfilAtual.id&&pg.ate>Date.now()){_ponto.colab=pg.c;_ponto.livre=!!pg.l;}}catch(e){}}
      if(!_ponto.colab){
        var c=await global._sb.rpc('ponto_meu_colaborador');
        if(c.error||!c.data){_ponto.aberto=false;return false;}
        _ponto.colab=c.data;
        var pc=await global._sb.from('ponto_colaboradores').select('regime').eq('id',c.data).maybeSingle();
        if(pc.data&&pc.data.regime){var rg=await global._sb.from('ponto_regimes').select('livre').eq('nome',pc.data.regime).maybeSingle();_ponto.livre=!!(rg.data&&rg.data.livre);}        try{sessionStorage.setItem('saga-ponto-colab',JSON.stringify({u:_perfilAtual.id,c:_ponto.colab,l:_ponto.livre,ate:Date.now()+30*60000}));}catch(e){}
      }
      var r=await global._sb.from('ponto_marcacoes').select('slot').eq('colaborador_id',_ponto.colab).eq('data',hojeLocal());
      if(r.error)return _ponto.aberto;
      var tem={};(r.data||[]).forEach(function(m){tem[m.slot]=true;});
      var aberto=false;
      if(_ponto.livre){for(var i=0;i<8;i+=2)if(tem[i]&&!tem[i+1])aberto=true;}
      else aberto=!!tem[0]&&!tem[7];
      _ponto.aberto=aberto;_ponto.conferido=Date.now();
    }catch(e){}
    return _ponto.aberto;
  }
  function lerAbas(){try{return JSON.parse(localStorage.getItem(CHAVE_ABAS)||'{}')||{};}catch(e){return {};}}
  function gravarAbas(a){try{localStorage.setItem(CHAVE_ABAS,JSON.stringify(a));}catch(e){}}
  function marcarAba(){var a=lerAbas(),agora=Date.now();Object.keys(a).forEach(function(k){if(agora-a[k].v>ABA_VIVA_MS)delete a[k];});a[_abaId]={c:(a[_abaId]&&a[_abaId].c)||agora,v:agora};gravarAbas(a);}
  function tirarAba(){var a=lerAbas();delete a[_abaId];gravarAbas(a);}
  // lembra se for a única aba do SAGA aberta, ou a mais antiga (fechar a janela inteira fecha todas de uma vez)
  function abaQueLembra(){
    var a=lerAbas(),agora=Date.now(),eu=a[_abaId],outras=0,maisAntiga=true;
    Object.keys(a).forEach(function(k){if(k===_abaId||agora-a[k].v>ABA_VIVA_MS)return;outras++;if(eu&&(a[k].c<eu.c||(a[k].c===eu.c&&k<_abaId)))maisAntiga=false;});
    return outras===0||maisAntiga;
  }
  function irParaPonto(){var p='ponto_eletronico_padrao_metalico.html';if(location.pathname.indexOf(p)>=0){var b=document.querySelector('.btn-ponto[data-botao="saida"],.btn-ponto[data-botao="encerrar"]');if(b){b.scrollIntoView({block:'center'});b.focus();}return;}global.sagaIrPara(p);}
  function lembrarPontoNaTela(){
    if(document.getElementById('sagaLembretePonto'))return;
    var d=document.createElement('div');d.id='sagaLembretePonto';d.setAttribute('role','alertdialog');
    d.style.cssText='position:fixed;right:18px;bottom:18px;z-index:5200;max-width:360px;padding:16px 18px;border-radius:14px;border:1px solid var(--gold,#2f6cd6);background:var(--panel-solid,#1c2638);color:var(--text,#e8edf5);box-shadow:0 20px 50px rgba(0,0,0,.4);font-size:12.5px;line-height:1.5;opacity:0;transform:translateY(10px);transition:opacity .3s cubic-bezier(.22,.78,.25,1),transform .3s cubic-bezier(.22,.78,.25,1)';
    d.innerHTML='<div style="font-family:\'Cormorant Garamond\',serif;font-size:20px;font-weight:700;margin-bottom:4px">Seu ponto ainda está aberto</div>'
      +'<div style="color:var(--muted,#a3afc2);margin-bottom:12px">Você bateu a entrada hoje e ainda não bateu a '+(_ponto.livre?'saída (Encerrar)':'saída')+'. Vai embora? Bata o ponto antes de fechar.</div>'
      +'<div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" data-x style="height:32px;padding:0 13px;border-radius:9px;border:1px solid var(--border,rgba(255,255,255,.16));background:transparent;color:var(--text,#e8edf5);font:inherit;font-size:12px;cursor:pointer">Agora não</button><button type="button" data-ir style="height:32px;padding:0 13px;border-radius:9px;border:1px solid var(--gold,#2f6cd6);background:color-mix(in srgb,var(--gold,#2f6cd6) 22%,transparent);color:var(--text,#e8edf5);font:inherit;font-size:12px;cursor:pointer">Bater o ponto agora</button></div>';
    var fechar=function(){d.style.opacity='0';d.style.transform='translateY(10px)';setTimeout(function(){d.remove();},320);};
    d.querySelector('[data-x]').onclick=fechar;
    d.querySelector('[data-ir]').onclick=function(){fechar();irParaPonto();};
    document.body.appendChild(d);requestAnimationFrame(function(){d.style.opacity='1';d.style.transform='none';});
  }
  async function sairComLembrete(){
    fecharTodosPopovers();
    if(await conferirPonto()){
      var bater=await global.sagaConfirmar('Seu ponto ainda está aberto','Você bateu a entrada hoje e ainda não bateu a saída. Quer bater o ponto antes de sair do sistema?','Bater o ponto agora',false);
      if(bater){irParaPonto();return;}
      if(!(await global.sagaConfirmar('Sair sem bater o ponto?','O ponto de hoje fica sem a saída e vai precisar de justificativa depois.','Sair assim mesmo')))return;
    }
    _navegando=Date.now();
    global.sagaLogout();
  }
  function ligarLembretePonto(){
    if(window.top!==window||!global._sb||!_perfilAtual||_abaId)return;
    _abaId=Date.now().toString(36)+Math.random().toString(36).slice(2,7);
    marcarAba();setInterval(marcarAba,30000);
    document.addEventListener('visibilitychange',function(){if(!document.hidden){marcarAba();if(Date.now()-_ponto.conferido>60000)conferirPonto();}});
    global.addEventListener('pagehide',tirarAba);
    global.addEventListener('pageshow',function(ev){if(ev.persisted){marcarAba();conferirPonto();}});
    // bateu o ponto em outra aba: confere de novo aqui
    global.addEventListener('storage',function(e){if(e.key==='saga-ponto-mudou')conferirPonto();});
    // 21/11 (check-up): a 1ª conferência espera a tela terminar de abrir (só importa ao fechar a aba)
    setTimeout(conferirPonto,4000);setInterval(conferirPonto,120000);
    // navegação dentro do sistema (troca de tela, recarregar, voltar) não é "fechar"
    if(global.navigation&&global.navigation.addEventListener)global.navigation.addEventListener('navigate',function(){_navegando=Date.now();});
    // F5 / Ctrl+R (recarregar pelo teclado) também não é fechar
    document.addEventListener('keydown',function(e){if(e.key==='F5'||((e.ctrlKey||e.metaKey)&&(e.key==='r'||e.key==='R')))_navegando=Date.now();},true);
    document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(a&&!a.target&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey)_navegando=Date.now();},true);
    var irOriginal=global.sagaIrPara;global.sagaIrPara=function(u){_navegando=Date.now();return irOriginal.apply(this,arguments);};
    global.addEventListener('beforeunload',function(e){
      if(!_ponto.aberto||Date.now()-_navegando<4000||!abaQueLembra())return;
      e.preventDefault();e.returnValue='';
      // se a pessoa escolher ficar, a página continua viva e mostra o lembrete com o botão do ponto
      setTimeout(function(){lembrarPontoNaTela();},800);
      return '';
    });
  }

  // ===== Trava até bater o ponto (11/11, Dr. Victor; bloco 162, T156) =====
  // Quem tem ponto entra no sistema, mas as outras telas ficam travadas até bater o ponto do dia. O banco decide
  // (ponto_trava); ficam fora: administrador, Diretoria (horário livre), quem não tem ponto, fim de semana, feriado
  // liberado, dia de folga/atestado/férias/licença e quem já marcou hoje. A tela do Ponto nunca trava. A resposta do
  // dia fica guardada neste navegador: liberada, não pergunta de novo; travada, a cortina já nasce na primeira imagem
  // da tela seguinte (sem mostrar o conteúdo por um instante). Bateu o ponto (nesta aba ou em outra), a trava sai.
  // A cortina fica abaixo do menu superior e do lateral: o sino, a busca e o "Sair" continuam funcionando.
  function ehTelaPonto(){return _telaAtual==='ponto'||/ponto_eletronico_padrao_metalico\.html$/i.test(location.pathname);}
  function lerTravaGuardada(){try{var g=JSON.parse(localStorage.getItem(CHAVE_TRAVA)||'null');if(g&&g.uid&&g.uid===idSessaoLocal()&&g.dia===hojeLocal())return g;}catch(e){}return null;}
  function guardarTrava(travar,nome){try{localStorage.setItem(CHAVE_TRAVA,JSON.stringify({uid:idSessaoLocal(),dia:hojeLocal(),travar:!!travar,nome:nome||''}));}catch(e){}}
  function semMovimentoTrava(){try{return localStorage.getItem('saga-movimento')==='reduzido';}catch(e){return false;}}
  function posicionarTrava(d){
    var sb=document.getElementById('sidebarSaga'),tb=document.getElementById('topbarSaga');
    d.style.left=((sb&&!sagaCelular())?Math.max(0,sb.getBoundingClientRect().right):0)+'px';
    d.style.top=(tb?Math.max(0,tb.getBoundingClientRect().bottom):64)+'px';
  }
  function temMolduraSaga(){return !!(document.getElementById('sidebarSaga')||document.getElementById('topbarSaga'));}
  function mostrarTravaPonto(nome,cedo){
    if(!document.body||!temMolduraSaga())return;
    _trava.ligada=true;
    if(!document.getElementById('sagaTravaPontoCss')){var st=document.createElement('style');st.id='sagaTravaPontoCss';st.textContent='html.saga-trava-ponto .saga-conteudo{visibility:hidden!important}';(document.head||document.documentElement).appendChild(st);}
    document.documentElement.classList.add('saga-trava-ponto');
    var d=document.getElementById('sagaTravaPonto');
    if(!d){
      var fade=!cedo&&!semMovimentoTrava();
      d=document.createElement('div');d.id='sagaTravaPonto';d.setAttribute('role','alertdialog');d.setAttribute('aria-labelledby','sagaTravaTitulo');d.setAttribute('data-saga-movimento-proprio','');
      d.style.cssText='position:fixed;right:0;bottom:0;top:64px;left:0;z-index:140;background:var(--navy-1,#e8ecf1);display:flex;align-items:center;justify-content:center;padding:24px;overflow:auto;'+(fade?'opacity:0;transition:opacity .32s cubic-bezier(.22,.78,.25,1);':'');
      d.innerHTML='<div style="max-width:440px;text-align:center;background:var(--panel,#fff);border:1px solid var(--border,#d5dbe4);border-radius:16px;padding:32px 28px;box-shadow:0 10px 30px rgba(0,0,0,.12)">'
        +'<div style="width:52px;height:52px;margin:0 auto 14px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--gold,#2f6cd6) 14%,transparent);color:var(--gold,#2f6cd6)"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></div>'
        +'<div id="sagaTravaTitulo" style="font-family:Cormorant Garamond,serif;font-size:22px;font-weight:600;color:var(--text,#13233a);margin-bottom:6px">Bata o ponto para começar</div>'
        +'<div data-texto style="font-size:12.5px;color:var(--muted,#4a586e);line-height:1.55;margin-bottom:18px"></div>'
        +'<button type="button" data-ir style="height:36px;padding:0 18px;border-radius:9px;border:1px solid var(--gold,#2f6cd6);background:color-mix(in srgb,var(--gold,#2f6cd6) 18%,transparent);color:var(--text,#13233a);font:inherit;font-size:12.5px;cursor:pointer">Ir para o Ponto</button>'
        +'<div style="font-size:11.5px;color:var(--muted,#4a586e);margin-top:14px;line-height:1.5">Fora do escritório? Na tela do Ponto você pede home office.</div>'
        +'</div>';
      d.querySelector('[data-ir]').addEventListener('click',function(){global.sagaIrPara('ponto_eletronico_padrao_metalico.html');});
      document.body.appendChild(d);
      posicionarTrava(d);
      if(fade)requestAnimationFrame(function(){requestAnimationFrame(function(){d.style.opacity='1';});});
    }
    var txtTrava=function(n){d.querySelector('[data-texto]').textContent=(n?'Olá, '+n+'! ':'')+'Para usar o sistema hoje, primeiro bata o ponto de entrada. As outras telas são liberadas assim que o ponto for batido.';};
    txtTrava(global.sagaNomeExibicao?global.sagaNomeExibicao(nome):nome);
    // o banco manda só a 1ª palavra ("Dr."): o nome de exibição sai do perfil
    if(global.sagaPerfil)global.sagaPerfil().then(function(p){if(p&&p.nome_completo&&global.sagaNomeExibicao)txtTrava(global.sagaNomeExibicao(p.nome_completo));}).catch(function(){});
    if(!_trava.timer)_trava.timer=setInterval(function(){if(!document.hidden)conferirTravaPonto(true);},60000);
  }
  function tirarTravaPonto(){
    _trava.ligada=false;
    if(_trava.timer){clearInterval(_trava.timer);_trava.timer=null;}
    document.documentElement.classList.remove('saga-trava-ponto');
    var d=document.getElementById('sagaTravaPonto');if(!d)return;
    d.id='';
    if(semMovimentoTrava()){d.remove();return;}
    d.style.transition='opacity .26s cubic-bezier(.22,.78,.25,1)';d.style.opacity='0';
    setTimeout(function(){d.remove();},300);
  }
  async function conferirTravaPonto(forcar){
    if(global.top!==global||!global._sb||!idSessaoLocal())return;
    var g=lerTravaGuardada();
    if(!forcar&&g&&!g.travar){if(_trava.ligada)tirarTravaPonto();return;}
    try{
      var r=await global._sb.rpc('ponto_trava');
      // sem resposta do banco: não trava (quem já estava dentro continua)
      if(r.error||!r.data){if(_trava.ligada)tirarTravaPonto();return;}
      guardarTrava(r.data.travar,r.data.nome);
      if(r.data.travar&&!ehTelaPonto())mostrarTravaPonto(r.data.nome);
      else if(_trava.ligada)tirarTravaPonto();
    }catch(e){}
  }
  // primeira imagem da tela: a resposta guardada de hoje diz "travada"? a cortina já aparece
  function travaCedo(){
    if(global.top!==global||ehTelaPonto()||!temMolduraSaga())return;
    var g=lerTravaGuardada();
    if(g&&g.travar)mostrarTravaPonto(g.nome,true);
  }
  function ligarTravaPonto(){
    if(_trava.ligado||global.top!==global)return;
    _trava.ligado=true;
    global.addEventListener('storage',function(e){if(e.key==='saga-ponto-mudou')conferirTravaPonto(true);});
    document.addEventListener('visibilitychange',function(){if(!document.hidden&&_trava.ligada)conferirTravaPonto(true);});
    global.addEventListener('pageshow',function(ev){if(ev.persisted)conferirTravaPonto(true);});
    global.addEventListener('resize',function(){var x=document.getElementById('sagaTravaPonto');if(x)posicionarTrava(x);});
    var sb=document.getElementById('sidebarSaga');
    if(sb&&global.ResizeObserver){try{new ResizeObserver(function(){var x=document.getElementById('sagaTravaPonto');if(x)posicionarTrava(x);}).observe(sb);}catch(e){}}
  }

  // ===== Sessão conferida antes de mostrar qualquer coisa (19/11, Dr. Victor: "vi o sistema por dentro antes do login") =====
  // O saga_guard.js só mostra a tela na hora quando a sessão é confiável (saga-sessao-conferida, gravada aqui depois de
  // conferir no servidor; vale até o corte das 20h de quem tem corte, senão 12 h). Nos outros casos a tela fica coberta
  // até o evento 'saga-sessao-ok'. Falha de internet NÃO manda para o login nem mostra a tela: avisa e tenta de novo.
  var MARCA_SESSAO='saga-sessao-conferida';
  function erroDeRede(e){
    if(!e)return false;var t=String(e.message||e)+' '+(e.name||'');
    return e.name==='AuthRetryableFetchError'||e.status===0||/fetch|network|rede|timeout|Load failed|NetworkError/i.test(t);
  }
  async function sessaoNoServidor(){
    if(!global._sb)return true;
    for(var i=0;i<720;i++){
      var ses=null,erro=null;
      try{ses=await global._sb.auth.getSession();erro=ses&&ses.error;}catch(e){erro=e;}
      if(ses&&ses.data&&ses.data.session)return true;
      if(!erroDeRede(erro)||!idSessaoLocal())return false;
      document.dispatchEvent(new CustomEvent('saga-sessao-rede',{detail:{tentativa:i+1,erro:(navigator.onLine===false?'sem internet':'servidor não respondeu')+(erro&&erro.message?' ('+String(erro.message).slice(0,80)+')':'')}}));
      await new Promise(function(ok){setTimeout(ok,5000);});
    }
    return false;
  }
  async function conferirSessaoDaTela(){
    if(!(await sessaoNoServidor())){
      try{localStorage.removeItem(MARCA_SESSAO);}catch(e){}
      window.location.replace('login_padrao_metalico.html');return false;
    }
    // Login diário (bloco 181): login de antes do corte das 20h sai; as regras de horário valem para a inatividade
    if(!(await conferirLoginDiario()))return false;
    // Sessao parada alem do limite (ex.: computador ligado a noite toda): sai antes de montar a tela
    if(await verificarInatividade())return false;
    return true;
  }
  function sessaoConferida(){
    var g=_regrasLogin,ate=Date.now()+12*3600000;
    if(g&&g.ok&&!g.isento&&_proximoCorte)ate=Math.min(ate,_proximoCorte);
    if(!g||g.erro)ate=Date.now()+10*60000;
    // 24/11: em = quando o servidor conferiu; corte = o corte das 20h de quem tem corte; semCorte = isento ou corte desligado
    // (o saga_guard.js usa para manter o menu à vista enquanto confere de novo: "continuidade")
    var marca={u:idSessaoLocal(),ate:ate,em:Date.now()};
    if(g&&g.ok){if(g.isento||!g.fim_dia)marca.semCorte=true;else if(_proximoCorte)marca.corte=_proximoCorte;}
    try{localStorage.setItem(MARCA_SESSAO,JSON.stringify(marca));}catch(e){}
    document.dispatchEvent(new CustomEvent('saga-sessao-ok'));
  }
  // Página devolvida pela memória do navegador com a sessão sem conferir: confere de novo antes de aparecer
  document.addEventListener('saga-reconferir',async function(){
    if(await conferirSessaoDaTela())sessaoConferida();
  });

  async function carregar(telaAtiva){
    _telaAtual=telaAtiva||'';
    if(idSessaoLocal()){global.sagaInicio();adiantarConferencia();}
    // Sem login valido: vai para o login sem mostrar nada da tela (saga_guard.js a mantem escondida)
    if(!(await conferirSessaoDaTela()))return;
    // Horario e local de acesso (a tela continua escondida enquanto confere)
    if(!(await verificarAcesso(false)))return;
    // 19/11: sessão conferida no servidor: o saga_guard.js pode mostrar a tela (e as próximas abrem sem esperar)
    sessaoConferida();
    // Entrada só pela internet do escritório (chave em Ponto > Configurações): espera a autorização do administrador
    await conferirEntradaRede();
    registrarEntrada();
    registrarAtividade();
    ligarControleInatividade();
    montarMoldura(telaAtiva);
    travaCedo();ligarTravaPonto();conferirTravaPonto(false);
    ligarPresencaESino();
    ligarBuscaGlobal();
    marcarConteudo();
    await carregarPerfil();
    ligarDesligados(); // carrega a equipe (sagaEquipe) e liga a regra do colaborador desligado nos menus
    carregarMarca();
    await aplicarPermissoes(telaAtiva);
    // Presenca e contador do sino carregam em paralelo e nao seguram a tela
    carregarPresenca();
    contarNaoLidas();
    carregarFotosEquipe();
    ligarContadorChat();
    ligarLembretePonto();
    document.dispatchEvent(new CustomEvent('saga-ui-pronto',{detail:{telaAtiva:telaAtiva}}));
  }

  // 09/11: página devolvida pela memória do navegador (botão voltar): confere de novo no banco a cor, a letra e o perfil
  global.addEventListener('pageshow',function(ev){if(ev.persisted&&_perfilAtual)carregarPerfil(true);});

  global.SagaUI={conferirPonto:function(){try{localStorage.setItem('saga-ponto-mudou',String(Date.now()));}catch(e){}conferirTravaPonto(true);return conferirPonto();},abrirNotificacao:function(n){return abrirNotificacao(n);},atualizarPerfil:function(){return carregarPerfil(true).then(contarNaoLidas).then(carregarMarca);},carregar:carregar,podeVerTela:podeVerTela,atualizarChat:agendarContagemChat,contarAvisos:contarNaoLidas,recarregarPresenca:carregarPresenca,recarregarNotificacoes:carregarNotificacoes,contarDia:function(){return contarDia();}};
})(window);

/* Copiar com um clique (07/11): qualquer botão com data-copiar="texto" (e data-copiar-rotulo="CPF") copia o texto.
   window.sagaIconeCopiar(texto, rotulo) devolve o HTML do botãozinho; window.sagaCopiar(texto, rotulo) copia direto. */
(function(global){
  var ICONE='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2" stroke="currentColor" stroke-width="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var OK='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function esc(t){var d=document.createElement('div');d.textContent=t==null?'':String(t);return d.innerHTML.replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
  function avisar(msg){if(typeof global.showToast==='function'){try{global.showToast(msg,'success');return;}catch(e){}}}
  global.sagaCopiar=function(texto,rotulo){
    texto=String(texto==null?'':texto);if(!texto)return Promise.resolve(false);
    var feito=function(){avisar((rotulo||'Texto')+' copiado.');return true;};
    var antigo=function(){var t=document.createElement('textarea');t.value=texto;t.setAttribute('readonly','');t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();var ok=false;try{ok=document.execCommand('copy');}catch(e){}t.remove();return ok?feito():false;};
    if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(texto).then(feito,antigo);
    return Promise.resolve(antigo());
  };
  global.sagaIconeCopiar=function(texto,rotulo){
    if(texto==null||String(texto).trim()==='')return '';
    return '<button type="button" class="saga-copiar" data-copiar="'+esc(texto)+'" data-copiar-rotulo="'+esc(rotulo||'Texto')+'" title="Copiar '+esc((rotulo||'').toLowerCase())+'" aria-label="Copiar '+esc(rotulo||'')+'">'+ICONE+'</button>';
  };
  if(!document.getElementById('sagaCopiarCss')){var st=document.createElement('style');st.id='sagaCopiarCss';
    st.textContent='.saga-copiar{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;margin-left:5px;padding:0;border:1px solid transparent;border-radius:6px;background:none;color:var(--muted,#8a94a8);cursor:pointer;vertical-align:middle;flex:0 0 auto;transition:color .2s,background .2s,border-color .2s,transform .2s cubic-bezier(.22,.78,.25,1)}.saga-copiar:hover,.saga-copiar:focus-visible{color:var(--gold-light,#7fa6e6);border-color:var(--border-soft,#2f3d55);background:color-mix(in srgb,var(--gold,#4b8af5) 10%,transparent);outline:0}.saga-copiar:active{transform:scale(.88)}.saga-copiar.copiado{color:var(--success,#3fb98a)}@media(pointer:coarse){.saga-copiar{position:relative}.saga-copiar::after{content:\'\';position:absolute;inset:-9px}}';
    (document.head||document.documentElement).appendChild(st);}
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-copiar]');if(!b)return;
    e.preventDefault();e.stopPropagation();
    global.sagaCopiar(b.getAttribute('data-copiar'),b.getAttribute('data-copiar-rotulo')).then(function(ok){
      if(!ok||!b.classList.contains('saga-copiar'))return;var antes=b.innerHTML;b.innerHTML=OK;b.classList.add('copiado');
      setTimeout(function(){b.innerHTML=antes;b.classList.remove('copiado');},1200);});
  },true);
})(window);

/* ACESSIBILIDADE (25/12/2026, auditoria de LGPD e acessibilidade, etapa 3; Dr. Victor: "faça conforme você acredita
   que seja necessário"). Nada muda na aparência nem no lugar de nada (REGRA SUPREMA): só atributos e teclado.
   (1) Menu lateral e menu da foto pelo TECLADO: cada item do menu é um link para o leitor de tela (role=link,
       tabindex=0, aria-current na tela aberta); Enter ou Espaço abrem; a foto abre o menu (Enter/Espaço) e Esc fecha
       e devolve o foco para a foto. (2) JANELAS: a janela que abre (a mesma que o saga_guard trava, data-saga-janela-ativa)
       vira role=dialog aria-modal para o leitor de tela, recebe o foco (sem rolar nada) e o Tab fica dentro dela;
       ao fechar, o foco volta para onde estava. (3) BOTÕES SÓ DE ÍCONE: sem texto e sem nome, ganham o nome do title.
   Tela nova: usar <button>/<a> de verdade e aria-label nos botões de ícone; o resto vale sozinho. */
(function(){
  if(window.__sagaA11y)return;window.__sagaA11y=true;
  var FOCAVEIS='a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"]),[contenteditable="true"]';
  function visivel(el){return !!(el&&el.getClientRects().length)&&getComputedStyle(el).visibility!=='hidden';}
  // (1) menu lateral e foto
  function marcarMoldura(){
    document.querySelectorAll('#sidebarSaga .nav-item').forEach(function(it){
      if(it.classList.contains('sg-sonda-num')||it.getAttribute('aria-hidden')==='true')return;
      if(!it.hasAttribute('role'))it.setAttribute('role','link');
      if(!it.hasAttribute('tabindex'))it.setAttribute('tabindex','0');
      it.setAttribute('data-saga-tecla','');
      if(it.classList.contains('active'))it.setAttribute('aria-current','page');else it.removeAttribute('aria-current');
    });
    var av=document.getElementById('avatarTop');
    if(av){av.setAttribute('role','button');av.setAttribute('tabindex','0');av.setAttribute('data-saga-tecla','');
      av.setAttribute('aria-haspopup','menu');if(!av.hasAttribute('aria-label'))av.setAttribute('aria-label','Menu do usuário');
      var p=document.getElementById('avatarPop');av.setAttribute('aria-expanded',p&&p.classList.contains('open')?'true':'false');}
    document.querySelectorAll('#avatarPop a.pop-row').forEach(function(a){if(!a.hasAttribute('role'))a.setAttribute('role','menuitem');});
    var sb=document.getElementById('sidebarSaga');if(sb&&!sb.hasAttribute('aria-label')){sb.setAttribute('role','navigation');sb.setAttribute('aria-label','Menu do SAGA');}
  }
  document.addEventListener('saga-ui-moldura',marcarMoldura);
  if(document.readyState!=='loading')setTimeout(marcarMoldura,0);else document.addEventListener('DOMContentLoaded',marcarMoldura);
  // a tela aberta muda de item (troca dentro da mesma página) e o menu da foto abre/fecha
  var moAtivo=new MutationObserver(function(){marcarMoldura();});
  function vigiarMoldura(){var sb=document.getElementById('sidebarSaga'),ap=document.getElementById('avatarPop');
    if(sb&&!sb.__a11y){sb.__a11y=1;moAtivo.observe(sb,{subtree:true,attributes:true,attributeFilter:['class']});}
    if(ap&&!ap.__a11y){ap.__a11y=1;moAtivo.observe(ap,{attributes:true,attributeFilter:['class']});}}
  document.addEventListener('saga-ui-moldura',vigiarMoldura);
  document.addEventListener('keydown',function(e){
    if((e.key==='Enter'||e.key===' ')&&!e.defaultPrevented){
      var t=e.target;if(t&&t.hasAttribute&&t.hasAttribute('data-saga-tecla')&&!/^(A|BUTTON|INPUT|TEXTAREA|SELECT)$/.test(t.tagName)){e.preventDefault();t.click();
        if(t.id==='avatarTop'){var pp=document.getElementById('avatarPop'),r1=pp&&pp.querySelector('.pop-row');if(pp&&pp.classList.contains('open')&&r1)try{r1.focus({preventScroll:true});}catch(x){}}}
      return;}
    if(e.key==='Escape'&&!e.defaultPrevented){
      var p=document.getElementById('avatarPop');
      if(p&&p.classList.contains('open')){p.classList.remove('open');var av=document.getElementById('avatarTop');
        if(av&&(p.contains(document.activeElement)||document.activeElement===av||document.activeElement===document.body))try{av.focus({preventScroll:true});}catch(x){}}
    }
  });
  // (2) janelas: foco dentro, Tab preso, foco de volta ao fechar
  var pilha=[];// {el, antes}
  function prepararJanela(el){
    if(pilha.some(function(x){return x.el===el;}))return;
    var antes=document.activeElement;pilha.push({el:el,antes:antes});
    var caixa=el.querySelector('[role=dialog],[role=alertdialog],dialog')||el;
    // só role=dialog (sem aria-modal): aria-modal faria o saga_guard tratar a caixa como janela por outra regra
    if(!caixa.hasAttribute('role')&&caixa.tagName!=='DIALOG')caixa.setAttribute('role','dialog');
    if(!caixa.hasAttribute('aria-labelledby')&&!caixa.hasAttribute('aria-label')){
      var tit=caixa.querySelector('h1,h2,h3,.modal-title,.modal-titulo,[class*="titulo"]');
      if(tit&&tit.textContent.trim()){if(!tit.id)tit.id='sagaJanTit'+Math.random().toString(36).slice(2,8);caixa.setAttribute('aria-labelledby',tit.id);}}
    // a tela costuma pôr o foco num campo logo depois de abrir: espera um pouco e só move se o foco ficou fora
    setTimeout(function(){
      if(!document.body.contains(el)||el.contains(document.activeElement))return;
      if(!el.hasAttribute('tabindex'))el.setAttribute('tabindex','-1');
      try{el.focus({preventScroll:true});}catch(x){}
    },60);
  }
  function soltarJanela(el){
    var i=-1;pilha.forEach(function(x,k){if(x.el===el)i=k;});if(i<0)return;
    var item=pilha.splice(i,1)[0],a=document.activeElement;
    if(item.antes&&document.body.contains(item.antes)&&(!a||a===document.body||!document.body.contains(a)||el.contains(a))&&visivel(item.antes)){
      try{item.antes.focus({preventScroll:true});}catch(x){}}
  }
  var moJan=new MutationObserver(function(ms){
    ms.forEach(function(m){if(m.type!=='attributes')return;var el=m.target;if(el.nodeType!==1)return;
      if(el.hasAttribute('data-saga-janela-ativa'))prepararJanela(el);else soltarJanela(el);});
    if(!pilha.length)return;
    pilha=pilha.filter(function(x){if(document.body.contains(x.el))return true;
      if(x.antes&&document.body.contains(x.antes)&&(document.activeElement===document.body||!document.activeElement)&&visivel(x.antes))try{x.antes.focus({preventScroll:true});}catch(e){}
      return false;});
  });
  function ligarJanelas(){if(document.body)moJan.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-saga-janela-ativa']});}
  if(document.body)ligarJanelas();else document.addEventListener('DOMContentLoaded',ligarJanelas);
  document.addEventListener('keydown',function(e){
    if(e.key!=='Tab'||!pilha.length)return;
    var topo=pilha[pilha.length-1].el;if(!document.body.contains(topo))return;
    // calendário e outros painéis soltos no body (data-saga-sem-trava) continuam alcançáveis
    var a=document.activeElement;if(a&&a.closest&&a.closest('[data-saga-sem-trava]'))return;
    var lista=Array.prototype.filter.call(topo.querySelectorAll(FOCAVEIS),visivel);
    if(!lista.length){e.preventDefault();try{topo.focus({preventScroll:true});}catch(x){}return;}
    var prim=lista[0],ult=lista[lista.length-1];
    if(!topo.contains(a)){e.preventDefault();(e.shiftKey?ult:prim).focus();return;}
    if(e.shiftKey&&(a===prim||a===topo)){e.preventDefault();ult.focus();}
    else if(!e.shiftKey&&a===ult){e.preventDefault();prim.focus();}
  });
  // (3) botões só de ícone: o nome vem do title
  var agendado=0;
  function nomearIcones(){agendado=0;
    document.querySelectorAll('button:not([aria-label]):not([aria-labelledby]),a[href]:not([aria-label]):not([aria-labelledby]),[role=button]:not([aria-label]):not([aria-labelledby])').forEach(function(b){
      if((b.textContent||'').trim())return;
      var nome=b.getAttribute('title')||(b.querySelector('img[alt]')||{}).alt||'';
      if(nome)b.setAttribute('aria-label',nome);
      var svg=b.querySelectorAll('svg:not([aria-hidden])');svg.forEach(function(s){s.setAttribute('aria-hidden','true');});
    });
  }
  function agendar(){if(agendado)return;agendado=setTimeout(nomearIcones,400);}
  var moIco=new MutationObserver(agendar);
  function ligarIcones(){nomearIcones();moIco.observe(document.body,{subtree:true,childList:true});}
  if(document.body)ligarIcones();else document.addEventListener('DOMContentLoaded',ligarIcones);
  // foco visível no menu lateral (teclado), sem mudar nada para o mouse
  var st=document.createElement('style');st.id='sagaA11yCss';
  st.textContent='#sidebarSaga .nav-item:focus{outline:none}#sidebarSaga .nav-item:focus-visible{outline:2px solid var(--gold);outline-offset:-2px}'
    +'#topbarSaga #avatarTop:focus{outline:none}#topbarSaga #avatarTop:focus-visible{outline:2px solid var(--gold);outline-offset:2px}'
    +'[data-saga-janela-ativa]:focus{outline:none}';
  (document.head||document.documentElement).appendChild(st);
})();

/* ACESSIBILIDADE, parte 2 (26/12/2026, auditoria de LGPD e acessibilidade, etapa 11; Dr. Victor: "Pode seguir com a
   próxima etapa da auditoria"). Como a parte 1: nada muda na aparência nem no lugar (REGRA SUPREMA), só atributos e teclado.
   (1) PULAR PARA O CONTEÚDO: 1º Tab da tela mostra "Pular para o conteúdo" (fora da tela até receber o foco); leva o foco
       ao <main> (ou ao bloco logo depois do menu lateral, que vira role=main). (2) AVISOS FALADOS: todo aviso que aparece
       (.toast das telas, .saga-aviso-canto) é repetido numa região invisível que o leitor de tela lê (erro com prioridade).
   (3) PARTES CLICÁVEIS: elemento com onclick que não é botão nem link, e que não tem botão dentro, ganha tabindex=0 e
       abre com Enter/Espaço (o mesmo data-saga-tecla da parte 1); SEM role=button, que mudaria o desenho (o 'afundar ao
       apertar' do saga_guard e as placas da foto). (4) CAMPOS SEM NOME: campo sem rótulo ganha
       o nome do <label> solto ao lado (mesmo pai, um campo só) ou do texto de exemplo. (5) SINO com a quantidade no nome
       ("Notificações, 3 novas"). (6) FOCO VISÍVEL pelo teclado em links e itens marcados como botão (só :focus-visible;
       o mouse não vê nada). Tela nova: continuar usando <button>/<a> e <label for>; isto é só a rede de segurança. */
(function(){
  if(window.__sagaA11y2)return;window.__sagaA11y2=true;
  // (1) pular para o conteúdo
  function alvoConteudo(){
    var m=document.querySelector('main,[role=main]');if(m)return m;
    var sb=document.getElementById('sidebarSaga');if(!sb)return null;
    for(var n=sb.nextElementSibling;n;n=n.nextElementSibling){if(/^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(n.tagName))continue;
      if(!n.getClientRects().length)continue;n.setAttribute('role','main');return n;}
    return null;
  }
  function pular(){
    if(document.getElementById('sagaPular')||!document.body||!document.getElementById('sidebarSaga'))return;
    var a=document.createElement('a');a.id='sagaPular';a.href='#';a.textContent='Pular para o conteúdo';a.setAttribute('data-saga-mesma-aba','');a.setAttribute('data-saga-sem-placa','');a.setAttribute('data-saga-sem-trava','');
    a.addEventListener('click',function(e){e.preventDefault();var t=alvoConteudo();if(!t)return;
      if(!t.hasAttribute('tabindex'))t.setAttribute('tabindex','-1');try{t.focus({preventScroll:true});}catch(x){}});
    document.body.insertBefore(a,document.body.firstChild);
  }
  // (2) região falada
  var fala={};
  function regiao(tipo){
    if(fala[tipo]&&document.body.contains(fala[tipo]))return fala[tipo];
    var r=document.createElement('div');r.className='saga-fala';r.setAttribute('aria-live',tipo);r.setAttribute('role',tipo==='assertive'?'alert':'status');
    r.setAttribute('data-saga-sem-trava','');r.setAttribute('data-saga-sem-placa','');document.body.appendChild(r);return fala[tipo]=r;
  }
  function falar(texto,erro){texto=String(texto||'').replace(/\s+/g,' ').trim();if(!texto)return;
    var r=regiao(erro?'assertive':'polite');r.textContent='';setTimeout(function(){r.textContent=texto;},60);}
  window.sagaFalar=falar;
  function ehAviso(el){return el.nodeType===1&&el.classList&&(el.classList.contains('toast')||el.classList.contains('saga-aviso-canto'));}
  function textoAviso(el){var p=el.querySelector('p');return (p||el).textContent;}
  function erroAviso(el){return /(^|\s)(error|erro|danger|perigo)(\s|$)/.test(el.className);}
  // (3) partes clicáveis, (4) campos sem nome, (5) sino
  var FOC='a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])';
  function semNome(c){
    if(c.hasAttribute('aria-label')||c.hasAttribute('aria-labelledby')||c.title)return false;
    if(c.labels&&c.labels.length&&Array.prototype.some.call(c.labels,function(l){return (l.textContent||'').trim();}))return false;
    return true;
  }
  function marcar(){
    document.querySelectorAll('[onclick]:not(a):not(button):not(input):not(select):not(textarea):not(label):not(option):not(tr):not(td):not(th):not(body):not(html):not([role]):not([tabindex])').forEach(function(el){
      if(el.querySelector(FOC)||el.closest('a,button,[role=button],[role=link]'))return;
      if(!(el.textContent||'').trim()&&!el.title&&!el.querySelector('img[alt]'))return;
      // sem role=button de propósito: role=button liga o 'afundar ao apertar' do saga_guard e muda as placas da foto
      el.setAttribute('tabindex','0');el.setAttribute('data-saga-tecla','');
    });
    var gs=document.getElementById('globalSearch');if(gs&&!gs.hasAttribute('aria-label'))gs.setAttribute('aria-label','Buscar no SAGA: cliente, CPF, processo, telefone ou e-mail');
    document.querySelectorAll('input:not([type=hidden]):not([type=button]):not([type=submit]):not([type=reset]):not([type=image]),select,textarea').forEach(function(c){
      if(!semNome(c))return;
      var pai=c.parentElement,lab=null;
      if(pai&&pai.querySelectorAll('input:not([type=hidden]),select,textarea').length===1){
        for(var n=pai.firstElementChild;n;n=n.nextElementSibling)if(n.tagName==='LABEL'&&!n.htmlFor&&!n.querySelector('input,select,textarea')&&(n.textContent||'').trim()){lab=n;break;}}
      if(lab){if(!lab.id)lab.id='sagaRot'+Math.random().toString(36).slice(2,8);c.setAttribute('aria-labelledby',lab.id);return;}
      var ph=c.getAttribute('placeholder');if(ph&&ph.trim())c.setAttribute('aria-label',ph.trim());
      else if(c.type==='checkbox'&&c.closest('th'))c.setAttribute('aria-label','Marcar todas as linhas');
    });
    var hb=document.getElementById('hamburger');if(hb&&hb.getAttribute('aria-label')==='Abrir navegacao')hb.setAttribute('aria-label','Abrir o menu');
  }
  function sino(){
    var b=document.getElementById('notifBtn'),c=document.getElementById('notifCount');if(!b)return;
    var n=c&&c.style.display!=='none'?parseInt((c.textContent||'').replace(/\D/g,''),10)||0:0;
    var nome=n?'Notificações, '+n+(n===1?' nova':' novas'):'Notificações';
    if(b.getAttribute('aria-label')!==nome)b.setAttribute('aria-label',nome);
    var pop=document.getElementById('notifPop')||document.querySelector('.notif-pop');
    if(pop){b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-expanded',pop.classList.contains('open')||pop.classList.contains('aberto')?'true':'false');}
  }
  var ag=0;function agendar(){if(ag)return;ag=setTimeout(function(){ag=0;try{marcar();sino();}catch(e){}},400);}
  var mo=new MutationObserver(function(ms){
    ms.forEach(function(m){
      if(m.type==='childList')m.addedNodes.forEach(function(n){if(n.nodeType!==1)return;
        if(ehAviso(n))setTimeout(function(){falar(textoAviso(n),erroAviso(n));},30);
        else if(n.querySelectorAll)n.querySelectorAll('.toast,.saga-aviso-canto').forEach(function(t){falar(textoAviso(t),erroAviso(t));});});
      else if(m.target&&m.target.id==='notifCount')sino();
    });
    agendar();
  });
  function iniciar(){pular();marcar();sino();mo.observe(document.body,{subtree:true,childList:true,characterData:false});
    var c=document.getElementById('notifCount');if(c)mo.observe(c,{attributes:true,attributeFilter:['style']});}
  document.addEventListener('saga-ui-moldura',function(){pular();sino();var c=document.getElementById('notifCount');if(c&&!c.__a11y){c.__a11y=1;mo.observe(c,{attributes:true,attributeFilter:['style']});}});
  if(document.body)iniciar();else document.addEventListener('DOMContentLoaded',iniciar);
  // (6) foco visível pelo teclado e o desenho do "Pular" e da região falada
  var st=document.createElement('style');st.id='sagaA11yCss2';
  st.textContent='#sagaPular{position:fixed;left:12px;top:8px;z-index:2147483000;padding:8px 14px;border-radius:999px;background:var(--panel-solid,#0b1324);color:var(--text,#fff);border:1px solid var(--gold,#4b8af5);font:600 13px/1.2 Montserrat,system-ui,sans-serif;text-decoration:none;transform:translateY(-200%);opacity:0;pointer-events:none}'
    +'#sagaPular:focus,#sagaPular:focus-visible{transform:none;opacity:1;pointer-events:auto;outline:2px solid var(--gold,#4b8af5);outline-offset:2px}'
    +'.saga-fala{position:fixed!important;width:1px!important;height:1px!important;margin:-1px!important;padding:0!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;clip-path:inset(50%)!important;white-space:nowrap!important;border:0!important}'
    +':is(a[href],[role=button],[role=link],[role=tab],[role=menuitem],summary,[tabindex="0"]):not(#sidebarSaga .nav-item):not(#avatarTop):not(#sagaPular):focus-visible{outline:2px solid var(--gold,#4b8af5)!important;outline-offset:2px!important}'
    +'[role=main]:focus,main:focus{outline:none}';
  (document.head||document.documentElement).appendChild(st);
})();

/* ===== CELULAR COMO APLICATIVO (26/12/2026, iPhone 17 Pro Max, rodada 1; Dr. Victor: "muitas abas do SAGA no celular, no modo app, não ficam configuradas de maneira efetiva") =====
   As telas pedem viewport-fit=cover: no app do iPhone o sistema passa a saber onde ficam a barrinha de baixo e o entalhe.
   Aqui: (1) mede a área segura (env(safe-area-inset-*)) e marca html.saga-barrinha / html.saga-entalhe só quando existe
   (computador e celular sem barrinha: nada muda); (2) a janela que abre (data-saga-janela-ativa) ganha a altura da barrinha
   no espaço de baixo, para Cancelar e Salvar nunca ficarem em cima dela; (3) teclado aberto: html.saga-teclado e a altura
   visível em --saga-vv-h (o Chat usa para a caixa de mensagem ficar logo acima do teclado). */
(function(){
  if(window.__sagaAreaSegura)return;window.__sagaAreaSegura=1;
  var area={t:0,b:0,l:0,r:0},sonda=null,html=document.documentElement;
  function medir(){
    try{
      if(!sonda){sonda=document.createElement('div');sonda.setAttribute('aria-hidden','true');sonda.setAttribute('data-saga-sem-trava','');
        sonda.style.cssText='position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
        html.appendChild(sonda);}
      var cs=getComputedStyle(sonda);
      area={t:parseFloat(cs.paddingTop)||0,b:parseFloat(cs.paddingBottom)||0,l:parseFloat(cs.paddingLeft)||0,r:parseFloat(cs.paddingRight)||0};
    }catch(e){}
    html.classList.toggle('saga-barrinha',area.b>0);
    html.classList.toggle('saga-entalhe',(area.l>0||area.r>0));
    window.sagaAreaSegura=area;
  }
  // teclado: a parte visível da tela encolhe (visualViewport) sem a página encolher
  var vv=window.visualViewport,tecladoAntes=false;
  function teclado(){
    if(!vv)return;
    var h=Math.round(vv.height),aberto=(window.innerHeight-h)>120&&(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
    html.style.setProperty('--saga-vv-h',h+'px');
    if(aberto!==tecladoAntes){tecladoAntes=aberto;html.classList.toggle('saga-teclado',aberto);
      try{window.dispatchEvent(new CustomEvent('saga-teclado',{detail:{aberto:aberto,altura:h}}));}catch(e){}}
  }
  // janela aberta: espaço da barrinha embaixo (só uma vez por janela; o original volta quando ela fecha)
  function ajustarJanela(el){
    if(!(area.b>0)||!el||el.nodeType!==1)return;
    var cs=getComputedStyle(el);if(cs.position!=='fixed')return;
    var r=el.getBoundingClientRect();if(r.bottom<window.innerHeight-2)return;
    if(el.hasAttribute('data-saga-pb-orig'))return;
    var pb=parseFloat(cs.paddingBottom)||0;if(pb>=area.b+8)return;
    el.setAttribute('data-saga-pb-orig',el.style.paddingBottom||'');
    el.style.setProperty('padding-bottom',(pb+area.b)+'px','important');
  }
  function soltarJanela(el){
    if(!el.hasAttribute('data-saga-pb-orig'))return;
    var o=el.getAttribute('data-saga-pb-orig');el.removeAttribute('data-saga-pb-orig');
    el.style.removeProperty('padding-bottom');if(o)el.style.paddingBottom=o;
  }
  var mo=new MutationObserver(function(lista){lista.forEach(function(m){var el=m.target;
    if(el.hasAttribute('data-saga-janela-ativa'))ajustarJanela(el);else soltarJanela(el);});});
  function iniciar(){
    medir();teclado();
    mo.observe(document.body,{subtree:true,attributes:true,attributeFilter:['data-saga-janela-ativa']});
    var j=document.querySelector('[data-saga-janela-ativa]');if(j)ajustarJanela(j);
  }
  medir();
  if(document.body)iniciar();else document.addEventListener('DOMContentLoaded',iniciar);
  window.addEventListener('resize',function(){medir();teclado();});
  window.addEventListener('orientationchange',function(){setTimeout(function(){medir();teclado();},250);});
  if(vv){vv.addEventListener('resize',teclado);}
})();

/* ===== FAIXAS QUE CORREM PARA O LADO (26/12/2026, celular, rodada 3; panorama do iPhone: "abas cortadas na direita sem sinal de que há mais") =====
   No celular, toda faixa baixa (abas, filtros, botões em linha) que rola para o lado ganha data-saga-faixa e um esmaecido na
   ponta onde ainda há opções (classes saga-faixa-dir / saga-faixa-esq; desenho no saga_tema.css). Não muda tamanho nem lugar. */
(function(){
  if(window.__sagaFaixas)return;window.__sagaFaixas=1;
  var marcadas=[];
  function estado(el){
    var max=el.scrollWidth-el.clientWidth;
    if(max<=4){el.classList.remove('saga-faixa-dir','saga-faixa-esq');return;}
    el.classList.toggle('saga-faixa-esq',el.scrollLeft>4);
    el.classList.toggle('saga-faixa-dir',el.scrollLeft<max-4);
  }
  function procurar(){
    if(!(window.sagaCelular&&sagaCelular())||!document.body)return;
    var todos=document.body.querySelectorAll('div,nav,ul,section,header');
    for(var i=0;i<todos.length;i++){var el=todos[i];
      if(el.hasAttribute('data-saga-faixa')){estado(el);continue;}
      if(el.clientHeight<20||el.clientHeight>110||el.scrollWidth<=el.clientWidth+4)continue;
      if(el.closest('#sidebarSaga,#topbarSaga,table,.tabela-wrap,.sp-tabela-wrap,[data-saga-sem-faixa]'))continue;
      var cs=getComputedStyle(el);if(!/(auto|scroll)/.test(cs.overflowX))continue;
      el.setAttribute('data-saga-faixa','');marcadas.push(el);
      el.addEventListener('scroll',function(){estado(this);},{passive:true});
      estado(el);
    }
  }
  var t=null;function depois(ms){clearTimeout(t);t=setTimeout(procurar,ms||400);}
  function iniciar(){depois(1200);setTimeout(procurar,4000);
    document.addEventListener('click',function(){depois(500);},true);
    window.addEventListener('resize',function(){depois(300);});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
})();
