/* Guarda o app no aparelho para abrir sem internet.
   Estratégia: tenta a rede primeiro (pega a versão nova quando há sinal);
   sem sinal, usa a cópia guardada. Os dados do cliente NÃO passam por aqui:
   ficam no armazenamento do navegador do aparelho.                        */
const CACHE = "ficha-sst-v2";
const ARQS = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "vendor/jszip.min.js"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  /* o aviso de versão nova nunca vem da cópia guardada */
  if (new URL(req.url).pathname.endsWith("versao.json")) return;
  e.respondWith(
    fetch(req, { cache: "no-cache" }).then(r => {
      if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
      return r;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match("index.html")))
  );
});
