// 3D Ledger — newest files when online, saved copy when offline
const C='cwp-3d-v2',CORE=['./','index.html','manifest.json','firebase-app-compat.js','firebase-auth-compat.js','firebase-firestore-compat.js','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.origin!==location.origin)return;
  const key=u.search?new Request(u.origin+u.pathname):e.request;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(key,c))}return r})
    .catch(()=>caches.match(key,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
