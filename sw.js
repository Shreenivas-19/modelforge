const version=51474749
const files=[
 "index.html",
 "manifest.json",
 "assets/DMMono_400Regular.ttf",
 "assets/Inter_400Regular.ttf",
 "assets/Inter_700Bold.ttf",
 "assets/SpaceGrotesk_700Bold.ttf",
 "assets/dm-mono-OFL.txt",
 "assets/inter-OFL.txt",
 "assets/mark.svg",
 "assets/space-grotesk-OFL.txt",
 "src/agents.js",
 "src/app.js",
 "src/art.js",
 "src/base.js",
 "src/catalog.js",
 "src/challenges.js",
 "src/cluster.js",
 "src/data.js",
 "src/deep.js",
 "src/engine.js",
 "src/evaluate.js",
 "src/inspect.js",
 "src/lab.js",
 "src/learn.js",
 "src/lessons.js",
 "src/main.css",
 "src/plot.js",
 "src/python.js",
 "src/special.js",
 "src/studio.js",
 "src/supervised.js",
 "src/ui.js",
 "src/worker.js"
]
const prefix='modelforge:'+self.registration.scope+':',key=prefix+version
const path=name=>new URL(name,self.registration.scope).href
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(key)
 await c.addAll(files.map(n=>new Request(path(n),{cache:'reload'})))
})()))
self.addEventListener('message',e=>{if(e.data==='activate')self.skipWaiting()})
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k!==key&&k.startsWith(prefix))await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 const name=new URL(req.url).pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html'
 if(!files.includes(name))return
 e.respondWith((async()=>{const c=await caches.open(key);return await c.match(path(name))||fetch(req)})())
})
