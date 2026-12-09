// whatsapp-ponte (bloco 596, 09/12/2026, Dr. Victor): porta do COMPUTADOR DO ESCRITÓRIO do painel "WhatsApp da equipe".
// Quem chama é o programa "Ponte do WhatsApp do SAGA" (pasta ponte-whatsapp/ do repositório), rodando num computador
// do escritório que lê os números de trabalho pelo QR Code. A ponte só MANDA (nada é aberto na internet do escritório).
// Proteção: cabeçalho x-saga-ponte com a CHAVE do computador (gerada na tela, mostrada uma vez); aqui só se calcula o
// sha256 e o banco compara com o HASH guardado (a chave nunca fica no banco nem no repositório).
//   POST {acao:'numeros', maquina, versao, erro?}            -> lista dos números da porta do computador + pedidos do SAGA
//   POST {acao:'estado', numero, estado, qr?, detalhe?, telefone_lido?, pedido_feito?}
//   POST {acao:'lote', itens:[...]}                          -> mesma whatsapp_receber da porta oficial
//   POST {acao:'midia_lugar', msg_id, ext, mime}             -> link assinado para a ponte subir a mídia direto no lugar PRIVADO
//   POST {acao:'midia_ok', msg_id, caminho?, tamanho?, erro?}
// NADA é enviado a cliente por aqui. Publicar com verify_jwt FALSE (a ponte não tem login do SAGA; quem protege é a chave).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const URL_SB = Deno.env.get("SUPABASE_URL")!;
const SERVICO = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const LIMITE_CORPO = 2_000_000;
const EXT_OK = /^[a-z0-9]{1,5}$/;

const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json; charset=utf-8" } });

async function sha256(t: string) {
  const b = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)));
  return Array.from(b).map((x) => x.toString(16).padStart(2, "0")).join("");
}

// erro de chave: espera um pouco antes de responder (atrapalha quem tenta adivinhar)
const recusar = async (motivo: string) => { await new Promise((r) => setTimeout(r, 800)); return json({ ok: false, motivo }, 401); };

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ ok: false, motivo: "Use POST" }, 405);
  const chave = req.headers.get("x-saga-ponte") || "";
  if (!/^sagaponte_[0-9a-f]{64}$/.test(chave)) return recusar("chave");
  const cru = await req.text();
  if (cru.length > LIMITE_CORPO) return json({ ok: false, motivo: "corpo grande demais (mande em lotes menores)" }, 413);
  let c: Record<string, any>;
  try { c = JSON.parse(cru); } catch (_) { return json({ ok: false, motivo: "JSON inválido" }, 400); }

  const sb = createClient(URL_SB, SERVICO, { auth: { persistSession: false } });
  const h = await sha256(chave);
  const rpc = async (nome: string, args: Record<string, unknown>) => {
    const r = await sb.rpc(nome, { p_hash: h, ...args });
    if (r.error) throw new Error(nome + ": " + r.error.message);
    return r.data as Record<string, any>;
  };

  try {
    switch (c.acao) {
      case "numeros": {
        const d = await rpc("whatsapp_ponte_numeros", { p_maquina: String(c.maquina || "").slice(0, 80), p_versao: String(c.versao || "").slice(0, 40), p_erro: c.erro ? String(c.erro).slice(0, 300) : null });
        return d.ok ? json(d) : recusar(d.motivo);
      }
      case "estado": {
        const d = await rpc("whatsapp_ponte_estado", {
          p_numero: c.numero, p_estado: c.estado, p_qr: c.qr ?? null, p_detalhe: c.detalhe ? String(c.detalhe).slice(0, 300) : null,
          p_telefone_lido: c.telefone_lido ?? null, p_pedido_feito: !!c.pedido_feito,
        });
        return d.ok ? json(d) : (d.motivo === "chave" ? recusar("chave") : json(d, 400));
      }
      case "lote": {
        if (!Array.isArray(c.itens) || c.itens.length > 300) return json({ ok: false, motivo: "itens: lista de até 300" }, 400);
        const d = await rpc("whatsapp_ponte_lote", { p_lote: c.itens });
        if (d.motivo === "chave") return recusar("chave");
        return json(d, d.ok === false && d.motivo === "numero" ? 400 : 200);
      }
      case "midia_lugar": {
        const ext = String(c.ext || "bin").toLowerCase();
        if (!EXT_OK.test(ext)) return json({ ok: false, motivo: "extensão" }, 400);
        const d = await rpc("whatsapp_ponte_midia_lugar", { p_msg_id: String(c.msg_id || "") });
        if (!d.ok) return d.motivo === "chave" ? recusar("chave") : json(d, d.motivo === "ja_guardada" ? 200 : 400);
        const caminho = `${d.pasta}/${String(c.msg_id).replace(/[^\w.-]/g, "_").slice(0, 120)}.${ext}`;
        const u = await sb.storage.from("whatsapp-midias").createSignedUploadUrl(caminho);
        if (u.error) throw new Error("link para subir a mídia: " + u.error.message);
        return json({ ok: true, caminho, url: u.data.signedUrl });
      }
      case "midia_ok": {
        const caminho = c.caminho ? String(c.caminho) : null;
        if (caminho && !/^[\w-]+\/\d{4}-\d{2}\/[\w.-]+$/.test(caminho)) return json({ ok: false, motivo: "caminho" }, 400);
        const d = await rpc("whatsapp_ponte_midia_ok", { p_msg_id: String(c.msg_id || ""), p_caminho: caminho, p_tamanho: caminho ? Number(c.tamanho) || null : null, p_erro: c.erro ? String(c.erro).slice(0, 200) : null });
        return d.ok ? json(d) : (d.motivo === "chave" ? recusar("chave") : json(d, 400));
      }
      default:
        return json({ ok: false, motivo: "acao desconhecida" }, 400);
    }
  } catch (e) {
    const motivo = String((e as Error).message || e).slice(0, 300);
    try { await sb.rpc("whatsapp_evento", { p_tipo: "erro", p_ok: false, p_detalhe: "Computador do escritório: " + motivo, p_phone_number_id: null }); } catch (_) { /* segue */ }
    return json({ ok: false, motivo }, 500);
  }
});
