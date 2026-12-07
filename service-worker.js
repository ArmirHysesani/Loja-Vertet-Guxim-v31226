const CACHE='fjalekryq-v1.1.0';
const FILES=["./", "./index.html", "./css/style.css", "./js/sfidat/lehte.js", "./js/sfidat/mesatare.js", "./js/sfidat/veshtire.js", "./js/data.js", "./js/storage.js", "./js/gameLogic.js", "./js/app.js", "./manifest.json", "./assets/icons/icon-192.png", "./assets/icons/icon-512.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('fjalekryq-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('./index.html')));return}
 e.respondWith(caches.match(e.request).then(c=>c||fetch(e.request)));
});
