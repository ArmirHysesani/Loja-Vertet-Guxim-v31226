const base = self.registration.scope;
const prefix = "vertet-guxim:" + base + ":";
const cacheName = prefix + "600-vs-install-v2";
const home = new URL("index.html", base).href;
const questions = new URL("js/questions.js", base).href;
const files = [
  "index.html", "admin.html", "css/style.css", "js/questions.js", "js/data.js",
  "js/storage.js", "js/gameLogic.js", "js/app.js", "manifest.json",
  "assets/icons/icon-192.png", "assets/icons/icon-512.png", "assets/icons/apple-touch-icon.png"
].map(path => new URL(path, base).href);

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(files.map(url => new Request(url, { cache: "reload" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      const oldOriginal = new URL(base).pathname === "/" && key === "vertet-guxim-final-v1";
      if ((key.startsWith(prefix) && key !== cacheName) || oldOriginal) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  url.search = "";
  const key = url.href === base ? home : url.href;
  if (!files.includes(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const saved = await cache.match(key);
    if (key !== questions && saved) return saved;
    try {
      const response = await fetch(event.request, { cache: "no-cache" });
      if (response.ok && !response.redirected) {
        if (key === questions) await cache.put(key, response.clone());
        return response;
      }
      return saved || response;
    } catch (error) {
      if (saved) return saved;
      throw error;
    }
  })());
});
