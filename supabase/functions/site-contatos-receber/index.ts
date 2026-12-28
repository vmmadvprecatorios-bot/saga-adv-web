// site-contatos-receber (blocos 709 e 710, 26/12/2026, Dr. Victor): porta da aba "Contatos do site" do Marketing.
// Quem chama é SÓ o SERVIDOR do site victormoraisadv.com.br (nunca o navegador do visitante): POST com o envio em JSON
// e os cabeçalhos x-saga-hora e x-saga-assinatura (regras em logica.js). Sem assinatura certa = 401, nada é gravado.
// Grava pela site_contato_receber (só a chave de serviço): um envio ou {envios:[...]} até 50; {"tipo":"ping"} só confere.
// Responde {situacao: ok | ja_recebido | recusado, motivo} por envio. Recusas da porta vão para site_porta_recusas (sem IP);
// 30 assinaturas erradas em 1 h fecham a porta por 15 min e avisam o administrador. Sem CORS: não é chamada pela tela.
// Publicar com verify_jwt FALSE (o site não tem login do SAGA; quem protege é a assinatura) com index.ts + logica.js.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { horaOk, assinaturaOk, lerEnvios, limparEnvio } from "./logica.js";

const URL_SB = Deno.env.get("SUPABASE_URL")!;
const SERVICO = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json; charset=utf-8" } });

let cacheSeg: { em: number; v: string | null } | null = null;
async function segredo(sb: ReturnType<typeof createClient>): Promise<string | null> {
  if (cacheSeg && Date.now() - cacheSeg.em < 60_000) return cacheSeg.v;
  const r = await sb.rpc("site_segredo");
  if (r.error) throw new Error("Não consegui ler a chave do cofre: " + r.error.message);
  cacheSeg = { em: Date.now(), v: (r.data as string) || null };
  return cacheSeg.v;
}

async function recusa(sb: ReturnType<typeof createClient>, codigo: string, motivo: string, status: number, idEnvio: string | null = null) {
  try { await sb.rpc("site_porta_recusa", { p_codigo: codigo, p_motivo: motivo, p_id_envio: idEnvio }); } catch (_) { /* não derruba a resposta */ }
  return json({ ok: false, situacao: "recusado", codigo, motivo }, status);
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ ok: false, motivo: "Use POST (porta dos Contatos do site do SAGA)." }, 405);
  const sb = createClient(URL_SB, SERVICO, { auth: { persistSession: false } });
  const cru = await req.text();

  const porta = await sb.rpc("site_porta_aberta");
  if (porta.error) return json({ ok: false, codigo: "BANCO", motivo: "SAGA fora do ar: " + porta.error.message }, 503);
  if (porta.data && porta.data.aberta === false) return json({ ok: false, codigo: "FECHADA", motivo: porta.data.motivo }, 503);

  const hora = req.headers.get("x-saga-hora") || "";
  const h = horaOk(hora, Date.now());
  if (!h.ok) return recusa(sb, "HORA", h.motivo, 401);

  let seg: string | null;
  try { seg = await segredo(sb); } catch (e) { return json({ ok: false, codigo: "BANCO", motivo: String((e as Error).message) }, 503); }
  if (!seg) return recusa(sb, "SEM_SEGREDO", "A chave do site ainda não foi gerada no SAGA (Marketing > Contatos do site > Configurar)", 503);
  if (!(await assinaturaOk(seg, hora, cru, req.headers.get("x-saga-assinatura"), crypto.subtle))) {
    cacheSeg = null; // chave pode ter acabado de mudar
    return recusa(sb, "ASSINATURA", "Assinatura não confere: a chave do site está errada ou o corpo foi mudado no caminho", 401);
  }

  const lido = lerEnvios(cru);
  if (lido.erro) return recusa(sb, "CORPO", lido.erro, 400);

  const resultados: Record<string, unknown>[] = [];
  for (const e of lido.envios) {
    const id = typeof e.id_envio === "string" ? e.id_envio.slice(0, 120) : null;
    if (String(e.tipo || "").toLowerCase() === "ping") { resultados.push({ id_envio: id, situacao: "ok", ping: true }); continue; }
    const r = await sb.rpc("site_contato_receber", { p: limparEnvio(e) });
    if (r.error) { resultados.push({ id_envio: id, situacao: "erro", motivo: "Erro ao gravar no SAGA: " + r.error.message }); continue; }
    const d = (r.data || {}) as Record<string, unknown>;
    resultados.push({ id_envio: id, situacao: d.situacao, motivo: d.motivo || undefined });
  }
  const algumErro = resultados.some(r => r.situacao === "erro");
  if (lido.um) return json(Object.assign({ ok: !algumErro }, resultados[0]), algumErro ? 500 : 200);
  return json({ ok: !algumErro, resultados }, algumErro ? 500 : 200);
});
