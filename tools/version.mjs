// Liste les fichiers à garder hors ligne et calcule la version du cache : à lancer avant chaque publication.
import{readdirSync,readFileSync,writeFileSync,statSync}from'node:fs';import{createHash}from'node:crypto';
const F=['index.html','manifest.webmanifest'];for(const d of['css','js','data','vendor','fonts','icons'])for(const f of readdirSync(d).sort())if(!/LICENSE/.test(f)&&statSync(`${d}/${f}`).isFile())F.push(`${d}/${f}`);
const h=createHash('sha256');F.forEach(f=>h.update(f).update(readFileSync(f)));const v=h.digest('hex').slice(0,12);
writeFileSync('sw.js',`// Généré par tools/version.mjs
const V='duo-${v}',F=${JSON.stringify(['./',...F])};
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('duo-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='active')self.skipWaiting()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('.apk'))return;e.respondWith(caches.open(V).then(async c=>(await c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true}))||fetch(e.request)))});
`);console.log(v,F.length,'fichiers');
