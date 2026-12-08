/* SAGA: service worker MÍNIMO (bloco 590, 08/12/2026, Dr. Victor: SAGA como aplicativo com notificações).
   SÓ recebe a notificação (push) e abre a tela certa ao tocar nela. NÃO guarda páginas nem arquivos
   (sem 'fetch'): a versão nova do SAGA, o sagaRecarregar e a troca de tela sem piscar continuam como sempre,
   e os pedidos ao banco continuam sem cópia guardada. Mudou algo aqui: o navegador pega sozinho (mesmo endereço). */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { corpo: e.data ? e.data.text() : '' }; }
  var titulo = String(d.titulo || 'SAGA').slice(0, 120);
  var opcoes = {
    body: String(d.corpo || 'Aviso novo no SAGA').slice(0, 300),
    icon: 'icones/saga-192.png',
    badge: 'icones/saga-badge-96.png',
    tag: d.tag ? String(d.tag).slice(0, 64) : undefined,
    renotify: !!d.tag,
    lang: 'pt-BR',
    data: { url: typeof d.url === 'string' ? d.url : '', aviso: d.aviso || null }
  };
  e.waitUntil(self.registration.showNotification(titulo, opcoes));
});

// Só endereços do próprio SAGA (nada de link de fora vindo no aviso)
function enderecoSeguro(url) {
  var base = self.registration.scope;
  try {
    var u = new URL(url || '', base);
    if (u.origin === self.location.origin && u.pathname.indexOf(new URL(base).pathname) === 0 && /\.html$/.test(u.pathname)) return u.href;
  } catch (x) {}
  return new URL('ponto_eletronico_padrao_metalico.html', base).href;
}

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var alvo = enderecoSeguro(e.notification.data && e.notification.data.url);
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (lista) {
    // uma janela do SAGA já aberta: ela vai para a tela do aviso (pela troca de tela suave do próprio SAGA)
    for (var i = 0; i < lista.length; i++) {
      var c = lista[i];
      if (c.url && c.url.indexOf(self.registration.scope) === 0 && 'focus' in c) {
        c.postMessage({ saga: 'push-abrir', url: alvo });
        return c.focus().catch(function () {});
      }
    }
    return self.clients.openWindow(alvo);
  }));
});
