/* Prima la rete, così gli aggiornamenti arrivano subito; senza rete usa la copia salvata. */
const CACHE = "sm-gym-8";
const FILE = ["./", "index.html", "style.css", "data.js", "esercizi.js", "programma.js", "calorie.js", "figure.js", "spotify.js", "musica.js", "app.js", "musica/fuoco.mp3", "musica/vermiglio.mp3", "musica/nero.mp3", "manifest.webmanifest", "fonts/rubik.woff2", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILE.map(f => new Request(f, { cache: "reload" }))))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("sm-gym-") && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  if (new URL(e.request.url).search) return; /* ritorno da Spotify: mai in archivio */
  e.respondWith(fetch(e.request.url, { cache: "no-cache" }).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(k => k.put(e.request, c))); } return r; })
    .catch(() => caches.match(e.request).then(r => r || (e.request.mode === "navigate" ? caches.match("index.html") : Response.error()))));
});
