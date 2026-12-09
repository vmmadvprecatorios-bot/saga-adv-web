// whatsapp-receber/organizar.js (bloco 595, 09/12/2026, Dr. Victor): transforma o aviso (webhook) da Meta
// numa lista simples para o banco (whatsapp_receber). Sem rede e sem banco: testado em testes.mjs com dados INVENTADOS.
// Campos da Meta tratados (WhatsApp Business Platform, coexistência com o app WhatsApp Business):
//   messages            cliente escreveu (e statuses das mensagens enviadas)
//   smb_message_echoes  a equipe respondeu pelo app do celular ou pelo WhatsApp Web (eco)
//   history             histórico das conversas individuais (importado uma vez ao ligar o número)
//   smb_app_state_sync  contatos da agenda do celular (só o nome)
//   account_update      número desligado da API / conta com problema
// Saída: [{k:'msg'|'status'|'editada'|'apagada'|'contato'|'conta', ...}] e a lista de mídias para baixar.

const TIPOS_MIDIA = ['image', 'audio', 'video', 'document', 'sticker'];

function so(n) { return String(n == null ? '' : n).replace(/\D/g, ''); }

function textoDe(m) {
  const t = m.type;
  if (t === 'text') return m.text && m.text.body;
  if (TIPOS_MIDIA.includes(t)) return m[t] && (m[t].caption || null);
  if (t === 'reaction') return m.reaction && m.reaction.emoji;
  if (t === 'location') { const l = m.location || {}; return [l.name, l.address, (l.latitude != null ? l.latitude + ', ' + l.longitude : '')].filter(Boolean).join(' · '); }
  if (t === 'contacts') return (m.contacts || []).map(c => (c.name && c.name.formatted_name) || '').filter(Boolean).join(', ') || null;
  if (t === 'button') return m.button && m.button.text;
  if (t === 'interactive') { const i = m.interactive || {}; return (i.button_reply && i.button_reply.title) || (i.list_reply && i.list_reply.title) || null; }
  if (t === 'unsupported' || t === 'errors') return 'Mensagem que a API não mostra (' + ((m.errors && m.errors[0] && (m.errors[0].title || m.errors[0].code)) || 'sem detalhe') + ')';
  return null;
}

function midiaDe(m) {
  const t = m.type;
  if (!TIPOS_MIDIA.includes(t) || !m[t]) return null;
  const x = m[t];
  return { meta_id: x.id || null, mime: x.mime_type || null, nome: x.filename || null, voz: x.voice === true ? true : undefined };
}

// uma mensagem da Meta → item do banco
function item(m, phoneId, waCliente, nomePerfil, direcao, origem) {
  const tipo = m.type || 'unknown';
  // edição e apagamento chegam como tipos próprios em alguns avisos (eco/histórico)
  if (tipo === 'edit' && m.edit) return { k: 'editada', msg_id: m.edit.original_message_id || (m.context && m.context.id), texto: (m.edit.message && textoDe(m.edit.message)) || null, em: +m.timestamp || null };
  if (tipo === 'revoke' && m.revoke) return { k: 'apagada', msg_id: m.revoke.original_message_id, em: +m.timestamp || null };
  return {
    k: 'msg', phone_number_id: phoneId, msg_id: m.id, wa_id: so(waCliente), nome_perfil: nomePerfil || null,
    direcao, origem, tipo, texto: textoDe(m), midia: midiaDe(m),
    responde_a: (m.context && m.context.id) || (tipo === 'reaction' && m.reaction && m.reaction.message_id) || null,
    em: +m.timestamp || null
  };
}

function organizar(corpo) {
  const itens = [];
  const midias = [];
  const avisos = [];
  if (!corpo || corpo.object !== 'whatsapp_business_account') {
    avisos.push('Aviso que não é do WhatsApp Business (object=' + (corpo && corpo.object) + ')');
    return { itens, midias, avisos };
  }
  for (const entrada of corpo.entry || []) {
    for (const ch of entrada.changes || []) {
      const v = ch.value || {};
      const phoneId = v.metadata && v.metadata.phone_number_id;
      const numeroEmpresa = so(v.metadata && v.metadata.display_phone_number);
      if (ch.field === 'messages') {
        const nomes = {};
        for (const c of v.contacts || []) nomes[so(c.wa_id)] = c.profile && c.profile.name;
        for (const m of v.messages || []) itens.push(item(m, phoneId, m.from, nomes[so(m.from)], 'entrada', 'cliente'));
        for (const s of v.statuses || []) itens.push({ k: 'status', msg_id: s.id, status: s.status, em: +s.timestamp || null });
      } else if (ch.field === 'smb_message_echoes') {
        for (const m of v.message_echoes || []) itens.push(item(m, phoneId, m.to, null, 'saida', 'celular'));
      } else if (ch.field === 'history') {
        for (const h of v.history || []) {
          if (h.errors && h.errors.length) avisos.push('Histórico recusado pela Meta: ' + (h.errors[0].title || h.errors[0].message || h.errors[0].code));
          for (const th of h.threads || []) {
            for (const m of th.messages || []) {
              const daEmpresa = so(m.from) === numeroEmpresa || (m.history_context && m.history_context.from_me === true);
              itens.push(item(m, phoneId, daEmpresa ? (m.to || th.id) : (m.from || th.id), null, daEmpresa ? 'saida' : 'entrada', 'historico'));
            }
          }
        }
        for (const e of v.errors || []) avisos.push('Histórico: ' + (e.title || e.message || e.code));
      } else if (ch.field === 'smb_app_state_sync') {
        for (const s of v.state_sync || []) {
          if (s.type === 'contact' && s.contact && s.action !== 'remove') {
            itens.push({ k: 'contato', phone_number_id: phoneId, wa_id: so(s.contact.phone_number), nome_agenda: s.contact.full_name || s.contact.first_name || null });
          }
        }
      } else if (ch.field === 'account_update') {
        const ev = String(v.event || '');
        const deslig = /OFFBOARD|REMOVED|DISCONNECT|BANNED|DISABLED|RESTRICT/i.test(ev);
        itens.push({ k: 'conta', phone_number_id: phoneId || (v.phone_number_id) || null, situacao: deslig ? 'desconectado' : 'conectado',
          detalhe: 'Aviso da Meta: ' + ev + (v.ban_info ? ' (' + (v.ban_info.waba_ban_state || '') + ')' : '') });
        if (!phoneId && !v.phone_number_id) avisos.push('Aviso da conta sem número: ' + ev);
      } else {
        avisos.push('Campo do aviso não tratado: ' + ch.field);
      }
    }
  }
  for (const it of itens) if (it.k === 'msg' && it.midia && it.midia.meta_id) midias.push({ msg_id: it.msg_id, phone_number_id: it.phone_number_id, ...it.midia });
  return { itens, midias, avisos };
}

// assinatura X-Hub-Signature-256 = "sha256=" + HMAC-SHA256(corpo cru, app secret), em tempo constante
async function assinaturaOk(corpoCru, cabecalho, segredo, subtle) {
  if (!cabecalho || !segredo || !/^sha256=[0-9a-f]{64}$/i.test(cabecalho)) return false;
  const enc = new TextEncoder();
  const chave = await subtle.importKey('raw', enc.encode(segredo), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await subtle.sign('HMAC', chave, enc.encode(corpoCru)));
  const hex = Array.from(sig).map(b => b.toString(16).padStart(2, '0')).join('');
  const veio = cabecalho.slice(7).toLowerCase();
  let dif = 0;
  for (let i = 0; i < 64; i++) dif |= hex.charCodeAt(i) ^ veio.charCodeAt(i);
  return dif === 0;
}

const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'audio/ogg': 'ogg', 'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/aac': 'aac',
  'video/mp4': 'mp4', 'video/3gpp': '3gp', 'application/pdf': 'pdf' };
function extensao(mime, nome) {
  const base = String(mime || '').split(';')[0].trim();
  if (EXT[base]) return EXT[base];
  const m = /\.([a-z0-9]{1,5})$/i.exec(nome || '');
  return m ? m[1].toLowerCase() : 'bin';
}

export { organizar, assinaturaOk, extensao };
