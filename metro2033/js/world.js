import L from "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/+esm";
import { loadPlayerState, savePlayerState } from "./data-store.js";
// Долина реки Кутеней, северный Айдахо. Фиксированный игровой квадрат 50 × 50 км.
const C=[48.75,-116.34],W=25000,H=25000,CELL=200,SPEED=2.4,mlat=111320,mlng=111320*Math.cos(C[0]*Math.PI/180);
const WORLD_BOUNDS=L.latLngBounds([C[0]-H/mlat,C[1]-W/mlng],[C[0]+H/mlat,C[1]+W/mlng]);
const map=L.map("world",{zoomControl:false,preferCanvas:true,maxBounds:WORLD_BOUNDS,maxBoundsViscosity:1,minZoom:8,maxZoom:17}).setView(C,11);
map.setMaxBounds(WORLD_BOUNDS);
const detailRadius=900,detailShift=500;
const imageService="https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPImagery/ImageServer/exportImage";
function tileImageUrl(coords){return "./map/"+coords.z+"/"+coords.x+"/"+coords.y+".jpg";}
function remoteTileImageUrl(coords){
  const nw=map.unproject(L.point(coords.x*256,coords.y*256),coords.z);
  const se=map.unproject(L.point((coords.x+1)*256,(coords.y+1)*256),coords.z);
  const p1=L.CRS.EPSG3857.project(nw),p2=L.CRS.EPSG3857.project(se);
  const q=new URLSearchParams({bbox:[p1.x,p2.y,p2.x,p1.y].join(","),bboxSR:"3857",size:"256,256",imageSR:"3857",format:"jpg",pixelType:"U8",compression:"JPEG",compressionQuality:"82",f:"image"});
  return imageService+"?"+q.toString();
}
const OfflineImageLayer=L.GridLayer.extend({
  createTile(coords,done){
    const tile=document.createElement("img");tile.alt="";tile.setAttribute("role","presentation");
    tile.onload=()=>done(null,tile);tile.onerror=()=>{if(!tile.dataset.remoteFallback){tile.dataset.remoteFallback="1";tile.src=remoteTileImageUrl(coords);}else done(new Error("Tile unavailable"),tile);};
    tile.src=tileImageUrl(coords);return tile;
  }
});
const OverviewLayer=L.GridLayer.extend({
  createTile(coords,done){
    const canvas=document.createElement("canvas");canvas.width=256;canvas.height=256;
    const ctx=canvas.getContext("2d"),nativeZ=Math.min(coords.z,10),factor=2**(coords.z-nativeZ);
    const parent={x:Math.floor(coords.x/factor),y:Math.floor(coords.y/factor),z:nativeZ};
    const img=new Image();img.onload=()=>{const sx=(coords.x-parent.x*factor)*256/factor,sy=(coords.y-parent.y*factor)*256/factor;ctx.drawImage(img,sx,sy,256/factor,256/factor,0,0,256,256);done(null,canvas);};img.onerror=e=>done(e,canvas);img.onerror=()=>{if(!img.dataset.remoteFallback){img.dataset.remoteFallback="1";img.src=remoteTileImageUrl(parent);}else done(new Error("Overview tile unavailable"),canvas);};img.src=tileImageUrl(parent);return canvas;
  }
});
const overview=new OverviewLayer({minZoom:8,maxZoom:17,bounds:WORLD_BOUNDS,keepBuffer:1,updateWhenIdle:true,attribution:"Imagery: U.S. Geological Survey, National Geospatial Program / USDA NAIP"}).addTo(map);
let detailLayer=null,detailAnchor=null;
function detailBounds(lat,lng){
  const dLat=detailRadius/mlat,dLng=detailRadius/mlng;
  return L.latLngBounds(
    [Math.max(WORLD_BOUNDS.getSouth(),lat-dLat),Math.max(WORLD_BOUNDS.getWest(),lng-dLng)],
    [Math.min(WORLD_BOUNDS.getNorth(),lat+dLat),Math.min(WORLD_BOUNDS.getEast(),lng+dLng)]
  );
}
function refreshDetail(force=false){
  if(map.getZoom()<14){if(detailLayer){map.removeLayer(detailLayer);detailLayer=null;}return;}
  if(!force&&detailAnchor&&map.distance(detailAnchor,[player.lat,player.lng])<detailShift)return;
  const bounds=detailBounds(player.lat,player.lng);
  const next=new OfflineImageLayer({minZoom:14,maxZoom:17,bounds,keepBuffer:1,updateWhenIdle:true,attribution:"USGS / USDA NAIP"}).addTo(map);
  if(detailLayer)map.removeLayer(detailLayer);
  detailLayer=next;detailAnchor=L.latLng(player.lat,player.lng);
}
const outer=[[-85,-180],[-85,180],[85,180],[85,-180]];
const inner=[[WORLD_BOUNDS.getSouth(),WORLD_BOUNDS.getWest()],[WORLD_BOUNDS.getSouth(),WORLD_BOUNDS.getEast()],[WORLD_BOUNDS.getNorth(),WORLD_BOUNDS.getEast()],[WORLD_BOUNDS.getNorth(),WORLD_BOUNDS.getWest()]];
L.polygon([outer,inner],{stroke:false,fillColor:"#080b09",fillOpacity:1,interactive:false,fillRule:"evenodd"}).addTo(map);
function fitWorldZoom(){const z=map.getBoundsZoom(WORLD_BOUNDS,false,[28,28]);map.setMinZoom(Math.max(8,z));if(map.getZoom()<map.getMinZoom())map.setZoom(map.getMinZoom());}
fitWorldZoom();map.on("resize",fitWorldZoom);map.on("zoomend",()=>refreshDetail(true));
async function downloadOfflineMap(){
  if(!("serviceWorker" in navigator)){say("Этот браузер не поддерживает офлайн-хранилище.");return;}
  const button=document.querySelector("#download-map"),label=button.textContent;
  button.disabled=true;button.textContent="ПОДГОТОВКА…";
  try{
    await navigator.serviceWorker.ready;
    const estimate=await navigator.storage?.estimate?.();
    const used=Math.round((estimate?.usage||0)/1048576),quota=Math.round((estimate?.quota||0)/1048576);
    const tasks=[];
    function addBounds(bounds,minZ,maxZ){
      for(let z=minZ;z<=maxZ;z++){
        const nw=map.project(bounds.getNorthWest(),z).divideBy(256).floor();
        const se=map.project(bounds.getSouthEast(),z).divideBy(256).floor();
        for(let y=nw.y;y<=se.y;y++)for(let x=nw.x;x<=se.x;x++)tasks.push({x,y,z});
      }
    }
    addBounds(WORLD_BOUNDS,8,12);
    addBounds(detailBounds(player.lat,player.lng),13,17);
    const unique=[...new Map(tasks.map(t=>[t.z+"/"+t.y+"/"+t.x,t])).values()];
    const cache=await caches.open("dead-zone-map-v1");
    let done=0,failed=0;
    for(let i=0;i<unique.length;i+=4){
      const batch=unique.slice(i,i+4);
      await Promise.all(batch.map(async t=>{
        const url=tileImageUrl(t);
        try{if(!await cache.match(url)){const response=await fetch(url,{mode:"no-cors"});if(response.ok||response.type==="opaque")await cache.put(url,response);else failed++;}}
        catch(e){failed++;}
      }));
      done+=batch.length;button.textContent=Math.round(done/unique.length*100)+"%";
      document.querySelector("#offline-status").textContent="КАРТА: "+done+" / "+unique.length+" ФРАГМЕНТОВ";
    }
    const persistent=await navigator.storage?.persist?.();
    document.querySelector("#offline-status").textContent="ОФЛАЙН: "+(unique.length-failed)+" ФРАГМЕНТОВ СОХРАНЕНО";
    say("Загрузка завершена. Ошибок: "+failed+". "+(persistent?"Хранилище защищено от автоочистки.":"Браузер не подтвердил постоянное хранение."));
  }catch(e){say("Не удалось сохранить карту: "+(e.message||"ошибка хранилища"));}
  finally{button.disabled=false;button.textContent=label;}
}
document.querySelector("#download-map").addEventListener("click",downloadOfflineMap);
L.control.scale({metric:true,imperial:false}).addTo(map);
const status=document.querySelector("#status"),toast=document.querySelector("#toast");function say(s){toast.textContent=s;toast.classList.add("visible");clearTimeout(say.t);say.t=setTimeout(()=>toast.classList.remove("visible"),2600);}
const savedPlayer=loadPlayerState();
let player=savedPlayer&&Number.isFinite(savedPlayer.lat)&&Number.isFinite(savedPlayer.lng)&&WORLD_BOUNDS.contains([savedPlayer.lat,savedPlayer.lng])?{lat:savedPlayer.lat,lng:savedPlayer.lng}:{lat:C[0],lng:C[1]},route=[],line=null,polys=[];
const xy=ll=>({x:(ll.lng-C[1])*mlng,y:(C[0]-ll.lat)*mlat}),ll=p=>L.latLng(C[0]-p.y/mlat,C[1]+p.x/mlng);
function inPoly(p,a){let c=false;for(let i=0,j=a.length-1;i<a.length;j=i++){let u=a[i],v=a[j];if((u.y>p.y)!==(v.y>p.y)&&p.x<(v.x-u.x)*(p.y-u.y)/(v.y-u.y)+u.x)c=!c;}return c;}
const blocked=p=>polys.some(a=>inPoly(p,a));
const cols=Math.ceil(W*2/CELL),rows=Math.ceil(H*2/CELL),k=(x,y)=>x+","+y,n=(x,y)=>({x,y,wx:-W+(x+.5)*CELL,wy:-H+(y+.5)*CELL}),bad=new Set();
function rebuild(){bad.clear();for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){let p=n(x,y);if(blocked({x:p.wx,y:p.wy}))bad.add(k(x,y));}}
function pathfind(start,end){let a=xy(start),b=xy(end),cell=p=>({x:Math.max(0,Math.min(cols-1,Math.floor((p.x+W)/CELL))),y:Math.max(0,Math.min(rows-1,Math.floor((p.y+H)/CELL)))}),s=cell(a),g=cell(b);
function nearest(p){if(!bad.has(k(p.x,p.y)))return p;for(let r=1;r<15;r++)for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){if(Math.abs(x)!==r&&Math.abs(y)!==r)continue;let q={x:p.x+x,y:p.y+y};if(q.x>=0&&q.y>=0&&q.x<cols&&q.y<rows&&!bad.has(k(q.x,q.y)))return q;}return null;}
s=nearest(s);g=nearest(g);if(!s||!g)return null;let open=[s],came=new Map(),gs=new Map([[k(s.x,s.y),0]]),fs=new Map([[k(s.x,s.y),Math.hypot(g.x-s.x,g.y-s.y)]]),closed=new Set(),dirs=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]];
while(open.length){open.sort((a,b)=>(fs.get(k(a.x,a.y))??1e9)-(fs.get(k(b.x,b.y))??1e9));let cur=open.shift(),ck=k(cur.x,cur.y);if(cur.x===g.x&&cur.y===g.y){let out=[cur],q=ck;while(came.has(q)){let p=came.get(q);out.unshift(p);q=k(p.x,p.y);}return [a,...out.slice(1,-1).map(p=>({x:n(p.x,p.y).wx,y:n(p.x,p.y).wy})),b].map(ll);}
closed.add(ck);for(let [dx,dy] of dirs){let x=cur.x+dx,y=cur.y+dy,key=k(x,y);if(x<0||y<0||x>=cols||y>=rows||bad.has(key)||closed.has(key))continue;if(dx&&dy&&(bad.has(k(cur.x+dx,cur.y))||bad.has(k(cur.x,cur.y+dy))))continue;let score=(gs.get(ck)??1e9)+(dx&&dy?1.414:1);if(score<(gs.get(key)??1e9)){came.set(key,cur);gs.set(key,score);fs.set(key,score+Math.hypot(g.x-x,g.y-y));if(!open.some(p=>p.x===x&&p.y===y))open.push({x,y});}}}return null;}
function openWorldDB(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open("dead-zone-offline",1);
  req.onupgradeneeded=()=>req.result.createObjectStore("data");
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
 });
}
async function readWorldCache(){
 try{const db=await openWorldDB();return await new Promise((resolve,reject)=>{const tx=db.transaction("data","readonly"),req=tx.objectStore("data").get("world-buildings-v1");req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error);});}catch(e){return null;}
}
async function writeWorldCache(value){
 try{const db=await openWorldDB();await new Promise((resolve,reject)=>{const tx=db.transaction("data","readwrite");tx.objectStore("data").put(value,"world-buildings-v1");tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}catch(e){say("Не удалось сохранить контуры зданий в офлайн-хранилище.");}
}
async function load(){
 let data=await readWorldCache();
 if(data){say("Используются сохранённые контуры зданий.");}
 else{
  const scanRadius=5000;let s=C[0]-scanRadius/mlat,n=C[0]+scanRadius/mlat,w=C[1]-scanRadius/mlng,e=C[1]+scanRadius/mlng;
  let q=`[out:json][timeout:60];(way["building"](${s},${w},${n},${e});way["barrier"~"^(fence|wall|retaining_wall|hedge)$"](${s},${w},${n},${e}););out geom;`;
  for(let url of ["https://overpass.kumi.systems/api/interpreter","https://overpass-api.de/api/interpreter"]){
   try{let controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);let response=await fetch(url,{method:"POST",body:q,headers:{"Content-Type":"text/plain"},signal:controller.signal});clearTimeout(timer);if(response.ok){data=await response.json();await writeWorldCache(data);break;}}catch(e){}
  }
 }
 if(!data){status.textContent="ОФЛАЙН";say("Нет сохранённых контуров зданий. Для первого скачивания карты подключись к интернету.");return;}
 let feats=data.elements.filter(e=>e.geometry?.length>2&&!e.tags?.barrier).map(e=>({type:"Feature",properties:e.tags||{},geometry:{type:"Polygon",coordinates:[[...e.geometry.map(p=>[p.lon,p.lat]),[e.geometry[0].lon,e.geometry[0].lat]]]}}));
 let layer=L.geoJSON({type:"FeatureCollection",features:feats},{style:{color:"#f2e7cb",weight:1.15,fillColor:"#263027",fillOpacity:.24}}).addTo(map);
 layer.eachLayer(l=>{let pts=l.getLatLngs()[0];if(pts.length>3){polys.push(pts.map(xy));l.bindTooltip(l.feature?.properties?.name||"Здание");}});
 let fenceFeats=data.elements.filter(e=>e.tags?.barrier&&e.geometry?.length>1).map(e=>({type:"Feature",properties:e.tags||{},geometry:{type:"LineString",coordinates:e.geometry.map(p=>[p.lon,p.lat])}}));
 if(fenceFeats.length)L.geoJSON({type:"FeatureCollection",features:fenceFeats},{style:f=>({color:f.properties.barrier==="hedge"?"#9bb57d":"#f0d69c",weight:2.2,opacity:.95,dashArray:f.properties.barrier==="fence"?"4 3":null}),onEachFeature:(f,l)=>l.bindTooltip("Ограждение: "+f.properties.barrier)}).addTo(map);
 rebuild();status.textContent="РАЗВЕДКА";say("Контуры зданий загружены и сохранены для офлайн-игры.");
}
const marker=L.circleMarker([player.lat,player.lng],{radius:7,color:"#fff0c6",weight:3,fillColor:"#c5a35d",fillOpacity:1}).addTo(map).bindTooltip("Выживший");
map.on("click",e=>{let d=map.distance([player.lat,player.lng],e.latlng);if(d>480){say("Слишком далеко — подойди ближе.");return;}if(blocked(xy(e.latlng))){say("Это здание. Выбери улицу или свободный двор.");return;}let p=pathfind(L.latLng(player.lat,player.lng),e.latlng);if(!p){say("Проход не найден.");return;}route=p;if(line)map.removeLayer(line);line=L.polyline(route,{color:"#f0d28b",weight:4,dashArray:"8 7"}).addTo(map);status.textContent="В ПУТИ";say("Маршрут построен — обходим здания.");});
let last=0,lastSaved=0;function tick(t){let dt=Math.min((t-(last||t))/1000,.05);last=t;if(route.length>1){let budget=SPEED*dt;while(budget>0&&route.length>1){let p=route[1],d=map.distance([player.lat,player.lng],p);if(d<=budget){player={lat:p.lat,lng:p.lng};route.shift();budget-=d;}else{let f=budget/d;player={lat:player.lat+(p.lat-player.lat)*f,lng:player.lng+(p.lng-player.lng)*f};budget=0;}}marker.setLatLng([player.lat,player.lng]);refreshDetail();if(t-lastSaved>2000){savePlayerState({lat:player.lat,lng:player.lng});lastSaved=t;}if(route.length<=1){route=[];status.textContent="РАЗВЕДКА";if(line){map.removeLayer(line);line=null;}say("Точка достигнута.");}}requestAnimationFrame(tick);}
document.querySelector("#center-camera").onclick=()=>map.panTo([player.lat,player.lng]);document.querySelector("#zoom-in").onclick=()=>map.zoomIn();document.querySelector("#zoom-out").onclick=()=>map.zoomOut();refreshDetail(true);if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").then(async()=>{try{const cache=await caches.open("dead-zone-map-v1"),keys=await cache.keys();document.querySelector("#offline-status").textContent=keys.length?"ОФЛАЙН: "+keys.length+" ФРАГМЕНТОВ СОХРАНЕНО":"ОФЛАЙН-КАРТА НЕ СКАЧАНА";}catch(e){}}).catch(()=>say("Не удалось включить офлайн-режим приложения."));load();requestAnimationFrame(tick);