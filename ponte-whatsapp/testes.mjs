// Testes da Ponte do WhatsApp do SAGA (organizar.mjs) com mensagens INVENTADAS no formato da biblioteca Baileys.
// Rodar: node testes.mjs
import { itemDaMensagem, itemDoStatus, conversaIgnorada, mesmoTelefone, extensao, desembrulhar } from './organizar.mjs';

let ok = 0, falhou = 0;
const t = (nome, cond) => { if (cond) ok++; else { falhou++; console.log('FALHOU:', nome); } };
const C = { chave: 'pabc', prefixo: 'p1234567890:', waId: '5582900000001' };
const base = (message, fromMe = false, extra = {}) => ({ key: { remoteJid: '5582900000001@s.whatsapp.net', fromMe, id: 'AAA1', ...extra }, message, messageTimestamp: 1765280000, pushName: 'Cliente Teste' });

let i = itemDaMensagem(base({ conversation: 'Bom dia, doutor' }), C);
t('texto simples', i.k === 'msg' && i.tipo === 'text' && i.texto === 'Bom dia, doutor' && i.direcao === 'entrada' && i.origem === 'cliente');
t('id com prefixo do número', i.msg_id === 'p1234567890:AAA1' && i.phone_number_id === 'pabc' && i.wa_id === '5582900000001');
t('hora', i.em === 1765280000);
t('nome do perfil', i.nome_perfil === 'Cliente Teste');

i = itemDaMensagem(base({ extendedTextMessage: { text: 'Respondendo', contextInfo: { stanzaId: 'ORIG9' } } }, true), C);
t('resposta da equipe pelo celular', i.direcao === 'saida' && i.origem === 'celular' && i.responde_a === 'p1234567890:ORIG9' && i.nome_perfil === null);

i = itemDaMensagem(base({ imageMessage: { caption: 'RG frente', mimetype: 'image/jpeg', fileLength: 120000 } }), C);
t('foto com legenda', i.tipo === 'image' && i.texto === 'RG frente' && i.midia.mime === 'image/jpeg' && i.midia.tamanho === 120000);

i = itemDaMensagem(base({ audioMessage: { ptt: true, seconds: 14, mimetype: 'audio/ogg; codecs=opus' } }), C);
t('áudio de voz', i.tipo === 'audio' && i.midia.voz === true && i.midia.segundos === 14);

i = itemDaMensagem(base({ documentWithCaptionMessage: { message: { documentMessage: { fileName: 'contracheque.pdf', mimetype: 'application/pdf', caption: 'segue' } } } }), C);
t('documento com legenda', i.tipo === 'document' && i.midia.nome === 'contracheque.pdf' && i.texto === 'segue');

i = itemDaMensagem(base({ ephemeralMessage: { message: { conversation: 'temporária' } } }), C);
t('mensagem temporária', i.texto === 'temporária');

i = itemDaMensagem(base({ viewOnceMessageV2: { message: { imageMessage: { mimetype: 'image/jpeg' } } } }), C);
t('ver uma vez', i.tipo === 'image');

i = itemDaMensagem(base({ reactionMessage: { text: '👍', key: { id: 'ALVO1' } } }), C);
t('reação', i.tipo === 'reaction' && i.texto === '👍' && i.responde_a === 'p1234567890:ALVO1');

i = itemDaMensagem(base({ protocolMessage: { type: 0, key: { id: 'APAGA1' } } }), C);
t('apagada', i.k === 'apagada' && i.msg_id === 'p1234567890:APAGA1');

i = itemDaMensagem(base({ editedMessage: { message: { protocolMessage: { type: 14, key: { id: 'ED1' }, editedMessage: { conversation: 'texto novo' } } } } }), C);
t('editada', i.k === 'editada' && i.msg_id === 'p1234567890:ED1' && i.texto === 'texto novo');

t('sincronização não entra', itemDaMensagem(base({ protocolMessage: { type: 5 } }), C) === null);
t('só chave de criptografia não entra', itemDaMensagem(base({ senderKeyDistributionMessage: {}, messageContextInfo: {} }), C) === null);
t('sem conteúdo não entra', itemDaMensagem({ key: { id: 'x' } }, C) === null);

i = itemDaMensagem(base({ locationMessage: { degreesLatitude: -9.6, degreesLongitude: -35.7, name: 'Escritório' } }), C);
t('localização', i.tipo === 'location' && /Escritório/.test(i.texto) && /-9.6/.test(i.texto));

i = itemDaMensagem(base({ contactMessage: { displayName: 'Maria' } }), C);
t('contato', i.tipo === 'contacts' && i.texto === 'Maria');

i = itemDaMensagem(base({ fooBarMessage: {} }), C);
t('tipo desconhecido aparece como não mostrado', i.tipo === 'unsupported' && /fooBar/.test(i.texto));

i = itemDaMensagem(base({ conversation: 'antiga' }, false), { ...C, origem: 'historico' });
t('histórico', i.origem === 'historico');

i = itemDaMensagem({ ...base({ conversation: 'x' }), messageTimestamp: { low: 1765280001, high: 0 } }, C);
t('hora em Long', i.em === 1765280001);

t('status lida', JSON.stringify(itemDoStatus({ key: { id: 'S1', fromMe: true }, update: { status: 4 } }, 'p1:')) === JSON.stringify({ k: 'status', msg_id: 'p1:S1', status: 'read' }));
t('status do cliente não entra', itemDoStatus({ key: { id: 'S1', fromMe: false }, update: { status: 4 } }, 'p1:') === null);
t('status sem mudança não entra', itemDoStatus({ key: { id: 'S1', fromMe: true }, update: {} }, 'p1:') === null);

t('grupo ignorado', conversaIgnorada('123-456@g.us'));
t('status ignorado', conversaIgnorada('status@broadcast'));
t('canal ignorado', conversaIgnorada('1@newsletter'));
t('pessoa entra', !conversaIgnorada('5582900000001@s.whatsapp.net'));
t('lid entra', !conversaIgnorada('1234567@lid'));

t('mesmo telefone com o 9', mesmoTelefone('558299193356:12@s.whatsapp.net', '5582999193356'));
t('mesmo telefone igual', mesmoTelefone('5582999193356@s.whatsapp.net', '55 82 99919-3356'));
t('outro telefone', !mesmoTelefone('5582988887777:3@s.whatsapp.net', '5582999193356'));
t('outro DDD', !mesmoTelefone('558199193356@s.whatsapp.net', '5582999193356'));
t('vazio', !mesmoTelefone(null, '5582999193356'));

t('extensão pdf', extensao('application/pdf') === 'pdf');
t('extensão do nome', extensao('application/octet-stream', 'planilha.XLSX') === 'xlsx');
t('extensão ogg com codecs', extensao('audio/ogg; codecs=opus') === 'ogg');
t('desembrulhar vazio', typeof desembrulhar(null) === 'object');

console.log(`${ok} certos, ${falhou} com falha`);
process.exit(falhou ? 1 : 0);
