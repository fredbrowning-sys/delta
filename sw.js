/* Only caches the app's own files so it opens without signal. Logged data is in localStorage, which this never touches. */
const PRE = "delta27-", CACHE = PRE + "1";
const FILES = ["./", "./index.html", "./manifest.json", "./icon-180.png", "./icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PRE) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode === "navigate") {
    const net = fetch(e.request).then(r => {
      if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(x => x.put("./index.html", c))); }
      return r;
    });
    const saved = () => caches.open(CACHE).then(c => c.match("./index.html"));
    const slow = new Promise(ok => setTimeout(ok, 3000)).then(saved);
    e.respondWith(Promise.race([net, slow.then(r => r || net)]).then(r => r.ok ? r : saved().then(s => s || r)).catch(() => saved()));
    return;
  }
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request).then(hit => hit || fetch(e.request))));
});
