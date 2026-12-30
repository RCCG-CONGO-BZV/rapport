/* Garde la page dans le téléphone pour qu'elle s'ouvre sans réseau. Aucune donnée de rapport n'est mise en cache ici. */
var NOM = 'rapport-1', FICHIERS = ['./', 'index.html', 'config.js', 'logo.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(NOM).then(function (c) { return c.addAll(FICHIERS); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return /^rapport-/.test(n) && n !== NOM; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // réseau d'abord (version à jour), copie du téléphone sinon
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok) { var copie = r.clone(); caches.open(NOM).then(function (c) { c.put(e.request.url.split('?')[0], copie); }); }
    return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match('index.html'); }); }));
});
