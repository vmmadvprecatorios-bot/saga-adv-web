// Ponte do WhatsApp do SAGA (bloco 596, 09/12/2026, Dr. Victor)
// Roda no computador do escritório (Windows, Node 20 ou mais novo). Liga cada número de trabalho cadastrado no SAGA
// com "porta: computador do escritório" pelo QR Code (como um WhatsApp Web) e MANDA ao SAGA as conversas individuais:
// o que o cliente escreve e o que a equipe responde pelo celular ou pelo WhatsApp Web. SÓ LEITURA: nada é enviado a
// cliente por aqui. Grupos, status e canais ficam de fora.
// Segurança:
//  - só fala com a função whatsapp-ponte do SAGA, com a chave do computador (config.json; gerada na tela do SAGA);
//  - nada de conversa fica guardado neste computador: as mensagens vão direto ao SAGA (fila só na memória);
//    fica só a "sessão" de cada número (pasta dados/), que é o que mantém o aparelho ligado; quem tem essa pasta
//    lê o WhatsApp do número: o computador precisa de senha no Windows e disco protegido (BitLocker);
//  - o celular que ler o QR precisa ser o número cadastrado no SAGA; senão a ponte desconecta na hora.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import makeWASocket, { useMultiFileAuthState, DisconnectReason, Browsers, downloadMediaMessage, fetchLatestBaileysVersion } from 'baileys';
import QRCode from 'qrcode';
import pino from 'pino';
import { itemDaMensagem, itemDoStatus, conversaIgnorada, mesmoTelefone, extensao, so } from './organizar.mjs';

const VERSAO = 'ponte-1.0.0';
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const CONFIG = JSON.parse(fs.readFileSync(path.join(AQUI, 'config.json'), 'utf8'));
const URL_PONTE = String(CONFIG.saga_url || '').replace(/\/+$/, '') + '/functions/v1/whatsapp-ponte';
const CHAVE = String(CONFIG.chave || '');
const DIAS_HISTORICO = Number(CONFIG.dias_historico || 60);
const LIMITE_MIDIA = Number(CONFIG.limite_midia_mb || 16) * 1024 * 1024;
const PASTA_DADOS = path.join(AQUI, 'dados');
const log = pino({ level: 'error' });   // nunca registrar conteúdo de mensagem

if (!/^https:\/\//.test(URL_PONTE) || !/^sagaponte_[0-9a-f]{64}$/.test(CHAVE)) {
  console.error('config.json incompleto: preencha saga_url (https://...supabase.co) e a chave do computador (gerada no SAGA).');
  process.exit(1);
}
fs.mkdirSync(PASTA_DADOS, { recursive: true });

const agora = () => new Date().toLocaleString('pt-BR', { timeZone: 'America/Maceio' });
const aviso = (...a) => console.log('[' + agora() + ']', ...a);
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function saga(corpo, tentativas = 3) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(URL_PONTE, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-saga-ponte': CHAVE }, body: JSON.stringify(corpo) });
      const j = await r.json().catch(() => ({}));
      if (r.status === 401) throw Object.assign(new Error('O SAGA recusou a chave do computador. Gere uma chave nova no SAGA e cole no config.json.'), { fatal: true });
      if (!r.ok) throw new Error('SAGA respondeu ' + r.status + ': ' + (j.motivo || ''));
      return j;
    } catch (e) {
      if (e.fatal || i >= tentativas) throw e;
      await espera(2000 * i);
    }
  }
}

// ---------- fila de itens (só na memória) ----------
const fila = [];
let enviando = false;
function pôr(item) { if (item) fila.push(item); }
async function esvaziar() {
  if (enviando || !fila.length) return;
  enviando = true;
  try {
    while (fila.length) {
      const lote = fila.slice(0, 200);
      const r = await saga({ acao: 'lote', itens: lote });
      fila.splice(0, lote.length);
      if (r && r.ok === false) aviso('SAGA não gravou um lote:', r.motivo || '');
    }
  } catch (e) {
    aviso('Não consegui mandar ao SAGA (tento de novo em 10 s):', e.message, '· na fila:', fila.length);
    if (fila.length > 20000) { fila.splice(0, fila.length - 20000); aviso('Fila grande demais: as mais antigas foram descartadas.'); }
  } finally { enviando = false; }
}
setInterval(esvaziar, 2000);

// ---------- mídias: baixa do WhatsApp e sobe direto no lugar privado do SAGA ----------
const midias = [];
async function subirMidias() {
  while (midias.length) {
    const { msg, item, sock } = midias.shift();
    // espera a mensagem chegar ao banco antes de pedir o lugar
    for (let i = 0; i < 10 && fila.some((x) => x.msg_id === item.msg_id); i++) await espera(1500);
    try {
      const tam = item.midia && item.midia.tamanho;
      if (tam && tam > LIMITE_MIDIA) throw new Error('arquivo grande demais (' + Math.round(tam / 1048576) + ' MB; limite ' + Math.round(LIMITE_MIDIA / 1048576) + ' MB)');
      const lugar = await saga({ acao: 'midia_lugar', msg_id: item.msg_id, ext: extensao(item.midia.mime, item.midia.nome) });
      if (!lugar.ok) { if (lugar.motivo !== 'ja_guardada') aviso('Mídia sem lugar no SAGA:', lugar.motivo); continue; }
      const bytes = await downloadMediaMessage(msg, 'buffer', {}, { logger: log, reuploadRequest: sock.updateMediaMessage });
      if (bytes.length > LIMITE_MIDIA) throw new Error('arquivo grande demais');
      const up = await fetch(lugar.url, { method: 'PUT', headers: { 'Content-Type': (item.midia.mime || 'application/octet-stream').split(';')[0] }, body: bytes });
      if (!up.ok) throw new Error('não consegui subir ao SAGA (' + up.status + ')');
      await saga({ acao: 'midia_ok', msg_id: item.msg_id, caminho: lugar.caminho, tamanho: bytes.length });
    } catch (e) {
      try { await saga({ acao: 'midia_ok', msg_id: item.msg_id, erro: String(e.message || e).slice(0, 200) }); } catch (_) { /* segue */ }
    }
  }
}
setInterval(() => { subirMidias().catch(() => {}); }, 3000);

// ---------- um número ----------
const ligados = new Map();   // id -> {sock, numero, parar}

async function estado(numero, est, extra = {}) {
  try { await saga({ acao: 'estado', numero: numero.id, estado: est, ...extra }); }
  catch (e) { aviso(numero.nome + ': não consegui avisar o SAGA (' + est + '):', e.message); }
}

async function waIdDe(sock, jid, alt) {
  const j = String(jid || ''), a = String(alt || '');
  if (j.endsWith('@s.whatsapp.net')) return so(j.split('@')[0].split(':')[0]);
  if (a.endsWith('@s.whatsapp.net')) return so(a.split('@')[0].split(':')[0]);
  if (j.endsWith('@lid')) {
    try {
      const pn = await sock.signalRepository.lidMapping.getPNForLID(j);
      if (pn) return so(String(pn).split('@')[0].split(':')[0]);
    } catch (_) { /* sem o telefone por enquanto */ }
    return 'lid:' + so(j.split('@')[0].split(':')[0]);
  }
  return null;
}

async function tratar(sock, numero, msgs, origemFixa) {
  const prefixo = 'p' + numero.id.replace(/-/g, '').slice(0, 10) + ':';
  const limite = Date.now() / 1000 - DIAS_HISTORICO * 86400;
  for (const msg of msgs || []) {
    try {
      const jid = msg.key && msg.key.remoteJid;
      if (conversaIgnorada(jid)) continue;
      const ts = Number(msg.messageTimestamp && (msg.messageTimestamp.low != null ? msg.messageTimestamp.low : msg.messageTimestamp)) || 0;
      if (origemFixa === 'historico' && ts && ts < limite) continue;
      const waId = await waIdDe(sock, jid, msg.key.remoteJidAlt);
      if (!waId) continue;
      const it = itemDaMensagem(msg, { chave: numero.chave, prefixo, waId, origem: origemFixa || null });
      if (!it) continue;
      pôr(it);
      if (it.k === 'msg' && it.midia) midias.push({ msg, item: it, sock });
    } catch (e) { aviso(numero.nome + ': mensagem não entendida:', e.message); }
  }
}

async function ligar(numero) {
  if (ligados.has(numero.id)) return;
  const pasta = path.join(PASTA_DADOS, numero.id.replace(/[^\w-]/g, ''));
  const { state, saveCreds } = await useMultiFileAuthState(pasta);
  let versao;
  try { versao = (await fetchLatestBaileysVersion()).version; } catch (_) { versao = undefined; }
  const sock = makeWASocket({
    auth: state, logger: log, browser: Browsers.windows('Desktop'), version: versao,
    syncFullHistory: true, markOnlineOnConnect: false, getMessage: async () => undefined
  });
  const reg = { sock, numero, parar: false, qrs: 0 };
  ligados.set(numero.id, reg);
  const prefixo = 'p' + numero.id.replace(/-/g, '').slice(0, 10) + ':';

  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', async (u) => {
    if (u.qr) {
      reg.qrs++;
      if (reg.qrs > 6) {   // ninguém leu: para de mostrar e espera novo pedido do SAGA
        reg.parar = true; sock.end(undefined);
        await estado(numero, 'desconectado', { detalhe: 'Ninguém leu o QR Code a tempo. Peça "Conectar" de novo no SAGA.' });
        return;
      }
      const img = await QRCode.toDataURL(u.qr, { margin: 2, scale: 6, errorCorrectionLevel: 'M' });
      await estado(numero, 'qr', { qr: img, detalhe: 'Leia com o WhatsApp Business do número ' + numero.telefone + ' (Aparelhos conectados > Conectar aparelho)', pedido_feito: true });
      aviso(numero.nome + ': QR Code novo mostrado no SAGA.');
    }
    if (u.connection === 'open') {
      reg.qrs = 0;
      const lido = sock.user && sock.user.id;
      if (!mesmoTelefone(lido, numero.telefone)) {
        aviso(numero.nome + ': o celular que leu o QR NÃO é o número cadastrado. Desconectando.');
        reg.parar = true;
        try { await sock.logout(); } catch (_) { /* segue */ }
        fs.rmSync(pasta, { recursive: true, force: true });
        await estado(numero, 'erro', { detalhe: 'O celular que leu o QR Code não é o número cadastrado (final ' + so(lido).slice(-4) + '). Desconectei por segurança.', telefone_lido: so(String(lido).split(':')[0]), pedido_feito: true });
        ligados.delete(numero.id);
        return;
      }
      await estado(numero, 'conectado', { detalhe: 'Ligado pelo computador do escritório', telefone_lido: so(String(lido).split(':')[0]), pedido_feito: true });
      aviso(numero.nome + ': conectado.');
    }
    if (u.connection === 'close') {
      const cod = u.lastDisconnect && u.lastDisconnect.error && u.lastDisconnect.error.output && u.lastDisconnect.error.output.statusCode;
      ligados.delete(numero.id);
      if (cod === DisconnectReason.loggedOut) {
        fs.rmSync(pasta, { recursive: true, force: true });
        await estado(numero, 'desconectado', { detalhe: 'O aparelho foi desconectado pelo celular (Aparelhos conectados). Para voltar: "Conectar" no SAGA e ler o QR de novo.' });
        aviso(numero.nome + ': desconectado pelo celular.');
        return;
      }
      if (reg.parar) return;
      if (cod === DisconnectReason.forbidden || cod === 403) {
        await estado(numero, 'erro', { detalhe: 'O WhatsApp recusou a ligação (código 403). Confira o celular do número antes de tentar de novo.' });
        return;
      }
      if (!state.creds.me && !reg.qrs) {   // nem chegou a falar com o WhatsApp: o pedido continua e a próxima rodada tenta de novo
        await estado(numero, 'erro', { detalhe: 'Não consegui chegar ao WhatsApp (código ' + (cod || '?') + '). Confira a internet deste computador; tento de novo em 15 s.' });
        fs.rmSync(pasta, { recursive: true, force: true });
        return;
      }
      if (!state.creds.me) {   // ainda não leram o QR: não fica mostrando QR para sempre
        await estado(numero, 'desconectado', { detalhe: 'O QR Code expirou sem ser lido. Peça "Conectar" de novo no SAGA.', pedido_feito: true });
        fs.rmSync(pasta, { recursive: true, force: true });
        return;
      }
      aviso(numero.nome + ': ligação caiu (código ' + (cod || '?') + '), religando em 5 s.');
      await espera(5000);
      ligar(numero).catch((e) => aviso('religar:', e.message));
    }
  });
  sock.ev.on('messaging-history.set', async ({ messages, contacts, lidPnMappings }) => {
    for (const m of lidPnMappings || []) if (m && m.lid && m.pn) pôr({ k: 'lid', phone_number_id: numero.chave, lid: m.lid, pn: m.pn });
    await tratar(sock, numero, messages, 'historico');
    for (const c of contacts || []) {
      const w = c.id && c.id.endsWith('@s.whatsapp.net') ? so(c.id.split('@')[0]) : null;
      if (w && (c.name || c.notify)) pôr({ k: 'contato', phone_number_id: numero.chave, wa_id: w, nome_agenda: c.name || null });
    }
  });
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    await tratar(sock, numero, messages, null);   // 'notify' ao vivo; 'append' = chegou enquanto o computador estava desligado
  });
  sock.ev.on('messages.update', (ups) => { for (const u of ups || []) pôr(itemDoStatus(u, prefixo)); });
  sock.ev.on('lid-mapping.update', (m) => {
    if (m && m.lid && m.pn) pôr({ k: 'lid', phone_number_id: numero.chave, lid: m.lid, pn: m.pn });
  });
  sock.ev.on('contacts.upsert', (cs) => {
    for (const c of cs || []) {
      const w = c.id && c.id.endsWith('@s.whatsapp.net') ? so(c.id.split('@')[0]) : null;
      if (w && c.name) pôr({ k: 'contato', phone_number_id: numero.chave, wa_id: w, nome_agenda: c.name });
    }
  });
}

async function desligar(numero) {
  const reg = ligados.get(numero.id);
  const pasta = path.join(PASTA_DADOS, numero.id.replace(/[^\w-]/g, ''));
  if (reg) { reg.parar = true; try { await reg.sock.logout(); } catch (_) { try { reg.sock.end(undefined); } catch (__) { /* segue */ } } }
  ligados.delete(numero.id);
  fs.rmSync(pasta, { recursive: true, force: true });
  await estado(numero, 'desconectado', { detalhe: 'Desconectado a pedido do SAGA', pedido_feito: true });
  aviso(numero.nome + ': desconectado a pedido do SAGA.');
}

// número já pareado (alguém leu o QR e a sessão está guardada)?
function pareado(id) {
  try { const c = JSON.parse(fs.readFileSync(path.join(PASTA_DADOS, id.replace(/[^\w-]/g, ''), 'creds.json'), 'utf8')); return !!(c && c.me && c.me.id); }
  catch (_) { return false; }
}

// ---------- laço principal: de 15 em 15 s pergunta ao SAGA quais números ligar ----------
let ultimoErro = null;
async function rodada() {
  let r;
  try {
    r = await saga({ acao: 'numeros', maquina: os.hostname(), versao: VERSAO, erro: ultimoErro });
    ultimoErro = null;
  } catch (e) {
    aviso('Sem contato com o SAGA:', e.message);
    if (e.fatal) process.exitCode = 2;
    return;
  }
  if (!r.ok || r.ligado === false) return;
  const ids = new Set();
  for (const n of r.numeros || []) {
    ids.add(n.id);
    const temSessao = pareado(n.id);
    try {
      if (n.pedido === 'desconectar') { await desligar(n); continue; }
      if (n.pedido === 'conectar' && ligados.has(n.id) && pareado(n.id)) { await estado(n, 'conectado', { detalhe: 'Já estava ligado pelo computador do escritório', pedido_feito: true }); continue; }
      if (n.pedido === 'conectar' && !ligados.has(n.id)) { await ligar(n); continue; }
      if (temSessao && !ligados.has(n.id)) await ligar(n);
    } catch (e) { ultimoErro = n.nome + ': ' + e.message; aviso(ultimoErro); }
  }
  // número tirado do SAGA (ou que saiu da porta do computador): desliga a ligação, mas não apaga a sessão
  for (const [id, reg] of ligados) if (!ids.has(id)) { reg.parar = true; try { reg.sock.end(undefined); } catch (_) { /* segue */ } ligados.delete(id); }
}

aviso('Ponte do WhatsApp do SAGA ' + VERSAO + ' começando. Deixe esta janela aberta.');
await rodada();
setInterval(() => { rodada().catch((e) => aviso('rodada:', e.message)); }, 15000);

process.on('unhandledRejection', (e) => { ultimoErro = String((e && e.message) || e).slice(0, 200); aviso('Erro:', ultimoErro); });
