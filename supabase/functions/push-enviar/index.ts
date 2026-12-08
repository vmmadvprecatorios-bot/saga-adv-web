// push-enviar (bloco 590, 08/12/2026, Dr. Victor: SAGA como aplicativo, com notificações mesmo com o SAGA fechado).
// Só o BANCO chama (gatilho do sino e agendador push-enviar, com x-saga-chave = saga_chave_rotina()); a tela nunca chama.
// acao "enviar" (padrão): pega a fila (push_fila_pegar), cifra e manda cada aviso ao serviço de push do aparelho
//   (Apple, Google, Mozilla, Microsoft) e devolve o resultado (push_fila_resultado: 404/410 desativa a assinatura).
// acao "gerar_chaves": cria o par VAPID UMA vez; a privada vai direto para o cofre (push_vapid_guardar) e nunca
//   aparece na resposta, no registro nem no repositório; a pública fica em push_config.
// Publicar com verify_jwt true (index.ts + webpush.js). Erros voltam com o motivo em português.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { enviarPush, gerarChavesVapid } from "./webpush.js";

const URL_SB = Deno.env.get("SUPABASE_URL")!;
const SERVICO = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ASSUNTO = "https://vmmadvprecatorios-bot.github.io/saga-adv-web/";
const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json; charset=utf-8" } });

async function rotinaAutorizada(req: Request, sb: ReturnType<typeof createClient>): Promise<boolean> {
  const veio = req.headers.get("x-saga-chave") || "";
  if (veio.length < 16) return false;
  const ch = await sb.rpc("saga_chave_rotina");
  const certa = typeof ch.data === "string" ? ch.data : "";
  if (!certa || certa.length !== veio.length) return false;
  let dif = 0;
  for (let i = 0; i < certa.length; i++) dif |= certa.charCodeAt(i) ^ veio.charCodeAt(i);
  return dif === 0;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ ok: false, erro: "Use POST." }, 405);
  const sb = createClient(URL_SB, SERVICO, { auth: { persistSession: false } });
  if (!(await rotinaAutorizada(req, sb))) return json({ ok: false, erro: "Sem autorização: só o banco do SAGA chama esta função (código 401)." }, 401);
  let corpo: Record<string, unknown> = {};
  try { corpo = await req.json(); } catch { corpo = {}; }

  if (corpo.acao === "gerar_chaves") {
    const ja = await sb.rpc("push_vapid_situacao");
    if (ja.error) return json({ ok: false, erro: "Não consegui ler a situação das chaves: " + ja.error.message }, 500);
    if (ja.data && ja.data.tem_privada) return json({ ok: true, ja_existiam: true, publica: ja.data.publica });
    const par = await gerarChavesVapid();
    const g = await sb.rpc("push_vapid_guardar", { p_publica: par.publica, p_privada: JSON.stringify(par.privadaJwk) });
    if (g.error) return json({ ok: false, erro: "Não consegui guardar as chaves no cofre: " + g.error.message }, 500);
    return json({ ok: true, publica: par.publica });
  }

  // enviar: lotes de até 50, por até ~20 s
  const ch = await sb.rpc("push_vapid_privada");
  if (ch.error || !ch.data || !ch.data.privada) {
    return json({ ok: false, erro: "Chaves do push ainda não criadas ou cofre sem a chave (" + (ch.error?.message || "sem chave") + ")." }, 500);
  }
  let privadaJwk: JsonWebKey;
  try { privadaJwk = JSON.parse(ch.data.privada); } catch { return json({ ok: false, erro: "Chave do cofre com formato errado." }, 500); }
  const vapid = { publica: String(ch.data.publica), privadaJwk, assunto: ASSUNTO };
  const inicio = Date.now();
  let enviados = 0, falhas = 0, rodadas = 0;
  while (Date.now() - inicio < 20000 && rodadas < 20) {
    rodadas++;
    const f = await sb.rpc("push_fila_pegar", { p_limite: 50 });
    if (f.error) return json({ ok: false, erro: "Não consegui ler a fila: " + f.error.message, enviados, falhas }, 500);
    const itens = (f.data || []) as Array<Record<string, any>>;
    if (!itens.length) break;
    const resultados: Array<Record<string, unknown>> = [];
    for (let i = 0; i < itens.length; i += 10) {
      await Promise.all(itens.slice(i, i + 10).map(async (it) => {
        const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 10000);
        try {
          const r = await enviarPush({ endpoint: it.endpoint, p256dh: it.p256dh, auth: it.auth },
            { titulo: it.titulo, corpo: it.corpo, url: it.url, tag: it.tag, aviso: it.notificacao_id },
            vapid, { signal: ctl.signal, urgencia: it.urgencia || "normal" });
          if (r.ok) enviados++; else falhas++;
          resultados.push({ id: it.id, ok: r.ok, status: r.status, erro: r.ok ? null : (r.erro || "sem detalhe") });
        } catch (e) {
          falhas++;
          const msg = (e as Error)?.name === "AbortError" ? "O serviço de push demorou mais de 10 s" : String((e as Error)?.message || e);
          resultados.push({ id: it.id, ok: false, status: 0, erro: msg.slice(0, 300) });
        } finally { clearTimeout(t); }
      }));
    }
    const g = await sb.rpc("push_fila_resultado", { p_itens: resultados });
    if (g.error) return json({ ok: false, erro: "Não consegui gravar o resultado: " + g.error.message, enviados, falhas }, 500);
  }
  return json({ ok: true, enviados, falhas });
});
