// Bloco 732 (29/12/2026): o leitor de Word da TELA (saga_modelos_editor.js: paragrafos + blocosDoWord) roda também aqui,
// sem cópia. O arquivo da tela põe o próprio estilo no <head> ao carregar; aqui não há página, então durante o
// carregamento dele damos um "document" de mentira que só aceita e ignora isso. dom_depois.js tira tudo em seguida.
const G = globalThis;
if (typeof G.window === "undefined") { G.window = G; G.__sagaSemWindow = true; }
if (typeof G.document === "undefined") {
  const nada = () => ({ style: {}, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, addEventListener() {}, appendChild() {}, querySelector() { return null; }, querySelectorAll() { return []; } });
  G.document = { createElement: nada, getElementById() { return null; }, head: nada(), body: nada(), documentElement: nada() };
  G.__sagaSemDocument = true;
}
