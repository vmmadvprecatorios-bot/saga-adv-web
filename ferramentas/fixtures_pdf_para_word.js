/* Documentos INVENTADOS para o teste do "PDF ou foto para Word" (nada de cliente real).
   gerarPdfTexto() → bytes de um PDF de 2 páginas com cabeçalho e rodapé repetidos, título, parágrafos justificados
   com recuo na 1ª linha, palavra hifenizada no fim da linha, lista numerada, lista com marcador, citação recuada,
   tabela com números à direita, parágrafo que continua na página seguinte e assinatura centralizada. */
'use strict';
const path = require('path');
const PDFLib = require(path.join(__dirname, '../vendor/pdf-lib-1.17.1/pdf-lib.min.js'));
const { PDFDocument, StandardFonts, rgb } = PDFLib;

const W = 595.28, H = 841.89, ML = 85, MR = 57, LARG = W - ML - MR;
const PARAGRAFOS = [
  'Trata-se de ação ordinária proposta por servidora pública federal aposentada, pessoa inventada para este teste, contra a União, com o objetivo de reaver os valores descontados a título de contribuição previdenciária sobre parcelas pagas por precatório, conforme os documentos juntados aos autos eletrônicos.',
  'A parte autora sustenta que o desconto incidiu sobre a totalidade do crédito, sem observar o regime de competência, o que resultou em cobrança indevida. Requer a devolução dos valores corrigidos pela taxa SELIC desde cada desconto, além dos honorários de sucumbência.',
  'Citada, a parte ré apresentou contestação, na qual alegou preliminarmente a prescrição do fundo de direito e, no mérito, a legalidade da retenção feita pela instituição financeira responsável pelo pagamento do precatório.'
];
const CITACAO = 'A contribuição incide sobre os valores pagos em cumprimento de decisão judicial, observado o regime de competência de cada parcela, e deve ser retida pela instituição financeira no momento do pagamento ao beneficiário.';
const CONTINUA = 'Diante do exposto, e considerando os elementos de prova reunidos ao longo da instrução processual, verifica-se que a pretensão da parte autora merece acolhimento parcial, nos termos da fundamentação acima, devendo a ré restituir os valores descontados indevidamente, com a correção monetária e os juros de mora calculados pela taxa referencial do sistema especial de liquidação e custódia, a contar de cada desconto indevido, observada a prescrição quinquenal das parcelas anteriores ao ajuizamento da ação, conforme o entendimento já firmado pelos tribunais superiores sobre a matéria em discussão.';

function quebrar(texto, fonte, tam, largura){
  const pal = texto.split(/\s+/), linhas = []; let cur = [];
  for(const p of pal){
    const tent = cur.concat(p).join(' ');
    if(fonte.widthOfTextAtSize(tent, tam) > largura && cur.length){ linhas.push(cur); cur = [p]; } else cur.push(p);
  }
  if(cur.length) linhas.push(cur);
  return linhas;
}
/* escreve um parágrafo justificado; força a hifenização de uma palavra se pedido */
function paragrafo(pg, y, texto, o){
  const { fonte, tam, x0, largura, recuo1 = 0, entre = tam * 1.45, justificar = true, hifen } = o;
  let palavras = texto.split(/\s+/);
  const linhas = [];
  let cur = [], primeira = true;
  for(let i = 0; i < palavras.length; i++){
    const p = palavras[i], larg = largura - (primeira ? recuo1 : 0);
    const tent = cur.concat(p).join(' ');
    if(fonte.widthOfTextAtSize(tent, tam) > larg && cur.length){
      if(hifen && hifen === p.replace(/[.,]/g, '')){
        /* parte a palavra: "proces-" | "so" */
        const meio = Math.ceil(p.length / 2), a = p.slice(0, meio) + '-';
        if(fonte.widthOfTextAtSize(cur.concat(a).join(' '), tam) <= larg){ cur.push(a); linhas.push({ w: cur, primeira }); primeira = false; cur = [p.slice(meio)]; continue; }
      }
      linhas.push({ w: cur, primeira }); primeira = false; cur = [p];
    }else cur.push(p);
  }
  if(cur.length) linhas.push({ w: cur, primeira, ultima: true });
  linhas.forEach((L, k) => {
    const x = x0 + (L.primeira ? recuo1 : 0), larg = largura - (L.primeira ? recuo1 : 0);
    if(!justificar || L.ultima || L.w.length < 2){ pg.drawText(L.w.join(' '), { x, y, size: tam, font: fonte }); }
    else{
      const soma = L.w.reduce((s, w) => s + fonte.widthOfTextAtSize(w, tam), 0), esp = (larg - soma) / (L.w.length - 1);
      let xx = x; L.w.forEach(w => { pg.drawText(w, { x: xx, y, size: tam, font: fonte }); xx += fonte.widthOfTextAtSize(w, tam) + esp; });
    }
    y -= entre;
  });
  return { y, linhas: linhas.length };
}
/* PNG listrado (um "logo" inventado), sem biblioteca */
function pngListrado(w, h){
  const zlib = require('zlib'), linhas = [];
  for(let y = 0; y < h; y++){ const l = Buffer.alloc(1 + w * 3); for(let x = 0; x < w; x++){ const on = ((x >> 3) + (y >> 3)) % 2; l[1 + x * 3] = on ? 30 : 200; l[2 + x * 3] = on ? 60 : 170; l[3 + x * 3] = on ? 120 : 90; } linhas.push(l); }
  const crc = b => { let c, t = []; for(let n = 0; n < 256; n++){ c = n; for(let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } let r = 0xffffffff; for(const x of b) r = t[(r ^ x) & 0xff] ^ (r >>> 8); return (r ^ 0xffffffff) >>> 0; };
  const pedaco = (tipo, dados) => { const len = Buffer.alloc(4); len.writeUInt32BE(dados.length); const td = Buffer.concat([Buffer.from(tipo), dados]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), pedaco('IHDR', ihdr), pedaco('IDAT', zlib.deflateSync(Buffer.concat(linhas))), pedaco('IEND', Buffer.alloc(0))]);
}
function centro(pg, y, texto, fonte, tam){ const w = fonte.widthOfTextAtSize(texto, tam); pg.drawText(texto, { x: ML + (LARG - w) / 2, y, size: tam, font: fonte }); }

async function gerarPdfTexto(){
  const d = await PDFDocument.create();
  const R = await d.embedFont(StandardFonts.TimesRoman), B = await d.embedFont(StandardFonts.TimesRomanBold), I = await d.embedFont(StandardFonts.TimesRomanItalic);
  const pgs = [d.addPage([W, H]), d.addPage([W, H])];
  pgs.forEach((pg, i) => {
    centro(pg, H - 40, 'PODER JUDICIÁRIO · JUSTIÇA FEDERAL DE TESTE', R, 9);
    centro(pg, H - 52, 'Seção Judiciária Inventada', R, 9);
    centro(pg, 30, 'Página ' + (i + 1) + ' de 2', R, 9);
  });
  let pg = pgs[0], y = H - 110;
  centro(pg, y, 'SENTENÇA', B, 16); y -= 34;
  pg.drawText('Processo nº 0000000-00.0000.0.00.0000', { x: ML, y, size: 12, font: R }); y -= 17;
  pg.drawText('Autora: Maria Exemplo Inventada', { x: ML, y, size: 12, font: R }); y -= 30;
  pg.drawText('I - RELATÓRIO', { x: ML, y, size: 12, font: B }); y -= 24;
  PARAGRAFOS.forEach((t, i) => { y = paragrafo(pg, y, t, { fonte: R, tam: 12, x0: ML, largura: LARG, recuo1: 35, hifen: i === 0 ? 'documentos' : null }).y - 10; });
  pg.drawText('A ré apresentou os seguintes pontos:', { x: ML, y, size: 12, font: R }); y -= 22;
  ['Prescrição do fundo de direito;', 'Legalidade da retenção na fonte;', 'Ausência de prova do desconto.'].forEach((t, i) => {
    pg.drawText((i + 1) + '.', { x: ML + 18, y, size: 12, font: R }); pg.drawText(t, { x: ML + 36, y, size: 12, font: R }); y -= 17.4;
  });
  y -= 10;
  y = paragrafo(pg, y, CITACAO, { fonte: I, tam: 10, x0: ML + 113, largura: LARG - 113, entre: 13 }).y - 14;
  pg.drawText('II - VALORES', { x: ML, y, size: 12, font: B }); y -= 24;
  const tab = [['Parcela', 'Competência', 'Valor (R$)'], ['Primeira', '01/2019', '1.234,56'], ['Segunda', '02/2019', '987,10'], ['Terceira', '03/2019', '12.000,00']];
  tab.forEach((l, i) => {
    const f = i ? R : B;
    pg.drawText(l[0], { x: ML, y, size: 11, font: f }); pg.drawText(l[1], { x: ML + 170, y, size: 11, font: f });
    const w = f.widthOfTextAtSize(l[2], 11); pg.drawText(l[2], { x: ML + 420 - w, y, size: 11, font: f }); y -= 16;
  });
  y -= 14;
  pg.drawText('Pontos conferidos:', { x: ML, y, size: 12, font: R }); y -= 20;
  ['documentos pessoais da autora;', 'espelho do precatório.'].forEach(t => { pg.drawText('•', { x: ML + 18, y, size: 12, font: R }); pg.drawText(t, { x: ML + 34, y, size: 12, font: R }); y -= 17.4; });
  y -= 10;
  /* parágrafo que passa para a página 2 */
  const linhasCont = []; { let cur = [], prim = true; for(const p of CONTINUA.split(' ')){ const larg = LARG - (prim ? 35 : 0); if(R.widthOfTextAtSize(cur.concat(p).join(' '), 12) > larg && cur.length){ linhasCont.push({ w: cur, prim }); prim = false; cur = [p]; } else cur.push(p); } linhasCont.push({ w: cur, prim: false, ultima: true }); }
  const quebra = Math.min(linhasCont.length - 2, Math.max(1, Math.floor((y - 70) / 17.4)));
  function linhaJ(pg2, L, yy){ const x = ML + (L.prim ? 35 : 0), larg = LARG - (L.prim ? 35 : 0); if(L.ultima){ pg2.drawText(L.w.join(' '), { x, y: yy, size: 12, font: R }); return; } const soma = L.w.reduce((s, w) => s + R.widthOfTextAtSize(w, 12), 0), esp = (larg - soma) / (L.w.length - 1); let xx = x; L.w.forEach(w => { pg2.drawText(w, { x: xx, y: yy, size: 12, font: R }); xx += R.widthOfTextAtSize(w, 12) + esp; }); }
  linhasCont.slice(0, quebra).forEach(L => { linhaJ(pg, L, y); y -= 17.4; });
  pg = pgs[1]; y = H - 110;
  linhasCont.slice(quebra).forEach(L => { linhaJ(pg, L, y); y -= 17.4; });
  y -= 14;
  pg.drawText('III - DISPOSITIVO', { x: ML, y, size: 12, font: B }); y -= 24;
  y = paragrafo(pg, y, 'Ante o exposto, julgo parcialmente procedentes os pedidos, nos termos do artigo 487, inciso I, do Código de Processo Civil. Sem custas. Publique-se. Intimem-se.', { fonte: R, tam: 12, x0: ML, largura: LARG, recuo1: 35 }).y - 30;
  pg.drawText('Maceió, 25 de dezembro de 2026.', { x: ML + LARG - R.widthOfTextAtSize('Maceió, 25 de dezembro de 2026.', 12), y, size: 12, font: R }); y -= 50;
  centro(pg, y, 'Juiz Federal Inventado', B, 12); y -= 15;
  centro(pg, y, 'Juiz Federal Substituto', R, 12); y -= 40;
  const logo = await d.embedPng(pngListrado(160, 80));
  pg.drawImage(logo, { x: ML + (LARG - 120) / 2, y: y - 60, width: 120, height: 60 });
  return Buffer.from(await d.save());
}
/* um PDF "escaneado": cada página é só uma imagem (JPEG dado) */
async function pdfDeImagens(jpegs, w = W, h = H){
  const d = await PDFDocument.create();
  for(const j of jpegs){ const im = await d.embedJpg(j); const pg = d.addPage([w, h]); pg.drawImage(im, { x: 0, y: 0, width: w, height: h }); }
  return Buffer.from(await d.save());
}
module.exports = { gerarPdfTexto, pdfDeImagens, PARAGRAFOS, CITACAO, CONTINUA };
if(require.main === module){ gerarPdfTexto().then(b => { require('fs').writeFileSync(process.argv[2] || '/tmp/teste.pdf', b); console.log('ok', b.length); }); }
