// node supabase/functions/datajud-andamentos/testes.mjs  (dados inventados)
import { gravarItens, partesDoItem, ErroBanco, MOV_POR_PARTE } from "./gravacao.js";
let ok = 0, ruim = 0; const t = (n, c) => { c ? ok++ : (ruim++, console.log("FALHOU:", n)); };
const mov = (i, x = "") => ({ grau: "G1", codigo: i, nome: "Juntada " + i + x, data_hora: "2020-01-01T00:00:00Z", complementos: [], orgao: "Vara" });
const item = (num, n, x) => ({ processo_id: "p" + num, numero: num, tribunal: "trf5", encontrado: true, capas: [{ grau: "G1" }], movimentos: Array.from({ length: n }, (_, i) => mov(i, x)) });
const zero = () => ({ consultados: 0, novos: 0 });
const banco = (falha = () => null) => { const ch = []; return { ch, rpc: async (l) => { ch.push(l); const e = falha(l); return e ? { error: { message: e } } : { data: { consultados: l.filter((i) => !i.parcial).length, novos: 0 } }; } }; };
const nada = async () => {}, vivo = async () => true, morto = async () => false;

let b = banco(), tot = zero();
await gravarItens(Array.from({ length: 25 }, (_, i) => item("n" + i, 3)), tot, b.rpc, vivo, nada);
t("25 pequenos em 3 chamadas", b.ch.length === 3 && tot.consultados === 25);

b = banco(); tot = zero(); await gravarItens([item("a", 2), item("g", 4100), item("z", 2)], tot, b.rpc, vivo, nada);
const g = b.ch.flat().filter((i) => i.numero === "g");
t("4.100 em 14 partes", g.length === 14 && g.every((i) => i.movimentos.length <= MOV_POR_PARTE));
t("só a última fecha", g.slice(0, -1).every((i) => i.parcial && !i.capas) && !g.at(-1).parcial && g.at(-1).capas.length === 1);
t("nenhum andamento perdido", new Set(g.flatMap((i) => i.movimentos.map((m) => m.codigo))).size === 4100 && tot.consultados === 3);

b = banco(); await gravarItens([item("gig", 9000, "x".repeat(1500)), item("bom", 1)], zero(), b.rpc, vivo, nada);
const gi = b.ch.flat().find((i) => i.numero === "gig");
t("gigante não vai ao banco", gi.tirar_da_fila === true && !gi.movimentos && /9\.000 andamentos/.test(gi.erro) && Math.max(...b.ch.map((l) => JSON.stringify(l).length)) < 2000);
t("motivo não é passageiro", !/(tenta de novo|\(429\)|demorou demais|não consegui falar com o datajud)/i.test(gi.erro));
t("quem vem depois é gravado", b.ch.flat().some((i) => i.numero === "bom" && !i.erro));

const rep = item("r", 10); rep.movimentos = Array.from({ length: 2000 }, () => rep.movimentos).flat();
t("20 mil repetidos viram 10", partesDoItem(rep).length === 1 && partesDoItem(rep)[0].movimentos.length === 10);

b = banco((l) => l.some((i) => i.numero === "n2" && !i.erro) ? "canceling statement due to statement timeout" : null); tot = zero();
await gravarItens([0, 1, 2, 3].map((i) => item("n" + i, 1)), tot, b.rpc, vivo, nada);
const e2 = b.ch.flat().filter((i) => i.erro);
t("separa só quem falhou", e2.length === 1 && e2[0].numero === "n2" && /8 segundos/.test(e2[0].erro) && tot.consultados === 4);
t("erro de gravação não é passageiro nem culpa o CNJ", !/(tenta de novo|demorou demais|datajud)/i.test(e2[0].erro));

b = banco(() => "fetch failed"); let err = null;
try { await gravarItens([item("a", 700), item("b", 1)], zero(), b.rpc, morto, nada); } catch (e) { err = e; }
t("banco fora: para na 1ª chamada", err instanceof ErroBanco && b.ch.length === 1);

b = banco(); await gravarItens([{ processo_id: "p", numero: "e", erro: "x" }, item("v", 0)], zero(), b.rpc, vivo, nada);
t("erro e vazio passam", b.ch.length === 1 && b.ch[0].length === 2 && b.ch[0][1].capas);
console.log(`${ok} OK, ${ruim} FALHOU`); process.exit(ruim ? 1 : 0);
