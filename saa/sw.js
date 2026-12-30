// 電波が無いときは、前に開いた中身で動く
const C='saa-1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.json','icon-192.png'])))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  e.respondWith((async()=>{const c=await caches.open(C),k=u.origin+u.pathname;try{const r=await fetch(e.request);if(r.ok)c.put(k,r.clone());return r}catch(x){return await c.match(k)||Response.error()}})())});
