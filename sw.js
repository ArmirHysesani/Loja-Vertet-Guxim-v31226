const scope = self.registration.scope;
const cacheKey = "vertet-guxim:" + scope + ":600-v1";
const indexUrl = new URL("index.html", scope).href;
const assetUrls = new Set([
    "index.html", "style.css", "script.js", "js/questions.js", "manifest.webmanifest",
    "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"
].map(path => new URL(path, scope).href));

self.addEventListener("install", event => {
    event.waitUntil((async () => {
        const cache = await caches.open(cacheKey);
        await cache.addAll(Array.from(assetUrls, url => new Request(url, {cache: "reload"})));
        await self.skipWaiting();
    })());
});

self.addEventListener("activate", event => {
    event.waitUntil((async () => {
        const oldCaches = (await caches.keys()).filter(key => key.startsWith("vertet-guxim:" + scope + ":") && key !== cacheKey);
        await Promise.all(oldCaches.map(key => caches.delete(key)));
        await self.clients.claim();
    })());
});

self.addEventListener("fetch", event => {
    const request = event.request;
    if (request.method !== "GET") return;
    const url = new URL(request.url);
    url.search = "";
    const key = url.href === scope ? indexUrl : url.href;
    if (!assetUrls.has(key)) return;
    event.respondWith((async () => {
        const cache = await caches.open(cacheKey);
        let response;
        try {
            response = await fetch(request, {cache: "no-cache"});
        } catch (error) {
            const saved = await cache.match(key);
            if (saved) return saved;
            throw error;
        }
        if (response.ok && !response.redirected) {
            try { await cache.put(key, response.clone()); } catch { /* Loja punon edhe nëse memoria e ruajtjes është plot. */ }
        }
        return response;
    })());
});
