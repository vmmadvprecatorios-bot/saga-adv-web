/* SAGA ADV: Localização do cliente (T102). Usa o que a ficha já tem: _sb, state, perms, esc, showToast, sagaConfirmar.
   Contatos (telefone, e-mail, endereço) do cliente e dos parentes, com funil de status por cores (etiquetas_catalogo loc_*),
   tentativas de ligação, observação, histórico automático, leitura da consulta (PDF, print colado ou texto; o PDF e os prints não são guardados)
   e "contato confirmado" que sobe para o topo da ficha. */
(function(){
  'use strict';
  const CATS={telefone:'loc_telefone',email:'loc_email',endereco:'loc_endereco'};
  const ROT={telefone:'Telefones',email:'E-mails',endereco:'Endereços'};
  const UFS=['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];
  const L={pessoa:null,alvos:[],contatos:[],hist:[],cat:[],abertos:new Set(['cliente']),histAberto:false,carregando:false,root:null};
  const e=s=>(window.sagaEsc||esc)(s==null?'':String(s));
  const podeEditar=()=>perms.pessoasEditar===true;
  const podeGerenciar=()=>perms.pessoasEtiquetasGerenciar===true||state.ehAdmin===true;
  const digitos=v=>String(v||'').replace(/\D/g,'');
  function fone(v){let d=digitos(v);if(d.length===13&&d.startsWith('55'))d=d.slice(2);if(d.length===11)return '('+d.slice(0,2)+') '+d.slice(2,7)+'-'+d.slice(7);if(d.length===10)return '('+d.slice(0,2)+') '+d.slice(2,6)+'-'+d.slice(6);return String(v||'');}
  function cepFmt(v){const d=digitos(v).slice(0,8);return d.length>5?d.slice(0,5)+'-'+d.slice(5):d;}
  function dataHora(iso){if(!iso)return '';const d=new Date(iso);return d.toLocaleDateString('pt-BR')+' '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});}
  const statusDe=tipo=>L.cat.filter(c=>c.categoria===CATS[tipo]&&c.ativo).sort((a,b)=>a.ordem-b.ordem);
  const catPorId=id=>L.cat.find(c=>c.id===id)||null;
  const parentescos=()=>L.cat.filter(c=>c.categoria==='parentesco'&&c.ativo).sort((a,b)=>a.ordem-b.ordem);
  const nomeUsuario=id=>{const u=(state.todosUsuarios||state.responsaveis||[]).find(x=>x.id===id);return u?u.nome_completo:(id===state.usuario.internoId?'Você':'Equipe');};
  function alvoRotulo(alvoId){if(!alvoId)return (state.cliente&&state.cliente.nome)||'Cliente';const a=L.alvos.find(x=>x.id===alvoId);if(!a)return 'Parente';const p=catPorId(a.parentesco_id);return a.nome+(p?' ('+p.nome+')':'');}
  function chaveLocal(tipo,c){if(tipo==='telefone'){let d=digitos(c.valor);if(d.length===13&&d.startsWith('55'))d=d.slice(2);return d;}if(tipo==='email')return String(c.valor||'').trim().toLowerCase();return (String(c.logradouro||c.valor||'')+' '+(c.numero||'')+' '+digitos(c.cep)).toLowerCase().replace(/\s+/g,' ').trim();}

  /* ---------------- dados ---------------- */
  async function carregar(){
    const pid=state.pessoaRow&&state.pessoaRow.id;if(!pid)return;
    L.carregando=true;
    const [a,c,h,k]=await Promise.all([
      _sb.from('localizacao_alvos').select('id,nome,parentesco_id,cpf,observacao,ordem,idade').eq('pessoa_id',pid).eq('ativo',true).order('ordem',{ascending:true}).order('criado_em',{ascending:true}),
      _sb.from('localizacao_contatos').select('id,alvo_id,tipo,valor,logradouro,numero,complemento,bairro,cidade,uf,cep,fonte,status_id,tentativas,observacao,criado_em,atualizado_em,whatsapp,nao_perturbe,qualidade,tipo_endereco,posicao,consulta_em').eq('pessoa_id',pid).eq('ativo',true).order('criado_em',{ascending:true}),
      _sb.from('localizacao_historico').select('id,contato_id,evento,de_status_id,para_status_id,tentativas,observacao,usuario_id,criado_em').eq('pessoa_id',pid).order('criado_em',{ascending:false}).limit(80),
      _sb.from('etiquetas_catalogo').select('id,nome,cor,categoria,ordem,ativo,acao').in('categoria',['loc_telefone','loc_email','loc_endereco','parentesco','perfil_situacao_funcional','busca_fonte']).order('ordem',{ascending:true})
    ]);
    L.carregando=false;
    const erro=[a,c,h,k].find(r=>r.error);
    if(erro){showToast('Não foi possível carregar a localização: '+((window.sagaErroBanco?window.sagaErroBanco(erro.error):erro.error.message)||''),'error');}
    L.pessoa=pid;L.alvos=a.data||[];L.contatos=c.data||[];L.hist=h.data||[];L.cat=k.data||[];
    const [cf,pb]=await Promise.all([
      _sb.rpc('cartas_ficha',{p_pessoa:pid}),
      _sb.from('pedidos_busca').select('id,alvo_id,nome,cpf,parentesco,fontes,observacao,urgente,situacao,pedido_por_id,criado_em,atendido_por_id,iniciado_em,concluido_em,resposta,leituras,conferido_em,conferido_por_id').eq('pessoa_id',pid).order('criado_em',{ascending:false}).limit(40)
    ]);
    L.ct=cf.error?null:(cf.data||null);L.ctErro=cf.error?((window.sagaErroBanco?window.sagaErroBanco(cf.error):cf.error.message)||'erro sem descrição'):'';
    L.cartas=(L.ct&&L.ct.cartas)||[];
    L.pedidos=pb.error?[]:(pb.data||[]);
    L.pronto=pid;
  }
  async function recarregar(){await carregar();desenhar();}

  /* ---------------- tela ---------------- */
  async function render(){
    const root=document.getElementById('localizationViewRoot');if(!root)return;
    L.root=root;
    const pid=state.pessoaRow&&state.pessoaRow.id;
    if(!pid){root.innerHTML='<div class="loc2-vazio">Abra um cliente para ver a localização.</div>';return;}
    if(L.pessoa!==pid){L.abertos=new Set(['cliente']);root.innerHTML='<div class="loc2-vazio">Carregando a localização...</div>';await carregar();}
    desenhar();
  }
  function contar(lista,acao){return lista.filter(c=>{const s=catPorId(c.status_id);return s&&s.acao===acao;}).length;}
  function desenhar(){
    const root=L.root;if(!root)return;
    const ed=podeEditar();
    const total=L.contatos.length;
    const resumo=['telefone','email','endereco'].map(t=>L.contatos.filter(c=>c.tipo===t).length+' '+ROT[t].toLowerCase()).join(' · ')+' · '+contar(L.contatos,'confirma')+' confirmado(s) · '+contar(L.contatos,'carta')+' para carta';
    const alvos=[{id:null,chave:'cliente'}].concat(L.alvos.map(a=>({id:a.id,chave:a.id})));
    root.innerHTML='<div class="loc2">'
      +'<div class="loc2-topo"><div><h2>Localização</h2><p>'+(total?e(resumo):'Nenhum contato ainda. Leia a consulta (PDF, print ou texto) ou adicione à mão.')+'</p></div>'
      +'<div class="loc2-topo-botoes">'+(ed?'<button type="button" class="btn-primary" data-l="ler">Ler consulta (PDF, print ou texto)</button>':'')
      +(state.usuario&&state.usuario.internoId?'<button type="button" class="btn-secondary" data-l="pedir" title="Quem atende (Administrativo) faz a consulta na Lemit / Data Solution e devolve as informações para você conferir aqui (o PDF não fica guardado)">Pedir busca</button>':'')
      +(ed?'<button type="button" class="btn-secondary" data-l="parente">+ Parente</button>':'')+'</div></div>'
      +alvos.map(desenharAlvo).join('')
      +desenharPedidos()
      +desenharHistorico()+'</div>';
    ligar(root);
  }
  /* ---------- Pedidos de busca (bloco 140): quem pede, a situação e o PDF que volta ---------- */
  const SIT_PB={a_fazer:'A fazer',em_andamento:'Em andamento',pronto:'Pronto',nao_encontrado:'Sem resultado',cancelado:'Cancelado'};
  const pbAberto=p=>p&&(p.situacao==='a_fazer'||p.situacao==='em_andamento');
  function pedidoDoAlvo(alvoId){return (L.pedidos||[]).find(p=>(p.alvo_id||null)===(alvoId||null)&&(pbAberto(p)||(p.situacao==='pronto'&&!p.conferido_em)));}
  function desenharPedidos(){
    const lista=L.pedidos||[];
    if(!lista.length)return '';
    const vivos=lista.filter(p=>pbAberto(p)||(p.situacao==='pronto'&&!p.conferido_em)).length;
    const qtd=L.pbTodos?lista.length:Math.min(lista.length,Math.max(4,vivos));
    return '<section class="loc2-hist loc2-pb" id="loc2Pedidos"><div class="loc2-grupo-tit">Pedidos de busca <span>'+lista.length+'</span><a class="loc2-add" href="pedidos_busca.html" title="Abrir a tela Pedidos de busca">Abrir a tela</a></div>'
      +lista.slice(0,qtd).map(pedidoHtml).join('')
      +(lista.length>4?'<button type="button" class="loc2-add" data-l="pb-todos">'+(L.pbTodos?'Mostrar menos':'Ver todos os pedidos')+'</button>':'')+'</section>';
  }
  function pedidoHtml(p){
    const eu=state.usuario&&state.usuario.internoId,ed=podeEditar();
    const lidas=(p.leituras||[]).filter(a=>!a.descartado);
    let acoes='';
    if(p.situacao==='pronto')lidas.filter(a=>a.dados).forEach(a=>{
      const rot=lidas.length>1?' · '+e(a.fonte||'leitura'):'';
      acoes+=ed?'<button type="button" class="loc2-acao loc2-pb-ler" data-l="pb-ler" data-id="'+e(p.id)+'" data-leitura="'+e(a.id)+'">Conferir e gravar'+rot+'</button>'
               :'<button type="button" class="loc2-acao" data-l="pb-info" data-id="'+e(p.id)+'" data-leitura="'+e(a.id)+'">Ver as informações'+rot+'</button>';
    });
    const resumoLidas=lidas.length?lidas.map(a=>e(a.fonte||'Leitura')+': '+e(resumoLeitura(a.resumo))).join(' · '):'';
    if(pbAberto(p)&&(p.pedido_por_id===eu||state.ehAdmin===true))acoes+='<button type="button" class="loc2-acao perigo" data-l="pb-cancelar" data-id="'+e(p.id)+'">Cancelar pedido</button>';
    if((p.situacao==='pronto'||p.situacao==='nao_encontrado')&&(p.pedido_por_id===eu||ed))acoes+='<button type="button" class="loc2-acao" data-l="pb-devolver" data-id="'+e(p.id)+'" title="A consulta veio errada ou incompleta: o pedido volta para quem atende">Devolver</button>';
    const meta=['Pedido por '+nomeUsuario(p.pedido_por_id)+' em '+dataHora(p.criado_em),
      p.atendido_por_id?(p.situacao==='em_andamento'?'com ':'atendido por ')+nomeUsuario(p.atendido_por_id):'',(p.fontes||[]).join(', ')].filter(Boolean).join(' · ');
    return '<article class="loc2-pb-item st-'+e(p.situacao)+(p.id===L.pbDestaque?' destaque':'')+'" data-pb="'+e(p.id)+'">'
      +'<div class="loc2-contato-linha"><div class="loc2-valor"><b>'+e(p.nome)+' <small>'+e(p.alvo_id?(p.parentesco||'Parente'):'Cliente')+'</small>'+(p.urgente&&pbAberto(p)?' <span class="loc2-selo np">urgente</span>':'')+'</b>'
      +'<small>'+e(meta)+'</small>'+(p.observacao?'<small>Pedido: '+e(p.observacao)+'</small>':'')
      +(p.resposta?'<small class="loc2-pb-resp">'+(p.situacao==='nao_encontrado'?'Sem resultado: ':'Recado: ')+e(p.resposta)+'</small>':'')
      +(resumoLidas&&p.situacao!=='a_fazer'?'<small>Lido: '+resumoLidas+'</small>':'')
      +(p.conferido_em?'<small class="loc2-pb-ok">Conferido por '+e(nomeUsuario(p.conferido_por_id))+' em '+e(dataHora(p.conferido_em))+' (as informações ficaram só na Localização)</small>':'')+'</div>'
      +'<span class="loc2-pb-chip st-'+e(p.situacao)+'">'+e(SIT_PB[p.situacao]||p.situacao)+(p.situacao==='pronto'&&!p.conferido_em?' · conferir':'')+'</span></div>'
      +(acoes?'<div class="loc2-acoes">'+acoes+'</div>':'')+'</article>';
  }
  function fontesBusca(){return L.cat.filter(c=>c.categoria==='busca_fonte'&&c.ativo).sort((a,b)=>a.ordem-b.ordem);}
  function fontesHtml(marcadas){
    const lista=fontesBusca();const nomes=lista.length?lista.map(f=>f.nome):['Lemit','Data Solution'];
    return nomes.map(n=>'<label class="loc2-pb-fonte"><input type="checkbox" data-pb-fonte="'+e(n)+'"'+(!marcadas||marcadas.has(n)?' checked':'')+'><span>'+e(n)+'</span></label>').join('')
      +(podeGerenciar()?'<button type="button" class="loc2-add" data-pbf="nova">+ Nova fonte</button><button type="button" class="loc2-add" data-pbf="gerenciar">Gerenciar fontes...</button>':'');
  }
  function abrirPedirBusca(alvoPre){
    const aberto=id=>(L.pedidos||[]).find(p=>(p.alvo_id||null)===(id||null)&&pbAberto(p));
    const cpfCli=state.pessoaRow&&state.pessoaRow.cpf;
    const pessoas=[{id:'',nome:(state.cliente&&state.cliente.nome)||'Cliente',sub:'Cliente'+(cpfCli?' · CPF '+cpfFmt(cpfCli):' · sem CPF')}]
      .concat(L.alvos.map(a=>{const p=catPorId(a.parentesco_id);return {id:a.id,nome:a.nome,sub:(p?p.nome:'Parente')+(a.idade?' · '+a.idade+' anos':'')+(a.cpf?' · CPF '+cpfFmt(a.cpf):' · sem CPF')};}));
    const marcar=id=>alvoPre==null?id==='':id===alvoPre;
    const corpo='<div class="loc2-pb-bloco"><b class="loc2-pb-tit">De quem é a busca?</b><div class="loc2-pb-lista">'
      +pessoas.map(x=>{const ab=aberto(x.id);return '<label class="loc2-rev-item'+(ab?' ja':'')+'"><input type="checkbox" data-pb-alvo="'+e(x.id)+'"'+(ab?' disabled':(marcar(x.id)?' checked':''))+'><span><b>'+e(x.nome)+'</b> <small>'+e(x.sub)+(ab?' · já pedida ('+e((SIT_PB[ab.situacao]||'').toLowerCase())+')':'')+'</small></span></label>';}).join('')
      +'</div>'+(L.alvos.length?'':'<small class="loc2-dica">Para buscar um parente, inclua-o antes em "+ Parente" (ou leia uma consulta que traga os parentes).</small>')+'</div>'
      +'<div class="loc2-pb-bloco"><b class="loc2-pb-tit">Onde buscar</b><div class="loc2-pb-fontes" id="loc2PbFontes">'+fontesHtml()+'</div></div>'
      +'<div class="form-field"><label>Recado para quem vai buscar (opcional)</label><textarea id="loc2PbObs" rows="2" maxlength="1000" placeholder="Ex.: o número antigo não atende; procurar telefone atualizado"></textarea></div>'
      +'<div class="loc2-pb-bloco"><label class="loc2-rev-item"><input type="checkbox" id="loc2PbUrg"><span>Urgente <small>aparece primeiro para quem atende</small></span></label></div>';
    const d=janela('Pedir busca','O pedido vai para a tela "Pedidos de busca". Quando a busca voltar, você recebe o aviso no sino e confere as informações aqui na Localização (o PDF não fica guardado).',corpo,'Pedir',async d=>{
      const alvos=Array.from(d.querySelectorAll('[data-pb-alvo]:checked')).map(i=>i.dataset.pbAlvo);
      const fontes=Array.from(d.querySelectorAll('[data-pb-fonte]:checked')).map(i=>i.dataset.pbFonte);
      if(!alvos.length){showToast('Marque de quem é a busca.','warning');return false;}
      if(!fontes.length){showToast('Marque pelo menos uma fonte (Lemit, Data Solution...).','warning');return false;}
      const r=await _sb.rpc('pedido_busca_criar',{p_pessoa_id:L.pessoa,p_cliente:alvos.indexOf('')>=0,p_alvos:alvos.filter(Boolean),p_fontes:fontes,p_observacao:d.querySelector('#loc2PbObs').value.trim()||null,p_urgente:d.querySelector('#loc2PbUrg').checked});
      if(r.error){showToast('Não foi possível pedir: '+e((window.sagaErroBanco?window.sagaErroBanco(r.error):r.error.message)||''),'error');return false;}
      const n=(r.data&&r.data.criados)||0,ja=(r.data&&r.data.ja_abertos)||[];
      await recarregar();
      showToast(n?(n===1?'Pedido de busca enviado.':n+' pedidos de busca enviados.')+' Quem atende foi avisado no sino.'+(ja.length?' Já havia pedido aberto para: '+e(ja.join(', '))+'.':''):'Nenhum pedido novo: já havia pedido aberto para '+e(ja.join(', '))+'.',n?'success':'info');
      return true;
    },true);
    const box=d.querySelector('#loc2PbFontes');
    box.addEventListener('click',async ev=>{
      const b=ev.target.closest('[data-pbf]');if(!b)return;ev.preventDefault();
      if(b.dataset.pbf==='gerenciar'){gerenciar('busca_fonte','Fontes de busca');return;}
      const nome=(await window.sagaPerguntar('Nova fonte de busca','',{botao:'Criar',dica:'Ex.: Assertiva',obrigatorio:true})||'').trim();if(!nome)return;
      if(fontesBusca().some(c=>semAcento(c.nome)===semAcento(nome))){showToast('Essa fonte já existe.','info');return;}
      const ordem=L.cat.filter(c=>c.categoria==='busca_fonte').reduce((m,c)=>Math.max(m,c.ordem||0),0)+1;
      const r=await _sb.from('etiquetas_catalogo').insert({categoria:'busca_fonte',nome:nome,cor:'#64748b',ordem:ordem}).select('id,nome,cor,categoria,ordem,ativo,acao').single();
      if(r.error){showToast('Não foi possível criar: '+e((window.sagaErroBanco?window.sagaErroBanco(r.error):r.error.message)||''),'error');return;}
      L.cat.push(r.data);
      const marc=new Set(Array.from(box.querySelectorAll('[data-pb-fonte]:checked')).map(i=>i.dataset.pbFonte));marc.add(nome);
      box.innerHTML=fontesHtml(marc);
    });
  }
  function leituraDoPedido(p,leituraId){
    const lidas=(p.leituras||[]).filter(a=>!a.descartado&&a.dados);
    return lidas.find(a=>a.id===leituraId)||lidas[lidas.length-1]||null;
  }
  function lerPedido(id,leituraId,somenteVer){
    const p=(L.pedidos||[]).find(x=>x.id===id);if(!p)return;
    if(p.alvo_id&&!L.alvos.some(a=>a.id===p.alvo_id)){showToast('O parente deste pedido saiu da lista. Inclua-o de novo antes de conferir.','warning');return;}
    const a=leituraDoPedido(p,leituraId);
    if(!a){showToast(p.conferido_em?'Esta busca já foi conferida: as informações estão na Localização.':'Esta busca não tem informações para conferir.','info');return;}
    const dados=Object.assign({telefone:[],email:[],endereco:[],parentes:[],ficha:{}},a.dados);
    abrirLeitura(p.alvo_id||'',{pedido:p,dados:dados,somenteVer:!!somenteVer});
  }
  async function cancelarPedido(id){
    const p=(L.pedidos||[]).find(x=>x.id===id);if(!p)return;
    if(!await sagaConfirmar('Cancelar pedido de busca','O pedido de "'+p.nome+'" sai da fila de quem atende. Fica registrado como cancelado.','Cancelar pedido'))return;
    const r=await _sb.rpc('pedido_busca_cancelar',{p_id:id,p_motivo:null});
    if(r.error){showToast('Não foi possível cancelar: '+e((window.sagaErroBanco?window.sagaErroBanco(r.error):r.error.message)||''),'error');return;}
    await recarregar();showToast('Pedido cancelado.','success');
  }
  function devolverPedido(id){
    const p=(L.pedidos||[]).find(x=>x.id===id);if(!p)return;
    janela('Devolver pedido de busca','O pedido de "'+p.nome+'" volta para quem atende, com o seu recado.',
      '<div class="form-field"><label>O que está errado?</label><textarea id="loc2PbMotivo" rows="3" maxlength="1000" placeholder="Ex.: o PDF é de outra pessoa; faltou a Data Solution"></textarea></div>','Devolver',async d=>{
        const m=d.querySelector('#loc2PbMotivo').value.trim();if(!m){showToast('Escreva o que está errado.','warning');return false;}
        const r=await _sb.rpc('pedido_busca_devolver',{p_id:id,p_motivo:m});
        if(r.error){showToast('Não foi possível devolver: '+e((window.sagaErroBanco?window.sagaErroBanco(r.error):r.error.message)||''),'error');return false;}
        await recarregar();showToast('Pedido devolvido. Quem atende foi avisado.','success');return true;
      });
  }
  // vindo do sino ("Busca pronta"): destaca o pedido e, se for um PDF só, já abre o leitor
  async function abrirPedido(id){
    if(!id)return;
    const pid=state.pessoaRow&&state.pessoaRow.id;if(!pid)return;
    for(let i=0;i<100&&L.pronto!==pid;i++)await new Promise(r=>setTimeout(r,100));
    if(L.pronto!==pid){await carregar();desenhar();}
    let p=(L.pedidos||[]).find(x=>x.id===id);
    if(!p){const r=await _sb.from('pedidos_busca').select('*').eq('id',id).maybeSingle();if(r.data&&r.data.pessoa_id===pid){L.pedidos=[r.data].concat(L.pedidos||[]);p=r.data;}}
    if(!p){showToast('Pedido de busca não encontrado.','warning');return;}
    L.pbDestaque=id;desenhar();
    const el=document.querySelector('[data-pb="'+id+'"]');if(el)el.scrollIntoView({behavior:window.sagaMq&&sagaMq().matches?'auto':'smooth',block:'center'});
    const lidas=(p.leituras||[]).filter(x=>!x.descartado&&x.dados);
    if(p.situacao==='pronto'&&!p.conferido_em&&podeEditar()&&lidas.length===1)lerPedido(id,lidas[0].id,false);
  }
  function desenharAlvo(al){
    const lista=L.contatos.filter(c=>(c.alvo_id||null)===al.id);
    const aberto=L.abertos.has(al.chave);
    const a=al.id?L.alvos.find(x=>x.id===al.id):null;
    const p=a?catPorId(a.parentesco_id):null;
    const nome=al.id?a.nome:((state.cliente&&state.cliente.nome)||'Cliente');
    const conf=contar(lista,'confirma');
    const ed=podeEditar();
    return '<section class="loc2-alvo'+(aberto?' aberto':'')+'"><div class="loc2-alvo-cab" data-l="alvo" data-alvo="'+e(al.chave)+'" role="button" tabindex="0" aria-expanded="'+aberto+'">'
      +'<span class="loc2-seta">›</span><span class="loc2-alvo-nome"><b>'+e(nome)+'</b><small>'+(al.id?e(p?p.nome:'Parente'):'Cliente')+(a&&a.idade?' · '+e(a.idade)+' anos':'')+(a&&a.cpf?' · CPF '+e((window.sagaFmt?sagaFmt.cpf(a.cpf):a.cpf)):'')+'</small></span>'
      +(()=>{const pb=pedidoDoAlvo(al.id);return pb?'<span class="loc2-pb-chip st-'+e(pb.situacao)+'" title="Pedido de busca de '+e(nomeUsuario(pb.pedido_por_id))+'">Busca: '+e((SIT_PB[pb.situacao]||'').toLowerCase())+(pb.situacao==='pronto'?' · conferir':'')+'</span>':'';})()
      +'<span class="loc2-alvo-conta">'+lista.length+' contato(s)'+(conf?' · <b class="ok">'+conf+' confirmado(s)</b>':'')+'</span>'
      +(al.id&&ed?'<button type="button" class="loc2-mini" data-l="alvo-menu" data-alvo-id="'+e(al.id)+'" title="Editar ou remover parente">⋯</button>':'')
      +'</div><div class="loc2-alvo-corpo">'
      +['telefone','email','endereco'].map(t=>{
        const itens=lista.filter(c=>c.tipo===t);
        return '<div class="loc2-grupo"><div class="loc2-grupo-tit">'+ROT[t]+' <span>'+itens.length+'</span>'+(ed?'<button type="button" class="loc2-add" data-l="add" data-tipo="'+t+'" data-alvo-id="'+e(al.id||'')+'">+ '+(t==='telefone'?'telefone':t==='email'?'e-mail':'endereço')+'</button>':'')+'</div>'
          +(itens.length?itens.map(desenharContato).join(''):'<div class="loc2-nada">Nenhum.</div>')+'</div>';
      }).join('')
      +'</div></section>';
  }
  function desenharContato(c){
    const s=catPorId(c.status_id);const cor=(s&&s.cor)||'#8a94a8';const ed=podeEditar();
    const valor=c.tipo==='telefone'?fone(c.valor):c.valor;
    const extra=c.tipo==='endereco'&&(c.cep||c.cidade)?'':'';
    let acoes='';
    if(c.tipo==='telefone'){
      if(ed)acoes+='<button type="button" class="loc2-acao tentativa" data-l="tentativa" data-id="'+e(c.id)+'" title="Liguei e não atendeu (+1 tentativa)">📞 Não atendeu'+(c.tentativas?' <b>'+c.tentativas+'</b>':'')+'</button>';
      acoes+='<a class="loc2-acao" href="https://wa.me/55'+e(chaveLocal('telefone',c))+'" target="_blank" rel="noopener" title="Abrir no WhatsApp">WhatsApp</a>';
      if(ed)acoes+='<span class="loc2-wz" title="A WhatsApp deste número chama? Marque depois de testar">WhatsApp chama? <button type="button" class="loc2-acao'+(c.whatsapp===true?' ativo-sim':'')+'" data-l="wz-sim" data-id="'+e(c.id)+'">Sim</button><button type="button" class="loc2-acao'+(c.whatsapp===false?' ativo-nao':'')+'" data-l="wz-nao" data-id="'+e(c.id)+'">Não</button></span>';
      acoes+='<a class="loc2-acao" href="tel:'+e(chaveLocal('telefone',c))+'" title="Ligar">Ligar</a>';
    }else if(c.tipo==='email'){
      acoes+='<a class="loc2-acao" href="mailto:'+e(c.valor)+'" title="Escrever e-mail">E-mail</a>';
    }else if(ed){
      const aberta=L.cartas.find(x=>x.contato_id===c.id&&CARTA_ABERTA[x.status]);
      acoes+=aberta?'<a class="loc2-acao loc2-carta na-fila" href="cartas.html" title="Abrir a tela Cartas">'+ICONE_ENVELOPE+e(CARTA_ABERTA[aberta.status])+'</a>'
        :'<button type="button" class="loc2-acao loc2-carta" data-l="carta" data-id="'+e(c.id)+'" title="Enviar carta para este endereço: entra na fila da tela Cartas">'+ICONE_ENVELOPE+'Enviar carta</button>';
      acoes+='<button type="button" class="loc2-acao" data-l="editar-end" data-id="'+e(c.id)+'" title="Separar rua, número, bairro, cidade, UF e CEP (para a etiqueta da carta)">Editar</button>';
    }
    acoes+='<button type="button" class="loc2-acao" data-l="copiar" data-id="'+e(c.id)+'" title="Copiar">Copiar</button>';
    if(ed)acoes+='<button type="button" class="loc2-acao perigo" data-l="remover" data-id="'+e(c.id)+'" title="Remover da lista (fica no histórico)">✕</button>';
    const endSep=c.tipo==='endereco'?'<small class="loc2-end-sep">'+e([c.bairro,[c.cidade,c.uf].filter(Boolean).join('/'),c.cep?'CEP '+cepFmt(c.cep):''].filter(Boolean).join(' · ')||'Endereço ainda não separado em campos (use Editar)')+'</small>':'';
    return '<article class="loc2-contato" style="--st:'+e(cor)+'">'
      +'<div class="loc2-contato-linha"><div class="loc2-valor"><b>'+e(valor)+selosContato(c)+'</b>'+endSep+'<small>'+(c.fonte?'Fonte: '+e(c.fonte)+' · ':'')+'desde '+e(new Date(c.criado_em).toLocaleDateString('pt-BR'))+'</small></div>'
      +'<button type="button" class="loc2-status" data-l="status" data-id="'+e(c.id)+'"'+(ed?'':' disabled')+'><i></i><span>'+e(s?s.nome:'Sem status')+'</span>'+(ed?'<em>▾</em>':'')+'</button></div>'
      +'<div class="loc2-contato-linha2"><div class="loc2-acoes">'+acoes+'</div>'
      +(ed?'<input type="text" class="loc2-obs" data-l-obs="'+e(c.id)+'" value="'+e(c.observacao||'')+'" placeholder="Observação (Enter para salvar)" maxlength="300">':(c.observacao?'<small class="loc2-obs-ro">'+e(c.observacao)+'</small>':''))
      +'</div>'+(c.tipo==='endereco'?cartasDoEndereco(c,ed):'')+extra+'</article>';
  }
  const ICONE_ENVELOPE='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
  function selosContato(c){
    let h='';
    if(c.tipo==='telefone'){
      h+=c.whatsapp===true?' <span class="loc2-selo wz">WhatsApp</span>':c.whatsapp===false?' <span class="loc2-selo sem">sem WhatsApp</span>':'';
      if(c.nao_perturbe)h+=' <span class="loc2-selo np" title="Número na lista Não Perturbe (a Lemit avisa: lei 17.334/2021). Evite ligar oferecendo serviço.">Não perturbe</span>';
    }
    if(c.tipo==='endereco'&&c.tipo_endereco)h+=' <span class="loc2-selo">'+e(c.tipo_endereco)+'</span>';
    if(c.qualidade)h+=' <span class="loc2-selo q">'+e(c.qualidade)+'</span>';
    return h;
  }
  async function marcarWhats(id,valor){
    const c=L.contatos.find(x=>x.id===id);if(!c)return;
    const novo=c.whatsapp===valor?null:valor;
    await atualizar(c,{whatsapp:novo,whatsapp_validado_por_id:novo===null?null:state.usuario.internoId,whatsapp_validado_em:novo===null?null:new Date().toISOString()},novo===null?'Marcação de WhatsApp desfeita.':novo?'Marcado: o WhatsApp chama.':'Marcado: não tem WhatsApp.');
  }
  /* ---------------- cartas (bloco 659): um endereço por vez, por cliente e por tese ---------------- */
  const CARTA_ABERTA={a_enviar:'Na fila das cartas',em_producao:'Carta em produção',impressa:'Carta pronta para os Correios'};
  const diaBR=v=>v?new Date(v).toLocaleDateString('pt-BR',{timeZone:'America/Maceio'}):'';
  const proximoEndereco=()=>{ // o mais recente ainda não usado, só quando a ordem é conhecida e não há carta esperando
    const ct=L.ct;if(!ct||ct.nao_enviar||L.cartas.some(x=>CARTA_ABERTA[x.status]||x.status==='respondida'))return null;
    const limite=Date.now()-(ct.dias||30)*86400000;
    if(L.cartas.some(x=>x.status==='enviada'&&new Date(x.enviada_em).getTime()>limite))return null;
    const x=(ct.enderecos||[]).find(k=>!L.cartas.some(f=>f.contato_id===k.id));
    return x&&x.confiavel?x.id:null;
  };
  function cartasDoEndereco(c,ed){
    const l=L.cartas.filter(x=>x.contato_id===c.id&&!CARTA_ABERTA[x.status]);
    let h=l.map(x=>{
      const tese=x.sigla||x.tese||'';
      const tx=x.status==='respondida'?'✓ Respondeu à carta em '+diaBR(x.respondida_em):x.status==='devolvida'?'Carta voltou em '+diaBR(x.devolvida_em):'✓ Carta enviada em '+diaBR(x.enviada_em);
      return '<div class="loc2-ct st-'+e(x.status)+'"><span><b>'+e(tx)+'</b>'+(tese?' · '+e(tese):'')+(x.a_conferir?' · '+e(x.a_conferir):'')+'</span>'
        +(ed?(x.status==='enviada'?'<button type="button" class="loc2-acao" data-l="ct-respondida" data-id="'+e(x.id)+'">Respondeu</button><button type="button" class="loc2-acao" data-l="ct-devolvida" data-id="'+e(x.id)+'">Voltou dos Correios</button>'
          :'<button type="button" class="loc2-acao" data-l="ct-enviada" data-id="'+e(x.id)+'" title="Foi marcado por engano">Desfazer</button>'):'')+'</div>';
    }).join('');
    if(proximoEndereco()===c.id)h+='<div class="loc2-ct proximo"><span>'+(L.cartas.length?'Próximo endereço a tentar por carta':'Endereço mais recente: comece por este')+'</span></div>';
    return h;
  }
  async function retornoCarta(id,st){
    if(st==='enviada'){if(!await sagaConfirmar('Desfazer o retorno','A carta volta para "Enviada".','Desfazer'))return;}
    let obs=null;
    const gravar=async()=>{
      const r=await _sb.rpc('cartas_retorno',{p_carta:id,p_status:st,p_obs:obs});
      if(r.error){showToast('Não foi possível gravar o retorno: '+e((window.sagaErroBanco?window.sagaErroBanco(r.error):r.error.message)||''),'error');return false;}
      await recarregar();showToast(st==='respondida'?'Retorno anotado: o cliente respondeu.':st==='devolvida'?'Anotado: a carta voltou.':'Retorno desfeito.','success');return true;
    };
    if(st==='enviada'){await gravar();return;}
    janela(st==='respondida'?'O cliente respondeu à carta':'A carta voltou dos Correios',st==='respondida'?'O cliente sai da fila de cartas desta tese.':'Este endereço não recebe outra carta e o próximo fica liberado.',
      '<div class="form-field"><label>Anotação (opcional)</label><textarea id="loc2CtObs" rows="3" maxlength="1000" placeholder="'+(st==='respondida'?'Ex.: ligou, quer saber dos documentos':'Ex.: mudou-se, número não existe')+'"></textarea></div>','Gravar',async d=>{obs=d.querySelector('#loc2CtObs').value.trim()||null;return gravar();});
  }
  function enviarCarta(id){
    const c=L.contatos.find(x=>x.id===id);if(!c)return;
    const ct=L.ct;
    if(!ct){showToast('Não foi possível ler as cartas deste cliente: '+e(L.ctErro)+'. Atualize a tela e tente de novo.','error');return;}
    if(ct.nao_enviar){showToast('Este cliente pediu para não receber mais nada ("Não enviar mais").','warning');return;}
    const procs=(ct.processos||[]).filter(p=>p.tese_id);
    if(!procs.length){showToast('Nenhum processo deste cliente tem a tese preenchida. Preencha a tese na ficha antes de mandar a carta.','warning');return;}
    const ativo=typeof getActiveProcess==='function'?getActiveProcess():null;
    const livre=p=>!L.cartas.some(x=>x.tese_id===p.tese_id&&CARTA_ABERTA[x.status]);
    const sel=(procs.find(p=>ativo&&p.id===ativo.id&&livre(p))||procs.find(livre)||procs[0]).id;
    const alvo=c.alvo_id?L.alvos.find(a=>a.id===c.alvo_id):null,prox=proximoEndereco();
    const outro=prox&&prox!==c.id&&!c.alvo_id;
    let confirmar=false;
    janela('Enviar carta','A carta entra na fila da tela Cartas, com o espelho do processo escolhido.',
      '<p class="loc2-ct-end"><b>'+e(alvo?alvo.nome:((state.cliente&&state.cliente.nome)||'Cliente'))+'</b><br>'+e([c.logradouro?[c.logradouro,c.numero,c.complemento].filter(Boolean).join(', '):c.valor,c.logradouro?c.bairro:'',c.logradouro?[c.cidade,c.uf].filter(Boolean).join('/'):'',c.cep&&c.logradouro?'CEP '+cepFmt(c.cep):''].filter(Boolean).join(' · '))+'</p>'
      +(outro?'<p class="loc2-ct-aviso">Há um endereço mais recente deste cliente ainda sem carta. Ele aparece marcado na lista.</p>':'')
      +'<div class="form-field"><label>Tese</label><select id="loc2CtProc" class="pasta-select">'+procs.map(p=>'<option value="'+e(p.id)+'"'+(p.id===sel?' selected':'')+(livre(p)?'':' disabled')+'>'+e(p.tese+' · '+(p.codigo||''))+(livre(p)?'':' (já tem carta em andamento)')+'</option>').join('')+'</select></div>'
      +'<div class="form-field"><label>Em nome de quem</label><select id="loc2CtIdent" class="pasta-select">'+(ct.identidades||[]).map(i=>'<option value="'+e(i.id)+'">'+e(i.nome)+'</option>').join('')+'</select></div><p class="loc2-ct-aviso" id="loc2CtMsg" hidden></p>',
      'Pôr na fila',async d=>{
        const r=await _sb.rpc('cartas_enviar',{p_contato:c.id,p_processo:d.querySelector('#loc2CtProc').value,p_identidade:d.querySelector('#loc2CtIdent').value||null,p_confirmar:confirmar});
        const msg=d.querySelector('#loc2CtMsg');
        if(r.error){msg.hidden=false;msg.textContent=(window.sagaErroBanco?window.sagaErroBanco(r.error):r.error.message)||'';return false;}
        const x=r.data||{};
        if(x.confirmar){msg.hidden=false;msg.textContent=x.confirmar+' Clique de novo para mandar assim mesmo.';d.querySelector('[data-salvar]').textContent='Mandar assim mesmo';confirmar=true;return false;}
        if(x.separar){showToast('Complete o endereço: a etiqueta precisa da rua, da cidade e do CEP. Depois clique de novo em "Enviar carta".','warning');setTimeout(()=>abrirEndereco(c,x.sugestao),0);return true;}
        if(!x.ok){msg.hidden=false;msg.textContent='O banco não confirmou a carta. Atualize a tela e confira antes de tentar de novo.';return false;}
        await recarregar();showToast('Carta na fila'+(alvo?' (em nome de '+e(alvo.nome)+')':'')+'. Ela sai na próxima impressão da tela Cartas.','success');return true;
      });
    // trocar a tese pede a conferência de novo
    document.getElementById('loc2CtProc').addEventListener('change',()=>{confirmar=false;const m=document.getElementById('loc2CtMsg');m.hidden=true;document.querySelector('#loc2Janela [data-salvar]').textContent='Pôr na fila';});
  }
  function desenharHistorico(){
    const itens=L.hist.slice(0,L.histAberto?80:6);
    if(!L.hist.length)return '';
    return '<section class="loc2-hist"><div class="loc2-grupo-tit">Histórico de contatos <span>'+L.hist.length+(L.hist.length>=80?'+':'')+'</span></div>'
      +itens.map(h=>{
        const c=L.contatos.find(x=>x.id===h.contato_id);
        const alvo=c?alvoRotulo(c.alvo_id):'';
        const val=c?(c.tipo==='telefone'?fone(c.valor):c.valor):'contato removido';
        const de=catPorId(h.de_status_id),para=catPorId(h.para_status_id);
        let txt='';
        if(h.evento==='criado')txt='cadastrou '+val+(h.observacao?' (fonte: '+h.observacao+')':'');
        else if(h.evento==='status')txt=val+': '+(de?de.nome:'—')+' → <b style="color:'+e(para&&para.cor||'inherit')+'">'+e(para?para.nome:'—')+'</b>';
        else if(h.evento==='tentativa')txt=val+': '+h.tentativas+'ª tentativa de ligação';
        else if(h.evento==='removido')txt='removeu '+val;
        else if(h.evento==='reativado')txt='reativou '+val;
        else txt=val+': observação';
        if(h.evento!=='status')txt=e(txt);else txt=e(val)+': '+e(de?de.nome:'—')+' → <b style="color:'+e(para&&para.cor||'inherit')+'">'+e(para?para.nome:'—')+'</b>';
        return '<div class="loc2-hist-item"><span class="loc2-hist-quem">'+e(nomeUsuario(h.usuario_id))+' · '+e(dataHora(h.criado_em))+(alvo?' · '+e(alvo):'')+'</span><span>'+txt+(h.observacao&&h.evento!=='criado'?' <i>“'+e(h.observacao)+'”</i>':'')+'</span></div>';
      }).join('')
      +(L.hist.length>6?'<button type="button" class="loc2-add" data-l="hist">'+(L.histAberto?'Mostrar menos':'Ver todo o histórico')+'</button>':'')+'</section>';
  }
  function ligar(root){
    root.querySelectorAll('[data-l]').forEach(el=>{
      const a=el.dataset.l;
      if(a==='alvo'){
        const alternar=ev=>{if(ev.target.closest('[data-l="alvo-menu"]'))return;const k=el.dataset.alvo;if(L.abertos.has(k))L.abertos.delete(k);else L.abertos.add(k);el.parentElement.classList.toggle('aberto');el.setAttribute('aria-expanded',el.parentElement.classList.contains('aberto'));};
        el.addEventListener('click',alternar);el.addEventListener('keydown',ev=>{if(ev.target===el&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();alternar(ev);}});
        return;
      }
      el.addEventListener('click',ev=>{
        ev.stopPropagation();
        const id=el.dataset.id;
        if(a==='ler')abrirLeitura();
        else if(a==='pedir')abrirPedirBusca(null);
        else if(a==='pb-ler')lerPedido(id,el.dataset.leitura,false);
        else if(a==='pb-info')lerPedido(id,el.dataset.leitura,true);
        else if(a==='pb-cancelar')cancelarPedido(id);
        else if(a==='pb-devolver')devolverPedido(id);
        else if(a==='pb-todos'){L.pbTodos=!L.pbTodos;desenhar();}
        else if(a==='parente')abrirParente(null);
        else if(a==='alvo-menu')menuParente(el,el.dataset.alvoId);
        else if(a==='add')abrirNovoContato(el.dataset.tipo,el.dataset.alvoId||null);
        else if(a==='status')menuStatus(el,id);
        else if(a==='tentativa')naoAtendeu(id);
        else if(a==='copiar')copiar(id);
        else if(a==='remover')remover(id);
        else if(a==='editar-end')abrirEndereco(L.contatos.find(c=>c.id===id));
        else if(a==='carta')enviarCarta(id);
        else if(a.slice(0,3)==='ct-')retornoCarta(id,a.slice(3));
        else if(a==='wz-sim')marcarWhats(id,true);
        else if(a==='wz-nao')marcarWhats(id,false);
        else if(a==='hist'){L.histAberto=!L.histAberto;desenhar();}
      });
    });
    root.querySelectorAll('[data-l-obs]').forEach(inp=>{
      const salvar=()=>{const c=L.contatos.find(x=>x.id===inp.dataset.lObs);if(!c)return;const v=inp.value.trim();if(v===(c.observacao||''))return;atualizar(c,{observacao:v||null},'Observação salva.');};
      inp.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();inp.blur();}});
      inp.addEventListener('blur',salvar);
    });
  }

  /* ---------------- ações ---------------- */
  async function atualizar(c,campos,msg){
    const r=await _sb.from('localizacao_contatos').update(campos).eq('id',c.id);
    if(r.error){showToast('Não foi possível salvar: '+((window.sagaErroBanco?window.sagaErroBanco(r.error):r.error.message)||''),'error');return false;}
    Object.assign(c,campos);
    await recarregarHist();
    if(msg)showToast(msg,'success');
    return true;
  }
  async function recarregarHist(){
    const h=await _sb.from('localizacao_historico').select('id,contato_id,evento,de_status_id,para_status_id,tentativas,observacao,usuario_id,criado_em').eq('pessoa_id',L.pessoa).order('criado_em',{ascending:false}).limit(80);
    if(!h.error)L.hist=h.data||[];
    desenhar();
  }
  async function mudarStatus(c,statusId){
    if(c.status_id===statusId)return;
    const s=catPorId(statusId);
    const ok=await atualizar(c,{status_id:statusId},null);
    if(!ok)return;
    if(s&&s.acao==='confirma')await subirParaTopo(c);
    else if(s&&s.acao==='carta')showToast('Marcado para envio de carta.','success');
    else showToast('Status: '+(s?s.nome:''),'success');
  }
  function acharStatusPorNome(tipo,re){return statusDe(tipo).find(s=>re.test(s.nome));}
  async function naoAtendeu(id){
    const c=L.contatos.find(x=>x.id===id);if(!c)return;
    const n=(c.tentativas||0)+1;
    const alvo=n===1?acharStatusPorNome('telefone',/^1/):n===2?acharStatusPorNome('telefone',/^2/):acharStatusPorNome('telefone',/chama e n[ãa]o atende/i);
    const campos={tentativas:n};if(alvo)campos.status_id=alvo.id;
    await atualizar(c,campos,n>=3?n+'ª tentativa: marcado como "'+(alvo?alvo.nome:'chama e não atende')+'".':n+'ª tentativa registrada.');
  }
  function copiar(id){
    const c=L.contatos.find(x=>x.id===id);if(!c)return;
    const txt=c.tipo==='telefone'?fone(c.valor):c.tipo==='endereco'?[c.logradouro?(c.logradouro+(c.numero?', '+c.numero:'')+(c.complemento?', '+c.complemento:'')):c.valor,c.bairro,[c.cidade,c.uf].filter(Boolean).join('/'),c.cep?'CEP '+cepFmt(c.cep):''].filter(Boolean).join(' - '):c.valor;
    const ok=()=>showToast('Copiado.','info');
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(ok).catch(()=>showToast(txt,'info'));else showToast(txt,'info');
  }
  async function remover(id){
    const c=L.contatos.find(x=>x.id===id);if(!c)return;
    if(!await sagaConfirmar('Remover contato','"'+(c.tipo==='telefone'?fone(c.valor):c.valor)+'" sai da lista. Fica registrado no histórico. Para número de outra pessoa, prefira o status "Engano".','Remover'))return;
    const r=await _sb.from('localizacao_contatos').update({ativo:false}).eq('id',id);
    if(r.error){showToast('Não foi possível remover: '+((window.sagaErroBanco?window.sagaErroBanco(r.error):r.error.message)||''),'error');return;}
    await recarregar();showToast('Contato removido.','success');
  }
  async function subirParaTopo(c){
    const pid=L.pessoa;const alvo=c.alvo_id?alvoRotulo(c.alvo_id):null;
    let r=null,msg='';
    try{
      if(c.tipo==='telefone'){
        const d=chaveLocal('telefone',c);
        if((state.telefones||[]).some(t=>digitos(t.numero).endsWith(d)||d.endsWith(digitos(t.numero))&&digitos(t.numero).length>=10)){showToast('Confirmado. Este número já está no topo da ficha.','success');return;}
        r=await _sb.from('pessoas_telefones').insert({pessoa_id:pid,numero:d,tipo:alvo?'outro':(d.length===11?'celular':'fixo'),tipo_detalhe:alvo?'Recado: '+alvo:null,principal:false,whatsapp:d.length===11,validado:true,origem:'localizacao',criado_por_id:state.usuario.internoId});
        if(!r.error&&typeof recarregarTelefones==='function')await recarregarTelefones();
        msg='Número confirmado e colocado no topo da ficha.';
      }else if(c.tipo==='email'){
        const v=String(c.valor).trim().toLowerCase();
        if((state.emails||[]).some(x=>String(x.email||'').trim().toLowerCase()===v)){showToast('Confirmado. Este e-mail já está no topo da ficha.','success');return;}
        r=await _sb.from('pessoas_emails').insert({pessoa_id:pid,email:c.valor,principal:false,validado:true,origem:'localizacao',criado_por_id:state.usuario.internoId});
        if(!r.error&&typeof recarregarEmails==='function')await recarregarEmails();
        msg='E-mail confirmado e colocado no topo da ficha.';
      }else{
        const linha=c.logradouro?(c.logradouro+(c.numero?', '+c.numero:'')+(c.complemento?', '+c.complemento:'')+(c.bairro?' - '+c.bairro:'')):c.valor;
        const cep=digitos(c.cep);
        if((state.enderecos||[]).some(x=>cep&&digitos(x.cep)===cep&&String(x.endereco||'').toLowerCase().slice(0,12)===linha.toLowerCase().slice(0,12))){showToast('Confirmado. Este endereço já está no topo da ficha.','success');return;}
        r=await _sb.from('pessoas_enderecos').insert({pessoa_id:pid,endereco:linha,cidade:c.cidade||null,uf:c.uf||null,cep:cep||null,tipo:alvo?'outro':'residencial',tipo_detalhe:alvo?'Parente: '+alvo:null,principal:false,validado:true,origem:'localizacao',criado_por_id:state.usuario.internoId});
        if(!r.error&&typeof recarregarEnderecos==='function')await recarregarEnderecos();
        msg='Endereço confirmado e colocado no topo da ficha.';
      }
      if(r&&r.error)throw r.error;
      showToast(msg,'success');
    }catch(erro){showToast('Status salvo, mas não deu para colocar no topo da ficha: '+(erro.message||''),'warning');}
  }

  /* ---------------- menus ---------------- */
  function fecharPop(){const m=document.getElementById('loc2Pop');if(m)m.remove();}
  function abrirPop(ancora,html,aoClicar){
    fecharPop();
    const m=document.createElement('div');m.id='loc2Pop';m.className='loc2-pop';m.innerHTML=html;document.body.appendChild(m);
    const r=ancora.getBoundingClientRect();const w=m.offsetWidth,h=m.offsetHeight;
    m.style.left=Math.max(8,Math.min(window.innerWidth-w-8,r.right-w))+'px';
    m.style.top=(r.bottom+h+8>window.innerHeight?Math.max(8,r.top-h-4):r.bottom+4)+'px';
    m.addEventListener('click',ev=>{const b=ev.target.closest('[data-v]');if(!b)return;ev.stopPropagation();fecharPop();aoClicar(b.dataset.v);});
    setTimeout(()=>document.addEventListener('click',fecharPop,{once:true}),0);
  }
  function menuStatus(btn,id){
    const c=L.contatos.find(x=>x.id===id);if(!c)return;
    const html=statusDe(c.tipo).map(s=>'<button type="button" data-v="'+e(s.id)+'" class="'+(s.id===c.status_id?'ativo':'')+'"><i style="background:'+e(s.cor)+'"></i>'+e(s.nome)+(s.acao==='confirma'?' <small>sobe p/ o topo</small>':s.acao==='carta'?' <small>lista de cartas</small>':'')+'</button>').join('')
      +(podeGerenciar()?'<hr><button type="button" data-v="__ger">Gerenciar status de '+e(ROT[c.tipo].toLowerCase())+'...</button>':'');
    abrirPop(btn,html,v=>{if(v==='__ger')gerenciar(CATS[c.tipo],'Status de '+ROT[c.tipo].toLowerCase());else mudarStatus(c,v);});
  }
  function menuParente(btn,alvoId){
    abrirPop(btn,'<button type="button" data-v="editar">Editar nome / parentesco</button><button type="button" data-v="ler">Ler consulta deste parente</button><button type="button" data-v="pedir">Pedir busca deste parente</button><hr><button type="button" data-v="remover" class="perigo">Remover parente</button>',async v=>{
      const a=L.alvos.find(x=>x.id===alvoId);if(!a)return;
      if(v==='editar')abrirParente(a);
      else if(v==='ler')abrirLeitura(alvoId);
      else if(v==='pedir')abrirPedirBusca(alvoId);
      else if(v==='remover'){
        if(!await sagaConfirmar('Remover parente','"'+a.nome+'" e os contatos dele saem da lista (ficam no histórico).','Remover'))return;
        await _sb.from('localizacao_contatos').update({ativo:false}).eq('alvo_id',alvoId).eq('ativo',true);
        const r=await _sb.from('localizacao_alvos').update({ativo:false}).eq('id',alvoId);
        if(r.error){showToast('Não foi possível remover: '+((window.sagaErroBanco?window.sagaErroBanco(r.error):r.error.message)||''),'error');return;}
        await recarregar();showToast('Parente removido.','success');
      }
    });
  }

  /* ---------------- janelas ---------------- */
  function janela(titulo,sub,corpo,botao,aoSalvar,larga){
    const ant=document.getElementById('loc2Janela');if(ant)ant.remove();
    const d=document.createElement('div');d.id='loc2Janela';d.className='modal-overlay open';
    d.innerHTML='<div class="modal'+(larga?' loc2-modal-larga':'')+'"><div class="modal-head"><div class="modal-title-stack"><h3>'+e(titulo)+'</h3><p>'+e(sub||'')+'</p></div><button class="modal-close" data-fechar>✕</button></div><div class="modal-body">'+corpo+'</div><div class="modal-foot"><button class="btn-secondary" data-fechar>Cancelar</button>'+(botao?'<button class="btn-primary" data-salvar>'+e(botao)+'</button>':'')+'</div></div>';
    document.body.appendChild(d);
    const fechar=()=>d.remove();
    d.addEventListener('click',ev=>{if(ev.target===d||ev.target.closest('[data-fechar]'))fechar();});
    const sb=d.querySelector('[data-salvar]');
    if(sb&&aoSalvar)sb.addEventListener('click',async()=>{sb.disabled=true;const ok=await aoSalvar(d);sb.disabled=false;if(ok)fechar();});
    const primeiro=d.querySelector('input,select,textarea');if(primeiro)setTimeout(()=>primeiro.focus(),60);
    return d;
  }
  function opcoesParentesco(sel){return '<option value="">Escolha...</option>'+parentescos().map(p=>'<option value="'+e(p.id)+'"'+(p.id===sel?' selected':'')+'>'+e(p.nome)+'</option>').join('')+(podeGerenciar()?'<option value="__nova">+ Nova opção...</option>':'');}
  function ligarNovaOpcaoParentesco(sel){
    sel.addEventListener('change',async()=>{
      if(sel.value!=='__nova')return;
      const nome=(await window.sagaPerguntar('Novo parentesco','',{botao:'Criar',obrigatorio:true})||'').trim();
      if(!nome){sel.value='';return;}
      const ordem=parentescos().reduce((m,p)=>Math.max(m,p.ordem||0),0)+1;
      const r=await _sb.from('etiquetas_catalogo').insert({categoria:'parentesco',nome:nome,cor:'#64748b',ordem:ordem}).select('id,nome,cor,categoria,ordem,ativo,acao').single();
      if(r.error){showToast('Não foi possível criar: '+((window.sagaErroBanco?window.sagaErroBanco(r.error):r.error.message)||''),'error');sel.value='';return;}
      L.cat.push(r.data);sel.innerHTML=opcoesParentesco(r.data.id);
    });
  }
  function abrirParente(a){
    const d=janela(a?'Editar parente':'Novo parente','Pessoa que pode levar ao cliente (filho, irmão, vizinho...).',
      '<div class="form-field"><label>Nome</label><input id="loc2PNome" maxlength="200" value="'+e(a?a.nome:'')+'"></div>'
      +'<div class="form-field"><label>Parentesco</label><select id="loc2PPar" class="pasta-select">'+opcoesParentesco(a?a.parentesco_id:'')+'</select></div>'
      +'<div class="form-field"><label>CPF (se tiver)</label><input id="loc2PCpf" inputmode="numeric" maxlength="14" value="'+e(a&&a.cpf||'')+'"></div>',
      'Salvar',async d=>{
        const nome=d.querySelector('#loc2PNome').value.trim();const par=d.querySelector('#loc2PPar').value||null;const cpf=d.querySelector('#loc2PCpf').value.trim()||null;
        if(!nome){showToast('Digite o nome.','warning');return false;}
        const dados={nome:nome,parentesco_id:par==='__nova'?null:par,cpf:cpf};
        const r=a?await _sb.from('localizacao_alvos').update(dados).eq('id',a.id):await _sb.from('localizacao_alvos').insert(Object.assign({pessoa_id:L.pessoa,ordem:L.alvos.length+1},dados)).select('id').single();
        if(r.error){showToast('Não foi possível salvar: '+((window.sagaErroBanco?window.sagaErroBanco(r.error):r.error.message)||''),'error');return false;}
        if(!a&&r.data)L.abertos.add(r.data.id);
        await recarregar();showToast(a?'Parente atualizado.':'Parente incluído.','success');return true;
      });
    ligarNovaOpcaoParentesco(d.querySelector('#loc2PPar'));
    const cpf=d.querySelector('#loc2PCpf');cpf.addEventListener('input',()=>{if(window.SagaPlanilha&&SagaPlanilha.formatar)cpf.value=SagaPlanilha.formatar('cpf',cpf.value);});
  }
  function camposEndereco(c){
    c=c||{};
    return '<div class="loc2-end-grade">'
      +'<div class="form-field g2"><label>Rua / avenida</label><input data-f="logradouro" maxlength="200" value="'+e(c.logradouro||(!c.id?'':c.valor)||'')+'"></div>'
      +'<div class="form-field"><label>Número</label><input data-f="numero" maxlength="20" value="'+e(c.numero||'')+'"></div>'
      +'<div class="form-field"><label>Complemento</label><input data-f="complemento" maxlength="100" value="'+e(c.complemento||'')+'"></div>'
      +'<div class="form-field"><label>Bairro</label><input data-f="bairro" maxlength="100" value="'+e(c.bairro||'')+'"></div>'
      +'<div class="form-field"><label>Cidade</label><input data-f="cidade" maxlength="100" value="'+e(c.cidade||'')+'"></div>'
      +'<div class="form-field"><label>UF</label><select data-f="uf" class="pasta-select"><option value=""></option>'+UFS.map(u=>'<option'+(u===c.uf?' selected':'')+'>'+u+'</option>').join('')+'</select></div>'
      +'<div class="form-field"><label>CEP</label><input data-f="cep" inputmode="numeric" maxlength="9" value="'+e(cepFmt(c.cep||''))+'"></div></div>'
      +(c.id&&c.valor?'<p class="loc2-dica">Como veio da consulta: '+e(c.valor)+'</p>':'');
  }
  function lerEndereco(d){const o={};d.querySelectorAll('[data-f]').forEach(i=>{o[i.dataset.f]=i.value.trim()||null;});if(o.cep)o.cep=digitos(o.cep);return o;}
  function ligarCep(d){const i=d.querySelector('[data-f="cep"]');if(i)i.addEventListener('input',()=>{i.value=cepFmt(i.value);});}
  function abrirEndereco(c,sug){
    if(!c)return;
    // sugestão do banco (endereço que veio numa linha só): preenche só o que está vazio
    const v=Object.assign({},c);if(sug)['logradouro','numero','complemento','bairro','cidade','uf','cep'].forEach(k=>{if(!v[k]&&sug[k])v[k]=sug[k];});
    const d=janela('Endereço separado','Os campos separados servem para a etiqueta da carta.',camposEndereco(v),'Salvar',async d=>{
      const o=lerEndereco(d);if(!o.logradouro){showToast('Preencha a rua.','warning');return false;}
      return atualizar(c,o,'Endereço salvo.');
    });
    ligarCep(d);
  }
  function abrirNovoContato(tipo,alvoId){
    const corpo=tipo==='endereco'?camposEndereco(null):'<div class="form-field"><label>'+(tipo==='telefone'?'Telefone (com DDD)':'E-mail')+'</label><input id="loc2Valor" '+(tipo==='telefone'?'inputmode="numeric" maxlength="16"':'type="email" maxlength="200"')+'></div>';
    const d=janela('Novo '+(tipo==='telefone'?'telefone':tipo==='email'?'e-mail':'endereço'),'De: '+alvoRotulo(alvoId),corpo,'Incluir',async d=>{
      let dados={pessoa_id:L.pessoa,alvo_id:alvoId,tipo:tipo,fonte:'Manual'};
      if(tipo==='endereco'){const o=lerEndereco(d);if(!o.logradouro){showToast('Preencha a rua.','warning');return false;}Object.assign(dados,o,{valor:[o.logradouro,o.numero].filter(Boolean).join(', ')});}
      else{const v=d.querySelector('#loc2Valor').value.trim();if(tipo==='telefone'&&digitos(v).length<10){showToast('Digite o telefone com DDD.','warning');return false;}if(tipo==='email'&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){showToast('E-mail inválido.','warning');return false;}dados.valor=tipo==='telefone'?digitos(v):v;}
      const r=await _sb.from('localizacao_contatos').insert(dados);
      if(r.error){showToast(r.error.code==='23505'?'Este contato já está na lista.':'Não foi possível incluir: '+((window.sagaErroBanco?window.sagaErroBanco(r.error):r.error.message)||''),'warning');return false;}
      L.abertos.add(alvoId||'cliente');await recarregar();showToast('Contato incluído.','success');return true;
    });
    if(tipo==='endereco')ligarCep(d);
    const v=d.querySelector('#loc2Valor');if(v&&tipo==='telefone')v.addEventListener('input',()=>{const d2=digitos(v.value).slice(0,11);v.value=d2.length>2?'('+d2.slice(0,2)+') '+(d2.length>10?d2.slice(2,7)+'-'+d2.slice(7):d2.length>6?d2.slice(2,6)+'-'+d2.slice(6):d2.slice(2)):d2;});
  }

  /* ---------------- gerenciar status (administrador) ---------------- */
  function gerenciar(categoria,titulo){
    const desenharLinhas=()=>L.cat.filter(c=>c.categoria===categoria&&c.ativo).sort((a,b)=>a.ordem-b.ordem).map((s,i,arr)=>
      '<div class="loc2-ger" data-gid="'+e(s.id)+'"><input type="color" value="'+e(/^#[0-9a-f]{6}$/i.test(s.cor)?s.cor:'#8a94a8')+'" data-g="cor"><input type="text" value="'+e(s.nome)+'" maxlength="80" data-g="nome">'
      +(s.acao?'<small>'+(s.acao==='confirma'?'sobe p/ topo':'cartas')+'</small>':'')
      +'<button type="button" data-g="sobe"'+(i===0?' disabled':'')+'>↑</button><button type="button" data-g="desce"'+(i===arr.length-1?' disabled':'')+'>↓</button><button type="button" data-g="tira" class="perigo" title="Remover (só desativa; o histórico fica)">✕</button></div>').join('');
    const d=janela(titulo,'Renomeie, mude a cor, reordene ou remova. Remover só desativa: o histórico continua.','<div id="loc2Ger"></div><button type="button" class="loc2-add" id="loc2GerNovo">+ Novo status</button>',null,null);
    const box=d.querySelector('#loc2Ger');
    const pintar=()=>{box.innerHTML=desenharLinhas();};
    pintar();
    const salvar=async(id,campos)=>{const r=await _sb.from('etiquetas_catalogo').update(campos).eq('id',id);if(r.error){showToast('Não foi possível salvar: '+((window.sagaErroBanco?window.sagaErroBanco(r.error):r.error.message)||''),'error');return false;}Object.assign(L.cat.find(c=>c.id===id),campos);return true;};
    box.addEventListener('change',async ev=>{const linha=ev.target.closest('[data-gid]');if(!linha)return;const g=ev.target.dataset.g;if(g==='nome'&&ev.target.value.trim())await salvar(linha.dataset.gid,{nome:ev.target.value.trim()});if(g==='cor')await salvar(linha.dataset.gid,{cor:ev.target.value});desenhar();});
    box.addEventListener('click',async ev=>{
      const b=ev.target.closest('button[data-g]');if(!b)return;const id=b.closest('[data-gid]').dataset.gid;
      const lista=L.cat.filter(c=>c.categoria===categoria&&c.ativo).sort((a,b)=>a.ordem-b.ordem);const i=lista.findIndex(x=>x.id===id);
      if(b.dataset.g==='tira'){if(!await sagaConfirmar('Remover status','"'+lista[i].nome+'" some do menu. Contatos que já estão nele continuam mostrando o nome.','Remover'))return;await salvar(id,{ativo:false});}
      else{const j=b.dataset.g==='sobe'?i-1:i+1;if(j<0||j>=lista.length)return;const x=lista.splice(i,1)[0];lista.splice(j,0,x);for(let k=0;k<lista.length;k++)if(lista[k].ordem!==k+1)await salvar(lista[k].id,{ordem:k+1});}
      pintar();desenhar();
    });
    d.querySelector('#loc2GerNovo').addEventListener('click',async()=>{
      const nome=(await window.sagaPerguntar('Novo status','',{botao:'Criar',obrigatorio:true})||'').trim();if(!nome)return;
      const ordem=L.cat.filter(c=>c.categoria===categoria).reduce((m,c)=>Math.max(m,c.ordem||0),0)+1;
      const r=await _sb.from('etiquetas_catalogo').insert({categoria:categoria,nome:nome,cor:'#8a94a8',ordem:ordem}).select('id,nome,cor,categoria,ordem,ativo,acao').single();
      if(r.error){showToast('Não foi possível criar: '+((window.sagaErroBanco?window.sagaErroBanco(r.error):r.error.message)||''),'error');return;}
      L.cat.push(r.data);pintar();desenhar();
    });
  }

  /* ---------------- leitura da consulta (PDF ou texto) ---------------- */
  // a ficha tem o carregador do pdf.js; nas outras telas (ex.: Pedidos de busca) usa este, com a mesma versão guardada no site
  const PDFJS_LOC='vendor/pdfjs-4.10.38/';let _pdfjsLoc=null;
  function pdfjsCarregar(){
    if(typeof carregarPdfjs==='function')return carregarPdfjs();
    if(!_pdfjsLoc)_pdfjsLoc=import('./'+PDFJS_LOC+'pdf.min.mjs').then(m=>{m.GlobalWorkerOptions.workerSrc=new URL(PDFJS_LOC+'pdf.worker.min.mjs',location.href).href;return m;}).catch(er=>{_pdfjsLoc=null;throw er;});
    return _pdfjsLoc;
  }
  async function textoDoPdf(arquivo){
    const pdfjs=await pdfjsCarregar();
    const pdf=await pdfjs.getDocument({data:new Uint8Array(await arquivo.arrayBuffer()),isEvalSupported:false}).promise;
    const linhas=[];
    for(let n=1;n<=pdf.numPages;n++){
      const pg=await pdf.getPage(n);const tc=await pg.getTextContent();
      const porY={};
      tc.items.forEach(it=>{if(!it.str||!it.str.trim())return;const y=Math.round(it.transform[5]/3)*3;(porY[y]=porY[y]||[]).push({x:it.transform[4],s:it.str});});
      Object.keys(porY).map(Number).sort((a,b)=>b-a).forEach(y=>linhas.push(porY[y].sort((a,b)=>a.x-b.x).map(i=>i.s).join(' ').replace(/\s+/g,' ').trim()));
    }
    pdf.destroy();
    return linhas.join('\n');
  }
  function detectarFonte(t){if(/lemit/i.test(t))return 'Lemit';if(/date\s*solutions|data\s*solution|datasolution|dataadv/i.test(t))return 'Data Solution';return 'Outra';}
  const RX_LOGR=/^(rua|r\.|av\.?|avenida|travessa|tv\.?|trav\.?|rodovia|rod\.?|alameda|al\.|pra[çc]a|p[çc]a\.?|estrada|est\.|conjunto|conj\.?|cj\.?|loteamento|lot\.?|quadra|qd\.?|s[ií]tio|fazenda|faz\.?|vila|beco|largo|residencial|condom[ií]nio|cond\.?|setor|ladeira|vereda|via)\b/i;
  const RX_PAR=/(?<!\p{L})(m[ãa]e|pai|irm[ãa]o?|filh[oa]|c[ôo]njuge|espos[oa]|marido|av[ôóo]|net[oa]|sobrinh[oa]|prim[oa]|ti[oa]|genro|nora|cunhad[oa]|companheir[oa]|sogr[oa]|enteado|enteada|vizinh[oa])(?!\p{L})/iu;
  function extrair(texto){
    const linhas=String(texto||'').split(/\r?\n/).map(l=>l.replace(/\s+/g,' ').trim()).filter(Boolean);
    const out={telefone:[],email:[],endereco:[],parentes:[]};const vistos=new Set();
    const add=(tipo,obj)=>{const k=tipo+':'+chaveLocal(tipo,obj);if(!chaveLocal(tipo,obj)||vistos.has(k))return;vistos.add(k);out[tipo].push(obj);};
    const tudo=linhas.join('\n');
    (tudo.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)||[]).forEach(m=>add('email',{valor:m.toLowerCase()}));
    const semDocs=tudo.replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g,' ').replace(/\b\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}\b/g,' ').replace(/\b\d{2}\/\d{2}\/\d{2,4}\b/g,' ').replace(/\b\d{5}-\d{3}\b/g,' ');
    const rxFone=/(?:\+?55[\s-]?)?\(?\b([1-9][1-9])\)?[\s-]?(9?\d{4})[\s.-]?(\d{4})\b/g;let m;
    while((m=rxFone.exec(semDocs))){const d=m[1]+m[2]+m[3];if(d.length===11&&d[2]!=='9')continue;if(d.length===10&&!/[2-8]/.test(d[2]))continue;if(/^(\d)\1+$/.test(d.slice(2)))continue;add('telefone',{valor:d});}
    for(let i=0;i<linhas.length;i++){
      const l=linhas[i];const temCep=/\b\d{5}-?\d{3}\b/.test(l);
      if(!RX_LOGR.test(l)&&!(temCep&&/,/.test(l)))continue;
      let bloco=l;
      if(!temCep&&linhas[i+1]&&/\b\d{5}-?\d{3}\b|\b(AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)\b/.test(linhas[i+1])&&!RX_LOGR.test(linhas[i+1])){bloco+=' - '+linhas[i+1];i++;}
      add('endereco',separarEndereco(bloco));
    }
    linhas.forEach(l=>{
      const g=l.match(RX_PAR);if(!g)return;
      const nomes=l.replace(RX_PAR,' | ').match(/\b[A-ZÁÉÍÓÚÂÊÔÃÕÇ][A-ZÁÉÍÓÚÂÊÔÃÕÇa-záéíóúâêôãõç']+(?:\s+(?:d[aeo]s?|e|[A-ZÁÉÍÓÚÂÊÔÃÕÇ][A-ZÁÉÍÓÚÂÊÔÃÕÇa-záéíóúâêôãõç']+)){1,6}/g)||[];
      const nome=nomes.sort((a,b)=>b.length-a.length)[0];
      if(!nome||nome.split(' ').length<2)return;
      const cpf=(l.match(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/)||[])[0]||null;
      const k='p:'+nome.toLowerCase();if(vistos.has(k))return;vistos.add(k);
      out.parentes.push({nome:nome.trim(),grau:g[1],cpf:cpf});
    });
    return out;
  }
  function separarEndereco(bloco){
    const o={valor:bloco.slice(0,400)};
    const cep=bloco.match(/\b(\d{5})-?(\d{3})\b/);if(cep)o.cep=cep[1]+cep[2];
    const ufs=bloco.match(/\b(AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)\b/g);if(ufs)o.uf=ufs[ufs.length-1];
    const cid=bloco.match(/([A-Za-zÀ-ÿ' ]{3,40})\s*[\/-]\s*(AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)\b/);if(cid)o.cidade=cid[1].trim().replace(/^(-|,)\s*/,'');
    const partes=bloco.split(/\s*,\s*|\s+-\s+/).map(s=>s.trim()).filter(Boolean);
    if(partes.length){o.logradouro=partes[0].slice(0,200);
      const num=partes.slice(1).find(p=>/^(n[ºo°.]?\s*)?(\d+[A-Za-z]?|s\/?n)$/i.test(p));if(num)o.numero=num.replace(/^n[ºo°.]?\s*/i,'');
      const resto=partes.slice(1).filter(p=>p!==num&&!/\d{5}-?\d{3}/.test(p)&&!(o.cidade&&p.indexOf(o.cidade)>=0)&&!/^(AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)$/.test(p)&&!/^cep/i.test(p));
      if(resto.length===1)o.bairro=resto[0].slice(0,100);else if(resto.length>1){o.complemento=resto.slice(0,-1).join(', ').slice(0,100);o.bairro=resto[resto.length-1].slice(0,100);}
    }
    return o;
  }
  /* ---------- leitores próprios da Lemit e da Data Solution (pelas colunas da tabela do PDF) ---------- */
  async function itensDoPdf(arquivo){
    const pdfjs=await pdfjsCarregar();
    const pdf=await pdfjs.getDocument({data:new Uint8Array(await arquivo.arrayBuffer()),isEvalSupported:false}).promise;
    const itens=[];
    for(let n=1;n<=pdf.numPages;n++){const pg=await pdf.getPage(n);const tc=await pg.getTextContent();
      tc.items.forEach(it=>{if(it.str&&it.str.trim())itens.push({p:n,x:Math.round(it.transform[4]),y:Math.round(it.transform[5]),s:it.str});});}
    pdf.destroy();
    return itens;
  }
  function textoDosItens(itens){
    const porL={};itens.forEach(i=>{const k=i.p+'|'+Math.round(i.y/3);(porL[k]=porL[k]||[]).push(i);});
    return Object.keys(porL).sort((a,b)=>{const A=a.split('|').map(Number),B=b.split('|').map(Number);return A[0]-B[0]||B[1]-A[1];}).map(k=>porL[k].sort((a,b)=>a.x-b.x).map(i=>i.s).join(' ')).join('\n');
  }
  const ICONE_WHATS='',ICONE_NAO_PERTURBE='';
  const semAcento=v=>String(v||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase().trim();
  const limpa=v=>String(v||'').replace(/−/g,'-').replace(/[-]/g,'').replace(/\s+/g,' ').trim();
  function secoes(itens,titulos){
    // ordem de leitura de cima para baixo em todas as páginas; tira cabeçalho e rodapé da impressão do navegador
    const T=titulos.map(semAcento);
    const corpo=itens.filter(i=>i.y>28&&i.y<806).map(i=>Object.assign({g:(i.p-1)*2000+(900-i.y)},i)).sort((a,b)=>a.g-b.g||a.x-b.x);
    const marcos=corpo.filter(i=>T.indexOf(semAcento(i.s))>=0&&i.x<110);
    const out={};
    marcos.forEach((m,k)=>{const fim=marcos[k+1]?marcos[k+1].g:Infinity;out[semAcento(m.s)]=corpo.filter(i=>i.g>m.g&&i.g<fim);});
    return out;
  }
  function tabela(itens,ancoraFn){
    if(!itens||!itens.length)return [];
    const g0=itens[0].g,cab=itens.filter(i=>i.g-g0<=18&&!/^[-]+$/.test(i.s));
    const cols=[];cab.slice().sort((a,b)=>a.x-b.x).forEach(i=>{const c=cols[cols.length-1];if(c&&i.x-c.xFim<=14){c.nome+=i.s;c.xFim=i.x+i.s.length*4;}else cols.push({x:i.x,xFim:i.x+i.s.length*4,nome:i.s});});
    cols.forEach(c=>{c.chave=semAcento(c.nome).replace(/[^A-Z0-9]+/g,' ').trim();});
    const corpo=itens.filter(i=>cab.indexOf(i)<0&&i.g-g0>12);
    const colDe=i=>{let r=cols[0];cols.forEach(c=>{if(i.x>=c.x-6)r=c;});return r;};
    corpo.forEach(i=>{i.col=colDe(i);});
    const ancoras=corpo.filter(i=>ancoraFn(i,i.col));
    return ancoras.map((a,k)=>{
      const linha={_itens:[]};
      corpo.forEach(i=>{let melhor=null,d=1e9;ancoras.forEach(an=>{const dd=Math.abs(an.g-i.g);if(dd<d){d=dd;melhor=an;}});if(melhor===a)linha._itens.push(i);});
      cols.forEach(c=>{linha[c.chave]=limpa(linha._itens.filter(i=>i.col===c).sort((x,y)=>x.g-y.g||x.x-y.x).map(i=>i.s).join(' '));});
      return linha;
    });
  }
  function enderecoDe(rua,compl,bairro,cidUf,cep,tipo){
    const o={};rua=limpa(rua);
    const m=rua.match(/^(.*?\D)\s*,?\s*(\d+[A-Z]?)\b\s*(.*)$/i);
    if(m){o.logradouro=m[1].replace(/[,\s]+$/,'');o.numero=m[2];if(m[3])o.complemento=m[3];}else o.logradouro=rua;
    compl=limpa(compl);if(compl&&!/^nao informado$/i.test(semAcento(compl))&&(!o.complemento||o.complemento.indexOf(compl)<0))o.complemento=[o.complemento,compl].filter(Boolean).join(' ');
    if(bairro&&!/^NAO INFORMADO$/.test(semAcento(bairro)))o.bairro=limpa(bairro);
    const cu=limpa(cidUf).match(/^(.*?)[\s,\-\/]+([A-Z]{2})$/);if(cu){o.cidade=cu[1].trim();o.uf=cu[2];}else if(cidUf)o.cidade=limpa(cidUf);
    const d=digitos(cep);if(d.length===8)o.cep=d;
    if(tipo){const t=semAcento(tipo);o.tipo_endereco=/COM/.test(t)?'comercial':/RES/.test(t)?'residencial':null;}
    o.valor=[[o.logradouro,o.numero].filter(Boolean).join(', '),o.complemento,o.bairro,[o.cidade,o.uf].filter(Boolean).join('/'),o.cep?'CEP '+cepFmt(o.cep):''].filter(Boolean).join(' - ');
    return o;
  }
  const grauBonito=g=>{g=String(g||'').replace(/\bA[cç][oõ]es\b/gi,'').trim();const t=semAcento(g);const M={'IRMA(O)':'Irmão(ã)','MAE':'Mãe','PAI':'Pai','FILHA(O)':'Filho(a)','SOBRINHA(O)':'Sobrinho(a)','NETA(O)':'Neto(a)','CONJUGE':'Cônjuge','TIA(O)':'Tio(a)','AVO':'Avô/Avó','PRIMA(O)':'Primo(a)'};return M[t]||limpa(g);};
  const cpfFmt=v=>{const d=digitos(v);return d.length===11?d.slice(0,3)+'.'+d.slice(3,6)+'.'+d.slice(6,9)+'-'+d.slice(9):limpa(v);};
  function lerLemit(itens){
    const S=secoes(itens,['DADOS GERAIS','RISCO DE CRÉDITO','VÍNCULOS','PARTICIPAÇÃO SOCIETÁRIA','TELEFONES CELULARES','TELEFONES FIXOS','E-MAILS','ENDEREÇOS']);
    const out={fonte:'Lemit',telefone:[],email:[],endereco:[],parentes:[],dados:{}};
    (S['DADOS GERAIS']||[]).forEach(i=>{if(i.x>120)return;const v=(S['DADOS GERAIS']||[]).find(j=>j.x>150&&Math.abs(j.g-i.g)<4);if(v)out.dados[semAcento(i.s)]=limpa(v.s);});
    const sim=(i)=>i.s.trim()==='Sim';
    ['TELEFONES CELULARES','TELEFONES FIXOS'].forEach(sec=>{
      tabela(S[sec],sim).forEach(l=>{
        const tx=l._itens.map(i=>i.s).join(' ');const m=tx.match(/\(?\d{2}\)?\s*\d{4,5}-?\d{4}/);if(!m)return;
        out.telefone.push({valor:digitos(m[0]),whatsapp:tx.indexOf(ICONE_WHATS)>=0?true:null,nao_perturbe:tx.indexOf(ICONE_NAO_PERTURBE)>=0,qualidade:limpa(l.SITUACAO||'').replace(/\b(Sim|Recado|N[ãa]o)\b/g,' ').replace(/[uú]ltimo contato.*$/i,'').replace(/\s+/g,' ').trim()||null});
      });
    });
    tabela(S['E-MAILS'],sim).forEach(l=>{const m=l._itens.map(i=>i.s).join(' ').match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);if(m)out.email.push({valor:m[0].toLowerCase()});});
    tabela(S['ENDEREÇOS'.normalize('NFD').replace(/[̀-ͯ]/g,'')]||S['ENDERECOS'],sim).forEach(l=>{if(!l.ENDERECO)return;out.endereco.push(enderecoDe(l.ENDERECO,'',l.BAIRRO,l.CIDADE,l.CEP,l.TIPO));});
    tabela(S['VINCULOS'],(i,c)=>c&&c.chave==='CPF'&&/\d{6,}/.test(i.s)).forEach(l=>{if(l.NOME)out.parentes.push({nome:l.NOME,cpf:cpfFmt(l.CPF),grau:grauBonito(l['TIPO DE VINCULO'])});});
    return out;
  }
  function lerDataSolution(itens){
    const S=secoes(itens,['Dados Cadastrais','Telefones','Enderecos','E-mails','Situacao Cadastral','Participacao Empresarial','Perfil de Consumo','Veiculo','Pessoas Ligadas','Perfil Sociodemografico','Historico Profissional']);
    const out={fonte:'Data Solution',telefone:[],email:[],endereco:[],parentes:[],dados:{}};
    const dc=S['DADOS CADASTRAIS']||[];
    dc.forEach(i=>{if(!/^[A-Z ()\/]+$/.test(semAcento(i.s))||i.s!==i.s.toUpperCase())return;const v=dc.find(j=>Math.abs(j.x-i.x)<4&&j.g-i.g>8&&j.g-i.g<30);if(v)out.dados[semAcento(i.s)]=limpa(v.s);});
    const qual=(i,c)=>c&&/QUALIFICACAO/.test(c.chave)&&/^\d+$/.test(i.s.trim());
    tabela(S['TELEFONES'],qual).forEach(l=>{const d=digitos(l.TELEFONE);if(d.length>=10)out.telefone.push({valor:d,whatsapp:null,nao_perturbe:false,qualidade:l.QUALIFICACAO?l.QUALIFICACAO+'º na lista':null});});
    tabela(S['E-MAILS'],qual).forEach(l=>{const m=(l['E MAIL']||'').match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);if(m)out.email.push({valor:m[0].toLowerCase()});});
    tabela(S['ENDERECOS'],qual).forEach(l=>{if(l.ENDERECO)out.endereco.push(enderecoDe(l.ENDERECO,l.COMPLEMENTO,l.BAIRRO,l['CIDADE UF'],l.CEP,''));});
    tabela(S['PESSOAS LIGADAS'],(i,c)=>c&&c.chave==='IDADE'&&/^\d+$/.test(i.s.trim())).forEach(l=>{if(l.NOME)out.parentes.push({nome:l.NOME,cpf:cpfFmt(l.CPF),grau:grauBonito(l['GRAU DE PARENTESCO']),idade:Number(l.IDADE)||null});});
    out.historico=historicoProfissional(S['HISTORICO PROFISSIONAL']);
    return out;
  }
  /* 09/11: histórico profissional da Data Solution (vínculos de emprego). Cada vínculo ocupa várias linhas de texto;
     um vínculo e o seguinte ficam separados por um espaço vertical maior. Serve para o órgão e o cargo do perfil. */
  function historicoProfissional(itens){
    if(!itens||!itens.length)return [];
    const g0=itens[0].g;
    const cols=itens.filter(i=>i.g-g0<=4).sort((a,b)=>a.x-b.x).map(i=>({x:i.x,chave:semAcento(i.s).replace(/[^A-Z0-9]+/g,' ').trim()}));
    if(cols.length<3)return [];
    const fim=itens.find(i=>/informacao confidencial|sobre a date/i.test(semAcento(i.s).toLowerCase()));
    const corpo=itens.filter(i=>i.g-g0>4&&(!fim||i.g<fim.g)).sort((a,b)=>a.g-b.g||a.x-b.x);
    const linhas=[];let atual=null,ultimoG=-1e9;
    corpo.forEach(i=>{if(!atual||i.g-ultimoG>22){atual=[];linhas.push(atual);}atual.push(i);ultimoG=i.g;});
    const colDe=i=>{let r=cols[0];cols.forEach(c=>{if(i.x>=c.x-8)r=c;});return r;};
    const vazio=v=>!v||/^(NAO INFORMADO|NAO|INFORMADO|-|—)$/.test(semAcento(v));
    return linhas.map(l=>{
      const o={};cols.forEach(c=>{o[c.chave]=limpa(l.filter(i=>colDe(i)===c).sort((a,b)=>a.g-b.g||a.x-b.x).map(i=>i.s).join(' '));});
      const pega=re=>{const k=Object.keys(o).find(k=>re.test(k));return k&&!vazio(o[k])?o[k]:'';};
      const cnpj=digitos(pega(/^CNPJ/));
      const fan=pega(/^NOME FANTASIA/);const sig=!/\s/.test(fan)&&fan.length<=8?[semAcento(fan)]:[];
      return {cnpj:cnpj.length===14?cnpj:'',orgao:nomeBonito(pega(/^RAZAO/),sig),fantasia:nomeBonito(fan),cbo:digitos(pega(/^COD CBO|^CBO/)),cargo:fraseBonita(pega(/^DESCRICAO/))};
    }).filter(h=>h.orgao||h.fantasia||h.cargo);
  }
  /* Textos da consulta vêm em MAIÚSCULAS e sem acento: deixa legível ("POLICIA CIVIL DO ESTADO" -> "Polícia Civil do Estado") */
  const ACENTOS={MEDICO:'médico',MEDICA:'médica',POLICIA:'polícia',ESPIRITO:'espírito',GESTAO:'gestão',SAUDE:'saúde',EDUCACAO:'educação',
    PUBLICO:'público',PUBLICA:'pública',MINISTERIO:'ministério',JUSTICA:'justiça',PREVIDENCIA:'previdência',SEGURANCA:'segurança',
    ASSISTENCIA:'assistência',ADMINISTRACAO:'administração',FUNDACAO:'fundação',MUNICIPIO:'município',CAMARA:'câmara',TECNICO:'técnico',
    TECNICA:'técnica',BASICO:'básico',BASICA:'básica',MEDIO:'médio',MEDIA:'média',SERVICO:'serviço',SERVICOS:'serviços',ORGAO:'órgão',
    ECONOMICO:'econômico',ECONOMICA:'econômica',CIENCIA:'ciência',CIENCIAS:'ciências',TECNOLOGICO:'tecnológico',ACADEMICO:'acadêmico',
    SECRETARIO:'secretário',FARMACEUTICO:'farmacêutico',ODONTOLOGO:'odontólogo',FISCALIZACAO:'fiscalização',ARRECADACAO:'arrecadação',
    POLITICA:'política',REGIAO:'região',SAO:'são',PARAIBA:'paraíba',PIAUI:'piauí',AMAPA:'amapá',GOIAS:'goiás',CEARA:'ceará',
    MARANHAO:'maranhão',RONDONIA:'rondônia',AGENCIA:'agência',ENERGIA:'energia',INFORMATICA:'informática',ANALISE:'análise',
    TECNOLOGIA:'tecnologia',ENGENHARIA:'engenharia',ODONTOLOGIA:'odontologia',PSICOLOGO:'psicólogo',VETERINARIO:'veterinário',
    MECANICO:'mecânico',ELETRICISTA:'eletricista',CONTABIL:'contábil',JURIDICO:'jurídico',JURIDICA:'jurídica',DIRECAO:'direção',
    COORDENACAO:'coordenação',FUNCAO:'função',GRATIFICACAO:'gratificação',INSPECAO:'inspeção',AVIACAO:'aviação',COMUNICACAO:'comunicação'};
  const LIGACOES=['de','da','do','das','dos','e','em','a','o','para','com'];
  // siglas que ficam em maiúsculas (órgãos públicos, tribunais, UFs); palavra sem vogal também é sigla (TRT, STJ, PRF)
  const SIGLAS=new Set(('UFAL UFPE UFPB UFRN UFBA UFS UFC UFMG UFRJ UFF UNB USP UNICAMP UNESP IFAL IFPE IFRN IFPB IFBA INSS SUS IBGE IBAMA ICMBIO '
    +'INCRA DNIT DNOCS ANVISA DETRAN FUNASA FUNAI EBSERH CONAB EMBRAPA SERPRO DATAPREV CAIXA CEF ECT CBTU CHESF CASAL EMATER UNCISAL UNEAL '
    +'IPASEAL SEFAZ SEDUC SESAU SEGER SEPLAG SEMED SEMSA SEAD PCES PMAL PCAL PM PC PF PRF MPF MPT MPE MP TJ TJAL TRF TRT TRE TST STJ STF TCU TCE '
    +'AGU CGU PGFN PGE RFB LTDA SA ME EPP EIRELI RH TI AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP TO').split(' '));
  function palavraBonita(p,primeira,titulo,extraSiglas){
    const t=semAcento(p).replace(/[^A-Z0-9]/g,'');const base=ACENTOS[t]||p.toLowerCase();
    if(titulo&&t&&(SIGLAS.has(t)||(extraSiglas&&extraSiglas.has(t))||(t.length>=2&&!/[AEIOUY]/.test(t)&&!/\d/.test(t))))return p.toUpperCase();
    if(!primeira&&LIGACOES.indexOf(base)>=0)return base;
    return titulo||primeira?base.charAt(0).toUpperCase()+base.slice(1):base;
  }
  // nome de órgão/empresa: "POLICIA CIVIL DO ESTADO - PCES" -> "Polícia Civil do Estado - PCES" (a sigla depois do traço fica)
  function nomeBonito(v,extra){
    v=limpa(v);if(!v)return '';if(v!==v.toUpperCase())return v;
    const sig=new Set(extra||[]);const m=v.match(/\s-\s*([A-Z]{2,8})$/);if(m)sig.add(m[1]);
    if(!/\s/.test(v)&&v.length<=8)return v;   // sigla sozinha (SEGER)
    return v.split(/\s+/).map((p,i)=>palavraBonita(p,i===0,true,sig)).join(' ');
  }
  function fraseBonita(v){v=limpa(v);if(!v)return '';if(v!==v.toUpperCase())return v;return v.split(/\s+/).map((p,i)=>palavraBonita(p,i===0,false)).join(' ');}
  /* O que a consulta diz da própria pessoa (para preencher a ficha só onde está vazio). Fica de fora, de propósito
     (LGPD: só o necessário): renda, score, consumo, veículos, empresas e o "perfil sociodemográfico", que é estimado. */
  function dadosDaFicha(r){
    const d=(r&&r.dados)||{};const f={};
    const pega=(...ks)=>{for(const k of ks){const v=d[k];if(v&&!/^(—|-|NAO INFORMADO|CLIQUE PARA VER|NAO CONSTA)$/.test(semAcento(v)))return limpa(v);}return '';};
    const nome=pega('NOME','NOME COMPLETO');if(nome)f.nome=nome;
    const cpf=digitos(pega('CPF'));if(cpf.length===11)f.cpf=cpf;
    const nasc=pega('DATA DE NASC.','DATA DE NASCIMENTO','DATA NASCIMENTO','NASCIMENTO');
    const dn=(nasc.match(/\b(\d{2})\/(\d{2})\/(\d{4})\b/)||[])[0];if(dn)f.data_nascimento=dn;
    const idade=idadeDe(dn)||Number(((nasc+' '+pega('IDADE')).match(/(\d{1,3})\s*anos/i)||[])[1]);if(idade&&idade<130)f.idade=idade;
    const mae=pega('NOME DA MAE','MAE');if(mae&&mae.length>4)f.nome_mae=mae;
    const ob=semAcento(pega('FALECIDO?','FALECIDO','OBITO'));if(/^SIM/.test(ob))f.falecido=true;else if(/^NAO/.test(ob))f.falecido=false;
    if(/^SIM/.test(semAcento(pega('APOSENTADO'))))f.aposentado='sim';else if(/^SIM/.test(semAcento(pega('POSSIVEL APOSENTADO'))))f.aposentado='possivel';
    const ocup=pega('OCUPACAO');if(ocup&&ocup.length>2)f.profissao=fraseBonita(ocup);
    if(r&&Array.isArray(r.historico)&&r.historico.length)f.historico=r.historico;
    return f;
  }
  function idadeDe(dmy){const m=String(dmy||'').match(/^(\d{2})\/(\d{2})\/(\d{4})$/);if(!m)return null;const d=new Date(+m[3],+m[2]-1,+m[1]);if(isNaN(d))return null;const h=new Date();let i=h.getFullYear()-d.getFullYear();if(h.getMonth()<d.getMonth()||(h.getMonth()===d.getMonth()&&h.getDate()<d.getDate()))i--;return i>=0&&i<130?i:null;}
  // devolve o mesmo formato do leitor geral (telefone, email, endereco, parentes), já sem repetidos
  function lerConsulta(itens){
    const txt=textoDosItens(itens);
    let r=null;
    if(/lemit/i.test(txt))r=lerLemit(itens);
    else if(/date\s*solutions|data\s*solution|dataadv/i.test(txt))r=lerDataSolution(itens);
    if(!r||(!r.telefone.length&&!r.email.length&&!r.endereco.length&&!r.parentes.length)){const g=extrair(txt);g.fonte=detectarFonte(txt);g.ficha=r?dadosDaFicha(r):{};return g;}
    const vistos=new Set();
    ['telefone','email','endereco'].forEach(t=>{r[t]=r[t].filter(o=>{const k=t+':'+chaveLocal(t,o);if(vistos.has(k))return false;vistos.add(k);return true;});});
    const vp=new Set();r.parentes=r.parentes.filter(p=>{const k=digitos(p.cpf)||semAcento(p.nome);if(vp.has(k))return false;vp.add(k);return true;});
    r.ficha=dadosDaFicha(r);
    return r;
  }
  // Lê o PDF (ou .txt) no próprio navegador. O arquivo não sai do computador de quem lê.
  async function lerArquivo(arquivo){
    let texto='',dados=null;
    if(arquivo&&!/\.txt$/i.test(arquivo.name)){const itens=await itensDoPdf(arquivo);texto=textoDosItens(itens);if(texto.trim())dados=lerConsulta(itens);}
    else if(arquivo)texto=await arquivo.text();
    if(!texto||!texto.trim())throw new Error('Este PDF parece ser uma imagem (sem texto para ler).');
    if(!dados){dados=extrair(texto);dados.fonte=detectarFonte(texto);dados.ficha={};}
    return dados;
  }
  /* ---------- 17/11 (Dr. Victor): leitura da consulta por PRINT (imagem) ----------
     Tesseract.js 6.0.1 guardado no próprio site (vendor/tesseract-6.0.1: programa, núcleo e o português), roda AQUI no navegador.
     O print não sai do computador e não é guardado: depois da leitura sobra só o texto, que passa pelos MESMOS filtros do PDF
     (nada de renda, score, consumo, veículos, empresas nem perfil sociodemográfico; só preenche o que está vazio; CPF diferente
     vem tudo desmarcado). Vários prints de uma vez são lidos em ordem e juntados. */
  const OCR_DIR='vendor/tesseract-6.0.1/';let _ocrLib=null;
  const ehImagem=f=>!!f&&(/^image\//.test(f.type||'')||/\.(png|jpe?g|webp|bmp|gif)$/i.test(f.name||''));
  const ehPdfOuTexto=f=>!!f&&(/pdf|text\/plain/.test(f.type||'')||/\.(pdf|txt)$/i.test(f.name||''));
  function ocrCarregar(){
    if(window.Tesseract&&window.Tesseract.createWorker)return Promise.resolve(window.Tesseract);
    if(!_ocrLib)_ocrLib=new Promise((ok,falha)=>{
      const s=document.createElement('script');s.src=OCR_DIR+'tesseract.min.js';
      s.onload=()=>window.Tesseract?ok(window.Tesseract):falha(new Error('o leitor de imagem não carregou'));
      s.onerror=()=>{_ocrLib=null;s.remove();falha(new Error('não foi possível carregar o leitor de imagem (arquivo '+OCR_DIR+'tesseract.min.js)'));};
      document.head.appendChild(s);
    });
    return _ocrLib;
  }
  // Print de tela tem letra pequena: aumenta, passa para tons de cinza e inverte se o print for do tema escuro.
  async function prepararImagem(arquivo){
    let img;
    if(window.createImageBitmap){img=await createImageBitmap(arquivo);}
    else{img=await new Promise((ok,falha)=>{const u=URL.createObjectURL(arquivo);const i=new Image();i.onload=()=>{URL.revokeObjectURL(u);ok(i);};i.onerror=()=>{URL.revokeObjectURL(u);falha(new Error('imagem inválida'));};i.src=u;});}
    const w0=img.width,h0=img.height;if(!w0||!h0)throw new Error('imagem vazia');
    const esc2=Math.max(1,Math.min(3,2600/w0,9000/h0));
    const c=document.createElement('canvas');c.width=Math.round(w0*esc2);c.height=Math.round(h0*esc2);
    const ctx=c.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    ctx.drawImage(img,0,0,c.width,c.height);if(img.close)img.close();
    const px=ctx.getImageData(0,0,c.width,c.height),d=px.data;let soma=0;
    for(let i=0;i<d.length;i+=4){const y=d[i]*.299+d[i+1]*.587+d[i+2]*.114;d[i]=d[i+1]=d[i+2]=y;soma+=y;}
    if(soma/(d.length/4)<115){for(let i=0;i<d.length;i+=4){d[i]=d[i+1]=d[i+2]=255-d[i];}}
    ctx.putImageData(px,0,0);
    return c;
  }
  // devolve o texto de todos os prints, em ordem; progresso(n, total, fracao)
  async function textoDasImagens(arquivos,progresso){
    const T=await ocrCarregar();
    const base=new URL(OCR_DIR,document.baseURI||location.href).href;
    let atual=0;
    const w=await T.createWorker('por',1,{workerPath:base+'worker.min.js',corePath:base+'core',langPath:base+'lang',gzip:true,workerBlobURL:false,
      logger:m=>{if(progresso&&m&&m.status==='recognizing text')progresso(atual+1,arquivos.length,m.progress||0);}});
    try{
      await w.setParameters({preserve_interword_spaces:'1',user_defined_dpi:'300'});
      const partes=[];
      for(atual=0;atual<arquivos.length;atual++){
        if(progresso)progresso(atual+1,arquivos.length,0);
        const c=await prepararImagem(arquivos[atual]);
        const r=await w.recognize(c);
        partes.push(String((r&&r.data&&r.data.text)||''));
        c.width=c.height=0;   // solta a imagem da memória
      }
      return partes.join('\n');
    }finally{try{await w.terminate();}catch(er){}}
  }
  // Seções da consulta que NÃO entram no SAGA (LGPD): tudo o que vem depois do título até o próximo título permitido é descartado.
  const SEC_PROIBIDAS=/^(RISCO DE CREDITO|SCORE|RENDA|RENDA PRESUMIDA|FAIXA DE RENDA|PODER AQUISITIVO|PATRIMONIO|PARTICIPACAO SOCIETARIA|PARTICIPACAO EMPRESARIAL|PARTICIPACOES|EMPRESAS|SOCIEDADES|PERFIL DE CONSUMO|CONSUMO|VEICULOS?|PERFIL SOCIODEMOGRAFICO|DADOS SOCIODEMOGRAFICOS|CLASSE SOCIAL|BENEFICIOS SOCIAIS)$/;
  const SEC_PERMITIDAS=/^(DADOS GERAIS|DADOS CADASTRAIS|DADOS PESSOAIS|VINCULOS|PESSOAS LIGADAS|PARENTES|TELEFONES( CELULARES| FIXOS)?|CELULARES|E ?MAILS?|ENDERECOS?|SITUACAO CADASTRAL|HISTORICO PROFISSIONAL)$/;
  const LINHA_PROIBIDA=/\b(LTDA|EIRELI|EPP|MEI|S\/A|RENDA|SCORE|SALARIO|PATRIMONIO|VEICULO|PLACA|RENAVAM|CHASSI|CONSUMO|CLASSE SOCIAL|PODER AQUISITIVO|FATURAMENTO|CAPITAL SOCIAL|CNPJ|LIMITE DE CREDITO|BOLSA FAMILIA|BENEFICIO SOCIAL)\b/;
  function semSecoesProibidas(linhas){
    let fora=false;const out=[];
    linhas.forEach(l=>{
      const t=semAcento(l).replace(/[^A-Z ]+/g,' ').replace(/\s+/g,' ').trim();
      if(t&&t.length<=40){if(SEC_PROIBIDAS.test(t)){fora=true;return;}if(SEC_PERMITIDAS.test(t)){fora=false;out.push(l);return;}}
      if(fora||LINHA_PROIBIDA.test(semAcento(l)))return;
      out.push(l);
    });
    return out;
  }
  // rótulos dos dados da própria pessoa (Lemit: "Rótulo  valor"; Data Solution: rótulos numa linha e valores na de baixo)
  const ROTULOS=[['NOME DA MAE',/^nome\s+da\s+m[ãa]e\b/i],['DATA DE NASC.',/^(data\s+(de\s+)?nasc(\.|imento)?|nascimento)\b\.?/i],['POSSIVEL APOSENTADO',/^poss[ií]vel\s+aposentado\b\??/i],
    ['APOSENTADO',/^aposentado\b\??/i],['FALECIDO?',/^(falecido|[óo]bito)\b\??/i],['OCUPACAO',/^(ocupa[çc][ãa]o|profiss[ãa]o)\b/i],['CPF',/^cpf\b/i],['IDADE',/^idade\b/i],['NOME',/^nome(\s+completo)?\b/i]];
  const rotuloDe=s=>{for(const r of ROTULOS){const m=String(s).match(r[1]);if(m)return {k:r[0],resto:String(s).slice(m[0].length).replace(/^\s*[:\-–]\s*/,'').trim()};}return null;};
  function dadosDosRotulos(linhas){
    const d={};const pos=(k,v)=>{v=limpa(v);if(!v||d[k])return;d[k]=v;};
    for(let i=0;i<linhas.length;i++){
      const segs=linhas[i].split(/\s{2,}|\t/).map(s=>s.trim()).filter(Boolean);if(!segs.length)continue;
      if(/VINCULO|PARENTESCO|GRAU\b/.test(semAcento(linhas[i])))continue;   // cabeçalho da tabela de parentes: não é a pessoa
      const rots=segs.map(rotuloDe);
      if(rots.every(r=>r&&!r.resto)&&linhas[i+1]){   // linha só de rótulos: valores na linha de baixo, na mesma ordem
        const vals=linhas[i+1].split(/\s{2,}|\t/).map(s=>s.trim()).filter(Boolean);
        if(vals.length===rots.length&&!vals.some(rotuloDe)){rots.forEach((r,k)=>pos(r.k,vals[k]));i++;continue;}
      }
      segs.forEach((s,k)=>{const r=rots[k];if(!r)return;if(r.resto)pos(r.k,r.resto);else if(segs[k+1]&&!rots[k+1])pos(r.k,segs[k+1]);});
    }
    // conferências: nome só com letras e 2+ palavras; CPF com 11 dígitos
    if(d.NOME&&!/^[A-Za-zÀ-ÿ' ]{5,}$/.test(d.NOME)||(d.NOME&&d.NOME.trim().split(/\s+/).length<2))delete d.NOME;
    if(d['NOME DA MAE']&&!/^[A-Za-zÀ-ÿ' ]{5,}$/.test(d['NOME DA MAE']))delete d['NOME DA MAE'];
    if(d.CPF){const c=(d.CPF.match(/\d{3}\.?\d{3}\.?\d{3}-?\d{2}/)||[])[0];if(c)d.CPF=c;else delete d.CPF;}
    return d;
  }
  // parentesco escrito na coluna da tabela (MÃE, FILHO(A), IRMA(O)...) -> o mesmo nome que o leitor do PDF usa
  const RX_GRAU_COL=/^(m[ãa]e|pai|irm[ãa]o?|filh[oa]|c[ôo]njuge|espos[oa]|marido|companheir[oa]|av[ôóo]|net[oa]|sobrinh[oa]|prim[oa]|ti[oa]|genro|nora|cunhad[oa]|sogr[oa]|entead[oa])\s*(\(\s*[ao]\s*\))?$/i;
  function grauCanonico(g){
    const t=semAcento(g).replace(/[^A-Z]/g,'');
    const M=[[/^MAE/,'Mãe'],[/^PAI/,'Pai'],[/^IRM/,'Irmão(ã)'],[/^FILH/,'Filho(a)'],[/^(CONJUGE|ESPOS|MARIDO|COMPANHEIR)/,'Cônjuge'],[/^AV/,'Avô/Avó'],[/^NET/,'Neto(a)'],
      [/^SOBRINH/,'Sobrinho(a)'],[/^PRIM/,'Primo(a)'],[/^TI[OA]/,'Tio(a)'],[/^GENRO/,'Genro'],[/^NORA/,'Nora'],[/^CUNHAD/,'Cunhado(a)'],[/^SOGR/,'Sogro(a)'],[/^ENTEAD/,'Enteado(a)']];
    for(const m of M)if(m[0].test(t))return m[1];
    return limpa(g);
  }
  /* Parentes do print: só a linha da TABELA (nome, CPF, grau numa coluna própria). Assim "JOSÉ DA SILVA FILHO" ou "... NETO"
     (sobrenome) não vira parente, e a linha com os dados da própria pessoa também não. */
  function parentesDoPrint(linhas,cpfProprio){
    const out=[],vistos=new Set();
    const RXCPF=/^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$/;
    const ehNome=s=>/^[A-Za-zÀ-ÿ' ]{5,}$/.test(s)&&s.trim().split(/\s+/).length>=2&&!rotuloDe(s)&&!RX_GRAU_COL.test(s.trim());
    linhas.forEach(l=>{
      let nome='',cpf='',grau='',idade=null;
      const segs=l.split(/\s{2,}|\t/).map(x=>x.trim()).filter(Boolean);
      const gi=segs.findIndex(x=>RX_GRAU_COL.test(x));
      if(gi>=0&&segs.length>=2){
        grau=segs[gi];cpf=segs.find(x=>RXCPF.test(x))||'';nome=segs.find((x,k)=>k!==gi&&ehNome(x))||'';
        const id=segs.find((x,k)=>k>gi&&/^\d{1,3}$/.test(x));if(id)idade=Number(id);
      }else{   // colunas grudadas: NOME  CPF  GRAU  [IDADE] numa linha só
        const m=l.trim().match(/^([A-Za-zÀ-ÿ' ]{5,}?)\s+(\d{3}\.?\d{3}\.?\d{3}-?\d{2})\s+([A-Za-zÀ-ÿ]+(?:\s*\(\s*[ao]\s*\))?)(?:\s+(\d{1,3}))?\s*$/i);
        if(!m||!RX_GRAU_COL.test(m[3]))return;
        nome=m[1];cpf=m[2];grau=m[3];idade=m[4]?Number(m[4]):null;
      }
      if(!nome||!grau)return;
      if(cpf&&cpfProprio&&digitos(cpf)===cpfProprio)return;
      const k=digitos(cpf)||semAcento(nome);if(vistos.has(k))return;vistos.add(k);
      out.push({nome:limpa(nome),grau:grauCanonico(grau),cpf:cpf?cpfFmt(cpf):null,idade:idade&&idade<130?idade:null});
    });
    return out;
  }
  // texto lido dos prints -> o mesmo formato do leitor do PDF (telefone, email, endereco, parentes, ficha)
  function dadosDoTextoDoPrint(texto){
    let linhas=String(texto||'').replace(/[|¦]/g,'  ').split(/\r?\n/).map(l=>l.replace(/\s+$/,'')).filter(l=>l.trim());
    // a leitura de imagem às vezes troca o @ do e-mail por & ou © (com espaço): "fulano& gmail.com"
    // (provedores conhecidos primeiro: "fulano(&gmail.com", "fulanoQgmail.com", "fulano&Ogmail.com")
    linhas=linhas.map(l=>l
      .replace(/([A-Za-z0-9._%+-]*[a-z0-9._%+-])[ ]?([&©®@()QO0 ]{1,4})((?:gmail|hotmail|yahoo|outlook|live|bol|uol|terra|icloud|msn|ig|globo|ymail|rocketmail)\.com(?:\.br)?)\b/g,(t,u,lixo,dom)=>/[&©®@()Q]|[O0]/.test(lixo)?u+'@'+dom:t)
      .replace(/([A-Za-z0-9._%+-])\s*[&©®]\s*([A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.(?:com|net|org|br|gov|edu|adv|jus)\b)/gi,'$1@$2')
      // espaço que a leitura põe antes/depois do ponto no nome do e-mail ("maria .aparecida@...")
      .replace(/([A-Za-z0-9_%+-])\s+([._])(?=[A-Za-z0-9._%+-]*@)/g,'$1$2').replace(/([._])\s+(?=[A-Za-z0-9._%+-]*@)/g,'$1'));
    linhas=semSecoesProibidas(linhas);
    const fonte=detectarFonte(texto);
    // colunas da tabela (2+ espaços) viram " - " nas linhas de endereço, para separar rua, bairro, cidade e CEP;
    // o número de "qualificação" (1, 2, 3...) na frente da linha sai
    const paraExtrair=linhas.map(l=>{const t=l.trim();if(!(RX_LOGR.test(t.replace(/^\d{1,2}\s+/,''))||/\b\d{5}-?\d{3}\b/.test(t)))return t;const sg=t.split(/\s{2,}|\t/).filter(Boolean);if(sg.length>1&&/^\d{1,2}$/.test(sg[0]))sg.shift();return sg.join(' - ');}).join('\n');
    const g=extrair(paraExtrair);
    // endereço em tabela (rua | [complemento] | bairro | cidade - UF | CEP | tipo): lido pelas colunas, como no PDF
    const ends=[];
    linhas.forEach(l=>{
      let sg=l.split(/\s{2,}|\t/).map(x=>x.trim()).filter(Boolean);if(sg.length>1&&/^\d{1,2}$/.test(sg[0]))sg=sg.slice(1);
      if(sg.length<3||!RX_LOGR.test(sg[0]))return;
      let cep='',cid='',tipo='';const meio=[];
      sg.slice(1).forEach(x=>{
        if(!cep&&/^(cep\s*)?\d{5}-?\d{3}$/i.test(x))cep=x;
        else if(/^(residencial|comercial|res\.?|com\.?)$/i.test(x))tipo=x;
        else if(!cid&&/^[A-Za-zÀ-ÿ' .]{2,}\s*[\/,-]\s*[A-Z]{2}$/.test(x))cid=x;
        else if(!cid&&/^[A-Z]{2}$/.test(x)&&meio.length){cid=meio.pop()+' - '+x;}
        else meio.push(x);
      });
      if(!cep&&!cid)return;
      const bairro=meio.length?meio[meio.length-1]:'',compl=meio.length>1?meio.slice(0,-1).join(' '):'';
      ends.push(enderecoDe(sg[0],compl,bairro,cid,cep,tipo));
    });
    if(ends.length){const vist=new Set(ends.map(o=>chaveLocal('endereco',o)));g.endereco=ends.concat(g.endereco.filter(o=>{const ch=digitos(o.cep);return !ends.some(x=>x.cep&&x.cep===ch)&&!vist.has(chaveLocal('endereco',o));}));}
    const r={dados:dadosDosRotulos(linhas)};
    g.ficha=dadosDaFicha(r);
    g.parentes=parentesDoPrint(linhas,g.ficha.cpf||'');
    if(g.ficha.nome){const n=semAcento(g.ficha.nome);g.parentes=g.parentes.filter(p=>semAcento(p.nome)!==n);}   // a própria pessoa não é parente dela
    g.fonte=fonte+' (print)';g.porPrint=true;   // "(print)" fica na fonte: assim o pedido de busca também sabe que veio de imagem
    return g;
  }
  // Lê vários arquivos de uma vez: prints (imagens) ou um PDF/.txt. progresso(texto) para mostrar na tela.
  async function lerArquivos(arquivos,progresso){
    arquivos=Array.from(arquivos||[]).filter(Boolean);
    const imgs=arquivos.filter(ehImagem),docs=arquivos.filter(f=>!ehImagem(f));
    if(imgs.length){
      const texto=await textoDasImagens(imgs,(n,t,f)=>{if(progresso)progresso('Lendo '+(t>1?'o print '+n+' de '+t:'o print')+'... '+Math.round(f*100)+'%');});
      if(!texto.trim())throw new Error('Não consegui ler texto '+(imgs.length>1?'nestes prints':'neste print')+'. Tire o print com a tela maior (zoom 100% ou mais) e tente de novo.');
      return dadosDoTextoDoPrint(texto);
    }
    if(!docs.length)throw new Error('Escolha o PDF ou os prints da consulta.');
    return lerArquivo(docs[0]);
  }
  /* Zona para receber a consulta: clicar e escolher, soltar arquivos ou COLAR o print (Ctrl+V). Mostra as miniaturas dos prints
     (só na tela, nada é enviado) com ✕ para tirar. Usada na ficha (Localização) e em Pedidos de busca. */
  function zonaConsulta(zona,opc){
    opc=opc||{};let lista=[];const urls=new Map();
    const inp=document.createElement('input');inp.type='file';inp.multiple=true;inp.hidden=true;inp.accept='application/pdf,.pdf,.txt,image/png,image/jpeg,image/webp,image/bmp';
    zona.classList.add('loc2-zona');zona.tabIndex=0;zona.setAttribute('role','button');
    const desenhar=()=>{
      urls.forEach((u,f)=>{if(lista.indexOf(f)<0){URL.revokeObjectURL(u);urls.delete(f);}});
      if(!lista.length){zona.innerHTML='<b>Solte aqui o PDF ou os prints da consulta</b><span>ou clique para escolher · ou cole o print aqui com <kbd>Ctrl</kbd>+<kbd>V</kbd> (Win+Shift+S tira o print)</span><span class="loc2-zona-nota">Lemit, Data Solution... Vários prints de uma vez: o SAGA lê em ordem e não guarda as imagens.</span>';zona.appendChild(inp);return;}
      const imgs=lista.filter(ehImagem);
      zona.innerHTML='<div class="loc2-prints">'+lista.map((f,i)=>{let u='';if(ehImagem(f)){u=urls.get(f);if(!u){u=URL.createObjectURL(f);urls.set(f,u);}}
        return '<div class="loc2-print">'+(u?'<img alt="" src="'+e(u)+'">':'<span class="loc2-print-doc">PDF</span>')+'<small>'+e(ehImagem(f)?'Print '+(imgs.indexOf(f)+1):f.name)+'</small><button type="button" class="loc2-print-x" data-tirar="'+i+'" aria-label="Tirar" title="Tirar">✕</button></div>';}).join('')
        +'<div class="loc2-print loc2-print-mais" title="Colar ou escolher mais"><span>+</span><small>mais</small></div></div>'
        +'<span>'+(imgs.length?imgs.length+(imgs.length>1?' prints':' print')+' · cole (Ctrl+V) ou solte mais, se a consulta tiver outras telas · clique em Ler':'clique em Ler')+'</span>';
      zona.appendChild(inp);
    };
    const somar=fs=>{
      fs=Array.from(fs||[]).filter(f=>ehImagem(f)||ehPdfOuTexto(f));if(!fs.length){showToast('Use o PDF da consulta ou o print (imagem) da tela.','warning');return;}
      const novasImgs=fs.filter(ehImagem);
      if(novasImgs.length){lista=lista.filter(ehImagem).concat(novasImgs);}   // prints: vão se juntando
      else lista=[fs[0]];                                                     // PDF: um de cada vez
      if(fs.some(f=>!ehImagem(f))&&novasImgs.length)showToast('PDF e prints juntos: vou ler só os prints. Leia o PDF numa leitura à parte.','warning');
      if(lista.length>12){lista=lista.slice(0,12);showToast('Até 12 prints por leitura.','warning');}
      desenhar();if(opc.aoMudar)opc.aoMudar(lista);
    };
    zona.addEventListener('click',ev=>{const x=ev.target.closest('[data-tirar]');if(x){ev.stopPropagation();lista.splice(Number(x.dataset.tirar),1);desenhar();if(opc.aoMudar)opc.aoMudar(lista);return;}inp.click();});
    zona.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();inp.click();}});
    inp.addEventListener('change',()=>{somar(inp.files);inp.value='';});
    ['dragenter','dragover'].forEach(t=>zona.addEventListener(t,ev=>{ev.preventDefault();zona.classList.add('alvo');}));
    zona.addEventListener('dragleave',()=>zona.classList.remove('alvo'));
    zona.addEventListener('drop',ev=>{ev.preventDefault();zona.classList.remove('alvo');somar(ev.dataTransfer&&ev.dataTransfer.files);});
    // Ctrl+V em qualquer lugar da janela (menos num campo de texto, que recebe o texto colado normalmente)
    const colar=ev=>{
      if(!zona.isConnected){document.removeEventListener('paste',colar,true);return;}
      if(zona.offsetParent===null)return;
      const itens=Array.from((ev.clipboardData&&ev.clipboardData.items)||[]).filter(i=>i.kind==='file'&&/^image\//.test(i.type));
      if(!itens.length)return;
      ev.preventDefault();
      somar(itens.map((i,k)=>{const f=i.getAsFile();try{return new File([f],'print-colado-'+Date.now()+'-'+k+'.'+((i.type.split('/')[1]||'png').replace('jpeg','jpg')),{type:i.type});}catch(er){return f;}}));
      zona.classList.add('colado');setTimeout(()=>zona.classList.remove('colado'),420);
    };
    document.addEventListener('paste',colar,true);
    desenhar();
    return {arquivos:()=>lista.slice(),temImagem:()=>lista.some(ehImagem),
      somar:somar,limpar:()=>{lista=[];urls.forEach(u=>URL.revokeObjectURL(u));urls.clear();desenhar();},
      soltar:()=>{lista=[];urls.forEach(u=>URL.revokeObjectURL(u));urls.clear();zona.innerHTML='';document.removeEventListener('paste',colar,true);}};
  }
  // O que vai para o pedido: só telefones, e-mails, endereços, parentes e os dados da ficha (nada de renda, score...)
  function paraPedido(dados){
    const f=(dados&&dados.ficha)||{};const fic={};
    ['nome','cpf','data_nascimento','idade','nome_mae','falecido','aposentado','profissao','historico'].forEach(k=>{if(f[k]!=null&&f[k]!=='')fic[k]=f[k];});
    const lista=k=>Array.isArray(dados&&dados[k])?dados[k]:[];
    return {fonte:(dados&&dados.fonte)||'Outra',telefone:lista('telefone'),email:lista('email'),endereco:lista('endereco'),parentes:lista('parentes'),ficha:fic};
  }
  function resumoLeitura(r){
    if(!r)return '';const n=(k,um,varios)=>{const v=Number(r[k]||0);return v?v+' '+(v===1?um:varios):'';};
    return [n('telefone','telefone','telefones'),n('email','e-mail','e-mails'),n('endereco','endereço','endereços'),n('parentes','parente','parentes'),n('ficha','dado da ficha','dados da ficha')].filter(Boolean).join(', ')||'nada lido';
  }
  function abrirLeitura(alvoInicial,opcoes){
    opcoes=opcoes||{};const ped=opcoes.pedido||null;
    const opAlvo='<option value="">'+e((state.cliente&&state.cliente.nome)||'Cliente')+' (o próprio cliente)</option>'+L.alvos.map(a=>'<option value="'+e(a.id)+'"'+(a.id===alvoInicial?' selected':'')+'>'+e(alvoRotulo(a.id))+'</option>').join('')+'<option value="__novo">+ Novo parente...</option>';
    const sub=ped?'Busca pedida por '+nomeUsuario(ped.pedido_por_id)+(ped.atendido_por_id?' e feita por '+nomeUsuario(ped.atendido_por_id):'')+'. São as informações lidas do PDF (o PDF não fica guardado). '+(opcoes.somenteVer?'Para gravar na ficha, peça a quem edita clientes.':'Confira e grave só o que estiver certo.')
                 :'O SAGA lê o PDF ou os prints aqui no navegador e não guarda o arquivo nem as imagens: ficam só os dados que você confirmar.';
    const d=janela(ped?'Conferir a busca de '+ped.nome:'Ler consulta de localização',sub,
      '<div class="loc2-ler-grade"><div class="form-field"><label>De quem é esta consulta?</label><select id="loc2LAlvo" class="pasta-select"'+(ped?' disabled':'')+'>'+opAlvo+'</select></div>'
      +'<div class="form-field" id="loc2LNovo" style="display:none"><label>Nome do parente</label><input id="loc2LNome" maxlength="200"><label style="margin-top:8px">Parentesco</label><select id="loc2LPar" class="pasta-select">'+opcoesParentesco('')+'</select></div></div>'
      +'<div class="loc2-zona" id="loc2Zona"></div>'
      +'<div class="form-field"><label>Ou cole o texto da consulta</label><textarea id="loc2Txt" rows="4" placeholder="Cole aqui o texto copiado do sistema de busca"></textarea></div>'
      +'<div id="loc2Rev"></div>','Ler',null,true);
    if(ped)d.dataset.pedido=ped.id;
    const salvarBtn=d.querySelector('[data-salvar]');
    const selAlvo=d.querySelector('#loc2LAlvo');
    if(ped)selAlvo.value=ped.alvo_id||'';
    selAlvo.addEventListener('change',()=>{d.querySelector('#loc2LNovo').style.display=selAlvo.value==='__novo'?'':'none';});
    ligarNovaOpcaoParentesco(d.querySelector('#loc2LPar'));
    const zona=d.querySelector('#loc2Zona');let revisao=null;
    const Z=zonaConsulta(zona);
    // ao fechar a janela, os prints saem da memória (nada fica guardado)
    new MutationObserver((m,obs)=>{if(!d.isConnected){Z.soltar();obs.disconnect();}}).observe(document.body,{childList:true});
    salvarBtn.addEventListener('click',async ev=>{
      ev.stopImmediatePropagation();
      if(revisao){await gravarRevisao(d,revisao);return;}
      let texto=d.querySelector('#loc2Txt').value;
      const arquivos=Z.arquivos(),porPrint=Z.temImagem();const arquivo=arquivos[0]||null;
      salvarBtn.disabled=true;salvarBtn.textContent='Lendo...';
      try{
        let dados=null;
        if(porPrint){dados=await lerArquivos(arquivos,t=>{salvarBtn.textContent=t;});texto='-';}
        else if(arquivo&&!/\.txt$/i.test(arquivo.name)){const itens=await itensDoPdf(arquivo);texto=textoDosItens(itens);if(texto.trim())dados=lerConsulta(itens);}
        else if(arquivo)texto=await arquivo.text();
        if(!texto||!texto.trim()){showToast(arquivo?'Este PDF parece ser uma imagem (sem texto para ler). Tire o print da tela da consulta e cole aqui (Ctrl+V).':'Escolha o PDF, cole o print (Ctrl+V) ou cole o texto da consulta.','warning');return;}
        if(!dados){dados=extrair(texto);dados.fonte=detectarFonte(texto);dados.ficha={};const mc=String(texto).match(/\bCPF\b[^0-9]{0,12}(\d{3}\.?\d{3}\.?\d{3}-?\d{2})/i);if(mc)dados.ficha.cpf=digitos(mc[1]);}
        const temFicha=itensFicha(d,dados).length>0;
        if(!dados.telefone.length&&!dados.email.length&&!dados.endereco.length&&!dados.parentes.length&&!temFicha){showToast(porPrint?'Não encontrei telefone, e-mail, endereço nem dados da pessoa '+(arquivos.length>1?'nestes prints':'neste print')+'. Confira se o print pegou a consulta inteira e se a letra está legível (zoom 100% ou mais).':'Não encontrei telefone, e-mail ou endereço neste texto.','warning');return;}
        revisao=dados;Z.soltar();mostrarRevisao(d,dados);
        salvarBtn.textContent='Gravar selecionados';
      }catch(erro){showToast('Não foi possível ler: '+e(erro.message||''),'error');salvarBtn.textContent='Ler';}
      finally{salvarBtn.disabled=false;if(!revisao)salvarBtn.textContent='Ler';}
    },true);
    if(opcoes.dados){revisao=opcoes.dados;mostrarRevisao(d,revisao);salvarBtn.textContent='Gravar selecionados';if(opcoes.somenteVer)salvarBtn.remove();}
    else if(opcoes.arquivo){Z.somar([opcoes.arquivo]);setTimeout(()=>salvarBtn.click(),60);}
  }
  /* "Dados da ficha": o que a consulta diz da própria pessoa e que ainda está VAZIO na ficha (nada é trocado sem a pessoa ver) */
  function perfilFicha(){const x=state.pessoaRow&&state.pessoaRow.dados_extra;const p=x&&typeof x==='object'&&!Array.isArray(x)?x.perfil:null;return p&&typeof p==='object'&&!Array.isArray(p)?p:{};}
  function nomeAposentado(){const o=L.cat.find(c=>c.categoria==='perfil_situacao_funcional'&&c.ativo&&/^APOSENTAD/.test(semAcento(c.nome)));return o?o.nome:'Aposentado';}
  function itensFicha(d,dados){
    const f=dados.ficha||{};const alvoSel=d.querySelector('#loc2LAlvo').value;const out=[];
    const item=(k,texto,marcado,aviso)=>out.push('<label class="loc2-rev-item'+(aviso?' aviso':'')+'"><input type="checkbox" data-rev="ficha" data-k="'+k+'"'+(marcado?' checked':'')+'><span>'+texto+'</span></label>');
    if(!alvoSel){
      const row=state.pessoaRow||{};const pf=perfilFicha();const vazio=k=>!String(pf[k]||'').trim();
      if(f.cpf&&!digitos(row.cpf))item('cpf_cliente','CPF: <b>'+e(cpfFmt(f.cpf))+'</b>',true);
      if(f.data_nascimento&&vazio('data_nascimento'))item('data_nascimento','Data de nascimento: <b>'+e(f.data_nascimento)+'</b>'+(idadeDe(f.data_nascimento)!=null?' <small>('+idadeDe(f.data_nascimento)+' anos)</small>':''),true);
      if(f.nome_mae&&vazio('nome_mae'))item('nome_mae','Nome da mãe: <b>'+e(f.nome_mae)+'</b>',true);
      const sv=row.situacao_vital||'nao_informado';
      if(f.falecido===true&&sv!=='falecido')item('vital','<b>Falecido(a)</b>, segundo a consulta'+(sv==='vivo'?' <small>a ficha diz "Vivo": confira antes de marcar</small>':''),sv!=='vivo',true);
      else if(f.falecido===false&&sv==='nao_informado')item('vital','Situação vital: <b>Vivo(a)</b> <small>a consulta não aponta óbito</small>',true);
      if(f.aposentado&&vazio('situacao_funcional'))item('aposentado','Situação funcional: <b>'+e(nomeAposentado())+'</b>'+(f.aposentado==='possivel'?' <small>a consulta diz "possível aposentado": confira</small>':''),f.aposentado==='sim',f.aposentado==='possivel');
      if(f.profissao&&vazio('profissao'))item('profissao','Profissão: <b>'+e(f.profissao)+'</b>',true);
      const hist=f.historico||[];
      if(hist.length&&(vazio('orgao')||vazio('cargo'))){
        let pad=hist.findIndex(h=>h.cargo);if(pad<0)pad=0;
        out.push('<div class="loc2-rev-hist"><small>Órgão e cargo (histórico profissional da consulta)'+(!vazio('orgao')||!vazio('cargo')?': só preenche o que está vazio':'')+'</small>'
          +hist.map((h,i)=>'<label class="loc2-rev-item"><input type="radio" name="loc2Hist" value="'+i+'"'+(i===pad?' checked':'')+'><span>'+e(h.orgao||h.fantasia||'Órgão não informado')+(h.cargo?' · <b>'+e(h.cargo)+'</b>':'')+(h.fantasia&&h.orgao&&h.fantasia!==h.orgao?' <small>'+e(h.fantasia)+'</small>':'')+'</span></label>').join('')
          +'<label class="loc2-rev-item"><input type="radio" name="loc2Hist" value=""><span>Não usar</span></label></div>');
      }
    }else{
      const a=L.alvos.find(x=>x.id===alvoSel)||{};
      if(f.cpf&&!digitos(a.cpf))item('cpf','CPF: <b>'+e(cpfFmt(f.cpf))+'</b>',true);
      if(f.idade&&!a.idade)item('idade','Idade: <b>'+e(f.idade)+' anos</b>',true);
      if(f.falecido===true&&!/falecid/i.test(a.observacao||''))item('falecido','<b>Falecido(a)</b>, segundo a consulta <small>(fica anotado no parente)</small>',true,true);
    }
    return out;
  }
  // a consulta é mesmo da pessoa certa? (nome e CPF da consulta x ficha)
  function avisoPessoa(d,dados){
    const f=dados.ficha||{};const alvoSel=d.querySelector('#loc2LAlvo').value;
    let nome='',cpf='';
    if(!alvoSel){nome=(state.cliente&&state.cliente.nome)||'';cpf=state.pessoaRow&&state.pessoaRow.cpf;}
    else if(alvoSel==='__novo'){nome=(d.querySelector('#loc2LNome')||{}).value||'';}
    else{const a=L.alvos.find(x=>x.id===alvoSel)||{};nome=a.nome||'';cpf=a.cpf;}
    const avisos=[];
    if(f.cpf&&digitos(cpf).length===11&&digitos(cpf)!==f.cpf){avisos.push('o CPF da consulta ('+cpfFmt(f.cpf)+') é diferente do CPF da ficha ('+cpfFmt(cpf)+')');d.dataset.cpfDiferente='1';}
    else if(f.nome&&nome&&semAcento(f.nome).replace(/\s+/g,' ')!==semAcento(nome).replace(/\s+/g,' '))avisos.push('o nome na consulta é "'+f.nome+'" e na ficha é "'+nome+'"');
    return avisos.length?'<div class="loc2-rev-alerta">Atenção: '+e(avisos.join('; '))+'. Confira se é a pessoa certa antes de gravar.'+(d.dataset.cpfDiferente?' Por isso os itens vieram desmarcados.':'')+'</div>':'';
  }
  function mostrarRevisao(d,dados){
    const alvoSel=d.querySelector('#loc2LAlvo').value;
    const existentes=new Set(L.contatos.filter(c=>(c.alvo_id||'')===(alvoSel==='__novo'?'#':alvoSel)).map(c=>c.tipo+':'+chaveLocal(c.tipo,c)));
    const linha=(tipo,o,i)=>{const ja=existentes.has(tipo+':'+chaveLocal(tipo,o));return '<label class="loc2-rev-item'+(ja?' ja':'')+'"><input type="checkbox" data-rev="'+tipo+'" data-i="'+i+'"'+(ja?' disabled':' checked')+'><span>'+e(tipo==='telefone'?fone(o.valor):tipo==='endereco'?[[o.logradouro,o.numero].filter(Boolean).join(', '),o.complemento].filter(Boolean).join(' - ')||o.valor:o.valor)+selosContato(Object.assign({tipo:tipo},o))+(tipo==='endereco'&&(o.cidade||o.cep||o.bairro)?' <small>'+e([o.bairro,[o.cidade,o.uf].filter(Boolean).join('/'),o.cep?cepFmt(o.cep):''].filter(Boolean).join(' · '))+'</small>':'')+(ja?' <small>já está na lista</small>':'')+'</span></label>';};
    const parJa=p=>L.alvos.some(a=>(digitos(a.cpf)&&digitos(a.cpf)===digitos(p.cpf))||semAcento(a.nome)===semAcento(p.nome));
    const grupo=(tipo,titulo)=>dados[tipo].length?'<div class="loc2-rev-grupo"><b>'+titulo+' ('+dados[tipo].length+')</b>'+dados[tipo].map((o,i)=>linha(tipo,o,i)).join('')+'</div>':'';
    const pars=dados.parentes.length?'<div class="loc2-rev-grupo"><b>Parentes ('+dados.parentes.length+')</b><small class="loc2-dica">Os novos já vêm marcados; depois dá para pedir a busca de cada um.</small>'+dados.parentes.map((p,i)=>{const ja=parJa(p);return '<label class="loc2-rev-item'+(ja?' ja':'')+'"><input type="checkbox" data-rev="parente" data-i="'+i+'"'+(ja?' disabled':' checked')+'><span>'+e(p.nome)+' <small>'+e(p.grau)+(p.idade?' · '+p.idade+' anos':'')+(p.cpf?' · CPF '+e((window.sagaFmt?sagaFmt.cpf(p.cpf):p.cpf)):'')+(ja?' · já está na lista':'')+'</small></span></label>';}).join('')+'</div>':'';
    const fichaItens=itensFicha(d,dados);
    const nomeFicha=!alvoSel?'do cliente':'do parente';
    const fichaHtml=fichaItens.length?'<div class="loc2-rev-grupo loc2-rev-ficha"><b>Dados '+nomeFicha+' que ainda estão vazios na ficha</b><small class="loc2-dica">Só preenche o que está em branco. Renda, score, consumo, veículos e empresas da consulta não entram no SAGA.</small>'+fichaItens.join('')+'</div>':'';
    const box=d.querySelector('#loc2Rev');
    d.querySelector('#loc2Zona').style.display='none';d.querySelector('#loc2Txt').closest('.form-field').style.display='none';d.querySelector('#loc2LAlvo').disabled=true;
    const novos=['telefone','email','endereco'].reduce((n,t)=>n+dados[t].filter(o=>!existentes.has(t+':'+chaveLocal(t,o))).length,0)+dados.parentes.filter(p=>!parJa(p)).length+fichaItens.length;
    delete d.dataset.cpfDiferente;
    box.innerHTML='<div class="loc2-rev">'+avisoPessoa(d,dados)+((dados.porPrint||/\(print\)/.test(dados.fonte||''))?'<div class="loc2-rev-alerta">Lido de print (imagem): confira cada número com atenção, porque a leitura de imagem pode trocar um dígito. O print não foi guardado.</div>':'')+'<div class="loc2-rev-topo">Fonte: <b>'+e(dados.fonte)+'</b> · <b>'+novos+' informação(ões) nova(s)</b>; o que já estava na ficha aparece apagado e não é gravado de novo. Confira e desmarque o que não servir.</div>'+fichaHtml+grupo('telefone','Telefones')+grupo('email','E-mails')+grupo('endereco','Endereços')+pars+'</div>';
    if(!alvoSel&&(dados.telefone.length||dados.email.length||dados.endereco.length)){
      // 21/11 (Dr. Victor): a leitura também preenche os contatos do ALTO da ficha (só do cliente; ficam "Não validado")
      box.querySelector('.loc2-rev').insertAdjacentHTML('beforeend','<label class="loc2-rev-item loc2-rev-topo-ficha"><input type="checkbox" id="loc2Topo" checked><span>Pôr também nos <b>contatos do alto da ficha</b> <small>o que ainda não estiver lá; entram como "Não validado" até a equipe confirmar</small></span></label>');
    }
    if(d.dataset.cpfDiferente){box.querySelectorAll('[data-rev]').forEach(cb=>{cb.checked=false;});const nu=box.querySelector('input[name="loc2Hist"][value=""]');if(nu)nu.checked=true;const tp=box.querySelector('#loc2Topo');if(tp)tp.checked=false;}
  }
  /* 21/11 (Dr. Victor): contatos da consulta no ALTO da ficha (pessoas_telefones/emails/enderecos), sem repetir o que já está lá */
  async function consultaParaTopo(itens){
    const pid=L.pessoa,uid=state.usuario&&state.usuario.internoId;const feito={telefone:0,email:0,endereco:0},erros=[];
    const tels=(state.telefones||[]).map(t=>{let d=digitos(t.numero);if(d.length===13&&d.startsWith('55'))d=d.slice(2);return d;});
    const mails=(state.emails||[]).map(x=>String(x.email||'').trim().toLowerCase());
    const ends=(state.enderecos||[]).map(x=>(digitos(x.cep)+'|'+semAcento(String(x.endereco||'')).replace(/[^a-z0-9]/gi,'').toLowerCase().slice(0,14)));
    for(const it of itens){
      const o=it.o;let r=null;
      try{
        if(it.tipo==='telefone'){
          let d=digitos(o.valor);if(d.length===13&&d.startsWith('55'))d=d.slice(2);if(d.length<10)continue;
          if(tels.some(t=>t===d||(t.length>=8&&d.slice(-8)===t.slice(-8)&&(t.length<10||t.slice(0,2)===d.slice(0,2)))))continue;
          r=await _sb.from('pessoas_telefones').insert({pessoa_id:pid,numero:d,tipo:d.length===11?'celular':'fixo',principal:!(state.telefones||[]).length&&!tels.length,whatsapp:o.whatsapp===true,validado:false,origem:'consulta',criado_por_id:uid});
          if(!r.error)tels.push(d);
        }else if(it.tipo==='email'){
          const v=String(o.valor||'').trim().toLowerCase();if(!v||mails.includes(v))continue;
          r=await _sb.from('pessoas_emails').insert({pessoa_id:pid,email:v,principal:!mails.length,validado:false,origem:'consulta',criado_por_id:uid});
          if(!r.error)mails.push(v);
        }else{
          const linha=o.logradouro?(nomeBonito(o.logradouro)+(o.numero?', '+o.numero:'')+(o.complemento?', '+nomeBonito(o.complemento):'')+(o.bairro?' - '+nomeBonito(o.bairro+' XX').replace(/ xx$/i,''):'')):nomeBonito(String(o.valor||'').trim());
          if(!linha)continue;const cep=digitos(o.cep);
          const ch=cep+'|'+semAcento(linha).replace(/[^a-z0-9]/gi,'').toLowerCase().slice(0,14);
          if(ends.includes(ch))continue;
          r=await _sb.from('pessoas_enderecos').insert({pessoa_id:pid,endereco:linha,cidade:o.cidade?nomeBonito(o.cidade):null,uf:o.uf?String(o.uf).toUpperCase():null,cep:cep||null,tipo:'residencial',principal:!ends.length,validado:false,origem:'consulta',criado_por_id:uid});
          if(!r.error)ends.push(ch);
        }
        if(r&&r.error)throw r.error;
        if(r)feito[it.tipo]++;
      }catch(erro){erros.push(ROT[it.tipo]+': '+(erro.message||erro.code||'erro'));}
    }
    try{if(feito.telefone&&typeof recarregarTelefones==='function')await recarregarTelefones();if(feito.email&&typeof recarregarEmails==='function')await recarregarEmails();if(feito.endereco&&typeof recarregarEnderecos==='function')await recarregarEnderecos();}catch(erro){}
    return {feito:feito,erros:erros};
  }
  function processoDaLeitura(){
    try{const p=typeof getActiveProcess==='function'?getActiveProcess():null;if(p&&p.id)return p.id;}catch(erro){}
    const lista=(typeof state!=='undefined'&&state.processos)||[];return lista[0]&&lista[0].id||null;
  }
  // comentário curto no processo (bloco 330: consulta_lida_comentar, não conta como movimentação do processo)
  async function comentarLeitura(dados,alvo,loc,topo,parentes,feitos){
    const proc=processoDaLeitura();if(!proc)return {ok:false,motivo:'esta ficha não tem processo para receber o comentário'};
    const pl=(n,um,varios)=>n?'+'+n+' '+(n===1?um:varios):'';
    const base=topo?topo.feito:loc;
    const partes=[pl(base.telefone,'telefone','telefones'),pl(base.email,'e-mail','e-mails'),pl(base.endereco,'endereço','endereços')].filter(Boolean);
    if(topo&&partes.length)partes[partes.length-1]+=' no alto da ficha';
    const extras=[];const nLoc=loc.telefone+loc.email+loc.endereco;
    if(topo&&nLoc)extras.push('Localização: +'+nLoc+' contato'+(nLoc===1?'':'s'));
    if(parentes)extras.push(pl(parentes,'parente','parentes')+' na Localização');
    if(feitos&&feitos.length)extras.push('dados da ficha: '+feitos.join(', '));
    const fonte=String(dados.fonte||'de localização').replace(/\s*\(print\)\s*/i,'');
    const quem=alvo?' (de '+alvoRotulo(alvo)+')':'';
    const txt='Consulta '+fonte+quem+' lida em '+new Date().toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+': '+(partes.length?partes.join(', '):(extras.length?'nenhum contato novo no alto da ficha':'nenhuma informação nova'))+(extras.length?'; '+extras.join('; '):'')+'. O arquivo não foi guardado.';
    const r=await _sb.rpc('consulta_lida_comentar',{p_processo:proc,p_texto:txt});
    if(r.error)return {ok:false,motivo:r.error.message||'erro ao gravar o comentário'};
    try{if(typeof carregarDetalhesProcesso==='function'&&typeof getActiveProcess==='function'&&getActiveProcess()&&getActiveProcess().id===proc){await carregarDetalhesProcesso(proc);if(typeof renderActiveProcess==='function')renderActiveProcess();}}catch(erro){}
    return {ok:true,texto:txt};
  }
  // grava os "Dados da ficha" marcados (cliente: pessoas + perfil; parente: localizacao_alvos). Devolve o que mudou.
  async function gravarFicha(d,dados,alvo){
    const f=dados.ficha||{};const k=new Set(Array.from(d.querySelectorAll('[data-rev="ficha"]:checked')).map(cb=>cb.dataset.k));
    const hist=d.querySelector('input[name="loc2Hist"]:checked');const feitos=[];
    if(!k.size&&!(hist&&hist.value!==''))return feitos;
    if(!alvo){
      const lr=await _sb.from('pessoas').select('dados_extra,situacao_vital,cpf').eq('id',L.pessoa).maybeSingle();
      if(lr.error||!lr.data)throw (lr.error||new Error('cliente não encontrado'));
      const extra=lr.data.dados_extra&&typeof lr.data.dados_extra==='object'&&!Array.isArray(lr.data.dados_extra)?Object.assign({},lr.data.dados_extra):{};
      const pf=extra.perfil&&typeof extra.perfil==='object'&&!Array.isArray(extra.perfil)?Object.assign({},extra.perfil):{};
      const vazio=x=>!String(pf[x]||'').trim();const antes=JSON.stringify(pf);
      if(k.has('data_nascimento')&&f.data_nascimento&&vazio('data_nascimento')){pf.data_nascimento=f.data_nascimento;feitos.push('data de nascimento');}
      if(k.has('nome_mae')&&f.nome_mae&&vazio('nome_mae')){pf.nome_mae=f.nome_mae;feitos.push('nome da mãe');}
      if(k.has('profissao')&&f.profissao&&vazio('profissao')){pf.profissao=f.profissao;feitos.push('profissão');}
      if(k.has('aposentado')&&vazio('situacao_funcional')){pf.situacao_funcional=nomeAposentado();feitos.push('situação funcional');}
      if(hist&&hist.value!==''){const h=(f.historico||[])[Number(hist.value)];if(h){if(vazio('orgao')&&(h.orgao||h.fantasia)){pf.orgao=h.orgao||h.fantasia;feitos.push('órgão');}if(vazio('cargo')&&h.cargo){pf.cargo=h.cargo;feitos.push('cargo');}}}
      const payload={};
      /* 02/12 (bloco 516): perfil e situação vital vão pela consulta_preencher_ficha, que só PREENCHE O VAZIO e passa pela
         trava do Jurídico (cliente com processo no Jurídico: quem conferiu a consulta não precisa do Dr. Victor/Hevelyn).
         O que ela de fato gravou volta em 'feitos' (pode ser menos que o marcado, se alguém preencheu antes). */
      let sv=null;
      if(k.has('vital')&&typeof f.falecido==='boolean'){sv=f.falecido?'falecido':'vivo';if(lr.data.situacao_vital===sv||(sv==='vivo'&&lr.data.situacao_vital==='falecido'))sv=null;}
      if(JSON.stringify(pf)!==antes||sv){
        const pfNovo={};Object.keys(pf).forEach(x=>{if(String(pf[x]||'')!==String(JSON.parse(antes)[x]||''))pfNovo[x]=pf[x];});
        const rr=await _sb.rpc('consulta_preencher_ficha',{p_pessoa:L.pessoa,p_perfil:pfNovo,p_situacao_vital:sv});
        if(rr.error)throw rr.error;
        feitos.length=0;((rr.data&&rr.data.feitos)||[]).forEach(x=>feitos.push(x));
        if(state.pessoaRow){const ex=state.pessoaRow.dados_extra&&typeof state.pessoaRow.dados_extra==='object'?state.pessoaRow.dados_extra:{};const pfe=Object.assign({},ex.perfil||{});Object.keys(pfNovo).forEach(x=>{if(!String(pfe[x]||'').trim())pfe[x]=pfNovo[x];});state.pessoaRow.dados_extra=Object.assign({},ex,{perfil:pfe});}
        const vit=rr.data&&rr.data.situacao_vital;
        if(vit&&vit!==lr.data.situacao_vital){if(state.pessoaRow)state.pessoaRow.situacao_vital=vit;if(state.cliente)state.cliente.situacaoVital=vit;}
        try{if(typeof renderHeaderCliente==='function')renderHeaderCliente();}catch(erro){}
      }
      if(k.has('cpf_cliente')&&f.cpf&&!digitos(lr.data.cpf)){payload.cpf=f.cpf;}
      if(Object.keys(payload).length){
        payload.atualizado_em=new Date().toISOString();
        let r=await _sb.from('pessoas').update(payload).eq('id',L.pessoa);
        if(r.error&&String(r.error.code)==='23505'&&payload.cpf){delete payload.cpf;showToast('O CPF da consulta já está em outra ficha: não foi gravado aqui. Confira se é a mesma pessoa.','warning');r=await _sb.from('pessoas').update(payload).eq('id',L.pessoa);}
        else if(payload.cpf&&!r.error)feitos.push('CPF');
        if(r.error&&/Processo no Jur/i.test(String(r.error.message||''))){showToast('O CPF da consulta não foi gravado: cliente com processo no Jurídico (só o Dr. Victor e a Hevelyn alteram o CPF). O resto foi conferido.','warning');r={error:null};delete payload.cpf;}
        if(r.error)throw r.error;
        if(state.pessoaRow){Object.keys(payload).forEach(x=>{if(x!=='atualizado_em')state.pessoaRow[x]=payload[x];});}
        if(payload.situacao_vital&&state.cliente)state.cliente.situacaoVital=payload.situacao_vital;
        if(payload.cpf&&state.cliente)state.cliente.cpf=cpfFmt(payload.cpf);
        try{if(typeof renderHeaderCliente==='function')renderHeaderCliente();}catch(erro){}
      }
    }else{
      const a=L.alvos.find(x=>x.id===alvo)||{};const campos={};
      if(k.has('cpf')&&f.cpf&&!digitos(a.cpf)){campos.cpf=cpfFmt(f.cpf);feitos.push('CPF do parente');}
      if(k.has('idade')&&f.idade&&!a.idade){campos.idade=f.idade;feitos.push('idade do parente');}
      if(k.has('falecido')&&f.falecido===true&&!/falecid/i.test(a.observacao||'')){campos.observacao=('Falecido(a), segundo a consulta '+(dados.fonte||'')+' de '+new Date().toLocaleDateString('pt-BR')+'. '+(a.observacao||'')).trim().slice(0,500);feitos.push('falecimento do parente');}
      if(Object.keys(campos).length){const r=await _sb.from('localizacao_alvos').update(campos).eq('id',alvo);if(r.error)throw r.error;}
    }
    return feitos;
  }
  async function gravarRevisao(d,dados){
    const btn=d.querySelector('[data-salvar]');
    const hist=d.querySelector('input[name="loc2Hist"]:checked');
    if(!d.querySelector('[data-rev]:checked')&&!(hist&&hist.value!=='')){
      showToast(d.dataset.pedido?'Nada marcado para gravar. Se o PDF é de outra pessoa, feche e use "Devolver" no pedido de busca.':'Nada marcado para gravar.','warning');return;
    }
    btn.disabled=true;
    try{
      let alvo=d.querySelector('#loc2LAlvo').value||null;
      if(alvo==='__novo'){
        const nome=d.querySelector('#loc2LNome').value.trim();const par=d.querySelector('#loc2LPar').value;
        if(!nome){showToast('Digite o nome do parente.','warning');return;}
        const r=await _sb.from('localizacao_alvos').insert({pessoa_id:L.pessoa,nome:nome,parentesco_id:par&&par!=='__nova'?par:null,ordem:L.alvos.length+1}).select('id').single();
        if(r.error)throw r.error;alvo=r.data.id;
      }
      const linhas=[],quando=new Date().toISOString();
      d.querySelectorAll('[data-rev]:checked').forEach(cb=>{
        const t=cb.dataset.rev;if(t==='ficha'||t==='parente')return;
        const o=dados[t][Number(cb.dataset.i)];
        // na Lemit e na Data Solution o 1º endereço da lista é o mais recente: a posição guarda essa ordem
        linhas.push(Object.assign({pessoa_id:L.pessoa,alvo_id:alvo,tipo:t,fonte:dados.fonte},o,t==='endereco'?{posicao:Number(cb.dataset.i)+1,consulta_em:quando}:null));
      });
      let gravados=0,repetidos=0;const novos={telefone:0,email:0,endereco:0};
      if(linhas.length){
        const r=await _sb.from('localizacao_contatos').insert(linhas);
        if(!r.error){gravados=linhas.length;linhas.forEach(l=>{novos[l.tipo]++;});}
        else{for(const l of linhas){const r2=await _sb.from('localizacao_contatos').insert(l);if(!r2.error){gravados++;novos[l.tipo]++;}else if(r2.error.code==='23505')repetidos++;else throw r2.error;}}
      }
      // contatos do alto da ficha (só quando a consulta é do próprio cliente)
      const topoCb=d.querySelector('#loc2Topo');let topo=null;
      if(!alvo&&topoCb&&topoCb.checked){
        const itens=[];d.querySelectorAll('[data-rev]').forEach(cb=>{const t=cb.dataset.rev;if(t!=='telefone'&&t!=='email'&&t!=='endereco')return;if(cb.checked||cb.disabled)itens.push({tipo:t,o:dados[t][Number(cb.dataset.i)]});});
        topo=await consultaParaTopo(itens);
      }
      const pars=Array.from(d.querySelectorAll('[data-rev="parente"]:checked')).map(cb=>dados.parentes[Number(cb.dataset.i)]);
      let novosPar=0;
      for(const p of pars){
        const grau=parentescos().find(x=>x.nome.toLowerCase().indexOf(String(p.grau).toLowerCase().slice(0,4))>=0);
        const r=await _sb.from('localizacao_alvos').insert({pessoa_id:L.pessoa,nome:p.nome,cpf:p.cpf,idade:p.idade||null,parentesco_id:grau?grau.id:null,ordem:L.alvos.length+1+novosPar});
        if(!r.error)novosPar++;
      }
      let feitos=[];
      try{feitos=await gravarFicha(d,dados,alvo);}catch(erro){showToast('Os contatos foram gravados, mas os dados da ficha não: '+e(erro.message||''),'warning');}
      const coment=await comentarLeitura(dados,alvo,novos,topo,novosPar,feitos);
      const pedido=d.dataset.pedido||null;
      if(pedido){const rc=await _sb.rpc('pedido_busca_conferido',{p_id:pedido});if(rc.error)showToast('Gravado, mas não deu para marcar a busca como conferida: '+e((window.sagaErroBanco?window.sagaErroBanco(rc.error):rc.error.message)||''),'warning');}
      L.abertos.add(alvo||'cliente');
      d.remove();
      await recarregar();
      showToast(gravados+' contato(s) gravado(s)'+(repetidos?', '+repetidos+' já estavam na lista':'')+(novosPar?', '+novosPar+' parente(s) incluído(s)':'')+(feitos.length?'; na ficha: '+e(feitos.join(', ')):'')+(topo?'; no alto da ficha: '+(topo.feito.telefone+topo.feito.email+topo.feito.endereco)+' novo(s)':'')+'.'+(coment.ok?' Resumo anotado no processo.':'')+(pedido?' Busca marcada como conferida.':' O arquivo não foi guardado.'),'success');
      if(topo&&topo.erros.length)showToast('Não deu para pôr no alto da ficha: '+e(topo.erros.join('; ')),'warning');
      if(!coment.ok)showToast('Contatos gravados, mas o resumo não foi anotado no processo: '+e(coment.motivo),'warning');
    }catch(erro){showToast('Não foi possível gravar: '+e(erro.message||''),'error');}
    finally{btn.disabled=false;}
  }

  /* ---------------- estilos ---------------- */
  const css=document.createElement('style');
  css.textContent=
   '.loc2{display:flex;flex-direction:column;gap:14px;padding:4px 0 20px}.loc2-vazio{padding:30px;color:var(--muted);text-align:center;font-size:12px}'
  +'.loc2-topo{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end;justify-content:space-between}.loc2-topo h2{margin:0;font-family:"Cormorant Garamond",serif;font-size:26px;color:var(--text)}.loc2-topo p{margin:3px 0 0;color:var(--muted);font-size:11.5px}.loc2-topo-botoes{display:flex;gap:8px;flex-wrap:wrap}'
  +'.loc2-alvo{border:1px solid var(--border-soft);border-radius:14px;background:color-mix(in srgb,var(--text) 2%,transparent);overflow:hidden}.loc2-alvo-cab{display:flex;align-items:center;gap:10px;padding:12px 14px;cursor:pointer;user-select:none}.loc2-alvo-cab:hover{background:color-mix(in srgb,var(--text) 4%,transparent)}'
  +'.loc2-seta{display:inline-block;width:14px;color:var(--muted);font-size:18px;line-height:1;transition:transform .22s cubic-bezier(.3,1.4,.5,1)}.loc2-alvo.aberto .loc2-seta{transform:rotate(90deg)}.loc2-alvo-nome{flex:1;min-width:0;display:flex;flex-direction:column}.loc2-alvo-nome b{color:var(--text);font-size:13px}.loc2-alvo-nome small{color:var(--muted);font-size:10.5px}.loc2-alvo-conta{color:var(--muted);font-size:10.5px;white-space:nowrap}.loc2-alvo-conta .ok{color:var(--success,#16a34a)}'
  +'.loc2-alvo-corpo{display:none;padding:2px 14px 14px;gap:14px;flex-direction:column}.loc2-alvo.aberto .loc2-alvo-corpo{display:flex;animation:pastaAbre .26s cubic-bezier(.2,1.2,.4,1)}'
  +'.loc2-grupo-tit{display:flex;align-items:center;gap:7px;margin-bottom:6px;color:var(--muted);font-size:10px;font-weight:700;letter-spacing:.07em;text-transform:uppercase}.loc2-grupo-tit span{padding:0 6px;border-radius:6px;background:color-mix(in srgb,var(--text) 7%,transparent)}.loc2-nada{color:var(--muted);font-size:10.5px;font-style:italic;padding:2px 0 4px}'
  +'.loc2-add{margin-left:auto;padding:4px 9px;border:1px dashed color-mix(in srgb,var(--gold) 45%,transparent);border-radius:8px;background:transparent;color:var(--gold);font:inherit;font-size:10px;font-weight:700;letter-spacing:0;text-transform:none;cursor:pointer}.loc2-hist .loc2-add{margin:8px 0 0}'
  +'.loc2-mini{width:28px;height:28px;border:0;border-radius:8px;background:transparent;color:var(--muted);font-size:16px;cursor:pointer}.loc2-mini:hover{background:color-mix(in srgb,var(--text) 8%,transparent)}'
  +'.loc2-contato{position:relative;display:flex;flex-direction:column;gap:7px;margin-bottom:7px;padding:10px 11px 10px 14px;border:1px solid var(--border-soft);border-radius:11px;background:var(--panel-solid,transparent)}.loc2-contato::before{content:"";position:absolute;left:0;top:8px;bottom:8px;width:4px;border-radius:0 4px 4px 0;background:var(--st)}'
  +'.loc2-contato-linha{display:flex;align-items:flex-start;gap:10px;justify-content:space-between}.loc2-valor{min-width:0;display:flex;flex-direction:column;gap:2px}.loc2-valor b{color:var(--text);font-size:12.5px;word-break:break-word}.loc2-valor small{color:var(--muted);font-size:9.5px}.loc2-end-sep{color:var(--text)!important;opacity:.8}'
  +'.loc2-status{flex:0 0 auto;max-width:56%;display:inline-flex;align-items:center;gap:6px;padding:5px 9px;border:1px solid color-mix(in srgb,var(--st) 45%,transparent);border-radius:999px;background:color-mix(in srgb,var(--st) 13%,transparent);color:var(--text);font:inherit;font-size:10.5px;font-weight:700;cursor:pointer;text-align:left}.loc2-status i{width:8px;height:8px;flex:0 0 auto;border-radius:50%;background:var(--st)}.loc2-status span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.loc2-status em{font-style:normal;opacity:.6}.loc2-status:disabled{cursor:default}'
  +'.loc2-contato-linha2{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.loc2-acoes{display:flex;flex-wrap:wrap;gap:5px}.loc2-acao{display:inline-flex;align-items:center;gap:4px;padding:4px 8px;border:1px solid var(--border-soft);border-radius:8px;background:transparent;color:var(--muted);font:inherit;font-size:10px;font-weight:600;text-decoration:none;cursor:pointer}.loc2-acao:hover{border-color:var(--gold);color:var(--gold)}.loc2-acao:active{transform:scale(.95)}.loc2-acao.perigo:hover{border-color:var(--danger);color:var(--danger)}.loc2-acao.tentativa b{padding:0 5px;border-radius:6px;background:color-mix(in srgb,#d97706 20%,transparent);color:#d97706}'
  +'.loc2-obs{flex:1;min-width:160px;padding:6px 9px;border:1px solid var(--border-soft);border-radius:8px;background:color-mix(in srgb,var(--text) 3%,transparent);color:var(--text);font:inherit;font-size:10.5px}.loc2-obs:focus{outline:none;border-color:var(--gold)}.loc2-obs-ro{color:var(--muted);font-size:10.5px}'
  +'.loc2-hist{padding:12px 14px;border:1px solid var(--border-soft);border-radius:14px}.loc2-hist-item{display:flex;flex-direction:column;gap:1px;padding:6px 0;border-bottom:1px solid color-mix(in srgb,var(--text) 6%,transparent);font-size:11px;color:var(--text)}.loc2-hist-item:last-of-type{border-bottom:0}.loc2-hist-quem{color:var(--muted);font-size:9.5px}'
  +'.loc2-pop{position:fixed;z-index:4600;max-height:70vh;overflow:auto;min-width:230px;padding:5px;border:1px solid var(--border-soft);border-radius:12px;background:var(--panel-solid,var(--bg));box-shadow:0 16px 36px rgba(0,0,0,.3);animation:pastaMenu .2s cubic-bezier(.2,1.3,.4,1)}.loc2-pop button{display:flex;align-items:center;gap:8px;width:100%;padding:7px 10px;border:0;border-radius:8px;background:transparent;color:var(--text);font:inherit;font-size:11px;text-align:left;cursor:pointer}.loc2-pop button:hover,.loc2-pop button.ativo{background:color-mix(in srgb,var(--text) 7%,transparent)}.loc2-pop button i{width:9px;height:9px;flex:0 0 auto;border-radius:50%}.loc2-pop button small{margin-left:auto;color:var(--muted);font-size:9px}.loc2-pop button.perigo{color:var(--danger)}.loc2-pop hr{margin:4px 2px;border:0;border-top:1px solid var(--border-soft)}'
  +'.loc2-modal-larga{max-width:640px!important;width:100%}.loc2-ler-grade{display:grid;gap:10px}.loc2-zona{display:flex;flex-direction:column;align-items:center;gap:4px;margin:4px 0 12px;padding:22px 12px;border:1.5px dashed color-mix(in srgb,var(--gold) 45%,transparent);border-radius:12px;color:var(--muted);font-size:11px;text-align:center;cursor:pointer}.loc2-zona b{color:var(--text);font-size:12px}.loc2-zona kbd{padding:0 4px;border:1px solid var(--border-soft);border-radius:4px;font:inherit;font-size:10px}.loc2-zona-nota{opacity:.8;font-size:10px}.loc2-zona.colado{border-color:var(--gold);background:color-mix(in srgb,var(--gold) 10%,transparent);transition:background .32s cubic-bezier(.22,.78,.25,1)}.loc2-prints{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-bottom:4px}.loc2-print{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;width:96px;animation:loc2PrintEntra .32s cubic-bezier(.22,.78,.25,1)}@keyframes loc2PrintEntra{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}.loc2-print img,.loc2-print-doc,.loc2-print-mais>span{width:96px;height:64px;object-fit:cover;object-position:top;border:1px solid var(--border-soft);border-radius:8px;background:color-mix(in srgb,var(--text) 5%,transparent)}.loc2-print-doc,.loc2-print-mais>span{display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:12px;font-weight:700}.loc2-print-mais>span{font-size:22px;font-weight:400;border-style:dashed}.loc2-print small{max-width:96px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px}.loc2-print-x{position:absolute;top:-6px;right:-6px;width:20px;height:20px;padding:0;border:1px solid var(--border-soft);border-radius:999px;background:var(--panel-solid,var(--bg));color:var(--muted);font-size:10px;line-height:1;cursor:pointer}.loc2-print-x:hover{color:var(--danger,#e5484d);border-color:var(--danger,#e5484d)}html.saga-sem-movimento .loc2-print{animation:none}.loc2-zona.alvo{border-color:var(--gold);background:color-mix(in srgb,var(--gold) 8%,transparent)}'
  +'.loc2-rev{display:flex;flex-direction:column;gap:12px;max-height:46vh;overflow:auto}.loc2-rev-topo{font-size:11px;color:var(--muted)}.loc2-rev-grupo{display:flex;flex-direction:column;gap:3px}.loc2-rev-grupo>b{font-size:11px;color:var(--text);margin-bottom:2px}.loc2-rev-item{display:flex;align-items:flex-start;gap:8px;padding:5px 6px;border-radius:7px;font-size:11.5px;color:var(--text);cursor:pointer}.loc2-rev-item:hover{background:color-mix(in srgb,var(--text) 5%,transparent)}.loc2-rev-item small{color:var(--muted);font-size:9.5px}.loc2-rev-item.ja{opacity:.55}.loc2-dica{color:var(--muted);font-size:10px;margin:2px 0 4px}'
  +'.loc2-rev-topo-ficha{margin-top:2px;border:1px solid color-mix(in srgb,var(--gold) 35%,transparent);background:color-mix(in srgb,var(--gold) 6%,transparent)}'
  +'.loc2-end-grade{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 10px}.loc2-end-grade .g2{grid-column:span 2}'
  +'.loc2-ger{display:flex;align-items:center;gap:6px;margin-bottom:6px}.loc2-ger input[type=color]{width:30px;height:28px;padding:0;border:1px solid var(--border-soft);border-radius:6px;background:none}.loc2-ger input[type=text]{flex:1;min-width:0;padding:6px 8px;border:1px solid var(--border-soft);border-radius:7px;background:color-mix(in srgb,var(--text) 4%,transparent);color:var(--text);font:inherit;font-size:11px}.loc2-ger small{color:var(--muted);font-size:9px}.loc2-ger button{width:28px;height:28px;border:1px solid var(--border-soft);border-radius:7px;background:transparent;color:var(--muted);cursor:pointer}.loc2-ger button:disabled{opacity:.3}.loc2-ger button.perigo:hover{color:var(--danger);border-color:var(--danger)}'
  +'.loc2-selo{display:inline-block;margin-left:4px;padding:1px 7px;border-radius:999px;border:1px solid var(--border-soft);color:var(--muted);font-size:9.5px;font-weight:700;vertical-align:1px;text-transform:none}.loc2-selo.wz{color:#16a34a;border-color:color-mix(in srgb,#16a34a 45%,transparent);background:color-mix(in srgb,#16a34a 10%,transparent)}.loc2-selo.sem{color:var(--muted)}.loc2-selo.np{color:var(--danger,#e5484d);border-color:color-mix(in srgb,var(--danger,#e5484d) 45%,transparent)}.loc2-selo.q{font-weight:600}'
  +'.loc2-wz{display:inline-flex;align-items:center;gap:4px;font-size:10px;color:var(--muted);margin-left:2px}.loc2-acao.ativo-sim{border-color:#16a34a;color:#16a34a;background:color-mix(in srgb,#16a34a 10%,transparent)}.loc2-acao.ativo-nao{border-color:var(--danger,#e5484d);color:var(--danger,#e5484d)}'
  +'.loc2-ct{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:8px;font-size:12px;color:var(--muted)}.loc2-ct b{color:var(--text);font-weight:600}.loc2-ct.st-devolvida b{color:var(--warning)}.loc2-ct.proximo{color:var(--gold)}.loc2-ct-end{margin:0 0 12px;font-size:13px;line-height:1.5}.loc2-ct-aviso{margin:0 0 12px;font-size:12.5px;color:var(--warning)}'
  +'.loc2-carta{color:var(--gold-light)!important;border-color:color-mix(in srgb,var(--gold) 45%,transparent)!important}.loc2-carta.na-fila{opacity:.75;border-style:dashed!important}'
  +'.loc2-pb-item{position:relative;display:flex;flex-direction:column;gap:7px;margin-top:8px;padding:10px 11px 10px 14px;border:1px solid var(--border-soft);border-radius:11px;background:var(--panel-solid,transparent);transition:border-color .32s cubic-bezier(.22,.78,.25,1),box-shadow .32s cubic-bezier(.22,.78,.25,1)}'
  +'.loc2-pb-item::before{content:"";position:absolute;left:0;top:8px;bottom:8px;width:4px;border-radius:0 4px 4px 0;background:var(--pbc,#8a94a8)}'
  +'.loc2-pb-item.destaque{border-color:var(--gold);box-shadow:0 0 0 3px color-mix(in srgb,var(--gold) 22%,transparent)}'
  +'.loc2-pb-item .loc2-valor small{display:block}.loc2-pb-resp{color:var(--text)!important;opacity:.85}.loc2-pb-ok{color:var(--success,#16a34a)!important}'
  +'.st-a_fazer{--pbc:#d97706}.st-em_andamento{--pbc:#2563eb}.st-pronto{--pbc:#16a34a}.st-nao_encontrado{--pbc:#e5484d}.st-cancelado{--pbc:#8a94a8}'
  +'.loc2-pb-chip{flex:0 0 auto;display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border:1px solid color-mix(in srgb,var(--pbc) 45%,transparent);border-radius:999px;background:color-mix(in srgb,var(--pbc) 12%,transparent);color:var(--text);font-size:10px;font-weight:600;white-space:nowrap}'
  +'.loc2-alvo-cab .loc2-pb-chip{margin-left:auto}.loc2-pb-ler{border-color:color-mix(in srgb,var(--gold) 45%,transparent)!important;color:var(--gold-light,var(--gold))!important}'
  +'.loc2-pb-lista{display:flex;flex-direction:column;gap:2px;max-height:34vh;overflow:auto}.loc2-pb-fontes{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.loc2-pb-fonte{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border:1px solid var(--border-soft);border-radius:999px;font-size:11px;color:var(--text);cursor:pointer}.loc2-pb-fonte:has(input:checked){border-color:color-mix(in srgb,var(--gold) 55%,transparent);background:color-mix(in srgb,var(--gold) 10%,transparent)}.loc2-pb-fontes .loc2-add{margin-left:0}'
  +'.loc2-pb-bloco{display:flex;flex-direction:column;gap:6px;margin-bottom:12px}.loc2-pb-tit{color:var(--gold);font-size:9px;font-weight:700;letter-spacing:.65px;text-transform:uppercase}.loc2-pb-bloco .loc2-rev-item small{color:var(--muted);font-size:10px}.loc2-pb-fonte input,.loc2-pb-lista input,.loc2-pb-bloco input[type=checkbox]{width:auto;accent-color:var(--gold)}'
  +'.loc2-rev-alerta{padding:8px 10px;border:1px solid color-mix(in srgb,#d97706 50%,transparent);border-radius:9px;background:color-mix(in srgb,#d97706 10%,transparent);color:var(--text);font-size:11px}'
  +'.loc2-rev-item.aviso>span{color:var(--text)}.loc2-rev-item.aviso small{color:#d97706}.loc2-rev-ficha{padding:8px 10px;border:1px solid var(--border-soft);border-radius:10px;background:color-mix(in srgb,var(--gold) 5%,transparent)}.loc2-rev-hist{display:flex;flex-direction:column;gap:2px;margin-top:4px}.loc2-rev-hist>small{color:var(--muted);font-size:10px}'
  +'@media(max-width:760px){.loc2-contato-linha{flex-direction:column}.loc2-status{max-width:100%}.loc2-end-grade{grid-template-columns:1fr 1fr}.loc2-alvo-conta{display:none}}';
  document.head.appendChild(css);

  async function abrirLerConsulta(opc){
    const pid=state.pessoaRow&&state.pessoaRow.id;if(!pid){showToast('Abra um cliente antes de ler a consulta.','warning');return;}
    if(L.pessoa!==pid||!L.cat.length)await carregar();
    abrirLeitura(null,opc||{});
  }
  window.SagaLocalizacao={render:render,abrirLerConsulta:abrirLerConsulta,recarregar:recarregar,extrair:extrair,separarEndereco:separarEndereco,lerConsulta:lerConsulta,itensDoPdf:itensDoPdf,abrirPedido:abrirPedido,lerPedido:lerPedido,pedirBusca:abrirPedirBusca,lerArquivo:lerArquivo,lerArquivos:lerArquivos,textoDasImagens:textoDasImagens,dadosDoTextoDoPrint:dadosDoTextoDoPrint,zonaConsulta:zonaConsulta,ehImagem:ehImagem,paraPedido:paraPedido,resumoLeitura:resumoLeitura,fone:fone,cpfFmt:cpfFmt,cepFmt:cepFmt,_L:L};
  window.renderLocalizationView=render;
})();
