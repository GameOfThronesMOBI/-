import {Renderer} from "./renderer.js";
import {Game} from "./game.js";
const canvas=document.querySelector("#world"),renderer=new Renderer(canvas);
const ui={toastTimer:null,toast(message){const el=document.querySelector("#toast");el.textContent=message;el.classList.add("visible");clearTimeout(this.toastTimer);this.toastTimer=setTimeout(()=>el.classList.remove("visible"),2600);},status(value){document.querySelector("#status").textContent=value;},update(game){const p=game.player;document.querySelector("#coords").textContent=Math.round(p.x/100)+" · "+Math.round(p.y/100)+" / ВДНХ";document.querySelector("#explored").textContent=Math.min(99,Math.round((1+Math.hypot(p.x-1200,p.y-900)/35)) )+"%";}};
const game=new Game(renderer,ui);ui.toast("Нажми на свободное место карты, чтобы персонаж пошёл туда");
