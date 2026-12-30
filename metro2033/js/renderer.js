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
  // Large VDNKh hall: two parallel tracks, three broad platforms and warm monumental architecture.
  rect(c,r.x-24,r.y-24,r.w+48,r.h+48,"#30271e","#17140f",8);
  rect(c,r.x-12,r.y-12,r.w+24,r.h+24,"#8c7554","#d1b78b",4);
  rect(c,r.x,r.y,r.w,r.h,"#9a8462","#e0c69a",3);
  const floor=c.createLinearGradient(r.x,r.y,r.x,r.y+r.h);
  floor.addColorStop(0,"#b59b70");floor.addColorStop(.45,"#8e7959");floor.addColorStop(1,"#6f6049");
  rect(c,r.x+8,r.y+8,r.w-16,r.h-16,floor);
  // Large warm stone floor slabs, ochre inlays and worn patches.
  for(let y=r.y+18;y<r.y+r.h-18;y+=48){
   for(let x=r.x+18;x<r.x+r.w-18;x+=48){
    const v=rand(x*1.7+y*2.3);
    c.fillStyle=v>.6?"rgba(226,199,151,.23)":v>.3?"rgba(67,49,31,.12)":"rgba(35,30,23,.10)";
    c.fillRect(x,y,44,44);c.strokeStyle="rgba(45,34,23,.28)";c.lineWidth=1;c.strokeRect(x,y,44,44);
   }
  }
  // Monumental side walls with repeated warm-lit architectural bays.
  for(let x=r.x+26;x<r.x+r.w-40;x+=112){
   rect(c,x,r.y+10,78,18,"#6b4930","#c49b62",2);
   rect(c,x,r.y+r.h-28,78,18,"#6b4930","#c49b62",2);
   rect(c,x+7,r.y+13,64,10,"#b58a55");
   rect(c,x+7,r.y+r.h-25,64,10,"#b58a55");
  }
  // Platforms: outer side platforms and a wide central island between the two tracks.
  const track1=r.y+r.h*.37, track2=r.y+r.h*.63, railGap=62;
  rect(c,r.x+24,r.y+48,r.w-48,track1-r.y-70,"#b39a70","#6c5033",3);
  rect(c,r.x+24,track1+railGap,r.w-48,track2-track1-railGap*2,"#c1a477","#6c5033",3);
  rect(c,r.x+24,track2+railGap,r.w-48,r.y+r.h-48-(track2+railGap),"#aa9068","#6c5033",3);
  // Platform edge warning strips.
  for(const yy of [track1-13,track1+railGap+8,track2-railGap-13,track2+13]){
   rect(c,r.x+32,yy,r.w-64,9,"#d6b24f");
   for(let x=r.x+38;x<r.x+r.w-40;x+=22)rect(c,x,yy+1,10,7,"#423a2b");
  }
  // Two complete parallel rail beds with ballast, sleepers and paired steel rails.
  for(const cy of [track1,track2]){
   rect(c,r.x+24,cy-railGap/2,r.w-48,railGap,"#40382d","#241e17",2);
   for(let x=r.x+30;x<r.x+r.w-35;x+=28)rect(c,x,cy-railGap/2+5,13,railGap-10,"#806747");
   for(const dy of [-17,17]){
    line(c,r.x+28,cy+dy,r.x+r.w-28,cy+dy,"#252a29",9);
    line(c,r.x+28,cy+dy-2,r.x+r.w-28,cy+dy-2,"#a7a39a",3);
    line(c,r.x+28,cy+dy+2,r.x+r.w-28,cy+dy+2,"#5e625f",2);
   }
   // Dark tunnel mouths at both ends of each track.
   for(const ex of [r.x+8,r.x+r.w-48]){
    rect(c,ex,cy-48,40,96,"#211c18","#8c714c",3);
    rect(c,ex+6,cy-39,28,78,"#080b0a");
    for(let k=0;k<4;k++)line(c,ex+8+k*7,cy-35,ex+8+k*7,cy+35,"#373a35",2);
   }
  }
  // Repeated square stone columns with layered capitals; collision positions live in map-data.
  for(const o of obstacles.filter(o=>o.type==="pillar"&&o.x>=r.x&&o.x<=r.x+r.w&&o.y>=r.y&&o.y<=r.y+r.h)){
   this.drawPylon(c,o.x,o.y,Math.max(o.w,o.h));
  }
  // Warm lamps, wall sconces and illuminated ceiling bays.
  for(let x=r.x+90;x<r.x+r.w-70;x+=180){
   for(const yy of [r.y+42,r.y+r.h-42]){
    c.fillStyle="rgba(255,194,105,.18)";c.beginPath();c.arc(x,yy,34,0,Math.PI*2);c.fill();
    rect(c,x-13,yy-7,26,14,"#d9ae65","#f4d59a",2);
   }
  }
  // Timber market kiosks and inhabited corners bring color and life to the station.
  rect(c,r.x+70,r.y+74,150,58,"#765037","#d0a66b",3);
  rect(c,r.x+80,r.y+82,130,18,"#b47a43","#e0bd7e",2);
  for(let i=0;i<5;i++)rect(c,r.x+88+i*23,r.y+105,17,18,["#8c4935","#64744e","#b18a4e","#784f3d","#a9a06f"][i]);
  rect(c,r.x+r.w-235,r.y+r.h-138,160,58,"#69452f","#c59a63",3);
  rect(c,r.x+r.w-224,r.y+r.h-130,138,18,"#b47a43","#e0bd7e",2);
  // Benches and seating on the platforms.
  for(let x=r.x+300;x<r.x+r.w-300;x+=260){
   rect(c,x,r.y+190,92,18,"#69472f","#b88b58",2);
   rect(c,x,track1+railGap+55,92,18,"#69472f","#b88b58",2);
   rect(c,x,r.y+r.h-210,92,18,"#69472f","#b88b58",2);
  }
  // Decorative station name plaques.
  rect(c,r.x+r.w/2-105,r.y+35,210,34,"#493324","#d2ad73",3);
  c.fillStyle="#f0d39c";c.font="bold 19px Georgia";c.textAlign="center";c.fillText("ВДНХ",r.x+r.w/2,r.y+59);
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
  // Solid furniture and market stalls are rendered from obstacles, so visuals and collision stay aligned.
  // Cloth awnings, wires and improvised signs.
  line(c,965,815,1035,815,"#28251f",3);line(c,1382,815,1445,815,"#28251f",3);
  rect(c,965,818,70,5,"#705b43");rect(c,1382,818,63,5,"#66513f");
  for(const p of [{x:1090,y:735,w:24,h:24,t:"lamp"},{x:1300,y:735,w:24,h:24,t:"lamp"},{x:1090,y:1040,w:24,h:24,t:"lamp"},{x:1300,y:1040,w:24,h:24,t:"lamp"}])this.drawProp(c,p);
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
   else if(["stall","bunks","table","fire","barrel"].includes(o.type)){this.drawProp(c,o);}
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
  c.save();c.fillStyle="#f0d39c";c.font="bold 22px Georgia";c.textAlign="center";
  c.fillText("СТАНЦИЯ ВДНХ",STATION.x,STATION.y-440);
  c.fillStyle="#d1b27b";c.font="11px Arial";c.fillText("ЖИЛАЯ СТАНЦИЯ · ДВА ПУТИ · ПЛАТФОРМЫ",STATION.x,STATION.y-418);c.restore();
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
