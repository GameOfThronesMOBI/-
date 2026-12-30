import L from "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/+esm";
// Долина реки Кутеней, северный Айдахо. Фиксированный игровой квадрат 50 × 50 км.
const C=[48.75,-116.34],W=25000,H=25000,CELL=100,SPEED=2.4,mlat=111320,mlng=111320*Math.cos(C[0]*Math.PI/180);
const WORLD_BOUNDS=L.latLngBounds([C[0]-H/mlat,C[1]-W/mlng],[C[0]+H/mlat,C[1]+W/mlng]);
const map=L.map("world",{zoomControl:false,preferCanvas:true,maxBounds:WORLD_BOUNDS,maxBoundsViscosity:1,minZoom:8,maxZoom:18}).setView(C,13);
map.setMaxBounds(WORLD_BOUNDS);
const imageryUrl="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
const overview=L.tileLayer(imageryUrl,{minZoom:8,maxZoom:18,maxNativeZoom:12,bounds:WORLD_BOUNDS,keepBuffer:3,updateWhenIdle:true,attribution:"Satellite imagery © Esri, Maxar, Earthstar Geographics"}).addTo(map);
const detailRadius=2200,detailShift=700;
let detailLayer=null,detailAnchor=null;
function detailBounds(lat,lng){
  const dLat=detailRadius/mlat,dLng=detailRadius/mlng;
  return L.latLngBounds(
    [Math.max(WORLD_BOUNDS.getSouth(),lat-dLat),Math.max(WORLD_BOUNDS.getWest(),lng-dLng)],
    [Math.min(WORLD_BOUNDS.getNorth(),lat+dLat),Math.min(WORLD_BOUNDS.getEast(),lng+dLng)]
  );
}
function refreshDetail(force=false){
  if(map.getZoom()<13){if(detailLayer){map.removeLayer(detailLayer);detailLayer=null;}return;}
  if(!force&&detailAnchor&&map.distance(detailAnchor,[player.lat,player.lng])<detailShift)return;
  const bounds=detailBounds(player.lat,player.lng);
  const next=L.tileLayer(imageryUrl,{minZoom:13,maxZoom:18,maxNativeZoom:18,bounds,keepBuffer:2,updateWhenIdle:true,attribution:"Esri World Imagery"}).addTo(map);
  if(detailLayer)map.removeLayer(detailLayer);
  detailLayer=next;detailAnchor=L.latLng(player.lat,player.lng);
}
const outer=[[-85,-180],[-85,180],[85,180],[85,-180]];
const inner=[[WORLD_BOUNDS.getSouth(),WORLD_BOUNDS.getWest()],[WORLD_BOUNDS.getSouth(),WORLD_BOUNDS.getEast()],[WORLD_BOUNDS.getNorth(),WORLD_BOUNDS.getEast()],[WORLD_BOUNDS.getNorth(),WORLD_BOUNDS.getWest()]];
L.polygon([outer,inner],{stroke:false,fillColor:"#080b09",fillOpacity:1,interactive:false,fillRule:"evenodd"}).addTo(map);
function fitWorldZoom(){const z=map.getBoundsZoom(WORLD_BOUNDS,false,[28,28]);map.setMinZoom(Math.max(8,z));if(map.getZoom()<map.getMinZoom())map.setZoom(map.getMinZoom());}
fitWorldZoom();map.on("resize",fitWorldZoom);map.on("zoomend",()=>refreshDetail(true));

L.control.scale({metric:true,imperial:false}).addTo(map);
const status=document.querySelector("#status"),toast=document.querySelector("#toast");function say(s){toast.textContent=s;toast.classList.add("visible");clearTimeout(say.t);say.t=setTimeout(()=>toast.classList.remove("visible"),2600);}
let player={lat:C[0],lng:C[1]},route=[],line=null,polys=[];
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
async function load(){let s=C[0]-H/mlat,n=C[0]+H/mlat,w=C[1]-W/mlng,e=C[1]+W/mlng,q=`[out:json][timeout:60];(way["building"](${s},${w},${n},${e});way["barrier"~"^(fence|wall|retaining_wall|hedge)$"](${s},${w},${n},${e}););out geom;`;let data=null;for(let url of ["https://overpass.kumi.systems/api/interpreter","https://overpass-api.de/api/interpreter"]){try{let controller=new AbortController();let timer=setTimeout(()=>controller.abort(),20000);let r=await fetch(url,{method:"POST",body:q,headers:{"Content-Type":"text/plain"},signal:controller.signal});clearTimeout(timer);if(r.ok){data=await r.json();break;}}catch(e){}}
if(!data){status.textContent="СПУТНИК";say("Снимки загружены, но сервис контуров зданий не ответил.");return;}
let feats=data.elements.filter(e=>e.geometry?.length>2).map(e=>({type:"Feature",properties:e.tags||{},geometry:{type:"Polygon",coordinates:[[...e.geometry.map(p=>[p.lon,p.lat]),[e.geometry[0].lon,e.geometry[0].lat]]]}}));
let layer=L.geoJSON({type:"FeatureCollection",features:feats},{style:{color:"#f2e7cb",weight:1.15,fillColor:"#263027",fillOpacity:.24}}).addTo(map);
layer.eachLayer(l=>{let pts=l.getLatLngs()[0];if(pts.length>3){polys.push(pts.map(xy));l.bindTooltip(l.feature?.properties?.name||"Здание");}});
let fenceFeats=data.elements.filter(e=>e.tags?.barrier&&e.geometry?.length>1).map(e=>({type:"Feature",properties:e.tags||{},geometry:{type:"LineString",coordinates:e.geometry.map(p=>[p.lon,p.lat])}}));
if(fenceFeats.length)L.geoJSON({type:"FeatureCollection",features:fenceFeats},{style:f=>({color:f.properties.barrier==="hedge"?"#9bb57d":"#f0d69c",weight:2.2,opacity:.95,dashArray:f.properties.barrier==="fence"?"4 3":null}),onEachFeature:(f,l)=>l.bindTooltip("Ограждение: "+f.properties.barrier)}).addTo(map);
rebuild();status.textContent="РАЗВЕДКА";say("Загружены здания и отмеченные на карте ограждения. Нажми на свободную точку.");}
const marker=L.circleMarker(C,{radius:7,color:"#fff0c6",weight:3,fillColor:"#c5a35d",fillOpacity:1}).addTo(map).bindTooltip("Выживший");
map.on("click",e=>{let d=map.distance([player.lat,player.lng],e.latlng);if(d>480){say("Слишком далеко — подойди ближе.");return;}if(blocked(xy(e.latlng))){say("Это здание. Выбери улицу или свободный двор.");return;}let p=pathfind(L.latLng(player.lat,player.lng),e.latlng);if(!p){say("Проход не найден.");return;}route=p;if(line)map.removeLayer(line);line=L.polyline(route,{color:"#f0d28b",weight:4,dashArray:"8 7"}).addTo(map);status.textContent="В ПУТИ";say("Маршрут построен — обходим здания.");});
let last=0;function tick(t){let dt=Math.min((t-(last||t))/1000,.05);last=t;if(route.length>1){let budget=SPEED*dt;while(budget>0&&route.length>1){let p=route[1],d=map.distance([player.lat,player.lng],p);if(d<=budget){player={lat:p.lat,lng:p.lng};route.shift();budget-=d;}else{let f=budget/d;player={lat:player.lat+(p.lat-player.lat)*f,lng:player.lng+(p.lng-player.lng)*f};budget=0;}}marker.setLatLng([player.lat,player.lng]);refreshDetail();if(route.length<=1){route=[];status.textContent="РАЗВЕДКА";if(line){map.removeLayer(line);line=null;}say("Точка достигнута.");}}requestAnimationFrame(tick);}
document.querySelector("#center-camera").onclick=()=>map.panTo([player.lat,player.lng]);document.querySelector("#zoom-in").onclick=()=>map.zoomIn();document.querySelector("#zoom-out").onclick=()=>map.zoomOut();refreshDetail(true);load();requestAnimationFrame(tick);