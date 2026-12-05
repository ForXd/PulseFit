const cacheName = 'pulsefit-static-2';
const files = ['./','./index.html','./app.js','./focus.js','./focus.css','./style.css','./manifest.webmanifest',...['hero.webp','squat.webp','push.webp','bridge.webp','plank.webp','icon-192.png','icon-512.png'].map(file=>'./assets/'+file)];
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
 event.respondWith(fetch(event.request).catch(()=>caches.match(event.request).then(found=>found||(event.request.mode==='navigate'?caches.match('./index.html'):Response.error()))));
});
