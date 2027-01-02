// ===== Marca da atualização (25/11/2026, Dr. Victor: REGRA SUPREMA "ao trocar de tela, a barra de cima e o menu
// lateral ficam INTACTOS; só o conteúdo troca"). O sagaRecarregar (versão nova, "Atualizar agora", botão Atualizar)
// abre a MESMA tela com ?saga_v=<marca> para o navegador tratar como TROCA de tela (com a passagem suave que segura
// o menu e a barra) e não como F5 (que apaga a tela inteira). Aqui, antes de qualquer outro código ler o endereço,
// a marca sai do endereço (o histórico e o history.state ficam como estavam).
(function(){
  try{
    if(!/[?&]saga_v=/.test(location.search))return;
    var q=location.search.replace(/([?&])saga_v=[^&]*(&|$)/,function(m,a,b){return b?a:'';}).replace(/[?&]$/,'');
    history.replaceState(history.state,'',location.pathname+q+location.hash);
  }catch(e){}
})();
// ===== Texto de fora na tela, sempre seguro (21/11/2026, laudo de segurança, item ALTO 1) =====
// Todo texto que vem do banco, de arquivo ou de outra pessoa e entra em HTML passa por sagaEsc
// (troca & < > " ' e a crase), também dentro de atributo (title, alt, value, data-*).
// Link que vem de fora passa por sagaUrlSegura: só https:, mailto: e tel: (e http: só quando liberado),
// senão volta vazio. Texto dentro de onclick="f('...')": usar sagaEscJs (ou, melhor, data-* + addEventListener).
(function(){
  var MAPA={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;'};
  function sagaEsc(v){return String(v==null?'':v).replace(/[&<>"'`]/g,function(c){return MAPA[c];});}
  function sagaUrlSegura(u,op){
    op=op||{};var t=String(u==null?'':u).trim();if(!t)return '';
    if(op.relativo&&/^(?![a-z][a-z0-9+.-]*:)(?!\/\/)[^\s]*$/i.test(t))return t;
    var x;try{x=new URL(t);}catch(e){return '';}
    var ok=['https:','mailto:','tel:'];if(op.http)ok.push('http:');if(op.blob)ok.push('blob:');if(op.data&&/^data:image\/(png|jpe?g|gif|webp);/i.test(t))return t;
    return ok.indexOf(x.protocol)>=0?x.href:'';
  }
  function sagaEscJs(v){return sagaEsc(JSON.stringify(String(v==null?'':v)).slice(1,-1).replace(/'/g,"\\'"));}
  window.sagaEsc=sagaEsc;window.sagaUrlSegura=sagaUrlSegura;window.sagaEscJs=sagaEscJs;
})();

// ===== Escolhas que acompanham a CONTA (19/11/2026, Dr. Victor; bloco 270) =====
// "Todas as configurações que eu fizer no computador, quando eu acessar pelo telefone, têm que repetir."
// Toda escolha pessoal guardada no navegador (localStorage 'saga-...') também vai para a conta da pessoa
// (usuarios.preferencias.sinc, pela preferencias_sinc_salvar) e volta em qualquer aparelho ao entrar.
// O navegador fica como cópia rápida (aplicada antes da 1ª imagem); a conta é a que vale; a última mudança vence
// (cada chave leva a hora da mudança: localStorage 'saga-sinc-t'). A foto de fundo do Vidro vai para o lugar
// privado preferencias-imagens/<id do login>/ e a conta guarda só o caminho ('saga-vidro-imagem-conta').
// FICAM SÓ NESTE APARELHO (SINC_APARELHO): menu recolhido do computador, largura das colunas, modo da planilha
// no celular, código do aparelho, trava do ponto, sessão/login, rolagem e estados temporários, cópias (foto, logo,
// permissões) e o que já tem campo próprio no perfil (cor, letra, sons, cadeado, cor do vidro coringa).
// Escolha NOVA guardada em localStorage com nome 'saga-...' já acompanha a conta sozinha; se for só do aparelho,
// pôr o nome em SINC_APARELHO.
(function(){
  if(window.sagaSinc)return;
  var SINC_APARELHO=/^(saga-sidebar-colapsada|saga-aparelho|saga-ponto-trava|saga-ponto-mudou|saga-ultima-atividade|saga-manter-conectado|saga-manter-conectado-escolha|saga-sessao-conferida|saga-entrada-.*|saga-acesso|saga-login-regras|saga-abas.*|saga-menu-rolagem|saga-processos-posicao|saga-som-.*|saga-permissoes|saga-logo|saga-foto|saga-iniciais|saga-escritorio|saga-fotos-equipe|saga-cor|saga-cor-salva|saga-letra|saga-sons|saga-cadeado|saga-vidro-cor|saga-vidro-imagem|saga-fundo-fixo.*|saga-tenho-parte|saga-numeros|saga-sinc-.*|saga-planilha-larg-.*|saga-planilha-celular2-.*|saga-pastas-abertas-.*|saga-ficha-ao-lado|saga-volta.*)$/;
  function sincroniza(k){return typeof k==='string'&&/^saga[-_][a-z0-9_:-]{1,80}$/.test(k)&&!SINC_APARELHO.test(k);}
  var LS=null;try{LS=window.localStorage;}catch(e){}
  if(!LS||!window.Storage)return;
  // escolhas de antes de existir a conta (hora 1): no empate, o COMPUTADOR ganha do celular (peso 2), porque é nele
  // que a pessoa costuma configurar (19/11: o celular abriu primeiro e ficou cada aparelho com o seu)
  var PESO=1;try{PESO=(window.matchMedia&&matchMedia('(pointer:fine)').matches&&window.innerWidth>760)?2:1;}catch(e){}
  var P=Storage.prototype,set0=P.setItem,rem0=P.removeItem,get0=P.getItem,quieto=0,pronto=false,pend={},timer=null,embutida=window.top!==window;
  function tempos(){try{return JSON.parse(LS.getItem('saga-sinc-t')||'{}')||{};}catch(e){return {};}}
  function gravarTempos(t){try{set0.call(LS,'saga-sinc-t',JSON.stringify(t));}catch(e){}}
  function marcar(k,v){
    // antes de a conta chegar nesta tela, a escolha vale como "provisória" (hora 1): o que vier da conta ganha.
    // Assim um aparelho novo não derruba com os padrões dele o que a pessoa escolheu no outro.
    if(v!==null&&v.length>30000)return; // grande demais para a conta: fica só aqui
    var t=tempos(),hora=pronto?Date.now():1;if(!pronto&&t[k]>1)return;
    t[k]=hora;gravarTempos(t);pend[k]={v:v,t:hora};agendar();
  }
  function agendar(){clearTimeout(timer);timer=setTimeout(enviar,1200);}
  // MOVIMENTO REDUZIDO DO APARELHO (25/12/2026, auditoria de acessibilidade; Dr. Victor: "sim"): quem ainda NÃO escolheu
  // "Efeitos de movimento" e tem no aparelho "reduzir movimento" ligado (Windows, Mac, iPhone, Android) fica com o
  // movimento reduzido. Nada é gravado: a escolha da pessoa (neste aparelho ou vinda da conta) sempre vence.
  var mqRed=null;try{mqRed=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)');}catch(e){}
  P.getItem=function(k){var v=get0.call(this,k);if(v===null&&k==='saga-movimento'&&this===LS&&mqRed&&mqRed.matches)return 'reduzido';return v;};
  try{if(mqRed&&mqRed.addEventListener)mqRed.addEventListener('change',function(){if(get0.call(LS,'saga-movimento')===null&&window.sagaDefinirMovimento){emSilencio(function(){window.sagaDefinirMovimento(mqRed.matches);rem0.call(LS,'saga-movimento');});}});}catch(e){}
  P.setItem=function(k,v){var antes=null;if(this===LS&&!quieto&&sincroniza(k)){try{antes=get0.call(LS,k);}catch(e){}}
    set0.call(this,k,v);
    if(this===LS&&!quieto){if(sincroniza(k)&&antes!==String(v))marcar(k,String(v));if(k==='saga-vidro-imagem')fotoMudou();}};
  P.removeItem=function(k){var tinha=false;if(this===LS&&!quieto&&sincroniza(k)){try{tinha=get0.call(LS,k)!==null;}catch(e){}}
    rem0.call(this,k);
    if(this===LS&&!quieto){if(tinha)marcar(k,null);if(k==='saga-vidro-imagem')fotoMudou();}};
  function emSilencio(fn){quieto++;try{fn();}finally{quieto--;}}
  function sb(){return window._sb&&window._sb.rpc?window._sb:null;}
  var enviando=false;
  async function enviar(){
    if(!pronto||embutida||enviando)return;var itens=pend,ks=Object.keys(itens);if(!ks.length)return;var c=sb();if(!c){agendar();return;}
    pend={};enviando=true;
    try{var r=await c.rpc('preferencias_sinc_salvar',{p_itens:itens});if(r.error)throw r.error;window.sagaSinc.ultimoErro=null;}
    catch(e){ks.forEach(function(k){if(!pend[k])pend[k]=itens[k];});window.sagaSinc.ultimoErro={quando:new Date(),motivo:(e&&e.message)||String(e)};
      try{console.warn('[SAGA] Não deu para guardar as escolhas na conta: '+((e&&e.message)||e)+'. Nova tentativa em 30 s.');}catch(x){}
      clearTimeout(timer);timer=setTimeout(enviar,30000);}
    finally{enviando=false;}
    if(Object.keys(pend).length&&!timer)agendar();
  }
  function uid(){try{var t=JSON.parse(LS.getItem('sb-fmoskdxgjulagedzjxxk-auth-token')||'null');if(t&&t.currentSession)t=t.currentSession;return t&&t.user&&t.user.id||null;}catch(e){return null;}}
  // ---- foto de fundo do Vidro: sobe para o lugar privado da pessoa e a conta guarda o caminho ----
  var fotoTimer=null;
  var fotoFraca=0;
  function fotoMudou(fraca){fotoFraca=fraca||0;clearTimeout(fotoTimer);fotoTimer=setTimeout(subirFoto,800);}
  async function subirFoto(){
    if(embutida)return;var c=sb(),id=uid();if(!c||!c.storage||!id){fotoTimer=setTimeout(subirFoto,3000);return;}
    var d=null;try{d=LS.getItem('saga-vidro-imagem');}catch(e){}
    var antigo=null;try{antigo=LS.getItem('saga-vidro-imagem-conta');}catch(e){}
    if(!d){if(antigo){LS.setItem('saga-vidro-imagem-conta','');tirarFoto(c,antigo);}return;}
    try{
      var m=/^data:(image\/[a-z]+);base64,(.*)$/.exec(d);if(!m)return;
      var bin=atob(m[2]),u8=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
      var ext=m[1]==='image/png'?'png':m[1]==='image/webp'?'webp':'jpg',cam=id+'/galeria/'+Date.now()+'.'+ext; // 03/12: toda imagem nova fica na galeria
      var r=await c.storage.from('preferencias-imagens').upload(cam,new Blob([u8],{type:m[1]}),{contentType:m[1],upsert:false});
      if(r.error)throw r.error;
      if(fotoFraca){var tt=tempos();tt['saga-vidro-imagem-conta']=fotoFraca;gravarTempos(tt);emSilencio(function(){LS.setItem('saga-vidro-imagem-conta',cam);});pend['saga-vidro-imagem-conta']={v:cam,t:fotoFraca};agendar();}
      else LS.setItem('saga-vidro-imagem-conta',cam);
      fotoFraca=0;
      if(antigo&&antigo!==cam)tirarFoto(c,antigo);
      window.sagaSinc.fotoErro=null;
    }catch(e){window.sagaSinc.fotoErro={quando:new Date(),motivo:(e&&e.message)||String(e)};try{console.warn('[SAGA] A foto de fundo não foi para a conta: '+((e&&e.message)||e));}catch(x){}
      try{document.dispatchEvent(new CustomEvent('saga-foto-fundo-erro',{detail:window.sagaSinc.fotoErro}));}catch(x){}}
  }
  function tirarFoto(c,cam){try{if(cam&&cam.indexOf(uid()+'/')===0&&cam.indexOf('/galeria/')<0)c.storage.from('preferencias-imagens').remove([cam]);}catch(e){}}
  async function baixarFoto(cam){
    var c=sb();if(!c||!c.storage)return;
    if(!cam){emSilencio(function(){LS.removeItem('saga-vidro-imagem');});aplicar(['saga-vidro-imagem']);return;}
    try{
      // 03/12 (papéis de parede): 'esc:<caminho>' = imagem da galeria do ESCRITÓRIO (lugar fundos-escritorio)
      var esc=cam.indexOf('esc:')===0;
      var r=await c.storage.from(esc?'fundos-escritorio':'preferencias-imagens').createSignedUrl(esc?cam.slice(4):cam,300);if(r.error)throw r.error;
      var b=await (await fetch(r.data.signedUrl,{cache:'no-store'})).blob();
      var d=await new Promise(function(ok,erro){var fr=new FileReader();fr.onload=function(){ok(fr.result);};fr.onerror=erro;fr.readAsDataURL(b);});
      emSilencio(function(){LS.setItem('saga-vidro-imagem',d);});aplicar(['saga-vidro-imagem']);
    }catch(e){window.sagaSinc.fotoErro={quando:new Date(),motivo:(e&&e.message)||String(e)};try{console.warn('[SAGA] Não deu para trazer a foto de fundo da conta: '+((e&&e.message)||e));}catch(x){}}
  }
  // ---- aplica na tela o que chegou da conta (o resto vale ao abrir a próxima tela) ----
  function aplicar(ks){
    try{
      var tem=function(re){return ks.some(function(k){return re.test(k);});};
      if(tem(/^saga-tema$/)&&document.body){var tm=LS.getItem('saga-tema')||'dark';if(document.body.getAttribute('data-theme')!==tm){document.body.setAttribute('data-theme',tm);document.documentElement.style.colorScheme=tm==='light'?'light':'dark';if(window.sagaAplicarCor)window.sagaAplicarCor(document.documentElement.getAttribute('data-cor')||'azul',{deOutraAba:true});}}
      if(tem(/^saga-movimento$/)&&window.sagaDefinirMovimento){var red=LS.getItem('saga-movimento')==='reduzido';emSilencio(function(){window.sagaDefinirMovimento(red);});}
      if(tem(/^saga-vidro-/)){if(window.sagaVidro)window.sagaVidro.aplicar();else if(window.sagaVidroAnimar)window.sagaVidroAnimar();}
      if(tem(/^saga-menu-grupos$/)&&window.sagaMenuGruposAplicar)window.sagaMenuGruposAplicar();
      if(tem(/^saga-metal-cores$/)&&window.sagaMetalAplicar)window.sagaMetalAplicar();
      if(tem(/^saga-toque-esporte$/)&&window.sagaToqueAplicar)window.sagaToqueAplicar();
      document.dispatchEvent(new CustomEvent('saga-preferencias-chegaram',{detail:{chaves:ks}}));
    }catch(e){}
  }
  // ---- recebe da conta (chamado pelo saga_ui.js com o perfil, e de novo ao voltar para a aba) ----
  function receber(remoto){
    remoto=remoto&&typeof remoto==='object'?remoto:{};
    var t=tempos(),mudou=[],subir={},foto=undefined;
    Object.keys(remoto).forEach(function(k){
      var it=remoto[k];if(!it||typeof it!=='object'||!sincroniza(k))return;var rt=+it.t||0;
      // mesma hora e valor diferente = algo mudou aqui antes de a conta chegar (padrão da tela): vale a conta
      var lt=t[k]||0,lvA=null;try{lvA=LS.getItem(k);}catch(e){}
      // computador com a foto de antes e a conta só com uma foto antiga do celular: não baixa por cima (a daqui sobe logo abaixo)
      if(k==='saga-vidro-imagem-conta'&&PESO===2&&rt<=2&&lvA===null){var dImg=null;try{dImg=LS.getItem('saga-vidro-imagem');}catch(e){}if(dImg)return;}
      // computador com escolha antiga (hora 1) e a conta só com escolha antiga do celular: vale a do computador
      if(PESO===2&&lt<=1&&rt<=1&&lvA!==null&&lvA!==(it.v===null||it.v===undefined?null:String(it.v))){t[k]=2;subir[k]={v:lvA,t:2};return;}
      if(rt>lt||(rt>1&&rt===lt)){
        var v=(it.v===null||it.v===undefined)?null:String(it.v),atual=null;try{atual=LS.getItem(k);}catch(e){}
        if(atual!==v){emSilencio(function(){try{if(v===null)LS.removeItem(k);else LS.setItem(k,v);}catch(e){}});mudou.push(k);if(k==='saga-vidro-imagem-conta')foto=v;}
        t[k]=rt;
      }else if((t[k]||0)>rt){var lv=null;try{lv=LS.getItem(k);}catch(e){}if(lv===null||lv.length<=30000)subir[k]={v:lv,t:t[k]};}
    });
    // o que só está neste aparelho (escolhas de antes de 19/11 ou feitas sem internet) também sobe
    try{for(var i=0;i<LS.length;i++){var k=LS.key(i);if(!sincroniza(k)||remoto[k])continue;var lv2=LS.getItem(k);if(lv2!==null&&lv2.length>30000)continue;if(!t[k]||t[k]<PESO)t[k]=PESO;subir[k]={v:lv2,t:t[k]};}}catch(e){}
    gravarTempos(t);
    pronto=true;
    Object.keys(subir).forEach(function(k){if(!pend[k])pend[k]=subir[k];});
    if(Object.keys(pend).length)agendar();
    if(mudou.length)aplicar(mudou);
    if(foto!==undefined)baixarFoto(foto);
    else{var d=null,cc=null;try{d=LS.getItem('saga-vidro-imagem');cc=LS.getItem('saga-vidro-imagem-conta');}catch(e){}
      // a foto foi escolhida antes de existir a conta (ou noutra versão): sobe agora; ou falta a cópia neste aparelho
      var rc=remoto['saga-vidro-imagem-conta'];
      if(d&&!cc&&!rc)fotoMudou(PESO);
      // computador com a foto de antes e a conta só com a foto antiga do celular (hora até 2 ou subida antes da correção): vale a do computador
      else if(d&&!cc&&rc&&PESO===2&&(+rc.t||0)<=2)fotoMudou(2);
      else if(cc&&!d)baixarFoto(cc);}
  }
  var ultimaPuxada=0;
  async function puxar(){
    var c=sb(),id=uid();if(!c||!id||embutida)return;ultimaPuxada=Date.now();
    try{var r=await c.from('usuarios').select('preferencias').eq('auth_user_id',id).maybeSingle();if(!r.error&&r.data)receber((r.data.preferencias||{}).sinc);}catch(e){}
  }
  // voltou para a aba (ex.: o celular ficou com o SAGA aberto e a pessoa mudou algo no computador): confere de novo
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&pronto&&Date.now()-ultimaPuxada>60000)puxar();
    if(document.visibilityState==='hidden'&&Object.keys(pend).length)enviar();});
  window.addEventListener('pagehide',function(){if(Object.keys(pend).length)enviar();});
  // "Usar as escolhas deste aparelho em todos" (Preferências): tudo daqui passa a valer agora, também a foto
  function usarEsteAparelho(){
    var t=tempos(),agora=Date.now();
    try{for(var i=0;i<LS.length;i++){var k=LS.key(i);if(!sincroniza(k)||k==='saga-vidro-imagem-conta')continue;var v=LS.getItem(k);if(v!==null&&v.length>30000)continue;t[k]=agora;pend[k]={v:v,t:agora};}}catch(e){}
    gravarTempos(t);pronto=true;
    var d=null;try{d=LS.getItem('saga-vidro-imagem');}catch(e){}
    if(d)fotoMudou(0);else{t['saga-vidro-imagem-conta']=agora;gravarTempos(t);pend['saga-vidro-imagem-conta']={v:'',t:agora};}
    return enviar();
  }
  // 03/12 (papéis de parede): usar uma imagem que JÁ está guardada (galeria própria ou do escritório, 'esc:...'):
  // a cópia vai para este aparelho sem subir de novo e a conta guarda só o caminho (os outros aparelhos baixam)
  function usarImagem(cam,d){
    try{emSilencio(function(){LS.setItem('saga-vidro-imagem',d);});}catch(e){return false;}
    try{LS.setItem('saga-vidro-imagem-conta',cam||'');}catch(e){}
    return true;
  }
  window.sagaSinc={usarImagem:usarImagem,usarEsteAparelho:usarEsteAparelho,receber:function(r){ultimaPuxada=Date.now();receber(r);},puxar:puxar,enviar:enviar,sincroniza:sincroniza,ultimoErro:null,fotoErro:null};
})();
// SAGA GUARD - porta de entrada das telas internas.
// Carregado no <head>, antes de qualquer conteudo aparecer:
// 1) sem login salvo no navegador, vai direto para o login (nada da tela aparece);
// 2) com login, a tela fica escondida ate o saga_ui.js confirmar a sessao e as
//    permissoes (evento 'saga-ui-pronto') e a tela terminar de buscar os dados;
//    entao o conteudo entra em cascata suave (e sai do mesmo jeito ao trocar de tela).
(function(){
  var LOGIN='login_padrao_metalico.html';
  var CHAVE='sb-fmoskdxgjulagedzjxxk-auth-token';
  var html=document.documentElement;
  // Ficha ao lado (09/11): a tela aberta dentro do painel da Lista (?ao_lado=1) aparece sem a barra do topo,
  // o menu lateral e o botão Voltar; ir para outra tela troca a tela inteira, não o painel.
  var aoLado=window.top!==window&&/[?&]ao_lado=1(&|$)/.test(location.search);
  if(aoLado)html.classList.add('saga-ao-lado');

  // Efeitos de movimento: ligados para TODOS os perfis e aparelhos (antes o SAGA desligava sozinho quando o
  // computador ou celular estava com 'reduzir movimento' / 'mostrar animacoes' desligado). So desliga se a pessoa
  // escolher no SAGA (Configurações > Preferências > Efeitos de movimento).
  window.sagaMq=function(){var r=false;try{r=localStorage.getItem('saga-movimento')==='reduzido';}catch(e){}var nada=function(){};return {matches:r,addEventListener:nada,removeEventListener:nada,addListener:nada,removeListener:nada};};
  if(window.sagaMq().matches){
    html.classList.add('saga-sem-movimento');
    try{document.write('<style id="sagaSemMovimento">html.saga-sem-movimento *,html.saga-sem-movimento *::before,html.saga-sem-movimento *::after,html.saga-sem-movimento #topbarSaga *,html.saga-sem-movimento #sidebarSaga *,html.saga-sem-movimento #topbarSaga *::before,html.saga-sem-movimento #topbarSaga *::after,html.saga-sem-movimento #sidebarSaga *::before,html.saga-sem-movimento #sidebarSaga *::after{animation-duration:.01ms !important;animation-iteration-count:1 !important;transition-duration:.01ms !important;scroll-behavior:auto !important}</style>');}catch(e){}
  }

  // Tamanho da letra escolhido nas Configuracoes (antes da primeira imagem da tela)
  try{var letra=localStorage.getItem('saga-letra');if(letra&&letra!=='1')html.style.zoom=letra;}catch(e){}

  var tema='dark';
  try{tema=localStorage.getItem('saga-tema')||'dark';}catch(e){}
  // Cor do tema (Azul padrão ou Grafite), escolhida nas Configurações > Preferências (ou fixada pelo administrador)
  var cor='azul';
  try{cor=localStorage.getItem('saga-cor-salva')||localStorage.getItem('saga-cor')||'azul';}catch(e){}
  // 02/12 (Dr. Victor): a opção "Vidro: A sua cor" (vidro-livre) saiu; quem estava com ela passa sozinho para o Azul · vidro,
  // já antes da 1ª imagem (sem piscar). O motor sagaVidroLivre continua: as cores de vidro com semente dependem dele.
  if(cor==='vidro-livre'){cor='vidro-azul';try{localStorage.setItem('saga-cor-salva',cor);localStorage.setItem('saga-cor',cor);}catch(e){}}
  if(cor&&cor!=='azul')html.setAttribute('data-cor',cor);
  // METALIZADO (01/12; 03/12, Dr. Victor: "independente por cor"): saga-metal-cores = {<id da cor>:true} (acompanha a conta
  // pelo sagaSinc). A escolha antiga (saga-metal = '1', para todas) vira ligada só na cor que a pessoa usa agora.
  try{var mcs=null;try{mcs=JSON.parse(localStorage.getItem('saga-metal-cores')||'null');}catch(e){}
    if(!mcs||typeof mcs!=='object'){mcs={};if(localStorage.getItem('saga-metal')==='1'){mcs[cor||'azul']=true;}localStorage.setItem('saga-metal-cores',JSON.stringify(mcs));}
    if(mcs[cor||'azul'])html.classList.add('saga-metal');}catch(e){}
  // TOQUE ESPORTE (31/12/2026, Dr. Victor): a cor viva só nos detalhes de QUALQUER cor (anel, barras, número principal,
  // ✓, botão principal, item ativo do menu); chavinha em Preferências, desligada por padrão. localStorage saga-toque-esporte =
  // limao|laranja|sprint|raia|podio|eletrico (vazio = desligado; acompanha a conta). Antes da 1ª imagem, para não piscar.
  window.sagaToqueAplicar=function(){try{var k=localStorage.getItem('saga-toque-esporte')||'',ok=/^(limao|laranja|sprint|raia|podio|eletrico)$/.test(k);
    var cl=html.classList;Array.prototype.slice.call(cl).forEach(function(c){if(c.indexOf('toque-')===0)cl.remove(c);});
    if(ok){cl.add('toque-esp');cl.add('toque-'+k);}}catch(e){}};
  window.sagaToqueAplicar();
  // fundo de cada cor antes da 1ª imagem ([escuro, claro]; a mesma lista do SAGA_FUNDOS no saga_ui.js)
  var FUNDOS={azul:['#172234','#BCCFEB'],grafite:['#191714','#D9D5CF'],novembro:['#0B1B2C','#BAD7EE'],rosa:['#1E1219','#EEBAD2'],natal:['#0E1D16','#C3E5D1'],vidro:['#0A1B2E','#E1E8F0'],'vidro-ciano':['#04161C','#DDF3F3'],'vidro-ambar':['#120D08','#F6ECDD'],'vidro-aurora':['#0E0A1F','#ECE8FA'],'vidro-livre':['#0A1B2E','#E1E8F0'],
    // 17/11 (Dr. Victor): cores em dobro (versão normal das cores de vidro) e o Ônix (preto e cinza)
    profundo:['#0A1B2E','#BAD2EE'],ciano:['#06181E','#BAE5EE'],ambar:['#140F0A','#EDD4BA'],aurora:['#100C22','#C6BCEB'],onix:['#070707','#D4D4D4'],pb:['#070707','#D4D4D4'],
    'esp-limao':['#050505','#ECECEC'],'vidro-esp-limao':['#050505','#ECECEC'],'esp-laranja':['#161616','#ECECEC'],'vidro-esp-laranja':['#161616','#ECECEC'],'esp-sprint':['#050505','#ECECEC'],'vidro-esp-sprint':['#050505','#ECECEC'],'esp-raia':['#161616','#ECECEC'],'vidro-esp-raia':['#161616','#ECECEC'],'esp-podio':['#050505','#ECECEC'],'vidro-esp-podio':['#050505','#ECECEC'],'esp-eletrico':['#161616','#ECECEC'],'vidro-esp-eletrico':['#161616','#ECECEC'],'esp-multi':['#050505','#ECECEC'],'vidro-esp-multi':['#050505','#ECECEC'],'esp-triatlo':['#161616','#ECECEC'],'vidro-esp-triatlo':['#161616','#ECECEC'],
    rubi:['#2B0505','#F9BDC0'],bordo:['#1F080F','#E5A6B6'],ouro:['#261A00','#FFED8F'],lima:['#0E1F08','#CCF19D'],aco:['#06141B','#BAC2C2'],marsala:['#331015','#DCCCB8'],cafe:['#241A13','#F9F1E6'],mel:['#221C05','#FBE9BC'],cereja:['#2B010B','#FFBAC2'],glacial:['#091B3C','#D8EDFF'],pistache:['#0F200E','#E3F5CF'],lavanda:['#21143A','#ECE6FF'],agua:['#002121','#D0FBF5'],carmim:['#3C070D','#FFCFD5'],areia:['#261A13','#FBECD6'],eletrico:['#001F2E','#BFF7FF'],oliva:['#161E05','#EBF5CB'],pessego:['#32130C','#FFE9DF'],esmeralda:['#071D16','#ABE2CB'],rosaantigo:['#2C141F','#F1CFD8'],champanhe:['#2A1805','#FAEACB'],cobre:['#2C170B','#F5CFAF'],petroleo:['#0F1E1F','#C0E3E4'],terracota:['#261612','#EBD4CF'],ameixa:['#20181F','#DED0DB'],salvia:['#161D19','#E0E9E4']};
  html.style.background=(FUNDOS[cor]||FUNDOS.azul)[tema==='light'?1:0];
  html.style.colorScheme=tema==='light'?'light':'dark';
  // 02/12 (Dr. Victor: "o tema pisca: claro vai para escuro e volta", sobretudo logo depois de versão nova): toda tela
  // nasce com <body data-theme="dark"> escrito no HTML e o saga_ui.js só aplicava o claro depois (no fim da página ou no
  // DOMContentLoaded da ficha/Modelos). Com a rede lenta (versão nova, sem cópia guardada) o navegador desenhava o menu e
  // a barra no ESCURO antes disso. Agora o tema salvo vai para o <body> no instante em que ele nasce (antes do 1º desenho).
  // NÃO TIRAR: o teste_troca_de_tela confere o tema em cada quadro (tema claro, Vidro com foto, metalizado).
  (function(){
    function por(){var b=document.body;if(b&&b.getAttribute('data-theme')!==tema)b.setAttribute('data-theme',tema);}
    if(document.body){por();return;}
    try{var mo=new MutationObserver(function(){if(document.body){por();mo.disconnect();}});mo.observe(html,{childList:true});}catch(e){}
    document.addEventListener('DOMContentLoaded',por);
  })();
  // 12/11 (T151b): "Vidro com a sua cor" (coringa). A partir da cor escolhida monta as variáveis do claro (--vl-c-*)
  // e do escuro (--vl-e-*) no html, com o destaque e o texto conferidos para ter boa leitura (contraste mínimo).
  (function(){
    function hsl2rgb(h,s,l){h=((h%360)+360)%360;s=Math.max(0,Math.min(1,s));l=Math.max(0,Math.min(1,l));var c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2,r=0,g=0,b=0;
      if(h<60){r=c;g=x;}else if(h<120){r=x;g=c;}else if(h<180){g=c;b=x;}else if(h<240){g=x;b=c;}else if(h<300){r=x;b=c;}else{r=c;b=x;}
      return [Math.round((r+m)*255),Math.round((g+m)*255),Math.round((b+m)*255)];}
    function hex2hsl(hex){var n=parseInt(String(hex||'').replace('#',''),16);if(isNaN(n))n=0x5AA9FF;var r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,h=0,s=0,d=mx-mn;
      if(d){s=d/(1-Math.abs(2*l-1));if(mx===r)h=60*(((g-b)/d)%6);else if(mx===g)h=60*((b-r)/d+2);else h=60*((r-g)/d+4);}return [h,s,l];}
    function hx(c){return '#'+c.map(function(v){return ('0'+v.toString(16)).slice(-2);}).join('');}
    function lum(c){var a=c.map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);});return .2126*a[0]+.7152*a[1]+.0722*a[2];}
    function contraste(a,b){var x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
    // sobe (ou desce) a luz da cor até ter o contraste pedido com o fundo
    function ajustar(h,s,l,fundo,min,subir){var c=hsl2rgb(h,s,l);for(var i=0;i<40&&contraste(c,fundo)<min;i++){l+=subir?.02:-.02;c=hsl2rgb(h,s,l);}return c;}
    function rgba(c,a){return 'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')';}
    var W=1600,H=900;
    function estrelas(){var s=7,o='';function rnd(){s=(s*9301+49297)%233280;return s/233280;}for(var i=0;i<110;i++){o+="<circle cx='"+Math.round(rnd()*W)+"' cy='"+Math.round(rnd()*H*.5)+"' r='"+(rnd()*1.2+.3).toFixed(1)+"' fill='%23fff' fill-opacity='"+(.25+rnd()*.6).toFixed(2)+"'/>";}return o;}
    function svg(corpo){return "url(\"data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 "+W+" "+H+"' preserveAspectRatio='xMidYMax slice'>").replace(/%23/g,'%23')+corpo+encodeURIComponent('</svg>')+"\")";}
    function montes(cores,escuro,alfas){var o=escuro?estrelas():'';cores.forEach(function(cor,k){var base=H*(.52+k*.14),amp=H*(.16-k*.03),seed=k*37+11,d='M0 '+H;
      for(var px=0;px<=W+40;px+=40){d+='L'+px+' '+Math.round(base-Math.abs(Math.sin(px/(180-k*30)+seed))*amp-Math.sin(px/67+seed*2)*amp*.25);}
      o+="<path d='"+d+"L"+W+" "+H+"Z' fill='"+cor.replace('#','%23')+"' fill-opacity='"+alfas[k]+"'/>";});return svg(o);}
    function cidade(cores,escuro,alfas,bri){var o=escuro?estrelas():'';for(var k=0;k<3;k++){var px=-10,base=H*(.62+k*.12),d='',j2='';
      while(px<W){var bw=24+((px*7+k*13)%46),bh=H*(.08+((px*13+k*29)%100)/100*.22)*(1-k*.2);d+='M'+px+' '+Math.round(base-bh)+'h'+bw+'V'+H+'h-'+bw+'Z';
        if(escuro&&k===2){for(var j=0;j<6;j++){if(((px+j*17)%5)===0)j2+='M'+(px+5+(j%3)*7)+' '+Math.round(base-bh+8+Math.floor(j/3)*10)+'h3v4h-3Z';}}px+=bw+2;}
      o+="<path d='"+d+"' fill='"+cores[k].replace('#','%23')+"' fill-opacity='"+alfas[k]+"'/>";if(j2)o+="<path d='"+j2+"' fill='"+bri.replace('#','%23')+"' fill-opacity='.5'/>";}return svg(o);}
    // op (17/11, cores em dobro): matizFundo/satFundo = o fundo com outra cor que o destaque (ex.: Natal = fundo verde e
    // destaque vermelho; Grafite e Ônix = fundo sem cor); satDestaque/luzDestaque = destaque cinza (Ônix); halo = cor do brilho
    // do céu no escuro (Ônix: brilho quente). Sem op = o "A sua cor" de sempre (mesma conta).
    window.sagaVidroLivre=function(hex,op){op=op||{};
      var t=hex2hsl(hex),h=t[0],s=Math.max(.35,Math.min(.9,t[1])),v={},hf=op.matizFundo!=null?op.matizFundo:h,sb=op.satFundo!=null?op.satFundo:s*.6;
      var saB=op.satDestaque!=null?op.satDestaque:Math.max(s,.7),saD=op.satDestaque!=null?op.satDestaque:Math.max(s,.6),stx=op.satFundo!=null?Math.min(.3,sb):.3,smu=op.satFundo!=null?Math.min(.15,sb):.15;
      var lB=op.luzDestaque!=null?op.luzDestaque:.6,lD=op.luzDestaque!=null?Math.min(.95,op.luzDestaque+.12):.72;
      var halo=op.halo?(function(){var n=parseInt(op.halo.replace('#',''),16);return [n>>16&255,n>>8&255,n&255];})():null;
      // 03/12/2026 (Dr. Victor: "as letras pequenas e apagadas quase não se leem sobre a foto"): texto e apagado mais firmes
      // (escuro: texto 97% de luz e apagado com contraste >= 7; claro: texto >= 14 e apagado >= 8); o halo fica no saga_tema.css
      // escuro
      // luzFundo (19/11, Dr. Victor: Ônix x Grafite bem diferentes no escuro): o Ônix usa fundo mais preto; sem op = .08 de sempre
      var lz=op.luzFundo!=null?op.luzFundo/.08:1;
      var f=hsl2rgb(hf,sb,.08*lz),f2=hsl2rgb(hf,sb,.14*lz),vid=hsl2rgb(hf,sb,.18*lz);
      var bri=ajustar(h,saB,lB,f2,3.2,true),dest=ajustar(h,saD,lD,f2,4.5,true),tx=hsl2rgb(hf,stx,.975),mu=ajustar(hf,smu,.82,f2,7,true);
      var mo=[hx(hsl2rgb(hf,sb*.8,.10*lz)),hx(hsl2rgb(hf,sb*.8,.13*lz)),hx(hsl2rgb(hf,sb*.8,.16*lz))];
      v.e={fundo:hx(f),navy2:rgba(f,.55),navy3:rgba(f2,.6),panel:rgba(vid,.58),panel2:rgba(vid,.66),solid:hx(f2),borda:'rgba(220,232,245,.16)',borda2:'rgba(220,232,245,.09)',texto:hx(tx),muted:hx(mu),gold:hx(bri),gold2:hx(dest),
        ceu:'linear-gradient(180deg,'+hx(hsl2rgb(hf,sb,.06*lz))+' 0%,'+hx(hsl2rgb(hf,sb,.17*lz))+' 60%,'+hx(hsl2rgb(hf,sb*.8,.32*lz))+' 100%)',halo:'radial-gradient(900px 600px at 78% 18%,'+rgba(halo||bri,.30)+',transparent 70%)',
        montes:montes(mo,true,[1,1,1]),cidade:cidade(mo,true,[1,1,1],hx(bri)),grade:rgba(bri,.22),veu:'linear-gradient(180deg,'+rgba(f,.42)+','+rgba(f,.76)+')',vidro:rgba(vid,.40),vidro2:rgba(vid,.66),brilho:hx(bri),
        // 03/12/2026: com FOTO de fundo as superfícies ficam mais firmes (a foto aparece menos atrás do texto)
        panelf:rgba(vid,.76),panel2f:rgba(vid,.82),navy2f:rgba(f,.72),navy3f:rgba(f2,.76)};
      // claro (19/11, Dr. Victor: "o modo claro está muito puxado para o branco; mais puxado para a cor; o que é branco no
      // escuro vai para o preto no claro e vice-versa"): céu, fundo e vidro TINGIDOS da cor (nada de branco puro) e a
      // barra de cima ESCURA na cor (top*), com o texto, o apagado e o destaque conferidos sobre o vidro tingido
      var sc=Math.min(.6,Math.max(.12,sb*1.05));if(op.satFundo!=null&&sb<.05)sc=sb;
      var cf=hsl2rgb(hf,sc,.85),cf2=hsl2rgb(hf,sc,.92),branco=[255,255,255],vtc=hsl2rgb(hf,sc,.955),vtc2=hsl2rgb(hf,sc,.925);
      var cdest=ajustar(h,saD,.32,vtc2,4.8,false),cbri=ajustar(h,saB,.45,vtc,3,false),ctx=ajustar(hf,op.satFundo!=null?Math.min(.4,sb):.4,.09,vtc2,14,false),cmu=ajustar(hf,op.satFundo!=null?Math.min(.18,sb):.18,.25,vtc2,8,false);
      while(contraste(cdest,branco)<4.5){var ht=hex2hsl(hx(cdest));cdest=hsl2rgb(ht[0],ht[1],ht[2]-.02);}
      // 11/12/2026 (Dr. Victor: "no modo claro o texto deve ficar preto para ter contraste"): montanhas e cidade do CLARO mais claras
      // (antes .62/.50/.38: a de baixo ficava azul-escura e a letra preta sumia nela); o desenho continua, só um tom mais claro
      var cmo=[hx(hsl2rgb(hf,sb,.78)),hx(hsl2rgb(hf,sb,.70)),hx(hsl2rgb(hf,sb,.62))];
      var ctop=op.satDestaque===0?hsl2rgb(0,0,.09):hsl2rgb(h,Math.min(.65,Math.max(.25,saD*.7)),.17),ctopTx=hsl2rgb(hf,Math.min(.3,sc),.96);
      var ctopDest=op.satDestaque===0?hsl2rgb(0,0,.9):ajustar(h,saB,.7,ctop,4.6,true),ctopMu=ajustar(hf,Math.min(.25,sc),.78,ctop,4.6,true),borC=hsl2rgb(hf,Math.min(.5,sc+.1),.2);
      v.c={fundo:hx(cf),navy2:rgba(cf,.55),navy3:rgba(cf2,.6),panel:rgba(vtc,.62),panel2:rgba(vtc2,.72),solid:hx(vtc),borda:rgba(borC,.2),borda2:rgba(borC,.12),texto:hx(ctx),muted:hx(cmu),gold:hx(cdest),gold2:hx(cbri),
        ceu:'linear-gradient(180deg,'+hx(hsl2rgb(hf,sc,.72))+' 0%,'+hx(cf)+' 60%,'+hx(cf2)+' 100%)',halo:'radial-gradient(900px 600px at 78% 18%,'+rgba(cbri,.34)+',transparent 70%)',
        montes:montes(cmo,false,[.55,.7,.85]),cidade:cidade(cmo,false,[.55,.7,.85],hx(cbri)),grade:rgba(cbri,.22),veu:'linear-gradient(180deg,'+rgba(cf,.42)+','+rgba(cf,.66)+')',vidro:rgba(vtc,.55),vidro2:rgba(vtc,.78),brilho:hx(cbri),
        top:rgba(ctop,.86),toptx:hx(ctopTx),topmu:hx(ctopMu),topdest:hx(ctopDest),
        // 03/12 tarde (Dr. Victor: "esse contraste está uma merda no claro"): com FOTO de fundo, no claro, painéis, menu e
        // barra quase sólidos (alfa >= .9), véu mais forte sobre a foto e contornos firmes
        panelf:rgba(vtc,.92),panel2f:rgba(vtc2,.95),navy2f:rgba(cf,.90),navy3f:rgba(cf2,.92),vidrof:rgba(vtc,.92),vidro2f:rgba(vtc,.96),
        topf:rgba(ctop,.96),bordaf:rgba(borC,.38),borda2f:rgba(borC,.24),veuf:'linear-gradient(180deg,'+rgba(cf,.72)+','+rgba(cf,.84)+')'};
      v.amostra=[v.e.fundo,v.e.solid,v.e.gold,v.c.fundo,v.c.gold2,v.c.gold];
      return v;};
    // 17/11 (Dr. Victor, cores em dobro): a versão VIDRO das cores normais e o Vidro Ônix (preto e cinza) saem da mesma
    // conta do "A sua cor", com a semente fixa de cada uma (variáveis --vl-*, regras do vidro-livre no saga_tema.css)
    window.SAGA_VIDRO_SEMENTES={
      'vidro-azul':{cor:'#4B8AF5',satFundo:.45},
      // 19/11 (Dr. Victor): o tom QUENTE fica só no Grafite (cinza grafite levemente quente, destaque champanhe)
      'vidro-grafite':{cor:'#D4B98A',matizFundo:34,satFundo:.16,satDestaque:.45,halo:'#C9A46A'},
      'vidro-novembro':{cor:'#3A9DE6',satFundo:.55},
      'vidro-rosa':{cor:'#E85A93',satFundo:.35},
      'vidro-natal':{cor:'#E0454E',matizFundo:150,satFundo:.40},
      // 19/11 (Dr. Victor): Ônix = preto e cinza NEUTROS (sem o brilho amarelado), fundo bem preto, brilho prata
      'vidro-onix':{cor:'#E8E8E8',satFundo:.0,satDestaque:0,luzDestaque:.82,halo:'#C8CDD2',luzFundo:.045},
      'vidro-pb':{cor:'#E8E8E8',satFundo:0,satDestaque:0,luzDestaque:.82,halo:'#CCCCCC',luzFundo:.045},
      // 31/12/2026: ESPORTES em vidro: a base é a do Vidro Ônix (preto ou grafite, sem cor); a cor viva vem do bloco ESPORTES do saga_tema.css
      'vidro-esp-limao':{cor:'#E8E8E8',satFundo:0,satDestaque:0,luzDestaque:.82,halo:'#C8CDD2',luzFundo:.045},'vidro-esp-laranja':{cor:'#E8E8E8',satFundo:0,satDestaque:0,luzDestaque:.82,halo:'#C8CDD2',luzFundo:.085},'vidro-esp-sprint':{cor:'#E8E8E8',satFundo:0,satDestaque:0,luzDestaque:.82,halo:'#C8CDD2',luzFundo:.045},'vidro-esp-raia':{cor:'#E8E8E8',satFundo:0,satDestaque:0,luzDestaque:.82,halo:'#C8CDD2',luzFundo:.085},'vidro-esp-podio':{cor:'#E8E8E8',satFundo:0,satDestaque:0,luzDestaque:.82,halo:'#C8CDD2',luzFundo:.045},'vidro-esp-eletrico':{cor:'#E8E8E8',satFundo:0,satDestaque:0,luzDestaque:.82,halo:'#C8CDD2',luzFundo:.085},'vidro-esp-multi':{cor:'#E8E8E8',satFundo:0,satDestaque:0,luzDestaque:.82,halo:'#C8CDD2',luzFundo:.045},'vidro-esp-triatlo':{cor:'#E8E8E8',satFundo:0,satDestaque:0,luzDestaque:.82,halo:'#C8CDD2',luzFundo:.085},
      // 19/11: paletas do Dr. Victor em vidro
      'vidro-rubi':{cor:'#C71F24'},'vidro-bordo':{cor:'#991D3C'},'vidro-ouro':{cor:'#D4A200'},'vidro-lima':{cor:'#76C52C'},'vidro-aco':{cor:'#4A5C6A',satFundo:.35},'vidro-marsala':{cor:'#6D2932',matizFundo:33,satFundo:.3},'vidro-cafe':{cor:'#B08968',satFundo:.35},'vidro-mel':{cor:'#CC961F'},
      // 01/12: as 14 paletas novas em vidro
      'vidro-cereja':{cor:'#D4193C'},'vidro-glacial':{cor:'#5BAFF9'},'vidro-pistache':{cor:'#8FCF6A'},'vidro-lavanda':{cor:'#BCA6FF'},'vidro-agua':{cor:'#34DCC7'},'vidro-carmim':{cor:'#FF4757'},'vidro-areia':{cor:'#D9A870'},'vidro-eletrico':{cor:'#00C2FF'},'vidro-oliva':{cor:'#B4D658'},'vidro-pessego':{cor:'#FFA98A'},'vidro-esmeralda':{cor:'#2E7D5B'},'vidro-rosaantigo':{cor:'#C27C92'},'vidro-champanhe':{cor:'#D1A450'},'vidro-cobre':{cor:'#D2693C'},
      // 23/12: Petróleo, Terracota, Ameixa e Sálvia em vidro
      'vidro-petroleo':{cor:'#3E8B8D'},'vidro-terracota':{cor:'#B76752'},'vidro-ameixa':{cor:'#886180'},'vidro-salvia':{cor:'#8AA994'}};
    // 19/11 (modo claro com a cor): as 4 cores de vidro antigas usam a conta só no CLARO (o escuro delas fica no saga_tema.css)
    window.SAGA_VIDRO_CLARO={vidro:{cor:'#3C86D6',satFundo:.5},'vidro-ciano':{cor:'#14A8B0',satFundo:.5},'vidro-ambar':{cor:'#D27A1E',satFundo:.45},'vidro-aurora':{cor:'#7C5CE6',satFundo:.45}};
    // põe as variáveis no html (vale para o claro e o escuro; o tema troca sem refazer a conta)
    window.sagaVidroAplicarLivre=function(hex,op){var html=document.documentElement,v=window.sagaVidroLivre(hex,op);
      ['e','c'].forEach(function(p){Object.keys(v[p]).forEach(function(k){html.style.setProperty('--vl-'+p+'-'+k,v[p][k]);});});
      return v;};
  })();
  // 12/11 (T151): Vidro tecnológico: fundo e "mais fosco" escolhidos pela pessoa, antes da 1ª imagem
  // 03/12 (blocos 525-527): papel de parede FIXADO pelo escritório (cópia neste aparelho em saga-fundo-fixo-img) vale mais que a escolha da pessoa
  try{var vfx=localStorage.getItem('saga-fundo-fixo')?localStorage.getItem('saga-fundo-fixo-img'):null;
    var vf=vfx?'imagem':(localStorage.getItem('saga-vidro-fundo')||'montanhas'),vi=vfx||(vf==='imagem'?localStorage.getItem('saga-vidro-imagem'):null);
    if(vf==='imagem'&&!vi)vf='montanhas';if(['montanhas','cidade','grade','imagem','limpo'].indexOf(vf)<0)vf='montanhas';html.setAttribute('data-vidro-fundo',vf);
    if(localStorage.getItem('saga-vidro-fosco')==='1')html.classList.add('vidro-fosco');
    // 08/12 (Dr. Victor): FOTO NATURAL: "Véu da foto" antes da 1ª imagem (saga_tema.css, FOTO NATURAL)
    // 01/01/2027 (Dr. Victor): VÉU SUAVE = padrão; 'nenhum'/'leve' antigos viram suave; sem = Nenhum. COR e INTENSIDADE escolhidas pela pessoa
    // (saga-vidro-veu-int 0..100, padrão 35; saga-vidro-veu-cor #rrggbb, sem ela = cor do tema): variáveis --saga-veu-* no html (saga_tema.css, FOTO NATURAL).
    window.sagaVeuAplicar=function(h){h=h||document.documentElement;var v=null,n=35,c=null;try{v=localStorage.getItem('saga-vidro-veu');n=parseInt(localStorage.getItem('saga-vidro-veu-int'),10);c=localStorage.getItem('saga-vidro-veu-cor');}catch(e){}
      if(!(n>=0&&n<=100))n=35;v=v==='forte'||v==='sem'?v:'suave';h.setAttribute('data-vidro-veu',v);
      var p=function(x,m){return Math.round(Math.min(m,x)*10)/10+'%';};
      h.style.setProperty('--saga-veu-e1',p(n*32/35,95));h.style.setProperty('--saga-veu-e2',p(n*52/35,95));h.style.setProperty('--saga-veu-c1',p(n*18/35,92));h.style.setProperty('--saga-veu-c2',p(n*30/35,92));
      if(c&&/^#[0-9a-f]{6}$/i.test(c))h.style.setProperty('--saga-veu-cor',c);else h.style.removeProperty('--saga-veu-cor');return {veu:v,int:n,cor:c&&/^#[0-9a-f]{6}$/i.test(c)?c:null};};
    window.sagaVeuAplicar(html);
    if(vi)html.style.setProperty('--vidro-img','url("'+vi+'")');}catch(e){}
  // coringa: monta as cores da pessoa antes da 1ª imagem (a cor fica em saga-vidro-cor)
  try{var vlc=localStorage.getItem('saga-vidro-cor')||'#5AA9FF',sem=window.SAGA_VIDRO_SEMENTES[cor];
    if(cor==='vidro-livre'||sem){var vl=sem?window.sagaVidroAplicarLivre(sem.cor,sem):window.sagaVidroAplicarLivre(vlc);html.style.background=tema==='light'?vl.c.fundo:vl.e.fundo;}
    else if(window.SAGA_VIDRO_CLARO[cor]){var vc=window.SAGA_VIDRO_CLARO[cor],vl2=window.sagaVidroAplicarLivre(vc.cor,vc);if(tema==='light')html.style.background=vl2.c.fundo;}}catch(e){}
  try{html.style.setProperty('--vd-fundo-html',html.style.background);}catch(e){}
  // 17/11 (Dr. Victor): FUNDO ANIMADO do Vidro tecnológico (brasas de neon, rede de dados, circuito), na cor do tema.
  // 19/11 (Dr. Victor): + fundos de código e espaço (chuva, estrelas, galaxia, constelacao), cada um em NOVOS[chave]
  // com montar(S) e quadro(S,ve,k,alfa); S = estado (ctx, W, H, claro, rgba, branco, escuro). Medidos em 1920x1080
  // Forte: até 0,67 ms por quadro. Planeta, radar, horizonte e túnel saíram no mesmo dia (pedido dele); efeito salvo
  // que não existe mais (ou desconhecido) volta para "nenhum" (parado) e a escolha é regravada (EFEITOS_OK).
  // Um canvas fixo atrás de tudo (#sagaVidroAnim), só com uma cor de vidro e fora das janelas embutidas; no máximo 30
  // quadros por segundo, para quando a aba está escondida e fica PARADO com "Efeitos de movimento" desligado.
  // Escolhas deste navegador: saga-vidro-efeito (nenhum|brasas|rede|circuito|chuva|estrelas|galaxia|constelacao), saga-vidro-intensidade (1..3) e
  // saga-vidro-velocidade (1..3). window.sagaVidroAnimar() relê tudo (chamado pelo sagaVidro.aplicar do saga_ui.js).
  (function(){
    var cv=null,ctx=null,raf=0,ult=0,itens=[],cfg=null,W=0,H=0,dpr=1,cor=[90,169,255],claro=false,t0=0,pulsos=[];
    var INT=[0,.55,1,1.6],VEL=[0,.55,1,1.7],TAU=6.2832,NOVOS={},S=null,EFEITOS_OK=['nenhum','brasas','rede','circuito','chuva','estrelas','galaxia','constelacao'];
    function ler(){var o={efeito:'nenhum',int:1,vel:1};try{o.efeito=localStorage.getItem('saga-vidro-efeito')||'nenhum';o.int=+localStorage.getItem('saga-vidro-intensidade')||1;o.vel=+localStorage.getItem('saga-vidro-velocidade')||1;}catch(e){}
      if(EFEITOS_OK.indexOf(o.efeito)<0){o.efeito='nenhum';try{localStorage.setItem('saga-vidro-efeito','nenhum');}catch(e){}}
      o.int=Math.max(1,Math.min(3,o.int));o.vel=Math.max(1,Math.min(3,o.vel));return o;}
    function parado(){try{return localStorage.getItem('saga-movimento')==='reduzido';}catch(e){return false;}}
    function ativo(){var h=document.documentElement;return (h.getAttribute('data-cor')||'').indexOf('vidro')===0&&!h.classList.contains('saga-embed')&&cfg&&cfg.efeito!=='nenhum';}
    function lerCor(){try{var b=document.body,v=getComputedStyle(b).getPropertyValue('--vd-brilho').trim()||getComputedStyle(b).getPropertyValue('--gold').trim();
      claro=b.getAttribute('data-theme')==='light';var m=/^#?([0-9a-f]{6})$/i.exec(v);if(m){var n=parseInt(m[1],16);cor=[n>>16&255,n>>8&255,n&255];}
      else{m=/rgba?\(([^)]+)\)/.exec(v);if(m){var p=m[1].split(',');cor=[+p[0],+p[1],+p[2]];}}}catch(e){}}
    function rgba(a){return 'rgba('+cor[0]+','+cor[1]+','+cor[2]+','+a.toFixed(3)+')';}
    function medir(){dpr=Math.min(1.5,window.devicePixelRatio||1);W=window.innerWidth;H=window.innerHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
    function rnd(a,b){return a+Math.random()*(b-a);}
    /* 1. Chuva de código: colunas de caracteres próprios (números, § ¶ Σ Δ e símbolos), na cor do tema.
       Os caracteres ficam desenhados uma vez num "carimbo" (atlas) e cada gota só carimba o rastro dela (sem apagar a tela inteira de leve, que custava 2 ms). */
    NOVOS.chuva={
      montar:function(S){var fs=S.fs=15,cw=S.cw=Math.round(fs*1.25),cols=Math.ceil(S.W/cw),n=Math.round(cols*.34*S.k);
        var CH='0123456789§¶ΣΔΩ∫≡≠<>{}[]/=+*#%ABCDEFHKLMNPRTVXZ';S.nch=CH.length;
        var at=document.createElement('canvas'),d=S.dpr;at.width=Math.ceil(CH.length*fs*d);at.height=Math.ceil(fs*2*d);var a=at.getContext('2d');a.scale(d,d);
        a.font='500 '+(fs-2)+'px ui-monospace,Consolas,monospace';a.textAlign='center';a.textBaseline='middle';
        for(var i=0;i<CH.length;i++){a.fillStyle=S.rgba(1);a.fillText(CH[i],i*fs+fs/2,fs/2+1);a.fillStyle=S.branco(1,.7);a.fillText(CH[i],i*fs+fs/2,fs*1.5+1);}
        S.atlas=at;S.itens=[];for(var j=0;j<n;j++)S.itens.push(this.gota(S,true));},
      gota:function(S,esp){var len=Math.round(rnd(7,16)),gs=[];for(var i=0;i<len;i++)gs.push(Math.floor(Math.random()*S.nch));
        return {c:Math.floor(Math.random()*Math.ceil(S.W/S.cw)),y:esp?rnd(-S.H*.2,S.H*1.1):rnd(-240,-20),v:rnd(1.6,4.2),len:len,gs:gs,a:rnd(.4,.85)};},
      quadro:function(S,ve,k,alfa){var c=S.ctx,fs=S.fs,d=S.dpr,fd=fs*d;
        for(var i=0;i<S.itens.length;i++){var g=S.itens[i];g.y+=g.v*ve;var cab=Math.floor(g.y/fs),x=g.c*S.cw+(S.cw-fs)/2;
          if(Math.random()<.05*ve)g.gs[Math.floor(Math.random()*g.len)]=Math.floor(Math.random()*S.nch);
          if((cab-g.len)*fs>S.H){S.itens[i]=this.gota(S,false);continue;}
          for(var j=0;j<g.len;j++){var lin=cab-j,y=lin*fs;if(y<-fs||y>S.H)continue;var q=1-j/g.len;
            c.globalAlpha=(j?q*q*.6:.85)*g.a*alfa;c.drawImage(S.atlas,g.gs[((lin%g.len)+g.len)%g.len]*fd,j?0:fd,fd,fd,x,y,fs,fs);}}
        c.globalAlpha=1;}};

    /* 2. Viagem pelas estrelas: estrelas em 3D vindo devagar na direção da tela, a partir de um ponto à direita do menu. */
    NOVOS.estrelas={
      montar:function(S){var n=Math.round(300*S.k*Math.min(1.5,Math.max(.6,S.area)));S.itens=[];for(var i=0;i<n;i++)S.itens.push(this.estrela(true));},
      estrela:function(esp){return {x:rnd(-1,1),y:rnd(-1,1),z:esp?rnd(.05,1):1};},
      quadro:function(S,ve,k,alfa){var c=S.ctx,cx=S.W*.6,cy=S.H*.46,f=Math.max(S.W,S.H)*.55,B=[[],[],[],[]];
        for(var i=0;i<S.itens.length;i++){var s=S.itens[i];s.z-=.0022*ve;if(s.z<.03){S.itens[i]=s=this.estrela(false);}
          var x=cx+s.x/s.z*f*.5,y=cy+s.y/s.z*f*.5;if(x<-10||x>S.W+10||y<-10||y>S.H+10){S.itens[i]=this.estrela(false);continue;}
          var z2=s.z+.02,x2=cx+s.x/z2*f*.5,y2=cy+s.y/z2*f*.5,b=Math.min(3,Math.floor((1-s.z)*4));B[b].push(x2,y2,x,y);}
        c.lineCap='round';for(var b2=0;b2<4;b2++){var L=B[b2];if(!L.length)continue;c.strokeStyle=b2===3?S.branco((.85)*alfa,.5):S.rgba((.18+b2*.2)*alfa);c.lineWidth=.8+b2*.55;c.beginPath();
          for(var j=0;j<L.length;j+=4){c.moveTo(L[j],L[j+1]);c.lineTo(L[j+2]+.01,L[j+3]);}c.stroke();}
        c.lineCap='butt';}};

    /* 3. Galáxia: espiral desenhada uma vez (fora da tela) e girada bem devagar, inclinada como um disco; estrelas piscando. */
    NOVOS.galaxia={
      montar:function(S){var R=Math.min(S.W,S.H)*.62,sz=Math.ceil(R*2),o=document.createElement('canvas');o.width=o.height=sz;var g=o.getContext('2d'),m=sz/2;
        var neb=[[.0,.0,.55,.22],[.25,-.1,.45,.10],[-.3,.15,.5,.09]];for(var i=0;i<neb.length;i++){var N=neb[i],gr=g.createRadialGradient(m+N[0]*R,m+N[1]*R,0,m+N[0]*R,m+N[1]*R,N[2]*R);gr.addColorStop(0,S.rgba(N[3]*1.6));gr.addColorStop(1,S.rgba(0));g.fillStyle=gr;g.fillRect(0,0,sz,sz);}
        var nb=Math.round(2600*S.k);for(var p=0;p<nb;p++){var braco=p%3,t=Math.pow(Math.random(),.8),ang=braco*TAU/3+t*5.2+rnd(-.35,.35)*(1-t*.5),r=t*R*.95,
          x=m+Math.cos(ang)*r+rnd(-8,8),y=m+Math.sin(ang)*r+rnd(-8,8),a=(1-t)*.9+.1;g.fillStyle=Math.random()<.25?S.branco(a*.8,.6):S.rgba(a*.7);var s=Math.random()<.08?2:1.1;g.fillRect(x,y,s,s);}
        var nu=g.createRadialGradient(m,m,0,m,m,R*.22);nu.addColorStop(0,S.branco(.9,.75));nu.addColorStop(.25,S.branco(.45,.4));nu.addColorStop(1,S.rgba(0));g.fillStyle=nu;g.fillRect(0,0,sz,sz);
        S.off=o;S.rot=0;S.itens=[];var ne=Math.round(70*S.k);for(var e=0;e<ne;e++)S.itens.push({x:rnd(0,S.W),y:rnd(0,S.H),o:rnd(0,TAU),v:rnd(.02,.06),r:rnd(.6,1.5)});},
      quadro:function(S,ve,k,alfa){var c=S.ctx;S.rot+=.0009*ve;
        c.save();c.translate(S.W*.68,S.H*.5);c.rotate(-.42);c.scale(1,.46);c.rotate(S.rot);c.globalAlpha=(S.claro?.6:.85)*alfa;c.globalCompositeOperation=S.claro?'source-over':'lighter';
        c.drawImage(S.off,-S.off.width/2,-S.off.height/2);c.restore();c.globalAlpha=1;
        for(var i=0;i<S.itens.length;i++){var p=S.itens[i];p.o+=p.v*ve;c.fillStyle=S.branco((.25+.35*Math.sin(p.o))*alfa,.5);c.fillRect(p.x,p.y,p.r,p.r);}
        c.globalCompositeOperation='source-over';}};




    /* 4. Constelações: estrelas paradas que piscam; de tempos em tempos uma constelação se desenha ligando pontos, mostra o nome e some. */
    NOVOS.constelacao={
      NOMES:['Balança','Têmis','Toga','Martelo','Codex','Pretório','Lex','Ágora','Tribuna','Pena de Ouro'],
      montar:function(S){var n=Math.round(140*S.k*Math.min(1.5,Math.max(.6,S.area)));S.itens=[];for(var i=0;i<n;i++)S.itens.push({x:rnd(0,S.W),y:rnd(0,S.H),o:rnd(0,TAU),v:rnd(.01,.04),r:rnd(.7,1.9)});
        S.figs=[];S.prox=0;for(var f=0;f<Math.round(2*S.k);f++){var F=this.figura(S);F.p=rnd(0,F.ar.length*.6);S.figs.push(F);}},
      figura:function(S){var it=S.itens,us={},a=Math.floor(Math.random()*it.length),ar=[],cur=a,nn=Math.round(rnd(4,7));us[a]=1;
        for(var k=0;k<nn;k++){var mel=-1,md=1e9;for(var i=0;i<it.length;i++){if(us[i])continue;var dx=it[i].x-it[cur].x,dy=it[i].y-it[cur].y,d=dx*dx+dy*dy;if(d<md&&d>900){md=d;mel=i;}}
          if(mel<0||md>260*260)break;ar.push([cur,mel]);us[mel]=1;cur=Math.random()<.25&&ar.length>1?ar[Math.floor(Math.random()*ar.length)][0]:mel;}
        return {ar:ar,p:0,seg:1,fim:0,nome:this.NOMES[Math.floor(Math.random()*this.NOMES.length)],ref:a};},
      quadro:function(S,ve,k,alfa){var c=S.ctx,it=S.itens;
        for(var i=0;i<it.length;i++){var p=it[i];p.o+=p.v*ve;c.fillStyle=S.branco((.3+.35*Math.sin(p.o))*alfa,.45);c.beginPath();c.arc(p.x,p.y,p.r*.75,0,TAU);c.fill();}
        c.lineWidth=1;c.font='11px "Montserrat",system-ui,sans-serif';c.textAlign='left';
        for(var f=0;f<S.figs.length;f++){var F=S.figs[f],tot=F.ar.length;F.p+=.025*ve;var sai=F.p>tot+4?Math.max(0,1-(F.p-tot-4)/2.5):1;
          if(sai<=0||!tot){S.figs[f]=this.figura(S);continue;}
          c.strokeStyle=S.rgba(.42*alfa*sai);c.beginPath();
          for(var s=0;s<tot;s++){var q=Math.max(0,Math.min(1,F.p-s));if(q<=0)break;var A=it[F.ar[s][0]],B=it[F.ar[s][1]];c.moveTo(A.x,A.y);c.lineTo(A.x+(B.x-A.x)*q,A.y+(B.y-A.y)*q);}c.stroke();
          for(var s2=0;s2<tot;s2++){if(F.p<s2+1)break;var E=it[F.ar[s2][1]];c.fillStyle=S.branco(.75*alfa*sai,.5);c.beginPath();c.arc(E.x,E.y,2,0,TAU);c.fill();}
          if(F.p>tot){var R0=it[F.ref],an=Math.min(1,(F.p-tot)/1.5)*sai;c.fillStyle=S.rgba(.6*alfa*an);c.fillText(F.nome.toUpperCase().split('').join(' '),R0.x+8,R0.y-8);}}}};

    function estado(){var k=INT[cfg.int];return {ctx:ctx,W:W,H:H,dpr:dpr,claro:claro,k:k,alfa:claro?.75:1,area:W*H/(1280*720),rgba:rgba,
      branco:function(a,t){var m=claro?0:255;return 'rgba('+Math.round(cor[0]+(m-cor[0])*t)+','+Math.round(cor[1]+(m-cor[1])*t)+','+Math.round(cor[2]+(m-cor[2])*t)+','+Math.max(0,a).toFixed(3)+')';},
      escuro:function(a,t){var b=claro?[255,255,255]:[4,8,14];return 'rgba('+Math.round(cor[0]+(b[0]-cor[0])*t)+','+Math.round(cor[1]+(b[1]-cor[1])*t)+','+Math.round(cor[2]+(b[2]-cor[2])*t)+','+a+')';}};}
    function montar(){itens=[];pulsos=[];S=null;var k=INT[cfg.int],area=W*H/(1280*720);
      if(NOVOS[cfg.efeito]){S=estado();NOVOS[cfg.efeito].montar(S);return;}
      if(cfg.efeito==='brasas'){var n=Math.round(55*k*Math.min(1.6,Math.max(.5,area)));for(var i=0;i<n;i++)itens.push(brasa(true));}
      else if(cfg.efeito==='rede'){var n2=Math.round(42*k*Math.min(1.5,Math.max(.5,area)));for(var j=0;j<n2;j++)itens.push({x:rnd(0,W),y:rnd(0,H),vx:rnd(-.25,.25),vy:rnd(-.25,.25),r:rnd(1,2.2)});}
      else if(cfg.efeito==='circuito'){var passo=72;for(var y=passo/2;y<H;y+=passo)itens.push({h:true,p:y});for(var x=passo/2;x<W;x+=passo*1.5)itens.push({h:false,p:x});var np=Math.round(10*k);for(var q=0;q<np;q++)pulsos.push(pulso());}}
    function brasa(espalhar){return {x:rnd(0,W),y:espalhar?rnd(0,H):H+rnd(0,40),r:rnd(.8,2.6),v:rnd(.25,.9),o:rnd(0,6.28),a:rnd(.35,.95),dx:rnd(-.15,.15)};}
    function pulso(){var l=itens[Math.floor(Math.random()*itens.length)]||{h:true,p:H/2};return {l:l,s:rnd(-200,0),v:rnd(1.4,3.2)*(Math.random()<.5?-1:1),c:rnd(60,160),raio:Math.random()<.12};}
    function quadro(dt){var k=INT[cfg.int],ve=VEL[cfg.vel]*dt/16.67,alfa=claro?.75:1;ctx.clearRect(0,0,W,H);
      if(S&&NOVOS[cfg.efeito]){NOVOS[cfg.efeito].quadro(S,ve,S.k,S.alfa);return;}
      if(cfg.efeito==='brasas'){ctx.globalCompositeOperation=claro?'source-over':'lighter';
        for(var i=0;i<itens.length;i++){var p=itens[i];p.y-=p.v*ve;p.o+=.02*ve;p.x+=(Math.sin(p.o)*.35+p.dx)*ve;if(p.y<-20){itens[i]=brasa(false);continue;}
          var a=p.a*alfa*(0.55+0.45*Math.sin(p.o*1.7))*Math.min(1,(H-p.y+40)/160)*Math.min(1,(p.y+20)/120),g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*5);
          g.addColorStop(0,rgba(a));g.addColorStop(.3,rgba(a*.45));g.addColorStop(1,rgba(0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,p.r*5,0,6.2832);ctx.fill();}
        ctx.globalCompositeOperation='source-over';}
      else if(cfg.efeito==='rede'){var lim=140,lim2=lim*lim;ctx.lineWidth=1;
        for(var a1=0;a1<itens.length;a1++){var n=itens[a1];n.x+=n.vx*ve;n.y+=n.vy*ve;if(n.x<-20)n.x=W+20;if(n.x>W+20)n.x=-20;if(n.y<-20)n.y=H+20;if(n.y>H+20)n.y=-20;}
        for(var b1=0;b1<itens.length;b1++){var A=itens[b1];for(var c1=b1+1;c1<itens.length;c1++){var B=itens[c1],dx=A.x-B.x,dy=A.y-B.y,d=dx*dx+dy*dy;if(d<lim2){ctx.strokeStyle=rgba((1-Math.sqrt(d)/lim)*.35*alfa);ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.lineTo(B.x,B.y);ctx.stroke();}}}
        for(var e1=0;e1<itens.length;e1++){var N=itens[e1];ctx.fillStyle=rgba(.75*alfa);ctx.beginPath();ctx.arc(N.x,N.y,N.r,0,6.2832);ctx.fill();}}
      else if(cfg.efeito==='circuito'){ctx.lineWidth=1;ctx.strokeStyle=rgba(.07*alfa*k);ctx.beginPath();
        for(var i2=0;i2<itens.length;i2++){var L=itens[i2];if(L.h){ctx.moveTo(0,L.p);ctx.lineTo(W,L.p);}else{ctx.moveTo(L.p,0);ctx.lineTo(L.p,H);}}ctx.stroke();
        ctx.globalCompositeOperation=claro?'source-over':'lighter';
        for(var j2=0;j2<pulsos.length;j2++){var P=pulsos[j2],tam=P.l.h?W:H;P.s+=Math.abs(P.v)*ve*2;var pos=P.v>0?P.s:tam-P.s;
          if(P.s>tam+P.c){pulsos[j2]=pulso();continue;}
          var x1,y1,x2,y2;if(P.l.h){x1=pos;x2=pos-(P.v>0?P.c:-P.c);y1=y2=P.l.p;}else{y1=pos;y2=pos-(P.v>0?P.c:-P.c);x1=x2=P.l.p;}
          var gr=ctx.createLinearGradient(x2,y2,x1,y1);gr.addColorStop(0,rgba(0));gr.addColorStop(1,rgba((P.raio?1:.8)*alfa));
          ctx.strokeStyle=gr;ctx.lineWidth=P.raio?2.2:1.4;ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x1,y1);ctx.stroke();
          ctx.fillStyle=rgba(.9*alfa);ctx.beginPath();ctx.arc(x1,y1,P.raio?2.6:1.8,0,6.2832);ctx.fill();}
        ctx.globalCompositeOperation='source-over';ctx.lineWidth=1;}}
    // 03/12/2026 (Dr. Victor: "Minhas Tarefas trava e dá lag para rolar"): o canvas muda a cada quadro e o menu lateral e a
    // barra de cima (desfoque) precisam refazer o desfoque por cima dele; medido: rolar caía de 57 para 24 quadros/s com
    // o efeito ligado (e passar o mouse pelos cartões, 46 -> 27). Agora o efeito PAUSA enquanto a pessoa rola, mexe o mouse,
    // arrasta ou usa o teclado e volta 0,6 s depois de ela parar (o quadro parado continua na tela; nada pisca).
    // 05/12/2026 (Dr. Victor: "as animações de movimento estão travadas"): quem mexe o mouse o tempo todo via o fundo
    // sempre parado. Agora, durante o movimento, o efeito NÃO para: anda mais devagar (~15 quadros/s, um a cada 66 ms);
    // parado, volta aos 30. Só para de vez com a aba escondida ou com "Efeitos de movimento" desligado.
    var ocupadoAte=0;function ocupado(){ocupadoAte=performance.now()+600;}
    ['wheel','touchmove','pointerdown','pointermove','keydown'].forEach(function(ev){window.addEventListener(ev,ocupado,{capture:true,passive:true});});
    window.addEventListener('scroll',ocupado,{capture:true,passive:true});
    function laco(t){raf=0;if(!cv||document.hidden||!ativo())return;var dt=t-ult;
      if(dt>=(t<ocupadoAte?66:32)){quadro(Math.min(dt,100));ult=t;}raf=requestAnimationFrame(laco);}
    function parar(){if(raf)cancelAnimationFrame(raf);raf=0;}
    function seguir(){parar();if(!ativo()||document.hidden)return;if(parado()){quadro(16.67);return;}ult=performance.now();raf=requestAnimationFrame(laco);}
    window.sagaVidroAnimar=function(){cfg=ler();var lig=ativo();
      if(!lig){if(cv){parar();var c0=cv;c0.style.opacity='0';cv=null;ctx=null;setTimeout(function(){c0.remove();},parado()?0:420);}return;}
      if(!document.body)return;
      if(!cv){cv=document.createElement('canvas');cv.id='sagaVidroAnim';cv.setAttribute('aria-hidden','true');
        cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:-1;pointer-events:none;opacity:0;transition:opacity '+(parado()?'0s':'.42s cubic-bezier(.22,.78,.25,1)');
        document.body.insertBefore(cv,document.body.firstChild);ctx=cv.getContext('2d');requestAnimationFrame(function(){if(cv)cv.style.opacity='1';});}
      lerCor();var chave=cfg.efeito+'|'+cfg.int+'|'+cor.join(',')+'|'+(claro?'c':'e');
      if(cv._chave!==chave||!W){cv._chave=chave;medir();montar();}
      quadro(16.67);seguir();};
    // medição de custo (teste): quanto tempo leva desenhar N quadros
    window.sagaVidroAnimar.medir=function(n){if(!ctx)return null;var t=performance.now();for(var i=0;i<(n||60);i++)quadro(33);return (performance.now()-t)/(n||60);};
    var tm=0;window.addEventListener('resize',function(){if(!cv)return;clearTimeout(tm);tm=setTimeout(function(){medir();montar();quadro(16.67);},150);});
    document.addEventListener('visibilitychange',function(){if(cv)seguir();});
    document.addEventListener('saga-movimento-mudou',function(){if(cv){cv.style.transition=parado()?'none':'opacity .42s cubic-bezier(.22,.78,.25,1)';seguir();}});
    // cor e claro/escuro mudam sem recarregar: relê a cor
    function observar(){try{var antes='';new MutationObserver(function(){var h=document.documentElement,k=(h.getAttribute('data-cor')||'')+(h.classList.contains('saga-embed')?'e':'');if(k===antes)return;antes=k;window.sagaVidroAnimar();}).observe(document.documentElement,{attributes:true,attributeFilter:['data-cor','class']});
      new MutationObserver(function(){if(cv)window.sagaVidroAnimar();}).observe(document.body,{attributes:true,attributeFilter:['data-theme']});}catch(e){}}
    window.addEventListener('storage',function(e){if(e.key&&/^saga-(vidro-|movimento)/.test(e.key))window.sagaVidroAnimar();});
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){window.sagaVidroAnimar();observar();});else{window.sagaVidroAnimar();observar();}
  })();

  // 19/11 (Dr. Victor: "vi o sistema por dentro antes do login"): login guardado no navegador NÃO basta para mostrar
  // a tela. Só aparece na hora (sem esperar o servidor) quando a sessão é CONFIÁVEL: chave de acesso ainda dentro da
  // validade, conferida hoje pelo saga_ui.js (saga-sessao-conferida, até o corte das 20h) e uso recente. Senão (ex.:
  // computador ligado de manhã com o login de ontem), a tela fica COBERTA (só o fundo do tema) até o saga_ui.js
  // conferir a sessão no servidor (evento 'saga-sessao-ok'); sem sessão válida vai direto para o login.
  var MARCA_OK='saga-sessao-conferida';
  function lerToken(){
    try{var b=localStorage.getItem(CHAVE),t=b?JSON.parse(b):null;if(t&&t.currentSession)t=t.currentSession;return t&&(t.refresh_token||t.access_token)?t:null;}catch(e){return null;}
  }
  function sessaoConfiavel(){
    var t=lerToken();if(!t)return false;
    try{
      if(!((t.expires_at||0)*1000>Date.now()+30000))return false;
      var m=JSON.parse(localStorage.getItem(MARCA_OK)||'null'),u=t.user&&t.user.id;
      if(!m||!u||m.u!==u||!(m.ate>Date.now()))return false;
      // parado há mais de 25 min: confere antes (as regras de inatividade podem ter vencido o login)
      var ult=parseInt(localStorage.getItem('saga-ultima-atividade')||'0',10);
      if(ult&&Date.now()-ult>25*60000)return false;
      return true;
    }catch(e){return false;}
  }
  // 24/11 (Dr. Victor: "ao mudar de uma tela para outra, às vezes a tela INTEIRA fica escura e depois carrega; quero que
  // só o conteúdo saia e entre, e NÃO o menu lateral nem a barra de cima"). Causa medida: quando a marca da sessão
  // vence no meio do trabalho (ex.: o banco demorou ou deu erro e a marca ficou só 10 min; a chave de acesso perto de
  // vencer), a tela nova ficava inteira coberta até o servidor responder (1 a 3 s com o banco ocupado). CONTINUIDADE:
  // a MESMA pessoa, neste navegador, com a sessão conferida pelo servidor há menos de 12 h, antes do corte das 20h de
  // quem tem corte e com uso nos últimos 25 min: o menu e a barra de cima aparecem na hora (sem números, foto nem nome:
  // html.saga-conferindo) e só o CONTEÚDO espera a conferência. Fora disso (outro usuário, login de ontem, depois do
  // corte, parado há muito tempo) continua tudo coberto como antes (regra "Login sem resquício", 19/11).
  function corteMaceio(desde){var d=new Date(desde),c=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),23,0,0);return c<=desde?c+86400000:c;}
  function continuidade(){
    var t=lerToken();if(!t||!t.refresh_token)return false;
    try{
      var m=JSON.parse(localStorage.getItem(MARCA_OK)||'null'),u=t.user&&t.user.id,agora=Date.now();
      if(!m||!u||m.u!==u||!m.em||agora-m.em>12*3600000||agora<m.em-60000)return false;
      // corte das 20h: o que o servidor mandou; sem ele (resposta com erro), 20h de Maceió, salvo quem é isento
      var corte=m.corte||(m.semCorte?0:corteMaceio(m.em));
      if(corte&&agora>=corte)return false;
      var ult=parseInt(localStorage.getItem('saga-ultima-atividade')||'0',10);
      return !!ult&&agora-ult<=25*60000;
    }catch(e){return false;}
  }
  window.sagaSessaoContinua=continuidade;
  var temSessao=!!lerToken();
  var sessaoOk=temSessao&&sessaoConfiavel();
  var continua=!sessaoOk&&temSessao&&continuidade();
  if(!temSessao){try{localStorage.removeItem(MARCA_OK);}catch(e){}}
  window.sagaSessaoConfiavel=sessaoConfiavel;

  var estilo=document.createElement('style');
  estilo.id='sagaGuardEstilo';
  estilo.textContent=
    // Ate o login ser confirmado e os menus montados, nada aparece
    'html.saga-entrando body{opacity:0 !important;}'+
    // Espaco da barra de rolagem sempre reservado: o menu superior nao pula entre telas
    'html{scrollbar-gutter:stable;}'+
    // Menus superior e lateral ficam parados; so o conteudo da tela faz a transicao.
    // O conteudo so aparece quando a tela terminou de buscar os dados (nada pela metade).
    'html.saga-carregando .saga-conteudo{opacity:0 !important;}'+
    // 24/11: conferindo o login com o menu à vista (continuidade): conteúdo, números, foto e nome só depois de conferir
    'html.saga-conferindo .saga-conteudo{opacity:0 !important;}'+
    'html.saga-conferindo #sidebarSaga [id^="navBadge"],html.saga-conferindo #sidebarSaga .nav-badge-chat,html.saga-conferindo #sidebarSaga .nav-badge-dia,html.saga-conferindo #sidebarSaga .nav-badge-mencao,'+
    'html.saga-conferindo #avatarTop,html.saga-conferindo #notifCount,html.saga-conferindo #onlineText,html.saga-conferindo #crestGold{visibility:hidden !important;}'+
    // Fio fino de carregamento sob o menu superior, so se a espera passar de um instante
    '#sagaCarregando{position:fixed;left:0;right:0;height:2px;z-index:1400;pointer-events:none;overflow:hidden;opacity:0;transition:opacity .2s ease;}'+
    '#sagaCarregando.ativo{opacity:1;}'+
    '#sagaCarregando::after{content:"";position:absolute;top:0;bottom:0;width:38%;left:-38%;border-radius:2px;background:linear-gradient(90deg,transparent,var(--saga-fio,var(--gold,#c9a96e)),transparent);box-shadow:0 0 8px var(--saga-fio-brilho,transparent);animation:sagaFio 1s ease-in-out infinite;}'+
    // Azul escuro: o destaque azul some no fundo azul; o fio fica claro, com um leve brilho
    'html:not([data-cor="grafite"]) body[data-theme="dark"] #sagaCarregando{--saga-fio:#dce8ff;--saga-fio-brilho:rgba(150,190,255,.55);}'+
    '@keyframes sagaFio{to{left:100%;}}'+
    // Todas as telas com o menu padrao: mesmo fundo (sem quadriculado nem brilhos proprios)
    // e mesma barra de rolagem, para nada mudar de lugar ou de cor na troca de tela
    'html.saga-padrao body{background:linear-gradient(160deg,var(--navy-1),var(--navy-2) 50%,var(--navy-3)) fixed !important;}'+
    'html.saga-padrao body::before,html.saga-padrao body::after{content:none !important;display:none !important;}'+
    'html.saga-padrao ::-webkit-scrollbar{width:8px;height:8px;}'+
    'html.saga-padrao ::-webkit-scrollbar-track{background:transparent;}'+
    'html.saga-padrao ::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--gold) 32%,transparent);border-radius:8px;}'+
    // Troca de tela sem piscar: o navegador mantem a tela anterior ate a nova ter os menus prontos
    '@view-transition{navigation:auto;}'+
    '::view-transition-group(root){animation-duration:.12s;}'+
    // Menus: a imagem da tela anterior fica parada ate a tela nova ter desenhado os dela (nada pisca)
    '@media(min-width:761px){#sidebarSaga{view-transition-name:saga-lateral;}#topbarSaga{view-transition-name:saga-topo;}}'+
    '@keyframes sagaMenuVelho{0%,99%{opacity:1;}100%{opacity:0;}}@keyframes sagaMenuNovo{0%,99%{opacity:0;}100%{opacity:1;}}'+
    '::view-transition-group(saga-topo){animation:none;}'+
    // Menu lateral (08/11): se a largura muda entre as telas (aberto pelo mouse -> recolhido), a imagem antiga
    // não é espremida (ficava "pequenininha"): fica no tamanho real, cortada, e a largura desliza suave
    '::view-transition-group(saga-lateral){overflow:clip;animation-duration:.3s;animation-timing-function:cubic-bezier(.22,.78,.25,1);}'+
    '::view-transition-image-pair(saga-lateral){overflow:clip;}'+
    '::view-transition-old(saga-lateral),::view-transition-new(saga-lateral){inline-size:auto;block-size:100%;object-fit:none;object-position:left top;}'+
    'html.saga-sem-movimento::view-transition-group(saga-lateral){animation:none;}'+
    '::view-transition-old(saga-lateral),::view-transition-old(saga-topo){animation:sagaMenuVelho .35s linear both;mix-blend-mode:normal;}'+
    '::view-transition-new(saga-lateral),::view-transition-new(saga-topo){animation:sagaMenuNovo .35s linear both;mix-blend-mode:normal;}'+
    '#sidebarSaga,#topbarSaga{font-family:Montserrat,Arial,sans-serif;}'+
    // Enquanto a tela monta, os menus nao animam nada (evita a tremida do menu lateral)
    'html.saga-fixando #sidebarSaga,html.saga-fixando #sidebarSaga *,html.saga-fixando #topbarSaga,html.saga-fixando #topbarSaga *{transition:none !important;animation:none !important;}'+
    (aoLado?'html.saga-ao-lado #topbarSaga,html.saga-ao-lado #sidebarSaga,html.saga-ao-lado .page-toolbar,html.saga-ao-lado #prototypeNav,html.saga-ao-lado #overlay{display:none !important;}'+
      'html.saga-ao-lado .app{display:block !important;}html.saga-ao-lado .conteudo{padding:12px 14px 40px !important;}':'');
  (document.head||html).appendChild(estilo);
  html.classList.add('saga-entrando','saga-carregando','saga-fixando');
  if(continua)html.classList.add('saga-conferindo');

  if(!temSessao){
    location.replace(LOGIN);
    return;
  }

  // Aviso discreto enquanto confere (só aparece se demorar): fora do body (que está escondido), sem nada do sistema
  var portao=null,portaoTimer=null,portaoInicio=Date.now(),portaoErro='';
  function textoPortao(){
    var seg=(Date.now()-portaoInicio)/1000;
    if(navigator.onLine===false)return ['Este computador está sem internet.','Assim que a internet voltar, o SAGA confere o seu login e abre sozinho.',true];
    if(portaoErro)return ['Não consegui falar com o servidor do SAGA.','Motivo: '+portaoErro+'. Tentando de novo a cada 5 segundos.',true];
    if(seg>6)return ['Ainda conferindo o seu login…','A internet pode estar lenta. O SAGA continua tentando.',true];
    return ['Conferindo o seu login…','',false];
  }
  function pintarPortao(){
    if(!portao)return;var t=textoPortao();
    portao.querySelector('b').textContent=t[0];portao.querySelector('span').textContent=t[1];
    portao.querySelector('a').style.display=t[2]?'':'none';
  }
  function abrirPortao(){
    if(sessaoOk||portao)return;
    var escuro=tema!=='light';
    portao=document.createElement('div');portao.id='sagaPortao';portao.setAttribute('role','status');portao.setAttribute('aria-live','polite');
    portao.style.cssText='position:fixed;inset:0;z-index:2147483001;display:flex;align-items:center;justify-content:center;padding:24px 16px;font-family:Montserrat,Arial,sans-serif;text-align:center;color:'+(escuro?'#dfe6f2':'#1c2a3f')+';opacity:0;transition:opacity .32s cubic-bezier(.22,.78,.25,1)';
    portao.innerHTML='<div style="max-width:360px;display:flex;flex-direction:column;align-items:center;gap:10px">'+
      '<div style="width:120px;height:2px;border-radius:2px;overflow:hidden;background:'+(escuro?'rgba(255,255,255,.12)':'rgba(0,0,0,.08)')+'"><i style="display:block;width:40%;height:100%;background:currentColor;opacity:.6;animation:sagaFio 1.1s ease-in-out infinite;position:relative;left:-40%"></i></div>'+
      '<b style="font-weight:500;font-size:14px"></b><span style="font-size:12.5px;opacity:.75;line-height:1.5"></span>'+
      '<a href="'+LOGIN+'" style="font-size:12.5px;color:inherit;opacity:.85">Ir para a tela de entrada</a></div>';
    (document.body?document.documentElement:document.documentElement).appendChild(portao);
    pintarPortao();
    requestAnimationFrame(function(){if(portao)portao.style.opacity='1';});
    portaoTimer=setInterval(pintarPortao,1000);
  }
  function fecharPortao(){
    clearTimeout(portaoEspera);clearInterval(portaoTimer);
    if(!portao)return;var p=portao;portao=null;p.style.opacity='0';setTimeout(function(){p.remove();},reduzAgora()?0:320);
  }
  function reduzAgora(){try{return localStorage.getItem('saga-movimento')==='reduzido';}catch(e){return false;}}
  // continuidade: o menu já está à vista (com o fio de carregamento); o aviso "Conferindo o seu login…", que cobre
  // tudo, só com erro de internet (saga-sessao-rede) ou se passar de 15 s
  var portaoEspera=sessaoOk?0:setTimeout(abrirPortao,continua?15000:700);
  if(continua)setTimeout(function(){if(!sessaoOk&&continua&&typeof mostrarFio==='function')mostrarFio();},260);
  window.addEventListener('online',pintarPortao);window.addEventListener('offline',pintarPortao);
  document.addEventListener('saga-sessao-rede',function(ev){portaoErro=(ev.detail&&ev.detail.erro)||'sem resposta do servidor';abrirPortao();pintarPortao();});

  // Menus aparecem so com as letras ja carregadas (sem trocar de fonte na frente do usuario)
  var molduraPedida=false,molduraEsperando=false,mostrarEsperando=false;
  function mostrarMoldura(){
    // 19/11: sessão ainda não conferida: nada aparece (nem o menu); fica anotado para depois
    if(!sessaoOk&&!continua){molduraEsperando=true;return;}
    if(molduraPedida)return;molduraPedida=true;
    // Os menus aparecem na hora, junto com a primeira imagem da tela (esperar as letras deixava tudo apagado por instantes)
    html.classList.remove('saga-entrando');
  }
  // saga_ui.js conferiu a sessão no servidor: libera o que estava esperando, com o movimento de sempre
  document.addEventListener('saga-sessao-ok',function(){
    if(sessaoOk)return;sessaoOk=true;portaoErro='';fecharPortao();
    if(continua){continua=false;html.classList.remove('saga-conferindo');
      // tela que já estava montada (volta pela seta): o conteúdo entra suave, nunca de uma vez
      if(jaMostrou&&!reduzAgora())document.querySelectorAll('.saga-conteudo').forEach(function(el){try{el.animate([{opacity:0},{opacity:1}],{duration:260,easing:'cubic-bezier(.22,.78,.25,1)'});}catch(e){}});}
    if(molduraEsperando||mostrarEsperando)mostrarMoldura();
    if(mostrarEsperando&&typeof mostrar==='function')mostrar();
  });
  // Telas antigas sem o menu padrao (data-simples): sem sessão confiável, passam pelo login (ele devolve para o Ponto)
  if(document.currentScript&&document.currentScript.dataset.simples){
    if(!sessaoOk){location.replace(LOGIN);return;}
    html.classList.remove('saga-carregando','saga-fixando');
    document.addEventListener('DOMContentLoaded',mostrarMoldura);
    return;
  }
  var reduz=!!(window.matchMedia&&(window.sagaMq?sagaMq():{matches:false,addEventListener:function(){}}).matches);
  // A chave "Efeitos de movimento" vale na hora: as Configurações avisam a troca e as animações por script obedecem
  document.addEventListener('saga-movimento-mudou',function(){try{reduz=window.sagaMq().matches;}catch(e){}});

  // Conta as buscas ao banco em andamento: a tela so aparece quando todas terminam
  var pendentes=0,ultimaBusca=0;
  if(window.fetch){
    var fetchOriginal=window.fetch;
    // 09/11: ao voltar de página (botão do mouse ou seta do navegador) o Chrome devolvia respostas ANTIGAS do banco
    // guardadas na memória dele (ex.: o perfil com a cor de antes da troca: o tema salvo como Grafite voltava para o Azul).
    // Toda busca ao banco (Supabase) vai sempre ao servidor e a resposta não fica guardada no computador.
    var BANCO=/^https:\/\/[a-z0-9-]+\.supabase\.co\//i;
    window.fetch=function(entrada,opcoes){
      pendentes++;ultimaBusca=Date.now();
      function fim(){pendentes=Math.max(0,pendentes-1);ultimaBusca=Date.now();}
      var args=arguments;
      try{
        var url=typeof entrada==='string'?entrada:(entrada&&entrada.url)||String(entrada||'');
        if(BANCO.test(url)&&!(opcoes&&opcoes.cache))args=[entrada,Object.assign({},opcoes||{},{cache:'no-store'})];
      }catch(e){}
      try{return fetchOriginal.apply(this,args).then(function(r){fim();return r;},function(e){fim();throw e;});}
      catch(e){fim();throw e;}
    };
  }

  // Blocos que entram em cascata: os filhos visiveis do conteudo (um nivel a mais nos blocos grandes)
  function visivel(el){
    if(/^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(el.tagName))return false;
    var cs=getComputedStyle(el);
    if(cs.display==='none'||cs.visibility==='hidden'||cs.position==='fixed')return false;
    var r=el.getBoundingClientRect();return r.width>0&&r.height>0;
  }
  function filhosVisiveis(el){return Array.prototype.filter.call(el.children,visivel);}
  // Grupo de cartoes lado a lado (grade ou linha): cada cartao entra na sua vez
  function ehGrupoDeCartoes(el){
    var cs=getComputedStyle(el),f=filhosVisiveis(el);
    if(f.length<2||f.length>12)return null;
    if(!/grid|flex/.test(cs.display))return null;
    if(/flex/.test(cs.display)&&/column/.test(cs.flexDirection))return null;
    // so cartoes de verdade (nao botoes pequenos de uma barra)
    var grandes=f.filter(function(x){var r=x.getBoundingClientRect();return r.height>=56&&r.width>=110;});
    return grandes.length>=2?f:null;
  }
  function blocosCascata(){
    var itens=[],altura=window.innerHeight||800;
    function juntar(el,nivel){
      var r=el.getBoundingClientRect();
      if(r.top>altura)return; // abaixo da dobra: aparece junto com o ultimo
      var cartoes=ehGrupoDeCartoes(el);
      if(cartoes){cartoes.forEach(function(x){itens.push(x);});return;}
      var filhos=nivel<2&&r.height>altura*0.45?filhosVisiveis(el):[];
      if(filhos.length>1){filhos.forEach(function(x){juntar(x,nivel+1);});return;}
      itens.push(el);
    }
    Array.prototype.forEach.call(document.querySelectorAll('.saga-conteudo'),function(c){
      var nivel=filhosVisiveis(c);
      while(nivel.length===1&&nivel[0].children.length)nivel=filhosVisiveis(nivel[0]);
      if(!nivel.length)nivel=[c];
      nivel.forEach(function(el){juntar(el,0);});
    });
    return itens.slice(0,24);
  }
  // Mola: passa um pouquinho do ponto e assenta (como no iPhone)
  var MOLA='cubic-bezier(.34,1.45,.64,1)';
  function cascata(itens,entrada){
    var max=entrada?9:6,passo=entrada?28:14,dur=entrada?360:110,total=0;
    itens.forEach(function(el,i){
      if(!el.animate)return;
      var atraso=Math.min(i,max)*passo;total=Math.max(total,atraso+dur);
      el.animate(entrada
        ?[{opacity:0,transform:'translateY(10px) scale(.93)'},{opacity:1,offset:.6},{opacity:1,transform:'none'}]
        :[{opacity:1,transform:'none'},{opacity:0,transform:'scale(.97)'}],
        {duration:dur,delay:atraso,easing:entrada?MOLA:'ease-in',fill:entrada?'backwards':'forwards'});
      if(entrada)animarDetalhes(el,atraso+80);
    });
    return total;
  }
  // Numeros sobem contando e barras dos graficos crescem, cada um no tempo do seu cartao
  var RE_NUM=/^(\D{0,4}?)(-?)(\d{1,3}(?:\.\d{3})+|\d+)(,\d+)?(\s?(?:%|h|min|dias?)?)$/;
  function animarDetalhes(raiz,atraso){
    var andou=0;
    raiz.querySelectorAll('*').forEach(function(el){
      if(andou>40)return;
      // numero grande sozinho no elemento
      if(!el.children.length){
        var t=(el.textContent||'').trim(),m=RE_NUM.exec(t);
        if(m&&parseFloat(getComputedStyle(el).fontSize)>=19){contar(el,m,atraso);andou++;}
        return;
      }
    });
    raiz.querySelectorAll('[style*="width"],[style*="height"],circle[stroke-dasharray],circle[style*="dash"]').forEach(function(el){
      if(andou>60||!el.animate)return;andou++;
      if(el.tagName.toLowerCase()==='circle'){
        var tot=parseFloat(getComputedStyle(el).strokeDasharray)||0,fim=getComputedStyle(el).strokeDashoffset;
        if(tot>0)el.animate([{strokeDashoffset:String(tot)},{strokeDashoffset:fim}],{duration:900,delay:atraso,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
        return;
      }
      var st=el.getAttribute('style')||'',r=el.getBoundingClientRect();
      if(/(^|;)\s*width\s*:\s*[\d.]+%/.test(st)&&r.height>0&&r.height<=18&&r.width>0)
        el.animate([{transform:'scaleX(0)',transformOrigin:'left center'},{transform:'scaleX(1)',transformOrigin:'left center'}],{duration:800,delay:atraso,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
      else if(/(^|;)\s*height\s*:\s*[\d.]+%/.test(st)&&r.width>0&&r.width<=48&&r.height>0)
        el.animate([{transform:'scaleY(0)',transformOrigin:'center bottom'},{transform:'scaleY(1)',transformOrigin:'center bottom'}],{duration:800,delay:atraso,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
    });
  }
  function contar(el,m,atraso){
    var pre=m[1],neg=m[2],inteiro=m[3].replace(/\./g,''),dec=m[4]?m[4].slice(1):'',suf=m[5]||'';
    var alvo=parseFloat(inteiro+(dec?'.'+dec:''));
    if(!(alvo>0))return;
    var casas=dec.length,milhar=m[3].indexOf('.')>=0||alvo>=1000,dur=Math.min(1100,600+Math.log10(alvo+1)*120);
    function fmt(v){
      var p=v.toFixed(casas).split('.'),i=p[0];
      if(milhar)i=i.replace(/\B(?=(\d{3})+(?!\d))/g,'.');
      return pre+neg+i+(casas?','+p[1]:'')+suf;
    }
    var original=el.textContent,ultimo=fmt(0),ini=null;
    el.textContent=ultimo;
    setTimeout(function(){
      function passo(ts){
        if(el.textContent!==ultimo)return; // a tela mudou o valor: para de contar
        if(ini===null)ini=ts;
        var k=Math.min(1,(ts-ini)/dur),e=1-Math.pow(1-k,3);
        ultimo=k<1?fmt(alvo*e):original;el.textContent=ultimo;
        if(k<1)requestAnimationFrame(passo);
      }
      requestAnimationFrame(passo);
    },atraso);
  }

  // Abas e botoes de escolha: o destaque desliza do botao antigo para o novo (como no iPhone)
  var ATIVO=/(^|\s)(active|ativo|ativa|selected|selecionado|selecionada)(\s|$)/;
  function botaoDeGrupo(el){
    if(!el||el.nodeType!==1||!el.parentElement)return false;
    if(el.closest('#sidebarSaga,#topbarSaga,.modal-overlay:not(.open),.leaflet-container'))return false;
    var r=el.getBoundingClientRect();
    return r.height>0&&r.height<=60&&r.width<=360&&(el.tagName==='BUTTON'||el.getAttribute('role')==='tab'||getComputedStyle(el).cursor==='pointer');
  }
  var ultimoAtivo=new WeakMap(),ultimaTrocaGrupo=0;
  // (08/11) Grupos redesenhados do zero (ex.: barra da planilha, que refaz o HTML a cada clique) perdiam a memória e
  // o destaque trocava seco. Agora o grupo também é lembrado por um "nome" (rótulo + classe + id do bloco onde está).
  var ultimoPorNome=new Map();
  function nomeGrupo(grupo){var dono=grupo.parentElement&&grupo.parentElement.closest('[id]');return (grupo.getAttribute('aria-label')||'')+'|'+(typeof grupo.className==='string'?grupo.className:'')+'|'+(dono?dono.id:'')+'|'+Array.prototype.filter.call(grupo.children,function(x){return x.getAttribute('aria-hidden')!=='true';}).length;}
  function lembrar(grupo,ativo){
    var g=grupo.getBoundingClientRect(),r=ativo.getBoundingClientRect();
    var m={el:ativo,txt:ativo.textContent,grupo:grupo,x:r.left-g.left+grupo.scrollLeft,y:r.top-g.top+grupo.scrollTop,w:r.width,h:r.height};
    ultimoAtivo.set(grupo,m);ultimoPorNome.set(nomeGrupo(grupo),m);
  }
  function deslizar(grupo,de,para){
    if(reduz||!grupo.animate)return;
    // Le a cor final do botao (sem a transicao propria dele, que ainda estaria no meio do caminho)
    var transAntes=[para.style.getPropertyValue('transition'),para.style.getPropertyPriority('transition')];
    para.style.setProperty('transition','none','important');
    var cs=getComputedStyle(para),fundo=cs.backgroundImage!=='none'?cs.backgroundImage:'',cor=cs.backgroundColor;
    var raio=cs.borderRadius,sombra=cs.boxShadow;
    if(!fundo&&(!cor||/rgba\(0, 0, 0, 0\)|transparent/.test(cor))){ // ativo sem fundo: nada a deslizar
      if(transAntes[0])para.style.setProperty('transition',transAntes[0],transAntes[1]);else para.style.removeProperty('transition');
      return;
    }
    var g=grupo.getBoundingClientRect(),r=para.getBoundingClientRect();
    var fim={x:r.left-g.left+grupo.scrollLeft,y:r.top-g.top+grupo.scrollTop,w:r.width,h:r.height};
    if((Math.abs(fim.x-de.x)<2&&Math.abs(fim.y-de.y)<2)||Math.abs(fim.y-de.y)>de.h*1.5){ // mesmo lugar ou outra linha: sem deslizar
      if(transAntes[0])para.style.setProperty('transition',transAntes[0],transAntes[1]);else para.style.removeProperty('transition');
      return;
    }
    if(getComputedStyle(grupo).position==='static')grupo.style.position='relative';
    grupo.style.isolation='isolate';
    var fantasma=document.createElement('div');
    fantasma.setAttribute('aria-hidden','true');
    fantasma.style.cssText='position:absolute;z-index:-1;pointer-events:none;margin:0;left:0;top:0;'+
      'border-radius:'+raio+';box-shadow:'+sombra+';background-color:'+cor+';'+(fundo?'background-image:'+fundo+';':'');
    grupo.appendChild(fantasma);
    // (08/11) os outros botões do grupo apagam o destaque na hora: a transição deles deixava, por um instante, dois destaques na tela
    var irmaos=Array.prototype.filter.call(grupo.children,function(x){return x!==para&&x!==fantasma&&x.style;});
    var transIrmaos=irmaos.map(function(x){var t=[x.style.getPropertyValue('transition'),x.style.getPropertyPriority('transition')];x.style.setProperty('transition','none','important');return t;});
    var props=['background-color','background-image','box-shadow','border-color','transition'],antes={};
    props.forEach(function(p){antes[p]=[para.style.getPropertyValue(p),para.style.getPropertyPriority(p)];});
    antes.transition=transAntes;
    para.style.setProperty('background-color','transparent','important');
    para.style.setProperty('background-image','none','important');
    para.style.setProperty('box-shadow','none','important');
    para.style.setProperty('border-color','transparent','important');
    para.style.setProperty('transition','color .2s ease','important');
    // (08/11) só posição e escala (o navegador desenha à parte): animar largura travava quando a tela estava
    // ocupada montando a planilha no mesmo instante. Curva do sistema, sem "quique".
    fantasma.style.width=fim.w+'px';fantasma.style.height=fim.h+'px';fantasma.style.transformOrigin='0 0';fantasma.style.willChange='transform';
    var anim=fantasma.animate([
      {transform:'translate('+de.x+'px,'+de.y+'px) scale('+(de.w/fim.w)+','+(de.h/fim.h)+')'},
      {transform:'translate('+fim.x+'px,'+fim.y+'px) scale(1,1)'}
    ],{duration:340,easing:'cubic-bezier(.22,.78,.25,1)',fill:'forwards'});
    function volta(p){if(antes[p][0])para.style.setProperty(p,antes[p][0],antes[p][1]);else para.style.removeProperty(p);}
    function pronto(){
      // devolve a cor do botao ainda sem transicao (para nao piscar) e so depois a transicao dele
      props.forEach(function(p){if(p!=='transition')volta(p);});
      void para.offsetWidth;
      fantasma.remove();
      requestAnimationFrame(function(){volta('transition');irmaos.forEach(function(x,i){if(transIrmaos[i][0])x.style.setProperty('transition',transIrmaos[i][0],transIrmaos[i][1]);else x.style.removeProperty('transition');});});
    }
    anim.onfinish=pronto;anim.oncancel=pronto;
  }
  function conferirGrupos(){
    document.querySelectorAll('.active,.ativo,.ativa,.selected,.selecionado,.selecionada').forEach(function(el){try{
      if(typeof el.className!=='string'||!botaoDeGrupo(el))return;
      var grupo=el.parentElement,irmaos=Array.prototype.filter.call(grupo.children,function(x){return x!==el&&x.tagName===el.tagName;});
      if(!irmaos.length)return;
      var antes=ultimoAtivo.get(grupo);
      if(!antes){var pn=ultimoPorNome.get(nomeGrupo(grupo));if(pn&&!pn.grupo.isConnected)antes=pn;}
      // (11/11) Janela que está abrindo agora (ex.: abrir outra sugestão): o destaque já nasce no lugar certo,
      // sem deslizar do que estava marcado na janela anterior (dentro da janela que abria, parecia tremer)
      if(antes){var jan=grupo.closest('[role="dialog"],.mo,.modal-overlay');if(jan&&visivelAntes.get(jan)===false)antes=null;}
      // O destaque mudou de botao (troca de classe ou botoes redesenhados): desliza do antigo para o novo
      if(antes&&antes.el!==el&&!(antes.el.isConnected&&ATIVO.test(antes.el.className))&&!(!antes.el.isConnected&&antes.txt===el.textContent)){ultimaTrocaGrupo=Date.now();deslizar(grupo,antes,el);}
      lembrar(grupo,el);
    }catch(e){if(window.SAGA_DEBUG)console.warn('[saga] abas',e);}});
  }
  // Janelas que aparecem (online agora, notificacoes, cadastros, menus suspensos, avisos): surgem suaves, na curva do sistema
  var visivelAntes=new WeakMap();
  // (09/11) data-saga-movimento-proprio: a camada cuida do próprio movimento (ex.: tarefa embutida na ficha);
  // o saga_guard não anima nem faz a cópia que some por cima (fazia o fundo "voltar" e piscar ao fechar)
  function ehJanela(el){
    if(!el||el.nodeType!==1||el.id==='sagaCarregando'||el.getAttribute('aria-hidden')==='true'||el.closest('[data-saga-movimento-proprio]'))return false;
    if(/^(SCRIPT|STYLE|LINK|svg|path|INPUT|SELECT|OPTION|TEXTAREA|IMG|BR)$/i.test(el.tagName))return false;
    if(el.closest('#sidebarSaga,.leaflet-container'))return false;
    var cs=getComputedStyle(el),p=cs.position;
    // absoluto so conta se estiver por cima do resto (menus e popovers), nao blocos posicionados da pagina
    return p==='fixed'||(p==='absolute'&&(parseInt(cs.zIndex,10)||0)>=10);
  }
  function estaVisivel(el){
    var cs=getComputedStyle(el);
    if(cs.display==='none'||cs.visibility==='hidden'||parseFloat(cs.opacity)<0.05)return false;
    var r=el.getBoundingClientRect();
    return r.width>=60&&r.height>=36&&r.bottom>0&&r.top<innerHeight;
  }
  var displayAberto=new WeakMap();
  // 01/01/2027 (Dr. Victor: "Minhas Tarefas e Intimações lentas com muitos cartões"): antes lia o estilo de TODO elemento
  // da página (querySelectorAll('body *')), inclusive o miolo dos cartões com content-visibility, e obrigava o navegador a
  // calcular o que ele ia pular (~50 mil pedaços em Minhas Tarefas). Agora percorre a árvore como o varrer() da "Janela
  // aberta": pula as mesmas tags de antes e NÃO entra num bloco com content-visibility (ele contém o que tem dentro: uma
  // camada fixa lá dentro não cobre a tela). O bloco em si continua sendo conferido.
  var NAO_JANELA=/^(SCRIPT|STYLE|LINK|svg|path|INPUT|SELECT|OPTION|TEXTAREA|IMG|BR)$/i;
  function registrarJanelas(){
    if(!document.body)return;
    var w=document.createTreeWalker(document.body,1,{acceptNode:function(el){
      if(NAO_JANELA.test(el.tagName))return 3;
      if(ehJanela(el)){var v=estaVisivel(el);visivelAntes.set(el,v);if(v)displayAberto.set(el,getComputedStyle(el).display);}
      try{var cv=getComputedStyle(el).contentVisibility;if(cv==='auto'||cv==='hidden')return 2;}catch(e){}
      return 3;}});
    while(w.nextNode()){}
  }
  // Ao fechar: uma copia da janela, no mesmo lugar, encolhe e some (a janela de verdade ja fechou)
  function fecharJanela(el){
    if(reduz||!el.parentNode)return;
    var disp=displayAberto.get(el)||'block';
    var antes=[el.style.getPropertyValue('display'),el.style.getPropertyPriority('display')];
    el.style.setProperty('display',disp,'important');
    var r=el.getBoundingClientRect(),copia=null;
    if(r.width>=60&&r.height>=36)copia=el.cloneNode(true);
    if(antes[0])el.style.setProperty('display',antes[0],antes[1]);else el.style.removeProperty('display');
    if(!copia||!copia.animate)return;
    copia.removeAttribute('id');copia.querySelectorAll('[id]').forEach(function(n){n.removeAttribute('id');});
    copia.setAttribute('aria-hidden','true');
    copia.style.setProperty('display',disp,'important');
    copia.style.setProperty('pointer-events','none','important');
    el.parentNode.insertBefore(copia,el.nextSibling);
    var telaToda=r.width>=innerWidth*0.9&&r.height>=innerHeight*0.85,anim;
    if(telaToda){
      anim=copia.animate([{opacity:1},{opacity:0}],{duration:200,easing:'ease-in',fill:'forwards'});
      var maior=null,area=0;
      Array.prototype.forEach.call(copia.children,function(c){var b=c.getBoundingClientRect(),a=b.width*b.height;if(a>area&&a<r.width*r.height*0.98){area=a;maior=c;}});
      if(maior){var bm=getComputedStyle(maior).transform;bm=bm==='none'?'':bm+' ';
        maior.animate([{transform:bm+'scale(1)'},{transform:bm+'translateY(10px) scale(.95)'}],{duration:200,easing:'ease-in',fill:'forwards'});}
    }else{
      var base=getComputedStyle(copia).transform;base=base==='none'?'':base+' ';
      var origem=(r.left+r.width/2>innerWidth/2?'top right':'top left');
      if(r.top>innerHeight*0.6)origem=origem.replace('top','bottom');
      anim=copia.animate([{opacity:1,transform:base+'scale(1)',transformOrigin:origem},{opacity:0,transform:base+'scale(.92)',transformOrigin:origem}],{duration:170,easing:'ease-in',fill:'forwards'});
    }
    anim.onfinish=function(){copia.remove();};
    setTimeout(function(){if(copia.isConnected)copia.remove();},600);
  }
  // Chamado na hora da mudanca (antes de a tela ser desenhada), para a janela nao sumir de uma vez
  // (11/11, Dr. Victor) Janela que faz o PRÓPRIO movimento pela transição do CSS (opacidade que vai de 0 a 1 e volta):
  // o saga_guard não anima por cima. Antes, ao fechar, a janela ainda estava opaca no primeiro quadro e contava como
  // "abrindo": o saga_guard tocava o movimento de ABRIR e ela fechava, abria de novo e fechava (Sugestões, Pedidos de busca...).
  // Ao abrir, se o primeiro quadro já tinha um pouco de opacidade, entravam os dois movimentos juntos (tremia).
  // Devolve null (sem transição própria em andamento) ou se a janela vai TERMINAR visível (true) ou fechada (false).
  function movimentoProprio(el){
    if(!el.getAnimations||typeof CSSTransition==='undefined')return null;
    var fim=null;
    el.getAnimations().forEach(function(a){
      if(!(a instanceof CSSTransition)||a.playState!=='running'||a.transitionProperty!=='opacity')return;
      try{var k=a.effect.getKeyframes(),ult=k[k.length-1];if(ult&&ult.opacity!==undefined&&ult.opacity!=='')fim=parseFloat(ult.opacity)>=0.05;}catch(e){}
    });
    if(fim===true){var cs=getComputedStyle(el);if(cs.display==='none')fim=false;}
    return fim;
  }
  function verFechamentos(lista){
    lista.forEach(function(m){
      if(m.type!=='attributes')return;
      var el=m.target;
      if(visivelAntes.get(el)!==true||!ehJanela(el))return;
      try{
        var mp=movimentoProprio(el);
        if(mp!==null){visivelAntes.set(el,mp);return;} // o próprio CSS da janela faz a saída suave
        if(!estaVisivel(el)){visivelAntes.set(el,false);fecharJanela(el);}
      }catch(e){}
    });
  }
  // Janelas (09/11, Dr. Victor): abrem na curva do sistema, sem a mola que passava do ponto e voltava
  var CURVA_JANELA='cubic-bezier(.22,.78,.25,1)';
  function animarJanela(el){
    if(reduz||!el.animate)return;
    var r=el.getBoundingClientRect(),base=getComputedStyle(el).transform;base=base==='none'?'':base+' ';
    var telaToda=r.width>=innerWidth*0.9&&r.height>=innerHeight*0.85;
    if(telaToda){
      // fundo escurece suave e a janela de dentro cresce suave (sem passar do ponto)
      el.animate([{opacity:0},{opacity:1}],{duration:180,easing:'ease-out'});
      var maior=null,area=0;
      Array.prototype.forEach.call(el.children,function(c){var b=c.getBoundingClientRect(),a=b.width*b.height;if(a>area&&a<r.width*r.height*0.98){area=a;maior=c;}});
      if(maior){var bm=getComputedStyle(maior).transform;bm=bm==='none'?'':bm+' ';
        maior.animate([{opacity:0,transform:bm+'translateY(16px) scale(.94)'},{opacity:1,offset:.5},{opacity:1,transform:bm+'translateY(0) scale(1)'}],{duration:340,easing:CURVA_JANELA});}
      return;
    }
    var origem=(r.left+r.width/2>innerWidth/2?'top right':'top left');
    if(r.top>innerHeight*0.6)origem=origem.replace('top','bottom');
    el.animate([{opacity:0,transform:base+'scale(.9)',transformOrigin:origem},{opacity:1,offset:.45,transformOrigin:origem},{opacity:1,transform:base+'scale(1)',transformOrigin:origem}],{duration:300,easing:CURVA_JANELA});
  }
  var paraConferir=new Set();
  // paraConteudo: só o que de fato APARECEU (conteúdo novo desenhado, ou bloco que estava escondido e foi mostrado).
  // Mudança de classe/estilo num bloco que já estava na tela não conta (clicar em "Filtrar" fazia o Kanban inteiro tremer).
  var paraConteudo=new Set();
  var CLASSE_MOSTRA=/(^|\s)(ativo|ativa|active|aberto|aberta|open|visivel|show)(\s|$)/;
  function anotarMudancas(lista){
    lista.forEach(function(m){
      if(m.type==='attributes'){
        paraConferir.add(m.target);
        var o=m.oldValue||'',t=m.target,apareceu=false;
        if(m.attributeName==='style')apareceu=/display\s*:\s*none/.test(o)&&!/display\s*:\s*none/.test(t.getAttribute('style')||'');
        else if(m.attributeName==='hidden')apareceu=m.oldValue!==null&&!t.hasAttribute('hidden');
        else if(m.attributeName==='class')apareceu=!CLASSE_MOSTRA.test(o)&&CLASSE_MOSTRA.test(typeof t.className==='string'?t.className:'');
        if(apareceu)paraConteudo.add(t);
      }
      else m.addedNodes.forEach(function(n){if(n.nodeType===1){paraConferir.add(n);paraConteudo.add(n);}});
    });
  }
  // (08/11) Troca de aba/modo (Kanban ↔ Lista, abas do Ponto, de Colaboradores, filtros...): o botão já deslizava,
  // mas o conteúdo trocava seco. Agora o bloco grande que aparece logo depois de uma troca de seleção entra suave.
  var animadosConteudo=new WeakMap();
  function ehConteudo(el){
    if(!el||el.nodeType!==1||!el.isConnected||el.getAttribute('aria-hidden')==='true')return false;
    if(/^(SCRIPT|STYLE|LINK|BUTTON|INPUT|SELECT|OPTION|TEXTAREA|svg|path|TR|TD|TH|TBODY|THEAD|LI|SPAN|B|I|LABEL)$/i.test(el.tagName))return false;
    if(el.closest('[class*="modal"],.mo,.si-ov,[role="dialog"],[class*="popover"],[class*="dropdown"],[class*="menu"]'))return false; // dentro de janela/menu: o saga_guard já anima a janela
    if(el.closest('#sidebarSaga,#topbarSaga,.leaflet-container,[data-saga-movimento-proprio]')||ehJanela(el))return false;
    var cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')return false;
    var r=el.getBoundingClientRect();
    return r.width>=150&&r.height>=56;
  }
  // (08/11, Dr. Victor: "sempre que aplicar um filtro ou selecionar algo que mude as informações, efeito de movimento")
  // escolher num menu suspenso, opção de filtro, chip, legenda de gráfico ou aba também conta como troca
  document.addEventListener('change',function(e){var t=e.target;if(t&&(t.tagName==='SELECT'||t.type==='checkbox'||t.type==='radio'||t.type==='date'))ultimaTrocaGrupo=Date.now();},true);
  document.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('[class*="opcao"],[class*="option"],[class*="pill"],[class*="chip"],[class*="filtro"],[class*="leg"],[class*="tab"],[class*="aba"],[role="tab"],[role="option"],[role="menuitem"],[data-filtro],[data-f]');
    if(t&&!t.closest('#sidebarSaga,#topbarSaga,table,[contenteditable="true"]')&&!e.target.closest('table')){var rr=t.getBoundingClientRect();if(rr.width<=420&&rr.height<=80)ultimaTrocaGrupo=Date.now();}},true);
  function animarConteudo(lista){
    if(reduz||Date.now()-ultimaTrocaGrupo>900)return;
    var feitos=[];
    // linhas de tabela redesenhadas: anima a tabela inteira uma vez
    lista=lista.filter(function(el){return !(el&&el.nodeType===1&&/^(TD|TH)$/.test(el.tagName));}).map(function(el){return el&&el.nodeType===1&&/^(TR|TBODY)$/.test(el.tagName)&&el.closest?el.closest('table')||el:el;});
    lista.forEach(function(el){try{
      if(!ehConteudo(el))return;
      if(feitos.some(function(f){return f.contains(el)||el.contains(f);}))return; // só o bloco de fora
      var ult=animadosConteudo.get(el);if(ult&&Date.now()-ult<500)return;
      // dentro de um bloco que acabou de entrar (ex.: aba que carrega os dados logo depois): não anima de novo (tremia)
      for(var an=el.parentElement;an;an=an.parentElement){var ta=animadosConteudo.get(an);if(ta&&Date.now()-ta<1200)return;}
      if(el.getAnimations&&el.getAnimations().some(function(a){return a.playState==='running';}))return;
      animadosConteudo.set(el,Date.now());feitos.push(el);
      if(el.animate)el.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.22,.78,.25,1)'});
    }catch(e){}});
  }
  function conferirJanelas(){
    var itens=Array.from(paraConferir);paraConferir.clear();
    var novos=Array.from(paraConteudo);paraConteudo.clear();
    try{var prof=function(n){var d=0;while(n&&n.parentNode){d++;n=n.parentNode;}return d;};if(!(window.__sagaSemConteudoAte>Date.now()))animarConteudo(novos.filter(function(n){return n&&n.nodeType===1;}).map(function(n){return [prof(n),n];}).sort(function(a,b){return a[0]-b[0];}).map(function(x){return x[1];}));}catch(e){}
    itens.forEach(function(el){try{
      if(!el.isConnected||!ehJanela(el))return;
      // abrindo ou fechando pela transição do próprio CSS: só anota como ela vai terminar (sem animar por cima)
      var mp=movimentoProprio(el);
      if(mp!==null){visivelAntes.set(el,mp);if(mp)displayAberto.set(el,getComputedStyle(el).display);return;}
      var antes=visivelAntes.get(el),agora=estaVisivel(el);
      visivelAntes.set(el,agora);
      if(agora)displayAberto.set(el,getComputedStyle(el).display);
      if(agora&&antes!==true)animarJanela(el);
    }catch(e){}});
  }
  var agendado=false;
  function agendarConferencia(){
    if(agendado)return;agendado=true;
    requestAnimationFrame(function(){agendado=false;try{conferirGrupos();}catch(e){}try{conferirJanelas();}catch(e){}});
  }

  var fio=null,fioTimer=null;
  function mostrarFio(){
    if(!document.body)return;
    if(!fio){fio=document.createElement('div');fio.id='sagaCarregando';document.body.appendChild(fio);}
    var tb=document.getElementById('topbarSaga');
    fio.style.top=(tb?Math.max(0,tb.getBoundingClientRect().bottom):0)+'px';
    fio.classList.add('ativo');
  }

  html.classList.add('saga-padrao');
  // A primeira imagem da tela so e desenhada depois de montados os menus (fim da leitura da pagina)
  try{document.write('<link rel="expect" href="#sagaFimDaTela" blocking="render">');}catch(e){}
  // Aba aberta dentro da tela: lembrada nesta aba do navegador; ao recarregar (F5), volta para ela
  var ATRIBS_ABA=['data-aba','data-aba-col','data-view','data-visao'];
  var CHAVE_ABA='saga-abas:'+location.pathname;
  function lerAbas(){try{return JSON.parse(sessionStorage.getItem(CHAVE_ABA)||'{}')||{};}catch(e){return {};}}
  // Link que pede uma aba (ex.: configuracoes...?aba=preferencias, atalhos do menu da foto): ela vale mais que a lembrada
  try{var abaUrl=new URLSearchParams(location.search).get('aba');if(abaUrl){var mu=lerAbas();mu['data-aba']=abaUrl;sessionStorage.setItem(CHAVE_ABA,JSON.stringify(mu));}}catch(e){}
  document.addEventListener('click',function(ev){
    var el=ev.target&&ev.target.closest&&ev.target.closest('[data-aba],[data-aba-col],[data-view],[data-visao]');
    if(!el||el.closest('.modal-overlay,#sidebarSaga,#topbarSaga'))return;
    var at=ATRIBS_ABA.find(function(a){return el.hasAttribute(a);});if(!at)return;
    var m=lerAbas();m[at]=el.getAttribute(at);
    try{sessionStorage.setItem(CHAVE_ABA,JSON.stringify(m));}catch(e){}
    // o endereço acompanha a aba escolhida (assim o F5 não volta para a aba do link)
    if(at==='data-aba'){try{var uu=new URL(location.href);if(uu.searchParams.has('aba')&&uu.searchParams.get('aba')!==m[at]){uu.searchParams.set('aba',m[at]);history.replaceState(history.state,'',uu);}}catch(e){}}
  },true);
  var abasRestauradas=false;
  function restaurarAbas(){
    abasRestauradas=true;
    var m=lerAbas(),clicou=false;
    ATRIBS_ABA.forEach(function(at){
      if(!m[at])return;
      var el=Array.prototype.find.call(document.querySelectorAll('['+at+'="'+String(m[at]).replace(/"/g,'')+'"]'),function(x){return !x.closest('.modal-overlay')&&x.getClientRects().length;});
      if(!el||/(^|\s)(active|ativo|ativa|selected)(\s|$)/.test(el.className||''))return;
      try{el.click();clicou=true;}catch(e){}
    });
    return clicou;
  }

  var jaMostrou=false;
  function mostrar(){
    if(!sessaoOk){mostrarEsperando=true;return;}
    mostrarMoldura();
    if(jaMostrou)return;jaMostrou=true;
    clearTimeout(fioTimer);if(fio)fio.classList.remove('ativo');
    if(!reduz){try{cascata(blocosCascata(),true);}catch(e){}}
    html.classList.remove('saga-carregando');
    try{
      conferirGrupos();registrarJanelas();
      new MutationObserver(function(lista){try{verFechamentos(lista);}catch(e){}anotarMudancas(lista);agendarConferencia();}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeOldValue:true,attributeFilter:['class','style','hidden','open']});
    }catch(e){}
  }
  // Menus prontos: espera a tela terminar de buscar os dados (sem buscas por um instante) e mostra tudo de uma vez
  function esperarDados(){
    if(jaMostrou)return;
    var inicio=Date.now();
    fioTimer=setTimeout(mostrarFio,260);
    (function conferir(){
      if(jaMostrou)return;
      var quieto=pendentes===0&&Date.now()-ultimaBusca>=90;
      // Antes de mostrar, volta para a aba em que a pessoa estava (e espera os dados dessa aba)
      if(quieto&&!abasRestauradas){var mudou=false;try{mudou=restaurarAbas();}catch(e){}if(mudou){ultimaBusca=Date.now();setTimeout(conferir,25);return;}}
      if(quieto||Date.now()-inicio>2800){if(!abasRestauradas){try{restaurarAbas();}catch(e){}}mostrar();return;}
      setTimeout(conferir,25);
    })();
  }
  document.addEventListener('saga-ui-moldura',mostrarMoldura);
  document.addEventListener('saga-ui-pronto',function(){
    mostrarMoldura();
    // A tela pode chamar algo logo depois de pronta: a contagem comeca no proximo instante
    ultimaBusca=Date.now();
    esperarDados();
    setTimeout(function(){html.classList.remove('saga-fixando');},400);
  });
  // Rede de seguranca: se algo travar, a tela aparece mesmo assim (mas só com a sessão conferida: 19/11)
  setTimeout(function(){mostrar();html.classList.remove('saga-fixando');},8000);

  // ===== Janela aberta = tela de trás parada (19/11, Dr. Victor) =====
  // "Com qualquer janela aberta no sistema (pop-up, modal, janela de detalhe), a tela de trás NÃO se move (roda do
  // mouse, toque, teclado) até fechar a da frente." Janela = camada fixa visível que cobre a tela (o fundo escuro das
  // janelas) ou [role=dialog][aria-modal=true] / <dialog open> por cima. Enquanto houver uma (empilhadas: até fechar
  // todas), html.saga-janela-aberta trava a rolagem da página (a posição fica; a largura não muda, scrollbar-gutter),
  // a roda e o toque só rolam o que está DENTRO da janela da frente (sem passar para trás: overscroll-behavior:contain)
  // e as teclas de rolar só valem com o foco dentro dela. Menu lateral e barra de cima continuam com as regras deles.
  (function(){
    var FORA='#sidebarSaga,#topbarSaga,#sagaPortao,#sagaTravaPonto,#sagaAguardaEntrada,#sagaCarregando,#sagaVidroAnim,#overlay,#toast-container,[data-saga-sem-trava]';
    var cand=new Set(),ativas=[],travado=false,pedido=false;
    var st=document.createElement('style');st.id='sagaTravaJanela';
    // SÓ o html (a janela do navegador): travar também o body o transformava numa caixa de rolagem própria e o menu
    // lateral (position:sticky) passava a grudar no body, que não rola: com a página rolada o menu SUMIA para cima
    // (19/11, Dr. Victor: "o menu lateral some com a janela aberta" e "dá uma tremidinha" quando uma janela passa).
    // Quem rola é a janela do navegador (viewport): ela recebe o overflow do html ou, se o html não tiver, o do body
    // (várias telas põem overflow no body). Por isso: html hidden e body visible, para o body nunca virar caixa própria.
    st.textContent='html.saga-janela-aberta{overflow:hidden !important;}html.saga-janela-aberta body{overflow:visible !important;}'+
      // 02/12 (Dr. Victor: "com o mouse em cima da parte da janela que tem barra de rolagem a roda não rola"): o contain
      // ia para TODO bloco de dentro (*); uma tabela que rola só para o LADO (Ponto) virava um bloco rolável que travava a
      // roda vertical ali. Agora só a janela leva o contain; quem decide o resto é o decidir() abaixo.
      '[data-saga-janela-ativa]{overscroll-behavior:contain;}';
    (document.head||html).appendChild(st);
    var NAO_TAG=/^(TD|TH|TR|TBODY|THEAD|TABLE|SPAN|A|B|I|EM|STRONG|SMALL|P|LI|UL|OL|INPUT|SELECT|OPTION|TEXTAREA|BUTTON|LABEL|IMG|BR|SCRIPT|STYLE|LINK|svg|path|g|circle|rect|line|text|use)$/i;
    function olhar(el){try{if(el&&el.nodeType===1&&!NAO_TAG.test(el.tagName)&&!el.closest(FORA)&&getComputedStyle(el).position==='fixed')cand.add(el);}catch(e){}}
    // 02/12 (Dr. Victor: "Minhas Tarefas muito lenta"): o miolo de um bloco com content-visibility (ex.: cartão das
    // tarefas fora da tela) não é lido: ler o estilo de cada pedaço dele obrigava o navegador a calcular o que ele ia pular.
    function varrer(raiz){
      if(!raiz||raiz.nodeType!==1)return;olhar(raiz);
      var w=document.createTreeWalker(raiz,1,{acceptNode:function(el){
        if(NAO_TAG.test(el.tagName))return 3;
        try{var cs=getComputedStyle(el);if(cs.position==='fixed'&&!el.closest(FORA))cand.add(el);var cv=cs.contentVisibility;if(cv==='auto'||cv==='hidden')return 2;}catch(e){}
        return 3;}});
      while(w.nextNode()){}
    }
    function ehAberta(el){
      if(!el.isConnected)return false;
      var cs=getComputedStyle(el);
      if(cs.display==='none'||cs.visibility==='hidden'||cs.pointerEvents==='none'||parseFloat(cs.opacity)<0.05)return false;
      var r=el.getBoundingClientRect();
      // janela dentro de um fundo fechado (o pai está escondido): tamanho zero, não conta
      if((el.tagName==='DIALOG'&&el.open)||(el.getAttribute('role')==='dialog'&&el.getAttribute('aria-modal')==='true'))return r.width>=60&&r.height>=36;
      return r.width>=innerWidth*0.9&&r.height>=innerHeight*0.85;
    }
    function conferir(){
      var novas=[];
      cand.forEach(function(el){if(!el.isConnected){cand.delete(el);return;}if(ehAberta(el))novas.push(el);});
      document.querySelectorAll('dialog[open],[role="dialog"][aria-modal="true"]').forEach(function(el){if(novas.indexOf(el)<0&&!el.closest(FORA)&&ehAberta(el))novas.push(el);});
      // a da frente por último (z-index maior; empate: a que vem depois no documento)
      novas.sort(function(a,b){var za=parseInt(getComputedStyle(a).zIndex,10)||0,zb=parseInt(getComputedStyle(b).zIndex,10)||0;if(za!==zb)return za-zb;return a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1;});
      ativas.forEach(function(el){if(novas.indexOf(el)<0)el.removeAttribute('data-saga-janela-ativa');});
      novas.forEach(function(el){el.setAttribute('data-saga-janela-ativa','');});
      ativas=novas;
      var deve=ativas.length>0;
      if(deve!==travado){travado=deve;html.classList.toggle('saga-janela-aberta',deve);}
    }
    window.sagaJanelaAberta=function(){conferir();return ativas.length>0;};
    function frente(){return ativas[ativas.length-1]||null;}
    function liberado(t){return !!(t&&t.closest&&t.closest('#sidebarSaga,#topbarSaga'));}
    // 02/12: a roda vale para o 1º bloco, do mouse para fora até a janela, que ROLA NAQUELA DIREÇÃO (tem o que rolar);
    // bloco que só rola para o lado não conta na roda vertical (a tabela larga do Ponto deixa a janela rolar). Se esse
    // bloco já está no fim (ou no começo), a roda PARA ali: não passa para o bloco de fora, nem para a janela, nem para
    // trás (como o menu lateral).
    function rolavel(el,eixo){var cs=getComputedStyle(el);
      return eixo==='y'?(/(auto|scroll|overlay)/.test(cs.overflowY)&&el.scrollHeight>el.clientHeight+1):(/(auto|scroll|overlay)/.test(cs.overflowX)&&el.scrollWidth>el.clientWidth+1);}
    function podeRolar(alvo,jan,dx,dy){
      var eixo=dy?'y':'x',d=dy||dx;if(!d)return false;
      for(var el=alvo;el&&el.nodeType===1;el=el.parentElement){
        if(rolavel(el,eixo)){
          if(eixo==='y')return d<0?el.scrollTop>0:el.scrollTop+el.clientHeight<el.scrollHeight-1;
          return d<0?el.scrollLeft>0:el.scrollLeft+el.clientWidth<el.scrollWidth-1;
        }
        if(el===jan)break;
      }
      return false;
    }
    // fundo escuro de uma janela (camada que cobre a tela), não a caixa: roda em cima dele não rola nada
    function ehFundo(jan,t){return t===jan&&!(jan.tagName==='DIALOG'||jan.getAttribute('role')==='dialog');}
    function decidir(ev,dx,dy){
      if(!travado)return;var t=ev.target;if(liberado(t))return;
      var j=frente();
      if(!j||!j.contains(t)||ehFundo(j,t)){if(ev.cancelable)ev.preventDefault();return;}
      if(Math.abs(dx)>Math.abs(dy))dy=0;else dx=0;
      if(!podeRolar(t,j,dx,dy)&&ev.cancelable)ev.preventDefault();
    }
    // 31/12/2026: Shift + roda (o navegador que manda o deltaY com o Shift apertado) vale para o LADO, como no quadro.
    document.addEventListener('wheel',function(ev){if(ev.ctrlKey)return;var dx=ev.deltaX,dy=ev.deltaY;if(ev.shiftKey&&!dx){dx=dy;dy=0;}decidir(ev,dx,dy);},{capture:true,passive:false});
    var tx=0,ty=0;
    document.addEventListener('touchstart',function(ev){var p=ev.touches&&ev.touches[0];if(p){tx=p.clientX;ty=p.clientY;}},{capture:true,passive:true});
    document.addEventListener('touchmove',function(ev){if(!travado||!ev.touches||ev.touches.length!==1)return;var p=ev.touches[0];decidir(ev,tx-p.clientX,ty-p.clientY);tx=p.clientX;ty=p.clientY;},{capture:true,passive:false});
    var TECLAS={' ':1,PageUp:1,PageDown:1,Home:1,End:1,ArrowUp:1,ArrowDown:1};
    document.addEventListener('keydown',function(ev){
      if(!travado||!TECLAS[ev.key]||ev.defaultPrevented)return;
      var a=document.activeElement,j=frente();
      if(a&&j&&j.contains(a)&&a!==j)return; // dentro da janela: as teclas valem (campos, listas, a própria rolagem dela)
      if(a&&a.closest&&a.closest('#sidebarSaga,#topbarSaga'))return;
      if(a&&(a.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))return;
      ev.preventDefault();
    },true);
    function iniciar(){
      varrer(document.body);conferir();
      // 03/12/2026 (Dr. Victor: "Minhas Tarefas dá lag para passar o mouse"): ler o estilo de cada elemento NA HORA em que ele
      // muda (classe de passar o mouse) obrigava o navegador a recalcular a tela inteira a cada mudança (medido: 0,8 s de
      // recálculo em 3 s de mouse). Agora quem mudou espera numa lista e é lido UMA vez por quadro, junto com o conferir().
      var mudados=new Set(),novos=[];
      new MutationObserver(function(lista){
        lista.forEach(function(m){if(m.type==='childList')m.addedNodes.forEach(function(n){if(n.nodeType===1)novos.push(n);});else mudados.add(m.target);});
        // 31/12/2026 (conversa de desempenho, pelo Diário 8: ~85 a 113 ms por troca de mês na Agenda com a CPU 4x): a leitura
        // era feita no requestAnimationFrame, ANTES do desenho, e obrigava o navegador a recalcular o estilo e o lugar de tudo
        // o que acabou de entrar fora de hora. Agora ela espera o desenho terminar (rAF + setTimeout 0), quando esse cálculo
        // já foi feito e ler sai quase de graça (medido: 113 ms -> 18 ms por troca). A janela é notada um quadro depois.
        if(!pedido){pedido=true;requestAnimationFrame(function(){setTimeout(function(){pedido=false;
          var nv=novos;novos=[];nv.forEach(varrer);var md=mudados;mudados=new Set();md.forEach(olhar);conferir();},0);});}
      }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','hidden','open','aria-modal']});
      // a janela que abre pela transição do CSS só fica visível no fim dela
      // 03/12/2026: cada cartão que acende ao passar o mouse dispara transitionrun/transitionend; antes cada um pedia uma
      // conferência inteira (medido: 0,5 s em 3 s de rolagem com 400 tarefas). Agora só a transição da própria janela
      // (camada fixa já conhecida, <dialog> ou [role=dialog]) pede, e no máximo uma vez por quadro.
      var pedidoT=false;
      ['transitionend','transitionrun','animationend'].forEach(function(t){document.addEventListener(t,function(ev){
        var el=ev.target;if(!el||el.nodeType!==1||!(cand.has(el)||el.tagName==='DIALOG'||el.getAttribute('role')==='dialog'))return;
        if(!pedidoT){pedidoT=true;requestAnimationFrame(function(){pedidoT=false;conferir();});}},true);});
      setInterval(conferir,400);
      addEventListener('resize',conferir);
    }
    if(document.body)iniciar();else document.addEventListener('DOMContentLoaded',iniciar);
  })();

  // Transicao entre paginas: quando a outra pagina nao participa (ex.: login), o navegador cancela sem erro aparente
  function calarTransicao(ev){
    var vt=ev&&ev.viewTransition;if(!vt)return;
    ['ready','finished','updateCallbackDone'].forEach(function(k){if(vt[k]&&vt[k].catch)vt[k].catch(function(){});});
  }
  window.addEventListener('pageswap',calarTransicao);
  window.addEventListener('pagereveal',calarTransicao);

  // 19/11: ao sair da página para a memória do navegador, ela é guardada ESCONDIDA; ao voltar, só reaparece depois
  // de conferir o login (sem login vai para a tela de entrada sem mostrar nada; ex.: saiu do sistema e apertou voltar)
  window.addEventListener('pagehide',function(ev){if(ev.persisted)html.classList.add('saga-entrando');});
  // Volta pelo botao do navegador (pagina guardada em cache): nao fica apagada
  window.addEventListener('pageshow',function(ev){
    if(ev.persisted){
      if(!lerToken()){try{localStorage.removeItem(MARCA_OK);}catch(e){}location.replace(LOGIN);return;}
      molduraPedida=false;
      if(!sessaoConfiavel()){
        sessaoOk=false;molduraEsperando=true;portaoInicio=Date.now();portaoErro='';
        continua=continuidade();if(continua)html.classList.add('saga-conferindo');
        portaoEspera=setTimeout(abrirPortao,continua?15000:700);
        document.dispatchEvent(new CustomEvent('saga-reconferir'));
      }
      saindo=false;html.classList.remove('saga-carregando');mostrarMoldura();
      // a cópia guardada pelo navegador é de antes da última troca: reaplica cor, modo e letra salvos agora
      try{
        var corS=localStorage.getItem('saga-cor-salva')||localStorage.getItem('saga-cor')||'azul',temaS=localStorage.getItem('saga-tema')||'dark',letraS=localStorage.getItem('saga-letra')||'1';
        if(corS==='azul')html.removeAttribute('data-cor');else html.setAttribute('data-cor',corS);
        if(document.body&&document.body.getAttribute('data-theme')!==temaS)document.body.setAttribute('data-theme',temaS);
        html.style.zoom=letraS==='1'?'':letraS;
        if(window.sagaAplicarCor)window.sagaAplicarCor(corS,{deOutraAba:true});
      }catch(e){}
      if(document.getAnimations)document.getAnimations().forEach(function(a){try{a.cancel();}catch(e){}});
    }
  });

  // Kanbans: agarrar o fundo com o mouse e puxar para o lado (como o Google Planilhas / Trello).
  // Vale para qualquer quadro com colunas que passam da tela; clicar num cartão continua arrastando o cartão.
  (function(){
    var QUADROS='.quadro-kanban,.kanban-wrapper,.si-quadro,.kanban,.mat-kanban,[data-arrastar-lado]';
    var NAO='[draggable="true"],[class*="card"],[class*="cartao"],button,a,input,select,textarea,label,option,[contenteditable="true"],.menu-ordenar,.sp-menu';
    var st=document.createElement('style');
    // 03/12/2026 (Dr. Victor: "Minhas Tarefas dá lag para passar o mouse"): a classe ia e voltava no QUADRO a cada movimento
    // do mouse entre um cartão e o fundo (144 vezes em 3 s), e cada troca recalculava todos os cartões (400). Agora a classe
    // entra uma vez quando o mouse chega ao quadro (e ele rola de lado) e sai quando o mouse sai dele; cartões, botões e
    // campos não mostram a mãozinha pela regra abaixo (sem força: o cursor próprio de cada um continua valendo).
    st.textContent='.saga-pode-puxar{cursor:grab}.saga-pode-puxar :where([draggable="true"],[class*="card"],[class*="cartao"],button,a,input,select,textarea,label,option,[contenteditable="true"],.menu-ordenar,.sp-menu){cursor:default}'+
      '.saga-pode-puxar :where(button,a,label,option,[draggable="true"]){cursor:pointer}.saga-pode-puxar :where(input,textarea,[contenteditable="true"]){cursor:text}'+
      'body.saga-puxando,body.saga-puxando *{cursor:grabbing!important;user-select:none!important}';
    (document.head||document.documentElement).appendChild(st);
    function rolavel(el){
      for(var e=el;e&&e!==document.body;e=e.parentElement){
        var cs=getComputedStyle(e);
        if((cs.overflowX==='auto'||cs.overflowX==='scroll')&&e.scrollWidth>e.clientWidth+2)return e;
      }
      return null;
    }
    var p=null,quadroAtual=null;
    document.addEventListener('mousemove',function(ev){
      if(p)return;
      var q=ev.target.closest?ev.target.closest(QUADROS):null;
      if(q===quadroAtual)return; // mesmo quadro: nada muda (antes trocava a classe a cada movimento)
      if(quadroAtual)quadroAtual.classList.remove('saga-pode-puxar');
      quadroAtual=q;
      if(q&&rolavel(q))q.classList.add('saga-pode-puxar');
    },{passive:true});
    document.addEventListener('mousedown',function(ev){
      if(ev.button!==0||!ev.target.closest)return;
      var q=ev.target.closest(QUADROS);if(!q||ev.target.closest(NAO))return;
      var r=rolavel(q);if(!r)return;
      p={r:r,x:ev.clientX,y:ev.clientY,sl:r.scrollLeft,st:window.scrollY,ativo:false};
    });
    document.addEventListener('mousemove',function(ev){
      if(!p)return;
      var dx=ev.clientX-p.x;
      if(!p.ativo){if(Math.abs(dx)<4)return;p.ativo=true;document.body.classList.add('saga-puxando');}
      ev.preventDefault();
      p.r.scrollLeft=p.sl-dx;
    });
    function soltar(){
      if(!p)return;var foi=p.ativo;p=null;document.body.classList.remove('saga-puxando');
      // depois de puxar, o clique que vem junto não abre nada
      if(foi){var bloq=function(e){e.stopPropagation();e.preventDefault();window.removeEventListener('click',bloq,true);};window.addEventListener('click',bloq,true);setTimeout(function(){window.removeEventListener('click',bloq,true);},350);}
    }
    document.addEventListener('mouseup',soltar);window.addEventListener('blur',soltar);
  })();

  // Recolher / expandir um bloco com movimento fluido (altura, transparência e leve subida).
  // sagaRecolher(el, true) recolhe e depois esconde; sagaRecolher(el, false) mostra e expande.
  // Com "efeitos de movimento" desligados, só troca na hora.
  window.sagaRecolher=function(el,ocultar,fim){
    if(!el)return;
    var curva='cubic-bezier(.22,.78,.25,1)',sem=false;
    try{sem=localStorage.getItem('saga-movimento')==='reduzido';}catch(e){}
    var limpar=function(){['height','opacity','transform','overflow','transition','marginBottom','willChange'].forEach(function(k){el.style[k]='';});};
    if(el._recolhendo){clearTimeout(el._recolhendo);el._recolhendo=null;limpar();}
    if(sem||!el.isConnected){el.hidden=!!ocultar;limpar();if(fim)fim();return;}
    var mb=getComputedStyle(el).marginBottom;
    var terminar=function(){el._recolhendo=null;if(ocultar)el.hidden=true;limpar();if(fim)fim();};
    var trans='height 420ms '+curva+',opacity 300ms ease,transform 420ms '+curva+',margin-bottom 420ms '+curva;
    el.style.overflow='hidden';el.style.willChange='height,opacity,transform';
    if(ocultar){
      el.style.height=el.offsetHeight+'px';void el.offsetHeight;
      el.style.transition=trans;
      el.style.height='0px';el.style.opacity='0';el.style.transform='translateY(-10px)';el.style.marginBottom='0px';
    }else{
      el.hidden=false;var h=el.scrollHeight;
      el.style.height='0px';el.style.opacity='0';el.style.transform='translateY(-10px)';el.style.marginBottom='0px';void el.offsetHeight;
      el.style.transition=trans;
      el.style.height=h+'px';el.style.opacity='1';el.style.transform='none';el.style.marginBottom=mb;
    }
    el._recolhendo=setTimeout(terminar,470);
  };

  // Riscar e queimar (12/11, Dr. Victor; T160): ao concluir uma tarefa ou uma intimação, uma linha risca o texto
  // da esquerda para a direita (300 ms); quando o banco confirma, o item "queima" da esquerda para a direita, com
  // uma brasa na borda (440 ms), e depois recolhe (altura, espaço interno e o vão da lista). Assim a pessoa vê
  // que clicou certo.
  // sagaRiscar(el, {texto, esperar, recolher}) devolve uma Promise com true (feito) ou false (desfeito):
  //   texto: seletor (ou elemento) dos pedaços que levam o risco, ex.: o título; sem texto, só queima;
  //   esperar: Promise do salvamento (true/false); se der false ou erro, o risco é desfeito e nada some;
  //   recolher: false = só risca e o item fica no lugar (ex.: linha da lista que continua aparecendo riscada).
  // No fim o item fica com display:none: quem chamou redesenha a lista (ele aparece em "Concluídas").
  // Linha de tabela (tr) não queima: risca e esmaece. Com "efeitos de movimento" desligados, só espera o banco.
  // sagaRiscar.pulsar(el) acende de leve o lugar para onde o item foi (ex.: "Concluídas (3)").
  (function(){
    var curva='cubic-bezier(.22,.78,.25,1)',fogo='cubic-bezier(.45,.05,.55,.95)',pronto=false;
    function semMovimento(){try{return localStorage.getItem('saga-movimento')==='reduzido';}catch(e){return false;}}
    function estilo(){
      if(pronto)return;pronto=true;
      var s=document.createElement('style');s.id='sagaRiscarCss';
      s.textContent='.saga-risco-txt{background-image:linear-gradient(currentColor,currentColor);background-repeat:no-repeat;background-position:0 58%;background-size:0 1.6px;-webkit-box-decoration-break:clone;box-decoration-break:clone;transition:background-size 300ms '+curva+'}'
        +'.saga-riscado .saga-risco-txt{background-size:100% 1.6px}'
        +'.saga-queima{-webkit-mask-image:linear-gradient(90deg,transparent 40%,#000 60%);mask-image:linear-gradient(90deg,transparent 40%,#000 60%);-webkit-mask-size:260% 100%;mask-size:260% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-position:100% 0;mask-position:100% 0}'
        +'.saga-queima.saga-queima-vai{-webkit-transition:-webkit-mask-position 440ms '+fogo+';transition:mask-position 440ms '+fogo+',-webkit-mask-position 440ms '+fogo+';-webkit-mask-position:0 0;mask-position:0 0}'
        +'.saga-brasa{position:absolute;top:0;bottom:0;left:0;pointer-events:none;z-index:3;border-radius:inherit;background:linear-gradient(90deg,transparent 0,color-mix(in srgb,var(--warning,#e0a93b) 60%,transparent) 45%,color-mix(in srgb,var(--danger,#e5636a) 75%,transparent) 68%,transparent 100%);filter:blur(2px)}'
        +'tr.saga-riscado>td{transition:opacity 360ms ease}tr.saga-some>td{opacity:0}'
        +'@keyframes sagaPulso{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--success,#4cc38a) 50%,transparent);background-color:color-mix(in srgb,var(--success,#4cc38a) 18%,transparent)}100%{box-shadow:0 0 0 9px transparent;background-color:transparent}}'
        +'.saga-pulso{animation:sagaPulso 950ms ease-out 1}';
      (document.head||document.documentElement).appendChild(s);
    }
    function espera(ms){return new Promise(function(r){setTimeout(r,ms);});}
    // recolhe por inteiro (altura, espaço interno, borda e o vão da lista) e esconde com display:none,
    // que vale mesmo quando o CSS da tela dá display:flex ao item (o atributo hidden sozinho não esconde)
    function recolherTudo(el){
      return new Promise(function(fim){
        if(!el.isConnected){fim(true);return;}
        var pai=el.parentElement,vao=0,antes=!!el.previousElementSibling;
        if(pai){var pc=getComputedStyle(pai);if(/flex/.test(pc.display)&&/column/.test(pc.flexDirection)){var g=parseFloat(pc.rowGap)||0;if(g>0&&(antes||el.nextElementSibling))vao=g;}}
        el.style.boxSizing='border-box';el.style.height=el.offsetHeight+'px';el.style.overflow='hidden';
        void el.offsetHeight;
        el.style.transition=['height','padding-top','padding-bottom','border-top-width','border-bottom-width','margin-top','margin-bottom'].map(function(k){return k+' 420ms '+curva;}).join(',');
        el.style.height='0px';el.style.paddingTop='0px';el.style.paddingBottom='0px';el.style.borderTopWidth='0px';el.style.borderBottomWidth='0px';
        el.style.marginTop=(vao&&antes?-vao:0)+'px';el.style.marginBottom=(vao&&!antes?-vao:0)+'px';
        setTimeout(function(){el.style.display='none';el.hidden=true;fim(true);},440);
      });
    }
    window.sagaRiscar=function(el,op){
      op=op||{};
      var salvou=Promise.resolve(op.esperar===undefined?true:op.esperar).then(function(v){return v!==false;},function(){return false;});
      if(!el||!el.isConnected||semMovimento())return salvou;
      estilo();
      var alvos=[];
      if(op.texto)alvos=typeof op.texto==='string'?Array.prototype.slice.call(el.querySelectorAll(op.texto)):[].concat(op.texto);
      if(el.tagName==='TR'&&!alvos.length)alvos=Array.prototype.slice.call(el.children);
      var envoltos=[],brasa=null,posAntes=el.style.position;
      alvos.forEach(function(a){
        if(!a||a.nodeType!==1||!a.firstChild||a.querySelector('.saga-risco-txt'))return;
        var sp=document.createElement('span');sp.className='saga-risco-txt';
        while(a.firstChild)sp.appendChild(a.firstChild);
        a.appendChild(sp);envoltos.push([a,sp]);
      });
      void el.offsetWidth;
      el.classList.add('saga-riscado');
      function desfazer(){
        el.classList.remove('saga-riscado','saga-queima','saga-queima-vai','saga-some');
        envoltos.forEach(function(p){while(p[1].firstChild)p[0].insertBefore(p[1].firstChild,p[1]);p[1].remove();});
        if(brasa)brasa.remove();el.style.position=posAntes;el.hidden=false;
      }
      return Promise.all([salvou,espera(330)]).then(function(r){
        if(!r[0]){desfazer();return false;}
        if(op.recolher===false||!el.isConnected)return true;
        if(el.tagName==='TR'){el.classList.add('saga-some');return espera(380).then(function(){el.style.display='none';el.hidden=true;return true;});}
        var w=el.offsetWidth,b=Math.max(44,Math.min(96,Math.round(w*0.2)));
        if(getComputedStyle(el).position==='static')el.style.position='relative';
        brasa=document.createElement('span');brasa.className='saga-brasa';brasa.setAttribute('aria-hidden','true');
        brasa.style.width=b+'px';brasa.style.transform='translateX('+Math.round(-0.3*w-b/2)+'px)';
        el.appendChild(brasa);el.classList.add('saga-queima');
        void el.offsetWidth;
        brasa.style.transition='transform 440ms '+fogo;
        el.classList.add('saga-queima-vai');
        brasa.style.transform='translateX('+Math.round(1.3*w-b/2)+'px)';
        return espera(450).then(function(){return recolherTudo(el);});
      });
    };
    window.sagaRiscar.pulsar=function(alvo){
      if(!alvo||semMovimento())return;
      estilo();
      alvo.classList.remove('saga-pulso');void alvo.offsetWidth;alvo.classList.add('saga-pulso');
      setTimeout(function(){alvo.classList.remove('saga-pulso');},1000);
    };
  })();

  // Saida suave ao trocar de tela pelo menu: os blocos somem em cascata rapida
  var saindo=false;
  window.sagaIrPara=function(url){
    // 08/12 (Dr. Victor): ficha, tarefa e intimação abrem SEMPRE numa ABA NOVA (a tela de origem fica parada)
    if(url&&window.sagaEhItem&&window.sagaEhItem(url)){window.sagaAbrirNovaAba(url);return;}
    if(!url||saindo)return;
    try{if(window.SagaVolta&&window.SagaVolta.marcarLimpeza)window.SagaVolta.marcarLimpeza(url);}catch(e){}
    if(reduz||!jaMostrou){location.href=url;return;}
    saindo=true;
    var total=0,menu=0;
    try{total=cascata(blocosCascata(),false);}catch(e){}
    try{menu=deslizarMenu(url);}catch(e){}
    setTimeout(function(){location.href=url;},Math.max(Math.min(total,150),menu));
  };
  if(aoLado){
    window.sagaIrPara=function(url){if(!url)return;try{if(window.top.sagaIrPara){window.top.sagaIrPara(url);return;}window.top.location.href=url;}catch(e){location.href=url;}};
    // Esc fecha o painel quando não há janela aberta na ficha nem campo sendo digitado (checado antes de a ficha tratar o Esc)
    document.addEventListener('keydown',function(e){
      if(e.key!=='Escape')return;
      var t=e.target;if(t&&t.closest&&t.closest('input,textarea,select,[contenteditable="true"]'))return;
      if(document.querySelector('.modal-overlay.open,.modal-overlay.ativo,.sp-ov,.sp-menu,#sagaConfirma,.dropdown-modelos.aberto'))return;
      try{window.parent.postMessage({saga:'ficha-lado-fechar'},location.origin);}catch(x){}
    },true);
  }

  // Menu lateral parado: ao clicar, so o destaque muda de item, sem movimento
  function deslizarMenu(url){
    var sb=document.getElementById('sidebarSaga');if(!sb)return 0;
    var atual=sb.querySelector('.nav-item.active'),alvo=null;
    sb.querySelectorAll('.nav-item[href],.nav-item[onclick]').forEach(function(el){if(el.getAttribute('href')===url||(el.getAttribute('onclick')||'').indexOf("'"+url+"'")>=0)alvo=el;});
    if(!atual||!alvo||atual===alvo)return 0;
    atual.classList.remove('active');alvo.classList.add('active');
    return 0;
  }

  // Todo botao responde ao toque: afunda um pouquinho ao apertar e volta com mola (como no iPhone)
  var SEL_BOTAO='button,[role="button"],.btn-primary,.btn-secondary,.btn-danger,.pill,.tab-btn,.btn-view,.filter-pill,.segment,.mat-kcard,a.btn,.icon-btn,.theme-toggle';
  var apertado=null;
  function soltar(){
    var el=apertado;apertado=null;
    if(!el||!el._sagaAperto)return;
    var a=el._sagaAperto;el._sagaAperto=null;
    a.cancel();
    el.animate([{transform:'scale(.95)'},{transform:'scale(1)'}],{duration:380,easing:'cubic-bezier(.34,1.56,.64,1)'});
  }
  if(!reduz){
    document.addEventListener('pointerdown',function(ev){
      if(ev.button!==0||reduz)return;
      var el=ev.target.closest&&ev.target.closest(SEL_BOTAO);
      if(!el||!el.animate||el.disabled||el.closest('[draggable="true"],.leaflet-container'))return;
      var r=el.getBoundingClientRect();if(r.width>420||r.height>260)return;
      soltar();apertado=el;
      el._sagaAperto=el.animate([{transform:'scale(1)'},{transform:'scale(.95)'}],{duration:110,easing:'ease-out',fill:'forwards'});
    },true);
    ['pointerup','pointercancel','dragstart'].forEach(function(t){document.addEventListener(t,soltar,true);});
    window.addEventListener('blur',soltar);
  }

  // Janela aberta (cadastro, cartão, aviso, menu do celular): a rodinha do mouse e o dedo rolam só a janela.
  // Ao chegar ao fim da janela, a tela de trás não rola junto. Vale para todas as telas.
  // (08/11) incluídas as janelas .mo (Notas, Teses, Cartas), .si-ov (Intimações), visores de documento e qualquer [role=dialog]/[aria-modal]
  var SEL_CAMADA='[class*="modal"],[class*="overlay"],[class*="backdrop"],[class*="dialog"],[class*="drawer"],dialog[open],.mo,.si-ov,[class*="-ov"],[class*="visor"],[role="dialog"],[aria-modal="true"]';
  function camadaAberta(){
    var lista=document.querySelectorAll(SEL_CAMADA),melhor=null,zMelhor=-1;
    for(var i=0;i<lista.length;i++){
      var el=lista[i],cs=getComputedStyle(el);
      if(cs.position!=='fixed'||cs.display==='none'||cs.visibility==='hidden'||Number(cs.opacity)<0.05||cs.pointerEvents==='none')continue;
      var r=el.getBoundingClientRect();
      if(r.width<innerWidth*0.9||r.height<innerHeight*0.9)continue;
      var z=parseInt(cs.zIndex,10)||0;
      if(z>=zMelhor){zMelhor=z;melhor=el;}
    }
    return melhor;
  }
  function podeRolar(el,dy,dx){
    var cs=getComputedStyle(el);
    if(dy){
      if(!/(auto|scroll|overlay)/.test(cs.overflowY)||el.scrollHeight<=el.clientHeight+1)return false;
      return dy<0?el.scrollTop>0:el.scrollTop+el.clientHeight<el.scrollHeight-1;
    }
    if(!/(auto|scroll|overlay)/.test(cs.overflowX)||el.scrollWidth<=el.clientWidth+1)return false;
    return dx<0?el.scrollLeft>0:el.scrollLeft+el.clientWidth<el.scrollWidth-1;
  }
  function travarRolagem(ev,dy,dx){
    if(!dy&&!dx)return;
    // 03/12/2026 (Dr. Victor: "Minhas Tarefas trava para rolar"): procurar a camada aberta varria a tela inteira a CADA giro da
    // roda (0,4 s em 3 s de rolagem com 400 tarefas). Sem janela aberta (marca do bloco "Janela aberta" abaixo) não há o que travar.
    // O menu do celular aberto (#sidebarSaga.open) também conta.
    if(!html.classList.contains('saga-janela-aberta')){var sbm=document.getElementById('sidebarSaga');if(!(sbm&&sbm.classList.contains('open')))return;}
    var camada=camadaAberta();if(!camada)return;
    var t=ev.target&&ev.target.nodeType===1?ev.target:(ev.target&&ev.target.parentElement);
    // fora da janela (ex.: menu do celular aberto por cima da tela): deixa rolar o que estiver por cima da camada
    var raiz=t&&camada.contains(t)?camada:null;
    if(!raiz){
      var dono=t;
      while(dono&&dono!==document.body){var z=parseInt(getComputedStyle(dono).zIndex,10);if(getComputedStyle(dono).position==='fixed'&&z>(parseInt(getComputedStyle(camada).zIndex,10)||0))break;dono=dono.parentElement;}
      if(!dono||dono===document.body){ev.preventDefault();return;}
      raiz=dono;
    }
    for(var el=t;el;el=el.parentElement){
      if(podeRolar(el,dy,dx))return;
      if(el===raiz)break;
    }
    ev.preventDefault();
  }
  document.addEventListener('wheel',function(ev){
    if(ev.ctrlKey)return; // zoom do navegador
    var dy=Math.abs(ev.deltaY)>=Math.abs(ev.deltaX)?ev.deltaY:0,dx=dy?0:(ev.shiftKey?ev.deltaY:ev.deltaX);
    travarRolagem(ev,dy,dx);
  },{passive:false,capture:true});
  var toque=null;
  document.addEventListener('touchstart',function(ev){var p=ev.touches[0];toque=p?{x:p.clientX,y:p.clientY}:null;},{passive:true,capture:true});
  document.addEventListener('touchmove',function(ev){
    if(!toque||ev.touches.length!==1)return;
    var p=ev.touches[0],dy=toque.y-p.clientY,dx=toque.x-p.clientX;
    if(Math.abs(dy)>=Math.abs(dx))travarRolagem(ev,dy,0);else travarRolagem(ev,0,dx);
  },{passive:false,capture:true});
  // Listas dentro de janelas e menus suspensos: ao chegar ao fim, não passam a rolagem para a tela.
  // 31/12/2026 (Dr. Victor, Ponto > Equipe: "em cima da tabela do mês a roda não rola a janela; tenho de tirar o mouse
  // de cima"): esta regra punha o contain em TUDO dentro de janela ([class*=modal] *, dialog *, .mo *, .si-ov *, visor *),
  // e uma tabela que rola só para o LADO virava uma caixa que segurava a roda vertical (o navegador não passa a roda
  // adiante de uma caixa com contain, mesmo que ela não tenha o que rolar naquele sentido). Agora SÓ A JANELA leva o
  // contain; o que acontece com a roda dentro dela quem decide é o decidir() do bloco "Janela aberta" (o 1º bloco que
  // rola NAQUELA direção; no fim, para ali). Menus suspensos e popovers continuam com o contain por dentro.
  // 01/01/2027 (velocidade das planilhas): o "por dentro" era [class*="popover"] * e [class*="dropdown"] *; seletor de classe
  // "contém" seguido de * faz o navegador refazer a tela INTEIRA a cada classe que muda em qualquer elemento (~2 s por vez
  // numa planilha de 50 linhas, CPU 4x). Agora a caixa que rola dentro de um menu suspenso ou popover ganha data-saga-contem
  // quando o mouse passa, o dedo toca ou a roda gira (eixosAcertar, abaixo), antes de o navegador decidir para onde vai a roda.
  (document.head||html).appendChild(Object.assign(document.createElement('style'),{textContent:
    '[class*="modal"],[class*="popover"],[class*="dropdown"],[data-saga-contem],[class*="pop-"],dialog,.mo,.si-ov,[class*="visor"]{overscroll-behavior:contain;}'+
    // RODA NO EIXO CERTO (abaixo): caixa que rola só num sentido solta o OUTRO sentido
    '[data-saga-rola-eixo="x"]{overscroll-behavior-y:auto !important;}[data-saga-rola-eixo="y"]{overscroll-behavior-x:auto !important;}'}));

  // ===== RODA NO EIXO CERTO (31/12/2026, Dr. Victor) =====
  // Em TODO o sistema (com ou sem janela): caixa que rola só num sentido NUNCA segura a roda nem o dedo do OUTRO sentido.
  // Ex.: tabela larga (só para o lado) com overscroll-behavior:contain vindo de alguma regra da tela: a roda vertical em
  // cima dela tem de rolar a janela/página; lista de cartões (só para baixo) com contain: a roda inclinada e o Shift + roda
  // em cima dela têm de correr o quadro para o lado. A caixa ganha data-saga-rola-eixo="x" (rola só para o lado) ou "y"
  // (só para baixo) e a regra acima solta o outro sentido; a marca só entra quando o CSS da caixa segura o outro sentido e
  // sai sozinha quando a caixa passa a rolar nos dois (ou em nenhum). Conferido ao passar o mouse, ao tocar e a cada roda
  // (o navegador escolhe para onde vai a roda no começo do giro: se a marca entrou agora, este giro rola por aqui).
  var EIXO_PULA=/^(TD|TH|TR|TBODY|THEAD|TFOOT|SPAN|A|B|I|EM|STRONG|SMALL|LABEL|IMG|BR|svg|path|g|circle|rect|line|text|use|INPUT|BUTTON|OPTION)$/i,EIXO_ROLA=/(auto|scroll|overlay)/;
  var CONTEM_SEL='[class*="popover"],[class*="dropdown"]';
  function contemAcertar(el){
    if(el.hasAttribute('data-saga-contem'))return false;
    var p=el.parentElement;if(!p||!p.closest(CONTEM_SEL))return false;
    var cs=getComputedStyle(el);if(cs.overflowX==='visible'&&cs.overflowY==='visible')return false;
    el.setAttribute('data-saga-contem','');return true;
  }
  function eixoAcertar(el){
    var novo=false;try{novo=contemAcertar(el);}catch(e){}
    var cs=getComputedStyle(el),marca=el.getAttribute('data-saga-rola-eixo')||'',quer='';
    if(cs.overflowX!=='visible'||cs.overflowY!=='visible'){
      var rx=EIXO_ROLA.test(cs.overflowX)&&el.scrollWidth>el.clientWidth+1,ry=EIXO_ROLA.test(cs.overflowY)&&el.scrollHeight>el.clientHeight+1;
      quer=rx&&!ry?'x':(ry&&!rx?'y':'');
      if(quer&&quer!==marca&&(quer==='x'?cs.overscrollBehaviorY:cs.overscrollBehaviorX)==='auto')quer=''; // o CSS já solta: nada a marcar
    }
    if(quer===marca)return novo;
    if(quer)el.setAttribute('data-saga-rola-eixo',quer);else el.removeAttribute('data-saga-rola-eixo');
    return true;
  }
  function eixosAcertar(t){
    var mudou=false;
    for(var el=t&&t.nodeType===1?t:(t&&t.parentElement);el&&el!==document.body&&el!==html;el=el.parentElement){
      if(EIXO_PULA.test(el.tagName))continue;
      try{if(eixoAcertar(el))mudou=true;}catch(e){}
    }
    return mudou;
  }
  var eixoAlvo=null,eixoPedido=false;
  window.addEventListener('pointerover',function(ev){eixoAlvo=ev.target;if(eixoPedido)return;eixoPedido=true;
    requestAnimationFrame(function(){eixoPedido=false;var t=eixoAlvo;eixoAlvo=null;if(t&&t.isConnected)eixosAcertar(t);});},{capture:true,passive:true});
  window.addEventListener('touchstart',function(ev){eixosAcertar(ev.target);},{capture:true,passive:true});
  // A roda: se a marca entrou AGORA (a janela abriu embaixo do mouse parado, a tabela cresceu), este giro já foi
  // decidido pelo navegador com o CSS de antes: rola aqui mesmo o 1º bloco que rola naquela direção (dentro da janela
  // da frente, se houver uma; no fim, para ali, como o decidir()); os próximos giros vão sozinhos.
  window.addEventListener('wheel',function(ev){
    if(ev.ctrlKey||!eixosAcertar(ev.target))return;
    var dx=ev.deltaX,dy=ev.deltaY;if(ev.shiftKey&&!dx){dx=dy;dy=0;}
    if(Math.abs(dx)>Math.abs(dy))dy=0;else dx=0;
    var f=ev.deltaMode===1?40:(ev.deltaMode===2?innerHeight*0.9:1),eixo=dy?'y':'x',d=(dy||dx)*f;if(!d)return;
    var t=ev.target&&ev.target.nodeType===1?ev.target:(ev.target&&ev.target.parentElement);
    var jan=t&&t.closest?t.closest('[data-saga-janela-ativa]'):null;
    if(html.classList.contains('saga-janela-aberta')&&!jan)return; // fora da janela: o bloco "Janela aberta" segura
    for(var el=t;el&&el.nodeType===1&&el!==document.body&&el!==html;el=el.parentElement){
      var cs=getComputedStyle(el);
      var rola=eixo==='y'?(EIXO_ROLA.test(cs.overflowY)&&el.scrollHeight>el.clientHeight+1):(EIXO_ROLA.test(cs.overflowX)&&el.scrollWidth>el.clientWidth+1);
      if(rola){if(ev.cancelable)ev.preventDefault();if(eixo==='y')el.scrollTop+=d;else el.scrollLeft+=d;return;}
      if(el===jan)break;
    }
    if(!jan){var r=document.scrollingElement||html;if(ev.cancelable)ev.preventDefault();if(eixo==='y')r.scrollTop+=d;else r.scrollLeft+=d;}
  },{capture:true,passive:false});
})();

/* =====================================================================
   ABRIR EM ABA NOVA (08/12/2026, Dr. Victor; sugestão da equipe Tamires/Társila, aprovada por ele)
   Em TODO o sistema, clicar para abrir a FICHA do cliente, uma TAREFA (minhas_tarefas.html?tarefa=) ou uma
   INTIMAÇÃO (monitoramento_multi_oab.html?intimacao=) abre numa ABA NOVA do navegador; a tela de origem fica
   na aba dela, no mesmo lugar. Vale para links (<a href>, o navegador abre a aba nova) e para window.sagaIrPara
   (busca do topo, sino, Painel geral...). Exceções (decisão dele, 08/12): dentro de Minhas Tarefas e de Intimações
   o cartão continua abrindo a JANELA por cima da própria lista (não passa por aqui); link que deve ficar na
   mesma aba leva data-saga-mesma-aba. Tela nova: link comum para a ficha/tarefa/intimação já abre em aba nova.
   window.sagaAbrirNovaAba(url): abre em aba nova; se o navegador bloquear, abre na mesma aba.
   Aba nova sempre no NAVEGADOR (08/12 tarde): nasce vazia e depois vai para o endereço, para o SAGA instalado
   como aplicativo (Chrome/Edge) não "capturar" a aba; o clique comum no link também passa por aqui
   (Ctrl/Shift/botão do meio continuam com o navegador).
   ===================================================================== */
(function(){
  if(window.sagaAbrirNovaAba)return;
  window.sagaAppComAbas=function(){try{return matchMedia('(display-mode: tabbed)').matches;}catch(e){return false;}};
  window.sagaAppNoCelular=function(){
    try{var app=window.navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;
      return app&&matchMedia('(pointer: coarse)').matches&&!matchMedia('(pointer: fine)').matches;}catch(e){return false;}
  };
  var ITEM=/(?:^|\/)(?:ficha_cliente_padrao_metalico_FINAL\.html(?:[?#]|$)|minhas_tarefas\.html\?(?:[^#]*&)?tarefa=|monitoramento_multi_oab\.html\?(?:[^#]*&)?intimacao=)/;
  window.sagaEhItem=function(url){
    if(!url)return false;
    try{var u=new URL(String(url),location.href);if(u.origin!==location.origin)return false;return ITEM.test(u.pathname+u.search);}catch(e){return false;}
  };
  // 08/12 (tarde, Dr. Victor: "está abrindo o APLICATIVO do SAGA, não uma aba nova do navegador"): com o SAGA
  // instalado como aplicativo no Chrome/Edge, o navegador "captura" a aba nova que já nasce com o endereço do SAGA
  // e a joga na janela do aplicativo. A aba nasce VAZIA (about:blank, não é do SAGA, não é capturada) e só depois
  // vai para o endereço, na MESMA aba (replace: a página vazia não fica no voltar). Mesma origem: dá para mandar.
  window.sagaAbrirNovaAba=function(url){
    var abs=url;try{abs=new URL(String(url),location.href).href;}catch(e){}
    // 08/12 (bloco 590): no APLICATIVO do celular (instalado pela Tela de Início) não há abas: abrir "aba nova" levaria
    // ao Safari/Chrome, fora do app e sem o login; lá abre na mesma janela. Idem ao chegar pelo toque numa notificação.
    if(window.__sagaAvisoAqui||window.sagaAppNoCelular()){location.href=abs;return false;}
    // 08/12 (Dr. Victor): aplicativo do computador COM ABAS (modo "tabbed" do Chrome/Edge): a aba nova abre DENTRO do app
    if(window.sagaAppComAbas()){var wa=null;try{wa=window.open(abs,'_blank');}catch(e){}if(wa){try{wa.opener=null;}catch(e){}return true;}location.href=abs;return false;}
    var w=null;try{w=window.open('about:blank','_blank');}catch(e){}
    if(w){
      try{w.opener=null;}catch(e){}
      try{w.location.replace(abs);return true;}catch(e){}
      try{w.location.href=abs;return true;}catch(e){}
      try{w.close();}catch(e){}
    }
    location.href=abs;return false; // navegador bloqueou a aba nova: abre aqui mesmo
  };
  document.addEventListener('click',function(e){
    if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    var a=e.target&&e.target.closest&&e.target.closest('a[href]');
    if(!a||a.hasAttribute('download')||a.hasAttribute('data-saga-mesma-aba'))return;
    var t=(a.getAttribute('target')||'').toLowerCase();if(t&&t!=='_self'&&t!=='_blank')return;
    if(!window.sagaEhItem(a.href))return;
    a.setAttribute('target','_blank');
    var rel=(a.getAttribute('rel')||'');if(!/noopener/.test(rel))a.setAttribute('rel',(rel+' noopener').trim());
  },true);
  // depois que a tela tratou o clique (se ela não tratou): abre pela aba vazia, para o aplicativo instalado
  // não pegar a aba nova; se alguém parar o clique antes, fica o target _blank acima
  window.addEventListener('click',function(e){
    if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    var a=e.target&&e.target.closest&&e.target.closest('a[href]');
    if(!a||a.hasAttribute('download')||a.hasAttribute('data-saga-mesma-aba'))return;
    if((a.getAttribute('target')||'').toLowerCase()!=='_blank'||!window.sagaEhItem(a.href))return;
    if(window.sagaAppComAbas())return; // app com abas: o próprio navegador abre a aba dentro do app
    e.preventDefault();window.sagaAbrirNovaAba(a.href);
  },false);
})();

/* =====================================================================
   NOTIFICAÇÕES NO APARELHO (08/12/2026, Dr. Victor; bloco 590): o SAGA como aplicativo (manifest.webmanifest)
   e o service worker mínimo (sw.js: só push, sem guardar nada). Tocar numa notificação: (1) com o SAGA aberto,
   o sw.js manda {saga:'push-abrir', url} para a janela, que vai para lá pela troca de tela do SAGA; (2) com o
   SAGA fechado, abre o endereço do aviso com ?saga_aviso=<id do aviso do sino>: depois de conferir o login, o
   SAGA abre o aviso como se fosse clicado no sino (marca como lido e vai ao item exato), na MESMA janela.
   ===================================================================== */
(function(){
  if(window.__sagaPushLigado)return;window.__sagaPushLigado=true;
  if(window.top!==window)return;
  function ir(url){
    var u;try{u=new URL(String(url||''),location.href);}catch(e){return;}
    if(u.origin!==location.origin||!/\.html$/.test(u.pathname))return;
    var id=u.searchParams.get('saga_aviso');
    if(id&&/^[0-9a-f-]{36}$/i.test(id)){abrirAviso(id,u.href);return;}
    window.__sagaAvisoAqui=true;
    if(window.sagaIrPara)window.sagaIrPara(u.href);else location.href=u.href;
  }
  try{if(navigator.serviceWorker)navigator.serviceWorker.addEventListener('message',function(e){
    var d=e&&e.data;if(d&&d.saga==='push-abrir'&&typeof d.url==='string')ir(d.url);
  });}catch(e){}
  async function abrirAviso(id,reserva){
    window.__sagaAvisoAqui=true;
    try{
      for(var i=0;i<100&&!(window.SagaUI&&window.SagaUI.abrirNotificacao&&window._sb&&window.sagaPerfil);i++)await new Promise(function(r){setTimeout(r,100);});
      if(!window.SagaUI||!window._sb)throw new Error('o SAGA não terminou de abrir');
      try{await window.sagaPerfil();}catch(e){}
      var r=await window._sb.from('notificacoes').select('id,tipo,resumo,referencia_tabela,referencia_id,lida,criado_em').eq('id',id).maybeSingle();
      if(r.error)throw r.error;
      if(r.data){await window.SagaUI.abrirNotificacao(r.data);return;}
    }catch(e){try{console.warn('[SAGA] aviso da notificação não abriu: '+(e&&e.message||e));}catch(x){}}
    if(reserva&&reserva.split('?')[0]!==location.href.split('?')[0]){var u=new URL(reserva);u.searchParams.delete('saga_aviso');location.href=u.href;}
  }
  // chegou pela notificação com o SAGA fechado: tira a marca do endereço e abre o aviso
  try{
    var aq=new URL(location.href),idAviso=aq.searchParams.get('saga_aviso');
    if(idAviso){
      aq.searchParams.delete('saga_aviso');
      try{history.replaceState(history.state,'',aq.pathname+aq.search+aq.hash);}catch(e){}
      if(/^[0-9a-f-]{36}$/i.test(idAviso)){
        var vai=function(){abrirAviso(idAviso,null);};
        if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',vai,{once:true});else vai();
      }
    }
  }catch(e){}
})();

/* =====================================================================
   VOLTAR SEM PERDER OS FILTROS (17/11, Dr. Victor)
   Ao VOLTAR (botão do mouse, seta do navegador) ou AVANÇAR para uma tela, ela aparece como estava:
   filtros, busca, página, aba, visão e rolagem. Abrir pelo MENU (ou por link) é uma entrada nova
   no histórico e continua abrindo LIMPA (regra de 09/11 das planilhas). F5 também abre limpa.
   Cada entrada do histórico ganha um código (history.state.sagaEntrada); ao sair da tela
   (pagehide), cada tela registrada grava o seu estado em sessionStorage 'saga-volta:<código>'
   (só nesta aba). Tela que quer isso chama, DEPOIS de montar os filtros e os dados:
     SagaVolta.registrar('chave', {ler:function(){return {...}}, aplicar:function(o){...}, rolagem:['#seletor']})
   aplicar() só é chamado quando a tela foi aberta pelo voltar/avançar e há estado guardado.
   08/12/2026 (Dr. Victor; sugestão da equipe, aprovada por ele): trocar de tela pelo MENU (ou link comum) e voltar
   também traz a tela EXATAMENTE como estava, e o F5 também. Além do estado por entrada do histórico, o estado fica
   guardado POR TELA nesta aba (sessionStorage 'saga-volta-tela:<caminho + fase/tela/minha>'; a aba de dentro da tela, ?aba=, volta pelo 'saga-abas:'), usado quando não
   há estado da entrada. Abre LIMPA: (1) o botão "Limpar filtros" da tela (o estado limpo é o que fica guardado);
   (2) clicar no item do menu da PRÓPRIA tela em que já está (sagaIrPara marca 'saga-volta-limpar'); (3) link que
   chega com outros parâmetros (ex.: ?prazo=atrasadas, ?processo=, ?tarefa=) abre como o link pede. Aba nova
   começa limpa (cada aba lembra a sua).
   ===================================================================== */
(function(){
  if(window.SagaVolta)return;
  var PREF='saga-volta:';
  var nav=null;try{nav=performance.getEntriesByType('navigation')[0];}catch(e){}
  var voltando=!!(nav&&nav.type==='back_forward');
  function lerId(){var st=history.state;return st&&typeof st==='object'&&st.sagaEntrada?String(st.sagaEntrada):null;}
  function gravarId(id){try{var st=history.state;var novo=(st&&typeof st==='object')?Object.assign({},st):{};novo.sagaEntrada=id;history.replaceState(novo,'',location.href);}catch(e){}}
  var idCarga=lerId(),dados=null;
  // tela = caminho + os parâmetros que dizem QUAL tela é (Jurídico × Captação, aba de Modelos/Teses, Meus honorários)
  var IDENT=['fase','tela','minha'],TRANSIT=['saga_v','aba']; // a aba de dentro da tela (Teses, Modelos...) é lembrada à parte (saga-abas:)
  function chaveTela(url){
    try{var u=new URL(url||location.href,location.href);var ps=[];IDENT.forEach(function(k){var v=u.searchParams.get(k);if(v!=null&&v!=='')ps.push(k+'='+v);});
      return u.pathname+(ps.length?'?'+ps.join('&'):'');}catch(e){return location.pathname;}
  }
  function soIdentidade(url){
    try{var u=new URL(url||location.href,location.href);var ok=true;u.searchParams.forEach(function(v,k){if(IDENT.indexOf(k)<0&&TRANSIT.indexOf(k)<0)ok=false;});return ok;}catch(e){return true;}
  }
  var PREF_TELA='saga-volta-tela:',chaveCarga=chaveTela();
  var pediuLimpa=false;try{pediuLimpa=sessionStorage.getItem('saga-volta-limpar')===chaveCarga;sessionStorage.removeItem('saga-volta-limpar');}catch(e){}
  if(voltando&&idCarga){try{dados=JSON.parse(sessionStorage.getItem(PREF+idCarga)||'null');}catch(e){}if(dados&&dados.caminho!==location.pathname)dados=null;}
  // 08/12: sem estado da entrada (abriu pelo menu, por link comum ou F5): o último estado desta tela nesta aba
  if(!dados&&!pediuLimpa&&soIdentidade()){try{dados=JSON.parse(sessionStorage.getItem(PREF_TELA+chaveCarga)||'null');}catch(e){}if(dados&&dados.caminho!==location.pathname)dados=null;}
  if(pediuLimpa)try{sessionStorage.removeItem(PREF_TELA+chaveCarga);}catch(e){}
  if(!idCarga){idCarga=Date.now().toString(36)+Math.random().toString(36).slice(2,8);gravarId(idCarga);}
  var registros={};
  function limpar(){
    try{var ks=[];for(var i=0;i<sessionStorage.length;i++){var k=sessionStorage.key(i);if(k&&k.indexOf(PREF)===0)ks.push(k);}
      if(ks.length<=40)return;
      ks.map(function(k){var t=0;try{t=JSON.parse(sessionStorage.getItem(k)).t||0;}catch(e){}return {k:k,t:t};})
        .sort(function(a,b){return a.t-b.t;}).slice(0,ks.length-40).forEach(function(o){sessionStorage.removeItem(o.k);});
    }catch(e){}
  }
  function salvar(){
    if(!Object.keys(registros).length)return;
    // a tela pode ter trocado o history.state (replaceState(null...)): o código volta para a entrada
    var id=lerId();if(!id){id=idCarga;gravarId(id);}
    var d={caminho:location.pathname,t:Date.now(),rol:{x:window.scrollX,y:window.scrollY},el:{},telas:{}};
    Object.keys(registros).forEach(function(k){
      var r=registros[k];
      try{d.telas[k]=r.ler();}catch(e){}
      (r.rolagem||[]).forEach(function(sel){var el=document.querySelector(sel);if(el)d.el[sel]={x:el.scrollLeft,y:el.scrollTop};});
    });
    try{var js=JSON.stringify(d);sessionStorage.setItem(PREF+id,js);sessionStorage.setItem(PREF_TELA+chaveTela(),js);limpar();}catch(e){}
  }
  window.addEventListener('pagehide',salvar);
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')salvar();});
  function restaurarRolagem(seletores){
    if(!dados)return;
    var tent=0,parar=false;
    function cancelar(){parar=true;}
    ['wheel','touchstart','keydown','mousedown'].forEach(function(ev){window.addEventListener(ev,cancelar,{once:true,passive:true,capture:true});});
    (function passo(){
      if(parar)return;tent++;var ok=true;
      if(dados.rol&&(dados.rol.y||dados.rol.x)){window.scrollTo(dados.rol.x,dados.rol.y);if(Math.abs(window.scrollY-dados.rol.y)>2)ok=false;}
      seletores.forEach(function(sel){var el=document.querySelector(sel),p=dados.el&&dados.el[sel];if(!el||!p)return;
        el.scrollLeft=p.x;el.scrollTop=p.y;if(Math.abs(el.scrollTop-p.y)>2||Math.abs(el.scrollLeft-p.x)>2)ok=false;});
      if(!ok&&tent<40)setTimeout(passo,100);
    })();
  }
  window.SagaVolta={
    voltando:voltando,
    // 08/12: true quando a tela abriu com um estado guardado (voltar, menu ou F5)
    comEstado:!!dados,
    chaveTela:chaveTela,
    // clicar no menu da PRÓPRIA tela abre limpa (sagaIrPara chama antes de navegar)
    marcarLimpeza:function(url){try{if(chaveTela(url)===chaveTela()&&soIdentidade(url))sessionStorage.setItem('saga-volta-limpar',chaveTela(url));}catch(e){}},
    // estado guardado desta tela (ou null): para a tela que precisa saber ANTES de carregar os dados
    estado:function(chave){return dados&&dados.telas&&dados.telas[chave]!=null?dados.telas[chave]:null;},
    registrar:function(chave,o){
      registros[chave]=o;
      var est=this.estado(chave);
      if(est==null||o._aplicado)return false;
      o._aplicado=true;
      try{if(o.aplicar)o.aplicar(est);}catch(e){if(window.console)console.warn('SagaVolta: não consegui pôr a tela como estava',e);}
      restaurarRolagem(o.rolagem||[]);
      return true;
    },
    salvar:salvar
  };
})();

/* ===== Gráficos metalizados (19/11, Dr. Victor: "colocar todos e eu seleciono qual quero usar") =====
   Cada pessoa escolhe em Configurações > Preferências > Gráficos (acompanha a conta, chaves saga-graf-*):
   acabamento (saga-graf-acabamento: atual, escovado, cromo, esmalte, vidro, acetinado), formato da rosca
   (saga-graf-rosca: hoje, premium) e cores das fatias (saga-graf-cores: tema, variadas).
   Fica no html: data-graf, data-graf-rosca, data-graf-cores. Barras feitas em HTML ganham o brilho pelo
   saga_tema.css (bloco "GRÁFICOS METALIZADOS"); desenho em SVG pede a tinta a sagaGraficos.tinta(cor,{ref,forma})
   (forma anel/barra/coluna) e as roscas usam sagaGraficos.fatia(...). Mudou a escolha, o tema ou o claro/escuro:
   evento 'saga-graficos-mudou' no document (os gráficos se redesenham). */
(function(){
  'use strict';
  var NS='http://www.w3.org/2000/svg';
  var ACAB=['atual','escovado','cromo','esmalte','vidro','acetinado'],ROSCA=['hoje','premium'],CORES=['tema','variadas'];
  var NOMES={atual:'Como hoje',escovado:'Metal escovado',cromo:'Cromo polido',esmalte:'Esmalte com friso',vidro:'Vidro metalizado',acetinado:'Titânio acetinado'};
  var DESC={atual:'Cor chapada, sem brilho (o de sempre).',escovado:'Faixas de luz na diagonal, como alumínio escovado.',cromo:'Volume de tubo com reflexo forte. O mais chamativo.',esmalte:'Cor lisa com friso de metal (prata ou ouro, conforme o tema).',vidro:'Cor translúcida, borda clara e reflexo no alto.',acetinado:'Degradê suave e fosco. O mais discreto.'};
  // cores variadas das fatias: conferidas (contraste e daltonismo) no claro e no escuro
  var VARIADAS={escuro:['#3987e5','#d95926','#199e70','#c98500','#d55181','#0ca30c','#9085e9','#e66767'],claro:['#2a78d6','#eb6834','#1baf7a','#eda100','#e87ba4','#008300','#6250d6','#e34948']};
  function ler(k,l,p){try{var v=localStorage.getItem(k);return l.indexOf(v)>=0?v:p;}catch(e){return p;}}
  // 19/11 (Dr. Victor, decisão final): SEM escolha. Padrão único do sistema para todos: Metal escovado, rosca como
  // hoje e as cores das fatias do próprio tema. O quadro de Preferências saiu; as escolhas antigas são apagadas.
  var PADRAO={acabamento:'escovado',rosca:'hoje',cores:'tema'};
  function estado(){return {acabamento:PADRAO.acabamento,rosca:PADRAO.rosca,cores:PADRAO.cores};}
  try{['saga-graf-acabamento','saga-graf-rosca','saga-graf-cores'].forEach(function(k){if(localStorage.getItem(k)!==null)localStorage.removeItem(k);});}catch(e){}
  var S=null;
  function avisar(){document.dispatchEvent(new CustomEvent('saga-graficos-mudou',{detail:S}));}
  function aplicar(){
    var s=estado(),h=document.documentElement,mudou=!S||s.acabamento!==S.acabamento||s.rosca!==S.rosca||s.cores!==S.cores;S=s;
    h.setAttribute('data-graf',s.acabamento);h.setAttribute('data-graf-rosca',s.rosca);h.setAttribute('data-graf-cores',s.cores);
    if(mudou&&document.body)avisar();return s;
  }
  aplicar();
  window.addEventListener('storage',function(e){if(!e.key||e.key.indexOf('saga-graf-')===0)aplicar();});
  document.addEventListener('saga-preferencias-chegaram',function(e){var ks=(e.detail&&e.detail.chaves)||[];if(ks.some(function(k){return String(k).indexOf('saga-graf-')===0;}))aplicar();});
  // tema ou claro/escuro trocou: as tintas do SVG são refeitas
  var aguardando=null;
  function temaMudou(){if(aguardando)return;aguardando=setTimeout(function(){aguardando=null;avisar();},60);}
  try{new MutationObserver(temaMudou).observe(document.documentElement,{attributes:true,attributeFilter:['data-cor']});}catch(e){}
  function vigiarBody(){try{new MutationObserver(temaMudou).observe(document.body,{attributes:true,attributeFilter:['data-theme']});}catch(e){}}
  if(document.body)vigiarBody();else document.addEventListener('DOMContentLoaded',vigiarBody);

  // ---- cores ----
  var tela=null,memo={},memoChave='';
  // 02/12 (Dr. Victor: "Minhas Tarefas muito lenta"): cada cor que não é #rrggbb (ex.: var(--gold)) era medida pondo um
  // <span> na página e lendo o estilo dele; a cada mudança na tela o pintor automático fazia isso para cada rosca e o
  // navegador recalculava o estilo da página INTEIRA a cada medida (0,9 s por redesenho no computador lento). Agora a
  // medida fica guardada até o tema, a cor, o claro/escuro ou o metalizado mudarem.
  function chaveTema(){var h=document.documentElement,b=document.body;return (h.getAttribute('data-cor')||'')+'|'+(b?b.getAttribute('data-theme'):'')+'|'+h.className.indexOf('saga-metal');}
  function rgb(cor,ref){
    var m=/^#([0-9a-f]{6})$/i.exec(String(cor||'').trim());
    if(m){var n=parseInt(m[1],16);return [n>>16&255,n>>8&255,n&255];}
    var ck=chaveTema();if(ck!==memoChave){memo={};memoChave=ck;}
    var k=String(cor);if(memo[k])return memo[k].slice();
    var v=rgbMedir(cor,ref);if(ref&&ref.isConnected)memo[k]=v.slice();return v;
  }
  function rgbMedir(cor,ref){
    var pai=ref&&ref.isConnected?(ref instanceof SVGElement?(ref.ownerSVGElement||ref).parentNode:ref):document.body;
    if(!pai)return [128,128,128];
    var s=document.createElement('span');s.style.cssText='position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';s.style.color=cor;
    pai.appendChild(s);var c=getComputedStyle(s).color;s.remove();
    try{if(!tela){tela=document.createElement('canvas');tela.width=tela.height=1;}var x=tela.getContext('2d',{willReadFrequently:true});x.clearRect(0,0,1,1);x.fillStyle='#000';x.fillStyle=c;x.fillRect(0,0,1,1);var d=x.getImageData(0,0,1,1).data;return [d[0],d[1],d[2]];}
    catch(e){var p=String(c).match(/[\d.]+/g);return p?[+p[0],+p[1],+p[2]]:[128,128,128];}
  }
  function hx(a){return '#'+a.map(function(v){v=Math.max(0,Math.min(255,Math.round(v)));return (v<16?'0':'')+v.toString(16);}).join('');}
  function mix(a,b,t){return hx(a.map(function(v,i){return v+(b[i]-v)*t;}));}
  function friso(){var c=document.documentElement.getAttribute('data-cor')||'';return /grafite|ambar|ouro|mel|cafe|marsala|natal/.test(c)?['#fff2c4','#9c7a35']:['#f4f7fa','#7d8794'];}
  function paradas(ac,a){
    var L=function(t){return mix(a,[255,255,255],t);},D=function(t){return mix(a,[0,0,0],t);},C=hx(a),f=friso();
    if(ac==='cromo')return [[0,D(.55)],[.16,C],[.36,L(.6)],[.5,L(.2)],[.7,D(.22)],[.9,D(.5)],[1,L(.25)]];
    if(ac==='esmalte')return [[0,f[0]],[.07,f[1]],[.13,D(.12)],[.5,L(.1)],[.62,C],[.87,D(.2)],[.93,f[1]],[1,f[0]]];
    if(ac==='vidro')return [[0,L(.65),.95],[.09,C,.5],[.45,L(.25),.6],[.8,C,.72],[.91,L(.4),.9],[1,L(.7),1]];
    if(ac==='acetinado')return [[0,L(.24)],[.55,C],[1,D(.2)]];
    return [[0,L(.3)],[.17,D(.28)],[.36,L(.42)],[.48,C],[.6,D(.3)],[.78,L(.32)],[1,D(.36)]];
  }
  function htmlParadas(l){return l.map(function(p){return '<stop offset="'+(+p[0]).toFixed(4)+'" stop-color="'+p[1]+'"'+(p[2]!=null?' stop-opacity="'+p[2]+'"':'')+'/>';}).join('');}
  var defs=null,feitos={};
  function caixa(){
    if(defs&&defs.isConnected)return defs;
    var s=document.createElementNS(NS,'svg');s.setAttribute('width','0');s.setAttribute('height','0');s.setAttribute('aria-hidden','true');s.setAttribute('focusable','false');s.id='sagaGraficosTintas';
    s.style.cssText='position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    defs=document.createElementNS(NS,'defs');s.appendChild(defs);document.body.appendChild(s);feitos={};return defs;
  }
  // tinta(cor,{ref, forma:'anel'|'barra'|'coluna', cx, cy, ri, ro}) -> 'url(#...)' ou a própria cor (Como hoje)
  function tinta(cor,o){
    o=o||{};var ac=o.acabamento||S.acabamento;if(ac==='atual'||!document.body)return cor;
    var a=rgb(cor,o.ref),forma=o.forma||'barra',id='sgg-'+ac+'-'+forma+'-'+hx(a).slice(1)+'-'+(friso()[1].slice(1));
    if(forma==='anel')id+=('-'+o.cx+'-'+o.cy+'-'+o.ri+'-'+o.ro).replace(/\./g,'_');
    var d=caixa();if(feitos[id]&&document.getElementById(id))return 'url(#'+id+')';
    var st=paradas(ac,a),g;
    if(forma==='anel'){
      if(ac==='escovado')g='<linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="'+(o.cx-o.ro)+'" y1="'+(o.cy-o.ro)+'" x2="'+(o.cx+o.ro)+'" y2="'+(o.cy+o.ro)+'">'+htmlParadas(st)+'</linearGradient>';
      else{var k=o.ri/o.ro;st=st.map(function(p){return [k+p[0]*(1-k),p[1],p[2]];});st.unshift([0,st[0][1],st[0][2]]);g='<radialGradient id="'+id+'" gradientUnits="userSpaceOnUse" cx="'+o.cx+'" cy="'+o.cy+'" r="'+o.ro+'">'+htmlParadas(st)+'</radialGradient>';}
    }else{
      var dir=forma==='coluna'?(ac==='escovado'?'x2="0.35" y2="1"':'x2="1" y2="0"'):(ac==='escovado'?'x2="1" y2="0.35"':'x2="0" y2="1"');
      g='<linearGradient id="'+id+'" x1="0" y1="0" '+dir+'>'+htmlParadas(st)+'</linearGradient>';
    }
    d.insertAdjacentHTML('beforeend',g);feitos[id]=1;return 'url(#'+id+')';
  }
  // fatia da rosca (stroke-dasharray num círculo): no formato premium, pontas arredondadas e espaço maior
  function larguraAnel(base,rosca){base=base||14;return (rosca||S.rosca)==='premium'?Math.round(base*1.3):base;}
  function fatia(c,o){
    var prem=(o.rosca||S.rosca)==='premium',w=o.w||larguraAnel(14,o.rosca),g=o.separar?(prem?5:2.2):0,d,ini,cap='butt';
    if(prem&&o.separar&&o.len-g-w>0.5){d=o.len-g-w;ini=o.acc+g/2+w/2;cap='round';} // fatia única (sem separar): anel inteiro, sem corte no alto
    else if(prem&&o.separar){d=Math.max(0,o.len-g);ini=o.acc+g/2;}
    else{d=Math.max(0,o.len-g);ini=o.acc;}
    var arco=d.toFixed(2)+' '+(o.circ-d).toFixed(2),off=(-ini).toFixed(2);
    if(c.getAttribute('stroke-dasharray')!==arco)c.setAttribute('stroke-dasharray',arco);
    if(c.getAttribute('stroke-dashoffset')!==off)c.setAttribute('stroke-dashoffset',off);
    c.style.strokeLinecap=cap;return arco;
  }
  function coresVariadas(){var claro=document.body&&document.body.getAttribute('data-theme')==='light';return VARIADAS[claro?'claro':'escuro'].slice();}
  // ---- PINTOR AUTOMÁTICO (19/11, Dr. Victor: "todo lugar que tiver esse tipo de gráfico tem que atualizar") ----
  // Qualquer rosca de qualquer tela (círculo SVG com stroke-dasharray) e qualquer forma marcada com data-sg="barra|coluna"
  // recebe o acabamento escolhido, sem a tela precisar fazer nada; gráfico novo já vale sozinho. As roscas que já se
  // pintam pelo motor (.sr-fatia, .tr-fatia, .pr-fatia, .si-fatia e as prévias das Preferências) ficam de fora;
  // [data-sg-ignorar] tira um bloco do pintor. A cor original fica em data-sg-cor ("Como hoje" a devolve).
  var SEL_AUTO='svg circle[stroke-dasharray]:not(.sr-fatia):not(.tr-fatia):not(.pr-fatia):not(.si-fatia):not(.trilho),svg [data-sg]';
  function autoPintar(){
    if(!document.body)return;var ac=S.acabamento;
    document.querySelectorAll(SEL_AUTO).forEach(function(el){try{
      if(el.closest('[data-sg-ignorar],.pr-graf,#sagaGraficosTintas'))return;
      var tipo=el.getAttribute('data-sg')||'anel',prop=tipo==='anel'?'stroke':'fill';
      var cor=el.getAttribute('data-sg-cor');
      if(!cor){cor=el.style[prop]||el.getAttribute(prop);if(!cor||cor==='none'||/^url\(/.test(cor))return;el.setAttribute('data-sg-cor',cor);}
      var nova;
      if(ac==='atual')nova=cor;
      else if(tipo==='anel'){var r=parseFloat(el.getAttribute('r'))||0;if(r<6)return;var w=parseFloat(getComputedStyle(el).strokeWidth)||parseFloat(el.getAttribute('stroke-width'))||8;
        nova=tinta(cor,{ref:el,forma:'anel',cx:parseFloat(el.getAttribute('cx'))||0,cy:parseFloat(el.getAttribute('cy'))||0,ri:Math.max(0,r-w/2),ro:r+w/2});}
      else nova=tinta(cor,{ref:el,forma:tipo==='coluna'?'coluna':'barra'});
      if(el.style[prop]!==nova)el.style[prop]=nova;
    }catch(e){}});
  }
  var autoPedido=0;
  function pedirAuto(){if(autoPedido)return;autoPedido=requestAnimationFrame(function(){autoPedido=0;autoPintar();});}
  document.addEventListener('saga-graficos-mudou',pedirAuto);
  function ligarAuto(){
    try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var t=ms[i].target;if(t&&t.closest&&t.closest('#sagaGraficosTintas'))continue;pedirAuto();return;}}).observe(document.body,{childList:true,subtree:true});}catch(e){}
    pedirAuto();
  }
  if(document.body)ligarAuto();else document.addEventListener('DOMContentLoaded',ligarAuto);
  window.sagaGraficos={
    pintarAgora:autoPintar,
    ACABAMENTOS:ACAB.slice(),NOMES:NOMES,DESCRICOES:DESC,
    estado:function(){return {acabamento:S.acabamento,rosca:S.rosca,cores:S.cores};},
    definir:function(){/* sem escolha desde 19/11: padrão único (Metal escovado) */},
    // anel(c,{cor,len,acc,circ,separar,ref,r}): pinta e desenha uma fatia de rosca de círculo (r padrão 40, centro 50,50)
    anel:function(c,o){var r=o.r||40,w=larguraAnel(14);c.style.stroke=tinta(o.cor,{ref:o.ref||c,forma:'anel',cx:50,cy:50,ri:r-w/2,ro:r+w/2});return fatia(c,{len:o.len,acc:o.acc,circ:o.circ||2*Math.PI*r,separar:o.separar,w:w});},
    tinta:tinta,fatia:fatia,larguraAnel:larguraAnel,coresVariadas:coresVariadas,rgb:function(c,r){return hx(rgb(c,r));}
  };
})();

/* ===== Versão nova do SAGA (19/11, Dr. Victor: "aplico no sistema, vou em outra parte e não está aplicando") =====
   O site (GitHub Pages) deixa cada tela guardada no navegador por até ~10 min: uma tela aberta logo depois de uma
   publicação podia vir com os arquivos antigos (o Ctrl+F5 só renova a tela em que se está). Ao abrir, a tela confere
   versao.txt (gravado pelo ferramentas/versionar.py) e, se a versão no ar for mais nova que a dela, recarrega sozinha
   antes de a pessoa mexer (uma vez por versão, nesta aba); se a pessoa já mexeu, aparece o aviso "Atualizar agora". */
(function(){
  // 24/11 (Dr. Victor: "a tela inteira pisca"): recarregar a tela como uma TROCA de tela (o navegador faz a passagem
  // suave e o menu lateral e a barra de cima ficam parados) em vez do recarregar comum (F5), que apaga tudo e desenha
  // de novo. Primeiro baixa a tela nova do servidor (cache 'reload', como o F5), depois troca para ela no mesmo lugar
  // do histórico. Endereço com # (a troca viraria só um pulo na página) ou erro: recarrega do jeito comum.
  // 25/11 (Dr. Victor, REGRA SUPREMA): o location.replace para o MESMO endereço o navegador trata como recarregar
  // (F5): sem a passagem suave, a tela INTEIRA apaga (medido: um quadro todo vazio, sem menu nem barra). Agora o
  // destino leva a marca ?saga_v= (tirada do endereço logo ao abrir, no topo deste arquivo): para o navegador é uma
  // troca de tela comum, com o menu e a barra parados, e a tela vem nova do servidor (endereço que ele não guardou).
  window.sagaRecarregar=function(){
    var url=location.href.split('#')[0];
    if(location.hash||!window.fetch){location.reload();return;}
    var destino=url.replace(/([?&])saga_v=[^&]*(&|$)/,function(m,a,b){return b?a:'';}).replace(/[?&]$/,'');
    destino+=(destino.indexOf('?')>=0?'&':'?')+'saga_v='+Date.now().toString(36);
    // a cópia guardada da tela (sem a marca) também é renovada, para as próximas aberturas
    try{fetch(url,{cache:'reload',credentials:'same-origin'}).then(function(){},function(){});}catch(e){}
    try{location.replace(destino);}catch(e){location.reload();}
  };
  try{
    var sc=document.currentScript,m=sc&&/^\d{12}$/.exec(sc.getAttribute('data-versao')||'');
    // tela guardada pelo navegador de antes de 26/12 (sem a marca): vale a data e hora do ?v= de então
    if(sc&&!m&&!sc.hasAttribute('data-versao'))m=/20\d{10}$/.exec((/[?&]v=(\d{12})/.exec(sc.src||'')||[])[1]||'');
    if(m)window.SAGA_VERSAO=m[0];
    if(window.top!==window)return;
    // 26/12 (velocidade): cada arquivo tem a sua própria versão (?v=, tirada do conteúdo); a da PUBLICAÇÃO vem no
    // data-versao da linha deste arquivo na tela, gravada pelo ferramentas/versionar.py
    var minha=window.SAGA_VERSAO;if(!minha)return;
    var mexeu=false,inicio=Date.now();
    // passagem do navegador que trouxe esta tela (view transition): a troca para a versão nova espera ela terminar
    // (trocar no meio dela deixava a tela inteira vazia por ~0,4 s, medido no teste da troca de tela)
    var passagem=null;
    try{window.addEventListener('pagereveal',function(ev){if(ev.viewTransition)passagem=ev.viewTransition.finished.catch(function(){});},{once:true});}catch(e){}
    ['pointerdown','keydown'].forEach(function(ev){window.addEventListener(ev,function(){mexeu=true;},{capture:true,once:true});});
    function avisar(){
      if(document.getElementById('sagaVersaoNova'))return;
      var d=document.createElement('div');d.id='sagaVersaoNova';d.setAttribute('role','status');
      d.style.cssText='position:fixed;left:50%;bottom:18px;z-index:2147483000;display:flex;align-items:center;gap:12px;padding:10px 12px 10px 16px;border-radius:14px;'+
        'background:var(--panel,#212e44);color:var(--text,#e7eaf0);border:1px solid var(--border,rgba(255,255,255,.14));box-shadow:0 14px 34px -12px rgba(0,0,0,.55);font:13px Montserrat,Arial,sans-serif;'+
        'opacity:0;transform:translate(-50%,10px);transition:opacity .32s cubic-bezier(.22,.78,.25,1),transform .32s cubic-bezier(.22,.78,.25,1);max-width:calc(100vw - 32px)';
      d.innerHTML='<span>Há uma versão nova do SAGA.</span><button type="button" class="btn-primary" style="white-space:nowrap">Atualizar agora</button>';
      d.querySelector('button').onclick=function(){window.sagaRecarregar();};
      document.body.appendChild(d);requestAnimationFrame(function(){requestAnimationFrame(function(){d.style.opacity='1';d.style.transform='translate(-50%,0)';});});
    }
    fetch('versao.txt?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.text():'';}).then(function(t){
      var nova=(String(t).match(/\d{12}/)||[])[0];if(!nova||nova<=minha)return;
      var chave='saga-recarregou-'+nova,ja=null;try{ja=sessionStorage.getItem(chave);}catch(e){}
      if(!ja&&!mexeu&&Date.now()-inicio<8000){
        // 25/11: só troca DEPOIS de a tela ter aparecido (menu e barra desenhados): a passagem do navegador precisa
        // da imagem da tela de agora para segurar o menu e a barra. Trocar antes (o versao.txt costuma chegar antes da
        // 1ª imagem) deixava um quadro todo vazio: "pisca a tela inteira".
        var feito=false;
        var trocar=function(){if(feito)return;feito=true;
          if(mexeu||Date.now()-inicio>=8000){if(document.body)avisar();return;}
          try{sessionStorage.setItem(chave,'1');}catch(e){}
          var ir=function(){requestAnimationFrame(function(){requestAnimationFrame(function(){window.sagaRecarregar();});});};
          var vt=document.activeViewTransition;
          var fimVt=vt&&vt.finished?vt.finished.catch(function(){}):passagem;
          if(fimVt)Promise.race([fimVt,new Promise(function(ok){setTimeout(ok,1500);})]).then(ir);else ir();};
        var apareceu=function(){return !document.documentElement.classList.contains('saga-entrando')&&!!document.body;};
        if(apareceu())trocar();
        else{
          var ob=new MutationObserver(function(){if(apareceu()){ob.disconnect();trocar();}});
          ob.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
          setTimeout(function(){ob.disconnect();if(!feito){feito=true;if(document.body)avisar();else document.addEventListener('DOMContentLoaded',avisar);}},8000);
        }
        return;
      }
      if(document.body)avisar();else document.addEventListener('DOMContentLoaded',avisar);
    }).catch(function(){});
  }catch(e){}
})();
