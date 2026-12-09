// whatsapp-receber (bloco 595, 09/12/2026, Dr. Victor): porta OFICIAL do painel "WhatsApp da equipe".
// A META chama esta função (webhook do app do escritório na WhatsApp Business Platform, com coexistência):
//   GET  ?hub.mode=subscribe&hub.verify_token=...&hub.challenge=...  cadastro do webhook (confere o token do cofre)
//   POST aviso da Meta, ASSINADO (X-Hub-Signature-256 com o segredo do app, que fica no cofre). Sem assinatura certa = 401.
// O aviso é organizado (organizar.js) e gravado pela whatsapp_receber (só a chave de serviço). Fotos, áudios e documentos
// são baixados da Meta com o token do cofre e guardados no lugar PRIVADO whatsapp-midias/<número>/<aaaa-mm>/<id>.<ext>.
// NADA é enviado ao cliente por aqui (só leitura). Erros vão para whatsapp_eventos (aparecem na tela e na Saúde do sistema).
// Publicar com verify_jwt FALSE (a Meta não manda login do SAGA; quem protege é a assinatura) com index.ts + organizar.js.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { organizar, assinaturaOk, extensao } from "./organizar.js";

const URL_SB = Deno.env.get("SUPABASE_URL")!;
const SERVICO = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const LIMITE_CORPO = 3_000_000;      // a Meta manda avisos pequenos; histórico vem em pedaços
const LIMITE_MIDIA = 25 * 1024 * 1024;

const texto = (t: string, status = 200) => new Response(t, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });

let cacheSeg: { em: number; v: Record<string, any> } | null = null;
async function segredos(sb: ReturnType<typeof createClient>) {
  if (cacheSeg && Date.now() - cacheSeg.em < 60_000) return cacheSeg.v;
  const r = await sb.rpc("whatsapp_segredos");
  if (r.error) throw new Error("Não consegui ler as chaves do cofre: " + r.error.message);
  cacheSeg = { em: Date.now(), v: (r.data || {}) as Record<string, any> };
  return cacheSeg.v;
}

async function evento(sb: ReturnType<typeof createClient>, tipo: string, ok: boolean, detalhe: string, phoneId: string | null = null) {
  try { await sb.rpc("whatsapp_evento", { p_tipo: tipo, p_ok: ok, p_detalhe: detalhe.slice(0, 400), p_phone_number_id: phoneId }); } catch (_) { /* não derruba a resposta à Meta */ }
}

async function baixarMidias(sb: ReturnType<typeof createClient>, seg: Record<string, any>, midias: Array<Record<string, any>>) {
  if (!midias.length) return;
  if (!seg.token) { await evento(sb, "midia", false, `Chegaram ${midias.length} fotos/áudios/documentos, mas falta a chave de leitura (token) no cofre: só o texto foi guardado.`); return; }
  const versao = seg.versao || "v24.0";
  for (const m of midias.slice(0, 20)) {
    try {
      const info = await fetch(`https://graph.facebook.com/${versao}/${encodeURIComponent(m.meta_id)}`, { headers: { Authorization: "Bearer " + seg.token } });
      if (!info.ok) throw new Error("Meta respondeu " + info.status + " ao pedir o endereço da mídia");
      const j = await info.json();
      if (j.file_size && j.file_size > LIMITE_MIDIA) throw new Error("arquivo grande demais (" + Math.round(j.file_size / 1048576) + " MB; limite 25 MB)");
      const arq = await fetch(j.url, { headers: { Authorization: "Bearer " + seg.token } });
      if (!arq.ok) throw new Error("Meta respondeu " + arq.status + " ao baixar a mídia");
      const bytes = new Uint8Array(await arq.arrayBuffer());
      if (bytes.length > LIMITE_MIDIA) throw new Error("arquivo grande demais (limite 25 MB)");
      const mes = new Date().toISOString().slice(0, 7);
      const caminho = `${(m.phone_number_id || "sem-numero").replace(/[^\w-]/g, "")}/${mes}/${String(m.msg_id).replace(/[^\w.-]/g, "_").slice(0, 120)}.${extensao(m.mime || j.mime_type, m.nome)}`;
      const up = await sb.storage.from("whatsapp-midias").upload(caminho, bytes, { contentType: (m.mime || j.mime_type || "application/octet-stream").split(";")[0], upsert: false });
      if (up.error && !/exists|duplicate/i.test(up.error.message)) throw new Error("não consegui guardar no SAGA: " + up.error.message);
      await sb.rpc("whatsapp_midia_guardada", { p_msg_id: m.msg_id, p_caminho: caminho, p_tamanho: bytes.length, p_erro: null });
    } catch (e) {
      const motivo = String((e as Error).message || e);
      await sb.rpc("whatsapp_midia_guardada", { p_msg_id: m.msg_id, p_caminho: null, p_tamanho: null, p_erro: motivo.slice(0, 200) });
      await evento(sb, "midia", false, "Mídia não baixada: " + motivo, m.phone_number_id);
    }
  }
  if (midias.length > 20) await evento(sb, "midia", false, `Aviso com ${midias.length} mídias: só as 20 primeiras foram baixadas.`);
}

Deno.serve(async (req) => {
  const sb = createClient(URL_SB, SERVICO, { auth: { persistSession: false } });
  const url = new URL(req.url);

  // 1) cadastro do webhook pela Meta
  if (req.method === "GET") {
    const modo = url.searchParams.get("hub.mode"), tok = url.searchParams.get("hub.verify_token") || "", desafio = url.searchParams.get("hub.challenge") || "";
    if (modo !== "subscribe") return texto("Porta do WhatsApp da equipe (SAGA).", 200);
    let seg: Record<string, any>;
    try { seg = await segredos(sb); } catch (e) { await evento(sb, "erro", false, String((e as Error).message)); return texto("erro", 500); }
    if (!seg.verify_token || tok.length !== String(seg.verify_token).length || tok !== seg.verify_token) {
      await evento(sb, "assinatura", false, "Cadastro do webhook recusado: o token de verificação não confere com o do cofre.");
      return texto("token errado", 403);
    }
    await evento(sb, "assinatura", true, "Webhook cadastrado (verificação da Meta aceita).");
    return texto(/^[\w-]{1,200}$/.test(desafio) ? desafio : "", 200);
  }
  if (req.method !== "POST") return texto("Use POST.", 405);

  // 2) aviso da Meta
  const cru = await req.text();
  if (cru.length > LIMITE_CORPO) { await evento(sb, "erro", false, "Aviso grande demais (" + cru.length + " bytes)"); return texto("grande demais", 413); }
  let seg: Record<string, any>;
  try { seg = await segredos(sb); } catch (e) { await evento(sb, "erro", false, String((e as Error).message)); return texto("erro", 500); }
  if (!(await assinaturaOk(cru, req.headers.get("x-hub-signature-256"), seg.app_secret, crypto.subtle))) {
    await evento(sb, "assinatura", false, seg.app_secret ? "Aviso recusado: assinatura da Meta não confere (alguém tentou mandar dados falsos ou o segredo do app mudou)." : "Aviso recusado: falta o segredo do app no cofre.");
    return texto("assinatura", 401);
  }
  if (seg.ligado === false) return texto("desligado", 200);
  let corpo: unknown;
  try { corpo = JSON.parse(cru); } catch { await evento(sb, "erro", false, "Aviso da Meta que não é JSON"); return texto("ok", 200); }
  const { itens, midias, avisos } = organizar(corpo);
  for (const a of avisos) await evento(sb, "erro", false, a);
  if (itens.length) {
    const r = await sb.rpc("whatsapp_receber", { p_lote: itens });
    if (r.error) {
      await evento(sb, "erro", false, "Não consegui gravar o aviso: " + r.error.message);
      return texto("erro ao gravar", 500); // a Meta tenta de novo depois
    }
  }
  // as mídias baixam depois de responder (a Meta quer resposta rápida)
  // @ts-ignore EdgeRuntime existe nas funções do Supabase
  if (midias.length) (globalThis as any).EdgeRuntime?.waitUntil ? (globalThis as any).EdgeRuntime.waitUntil(baixarMidias(sb, seg, midias)) : await baixarMidias(sb, seg, midias);
  return texto("ok", 200);
});
