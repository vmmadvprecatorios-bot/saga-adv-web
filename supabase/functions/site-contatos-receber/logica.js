// Regras da porta site-contatos-receber (bloco 710, 26/12/2026). Sem dependências: roda no Deno (função) e no Node (testes).
// O SERVIDOR do site assina cada envio: x-saga-hora = segundos desde 1970 (hora do envio) e
// x-saga-assinatura = "sha256=" + HMAC-SHA256(chave do site, hora + "." + corpo cru), em hexadecimal.
// A chave do site é gerada no SAGA (Marketing > Contatos do site > Configurar) e fica só no cofre e no servidor do site.

const TOLERANCIA_S = 300;     // 5 min entre a hora do envio e a do SAGA
const MAX_ENVIOS = 50;        // por chamada
const LIMITE_CORPO = 200_000; // bytes

function horaOk(hora, agoraMs) {
  if (!/^\d{9,11}$/.test(String(hora || ''))) return { ok: false, motivo: 'Falta o cabeçalho x-saga-hora (segundos desde 1970)' };
  const dif = Math.abs(Math.floor(agoraMs / 1000) - Number(hora));
  if (dif > TOLERANCIA_S) return { ok: false, motivo: 'Hora do envio fora da tolerância (' + dif + ' s de diferença; máximo ' + TOLERANCIA_S + ' s): confira o relógio do servidor do site' };
  return { ok: true };
}

function hex(buf) { return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join(''); }

async function assinar(segredo, hora, corpoCru, subtle) {
  const enc = new TextEncoder();
  const chave = await subtle.importKey('raw', enc.encode(segredo), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return 'sha256=' + hex(await subtle.sign('HMAC', chave, enc.encode(String(hora) + '.' + corpoCru)));
}

// comparação em tempo constante
async function assinaturaOk(segredo, hora, corpoCru, cabecalho, subtle) {
  if (!segredo || !/^sha256=[0-9a-f]{64}$/i.test(String(cabecalho || ''))) return false;
  const certa = await assinar(segredo, hora, corpoCru, subtle);
  const veio = String(cabecalho).toLowerCase();
  let dif = 0;
  for (let i = 0; i < certa.length; i++) dif |= certa.charCodeAt(i) ^ veio.charCodeAt(i);
  return dif === 0;
}

// corpo = um envio {..} ou {envios:[..]}. Devolve {envios, um} ou {erro}
function lerEnvios(corpoCru) {
  if (corpoCru.length > LIMITE_CORPO) return { erro: 'Corpo grande demais (' + corpoCru.length + ' bytes; limite ' + LIMITE_CORPO + ')' };
  let j;
  try { j = JSON.parse(corpoCru); } catch { return { erro: 'O corpo não é JSON' }; }
  if (!j || typeof j !== 'object' || Array.isArray(j)) return { erro: 'Mande um objeto ou {"envios":[...]}' };
  if (Array.isArray(j.envios)) {
    if (!j.envios.length) return { erro: 'A lista "envios" está vazia' };
    if (j.envios.length > MAX_ENVIOS) return { erro: 'Envios demais numa chamada (' + j.envios.length + '; máximo ' + MAX_ENVIOS + ')' };
    if (j.envios.some(e => !e || typeof e !== 'object' || Array.isArray(e))) return { erro: 'Cada envio da lista precisa ser um objeto' };
    return { envios: j.envios, um: false };
  }
  return { envios: [j], um: true };
}

// a importação da planilha não passa por aqui: a porta só aceita o que vem do site
function limparEnvio(e) {
  const c = Object.assign({}, e);
  delete c.fonte;
  delete c.ip; delete c.IP; // decisão do Dr. Victor: o IP não é guardado
  return c;
}

export { horaOk, assinar, assinaturaOk, lerEnvios, limparEnvio, TOLERANCIA_S, MAX_ENVIOS, LIMITE_CORPO };
