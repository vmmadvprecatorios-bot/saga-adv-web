// Confere se o PDF é o espelho do tribunal DAQUELE processo (sem banco e sem rede: testado em testes.mjs).
export const digitos = (t) => String(t == null ? "" : t).replace(/\D/g, "");
export const norm = (t) => String(t == null ? "" : t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const CNJ = "\\d{7}\\s*-\\s*\\d{2}\\s*\\.\\s*\\d{4}\\s*\\.\\s*\\d\\s*\\.\\s*\\d{2}\\s*\\.\\s*\\d{4}";

// Número(s) DO PRÓPRIO espelho: nunca o do processo de origem, que aparece no mesmo papel.
export function numerosDoEspelho(texto) {
  const t = String(texto || "").replace(/\\/g, "");
  const s = new Set();
  const m5 = new RegExp("PROCESSO\\s*N\\S{0,2}\\s*:?\\s*(" + CNJ + ")", "i").exec(t);
  if (m5) s.add(digitos(m5[1]));
  for (const m of t.matchAll(/[?&]proc=(\d{13,20})(?!\d)/gi)) s.add(m[1].padStart(20, "0"));
  return [...s];
}

export function nomeBate(nome, texto) {
  const palavras = norm(nome).split(" ").filter((p) => p.length > 2 && !["dos", "das"].includes(p));
  if (palavras.length < 2) return false;
  // o nome inteiro em sequência (o papel pode trazer ou não "da", "de", "do")
  const t = " " + norm(texto).split(" ").filter((p) => p.length > 2 && !["dos", "das"].includes(p)).join(" ") + " ";
  if (t.includes(" " + palavras.join(" ") + " ")) return true;
  // TRF-1: o navegador corta o endereço impresso no alto e no pé da folha ("nome=MARIA DA SIL…"): vale o começo do nome (12 letras ou mais)
  for (const m of String(texto).matchAll(/[?&]nome=([^&\n…]{3,80})(…|\.\.\.)/gi)) {
    const pedaco = norm(decodificar(m[1]));
    if (pedaco.length >= 12 && pedaco.includes(" ") && norm(nome).startsWith(pedaco)) return true;
  }
  return false;
}
function decodificar(t) { try { return decodeURIComponent(t.replace(/\+/g, " ").replace(/%[0-9a-f]?$/i, "")); } catch { return t; } }

export function conferir(texto, { numero, nome }) {
  const t = String(texto || "");
  if (norm(t).length < 80) return { resultado: "sem_texto", motivo: "o PDF é uma imagem: não dá para ler o número" };
  const n = norm(t);
  if (/\blemit\b|data solution|date solution/.test(n)) return { resultado: "nao_espelho", motivo: "é consulta de busca de pessoas" };
  if (!/tribunal regional federal|consultaprocessual|resultado consulta processual|\breqte\b/.test(n)) return { resultado: "nao_espelho", motivo: "não parece espelho de tribunal" };
  const achados = numerosDoEspelho(t);
  if (!achados.length) return { resultado: "sem_numero", motivo: "não achei o número do processo no papel" };
  const alvo = digitos(numero);
  if (alvo.length !== 20 || !achados.includes(alvo)) return { resultado: "numero_diferente", motivo: "o espelho é de outro número", achados };
  if (!nomeBate(nome, t)) return { resultado: "nome_diferente", motivo: "o número é o mesmo, mas o nome do cliente não aparece", achados };
  return { resultado: "ok", achados };
}
