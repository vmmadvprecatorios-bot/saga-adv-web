// consulta-lemit: regras puras (sem rede), usadas pelo index.ts e pelo testes.mjs (node).
// Transforma a resposta da API da Lemit no MESMO formato do leitor da ficha (saga_localizacao.js) e classifica os erros.
// LGPD: renda, score, risco de crédito e participação em empresas são descartados AQUI e nunca chegam ao banco.
const dig = (v) => String(v == null ? "" : v).replace(/\D/g, "");
const limpa = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
const semAcento = (v) => limpa(v).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
const lista = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : []);
const porRanking = (l) => l.map((x, i) => [Number(x.ranking) > 0 ? Number(x.ranking) : 9999, i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);

export function cpfValido(v) {
  const d = dig(v);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  for (const n of [9, 10]) {
    let s = 0;
    for (let i = 0; i < n; i++) s += Number(d[i]) * (n + 1 - i);
    if (((s * 10) % 11) % 10 !== Number(d[n])) return false;
  }
  return true;
}

// nome do menu "parentesco" do SAGA
export function parentesco(tipo) {
  const t = semAcento(tipo);
  if (/^(MAE|PAI)\b/.test(t)) return "Pai / Mãe";
  if (/^FILH/.test(t)) return "Filho(a)";
  if (/CONJUGE|ESPOS|MARIDO|MULHER|COMPANHEIR/.test(t)) return "Cônjuge / companheiro(a)";
  if (/^IRMA/.test(t)) return "Irmão(ã)";
  if (/^NET/.test(t)) return "Neto(a)";
  if (/^SOBRINH/.test(t)) return "Sobrinho(a)";
  if (/^PRIM/.test(t)) return "Primo(a)";
  if (/^TI[AO]\b/.test(t)) return "Tio(a)";
  if (/GENRO|NORA/.test(t)) return "Genro / Nora";
  if (/VIZINH|CONHECID/.test(t)) return "Vizinho / conhecido";
  return "Outro";
}

const dataBr = (v) => { const m = String(v || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}/${m[2]}/${m[1]}` : ""; };

export function converter(resposta) {
  const p = resposta && resposta.pessoa;
  if (!p || typeof p !== "object") return null;
  const cpf = dig(p.cpf).padStart(11, "0");
  const vistos = new Set(), telefone = [], email = [], endereco = [], parentes = [];
  for (const t of [...porRanking(lista(p.celulares)), ...porRanking(lista(p.fixos))]) {
    const n = dig(t.ddd) + dig(t.numero);
    if (n.length < 10 || n.length > 11 || vistos.has(n)) continue;
    vistos.add(n);
    telefone.push({ valor: n, whatsapp: t.whatsapp === true ? true : null, nao_perturbe: t.nao_perturbe === true });
  }
  for (const m of porRanking(lista(p.emails))) {
    const v = limpa(m.email).toLowerCase();
    if (!/^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/.test(v) || vistos.has(v)) continue;
    vistos.add(v); email.push({ valor: v });
  }
  // o 1º endereço da lista da Lemit é o que vale primeiro (Dr. Victor); a posição guarda essa ordem
  for (const x of porRanking(lista(p.enderecos))) {
    const log = limpa(x.logradouro) || limpa(x.endereco);
    if (!log) continue;
    const e = { valor: limpa(x.endereco) || log, logradouro: log, numero: limpa(x.numero) || null, complemento: limpa(x.complemento) || null,
      bairro: limpa(x.bairro) || null, cidade: limpa(x.cidade) || null, uf: /^[A-Z]{2}$/.test(semAcento(x.uf)) ? semAcento(x.uf) : null,
      cep: x.cep != null && dig(x.cep) ? dig(x.cep).padStart(8, "0").slice(-8) : null, tipo_endereco: limpa(x.tipo) || null };
    const k = semAcento([e.logradouro, e.numero, e.cep].join("|"));
    if (vistos.has(k)) continue;
    vistos.add(k); endereco.push(e);
  }
  for (const v of lista(p.vinculos)) {
    const nome = limpa(v.nome_vinculo), c = dig(v.cpf_vinculo).padStart(11, "0");
    if (!nome) continue;
    const doc = cpfValido(c) ? c : null;
    if (doc === cpf) continue;
    const k = "p:" + (doc || semAcento(nome));
    if (vistos.has(k)) continue;
    vistos.add(k); parentes.push({ nome, cpf: doc, grau: parentesco(v.tipo_vinculo) });
  }
  const ficha = { nome: limpa(p.nome), cpf };
  if (dataBr(p.data_nascimento)) ficha.data_nascimento = dataBr(p.data_nascimento);
  if (limpa(p.nome_mae).length > 4) ficha.nome_mae = limpa(p.nome_mae);
  if (typeof p.falecido === "boolean") ficha.falecido = p.falecido;
  if (limpa(p.ocupacao).length > 2) ficha.profissao = limpa(p.ocupacao);
  return { fonte: "Lemit", telefone, email, endereco, parentes, ficha };
}

export function mensagemErro(corpo, status) {
  let m = "";
  if (corpo && typeof corpo === "object") {
    const e = corpo.errors ?? corpo.error ?? corpo.message;
    if (Array.isArray(e)) m = e.join("; ");
    else if (e && typeof e === "object") m = Object.values(e).flat().join("; ");
    else if (e) m = String(e);
  }
  return (limpa(m).slice(0, 200) || "sem detalhe") + " (código " + status + ")";
}

// resultado: ok | nao_achado | invalido | bloqueado (não repetir) | passageiro (tentar depois) | parar (precisa de alguém) | parar_hoje
export function classificar(status, corpo) {
  const msg = mensagemErro(corpo, status), t = semAcento(msg);
  if (status === 200) {
    if (corpo && corpo.error) return { r: "parar", msg: "A Lemit não reconheceu o acesso como usuário de API aprovado: " + msg };
    return corpo && corpo.pessoa ? { r: "ok", msg: "" } : { r: "passageiro", msg: "A Lemit respondeu sem os dados da pessoa " + msg };
  }
  if (status === 404) return { r: "nao_achado", msg: "CPF não encontrado na Lemit" };
  if (status === 511) return { r: "bloqueado", msg: "CPF na lista de bloqueio da Lemit: não consultar de novo" };
  if (status === 400 || status === 422) return { r: "invalido", msg: "A Lemit recusou o CPF: " + msg };
  if (status === 401 && /LIMITE/.test(t)) return { r: "parar_hoje", msg: "Limite de consultas do dia na Lemit: " + msg };
  if (status === 401) return { r: "parar", msg: "A chave da Lemit não foi aceita: " + msg };
  if (status === 403) {
    if (/LOCAL PERMITIDO|\bIP\b|CLOUDFLARE|ATTENTION/.test(t)) return { r: "parar", msg: "A Lemit bloqueou o endereço (IP) do SAGA; peça a liberação ao suporte dela: " + msg };
    if (/SALDO/.test(t)) return { r: "parar", msg: "Acabou o saldo na Lemit: " + msg };
    if (/HORARIO/.test(t)) return { r: "passageiro", msg: "Fora do horário liberado na Lemit: " + msg };
    return { r: "parar", msg: "A Lemit recusou o acesso: " + msg };
  }
  return { r: "passageiro", msg: "A Lemit não respondeu direito: " + msg };
}
