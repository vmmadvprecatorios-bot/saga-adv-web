// Desligada em 28/12/2026: a busca dos espelhos terminou. O administrador pode apagar esta função no painel do Supabase.
Deno.serve(() => new Response(JSON.stringify({ ok: false, erro: "desligada" }), { status: 410, headers: { "content-type": "application/json; charset=utf-8" } }));
