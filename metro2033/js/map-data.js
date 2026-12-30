import {WORLD,STATION} from "./config.js";
// Авторская схема тестового участка: ВДНХ и четыре уходящих от неё тоннельных направления.
// Все координаты относятся к единому непрерывному пространству мира.
export const rooms=[
 // Main passenger hall. The two track tunnels meet the hall at its short ends.
 {x:520,y:200,w:1360,h:1400,type:"station",name:"ВДНХ"},
 // Small station service rooms attached to the west and east sides.
 {x:300,y:330,w:190,h:150,type:"service",name:"ДЕЖУРНАЯ"},
 {x:300,y:520,w:190,h:170,type:"service",name:"МЕДПУНКТ"},
 {x:300,y:730,w:190,h:190,type:"service",name:"СКЛАД"},
 {x:1910,y:330,w:190,h:170,type:"service",name:"ЭЛЕКТРОЩИТОВАЯ"},
 {x:1910,y:540,w:190,h:180,type:"service",name:"ВЕНТИЛЯЦИЯ"},
 {x:1910,y:760,w:190,h:180,type:"service",name:"МАСТЕРСКАЯ"}
];
export const corridors=[
 // Two independent track tunnels at each end: no extra rails through the station.
 {x:820,y:0,w:176,h:200,axis:"v"},
 {x:1404,y:0,w:176,h:200,axis:"v"},
 {x:820,y:1600,w:176,h:200,axis:"v"},
 {x:1404,y:1600,w:176,h:200,axis:"v"},
 // Short pedestrian passages linking the service rooms to the station margins.
 {x:490,y:390,w:30,h:80,axis:"h"},
 {x:490,y:590,w:30,h:80,axis:"h"},
 {x:490,y:800,w:30,h:80,axis:"h"},
 {x:1880,y:390,w:30,h:80,axis:"h"},
 {x:1880,y:620,w:30,h:80,axis:"h"},
 {x:1880,y:820,w:30,h:80,axis:"h"}
];
export const obstacles=[
 // Two orderly rows of columns on the central island platform.
 ...[390,590,790,990,1190,1390].flatMap(y=>[
  {x:1080,y,w:38,h:38,type:"pillar"},
  {x:1320,y,w:38,h:38,type:"pillar"}
 ]),
 // Refuge furniture and market stalls, kept clear of both track beds.
 {x:1130,y:430,w:112,h:48,type:"stall"},
 {x:1140,y:1260,w:112,h:48,type:"stall"},
 {x:1035,y:700,w:72,h:36,type:"table"},
 {x:1295,y:930,w:72,h:36,type:"table"},
 {x:1050,y:1100,w:92,h:42,type:"bunks"},
 {x:1270,y:560,w:92,h:42,type:"bunks"},
 {x:1180,y:820,w:28,h:28,type:"fire"},
 {x:1260,y:1160,w:30,h:30,type:"barrel"},
 {x:1040,y:1370,w:42,h:25,type:"crate"},
 {x:1320,y:350,w:48,h:30,type:"debris"}
];
export function isInsideWorld(x,y){return x>=0&&y>=0&&x<WORLD.width&&y<WORLD.height;}
