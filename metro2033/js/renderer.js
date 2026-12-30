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
   rect(c,r.x-9,r.y-9,r.w+18,r.h+18,r.type==="service"?"#211f1a":"#262923","#111510",3);
   rect(c,r.x,r.y,r.w,r.h,r.type==="service"?"#887452":"#4c4d43",r.type==="service"?"#c4a574":"#858071",3);
   rect(c,r.x+7,r.y+7,r.w-14,r.h-14,r.type==="service"?"#66583f":"#343a33");
   this.tileFloor(c,r.x+10,r.y+10,r.w-20,r.h-20,r.type==="service"?36:32);
   this.floorDamage(c,r.x+8,r.y+8,r.w-16,r.h-16,Math.floor(r.x+r.y));
   if(r.type==="service"){
    line(c,r.x+18,r.y+18,r.x+r.w-18,r.y+18,"#c2a16d",4);
    line(c,r.x+18,r.y+r.h-18,r.x+r.w-18,r.y+r.h-18,"#342c20",5);
    for(let x=r.x+28;x<r.x+r.w-24;x+=82){
     rect(c,x,r.y+28,34,9,"#c4a36e","#e0c58e",1);
     c.fillStyle="rgba(255,190,105,.13)";c.beginPath();c.arc(x+17,r.y+38,30,0,Math.PI*2);c.fill();
    }
   }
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
   rect(c,r.x-8,r.y-8,r.w+16,r.h+16,"#24231f","#11140f",4);
   rect(c,r.x,r.y,r.w,r.h,"#75664e","#c4a779",3);
   const floor=c.createLinearGradient(r.x,r.y,r.x+r.w,r.y+r.h);
   floor.addColorStop(0,"#8a795c");floor.addColorStop(1,"#514b3e");
   rect(c,r.x+7,r.y+7,r.w-14,r.h-14,floor);
   this.tileFloor(c,r.x+10,r.y+10,r.w-20,r.h-20,24);
   this.floorDamage(c,r.x+8,r.y+8,r.w-16,r.h-16,Math.floor(r.x+r.y));
   // Room-specific fixtures: armory racks, barracks bunks, clinic beds, storage shelves, workshop benches.
   if(r.roomKind==="armory"){
    for(let y=r.y+48;y<r.y+r.h-42;y+=58){
     rect(c,r.x+18,y,r.w-36,12,"#4d4030","#a78b5e",2);
     for(let x=r.x+28;x<r.x+r.w-34;x+=42)rect(c,x,y+3,26,7,"#87907a");
    }
    rect(c,r.x+r.w-112,r.y+r.h/2-28,82,56,"#675039","#c09a66",2);
   }else if(r.roomKind==="barracks"){
    for(let y=r.y+28;y<r.y+r.h-80;y+=88){
     for(let x=r.x+20;x<r.x+r.w-90;x+=142){
      rect(c,x,y,112,48,"#5a4c3c","#b69a70",2);
      rect(c,x+7,y+7,98,32,"#77705c","#c6b18a",1);
     }
    }
    rect(c,r.x+34,r.y+r.h-66,r.w-68,28,"#685239","#b18b5c",2);
   }else if(r.roomKind==="medical"){
    rect(c,r.x+12,r.y+24,r.w-24,38,"#d0c5a6","#655d4c",2);
    rect(c,r.x+18,r.y+82,r.w-36,20,"#5a4938","#b49a70",2);
    rect(c,r.x+18,r.y+126,r.w-36,24,"#77715e","#c8b58e",2);
   }else if(r.roomKind==="storage"){
    for(let y=r.y+24;y<r.y+r.h-22;y+=48)rect(c,r.x+12,y,r.w-24,30,"#68543a","#b08c5c",2);
   }else{
    rect(c,r.x+22,r.y+38,r.w-44,24,"#554331","#b18c5d",2);
    rect(c,r.x+22,r.y+r.h-74,r.w-44,24,"#554331","#b18c5d",2);
    for(let i=0;i<3;i++)rect(c,r.x+34+i*42,r.y+42,30,16,["#7b8a75","#9a784e","#6b7167"][i]);
   }
   rect(c,r.x+r.w/2-25,r.y-2,50,12,"#252820","#b59b70",2);
   rect(c,r.x+r.w/2-20,r.y+2,40,6,"#a27d4f");
   rect(c,r.x+12,r.y+12,Math.min(r.w-24,220),22,"#3d3327","#aa8b5c",1);
   c.fillStyle="#e0c99d";c.font="bold 10px sans-serif";c.textAlign="center";
   c.fillText(r.name||"СЛУЖЕБНОЕ ПОМЕЩЕНИЕ",r.x+12+Math.min(r.w-24,220)/2,r.y+27,Math.min(r.w-30,210));
  }
 }
 drawMainStation(c,r){
  // Top-down VDNKh-inspired island-platform station: one central platform,
  // with exactly one rail track running along each side.
  rect(c,r.x-30,r.y-30,r.w+60,r.h+60,"#211d18","#100f0d",10);
  rect(c,r.x-18,r.y-18,r.w+36,r.h+36,"#74634b","#c5a77b",5);
  rect(c,r.x,r.y,r.w,r.h,"#8e795c","#d1b58a",3);
  const bg=c.createLinearGradient(r.x,r.y,r.x+r.w,r.y+r.h);
  bg.addColorStop(0,"#9c8968");bg.addColorStop(.48,"#75664e");bg.addColorStop(1,"#594f40");
  rect(c,r.x+8,r.y+8,r.w-16,r.h-16,bg);
  // Large stone floor tiles and worn grout.
  for(let y=r.y+12;y<r.y+r.h-12;y+=40){
   for(let x=r.x+12;x<r.x+r.w-12;x+=40){
    const v=rand(x*1.71+y*2.17);
    c.fillStyle=v>.72?"rgba(224,199,157,.24)":v>.35?"rgba(42,35,27,.12)":"rgba(20,23,20,.18)";
    c.fillRect(x,y,38,38);c.strokeStyle="rgba(35,29,22,.34)";c.lineWidth=1;c.strokeRect(x,y,38,38);
   }
  }
  this.floorDamage(c,r.x+12,r.y+12,r.w-24,r.h-24,717);
  // Heavy side walls, stone pilasters and warm wall lights.
  for(let y=r.y+28;y<r.y+r.h-35;y+=116){
   for(const x of [r.x+12,r.x+r.w-42]){
    rect(c,x,y,30,82,"#554635","#b49a70",2);
    rect(c,x+5,y+6,20,70,"#806b4d","#3d3429",1);
   }
   for(const x of [r.x+90,r.x+r.w-90]){
    c.fillStyle="rgba(255,190,105,.16)";c.beginPath();c.arc(x,y+40,30,0,Math.PI*2);c.fill();
    rect(c,x-10,y+31,20,18,"#d4ad70","#f0d19a",2);
   }
  }
  // Outer maintenance margins. They are not passenger platforms.
  rect(c,r.x+58,r.y+38,150,r.h-76,"#665640","#3a3024",3);
  rect(c,r.x+r.w-208,r.y+38,150,r.h-76,"#665640","#3a3024",3);
  for(let y=r.y+70;y<r.y+r.h-70;y+=90){
   rect(c,r.x+78,y,108,5,"#927b59");rect(c,r.x+r.w-186,y,108,5,"#927b59");
  }
  // Two parallel track beds, running lengthwise on either side of the island platform.
  const trackW=176, leftX=r.x+300, rightX=r.x+r.w-300-trackW;
  for(const tx of [leftX,rightX]){
   rect(c,tx-16,r.y+22,trackW+32,r.h-44,"#302a22","#171511",3);
   rect(c,tx,r.y+24,trackW,r.h-48,"#514638","#211d18",2);
   for(let y=r.y+34;y<r.y+r.h-38;y+=26){
    rect(c,tx+8,y,trackW-16,10,"#806849");
   }
   // Twin steel rails and their highlights.
   for(const rx of [tx+42,tx+trackW-42]){
    line(c,rx,r.y+28,rx,r.y+r.h-28,"#171d1d",10);
    line(c,rx-2,r.y+28,rx-2,r.y+r.h-28,"#b6b2a6",3);
    line(c,rx+3,r.y+28,rx+3,r.y+r.h-28,"#666c68",2);
   }
   // Dark tunnel mouths at both ends of each track.
   for(const yy of [r.y+10,r.y+r.h-50]){
    rect(c,tx+20,yy,trackW-40,40,"#171715","#927956",3);
    rect(c,tx+29,yy+5,trackW-58,30,"#070a09");
    for(let k=0;k<6;k++)line(c,tx+38+k*19,yy+7,tx+38+k*19,yy+33,"#373a34",2);
   }
   // Drainage channel and cable trough along the outer side of each track.
   rect(c,tx+trackW-10,r.y+60,8,r.h-120,"#242923");
   for(let y=r.y+80;y<r.y+r.h-80;y+=72)rect(c,tx+trackW+2,y,12,22,"#897653","#403629",1);
  }
  // Single broad island platform between the two tracks.
  const px=leftX+trackW+22, pw=rightX-px-22;
  rect(c,px,r.y+34,pw,r.h-68,"#b49a70","#5e4b34",4);
  rect(c,px+12,r.y+46,pw-24,r.h-92,"#c4aa7d","#8d7553",2);
  for(let y=r.y+54;y<r.y+r.h-54;y+=42){
   for(let x=px+18;x<px+pw-18;x+=42){
    const v=rand(x*2.3+y*1.3);
    c.fillStyle=v>.6?"rgba(239,218,174,.25)":"rgba(72,53,33,.12)";
    c.fillRect(x,y,39,39);c.strokeStyle="rgba(73,55,35,.3)";c.strokeRect(x,y,39,39);
   }
  }
  // Yellow tactile/warning strips only along the two platform edges.
  for(const ex of [px+5,px+pw-14]){
   rect(c,ex,r.y+54,9,r.h-108,"#d5b44e");
   for(let y=r.y+60;y<r.y+r.h-60;y+=24)rect(c,ex+1,y,7,10,"#51432d");
  }
  // Column positions come only from map-data; rendered positions match pathfinding blockers.
  // Benches, lamps, notice boards and a few lived-in Metro 2033 details.
  for(let y=r.y+150;y<r.y+r.h-120;y+=250){
   rect(c,px+118,y,pw-236,18,"#5a402b","#b18a58",2);
   rect(c,px+122,y+3,pw-244,5,"#a77b49");
   rect(c,px+22,y+42,34,58,"#6b5338","#b69a6d",2);
   rect(c,px+pw-56,y+42,34,58,"#6b5338","#b69a6d",2);
  }
  // A small inhabited checkpoint/market at one end, kept clear of the track beds.
  rect(c,px+38,r.y+r.h-190,112,66,"#62452f","#c09a65",3);
  rect(c,px+45,r.y+r.h-182,98,16,"#a87845","#dfbd80",2);
  rect(c,px+pw-150,r.y+118,112,64,"#59412e","#b68e5b",3);
  rect(c,px+pw-143,r.y+126,98,15,"#a87845","#dfbd80",2);
  // One station sign, mounted over the island platform.
  rect(c,px+pw/2-116,r.y+48,232,42,"#493525","#d0ad76",3);
  c.fillStyle="#f0d6a5";c.font="bold 22px Georgia";c.textAlign="center";
  c.fillText("ВДНХ",px+pw/2,r.y+77);
  // Small direction boards at the two ends; no repeated station-name labels.
  for(const yy of [r.y+112,r.y+r.h-142]){
   rect(c,px+pw/2-64,yy,128,24,"#30352e","#a68b5d",2);
   c.fillStyle="#d7c49a";c.font="11px sans-serif";c.fillText("ВЫХОД · ПЕРЕХОД",px+pw/2,yy+16);
  }
  // Scattered cracks, stains and debris make the floor read as a lived-in refuge.
  for(let i=0;i<42;i++){
   const x=r.x+230+rand(i+19)*(r.w-460),y=r.y+rand(i+51)*r.h;
   line(c,x,y,x+8+rand(i+3)*24,y+3+rand(i+7)*12,"rgba(35,30,24,.55)",1.5);
  }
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
 }
 drawProp(c,p){
  c.save();
  if(p.t==="tent"){
   rect(c,p.x+5,p.y+7,p.w,p.h,"#25231d","#11130f",4);
   c.fillStyle="#62634b";c.beginPath();c.moveTo(p.x+3,p.y+8);c.lineTo(p.x+p.w/2,p.y);c.lineTo(p.x+p.w-3,p.y+8);c.lineTo(p.x+p.w-3,p.y+p.h-8);c.lineTo(p.x+p.w/2,p.y+p.h);c.lineTo(p.x+3,p.y+p.h-8);c.closePath();c.fill();
   c.strokeStyle="#a39a73";c.lineWidth=3;c.stroke();
   line(c,p.x+p.w/2,p.y+8,p.x+p.w/2,p.y+p.h-8,"#3b4032",2);
   rect(c,p.x+p.w/2-13,p.y+p.h-24,26,16,"#3d4033","#b5a77d",2);
  }else if(p.t==="shelf"){
   rect(c,p.x+3,p.y+4,p.w,p.h,"#30271d","#17130f",3);
   rect(c,p.x,p.y,p.w,p.h-5,"#745a3b","#c09a65",2);
   for(let x=p.x+10;x<p.x+p.w-8;x+=34)rect(c,x,p.y+4,25,p.h-13,rand(x+p.y)>.5?"#777b66":"#8a6b45","#463b2b",1);
  }else if(p.t==="stall"){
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
   c.save();
   if(r.axis==="v"&&r.w>=150){
    // The two north/south tunnel approaches continue the exact track spacing from the hall.
    for(const x of [r.x+42,r.x+r.w-42]){
     line(c,x,r.y+3,x,r.y+r.h-3,"#171c19",9);
     line(c,x-2,r.y+3,x-2,r.y+r.h-3,"#aaa79c",3);
     line(c,x+3,r.y+3,x+3,r.y+r.h-3,"#5d625d",2);
    }
    for(let y=r.y+12;y<r.y+r.h-8;y+=28){
     line(c,r.x+12,y,r.x+r.w-12,y,"#494236",5);
    }
   }else if(r.axis==="h"&&r.h>=150){
    for(const y of [r.y+42,r.y+r.h-42]){
     line(c,r.x+3,y,r.x+r.w-3,y,"#171c19",9);
     line(c,r.x+3,y-2,r.x+r.w-3,y-2,"#aaa79c",3);
     line(c,r.x+3,y+3,r.x+r.w-3,y+3,"#5d625d",2);
    }
    for(let x=r.x+12;x<r.x+r.w-8;x+=28)line(c,x,r.y+12,x,r.y+r.h-12,"#494236",5);
   }
   c.restore();
  }
 }
 drawObstacles(c){
  for(const o of obstacles){
   c.save();
   if(o.type==="pillar"){this.drawPylon(c,o.x,o.y,Math.max(o.w,o.h));}
   else if(["stall","bunks","table","fire","barrel","tent","shelf"].includes(o.type)){this.drawProp(c,{...o,t:o.type});}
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
  // No floating duplicate labels: the only station sign is mounted inside the hall.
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
