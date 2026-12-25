const cacheName='zest-diary-v23'
const files=['./','index.html','night.css','colour.css','colour.js','icon.png','foods.js','sync.js','weight.js?r=23','language.js?r=23','backup.js?r=23','app.js?r=23','plus.js?r=23','tools.js?r=23','photo.js?r=23','plus.css?r=23']
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return
 e.respondWith(fetch(e.request).then(r=>{if(!r.ok)throw Error();return r}).catch(async()=>{const c=await caches.open(cacheName);return await c.match(e.request,{ignoreSearch:true})||new Response('Offline',{status:503})}))
})
