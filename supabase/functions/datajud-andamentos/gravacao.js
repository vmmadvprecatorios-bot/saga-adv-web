// Gravação dos andamentos em PARTES PEQUENAS (28/12/2026, bloco 726).
// Motivo: na madrugada de 28/12 uma resposta do DataJud de 19 MB foi mandada ao banco numa chamada só, repetida a cada
// rodada, e o banco reiniciou duas vezes. Regras daqui: (1) movimento repetido sai antes; (2) cada chamada leva poucos
// andamentos; (3) resposta grande demais não vai para o banco: o número sai da fila com o motivo; (4) um número que
// falha não derruba os outros nem repete o lote; (5) se o banco parou de responder, a rodada para na hora.
export const MOV_POR_PARTE = 300;          // andamentos por chamada à datajud_receber
export const ITENS_POR_PARTE = 10;         // números por chamada
export const BYTES_POR_PARTE = 400_000;    // tamanho de cada chamada
export const MAX_MOVIMENTOS = 8000;        // o maior processo gravado até hoje tem pouco mais de 4 mil
export const MAX_BYTES = 6_000_000;

export class ErroBanco extends Error {}

export function semRepetidos(movimentos) {
  const vistos = new Set(), out = [];
  for (const m of movimentos || []) {
    const k = JSON.stringify([m.grau, m.codigo, m.data_hora, m.nome, m.complementos]);
    if (vistos.has(k)) continue;
    vistos.add(k); out.push(m);
  }
  return out;
}

const alvo = (i) => ({ processo_id: i.processo_id, recurso_id: i.recurso_id || null, numero: i.numero, tribunal: i.tribunal || null });
const n1 = (b) => (b / 1e6).toFixed(1).replace(".", ",");
const tam = (o) => JSON.stringify(o).length;

// um número -> uma ou mais chamadas; só a ÚLTIMA parte leva as capas e fecha a consulta ("parcial" não marca como consultado)
export function partesDoItem(item) {
  if (item.erro) return [item];
  const total = (item.movimentos || []).length;
  const movs = semRepetidos(item.movimentos), bytes = tam(movs);
  if (movs.length > MAX_MOVIMENTOS || bytes > MAX_BYTES) {
    return [{ ...alvo(item), tirar_da_fila: true,
      erro: `Resposta grande demais do CNJ: ${total.toLocaleString("pt-BR")} andamentos (${n1(bytes)} MB). O número saiu da consulta automática para não sobrecarregar o SAGA: confira no site do tribunal.` }];
  }
  const partes = []; let atual = [], b = 0;
  for (const m of movs) {
    const t = tam(m);
    if (atual.length && (atual.length >= MOV_POR_PARTE || b + t > BYTES_POR_PARTE)) { partes.push(atual); atual = []; b = 0; }
    atual.push(m); b += t;
  }
  partes.push(atual);
  return partes.map((p, i) => i < partes.length - 1 ? { ...alvo(item), parcial: true, movimentos: p } : { ...item, movimentos: p });
}

function motivoBanco(msg) {
  const m = String(msg || "sem resposta");
  return /statement timeout/i.test(m) ? "o banco do SAGA parou a gravação por passar de 8 segundos" : m.slice(0, 160);
}

// rpc(itens) -> {data, error}; vivo() -> true se o banco responde. Soma os números em tot.
export async function gravarItens(itens, tot, rpc, vivo, esperar) {
  const somar = (d) => { for (const k of Object.keys(tot)) tot[k] += Number((d || {})[k] || 0); };
  const mandar = async (lista) => {
    let r;
    try { r = await rpc(lista); } catch (e) { r = { error: { message: String(e?.message || e) } }; }
    if (!r.error) { somar(r.data); return null; }
    await esperar(3000);
    if (!(await vivo())) throw new ErroBanco("O banco do SAGA parou de responder durante a gravação (" + motivoBanco(r.error.message) + "). A rodada parou para não forçar; os números continuam na fila.");
    return motivoBanco(r.error.message);
  };
  const falhou = async (item, motivo) => {
    const e = await mandar([{ ...alvo(item), erro: "O SAGA não conseguiu gravar os andamentos deste número: " + motivo + "." }]);
    if (e) throw new ErroBanco("O SAGA não conseguiu gravar nem o registro do erro: " + e + ".");
  };
  const umPorUm = async (item) => {
    for (const p of partesDoItem(item)) { const e = await mandar([p]); if (e) { await falhou(item, e); return; } }
  };
  let grupo = [], movs = 0, bytes = 0;
  const soltar = async () => {
    if (!grupo.length) return;
    const g = grupo; grupo = []; movs = 0; bytes = 0;
    const e = await mandar(g);
    if (!e) return;
    if (g.length === 1) { await falhou(g[0], e); return; }
    for (const it of g) await umPorUm(it); // separa quem falhou: os outros são gravados
  };
  for (const item of itens) {
    const partes = partesDoItem(item);
    if (partes.length > 1) { await soltar(); await umPorUm(item); continue; }
    const p = partes[0], n = (p.movimentos || []).length, t = tam(p);
    if (grupo.length && (grupo.length >= ITENS_POR_PARTE || movs + n > MOV_POR_PARTE || bytes + t > BYTES_POR_PARTE)) await soltar();
    grupo.push(p); movs += n; bytes += t;
  }
  await soltar();
}
