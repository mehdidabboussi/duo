// Généré par tools/version.mjs
const V='duo-52557e0bc9ed',F=["./","index.html","manifest.webmanifest","css/app.css","css/focus.css","js/app.js","js/config.js","js/course.js","js/focus.js","js/logique.js","js/magasin.js","js/mouvements.js","js/synchro.js","js/vue-course.js","data/programmes.js","vendor/firebase.js","fonts/archivo.woff2","icons/icone-192.png","icons/icone-512.png","icons/icone-ios.png","icons/icone-masque.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('duo-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='active')self.skipWaiting()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('.apk'))return;e.respondWith(caches.open(V).then(async c=>(await c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true}))||fetch(e.request)))});
