// node supabase/functions/espelhos-receber/testes.mjs (textos INVENTADOS no formato do TRF-5 e do TRF-1)
import assert from "node:assert/strict";
import { conferir } from "./conferir.js";
const trf5 = (n, nome) => `Tribunal Regional Federal da 5ª Região - Resultado Consulta Processual PROCESSO Nº ${n} PRECATÓRIO (PRC1-AL) PROC. ORIGINÁRIO Nº: 0001111-22.2002.4.05.8000 - Justiça Federal REQTE : ${nome} REQDO : UNIAO`;
const trf1 = (p, nome) => `processual.trf1.jus.br/consultaProcessual/processo.php?proc=${p}&secao=TRF1&nome=${nome}&mostrarBaixados=N Tribunal Regional Federal da Primeira Região Movimentação`;
const casos = [
  ["TRF-5 certo", trf5("0123456-78.2021.4.05.0000", "MARIA DA SILVA TESTE"), "0123456-78.2021.4.05.0000", "Maria da Silva Teste", "ok"],
  ["só a origem é igual", trf5("0123456-78.2021.4.05.0000", "MARIA DA SILVA TESTE"), "0001111-22.2002.4.05.8000", "Maria da Silva Teste", "numero_diferente"],
  ["outro cliente", trf5("0123456-78.2021.4.05.0000", "JOSE OUTRO NOME"), "0123456-78.2021.4.05.0000", "Maria da Silva Teste", "nome_diferente"],
  ["TRF-1 sem os zeros", trf1("784304620234019198", "MARIA DA SILVA TESTE"), "0078430-46.2023.4.01.9198", "Maria da Silva Teste", "ok"],
  ["TRF-1 outro número", trf1("784304620234019198", "MARIA DA SILVA TESTE"), "0039117-76.2004.4.01.3400", "Maria da Silva Teste", "numero_diferente"],
  ["TRF-1 com o nome cortado", trf1("784304620234019198", "MARIA DA SILVA T…").replace("&mostrarBaixados=N", ""), "0078430-46.2023.4.01.9198", "Maria da Silva Teste", "ok"],
  ["TRF-1 cortado de outra pessoa", trf1("784304620234019198", "MARIA DA COSTA T…").replace("&mostrarBaixados=N", ""), "0078430-46.2023.4.01.9198", "Maria da Silva Teste", "nome_diferente"],
  ["imagem", "", "0123456-78.2021.4.05.0000", "Maria da Silva Teste", "sem_texto"],
  ["Lemit", "Consulta Lemit nome Maria da Silva Teste endereço rua inventada numero 10 bairro centro cidade Maceió telefone", "0123456-78.2021.4.05.0000", "Maria da Silva Teste", "nao_espelho"],
  ["ficha sem número", trf5("0123456-78.2021.4.05.0000", "MARIA DA SILVA TESTE"), null, "Maria da Silva Teste", "numero_diferente"],
];
for (const [n, t, numero, nome, esp] of casos) { assert.equal(conferir(t, { numero, nome }).resultado, esp, n); console.log("ok -", n); }
