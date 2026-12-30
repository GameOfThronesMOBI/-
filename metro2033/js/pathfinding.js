import {WORLD} from "./config.js";
import {rooms,corridors,obstacles,isInsideWorld} from "./map-data.js";
const CELL=WORLD.cell, COLS=Math.ceil(WORLD.width/CELL), ROWS=Math.ceil(WORLD.height/CELL);
const inside=(x,y,r)=>x>=r.x&&y>=r.y&&x<r.x+r.w&&y<r.y+r.h;
function walkable(x,y){
 if(!isInsideWorld(x,y))return false;
 const inRoom=rooms.some(r=>inside(x,y,r));
 const inCorridor=corridors.some(r=>inside(x,y,r));
 if(!inRoom&&!inCorridor)return false;
 return !obstacles.some(o=>x>o.x-12&&x<o.x+o.w+12&&y>o.y-12&&y<o.y+o.h+12);
}
const key=(x,y)=>y*COLS+x;
export function findPath(start,end){
 const sx=Math.floor(start.x/CELL),sy=Math.floor(start.y/CELL),ex=Math.floor(end.x/CELL),ey=Math.floor(end.y/CELL);
 if(!walkable(end.x,end.y))return null;
 const open=[{x:sx,y:sy,g:0,f:Math.abs(ex-sx)+Math.abs(ey-sy),p:-1}],came=new Map(),best=new Map([[key(sx,sy),0]]),closed=new Set();
 let found=null,iterations=0;
 while(open.length&&iterations++<18000){
  open.sort((a,b)=>a.f-b.f);const cur=open.shift(),k=key(cur.x,cur.y);
  if(closed.has(k))continue;closed.add(k);came.set(k,cur.p);
  if(cur.x===ex&&cur.y===ey){found=k;break;}
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const nx=cur.x+dx,ny=cur.y+dy,nk=key(nx,ny),px=(nx+.5)*CELL,py=(ny+.5)*CELL;
   if(closed.has(nk)||!walkable(px,py))continue;
   if(dx&&dy&&(!walkable((cur.x+dx+.5)*CELL,(cur.y+.5)*CELL)||!walkable((cur.x+.5)*CELL,(cur.y+dy+.5)*CELL)))continue;
   const ng=cur.g+(dx&&dy?1.414:1);
   if(ng>=(best.get(nk)??Infinity))continue;
   best.set(nk,ng);open.push({x:nx,y:ny,g:ng,f:ng+Math.hypot(ex-nx,ey-ny),p:k});
  }
 }
 if(found===null)return null;
 const points=[];let k=found;
 while(k!==-1&&k!==undefined){const x=k%COLS,y=Math.floor(k/COLS);points.push({x:(x+.5)*CELL,y:(y+.5)*CELL});k=came.get(k);}
 points.reverse();points[0]=start;points[points.length-1]=end;
 // Упрощаем путь: оставляем точки, где меняется направление.
 const smooth=[];for(let i=0;i<points.length;i++){if(i===0||i===points.length-1){smooth.push(points[i]);continue;}const a=points[i-1],b=points[i],c=points[i+1];const d1=[Math.sign(b.x-a.x),Math.sign(b.y-a.y)],d2=[Math.sign(c.x-b.x),Math.sign(c.y-b.y)];if(d1[0]!==d2[0]||d1[1]!==d2[1])smooth.push(b);}
 return smooth;
}
export function canStand(x,y){return walkable(x,y);}
