// Service worker minimal : met en cache la coquille de l'app pour un lancement
// instantané et hors connexion. Les appels au backend ne sont jamais interceptés.
const CACHE = "ursapp-contacts-shell-v2";
const SHELL = ["contacts.html", "manifest.webmanifest", "icon-192.png", "icon-512.png",
  "js/config.js", "js/api.js", "js/session.js", "js/permissions.js"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(SHELL.map((u) => c.add(u)))));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  // Réseau d'abord (toujours à jour), cache en secours.
  e.respondWith(
    fetch(req).then((res) => {
      const copie = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copie));
      return res;
    }).catch(() => caches.match(req))
  );
});
