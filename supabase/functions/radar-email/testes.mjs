// Testes do leitor do radar-email com textos INVENTADOS (nomes e números fictícios; nenhum dado de cliente).
// Rodar: node supabase/functions/radar-email/testes.mjs
import { ler, htmlParaTexto, tribunalDoNumero, movimentoFora, trechoSeguro, numeroProjudi, tribunalDoProjudi, codigoTj } from "./leitores.js";
let falhas = 0;
const ok = (c, msg) => { if (!c) { falhas++; console.log("FALHOU:", msg); } else console.log("ok -", msg); };
const D = "2026-11-22T10:00:00Z";

// 1. PJe Push TRF5 (HTML), com juntada de petição que deve ficar de fora
const pje = `<html><body>Justiça Federal da 5ª Região <br><br>PJe Push - Serviço de Acompanhamento automático de processos <br>
Informamos que o processo a seguir sofreu movimentação: <br>Número do Processo: 0000001-11.2025.4.05.8000 <br>
Polo Ativo: FULANO DE TAL FICTICIO <br>Polo Passivo: FAZENDA NACIONAL <br>Classe Judicial: PROCEDIMENTO DO JUIZADO ESPECIAL CÍVEL <br>
Órgão: 1ª VARA FEDERAL AL <br>Assunto: Contribuições <br><table border="1"><tbody><tr><th>Data - Movimento</th></tr>
<tr><td>10/11/2026 19:01 - Expedida intimação eletrônica - Sentença</td></tr><tr><td>10/11/2026 15:01 - Juntada de Petição de ciência</td></tr></tbody></table>
<br>Caso não tenha mais interesse em receber o push, acessar o link</body></html>`;
let r = ler({ id: "aaa1", remetente: "pje@trf5.jus.br", assunto: "[Push] Movimentação processual do processo 0000001-11.2025.4.05.8000", data: D, html: pje });
ok(r.situacao === "ok" && r.itens.length === 1, "PJe Push: 1 publicação");
ok(r.itens?.[0].numero === "00000011120254058000" && r.itens[0].tribunal === "TRF5", "PJe Push: número e tribunal");
ok(r.itens?.[0].data === "10/11/2026" && /Expedida intima/.test(r.itens[0].resumo) && r.itens[0].tipo === "Intimação", "PJe Push: data, resumo e tipo");
ok(!/Juntada de Peti/.test(r.itens?.[0].texto || ""), "PJe Push: juntada de petição fora do texto");
ok(r.itens?.[0].id_externo === "aaa1#1", "PJe Push: id_externo");

// 2. PJe Push só com juntada -> ignorado
r = ler({ id: "aaa2", remetente: "pje@trf5.jus.br", assunto: "[Push] x", data: D, html: pje.replace(/<tr><td>10\/11\/2026 19:01[^<]*<\/td><\/tr>/, "") });
ok(r.situacao === "ignorado", "PJe Push só com juntada: ignorado");

// 3. PJe Push TRF1 (texto simples, sem traço entre a hora e o movimento)
r = ler({ id: "aaa3", remetente: "naoresponda.pje.push1@trf1.jus.br", assunto: "Movimentação processual do processo 0000002-22.2004.4.01.3400", data: D,
  texto: "TRIBUNAL REGIONAL FEDERAL DA 1ª REGIÃO\nPJe Push - Serviço de Acompanhamento automático de processos\nNúmero do Processo: 0000002-22.2004.4.01.3400\nClasse Judicial: APELAÇÃO CÍVEL\nÓrgão: Gab. 99 - DESEMBARGADOR FICTICIO\n\nData Movimento Documento\n16/11/2026 08:25 Remetidos os Autos (por julgamento definitivo do recurso) para Juízo de origem\n16/11/2026 08:24 Transitado em Julgado em 16/11/2026 Certidão<https://exemplo.invalido/doc>\n\nCaso não tenha mais interesse" });
ok(r.situacao === "ok" && r.itens[0].tribunal === "TRF1" && r.itens[0].data === "16/11/2026", "PJe Push TRF1 texto: lido");

// 4. e-Proc com 2 processos (um deles juntada)
const ep = `<html><body>Os seguintes processos tiveram uma nova movimentação relacionada a um prazo processual<br><hr><table>
<tr><td>Num. Processo:</td><td>9999998-77.2099.4.04.7100</td></tr><tr><td>Movimentação:</td><td>Decorrido prazo - </td></tr><tr><td>Evento Número:</td><td>12</td></tr>
<tr><td>Partes:</td></tr><tr><td>AUTOR</td></tr><tr><td>PARTE SIMULADA</td></tr><tr><td><small>Advogado(s)<br>DEFESA SIMULADA<br></small></td></tr><tr><td>X</td></tr><tr><td>UNIÃO</td></tr></table>
<table><tr><td>Num. Processo:</td><td>9999997-92.2099.4.04.7100</td></tr><tr><td>Movimentação:</td><td>Juntada de Petição - </td></tr><tr><td>Evento Número:</td><td>3</td></tr></table>
<br>ATENÇÃO:<br><ol><li>Esta comunicação é meramente informativa</li></ol></body></html>`;
r = ler({ id: "bbb1", remetente: "eproc@jfrs.jus.br", assunto: "Movimentações Processuais - EPROC Seção Judiciária do Rio Grande do Sul", data: D, html: ep });
ok(r.situacao === "ok" && r.itens.length === 1, "e-Proc: só o decorrido prazo");
ok(r.itens?.[0].tribunal === "TRF4" && r.itens[0].tipo === "Prazo" && /evento 12/.test(r.itens[0].resumo), "e-Proc: tribunal, tipo e evento");
ok(r.itens?.[0].orgao === "Seção Judiciária do Rio Grande do Sul (e-Proc)", "e-Proc: órgão pela seção");
ok(r.itens?.[0].data === "22/11/2026", "e-Proc: data do e-mail (Maceió)");

// 4a. e-Proc JFRJ com números inventados e dígito verificador conferido
const cnjJfrj = "9999999-02.2099.4.02.5101";
const digitosJfrj = "99999990220994025101";
const lerEprocJfrj = (numero) => ler({
  id: "eproc-teste", remetente: "eproc@exemplo.invalid",
  assunto: "Movimentações Processuais - EPROC Seção Judiciária do Rio de Janeiro", data: D,
  texto: `Num. Processo: ${numero}\nMovimentação: Decorrido prazo\nEvento Número: 1`,
});
for (const [formato, numero] of [
  ["só com dígitos", digitosJfrj],
  ["com espaços", "9999999 02 2099 4 02 5101"],
  ["com pontos e traço", cnjJfrj],
  ["com separadores mistos", "9999999\u00a002/2099.4\t02:5101"],
]) {
  const resultado = lerEprocJfrj(numero);
  const item = resultado.itens?.[0];
  ok(resultado.situacao === "ok" && resultado.leitor === "eproc" && resultado.itens.length === 1
    && item.numero === digitosJfrj && item.numero_formatado === cnjJfrj && item.tribunal === "TRF2"
    && item.texto.includes(`processo ${cnjJfrj}\n`), `e-Proc JFRJ ${formato}: lido e formatado`);
}
// 4b. e-Proc com o número na linha de BAIXO de "Num. Processo:" (formato visto em 01/12; número inventado)
r = ler({ id: "eproc-linha", remetente: "eproc-bounce@jfrj.jus.br",
  assunto: "Movimentações Processuais - EPROC Seção Judiciária do Rio de Janeiro", data: D,
  texto: `Num. Processo:\n${cnjJfrj}\nMovimentação:\nDecorrido prazo\nEvento Número:\n7` });
ok(r.situacao === "ok" && r.itens?.[0].numero === digitosJfrj && r.itens[0].tribunal === "TRF2", "e-Proc: número na linha de baixo");
r = ler({ id: "eproc-linha-html", remetente: "eproc-bounce@jfrj.jus.br",
  assunto: "Movimentações Processuais - EPROC Seção Judiciária do Rio de Janeiro", data: D,
  html: `<p>Num. Processo:</p><p>${cnjJfrj}</p><p>Movimentação: Decorrido prazo - </p><p>Evento Número: 7</p>` });
ok(r.situacao === "ok" && r.itens?.[0].numero === digitosJfrj, "e-Proc HTML: número no parágrafo de baixo");
r = lerEprocJfrj("9999999-99.2099.4.02.5101");
ok(r.situacao === "nao_entendido" && r.leitor === "eproc" && /dígito verificador/i.test(r.motivo), "e-Proc JFRJ: dígito verificador errado");
for (const numero of [digitosJfrj.slice(1), cnjJfrj + "/1"]) {
  const resultado = lerEprocJfrj(numero);
  ok(resultado.situacao === "nao_entendido" && resultado.leitor === "eproc" && /exige 20/.test(resultado.motivo),
    `e-Proc JFRJ: rejeita número com ${numero.replace(/\D/g, "").length} dígitos`);
}

// 5. Recorte Digital com 2 publicações
const rec = `Recorte Digital - 2 publicações - ADVOGADO FICTICIO\nRecorte Digital\nSumário · 2 publicações\n\nPUBLICAÇÃO 1 / 2\nProcesso: 0700001-11.2023.8.02.0001\nData da Disponibilização: 19/11/2026\nData da Publicação: 23/11/2026\nFonte: Tribunal de Justiça de Alagoas - DJEN - 1ª Câmara Cível\nPróximos Julgados - Intimação\n\nPROCESSO: 0700001-11.2023.8.02.0001 - APELACAO CIVEL\n\nRelator Des. Fictício - PAUTADO EM SESSAO ORDINARIA A REALIZAR-SE EM 2 DE DEZEMBRO.\nPOLO ATIVO: PESSOA FICTICIA\nAcesso ao documento:\nIdentificador do documento: 1\n\nPUBLICAÇÃO 2 / 2\nProcesso: 0700002-22.2024.8.02.0001\nData da Disponibilização: 19/11/2026\nFonte: Tribunal de Justiça de Alagoas - DJEN - 32ª Vara Cível da Capital\nIntimação\n\nPROCESSO: 0700002-22.2024.8.02.0001 - CUMPRIMENTO DE SENTENCA\nADV: FICTICIO - Intime-se a parte exequente para que, no prazo de 10 dias, tome ciência.\nAcesso ao documento: https://exemplo.invalido/cdje\n\nTotal de Publicações: 2\n`;
r = ler({ id: "ccc1", remetente: "oabal@recortedigital.adv.br", assunto: "Public. 2. DJAL 19/11/26", data: D, texto: rec });
ok(r.situacao === "ok" && r.itens.length === 2, "Recorte: 2 publicações");
ok(r.itens?.[0].tribunal === "TJAL" && r.itens[0].orgao === "1ª Câmara Cível" && /PAUTADO/.test(r.itens[0].resumo), "Recorte: órgão e resumo da 1ª");
ok(r.itens?.[1].id_externo === "ccc1#2" && /^Intime-se/.test(r.itens[1].resumo) && r.itens[1].link === "https://exemplo.invalido/cdje", "Recorte: 2ª com link");
r = ler({ id: "ccc2", remetente: "oabal@recortedigital.adv.br", assunto: "Public. 0. DJAL 17/11/26", data: D, texto: "Recorte Digital - 0 publicações\nTotal de Publicações: 0" });
ok(r.situacao === "ignorado", "Recorte sem publicações: ignorado");

// 6. Filtros: login do CNJ, protocolo do e-SAJ
ok(ler({ id: "d1", remetente: "sso@cnj.jus.br", assunto: "Alerta de novo acesso", data: D, texto: "x" }).situacao === "ignorado", "aviso de login: ignorado");
ok(ler({ id: "d2", remetente: "esaj@tjal.jus.br", assunto: "Protocolo Eletrônico e-Saj - Petição Intermediária Protocolada (0700001-11.2023.8.02.0001)", data: D, texto: "x" }).situacao === "ignorado", "protocolo e-SAJ: ignorado");

// 7. Genérico e não entendido
r = ler({ id: "e1", remetente: "vara99@trf6.jus.br", remetenteNome: "Vara Fictícia", assunto: "Solicitação de informações, Processo nº 1000001-11.2023.4.01.0001", data: D, texto: "Prezado, pedimos informações." });
ok(r.situacao === "ok" && r.itens[0].tribunal === "TRF1", "genérico com número: lido");
ok(ler({ id: "e2", remetente: "x@tjsp.jus.br", assunto: "Comunicado", data: D, texto: "sem número" }).situacao === "nao_entendido", "sem número: não entendido");
ok(ler({ id: "e3", remetente: "eproc@trf6.jus.br", assunto: "Movimentações Processuais - EPROC", data: D, texto: "formato novo sem os campos" }).situacao === "nao_entendido", "e-Proc em formato novo: não entendido");

// 8. utilitários
ok(tribunalDoNumero("07000011120238020001") === "TJAL", "tribunal TJAL");
ok(movimentoFora("Juntada de Certidão") && movimentoFora("Expedição de mandado") && !movimentoFora("Expedida intimação"), "movimentos fora");
ok(htmlParaTexto("a&nbsp;&aacute;&#231;<br>b") === "a áç\nb", "HTML para texto");

// 9. (19/12/2026) aviso de cadastro de senha fica de fora; o não entendido traz um trecho sem CPF
ok(ler({ id: "f1", remetente: "naoresponda@trf5.jus.br", assunto: "Cadastro de Senha", data: D, texto: "Sua senha provisória é 1234" }).situacao === "ignorado", "Cadastro de Senha: ignorado");
ok(ler({ id: "f2", remetente: "esaj@tjal.jus.br", assunto: "Portal e-SAJ - Validação de identificação", data: D, texto: "código 9999" }).situacao === "ignorado", "Validação de identificação: ignorado");
r = ler({ id: "f3", remetente: "projudi@tjgo.jus.br", assunto: "[PROJUDI]Informação de intimação/citação", data: D, texto: "Fica intimado FULANO FICTICIO, CPF 111.222.333-44, no processo de número 5000001.11.2099.8.09.0001." });
ok(r.situacao === "nao_entendido" && /\[CPF\]/.test(r.trecho) && !/111\.222/.test(r.trecho), "não entendido: trecho sem CPF");
ok(trechoSeguro("Seu código de verificação é 123456", "Aviso") === null, "texto com código de verificação: sem trecho");

// 10. (21/12/2026) PROJUDI (TJGO): só o número curto "processo nº. NNNNNNN.DD" (número INVENTADO)
const projudi = (txt, assunto = "[PROJUDI]Informação de intimação/citação", de = "sistema-projudi@tjgo.jus.br") => ler({ id: "g1", remetente: de, assunto, data: D,
  texto: txt });
const avisoPj = "Sr(a). FULANO FICTICIO,\nO Poder Judiciário do Estado de Goiás informa que está disponível uma intimação/citação referente ao processo nº. 9999901.23 em sua caixa de entrada no Sistema PROJUDI.\nSistema PROJUDI\nObs.: Esta mensagem não possui valor legal.\nEsta é um mensagem automática gerada às 18/12/2026 20:01:05.\nPor favor não responder esta mensagem.";
r = projudi(avisoPj);
ok(r.situacao === "projudi" && r.leitor === "projudi", "PROJUDI: reconhecido");
ok(r.curto === "9999901-23" && r.digitos === "999990123" && r.tribunal === "TJGO" && r.data === "18/12/2026", "PROJUDI: número curto, tribunal e data");
ok(r.numero === null && typeof r.trecho === "string" && /PROJUDI/.test(r.trecho), "PROJUDI: sem número inteiro, com trecho para o cartão");
r = projudi(avisoPj.replace("processo nº. 9999901.23", "processo nº 9999901-23.2099.8.09.0001"));
ok(r.situacao === "projudi" && r.numero === "99999012320998090001", "PROJUDI com o número inteiro: usa o inteiro");
ok(projudi("O Poder Judiciário informa uma novidade sem número.").situacao === "nao_entendido", "PROJUDI sem número: não entendido");
ok(projudi(avisoPj, "[PROJUDI] Alteração de senha").situacao === "ignorado", "PROJUDI de senha: ignorado");
ok(projudi(avisoPj, "Aviso", "projudi@tjpr.jus.br").tribunal === "TJPR", "PROJUDI de outro TJ: tribunal pelo endereço");
ok(numeroProjudi("processo nº. 9999901.23.2099") === null, "número curto não pega pedaço de número maior");
ok(tribunalDoProjudi("sistema-projudi@tjgo.jus.br") === "TJGO" && codigoTj("TJGO") === "09", "TJGO = código 09");

// 11. (21/12/2026) Recorte Digital no formato ANTIGO (até out/2026) e aviso PUSH do e-Proc de TJ (textos INVENTADOS)
const recAntigo = `Essa mensagem foi produzida pelo serviço "RECORTE DIGITAL" da OAB/AL.\nRecorte Digital - Resultado da Busca\nAdvogado(a) ADVOGADO FICTICIO\n\nPublicação: 1.\n\nData de Disponibilização: 05/10/2099\nData de Publicação: 06/10/2099\nJornal: Diário Oficial ALAGOAS\nCaderno: JFEDALDJEN\nLocal: DJEN - Diário de Justiça Eletrônico Nacional - JFEDAL - 9ª Vara Federal AL\nPágina: 00001\nIntimação\n\nIntimação\nPROCESSO: 0700001-53.2099.4.05.8000 - CUMPRIMENTO DE SENTENCA - || PODER JUDICIARIO 9ª Vara Federal AL\nAUTOR: PESSOA FICTICIA\nREU: UNIAO FEDERAL DECISAO\nIntimem-se as partes para ciência da decisão.\nPOLO ATIVO: PESSOA FICTICIA\nADVOGADO: FICTICIO Acesso ao documento: https://exemplo.invalido/doc Identificador do documento: 1\n\nPublicação: 2.\n\nData de Disponibilização: 05/10/2099\nLocal: DJEN - Diário de Justiça Eletrônico Nacional - JFEDAL - 9ª Vara Federal AL\nPágina: 00002\nIntimação\n\nPROCESSO: 0700001-53.2099.4.05.8000 - CUMPRIMENTO DE SENTENCA\nFica a parte intimada.\n\nTotal de Publicações: 2\n\nRECORTE Digital Gerado em 05/10/2099 09:19`;
r = ler({ id: "ra1", remetente: "oabal@recortedigital.adv.br", assunto: "Public. 2. DJAL 05/10/99", data: D, texto: recAntigo });
ok(r.situacao === "ok" && r.itens.length === 2, "Recorte antigo: 2 publicações");
ok(r.itens?.[0].numero === "07000015320994058000" && r.itens[0].data === "05/10/2099" && r.itens[0].tribunal === "TRF5", "Recorte antigo: número, data e tribunal");
ok(r.itens?.[0].orgao === "9ª Vara Federal AL" && r.itens[0].classe && !/\|\|/.test(r.itens[0].classe) && r.itens[0].link === "https://exemplo.invalido/doc", "Recorte antigo: órgão, classe curta e link");
ok(/^Intimem-se/.test(r.itens?.[0].resumo || ""), "Recorte antigo: resumo");
const pushTj = (ev) => `Tribunal de Justiça do Estado de Sergipe\ne-Proc - TJSE (1ª Instância)\nNotificação do Sistema PUSH\nHouve uma movimentação no seguinte processo:\nProcesso:\n5000001-75.2099.8.25.0027\nÓrgão:\nJuízo Fictício\nClasse Judicial:\nPROCEDIMENTO DO JUIZADO ESPECIAL CÍVEL\nEvento Judicial:\n${ev}\nPartes do processo\nAutor(es):\nPESSOA FICTICIA\nRéu(s):\nUNIÃO FEDERAL\nVisualizar\nProcesso`;
r = ler({ id: "se1", remetente: "push1@tjse.jus.br", assunto: "EPROC - Notificação PUSH", data: D, texto: pushTj("Intimação Eletrônica - Expedida/Certificada") });
ok(r.situacao === "ok" && r.itens?.[0].numero === "50000017520998250027" && r.itens[0].tribunal === "TJSE", "e-Proc TJSE: número e tribunal");
ok(/Intima/.test(r.itens?.[0].resumo || "") && r.itens[0].tipo === "Intimação", "e-Proc TJSE: movimento pelo 'Evento Judicial'");
r = ler({ id: "se2", remetente: "push1@tjse.jus.br", assunto: "EPROC - Notificação PUSH", data: D, texto: pushTj("Decorrido prazo") });
ok(r.situacao === "ok" && r.itens?.[0].tipo === "Prazo", "e-Proc TJSE: decorrido prazo vira Prazo");
r = ler({ id: "se3", remetente: "push1@tjse.jus.br", assunto: "EPROC - Notificação PUSH", data: D, texto: pushTj("Juntada de Petição") });
ok(r.situacao === "ignorado", "e-Proc TJSE: juntada de petição fica de fora");

console.log(falhas ? `\n${falhas} FALHA(S)` : "\nTudo certo.");
process.exit(falhas ? 1 : 0);
