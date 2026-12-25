// espelhos-receber (25/12/2026, Dr. Victor: "Preparar a busca"): entrada TEMPORÁRIA dos espelhos do tribunal que estão no
// Google Drive do escritório. Quem chama é o programa do Google (Apps Script) do Dr. Victor, com o cabeçalho x-espelho-chave.
// A chave nasce no próprio programa; o banco guarda só o HASH dela, com prazo, e ela só vale depois de aprovada.
// Só grava PDF de texto cujo número do processo e o nome conferem com a ficha. Publicar com verify_jwt false. Desligar no fim.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { extractText, getDocumentProxy } from "npm:unpdf@0.12.1";
import { conferir } from "./conferir.js";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "content-type": "application/json; charset=utf-8" } });
async function sha256hex(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ ok: false, erro: "Use POST." }, 405);
  const chave = req.headers.get("x-espelho-chave") || "";
  if (!/^[A-Za-z0-9-]{60,120}$/.test(chave)) return json({ ok: false, erro: "Chave ausente." }, 403);
  if (Number(req.headers.get("content-length") || 0) > 6_000_000) return json({ ok: false, erro: "Arquivo grande demais." }, 413);
  const hash = await sha256hex(chave);
  // deno-lint-ignore no-explicit-any
  let c: any;
  try { c = await req.json(); } catch { return json({ ok: false, erro: "Pedido inválido." }, 400); }
  const rpc = async (nome: string, p: Record<string, unknown>) => {
    const r = await admin.rpc(nome, p);
    if (r.error) throw new Error(r.error.message);
    return r.data;
  };
  try {
    if (c.acao === "matricular") return json(await rpc("espelhos_porta_matricular", { p_hash: hash, p_codigo: String(c.codigo || "") }));
    if (c.acao === "lista") return json(await rpc("espelhos_porta_lista", { p_hash: hash, p_limite: 10 }));
    if (c.acao === "concluir") return json(await rpc("espelhos_porta_concluir", { p_hash: hash, p_processo: c.processo_id, p_detalhe: c.detalhe || {} }));
    if (c.acao !== "enviar") return json({ ok: false, erro: "Ação desconhecida." }, 400);

    const item = await rpc("espelhos_porta_item", { p_hash: hash, p_processo: c.processo_id });
    if (!item) return json({ ok: false, erro: "Item fora da fila." }, 409);
    const driveId = String(c.drive_id || "");
    if (!/^[A-Za-z0-9_-]{15,80}$/.test(driveId)) return json({ ok: false, erro: "Arquivo sem identificação." }, 400);
    const bytes = Uint8Array.from(atob(String(c.b64 || "")), (x) => x.charCodeAt(0));
    if (bytes.length < 500 || new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") return json({ ok: true, resultado: "nao_espelho", motivo: "não é PDF" });
    let texto = "";
    try {
      const pdf = await getDocumentProxy(bytes.slice());
      if (pdf.numPages > 40) return json({ ok: true, resultado: "nao_espelho", motivo: "PDF com mais de 40 páginas" });
      texto = String((await extractText(pdf, { mergePages: true })).text || "");
      const corpoTexto = texto.replace(/\s/g, "").length; // imagem com título não conta como lida
      // deno-lint-ignore no-explicit-any
      const titulo = String(((await pdf.getMetadata().catch(() => null)) as any)?.info?.Title || "");
      if (corpoTexto > 80) texto = titulo + "\n" + texto;
    } catch (_e) { return json({ ok: true, resultado: "sem_texto", motivo: "não consegui abrir o PDF" }); }
    const r = conferir(texto, item);
    if (r.resultado !== "ok") return json({ ok: true, ...r });
    const caminho = `${c.processo_id}/espelhos/${driveId}.pdf`;
    const up = await admin.storage.from("documentos-clientes").upload(caminho, bytes, { contentType: "application/pdf", upsert: true });
    if (up.error) throw new Error("envio do arquivo: " + up.error.message);
    const g = await rpc("espelhos_porta_gravar", { p_hash: hash, p_processo: c.processo_id, p_drive: driveId, p_nome: String(c.nome || "Espelho.pdf"), p_caminho: caminho, p_tamanho: bytes.length });
    return json({ ok: true, resultado: "gravado", ...(g as Record<string, unknown>) });
  } catch (e) {
    const m = String((e as Error).message || e);
    return json({ ok: false, erro: m }, /chave|fechada/i.test(m) ? 403 : 500);
  }
});
