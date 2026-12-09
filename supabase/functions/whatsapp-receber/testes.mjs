// Testes da whatsapp-receber (node supabase/functions/whatsapp-receber/testes.mjs). Dados INVENTADOS, no formato
// dos avisos (webhooks) da WhatsApp Business Platform. Nenhum dado de cliente real.
import { organizar, assinaturaOk, extensao } from './organizar.js';
import { webcrypto, createHmac } from 'node:crypto';

let falhas = 0, ok = 0;
function confere(nome, cond, extra) { if (cond) ok++; else { falhas++; console.log('FALHOU:', nome, extra !== undefined ? JSON.stringify(extra) : ''); } }

const META = { display_phone_number: '5582999990001', phone_number_id: 'PNID-INVENTADO-1' };
const aviso = (field, value) => ({ object: 'whatsapp_business_account', entry: [{ id: 'WABA-INVENTADA', changes: [{ field, value: Object.assign({ messaging_product: 'whatsapp', metadata: META }, value) }] }] });

// 1) cliente escreve texto, foto com legenda, áudio de voz, documento, reação e responde citando
let r = organizar(aviso('messages', {
  contacts: [{ profile: { name: 'Cliente <img src=x onerror=alert(1)>' }, wa_id: '5582988887777' }],
  messages: [
    { from: '5582988887777', id: 'wamid.A1', timestamp: '1765250000', type: 'text', text: { body: 'Bom dia, falta algum documento?' } },
    { from: '5582988887777', id: 'wamid.A2', timestamp: '1765250010', type: 'image', image: { id: 'MID1', mime_type: 'image/jpeg', caption: 'RG frente' } },
    { from: '5582988887777', id: 'wamid.A3', timestamp: '1765250020', type: 'audio', audio: { id: 'MID2', mime_type: 'audio/ogg; codecs=opus', voice: true } },
    { from: '5582988887777', id: 'wamid.A4', timestamp: '1765250030', type: 'document', document: { id: 'MID3', mime_type: 'application/pdf', filename: 'contracheque.pdf' } },
    { from: '5582988887777', id: 'wamid.A5', timestamp: '1765250040', type: 'reaction', reaction: { message_id: 'wamid.E1', emoji: '👍' } },
    { from: '5582988887777', id: 'wamid.A6', timestamp: '1765250050', type: 'text', text: { body: 'isso' }, context: { id: 'wamid.E1' } },
    { from: '5582988887777', id: 'wamid.A7', timestamp: '1765250060', type: 'unsupported', errors: [{ code: 131051, title: 'Message type unknown' }] }
  ]
}));
confere('7 itens', r.itens.length === 7, r.itens.length);
confere('texto', r.itens[0].k === 'msg' && r.itens[0].texto === 'Bom dia, falta algum documento?' && r.itens[0].direcao === 'entrada' && r.itens[0].origem === 'cliente');
confere('nome do perfil vem cru (a tela escapa)', r.itens[0].nome_perfil.includes('<img'));
confere('foto com legenda e mídia', r.itens[1].texto === 'RG frente' && r.itens[1].midia.meta_id === 'MID1');
confere('áudio de voz', r.itens[2].tipo === 'audio' && r.itens[2].midia.voz === true);
confere('documento com nome', r.itens[3].midia.nome === 'contracheque.pdf');
confere('reação aponta a mensagem', r.itens[4].tipo === 'reaction' && r.itens[4].texto === '👍' && r.itens[4].responde_a === 'wamid.E1');
confere('resposta citando', r.itens[5].responde_a === 'wamid.E1');
confere('não suportada vira texto com o motivo', /não mostra/.test(r.itens[6].texto));
confere('3 mídias para baixar', r.midias.length === 3, r.midias);
confere('wa_id só dígitos', r.itens[0].wa_id === '5582988887777');

// 2) status de entrega
r = organizar(aviso('messages', { statuses: [{ id: 'wamid.E1', status: 'read', timestamp: '1765250100', recipient_id: '5582988887777' }] }));
confere('status', r.itens.length === 1 && r.itens[0].k === 'status' && r.itens[0].status === 'read');

// 3) eco: a colaboradora respondeu pelo celular / WhatsApp Web
r = organizar(aviso('smb_message_echoes', { message_echoes: [{ from: '5582999990001', to: '5582988887777', id: 'wamid.E2', timestamp: '1765250200', type: 'text', text: { body: 'Falta só o comprovante.' } }] }));
confere('eco é saída do celular para o cliente', r.itens[0].direcao === 'saida' && r.itens[0].origem === 'celular' && r.itens[0].wa_id === '5582988887777');

// 4) histórico: mensagens das duas pontas
r = organizar(aviso('history', { history: [{ metadata: { phase: 0, chunk_order: 1, progress: 100 }, threads: [{ id: '5582977776666', messages: [
  { from: '5582977776666', id: 'wamid.H1', timestamp: '1760000000', type: 'text', text: { body: 'Oi' }, history_context: { status: 'READ' } },
  { from: '5582999990001', to: '5582977776666', id: 'wamid.H2', timestamp: '1760000100', type: 'text', text: { body: 'Olá!' }, history_context: { status: 'DELIVERED' } }
] }] }] }));
confere('histórico entrada', r.itens[0].direcao === 'entrada' && r.itens[0].origem === 'historico' && r.itens[0].wa_id === '5582977776666');
confere('histórico saída', r.itens[1].direcao === 'saida' && r.itens[1].wa_id === '5582977776666');

// 5) histórico recusado pela pessoa (erro à vista)
r = organizar(aviso('history', { history: [{ errors: [{ code: 2593109, title: 'History sharing is turned off by user' }] }] }));
confere('histórico recusado vira aviso', r.avisos.length === 1 && /recusado/.test(r.avisos[0]), r.avisos);

// 6) contatos da agenda
r = organizar(aviso('smb_app_state_sync', { state_sync: [{ type: 'contact', contact: { full_name: 'Cliente Inventado', phone_number: '+55 82 98888-7777' }, action: 'add', metadata: { timestamp: '1765250300' } }] }));
confere('contato', r.itens[0].k === 'contato' && r.itens[0].wa_id === '5582988887777' && r.itens[0].nome_agenda === 'Cliente Inventado');

// 7) número desligado
r = organizar(aviso('account_update', { event: 'PARTNER_REMOVED' }));
confere('desconectado', r.itens[0].k === 'conta' && r.itens[0].situacao === 'desconectado');

// 8) aviso estranho / campo novo
r = organizar({ object: 'page', entry: [] });
confere('objeto errado', r.itens.length === 0 && r.avisos.length === 1);
r = organizar(aviso('campo_novo_da_meta', {}));
confere('campo novo vira aviso', r.avisos.length === 1);

// 9) edição e apagamento (eco)
r = organizar(aviso('smb_message_echoes', { message_echoes: [
  { from: '5582999990001', to: '5582988887777', id: 'wamid.E3', timestamp: '1765250400', type: 'edit', edit: { original_message_id: 'wamid.E2', message: { type: 'text', text: { body: 'Falta o comprovante de residência.' } } } },
  { from: '5582999990001', to: '5582988887777', id: 'wamid.E4', timestamp: '1765250500', type: 'revoke', revoke: { original_message_id: 'wamid.E2' } }
] }));
confere('editada', r.itens[0].k === 'editada' && r.itens[0].msg_id === 'wamid.E2' && /residência/.test(r.itens[0].texto));
confere('apagada', r.itens[1].k === 'apagada' && r.itens[1].msg_id === 'wamid.E2');

// 10) assinatura da Meta
const segredo = 'segredo-inventado-para-teste-123';
const corpo = JSON.stringify(aviso('messages', { messages: [] }));
const certa = 'sha256=' + createHmac('sha256', segredo).update(corpo).digest('hex');
confere('assinatura certa', await assinaturaOk(corpo, certa, segredo, webcrypto.subtle));
confere('assinatura de outro corpo', !(await assinaturaOk(corpo + ' ', certa, segredo, webcrypto.subtle)));
confere('sem assinatura', !(await assinaturaOk(corpo, null, segredo, webcrypto.subtle)));
confere('sem segredo no cofre', !(await assinaturaOk(corpo, certa, '', webcrypto.subtle)));
confere('formato torto', !(await assinaturaOk(corpo, 'sha1=abc', segredo, webcrypto.subtle)));

// 11) extensão do arquivo
confere('ext ogg', extensao('audio/ogg; codecs=opus') === 'ogg');
confere('ext pelo nome', extensao('application/vnd.x', 'planilha.xlsx') === 'xlsx');
confere('ext desconhecida', extensao('', '') === 'bin');

console.log(falhas ? `\n${falhas} FALHARAM, ${ok} certos` : `Todos os ${ok} testes certos.`);
process.exit(falhas ? 1 : 0);
