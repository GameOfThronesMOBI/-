import {PLAYER,CAMERA,STATION,WORLD} from "./config.js";
import {findPath,canStand} from "./pathfinding.js";
import {isInsideWorld} from "./map-data.js";
export class Game{
 constructor(renderer,ui){this.renderer=renderer;this.ui=ui;this.player={x:STATION.x,y:STATION.y};this.target=null;this.path=null;this.pathIndex=0;this.moving=false;this.last=0;this.drag=null;this.zoom=Math.max(CAMERA.minZoom,Math.min(.7,Math.min(renderer.w/1900,renderer.h/1500)*.9));this.renderer.camera.zoom=this.zoom;this.bind();this.frame=this.frame.bind(this);requestAnimationFrame(this.frame);}
 bind(){const cv=this.renderer.canvas;
 cv.addEventListener("pointerdown",e=>{cv.setPointerCapture(e.pointerId);this.drag={x:e.clientX,y:e.clientY,cx:this.renderer.camera.x,cy:this.renderer.camera.y,moved:false};});
 cv.addEventListener("pointermove",e=>{if(!this.drag)return;const dx=e.clientX-this.drag.x,dy=e.clientY-this.drag.y;if(Math.hypot(dx,dy)>6)this.drag.moved=true;if(this.drag.moved){const z=this.renderer.camera.zoom;this.renderer.camera.x=this.drag.cx-dx/z;this.renderer.camera.y=this.drag.cy-dy/z;this.clampCamera();}});
 cv.addEventListener("pointerup",e=>{if(!this.drag)return;const moved=this.drag.moved;this.drag=null;if(!moved){const r=cv.getBoundingClientRect(),p=this.renderer.screenToWorld(e.clientX-r.left,e.clientY-r.top);this.setDestination(p);}});
 document.querySelector("#center-camera").onclick=()=>{this.renderer.camera.x=this.player.x;this.renderer.camera.y=this.player.y;this.clampCamera();};
 document.querySelector("#zoom-in").onclick=()=>this.setZoom(this.zoom+CAMERA.zoomStep);
 document.querySelector("#zoom-out").onclick=()=>this.setZoom(this.zoom-CAMERA.zoomStep);
 }
 setZoom(z){this.zoom=Math.max(CAMERA.minZoom,Math.min(CAMERA.maxZoom,z));this.renderer.camera.zoom=this.zoom;this.clampCamera();}
 clampCamera(){const c=this.renderer.camera,max=PLAYER.maxCameraOffset;c.x=Math.max(this.player.x-max,Math.min(this.player.x+max,c.x));c.y=Math.max(this.player.y-max,Math.min(this.player.y+max,c.y));c.x=Math.max(0,Math.min(WORLD.width,c.x));c.y=Math.max(0,Math.min(WORLD.height,c.y));}
 setDestination(p){if(!isInsideWorld(p.x,p.y)){this.ui.toast("За пределами исследуемой зоны");return;}const distance=Math.hypot(p.x-this.player.x,p.y-this.player.y);if(distance>640){this.ui.toast("Слишком далеко. Продвинься ближе и задай новую точку.");return;}if(!canStand(p.x,p.y)){this.ui.toast("Там нет прохода — выбери свободное место в тоннеле или помещении.");return;}const path=findPath(this.player,p);if(!path){this.ui.toast("Маршрут не найден: путь перекрыт.");return;}this.path=path;this.pathIndex=1;this.target=p;this.moving=true;this.ui.status("В ПУТИ");this.ui.toast("Маршрут построен · персонаж отправился");}
 frame(t){const dt=Math.min((t-(this.last||t))/1000,.05);this.last=t;if(this.moving)this.move(dt);this.clampCamera();this.renderer.draw(this);this.ui.update(this);requestAnimationFrame(this.frame);}
 move(dt){let remaining=PLAYER.speed*dt;while(remaining>0&&this.pathIndex<this.path.length){const p=this.path[this.pathIndex],dx=p.x-this.player.x,dy=p.y-this.player.y,d=Math.hypot(dx,dy);if(d<=remaining){this.player.x=p.x;this.player.y=p.y;remaining-=d;this.pathIndex++;}else{this.player.x+=dx/d*remaining;this.player.y+=dy/d*remaining;remaining=0;}}
 if(this.pathIndex>=this.path.length){this.moving=false;this.path=null;this.target=null;this.ui.status("ОЖИДАНИЕ");this.ui.toast("Прибытие · точка достигнута");}}
}
