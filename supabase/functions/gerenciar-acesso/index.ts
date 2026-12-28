// ================================================================
// EDGE FUNCTION: gerenciar-acesso
// ================================================================
// Chamada pela tela de Colaboradores. Somente o administrador ativo.
// Publicar com verify_jwt true. (09/12/2026: código trazido do servidor para o repositório;
// CORS só para o site do SAGA, antes "*".)
//
// Acoes (corpo JSON: { usuario_id, acao }):
//   desligar     -> usuarios.ativo = false e bloqueia o login (ban)
//   reativar     -> usuarios.ativo = true e desbloqueia o login
//   excluir      -> apaga o login (auth.users) de vez e libera o e-mail;
//                   o cadastro em "usuarios" fica, inativo e sem login,
//                   para o nome continuar no historico (processos,
//                   comentarios, tarefas, ponto).
// Administradores nunca podem ser desligados ou excluidos por aqui.
// Toda acao fica registrada em log_auditoria.
// ================================================================

import { createClient } from "jsr:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "https://vmmadvprecatorios-bot.github.io" /* 09/12/2026: só o site do SAGA (antes "*") */,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function resposta(status: number, corpo: Record<string, unknown>) {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });
}

const BLOQUEIO_PERMANENTE = "876000h"; // ~100 anos

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return resposta(405, { erro: "Método não permitido." });

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
  const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  // 1. Quem esta chamando? Precisa ser administrador ativo.
  const authHeader = req.headers.get("Authorization") ?? "";
  const clienteUsuario = createClient(SUPABASE_URL, ANON_KEY, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: sessao } = await clienteUsuario.auth.getUser();
  if (!sessao?.user) return resposta(401, { erro: "Sessão inválida. Faça login novamente." });

  const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: quem } = await admin
    .from("usuarios")
    .select("id, ativo, eh_administrador")
    .eq("auth_user_id", sessao.user.id)
    .maybeSingle();
  if (!quem || !quem.ativo || !quem.eh_administrador) {
    return resposta(403, { erro: "Somente o administrador pode alterar o acesso de colaboradores." });
  }

  // 2. Pedido
  let usuarioId = "";
  let acao = "";
  try {
    const corpo = await req.json();
    usuarioId = corpo?.usuario_id ?? "";
    acao = corpo?.acao ?? "";
  } catch (_) { /* corpo invalido */ }
  if (!usuarioId || !["desligar", "reativar", "excluir"].includes(acao)) {
    return resposta(400, { erro: "Pedido inválido." });
  }
  if (usuarioId === quem.id) {
    return resposta(409, { erro: "Você não pode alterar o seu próprio acesso." });
  }

  const { data: alvo } = await admin
    .from("usuarios")
    .select("id, nome_completo, email, ativo, auth_user_id, eh_administrador")
    .eq("id", usuarioId)
    .maybeSingle();
  if (!alvo) return resposta(404, { erro: "Colaborador não encontrado." });
  if (alvo.eh_administrador) {
    return resposta(403, { erro: "O acesso de um administrador não pode ser desligado nem excluído por aqui." });
  }

  const auditar = (campo: string, acaoLog: string, antes: string, depois: string) =>
    admin.from("log_auditoria").insert({
      usuario_id: quem.id,
      processo_id: null,
      tabela: "usuarios",
      registro_id: alvo.id,
      campo,
      acao: acaoLog,
      valor_anterior: antes,
      valor_novo: depois,
    });

  // 3. Executa
  if (acao === "desligar" || acao === "reativar") {
    const ativar = acao === "reativar";
    if (alvo.auth_user_id) {
      const { error } = await admin.auth.admin.updateUserById(alvo.auth_user_id, {
        ban_duration: ativar ? "none" : BLOQUEIO_PERMANENTE,
      });
      if (error) return resposta(502, { erro: "Não foi possível alterar o login: " + error.message });
    }
    const { error: erroAtivo } = await admin.from("usuarios").update({ ativo: ativar }).eq("id", alvo.id);
    if (erroAtivo) return resposta(500, { erro: "Não foi possível alterar o cadastro: " + erroAtivo.message });
    await auditar("acesso", "edicao", alvo.ativo ? "ativo" : "inativo", ativar ? "ativo" : "inativo (login bloqueado)");
    return resposta(200, {
      ok: true,
      mensagem: ativar
        ? `${alvo.nome_completo} foi reativado(a) e pode entrar no sistema novamente.`
        : `${alvo.nome_completo} foi desligado(a). O acesso foi bloqueado.`,
    });
  }

  // acao === "excluir": apaga o login de vez (28/12/2026, bloco 725).
  // 1º desliga o cadastro (assim a guarda das sessões do conector não segura
  // a sessão de quem está saindo); 2º apaga o login: a ligação usuarios.auth_user_id
  // é ON DELETE SET NULL (antes era CASCADE e tentava apagar o cadastro inteiro,
  // o que o banco recusava pelas conversas, tarefas etc.: "Database error deleting user").
  // O cadastro em "usuarios" fica, com o nome, para o histórico.
  if (alvo.ativo) {
    const { error: erroDesl } = await admin.from("usuarios").update({ ativo: false }).eq("id", alvo.id);
    if (erroDesl) return resposta(500, { erro: "Não foi possível desligar o cadastro antes de excluir o login: " + erroDesl.message });
  }
  if (alvo.auth_user_id) {
    const { error } = await admin.auth.admin.deleteUser(alvo.auth_user_id);
    if (error && !/not.*found/i.test(error.message || "")) {
      if (alvo.ativo) await admin.from("usuarios").update({ ativo: true }).eq("id", alvo.id);
      return resposta(502, {
        erro: "Não foi possível excluir o login (o banco recusou: " + error.message +
          "). Nada foi mudado; avise o suporte do SAGA com esta mensagem.",
      });
    }
  }
  const { error: erroCad } = await admin
    .from("usuarios")
    .update({ ativo: false, auth_user_id: null })
    .eq("id", alvo.id);
  if (erroCad) return resposta(500, { erro: "O login foi excluído, mas o cadastro não foi atualizado: " + erroCad.message });
  await auditar("login", "exclusao", alvo.email ?? "", "login excluido");
  return resposta(200, {
    ok: true,
    mensagem: `O acesso de ${alvo.nome_completo} foi excluído definitivamente. O nome continua no histórico do sistema.`,
  });
});
