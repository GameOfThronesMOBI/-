import {WORLD,STATION} from "./config.js";
// Авторская схема тестового участка: ВДНХ и четыре уходящих от неё тоннельных направления.
// Все координаты относятся к единому непрерывному пространству мира.
export const rooms=[
 {x:520,y:500,w:1360,h:800,type:"station",name:"ВДНХ"},
 {x:760,y:520,w:145,h:110,type:"room",name:"Склад"},
 {x:1500,y:570,w:150,h:115,type:"room",name:"Техническая"},
 {x:770,y:1160,w:170,h:120,type:"room",name:"Медпункт"},
 {x:1510,y:1160,w:170,h:120,type:"room",name:"Жилой сектор"},
 {x:1080,y:280,w:240,h:120,type:"room",name:"Пост охраны"},
 {x:1080,y:1400,w:240,h:120,type:"room",name:"Старый переход"}
];
export const corridors=[
 {x:1160,y:210,w:80,h:490,axis:"v"},
 {x:1160,y:1100,w:80,h:500,axis:"v"},
 {x:440,y:860,w:500,h:80,axis:"h"},
 {x:1460,y:860,w:520,h:80,axis:"h"},
 {x:850,y:570,w:130,h:60,axis:"h"},
 {x:1420,y:570,w:140,h:60,axis:"h"},
 {x:850,y:1120,w:130,h:60,axis:"h"},
 {x:1420,y:1120,w:140,h:60,axis:"h"}
];
export const obstacles=[
 // Monumental platform columns: visual geometry and A* blockers are the same objects.
 ...[640,860,1080,1300,1520,1740].flatMap(x=>[
  {x,y:575,w:42,h:42,type:"pillar"},{x,y:1180,w:42,h:42,type:"pillar"}
 ]),
 ...[720,1000,1280,1560].flatMap(x=>[
  {x,y:790,w:38,h:38,type:"pillar"},{x,y:970,w:38,h:38,type:"pillar"}
 ]),
 {x:690,y:640,w:105,h:42,type:"stall"},{x:1570,y:1110,w:112,h:42,type:"stall"},
 {x:720,y:1120,w:92,h:42,type:"bunks"},{x:1490,y:650,w:92,h:42,type:"bunks"},
 {x:1120,y:680,w:76,h:38,type:"table"},{x:1280,y:1090,w:76,h:38,type:"table"},
 {x:1160,y:730,w:28,h:28,type:"fire"},{x:1370,y:1060,w:30,h:30,type:"barrel"},
 {x:790,y:545,w:42,h:25,type:"crate"},{x:1560,y:595,w:48,h:30,type:"debris"},
 {x:820,y:1190,w:62,h:25,type:"debris"},{x:1550,y:1190,w:42,h:32,type:"crate"},
 {x:1180,y:330,w:45,h:25,type:"crate"},{x:1170,y:1450,w:58,h:28,type:"debris"},
 {x:570,y:878,w:50,h:42,type:"wagon"},{x:1770,y:878,w:60,h:40,type:"wagon"},
 {x:1168,y:420,w:64,h:34,type:"wagon"},{x:1168,y:1320,w:64,h:34,type:"wagon"}
];;
export function isInsideWorld(x,y){return x>=0&&y>=0&&x<WORLD.width&&y<WORLD.height;}
