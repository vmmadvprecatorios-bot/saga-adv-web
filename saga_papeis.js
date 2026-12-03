/* PAPÉIS DE PAREDE GUARDADOS NO SAGA (03/12/2026, Dr. Victor pelo Diário 5; blocos 525 a 528).
   Configurações > Preferências > Vidro: galeria PESSOAL (preferencias-imagens/<id do login>/galeria/, só a pessoa vê,
   até 20; miniatura em galeria-mini/) e galeria do ESCRITÓRIO (lugar fundos-escritorio: todos leem, só o administrador
   põe e tira; até 30). Clique = usa na hora (sagaSinc.usarImagem: cópia neste aparelho, a conta guarda só o caminho).
   Preferências > Equipe (só o administrador): galeria do escritório, regra do escritório (cada um escolhe | fixar para
   todos, com ou sem a cor) e cada colaborador (regra | livre | fixado só para ele): fundo_escritorio_salvar,
   usuario_fundo_salvar, fundos_equipe. Fixado: saga_inicio traz 'fundo' e o saga_ui.js aplica (sagaFundoFixo).
   Erros sempre à vista, com o motivo. Textos de fora sempre por sagaEsc. */
(function(){
  'use strict';
  var LIM_PESSOAL=20,LIM_ESC=30,BK='preferencias-imagens',BKE='fundos-escritorio';
  var E=function(t){return window.sagaEsc?window.sagaEsc(t):String(t==null?'':t).replace(/[&<>"'`]/g,function(c){return '&#'+c.charCodeAt(0)+';';});};
  var erroTx=function(e){return window.sagaErroBanco?window.sagaErroBanco(e):(e&&e.message)||String(e);};
  var aviso=function(t,tipo){if(typeof window.showToast==='function')window.showToast(t,tipo||'success');};
  function sb(){return window._sb;}
  function uid(){try{var t=JSON.parse(localStorage.getItem('sb-fmoskdxgjulagedzjxxk-auth-token')||'null');if(t&&t.currentSession)t=t.currentSession;return t&&t.user&&t.user.id||null;}catch(e){return null;}}
  function eAdmin(){return !!(window.state&&window.state.adminGeral);}
  var css=document.createElement('style');css.textContent=
    '.pg-gal{display:flex;flex-direction:column;gap:8px;width:100%}'+
    '.pg-rot{font-size:12px;font-weight:600;color:var(--text);display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}.pg-rot small{font-weight:500;color:var(--muted);font-size:11px}'+
    '.pg-grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:10px;width:100%}'+
    '.pg-it{position:relative;aspect-ratio:16/10;max-width:100%;border-radius:10px;overflow:hidden;border:1px solid var(--border);background:var(--navy-2) center/cover no-repeat;cursor:pointer;padding:0;transition:box-shadow .25s cubic-bezier(.22,.78,.25,1),transform .25s cubic-bezier(.22,.78,.25,1)}'+
    '.pg-it:hover{transform:translateY(-1px)}.pg-it:focus-visible{outline:2px solid var(--gold);outline-offset:2px}'+
    '.pg-it.active{box-shadow:0 0 0 2px var(--panel-solid,var(--navy-1)),0 0 0 4px var(--gold)}'+
    '.pg-it .pg-x{position:absolute;top:5px;right:5px;width:24px;height:24px;border-radius:50%;background:rgba(0,0,0,.62);color:#fff;font-size:12px;display:grid;place-items:center;border:0;cursor:pointer;text-shadow:none}'+
    '.pg-it .pg-ok{position:absolute;left:6px;bottom:6px;font-size:10.5px;font-weight:600;padding:2px 8px;border-radius:999px;background:rgba(0,0,0,.6);color:#fff;text-shadow:none}'+
    '.pg-it.pg-sub{opacity:.55;cursor:progress}'+
    '.pg-add{aspect-ratio:16/10;max-width:100%;border-radius:10px;border:1px dashed var(--border);display:grid;place-items:center;text-align:center;font-size:12px;color:var(--muted);padding:6px;cursor:pointer;background:transparent}'+
    '.pg-add b{display:block;font-size:20px;color:var(--gold);font-weight:400}.pg-add.pg-sobre{border-color:var(--gold);background:color-mix(in srgb,var(--gold) 10%,transparent)}'+
    '.pg-aviso{font-size:12px;padding:9px 12px;border-radius:10px;border:1px solid color-mix(in srgb,var(--gold) 40%,transparent);background:color-mix(in srgb,var(--gold) 10%,transparent);color:var(--text)}'+
    '.pg-erro{font-size:12px;padding:8px 12px;border-radius:10px;border:1px solid color-mix(in srgb,var(--danger) 45%,transparent);background:color-mix(in srgb,var(--danger) 10%,transparent);color:var(--text)}'+
    '.pg-vazio{font-size:12px;color:var(--muted)}'+
    '.pg-apagado{opacity:.5;pointer-events:none}'+
    '.pg-linha{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 0;border-top:1px solid var(--border-soft);flex-wrap:wrap}'+
    '.pg-linha .t{font-size:13px;font-weight:600;color:var(--text)}.pg-linha .s{font-size:11px;color:var(--muted)}'+
    '.pg-mini{display:inline-block;width:44px;height:28px;border-radius:6px;background:var(--navy-2) center/cover;vertical-align:middle;margin-right:8px;border:1px solid var(--border)}'+
    '.pg-fix{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:12px;color:var(--text);margin-top:8px}';
  document.head.appendChild(css);

  // ---------- imagens ----------
  function diminuir(arq,lado,qual){return new Promise(function(ok,erro){
    var url=URL.createObjectURL(arq),img=new Image();
    img.onload=function(){var e=Math.min(1,lado/Math.max(img.width,img.height)),cv=document.createElement('canvas');
      cv.width=Math.max(1,Math.round(img.width*e));cv.height=Math.max(1,Math.round(img.height*e));cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
      URL.revokeObjectURL(url);cv.toBlob(function(b){b?ok(b):erro(new Error('Não deu para preparar a imagem.'));},'image/jpeg',qual);};
    img.onerror=function(){URL.revokeObjectURL(url);erro(new Error('Não deu para ler essa imagem (o arquivo pode estar corrompido).'));};img.src=url;});}
  async function preparar(arq){
    if(!/^image\//.test(arq.type||''))throw new Error('"'+arq.name+'" não é uma imagem (use JPG, PNG ou WebP).');
    var g=await diminuir(arq,1920,.8);if(g.size>1500000)g=await diminuir(arq,1600,.72);
    return {grande:g,mini:await diminuir(arq,360,.72)};
  }
  function dataURL(b){return new Promise(function(ok,erro){var fr=new FileReader();fr.onload=function(){ok(fr.result);};fr.onerror=erro;fr.readAsDataURL(b);});}
  async function urls(bk,cams){if(!cams.length)return {};var r=await sb().storage.from(bk).createSignedUrls(cams,3600);if(r.error)throw r.error;var o={};(r.data||[]).forEach(function(x){if(x.signedUrl)o[x.path]=x.signedUrl;});return o;}
  async function listar(bk,pasta,mini){
    var r=await sb().storage.from(bk).list(pasta,{limit:200,sortBy:{column:'created_at',order:'desc'}});if(r.error)throw r.error;
    var itens=(r.data||[]).filter(function(x){return x.id&&/\.(jpe?g|png|webp)$/i.test(x.name);}).map(function(x){return {nome:x.name,cam:pasta+'/'+x.name,mini:mini+'/'+x.name};});
    var u=await urls(bk,itens.map(function(i){return i.mini;}));
    var faltam=itens.filter(function(i){return !u[i.mini];});
    if(faltam.length){var u2=await urls(bk,faltam.map(function(i){return i.cam;}));faltam.forEach(function(i){u[i.mini]=u2[i.cam];});}
    itens.forEach(function(i){i.url=u[i.mini]||'';});return itens;
  }
  async function subir(bk,pasta,mini,arq){
    var p=await preparar(arq),nome=Date.now()+'-'+Math.random().toString(36).slice(2,6)+'.jpg';
    var r=await sb().storage.from(bk).upload(pasta+'/'+nome,p.grande,{contentType:'image/jpeg',upsert:false});
    if(r.error){if(/row-level|policy|42501|403/i.test((r.error.message||'')+(r.error.statusCode||'')))throw new Error('O banco recusou guardar a imagem: a galeria pode estar cheia ou falta permissão ('+erroTx(r.error)+')');throw r.error;}
    var rm=await sb().storage.from(bk).upload(mini+'/'+nome,p.mini,{contentType:'image/jpeg',upsert:true});
    if(rm.error)try{console.warn('[SAGA] A miniatura não subiu (a imagem grande ficou): '+erroTx(rm.error));}catch(e){}
    return {cam:pasta+'/'+nome,grande:p.grande};
  }

  // ---------- galeria da pessoa (Preferências > Vidro) ----------
  var G={minhas:[],escr:[],erro:null,carregou:false,ocupado:false};
  function contaAtual(){try{return localStorage.getItem('saga-vidro-imagem-conta')||'';}catch(e){return '';}}
  async function usar(cam,bk,caminho,blob){
    try{
      if(!blob){var u=await urls(bk,[caminho]);if(!u[caminho])throw new Error('A imagem não foi achada no SAGA.');blob=await (await fetch(u[caminho],{cache:'no-store'})).blob();}
      var d=await dataURL(blob);
      if(!window.sagaSinc||!window.sagaSinc.usarImagem(cam,d)){aviso('A imagem é grande demais para guardar neste navegador. Escolha outra.','error');return false;}
      window.sagaVidro.definir('fundo','imagem');if(typeof window.montarVidro==='function')window.montarVidro();montarGaleria();
      return true;
    }catch(e){aviso('Não deu para usar esta imagem: '+E(erroTx(e))+'. Tente de novo.','error');return false;}
  }
  // a foto de antes (fora da galeria) entra sozinha como a primeira da galeria, sem subir de novo
  async function trazerFotoAntiga(id){
    var c=contaAtual();if(!c||c.indexOf(id+'/')!==0||c.indexOf('/galeria/')>=0)return;
    var nome=c.split('/').pop(),dest=id+'/galeria/'+nome;
    var r=await sb().storage.from(BK).copy(c,dest);if(r.error&&!/exist/i.test(r.error.message||''))throw r.error;
    try{var d=localStorage.getItem('saga-vidro-imagem');if(d){var b=await (await fetch(d)).blob();var m=await diminuir(new File([b],'a.jpg',{type:b.type}),360,.72);await sb().storage.from(BK).upload(id+'/galeria-mini/'+nome,m,{contentType:'image/jpeg',upsert:true});}}catch(e){}
    try{localStorage.setItem('saga-vidro-imagem-conta',dest);}catch(e){}
    sb().storage.from(BK).remove([c]);
  }
  async function carregar(){
    var id=uid();if(!id||!sb())return;
    try{await trazerFotoAntiga(id);}catch(e){try{console.warn('[SAGA] A foto de antes não entrou na galeria: '+erroTx(e));}catch(x){}}
    var res=await Promise.allSettled([listar(BK,id+'/galeria',id+'/galeria-mini'),listar(BKE,'galeria','mini')]);
    G.minhas=res[0].status==='fulfilled'?res[0].value:[];G.escr=res[1].status==='fulfilled'?res[1].value:[];
    G.erro=res[0].status==='rejected'?'As suas imagens não carregaram: '+erroTx(res[0].reason):res[1].status==='rejected'?'A galeria do escritório não carregou: '+erroTx(res[1].reason):null;
    G.carregou=true;montarGaleria();montarEquipe();
  }
  function itemHtml(i,ativa,podeTirar,dataAttr){
    return '<div role="button" tabindex="0" class="pg-it'+(ativa?' active':'')+'" '+dataAttr+'="'+E(i.cam)+'" style="background-image:url(&quot;'+E(i.url)+'&quot;)" aria-label="Usar esta imagem" aria-pressed="'+(ativa?'true':'false')+'">'+
      (ativa?'<span class="pg-ok">Em uso</span>':'')+(podeTirar?'<span class="pg-x" role="button" tabindex="0" data-pg-tirar="'+E(i.cam)+'" aria-label="Tirar da galeria" title="Tirar da galeria">✕</span>':'')+'</div>';
  }
  function montarGaleria(){
    var w=document.getElementById('prVidro');if(!w)return;
    var box=document.getElementById('pgGaleria');
    if(!box){var linha=document.getElementById('prVidroImg');if(!linha)return;linha=linha.parentElement;box=document.createElement('div');box.id='pgGaleria';box.className='pg-gal';linha.parentElement.insertBefore(box,linha);linha.hidden=true;linha.style.display='none';
      var bi=document.querySelector('#prVidroFundo [data-v="imagem"]');if(bi)bi.textContent='Imagem';}
    var o=window.sagaVidro?window.sagaVidro.opcoes():{},c=contaAtual(),usoImg=o.fundo==='imagem';
    var fx=window.sagaFundoFixo&&window.sagaFundoFixo.atual,fxErro=window.sagaFundoFixo&&window.sagaFundoFixo.erro;
    var h='';
    if(fx){h+='<div class="pg-aviso">O papel de parede está <b>fixado pelo escritório</b>'+(fx.cor?' junto com a cor do tema':'')+'. Você ainda troca entre claro e escuro e o "Vidro mais fosco". As suas imagens ficam guardadas e voltam a valer quando o administrador liberar.</div>';}
    if(fxErro)h+='<div class="pg-erro">O papel de parede fixado pelo escritório não chegou neste aparelho: '+E(fxErro.motivo)+'. O SAGA tenta de novo ao abrir a próxima tela.</div>';
    if(G.erro)h+='<div class="pg-erro">'+E(G.erro)+'. Use o botão Atualizar no alto da tela.</div>';
    h+='<div class="pg-rot">Minhas imagens <small>'+(G.carregou?G.minhas.length+' de '+LIM_PESSOAL+' · ':'')+'guardadas no SAGA, só você vê</small></div>';
    h+='<div class="pg-grade'+(fx?' pg-apagado':'')+'" id="pgMinhas">';
    if(!G.carregou)h+='<div class="pg-vazio">Carregando as imagens…</div>';
    h+=G.minhas.map(function(i){return itemHtml(i,usoImg&&c===i.cam,true,'data-pg-minha');}).join('');
    if(G.ocupado)h+='<div class="pg-it pg-sub" aria-busy="true"></div>';
    if(G.carregou&&G.minhas.length<LIM_PESSOAL)h+='<button type="button" class="pg-add" id="pgAdd"><span><b>+</b>Subir imagens<br><small>ou solte aqui / Ctrl+V</small></span></button>';
    h+='</div><input type="file" id="pgArq" accept="image/jpeg,image/png,image/webp" multiple hidden>';
    if(G.escr.length||eAdmin()){
      h+='<div class="pg-rot" style="margin-top:6px">Do escritório <small>escolhidas pelo administrador para toda a equipe</small></div><div class="pg-grade'+(fx?' pg-apagado':'')+'">';
      h+=G.escr.length?G.escr.map(function(i){return itemHtml(i,usoImg&&c==='esc:'+i.cam,false,'data-pg-esc');}).join(''):'<div class="pg-vazio">Ainda não há imagens do escritório. Ponha em Preferências › Equipe.</div>';
      h+='</div>';
    }
    box.innerHTML=h;
  }
  async function subirVarias(lista){
    var id=uid();if(!id||!lista.length||G.ocupado)return;
    var vagas=LIM_PESSOAL-G.minhas.length;if(vagas<=0){aviso('A sua galeria já tem '+LIM_PESSOAL+' imagens. Tire uma para pôr outra.','error');return;}
    if(lista.length>vagas)aviso('Cabem só mais '+vagas+' imagens: as primeiras '+vagas+' vão entrar.','error');
    G.ocupado=true;montarGaleria();var ultima=null,erros=[];
    for(var k=0;k<Math.min(vagas,lista.length);k++){try{ultima=await subir(BK,id+'/galeria',id+'/galeria-mini',lista[k]);}catch(e){erros.push((lista[k].name||'imagem')+': '+erroTx(e));}}
    G.ocupado=false;
    if(ultima){await usar(id+'/galeria/'+ultima.cam.split('/').pop(),BK,ultima.cam,ultima.grande);}
    await carregar();
    if(erros.length)aviso('Algumas imagens não entraram: '+E(erros.join(' · ')),'error');else if(ultima)aviso('Imagem guardada no SAGA e em uso. Ela aparece também no celular e nos outros computadores.');
  }
  async function tirar(cam){
    var ok=window.sagaConfirmar?await window.sagaConfirmar('Tirar da galeria','Esta imagem sai da sua galeria no SAGA. Se ela estiver em uso, volta o fundo das montanhas.','Tirar'):false;if(!ok)return;
    var id=uid(),nome=cam.split('/').pop();
    var r=await sb().storage.from(BK).remove([cam,id+'/galeria-mini/'+nome]);
    if(r.error){aviso('Não deu para tirar a imagem: '+E(erroTx(r.error)),'error');return;}
    if(contaAtual()===cam){try{localStorage.setItem('saga-vidro-imagem-conta','');}catch(e){}if(window.sagaVidro){window.sagaVidro.definir('imagem',null);window.sagaVidro.definir('fundo','montanhas');}if(typeof window.montarVidro==='function')window.montarVidro();}
    await carregar();aviso('Imagem tirada da galeria.');
  }
  document.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('[data-pg-tirar]');if(t){e.preventDefault();e.stopPropagation();tirar(t.getAttribute('data-pg-tirar'));return;}
    var m=e.target.closest&&e.target.closest('[data-pg-minha]');if(m){usar(m.getAttribute('data-pg-minha'),BK,m.getAttribute('data-pg-minha'));return;}
    var s=e.target.closest&&e.target.closest('[data-pg-esc]');if(s){usar('esc:'+s.getAttribute('data-pg-esc'),BKE,s.getAttribute('data-pg-esc'));return;}
    if(e.target.closest&&e.target.closest('#pgAdd')){var a=document.getElementById('pgArq');if(a)a.click();}
  },true);
  document.addEventListener('keydown',function(e){if(e.key!=='Enter'&&e.key!==' ')return;var t=e.target.closest&&e.target.closest('[data-pg-tirar],[data-pg-etirar]');if(t){e.preventDefault();e.stopPropagation();t.click();return;}
    var it=e.target.classList&&e.target.classList.contains('pg-it')?e.target:null;if(it){e.preventDefault();it.click();}},true);
  document.addEventListener('change',function(e){
    if(e.target&&e.target.id==='pgArq'){var l=[].slice.call(e.target.files||[]);e.target.value='';subirVarias(l);}
    if(e.target&&e.target.id==='pgArqE'){var l2=[].slice.call(e.target.files||[]);e.target.value='';subirEscritorio(l2);}
  });
  // soltar e colar
  document.addEventListener('dragover',function(e){var z=e.target.closest&&e.target.closest('#pgMinhas,#pgGE');if(z){e.preventDefault();var a=z.querySelector('.pg-add');if(a)a.classList.add('pg-sobre');}});
  document.addEventListener('dragleave',function(e){var z=e.target.closest&&e.target.closest('#pgMinhas,#pgGE');if(z){var a=z.querySelector('.pg-add');if(a)a.classList.remove('pg-sobre');}});
  document.addEventListener('drop',function(e){var z=e.target.closest&&e.target.closest('#pgMinhas,#pgGE');if(!z)return;e.preventDefault();var l=[].slice.call(e.dataTransfer&&e.dataTransfer.files||[]).filter(function(f){return /^image\//.test(f.type);});if(z.id==='pgGE')subirEscritorio(l);else subirVarias(l);});
  document.addEventListener('paste',function(e){
    var sec=document.getElementById('aba-preferencias'),aba=sec&&sec.getAttribute('data-pr-aba');if(aba!=='vidro'&&aba!=='equipe')return;
    if(e.target&&/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;
    var l=[].slice.call(e.clipboardData&&e.clipboardData.files||[]).filter(function(f){return /^image\//.test(f.type);});if(!l.length)return;
    e.preventDefault();if(aba==='equipe')subirEscritorio(l);else subirVarias(l);
  });

  // ---------- Preferências > Equipe (só o administrador) ----------
  var Q={regra:{modo:'livre'},pessoas:[],sel:null,cor:'',erro:null,carregou:false};
  function coresVidro(){return (window.SAGA_CORES||[]).filter(function(c){return c.id.indexOf('vidro')===0&&!c.oculto&&c.id!=='vidro-livre';});}
  function nomeCorId(id){var c=(window.SAGA_CORES||[]).find(function(x){return x.id===id;});return c?(c.nome||id)+' · vidro':id;}
  function miniDe(img){var i=G.escr.find(function(x){return x.cam===img;});return i?i.url:'';}
  function descFixo(f){if(!f||!f.img)return 'sem imagem';var i=G.escr.findIndex(function(x){return x.cam===f.img;});return (i>=0?'imagem '+(i+1)+' da galeria':'imagem que saiu da galeria')+(f.cor?' · '+nomeCorId(f.cor):' · cor da pessoa (versão vidro)');}
  async function carregarEquipe(){
    if(!eAdmin())return;
    var r=await sb().rpc('fundos_equipe');
    if(r.error){Q.erro='Não deu para ler a regra do papel de parede: '+erroTx(r.error);}else{Q.erro=null;Q.regra=r.data.regra||{modo:'livre'};Q.pessoas=r.data.pessoas||[];if(!Q.sel)Q.sel=Q.regra.img||null;if(!Q.cor&&Q.regra.cor)Q.cor=Q.regra.cor;}
    Q.carregou=true;montarEquipe();
  }
  function montarEquipe(){
    var p=document.getElementById('painelCoresEquipe');if(!p||!eAdmin())return;
    var d=document.getElementById('pgPainel');
    if(!d){d=document.createElement('div');d.className='panel';d.id='pgPainel';d.setAttribute('data-pr','equipe');p.parentElement.insertBefore(d,p);}
    d.hidden=p.hidden;
    var h='<div class="panel-title">Papel de parede do escritório</div><div class="panel-sub">Só o administrador vê. A galeria do escritório aparece para toda a equipe em Preferências › Vidro; só você põe ou tira imagem daqui. A imagem aparece nas cores de vidro: quem for fixado sem cor passa para a versão vidro da própria cor.</div>';
    if(Q.erro)h+='<div class="pg-erro">'+E(Q.erro)+'</div>';
    h+='<div class="pg-gal"><div class="pg-rot">Galeria do escritório <small>'+G.escr.length+' de '+LIM_ESC+' · clique para escolher a que será fixada</small></div><div class="pg-grade" id="pgGE">'+
      G.escr.map(function(i){var on=Q.sel===i.cam;return '<div role="button" tabindex="0" class="pg-it'+(on?' active':'')+'" data-pg-esel="'+E(i.cam)+'" style="background-image:url(&quot;'+E(i.url)+'&quot;)" aria-pressed="'+on+'" aria-label="Escolher esta imagem">'+(Q.regra.modo==='fixo'&&Q.regra.img===i.cam?'<span class="pg-ok">Fixada</span>':'')+'<span class="pg-x" role="button" tabindex="0" data-pg-etirar="'+E(i.cam)+'" aria-label="Tirar da galeria do escritório" title="Tirar da galeria do escritório">✕</span></div>';}).join('')+
      (G.escr.length<LIM_ESC?'<button type="button" class="pg-add" id="pgAddE"><span><b>+</b>Pôr imagem<br><small>no escritório</small></span></button>':'')+'</div><input type="file" id="pgArqE" accept="image/jpeg,image/png,image/webp" multiple hidden></div>';
    h+='<div class="pg-fix"><span>Cor junto com a imagem:</span><div class="campo" style="margin:0;min-width:220px"><select id="pgCor"><option value="">Manter a cor da pessoa (versão vidro)</option>'+coresVidro().map(function(c){return '<option value="'+E(c.id)+'"'+(Q.cor===c.id?' selected':'')+'>'+E((c.nome||c.id)+' · vidro')+'</option>';}).join('')+'</select></div></div>';
    h+='<div class="pg-rot" style="margin-top:14px">Regra do escritório</div><div class="seg" id="pgRegra" style="margin-top:6px"><button type="button" data-v="livre" class="'+(Q.regra.modo!=='fixo'?'active':'')+'">Cada um escolhe</button><button type="button" data-v="fixo" class="'+(Q.regra.modo==='fixo'?'active':'')+'">Fixar para todos</button></div>';
    if(Q.regra.modo==='fixo')h+='<div class="pg-fix"><span class="pg-mini" style="background-image:url(&quot;'+E(miniDe(Q.regra.img))+'&quot;)"></span>Fixado para a equipe: '+E(descFixo(Q.regra))+'.</div>';
    var outros=Q.pessoas.filter(function(u){return !u.admin;});
    h+='<div class="pg-rot" style="margin-top:16px">Por colaborador <small>"Fixar só para esta pessoa" usa a imagem e a cor escolhidas acima</small></div><div>'+
      (outros.length?outros.map(function(u){var v=u.modo==='fixo'?'fixo':u.modo==='livre'?'livre':'regra';
        var s=v==='fixo'?'<span class="pg-mini" style="background-image:url(&quot;'+E(miniDe(u.fixo&&u.fixo.img))+'&quot;)"></span>Fixado só para esta pessoa: '+E(descFixo(u.fixo)):v==='livre'?'Livre: escolhe o próprio papel de parede':'Segue a regra do escritório';
        return '<div class="pg-linha"><div><div class="t">'+E(u.nome)+'</div><div class="s">'+s+'</div></div><div class="campo" style="margin:0;min-width:230px"><select data-pg-pessoa="'+E(u.id)+'"><option value="regra"'+(v==='regra'?' selected':'')+'>Regra do escritório</option><option value="livre"'+(v==='livre'?' selected':'')+'>Livre</option><option value="fixo"'+(v==='fixo'?' selected':'')+'>Fixar só para esta pessoa</option></select></div></div>';}).join(''):'<div class="pg-vazio">'+(Q.carregou?'Nenhum colaborador com login.':'Carregando…')+'</div>')+'</div>';
    d.innerHTML=h;
  }
  async function subirEscritorio(lista){
    if(!eAdmin()||!lista.length)return;var vagas=LIM_ESC-G.escr.length;if(vagas<=0){aviso('A galeria do escritório já tem '+LIM_ESC+' imagens.','error');return;}
    var erros=[],ok=0;for(var k=0;k<Math.min(vagas,lista.length);k++){try{await subir(BKE,'galeria','mini',lista[k]);ok++;}catch(e){erros.push((lista[k].name||'imagem')+': '+erroTx(e));}}
    await carregar();
    if(erros.length)aviso('Algumas imagens não entraram: '+E(erros.join(' · ')),'error');else if(ok)aviso(ok===1?'Imagem posta na galeria do escritório.':ok+' imagens postas na galeria do escritório.');
  }
  async function tirarEscritorio(cam){
    var usada=(Q.regra.modo==='fixo'&&Q.regra.img===cam)||Q.pessoas.some(function(u){return u.modo==='fixo'&&u.fixo&&u.fixo.img===cam;});
    if(usada){aviso('Esta imagem está fixada para a equipe ou para alguém. Troque a imagem fixada antes de tirá-la.','error');return;}
    var ok=window.sagaConfirmar?await window.sagaConfirmar('Tirar da galeria do escritório','A imagem sai da galeria do escritório para toda a equipe. Quem estiver usando ela fica com a cópia até trocar.','Tirar'):false;if(!ok)return;
    var r=await sb().storage.from(BKE).remove([cam,'mini/'+cam.split('/').pop()]);
    if(r.error){aviso('Não deu para tirar a imagem: '+E(erroTx(r.error)),'error');return;}
    if(Q.sel===cam)Q.sel=null;await carregar();aviso('Imagem tirada da galeria do escritório.');
  }
  async function salvarRegra(modo){
    if(modo==='fixo'&&!Q.sel){aviso('Escolha antes, na galeria do escritório, a imagem que será fixada.','error');montarEquipe();return;}
    var r=await sb().rpc('fundo_escritorio_salvar',{p_modo:modo,p_img:modo==='fixo'?Q.sel:null,p_cor:modo==='fixo'&&Q.cor?Q.cor:null});
    if(r.error){aviso('A regra não foi salva: '+E(erroTx(r.error)),'error');return;}
    aviso(modo==='fixo'?'Papel de parede fixado para a equipe. Vale quando cada um abrir a próxima tela.':'Pronto: cada um escolhe o próprio papel de parede.');await carregarEquipe();
  }
  async function salvarPessoa(id,modo,sel){
    if(modo==='fixo'&&!Q.sel){aviso('Escolha antes, na galeria do escritório, a imagem que será fixada.','error');montarEquipe();return;}
    var r=await sb().rpc('usuario_fundo_salvar',{p_usuario:id,p_modo:modo,p_img:modo==='fixo'?Q.sel:null,p_cor:modo==='fixo'&&Q.cor?Q.cor:null});
    if(r.error){aviso('Não foi salvo: '+E(erroTx(r.error)),'error');await carregarEquipe();return;}
    aviso('Papel de parede da pessoa salvo. Vale quando ela abrir a próxima tela.');await carregarEquipe();
  }
  document.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('[data-pg-etirar]');if(t){e.preventDefault();e.stopPropagation();tirarEscritorio(t.getAttribute('data-pg-etirar'));return;}
    var s=e.target.closest&&e.target.closest('[data-pg-esel]');if(s){Q.sel=s.getAttribute('data-pg-esel');montarEquipe();return;}
    if(e.target.closest&&e.target.closest('#pgAddE')){var a=document.getElementById('pgArqE');if(a)a.click();return;}
    var b=e.target.closest&&e.target.closest('#pgRegra [data-v]');if(b){document.querySelectorAll('#pgRegra button').forEach(function(x){x.classList.toggle('active',x===b);});setTimeout(function(){salvarRegra(b.dataset.v);},420);}
  },true);
  document.addEventListener('change',function(e){
    if(e.target&&e.target.id==='pgCor'){Q.cor=e.target.value;return;}
    var p=e.target&&e.target.getAttribute&&e.target.getAttribute('data-pg-pessoa');if(p)salvarPessoa(p,e.target.value);
  });

  // quem tem o papel de parede fixado vê o aviso também no quadro da cor (a imagem só aparece nas cores de vidro)
  function avisoCor(){
    var fx=window.sagaFundoFixo&&window.sagaFundoFixo.atual,pc=document.getElementById('prCor'),l=pc&&pc.closest('.linha-opcao');if(!l)return;
    var a=document.getElementById('pgAvisoCor');
    if(!fx){if(a)a.remove();return;}
    if(!a){a=document.createElement('div');a.id='pgAvisoCor';a.className='pg-aviso';a.style.margin='0 0 10px';l.parentElement.insertBefore(a,l);}
    a.innerHTML=fx.cor?'A cor do tema e o papel de parede estão <b>fixados pelo escritório</b>: a cor escolhida aqui não vale enquanto estiverem fixados. Você ainda troca entre claro e escuro.':'O papel de parede está <b>fixado pelo escritório</b>: ele aparece nas cores de vidro, então o SAGA usa a versão vidro da cor escolhida aqui.';
  }
  document.addEventListener('saga-fundo-fixo',function(){avisoCor();montarGaleria();var w=document.getElementById('prVidro');if(w&&window.sagaFundoFixo.atual&&w.hidden){w.hidden=false;}talvezCarregar();});
  // ---------- liga ----------
  function talvezCarregar(){var w=document.getElementById('prVidro');if(w&&!w.hidden&&!G.carregou&&!carregar._ia){carregar._ia=1;carregar().then(function(){carregar._ia=0;},function(){carregar._ia=0;});}
    if(eAdmin()&&!Q.carregou&&!carregarEquipe._ia){carregarEquipe._ia=1;carregarEquipe().then(function(){carregarEquipe._ia=0;},function(){carregarEquipe._ia=0;});}}
  function seguir(){
    var w=document.getElementById('prVidro'),p=document.getElementById('painelCoresEquipe');
    var mo=new MutationObserver(function(){if(w&&!w.hidden)montarGaleria();var d=document.getElementById('pgPainel');if(d&&p)d.hidden=p.hidden;talvezCarregar();});
    if(w)mo.observe(w,{attributes:true,attributeFilter:['hidden']});if(p)mo.observe(p,{attributes:true,attributeFilter:['hidden']});
    // montarVidro (da tela) redesenha o quadro: a galeria se ajusta junto
    if(typeof window.montarVidro==='function'&&!window.montarVidro._pg){var orig=window.montarVidro;window.montarVidro=function(){var r=orig.apply(this,arguments);montarGaleria();return r;};window.montarVidro._pg=1;}
    avisoCor();talvezCarregar();setTimeout(talvezCarregar,1500);setTimeout(talvezCarregar,4000);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',seguir);else seguir();
  window.SagaPapeis={carregar:carregar,carregarEquipe:carregarEquipe};
})();
