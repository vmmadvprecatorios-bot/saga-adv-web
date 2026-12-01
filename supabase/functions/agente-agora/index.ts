// agente-agora (bloco 487, 01/12/2026, Dr. Victor): botão "Analisar agora" da tela Autos para baixar (e o "Mandar ajustar"
// da análise dos autos em Para aprovar). Confere o login e a permissão pelo banco (agente_chamada_registrar: só quem aprova
// as agentes, limite por dia, nada repetido em 10 min), lê o endereço e a chave do gatilho no cofre (só a chave de serviço)
// e dispara a tarefa agendada da Luísa pelo gatilho de API do Claude, com o código da chamada no texto.
// Publicar com verify_jwt true. Erros voltam sempre com o motivo em português (regra "erros sempre à vista").
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const URL_SB = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICO = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ORIGENS = ["https://vmmadvprecatorios-bot.github.io", "https://saga-adv-web.vercel.app"];

function cors(req: Request) {
  const o = req.headers.get("origin") || "";
  return {
    "Access-Control-Allow-Origin": ORIGENS.includes(o) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o) ? o : ORIGENS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}
const resp = (req: Request, corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...cors(req), "Content-Type": "application/json; charset=utf-8" } });
const ehUuid = (v: unknown) => typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return resp(req, { ok: false, erro: "Use POST." }, 405);
  let corpo: Record<string, unknown> = {};
  try { corpo = await req.json(); } catch { return resp(req, { ok: false, erro: "Pedido sem JSON." }, 400); }
  const envio = corpo.envio_id, motivo = corpo.motivo === "ajustar" ? "ajustar" : "analisar", entrega = corpo.entrega_id ?? null;
  if (!ehUuid(envio)) return resp(req, { ok: false, erro: "Diga quais autos (envio_id)." }, 400);
  if (entrega !== null && !ehUuid(entrega)) return resp(req, { ok: false, erro: "entrega_id inválido." }, 400);

  // 1. como a pessoa: o banco confere permissão, limite e repetição
  const sbPessoa = createClient(URL_SB, ANON, { global: { headers: { Authorization: req.headers.get("Authorization") || "" } }, auth: { persistSession: false } });
  const reg = await sbPessoa.rpc("agente_chamada_registrar", { p_envio: envio, p_motivo: motivo, p_entrega: entrega });
  if (reg.error) return resp(req, { ok: false, erro: reg.error.message, codigo: reg.error.code || null }, 400);
  const chamada = (reg.data as { id: string; texto: string });

  // 2. endereço e chave do gatilho (só a chave de serviço lê)
  const sbServ = createClient(URL_SB, SERVICO, { auth: { persistSession: false } });
  const fim = async (ok: boolean, sessao: string | null, erro: string | null) => {
    await sbServ.rpc("agente_chamada_resultado", { p_id: chamada.id, p_ok: ok, p_sessao: sessao, p_erro: erro });
  };
  const seg = await sbServ.rpc("agente_agora_segredo");
  const s = (seg.data || {}) as { fire_url?: string; token?: string };
  if (seg.error || !s.fire_url || !s.token) {
    const m = "Não achei o endereço ou a chave do gatilho no cofre" + (seg.error ? ` (${seg.error.message})` : "") + ": o administrador precisa configurar o \"Analisar agora\".";
    await fim(false, null, m);
    return resp(req, { ok: false, erro: m }, 500);
  }
  // 3. dispara a tarefa da Luísa
  try {
    const r = await fetch(s.fire_url, {
      method: "POST",
      headers: { "Authorization": `Bearer ${s.token}`, "anthropic-beta": "experimental-cc-routine-2026-04-01", "anthropic-version": "2023-06-01", "Content-Type": "application/json" },
      body: JSON.stringify({ text: chamada.texto }),
      signal: AbortSignal.timeout(25000),
    });
    const txt = await r.text();
    let j: Record<string, unknown> = {};
    try { j = JSON.parse(txt); } catch { /* resposta sem JSON */ }
    if (!r.ok) {
      const det = (j?.error as Record<string, unknown>)?.message || txt.slice(0, 200);
      const motivoErro = r.status === 401 || r.status === 403 ? "a chave do gatilho foi recusada (gere outra na tela da tarefa e cole no SAGA)"
        : r.status === 429 ? "limite de disparos do Claude por hora atingido (tente em alguns minutos)"
        : r.status === 404 ? "a tarefa da Luísa não foi achada (confira o endereço do gatilho)"
        : "o Claude recusou o disparo";
      const m = `Erro ${r.status}: ${motivoErro}. Detalhe: ${String(det).slice(0, 200)}`;
      await fim(false, null, m);
      return resp(req, { ok: false, erro: m }, 502);
    }
    const sessao = typeof j.claude_code_session_url === "string" ? j.claude_code_session_url : null;
    await fim(true, sessao, null);
    return resp(req, { ok: true, chamada: chamada.id, sessao });
  } catch (e) {
    const m = "Não consegui falar com o Claude (" + (e instanceof Error ? e.message : String(e)).slice(0, 160) + "). Tente de novo em alguns minutos.";
    await fim(false, null, m);
    return resp(req, { ok: false, erro: m }, 502);
  }
});
