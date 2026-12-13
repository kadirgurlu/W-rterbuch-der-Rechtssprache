const root=self.registration.scope
const file=new URL('sozluk.html',root).href
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const r=e.request
 if(r.method!=='GET'||![root,file].includes(r.url))return
 e.respondWith(fetch(r).catch(async err=>{
  const saved=await caches.match(file,{cacheName:'recht-v3'})
  if(!saved)throw err
  return new Response(saved.body,{headers:{'Content-Type':'text/html; charset=utf-8'}})
 }))
})
