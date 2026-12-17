// Offline cache: app shell first, then anything fetched (fonts, export libraries) as it is used.
const C='scorebook-v10',SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!='GET')return;
// network first for the page so updates arrive; cache first for everything else
const page=e.request.mode=='navigate';
e.respondWith((page?fetch(e.request).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html')))
:caches.match(e.request).then(r=>r||fetch(e.request).then(r=>{if(r.ok||r.type=="opaque"){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}))))});
