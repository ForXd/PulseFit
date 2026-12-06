const cacheName = 'pulsefit-static-5';
const paths = ['./','./index.html','./app.js','./focus.js','./motion.js','./coach.js','./voice-clips.js','./assets/coach-zh.mp3','./style.css',
  './focus.css','./manifest.webmanifest','./assets/hero.webp','./assets/icon-192.png','./assets/icon-512.png'];
for (const move of ['squat','push','bridge','plank','march','calf','pronew','heeldig']) {
  paths.push('./assets/motion/'+move+'.mp4','./assets/motion/'+move+'.webp');
}
self.addEventListener('install', event => event.waitUntil(
  caches.open(cacheName).then(cache => cache.addAll(paths)).then(() => self.skipWaiting())
));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const name of await caches.keys()) {
    if (name.startsWith('pulsefit-static-') && name !== cacheName) await caches.delete(name);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(event.request) || await fetch(event.request).catch(async () =>
      event.request.mode === 'navigate' ? await cache.match('./index.html') : Response.error());
  })());
});
