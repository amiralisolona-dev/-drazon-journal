const CACHE='drazon-journal-v39';
const CORE_ASSETS=['./','./index.html','./manifest.webmanifest','./icon.svg','./drazon-emblem.svg'];
const OPTIONAL_ASSETS=['https://cdn.jsdelivr.net/gh/rastikerdar/sahel-font@v3.4.0/dist/Sahel.woff2','https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(CORE_ASSETS);
 await Promise.allSettled(OPTIONAL_ASSETS.map(url=>cache.add(url)));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 event.respondWith(caches.match(event.request).then(hit=>hit||fetch(event.request).then(response=>{
  if(response&&response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}
  return response;
 }).catch(()=>{
  if(new URL(event.request.url).origin===self.location.origin)return caches.match('./index.html');
  return Promise.reject(new Error('Offline asset unavailable'));
 })));
});
