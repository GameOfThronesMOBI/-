const APP_CACHE="dead-zone-shell-v1",RUNTIME_CACHE="dead-zone-runtime-v1",MAP_CACHE="dead-zone-map-v1";
const SHELL=["./","./index.html","./css/style.css","./js/main.js","./manifest.json"];
self.addEventListener("install",event=>event.waitUntil(caches.open(APP_CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));
self.addEventListener("fetch",event=>{
 const req=event.request;if(req.method!=="GET")return;
 const url=new URL(req.url);
 if(url.hostname==="imagery.nationalmap.gov"&&url.pathname.includes("/exportImage")){
  event.respondWith((async()=>{const cache=await caches.open(MAP_CACHE);const saved=await cache.match(req);if(saved)return saved;try{const response=await fetch(req);if(response.ok||response.type==="opaque")await cache.put(req,response.clone());return response;}catch(e){return new Response("",{status:503,statusText:"Offline tile not downloaded"});}})());return;
 }
 if(url.hostname==="cdn.jsdelivr.net"){
  event.respondWith((async()=>{const cache=await caches.open(RUNTIME_CACHE);const saved=await cache.match(req);if(saved)return saved;const response=await fetch(req);if(response.ok)await cache.put(req,response.clone());return response;})());return;
 }
 if(url.origin===self.location.origin){
  event.respondWith((async()=>{const cache=await caches.open(APP_CACHE);const saved=await cache.match(req);if(saved)return saved;try{const response=await fetch(req);if(response.ok)await cache.put(req,response.clone());return response;}catch(e){if(req.mode==="navigate")return cache.match("./index.html");throw e;}})());
 }
});
