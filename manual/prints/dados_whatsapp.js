/* Dados INVENTADOS do WhatsApp da equipe (copiados do teste) para os prints do Manual. */
// ---------- dados inventados ----------
const agora = Date.now(), min = 60000;
const iso = t => new Date(t).toISOString();
const ETAPAS = [['e1', 'Novo contato', '#4b8af5'], ['e2', 'Em contato', '#2bb3a3'], ['e3', 'Conversando', '#7c6cf0'], ['e4', 'Documentação pedida', '#e0a93b'], ['e5', 'Documentos em mãos', '#c58b2f'], ['e6', 'Virou cliente', '#4cc38a'], ['e7', 'Sem sucesso', '#8a94a6']];
const ETIQ = [['t1', 'Urgente', '#e5636a'], ['t2', 'Retornar ligação', '#e0a93b'], ['t3', 'Lead de anúncio', '#4b8af5'], ['t4', 'Herdeiro', '#7c6cf0']];
const NUMS = [['n1', 'Ana · Captação', '5582999990001', 'conectado'], ['n2', 'Bia · Captação', '5582999990002', 'conectado'], ['n3', 'Dani · Jurídico', '5582999990003', 'conectado'], ['n4', 'Carla · Administrativo', '5582999990004', 'desconectado']];
const NOMES = ['Luiz Gonzaga Ferreira', 'Maria das Dores Lima', null, 'Antônia Ribeiro Santos', 'Pedro Henrique Alves', 'Francisca Moura', 'Raimundo Nonato Silva', 'Sebastião Araújo', 'José Arnaldo Costa', 'Teresa Cristina Gomes',
  'Joana Exemplo Dantas', null, 'Benedita Souza', 'Joaquim Ferraz', 'Helena Prado', 'Otávio Mendes', 'Rita de Cássia Nunes', 'Severino Lopes'];
const MSGS = ['Boa tarde, já mandei o contracheque, falta mais alguma coisa?', 'Áudio', 'Vi o anúncio do imposto de renda, como funciona?', 'Foto · RG frente e verso', 'Obrigado!', 'Doutora, saiu alguma novidade do meu processo?', 'Documento · certidao_obito.pdf', 'Pode deixar, vou passar para o Dr. Victor.'];
const CONVS = NOMES.map((nome, i) => {
  const esperando = i % 3 !== 2 ? agora - [220, 52, 6, 75, 9, 125, 40, 15][i % 8] * min : null;
  return { id: 'c' + (i + 1), numero_id: NUMS[i % 4][0], wa_id: '55829' + String(88880000 + i * 37).padStart(8, '0'), nome_perfil: nome ? null : 'Perfil ' + (i + 1), nome_agenda: null,
    pessoa_id: nome ? 'pes' + i : null, pessoa_nome: nome, pessoa_codigo: nome ? 'VMM-' + String(1000 + i * 311).padStart(5, '0') : null, pessoa_varias: 0,
    etapa_id: ETAPAS[i % 7][0], etapa_nome: ETAPAS[i % 7][1], etapa_cor: ETAPAS[i % 7][2], etiquetas: i % 4 === 0 ? ['t1'] : (i % 5 === 0 ? ['t3', 't4'] : []),
    ultima_msg_em: iso(esperando || agora - (30 + i * 7) * min), ultima_msg_de: esperando ? 'cliente' : 'equipe', ultima_msg_resumo: MSGS[i % MSGS.length], esperando_desde: esperando ? iso(esperando) : null, respostas: 3, media_seg: 600 };
});
const chamadas = [];
const PONTE = { conectado: false };
function painel(p) {
  let cs = CONVS.slice();
  if (p.numero) cs = cs.filter(c => c.numero_id === p.numero);
  if (p.etapa) cs = cs.filter(c => c.etapa_id === p.etapa);
  if (p.esperando === 'sim') cs = cs.filter(c => c.esperando_desde);
  if (p.minutos) cs = cs.filter(c => c.esperando_desde && agora - Date.parse(c.esperando_desde) > p.minutos * min);
  if (p.etiqueta) cs = cs.filter(c => (c.etiquetas || []).includes(p.etiqueta));
  if (p.ficha) cs = cs.filter(c => (p.ficha === 'com') === !!c.pessoa_id);
  if (p.busca) cs = cs.filter(c => (c.pessoa_nome || c.nome_perfil || '').toLowerCase().includes(p.busca.toLowerCase()));
  cs.sort((a, b) => (a.esperando_desde || 'z').localeCompare(b.esperando_desde || 'z'));
  const total = cs.length;
  return { total, conversas: cs.slice(p.offset || 0, (p.offset || 0) + (p.limite || 50)),
    numeros: NUMS.map(([id, nome, telefone, situacao]) => ({ id, nome, telefone, situacao, porta: (id === 'n3' || id === 'n4') ? 'nao_oficial' : 'oficial', situacao_em: iso(agora - 270 * min), situacao_detalhe: situacao === 'desconectado' ? 'Aviso da Meta: o celular ficou sem internet por mais de 14 dias (exemplo inventado)' : null,
      perfil_chrome: id === 'n1' ? 'WhatsApp Ana' : null, colaborador_id: null, esperando: CONVS.filter(c => c.numero_id === id && c.esperando_desde).length,
      mais_antiga: CONVS.filter(c => c.numero_id === id && c.esperando_desde).map(c => c.esperando_desde).sort()[0] || null,
      conversas_hoje: 12 + id.charCodeAt(1), recebidas_hoje: 40 + id.charCodeAt(1), respondidas_hoje: 20, media_hoje_seg: 600 + id.charCodeAt(1) * 9, media_7d_seg: 1200 })),
    etapas: ETAPAS.map(([id, nome, cor]) => ({ id, nome, cor, quantas: cs.filter(c => c.etapa_id === id).length })),
    etiquetas: ETIQ.map(([id, nome, cor]) => ({ id, nome, cor })),
    porta: { ultimo_recebimento_em: iso(agora - 2 * min), ultimo_erro: null, ligado: true }, pode: { organizar: true, gerenciar: true } };
}
function conversa(id) {
  const c = CONVS.find(x => x.id === id) || CONVS[0];
  const t0 = agora - 26 * 3600000;
  return { conversa: Object.assign({}, c, { resposta_seg_soma: 1800, respostas: 3, numero_nome: NUMS.find(n => n[0] === c.numero_id)[1] }),
    mensagens: [
      { id: 1, meta_msg_id: 'm1', direcao: 'saida', origem: 'celular', tipo: 'text', texto: 'Seu Luiz, para seguir precisamos do último contracheque e do RG.', enviada_em: iso(t0), status: 'read' },
      { id: 2, meta_msg_id: 'm2', direcao: 'entrada', origem: 'cliente', tipo: 'text', texto: 'Vou pedir para minha filha tirar a foto agora', enviada_em: iso(t0 + 12 * min) },
      { id: 3, meta_msg_id: 'm3', direcao: 'entrada', origem: 'cliente', tipo: 'image', texto: 'contracheque', midia: { caminho: 'n1/2026-12/m3.jpg', mime: 'image/jpeg' }, enviada_em: iso(agora - 225 * min) },
      { id: 4, meta_msg_id: 'm4', direcao: 'entrada', origem: 'cliente', tipo: 'audio', midia: { caminho: 'n1/2026-12/m4.ogg' }, enviada_em: iso(agora - 224 * min) },
      { id: 5, meta_msg_id: 'm5', direcao: 'entrada', origem: 'cliente', tipo: 'document', midia: { erro: 'Meta respondeu 404 ao baixar a mídia', nome: 'rg.pdf' }, enviada_em: iso(agora - 223 * min) },
      { id: 6, meta_msg_id: 'm6', direcao: 'entrada', origem: 'cliente', tipo: 'reaction', texto: '👍', responde_a: 'm1', enviada_em: iso(agora - 222 * min) },
      { id: 7, meta_msg_id: 'm7', direcao: 'entrada', origem: 'cliente', tipo: 'text', texto: 'Boa tarde, já mandei o contracheque, falta mais alguma coisa?', responde_a: 'm1', enviada_em: iso(agora - 220 * min), apagada_em: null }
    ], etapas: [{ em: iso(agora - 300 * min), para: 'Documentação pedida', por: 'Ana Inventada' }] };
}
module.exports={painel,conversa};
