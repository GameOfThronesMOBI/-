import {Renderer} from "./renderer.js";import {Game} from "./game.js";
const ui={toastTimer:null,toast(s){const e=document.querySelector("#toast");e.textContent=s;clearTimeout(this.toastTimer);this.toastTimer=setTimeout(()=>e.textContent="Нажми на свободное место — персонаж построит маршрут",2800);},state(s){document.querySelector("#state").textContent=s;},coords(p){document.querySelector("#coords").textContent="X: "+Math.round(p.x)+" · Y: "+Math.round(p.y);}};
const canvas=document.querySelector("#world"),renderer=new Renderer(canvas),game=new Game(renderer,ui);
ui.toast("Нажми на улицу — персонаж обойдёт здания, деревья и завалы");
