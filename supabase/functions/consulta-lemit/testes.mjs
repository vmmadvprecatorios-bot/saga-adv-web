// node supabase/functions/consulta-lemit/testes.mjs : pessoas INVENTADAS no formato da documentação da Lemit
import assert from "node:assert/strict";
import { converter, classificar, cpfValido, parentesco } from "./logica.js";
const p = { cpf: "11144477735", nome: "PESSOA  INVENTADA", data_nascimento: "1950-03-09T00:00:00-03:00", nome_mae: "MAE INVENTADA", falecido: true, renda: 9999, ocupacao: "PROFESSOR",
  celulares: [{ ddd: 82, numero: "900000002", ranking: 2, whatsapp: false, nao_perturbe: true }, { ddd: 82, numero: "900000001", ranking: 1, whatsapp: true }, { ddd: 82, numero: "900000001", ranking: 3 }, { ddd: null, numero: "1" }],
  fixos: [{ ddd: 82, numero: "30000001", ranking: 1 }],
  emails: [{ email: "B@EXEMPLO.COM", ranking: 2 }, { email: "a@exemplo.com", ranking: 1 }, { email: "quebrado", ranking: 3 }],
  enderecos: [{ endereco: "RUA B, 2", logradouro: "RUA B", numero: "2", cidade: "MACEIO", uf: "AL", cep: 57000000, ranking: 2 }, { endereco: "RUA A, 1", logradouro: "RUA A", numero: 1, cep: "01000000", ranking: 1 }],
  vinculos: [{ cpf_vinculo: "52998224725", nome_vinculo: "FILHA INVENTADA", tipo_vinculo: "FILHA" }, { cpf_vinculo: "11144477735", nome_vinculo: "A MESMA", tipo_vinculo: "OUTRO" }, { cpf_vinculo: "1", nome_vinculo: "SEM CPF BOM", tipo_vinculo: "MAE" }],
  risco_credito: { score_credito: "BAIXO" }, participacao_societaria: [{ nome: "EMPRESA X" }] };
const d = converter({ pessoa: p });
assert.deepEqual(d.telefone.map((x) => x.valor), ["82900000001", "82900000002", "8230000001"]);
assert.equal(d.telefone[0].whatsapp, true); assert.equal(d.telefone[1].nao_perturbe, true);
assert.deepEqual(d.email.map((x) => x.valor), ["a@exemplo.com", "b@exemplo.com"]);
assert.deepEqual(d.endereco.map((x) => [x.logradouro, x.numero, x.cep]), [["RUA A", "1", "01000000"], ["RUA B", "2", "57000000"]]);
assert.deepEqual(d.parentes, [{ nome: "FILHA INVENTADA", cpf: "52998224725", grau: "Filho(a)" }, { nome: "SEM CPF BOM", cpf: null, grau: "Pai / Mãe" }]);
assert.equal(d.ficha.data_nascimento, "09/03/1950"); assert.equal(d.ficha.falecido, true); assert.equal(d.ficha.nome, "PESSOA INVENTADA");
assert.ok(!/9999|BAIXO|EMPRESA X|renda|score/i.test(JSON.stringify(d)), "renda, score e empresas não passam");
assert.equal(converter({ pessoa: { cpf: 1234567 } }).ficha.cpf, "00001234567");
assert.equal(converter({}), null);
assert.ok(cpfValido("111.444.777-35") && !cpfValido("11144477734") && !cpfValido("11111111111") && !cpfValido(""));
assert.equal(parentesco("IRMÃ(O)"), "Irmão(ã)"); assert.equal(parentesco("TIA(O)"), "Tio(a)"); assert.equal(parentesco(null), "Outro"); assert.equal(parentesco("NETA(O)"), "Neto(a)");
const c = (s, b) => classificar(s, b).r;
assert.equal(c(200, { pessoa: p }), "ok"); assert.equal(c(200, { error: "nao autorizado" }), "parar"); assert.equal(c(200, null), "passageiro");
assert.equal(c(404, {}), "nao_achado"); assert.equal(c(511, {}), "bloqueado"); assert.equal(c(422, { errors: { documento: ["inválido"] } }), "invalido");
assert.equal(c(401, { errors: ["Unauthenticated"] }), "parar"); assert.equal(c(401, { errors: ["Limite de consultas diário excedido"] }), "parar_hoje");
for (const m of ["Saldo insuficiente", "Acesso fora do local permitido", "Cliente bloqueado", "Produto não habilitado"]) assert.equal(c(403, { errors: [m] }), "parar", m);
assert.match(classificar(403, { errors: ["Acesso fora do local permitido"] }).msg, /IP/); assert.match(classificar(403, { errors: ["Saldo insuficiente"] }).msg, /saldo/);
assert.equal(c(429, {}), "passageiro"); assert.equal(c(500, null), "passageiro"); assert.equal(c(0, { error: "x" }), "passageiro");
console.log("consulta-lemit: tudo certo");
