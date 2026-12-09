// Ponte do WhatsApp do SAGA · organizar.mjs (bloco 596, 09/12/2026, Dr. Victor)
// Transforma uma mensagem do WhatsApp (formato da biblioteca Baileys) num item do banco do SAGA
// (o MESMO formato da porta oficial: {k:'msg'|'editada'|'apagada', ...}, ver whatsapp_receber no bloco 595).
// Sem rede e sem banco: testado em testes.mjs com mensagens INVENTADAS.

const TIPOS = {
  imageMessage: 'image', videoMessage: 'video', audioMessage: 'audio', documentMessage: 'document', stickerMessage: 'sticker',
  ptvMessage: 'video'
};

export function so(n) { return String(n == null ? '' : n).replace(/\D/g, ''); }

// conversa que NÃO entra no painel: grupos, status, listas de transmissão, canais
export function conversaIgnorada(jid) {
  const j = String(jid || '');
  return !j || j.endsWith('@g.us') || j === 'status@broadcast' || j.endsWith('@broadcast') || j.endsWith('@newsletter') || j.endsWith('@call');
}

// tira as camadas (mensagem temporária, ver uma vez, documento com legenda...)
export function desembrulhar(m) {
  let x = m || {};
  for (let i = 0; i < 6; i++) {
    const dentro = (x.ephemeralMessage || x.viewOnceMessage || x.viewOnceMessageV2 || x.viewOnceMessageV2Extension ||
      x.documentWithCaptionMessage || x.editedMessage || x.botInvokeMessage);
    if (dentro && dentro.message) { x = dentro.message; continue; }
    break;
  }
  return x;
}

const textoSimples = (x) => (x && (x.conversation || (x.extendedTextMessage && x.extendedTextMessage.text))) || null;

function contexto(x) {
  for (const k of Object.keys(x || {})) { const v = x[k]; if (v && typeof v === 'object' && v.contextInfo) return v.contextInfo; }
  return null;
}

/**
 * @param {object} msg     WAMessage do Baileys
 * @param {object} c       {chave, prefixo, waId, origem}  waId já resolvido (telefone só dígitos, ou 'lid:<dígitos>')
 * @returns item do banco, ou null quando a mensagem não entra (sistema, chave de criptografia...)
 */
export function itemDaMensagem(msg, c) {
  if (!msg || !msg.key || !msg.message) return null;
  const k = msg.key, x = desembrulhar(msg.message);
  const em = Number(msg.messageTimestamp && (msg.messageTimestamp.low != null ? msg.messageTimestamp.low : msg.messageTimestamp)) || null;
  const id = (v) => v ? c.prefixo + v : null;
  const direcao = k.fromMe ? 'saida' : 'entrada';
  const origem = c.origem || (k.fromMe ? 'celular' : 'cliente');

  // apagada / editada
  const p = x.protocolMessage;
  if (p) {
    if ((p.type === 0 || p.type === 'REVOKE') && p.key && p.key.id) return { k: 'apagada', msg_id: id(p.key.id), em };
    if ((p.type === 14 || p.type === 'MESSAGE_EDIT') && p.key && p.key.id) {
      const ed = desembrulhar(p.editedMessage);
      return { k: 'editada', msg_id: id(p.key.id), texto: textoSimples(ed) || (ed.imageMessage && ed.imageMessage.caption) || null, em };
    }
    return null;   // sincronização, histórico, chaves: não é conversa
  }

  let tipo = null, texto = null, midia = null, responde = null;
  const tm = Object.keys(TIPOS).find((t) => x[t]);
  if (textoSimples(x)) { tipo = 'text'; texto = textoSimples(x); }
  else if (tm) {
    const v = x[tm]; tipo = TIPOS[tm];
    texto = v.caption || null;
    midia = { mime: v.mimetype || null, nome: v.fileName || null, tamanho: Number(v.fileLength && (v.fileLength.low != null ? v.fileLength.low : v.fileLength)) || null };
    if (tipo === 'audio') { midia.voz = v.ptt === true ? true : undefined; midia.segundos = v.seconds || undefined; }
  }
  else if (x.reactionMessage) { tipo = 'reaction'; texto = x.reactionMessage.text || '(tirou a reação)'; responde = x.reactionMessage.key && id(x.reactionMessage.key.id); }
  else if (x.locationMessage || x.liveLocationMessage) {
    const l = x.locationMessage || x.liveLocationMessage; tipo = 'location';
    texto = [l.name, l.address, (l.degreesLatitude != null ? l.degreesLatitude + ', ' + l.degreesLongitude : '')].filter(Boolean).join(' · ');
  }
  else if (x.contactMessage) { tipo = 'contacts'; texto = x.contactMessage.displayName || null; }
  else if (x.contactsArrayMessage) { tipo = 'contacts'; texto = (x.contactsArrayMessage.contacts || []).map((v) => v.displayName).filter(Boolean).join(', ') || x.contactsArrayMessage.displayName || null; }
  else if (x.pollCreationMessage || x.pollCreationMessageV2 || x.pollCreationMessageV3) {
    const e = x.pollCreationMessage || x.pollCreationMessageV2 || x.pollCreationMessageV3; tipo = 'text'; texto = 'Enquete: ' + (e.name || '');
  }
  else if (x.buttonsResponseMessage) { tipo = 'button'; texto = x.buttonsResponseMessage.selectedDisplayText || null; }
  else if (x.listResponseMessage) { tipo = 'interactive'; texto = x.listResponseMessage.title || null; }
  else {
    // só chave de criptografia / informação de contexto: não é conversa
    const util = Object.keys(x).filter((t) => !['senderKeyDistributionMessage', 'messageContextInfo'].includes(t));
    if (!util.length) return null;
    tipo = 'unsupported'; texto = 'Mensagem que a ponte não mostra (' + util[0].replace(/Message$/, '') + ')';
  }

  const ctx = contexto(x);
  if (!responde && ctx && ctx.stanzaId) responde = id(ctx.stanzaId);
  return {
    k: 'msg', phone_number_id: c.chave, msg_id: id(k.id), wa_id: c.waId, nome_perfil: (!k.fromMe && msg.pushName) || null,
    direcao, origem, tipo, texto, midia, responde_a: responde, em
  };
}

// situação de entrega (só das enviadas pela equipe): 2 enviada, 3 entregue, 4 lida, 5 ouvida
export function itemDoStatus(up, prefixo) {
  const s = up && up.update && up.update.status;
  const nome = { 2: 'sent', 3: 'delivered', 4: 'read', 5: 'played', 0: 'failed' }[s];
  if (!nome || !up.key || !up.key.id || !up.key.fromMe) return null;
  return { k: 'status', msg_id: prefixo + up.key.id, status: nome };
}

// telefone lido no QR (ex.: "558299193356:12@s.whatsapp.net") confere com o cadastrado? DDD + 8 últimos dígitos
// (o WhatsApp de números antigos do Brasil vem sem o 9: 55 82 9919-3356 é o mesmo que 55 82 99919-3356)
export function mesmoTelefone(lido, cadastrado) {
  const a = so(String(lido || '').split(':')[0].split('@')[0]), b = so(cadastrado);
  if (a.length < 10 || b.length < 10) return false;
  const ddd = (d) => d.startsWith('55') && d.length >= 12 ? d.slice(2, 4) : d.slice(0, 2);
  return a.slice(-8) === b.slice(-8) && ddd(a) === ddd(b);
}

const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'audio/ogg': 'ogg', 'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/aac': 'aac',
  'video/mp4': 'mp4', 'video/3gpp': '3gp', 'application/pdf': 'pdf' };
export function extensao(mime, nome) {
  const base = String(mime || '').split(';')[0].trim();
  if (EXT[base]) return EXT[base];
  const m = /\.([a-z0-9]{1,5})$/i.exec(nome || '');
  return m ? m[1].toLowerCase() : 'bin';
}
