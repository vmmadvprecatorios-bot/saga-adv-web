// Bloco 732: guarda o leitor de Word da tela e tira o "window"/"document" de mentira (ver dom_antes.js).
const G = globalThis;
G.SagaLeitorWordModelo = G.SagaModelosEditor && G.SagaModelosEditor._interno ? G.SagaModelosEditor._interno : null;
if (G.__sagaSemDocument) { delete G.document; delete G.__sagaSemDocument; }
if (G.__sagaSemWindow) { delete G.window; delete G.__sagaSemWindow; }
