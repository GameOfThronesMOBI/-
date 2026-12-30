const APP_CACHE="dead-zone-shell-v4",RUNTIME_CACHE="dead-zone-runtime-v1",MAP_CACHE="dead-zone-map-v1";
const SHELL=["./","./index.html","./css/style.css","./js/main.js","./js/main.js?v=20261230-local1","./js/world.js","./js/world.js?v=20261230-local1","./js/data-store.js","./manifest.json"];
const CDN=["https://cdn.jsdelivr.net/npm/leaflet@1.9.4/+esm","https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css"];
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const app=await caches.open(APP_CACHE);await app.addAll(SHELL);
 const runtime=await caches.open(RUNTIME_CACHE);
 await Promise.all(CDN.map(async url=>{try{const response=await fetch(url);if(response.ok)await runtime.put(url,response);}catch(e){}}));
 await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 const names=await caches.keys();await Promise.all(names.filter(n=>n.startsWith("dead-zone-shell-")&&n!==APP_CACHE).map(n=>caches.delete(n)));
 await self.clients.claim();
})()));
self.addEventListener("fetch",event=>{
 const req=event.request;if(req.method!=="GET")return;
 const url=new URL(req.url);
 if(url.hostname==="imagery.nationalmap.gov"&&url.pathname.includes("/exportImage")){
  event.respondWith((async()=>{const cache=await caches.open(MAP_CACHE);const saved=await cache.match(req);if(saved)return saved;try{const response=await fetch(req);if(response.ok||response.type==="opaque")await cache.put(req,response.clone());return response;}catch(e){return new Response("",{status:503,statusText:"Offline tile not downloaded"});}})());return;
 }
 if(url.hostname==="cdn.jsdelivr.net"){
  event.respondWith((async()=>{const cache=await caches.open(RUNTIME_CACHE);const saved=await cache.match(req);if(saved)return saved;const response=await fetch(req);if(response.ok)await cache.put(req,response.clone());return response;})());return;
 }
 if(url.origin===self.location.origin&&url.pathname.includes("/map/")&&url.pathname.endsWith(".jpg")){
  event.respondWith((async()=>{const cache=await caches.open(MAP_CACHE);const saved=await cache.match(req);if(saved)return saved;const response=await fetch(req);if(response.ok)await cache.put(req,response.clone());return response;})());return;
 }
 if(url.origin===self.location.origin){
  event.respondWith((async()=>{const cache=await caches.open(APP_CACHE);const saved=await cache.match(req);if(saved)return saved;try{const response=await fetch(req);if(response.ok)await cache.put(req,response.clone());return response;}catch(e){if(req.mode==="navigate")return cache.match("./index.html");throw e;}})());
 }
});
