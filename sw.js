// La Dernière Braise : jouable hors ligne. Réseau d'abord (pour avoir les mises à jour), cache sinon.
const CACHE = 'la-derniere-braise-4';
const FICHIERS = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'js/jeu.js', 'js/moteur.js', 'js/donnees.js', 'js/dessin.js', 'js/son.js', 'js/forge.js', 'js/combat.js'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  // On ne nettoie que nos propres caches : d'autres applis du studio partagent la même adresse.
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('la-derniere-braise-') && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then((r) => {
      const copie = r.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copie));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
