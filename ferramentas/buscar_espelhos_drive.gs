/* SAGA · Buscar os espelhos do tribunal no Google Drive (25/12/2026).
   Este programa SÓ LÊ o Drive: não apaga, não move e não muda nenhum arquivo.
   Para começar: escolha a função "instalar" no alto e clique em Executar.
   Para parar: escolha "parar" e clique em Executar. */
var ENDERECO = 'https://fmoskdxgjulagedzjxxk.supabase.co/functions/v1/espelhos-receber';

function instalar() {
  var p = PropertiesService.getScriptProperties();
  if (!p.getProperty('chave')) {
    p.setProperty('chave', Utilities.getUuid() + '-' + Utilities.getUuid());
    p.setProperty('codigo', Utilities.getUuid().replace(/-/g, '').slice(0, 6).toUpperCase());
  }
  DriveApp.getRootFolder().getName(); // pede a autorização do Drive já agora
  var r = pedir_({ acao: 'matricular', codigo: p.getProperty('codigo') });
  desligar_();
  ScriptApp.newTrigger('rodar').timeBased().everyMinutes(10).create();
  Logger.log(r.aprovada ? 'Tudo certo: o programa já está aprovado e roda sozinho.' : 'PRONTO. Mande este código na conversa das cartas: ' + p.getProperty('codigo'));
}

function parar() { desligar_(); Logger.log('Programa parado.'); }

function rodar() {
  var trava = LockService.getScriptLock();
  if (!trava.tryLock(1000)) return;
  var inicio = Date.now();
  try {
    while (Date.now() - inicio < 240000) {
      var r = pedir_({ acao: 'lista' });
      if (r.fim) { desligar_(); Logger.log('Terminou: o programa se desligou sozinho.'); return; }
      if (!r.itens || !r.itens.length) { Logger.log(r.aviso || 'Nada para fazer agora.'); return; }
      for (var i = 0; i < r.itens.length; i++) {
        if (Date.now() - inicio > 240000) return;
        tratar_(r.itens[i]);
      }
    }
  } finally { trava.releaseLock(); }
}

function tratar_(item) {
  var achados = {}, prints = 0;
  var nome = aspas_(item.nome), num = String(item.numero || '').replace(/[^\d.\-]/g, ''), so = num.replace(/\D/g, '');
  if (so.length === 20) {
    juntar_(achados, "mimeType = 'application/pdf' and trashed = false and fullText contains '\"" + num + "\"'", 15, 1);
    if (so.slice(13, 16) === '401') juntar_(achados, "mimeType = 'application/pdf' and trashed = false and fullText contains '" + so.replace(/^0+/, '') + "'", 15, 1);
  }
  juntar_(achados, "mimeType = 'application/pdf' and trashed = false and title contains '" + nome + "'", 40, 0);
  var img = DriveApp.searchFiles("mimeType contains 'image/' and trashed = false and title contains '" + nome + "'"), k = 0;
  while (img.hasNext() && k++ < 30) if (/trf|tribunal|espelho|processo|moviment|partes/i.test(img.next().getName())) prints++;

  var lista = Object.keys(achados).map(function (id) { return achados[id]; });
  lista.sort(function (a, b) { return b.peso - a.peso || b.quando - a.quando; });
  var vistos = [], tamanhos = {};
  for (var i = 0; i < lista.length && vistos.length < 8; i++) {
    var a = lista[i];
    if (tamanhos[a.tamanho] || a.tamanho > 3500000) continue; // cópia igual ou grande demais
    tamanhos[a.tamanho] = true;
    var r = pedir_({ acao: 'enviar', processo_id: item.processo_id, drive_id: a.id, nome: a.nome, b64: Utilities.base64Encode(a.arquivo.getBlob().getBytes()) });
    if (r.resultado === 'gravado') return;
    vistos.push({ id: a.id, nome: a.nome.slice(0, 160), resultado: r.resultado, achados: r.achados });
  }
  pedir_({ acao: 'concluir', processo_id: item.processo_id, detalhe: { vistos: vistos, prints: prints } });
}

function juntar_(achados, busca, max, peso) {
  var it = DriveApp.searchFiles(busca), n = 0;
  while (it.hasNext() && n++ < max) {
    var f = it.next(), nome = f.getName();
    if (/lemit|dat[ae] ?solutions?/i.test(nome)) continue; // consulta de pessoas nunca vai para o SAGA
    if (!peso && !/trf|tribunal|espelho|consulta|precat|processual/i.test(nome)) continue;
    if (!achados[f.getId()]) achados[f.getId()] = { id: f.getId(), nome: nome, tamanho: f.getSize(), quando: f.getLastUpdated().getTime(), peso: peso, arquivo: f };
  }
}

function pedir_(corpo) {
  var chave = PropertiesService.getScriptProperties().getProperty('chave'), ultimo = '';
  for (var t = 0; t < 3; t++) {
    var r = UrlFetchApp.fetch(ENDERECO, { method: 'post', contentType: 'application/json', headers: { 'x-espelho-chave': chave }, payload: JSON.stringify(corpo), muteHttpExceptions: true });
    var c = r.getResponseCode();
    if (c === 200) return JSON.parse(r.getContentText());
    ultimo = 'erro ' + c + ': ' + r.getContentText().slice(0, 200);
    if (c === 403 || c === 409 || c === 413) break;
    Utilities.sleep(3000 * (t + 1));
  }
  throw new Error('O SAGA não aceitou (' + ultimo + ')');
}

function aspas_(t) { return String(t).replace(/\\/g, '\\\\').replace(/'/g, "\\'"); }
function desligar_() { ScriptApp.getProjectTriggers().forEach(function (g) { if (g.getHandlerFunction() === 'rodar') ScriptApp.deleteTrigger(g); }); }
