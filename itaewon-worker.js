'use strict';
const shell='shell-itaewon-v3',entry=new URL('itaewon.html',self.location.href).href;
const assets=['itaewon.html','itaewon.webmanifest','itaewon180.png','itaewon-maskable-192.png','itaewon-maskable-512.png','itaewon-icon-192.png','itaewon-icon-512.png'].map(path=>new URL(path,self.location.href).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(shell);
 await cache.addAll(assets.map(url=>new Request(url,{cache:'reload',credentials:'omit'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);u.hash='';u.search='';
 if(r.method!=='GET'||!assets.includes(u.href))return;
 e.respondWith((async()=>{
  const cache=await caches.open(shell);
  const prior=await cache.match(u.href);
  if(prior&&u.href!==entry)return prior;
  try{
   const controller=new AbortController();
   const timer=setTimeout(()=>controller.abort(),7000);
   const fresh=await fetch(r,{cache:'no-cache',signal:controller.signal}).finally(()=>clearTimeout(timer));
   if(fresh.ok){await cache.put(u.href,fresh.clone()).catch(()=>{});return fresh}
   if(!prior)return fresh
  }catch{}
  return prior||Response.error()
 })())
})
