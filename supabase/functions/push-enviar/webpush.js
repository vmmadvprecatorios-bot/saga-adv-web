// Web Push (RFC 8030 + RFC 8291 aes128gcm + RFC 8292 VAPID) só com WebCrypto: roda igual no Deno (função do servidor)
// e no Node 20+ (teste ferramentas/teste_push.mjs). Sem biblioteca de fora: a chave PRIVADA do VAPID vem do cofre e
// nunca sai daqui. Bloco 590 (08/12/2026, Dr. Victor: SAGA como aplicativo com notificações).
const sub = globalThis.crypto.subtle;
const te = new TextEncoder();

export function b64u(buf) {
  const b = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = ""; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function deB64u(s) {
  s = String(s).replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "=";
  const bin = atob(s); const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function juntar(...partes) {
  const n = partes.reduce((a, p) => a + p.length, 0); const o = new Uint8Array(n); let k = 0;
  for (const p of partes) { o.set(p, k); k += p.length; } return o;
}
async function hkdf(salt, ikm, info, bytes) {
  const k = await sub.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await sub.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, k, bytes * 8));
}

// Par de chaves VAPID novo: a pública (65 bytes, base64url) vai para a tela; a privada (JWK) só para o cofre.
export async function gerarChavesVapid() {
  const par = await sub.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const jwk = await sub.exportKey("jwk", par.privateKey);
  const pub = new Uint8Array(await sub.exportKey("raw", par.publicKey));
  return { publica: b64u(pub), privadaJwk: { kty: "EC", crv: "P-256", d: jwk.d, x: jwk.x, y: jwk.y } };
}

async function jwtVapid(endpoint, jwk, assunto) {
  const aud = new URL(endpoint).origin;
  const cab = b64u(te.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const corpo = b64u(te.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: assunto })));
  const chave = await sub.importKey("jwk", { ...jwk, ext: true }, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const ass = await sub.sign({ name: "ECDSA", hash: "SHA-256" }, chave, te.encode(cab + "." + corpo));
  return cab + "." + corpo + "." + b64u(ass); // WebCrypto já devolve r||s (64 bytes), o formato do JWT
}

// Cifra a mensagem para o aparelho (aes128gcm, um registro só).
export async function cifrar(texto, p256dh, auth) {
  const uaPub = deB64u(p256dh), segredo = deB64u(auth);
  if (uaPub.length !== 65 || segredo.length !== 16) throw new Error("Chaves da assinatura inválidas");
  const efemera = await sub.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await sub.exportKey("raw", efemera.publicKey));
  const uaKey = await sub.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const ecdh = new Uint8Array(await sub.deriveBits({ name: "ECDH", public: uaKey }, efemera.privateKey, 256));
  const ikm = await hkdf(segredo, ecdh, juntar(te.encode("WebPush: info\0"), uaPub, asPub), 32);
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, te.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, te.encode("Content-Encoding: nonce\0"), 12);
  const chave = await sub.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const claro = juntar(te.encode(texto), new Uint8Array([2]));
  const cifrado = new Uint8Array(await sub.encrypt({ name: "AES-GCM", iv: nonce }, chave, claro));
  const rs = new Uint8Array([0, 0, 16, 0]); // 4096
  return juntar(salt, rs, new Uint8Array([65]), asPub, cifrado);
}

// Manda UM aviso. Devolve {ok, status, erro}. 404/410 = assinatura morta (o aparelho saiu ou tirou a permissão).
export async function enviarPush(assinatura, dados, vapid, opcoes = {}) {
  const corpo = await cifrar(JSON.stringify(dados), assinatura.p256dh, assinatura.auth);
  const jwt = await jwtVapid(assinatura.endpoint, vapid.privadaJwk, vapid.assunto);
  const r = await fetch(assinatura.endpoint, {
    method: "POST",
    headers: {
      "Content-Encoding": "aes128gcm",
      "Content-Type": "application/octet-stream",
      "TTL": String(opcoes.ttl ?? 86400),
      "Urgency": opcoes.urgencia || "normal",
      "Authorization": "vapid t=" + jwt + ", k=" + vapid.publica,
    },
    body: corpo,
    signal: opcoes.signal,
  });
  let erro = null;
  if (!r.ok) { try { erro = (await r.text()).slice(0, 300); } catch { erro = null; } }
  else { try { await r.arrayBuffer(); } catch { /* corpo vazio */ } }
  return { ok: r.ok, status: r.status, erro };
}
