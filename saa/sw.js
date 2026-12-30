// 通知を出す。つながらないときは、前に開いた中身で動く
const C='saa-1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.json','icon-192.png'])))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  e.respondWith((async()=>{const c=await caches.open(C),k=u.origin+u.pathname;try{const r=await fetch(e.request);if(r.ok)c.put(k,r.clone());return r}catch(x){return await c.match(k)||Response.error()}})())});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(_){}
  e.waitUntil(self.registration.showNotification(d.title||'SAA対策',{body:d.body||'今日の依頼が来ている',icon:'icon-192.png',badge:'icon-192.png',tag:'saa',renotify:true}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{
  for(const c of await self.clients.matchAll({type:'window',includeUncontrolled:true}))if(c.url.startsWith(self.registration.scope))return c.focus();
  return self.clients.openWindow(self.registration.scope)})())});
