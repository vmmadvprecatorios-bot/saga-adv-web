// consulta-lemit (28/12/2026, Dr. Victor aprovou o plano "Captação automática"): consulta por CPF na API da Lemit.
// Só o BANCO chama (agendador e botões do administrador, com x-saga-chave = saga_chave_rotina()); a tela nunca chama.
// acao "saldo": confere a ligação e lê o saldo (não gasta consulta). acao "rodar": pega os pedidos de busca, consulta e grava.
// A chave da Lemit fica SÓ no cofre do banco; o CPF e o conteúdo da consulta nunca vão para o registro da função.
// Publicar com verify_jwt true (index.ts + logica.js).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { classificar, converter, mensagemErro } from "./logica.js";

const URL_SB = Deno.env.get("SUPABASE_URL")!;
const SERVICO = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const API = "https://api.lemit.com.br/api";
const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json; charset=utf-8" } });

async function autorizada(req: Request, sb: ReturnType<typeof createClient>): Promise<boolean> {
  const veio = req.headers.get("x-saga-chave") || "";
  if (veio.length < 16) return false;
  const ch = await sb.rpc("saga_chave_rotina");
  const certa = typeof ch.data === "string" ? ch.data : "";
  if (!certa || certa.length !== veio.length) return false;
  let dif = 0;
  for (let i = 0; i < certa.length; i++) dif |= certa.charCodeAt(i) ^ veio.charCodeAt(i);
  return dif === 0;
}

async function chamar(caminho: string, chave: string, dados: unknown): Promise<{ status: number; corpo: any }> {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 25000);
  try {
    const r = await fetch(API + caminho, { method: "POST", signal: ctl.signal,
      headers: { "Authorization": "Bearer " + chave, "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(dados) });
    const txt = await r.text();
    let corpo: any = null;
    try { corpo = JSON.parse(txt); } catch { corpo = { error: /cloudflare/i.test(txt) ? "Attention required! Cloudflare" : "resposta que não é JSON" }; }
    // resposta 200 que não é JSON não pode passar por "acesso negado"
    if (r.status === 200 && corpo?.error === "resposta que não é JSON") corpo = null;
    return { status: r.status, corpo };
  } catch (e) {
    return { status: 0, corpo: { error: (e as Error)?.name === "AbortError" ? "demorou mais de 25 segundos" : "sem ligação com a Lemit" } };
  } finally { clearTimeout(t); }
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ ok: false, erro: "Use POST." }, 405);
  const sb = createClient(URL_SB, SERVICO, { auth: { persistSession: false } });
  if (!(await autorizada(req, sb))) return json({ ok: false, erro: "Sem autorização: só o banco do SAGA chama esta função (código 401)." }, 401);
  let c: Record<string, unknown> = {};
  try { c = await req.json(); } catch { c = {}; }

  const ch = await sb.rpc("consulta_auto_chave");
  if (ch.error || !ch.data) return json({ ok: false, erro: "A chave da Lemit ainda não foi guardada." }, 409);
  const chave = String(ch.data);

  const lerSaldo = async (consultas = 0) => {
    const r = await chamar("/v1/saldo", chave, {});
    const ok = r.status === 200 && r.corpo && !r.corpo.error && r.corpo.saldo != null;
    const msg = ok ? null : (r.status === 200 && r.corpo && !r.corpo.error ? "A Lemit respondeu sem o saldo" : classificar(r.status, r.corpo).msg || mensagemErro(r.corpo, r.status));
    const g = await sb.rpc("consulta_auto_saldo", { p_ok: ok, p_saldo: ok ? Number(r.corpo.saldo) : null, p_consumo: ok ? Number(r.corpo.consumo ?? 0) : null, p_msg: msg, p_consultas: consultas });
    if (g.error) return { ok: false, erro: "Não consegui gravar o saldo: " + g.error.message };
    return { ok, erro: msg };
  };
  if (c.acao === "saldo") return json(await lerSaldo());

  const teste = c.teste === true;
  const f = await sb.rpc("consulta_auto_reservar", { p_limite: Math.max(1, Math.min(10, Number(c.limite) || 10)), p_teste: teste });
  if (f.error) return json({ ok: false, erro: "Não consegui ler a fila: " + f.error.message }, 500);
  const itens = (f.data || []) as Array<{ log_id: string; cpf: string }>;
  // saldo antes e depois: mostra ao Dr. Victor quanto custa cada consulta
  if (itens.length) await lerSaldo();
  const inicio = Date.now(); let feitos = 0, falhas = 0, parou: string | null = null;
  for (const it of itens) {
    // parou ou o tempo está acabando: devolve a reserva sem consultar (não gasta)
    if (parou || Date.now() - inicio > 100000) { await sb.rpc("consulta_auto_soltar", { p_log: it.log_id }); continue; }
    const r = await chamar("/v2/consulta/pessoa", chave, { documento: it.cpf });
    const k = classificar(r.status, r.corpo);
    const dados = k.r === "ok" ? converter(r.corpo) : null;
    const g = await sb.rpc("consulta_auto_receber", { p_log: it.log_id, p_resultado: k.r, p_codigo: r.status, p_msg: k.msg || null, p_dados: dados });
    if (g.error) {
      falhas++;
      // a consulta foi paga e não gravou: para a rodada, para não gastar outras com o mesmo erro
      parou = "Não consegui gravar o resultado: " + g.error.message;
      await sb.rpc("consulta_auto_falhou", { p_log: it.log_id, p_msg: parou });
    } else { feitos++; if (k.r === "parar" || k.r === "parar_hoje") parou = k.msg; }
  }
  if (itens.length) await lerSaldo(feitos);
  const fim = await sb.rpc("consulta_auto_fechar", { p_logs: itens.map((i) => i.log_id), p_erro: parou });
  return json({ ok: !parou && !fim.error, pegos: itens.length, feitos, falhas, erro: parou || fim.error?.message || null });
});
