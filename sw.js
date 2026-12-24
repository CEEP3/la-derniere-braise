// La Dernière Braise : jouable hors ligne. Réseau d'abord (pour avoir les mises à jour), cache sinon.
const CACHE = 'la-derniere-braise-6';
const FICHIERS = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'js/jeu.js', 'js/moteur.js', 'js/donnees.js', 'js/dessin.js', 'js/son.js', 'js/forge.js', 'js/combat.js', 'js/signe.js', 'js/images.js', 'js/nuage.js', 'js/trophees3d.js', 'js/monde.js', 'js/pieces3d.js', 'js/gens3d.js', 'js/scenes3d.js', 'js/arenes3d.js', 'js/geste3d.js', 'vendor/trois.js',
  ...['gens', 'loup', 'araignee', 'orc', 'demonbleu', 'yeti', 'geant', 'fantome', 'dragon1', 'dragon2', 'donjon', 'cimetiere', 'carte', 'meubles'].map((m) => `modeles/${m}.glb`)];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  // On ne nettoie que nos propres caches : d'autres applis du studio partagent la même adresse.
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('la-derniere-braise-') && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Le compte joueur (../pb/) et l'appli à télécharger ne passent jamais par le cache.
  if (!e.request.url.startsWith(self.registration.scope) || e.request.url.endsWith('.apk')) return;
  // Les modèles 3D sont lourds et ne changent qu'avec une nouvelle version : le cache d'abord.
  if (/\/(modeles|vendor)\//.test(e.request.url)) { e.respondWith(caches.open(CACHE).then(async (c) => (await c.match(e.request)) || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }))); return; }
  e.respondWith(
    fetch(e.request).then((r) => {
      const copie = r.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copie));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
