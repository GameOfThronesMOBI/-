import {WORLD,STATION} from "./config.js";
import {rooms,corridors,obstacles} from "./map-data.js";

const rand=(n)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const rect=(c,x,y,w,h,fill,stroke=null,line=1)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.strokeRect(x,y,w,h);}};
const line=(c,x1,y1,x2,y2,color,width=1)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();};

export class Renderer{
 constructor(canvas){
  this.canvas=canvas;this.ctx=canvas.getContext("2d");
  this.camera={x:STATION.x,y:STATION.y,zoom:1};this.resize();
  new ResizeObserver(()=>this.resize()).observe(canvas);
 }
 resize(){
  const r=this.canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);
  this.canvas.width=Math.round(r.width*d);this.canvas.height=Math.round(r.height*d);
  this.ctx.setTransform(d,0,0,d,0,0);this.w=r.width;this.h=r.height;
 }
 worldToScreen(p){return{x:(p.x-this.camera.x)*this.camera.zoom+this.w/2,y:(p.y-this.camera.y)*this.camera.zoom+this.h/2};}
 screenToWorld(x,y){return{x:(x-this.w/2)/this.camera.zoom+this.camera.x,y:(y-this.h/2)/this.camera.zoom+this.camera.y};}
 draw(game){
  const c=this.ctx;c.clearRect(0,0,this.w,this.h);rect(c,0,0,this.w,this.h,"#111613");
  c.save();c.translate(this.w/2,this.h/2);c.scale(this.camera.zoom,this.camera.zoom);c.translate(-this.camera.x,-this.camera.y);
  this.drawBase(c);this.drawCorridors(c);this.drawRooms(c);this.drawStationLife(c);this.drawObstacles(c);this.drawTracks(c);
  this.drawStationLabel(c);this.drawRoute(c,game.path,game.pathIndex);this.drawPlayer(c,game.player);
  c.restore();this.drawDestination(game.target);
 }
 drawBase(c){
  rect(c,0,0,WORLD.width,WORLD.height,"#20251f");
  for(let y=0;y<WORLD.height;y+=32)for(let x=0;x<WORLD.width;x+=32){
   const v=rand(x*3+y);c.globalAlpha=.12+v*.08;c.fillStyle=v>.55?"#3a3d32":"#111813";c.fillRect(x,y,30,30);
  }c.globalAlpha=1;
 }
 drawCorridors(c){
  for(const r of corridors){
   rect(c,r.x-9,r.y-9,r.w+18,r.h+18,"#262923","#111510",3);
   rect(c,r.x,r.y,r.w,r.h,"#4c4d43","#858071",3);
   rect(c,r.x+7,r.y+7,r.w-14,r.h-14,"#343a33");
   this.tileFloor(c,r.x+10,r.y+10,r.w-20,r.h-20,32);
   this.floorDamage(c,r.x+8,r.y+8,r.w-16,r.h-16,Math.floor(r.x+r.y));
   // Cable trays and service pipes along corridor walls.
   if(r.axis==="h"){
    line(c,r.x+8,r.y+8,r.x+r.w-8,r.y+8,"#8a8068",3);
    line(c,r.x+8,r.y+r.h-8,r.x+r.w-8,r.y+r.h-8,"#1a211d",4);
   }else{
    line(c,r.x+8,r.y+8,r.x+8,r.y+r.h-8,"#8a8068",3);
    line(c,r.x+r.w-8,r.y+8,r.x+r.w-8,r.y+r.h-8,"#1a211d",4);
   }
  }
 }
 drawRooms(c){
  for(const r of rooms){
   if(r.type==="station"){this.drawMainStation(c,r);continue;}
   rect(c,r.x-7,r.y-7,r.w+14,r.h+14,"#242821","#11150f",3);
   rect(c,r.x,r.y,r.w,r.h,"#55564a","#8b8573",3);
   rect(c,r.x+7,r.y+7,r.w-14,r.h-14,"#30372f");
   this.tileFloor(c,r.x+10,r.y+10,r.w-20,r.h-20,28);
   this.floorDamage(c,r.x+8,r.y+8,r.w-16,r.h-16,Math.floor(r.x+r.y));
   // Wall-mounted shelves and work surfaces make utility rooms read as spaces, not boxes.
   rect(c,r.x+18,r.y+18,r.w*.38,13,"#655b48","#98886a",2);
   rect(c,r.x+r.w*.57,r.y+r.h-34,r.w*.31,16,"#514b3e","#8a795c",2);
   for(let i=0;i<3;i++)rect(c,r.x+24+i*18,r.y+20,8,9,["#8d8064","#6e7568","#8b694e"][i]);
   this.doorMark(c,r);
  }
 }
 drawMainStation(c,r){
  // Deep underground station hall: three parallel naves, worn stone floor and heavy pylons.
  rect(c,r.x-16,r.y-16,r.w+32,r.h+32,"#171c18","#080c09",5);
  rect(c,r.x-8,r.y-8,r.w+16,r.h+16,"#777363","#aaa18a",3);
  rect(c,r.x,r.y,r.w,r.h,"#5b5a4e","#c0b69a",2);
  const g=c.createLinearGradient(r.x,r.y,r.x+r.w,r.y+r.h);
  g.addColorStop(0,"#777365");g.addColorStop(.48,"#55564c");g.addColorStop(1,"#3b4038");
  rect(c,r.x+7,r.y+7,r.w-14,r.h-14,g);
  this.tileFloor(c,r.x+10,r.y+10,r.w-20,r.h-20,34);
  this.floorDamage(c,r.x+12,r.y+12,r.w-24,r.h-24,91);
  // Three longitudinal halls separated by monumental pylon rows.
  const x1=r.x+164,x2=r.x+r.w-164;
  rect(c,x1,r.y+20,14,r.h-40,"#3d4038","#8d8774",2);
  rect(c,x2-14,r.y+20,14,r.h-40,"#3d4038","#8d8774",2);
  // Central worn runner and tiled side aisles.
  rect(c,x1+20,r.y+18,x2-x1-40,r.h-36,"#48483f","#817966",2);
  for(let y=r.y+26;y<r.y+r.h-25;y+=44){
   line(c,x1+22,y,x2-22,y,"#6d695b",1);
  }
  // Pylons with layered stone capitals and dark recessed centres.
  for(const x of [r.x+92,x1+28,x2-42,r.x+r.w-112]){
   for(const y of [r.y+78,r.y+r.h-112]){
    this.drawPylon(c,x,y,34);
   }
  }
  // Worn marble / concrete wall panels and ventilation grilles.
  for(let x=r.x+18;x<r.x+r.w-24;x+=62){
   rect(c,x,r.y+9,43,9,"#777568","#a49b83",1);
   rect(c,x,r.y+r.h-18,43,9,"#777568","#a49b83",1);
  }
  // Doorways into adjoining passages are kept visually open.
  rect(c,STATION.x-38,r.y-3,76,20,"#262a23");
  rect(c,STATION.x-38,r.y+r.h-17,76,20,"#262a23");
  rect(c,r.x-3,STATION.y-38,20,76,"#262a23");
  rect(c,r.x+r.w-17,STATION.y-38,20,76,"#262a23");
  // Platform edge strips and rail grooves are part of the station's floor plan.
  rect(c,x1+44,r.y+42,7,r.h-84,"#b29b6c");
  rect(c,x2-51,r.y+42,7,r.h-84,"#b29b6c");
  line(c,x1+57,r.y+42,x1+57,r.y+r.h-42,"#282d28",3);
  line(c,x2-64,r.y+42,x2-64,r.y+r.h-42,"#282d28",3);
 }
 drawPylon(c,x,y,s){
  c.save();c.shadowColor="#0b0e0b";c.shadowBlur=7;c.shadowOffsetX=3;c.shadowOffsetY=4;
  rect(c,x,y,s,s,"#343932","#a69b81",2);c.restore();
  rect(c,x+4,y+4,s-8,s-8,"#777466","#c0b49a",2);
  rect(c,x+9,y+9,s-18,s-18,"#4a4c43","#6e6a5a",1);
  c.fillStyle="#aaa087";c.beginPath();c.arc(x+s/2,y+s/2,4,0,Math.PI*2);c.fill();
 }
 tileFloor(c,x,y,w,h,size){
  for(let yy=y;yy<y+h;yy+=size)for(let xx=x;xx<x+w;xx+=size){
   const v=rand(xx*2.1+yy*3.7);
   c.fillStyle=v>.65?"#777363":v>.3?"#666456":"#59594f";
   c.globalAlpha=.28;c.fillRect(xx,yy,Math.min(size-1,x+w-xx),Math.min(size-1,y+h-yy));
   c.globalAlpha=1;c.strokeStyle="rgba(24,28,23,.32)";c.lineWidth=1;c.strokeRect(xx,yy,size,size);
  }
 }
 floorDamage(c,x,y,w,h,seed){
  for(let i=0;i<95;i++){
   const px=x+rand(i+seed)*w,py=y+rand(i+seed+17)*h;
   c.globalAlpha=.08+rand(i+seed+5)*.14;c.fillStyle=i%3?"#171c17":"#b0a48a";
   c.beginPath();c.ellipse(px,py,3+rand(i+seed+9)*15,2+rand(i+seed+13)*8,rand(i+seed+19)*3,0,Math.PI*2);c.fill();
  }c.globalAlpha=1;
 }
 doorMark(c,r){
  c.fillStyle="#242820";c.fillRect(r.x+r.w/2-18,r.y-2,36,12);
  c.strokeStyle="#b19b70";c.lineWidth=2;c.strokeRect(r.x+r.w/2-18,r.y-2,36,12);
 }
 drawStationLife(c){
  // VDNKh is an inhabited refuge: improvised stalls, sleeping places, lamps and a communal fire.
  const props=[
   {x:1000,y:790,w:78,h:42,t:"stall"},{x:1320,y:790,w:76,h:42,t:"stall"},
   {x:1000,y:965,w:74,h:42,t:"bunks"},{x:1320,y:965,w:76,h:42,t:"bunks"},
   {x:1150,y:820,w:66,h:38,t:"table"},{x:1215,y:960,w:64,h:38,t:"table"},
   {x:1145,y:900,w:28,h:28,t:"fire"},{x:1270,y:870,w:30,h:30,t:"barrel"},
   {x:1080,y:735,w:24,h:24,t:"lamp"},{x:1300,y:735,w:24,h:24,t:"lamp"},
   {x:1080,y:1040,w:24,h:24,t:"lamp"},{x:1300,y:1040,w:24,h:24,t:"lamp"}
  ];
  for(const p of props)this.drawProp(c,p);
  // Cloth awnings, wires and improvised signs.
  line(c,1010,770,1080,770,"#28251f",3);line(c,1325,770,1390,770,"#28251f",3);
  rect(c,1012,773,64,5,"#705b43");rect(c,1328,773,58,5,"#66513f");
  rect(c,1160,720,78,15,"#3d3328","#9a8056",1);
  c.fillStyle="#d0b98b";c.font="bold 9px Arial";c.textAlign="center";c.fillText("ВДНХ",1199,731);
 }
 drawProp(c,p){
  c.save();
  if(p.t==="stall"){
   rect(c,p.x+4,p.y+5,p.w,p.h,"#302b22","#171a15",3);
   rect(c,p.x,p.y,p.w,p.h-8,"#725b40","#b49a6e",2);
   rect(c,p.x+5,p.y+5,p.w-10,10,"#403b30");
   for(let i=0;i<4;i++)rect(c,p.x+9+i*16,p.y+19,10,13,["#8d7753","#5e6b5b","#927d5b","#6d6250"][i]);
   line(c,p.x+5,p.y+p.h-7,p.x+p.w-5,p.y+p.h-7,"#c0a77a",3);
  }else if(p.t==="bunks"){
   rect(c,p.x,p.y,p.w,p.h,"#34372f","#9b8b6d",2);
   for(let i=0;i<2;i++){rect(c,p.x+6+i*35,p.y+6,30,p.h-12,"#6e6654","#b0a080",1);line(c,p.x+9+i*35,p.y+12,p.x+32+i*35,p.y+12,"#c3b28e",2);}
  }else if(p.t==="table"){
   rect(c,p.x+4,p.y+5,p.w,p.h,"#282a23");rect(c,p.x,p.y,p.w,p.h-6,"#786448","#b39a70",2);
   rect(c,p.x+8,p.y+8,p.w-16,p.h-22,"#514a3a");
   for(let i=0;i<3;i++)rect(c,p.x+12+i*14,p.y+12,8,7,"#a08b61");
  }else if(p.t==="fire"){
   c.fillStyle="#24231e";c.beginPath();c.arc(p.x+14,p.y+14,14,0,Math.PI*2);c.fill();
   c.strokeStyle="#82755a";c.lineWidth=3;c.stroke();
   c.fillStyle="#e0a34f";c.beginPath();c.arc(p.x+14,p.y+14,7,0,Math.PI*2);c.fill();
   c.fillStyle="#f1d08a";c.beginPath();c.arc(p.x+14,p.y+14,3,0,Math.PI*2);c.fill();
  }else if(p.t==="barrel"){
   c.fillStyle="#5b4632";c.beginPath();c.ellipse(p.x+15,p.y+15,14,11,0,0,Math.PI*2);c.fill();
   c.strokeStyle="#9c8058";c.lineWidth=3;c.stroke();
  }else if(p.t==="lamp"){
   c.fillStyle="#d4b77b";c.beginPath();c.arc(p.x+12,p.y+12,8,0,Math.PI*2);c.fill();
   c.fillStyle="rgba(226,183,111,.14)";c.beginPath();c.arc(p.x+12,p.y+12,22,0,Math.PI*2);c.fill();
  }
  c.restore();
 }
 drawTracks(c){
  for(const r of corridors){
   const horizontal=r.axis==="h";
   c.save();c.strokeStyle="#171c19";c.lineWidth=5;c.beginPath();
   if(horizontal){for(const y of [r.y+r.h*.36,r.y+r.h*.64]){c.moveTo(r.x+5,y);c.lineTo(r.x+r.w-5,y);}}
   else{for(const x of [r.x+r.w*.36,r.x+r.w*.64]){c.moveTo(x,r.y+5);c.lineTo(x,r.y+r.h-5);}}
   c.stroke();c.strokeStyle="#8b8879";c.lineWidth=2;c.beginPath();
   if(horizontal){for(const y of [r.y+r.h*.36,r.y+r.h*.64]){c.moveTo(r.x+5,y-2);c.lineTo(r.x+r.w-5,y-2);}}
   else{for(const x of [r.x+r.w*.36,r.x+r.w*.64]){c.moveTo(x-2,r.y+5);c.lineTo(x-2,r.y+r.h-5);}}
   c.stroke();
   for(let n=12;n<(horizontal?r.w:r.h);n+=28){
    c.strokeStyle="#39382f";c.lineWidth=4;c.beginPath();
    if(horizontal){c.moveTo(r.x+n,r.y+r.h*.29);c.lineTo(r.x+n,r.y+r.h*.71);}
    else{c.moveTo(r.x+r.w*.29,r.y+n);c.lineTo(r.x+r.w*.71,r.y+n);}
    c.stroke();
   }c.restore();
  }
 }
 drawObstacles(c){
  for(const o of obstacles){
   c.save();
   if(o.type==="pillar"){this.drawPylon(c,o.x,o.y,Math.max(o.w,o.h));}
   else if(o.type==="wagon"){
    rect(c,o.x+5,o.y+6,o.w,o.h,"#1c211d","#080b09",4);
    rect(c,o.x,o.y,o.w,o.h,"#3f5146","#a49a7e",3);
    rect(c,o.x+7,o.y+6,o.w-14,o.h-12,"#647063","#29352d",2);
    for(let i=0;i<3;i++)line(c,o.x+9+i*12,o.y+8,o.x+9+i*12,o.y+o.h-8,"#303b32",2);
   }else{
    rect(c,o.x+4,o.y+5,o.w,o.h,"#22251f","#11140f",3);
    rect(c,o.x,o.y,o.w,o.h,o.type==="crate"?"#66563e":"#5b6055","#a39472",2);
    line(c,o.x+4,o.y+4,o.x+o.w-4,o.y+o.h-4,"#9a8968",2);
    line(c,o.x+o.w-4,o.y+4,o.x+4,o.y+o.h-4,"#9a8968",2);
   }c.restore();
  }
 }
 drawStationLabel(c){
  c.save();c.fillStyle="#e0d3b4";c.font="bold 22px Arial";c.textAlign="center";
  c.fillText("ВДНХ",STATION.x,STATION.y-112);
  c.fillStyle="#bdb295";c.font="10px Arial";c.fillText("ЖИЛАЯ СТАНЦИЯ · ВЕСТИБЮЛЬ",STATION.x,STATION.y-91);c.restore();
 }
 drawRoute(c,path,index){
  if(!path||path.length<2)return;c.save();c.strokeStyle="#d6bd7b";c.lineWidth=4;c.setLineDash([12,9]);c.beginPath();
  for(let i=index;i<path.length;i++){const p=path[i];i===index?c.moveTo(p.x,p.y):c.lineTo(p.x,p.y);}c.stroke();c.restore();
 }
 drawPlayer(c,p){
  c.save();c.shadowColor="#e7c878";c.shadowBlur=18;c.fillStyle="#d8c17e";
  c.beginPath();c.arc(p.x,p.y,11,0,Math.PI*2);c.fill();c.shadowBlur=0;
  c.strokeStyle="#f8e9b5";c.lineWidth=3;c.stroke();c.fillStyle="#1d251e";
  c.beginPath();c.arc(p.x,p.y,3,0,Math.PI*2);c.fill();c.restore();
 }
 drawDestination(t){
  if(!t)return;const c=this.ctx,p=this.worldToScreen(t);c.save();c.strokeStyle="#e1c47d";c.lineWidth=2;c.setLineDash([4,4]);
  c.beginPath();c.arc(p.x,p.y,10,0,Math.PI*2);c.stroke();c.restore();
 }
}
